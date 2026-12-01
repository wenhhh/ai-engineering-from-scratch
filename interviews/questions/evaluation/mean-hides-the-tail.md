---
id: mean-hides-the-tail
title: 均值呈绿色，但用户仍看到失败
card: evaluation
kind: debug
level: 2
roles: [ai-evaluation-reliability-engineer, applied-ai-engineer, forward-deployed-ai-engineer]
rounds: [debugging, ml-depth]
tags: [aggregation, pass-rate, bottom-quantile, faithfulness]
minutes: 8
lessons: [phases/05-nlp-foundations-to-advanced/27-llm-evaluation-frameworks, phases/10-llms-from-scratch/10-evaluation]
manuals: []
practice: []
cheatsheet: [llm-evaluation]
related: [evaluation/judge-calibration-before-trust]
updated: 2026-11-03
---

一个忠实度（Faithfulness）仪表盘显示一千条用例的均值为 0.85，高于 0.8 的发布阈值。工单反馈显示助手在某些回答中捏造了政策细节，而评估负责人认为指标已经达标。你应该从哪里入手排查，又该在报告中修改什么？

## Short answer

均值会掩盖尾部失败。0.85 的均值完全可能与 5% 的灾难性失败切片共存，而工单正来自那部分切片。按分数排序并人工阅读最低的 10% 用例。随后在报告的均值旁边增加阈值通过率（Pass rate）与底部分位数告警。

## Full answer

### 为什么仪表盘显示绿色

大多数用例得分较高，而一小部分切片得分接近零。由于该切片占比较小，平均值几乎不受影响。落入该切片的用户收到了捏造的政策内容，没有任何平均值能告诉他们这只是少数情况。

### 报告应包含的内容

- **通过率（Pass rate）。** 超过阈值的用例比例。它衡量用户实际感受到的可靠性，因此比均值更具可操作性。
- **底部分位数（Bottom quantile）。** 课程明确反对只做总量聚合而不展示最低 10% 的报告方式。每次运行都要人工阅读这些尾部用例。
- **分类别得分。** 如果尾部问题集中在某一类别，修复范围就是局部的，发布门禁也应盯住该类别。

### 如何排查

1. 拉取得分最低的用例并逐条阅读，确认它们与工单反馈一致。
2. 检查缺失分数是如何统计的。返回格式错误 JSON 的评判器（Judge）会产生缺失分数，直接丢弃缺失分数会拉高均值。
3. 检查评判器是否在低分段做过校准。如果人工标注集全由简单样本组成，就无法反映尾部表现。

## Follow-ups

- **Level 2:** 为什么课程更推荐统计超过截断阈值的用例比例，而不是均值？ Expected: 它统计了有多少用例真正达到可用标准，从而直接衡量系统可靠性。
- **Level 2:** 如果得分最低的用例全部来自同一类别，需要调整什么？ Expected: 修复可以限定在局部；应按类别报告得分，并以最弱类别而非总体均值作为发布门禁。
- **Level 3:** 解析失败产生的缺失分数在求平均前被丢弃了，这会带来什么影响？ Expected: 这会人为抬高均值，因为最差的输出往往最容易解析失败；应将它们计为失败或单独报告。
- **Level 3:** 你会在发布门禁中新增哪项告警？ Expected: 在均值旁边增加最低 10% 分数的底线告警以及通过率阈值告警。

## Wrong answers

- "均值通过了，所以可以发布。" 0.85 的均值常常掩盖 5% 的灾难性失败切片；发布门禁必须关注尾部。
- "把均值阈值提高到 0.9。" 更高的均值阈值仍然会掩盖一小部分零分切片；必须补充分布指标。
- "评判器在低分段噪声较大，因此忽略这些用例。" 真正的线上故障正发生在那里；同样需要在低分用例上校准评判器。

## Taught in

[大模型评估框架课程](../../../phases/05-nlp-foundations-to-advanced/27-llm-evaluation-frameworks/)指出了原始聚合指标的陷阱与底部分位数规则，而[评估课程](../../../phases/10-llms-from-scratch/10-evaluation/)将通过率定义为更具可操作性的汇总指标。
