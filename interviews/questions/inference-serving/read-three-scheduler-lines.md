---
id: read-three-scheduler-lines
title: 读懂三行推理引擎调度器日志
card: inference-serving
kind: code-reading
level: 2
roles: [inference-engineer]
rounds: [debugging, screen]
tags: [scheduler-log, radix-cache, kv-pool, prefill-batch, metrics]
minutes: 8
lessons: []
manuals: [sglang-101#s-the-scheduler-loop-and-schedule-policy, sglang-101#s-radixcache, sglang-101#s-reading-other-peoples-benchmarks]
practice: []
cheatsheet: []
related: []
updated: 2026-11-03
---

以下是两款推理引擎在负载下输出的三行日志。请逐个解释其中的关键字段，说明服务器当时在做什么、用户端感受如何，以及你会针对哪一个数字采取行动。

```text
[2026-10-16 14:01:00] Prefill batch, #new-seq: 7, #new-token: 955, #cached-token: 15102, token usage: 0.05, #running-req: 1, #queue-req: 0, #pending-token: 0, cuda graph: False, input throughput (token/s): 1472.94
[2026-10-16 13:59:09] Decode batch, #running-req: 8, #token: 4075, token usage: 0.02, cuda graph: False, gen throughput (token/s): 98.37, #queue-req: 0
INFO 10-17 22:35:43 [loggers.py:320] Engine 000: Avg prompt throughput: 460.3 tokens/s, Avg generation throughput: 323.6 tokens/s, Running: 40 reqs, Waiting: 11 reqs, GPU KV cache usage: 99.5%, Prefix cache hit rate: 8.7%
```

## Short answer

第一行是 SGLang 的预填充批次，准入了 7 个请求并新计算了 955 个提示词词元，同时从基数缓存复用了 15,102 个词元，此时缓存池只占用了 5% 且无人排队，说明这是一个前缀缓存正常生效的共享前缀负载。第二行是 SGLang 对 8 个运行中请求执行的一次解码步，生成速率为每秒 98.37 个词元且队列为空，是一台健康、低负载的服务器。第三行则是处于满池状态的 vLLM：40 个请求正在运行、11 个正在等待、缓存使用率高达 99.5%、前缀命中率为 8.7%，新请求正在排队等显存，最需要采取行动的就是缓存池容量。

## Full answer

### 逐字段解读 SGLang 预填充日志行

- `#new-seq` 表示这个预填充批次新准入了多少个请求：7 个。
- `#new-token` 表示它实际新计算了多少个提示词词元：955 个。`#cached-token` 表示从基数树复用了多少个词元：15,102 个。这 7 个请求共享了同一个由先前请求算好的长系统提示词，所以只需要计算各自的提问部分。
- `token usage` 表示运行中请求与已缓存前缀合计占用的 KV 缓存池比例：0.05，说明缓存池几乎是空的。
- `#running-req` 统计正在解码的请求数：1。`#queue-req` 统计排队等待的请求数：0。`#pending-token` 统计已准入但尚未完成预填充的词元数：0。
- `cuda graph` 表示这一步是否回放了已捕获的 CUDA 图。在不支持 CUDA 图的平台上或者预填充阶段看到 False 是完全正常的，这一行正是来自这类平台。
- `input throughput` 是这个批次的预填充处理速度：每秒 1,472.94 个词元。

同样一组基准测试在关闭基数缓存时，为 8 个请求排出了三个高达 4,096 个词元的预填充批次，且每一行都显示 `#cached-token: 0`。这里的 4,096 就是分块预填充的块大小。

### 解码日志行

SGLang 默认每个预填充批次打一行日志，每 40 个解码步打一行解码日志。这里展示的是 8 个请求一起解码，共持有 4,075 个词元，占用了 2% 的缓存池，输出速度为每秒 98.37 个词元，没有排队。在同一轮运行的更早几行日志里能看到这个批次是怎么聚起来的：先准入 1 个请求而另外 7 个等待，接着那 7 个请求一起准入并以每秒 1,914 个词元的速度预填充 3,553 个新词元，随后全部 8 个请求合为一个批次一起解码。吞吐量正是来自这样把预填充与解码攒成批处理，日志把整个形成过程记录得清清楚楚。

### vLLM 统计日志行

`Running` 和 `Waiting` 分别是运行中和排队中的请求数：40 和 11。`GPU KV cache usage` 是缓存池的使用率：99.5%。`Prefix cache hit rate` 是来自缓存的提示词词元占比：8.7%。提示词和生成吞吐量说明引擎在这段统计区间里干了什么：它一边以每秒 460.3 个词元的速度预填充新提示词，一边为 40 个请求做解码，因此每次新预填充都和正在流式输出的解码步抢占同一步。在 L4 上跑 64 个用户的那次运行中，中位首词元时间达到了 10,953 毫秒，P99 词元间延迟高达 1,363 毫秒。这里 8.7% 的低命中率并不是故障：那组压测发送的是互不相同的随机提示词，本来就没有多少前缀可以共享。

### 应该针对什么采取行动

- 第一行：无需操作。只需要在工作集变大时继续观察命中是否稳定，因为已缓存前缀和运行中请求共用同一个缓存池。
- 第二行：无需操作。服务器还有很大余量，做一次并发扫描就能知道具体还能加多少。
- 第三行：处理缓存池。用 FP8 缓存或 FP8 权重扩容缓存池，或者减少单副本的用户数。单纯限制运行请求数上限只会决定谁在队列里等。

同时别忘了看启动时的缓存池行。在同一张卡上，它写的是 `GPU KV cache size: 24,096 tokens, Maximum concurrency for 8,192 tokens per request: 2.94x`，其中的 2.94 是按每个请求都用满最大长度算出来的。

### 这些日志行没有显示什么

这三行日志都没有显示 GPU 时钟频率、发压用的客户端，以及测试前有没有清空缓存。汇报测试结果时，这些背景信息必须和日志行放在一起。

## Follow-ups

- **Level 2:** 在第一行里，为什么已缓存词元数远远大于新计算词元数？ Expected: 这 7 个请求共享了同一个此前已经算过的长系统提示词，因此前缀树直接提供了复用，只需要计算各自的提问；同样测试关闭缓存时，日志就会变成 4,096 个新词元和零个已缓存词元。
- **Level 3:** 第三行的前缀缓存命中率只有 8.7%，是不是缓存坏了？ Expected: 不是；随机压测发送的是互不相同的提示词，本来就很少能共享；命中率取决于提示词本身，这一行里真正需要关注的是达到 99.5% 占用率的缓存池以及 11 个排队的请求。
- **Level 3:** token usage 这个字段统计了哪些占用，什么情况下需要警惕？ Expected: 它统计运行中请求与已缓存前缀合计占用的缓存池比例；接近 1.0 时说明缓存池已满，新请求会开始排队，历史前缀也会被迅速驱逐。
- **Level 4:** 把第三行里运行请求数的上限调低，能帮到那台服务器吗？ Expected: 不能；瓶颈是缓存池已经写满，设上限只会决定谁在排队，并把等待转移到首词元时间上；必须用 FP8 缓存或 FP8 权重扩容缓存池，或者减少单副本的用户数。

## Wrong answers

- "命中率只有 8.7% 说明前缀缓存配错了。" 互不相同的提示词本来就没有可共享的前缀；命中率反映的是输入特征，同一套引擎在共享前缀测试中测出的命中率要高得多。
- "词元使用率才 0.05 说明服务器几乎处于闲置状态。" 这只说明缓存池还很空；GPU 照样可以很忙，每秒 1,472.94 个提示词词元的吞吐就证明了这一点，判断负载要结合运行数与排队数。
- "cuda graph: False 说明服务器哪里出故障了。" 这只表示这一步没有回放已捕获的图，在不支持 CUDA 图的平台以及预填充批次中这都是正常现象；在 CUDA 平台上要去看解码日志行里的该字段。
- "Waiting: 11 只是个很小的队列，不用管它。" 在缓存池已经占满 99.5% 的情况下，每一个等待请求都在干等运行中的请求结束；在那张卡的 64 用户运行下，中位首词元时间已经高达 10,953 毫秒，缓存池就是硬瓶颈。

## Taught in

[调度循环与 --schedule-policy](../../../manuals/sglang-101/sections/2-2-the-scheduler-loop-and-schedule-policy.md)与[RadixCache](../../../manuals/sglang-101/sections/3-3-radixcache.md)解析了 SGLang 日志字段，[读懂他人的 SGLang 基准测试](../../../manuals/sglang-101/sections/5-3-reading-other-peoples-benchmarks.md)展示了满池状态下的 vLLM 统计日志行。
