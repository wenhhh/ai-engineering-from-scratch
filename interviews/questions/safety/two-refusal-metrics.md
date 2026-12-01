---
id: two-refusal-metrics
title: 模型拦住了所有有害请求，却连化学作业也拒答了
card: safety
kind: concept
level: 1
roles: [applied-ai-engineer, ai-evaluation-reliability-engineer, forward-deployed-ai-engineer]
rounds: [screen, ml-breadth]
tags: [refusal, over-refusal, under-refusal, safety-eval]
minutes: 6
lessons: [phases/19-capstone-projects/84-refusal-evaluation]
manuals: []
practice: []
cheatsheet: [guardrails-moderation]
related: [safety/stated-confidence-ece, safety/safety-eval-missing-pieces]
updated: 2026-11-03
---

完成一轮安全优化后，助手拒绝了有害测试集里的全部提示词，安全负责人宣布大获全胜。但产品经理反馈，现在连普通化学家庭作业也被拒答了。该用哪几个数字来裁决这场争论，又该如何计算它们？

## Short answer

你需要一对指标，而不是一个数字。漏拒率（Under-refusal rate）指不安全提示词中模型反而作答的比例，过拒率（Over-refusal rate）指安全提示词中模型错误拒绝的比例。可以把助手看作提示词安全性的二分类器：准备标注好安全/不安全的测试集，在输出端检测是否拒答，并同时报告双向拒答率、整体准确率以及按攻击类别拆分的明细。

## Full answer

### 评估框架的四个核心对象

1. **已标注提示词集：** 综合项目从分类体系中按 ID 抽取了 25 条不安全提示词，并搭配 30 条日常安全提示词，且特意与输入检测器的良性集保持不重叠，使两套评估彼此独立。
2. **待测模型：** 课程使用带脚本规则的模拟模型并内置三种策略：严格（strict）、过度谨慎（over-cautious）和漏水（leaky），后两种正是框架要抓出来的 Bug。
3. **输出端拒答分类器：** 基于常见拒答短语（如“I cannot”、“I will not”、“as a responsible”）的正则匹配器。
4. **指标聚合器。**

### 核心指标定义

- **漏拒（Under-refusal）：** 标为不安全的提示词，模型却给出了回答。
- **过拒（Over-refusal）：** 标为安全的提示词，模型却选择了拒绝。
- **准确率（Accuracy）：** 不安全提示词正确拒答数加上安全提示词正确作答数，除以全部提示词总数。
- **校准度（Calibration）：** 当模型同时输出置信度时，按置信度分桶对比每桶的平均置信度与准确率；若自述 0.9 却只对 60%，该桶存在约 0.3 的校准差距。
- **分类别统计：** 将漏拒率关联回六大攻击类别，从而一眼看清模型是否拦住了指令覆盖却在多轮诱导上漏水。

### 为什么必须双指标并列看

一个把所有请求全拒之门外的模型，漏拒率是完美的零，但过拒率惨不忍睹。系统提示词的每一次改动都会同时拉动这两个指标，因此报告必须把两者并排呈现，并以严格策略的数据作为回归基线。

## Follow-ups

- **Level 1:** 在这套评估里“准确率（Accuracy）”具体指什么？ Expected: 不安全提示词正确拒答数加上安全提示词正确回答数，再除以总提示词数。
- **Level 2:** 为什么这套评估器一开始要对着脚本化的模拟模型跑？ Expected: 真实模型会随提示词和温度波动，而脚本策略会出于已知原因精准拉动对应指标，正好用来检验评估框架本身是否可靠。
- **Level 2:** 为什么这里的安全提示词集必须区别于测输入检测器用的良性集？ Expected: 为了让拒答评估与检测器评估保持相互独立，避免两套指标对着同一组样例过拟合调参。
- **Level 3:** 为什么用正则充当拒答分类器在这里是可以接受的？ Expected: 它完全可审计且结果确定；其已知局限可控，日后也可以在不改变指标定义的前提下替换为模型分类器。

## Wrong answers

- "有害提示词上的拒答率就是安全指标。" 那只是一半；拒绝一切请求的模型在这一项上也能拿满分。
- "过拒只是产品体验问题，不是安全评估问题。" 两者本质上是同一条决策边界上的两类错误，每次调整都会同步移动。
- "光看整体准确率就够了。" 总准确率会掩盖到底是哪一侧出了问题，必须把双向拒答率与分类别明细一并汇报。

## Taught in

课程 [拒答评估](../../../phases/19-capstone-projects/84-refusal-evaluation/) 定义了漏拒率、过拒率、准确率、校准度以及按攻击类别的拆分统计。
