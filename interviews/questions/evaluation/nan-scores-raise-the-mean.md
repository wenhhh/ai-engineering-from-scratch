---
id: nan-scores-raise-the-mean
title: 评判器解析失败后均值反而上升
card: evaluation
kind: debug
level: 3
roles: [ai-evaluation-reliability-engineer, applied-ai-engineer, ai-data-engineer]
rounds: [debugging, design-review]
tags: [llm-as-judge, parse-failure, nan, aggregation]
minutes: 8
lessons: [phases/05-nlp-foundations-to-advanced/27-llm-evaluation-frameworks]
manuals: []
practice: []
cheatsheet: [llm-evaluation]
related: [evaluation/mean-hides-the-tail]
updated: 2026-11-03
---

你的评判器（Judge）为每条用例返回一个包含分数的 JSON 对象。流水线对其进行解析后，在产品没有任何改动的情况下，平均忠实度从上周到本周反而上升了。日志显示，评判器输出无法解析的用例比例正在上升。请解释均值上升的原因并修复该流水线。

## Short answer

解析失败会变成缺失分数，而聚合逻辑静默地丢弃了这些缺失分数。无法解析的用例往往是最差的输出，因此丢弃它们反而抬高了均值。请显式捕获解析失败，为其记录独立状态，将其计入分数扣减或与均值并列报告，并在失败比例上升时触发告警。

## Full answer

### 背后的机制

评判器返回的畸形 JSON 会被解析为非数字（NaN）值。对包含此类值的列求平均时，聚合计算会将它们排除在外。课程将此列为评判器的第二种静默失败模式，并要求解析阶段在出错时显式报错并标注独立状态。

### 为什么排除样本存在偏差

评判器最常在过长、异常或拒答的输出上破坏 JSON 格式。而这些恰好也是得分很低的输出。因此，排除解析失败相当于移除了分布的底部尾部，导致均值在质量毫无提升的情况下虚高。

### 修复方案

1. 用显式校验包裹解析逻辑，为每条用例赋予明确状态：已评分（scored）、解析失败（parse failed）、评判器错误（judge error）。
2. 每次运行都报告成功解析比例。一旦失败比例上升，即判定该次运行失败。
3. 用两种口径发布均值：一种将解析失败计为零分，另一种排除解析失败。如果两者差异明显，说明失败并非随机分布。
4. 最多允许一次带修复提示词的重试，记录重试发生次数，并严格限制重试上限。
5. 保存评判器的原始输出文本，方便审阅人员排查格式破坏原因。

### 验证诊断结论

将上周的数据按解析失败计为零分重新计算均值。如果上升趋势随之消失，即可确认根因。

## Follow-ups

- **Level 3:** 为什么解析失败的用例不是随机样本？ Expected: 评判器最容易在过长、异常或拒答的输出上破坏格式，而这些往往正是低分输出。
- **Level 3:** 应该把解析失败计为零分，还是直接排除？ Expected: 两种口径都报告，并附上成功解析比例；发布门禁应将失败比例上升直接判为运行失败。
- **Level 4:** 如何设计评判器输出契约，防止此类静默错误再次发生？ Expected: 定义严格的 Schema 与拒绝非合规输出的校验器，为每条用例记录状态字段，并为运行级解析失败率设置指标与告警。

## Wrong answers

- "均值上升说明质量提升了。" 产品本身没有任何改动，只是分母变小了。
- "不断重试直到解析成功。" 不留记录的重试会掩盖真实故障并改变评分结果；必须记录每次重试并限制次数。
- "直接排除解析失败，因为那是评判器的漏洞。" 排除行为系统性地偏向剔除坏输出；无论根因是什么，算出来的产品指标都是失真的。

## Taught in

[大模型评估框架课程](../../../phases/05-nlp-foundations-to-advanced/27-llm-evaluation-frameworks/)将 JSON 解析失败列为静默评判器失效模式，并要求具备显式的失败处理机制。
