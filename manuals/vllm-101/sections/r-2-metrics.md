# 监控指标

> 本页列出本手册用到的全部 vLLM 指标及其对应的参考页面。

当正文某节提到一个指标名称时，可用本页快速查到它的含义。

vLLM 以 Prometheus 格式在 `/metrics` 导出这些指标，所有指标名均以 `vllm:` 开头。

在 `/metrics` 中，每个计数器（Counter）指标都会带有 `_total` 后缀，下表已按完整导出名称列出。

## 负载与显存 {#s-ref-metrics-load-and-memory}

| 指标 | 类型 | 统计内容 | 所属页面 |
|---|---|---|---|
| `vllm:num_requests_running` | 仪表盘（gauge） | 引擎当前正在处理的请求数 | [健康检查](#s-check-that-the-server-is-healthy) |
| `vllm:num_requests_waiting` | 仪表盘（gauge） | 在队列中等待的请求数 | [健康检查](#s-check-that-the-server-is-healthy) |
| `vllm:kv_cache_usage_perc` | 仪表盘（gauge） | 当前 KV 缓存占用比例（0 到 1） | [健康检查](#s-check-that-the-server-is-healthy) |
| `vllm:num_preemptions_total` | 计数器（counter） | 为腾出 KV 块而被中止的请求次数 | [故障排查](#s-troubleshoot-by-symptom) |

## 延迟 {#s-ref-metrics-latency}

| 指标 | 类型 | 统计内容 |
|---|---|---|
| `vllm:time_to_first_token_seconds` | 直方图（histogram） | 请求到达至产生第一个词元的时间 |
| `vllm:inter_token_latency_seconds` | 直方图（histogram） | 同一次请求中相邻两个词元的生成间隔 |
| `vllm:request_time_per_output_token_seconds` | 直方图（histogram） | 单次请求生成每个输出词元的平均时间 |
| `vllm:request_queue_time_seconds` | 直方图（histogram） | 请求在开始执行前排队等待的时间 |

## 缓存与词元数 {#s-ref-metrics-cache-and-tokens}

| 指标 | 类型 | 统计内容 | 所属页面 |
|---|---|---|---|
| `vllm:prefix_cache_queries_total` | 计数器（counter） | 在前缀缓存中查询的提示词词元数 | [故障排查](#s-troubleshoot-by-symptom) |
| `vllm:prefix_cache_hits_total` | 计数器（counter） | 在前缀缓存中命中的提示词词元数 | [故障排查](#s-troubleshoot-by-symptom) |
| `vllm:prompt_tokens_total` | 计数器（counter） | 已处理的提示词词元总数 | |
| `vllm:generation_tokens_total` | 计数器（counter） | 已生成的输出词元总数 | |

## 投机解码 {#s-ref-metrics-speculative-decoding}

| 指标 | 类型 | 统计内容 | 所属页面 |
|---|---|---|---|
| `vllm:spec_decode_num_draft_tokens_total` | 计数器（counter） | 提议器猜测的词元总数 | [投机解码](#s-how-speculative-decoding-checks-drafts) |
| `vllm:spec_decode_num_accepted_tokens_total` | 计数器（counter） | 目标模型最终采纳的猜测词元总数 | [投机解码](#s-how-speculative-decoding-checks-drafts) |

## 本手册压测实际记录的指标 {#s-ref-metrics-what-our-runs-recorded}

我们的压测客户端为每条请求记录了 TTFT、TPOT、ITL 和吞吐量；采样脚本则每秒记录一次 GPU 时钟频率和温度。我们在扫描测试期间没有抓取 `/metrics`。

Sources: vLLM v0.31.0 文档（docs/design/metrics.md）、vLLM v0.31.0 源码（vllm/v1/metrics/loggers.py）。
