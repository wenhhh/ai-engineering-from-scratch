---
id: pairwise-position-bias
title: 调换输出顺序后胜者完全反转
card: evaluation
kind: debug
level: 2
roles: [ai-evaluation-reliability-engineer, applied-ai-engineer]
rounds: [debugging, ml-depth]
tags: [llm-as-judge, pairwise, position-bias, win-rate]
minutes: 8
lessons: [phases/05-nlp-foundations-to-advanced/27-llm-evaluation-frameworks, phases/11-llm-engineering/10-evaluation]
manuals: []
practice: []
cheatsheet: [llm-evaluation]
related: [evaluation/judge-calibration-before-trust]
updated: 2026-11-03
---

你通过向评判模型同时展示两个版本的输出并询问哪一个更好，来对比两版提示词。B 版本赢得了 70% 的成对比较。随后你交换两个输出的位置，结果 A 版本赢得了大多数比较。哪里出了问题？你应该如何组织这次对比实验？

## Short answer

评判器存在位置偏差（Position bias）：它倾向于选择排在前面的选项。你第一次实验测到的是展示顺序，而不是提示词质量。请对每组对比同时按两种顺序打分，只有同一版本在两种顺序下都胜出才计为一次胜利，出现分歧则判为平局。随后报告胜率及其置信区间。

## Full answer

### 为什么使用成对比较

成对评判器无需决定某个输出在绝对量表上该打 3 分还是 4 分。它只需要选出胜者，从而规避了单点评分器的量表校准难题。这使得成对比较非常适合用于两版提示词的正面对比测试。

### 位置偏差现象

评判模型往往偏爱最先呈现的选项。课程中的原则非常简短：始终随机化顺序，并正反两种顺序都跑一遍。只跑单一顺序测出来的只是提示词排版的效应。

### 标准实验协议

1. 对每条输入，按两种排列顺序分别对这对输出评分。
2. 只有当某个版本在两种顺序下都获胜时，才算赢下该组对比。
3. 随位置交换而反转的对比直接记为平局。
4. 报告胜率及其置信区间。如果胜率接近二分之一，说明评判器无法区分两个版本。

同时需要检查输出长度。如果 B 版本明显更长，评判器可能在奖励冗长表达。请对长度做归一化，或在评分细则中明确说明长度不计入优势，再观察偏好是否依然存在。

## Follow-ups

- **Level 2:** 为什么成对比较能避免评分细则的量表校准难题？ Expected: 评判器只需选出两者中的胜者，不需要把输出映射到具体的数值刻度上。
- **Level 2:** 如果 B 版本同时更长，你还需要控制什么因素？ Expected: 冗长偏差（Verbosity bias）；需要对长度做归一化或在评分细则中排除长度影响，再检验偏好是否保留。
- **Level 3:** 跑完正反两种顺序后，有 40% 的对比随顺序反转，这说明什么？ Expected: 评判器在这些样本上无法区分两个版本；应将它们计为平局，预期胜率会接近二分之一。
- **Level 3:** 需要多少组对比才能证明 55% 的胜率是真实有效的？ Expected: 样本量需要大到置信区间不包含二分之一；可使用 Wilson 区间或自助法区间，通常需要数百组对比。

## Wrong answers

- "这个评判器太随机了，换一个评判模型。" 位置偏差是系统性的，而非随机噪声；换一个评判器同样存在该偏差，修复手段在于实验协议。
- "始终把基线版本放在前面。" 这样只是把偏差固定在单一方向并将其掩盖起来；必须两种顺序都测试。
- "成对比较只适用于人类评审。" 只要随机化顺序并测试正反双序，大模型评判器同样能很好地完成成对比较。

## Taught in

[大模型评估框架课程](../../../phases/05-nlp-foundations-to-advanced/27-llm-evaluation-frameworks/)指出了位置偏差与正反双序规则，而[评估与测试课程](../../../phases/11-llm-engineering/10-evaluation/)解释了成对比较为何能绕开量表校准。
