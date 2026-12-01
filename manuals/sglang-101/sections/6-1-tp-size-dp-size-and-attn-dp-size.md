# --tp-size、--dp-size 与 --attn-dp-size

> 张量并行让模型装得下，数据并行增加服务吞吐，而注意力数据并行则消除张量并行为 MLA 模型带来的 KV 缓存重复副本。

你手头有八张 GPU 和一个大模型。大多数人敲下的第一个参数是 `--tp-size 8`，模型也顺利加载了。但很快会有队友问：为什么在 640 GB 显存上跑 DeepSeek 模型，KV 缓存却装不下多少 token？答案就藏在 SGLang 如何将模型切分到多张 GPU 上，以及一个在 v0.5.22 中改变了语义的参数里。

学完本节后，你可以根据模型与 GPU 数量选择 `--tp-size`、`--dp-size` 和 `--attn-dp-size`。你还能说清哪些 GPU 分担哪些计算，并读懂仍在使用 `--enable-dp-attention` 的旧版配置教程。

## 一个模型世界，多种切分方式 {#s-tp-size-dp-size-and-attn-dp-size-one-world-many-ways-to-split-it}

**模型世界（Model world）：**共同持有一份完整模型副本的那组 GPU。SGLang 仅由两个数字构建它：当世界大小不等于 `tp_size` 乘以 `pp_size` 时，源码会直接报错 {{code}}。

**张量并行（TP）：**将每一层的权重矩阵切分为 `--tp-size` 份，每张 GPU 持有一份。每一层计算结束后再通过集合通信把结果合并。**流水线并行（PP）：**将完整网络层按顺序分配到不同 GPU 上，`--pp-size` 指定阶段数。

其余并行方式都只是对这同一个模型世界的再切分。注意力数据并行、专家并行和上下文并行都不会增加 GPU 数量，它们只是针对不同网络层，对 TP 组内的 GPU 重新分组。

记住这一心智模型，后续每个参数都会一目了然。TP 大小决定单份模型副本占用的 GPU 数量，其他并行宽度只是切分这组 GPU 的不同方式。

```figure
id: fig-6-1
kind: layers
title: 一个八卡 TP 组的三种切分方式
claim: 设置 --tp-size 8、--attn-dp-size 4 与 --ep-size 8 时，这八张 GPU 同时构成 1 个 TP 组、4 个注意力组和 1 个专家组。
caption: 每一行代表一类网络层，每个方块代表一张 GPU。注意力组按连续 rank 划分；当专家组大小等于 TP 组时直接复用 TP 组。来自 v0.5.22 的进程组构建源码。
```

上述所有参数的默认值均为 1 {{code}}。因此，不加任何并行参数运行 `sglang serve` 时，只会使用一张 GPU、一个调度器和一份模型副本。

## “数据并行”的两重含义 {#s-tp-size-dp-size-and-attn-dp-size-two-meanings-of-data-parallel}

**数据并行（DP）：**部署多份完整的模型副本，每份拥有各自的请求队列和 KV 缓存。搭配 `--dp-size 2` 和 `--tp-size 4` 会将八张 GPU 划分为两个各含四卡的模型世界。数据并行控制器进程负责将每个新请求分发给某一份副本 {{code}}。在非 PD 分离场景下，其默认策略 `auto` 会解析为 `round_robin`。

```figure
id: fig-6-1b
kind: tree
title: 控制器背后的两份数据并行副本
claim: 轮询策略会把相邻请求交替发往两个彼此不共享 KV 缓存的模型世界，导致重复前缀在另一副本上发生未命中。
caption: 从上到下阅读。控制器采用默认的 round_robin 策略，每个世界是由四张 GPU 组成的 TP 组并持有独立缓存。来自 v0.5.22 的数据并行控制器与服务参数钩子源码。
```

**注意力数据并行（Attention data parallelism）：**在单个 TP 组内部，注意力层以数据并行方式运行，而前馈层或专家层仍切分在全部 GPU 上。每个注意力组拥有自己的调度器、请求队列和 KV 缓存。搭配 `--attn-dp-size 4` 和 `--tp-size 8` 会得到四个各含两张 GPU 的注意力组。

在 v0.5.22 之前，同一个参数承载了这两种含义。`--dp-size` 原本统计模型副本数，但只要同时传入 `--enable-dp-attention`，它就改为统计注意力组数。Pull request [#41818](https://github.com/sgl-project/sglang/pull/41818) 用一句话说明了拆分原因：“`--dp-size` 有两种不同含义……每个读者都必须同时查看两个参数才能确定它到底指什么。”该变更合并于 2026-09-30。

v0.5.22 的源码对旧写法会执行以下三种处理 {{code}}：

| 传入参数 | SGLang 的处理方式 |
|---|---|
| `--dp-size 8 --enable-dp-attention` | 改写为 `--attn-dp-size 8 --dp-size 1`，并打印弃用警告 |
| `--attn-dp-size 8` | 新写法，对应相同的并行布局 |
| `--dp-size 2 --attn-dp-size 4` | 报错：不支持将模型副本与注意力数据并行组合使用 |

弃用警告中给出了新参数名，源码注释还注明将在 2026-12-31 之后移除旧参数 {{code}}。网上许多 DeepSeek 部署教程仍在使用旧写法；它们目前还能运行，但会在后续版本中失效。

## 为什么注意力层需要专属的数据并行模式 {#s-tp-size-dp-size-and-attn-dp-size-why-attention-gets-its-own-data-parallel-mode}

DeepSeek 模型采用多头潜在注意力（MLA）。MLA 为每一层的每个 token 存储一条压缩后的潜在向量，即相当于只有 1 个 KV “头”。[第 3.1 节](#s-kv-bytes-per-token-and-the-kv-pool)推导过它的体积。张量并行无法将这唯一一个头切分到多卡上，因此在 `--tp-size 8` 下，每张 GPU 都必须保存所有 token 的完整潜在缓存——八张 GPU 上实际上存了八份一模一样的 KV 缓存。

SGLang 团队在 v0.4 引入该模式时正是基于这一原因 {{team 2024-12}}。启用注意力数据并行后，每个注意力组只保存自己所处理请求的 KV，整台服务器的 KV 总容量随组数成倍增长。团队报告在 DeepSeek 模型上实现了最高 1.9 倍的 decode 吞吐提升，这是他们的宣称数据。

对于采用分组查询注意力（GQA）的稠密模型，这一理由并不成立。GQA 本身拥有多个 KV 头，张量并行已经能直接将缓存切分到各卡，无需额外产生副本。

## 开启注意力数据并行后会连带改变什么 {#s-tp-size-dp-size-and-attn-dp-size-what-attention-data-parallelism-changes-for-you}

开启注意力数据并行会在没有对应独立参数提示的情况下连带修改另外两项配置 {{code}}：

- `chunked_prefill_size` 会除以 `--attn-dp-size`。你在单卡上调优好的分块大小，在每个注意力组内会相应变小。服务端日志会打印旧值与新值。
- `schedule_conservativeness` 会乘以 0.3。这意味着调度器在准入新请求时，为未来生成 token 预留的空间会更小。该预留机制见[第 2.3 节](#s-admission-and-retraction)。

第一项变化最容易让人措手不及。如果团队先前用 `--chunked-prefill-size 8192` 测好了 TTFT，随后加上 `--attn-dp-size 8`，实际每组运行的块大小就会变成 1024 个 token，长提示词需要更多调度步才能完成 prefill。

## 我们的立场 {#s-tp-size-dp-size-and-attn-dp-size-our-position}

只把张量并行用于让模型装进显存，不要过度切分。需要扩容吞吐时，请使用数据并行副本——既可以在单服务内设置 `--dp-size`，也可以将多台独立服务端挂在[第 6.4 节](#s-sgl-model-gateway)介绍的网关之后，但务必让每份副本拥有相近的 KV 池大小。我们实测的那对副本 KV 池不均等，结果在所有负载下都跑输单卡。仅对 DeepSeek、Kimi 这类 MLA 混合专家模型将 `--attn-dp-size` 设为与 `--tp-size` 相等；对于稠密 GQA 模型，则保持其为 1。

一篇一线工程报告印证了这一优先级。一支学生团队在 H100 与 H200 节点上为竞赛调优 DeepSeek-R1 {{field Lowndes 2025-11}}。直接采用 `--tp 16` 时离线吞吐约为 5.9k token/s；他们在单台 H200 节点上采用 TP4 配合 DP4、PP2 与注意力数据并行的最佳布局，则跑出了 17,417 token/s。不过应仅把这组数字视作参考样本，因为那篇[技术文章](https://luca.lowndes.net/blog/sglang-optimisations)对 `--mem-fraction-static` 的解释并不准确。

蚂蚁集团在生产环境中也做出了类似选择。他们的 DeepSeek-R1 decode 服务运行在两台节点上，采用 16 组注意力并行与 16 路专家并行 {{field Ant-Group 2025-09}}。

## 跨多台节点部署 {#s-tp-size-dp-size-and-attn-dp-size-several-nodes}

单个模型世界可以跨越多个机器，由三个参数共同描述 {{code}}：

| 参数 | 默认值 | 含义 |
|---|---|---|
| `--nnodes` | 1 | 单个模型世界跨越的机器数量 |
| `--node-rank` | 0 | 当前机器的编号，从 0 开始 |
| `--dist-init-addr` | 无 | 各 rank 汇聚并建立进程组的 `host:port` 地址 |

只有 0 号节点运行 Tokenizer 与 HTTP API，其余节点仅运行各自调度器进程和一个小型健康检查服务 {{code}}。负载均衡器应指向 0 号节点。同时务必保证相邻 rank 位于同一台物理机内，因为 TP 组由连续 rank 组成，其集合通信依赖单机内部的高速互联。

一个真实故障说明网络细节如何让整套部署瘫痪。有用户跨节点运行注意力数据并行并在 `--dist-init-addr` 中传入了 IPv6 地址（[issue #19953](https://github.com/sgl-project/sglang/issues/19953)）。服务端在向调度器发送首条消息时永久挂起，没有任何请求得到处理。原因是控制器绑定 ZeroMQ 套接字时未开启 IPv6 支持。issue 讨论中提出了修复方案，但我们未能确认其是否已合入。

## 应该测量什么 {#s-tp-size-dp-size-and-attn-dp-size-what-to-measure}

在增加 GPU 之前，先用[第 5.1 节](#s-sglang-benchmark-serving)的基准测试测出单份副本的基线。观察[第 5.2 节](#s-the-metrics-endpoint)中的 `sglang:num_queue_reqs` 和 `sglang:token_usage`。若排队请求持续增长而 token 使用率维持低位，说明瓶颈在算力，增加副本能带来收益；若 token 使用率接近 1.0，则瓶颈在 KV 显存，应优先减小单 token 的 KV 缓存体积。

开启注意力数据并行时，请监控 `sglang:dp_attention_token_imbalance_ratio`。它报告最繁忙注意力组的 token 数与平均值的比值，1.0 表示完全均衡。即便在单台 Mac 上，我们的 `/metrics` 采集结果也已导出该指标，因此你可以在真正上线多卡前就把它配进监控面板。

## 两张 L4 上发生了什么 {#s-tp-size-dp-size-and-attn-dp-size-what-happened-on-two-l4s}

我们在同一台机器上配了两张 NVIDIA L4 显卡，其中第二张卡上还运行着另一团队的两个小 Pod，各占用 1,746 MiB 显存。我们用 `--tp-size 2` 启动 `Qwen/Qwen3-8B`，服务端在 NCCL 初始化后两秒便中止退出。

```listing
title: 张量并行拒绝显存不均衡的双卡配置
source: capture/gpu/incidents/l4-tp-unbalanced-memory.txt
lang: text
note: 服务端日志中的调度器异常，其余行已省略。
---
RuntimeError: The memory capacity is unbalanced. Some GPUs may be occupied by other processes. pre_model_load_memory=18.28375244140625, local_gpu_memory=21.70391845703125, local_gpu_memory * 0.9=19.533526611328124
```

在加载权重前，每个 rank 都会检测本卡剩余显存，进程组取所有卡中的最小值。如果该最小值低于本地剩余显存的 90%，服务端就会中止启动 {{code}}。第二张卡仅剩 18.28 GB，低于检查要求的 19.53 GB。v0.5.22 中没有任何参数可以关闭该检查。

这项检查拦得非常正确。TP 组内每张卡都持有一样多的权重分片和同样大小的 KV 池，容量最小的那张卡决定了全组的上限。在共享机器上，请为 TP 组分配整张独占的 GPU。由于各副本独立测算自己的 KV 池，`--dp-size 2` 不执行这项检查，因此在同一对显卡上成功启动了。

## 同一对显卡上的数据并行反而跑输单卡 {#s-tp-size-dp-size-and-attn-dp-size-data-parallelism-on-the-same-pair-lost}

我们原本以为两份副本的吞吐量会接近单卡的两倍，结果却连单卡都不如。我们运行了[第 4.3 节](#s-quantization)的闭环并发扫描，每个并发点跑三个随机种子，每个请求输入 512 个 token、输出 128 个 token。第一次运行使用单张 L4，第二次在两张卡上使用 `--dp-size 2`。

```listing
title: 两份副本，两个悬殊的 KV 池
source: capture/gpu/out-l4/server-dp2.log
lang: text
note: 启动日志行，以及 2026-10-17 07:26 在 64 个运行中请求时的四条 decode 日志。已略去时间戳。
---
… DP0] Load weight end. elapsed=3.61 s, type=Qwen3ForCausalLM, avail mem=6.59 GB, mem usage=15.28 GB.
… DP1] Load weight end. elapsed=3.73 s, type=Qwen3ForCausalLM, avail mem=3.17 GB, mem usage=15.28 GB.
… DP0] KV Cache is allocated. dtype: torch.bfloat16, #tokens: 24094, K size: 1.65 GB, V size: 1.65 GB
… DP1] KV Cache is allocated. dtype: torch.bfloat16, #tokens: 2925, K size: 0.20 GB, V size: 0.20 GB
… DP1] Decode batch, #running-req: 4, #token: 2385, token usage: 0.82, cuda graph: True, gen throughput (token/s): 25.48, #queue-req: 59
… DP0] Decode batch, #running-req: 1, #token: 590, token usage: 0.02, cuda graph: True, gen throughput (token/s): 9.67, #queue-req: 0
… DP1] Decode batch, #running-req: 4, #token: 2545, token usage: 0.87, cuda graph: True, gen throughput (token/s): 25.79, #queue-req: 59
… DP0] Decode batch, #running-req: 3, #token: 1665, token usage: 0.07, cuda graph: True, gen throughput (token/s): 9.49, #queue-req: 0
```

由于那两个外部 Pod 占用了显存，第二张卡加载权重后只剩 3.17 GB 可用空间，而第一张卡有 6.59 GB。**我们实测**第二份副本的 KV 池只有 2,925 个 token，仅是第一份的八分之一——四个 640 token 的请求就会把它塞满。

但控制器依然每隔一个请求就往那份小副本发送一次，因为 `round_robin` 既不看 KV 池也不看排队长度。基准测试同时维持 64 个在途请求：在并发 64 时，其中 63 个都挤在小副本上，4 个在跑、59 个在排队；而大副本只跑着 1 到 3 个请求，KV 池利用率仅 2% 到 7%。在小副本归还并发槽位之前，客户端根本无法把更多请求派发给大副本。

```figure
id: fig-6-1c
kind: chart
title: 两份模型副本的服务能力反而不如单份
claim: 单张 L4 达到了 270 token/s，而共享了第二张卡的 --dp-size 2 峰值仅 64，并在降频后跌至 42。
caption: 输出吞吐量随最大并发度的变化，每个点三个随机种子。梅红色为单张 L4，玫瑰红色为第二张卡被共享时的 --dp-size 2 双卡 L4。来自 capture/gpu/summary/l4.json。
```

**我们实测**尾延迟同样损失惨重。在并发 64 下，三个随机种子的 p99 TTFT 中位数在单卡 L4 上为 33.4 秒，而在双副本上飙升至 391 秒。单卡运行于 2026-10-16，双卡运行于 2026-10-17。双卡在 32 和 64 并发时的时钟频率分别为 765 MHz 和 675 MHz，低于我们的时钟基线，而单卡则为 1,320 MHz 和 1,080 MHz，因此部分差距也源自降频。

即使在并发 4 及以下，双副本也已经慢了 16% 到 41%（具体原因我们未单独隔离）。单用户时双卡每 token 耗时 79.6 ms，而单卡在更高主频下为 60.2 ms。

[第 5.1 节](#s-sglang-benchmark-serving)的开环扫描给出了相同结论。按固定到达速率发压时，双副本在延迟目标内最多完成每秒 0.21 个请求，而单张 L4 达到了 0.96 个。

随后我们实测了两种潜在改进配置中的一种：`--load-balance-method total_tokens` 会把每个请求发往当前持有最少 token 的副本。

```listing
title: 同一对不均衡双卡改按 token 数路由
source: capture/gpu/out-l4/server-dp2-tokens.log
lang: text
note: 启动时的两个 KV 池。第二张卡依然处于共享状态，因此其副本仅拥有八分之一的池容量。
---
[2026-10-19 00:24:05 DP0] KV Cache is allocated. dtype: torch.bfloat16, #tokens: 24094, K size: 1.65 GB, V size: 1.65 GB
[2026-10-19 00:24:06 DP1] KV Cache is allocated. dtype: torch.bfloat16, #tokens: 2925, K size: 0.20 GB, V size: 0.20 GB
```

**我们实测**该方法相对轮询提升巨大，但仍落后于单张显卡。这三次运行分别记录于 2026-10-19、2026-10-17 和 2026-10-16。

在 64 用户下，按 token 路由的双卡输出吞吐达到 114.7 tok/s，高于轮询的 41.7 tok/s，但仍低于单卡 L4 的 250.9 tok/s；在 8 用户下为 92.1 tok/s，对比轮询的 64.2 和单卡的 112.6。64 用户下的中位 TTFT 从 4,763 ms 降至 3,977 ms。该运行在 64 用户时的中位时钟为 1,020 MHz，高于轮询运行时的 675 MHz，因此部分收益也可能来自显卡主频回升。

另一种方案是将两台独立服务端挂在[第 6.4 节](#s-sgl-model-gateway)的网关后并分别配置权重，我们未对其进行实测，也未测量 KV 池均等的双卡组合。在我们的不均衡双卡上，`--dp-size 2` 在所有负载下都落败了。只有当每份副本拥有相近的 KV 池容量时，数据并行才能真正扩展服务能力。在把各卡吞吐相加之前，先核对每个 `DP` rank 的 `#tokens` 启动日志行。

```takeaways
- 将 --tp-size 设为能装下模型及其 KV 缓存的最小 GPU 数。
- 仅在每份副本拥有相近 KV 池容量时，才用 --dp-size 副本或独立服务端扩容。
- 仅对 MLA 混合专家模型将 --attn-dp-size 设为等于 --tp-size。
- 依赖 --dp-size 之前，先核对每个 DP rank 的 #tokens 日志行。
- 将旧教程中的 --dp-size N --enable-dp-attention 改写为 --attn-dp-size N。
- 开启注意力数据并行后，务必重新核对分块 prefill 大小。
- 将请求发往 0 号节点，并保证每个 TP 组位于同一台物理机内。
```

Sources: python/sglang/srt/distributed/parallel_state.py (initialize_model_parallel), python/sglang/srt/distributed/bootstrap.py (_check_tp_memory_balance), capture/gpu/incidents/l4-tp-unbalanced-memory.txt, capture/gpu/out-l4/server-dp2.log, capture/gpu/summary/l4.json, python/sglang/srt/arg_groups/fields/parallel.py, python/sglang/srt/arg_groups/parallel_hook.py (handle_deprecated_dp_attention, handle_data_parallelism), python/sglang/srt/server_args.py, python/sglang/srt/entrypoints/engine.py, 与 python/sglang/srt/managers/data_parallel_controller.py（均基于 v0.5.22）；capture/out/metrics.txt；Pull request #41818, issue #19953；LMSYS, "SGLang v0.4", 2024-12-04；Luca Lowndes, "SGLang optimisations", 2025-11-07；Ant Group on the LMSYS blog, 2025-09-26；capture/gpu/out-l4/server-dp2-tokens.log, capture/gpu/summary/l4.json (load.dp2-tokens)。
