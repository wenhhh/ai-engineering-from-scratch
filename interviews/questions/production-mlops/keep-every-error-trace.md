---
id: keep-every-error-trace
title: 当追踪存储比模型还贵时的保留策略
card: production-mlops
kind: design
level: 2
roles: [ai-evaluation-reliability-engineer, inference-engineer, ai-data-engineer]
rounds: [system-design, design-review]
tags: [tracing, sampling, retention, observability-cost]
minutes: 10
lessons: [phases/17-infrastructure-and-production/13-llm-observability, phases/19-capstone-projects/11-llm-observability-dashboard]
manuals: []
practice: []
cheatsheet: [genai-observability]
related: [production-mlops/renamed-token-attribute, production-mlops/drift-score-on-prompts]
updated: 2026-11-03
---

你的服务每天发起超过一百万次模型调用。如今全量保存追踪的成本已经超过了模型调用本身。请设计一套追踪保留策略，留住事故排查所需的关键追踪，并丢弃其余部分。

## Short answer

按规则采样，而不是按固定比例一刀切。保留全部出错追踪和全部高成本追踪，保留小比例成功追踪，并始终保留全部聚合指标。在收集器端使用尾部采样器（tail sampler），在追踪完成后做决策，从而能读取状态和成本。该综合项目保留全部错误追踪以及 10% 的成功追踪。

## Full answer

### 为什么固定比例会失效

全量采用 5% 的固定比例意味着错误追踪也只留下来 5%。发生事故时，你最需要查看的那条追踪恰恰被丢掉了，而聚合错误计数只能告诉你故障曾经发生过。

### 保留规则

| 类别 | 保留比例 |
|---|---|
| 出错追踪 | 全部保留 |
| 高成本追踪（长输出或高价模型） | 全部保留 |
| 成功追踪 | 5% 到 10% |
| 聚合指标 | 始终保留，覆盖每一次请求 |

可观测性课程将规则表述为：错误保留 100%、高成本保留 100%、成功保留 5%。聚合指标并不依赖追踪：即使某条请求的追踪被丢弃，计数器和直方图依然会统计到这次请求。

### 在尾部做出决策

头部采样在追踪开始时就做决定，此时根本不知道请求最终会不会失败。收集器上的尾部采样则在追踪完成后再决策，因此可以读到最终状态、成本以及评估分数。其代价是收集器需要缓冲内存，因为整条追踪必须等到决策时刻才能释放。

### 分层采样，并认识偏差

该综合项目的练习保留了所有毒性分数高于 0.5 的追踪，加上其余追踪的 10% 分层抽样，并要求度量采样带来的统计偏差。任何基于已采样追踪的分析都会高估被全量保留的类别权重。分析时要么按采样率的倒数加权，要么只针对分层抽样那部分数据运行逐条评估。

### 分级存储

跨度写入列式存储以支持快速查询，原始事件写入对象存储以留存长尾数据。归档存储成本低廉，长期历史分析就在那里运行。

## Follow-ups

- **Level 2:** 为什么头部采样会漏掉错误追踪？ Expected: 因为它在跨度结束前就做出了丢弃决定，当时还看不到最终状态。
- **Level 2:** 一条追踪被丢弃后，还能留下什么数据？ Expected: 指标数据。不管追踪是否保留，计数器和直方图都会统计每一次请求。
- **Level 3:** 如果评估任务直接在采样后的追踪上运行，会继承什么偏差？ Expected: 全量保留错误会让失败样本占比过高，因此必须按采样率倒数加权，或者仅在均匀抽样部分运行评估。
- **Level 3:** 突发流量期间收集器发生内存溢出，原因是什么？该怎么调整？ Expected: 尾部采样会把整条追踪缓存在内存中直到完成。应当限制缓冲区上限、缩短决策等待时间，并在高负载时配合头部规则降载。

## Wrong answers

- "所有请求统一按 5% 采样。" 事故排查最需要的绝大多数错误追踪都会丢失，而聚合计数只能说明错误发生过。
- "全部保留一周再删除。" 在这个流量规模下，保留一周全量追踪正是你要消除的高昂成本。
- "有追踪就够了，指标可以删掉。" 计算一小时内的分位数需要覆盖每一次请求，只有直方图能做到这一点。

## Taught in

[可观测性技术栈选型课程](../../../phases/17-infrastructure-and-production/13-llm-observability/)给出了采样规则，而[可观测性仪表盘综合项目](../../../phases/19-capstone-projects/11-llm-observability-dashboard/)配置了尾部采样器并度量了采样偏差。
