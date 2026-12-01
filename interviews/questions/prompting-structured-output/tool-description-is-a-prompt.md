---
id: tool-description-is-a-prompt
title: 工具描述决定模型最终调用哪个工具
card: prompting-structured-output
kind: concept
level: 2
roles: [agentic-ai-engineer, applied-ai-engineer, ai-developer-relations-engineer]
rounds: [screen, ml-depth]
tags: [function-calling, tool-schema, tool-choice, error-handling]
minutes: 7
lessons: [phases/11-llm-engineering/09-function-calling]
manuals: []
practice: [tool-call-parser]
cheatsheet: [tool-calling]
related: [prompting-structured-output/structured-output-vs-function-call, prompting-structured-output/tool-call-security-rules]
updated: 2026-11-03
---

一个智能体拥有八个工具，却总是挑错工具。这些工具的描述都只有一两个词，比如「获取天气」。工具描述到底起什么作用，你应该如何重写它？

## Short answer

模型通过阅读工具描述来决定何时以及如何调用该工具，因此工具描述本质上就是用于工具选择的提示词。应将其改写为一句完整的陈述，说明工具做什么以及返回什么，例如为指定城市查询当前天气并返回摄氏温度与天气状况；同时为每个参数补充描述、示例值，并对封闭集合使用枚举。最后，在任何代码实际执行前，对照模式校验全部参数。

## Full answer

### 模型真正能看到什么

工具定义是一份 JSON Schema 契约：包含名称、描述以及带类型、各自描述和必填列表的参数定义。模型永远看不到你的实现代码。它完全依据这段文本决定选哪个工具以及如何填参数，因此模糊的描述会显著拉低工具选择准确率，而带有示例值（如具体城市名示例）的参数也比裸字符串填得更稳。

### 描述之外的配套设计

- **工具选择模式（Tool choice）。** auto 模式由模型自行决定；required 模式强制至少调用一次工具，防止模型在明明需要查询外部数据时直接瞎猜；指定具名工具则用于上游逻辑已经明确路由目标时的强制调用。
- **并行调用。** 如果一个问题里提到两座城市，模型可以在同一轮返回两次工具调用；执行器应并行或依次跑完两次调用并把两个结果一起回传。
- **结构化错误。** 把失败作为带错误消息、错误码和建议列表的工具结果返回给模型，例如告知城市未找到并附上最相近的城市名。模型能依据结构化错误自我纠偏，而空返回或笼统异常则无济于事。
- **调用预算。** 为单次对话设置 10 到 20 次的调用上限，避免死循环失控。

### 用数据验证效果

准备一组查询并标注每个查询预期调用的工具；课程练习使用了 30 条测试查询。运行工具选择测试并统计正确选中的比例，同时列出最容易混淆的工具对。

## Follow-ups

- **Level 2:** 除了工具本身，描述还应该写在哪里才能发挥作用？ Expected: 写在每一个参数上，并附上示例值以及封闭集合的枚举约束，这样模型才能把参数填准确。
- **Level 2:** 模型在该调用工具时仍然自己瞎猜，哪个设置能改变这种行为？ Expected: 将工具选择设为 required，或在上游逻辑已明确知道该用哪个工具时直接指定具名工具。
- **Level 3:** 如何证明重写工具描述确实有效？ Expected: 建立一套带有预期工具名称的测试查询集（课程用了 30 条），统计正确选择比例并列出互相混淆的工具对。
- **Level 3:** 工具执行失败时应该返回什么，才能让模型自行恢复？ Expected: 返回包含错误消息、错误码和修正建议的结构化错误，而不是抛出未处理异常或返回空响应。

## Wrong answers

- "模型只看函数名就能猜出用途。" 模型真正依据的是工具描述；模糊的一两个词比完整句子更容易选错工具。
- "为了保险，给每个工具写一整段长篇大论。" 工具定义会随每次请求一起发送并占用上下文；目标是一句精准描述加上清晰的参数说明。
- "让模型按名称动态调用任意函数就行。" 课程的规则是只暴露显式定义的工具白名单，绝不提供通用按名执行入口。

## Taught in

课程[函数调用](../../../phases/11-llm-engineering/09-function-calling/)给出了工具定义契约、工具选择模式、结构化错误以及选择准确率评估练习。
