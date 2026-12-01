---
id: autoscale-on-the-right-signal
title: 基于队列与缓存信号自动扩缩容模型服务
card: cost-capacity
kind: design
level: 3
roles: [inference-engineer, ai-data-engineer, applied-ai-engineer]
rounds: [system-design, design-review]
tags: [autoscaling, kubernetes, probes, cold-start]
minutes: 15
lessons: [phases/17-infrastructure-and-production/10-cold-start-mitigation]
manuals: [vllm-101#s-run-vllm-on-kubernetes, vllm-101#s-watch-vllm-in-production, sglang-101#s-operating-sglang]
practice: []
cheatsheet: [gpu-kubernetes, serving-engines-compared]
related: [cost-capacity/warm-pool-or-cold-start, cost-capacity/size-the-pool-from-peak]
updated: 2026-11-03
---

你的模型服务以普通 Deployment 运行，并基于 CPU 使用率配置了自动扩缩容器。在一次流量突发期间，自动扩缩容器添加副本太慢，在新 Pod 仍在加载权重时又持续扩容，同时存活探针在高峰正中重启了最繁忙的 Pod。请重新设计这套扩缩容策略与探针配置。

## Short answer

请依据推理引擎自身的指标而不是 CPU 使用率来进行扩缩容，因为等待请求数和键值缓存使用率远早于 CPU 就能反映服务器已饱和。将启动探针的时间窗口设置得比实测冷启动耗时更长，以免正在加载的 Pod 被分流或误重启，并将存活探针设计得足够轻量，避免繁忙服务器因探针排队超时而失去最忙碌的副本。同时将模型权重和编译缓存保存在持久化存储中，让新副本的就绪时间大幅缩短。

## Full answer

### 为何 CPU 是错误信号

GPU 负载并不等同于 CPU 负载。当推理引擎已经饱和时，等待请求数大于零且缓存使用率接近 1，而 CPU 看起来却很空闲。vLLM 手册直接指出了普通 Deployment 的问题：它采用随机路由，并依据错误信号扩缩容。手册中列出的路由层会读取 `vllm:num_requests_waiting`、`vllm:num_requests_running` 和 `vllm:kv_cache_usage_perc` 来挑选副本，自动扩缩容器也应当读取同一组时间序列。

### 成对解读信号

| 指标读数 | 含义 |
|---|---|
| 等待请求大于 0，缓存使用率低于 0.9 | 限制准入的是批大小或词元预算，而不是显存 |
| 等待请求大于 0，缓存使用率接近 1 | 缓存池限制了准入，应当增加显存或副本数 |
| 无请求等待但首词元缓慢 | 提示词过长或分词器偏慢，而非容量问题 |
| 伴随长回答出现抢占 | 运行中的请求持续增长直到耗尽缓存池 |

第二行指标是增加副本的依据，因为此时缓存池已满。在第一行场景下，池中仍有余量，应先调高批大小上限或词元预算。如果调整后队列依然存在，或上限已受限于延迟目标，再增加副本，因为每个新副本都会带来独立的批大小上限与词元预算。

### 匹配慢启动的探针

手册示例为启动探针设置了每 10 秒检查一次、共 90 次的配置，也就是 15 分钟窗口，并注明示例机器的首次启动大约耗时 8 分钟。请根据你实测的冷启动时间设定这一窗口。对于就绪探针，发送一个简短的真实请求以验证引擎可以正常生成，或在支持的引擎上使用就绪端点。对于存活探针，则应使用轻量级健康检查路径。SGLang 手册会在健康检查端点中关闭文本生成，因为需要生成文本的探针在高负载下会进入队列等待，在 20 秒后超时，并将一台繁忙的服务器误判为不健康。在一次事故中，每次探针失败还在调度器里留下一个孤立请求，使探针反而加重了它原本要检测的负载。

### 阻止过度扩容

新 Pod 需要数分钟才能加载完成，期间自动扩缩容器看到指标仍然偏高，便会继续增加副本。为此应设置至少与冷启动耗时相等的稳定窗口，限制单步新增的副本数，并缩短冷启动本身：将权重放在本地磁盘，将编译缓存挂载到持久卷，并在接收流量前完成预加载。关于冷启动的课程还建议为交互式路径保留预热池，使第一个接收流量的副本永远不会是冷副本。

### 无损缩容

先将 Pod 从负载均衡器摘除，仅向主进程发送 SIGTERM，并把优雅终止宽限期设置为至少等于达到输出上限的最长请求耗时。强制终止或向整个进程组发送信号，会直接中断所有正在运行的请求。

## Follow-ups

- **Level 3:** 哪一组指标读数说明瓶颈在于缓存池而不是批上限？ Expected: 等待请求数大于零且缓存使用率接近 1。如果缓存使用率低于 0.9，则限制准入的是批大小或词元预算。
- **Level 3:** 为什么会触发生成的健康检查探针在高负载下反而带来伤害？ Expected: 它的请求会像普通请求一样进入队列等待，超时后把繁忙但正常的服务器标记为不健康。在一次事故中，每次失败的探针还会留下一个孤立请求。
- **Level 4:** 如何避免自动扩缩容器在冷启动期间过度扩容？ Expected: 设置至少不短于实测冷启动耗时的稳定窗口，限制单步扩容的副本数，并通过持久化权重与编译缓存缩短冷启动时间。
- **Level 4:** 缩容需要满足哪些条件才能不丢失请求？ Expected: 先从负载均衡器摘除 Pod，仅向主进程发送 SIGTERM，并将宽限期设得至少长于达到输出上限的最长请求耗时。

## Wrong answers

- "改用 GPU 利用率而不是 CPU 来扩缩容。" 当请求排队等待时 GPU 利用率可能已经很高，而当缓存池耗尽时利用率又可能偏低。队列长度与缓存使用率才是引擎专门暴露出来的信号。
- "把存活探针设得更严格，让故障 Pod 更快重启。" 高负载下，严格的存活探针会把健康但繁忙的 Pod 重启掉。正确做法是采用轻量级探针并配合较长的启动窗口。
- "加快添加副本的速度来压过流量高峰。" 需要几分钟加载的副本在高峰期间帮不上忙，高峰过后还会增加成本。应当缩短冷启动并保留预热余量。

## Taught in

本问题内容出自[《vLLM 101》的 Kubernetes 章节](../../../manuals/vllm-101/sections/6-4-run-vllm-on-kubernetes.md)（探针与扩缩容信号）、[《vLLM 101》的生产监控章节](../../../manuals/vllm-101/sections/5-2-watch-vllm-in-production.md)（成对解读指标）、[《SGLang 101》的运维章节](../../../manuals/sglang-101/sections/7-1-operating-sglang.md)（健康探针事故与排空）以及[冷启动缓解课程](../../../phases/17-infrastructure-and-production/10-cold-start-mitigation/)（预热池容量规划）。
