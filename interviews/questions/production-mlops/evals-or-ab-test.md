---
id: evals-or-ab-test
title: 为什么评估分数更高仍需做线上实验
card: production-mlops
kind: concept
level: 1
roles: [ai-evaluation-reliability-engineer, applied-ai-engineer, ai-data-engineer]
rounds: [screen, ml-breadth]
tags: [evals, ab-testing, experiments, product-metrics]
minutes: 5
lessons: [phases/17-infrastructure-and-production/21-ab-testing-llm-features, phases/17-infrastructure-and-production/20-shadow-canary-progressive]
manuals: []
practice: []
cheatsheet: [progressive-delivery, llm-evaluation]
related: [production-mlops/peeking-at-an-ab-test, production-mlops/shadow-mode-is-a-smoke-test]
updated: 2026-11-03
---

你的新提示词在已标注数据集上的得分高于旧版本。产品经理问：既然如此，为什么在全量上线前还要做随机线上实验？请用两分钟简明回答。

## Short answer

评估告诉你的是模型在固定、已标注分布上能否完成任务。面向真实用户的随机实验告诉你的是用户是否察觉并在意这一变化。一个提示词完全可能在标注集上胜出，却对产品指标毫无推动，甚至朝反方向拉低指标。两者缺一不可：评估在用户接触前拦住退化，实验在上线后确认真实产品效果。

## Full answer

### 两个不同的问题

离线评估在已标注数据集上通过裁判（可以是评分标准、模型或人工）运行，它回答的是：在这个分布上，输出是否正确、有帮助且安全？

A/B 测试则在线上随机分配真实用户来运行，它回答的是：这个变体是否推动了真正重要的用户级指标，例如留存率或任务完成率？

### 为什么只有一种不够

每位资深工程师都能说出这样一个案例：某个功能因为“感觉更好”而没做实验就直接上线，结果把一项无人关注的核心产品指标拉低了好几个月。评估看不见用户偏好，而实验无法在用户暴露前拦住退化。两者各自补齐了另一方的盲区。

### 线上该测试什么

本课列出了三个可测试的维度：

1. 提示词措辞与结构。指标：任务成功率、留存率、单次请求成本。
2. 模型选择。指标：任务准确率、单次请求成本以及延迟 P99 的综合权衡。
3. 生成参数，如 temperature 与 top-p。指标：视具体任务而定。

### 推进顺序

先跑评估。接着通过影子模式和金丝雀发布证明变体运行稳定。当新版本属于截然不同的备选方案时，再以 50% 分流比例开展 A/B 测试。如果新版本只是同一行为的改进版，金丝雀可以直接推到 100% 而跳过 A/B 阶段。所谓“改进”指评估已证明其收益，因为金丝雀门禁不度量任务完成度，跳过 A/B 意味着在这件事上信赖评估结果。

## Follow-ups

- **Level 1:** 举出一个实验能产出而离线评估无法产出的指标。 Expected: 用户级指标，例如留存率、转化率或点踩率。
- **Level 2:** 金丝雀通过了，但实验显示转化率轻微下降。还要上线吗？ Expected: 默认不上线。在实验开始前就要写好升级裁决标准，把主指标为负视作中止信号。
- **Level 2:** 什么时候可以在金丝雀之后跳过线上实验？ Expected: 当新版本只是相同行为的单纯改进，而不是具有不同成本曲线或语气风格的替代方案时。
- **Level 3:** 为什么模型非确定性会改变实验所需的样本量？ Expected: 相同输入会产生不同输出，因此有效样本量小于名义样本量。本课将所需样本量乘以约 1.3 到 1.5 的系数。

## Wrong answers

- "评估集规模更大，所以更可靠。" 评估集是固定且静态标注的，衡量的是正确性，而非用户偏好。
- "直接跑线上实验、跳过评估，这样可以省下一周时间。" 没有离线评估兜底，退化会在任何人察觉之前直接触达用户。
- "如果评估和实验结论不一致，说明实验错了。" 两者度量的是不同维度。一个正确但用户不喜欢的回答，本身就是真实有效的实验结论。

## Taught in

[A/B 测试课程](../../../phases/17-infrastructure-and-production/21-ab-testing-llm-features/)区分了评估与实验的作用，[渐进式交付课程](../../../phases/17-infrastructure-and-production/20-shadow-canary-progressive/)则明确将线上实验置于金丝雀发布之后。
