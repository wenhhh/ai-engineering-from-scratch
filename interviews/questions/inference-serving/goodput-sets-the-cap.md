---
id: goodput-sets-the-cap
title: 吞吐量还在涨时如何选定并发上限
card: inference-serving
kind: tradeoff
level: 3
roles: [inference-engineer, ai-evaluation-reliability-engineer]
rounds: [system-design, ml-depth]
tags: [goodput, concurrency, tpot, latency-target, benchmark]
minutes: 12
lessons: [phases/17-infrastructure-and-production/08-inference-metrics-goodput]
manuals: [sglang-101#s-sglang-benchmark-serving]
practice: []
cheatsheet: [inference-load-testing]
related: [inference-serving/kv-pool-users-fit]
updated: 2026-11-03
---

你在单张 GPU 上部署了一个对话模型。压测扫描显示输出吞吐量在 64 个并发请求时仍在上升，因此团队想把并发上限设成 64。但产品要求首词元在一秒以内返回，且之后文本流保持平稳。你会选哪个并发上限，又该如何为你的选择辩护？

## Short answer

请根据有效吞吐量（Goodput）来选定并发上限，而不是原始吞吐量。有效吞吐量只统计同时满足全部延迟目标的请求，因此往往早在原始吞吐量停止上涨之前就已经跌到了零。在 SGLang 手册的扫描测试中，BF16 的有效吞吐量在并发上限为 4 时最高，从上限 8 开始就已经跌为 0，吞吐量曲线只应该用来辅助解释这一选择。

## Full answer

### 为什么吞吐量会掩盖性能拐点

较大的 KV 缓存池允许服务器准入更多请求。在手册使用的 GB10 上，缓存池能容纳 234,600 个词元，因此 BF16 的吞吐量到并发上限 64 时依然在上涨。但同时准入的请求越多，共享每一个解码步的请求就越多，单个请求每秒分到的词元就越少。吞吐量衡量的是服务器产出，延迟衡量的才是用户体验。

### 先定义延迟目标

手册将满足以下条件的请求计为有效请求：首词元时间低于 1 秒，且平均每词元耗时低于 100 毫秒。在开始扫描测试前就要先把目标写死。脱离了目标定义的有效吞吐量数字没有任何意义。

### 解读压测扫描数据

| 并发上限 | BF16 有效吞吐量 | BF16 中位 TPOT | FP8 有效吞吐量 | FP8 中位 TPOT |
|---|---|---|---|---|
| 4 | 0.44 req/s | 71.01 ms | 0.80 req/s | 38.60 ms |
| 8 | 0 | 102.21 ms | 1.07 req/s | 54.96 ms |
| 16 | 0 | 154.24 ms | 1.10 req/s | 81.90 ms |
| 32 | 0 | 201.91 ms | 0 | 104.12 ms |

在并发上限为 8 时，BF16 中位请求的每词元耗时就已经超过 100 毫秒。此时原始吞吐量在每秒 74.11 个词元且仍在上升。FP8 则在并发上限 16 以内都能守住目标。因此答案取决于实际构建的配置：在这台机器上，BF16 约为 4，FP8 约为 16。

### 为你的上限结论提供论据

- 每个并发点跑三个随机种子并展示波动区间，让评审人看清差距是真实稳定的。
- 每次运行前重置前缀缓存。热缓存会让首词元时间看起来虚快。
- 并发上限测试是闭环测试。真实用户会按自己的节奏到达，因此还必须用固定请求速率跑一遍开环扫描，并核查开环下的有效吞吐量。

## Follow-ups

- **Level 2:** 原始吞吐量（Throughput）和有效吞吐量（Goodput）有什么区别？ Expected: 原始吞吐量统计每秒产出的全部词元数或请求数；有效吞吐量只统计同时满足所有延迟目标的请求。
- **Level 3:** 为什么闭环并发上限测试永远测不出不断增长的排队队列？ Expected: 每个客户端都会等待自己的上一个回答完成后再发送下一个请求，因此服务器收到的新请求永远不会超过它完成的速度。
- **Level 3:** FP8 在并发上限 16 时能守住目标而 BF16 不能。在切换构建配置之前还要检查什么？ Expected: 在自有评测集上检查输出质量，并核对 KV 缓存池大小，因为 FP8 也会释放显存从而扩大缓存池。
- **Level 4:** 高负载下 GPU 会发热。这会怎样影响你的压测扫描？ Expected: 每次运行都要记录 GPU 时钟频率和热降频状态，并在每次运行前让 GPU 冷却到固定温度以下。

## Wrong answers

- "把上限设在吞吐量峰值处。" 在整个扫描区间内吞吐量曲线甚至没有出现峰值，而从并发上限 8 起所有 BF16 请求就已经未达标。
- "只看中位 TTFT 就行。" 中位数会掩盖较慢的那一半请求，而且即便首词元很快，每词元耗时依然可能超标。
- "跑一次测出有效吞吐量就够了。" 单次运行可能因为各种未察觉的因素失真，因此必须跑三个种子并报告波动范围。

## Taught in

[SGLang 101 基准测试章节](../../../manuals/sglang-101/sections/5-1-sglang-benchmark-serving.md#goodput-finds-the-knee-that-throughput-hides)实测了有效吞吐量随并发上限的变化，[推理指标课程](../../../phases/17-infrastructure-and-production/08-inference-metrics-goodput/)定义了各项指标。
