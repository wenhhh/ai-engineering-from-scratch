---
id: hit-rate-gauge-lies
title: 同一次抓取为何给出两个缓存命中率
card: cost-capacity
kind: debug
level: 2
roles: [inference-engineer, applied-ai-engineer, ai-data-engineer]
rounds: [debugging, ml-breadth]
tags: [metrics, prefix-cache, prometheus, gauges]
minutes: 8
lessons: [phases/17-infrastructure-and-production/14-prompt-semantic-caching]
manuals: [sglang-101#s-the-metrics-endpoint]
practice: []
cheatsheet: [sglang-serving, llm-cost-caching]
related: [cost-capacity/two-cache-layers, inference-serving/prefix-cache-order]
updated: 2026-11-03
---

监控面板显示某台自托管服务器的前缀缓存命中率为 94%。然而在同一次运行中，服务器的计数器显示它共计算了 104,057 个提示词词元，同时从缓存读取了 182,079 个词元。这两个读数来自同一端点同一次指标抓取。做成本决策时你该相信哪一个，它们为什么会不同？

## Short answer

应当相信计数器。仪表盘读数来自调度器记录的最后一个预填充统计周期，服务器空闲时它会一直保持上一批任务留下的值，而那批任务恰好是一次共享前缀基准测试。计数器累计了服务器启动以来的全部预填充词元，整个运行周期的真实命中比值是 0.636，而不是 0.942。要做成本决策，必须基于计数器在时间窗口内计算速率比值。

## Full answer

### 三种指标序列

Gauge（瞬时仪表）是调度器在每个日志周期覆写一次的数值，单次抓取只能看到最近一次写入的结果。Counter（累加计数器）是只增不减的总量，读取时需要在时间窗口内求速率。Histogram（直方图）则是一组按桶划分的计数器，通过时间窗口来计算百分位数。

### 两个命中率的含义

Gauge 用单个统计周期内的命中词元除以该周期内命中词元与新计算词元之和，没有请求运行时就一直保留旧值。Counter 则从启动起按模式分别累计相同的两组数量：`input` 模式记录新计算的词元，设备、主机和存储命中模式记录从缓存读取的词元。纵观整次运行，182,079 个缓存词元除以总计 286,136 个预填充词元得到 0.636。而停在 0.942 的 Gauge 描述的是最后跑完的那轮共享前缀压测。两者本身都没算错，只是回答着不同的问题。

### 基于窗口的速率计算

计数器 HELP 说明中给出了计算公式，写成 PromQL 如下：

```promql
sum(rate(sglang:prefill_effective_tokens_total{mode=~".*_hit"}[5m]))
  / sum(rate(sglang:prefill_effective_tokens_total[5m]))
```

代码中有一点需要留意：命中模式累计的是原始命中次数，因此一旦发生请求撤回重算，同一批词元可能会被重复计入两次，而 `input` 模式排除了重复计数。手册的那次运行没有出现撤回，所以它的数字是精确的。

### 为什么这是一个成本问题

缓存命中率决定了你是否需要重构提示词结构、引入缓存感知路由器，或者加购内存。盯着上次压测留下的 Gauge 看，你会以为提示词组织得很好；计数器却表明整个运行期间超过三分之一的提示词词元都在重新计算。缓存经济学课程对外部服务商缓存也提出了同样要求：务必从每次响应自带的用量字段计算自己的实际命中率，不要把服务商宣传的数字当成你的真实收益。

### 应当对哪些指标告警

基于时间窗口内的 Counter 与 Histogram 设告警。只有在异常状态持续数分钟时才对 Gauge 告警，例如排队请求数持续大于零或词元占用率持续接近 1。搭建任何面板前都要先读 HELP 文本和源码，手册就在其固定版本中发现过一个始终保持为零的利用率 Gauge。

## Follow-ups

- **Level 2:** Gauge 回答什么问题，Counter 又回答什么问题？ Expected: Gauge 回答上一个周期发生了什么。Counter 回答自启动以来总共发生了多少，在时间窗口上求速率则能反映变化趋势。
- **Level 3:** 为什么发生请求撤回后，基于 Counter 算出的命中率可能会偏高？ Expected: 命中模式累加的是原始命中次数，所以被撤回后重新执行的请求会把缓存词元计入两次，而 `input` 模式排除了重复统计。
- **Level 3:** 哪些 Gauge 可以用来触发寻呼告警，遵循什么规则？ Expected: 排队请求数大于零以及词元使用率接近 1，但必须持续数分钟才触发，绝不能凭单次抓取报警。
- **Level 4:** 故障期间服务器面板上的利用率始终显示为零，为什么？ Expected: 在该固定版本中，那个利用率 Gauge 因已知回归缺陷而永远保持为零，导致面板误示集群处于空闲状态。搭建面板前必须先阅读 HELP 说明与源码。

## Wrong answers

- "Gauge 是最新值，所以它最准确。" 它只是某一个间隔的快照，并且在系统空闲时会一直停留在上一轮的值。
- "把两个数字取平均值就行了。" 它们回答的是完全不同的问题，况且 Counter 已经覆盖了整次运行周期。
- "真实命中率比想象中低，干脆关掉缓存。" 0.636 意味着仍有三分之一提示词需要重算。应该调整提示词布局或路由策略，而不是关闭缓存。

## Taught in

本问题结合了[《SGLang 101》的指标端点章节](../../../manuals/sglang-101/sections/5-2-the-metrics-endpoint.md)在同一服务器上测得的两个命中率，以及[缓存经济学课程](../../../phases/17-infrastructure-and-production/14-prompt-semantic-caching/)要求从自身用量字段计算命中率的原则。
