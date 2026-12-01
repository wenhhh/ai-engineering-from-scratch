# 混合架构模型与缓存

> 滑动窗口和 Mamba 层维护着无法在任意 token 位置截断的内部状态，因此混合模型正是 v0.5.22 中缓存故障最集中的重灾区。

一支团队部署了一个混合了线性注意力层与全注意力层的模型，并开启了 HiCache。他们发了二十条命中主机缓存层的请求，结果二十条回复全都语句通顺，却牛头不对马嘴地回答了另一条提示词的问题——而且 usage 里依然报着全额缓存命中，日志里也没有任何告警。

学完本节后，你能说出为什么混合模型会打破[基数树](#s-radixcache)的简单模型，并能在用户踩坑前先在自己的模型上完成缓存自检。

## 三种层状态 {#s-hybrid-models-and-the-cache-three-kinds-of-layer-state}

[第 3.3 节](#s-radixcache)的基数树之所以行之有效，是因为全注意力层为每个 token 独立保存一份 key 和 value，任意长度的已缓存前缀都天然合法，因此树可以在任意 token 边界分裂节点。但另外两种层打破了这个前提。

**滑动窗口注意力（Sliding-window attention，SWA）：** 只读取最近数千个 token 的注意力层。由于 SWA 层只需要一个固定窗口，SGLang 会为 SWA 层单独分配更小的池子，并丢弃滑出窗口的 KV。因此已缓存前缀只有在窗口 KV 依然存在的位置才有效。

**Mamba 层：** 状态空间或线性注意力层，它为每条序列维护一个固定大小的循环状态，逐 token 持续更新。第 2,000 个 token 处的状态已经浓缩了全部前 2,000 个 token 的信息，无法倒退切回第 1,500 个 token。前缀只能从 SGLang 提前保存过状态快照的位置恢复。

我们采集用的模型不含这两种层，启动日志清楚写明了这一点：

```listing
title: 仅包含全注意力层的模型日志
source: capture/out/server-default.log
lang: text
note: 节选自默认配置的启动日志两行。
---
[2026-10-16 13:58:06] Tree cache initialized: source=default impl=UnifiedRadixCache hybrid_swa=False hybrid_ssm=False hicache_attached=False
…
[2026-10-16 13:58:08] Attention KV pool initialized: pool_size=181574 (buffer size 181575 incl. padding slot 0), 28 full-attention layers (0 sliding-window layers stay per-request), 8 kv_heads, 128 head_dim
```

拿到任何新模型时，先去启动日志里核对这两行。只要出现 `hybrid_swa=True` 或 `hybrid_ssm=True`，本节提到的所有问题都与你息息相关。

## SGLang 如何处理每一种状态 {#s-hybrid-models-and-the-cache-how-sglang-handles-each-kind}

`UnifiedRadixCache` 维护着一棵统一基数树，并为每种状态分别挂接组件 {{code}}。每个节点既保存全注意力组件的数据，必要时也保存 SWA 和 Mamba 组件的数据。只有当所有组件一致确认该位置的状态有效时，前缀匹配才能继续前进。

针对 SWA，树会在窗口 KV 被丢弃的位置留下标记，匹配走到标记处即停。`--swa-full-tokens-ratio` 设定 SWA 池相对于全注意力池的比例，默认为 `None`，通常由特定模型的覆写配置决定（例如 DeepSeek-V4 的覆写将其设为 0.1 {{code}}）。

针对 Mamba，树只在部分节点保存状态快照，并在新请求复用时拷贝一份快照。`--mamba-radix-cache-strategy` 决定 SGLang 如何保存快照，默认为 `auto`，另可选 `no_buffer`、`extra_buffer` 或 `extra_buffer_lazy` {{code}}；`--mamba-track-interval` 决定 decode 时每隔多少 token 保存一次快照，默认为每 256 个 token 一次。

```figure
id: fig-3-6
kind: tree
title: Mamba 前缀只能从状态快照处恢复
claim: 一条匹配了 1,800 个 token 的新 Mamba 请求会从第 1,792 个 token 处的最近快照恢复，并对剩下 8 个 token 执行 prefill。
caption: 从根节点向下阅读。每 256 个 decode token 保存一次快照遵循 --mamba-track-interval 的默认值。图中 token 数为示例值，并非实录采集。
```

## 问题清单里都出了什么错 {#s-hybrid-models-and-the-cache-what-goes-wrong-in-the-issues}

在 v0.5.22 中，大量已知缓存缺陷都集中在混合模型上。我们没有亲手跑过混合模型，但下面四个真实 issue 勾勒出了问题的广度：

1. **命中主机缓存层后答非所问。** Issue #39830 就是本节开篇的真实事故 {{issue #39830}}：一个开启了 HiCache 的混合线性注意力模型在 20 次主机层命中中全部流畅地回答了另一条提示词的内容，而冷启动请求与 GPU 命中全部正常。
2. **完全相同的提示词却零复用。** 在 issue #22935 中，重复提示词的匹配恰好停在一条边的中间，节点分裂产生了一个不含 Mamba 状态的新节点 {{issue #22935}}；由于匹配必须停在最后一个带状态的节点，整条一模一样的提示词未能复用任何内容。
3. **一个策略让首 token 慢了 4.7 倍。** 在 issue #37834 中，某个选项强制启用了 `no_buffer` 策略 {{issue #37834}}，导致快照停在了后续请求够不到的深度；在检索负载上，缓存命中率从 88.2% 跌至 65.9%，平均首 token 延迟从 226 ms 飙升到 1,063 ms。
4. **一个新默认值拖慢了 decode。** Issue #36131 报告称，一个立即释放窗口外 SWA 槽位的新默认值在 DGX Spark 与 Thor 上明显拉低了混合 SWA 模型的单流 decode 吞吐量 {{issue #36131}}。

## 我们的建议：上线混合模型前务必先实测缓存 {#s-hybrid-models-and-the-cache-our-position-test-the-cache-on-a-hybrid-model-before-you-trust-i}

在纯全注意力模型上，缓存命中返回错误答案极其罕见，通常保持开启即可。但在混合模型上，上线生产前务必先跑完下面三项仅需几分钟的校验：

1. **正确性校验。** 分别在冷启动、GPU 命中和（若开启 HiCache）主机层命中三种状态下发送同一批提示词，在温度 0 下对比输出是否一致。测试期间开启 `--kv-canary log`，它会在不中断服务的前提下检测 KV 槽位是否损坏 {{code}}。
2. **复用率校验。** 重复发送同一条提示词并查看 `#cached-token`。如果完全相同的提示词命中的 token 数很少，说明撞上了 issue #22935 的分裂问题。
3. **延迟对比。** 分别用 `--mamba-radix-cache-strategy auto` 和部署指南推荐的策略实测 TTFT；只有当命中率同时稳住时，才选用更快的那个策略。

每次升级版本前，还要先翻一遍你所用模型家族的未关闭 issue。从 2026-09-01 到 v0.5.22 标签期间，大约有 330 次提交改动了 `python/sglang/srt/mem_cache` 目录下的缓存代码——在混合模型上，一个新版本往往刚修好其中某个缺陷，又顺手引入另一个。

```takeaways
- 部署任何新模型时，先去启动日志核对 hybrid_swa 和 hybrid_ssm 标志。
- 上线生产前，在温度 0 下对比冷启动、GPU 命中和主机命中的输出结果。
- 对混合模型做缓存测试时，全程开启 --kv-canary log。
- 确认重复发送相同提示词时确实报出了预期的高 cached-token 计数。
- 每次升级 SGLang 前，先查看目标模型家族的未关闭缓存 issue。
```

Sources: python/sglang/srt/mem_cache/unified_radix_cache.py, python/sglang/srt/mem_cache/unified_cache/components/README.md, python/sglang/srt/arg_groups/fields/exec_.py (mamba_radix_cache_strategy, mamba_track_interval), python/sglang/srt/arg_groups/fields/schedule.py (swa_full_tokens_ratio), python/sglang/srt/arg_groups/model_overrides/deepseek_v4.py, python/sglang/srt/arg_groups/fields/observability.py (kv_canary)（v0.5.22）, capture/out/server-default.log, issues #39830, #22935, #37834, 与 #36131; v0.5.22 标签下自 2026-09-01 起 python/sglang/srt/mem_cache 路径的 GitHub 提交列表（2026-10-22 统计共 333 次提交）。
