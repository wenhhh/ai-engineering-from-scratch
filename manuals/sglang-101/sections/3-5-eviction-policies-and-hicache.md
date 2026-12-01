# 驱逐策略与 HiCache

> 当 GPU KV 池满时，SGLang 默认驱逐最近最少使用的前缀，而 HiCache 可以把被驱逐的前缀保留在主机内存乃至共享存储中。

一个编程智能体在八轮对话中把上下文积累到 25,000 token 以上，GPU 池里刚好能装下九十个这样的活跃会话。当第九十一个用户进来时，SGLang 必须驱逐某个缓存前缀腾出空间；等第一个用户再次发来消息时，他的历史缓存已经没了，服务器只能把全部 25,000 个 token 重新算一遍。

学完本节后，你能依据实测命中率挑选驱逐策略，判断分层缓存何时物有所值，并知道应该最先调整它的哪几项配置。

## 驱逐机制清理什么 {#s-eviction-policies-and-hicache-what-eviction-removes}

驱逐只会清理没有任何运行中请求加锁的缓存 token，也就是[基数树](#s-radixcache)的叶子节点。它绝对不会清理正在运行请求的 KV——那是回退（retraction），详见[第 2.3 节](#s-admission-and-retraction)。驱逐总是从得分最低的叶子节点开始，逐层向根节点推进。

`--radix-eviction-policy` 决定得分计算方式 {{code}}，默认值为 `lru`。

| 策略 | 优先驱逐 | 适用场景 |
|---|---|---|
| `lru` | 最近一次访问时间最久远的前缀 | 绝大多数工作负载（默认值） |
| `lfu` | 命中次数最少、其次最久未访问的前缀 | 数小时内保持稳定的一批高频热点前缀 |
| `slru` | 命中不足 2 次的前缀优先，其次按最久未访问 | 稳定的热点集合夹杂大量一次性请求 |
| `priority` | 来自较低优先级请求的前缀 | 带请求优先级区分的混合流量 |
| `tlru` | 无法改善下一轮 prefill 延迟的历史前缀 | 带有明确尾延迟目标的多轮智能体 |

**尾延迟优化 LRU（tlru）：** 只保留满足下一轮延迟目标所必需的那部分对话前缀，优先驱逐其余部分。该策略来自源码引用的论文 arXiv 2510.15152。SGLang 团队报告称，在 32 并发下运行 DeepSeek-V4-Pro 时该策略将 P99 token 间延迟降低了 43.9% {{team 2026-10}}。该数字取自 v0.5.21 发布说明，我们未找到第三方独立验证测试。

启用 `tlru` 必须同时提供 `--radix-eviction-policy-config`，其中 `threshold` 必须大于 `next_prompt_estimate`。我们启动时传入的是 `{"threshold": 512, "next_prompt_estimate": 256}`。

## 我们的建议：没测出理由前就保留 lru {#s-eviction-policies-and-hicache-our-position-keep-lru-until-you-have-measured-a-reason}

SGLang 官方文档也给出了同样的建议：从 `lru` 起步，只有在实测命中率证实确有收益时再更换 {{docs}}。一旦热点分布发生漂移，基于频率的策略反而会拖后腿——昨天热门却不再使用的前缀赖在显存里不走，让今天的新请求反复重算。换策略前必须先明确说得出目标负载特征，并在切换前后对比实测命中率。

2026 年一项针对两家公司真实生产轨迹的研究印证了这一默认选择：该研究对比了 14 种驱逐策略，结果其他缓存场景常用的花哨策略相比 LRU 几乎没有提升。在这些轨迹中，活跃会话以相对稳定的节奏发来下一轮请求，因此“最近访问时间”已经足够精准地预测复用概率。

该研究仅在两种窄场景下测出了收益：一是在大量一次性前缀挤爆缓存时快速将它们清理出去；二是按未命中后的重算代价加权驱逐。我们自己没有复现这两项结果；在 SGLang 现有策略中，`slru` 最接近第一种场景。

## 我们在多轮对话轨迹下的实测 {#s-eviction-policies-and-hicache-what-we-measured-with-a-multi-turn-trace}

2026-10-23 我们用 `Qwen/Qwen3-0.6B` 跑了一组包含 24 个对话会话的轨迹。每个会话拥有自己的系统提示词和 6 轮 ShareGPT 问题（每轮回复 64 token）。24 个会话以 8 并发交替推进，每一轮都重新发送完整历史，命中率定义为“缓存命中的 prompt token / 总 prompt token”。测试跑在我们 L4 节点的第二张卡上（与他人共享、未锁核心频率）。由于频率不影响缓存命中率，这里请只关注命中率、不要比较耗时。

```listing
title: 不同 KV 池大小和驱逐策略下的全局命中率与逐轮命中率
source: capture/gpu/out-l4/eviction-multiturn.txt
lang: text
note: 节选汇总表中的四行，省略了关闭 CUDA Graph 组、16,384-token LFU 组以及默认池组。
---
pool, policy                 whole trace   hit rate per turn 1 to 6                        median SM clock
8,192 tokens, lru            0.19, 0.19    0.11, 0.31, 0.58, 0.39, 0.016, 0.013            615 MHz
…
8,192 tokens, lfu            0.375         0.11, 0.31, 0.58, 0.53, 0.34, 0.25              1,140 MHz
8,192 tokens, slru           0.367         0.11, 0.31, 0.58, 0.53, 0.31, 0.26              960 MHz
16,384 tokens, lru           0.685         rises to 0.83 at turn 6                         810 MHz
```

- **池子过小导致 LRU 抖动颠簸。** 在 8,192 token 容量下，24 个会话一轮循环的总长度超过了池容量。LRU 总是在某个会话的下一轮快回来前刚好把它驱逐掉，导致第 5 轮和第 6 轮的命中率暴跌到约 1.5%。
- **LFU 和 SLRU 仅仅在池子过小时帮了忙。** 在同一个 8,192 容量下，它们在第 5、6 轮保住了 25% 至 34% 的命中率，全局命中率达到 LRU 的大约两倍。
- **把池子扩出来就彻底解决了。** 在 16,384 token 和默认大池下，我们跑过的所有策略全局命中率都达到了约 0.69。

可见，更换驱逐策略只在一件事上有效：池子小到装不下很快会回来的活跃会话集。遇到这种情况时，首先应该通过 `--mem-fraction-static` 或 FP8 KV 缓存扩大 KV 池，然后再重新测一遍策略。另外在 8,192 这样极小的池容量下服务器在某些轮次还出现了崩溃，症状见[第 7.1 节](#s-operating-sglang)。

## HiCache：一棵树跨越三级存储 {#s-eviction-policies-and-hicache-hicache-three-tiers-for-one-tree}

**HiCache：** SGLang 的分层缓存系统，将基数树从 GPU 显存延伸到主机内存和可选外部存储。通过 `--enable-hierarchical-cache` 开启，默认关闭 {{code}}。源码和文档中为三级定义了固定名称：

- **L1：** [第 3.1 节](#s-kv-bytes-per-token-and-the-kv-pool)介绍的 GPU 显存池。
- **L2：** 锁定页面（pinned）的主机内存池，归单个服务器实例私有。
- **L3：** 可选的跨实例共享存储后端，通过 `--hicache-storage-backend` 指定，可选 `file`、`mooncake`、`hf3fs` 和 `nixl`。

基数树会记录每个节点当前的 KV 存放在哪一层。匹配前缀时会同时返回 GPU 命中长度和主机命中长度，随后 SGLang 领先计算一层，将主机命中的部分预取回新的 GPU 槽位中 {{docs}}。

`--hicache-write-policy` 控制节点何时向主机内存写入副本，默认为 `write_through`。源码中为 `write_through` 设定的命中阈值是 1，为 `write_through_selective` 设定的阈值是 2 {{code}}：因此 `write_through` 在前缀首次命中时就复制一份到主机，而 `write_through_selective` 会等到第二次命中才写主机；`write_back` 则只在 GPU 准备驱逐该节点时才落到主机。

```figure
id: fig-3-5
kind: flow
title: 单个前缀穿越 HiCache 三级存储的路径
claim: 在 write_through 策略下，前缀首次命中即在主机内存保留副本，因此 GPU 驱逐不再迫使整段前缀重算 prefill。
caption: 写入从左向右阅读，回载从右向左阅读。阈值与默认值取自 v0.5.22 的 UnifiedRadixCache。
```

## 决定它是否起效的关键参数 {#s-eviction-policies-and-hicache-the-settings-that-decide-whether-it-helps}

L3 预取有自己的一套规则：当存储层命中短于 256 个 token 时，SGLang 会跳过存储预取 {{code}}。默认的预取策略是 `timeout`，即等待存储返回的时间超过随 prompt 长度增长的上限后放弃等待。

此处文档与代码对超时时间给出不同数值。文档写的是基础 2 秒、每 1,024 token 加 0.1 秒、上限 30 秒 {{docs}}；而 v0.5.22 源码中写的是基础 1.0 秒、每 1,024 token 加 0.25 秒 {{code}}，且我们在缓存代码里没有找到上限。以代码为准：一条 100,000 token 的 prompt 可能会先干等存储约 25 秒，然后 SGLang 才决定自己重算。

主机内存池大小由 `--hicache-ratio` 或 `--hicache-size` 设定。如果两者都没设，SGLang 最多会占用 `--hicache-host-memory-fraction`（默认为可用主机内存的 0.8） {{code}}。

## 其他团队的实测数据 {#s-eviction-policies-and-hicache-what-other-teams-measured}

我们没法在采集用 Mac 上运行 HiCache，外部的一线实证也不算多（下一小节会给出我们在 L4 上的实测）。目前能查到的数据主要来自 SGLang 团队及其合作伙伴：

- SGLang RBG 团队与 Mooncake 团队在 Kubernetes 上跑了一组多轮基准测试 {{field Alibaba Cloud 2026-03}}：仅用 GPU 显存时平均 TTFT 为 5.91 秒；加上 L2 主机层后降至 3.77 秒；再接上 Mooncake L3 后降至 2.58 秒。
- SGLang HiCache 博客引用了 Novita 的案例 {{team 2025-09}}：Novita 报告平均 TTFT 下降 56%，缓存命中率从 40% 提升到 80%。

相比成功案例，故障报告的细节反而记录得更充分：在 issue #35129 中，回载找不到空闲 GPU 空间而不断驱逐其他会话前缀，统计到 250,000 次驱逐却只完成了 376 次回载 {{issue #35129}}；issue #30760 暴露了某一个张量并行 rank 在预取检查中永久卡死而其他 rank 继续运行的死锁 {{issue #30760}}；issue #42465 则记录了 540,000 token 突发请求在开启 HiCache 时全 rank 挂起、关闭后正常跑通的问题 {{issue #42465}}。

## 我们在 L4 上的实测 {#s-eviction-policies-and-hicache-what-we-measured-on-an-l4}

我们在单张 24 GB L4 上用 `Qwen/Qwen3-8B` 测试了 L2 主机缓存。每组 8 条请求共享一段 2,048-token 的系统提示词并附带 64-token 问题；我们将组数从 4 组增加到 64 组，并发上限保持 8，每档跑三个随机种子。对照服务器额外加上了 `--enable-hierarchical-cache --hicache-ratio 4`。

L4 的 GPU KV 池共可容纳 24,094 个 token，大约相当于 11 个系统提示词。因此从 16 组开始，默认服务器就不得不反复驱逐后面还会再用的提示词。

```listing
title: L4 上启用主机缓存层后的日志
source: capture/gpu/out-l4/server-working-set-hicache.log
lang: text
note: 启动时的主机池日志，以及 64 组运行中的两行 prefill 日志。
---
[2026-10-17 17:35:15] Allocating kv hierarchical KV host pool: 96377 tokens, 14.21 GB host memory.
[2026-10-17 18:19:03] Prefill batch, #new-seq: 4, #new-token: 4096, #cached-token: 2196, token usage: 0.65, #running-req: 2, #queue-req: 0, #pending-token: 5234, cuda graph: True, input throughput (token/s): 1431.87
[2026-10-17 18:19:03] Prefill batch, #new-seq: 3, #new-token: 953, #cached-token: 4281, token usage: 0.65, #running-req: 5, #queue-req: 0, #pending-token: 0, cuda graph: True, input throughput (token/s): 1251.76
```

```listing
title: 仅使用 GPU 池跑相同负载的日志
source: capture/gpu/out-l4/server-working-set-default.log
lang: text
note: 默认服务器在 64 组运行中的两行 prefill 日志。
---
[2026-10-17 17:34:02] Prefill batch, #new-seq: 3, #new-token: 4096, #cached-token: 0, token usage: 0.65, #running-req: 5, #queue-req: 0, #pending-token: 1138, cuda graph: True, input throughput (token/s): 1573.58
[2026-10-17 17:34:03] Prefill batch, #new-seq: 1, #new-token: 1138, #cached-token: 0, token usage: 0.65, #running-req: 7, #queue-req: 0, #pending-token: 0, cuda graph: True, input throughput (token/s): 1347.58
```

```figure
id: fig-3-5c
kind: chart
title: HiCache 保住了被 GPU 池驱逐出去的提示词
claim: 在 L4 上存在 32 个不同系统提示词时，HiCache 将中位 TTFT 从 5,449 ms 降至 817 ms。
caption: 对数坐标下中位 TTFT 随不同系统提示词组数的变化，每点三个随机种子。玫红色为仅 GPU 池，绿色为加开主机缓存层。数据取自 capture/gpu/summary/l4.json。
```

| 组数 | 需保留的总 prompt token | 中位 TTFT（仅 GPU / HiCache） | 输出 tok/s（仅 GPU / HiCache） | 中位 SM 频率（仅 GPU / HiCache） |
|---|---|---|---|---|
| 4 | 8,192 | 360 / 361 ms | 82.39 / 81.64 | 1,455 / 1,440 MHz |
| 16 | 32,768 | 3,259 / 553 ms | 37.95 / 74.75 | 788 / 1,223 MHz |
| 32 | 65,536 | 5,449 / 817 ms | 25.72 / 69.29 | 465 / 765 MHz |
| 64 | 131,072 | 6,821 / 3,610 ms | 21.37 / 35.93 | 450 / 450 MHz |

**我们实测**在 4 组（全部都能装进 GPU 池）时没有任何性能损耗；到 32 组时，主机层把中位等待时间缩短到原来的 1/6.7，输出吞吐提升到 2.7 倍。不过在这里两台服务器都远低于我们 1,000 MHz 的频率底线，且 HiCache 服务器的核心频率是默认服务器的 1.65 倍，因此这 6.7 倍混合了缓存收益和频率差异。

到了 64 组，提示词总量超出了 GPU 池与主机池之和（合计约 120,000 token）。此时 HiCache 仍把等待缩减到 1/1.9，但已无法维持 4 组时的低延迟。

在这几档高压力测试中显卡温度很高：从 16 组起，两台服务器都有 52% 至 95% 的采样点触发了温控降频标志。默认服务器因为频繁重算发热量更大，部分落后确实来自核心频率偏低；但上面日志里实打实的缓存命中计数与频率无关，是更硬核的证据。

作为对照，我们在 GB10 上用另一个模型 `Qwen/Qwen3-30B-A3B-Instruct-2507` 跑了相同负载（未开 HiCache）。在 GB10 上刻意不开主机层的原因是：CPU 与 GPU 共享同一块统一内存，主机缓存副本会直接从 GPU 池同一块内存里抢空间。

```listing
title: GB10 的池容量与 64 组运行中的两行 prefill 日志
source: capture/gpu/out-gb10/server-working-set-default.log
lang: text
note: 启动时 KV 池日志，以及两条连续的 prefill 日志（超长行已截断）。
---
[2026-10-17 19:33:31] KV Cache is allocated. dtype: torch.bfloat16, #tokens: 260013, K size: 11.90 GB, V size: 11.90 GB
[2026-10-17 19:52:36] Prefill batch, #new-seq: 1, #new-token: 67, #cached-token: 2196, token usage: 0.01, #running-req: 0, #queue-req: 0, #pending-token: 0, cuda graph: True, input throughput (token/s): 29.36
[2026-10-17 19:52:36] Prefill batch, #new-seq: 7, #new-token: 476, #cached-token: 15146, token usage: 0.06, #running-req: 1, #queue-req: 0, #pending-token: 0, cuda graph: True, input throughput (token/s): 1605.53
```

GB10 的 KV 池能装下 260,013 个 token，足够把全部 64 个系统提示词同时留在池里。第二行 prefill 直接为 7 条新请求命中了 15,146 个缓存 token；从 4 组到 64 组，中位 TTFT 始终稳在 448 至 460 ms 之间。既然根本没有发生驱逐，自然也无需主机层回载。

我们的实测归结出一条黄金法则：**看你的工作集大小**。把几分钟内用户会反复回访的不同前缀长度加总起来：在我们的测试里，只有当这个总和大于 GPU 池、且小于“GPU 池 + 主机池”之和时，主机层才划算；当它小于 GPU 池时，主机层帮不上任何忙。

## 我们的建议：长会话再加 HiCache，并分步启用 {#s-eviction-policies-and-hicache-our-position-add-hicache-for-long-sessions-and-add-it-in-steps}

当会话生命周期超出 GPU 池容量时——比如多轮对话、编程智能体、被反复提问的长文档——HiCache 就能收回成本。对于只用一次的短 prompt，它只会徒增内存拷贝与回载，没有任何可复用的收益。按以下顺序逐步启用，每一步都实测一次命中率和 P99 TTFT：

1. 先按[第 3.4 节](#s-prefix-friendly-prompts)把提示词改造成前缀稳定的结构。
2. 仅开启 L2 主机内存层，沿用默认的 `write_through`。
3. 如果主机拷贝占用了过多 PCIe 带宽，再切换为 `write_through_selective`。
4. 仅当需要跨多台实例共享前缀时，才引入 L3 存储后端。
5. 把调整驱逐策略放到最后一步。

```takeaways
- 当高频复用的前缀总大小超出 GPU KV 池时再引入主机缓存层，并在自己的卡上实测验证。
- 除非实测命中率证明另有需要，否则保留 lru。
- 当多轮对话后期命中率下滑时，先尝试扩大 KV 池，再考虑换驱逐策略。
- 为长程多轮会话开启 HiCache，别为一次性 prompt 开启。
- 起步先只开 L2 主机内存层，实测有效后再接入 L3 外部存储。
- 在 v0.5.22 中关于预取超时的数值以源码为准，而非文档。
- 上线 HiCache 前，先排查相关 issue 中的驱逐风暴和 rank 挂死隐患。
```

Sources: python/sglang/srt/mem_cache/evict_policy.py, python/sglang/srt/mem_cache/unified_radix_cache.py (write_through_threshold, prefetch_timeout_base), python/sglang/srt/mem_cache/hybrid_cache/hybrid_pool_assembler.py (prefetch_threshold), python/sglang/srt/arg_groups/fields/memory.py（v0.5.22）, docs/docs/advanced_features/hicache_design.mdx 与 radix_eviction_policy.mdx（v0.5.22）, v0.5.21 发布说明, Liu, Yu, 与 Yang, When Fancy Eviction Fails: Rethinking Cache Replacement For LLM Prefix Reuse, arXiv 2609.28870 (2026-09), SGLang HiCache 2025-09-10 博文, RBG 与 Mooncake 阿里云博客 2026-03-10 博文, issues #35129, #30760, 与 #42465, arXiv 2510.15152; capture/gpu/out-l4/server-working-set-hicache.log, capture/gpu/out-l4/server-working-set-default.log, capture/gpu/summary/l4.json, capture/gpu/summary/gb10.json, capture/gpu/out-gb10/server-working-set-default.log, capture/gpu/out-l4/eviction-multiturn.txt, capture/gpu/out-l4/small-pool-crash.txt。
