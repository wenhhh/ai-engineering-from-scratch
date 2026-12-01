---
id: three-failure-modes-structured
title: 结构化输出调用的三种失败方式
card: prompting-structured-output
kind: concept
level: 2
roles: [applied-ai-engineer, agentic-ai-engineer, forward-deployed-ai-engineer]
rounds: [screen, ml-depth]
tags: [structured-outputs, refusal, retry, strict-mode]
minutes: 7
lessons: [phases/13-tools-and-protocols/04-structured-output, phases/11-llm-engineering/03-structured-outputs]
manuals: []
practice: []
cheatsheet: [structured-outputs]
related: [prompting-structured-output/json-mode-is-not-a-schema, prompting-structured-output/design-extraction-with-refusals]
updated: 2026-11-03
---

一个提取服务负责把采购订单邮件转换成类型化记录。请列出结构化输出调用可能失败的几种方式，说明启用严格模式强制约束后哪些失败会消失，以及代码该如何处理剩下的失败情况。

## Short answer

共有三种失败方式：解析错误（输出根本不是合法 JSON）、模式违规（能解析但违反了类型、必填字段、枚举或范围约束），以及拒答（模型判断输入不符合该模式）。对于正常结束的响应，严格强制约束在构造上就消除了前两种失败。拒答依然存在，它必须被当作类型化结果由代码记录日志并返回，绝不能重试。此外，达到词元上限被截断的响应仍可能解析失败，因此读取输出前要先检查停止原因。

## Full answer

### 三种方案，三种故障画像

1. **提示词要求返回 JSON。** 在前沿模型上有 85% 到 95% 的成功率。存在六种典型失败：缺少右花括号、多余尾随逗号、类型错误、编造字段、到达词元上限被截断，以及夹杂「以下是您的 JSON」之类的散文文本。
2. **生成后校验。** 自由生成、解析、对照模式校验，失败时把错误信息注入提示词并重试。可靠性高，但每次失败都要支付额外重试成本。
3. **约束解码。** 供应商在解码阶段屏蔽非法词元，因此正常结束的输出在构造上就能解析且符合模式。模型侧的失败收敛为唯一一种情况（拒答）；达到词元上限的截断响应和请求错误仍需走各自的错误处理路径。

### 非严格模式下的重试循环

```text
generate -> parse -> validate -> if fail, inject the error and retry, at most 3 times
```

通常重试一次就足够，最多三次足以兜底弱模型的偶发抖动。超过三次仍失败，说明针对某些输入你的模式或提示词本身就有问题，修复点在模式或提示词，而不是第四次重试。校验器应返回包含每处失败路径与错误消息的类型化错误列表，这正是重试提示词需要的信息格式。

### 拒答分支

模型会因为输入不匹配（例如这封邮件其实是一首诗而不是订单）或出于安全原因而拒答。拒答通常会附带原因说明。请记录日志、以类型化结果返回，切勿重试。课程还将拒答率作为下游的安全信号来监控。

### 一个关键的模式设置

`additionalProperties: false` 会禁止模式未声明的字段，这正是严格模式封死编造字段的机制。严格模式要求在模式的所有层级都开启该设置。

## Follow-ups

- **Level 2:** 最多重试几次，需要更多次重试说明什么问题？ Expected: 最多三次；通常一次就够，超过三次说明针对某些输入你的模式或提示词设计有误。
- **Level 2:** 为什么拒答分支绝对不能重试？ Expected: 模型拒答往往出于输入不匹配或安全原因；重试不仅浪费费用，还可能硬逼出一条错误提取。
- **Level 3:** 重试提示词需要校验器提供什么结构的信息？ Expected: 包含每个失败位置的路径和错误消息的类型化错误列表，让模型明确知道该修正哪个字段。
- **Level 3:** 哪项模式设置用于拦截模型编造的字段？ Expected: 将额外属性（additional properties）设为 false，严格模式要求在每一层都配置该选项。

## Wrong answers

- "拒答就是调用失败，应该直接重试。" 拒答是附带原因的一等返回结果；应当记录日志并以类型化状态返回。
- "严格模式能消除所有失败。" 它只对正常完成的响应消除了 JSON 解析错误和模式违规；拒答、词元截断响应以及类型正确但值错的问题依然存在。
- "一直重试直到通过校验为止。" 超过三次之后成本会不断累积，而且真正的问题往往出在模式定义本身。

## Taught in

课程[结构化输出（工具与协议）](../../../phases/13-tools-and-protocols/04-structured-output/)归纳了三种失败模式、重试流程与拒答分支，课程[结构化输出](../../../phases/11-llm-engineering/03-structured-outputs/)讲解了带错误反馈的校验流程。
