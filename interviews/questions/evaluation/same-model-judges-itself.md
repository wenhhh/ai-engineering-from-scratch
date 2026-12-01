---
id: same-model-judges-itself
title: 生成回答的模型同时充当评判器
card: evaluation
kind: tradeoff
level: 2
roles: [ai-evaluation-reliability-engineer, applied-ai-engineer, agentic-ai-engineer]
rounds: [ml-depth, design-review]
tags: [llm-as-judge, self-preference, bias, calibration]
minutes: 8
lessons: [phases/05-nlp-foundations-to-advanced/27-llm-evaluation-frameworks, phases/10-llms-from-scratch/10-evaluation]
manuals: []
practice: []
cheatsheet: [llm-evaluation]
related: [evaluation/judge-calibration-before-trust]
updated: 2026-11-03
---

你的产品使用某个模型生成回答，同时评估流水线又用同一个模型配合评分细则给这些回答打分。上次发布后评分上涨，团队十分满意，但评审者质疑这种提升未必真实。这里存在什么风险？你应该修改什么？

## Short answer

给自家系列模型打分的评判器会偏爱自己的文风，因此自评会将分数虚高约 10% 到 20%。分数上涨可能只意味着评判器更喜欢新输出的风格，而不是用户真的更满意。请把评判器换成不同模型家族的模型，对照人工标注完成校准，并用新评判器重新为基线和新版本打分。

## Full answer

### 偏差从何而来

评判器本身也是一个带偏好的模型。它偏爱更长的回答、同家族模型生成的回答，以及贴合提示词文风的回答。当评判器来自生成器同一模型家族时，任何让输出更靠近该评判器口味的改动都会显得像是质量提升。课程将此称为自我偏好（Self preference），并测得由此带来的虚高幅度约为 10% 到 20%。

### 为什么新版本看起来更好

一次发布不仅改动内容，还会改变语气、长度和结构。评判器会奖励前三者。如果没有独立的校验信号，你就无法分辨涨分究竟有多少来自真实内容改进。

### 改进方案

1. 选用来自不同模型家族的评判器，在仍能满足校准门槛的前提下选择成本最低的模型。
2. 完成校准：人工标注至少 50 条用例（课程使用了 100 条），并要求与人类排名的 Spearman 相关系数达到 0.7 以上。
3. 用同一个评判器同时为旧版本和新版本打分，关注两者的差值而非绝对分值。
4. 对输出长度做归一化，或在评分细则中明确写明长度不计分。

## Follow-ups

- **Level 2:** 课程在自我偏好之外还列出了哪两种常见的评判器偏差？ Expected: 成对比较中的位置偏差（Position bias），以及偏爱更长回答的冗长偏差（Verbosity bias）。
- **Level 2:** 另一家族的评判模型更便宜，但与人类的一致性较低，该如何取舍？ Expected: 选择仍能满足校准门槛的最便宜模型；一旦低于门槛，无论来自哪个家族，测出来的都只是噪声。
- **Level 3:** 如果本季度无法更换评判模型家族，如何把损害降到最低？ Expected: 对照人工标注校准并公布相关系数，对长度做归一化，且只观察版本冻结评判器下的相对变化。
- **Level 3:** 切换评判器之后，如何区分真实质量提升与评判器偏好？ Expected: 让新评判器同时重跑新旧版本，计算带置信区间的差值，并对分数变化最大的一批样本做人工标注复核。

## Wrong answers

- "评判器有评分细则约束，所以用哪个模型家族无关紧要。" 评分细则无法消除模型对自身风格的偏爱；课程实测表明自我偏好仍会带来 10% 到 20% 的虚高。
- "用我们手头最强的模型当评判器，也就是我们上线的那个模型。" 能力强并不消除自我偏好；正确做法是选用相近能力等级但不同家族的模型。
- "分数涨了，说明质量一定提升了。" 分数只是代理指标；输出可能只是迎合了评判器奖励的长度与语气特征。

## Taught in

[大模型评估框架课程](../../../phases/05-nlp-foundations-to-advanced/27-llm-evaluation-frameworks/)将自评列为常见陷阱，而[评估课程](../../../phases/10-llms-from-scratch/10-evaluation/)将自我偏好归入评判器失效模式。
