---
id: health-probes-add-load
title: 会增加负载的健康探针
card: scenarios
kind: incident
level: 2
roles: [inference-engineer, forward-deployed-ai-engineer, ai-evaluation-reliability-engineer]
rounds: [debugging, design-review]
tags: [health-check, readiness, liveness, kubernetes, probes, shutdown]
minutes: 15
lessons: [phases/17-infrastructure-and-production/23-sre-for-ai]
manuals: [sglang-101#s-check-that-the-server-is-healthy, sglang-101#s-operating-sglang, vllm-101#s-check-that-the-server-is-healthy, vllm-101#s-run-vllm-in-production]
practice: []
cheatsheet: [sre-for-ai]
related: [scenarios/load-knee-and-admission-cap]
updated: 2026-11-03
system:
  version: SGLang 0.5.22 against vLLM 0.31.0
  model: Qwen/Qwen3-8B
  hardware: one L4 with 24 GB of memory
source:
  - manuals/sglang-101/capture/gpu/out-l4/server-default.log
  - manuals/sglang-101/sections/7-1-operating-sglang.md
  - manuals/vllm-101/capture/gpu/out-l4/livecheck-2026-10-22.txt
  - manuals/vllm-101/sections/1-2-check-that-the-server-is-healthy.md
---

## Situation

某平台团队在 Kubernetes 上运行 SGLang Pod。存活探针（liveness probe）每隔几秒就以很短的超时时间请求 `/health`，一旦探针失败就会重启 Pod。在一次流量高峰期间，最忙碌的那些 Pod 陷入了循环重启：一个探针超时，Pod 在回答生成到一半时被杀掉，它的用户流量转移到其余 Pod，紧接着下一个最忙碌的 Pod 也探针失败。整个服务直到流量高峰过去才恢复。

一个被重启 Pod 的调度器日志中记录了探针本身的踪迹：夹杂在用户请求之间出现的单词元预填充批次。工单提出了两项修改建议：加长探针超时时间，以及提高 Pod 的内存限制。

## Evidence

- [L4 服务器就绪行前后的健康探针日志](evidence/probe-in-the-log.txt)
- [三个健康端点及其背后的两项设置](evidence/three-endpoints.txt)
- [代码文档声称的行为与两起事故展示的事实](evidence/the-docstring-and-the-incident.txt)
- [配置了 API 密钥的 vLLM 服务器在带密钥与不带密钥时的路由响应](evidence/the-other-engine.txt)
- [vLLM 服务器启动后的首次健康检查](evidence/vllm-health-semantics.txt)

## Questions

1. 按顺序阅读就绪行前后的日志。当探针询问健康状态时服务器做了什么，这在高负载下会付出什么代价？
2. 说出三个端点的名称以及各自回答的问题。
3. 代码注释声称服务器忙碌时该探针不消耗额外工作量。为什么这在计算工作量上是对的，在时间耗时上却是错的？
4. 请设计整套探针：就绪探针（readiness）、存活探针（liveness）和深度检查（deep check）。给出各自的端点、配置项、超时时间及失败时的动作。
5. 另一款引擎在其健康路由上无需生成即可应答。这对那里的深度检查有什么改变？
6. 在回答中途重启还需要干净停机。应当向哪个进程发送哪个信号，并等待多久？

## Walkthrough

1. **按顺序阅读这八行日志。** 在 14:43:37，探针请求 `/health` 并收到 503，因为服务器仍在启动中。随后服务器向自己的 `/generate` 发送了一个请求、冻结了垃圾回收器，并打印出就绪行。两秒钟后，调度器记录了一个包含一个新词元的预填充批次，紧接着探针收到了 200。当时没有其他任何请求在运行。那个单词元批次就是探针本身。在默认配置下，`/health` 不只是直接应答，还会把一个请求送进模型并等待结果。
2. **阅读第二份证据。** 第二份列表点明了三个端点。`/ready` 在分词器管理器就绪时返回 200，不会向模型发送任何请求。`/health` 和 `/health_generate` 共用同一个处理函数：在服务器启动或关闭期间返回 503，其余时间会发送一个 `max_new_tokens` 为 1 的单词元请求并等待去词元器（detokenizer）给出任意输出。`SGLANG_ENABLE_HEALTH_ENDPOINT_GENERATION` 默认为 true，所以普通的 `/health` 也会触发生成。等待上限为 `SGLANG_HEALTH_CHECK_TIMEOUT`，默认 20 s，超时后处理函数会将服务器标记为不健康并返回 503。
3. **看清第三份证据中的微妙之处。** 代码文档字符串关于工作量的说法没错：调度器产生任意输出都算作存活证明，因此忙碌的服务器不需要专门跑完探针的那个词元。但它关于时机的判断错了。探针请求必须排在和用户相同的队列里，当任何人的首词元耗时超过探针超时时，探针就会失败。两起事故展现了问题的两面：一份报告记录了在大模型高负载下，健康检查因 20 秒内未收到去词元器响应而失败；另一份报告发现超时退出的探针把请求留在了调度器里，导致失败的探针不断堆积。在流量高峰下，探针就像一个等了 20 s 就放弃、并让编排器杀掉服务器的用户。
4. **对比最后两份关于另一款引擎的证据。** 它的 `/health`、`/ping` 和 `/load` 路由无需 API 密钥即可返回 200，且启动后的首次健康检查之后紧跟的是模型列表请求，而不是预填充批次。手册解释了原因：那款引擎的健康路由在引擎进程运行时就返回 200 而不会生成词元，因此返回 200 并不证明请求一定能跑通。在该引擎上，健康路由本身就是按存活检查设计的，而深度检查则意味着主动发送一个简短的生成请求。

## Resolution

探针本身就是这次事故的根源。存活探针在每次调用时都要生成一个词元，在用户队列里排队，高负载下发生超时并杀掉了最繁忙的 Pod，继而把它的负载甩给了下一个 Pod。

将 `/ready` 设为就绪探针，使 Pod 在能接收请求时加入服务。对于存活探针，设置 `SGLANG_ENABLE_HEALTH_ENDPOINT_GENERATION=false`，此后 `/health` 无需向调度器发请求即可返回 200，并将该探针保留在 Pod 上。把 `/health_generate` 挪到频率更低的深度检查中，由它向人员发出告警而不触发任何重启。这样探针超时在高负载下就不再成问题，而内存限制从来就不是病因。在另一款引擎上，保持使用 `/health` 做存活检查，并用一个简短的生成请求来做深度检查。

接着修复停机流程。只有向主进程发送 SIGTERM 才能平滑排空正在运行的请求：服务器会在排空期间对 `/health` 返回 503，每 5 s 记录一次剩余请求数，并在没有剩余请求时退出。向整个进程组发信号或强制退出都会直接打断进行中的工作。将终止宽限期（termination grace period）设置得比达到输出上限的最长请求更长，并先限制好 `max_tokens` 上限，否则排空永远无法按时完成。

## Wrong turns

- "把探针超时调高到一分钟。" 探针依然排在用户队列里，而且在其中一份事故报告里超时探针还会把请求遗留在调度器中。更长的超时只是把过载隐藏得更久，最终还是会杀掉 Pod。
- "提高 Pod 的内存限制。" 这些 Pod 并没有发生内存溢出。它们是因为探针等待太久而被编排器杀掉的。
- "用会触发生成的端点做存活检查，因为它能证明模型还在工作。" 在高负载下重启最繁忙 Pod 的深度检查正是事故本身。深度检查应当用来向人告警。
- "快点杀掉 Pod，好让其他 Pod 接管。" 向进程组发送信号会先杀掉调度器子进程，导致所有运行中的请求失败。只有向主进程发送 SIGTERM 才能执行排空。

## Generalize

探针本身就是一个客户端，而与用户排在同一条队列里的客户端，必然会在用户正好排队的时候同时失败，而那恰恰是最经不起重启的时刻。把三个问题拆开：进程能否接收请求、进程是否存活，以及模型能否产出词元。给每个问题配置独立的端点、独立的检查频率和独立的处置后果，绝不要让那个慢问题触发重启。

## Taught in

SGLang 手册在[健康检查页面](../../../manuals/sglang-101/sections/1-2-check-that-the-server-is-healthy.md)的日志中展示了探针痕迹并在[运维页面](../../../manuals/sglang-101/sections/7-1-operating-sglang.md)中给出了探针设置、事故记录与排空方法，vLLM 手册在[其健康检查页面](../../../manuals/vllm-101/sections/1-2-check-that-the-server-is-healthy.md)中解释了健康路由语义并在[生产部署页面](../../../manuals/vllm-101/sections/7-2-run-vllm-in-production.md)中给出了生产探针配置，而[AI SRE 课程](../../../phases/17-infrastructure-and-production/23-sre-for-ai/docs/en.md)则涵盖了此类循环故障的运维手册。
