# 看懂别人的 SGLang 基准测试

> 公开的 SGLang 测试结果取决于版本、负载形态、显存预算、图捕获上限与算子内核，因此看数字之前先看这五项。

网上被转述最多的 SGLang 数字是“比 vLLM 快 29%”：每秒 16,215 token 对 12,553 token。它出自分析机构 AIMultiple 于 2026-01-25 更新的一项离线测试 {{field AIMultiple 2026-01}}。那篇文章将 SGLang 标注为 "v0.2.3"，旁边对照的却是 vLLM 0.11.0——中间隔了大约两年的版本演进。至少五篇后续文章转引了这组数字，其中一些甚至挂上了别家公司的名号，但没有一篇重跑过这项测试。

学完本节后，你可以把任何一份公开的 SGLang 基准测试拆解为它的五项输入，判断它是否适用于你的场景并点出背后的机制，还能说清独立测试究竟在哪些结论上达成了一致——这个清单比标题党宣传短得多。

## 每项结果背后的五个输入 {#s-reading-other-peoples-benchmarks-the-five-inputs-behind-every-result}

任何基准测试结果都是五个输入共同作用的函数，绝大多数公开报告之间的矛盾都能追溯到其中之一。

1. **负载形态。**输入长度、输出长度、并发度以及提示词重复比例。只有前缀发生重复时基数缓存才起作用；长输入考验 prefill；高并发考验调度器与 KV 池。
2. **显存预算。**不显式设置时，SGLang 会按 GPU 显存自动计算 `--mem-fraction-static`，而 vLLM 默认采用 `--gpu-memory-utilization 0.9`。只调了一边而不调另一边，对比的就是两个完全不同大小的 KV 池。
3. **CUDA graph 上限。**decode 步只有在批大小不超过上限时才重放捕获好的 CUDA graph；一旦超过，decode 便退回 eager 模式逐个启动内核。[第 4.1 节](#s-forwardmode-and-cuda-graphs)解释了这一机制。
4. **算子内核路径。**注意力后端、MoE 内核与量化格式。下文多份报告的胜负，纯粹取决于某张 GPU 上当时有没有对应的加速内核。
5. **版本与日期。**曾有分析机构在完全相同的 AMD GPU 上测同一款模型，相隔 26 天先后得出每卡 20.4 与 2,256 token/s 的结果。

**源码表明**第三项输入是在启动时根据 GPU 显存自动设定的：以张量并行小于 4 的 80 GB H100 为例，默认 decode 图上限为 256，分块 prefill 大小为 8,192；而在 32 GB 显卡上，该上限为 48——它于 2026-09-04 刚刚从 24 调高，源码注释直言旧上限导致高并发吞吐远远落后于 vLLM {{code}}。

## 采信数字前先问六个问题 {#s-reading-other-peoples-benchmarks-six-questions-before-you-trust-a-number}

```figure
id: fig-5-3
kind: decision
title: 审视公开 SGLang 基准测试的六个问题
claim: 只要在版本或负载形态这两个问题上不过关，不管数字看起来多大，对你的服务端都没有参考价值。
caption: 从上到下阅读。每个问题要么放行进入下一关，要么落入玫瑰红框所示的有限适用结论。来自本节引用的各份一线工程报告。
```

1. **是否写明了 SGLang 版本？**不写版本，数字描述的就是一个未知构建。
2. **测试负载是否匹配你的业务？**互不重复的随机提示词，完全代表不了带有超长共享系统提示词的对话服务。
3. **两端引擎的显存预算是否对齐？**
4. **测试并发度是否超过了 decode 图捕获上限？**如果超过了，它测的是 eager decode。
5. **参数名是否按语义正确映射？**同一概念在两个引擎中的参数名并不相同。
6. **是谁出钱做的测试？**GPU 云厂商、硬件厂商、竞争对手或 SGLang 团队各自都有偏爱某种结论的立场。

## 独立测试达成一致的结论 {#s-reading-other-peoples-benchmarks-where-independent-tests-agree}

以下报告均出自 SGLang 团队之外的测试者，表格右侧列出了前文各节对应的底层机制。

| 结论 | 一线工程报告 | 底层机制 |
|---|---|---|
| 无重复提示词的稠密模型：打成平手 | Spheron 用 SGLang 0.5.9 在单张 H100 跑 Llama 3.3 70B FP8（50 用户）：1,920 对 1,850 tok/s；Modal 在 8 张 H100 上双方均为约 17 req/s；Varad More 在 A10G 上 7B~9B 模型差距在 3% 以内 | 两套引擎如今共用同一批算子家族、分页 KV 与连续批处理 |
| 重复前缀：SGLang 胜出，但幅度小于传闻 | Steve Rawlinson 用 SGLang 0.5.6 在双 H100 上单用户首字 583 ms 对 2,141 ms；RunPod 在 7k 缓存上下文上单流 35.0 对 32.8 tok/s；Varad More 在 16 个模型中的 10 个上 SGLang 快 20~40 ms | 基数缓存，见[第 3.3 节](#s-radixcache) |
| 长提示词：首字更慢，后续出字更快 | Jarvislabs 在单 H100 上 60 用户跑 16k 提示词：首字 10,802 ms 对 1,874 ms，每 token 耗时 63~81 ms 对 97~120 ms | 8,192 token 的分块 prefill 拆分长提示词，保护了运行中的 decode |
| 默认配置下极高负载：decode 延迟崩溃 | Jarvislabs 不设并发上限测试：平均 ITL 100.92 ms 对 28.84 ms | 很可能因为 decode 超过了 256 的图上限（这是我们的推测，非原文归因） |
| 多卡 DeepSeek 类 MoE：SGLang 是行业标杆 | SemiAnalysis InferenceMAX 将 SGLang 选为 DeepSeek R1 默认引擎；Crusoe 通过审计的 MLPerf v6.1 结果使用 SGLang 0.5.15.post1 跑在 512 张 MI355X GPU 上 | 注意力数据并行与专家并行，见[第 6.2 节](#s-moe-serving-deepep-and-eplb) |
| 投机解码：利好大卡，拖慢小卡 | InferenceX 在 B200 上用 GLM-5 配 MTP（4 用户）：每 token 耗时从 18.43 ms 降至 9.92 ms；Varad More 在 A10G 上反而慢 7%~28% | 草稿模型开销与接受率之比，见[第 4.4 节](#s-speculative-decoding) |

相关链接：[Spheron](https://www.spheron.network/blog/vllm-vs-tensorrt-llm-vs-sglang-benchmarks/) {{field Spheron 2026}}、[Modal](https://modal.com/llm-almanac/summary) {{field Modal 2025-06}}、[Varad More](https://github.com/varad-more/inference-engine-benchmark-system) {{field Varad-More 2026-04}}、[Steve Rawlinson](https://rawlinson.ca/articles/vllm-vs-sglang-performance-benchmark-h100) {{field Rawlinson 2025-12}}、[RunPod](https://runpod.ghost.io/when-to-choose-sglang-over-vllm-multi-turn-conversations-and-kv-cache-reuse/) {{field RunPod 2025-06}}、[Jarvislabs](https://jarvislabs.ai/blog/vllm-sglang-trtllm-comparison) {{field Jarvislabs 2026-05}}、[SemiAnalysis](https://newsletter.semianalysis.com/p/inferencemax-open-source-inference) {{field SemiAnalysis 2025-10}}、[Crusoe](https://www.crusoe.ai/resources/blog/serving-5-75-million-tokens-per-second-crusoes-mlperf-inference-v6-1-results-on-amd-mi355x) {{field Crusoe 2026-09}} 以及 [InferenceX](https://inferencex.semianalysis.com/blog/mi355x-glm5-fp8-sglang-40-cheaper-than-b200) {{field InferenceX 2026-05}}。

阅读这些数字时务必带上前提条件：Rawlinson 将 SGLang 显存留在默认值而把 vLLM 设为 0.9，因此两边 KV 池不同；Jarvislabs 没有记录任何一方的引擎版本；Spheron、RunPod、Modal 和 Jarvislabs 都是出售 GPU 算力的云厂商（有动机做对比测试，但没有偏袒某个引擎的理由）。上述仅有 Crusoe 的结果经过了外部审计，其 p99 每 token 耗时为 79.98 ms（上限 80 ms）。

```figure
id: fig-5-3b
kind: structure
title: 六项一致结论及其背后的机制
claim: 本节列出的每一项独立测试结果，都能追溯到一条可以在你自己服务端上验证的机制。
caption: 按行从左到右阅读：负载形态、报告结论以及对应的 SGLang 机制。橄榄绿表示客户端侧，紫色表示算子内核，绿色表示缓存。来自本节引用的各份一线工程报告。
```

## 新硬件上的脆弱性 {#s-reading-other-peoples-benchmarks-fragile-on-new-hardware}

同一批报告还暴露了另一个规律。据 [joshua8.ai](https://joshua8.ai/llm-inference-benchmark/) 报告，某 Blackwell 工作站显卡必须加上 `--disable-cuda-graph` 才能跑通 SGLang {{field joshua8 2026-01}}；另一套混合集群在旧卡加入后直接崩溃，因为 FP4 路径强依赖计算能力 10.0——[Pivot News](https://pivotnews.ai/build/benchmarking-vllm-vs-sglang-vs-llama-cpp-on-a-mixed-blackwel) 汇总了这则社区帖子 {{field Pivot-News 2026-05}}。高速路径都是按 GPU 架构代际逐代手写的，其他显卡能用的快速路径更少。在新架构刚上市时，请做好首批 SGLang 版本又慢又易崩的心理准备，并每周重新测量一次。

## 我们自己的机器测出了什么 {#s-reading-other-peoples-benchmarks-what-our-own-machines-showed}

一线报告提示了应该测哪些机制，于是我们在配备 GB10 的 DGX Spark 和一台双 24 GB L4 机器上亲手验证了它们。下表每一行都链接到附有日志清单、多随机种子数据与图表的对应章节。

| 测试环境 | 测试内容 | 实测结果 | 背后机制 |
|---|---|---|---|
| L4 | 4,096 token 共享提示词，开关缓存对比 | 中位 TTFT 479 ms 对 14,706 ms，吞吐 4.3 倍（关缓存运行在 930 MHz，低于时钟基线），见[第 3.3 节](#s-radixcache) | 基数缓存 |
| L4 | 64 用户下 FP8 权重与 KV 对比 BF16 | 736 对 251 tok/s，KV 池容量 142,369 对 24,094 token，见[第 4.3 节](#s-quantization) | 每 GB 容纳更多 KV |
| GB10 | Qwen3-30B-A3B 上的 EAGLE-3 | 每 token 耗时缩短 1.56 至 1.89 倍，16~64 用户时收益最大，见[第 4.4 节](#s-speculative-decoding) | MoE 验证阶段复用了刚读入的专家权重 |
| L4 | 稠密模型 Qwen3-8B 上的 EAGLE-3 | 单用户吞吐 2.37 倍（对照组时钟低 19%），32 用户时回落到 1.00 倍，见[第 4.4 节](#s-speculative-decoding) | 草稿模型占用了 59% 的 KV 池 |
| 双 L4 | `--dp-size 2` 配合一张被共享的副卡 | 64 用户下 42 对 251 tok/s（双卡运行在 675 MHz，低于时钟基线），见[第 6.1 节](#s-tp-size-dp-size-and-attn-dp-size) | 轮询持续把请求发给只有八分之一 KV 池的副本 |
| L4 | SGLang 0.5.22 对比 vLLM 0.31.0，同等 KV 池，64 用户 | 257 对 241 tok/s，P99 ITL 114 对 1,363 ms，中位 TTFT 18,356 对 10,953 ms，见[下文](#s-reading-other-peoples-benchmarks) | 满池状态下截然不同的准入策略选择 |
| L4 | 同一对引擎跑 4,096 token 共享提示词 | 88.4 对 86.8 tok/s，中位 TTFT 474 对 375 ms，见[下文](#s-reading-other-peoples-benchmarks) | 双方前缀缓存均成功命中 |
| L4 | 同一对引擎跑 4 req/s 泊松到达 | 257.5 对 286.6 tok/s，P99 TPOT 127 对 187 ms，见[下文](#s-reading-other-peoples-benchmarks) | 固定速率下同样的准入权衡 |
| L4 | 同一对引擎跑 16 用户混合长度提示词 | 159.6 对 169.6 tok/s，P99 ITL 363 对 191 ms，见[下文](#s-reading-other-peoples-benchmarks) | 各引擎将 prefill 混入出字流的方式差异 |
| 双 L4 | `--tp-size 2` 配合一张被共享的副卡 | 启动即被拒绝，见[第 6.1 节](#s-tp-size-dp-size-and-attn-dp-size) | 显存均衡检查 |
| 双 L4 | 通过 TCP 分离运行 prefill 与 decode | 三分钟后所有请求均返回 HTTP 200 空文本，见[第 6.3 节](#s-prefill-decode-disaggregation) | 传输会话崩溃且未恢复 |

绝大多数行都遵循同一规律：只要能消除重复计算（例如共享提示词的 prefill 或每个缓存 token 的字节数），无论哪个引擎都会大幅领先；而只要某项特性侵占了批处理急需的显存，或者部署两端容量失衡，性能就会崩溃。运行时发生的这些溃败没有一个在监控面板上打出显式报错，其中两起甚至在基准测试汇总里显示为“全部成功”。

## 同一张 L4 上的 SGLang 与 vLLM 对比 {#s-reading-other-peoples-benchmarks-sglang-against-vllm-on-the-same-l4}

前文引用的所有一线报告对比的都是别人配置的两套引擎。我们在单张 L4 上用 `Qwen/Qwen3-8B` 亲自跑了一遍[第 5.1 节](#s-sglang-benchmark-serving)的闭环扫描，并做了三项控制以确保变量只有引擎本身：

- **相同的 KV 池。**为 vLLM 传入 `--num-gpu-blocks-override 1506`（1,506 个 16-token 块），而 SGLang 在同卡上自动划出了 24,094 个 token。
- **相同的显卡状态。**两个引擎在同一会话中跑在同一张 GPU 上，每次运行前都冷却至 72 C 及以下；中位 SM 时钟低于 1,000 MHz 的运行会被剔除并重跑（最多重试三次）。
- **排除意外短板。**为 vLLM 设置了 `--max-model-len 8192`（容纳所有请求）及 `VLLM_USE_FLASHINFER_SAMPLER=0`（因其 FlashInfer 采样器在我们的环境中未编译通过）。测试为贪心解码，因此采样器不影响结果。

```listing
title: 两个容量相同的 KV 池
source: capture/gpu/out-l4/server-h2h-sglang.log
lang: text
note: SGLang 启动时的 KV 池日志，以及并发上限 64 下的一条 decode 日志。
---
[2026-10-17 18:27:40] KV Cache is allocated. dtype: torch.bfloat16, #tokens: 24094, K size: 1.65 GB, V size: 1.65 GB
[2026-10-17 20:12:04] Decode batch, #running-req: 37, #token: 22162, token usage: 0.92, cuda graph: True, gen throughput (token/s): 432.55, #queue-req: 27
```

```listing
title: vLLM 的 KV 池及并发上限 64 下的状态日志
source: capture/gpu/out-l4/server-h2h-vllm.log
lang: text
note: vLLM 启动时的 KV 池日志，以及并发上限 64 下的一条状态日志。
---
INFO 10-17 20:13:17 [kv_cache_utils.py:2464] GPU KV cache size: 24,096 tokens, Maximum concurrency for 8,192 tokens per request: 2.94x
INFO 10-17 22:35:43 [loggers.py:320] Engine 000: Avg prompt throughput: 460.3 tokens/s, Avg generation throughput: 323.6 tokens/s, Running: 40 reqs, Waiting: 11 reqs, GPU KV cache usage: 99.5%, Prefix cache hit rate: 8.7%
```

| 并发度 | 输出 tok/s（SGLang / vLLM） | 中位 TTFT（SGLang / vLLM） | P99 ITL（SGLang / vLLM） | 中位 SM 时钟（SGLang / vLLM） |
|---|---|---|---|---|
| 1 | 13.84 / 13.51 | 185 / 192 ms | 104 / 105 ms | 1,290 / 1,290 MHz |
| 8 | 112.46 / 112.79 | 170 / 253 ms | 71 / 68 ms | 1,485 / 1,470 MHz |
| 16 | 201.13 / 200.90 | 212 / 289 ms | 81 / 80 ms | 1,470 / 1,425 MHz |
| 32 | 271.28 / 273.93 | 2,871 / 1,813 ms | 102 / 619 ms | 1,320 / 1,275 MHz |
| 64 | 256.62 / 241.39 | 18,356 / 10,953 ms | 114 / 1,363 ms | 1,215 / 1,013 MHz |

```figure
id: fig-5-3c
kind: chart
title: 相同的吞吐量，满池时的两种不同抉择
claim: L4 上 64 用户时，vLLM 提前 1.7 倍给出首字，而 SGLang 将 P99 token 间延迟压低了 12 倍。
caption: 实线为中位 TTFT，虚线为 P99 token 间延迟，每点三个随机种子，纵轴为对数坐标。蓝色为 SGLang，琥珀色为 vLLM。来自 capture/gpu/summary/l4.json。
```

**我们实测**双方在吞吐量上打成平手：直到 32 用户，两者的吞吐相差均在 3% 以内，每 token 耗时相差在 6% 以内。64 用户时 SGLang 的中位每 token 耗时为 106 ms，vLLM 为 129 ms。在 KV 池尚未填满之前，SGLang 给出首字更快（8 用户下 170 对 253 ms）。

一旦越过满池临界点，两套引擎做出了截然不同的选择，日志统计行记录了这一切：SGLang 只让 37 个请求在跑、把 27 个留在队列里，池占用率维持在 92%；vLLM 则放进了 40 个运行请求、仅留 11 个排队，以每秒 460 token 的速度持续塞入新 prefill，把 KV 池填到了 99.5%。

vLLM 放进了更多请求，所以新请求更快拿到了首字；但每个新 prefill 都会和运行中的 decode 抢占计算步，导致出字流剧烈卡顿——在 64 用户时，vLLM 的 P99 token 间停顿达到 1,363 ms，而 SGLang 仅 114 ms。

最后一行需要附上时钟说明：即便重试了三次，vLLM 在 64 用户下的中位时钟也只有 1,013 MHz（SGLang 为 1,215 MHz），因此该行吞吐差距有一部分可能源自时钟；但 12 倍的 token 间延迟差距绝非 17% 的时钟差能解释得了的。

### 同一对引擎运行共享提示词 {#s-reading-other-peoples-benchmarks-the-same-pair-on-shared-prompts}

接着我们在同一对引擎、同等 KV 池与相同冷却规则下运行了[第 3.3 节](#s-radixcache)的前缀扫描：每轮在 8 用户下分 4 组发送 64 条提示词，每组 16 条共享 0 到 4,096 token 的系统提示词，后接 128 token 问题并输出 64 token。SGLang 使用基数缓存，vLLM 使用 0.31.0 默认开启的前缀缓存。

```listing
title: 双方缓存均顺利命中
source: capture/gpu/out-l4/server-h2h-prefix-vllm.log
lang: text
note: vLLM 启动时的 KV 池日志，以及 4,096 共享 token 时的一条状态日志。
---
INFO 10-17 23:37:11 [kv_cache_utils.py:2464] GPU KV cache size: 24,096 tokens, Maximum concurrency for 8,192 tokens per request: 2.94x
INFO 10-18 00:43:16 [loggers.py:320] Engine 000: Avg prompt throughput: 231.0 tokens/s, Avg generation throughput: 93.6 tokens/s, Running: 8 reqs, Waiting: 0 reqs, GPU KV cache usage: 77.2%, Prefix cache hit rate: 87.2%
```

SGLang 日志用自己的指标描述了同一现象：在 4,096 共享 token 的一个 prefill 批里，12,952 个 token 来自缓存，只有 406 个是新计算的。

| 共享提示词 token | 输出 tok/s（SGLang / vLLM） | 中位 TTFT（SGLang / vLLM） | P99 TTFT（SGLang / vLLM） |
|---|---|---|---|
| 0 | 113.5 / 113.8 | 354 / 408 ms | 483 / 485 ms |
| 256 | 110.9 / 111.5 | 470 / 488 ms | 856 / 616 ms |
| 1,024 | 105.7 / 106.0 | 466 / 396 ms | 1,887 / 1,303 ms |
| 2,048 | 100.4 / 100.2 | 441 / 410 ms | 2,317 / 1,767 ms |
| 4,096 | 88.4 / 86.8 | 474 / 375 ms | 4,275 / 4,019 ms |

```figure
id: fig-5-3d
kind: chart
title: 两套前缀缓存，同一份结果
claim: 在 L4 上，两套前缀缓存均将所有共享长度下的中位 TTFT 压在 500 ms 以内，而关闭缓存时这一数字达到了 14,706 ms。
caption: 8 用户下中位 TTFT 随共享提示词长度的变化，每点三个随机种子，纵轴为对数坐标。蓝色为开启基数缓存的 SGLang，琥珀色为开启前缀缓存的 vLLM，玫瑰红虚线为第 3.3 节中关闭缓存的 SGLang。来自 capture/gpu/summary/l4.json。
```

**我们实测**双方在吞吐量上几乎完全平手，所有共享长度下差距都在 2% 以内；两套引擎的中位 TTFT 也全部维持在 354 到 488 ms 之间。在 0 与 256 共享 token 时，SGLang 的首字延迟稳定领先于种子波动范围外（354 对 408 ms 与 470 对 488 ms）；从 1,024 token 起，双方种子波动区间重叠。

vLLM 在尾延迟上占优：从 256 共享 token 起其 P99 TTFT 更低（1,024 时为 1,303 对 1,887 ms）；SGLang 则在 4,096 时拥有更短的每 token 耗时（75.6 对 80.8 ms）。所有运行的中位 SM 时钟均在 1,395 MHz 及以上。

真正巨大的差距体现在第三条线上：关闭缓存时，另一轮 SGLang 在 4,096 共享 token 下跑出了 14,706 ms 的中位首字延迟（尽管该卡当时运行在时钟基线以下）。开启缓存的两者都保持在 500 ms 以内，两套缓存之间的差距只有约 100 ms。

随后我们为 vLLM 加上 `--no-enable-prefix-caching`，在同等 KV 池与同一扫描下再测一遍，其日志显示缓存关闭且每个提示词 token 都重新执行了 prefill。

```listing
title: 关闭前缀缓存的 vLLM
source: capture/gpu/out-l4/server-h2h-prefix-vllm-no-cache.log
lang: text
note: 启动时的 KV 池日志，以及 4,096 共享 token 下的一条状态日志。由于无任何前缀复用，prompt 吞吐量极高。
---
INFO 10-21 06:20:24 [kv_cache_utils.py:2464] GPU KV cache size: 24,096 tokens, Maximum concurrency for 8,192 tokens per request: 2.94x
INFO 10-21 08:07:49 [loggers.py:320] Engine 000: Avg prompt throughput: 1607.0 tokens/s, Avg generation throughput: 6.4 tokens/s, Running: 8 reqs, Waiting: 0 reqs, GPU KV cache usage: 76.7%
```

| 共享提示词 token | 中位 TTFT（开/关缓存，SGLang） | 中位 TTFT（开/关缓存，vLLM） | 输出 tok/s（关缓存，SGLang / vLLM） |
|---|---|---|---|
| 256 | 470 / 985 ms | 488 / 753 ms | 99.4 / 99.1 |
| 1,024 | 466 / 2,202 ms | 396 / 1,213 ms | 70.2 / 70.9 |
| 4,096 | 474 / 14,706 ms | 375 / 13,353 ms | 20.8 / 19.6 |

**我们实测**两套引擎从缓存中获得了同等量级的收益：在 4,096 共享 token 时，缓存将 SGLang 的中位首字耗时压低了约 31 倍、将 vLLM 压低了 36 倍，输出吞吐分别提升了 4.2 倍与 4.4 倍；而在关闭缓存时，两套引擎的吞吐量差距在 7% 以内。

在关闭缓存且共享 256 到 2,048 token 时，vLLM 给出首字更快；不过其 SGLang 对照运行于另一天（vLLM 关缓存运行于 2026-10-21，距开缓存运行隔了四天）。在 4,096 共享 token 下，重试三次后两组仍运行在时钟基线以下（930 与 675 MHz），因此请读该行的量级而不是精确数字。

### 同一对引擎运行固定到达速率 {#s-reading-other-peoples-benchmarks-the-same-pair-at-a-fixed-arrival-rate}

闭环测试只在一个请求返回后才发下一个，因此节奏完全由引擎决定；生产流量可不会等引擎。我们在同一对引擎、同等 KV 池及相同散热锁频规则下运行了[第 5.1 节](#s-sglang-benchmark-serving)的速率扫描：请求以 0.5 到 16 次/秒的泊松速率到达，输入 512 token、输出 128 token，每轮至少发送 32 条提示词或持续 30 秒。

```listing
title: 固定速率下同样的准入选择
source: capture/gpu/out-l4/server-h2h-rate-sglang.log
lang: text
note: SGLang 启动时的 KV 池日志，以及有请求排队时的一条 decode 日志。
---
[2026-10-18 00:43:57] KV Cache is allocated. dtype: torch.bfloat16, #tokens: 24094, K size: 1.65 GB, V size: 1.65 GB
[2026-10-18 03:13:55] Decode batch, #running-req: 37, #token: 22424, token usage: 0.93, cuda graph: True, gen throughput (token/s): 370.33, #queue-req: 71
```

```listing
title: vLLM 在同一速率下准入更多请求
source: capture/gpu/out-l4/server-h2h-rate-vllm.log
lang: text
note: vLLM 启动时的 KV 池日志，以及有请求排队时的一条状态日志。
---
INFO 10-18 03:15:35 [kv_cache_utils.py:2464] GPU KV cache size: 24,096 tokens, Maximum concurrency for 8,192 tokens per request: 2.94x
INFO 10-18 06:10:22 [loggers.py:320] Engine 000: Avg prompt throughput: 1326.7 tokens/s, Avg generation throughput: 158.4 tokens/s, Running: 43 reqs, Waiting: 30 reqs, GPU KV cache usage: 99.7%, Prefix cache hit rate: 0.6%
```

| 每秒请求数 | 输出 tok/s（SGLang / vLLM） | 中位 TTFT（SGLang / vLLM） | 中位 TPOT（SGLang / vLLM） | P99 TPOT（SGLang / vLLM） | 中位 SM 时钟（SGLang / vLLM） |
|---|---|---|---|---|---|
| 0.5 | 70.6 / 70.6 | 284 / 317 ms | 74.7 / 72.7 ms | 81 / 78 ms | 1,485 / 1,485 MHz |
| 1 | 123.3 / 123.6 | 166 / 180 ms | 74.0 / 68.2 ms | 76 / 69 ms | 1,500 / 1,485 MHz |
| 2 | 226.3 / 227.8 | 221 / 233 ms | 99.9 / 88.7 ms | 120 / 109 ms | 1,433 / 1,418 MHz |
| 4 | 257.5 / 286.6 | 9,575 / 8,304 ms | 115.1 / 126.9 ms | 127 / 187 ms | 1,350 / 1,245 MHz |
| 8 | 253.9 / 261.8 | 37,211 / 27,510 ms | 105.2 / 126.0 ms | 151 / 248 ms | 1,215 / 1,035 MHz |
| 16 | 218.2 / 205.8 | 97,542 / 94,322 ms | 115.2 / 185.2 ms | 189 / 322 ms | 600 / 450 MHz |

```figure
id: fig-5-3e
kind: chart
title: 固定到达速率下的同一种权衡
claim: L4 上 4 req/s 时，vLLM 多产出了 11% 的输出，而 SGLang 将 P99 每 token 耗时压低了 32%。
caption: 实线为中位 TTFT，虚线为 P99 每输出 token 耗时，每点三个随机种子，纵轴为对数坐标。蓝色为 SGLang，琥珀色为 vLLM。来自 capture/gpu/summary/l4.json。
```

**我们实测**在 2 req/s 及以下双方打成平手：两套引擎都能跟上到达速度，因此吞吐量相差不到 1%。在 0.5 与 1 req/s 时 SGLang 的首字延迟稳定更快（284 对 317 ms 与 166 对 180 ms，超出种子波动）；vLLM 的每 token 耗时更短（1 req/s 时 68 对 74 ms，2 req/s 时 89 对 100 ms，同样超出波动）。

有效吞吐清晰展示了这对延迟目标意味着什么。我们将目标设为首字 1 秒以内、每 token 100 ms 以内：在 2 req/s 下，vLLM 的中位达标速率为 1.36 req/s，SGLang 为 0.88 req/s（双方种子范围重叠：1.09~1.44 对 0.54~1.18），此时 SGLang 的中位每 token 耗时 99.9 ms 正好卡在目标线上。

从 4 req/s 起，两套引擎都追不上到达速率，没有任何请求能达成目标。状态日志重现了闭环里同样的准入差异：SGLang 运行 37 个请求，池占用 93%；vLLM 运行 43 个请求，把池塞满到 99.7%。

在 4 req/s 时，vLLM 跑出 286.6 对 257.5 tok/s（高出 11% 且超出种子波动），中位首字延迟为 8.3 对 9.6 秒（种子范围重叠）；代价则是出字流变慢，P99 每 token 耗时为 187 对 127 ms（超出种子波动）。

4 req/s 时的差距并非时钟所致——vLLM 当时的中位时钟反而更低（1,245 对 1,350 MHz）。在 8 req/s 时双方吞吐范围重叠；16 req/s 时双方重试三次均低于 1,000 MHz，因此我们不对比这一行。

### 同一对引擎运行波峰负载 {#s-reading-other-peoples-benchmarks-the-same-pair-on-waves}

最后一种负载来自[第 5.1 节](#s-sglang-benchmark-serving)用来制造请求波峰的设置：每轮在 16 用户上限下发送 64 条 512 token 提示词、生成 128 token，唯一变量是 `--random-range-ratio`。比例为 1.0 时每条提示词等长，请求同时结束并一起迎来替代者；比例为 0.5 与 0.0 时长度混合，请求逐个交错到达。

```listing
title: 处于波峰中段的 vLLM
source: capture/gpu/out-l4/server-h2h-waves-vllm.log
lang: text
note: vLLM 启动时的 KV 池日志，以及 16 个请求运行中的一条状态日志。
---
INFO 10-18 18:38:07 [kv_cache_utils.py:2464] GPU KV cache size: 24,096 tokens, Maximum concurrency for 8,192 tokens per request: 2.94x
INFO 10-18 19:14:22 [loggers.py:320] Engine 000: Avg prompt throughput: 960.0 tokens/s, Avg generation throughput: 187.3 tokens/s, Running: 16 reqs, Waiting: 0 reqs, GPU KV cache usage: 22.6%, Prefix cache hit rate: 8.5%
```

| 长度比例 | 输出 tok/s（SGLang / vLLM） | 中位 TTFT（SGLang / vLLM） | 中位 TPOT（SGLang / vLLM） | P99 ITL（SGLang / vLLM） |
|---|---|---|---|---|
| 1.0，固定长度 | 182.3 / 181.7 | 1,775 / 1,499 ms | 74.7 / 76.8 ms | 81 / 502 ms |
| 0.5，混合长度 | 159.6 / 169.6 | 325 / 353 ms | 87.8 / 81.4 ms | 363 / 191 ms |
| 0.0，混合长度 | 158.2 / 174.4 | 283 / 284 ms | 86.7 / 75.0 ms | 302 / 202 ms |

**我们实测**不同的流量形态对应不同的胜者。固定长度下两者吞吐打平，且做出了与满池时相同的取舍：vLLM 首字更快（1,499 对 1,775 ms，超出种子波动），而 SGLang 保持出字流极其平滑（P99 ITL 81 对 502 ms）。

而在混合长度下 vLLM 占优：比例 0.5 时 vLLM 跑出 169.6 对 159.6 tok/s（高出 6% 且超出波动），中位每 token 耗时 81.4 对 87.8 ms，P99 ITL 191 对 363 ms；比例 0.0 时双方吞吐范围重叠，但 vLLM 的每 token 耗时与 P99 ITL 依然更低。所有运行的中位时钟均在 1,410 MHz 及以上。

我们的分析是：当新提示词逐个到达时，每次 prefill 都会与正在进行的 decode 共用计算步；vLLM 在默认配置下把这类混合计算拆得更合理，从而减少了出字卡顿。

为验证这一判断，我们在 2026-10-21 给 SGLang 加上 `--enable-mixed-chunk`，在同等 KV 池与扫描设置下重跑了一遍。该参数会把正在运行的 decode 塞进 prefill 批里一同计算，避免新提示词直接打断出字流。日志显示一个 514 token 的 prefill 与 15 个运行中 decode 请求同批执行。

```listing
title: 开启混合分块后处于波峰中段的 SGLang
source: capture/gpu/out-l4/server-waves-mixed-chunk.log
lang: text
note: 启动时的 KV 池、16 用户下的一步 decode，以及与 15 个 decode 同批运行的一次 prefill。
---
[2026-10-21 08:34:19] KV Cache is allocated. dtype: torch.bfloat16, #tokens: 24094, K size: 1.65 GB, V size: 1.65 GB
[2026-10-21 08:39:51] Decode batch, #running-req: 16, #token: 8889, token usage: 0.37, cuda graph: True, gen throughput (token/s): 231.46, #queue-req: 0
[2026-10-21 08:40:22] Prefill batch, #new-seq: 1, #new-token: 514, #cached-token: 0, token usage: 0.34, #running-req: 15, #queue-req: 0, #pending-token: 0, cuda graph: True, input throughput (token/s): 2569.89
```

| 长度比例 | 输出 tok/s（SGLang 混合分块 / vLLM） | 中位 TPOT（SGLang 混合分块 / vLLM） | P99 ITL（SGLang 默认 / 混合分块 / vLLM） |
|---|---|---|---|
| 1.0，固定长度 | 182.3 / 181.7 | 73.1 / 76.8 ms | 81 / 203 / 502 ms |
| 0.5，混合长度 | 171.8 / 169.6 | 80.8 / 81.4 ms | 363 / 193 / 191 ms |
| 0.0，混合长度 | 171.9 / 174.4 | 76.8 / 75.0 ms | 302 / 196 / 202 ms |

**我们实测**混合分块彻底抹平了差距：在混合长度下，开启该参数的 SGLang 在吞吐量、每 token 耗时与 P99 ITL 上全部与 vLLM 打平（所有种子波动区间均重叠）；相对默认 SGLang，0.5 下的 P99 ITL 从 363 降至 193 ms，0.0 下从 302 降至 196 ms，输出吞吐提升约 8%。

不过该参数在固定长度下存在代价：中位 P99 ITL 从 81 升至 203 ms，且三个种子的跨度拉开到 83 至 349 ms——当整波请求一起到来时，prefill 现在也要和 decode 共用步长，失去了原先干净的间隔（vLLM 在此处仍更差，达 502 ms）。

同一天在 GB10 上用 Qwen3-30B-A3B 与默认配置对比也呈现相同方向，但所有变化均落在种子波动范围内：混合长度下中位 P99 ITL 在 0.5 时从 198 降至 164 ms、在 0.0 时从 214 降至 202 ms；固定长度下从 159 升至 210 ms。此外该参数还在 0.0 时把中位 TTFT 从 324 拉高到 442 ms（超出波动范围）。因此 GB10 上的结果只可视作同向弱信号，而非第二个强证据。

补充一项时间前提：L4 的默认 SGLang 运行采集于 2026-10-18，比混合分块测试早三天。中位时钟分别为开启时 1,425~1,508 MHz 与关闭时 1,440~1,485 MHz，因此差距与时钟无关。

以上只是一款模型、一张 GPU 和四种负载，却已经与独立一线报告的主线高度一致：在无重复提示词的稠密模型上，两套引擎在 32 用户以内的闭环吞吐差距不超过 3%，高压下差距也不超过 11%。

这组扫描还补上了单纯看吞吐柱状图看不到的部分：当 KV 池写满时，你必须在“快首字”与“顺滑出字”之间二选一，而两套引擎的默认倾向恰恰相反；当混合长度提示词逐个到达时，vLLM 在默认设置下的吞吐与出字顺滑度领先，SGLang 的首字则同样快甚至更快，而只需一个 `--enable-mixed-chunk` 参数即可抹平这一差距。

若想看清不同 GPU 数字为何产生差异，可体验交互演示 [Inside an LLM Serving GPU](https://aiengineeringfromscratch.com/inside-an-llm-serving-gpu)。它直接读取本节在 L4 与 GB10 上使用的同一批汇总文件来展示池大小、单步耗时与吞吐量，并会明确标出哪些设置未曾实测。

## 我们的立场 {#s-reading-other-peoples-benchmarks-our-position}

在我们 L4 跑 Qwen3-8B 且无重复提示词的测试中，引擎选型本质上不是吞吐量决策，而是延迟权衡，最终由流量形态决定胜者。当请求在满池或波峰中扎堆到达时，SGLang 默认保护出字流顺滑，vLLM 默认优先保证首字时间；当混合长度提示词逐个到达时，vLLM 在默认配置下吞吐与顺滑度领先，而给 SGLang 加上混合分块后两者打平。

在 L4 满池后的 4 req/s 负载下，vLLM 还多产出了 11% 的吞吐；到 8 req/s 时双方种子波动范围重叠。因此请先依据模型支持度、启动耗时和手头硬件做初步筛选，再用你自己的长度混合比做实测。

对于重复前缀场景，先确认两端都打开了前缀缓存再测试。在我们的 L4 上，只要前缀放得进池里，两家缓存都将中位 TTFT 压在了 500 ms 以内；而关闭缓存时 SGLang 需要 14,706 ms、vLLM 需要 13,353 ms——决定性能的是缓存本身，而不是引擎品牌。至于多卡跑 DeepSeek 类 MoE 模型，请优先从 SGLang 起步，因为一线团队正是这么部署的。

最关键的一条：切勿直接套用别人的测试结果。请按[第 5.1 节](#s-sglang-benchmark-serving)的方法在你自己的负载上跑一遍扫描。任何公开数字至多只告诉你应该去验证哪一项机制，仅此而已。

## 真实故障案例 {#s-reading-other-peoples-benchmarks-the-incidents}

**因参数用错导致的显存差异假象。**在 [vLLM discussion #17221](https://github.com/vllm-project/vllm/discussions/17221) 中，一名用户最初在单张 A10 上测出 SGLang 只占 7 GB 而 vLLM 占了 21 GB {{field vLLM-discussion 2025-04}}。后来才发现 SGLang 中对应 vLLM `--max-model-len` 的参数是 `--context-length`，而不是 `--max-total-tokens`。改对参数后，两者显存占用几乎一致。

**已经无法解析的旧调优建议。**2026 年的不少一线文章建议用 `--cuda-graph-max-bs` 调高 decode 图批大小上限；而在 v0.5.22 中，该参数已拆分为 `--cuda-graph-max-bs-decode` 与 `--cuda-graph-max-bs-prefill`。**源码表明**参数解析器会拒绝旧拼写，启动 `sglang serve` 时直接报 `ambiguous option: --cuda-graph-max-bs could match --cuda-graph-max-bs-decode, --cuda-graph-max-bs-prefill` 退出。调优配方和基准测试一样，都死死绑定在特定版本上。

**反复被转述的过时数字。**本节开头提到的“29%”对比在 2026-08-04 遭到 DeepInfra 公开批评，指出其版本跨度过于悬殊 {{field DeepInfra 2026-08}}；原作者也于 2026-10-14 回应称该结果并不适用于长上下文场景 {{field AIMultiple 2026-10}}。SGLang 团队自己在 2024 年也曾宣称 Llama-70B 上最高有 3.1 倍吞吐优势 {{team 2024-07}}。但在本次调研检索到的全部独立测试中，没有任何一份在无重复提示词的稠密模型上复现过如此悬殊的差距。

```takeaways
- 只在对齐 KV 池大小与 GPU 时钟频率的前提下对比引擎，否则根本不要对比。
- 将 P99 ITL 与 TTFT 并排对照阅读，因为满池时两者的默认取舍此消彼长。
- 看任何测试数字前先核查 SGLang 版本号与测试日期。
- 确保测试负载形态与你的业务一致，尤其是重复前缀的占比。
- 对比重复提示词场景前，确认两家引擎均已开启前缀缓存。
- 务必同时做固定到达速率的开环测试，因为闭环测试永远不会打满排队。
- 核查双方引擎的显存预算与上下文长度参数是否真正对齐。
- 将测试并发度对照该 GPU 对应的 decode 图捕获上限。
- 对比混合提示词长度之前先在 SGLang 中开启 `--enable-mixed-chunk`，并同时测试固定长度。
- 给每份信息源明确贴上标签：独立测试、GPU 云厂商、硬件厂商、竞争对手还是 SGLang 团队。
- 在 v0.5.22 中使用 `--cuda-graph-max-bs-decode`，旧参数名会触发歧义报错。
```

Sources: python/sglang/srt/arg_groups/memory_hook.py (GPU memory tiers), python/sglang/srt/arg_groups/fields/exec_.py (cuda_graph_max_bs_decode), python/sglang/srt/arg_groups/fields/schedule.py（均基于 v0.5.22, baa9befa）；文中链接的各一线工程报告（抓取于 2026-10-16）；aimultiple.com/inference-engines；deepinfra.com/blog/vllm-vs-sglang；lmsys.org/blog/2024-07-25-sglang-llama3；inferencex.semianalysis.com/blog/mi355x-deepseek-v4-pro-sglang-110x-in-26-days；capture/gpu/out-l4/server-h2h-sglang.log, capture/gpu/out-l4/server-h2h-vllm.log, capture/gpu/out-l4/server-h2h-prefix-sglang.log, capture/gpu/out-l4/server-h2h-prefix-vllm.log, capture/gpu/out-l4/server-h2h-rate-sglang.log, capture/gpu/out-l4/server-h2h-rate-vllm.log, capture/gpu/out-l4/server-h2h-waves-vllm.log, capture/gpu/summary/l4.json, capture/gpu/sweep.py (vllm 与 sglang-h2h 配置), capture/gpu/incidents/l4-vllm-flashinfer-jit.txt；capture/gpu/out-l4/server-h2h-prefix-vllm-no-cache.log, capture/gpu/summary/l4.json (prefix.vllm-no-prefix-cache)；capture/gpu/out-l4/server-waves-mixed-chunk.log, capture/gpu/summary/l4.json (waves.mixed-chunk), capture/gpu/summary/gb10.json (waves.mixed-chunk, waves.graphs-on-b)。
