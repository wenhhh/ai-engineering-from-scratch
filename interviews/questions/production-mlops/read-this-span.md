---
id: read-this-span
title: 审查一条新埋点分支产生的模型跨度
card: production-mlops
kind: code-reading
level: 3
roles: [ai-evaluation-reliability-engineer, inference-engineer, ai-data-engineer]
rounds: [coding, design-review]
tags: [opentelemetry, genai-conventions, pii, tracing]
minutes: 12
lessons: [phases/13-tools-and-protocols/20-opentelemetry-genai, phases/14-agent-engineering/23-otel-genai-conventions, phases/19-capstone-projects/28-observability-otel-traces]
manuals: []
practice: []
cheatsheet: [genai-observability]
related: [production-mlops/span-kind-client-or-internal, production-mlops/prompts-in-span-attributes]
updated: 2026-11-03
---

一位同事发起了代码审查，为智能体添加了链路追踪。该分支在每次模型调用时发射如下跨度。请在批准合并前，列出你能发现的所有问题。

```json
{
  "traceId": "abcdefabcdefabcdefabcdefabcdefab",
  "spanId": "abcdefabcdefabcd",
  "parentSpanId": "",
  "name": "chat",
  "kind": "INTERNAL",
  "attributes": {
    "gen_ai.operation.name": "chat",
    "gen_ai.request.model": "our_smart_model",
    "gen_ai.usage.prompt_tokens": 500,
    "gen_ai.content.prompt": "You are a support agent. The customer's card number is ..."
  }
}
```

## Short answer

这条跨度把模型调用标记成了 INTERNAL、没有父跨度，并且使用了已过时的输入词元属性名。它还漏掉了提供商名称、输出词元数、响应模型和响应 ID，同时把带有卡号的提示词原文直接写进了追踪里。应当修正跨度类型与父级关联、改用当前标准的属性名、补全缺失属性，并将提示词内容移出跨度。

## Full answer

### 按危害程度排序的问题清单

| 字段 | 问题 | 修复方式 |
|---|---|---|
| `parentSpanId: ""` | 成了孤儿跨度，任何后端都无法展示是哪一步智能体调用了模型 | 从 `invoke_agent` 跨度透传父上下文 |
| `kind: INTERNAL` | 模型调用跨越了进程边界 | 改为 `CLIENT` |
| `gen_ai.content.prompt` | 把含客户敏感数据的提示词原文写进了运维人员可见的存储 | 默认关闭采集；将内容存放在外部存储并在跨度上记录引用 ID |
| `gen_ai.usage.prompt_tokens` | 该属性已更名，后端现在读取的是 `gen_ai.usage.input_tokens` | 改用现行名称，并补充 `gen_ai.usage.output_tokens` |
| 缺少 `gen_ai.provider.name` | 成本与错误仪表盘无法按提供商维度拆分统计 | 在每条模型跨度上设置该属性 |
| 缺少 `gen_ai.response.model` | 开启路由时，实际服务的模型可能不同于请求别名 | 记录提供商实际返回的模型名称 |
| 缺少 `gen_ai.response.id` | 无法将本条跨度与提供商自身的日志对齐 | 记录响应 ID |

### 为什么内容行是最核心的争论点

语义约定明确要求：埋点库默认不应采集输入和输出内容。内容采集必须通过环境变量显式开启，而生产最佳实践是将内容写入自己的日志存储，并在跨度上只记录指针。把带着卡号的提示词写入追踪后端，相当于以一套不由你掌控的数据保留策略暴露客户信息。

### 为什么过时属性名还会卷土重来

GenAI 语义约定目前仍标注为开发中状态，此前已经多次更改属性命名。必须在发射端固定语义约定版本、设置稳定性选项变量，并为发射跨度的属性名称编写断言测试，否则下一次 SDK 升级就会让同样的问题再度上演。

## Follow-ups

- **Level 3:** 为什么空缺父跨度比错误的类型更严重？ Expected: 没有父跨度会让该跨度变成孤儿，整条追踪不再是一棵树，导致无法看出是哪一步发起了调用。
- **Level 3:** 团队确实需要提示词文本来排查失败原因，你有什么替代方案？ Expected: 将提示词存放在带访问控制的独立存储中，并在跨度上放一个引用 ID，这也是语义约定推荐的生产模式。
- **Level 4:** 如何防止升级后旧属性名再次出现？ Expected: 固定语义约定版本、配置稳定性选择加入环境变量，并添加针对发射跨度属性名称的自动化断言测试。

## Wrong answers

- "它已经有追踪 ID 和模型名了，这样就行。" 光有追踪 ID 无法关联父级步骤，而没有提供商名称的模型名也无法归因计费。
- "把提示词留在跨度里很实用。" 提示词会把个人数据和密钥带入运维人员可见的追踪库中。默认值必须关闭，生产环境应把内容存放在跨度之外。
- "这两个词元属性名只是同义词。" 后端只读取当前标准名。旧属性名会落入未知字段，导致词元用量仪表盘显示为零。

## Taught in

[端到端追踪课程](../../../phases/13-tools-and-protocols/20-opentelemetry-genai/)列出了必需属性，[语义约定课程](../../../phases/14-agent-engineering/23-otel-genai-conventions/)给出了内容采集规则，而[可观测性 OTel 追踪综合项目](../../../phases/19-capstone-projects/28-observability-otel-traces/)指出了词元属性更名问题。
