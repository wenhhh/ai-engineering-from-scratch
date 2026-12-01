# RadixCache

> RadixCache 将每一段已缓存的 token 序列索引进一棵基数树，让新请求直接复用最长匹配前缀，只需对前缀之后的新 token 执行 prefill。

一个对话产品每次提问都要带上同一段 2,000-token 的系统提示词。如果没有前缀复用，服务器对每条请求都要重算一遍这 2,000 个 token，每个用户都在重复苦等同一份算力消耗。在我们的 Mac 上，这种重复计算让一组共享前缀基准测试跑了 129.7 秒；而开启基数树缓存后，同一组测试只用了 48.8 秒。

学完本节后，你能讲清基数树如何查找前缀、运行中的请求如何保护自己的前缀不被驱逐、淘汰机制如何回收缓存 token，以及如何在调度器日志中读出缓存命中的实证。

## 同一负载在有树与无树下的对比 {#s-radixcache-the-same-workload-with-and-without-the-tree}

采集套件运行了两遍 SGLang 自带的共享前缀基准测试：共 4 组、每组 16 条 prompt，每组共享一段 2,048-token 的系统提示词，后接各自 128-token 的问题。第二台服务器启动时加上了 `--disable-radix-cache`。

| 指标结果 | RadixCache 开启 | --disable-radix-cache |
|---|---|---|
| 基准测试总耗时 | 48.81 s | 129.68 s |
| 中位首 token 延迟（TTFT） | 1,358 ms | 7,222 ms |
| P99 首 token 延迟 | 3,277 ms | 13,548 ms |
| 输出吞吐量（tok/s） | 83.91 | 31.59 |

我们实测总耗时缩短至原来的 1/2.7，中位首 token 等待时间缩短至原来的 1/5.3。调度器日志清楚展示了省下来的时间花在了哪里：

```listing
title: 开启基数树缓存时的一个 prefill 批次
source: capture/out/server-default.log
lang: text
note: 节选自默认配置下共享前缀基准测试的一行日志。
---
[2026-10-16 14:01:00] Prefill batch, #new-seq: 7, #new-token: 955, #cached-token: 15102, token usage: 0.05, #running-req: 1, #queue-req: 0, #pending-token: 0, cuda graph: False, input throughput (token/s): 1472.94
```

```listing
title: 关闭基数树缓存时的连续 prefill 批次
source: capture/out/server-no-radix-cache.log
lang: text
note: 节选自启用 --disable-radix-cache 时同一测试的三行连续日志。
---
[2026-10-16 14:02:34] Prefill batch, #new-seq: 3, #new-token: 4096, #cached-token: 0, token usage: 0.06, #running-req: 2, #queue-req: 3, #pending-token: 7883, cuda graph: False, input throughput (token/s): 2261.21
[2026-10-16 14:02:36] Prefill batch, #new-seq: 3, #new-token: 4096, #cached-token: 0, token usage: 0.08, #running-req: 4, #queue-req: 1, #pending-token: 3787, cuda graph: False, input throughput (token/s): 2245.89
[2026-10-16 14:02:38] Prefill batch, #new-seq: 2, #new-token: 3787, #cached-token: 0, token usage: 0.10, #running-req: 6, #queue-req: 0, #pending-token: 0, cuda graph: False, input throughput (token/s): 1626.02
```

有树缓存时，7 条新请求只需要计算 955 个新 token，其余 15,102 个 token 全部直接来自缓存；没有树缓存时，调度器不得不为 8 条请求塞满三个高达 4,096 token 的批次，全部从零算起——这里的 4,096 正是[第 2.2 节](#s-the-scheduler-loop-and-schedule-policy)介绍的分块 prefill 大小。

```figure
id: fig-3-3
kind: comparison
title: 同一组基准测试，两种缓存配置
claim: 基数树缓存把共享前缀测试的总耗时从 129.7 秒降到 48.8 秒，中位首 token 等待从 7,222 毫秒降到 1,358 毫秒。
caption: 每对柱条从左向右阅读。两组均在同一台 Mac 上使用完全相同的 64 条 prompt。数据取自 capture/out/bench-shared-prefix.txt 与 capture/out/no-radix-cache-bench-shared-prefix.txt。
```

## 在 24 GB L4 上的同一组测试 {#s-radixcache-the-same-test-on-a-24-gb-l4}

Mac 上任何 prefill 都偏慢，因此我们在 NVIDIA L4 上用 `Qwen/Qwen3-8B` 重做了这组实验。这次我们把共享系统提示词长度从 0 逐步拉长到 4,096 token。每轮测试包含 4 组各 16 条 prompt、128-token 问题、64-token 输出，最大并发限制为 8，每个长度跑三个随机种子。

```listing
title: L4 上开启基数树缓存时的 prefill 日志
source: capture/gpu/out-l4/server-prefix-default.log
lang: text
note: 节选自 2,048-token 共享提示词运行的两行日志，省略了时间戳。
---
… Prefill batch, #new-seq: 3, #new-token: 405, #cached-token: 12952, token usage: 0.58, #running-req: 1, #queue-req: 0, #pending-token: 0, cuda graph: True, input throughput (token/s): 1452.28
… Prefill batch, #new-seq: 4, #new-token: 546, #cached-token: 17269, token usage: 0.58, #running-req: 4, #queue-req: 0, #pending-token: 0, cuda graph: True, input throughput (token/s): 2532.09
```

```listing
title: L4 上关闭基数树缓存时的 prefill 日志
source: capture/gpu/out-l4/server-prefix-no-radix-cache.log
lang: text
note: 节选自 4,096-token 共享提示词运行的两行日志，省略了时间戳。
---
… Prefill batch, #new-seq: 2, #new-token: 4096, #cached-token: 0, token usage: 0.68, #running-req: 1, #queue-req: 0, #pending-token: 5527, cuda graph: True, input throughput (token/s): 1632.42
… Prefill batch, #new-seq: 2, #new-token: 4096, #cached-token: 0, token usage: 0.74, #running-req: 2, #queue-req: 0, #pending-token: 1431, cuda graph: True, input throughput (token/s): 1634.70
```

在关闭缓存的这轮运行中，L4 因为温度降频每秒只能 prefill 约 1,600 个 token，每个 4,096-token 批次都要消耗约 2.5 秒，而每条请求都必须从头计算完整 prompt。

```figure
id: fig-3-3c
kind: chart
title: 共享提示词越长，基数树节省越多
claim: 在 L4 上使用 4,096-token 共享提示词时，基数树缓存将中位 TTFT 从 14,706 ms 降至 479 ms。
caption: 对数坐标下中位 TTFT 随共享提示词长度的变化，每点三个随机种子。绿色为默认开启，玫红色为 --disable-radix-cache。数据取自 capture/gpu/summary/l4.json。
```

| 共享提示词长度 | 中位 TTFT（开启缓存） | 中位 TTFT（关闭缓存） | 输出 tok/s（开启缓存） | 输出 tok/s（关闭缓存） |
|---|---|---|---|---|
| 0 | 349 ms | 379 ms | 113.56 | 113.33 |
| 1,024 | 462 ms | 2,202 ms | 105.76 | 70.15 |
| 4,096 | 479 ms | 14,706 ms | 88.87 | 20.80 |

在 4,096 共享 token 这一档上，开启缓存时中位 SM 核心频率为 1,440 MHz，而关闭缓存时跌到了 930 MHz——关闭缓存组的所有随机种子全程都在我们设定的 1,000 MHz 降频线之下。

**我们实测**在 4,096 共享 token 下中位等待时间缩短了 30.7 倍，吞吐量达到 4.3 倍。请把这两个倍数视为上限参考：关闭缓存组有 62% 的采样点带有温控降频标记，且核心频率低了 35%。在一张散热充足不降频的卡上倍率会有所收窄，但 35% 的频率差距显然解释不了 30 倍的延迟差距。而在没有共享前缀（长度为 0）时，两组中位 TTFT 仅相差 8%（落在种子波动范围内），吞吐量更是完全一致。

在 GB10 上用 `Qwen/Qwen3-30B-A3B-Instruct-2507` 跑同一组扫描时倍率相对更小：在 4,096 共享 token 下，开启树缓存的中位 TTFT 为 589 ms，关闭时为 5,208 ms，相差 8.8 倍；输出吞吐分别为 120.66 与 49.73 tok/s。不过关闭树缓存的服务器是在次日运行的，中位核心频率为 2,376 MHz 且 37% 的采样点出现降频标记，而开启树缓存的那台频率为 2,496 MHz。

我们对两张卡差异的假设是：GB10 上这次跑的 MoE 模型每 token 只激活约 30 亿参数，重算一次重复 prompt 的 prefill 代价原本就更低。两组实验各自留有一个混杂变量：L4 关闭缓存组因降频放大了倍数，而 GB10 两组测试相隔一天、核心频率并不一致。

## 这棵树是如何运作的 {#s-radixcache-the-tree}

**RadixCache：** 构建在 token 序列上的基数树，每个节点的边上存放 token 片段及其对应的 KV 槽位索引。这一设计源自 SGLang 原论文中的 RadixAttention 机制 {{paper}}。由于基数树把整段连续 token 压缩存放在一条边上，单个节点就能容纳整段系统提示词。

**TreeNode：** 基数树中的一个节点，保存其子节点（按首 token 索引）、本条边上的 token 序列 {{code}}、这些 token 对应的 KV 槽位索引、锁引用计数、最近访问时间以及命中次数。

核心工作全部由四个操作完成：

1. **match_prefix** 从根节点出发，顺着首 token 匹配的子节点一路向下；如果匹配恰好停在某条边的中间，就把该节点裂开，保证边界精确对齐。整条路径上的每个节点都会更新最近访问时间。
2. **insert** 按同样路径向下匹配，并为尚未命中的尾部 token 新增叶子节点。如果此前已有另一条请求插过相同的 token，SGLang 会释放重复分配的槽位，让当前请求改指树中已有的副本。
3. **inc_lock_ref** 与 **dec_lock_ref** 统计正在使用该节点的运行中请求数。只要计数大于零，从该节点一直回溯到根节点的整条路径都受到保护，不能被淘汰。
4. **evict** 按最近最少使用顺序释放那些没有被任何请求加锁的叶子节点；一旦某个分支的叶子全被清空，淘汰就会继续沿着父节点向上回收。

有一条实现规则常常让人意外：单次前缀匹配最多只能覆盖“prompt 长度减 1”个 token {{code}}。最后一个 prompt token 永远必须经过一次 prefill，因为模型需要它的 logits 来采样第一个输出 token。我们的缓存实验直接印证了这条规则：一条 2,999 token 的 prompt 在日志中报出了 2,998 个缓存 token 与 1 个新 token。

```figure
id: fig-3-3b
kind: tree
title: 共享前缀基准测试中的两组请求共处同一棵树
claim: 两条运行中的请求共享同一个系统提示词节点，并在各自问题开始的那个位置精准分叉。
caption: 从根节点向下阅读。节点上的数字表示两组各有一条请求运行时在第一组上的锁计数。机制取自 v0.5.22 的 RadixCache，token 数量取自共享前缀基准测试配置。
```

## 在 v0.5.22 中你实际用到的是哪棵树 {#s-radixcache-which-tree-you-get-at-v0-5-22}

旧博客和早期 issue 里常提到的类名是 `RadixCache`。到了 v0.5.22，默认启用的是 `UnifiedRadixCache`——一棵能同时管理全注意力、滑动窗口和 Mamba 状态的统一基数树 {{code}}。从 v0.5.21 起，树遍历默认在 Rust 内核中执行；只有像我们 Mac 这样的非 Linux 平台才会打印出回退提示：

```listing
title: 采集用 Mac 上初始化的基数树
source: capture/out/server-default.log
lang: text
note: 节选自默认配置的启动日志三行。
---
[2026-10-16 13:58:06] Using the Python TreeCore: the Rust TreeCore supports Linux only
[2026-10-16 13:58:06] Init Unified Radix Cache. Components: (<ComponentType.FULL: 0>,). Tree Core: UnifiedTreeCore
[2026-10-16 13:58:06] Tree cache initialized: source=default impl=UnifiedRadixCache hybrid_swa=False hybrid_ssm=False hicache_attached=False
```

关闭缓存的服务器也会打印完全相同的三行日志。因为 `--disable-radix-cache` 依然会实例化 `UnifiedRadixCache`，只是把它切进“不匹配也不插入”的禁用模式。老文章里单独的 `ChunkCache` 类已于 2026-10-08 被彻底删除 {{issue #43201}}。

## 调度器如何利用这棵树 {#s-radixcache-how-the-scheduler-uses-the-tree}

默认的 `--schedule-policy` 是先来先服务 `fcfs` {{code}}。论文里介绍的最长前缀匹配 `lpm` 需要手动开启；并且当等待队列超过 128 条请求时，代码会暂停按前缀长度排序，因为逐个匹配等待请求开销太高 {{code}}，超过该阈值后 `lpm` 会退回 FCFS 顺序。

此外，调度器在单轮内部也会避免重复计算。当几条正在排队的请求共享同一段尚未进缓存的前缀时，它会先放其中一条进去把共享部分 prefill 出来，让其余几条在下一轮直接复用。[第 2.2 节](#s-the-scheduler-loop-and-schedule-policy)完整介绍了各调度策略。

## 我们的建议：始终保持基数树缓存开启 {#s-radixcache-our-position-leave-the-radix-cache-on}

在 L4 和 GB10 上没有共享前缀的测试中，开启基数树缓存没有带来任何可测量的性能损耗。我们没有专门测试极端高频淘汰下的开销；缓存 token 与运行请求共处同一块 KV 池，空间紧张时会按需淘汰。我们唯一能想到关闭它的理由，是为了排查错误输出是否源自被复用的 KV 数据——但即便如此，也建议先试 `--kv-canary log`，它能在保持缓存开启的同时校验 KV 槽位是否损坏 {{code}}。

每次新增其他特性时，都要重新测量一次缓存命中率。Issue #32459 就是一个前车之鉴 {{issue #32459}}：一支回放多轮智能体流量的团队发现，不开投机采样时深层 prompt 命中率高达 97%，一开 EAGLE 就暴跌到 40% 至 53%，输入吞吐从 43,981 掉到 12,881 tok/s，而日志里没有任何报错。主要怀疑原因是投机采样额外预留的 KV 空间迫使基数树不断淘汰已缓存的提示词。

结合行业一线报告也能更客观地看待基准数字。vLLM 同样支持前缀复用，所以引擎横评实质上是两套缓存之间的较量。一份在 A10G 上测试 16 个模型的独立评测显示，在重复前缀场景下 SGLang 领先，7B 到 9B 模型的首 token 时间快出 20 至 40 ms {{field Varad More 2026-04}}。RunPod 在 70B 模型、7,000-token 缓存上下文上测得单流吞吐为 35.0 对比 32.8 tok/s {{field RunPod 2025-06}}。SGLang 原论文报告的高达 6.4 倍吞吐提升 {{paper}}，则是作者在 2024 年对比当时系统的最佳场景数据。

```takeaways
- 默认开启基数树缓存，仅在排查 KV 数据异常时才临时关闭。
- 预期共享提示词越长，基数树带来的收益就越显著。
- 通过 prefill 日志里的 #cached-token 和 #new-token 来验证缓存确实命中。
- 即使全前缀命中，最后一个 prompt token 也总会执行一次 prefill。
- 只有在共享前缀多且队列短的离线批处理场景下再考虑切换 lpm。
- 开启投机采样等会占用额外 KV 的特性后，务必重新测量一次缓存命中率。
```

Sources: python/sglang/srt/mem_cache/radix_cache.py (TreeNode, match_prefix, insert, evict, inc_lock_ref), python/sglang/srt/mem_cache/unified_radix_cache.py, python/sglang/srt/mem_cache/unified_cache/tree_core_registry.py, python/sglang/srt/mem_cache/registry.py, python/sglang/srt/managers/schedule_batch.py (_compute_max_prefix_len), python/sglang/srt/managers/schedule_policy.py, python/sglang/srt/arg_groups/fields/schedule.py（v0.5.22）, capture/out/bench-shared-prefix.txt, capture/out/no-radix-cache-bench-shared-prefix.txt, capture/out/server-default.log, capture/out/server-no-radix-cache.log, capture/out/cache-experiment.txt, SGLang 论文 (arXiv 2312.07104), issues #32459 与 #43201, RunPod 2025-06-15 报告, Varad More 2026-04-22 基准测试; capture/gpu/out-l4/server-prefix-default.log, capture/gpu/out-l4/server-prefix-no-radix-cache.log, capture/gpu/summary/l4.json; capture/gpu/summary/gb10.json。
