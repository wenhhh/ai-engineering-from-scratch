# 让重复提示词命中前缀缓存

> 前缀缓存默认就是开启的，但只有当提示词中不变的共享部分排在最前面时，它才能发挥作用。

你的每条请求都在重复发送同一段长长的系统提示词。学完本节后，你将能够合理编排提示词顺序以稳定命中缓存，并通过监控指标证明确实命中。

**我们的实测结果：** 在 L4 上，无论共享前缀有多长，开启前缀缓存都能把首 token 延迟稳在 400 ms 左右；而关闭缓存时，1,024 个共享 token 的首 token 耗时高达 1,213 ms。

## 看看缓存能省下多少耗时 {#s-make-repeated-prompts-hit-the-prefix-cache-see-what-the-cache-saves}

在 vLLM 0.31.0 中，前缀缓存默认开启。我们在 L4 上用 `Qwen/Qwen3-8B` 分别在开启与关闭缓存的情况下跑了同一套负载：每次并发 8 个用户发送 4 组共 16 条提示词，同一组内共享下表所示长度的系统提示词，随后附带一个 128 token 的新问题，并要求生成 64 个 token。

| 共享提示词 token 数（L4 全速会话） | 缓存开启时中位 TTFT | 缓存关闭时中位 TTFT | 输出 tok/s（开启 / 关闭） |
|---|---|---|---|
| 无 | 408 ms | 392 ms | 113.8 / 113.6 |
| 256 | 488 ms | 753 ms | 111.5 / 99.1 |
| 1,024 | 396 ms | 1,213 ms | 106.0 / 70.9 |
| 2,048 | 410 ms | 2,550 ms | 100.2 / 46.6 |
| 4,096 | 375 ms | 13,353 ms | 86.8 / 19.6 |

开启缓存时，无论共享前缀拉长到多少，首 token 延迟都稳定在 400 ms 上下；而关闭缓存时，首 token 会随共享长度线性暴涨，因为每条请求都要把整段提示词从头算一遍。

看最后两行数据时要注意：关闭缓存的那两组测试期间 GPU 触发了降频，中位时钟频率在 2,048 token 时跌到 1,035 MHz，在 4,096 token 时跌到 675 MHz。最干净的对照组是 1,024 token 那一行——两组都稳定维持在 1,410 MHz 及以上。在那一档下，开启缓存把首 token 延迟砍掉了约 3 倍，同时让总输出吞吐提升了 50%。开启缓存的测试跑在 2026-10-17 和 2026-10-18，关闭缓存的测试跑在 2026-10-21。

服务器日志每隔几秒就会打印一次当前的缓存命中率：

```listing
title: 共享前缀压测期间的前缀缓存日志
source: capture/gpu/out-l4/server-h2h-prefix-vllm.log
lang: text
note: 87% 的提示词 token 直接来自前缀缓存。
---
INFO 10-18 00:43:16 [loggers.py:320] Engine 000: Avg prompt throughput: 231.0 tokens/s, Avg generation throughput: 93.6 tokens/s, Running: 8 reqs, Waiting: 0 reqs, GPU KV cache usage: 77.2%, Prefix cache hit rate: 87.2%
```

```figure
id: fig-3-2b
kind: chart
title: 缓存开启与关闭的对比
claim: 在我们的 L4 上开启前缀缓存后，无论共享前缀长度如何增加，首 token 耗时始终保持在 400 ms 附近。
caption: 注意纵轴为对数刻度，每条网格线大约是下面一条的三倍；阴影带覆盖三次测试范围。来自 capture/gpu/summary/l4.json。
```

## 把共享部分放在最前面 {#s-make-repeated-prompts-hit-the-prefix-cache-put-the-shared-part-first}

前缀缓存从提示词的第一个 token 开始，以 16 个 token 为一个块逐块比对，一旦遇到第一个不同的块就立即停止匹配。因此要想命中缓存，提示词开头必须包含顺序完全相同的 token 序列：

1. 最前面放永不变化的内容：系统提示词、工具定义以及固定指令。
2. 中间放极少变化的内容，例如当前会话挂载的参考文档。
3. 最后面放每条请求都会变的内容：用户提问、当前时间戳以及请求 ID。

只要在提示词开头附近塞入一个时间戳或请求 ID，第一个块就会失配，后面所有块都会跟着全部失效。别忘了也检查一下你的对话模板——有些模板会自动把当前日期插进系统提示词里。

此外，vLLM 只缓存完整的 16-token 块。如果共享部分有 20 个 token，系统只会缓存前面完整的 16 个 token，最后那 4 个 token 每次都要重新计算。

```figure
id: fig-3-2
kind: structure
title: 一次前缀缓存命中
claim: 新请求从提示词开头逐块复用已缓存的显存块，直到遇到第一个存在差异的块为止。
caption: 先看上面一行，再看下面一行；虚线块表示需要重新计算的部分。来自 vLLM v0.31.0 源码。
```

## 隔离不同租户 {#s-make-repeated-prompts-hit-the-prefix-cache-keep-tenants-apart}

如果两个用户发送了相同的提示词前缀，他们默认会复用同一批缓存块。这样虽然能节省算力，但也可能让一方通过响应快慢推测出另一方发送过什么内容。如需严格隔离租户，可在每次请求中附带 `cache_salt` 字段；携带不同 salt 的请求绝不会共享缓存块。此外，LoRA 适配器名称本身就是块哈希键的一部分，因此不同适配器之间天然不会共享缓存块。

## 用指标验证命中 {#s-make-repeated-prompts-hit-the-prefix-cache-prove-the-hit}

从 `/metrics` 端点读取这两个计数器：

```bash
curl -s localhost:8000/metrics | grep -E "^vllm:prefix_cache_(queries|hits)"
```

用 hits 除以 queries 就是你的缓存命中率。针对单条提示词，也可以把同一段长提示词连发两次，直接对比第二次与第一次的首 token 延迟。

如果命中率偏低，十有八九是提示词片段的排列顺序不对；其次则是缓冲池容量已满，因为缓存里的旧块一旦遇到活跃请求急需显存就会被回收腾空。

```takeaways
- 在我们的 L4 上，默认开启的前缀缓存把各种前缀长度的首 token 延迟都稳在了 400 ms 左右。
- 把共享不变的内容放在提示词最前面，把每次都会变化的内容放在最后。
- 使用 cache_salt 隔离不同租户之间的前缀缓存。
- 用前缀缓存监控指标验证是否命中，而不要靠猜测。
```

Sources: capture/gpu/summary/l4.json (prefix.vllm, prefix.vllm-no-prefix-cache), capture/gpu/out-l4/server-h2h-prefix-vllm.log, capture/gpu/out-l4/server-h2h-prefix-vllm-no-cache.log, vLLM v0.31.0 官方文档 (docs/design/prefix_caching.md), vLLM v0.31.0 源码 (vllm/v1/core/kv_cache_utils.py, vllm/config/cache.py).
