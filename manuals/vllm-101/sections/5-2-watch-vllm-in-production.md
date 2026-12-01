# 在生产环境中监控 vLLM

> 只需五个指标，就能在用户反馈之前发现绝大多数问题。

你的服务器已经上线生产环境，必须能在它出现异常时及时察觉。读完本节后，你可以选定需要设置告警的关键指标。

## 抓取指标端点 {#s-watch-vllm-in-production-scrape-the-endpoint}

vLLM 会在与 API 相同的端口上通过 `/metrics` 导出 Prometheus 指标，无需额外标志。将下面这样的任务添加到 Prometheus 配置的 `scrape_configs` 列表中，并将目标地址替换为你的服务器：

```yaml
scrape_configs:
  - job_name: vllm
    scrape_interval: 15s
    metrics_path: /metrics
    static_configs:
      - targets: ["vllm-host:8000"]
```

我们未对自己的服务器运行 Prometheus 抓取。

## 对五个核心指标设置告警 {#s-watch-vllm-in-production-alert-on-five-metrics}

| 指标 | 告警条件 | 通常意味着什么 |
|---|---|---|
| `vllm:num_requests_waiting` | 持续一分钟以上大于 0 | 服务器无法接纳全部传入流量 |
| `vllm:kv_cache_usage_perc` | 持续一分钟以上高于 0.95 | 缓存池已满，新请求将排队等待或触发抢占 |
| `vllm:num_preemptions_total` | 增长速率大于 0 | 正在处理的请求被中止并需要重新计算 |
| `vllm:time_to_first_token_seconds` | 第 99 百分位超出你的目标值 | 用户需要等待很久才看到第一个词 |
| `vllm:inter_token_latency_seconds` | 第 99 百分位超出你的目标值 | 输出流在词元之间出现较长停顿 |

延迟目标应根据你的产品需求来设定，不要直接照搬监控面板的默认值。我们的压测扫描采用的标准是：首词元延迟（TTFT）1,000 ms，每个输出词元间延迟（ITL）100 ms。

上述两个延迟指标均为直方图（Histogram），因此第 99 百分位需要通过 PromQL 查询来计算。当过去五分钟内首词元时间的 P99 超过 1 秒时，下面这条表达式的返回值会大于 0：

```text
histogram_quantile(0.99, sum by (le) (rate(vllm:time_to_first_token_seconds_bucket[5m]))) > 1
```

对于词元间停顿延迟，也采用同样的查询格式，将指标替换为 `vllm:inter_token_latency_seconds_bucket`，并将阈值设为 0.1。

## 结合指标成对排查 {#s-watch-vllm-in-production-read-them-together}

单独看一个指标很容易误判，建议按组合来分析：

- **等待请求数大于 0，但缓存利用率低于 0.9。** 缓存池仍有富余空间，但批处理队列已满。此时限制准入的是 `--max-num-seqs` 或 `--max-num-batched-tokens`。
- **等待请求数大于 0，且缓存利用率接近 1。** 缓存池已成为准入瓶颈。需要增加显存，或减少单张 GPU 服务的并发用户数。
- **首词元延迟偏高，但没有等待中的请求。** 可能是提示词过长，或者 API 服务器中的分词器（Tokenizer）处理较慢。可以对比排队时间 `vllm:request_queue_time_seconds` 与首词元延迟来定位。
- **伴随长回复出现的抢占。** 正在运行的请求不断增长，直到耗尽缓存池。请降低并发度，或改用 FP8 KV 缓存。

## 关注前缀缓存与投机解码 {#s-watch-vllm-in-production-watch-the-cache-and-speculation}

另外两对计数器可以帮你判断这两项特性是否真正有效：

- 用前缀缓存命中次数除以查询次数，即可得到命中率。如果应用发布新版本后命中率下降，通常说明提示词开头部分发生了改动。
- 开启投机解码后，用已接受词元数除以草稿词元数，即可得到接受率。接受率下降意味着提议器（Proposer）在当前流量模式下的猜测准确率变差。

## 同时监控 GPU 状态 {#s-watch-vllm-in-production-watch-the-gpu-too}

vLLM 的指标不包含 GPU 时钟频率或温度。如果 GPU 因过热降频或被其他任务共享而变慢，所有延迟指标都会上升，但 vLLM 内部指标本身却看不出异常。请同时导出 `nvidia-smi` 数据，或在 vLLM 指标旁部署 NVIDIA DCGM exporter。

这部分未在我们的硬件上实测。我们的压测扫描没有抓取 `/metrics`。虽然我们在小缓存池的实验运行中确实让请求进入队列等待，但未保存其日志或指标数据。[对话场景调优页](#s-tune-chat-for-many-users)展示了该次运行。

```takeaways
- 对等待请求数、缓存利用率、抢占次数，以及 TTFT 和 ITL 的第 99 百分位设置告警。
- 将等待请求数与缓存利用率结合分析，定位真正的资源瓶颈。
- 在 vLLM 指标旁同步导出 GPU 时钟频率和温度。
```

Sources: vLLM v0.31.0 文档（docs/design/metrics.md）、vLLM v0.31.0 源码（vllm/v1/metrics/loggers.py）、capture/gpu/summary/l4.json（slo）。
