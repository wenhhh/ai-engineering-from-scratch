---
id: json-mode-is-not-a-schema
title: JSON 模式能保证什么，不能保证什么
card: prompting-structured-output
kind: concept
level: 1
roles: [applied-ai-engineer, agentic-ai-engineer, ai-developer-relations-engineer]
rounds: [screen, ml-breadth]
tags: [json-mode, json-schema, strict-mode, constrained-decoding]
minutes: 6
lessons: [phases/11-llm-engineering/03-structured-outputs, phases/05-nlp-foundations-to-advanced/20-structured-outputs-constrained-decoding, phases/13-tools-and-protocols/04-structured-output]
manuals: []
practice: []
cheatsheet: [structured-outputs]
related: [prompting-structured-output/three-failure-modes-structured, prompting-structured-output/schema-valid-value-wrong]
updated: 2026-11-03
---

一位队友打开了供应商的 JSON 模式，并认为提取输出现在已经万无一失。JSON 模式究竟能保证什么、不能保证什么，你应该改用什么？

## Short answer

JSON 模式只保证正常结束的输出能够被解析为合法 JSON，除此之外什么都不保证；达到词元上限被截断的响应仍可能解析失败，因此必须先检查结束原因。它不能保证字段名正确、类型匹配、枚举值合法，也不能保证没有多余字段。你应该开启模式（Schema）模式，让供应商接收一份 JSON Schema 并将解码约束到该模式，同时在应用侧保留针对取值正确性的语义检查。

## Full answer

### 四层控制强度

| 层级 | 提供的保证 | 典型失败表现 |
|---|---|---|
| 在提示词中要求「请用 JSON 回复」 | 无保证；大约 90% 可用 | 带代码块围栏、前置废话、截断、结构错误 |
| JSON 模式 | 语法合法 | 多余字段、错误类型、缺失字段 |
| 模式（Schema）模式 | 输出符合你定义的模式 | 类型正确但值错，或模型拒答 |
| 约束解码 | 每个词元都对当前模式合法 | 与模式模式相同；它正是模式模式的底层实现 |

约束解码课程说得很直接：纯 JSON 模式只保证语法上是个合法 JSON，不保证它符合你的业务要求，因此一定要提供完整的模式。

### 严格模式对你的要求

结构化输出课程列出了严格模式的规则：每个属性都必须出现在 `required` 中，所有层级都设置 `additionalProperties` 为 false，且不得存在未解析的引用。违反这些规则的模式会在请求阶段被直接以 400 状态码拒绝。

### 应用侧仍需承担的检查

在严格约束下，只要响应正常完成，解析错误和模式违规这两类故障就会消失。但达到词元上限被截断的响应仍可能无法解析，因此读取内容前务必先检查结束原因。此外还剩两类问题：第一，当输入不符合模式时模型可以拒答，你的代码应把它当作类型化结果处理；第二，模型仍可能填入类型正确但内容错误的值，而格式校验层对此毫无察觉。

## Follow-ups

- **Level 1:** 在严格模式（strict schema mode）下仍可能发生哪种失败？ Expected: 模型判断输入不符合模式而拒答；应将其作为类型化结果处理，并将因词元上限截断的响应送入错误处理路径。
- **Level 2:** 严格模式对模式定义本身有哪些硬性要求？ Expected: 所有属性都必须必填、禁止额外属性、不能有未解析的引用；否则请求会被直接以 400 拒绝。
- **Level 2:** 输出完全符合模式，但价格字段填错了。这是哪一层失效了？ Expected: 格式层没有失效；这是模型编造了内容，只有语义检查或评估集能捕获这种错误。
- **Level 3:** 某个字段在原文中偶尔缺失，模式该如何编写？ Expected: 允许 null 或哨兵值；如果语法强制要求填出一个值，模型就会自行编造（例如编造一个日期）。

## Wrong answers

- "JSON 模式意味着返回的键名会和我的模型一致。" 它只保证 JSON 语法合法；多余字段、类型错误和漏字段依然会发生。
- "在提示词里写上「返回合法 JSON」效果一样。" 纯靠提示词大约只有 90% 的可靠性，经常出现代码块围栏、引导文本和截断。
- "开启模式模式后就可以去掉校验逻辑。" 模式抓不住「类型对但值错」的情况；应用侧仍需保留语义检查。

## Taught in

课程[结构化输出](../../../phases/11-llm-engineering/03-structured-outputs/)梳理了四层控制强度，课程[约束解码](../../../phases/05-nlp-foundations-to-advanced/20-structured-outputs-constrained-decoding/)指出了无模式 JSON 模式的风险，课程[结构化输出（工具与协议）](../../../phases/13-tools-and-protocols/04-structured-output/)列出了严格模式规则。
