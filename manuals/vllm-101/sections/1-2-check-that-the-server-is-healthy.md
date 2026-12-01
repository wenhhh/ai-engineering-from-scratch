# 检查服务器是否健康

> 三条接口路由和一行日志，就能在一分钟内告诉你服务器是否就绪、加载的模型是否正确，以及它能承载多大容量。

服务器已经启动，你想在接入真实流量之前确认它运行正常。学完本节后，你将能够检查健康路由、模型列表、监控指标以及 KV cache 容量。

## 查询健康路由 {#s-check-that-the-server-is-healthy-ask-the-health-route}

运行以下命令：

```bash
curl -i http://localhost:8000/health
```

你会看到 `HTTP/1.1 200 OK` 和一个空响应体。服务器日志中也会记录这次请求。

```listing
title: DGX Spark 上的首次健康检查与模型列表请求日志
source: capture/gpu/out-gb10/server-load-vllm.log
lang: text
note: 摘自启动阶段末尾的三行日志。
---
INFO:     Application startup complete.
INFO:     127.0.0.1:35152 - "GET /health HTTP/1.1" 200 OK
INFO:     127.0.0.1:34616 - "GET /v1/models HTTP/1.1" 200 OK
```

只要引擎进程在运行，健康路由就会返回 200。它本身不会执行 token 生成，因此返回 200 并不代表推理请求一定能跑通。请像[发送第一个请求](#s-install-vllm-and-serve-your-first-model)一节那样，再发一条简短请求做确认。

如果该路由没有响应，说明服务器仍在加载，或已经异常退出。此时查看服务器日志末尾；对于大模型，加载过程可能需要好几分钟。

## 检查模型名称 {#s-check-that-the-server-is-healthy-check-the-model-name}

运行以下命令：

```bash
curl http://localhost:8000/v1/models
```

响应会列出一个模型对象。其中的 `id` 就是客户端请求必须填入的模型名称，`max_model_len` 则是服务器允许的单条请求最大 token 长度。

## 查看 KV 缓存大小 {#s-check-that-the-server-is-healthy-read-the-kv-cache-size}

回到启动日志，找到以 `GPU KV cache size` 开头的那一行。在我们的 DGX Spark 上它长这样：

```listing
title: DGX Spark 上的 KV 缓存容量日志行
source: capture/gpu/out-gb10/server-load-vllm.log
lang: text
note: 摘自启动日志的其中一行。
---
(EngineCore pid=143) INFO 10-21 10:59:46 [kv_cache_utils.py:2464] GPU KV cache size: 234,960 tokens, Maximum concurrency for 8,192 tokens per request: 28.68x
```

第一个数字表示服务器能为所有并发用户共同持有的上下文总 token 数。第二个数字表示当每个请求都占满最大长度时，最多能同时跑多少个请求；如果请求更短，可容纳的并发数会相应更大。

如果第一个数字比你预想的小得多，可能是其他程序占用了 GPU 显存，或者显存占比参数设得偏低。[选卡前先算清显存](#s-count-the-memory-before-you-pick-a-gpu)会展示如何在启动前预测这个数值。

## 读取监控指标 {#s-check-that-the-server-is-healthy-read-the-metrics}

运行以下命令：

```bash
curl -s http://localhost:8000/metrics | grep -E "^vllm:(num_requests_running|num_requests_waiting|kv_cache_usage_perc)\{"
```

你会看到三行输出。在没有流量时，运行数与排队数均为 0，KV cache 使用率也为 0。在第二个终端里发一条请求后再跑一次这条命令，就能看到数值发生变化。

这三个指标能率先回答绝大多数排查问题：

| 指标 | 含义 |
|---|---|
| `vllm:num_requests_running` | 引擎当前正在处理的请求数 |
| `vllm:num_requests_waiting` | 因批处理上限或缓存已满而在队列中等待的请求数 |
| `vllm:kv_cache_usage_perc` | KV cache 已用比例，取值范围为 0 到 1 |

当排队数大于 0 且缓存使用率接近 1 时，说明 KV cache 已经打满。[生产环境监控页](#s-watch-vllm-in-production)提供了完整的告警指标清单。

```takeaways
- 用健康路由检查存活状态（liveness），再发一条短请求验证就绪状态（readiness）。
- 每次启动后都核对 KV cache 容量日志行。
- 排查拥塞时先看排队请求数与缓存使用率。
```

Sources: vLLM v0.31.0 官方文档 (docs/serving/online_serving/openai_compatible_server.md, docs/design/metrics.md), capture/gpu/out-gb10/server-load-vllm.log.
