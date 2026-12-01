---
id: peeking-at-an-ab-test
title: 在实验刚见好转的第一个早晨就提前叫停
card: production-mlops
kind: tradeoff
level: 3
roles: [ai-evaluation-reliability-engineer, applied-ai-engineer, ai-data-engineer]
rounds: [ml-depth, system-design]
tags: [ab-testing, sequential-testing, multiple-comparisons, cuped]
minutes: 12
lessons: [phases/17-infrastructure-and-production/21-ab-testing-llm-features]
manuals: []
practice: []
cheatsheet: [progressive-delivery]
related: [production-mlops/evals-or-ab-test, production-mlops/split-ratio-mismatch]
updated: 2026-11-03
---

产品经理每天早上查看实验仪表盘，想在实验组指标首次显示统计显著的那一天就结束实验。本季度还有另外二十个实验采用同样的计划。这个做法错在哪里？你有什么替代方案？

## Short answer

固定样本量检验假设你只在预先确定的样本量到达时查看一次结果。每天偷看并在首次显著时停下，等于给了随机噪声无数次跨过阈值的机会，导致假阳性率大幅攀升。应改用序贯检验（sequential test），它在反复查看下依然保持统计有效性，同时允许在优势明显时提前停止。面对多场并行实验时需做多重比较校正，并利用实验前数据降低方差，使每场实验所需样本更少。

## Full answer

### 偷看问题

经典的 A/B 检验分析假设样本量在实验开始前就已固定。每多看一次就相当于多做了一次假设检验，一看到显著就停本质上是在挑选随机噪声。这位经理的计划错的不是“看太勤”，而是基于一个并非为重复决策设计的检验流程来做停止决定。

### 序贯检验

始终有效的序贯检验方法（例如混合序贯概率比检验和置信序列）能够在多次重复查看下严格控制假阳性率。你可以每天检查并在实验组优势清晰时提前结束，同时把错误率保持在预设水平内。本课的模拟器并列展示了固定边界与序贯边界的差异。

### 二十场实验的多重比较

在 95% 置信度下，20 场实验单靠运气就会产生约一次假阳性结果。对此有两种校正方法：Bonferroni 将显著性阈值除以检验次数，非常严格；Benjamini-Hochberg 控制错误发现率，保守程度较低。具体选型取决于误上线一次坏功能的代价与错过一次真收益的代价之间的权衡。

### 方差缩减

CUPED 利用实验前数据可解释的方差部分进行回归剔除。本课给出的典型方差降幅为 30% 到 70%，这相当于在不增加流量的情况下扩大了有效样本量。这才是缩短实验周期的正途。

### 另外两项必查项

样本比例失衡（SRM）检查会在读出任何结论前先揪出分流故障。模型输出的非确定性会降低有效样本量，因此本课将所需样本量乘以约 1.3 到 1.5 的系数。

## Follow-ups

- **Level 3:** 本季度应该选 Bonferroni 还是 Benjamini-Hochberg？ Expected: 当任何一次误上线的代价都很高时选 Bonferroni；当你愿意接受受控比例的误发现以换取更高统计功效时选 Benjamini-Hochberg。
- **Level 3:** CUPED 需要什么输入，又能带来什么回报？ Expected: 它需要每个实验单元在实验前期的一段指标历史，回报是在相同流量下获得更紧凑、方差更小的效应估计。
- **Level 4:** 新模型所需的样本量超出了本季度的流量上限，该如何调整？ Expected: 选用方差更低的主指标、引入 CUPED 降方差，或者延长实验周期。绝不要在固定样本检验下靠提前叫停来缩短实验。

## Wrong answers

- "只要 p 值够小，提前停止就没问题。" 在固定样本检验下，第一天出现的极小 p 值往往是筛选出来的噪声波动。只有序贯检验才能让提前停止保持有效。
- "所有实验都按 95% 置信度跑，胜出就上线。" 仅靠概率就会产生约一个假赢家。必须做多重比较校正。
- "实验跑得越久就一定越可靠。" 只有分流本身没问题时延长才有用。必须先核查样本比例。

## Taught in

[A/B 测试课程](../../../phases/17-infrastructure-and-production/21-ab-testing-llm-features/)涵盖了序贯检验、CUPED、SRM 检查与多重比较校正。
