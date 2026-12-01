# sglang.benchmark.serving

> 单次基准测试只测量一个并发度，因此你必须沿并发度做扫描，直到新增负载不再提高吞吐量、只会拉长排队等待。

队友在团队频道里发了一句：“SGLang 在我笔记本上能跑 255 token/s。”这个数字是真的，正来自我们的采集结果；但孤立来看它毫无意义。同一台服务端在一种负载下跑出这个吞吐时中位首字延迟是 0.8 秒，在另一种负载下则是 3.9 秒。不附带当时延迟的吞吐量，完全不能反映用户的真实体验。

学完本节后，你可以用站得住脚的参数运行 `sglang.benchmark.serving` 并读懂报告的每一行，能够找到“继续加并发不再划算”的拐点，还能分辨出自己本机的测试结论中哪些能迁移到 GPU 上、哪些不能。

## 我们运行的命令 {#s-sglang-benchmark-serving-the-command-we-ran}

被测服务端运行在采集用 Mac 上，使用单进程加载 `mlx-community/Qwen3-0.6B-4bit` 模型。本节所有本地测试均向这同一台服务端发压。

```listing
title: 被测服务端启动命令
source: capture/out/server-default.command.txt
lang: text
note: 采集套件实际启动该服务端的完整命令。
---
SGLANG_USE_MLX=1 sglang serve --model-path mlx-community/Qwen3-0.6B-4bit --disable-cuda-graph --host 127.0.0.1 --port 30000 --enable-cache-report --enable-metrics --mem-fraction-static 0.4
```

命令中有两个参数需要说明。SGLang 的 Apple 芯片指南仍保留了 `--disable-cuda-graph`，而 v0.5.22 的帮助信息已将其标为弃用，建议改用 `--cuda-graph-backend-{decode,prefill}=disabled`。此外在 MLX 后端上，除非加上 `--mlx-enable-sampling`，否则 decode 默认走贪心路径；基准测试客户端默认发送温度 0，因此客户端与服务端在此达成一致。

压测客户端使用 SGLang 自带的基准测试模块。我们分别以并发上限 1、8 和 32 运行了三次；并发上限 8 的命令如下：

```bash
python -m sglang.benchmark.serving --backend sglang --port 30000 \
  --dataset-name random --random-input-len 512 --random-output-len 128 \
  --random-range-ratio 1.0 --num-prompts 32 --max-concurrency 8 --seed 7
```

**模块路径已变更。**基准测试工具于 2026-06 迁入了 `sglang.benchmark` 包。`python -m sglang.bench_serving` 仍作为弃用别名保留，内部导入新模块；而 `python -m sglang.bench_one_batch` 与 `python -m sglang.bench_offline_throughput` 在 v0.5.22 已完全无法运行——[PR #40795](https://github.com/sgl-project/sglang/pull/40795) 于 2026-09-22 删除了这两个别名 {{code}}。如果某篇教程还在用这两个路径，它必然写于早期版本，里面的其他参数也值得怀疑。

## 改变结果的四个默认值 {#s-sglang-benchmark-serving-four-defaults-that-change-the-result}

客户端在真正测量前就做出了多项默认抉择，每一项都会显著改变你汇报的数值，而大多数公开发布的基准测试从不交代它们保留了哪些默认值。

| 设置项 | v0.5.22 默认值 | 对测试结果的影响 |
|---|---|---|
| `--random-range-ratio` | 0.0 | 每条提示词长度从 1 到指定长度之间均匀采样，因此平均提示词长度只有 `--random-input-len` 的一半左右 |
| `ignore_eos` | 开启 | 服务端忽略结束符，因此每个请求都会生成恰好 `--random-output-len` 个 token |
| `--request-rate` | `inf` | 所有请求在时刻 0 一次性发出，仅靠 `--max-concurrency` 限制并发 |
| `--warmup-requests` | 1 | 正式计时开始前先发送 1 个预热请求 |

第一行就是最常见的陷阱。按默认比例 0.0，`--random-input-len 512` 实际测出的平均提示词只有约 256 个 token——你的报告写着 512，实际干的却只有一半活。我们将该比例设为 1.0，报告印证了这一点：32 条 512 token 的提示词给出 `Total input tokens: 16384`。由于开启了 `ignore_eos`，结果给出 `Total generated tokens: 4096`，正好等于 32 乘以 128。

**我们的立场：**每次都显式传入 `--random-range-ratio 1.0`，否则就把实际长度分布写进报告里。隐藏长度分布的基准测试无法与任何其他结果对比。

## 逐块读懂测试报告 {#s-sglang-benchmark-serving-read-the-report-block-by-block}

```listing
title: 并发上限为 8 时的基准测试报告
source: capture/out/bench-random-c8.txt
lang: text
note: 节选自完整输出。已略去参数转储、进度条以及 P90 和 P95 行。
---
============ Serving Benchmark Result ============
Backend:                                 sglang
Traffic request rate:                    inf
Max request concurrency:                 8
Successful requests:                     32
Benchmark duration (s):                  16.02
Total input tokens:                      16384
Total generated tokens:                  4096
Request throughput (req/s):              2.00
Output token throughput (tok/s):         255.63
Peak output token throughput (tok/s):    440.00
Peak concurrent requests:                16
Total token throughput (tok/s):          1278.13
Concurrency:                             7.96
…
Median TTFT (ms):                        785.79
P99 TTFT (ms):                           2180.87
…
Mean TPOT (ms):                          23.02
Median TPOT (ms):                        22.52
…
Median ITL (ms):                         20.35
P99 ITL (ms):                            78.79
Max ITL (ms):                            1948.37
```

报告中的每一行都由基准测试模块的 `calculate_metrics` 函数计算，其中五行最容易被误读。

**Concurrency（平均并发度）：**所有请求的端到端延迟之和除以运行总时长，反映的是事后统计的平均在途请求数。此处在并发上限 8 下测得 7.96，只说明确实跑满了并发上限，别无他意。

**Peak concurrent requests（峰值并发请求数）：**测试被切分为每秒一个的时间桶，只要请求的生命周期触及某个 1 秒桶就会被计入该桶，该行报告所有桶中的最大计数。在同一秒内先结束一个请求、紧接着开始下一个请求，两者都会计入该秒，因此这个数字可以超过并发上限——这就是为什么上限为 8 时报告 16，上限为 32 时报告 64。

**TTFT：**从客户端发出请求到收到首个流式响应块的时间，包含排队、prefill 与网络传输。

**TPOT：**对单个请求而言，拿到首字之后的耗时除以剩余输出 token 数，即 `(latency - ttft) / (output_len - 1)`，报告给出跨请求的均值与分位数。**ITL：**把所有请求中相邻两个流式响应块之间的间隔汇总在一起；包含多个 token 的响应块仍只算作一次间隔。

**Max ITL：**全过程中最长的那一次停顿，此处为 1,948 ms。当时有新提示词正在执行 prefill，导致另一个请求在两个输出 token 之间硬生生等了将近两秒。中位 ITL 20 ms 完全掩盖了这次卡顿，而 P99 的 79 ms 也只露出了冰山一角。

```figure
id: fig-5-1b
kind: structure
title: 报告中每一行指标的计算来源
claim: Concurrency 与 Peak concurrent requests 均由运行结束后的请求时间戳算出，因此这两行都不等于你设置的并发上限。
caption: 按行从左到右阅读：报告行名称、calculate_metrics 中的公式、我们在并发上限 8 时的实测值。橄榄绿框表示客户端测量结果。来自 capture/out/bench-random-c8.txt 与 v0.5.22 的基准测试模块源码。
```

## 并发扫描与拐点 {#s-sglang-benchmark-serving-the-sweep-and-the-knee}

单次运行只能看见一个点；在并发上限 1、8 和 32 下跑三次，才能看见整条曲线的形状。

| 并发上限 | 输出 tok/s | 中位 TTFT | P99 TTFT | 中位 TPOT | 实测并发度 |
|---|---|---|---|---|---|
| 1 | 175.15 | 162.98 ms | 270.18 ms | 4.38 ms | 0.99 |
| 8 | 255.63 | 785.79 ms | 2180.87 ms | 22.52 ms | 7.96 |
| 32 | 252.74 | 3917.54 ms | 8262.86 ms | 93.61 ms | 31.94 |

**我们实测**了采集用 Mac 上的这组数据。并发上限从 1 提到 8 时，输出吞吐量提升 46%，中位首字延迟变慢 4.8 倍；从 8 提到 32 时，吞吐量反而下降约 1%，中位首字延迟又变慢 5 倍，中位每 token 耗时变慢 4.2 倍。

```figure
id: fig-5-1
kind: comparison
title: 吞吐量在并发上限 8 处见顶，延迟却继续飙升
claim: 将并发上限从 8 提到 32 没有带来任何吞吐增长，却让中位首字延迟慢了五倍。
caption: 左侧为各并发上限下的每秒输出 token 数，右侧为同并发上限下按统一坐标展示的中位 TTFT。橄榄绿柱为客户端实测值，玫瑰红标记已越过拐点的运行。来自 capture/out/bench-random-c1.txt、c8.txt 与 c32.txt。
```

拐点（knee）是指此后继续增加并发也不再提升吞吐量的临界点；在这台机器上，拐点就在 8 或更低处。越过拐点后，服务端已经没有空闲算力可榨取，新请求只能排队分摊同一批 decode 计算步。尽管如此，[第 2.2 节](#s-the-scheduler-loop-and-schedule-policy)的调度器依然会放行它们，因为这台 Mac 上的默认准入上限 `max_running_requests=4096` 远高于拐点。

**哪些结论能迁移到 GPU：**绝对数字不能迁移——Apple 芯片上的 0.6B 模型说明不了 H100 的性能；但曲线形态在我们测过的所有服务端上都重现了——每台服务都有自己的延迟拐点，越过拐点后延迟增速远超吞吐增速，而默认准入上限始终设在拐点之上很远的地方。

## 把同样的扫描当作实验在 GPU 上重跑 {#s-sglang-benchmark-serving-the-same-sweep-on-a-gpu-run-as-an-experiment}

在 GPU 上只跑一遍曾直接误导了我们。GPU 套件在单张 NVIDIA GB10 上用 Qwen3-30B-A3B 启动默认服务端，并对每个并发上限各跑了一次。

```listing
title: GB10 上的被测服务端启动命令
source: capture/gpu/out-gb10/server-default.command.txt
lang: text
note: GPU 套件实际启动该服务端的完整命令。
---
sglang serve --model-path Qwen/Qwen3-30B-A3B-Instruct-2507 --host 127.0.0.1 --port 30000 --enable-cache-report --enable-metrics --mem-fraction-static 0.7
```

在并发上限 8 时，那次单遍运行测得中位首字延迟 677.61 ms；到并发上限 32 时，反而变成了 390.38 ms。负载翻四倍，首字反而更快——没有任何排队理论能解释这件事。单次运行只是一个样本，而单个样本可能因为你看不见的原因出错。

于是我们按模型训练对比实验的标准重写了扫描流程。[扫描脚本](manuals/sglang-101/capture/gpu/sweep.py)对从 1 到 64 的每个并发上限使用种子 1、2 和 3 各跑三遍，并加上 `--output-details` 以保留每个请求的 TTFT 与 token 间隔；[汇总脚本](manuals/sglang-101/capture/gpu/summarize.py)则将三次运行归约为中位数、最小值与最大值。

| 并发上限 | 单次套件运行中位 TTFT | 三随机种子中位 TTFT（最小值至最大值） |
|---|---|---|
| 8 | 677.61 ms | 209.98 ms（185.25 至 216.02） |
| 32 | 390.38 ms | 416.37 ms（338.06 至 434.64） |

**我们实测**了同一张 GB10 上的两组结果（分别来自两台服务端进程：单次运行于 2026-10-17 分配了 227,243 token 的池，三随机种子扫描于 2026-10-16 分配了 234,600 token 的池）。在重复的三次测试中，677.61 ms 再也没有出现过；从并发上限 2 开始，首字延迟严格随并发上限增长而变慢，完全符合排队预期。

后来我们在那次单遍套件运行的日志里找到了假结论的根因：套件用同一个随机种子 7 连续向同一台服务端发压，期间从未清空前缀缓存。只要种子相同，客户端每次都会生成一模一样的头几批提示词 {{code}}，于是后续每一轮都在缓存里直接命中了前一轮的提示词：

```listing
title: 命中了上一轮缓存的测试日志
source: capture/gpu/out-gb10/server-default.log
lang: text
note: 并发上限 32 时套件运行的三条 prefill 日志。前两条准入了 29 个各只需计算 1 个新 token 的请求；第三条才是第一个缓存未命中的新提示词。行尾已截断。
---
[2026-10-17 14:23:00] Prefill batch, #new-seq: 14, #new-token: 14, #cached-token: 6879, token usage: 0.07, …
[2026-10-17 14:23:00] Prefill batch, #new-seq: 15, #new-token: 15, #cached-token: 7634, token usage: 0.07, …
[2026-10-17 14:23:47] Prefill batch, #new-seq: 1, #new-token: 510, #cached-token: 2, token usage: 0.01, …
```

**我们统计**了每次套件运行的 prefill 日志行：并发上限 8 时，64 条提示词里有 16 条在开跑前就已在缓存中；上限 32 时，128 条里有 64 条已在缓存中；上限 64 时，256 条里有 128 条已在缓存中。命中的提示词直接跳过 prefill，首字立刻返回——上限 32 时整整一半请求占了这个便宜，而上限 8 时只有四分之一。这正是中位首字延迟反常下降的原因。

```figure
id: fig-5-1c
kind: chart
title: GB10 上输出吞吐量随并发度的变化
claim: 同一测试点的三个随机种子结果高度吻合，因此每条曲线都是真实测量，曲线间的差距也是真实存在的。
caption: 从左到右阅读每条线，每条线代表一种服务端配置，阴影带为三个随机种子的最小值至最大值范围。模型为 Qwen3-30B-A3B，输入 512 token、输出 128 token。来自 capture/gpu/summary/gb10.json。
```

图中最宽的波动带出现在并发上限 8 的 EAGLE-3（从 86.93 到 107.23 tok/s），其余所有波动带均收敛在中位数的约 10% 以内。在这样的精度下，1.9 倍的差距毫无疑问是真实的：并发上限 64 时，FP8 跑出 440.86 tok/s，而 BF16 为 235.38 tok/s。关闭 CUDA graph 的曲线几乎与默认配置重合，[第 4.1 节](#s-forwardmode-and-cuda-graphs)解释了其中原因。

### 中位数掩盖了两个截然不同的群体 {#s-sglang-benchmark-serving-a-median-hides-two-populations}

传入 `--output-details` 会记录每个请求的首字时间。我们将并发上限 16 下三个随机种子的全部请求汇总排序并绘制成分布图。

```figure
id: fig-5-1e
kind: chart
title: 并发上限 16 下三次运行的 TTFT 分位数分布
claim: 约一半请求的等待时间比另一半长出数倍，因此中位数无法代表其中任何一组。
caption: 每条曲线由汇总请求排序后的 51 个分位点绘制而成（从最快到最慢），玫瑰红线标记 P90，时间轴为对数坐标。来自 capture/gpu/summary/gb10.json 中并发上限 16 的逐请求记录。
```

**我们实测**到 GB10 上出现了明显分化。在 BF16 下，较快的一半请求首字延迟仅 186.3 到 211.8 ms；而从第 68 百分位起，请求等待时间跃升至 1,639.8 到 1,743.4 ms——中位数为 237.6 ms，P90 高达 1,721.5 ms，相差 7.2 倍。FP8 也呈现同样的两极分化：较快一半为 122.7 到 139.5 ms，较慢一半为 589.9 到 1,162.2 ms。

EAGLE-3 的中位数最慢（579.3 ms），但尾部最短（P90 仅 1,007.4 ms）；相对地，它的每 token 耗时跨度最大——中位数 82.8 ms，P98 达 191.3 ms，因为每一步被接受的草稿 token 数都在波动。

**我们对这两群请求的解读：**是测试负载本身的构造制造了它们。由于 `--random-range-ratio 1.0` 固定了输出长度，每个请求都恰好生成 128 个 token，因此同时开始的请求会同时结束，它们的接替请求也会同一瞬间到达。于是每一波请求都得在前一波之后集体排队做 prefill。真实线上流量长度参差不齐；用固定长度测压时，请把 P90 看作突发波峰的代价，而不是普通请求的常态耗时。

前缀缓存提供了另一种可能的解释，我们无法排除它：在当时的扫描中，同一配置的所有并发档位共用了同一个服务端进程且从未刷新缓存，而每个随机种子在每一档都会重发相同的头一批提示词——也就是说，并发上限 16 的 64 条提示词里有 32 条刚刚在上限 8 那一档跑过。如果它们仍留在池中，就会有一半请求跳过 prefill。由于我们未保留那次扫描的完整服务端日志，无法事后核对缓存命中数。

随后我们在 L4 上而非 GB10 上验证了这一猜测。2026-10-23 我们在锁频 900 MHz 下对 Qwen3-8B 运行负载扫描，对比了每次运行前刷新缓存与不刷新缓存的差异：

```listing
title: 刷新与不刷新缓存下的中位 TTFT（L4 锁频 900 MHz，Qwen3-8B）
source: capture/gpu/out-l4/load-flushed-vs-unflushed.txt
lang: text
note: 仅展示中位 TTFT 行，已略去目标达成率与 P99 ITL 行。
---
median TTFT, flushed against unflushed
users   vLLM                                   SGLang
4       650 / 145 ms (4.5x)                    532 to 645 / 141 ms (3.8 to 4.6x)
8       951 to 978 / 264 to 274 ms (3.6x)      1,174 to 1,273 / 173 to 178 ms (6.6 to 7.3x)
16      1,550 to 1,587 / 294 to 295 ms (5.3x)  1,804 to 1,944 / 218 ms (8.3 to 8.9x)
…
```

在 L4 上，4 到 16 用户之间刷新缓存使 SGLang 的中位 TTFT 升高了 4 到 9 倍，而每 token 耗时变化不到 10%。这说明在 L4 上，绝大多数“快速组”正是由缓存命中造就的；至于 GB10，我们未重跑该对比，因此这两种解释在 GB10 上均保留可能。

### 我们在 L4 上验证了请求波峰效应 {#s-sglang-benchmark-serving-we-tested-the-waves-on-an-l4}

在改动归因变量之前，一切解读都只是假说。我们在单张 L4 上对 Qwen3-8B 以并发上限 16、64 条提示词运行扫描（每点三个种子），唯一改变的是把 `--random-range-ratio` 从 1.0 依次改为 0.5 和 0.0。

```listing
title: 固定长度下 L4 上出现的一次请求波峰
source: capture/gpu/out-l4/server-waves-default.log
lang: text
note: 比例为 1.0 时的一组连续五行日志。因为时间节奏正是重点，所以保留了时间戳。
---
[2026-10-17 15:54:33] Prefill batch, #new-seq: 8, #new-token: 4096, #cached-token: 1, token usage: 0.34, #running-req: 1, #queue-req: 0, #pending-token: 513, cuda graph: True, input throughput (token/s): 3509.80
[2026-10-17 15:54:34] Prefill batch, #new-seq: 8, #new-token: 3583, #cached-token: 0, token usage: 0.34, #running-req: 8, #queue-req: 0, #pending-token: 0, cuda graph: True, input throughput (token/s): 3503.78
[2026-10-17 15:54:35] Decode batch, #running-req: 16, #token: 8240, token usage: 0.34, cuda graph: True, gen throughput (token/s): 2.62, #queue-req: 0
[2026-10-17 15:54:37] Decode batch, #running-req: 16, #token: 8880, token usage: 0.37, cuda graph: True, gen throughput (token/s): 231.07, #queue-req: 0
[2026-10-17 15:54:40] Decode batch, #running-req: 16, #token: 9520, token usage: 0.40, cuda graph: True, gen throughput (token/s): 229.85, #queue-req: 0
```

日志把波峰写得一清二楚：当时只剩 1 个请求还在跑，说明另外 15 个请求刚刚同一时间结束，而它们的接替请求也同一瞬间涌入；调度器按最大 4,096 token 分成两块完成 prefill，随后 16 个请求又齐刷刷地一起进入 decode。

```figure
id: fig-5-1h
kind: chart
title: 固定长度用更慢的首字换来了平滑的解码流
claim: 固定长度下的中位 TTFT 为 1,996 ms、P99 ITL 为 82 ms，而混合长度下两者分别为 291 ms 与 300 ms。
caption: 实线为中位 TTFT，虚线为 P99 token 间延迟，每点三个随机种子，纵轴为对数坐标。梅红色为 BF16，绿色为 FP8 配合 FP8 KV 缓存。来自 capture/gpu/summary/l4.json。
```

| 长度比例 | BF16 中位 TTFT | BF16 P99 ITL | FP8 中位 TTFT | FP8 P99 ITL |
|---|---|---|---|---|
| 1.0 | 1,996 ms | 82 ms | 1,526 ms | 55 ms |
| 0.5 | 364 ms | 396 ms | 130 ms | 95 ms |
| 0.0 | 291 ms | 300 ms | 129 ms | 95 ms |

**我们实测**固定长度让 BF16 的首字慢了 6.9 倍，让 FP8 慢了 11.8 倍。FP8 在两个比例下的中位时钟分别为 1,185 与 2,040 MHz，因此 FP8 倍率中有一部分受了时钟影响；此外混合长度发送的总 token 也更少——随机种子 1 在比例 0.0 时只发了 17,870 个输入 token，而比例 1.0 发了 32,768 个，因此工作量本身也小了一截。

缓存也能解释另一部分差异：每个随机种子都是先跑 1.0 再跑 0.5 和 0.0，而 0.5/0.0 的每条提示词恰好都是 1.0 中对应提示词的前半段。BF16 的 24,094 token 池装不下 1.0 的全部 32,768 token，但 FP8 的 142,369 token 池全装下了。

工作量变少与缓存命中仍解释不了结果中另一半的现象：在混合长度下，P99 ITL 从 82 ms 飙升到了 300 ms。因为新提示词陆陆续续逐个到达，每一次 prefill 都会打断正在进行的 decode；而在固定长度下，prefill 只集中在波峰交替之间发生。

GB10 上的 Qwen3-30B-A3B（每点三随机种子）也呈现了完全一致的形态：固定长度下 BF16 中位 TTFT 为 1,650 ms、P99 ITL 为 169 ms，混合长度下则变为 320 ms 与 230 ms；FP8 则从 1,050 ms 与 92 ms 变为 188 ms 与 127 ms。两款不同的 GPU 与两款不同的模型呈现出同样的权衡，说明这来自负载形态而非硬件本身。

这两种设置其实测的是两种完全不同的服务场景：固定长度测的是突发波峰——首字较慢但后续出字顺滑；混合长度测的是稳态混杂流量——首字很快但出字流中常有卡顿。对比两个构建版本时保持 `--random-range-ratio 1.0` 以便精确复现；但在为线上设定延迟目标之前，务必也用真实长度分布测试一遍。

## 每次运行之间重置前缀缓存 {#s-sglang-benchmark-serving-reset-the-prefix-cache-between-runs}

一次测试结束后，前缀缓存仍保留着上一轮的 KV，这会改变下一轮的两件事：速度，以及有时甚至包括贪心输出文本（见[第 4.6 节](#s-deterministic-inference-and-logprobs)）。

为了量化速度影响，我们在同一台服务端上用同一个随机种子连续跑了四遍完全相同的负载（`Qwen/Qwen3-0.6B`，64 条提示词，并发上限 16，输入 512、输出 128）。测试跑在 L4 节点的第二张卡上（机主共享且未锁频），因此请只看比例，不要套用绝对时间。

```listing
title: 连续四次运行同一负载的中位 TTFT（ms）
source: capture/gpu/out-l4/prefix-cache-flush.txt
lang: text
note: 汇总表中的 SGLang 行，已略去 vLLM 行。
---
engine        fresh   repeat, not flushed   repeat after a flush   repeat, not flushed
SGLang 0.6B   394     82.5                  289                    77
…
```

未刷新缓存的重复运行测得的中位 TTFT 比冷启动首次运行低了约 4.8 倍；刷新缓存后 TTFT 回升到接近首次运行，而每 token 耗时变化不到 15%。

所有需要横向对比的测试，请严格遵循以下操作规程：

1. 每次运行都从空缓存开始。向 `sglang.benchmark.serving` 传入 `--flush-cache`，它会在预热请求之后调用 `/flush_cache` {{code}}；你也可以手动调用 `POST /flush_cache` 或重启服务端。
2. 确认刷新确实执行成功。服务端仅在既无运行中请求也无排队请求时才会清空缓存，否则接口返回 HTTP 400，日志打印 `Cache not flushed because there are pending requests` {{code}}。
3. 每次运行更换新的 `--seed`，确保客户端生成不同的提示词。
4. 记录缓存命中 token 数：运行前后分别从 `/metrics` 读取 `sglang:cached_tokens_total`；若服务端开启了 `--enable-cache-report`，每个 OpenAI 格式响应中也会返回 `usage.prompt_tokens_details.cached_tokens`。
5. 在测试结果旁注明缓存设置与命中 token 数。

我们的初始套件与多点扫描当时并未遵守这一规程：在每台服务端上，只有每个随机种子的第一档测试是从空缓存开始的。因此本页前面展示的部分 TTFT 数值可能偏低——在 GB10 上尤其明显，因为它的 KV 池大到足以装下我们发送过的每一条提示词。每 token 耗时受影响较小，因为缓存命中省去的是 prefill 工作，decode 工作量不变。

## 有效吞吐（Goodput）能找到吞吐量掩盖的拐点 {#s-sglang-benchmark-serving-goodput-finds-the-knee-that-throughput-hides}

在 GB10 上，由于 KV 池能容纳 234,600 个 token，BF16 的吞吐量直到并发上限 64 仍在上升。一条找不到拐点的吞吐曲线无法告诉你该停在哪里，但延迟目标可以。

**有效吞吐（Goodput）：**在指定延迟目标内完成的每秒请求数。我们的汇总脚本在“首字时间低于 1 秒且平均每 token 耗时低于 100 ms”时将该请求计入有效吞吐。

| 并发上限 | BF16 有效吞吐 | BF16 中位 TPOT | FP8 有效吞吐 | FP8 中位 TPOT |
|---|---|---|---|---|
| 4 | 0.44 req/s | 71.01 ms | 0.80 req/s | 38.60 ms |
| 8 | 0（单个种子最高 0.04） | 102.21 ms | 1.07 req/s | 54.96 ms |
| 16 | 0 | 154.24 ms | 1.10 req/s | 81.90 ms |
| 32 | 0 | 201.91 ms | 0 | 104.12 ms |

BF16 的有效吞吐在并发上限 4 处达到峰值；从上限 8 开始，中位请求每 token 耗时就已经超过 100 ms，有效吞吐归零——尽管此时原始吞吐量（74.11 tok/s）仍在继续上涨。FP8 则把延迟目标一直守到了并发上限 16。**我们的立场：**根据你的延迟目标下的有效吞吐来选定并发上限，吞吐量曲线只用来辅助解释原因。

并发上限属于闭环测试：每个客户端必须等上一条回答返回后才发下一条，因此服务端收到的工作量永远不会超过它能消化的速度。真实用户并不会彼此等待。`--request-rate` 则按泊松分布（Poisson）到达率发压——一旦服务端处理速度跟不上到达速率，排队队列就会无限拉长。我们在 0.5 到 16 请求/秒之间运行了同一模型（每点三个种子）。

```figure
id: fig-5-1d
kind: chart
title: 施加不同请求速率下的完成速率与达标速率
claim: FP8 在 1 req/s 施加负载下每秒达标完成 1.03 个请求，而 BF16 在任何速率下几乎都无法在目标内完成请求。
caption: 虚线为每秒完成请求数，实线为满足延迟目标的有效吞吐，阴影带为三个随机种子的范围。绿色为 FP8 配合 FP8 KV 缓存，梅红色为 BF16。来自 capture/gpu/summary/gb10.json 的速率扫描。
```

**我们实测**了 GB10 上的结果。在 0.5 req/s 时，BF16 的中位每 token 耗时就已经高达 177.5 ms；到达彼此重叠——按每秒 0.52 个、每条 128 token、每 token 177.5 ms 算，平均约有 12 个请求同时共享每一步 decode，结果只有 0.07 req/s 满足目标。FP8 在 1 req/s 及以下对所有请求都满足目标，到 2 req/s 时跌至 0.17。

在 16 req/s 时，BF16 每秒完成 3.88 个请求，P99 首字延迟达到 55,640.4 ms；FP8 每秒完成 8.26 个。在 4 req/s 及以下 GPU 时钟稳定在 2,496 MHz；到了 16 req/s，GPU 温度冲上 89 C，有 7.3% 的采样点触发了温控降频。因此 BF16 的最后一个数据点同时测出了“队列打满”和“显卡过热”。

我们在带 72°C 冷却等待的单张 24 GB L4 上用 Qwen3-8B 重跑了同样的开环扫描。

```figure
id: fig-5-1g
kind: chart
title: 24 GB L4 上的同一开环速率扫描
claim: 在 L4 上，FP8 在 4 req/s 负载下每秒达标完成 3.18 个请求，而 BF16 从 4 req/s 起达标数为零。
caption: 虚线为每秒完成请求数，实线为满足延迟目标的有效吞吐，阴影带为三个随机种子的范围。绿色为 FP8 配合 FP8 KV 缓存，梅红色为 BF16。来自 capture/gpu/summary/l4.json 的速率扫描。
```

**我们实测**到这块更小的显卡呈现出不同的曲线形状。两套配置在 1 req/s 及以下都能满足全部请求；2 req/s 时 BF16 守住了 0.88，从 4 req/s 起归零；FP8 则在 4 req/s 时仍保持 3.18 req/s 达标，是 BF16 最佳点的三倍。FP8 服务端还拥有 142,369 token 的池（BF16 为 24,094）；从 4 req/s 起，BF16 的 KV 池就已经耗尽见顶。

越过峰值后，给 BF16 施加越高的负载，它每秒完成的请求反而越少：4 req/s 时完成 2.01，8 req/s 时降至 1.91，16 req/s 时进一步跌到 1.62。硬件遥测解释了原因：中位 SM 时钟从 4 req/s 时的 1,320 MHz 跌到了 16 req/s 时的 465 MHz，在 16 req/s 下高达 70% 的采样触发了温控降频。在这张被动散热的 L4 上，过载不仅拉高延迟，还会直接砸穿吞吐量。

## 高请求速率下检查客户端本身 {#s-sglang-benchmark-serving-check-the-client-at-high-rates}

`sglang.benchmark.serving` 使用单个 Python 进程通过 asyncio 发送所有请求 {{code}}。2026 年的一项基准测试客户端研究发现，此类单进程客户端在高请求速率下会在客户端内部产生自己的排队积压，导致测得的 TTFT 与 TPOT 高于服务端的真实表现；该研究改为在多个进程中并发运行客户端。

我们未实测这一效应——我们的开环压测最高只到 16 req/s，且没有记录压测客户端的 CPU 占用率。在采信高请求速率下的 TTFT 之前，请先用“单进程客户端”与“两个各发一半速率的客户端进程”做一次对照。

## 在同一台服务端上对比两个客户端 {#s-sglang-benchmark-serving-compare-two-clients-on-one-server}

本节扫描表的数据来自默认温度 0 下的 `sglang.benchmark.serving`，而换用别的压测客户端对着同一台服务端也可能读出不同的数值。2026-10-23 我们针对同一台运行 `Qwen/Qwen3-0.6B` 的 vLLM 0.31.0 服务端依次运行了三款客户端：配合 `--backend vllm` 的本客户端、`vllm bench serve` 以及后者的 Rust 版本。所用 GPU 是节点上共享的第二张 L4；该卡虽然降频，但在全部测试期间始终稳定在 420 到 495 MHz。

```listing
title: 三款客户端测得的中位 TTFT（ms），各跑两轮
source: capture/gpu/out-l4/bench-client-bias.txt
lang: text
note: 仅列出 TTFT 表中温度为 0 的行，已略去温度 0.7 行与吞吐量表。
---
users   temperature   SGLang client    vllm bench       vllm bench, Rust
1       0             154, 164         149, 150         144, 144
…
16      0             1,077, 1,045     1,033, 1,027     1,088, 1,038
…
64      0             1,688, 1,838     1,624, 1,667     1,674, 1,789
```

- 我们的客户端测得的中位 TTFT 比 `vllm bench serve` 高 3% 到 10%；在 16 与 64 用户时测得的输出吞吐低 2% 到 8%（单用户时有一轮反常高于所有其他轮次，因此此处不报单用户差距）。
- Python 版与 Rust 版 `vllm bench serve` 的结果在噪声范围内基本一致。
- 各客户端的随机数据集生成的提示词 token 并不相同，因此小幅差异中有一部分可能源自提示词本身。
- 温度 0.7 相对温度 0 拉高了中位 TPOT：单用户时高出 10% 到 13%，16 与 64 用户时高出 3% 到 6%。

因此，不同公开结果之间百分之几的差距可能完全来自客户端差异。发布任何结果时，请一并报告所用客户端与采样温度。

## 每次运行都记录 GPU 时钟频率 {#s-sglang-benchmark-serving-record-the-gpu-clock-with-every-run}

我们在 NVIDIA L4 上做的第一轮扫描竟得出“CUDA graph 毫无作用”的结论：并发上限 1 下的中位每 token 耗时开启和关闭 CUDA graph 同为 103.4 ms，且三个种子跑出了 10.0 到 14.9 tok/s、跨度达中位数一半的巨大方差。直到我们在压测期间查看了 `nvidia-smi`：

```listing
title: 首次扫描期间的 L4 状态
source: capture/gpu/incidents/l4-thermal-throttle.txt
lang: text
note: 表头行与运行扫描的那张 GPU 的数据行。
---
index, temperature.gpu, power.draw [W], power.limit [W], clocks.current.sm [MHz], clocks.max.sm [MHz], clocks_event_reasons.active, clocks_event_reasons.sw_thermal_slowdown, clocks_event_reasons.hw_thermal_slowdown, clocks_event_reasons.sw_power_cap, utilization.gpu [%]
0, 87, 58.36 W, 72.00 W, 360 MHz, 2040 MHz, 0x0000000000000020, Active, Not Active, Not Active, 100 %
```

GPU 温度高达 87 C，软件温控降频已激活，SM 时钟从 2,040 MHz 跌到了 360 MHz。L4 是一张 72 W 的被动散热卡，且同机箱内的第二张卡当时也在跑其他任务。我们测出的只是一张发烫的显卡，与底下的服务端无关。

现在扫描脚本会每秒采样一次 `nvidia-smi`，写入每个运行旁的 `.gpu.csv` 文件；每次运行前最多等待 900 秒让 GPU 冷却至 `--cool` 阈值以下（默认 65 C；由于机箱里的 L4 基础温度偏高，我们设为 `--cool 72`）。汇总脚本会为每个数据点附上中位 SM 时钟、最高温度以及触发降频标志的采样占比。[图 5.1c](#fig-5-1c) 中的 GB10 负载扫描是在加入该采样器之前完成的，因此它紧凑的误差带是我们检查它的唯一依据。

我们用完全相同的命令配合冷却等待重跑了 L4 扫描。下图中玫瑰红曲线就是先前未记录遥测的降频扫描。

```figure
id: fig-5-1f
kind: chart
title: 同一张 L4 上的同一服务端：过热实测与冷却后实测
claim: 在同一张卡上运行完全相同的命令，过热扫描测得的吞吐量比冷却后低了高达 28%。
caption: 蓝色为冷却至 72 C 且记录了时钟的扫描，玫瑰红为最初无遥测的过热扫描，阴影带为三个随机种子的范围。模型为 Qwen3-8B，输入 512 token、输出 128 token。来自 capture/gpu/summary/l4.json 与 capture/gpu/summary/l4-throttled.json。
```

**我们实测**了 L4 上的差距：在并发上限 32 时，冷却扫描跑出 270.11 tok/s，而过热扫描只有 194.16 tok/s；在并发上限 1 时，中位每 token 耗时分别为 60.16 ms 对 103.38 ms。

即便是冷却后的运行也并未跑在满频上：其中位 SM 时钟在 1,080 到 1,515 MHz（上限 2,040）之间，在并发上限 1 与 64 最差的种子中仍有 41% 到 49% 的采样触发了温控位。冷却等待消除了最严重的热衰减误差，而记录下的时钟频率则告诉你还剩下多少偏差。

**我们的立场：**没有附带每次运行的时钟频率与温度的基准测试不能算作证据。先看时钟，再看吞吐。

## 我们的立场 {#s-sglang-benchmark-serving-our-position}

汇报时请给出仍能满足你延迟目标的最高并发度，并将该档位下的吞吐量与 p50、p99 TTFT 和 TPOT 一同报出。“在并发上限 8 下达到 255 tok/s，中位首字延迟 0.79 秒”是一份有效结果；单喊一句“255 tok/s”只是一句口号。

随后，在引擎外部强制卡住这个拐点并发度。引擎自身按显存推导出的上限要等到延迟早已不可接受之后才会触及显存耗尽。请在你的客户端、网关或 `--max-running-requests` 中设好上限，其数值直接取自上述扫描结果。

## 真实故障案例：手写压测脚本 {#s-sglang-benchmark-serving-the-incident-a-hand-written-script}

[Issue #3196](https://github.com/sgl-project/sglang/issues/3196) 曾报告 DeepSeek V3 在 8 张 H200 GPU 上只有 13 tok/s，而 DeepSeek 官方 API 有 60 tok/s {{issue #3196}}；另一名用户在两台 H100 节点上只测出 33 tok/s。排查发现压测脚本按空格切分英文单词来计数，还把首字等待时间（TTFT）算进了生成速率里。单词不是 token，TTFT 也不是 decode 时间，难怪脚本算出的速度远低于服务端实际水平。正确的做法是使用官方基准测试客户端，它按真实 token 计数并把 TTFT 与 TPOT 分开统计。

```takeaways
- 使用 `python -m sglang.benchmark.serving` 进行测量，切勿手写计时循环。
- 显式传入 `--random-range-ratio 1.0`，或明确声明所用的长度分布。
- 设定延迟目标前先用真实长度混合比测试，因为固定长度会制造请求波峰。
- 至少扫描三个并发上限档位，并绘制吞吐量与中位 TTFT 的对照图。
- 只在同一个并发档位下将吞吐量与 p50、p99 TTFT 及 TPOT 一同汇报。
- 把 Concurrency 读作实测平均并发，把 Peak concurrent requests 读作每秒桶最大计数。
- 在客户端或网关侧卡住拐点并发上限，因为引擎自身准入的上限要大得多。
- 每个测试点至少跑三个随机种子，并标出最低值与最高值范围。
- 根据延迟目标下的有效吞吐（goodput）来选定并发上限。
- 每次运行都记录并汇报 SM 时钟频率与 GPU 温度。
- 剔除或单列低于时钟基线的运行结果。
- 每次对比运行前都传入 `--flush-cache` 或调用 `POST /flush_cache`，并记录缓存命中 token 数。
- 高请求速率下若要采信 TTFT，先将客户端拆分为多进程测试对比。
- 每次汇报结果都标明所用客户端与温度，并保持两者固定。
```

Sources: python/sglang/benchmark/serving.py (calculate_metrics, argument defaults, flush_server_cache, --flush-cache, the asyncio client), python/sglang/benchmark/datasets/common.py (compute_random_lens), python/sglang/benchmark/datasets/random.py (sample_random_requests), python/sglang/srt/entrypoints/http_server.py (flush_cache), python/sglang/srt/managers/scheduler.py (flush_cache), python/sglang/srt/observability/metrics_collector.py (cached_tokens_total), python/sglang/srt/entrypoints/openai/usage_processor.py, python/sglang/bench_serving.py, PR #40795（均基于 v0.5.22, baa9befa）；capture/out/serve-help.txt, capture/out/server-default.command.txt, capture/out/server-default.log, capture/out/bench-random-c1.txt, capture/out/bench-random-c8.txt, capture/out/bench-random-c32.txt；capture/gpu/sweep.py, capture/gpu/summarize.py, capture/gpu/summary/gb10.json, capture/gpu/summary/l4.json, capture/gpu/summary/l4-throttled.json, capture/gpu/out-gb10/server-default.command.txt, capture/gpu/out-gb10/bench-random-c8.txt, capture/gpu/out-gb10/bench-random-c32.txt, capture/gpu/incidents/l4-thermal-throttle.txt；issue #3196；capture/gpu/out-l4/server-waves-default.log, capture/gpu/out-l4/waves-default-input-tokens.txt, capture/gpu/out-gb10/server-pools.log, capture/gpu/out-gb10/server-default.log；Chandrasekar 与 Kramberger, Identifying and Mitigating Systemic Measurement Bias in Production LLM Inference Benchmarks, arXiv 2605.24217 (2026-05)；capture/gpu/out-l4/prefix-cache-flush.txt, capture/gpu/out-l4/bench-client-bias.txt, capture/gpu/out-l4/load-flushed-vs-unflushed.txt。
