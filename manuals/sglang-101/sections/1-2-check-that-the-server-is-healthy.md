# 检查服务器是否健康

> 在接入真实流量前，先确认服务器能够响应、能够生成 token，并且选择了你预期的显存规模。

日志里的就绪行只代表服务器启动完成，并不代表它已经能承载你的流量。KV 池太小或者根本无法吐出 token 的服务器，依然会打印同一行就绪日志。

学完本节后，你可以为脚本或探针选出合适的健康检查端点。你还能读懂决定服务器容量的三行启动日志，在测量前完成预热，并读取最初的核心指标。

## 等待 /health 返回 200 {#s-check-that-the-server-is-healthy-wait-until-health-returns-200}

在脚本中等待服务器就绪时，可以轮询 `/health` 直到返回 200：

```bash
until curl -sf -o /dev/null http://127.0.0.1:30000/health; do sleep 2; done
```

我们的采集套件也是每隔 2 秒轮询一次。服务器日志记录了响应从 503 变为 200 的过程：

```listing
title: 实录 L4 服务器启动期间的 /health 响应
source: capture/gpu/out-l4/server-default.log
lang: text
note: 日志第 36 至 43 行，省略了 /model_info 请求与前两条 prefill 日志。
---
[2026-10-17 14:43:37] INFO:     127.0.0.1:58250 - "GET /health HTTP/1.1" 503 Service Unavailable
…
[2026-10-17 14:43:38] INFO:     127.0.0.1:58272 - "POST /generate HTTP/1.1" 200 OK
[2026-10-17 14:43:38] INFO:     127.0.0.1:58288 - "POST /freeze_gc HTTP/1.1" 200 OK
[2026-10-17 14:43:38] The server is fired up and ready to roll!
[2026-10-17 14:43:40] Prefill batch, #new-seq: 1, #new-token: 1, #cached-token: 0, token usage: 0.00, #running-req: 0, #queue-req: 0, #pending-token: 0, cuda graph: False, input throughput (token/s): 0.58
[2026-10-17 14:43:40] INFO:     127.0.0.1:58298 - "GET /health HTTP/1.1" 200 OK
```

留意返回 200 前面的那一行日志：调度器为这次健康检查执行了一个单 token 的 prefill。默认情况下，`/health` 并不只是返回状态码，而是会真正向模型发送一个单 token 请求并等待结果返回。

## 按场景选择健康端点 {#s-check-that-the-server-is-healthy-choose-the-endpoint-for-the-job}

SGLang 提供了三个健康端点 {{code}}，请按你要确认的问题来选择：

- **服务器是否已启动并开始接收请求？** 使用 `/ready`。当 tokenizer manager 准备就绪时它即返回 200，不会向模型发送任何请求。
- **服务器此刻能否生成 token？** 使用 `/health_generate`。它会发送一个单 token 请求，若 20 秒内没有输出则返回 503。
- **`/health`** 与 `/health_generate` 共用处理函数。在默认配置下，它同样会生成一个 token。

对于等待启动的脚本，这三个端点都可以。但对于 Kubernetes 探针，在高负载下如何选择至关重要：需要生成 token 的探针会和用户请求排在同一条队列里。[第 7.1 节](#s-operating-sglang)给出了我们推荐的探针配置及其背后的真实故障案例。

## 读懂三行启动容量日志 {#s-check-that-the-server-is-healthy-read-the-three-startup-lines}

启动日志中有三行直接告诉你服务器能承载多少容量。每次启动都应当核对这三行，因为这些数值是由 SGLang 自动计算出来的：

```listing
title: 实录 L4 服务器的容量配置日志
source: capture/gpu/out-l4/server-default.log
lang: text
note: 节选自启动日志的三行，省略了中间日志。
---
[2026-10-17 14:42:45] KV Cache is allocated. dtype: torch.bfloat16, #tokens: 22939, K size: 1.58 GB, V size: 1.58 GB
…
[2026-10-17 14:43:36] max_total_num_tokens=22939, chunked_prefill_size=4096, max_prefill_tokens=16384, max_running_requests=2048, context_len=40960, available_gpu_mem=1.31 GB
…
[2026-10-17 14:43:36] Tree cache initialized: source=default impl=UnifiedRadixCache hybrid_swa=False hybrid_ssm=False hicache_attached=False
```

**KV pool（KV 池）：** 用于存放服务器当前保留的所有请求 token 的 key 与 value 的 GPU 显存空间。我们的池子共可容纳 22,939 个 token。

将 KV 池容量与 `context_len=40960` 对比来看：单条超长请求就可能超过整个 KV 池的上限，把它填满；23 个各自带有 1,000 个 token 的并发用户同样会把它填满。

`max_running_requests=2048` 是调度器允许同时运行的最大请求数。这是服务器自动算出的上限，而非我们手动指定。在实际到达 2,048 个请求之前很久，KV 池就会先成为真正的瓶颈。

最后一行标明了服务器启用的前缀缓存实现。`UnifiedRadixCache` 是默认的基数树缓存，而 `hicache_attached=False` 说明 HiCache 处于关闭状态。[第 3.5 节](#s-eviction-policies-and-hicache)会说明何时需要开启它。

如果 KV 池容量小于你的业务流量需求，请查看[第 3.1 节](#s-kv-bytes-per-token-and-the-kv-pool)核算显存占用，并参考[第 3.2 节](#s-mem-fraction-static-and-startup-sizing)调整大小。

## 测量前先预热服务器 {#s-check-that-the-server-is-healthy-warm-up-the-server-before-you-measure}

第一节的日志清单显示，在就绪行打印之前出现了一次 `POST /generate` 和一次 `POST /freeze_gc`。服务器在内部给自己发送了一条请求，随后冻结了 Python 垃圾回收器（GC），使启动阶段创建的对象不再被反复扫描。

这次 GC 冻结背后有一段实战教训：LinkedIn 的一份一线报告发现，在一个小型排序模型上，Python 垃圾回收每隔几秒就会引起 100 到 300 ms 的停顿 {{field LinkedIn 2026-02}}。对应的修复方案正是这次内部预热加冻结 GC，合入于 PR 9241。

内部预热并不能保证所有机器上的第一条用户请求都很快。在我们的 L4 上，启动后的第一条请求在 68 ms 内返回了首 token；而在我们的 Mac 上，同一类首条请求耗时 889 ms。正式采集任何基准数据前，请先自行发送几条预热请求。

## 查看首批监控指标 {#s-check-that-the-server-is-healthy-check-the-first-metrics}

使用 `--enable-metrics` 启动的服务器会在 `/metrics` 暴露 Prometheus 指标。现在读取其中四个指标，并把这条命令留作后续排查用：

```bash
curl -s http://127.0.0.1:30000/metrics | grep -E '^sglang:(num_running_reqs|num_queue_reqs|token_usage|cache_hit_rate)\{'
```

```listing
title: 实录 L4 服务器在基准测试后的四个指标
source: capture/gpu/out-l4/metrics.txt
lang: text
note: 在默认服务器上跑完基准测试后从 /metrics 读取的四行指标。
---
sglang:num_running_reqs{engine_type="unified",model_name="Qwen/Qwen3-8B",moe_ep_rank="0",pp_rank="0",tp_rank="0"} 0.0
sglang:num_queue_reqs{engine_type="unified",model_name="Qwen/Qwen3-8B",moe_ep_rank="0",pp_rank="0",tp_rank="0"} 0.0
sglang:cache_hit_rate{engine_type="unified",model_name="Qwen/Qwen3-8B",moe_ep_rank="0",pp_rank="0",tp_rank="0"} 0.956268221574344
sglang:token_usage{engine_type="unified",model_name="Qwen/Qwen3-8B",moe_ep_rank="0",pp_rank="0",tp_rank="0"} 0.0
```

- `num_running_reqs` 和 `num_queue_reqs` 分别统计当前正在运行的请求数和正在排队等待的请求数。
- `token_usage` 表示 KV 池当前被占用的比例，取值范围为 0 到 1。
- `cache_hit_rate` 表示前缀缓存命中的 prompt token 比例。

我们的命中率达到 0.956，是因为基准测试发送了大量共享前缀的 prompt；在空闲服务器上，这四个值都接近 0。

该指标端点默认关闭。如果上述命令没有任何输出，请加上 `--enable-metrics` 重启服务器。[第 5.2 节](#s-the-metrics-endpoint)列出了应当配置告警的核心指标。

```takeaways
- 用 /ready 等待启动完成，用 /health_generate 验证模型能够正常吐字。
- 每次启动都核对日志里的 KV 池容量、max_running_requests 和树缓存配置行。
- 采集任何性能指标前，先自己发送几条预热请求。
- 在把响应慢归咎于模型前，先看 num_queue_reqs 和 token_usage。
```

Sources: capture/gpu/out-l4/server-default.log, capture/gpu/out-l4/metrics.txt, capture/gpu/out-l4/generate.txt, capture/gpu/run.py, capture/out/generate.txt; python/sglang/srt/entrypoints/http_server.py (health, health_generate, ready, _execute_server_warmup, _freeze_gc_after_server_warmup)（v0.5.22）; LinkedIn Engineering, "Scaling LLM-based ranking systems with SGLang at LinkedIn" (https://www.linkedin.com/blog/engineering/ai/scaling-llm-based-ranking-systems-with-sglang-at-linkedin, 2026-02-20); 拉取请求 9241 (https://github.com/sgl-project/sglang/pull/9241)。
