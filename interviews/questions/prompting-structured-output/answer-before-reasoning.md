---
id: answer-before-reasoning
title: JSON 合法但准确率下降，问题出在字段顺序
card: prompting-structured-output
kind: debug
level: 2
roles: [applied-ai-engineer, agentic-ai-engineer]
rounds: [debugging, ml-depth]
tags: [constrained-decoding, schema-design, field-order, reasoning]
minutes: 8
lessons: [phases/05-nlp-foundations-to-advanced/20-structured-outputs-constrained-decoding, phases/11-llm-engineering/03-structured-outputs]
manuals: []
practice: []
cheatsheet: [structured-outputs]
related: [prompting-structured-output/json-mode-is-not-a-schema, prompting-structured-output/read-the-constrained-decoder]
updated: 2026-11-03
---

一个分类器使用约束解码，模式（Schema）按顺序包含 `answer` 和 `reasoning` 两个字段。输出始终是合法 JSON，但准确率比自由文本版本更低。问题出在哪里？

## Short answer

问题出在字段顺序。模型在写出任何推理过程之前就已经确定了答案，因此推理词元无法影响答案，也就失去了分步思考带来的收益。将 `reasoning` 放在前面、`answer` 放在最后即可修复，模式依然合法，而且没有任何校验器会报出这种差异，因为顺序属于逻辑问题而非格式问题。

## Full answer

### 常见陷阱

约束解码课程将其称为会让你付出代价的陷阱。当 `answer` 在前时，模型会在语法允许的第一个位置就写出决策词元，随后生成的推理过程只是在为既定选择自圆其说。而当 `reasoning` 在前时，推理链会先于决策出现，决策词元就可以以推理链为条件生成。两种文档都能通过模式校验，但只有一种是对的。

该课程提供的技能明确拒绝任何将 `answer` 或 `decision` 字段置于推理字段之前的设计。

### 同类常见错误

| 模式选择 | 问题表现 | 修复方法 |
|---|---|---|
| 对可能缺失的值（如日期）使用严格正则模式 | 模型为了满足语法而编造数值 | 允许 null 或设置哨兵值 |
| 将重要字段设为可选 | 模型在不便处理时会直接省略该字段 | 设为必填并允许 null，使缺失变为显式表达 |
| 嵌套层级达到四层或更深 | 每多一层就多一处丢失结构的风险 | 扁平化结构 |
| 包含数千个选项的枚举 | 语法编译缓慢甚至超时 | 先预测一个简短的候选列表，再对其做约束 |

### 为什么无约束的回复反而更好

自由文本回复往往会先解释再下结论，相当于无意中保留了推理链。约束模式把它拿掉了。修复方式就是有意识地恢复它。

## Follow-ups

- **Level 2:** 为什么没有任何校验器能发现这个问题？ Expected: 两种顺序对模式来说都是合法的；问题出在模型写出答案词元之前看到了什么上下文。
- **Level 2:** 模式强制要求日期格式，模型却填入了原文里并不存在的日期。这属于哪种同类错误？ Expected: 对缺失数据使用了过严的语法；应允许 null 或哨兵值，避免模型自行编造数值。
- **Level 3:** 某个字段设为可选后，模型经常在关键时刻漏掉它。你会如何修改？ Expected: 将其设为必填并允许 null，迫使模型显式说明该值缺失。
- **Level 3:** 模式嵌套到四层深时错误率明显上升。应该怎么处理？ Expected: 扁平化结构，因为每多一层嵌套就多一处容易丢失结构的位置。

## Wrong answers

- "约束解码能保证输出正确。" 它只保证输出形状正确；课程中明确展示了合法 JSON 却包含错误答案的例子。
- "JSON 里的字段顺序无关紧要。" 顺序对解析器来说不重要，但对按顺序逐个生成字段的模型至关重要。
- "加一个检查来验证推理是否支持答案。" 这属于评估手段而非修复方案；真正的修复是先生成推理过程。

## Taught in

课程[约束解码](../../../phases/05-nlp-foundations-to-advanced/20-structured-outputs-constrained-decoding/)指出了字段顺序陷阱和严格语法陷阱，课程[结构化输出](../../../phases/11-llm-engineering/03-structured-outputs/)讲解了嵌套深度与可选字段的处理。
