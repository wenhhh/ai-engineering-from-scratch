---
id: judge-grades-its-own-work
title: 忠实度居高不下，人工审阅却屡现编造事实
card: rag
kind: debug
level: 3
roles: [ai-evaluation-reliability-engineer, applied-ai-engineer]
rounds: [debugging, ml-depth]
tags: [faithfulness, llm-judge, rag-eval, bias]
minutes: 10
lessons: [phases/19-capstone-projects/68-rag-eval-precision-recall, phases/05-nlp-foundations-to-advanced/13-question-answering]
manuals: []
practice: []
cheatsheet: [llm-evaluation]
related: [rag/diagnose-from-the-metric-table, rag/faithfulness-vs-relevance]
updated: 2026-11-03
---

你的忠实度（Faithfulness）评分来自一个模型：它会对照检索到的上下文逐条读取断言并回答“是”或“否”。过去一个月该指标一直接近满分，但审阅人员在抽样回答中不断发现编造的事实。生成器和裁判模型使用的是同一个模型。这里出了什么问题，你该如何调整？

## Short answer

与生成器同家族的裁判模型会给自身输出打出虚高的忠实度分数，因此自动指标好看，抽样却暴露了真实问题。应将裁判切换为不同模型家族或对样本进行人工评分，并增加样本级审查，因为逐句检查可能全部通过，但整段回答仍具有误导性。

## Full answer

### 该指标的构建方式

评估流程会将回答拆分为句子级的断言，询问裁判模型每条断言是否得到检索上下文的支持，并汇总通过比例。课程提供了一个基于词元重叠的确定性替代裁判，以便离线运行评估，而在生产环境中则替换为真实的模型调用。问答系统（Question Answering）课程描述了生产形态：判断每条断言与上下文之间的蕴含关系，无需标准答案（Gold Answer）。

### 两个盲区

1. **裁判偏见（Judge bias）。** 模型会倾向于判定同家族模型的输出比实际更忠实。课程给出的规则是：为裁判选择与生成器不同的模型家族，或对样本进行人工评分。
2. **微观检查会漏掉宏观断言。** 即使每一句话都能在原文中找到支撑，整段回答合起来仍可能得出上下文并未支持的结论。需要在自动化指标之上叠加样本级的定性审查。

### 改进措施

- 更换裁判的模型家族，然后在同一套固定夹具上对比新旧裁判的分歧度。课程练习也对模拟裁判与真实模型做了同样的对照。
- 每周固定抽取样本进行人工评分，并将其作为自动化分数的校准集。
- 考虑采用三值分级忠实度（不支持、部分支持、完全支持），替代非黑即白的二元判定。
- 将答案相关性（Answer Relevance）与忠实度并列观察。一个答非所问但有理有据的回答，会在忠实度上得高分，在相关性上得低分。

## Follow-ups

- **Level 3:** 在动手修改前，如何量化评估裁判偏见的严重程度？ Expected: 抽取一批断言样本进行人工标注，度量裁判模型打分与人工标签之间的分歧率。
- **Level 3:** 每一句都能通过验证，但整段回答仍然误导用户，哪项检查能捕获这种问题？ Expected: 在逐条断言指标之外，增加样本级的定性人工审查。
- **Level 4:** 为什么高忠实度分数有时会与毫无用处的回答同时出现？ Expected: 忠实度只把回答与检索上下文对比，而不对照用户问题，因此有依据但跑题的回答会呈现高忠实度、低相关性。
- **Level 4:** 团队坚持要用当前最强的模型当裁判，而它恰好也是生成器。你如何回应？ Expected: 选择裁判应以独立性为先；同一家族的强模型依然存在偏见，必须换用其他模型家族并保留人工标注的校准样本。

## Wrong answers

- "分数很高，说明审阅人员看错了。" 指标只是一个模型对其同族输出的评价，人工抽样发现的事实错误才是真实基准。
- "把裁判标准写得更严格就能解决问题。" 更严厉的提示词或更高的阈值无法消除模型对同族输出的偏好，只有换用异构模型或人工抽样才有效。
- "用答案相关性替代忠实度。" 两者衡量不同维度；相关性只看是否回答了问题，无法反映内容是否有检索依据。

## Taught in

课程 [RAG 评估](../../../phases/19-capstone-projects/68-rag-eval-precision-recall/) 指出了裁判偏见与宏观断言盲区，课程 [问答系统](../../../phases/05-nlp-foundations-to-advanced/13-question-answering/) 阐述了生产环境中基于蕴含关系的忠实度评估。
