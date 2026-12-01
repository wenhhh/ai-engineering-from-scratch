# 指标参考

> 本页列出本手册读取的所有 Prometheus 时间序列、各自度量的内容，以及它们在生产环境中回答的问题。

`--enable-metrics` 用于开启 `/metrics` 端点。未传该参数时，该端点不存在，且默认为关闭。我们的默认服务端导出了 81 个以 `sglang:` 为前缀的指标族（见[指标采集文件](manuals/sglang-101/capture/out/metrics.txt)）。[第 5.2 节](#s-the-metrics-endpoint)说明了应对哪些指标设置告警。下表保留了本手册用到的指标。

## 延迟 {#s-ref-metrics-latency}

| 时间序列 | 类型 | 度量内容 | 回答的问题 |
|---|---|---|---|
| `sglang:time_to_first_token_seconds` | histogram | 从请求到达至输出首个 token 的时间 | 用户在看到任何内容前是否等待过久 |
| `sglang:inter_token_latency_seconds` | histogram | 两个输出 token 之间的时间间隔 | 流式输出是否卡顿 |
| `sglang:request_time_per_output_token_seconds` | histogram | 单个请求的 decode 耗时除以首个之后的输出 token 数 | 每个用户的 decode 速度是否过慢 |
| `sglang:e2e_request_latency_seconds` | histogram | 从请求到达至最后一个 token 的时间 | 一次完整回答总计耗时多久 |
| `sglang:queue_time_seconds` | histogram | 请求在首次 prefill 之前排队等待的时间 | 调度器是否在积压请求 |

## 负载与内存 {#s-ref-metrics-load-and-memory}

| 时间序列 | 类型 | 度量内容 | 回答的问题 |
|---|---|---|---|
| `sglang:num_running_reqs` | gauge | 运行批中的请求数 | 当前 GPU 上正在处理多少请求 |
| `sglang:num_queue_reqs` | gauge | 等待队列中的请求数 | 准入是否已成为瓶颈 |
| `sglang:token_usage` | gauge | KV 池槽位的已用比例 | KV 池距离写满还有多近 |
| `sglang:num_retracted_reqs` | gauge | 上一个日志周期内调度器退回队列的请求数 | 刚才的准入预测是否失误 |
| `sglang:num_retracted_requests_total` | counter | 启动以来调度器退回队列的累计请求数 | 准入预测失误的发生频率有多高 |
| `sglang:max_total_num_tokens` | gauge | 以 token 计的 KV 池容量上限 | 启动期容量规划的结果是多少 |
| `sglang:kv_cache_memory_usage_gb` | gauge | KV 池占用的显存大小 | 缓存当前占用了多少显存 |
| `sglang:gen_throughput` | gauge | 上一周期内每秒生成的输出 token 数 | 服务端是否仍在持续产出 token |
| `sglang:scheduler_idle_seconds_total` | counter | 既无可执行请求也无排队请求的累计时间 | 服务端是否存在闲置浪费 |

## 缓存与 token {#s-ref-metrics-cache-and-tokens}

| 时间序列 | 类型 | 度量内容 | 回答的问题 |
|---|---|---|---|
| `sglang:cache_hit_rate` | gauge | 前缀缓存命中率 | 提示词是否正在复用缓存 |
| `sglang:cached_tokens_total` | counter | 按来源（device、host 或 storage）统计的缓存命中提示词 token 数 | 是哪一层缓存在提供命中 |
| `sglang:prompt_tokens_total` | counter | 已处理的 prefill token 总数 | 到达了多少提示词工作量 |
| `sglang:uncached_prompt_tokens_histogram` | histogram | 需要实际计算的提示词 token 数 | 有多少提示词工作量是全新的 |
| `sglang:generation_tokens_total` | counter | 已生成的输出 token 总数 | 完成了多少 decode 工作量 |
| `sglang:num_requests_total` | counter | 已完成的请求总数 | 累计服务了多少个请求 |
| `sglang:num_paused_reqs` | gauge | 因权重更新而暂停的请求数 | RL 训练器是否正在暂停服务端 |

## 实测采集记录 {#s-ref-metrics-what-our-runs-recorded}

在共享前缀基准测试之后，[默认服务端](manuals/sglang-101/capture/out/metrics.txt)上报的 `sglang:cache_hit_rate` 为 0.94；同一基准测试下，[开启 `--disable-radix-cache` 的服务端](manuals/sglang-101/capture/out/no-radix-cache-metrics.txt)上报为 0.0。该 gauge 反映的是最近一个窗口的值。

counter 则覆盖各服务端整个生命周期，且两个服务端在抓取指标前执行了不同的基准测试集。默认服务端共统计了 286,134 个提示词 token（流式 286,102 个加上另外 32 个），其中 182,079 个来自缓存，全生命周期命中率为 0.64。每个 counter 会按标签组分别出现一次，因此做除法前应先对各行求和。

Sources: python/sglang/srt/observability/（基于 v0.5.22）；capture/out/metrics.txt, no-radix-cache-metrics.txt, small-pool-metrics.txt。
