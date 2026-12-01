# 理解请求在服务器内部经历了什么

> 一条请求会经历读取提示词的短阶段和生成回答的长阶段，而本手册用四个数字来衡量这两个阶段。

你发出一条请求，回答起初停顿了一下，随后便一个 token 接一个 token 地流式返回。学完本节后，你将能说出一次请求经历的两个阶段，以及本手册所有基准测试都会报告的四个指标。

**我们的实测结果：** 在 DGX Spark 上，64 个并发用户的总输出吞吐是单用户的 8 倍，但每位用户等待每个 token 的时间也延长了约 7.5 倍。

## 两个阶段 {#s-understand-what-happens-to-your-request-two-phases}

**Prefill（预填充）：** 一次性读取整段提示词，并将对应的键（key）与值（value）写入 KV cache 的步骤。单次 prefill 步要处理大量提示词 token，因此 GPU 的瓶颈主要在于计算。

**Decode（解码）：** 生成回答的步骤，每一步为每个活跃请求产出一个 token。每一步都要把整套模型权重读一遍来为各个运行中的请求生成一个 token，因此 GPU 等待显存带宽的时间多于等待计算的时间。

vLLM 并不是把两个阶段拆成彼此孤立的流水线。调度器的每一步都共享同一个 token 预算（token budget）：正在运行中的请求优先拿到它们的下一个 decode token，随后调度器把剩余预算分配给等待中的提示词 token，分块（chunk）推进。一条很长的提示词可能需要跨越多个调度步才能处理完。[第 8 部分](#s-why-one-token-budget-replaces-a-prefill-phase)解释了 vLLM 采用这一设计的原因。

```figure
id: fig-1-3
kind: flow
title: 一条请求穿过三个进程
claim: 一条请求依次经过三个进程：API 服务器负责分词，引擎核心负责调度，GPU worker 负责执行模型。
caption: 实线箭头表示请求前向传递，虚线箭头表示 token ID 回传，点线箭头表示文本流式输出。来自 vLLM v0.31.0 源码。
```

## 四个指标 {#s-understand-what-happens-to-your-request-four-numbers}

| 指标 | 度量对象 | 谁最直观感受到 |
|---|---|---|
| TTFT，首 token 延迟（time to first token） | 从发出请求到收到第一个 token 的等待时间，主要由排队时间与 prefill 耗时构成 | 等待回答开始输出的用户 |
| TPOT，单输出 token 平均耗时（time per output token） | 首个 token 之后，生成后续每个 token 之间的平均时间间隔 | 阅读较长回答的用户 |
| ITL，token 间延迟（inter-token latency） | 相邻两个 token 之间的每一次间隔，其第 99 百分位（P99）最能反映最严重的卡顿 | 感觉到输出流一顿一顿的用户 |
| Throughput，总吞吐量 | 所有用户合并计算的每秒输出 token 数 | 为 GPU 成本买单的人 |

## 一台服务器，两种负载 {#s-understand-what-happens-to-your-request-one-server-two-loads}

随着并发用户数增加，这几个指标会此消彼长。下表是我们在 DGX Spark 上使用 vLLM 0.31.0 运行 Qwen3-30B-A3B，从 1 个用户增至 64 个并发用户的实测数据。

| 并发用户数 | 中位 TTFT | 中位 TPOT | 每秒输出 token 数 |
|---|---|---|---|
| 1 | 257 ms | 32.3 ms | 29.5 |
| 64 | 965 ms | 243.8 ms | 239.3 |

在 64 并发下，服务器每秒产出的总 token 数提升到单用户的约 8 倍；但每位用户等待首个 token 的时间接近原来的 4 倍，每个后续 token 的生成时间也超过了原来的 7 倍。负载越满的服务器，单 token 算力成本越低，但单个用户的体感越慢。

本手册中的每一篇调优指南，本质上都是在拨动这四个指标之一。每一节都会明确指出它改善了哪个指标，又以哪个指标为代价。

```figure
id: fig-1-3b
kind: chart
title: 一台服务器，两种负载
claim: 在我们的 DGX Spark 上，64 并发的总输出达到了单用户的 8 倍，但每位用户等待每个 token 的时间也延长了约 7.5 倍。
caption: 左侧图表看服务器总产出，右侧图表看单用户体感。阴影带表示三次测试中最低值与最高值的范围。来自 capture/gpu/summary/gb10.json。
```

```takeaways
- 汇报基准结果时，务必同时给出 TTFT、TPOT、P99 ITL 与吞吐量。
- 动手调优前，先确定你的用户最在意的是哪一个指标。
```

Sources: vLLM v0.31.0 官方文档 (docs/design/metrics.md, docs/configuration/optimization.md), capture/gpu/summary/gb10.json (load.vllm), capture/gpu/out-gb10/server-load-vllm.log.
