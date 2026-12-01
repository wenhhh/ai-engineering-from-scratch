# ForwardMode 与 CUDA Graph

> 单步 decode 的计算量太小，无法独自撑满整张 GPU，因此 SGLang 把它的一连串算子发射过程提前录制成 CUDA Graph，随后在每一步直接回放。

你在 H100 上向单个用户部署一个小模型，看着 token 一个接一个冒出来。GPU 算力明明很强，可性能剖析器却显示核函数之间存在大量空隙。Hazy Research 的一份一线报告 {{field Hazy Research 2025-09}} 测得，在批大小为 1 运行 Llama-1B 时，SGLang 和 vLLM 只用到了 H100 大约一半的显存带宽——GPU 一直在等 CPU 告诉它下一步该干什么。

学完本节后，你能叫出任意一次前向传播的模式名称、讲清 CUDA Graph 到底省下了什么开销、读懂 SGLang 在启动时捕获的批大小档位，并确保高并发 decode 始终运行在图模式之内。

## 每一次前向传播都有自己的模式 {#s-forwardmode-and-cuda-graphs-every-forward-pass-has-a-mode}

**ForwardMode：** 贴在批次上的标签，用来告诉模型执行器（model runner）这次要跑哪一种前向传播。调度器负责设定它，模型执行器、注意力后端和图执行器都会读取它。

| 模式 | 本次前向传播做什么 |
|---|---|
| `EXTEND` | Prefill 阶段，为大量新 token 写入 KV 条目；其中一部分提示词可能已经命中缓存。 |
| `DECODE` | 为每条正在运行的请求各生成 1 个新 token。 |
| `MIXED` | 在同一个批次里混装一段 prefill 分块和 decode token；除非传入 `--enable-mixed-chunk`，否则关闭。 |
| `IDLE` | 不处理任何 token；当数据并行注意力的某个 rank 暂时没有任务时运行它，以确保集合通信同步对齐。 |
| `TARGET_VERIFY` | 投机采样阶段：由目标模型为草稿 token 评分验证。 |
| `DRAFT_EXTEND_V2` | 投机采样阶段：由草稿模型接收并消化已通过验证的 token。 |
| `PREBUILT` | PD 分离架构中的 decode 节点：KV 缓存已经从另一台服务器接收过来。 |
| `SPLIT_PREFILL` | 每次只运行几层神经网络的切分 prefill，用于 prefill-decode 复用调度。 |

在 SGLang 的命名体系里，任何需要为每条请求写入多个 KV 条目的前向过程都统称为“extend”。这也是为什么源码里把 `TARGET_VERIFY` 也归为 extend——目标模型需要对每条请求的多个草稿位置同时做一次前向计算，就像带着树状掩码的小规模 prefill。

## 代价：一步 decode 就是一长串微小核函数发射 {#s-forwardmode-and-cuda-graphs-the-cost-one-decode-step-is-a-long-list-of-small-launches}

一个 Transformer 层由一连串算子内核构成：归一化、QKV 投影、注意力、输出投影、第二次归一化以及 MLP。一个 28 层的模型每吐出一个 token 就要发射数百个核函数。在 prefill 阶段，每个核函数要处理数千个 token，算力耗时远超发射开销；而在 decode 阶段，每个核函数对每条请求只处理一个 token。

在批大小为 1 时，GPU 往往已经算完当前核函数，Python 进程却还没把下一个核函数发下来。最直觉的优化是把发射路径做快，比如减少 Python 调用层级。这固然能帮一点忙，但每个核函数依然需要 CPU 单独发起一次发射，总发射次数并没有减少。

**CUDA Graph（CUDA 计算图）：** 将一系列具有固定张量形状与显存地址的核函数发射过程提前录制下来，使 GPU 只需通过一次 CPU 调用即可整段回放。

```figure
id: fig-4-1
kind: comparison
title: 单步 decode 的逐个发射与整图回放对比
claim: 在即时（eager）模式下 CPU 必须逐层逐个发射每个核函数，而在图模式下只需一次回放调用就能跑完一整步已录制的 decode。
caption: 每列从上往下阅读。核函数名称对应一个典型 Llama 结构层内的算子。仅当批次大小匹配已捕获档位时才走右列路径。依据 v0.5.22 的 decode CUDA graph runner 绘制。
```

录制计算图是有代价的：每捕获一种形状都会占用额外的 GPU 显存，且运行时批次必须精确对齐某个已捕获的形状。SGLang 愿意为 decode 支付这份代价，并会把偏小的批次向上填充（pad）到下一个已捕获档位。

## SGLang 捕获哪些档位，何时放弃回放 {#s-forwardmode-and-cuda-graphs-what-sglang-captures-and-when-it-gives-up}

**捕获档位（Capture bucket）：** SGLang 在启动时为之录制 decode 计算图的一组离散批大小。在未开投机采样的情况下，v0.5.22 会捕获 1、2、4、8 和 12；从 16 到 256 每隔 8 捕获一个档位；超过 256 后至 511 每隔 16 捕获一个；再往上则每隔 32 捕获一个，直到最大档位为止。一个包含 13 条请求的批次会回放 16 的图，浪费掉 3 个填充槽位。

最大档位 `max_bs` 取决于 GPU 显存大小与张量并行度；若你没有显式传入 `--cuda-graph-max-bs-decode`，启动代码会自动选定默认值。

| GPU 显存 | 代表 GPU 型号 | TP 小于 4 时 decode `max_bs` | TP 大于等于 4 时 | `chunked_prefill_size` |
|---|---|---|---|---|
| 20 GB 以下 | T4、RTX 4080 | 8 | 8 | 2048 |
| 20 至 35 GB | A10、RTX 4090、RTX 5090 | 48 | 160 | 4096 |
| 35 至 60 GB | A100 40 GB、L40 | 32 | 160 | 4096 |
| 60 至 90 GB | H100、A100 80 GB | 256 | 512 | 8192 |
| 90 至 160 GB | H200 | 256 | 512 | 8192 |
| 160 GB 及以上 | B200、MI300X | 512 | 512 | 16384 |

一旦某个 decode 批次大于 `max_bs`，图执行器就无法回放，这一步会退回即时（eager）模式逐个发射核函数。此时不会报错也没有警告，只有调度器日志中该批次末尾会打印 `cuda graph: False`，同时单 token 延迟随即上升。

```figure
id: fig-4-2
kind: decision
title: 哪些 decode 批次能够回放计算图
claim: 当 decode 批次小于等于 max_bs 时回放最近的上界捕获图；一旦超过上限，则退回即时模式逐个发射核函数。
caption: 从左向右阅读。档位列表对应 v0.5.22 在 80 GB GPU、TP=1 且未开启投机采样时的默认配置。300 的批次会直接走即时模式。
```

对于 prefill，代码的做法并不一样。自 PR #29458（2026-07-01）合入后，CUDA 构建版本对 prefill 使用可分段图（breakable graph）。**可分段图（Breakable graph）：** 每遇到一个被标记为必须即时运行的算子就切断分段，即时运行该算子后再开启下一段捕获。这样哪怕模型里夹杂了一个不能进图的算子，其余算子依然能吃到计算图加速。在非 CUDA 平台上 prefill 图默认关闭，我们在 Mac 上的采集日志如实记录了这两点：

```listing
title: 启动日志与首批执行中的计算图状态
source: capture/out/server-default.log
lang: text
note: 节选自默认服务器日志的两行，省略了时间戳及批次行末尾字段。
---
… Disable prefill CUDA graph because cuda_graph_config resolved prefill.backend='disabled' (e.g. via --cuda-graph-backend-prefill=disabled or auto-disable rules).
… Prefill batch, #new-seq: 1, #new-token: 6, #cached-token: 0, token usage: 0.00, #running-req: 0, #queue-req: 0, #pending-token: 0, cuda graph: False, …
```

调度器的每一行批次日志末尾都有 `cuda graph:` 字段。在 CUDA 服务器上，务必盯紧 decode 批次的这一项输出。

以前基于 torch.compile 实现 prefill 计算图的旧路径已在 PR #42285 至 #42287 中陆续移除。如果你在某篇博客里看到“piecewise CUDA graphs use torch.compile”，那描述的是已经过时的旧实现。

## 一线报告中出现的延迟悬崖 {#s-forwardmode-and-cuda-graphs-the-cliff-in-field-reports}

Jarvislabs 的一份一线报告 {{field Jarvislabs 2026-05}} 在单张 H100 上以默认参数运行 Qwen2.5-7B：在 300 并发下，SGLang 的平均 token 间延迟为 17.72 ms，而 vLLM 为 12.28 ms；当放开并发上限后，延迟飙升至 100.92 ms 对 28.84 ms。该报告未记录具体的 SGLang 版本或服务器日志。

我们对此给出一个明确标注为假说的解释：那张 GPU 上的默认 decode `max_bs` 正是 256，而延迟悬崖恰恰出现在 256 之上。维护者们在更小显存的卡上也见过完全相同的拐点——20 至 35 GB 那一档的代码注释解释了缘由：早先的旧上限导致 32 及以上并发的所有 decode 批次全部退回即时模式，高并发吞吐远远落后于 vLLM {{code}}，于是 PR #37898 在 2026-09-04 把这一档的上限从 24 提高到了 48。

## 我们在 GB10 上的实测 {#s-forwardmode-and-cuda-graphs-what-we-measured-on-a-gb10}

前面分析的核函数发射代价，前提是算力极快的 GPU 配上较小的模型。我们特意测了另一种截然不同的组合：在单张 NVIDIA GB10 上运行混合专家模型 `Qwen/Qwen3-30B-A3B-Instruct-2507`。GB10 由 CPU 和 GPU 共享同一块统一内存，带宽远低于数据中心 GPU 的 HBM。

**我们实测**对比了两台服务器（并发 1 到 64 每档跑三个随机种子）。默认服务器在每一个 decode 批次都成功回放了计算图，日志均显示 `cuda graph: True`；而将两个阶段后端都设为 `disabled` 的对照服务器日志显示 `cuda graph: False`。两者的成绩几乎完全重合：

| 并发数 | 开启图的中位 TPOT | 关闭图的中位 TPOT | 开启图的输出 tok/s | 关闭图的输出 tok/s |
|---|---|---|---|---|
| 1 | 32.52 ms | 33.09 ms | 29.14 | 28.72 |
| 8 | 102.21 ms | 104.77 ms | 74.11 | 73.46 |
| 64 | 254.06 ms | 253.77 ms | 235.38 | 235.79 |

在[图 5.1c](#fig-5-1c)中两条曲线几乎叠在一起，但计算图在启动时依然付出了实打实的时间与内存：decode 图捕获花了 4.61 s 和 1.73 GB，prefill 图捕获花了 35.06 s 和 2.14 GB。

我们对这一结果的解读是：该模型在 batch 1 下跑一步 decode 本身就要约 32 ms，计算图省下的 CPU 发射耗时放在 32 ms 里微不足道——每一步都要从统一内存里读取被路由选中的专家权重，内存带宽才是决定速度的瓶颈。

## 我们在 L4 上的实测 {#s-forwardmode-and-cuda-graphs-what-we-measured-on-an-l4}

我们在 L4 上用稠密模型 `Qwen/Qwen3-8B` 做的第一轮对比测试其实测错了：当时显卡温度飙到 87°C 触发了温控降频，SM 核心频率掉到 360 MHz（满频为 2,040 MHz）。在严重降频的 GPU 上每一步都很慢，发射节省的时间完全淹没在噪声里，因此我们剔除了那批数据。正如[第 5.1 节](#s-sglang-benchmark-serving)所示，做任何基准测试都必须同步记录 GPU 频率和温度。

随后我们在冷却好的 L4 上重跑了这一对对照实验。当天同日对比的所有运行起始温度均不高于 72°C，凡中位 SM 频率低于 1,000 MHz 的轮次均重跑（最多重试三次）。第一对实验横跨 2026-10-16 与 2026-10-18 两天；我们在 2026-10-21 又连续重跑了两台服务器，两者拥有完全相同的 24,094 token KV 池。下表展示同日对比结果：

```listing
title: 同一规模批次在启用与关闭计算图下的日志对比
source: capture/gpu/out-l4/server-load-graphs-on-off.log
lang: text
note: 节选自第一对两天对比实验中 33 条运行请求时各一行 decode 日志，第一行回放了计算图，第二行运行即时模式。
---
[2026-10-16 20:32:22] Decode batch, #running-req: 33, #token: 19597, token usage: 0.81, cuda graph: True, gen throughput (token/s): 319.70, #queue-req: 0
[2026-10-18 18:01:00] Decode batch, #running-req: 33, #token: 20422, token usage: 0.85, cuda graph: False, gen throughput (token/s): 350.78, #queue-req: 0
```

| 并发数 | 中位 TPOT（开启 / 关闭） | 输出 tok/s（开启 / 关闭） | P99 ITL（开启 / 关闭） |
|---|---|---|---|
| 1 | 60.15 / 60.64 ms | 13.93 / 14.67 | 104 / 104 ms |
| 8 | 66.01 / 66.60 ms | 112.60 / 111.67 | 70 / 68 ms |
| 16 | 70.08 / 70.59 ms | 201.21 / 200.16 | 80 / 73 ms |
| 32 | 95.65 / 94.12 ms | 270.61 / 270.81 | 103 / 87 ms |
| 64（见下方说明） | 103.39 / 103.12 ms | 264.10 / 265.30 | 109 / 90 ms |

L4 服务器只捕获了最高 48 条运行请求的 decode 图，因此到 64 并发时，超过 48 条请求的批次在两台服务器上都退回了即时模式，最后一行不再反映计算图的差异。

**我们实测**在 L4 上计算图带来的差距同样很小。在 16 并发及以下，计算图在 60 至 70 ms 的单步中只省下了 0.5 到 0.7 ms，大约相当于 1%。从 2 并发往上，吞吐量差异在 1.2% 以内，1 并发时相差 5%。

反而在 16 和 32 并发时，关闭计算图的服务器测出了更低的 P99 ITL（且随机种子区间没有重叠）：分别为 73 对比 80 ms，以及 87 对比 103 ms。在这两个批大小下，开启组确实都在回放计算图。我们目前还没有确定这一差距的底层机理，因此只如实报告现象，不强行解释。

同一天在 GB10 上则完全没有这种差异：开启与关闭计算图在所有并发下的 P99 ITL 相差均不超过 7%，中位 TPOT 相差不超过 2%。

我们的解读是：8B 模型在 batch 1 下的每一步都要从显存读取约 16 GB 权重，计算图省下来的核函数发射耗时相比这笔权重读取实在太小了。

互动页面 [Inside an LLM Serving GPU](https://aiengineeringfromscratch.com/inside-an-llm-serving-gpu?graphs=off&users=1) 把 L4 上的单步 decode 拆解成了“读取权重”及之后的各个步骤。该链接直接打开单用户关闭计算图的运行状态：每个核函数的发射指令都要经由 PCIe 发送，在我们的第一对实验中这让单步耗时增加了 0.47 ms（升至 60.63 ms）。

## 我们的建议 {#s-forwardmode-and-cuda-graphs-our-position}

保持 CUDA Graph 开启，并根据你的流量规模正确定容。默认的 `max_bs` 适合中等并发；如果你的基准测试或线上峰值并发超过默认上限，压测前务必把 `--cuda-graph-max-bs-decode` 和 `--max-running-requests` 一并设到目标值。SemiAnalysis InferenceX 的测试配方 {{field InferenceX 2026-05}} 正是根据待测并发数同时推导这两个参数。

不要指望在每一台机器上计算图都能把缓慢的 decode 变快。在 GB10 上跑 MoE 模型时单步本身耗时几十毫秒，计算图对它的影响只有 3% 甚至更小；在 L4 上跑 8B 稠密模型也只省了大约 1%，而且在 16 和 32 并发下关闭图时的最大 token 间隔反而更短。在把延迟慢归咎于核函数发射路径前，先在你的卡上同时对比开与关的中位数和尾延迟。

也不要为了省显存而彻底关掉计算图。如果捕获阶段发生 OOM，请调低 `--cuda-graph-max-bs-decode` 或 `--mem-fraction-static`。彻底关闭 decode 计算图会让每个用户的每一个 token 都额外支付一遍发射开销。

v0.5.22 修改了两个与图相关的标志名称，老配方照搬会直接报错。`--disable-cuda-graph` 虽仍可用，但帮助文本已明确标记为弃用：

```listing
title: sglang serve --help 中已弃用的计算图标志
source: capture/out/serve-help.txt
lang: text
note: 节选自帮助文本末尾已弃用参数清单的两行。
---
  --disable-cuda-graph  Deprecated. Use --cuda-graph-
                        backend-{decode,prefill}=disabled instead.
```

而旧标志 `--cuda-graph-max-bs` 已经彻底消失了。我们把它传给 v0.5.22 的参数解析器时，进程直接退出并报错 `ambiguous option: --cuda-graph-max-bs could match --cuda-graph-max-bs-decode, --cuda-graph-max-bs-prefill`。

## 真实事故 {#s-forwardmode-and-cuda-graphs-incidents}

**数据并行注意力下捕获阶段显存溢出。** Issue #23769（2026-04-26）：DeepSeek-V4-Pro-FP8 在两节点共八张 H200 上于图捕获阶段崩溃退出。原因在于启用数据并行注意力时，计算图批大小是按每个 rank 独立计算的，导致捕获出的计算图远远超出了实际流量需要。修复方法是减小图批大小或调低 `--mem-fraction-static`。

**字段改名破坏了 Python API 兼容性。** Issue #36478（2026-08-26）：调用 `sgl.Engine(..., disable_piecewise_cuda_graph=True)` 抛出 `TypeError`，尽管命令行标志当时依然可用。这是因为 PR #23906 把该字段收进了分阶段图配置结构中，只保留了命令行别名。修复办法是改用 `cuda_graph_backend_prefill="disabled"`。

**新款 GPU 需要回退即时模式才能启动。** 来自 joshua8.ai 的一线报告 {{field joshua8 2026-01}} 在 RTX PRO 6000 Blackwell（SM120）上运行 SGLang 时，必须加上 `--disable-cuda-graph` 才能跑起来。面对刚上市的新架构显卡，做引擎横评前先确认图捕获本身能正常工作。

```takeaways
- 对你关心的每一个 decode 批次，检查调度器日志里的 cuda graph 字段。
- 跑基准测试前，将 --cuda-graph-max-bs-decode 和 --max-running-requests 设到你的峰值并发。
- 捕获阶段 OOM 时通过调小图批大小上限来解决，同时保持图功能开启。
- 调优计算图前，先在你的目标 GPU 和模型上实测对比开启与关闭的 decode 延迟。
- 把旧配置中的 --cuda-graph-max-bs 和 --disable-cuda-graph 替换为 v0.5.22 的分阶段标志。
```

Sources: capture/out/server-default.log, capture/out/serve-help.txt, capture/gpu/out-gb10/server-default.log, capture/gpu/out-gb10/server-no-cuda-graph.log, capture/gpu/summary/gb10.json, capture/gpu/incidents/l4-thermal-throttle.txt, capture/gpu/out-l4/server-load-graphs-on-off.log, capture/gpu/summary/l4.json (load.default, load.no-cuda-graph, load.graphs-on-b, load.graphs-off-b), python/sglang/srt/model_executor/forward_batch_info.py (ForwardMode), model_executor/model_runner.py (_forward_raw), model_executor/cuda_graph_config.py (default_prefill_backend), model_executor/runner/decode_cuda_graph_runner.py (can_run_graph), arg_groups/memory_hook.py (_handle_gpu_memory_settings), arg_groups/cuda_graph_hook.py (generate_decode_cuda_graph_batch_sizes), 与 server_args.py (已弃用标志)（v0.5.22）; 已安装 v0.5.22 软件包的参数解析器; PRs #23906, #29458, #37898, #42285; issues #23769 与 #36478; Hazy Research (2025-09-28), Jarvislabs (2026-05-18), joshua8.ai (2026-01-10), 与 SemiAnalysis InferenceX (2026-05-26) 一线报告; capture/gpu/out-l4/graphs-sameday-starts.log, capture/gpu/out-gb10/cuda-graph-max-bs-ambiguous.txt。
