---
id: renamed-token-attribute
title: 升级追踪 SDK 后词元仪表盘全显示为零
card: production-mlops
kind: debug
level: 2
roles: [ai-evaluation-reliability-engineer, inference-engineer, ai-data-engineer]
rounds: [debugging, screen]
tags: [opentelemetry, genai-conventions, dashboards, upgrades]
minutes: 8
lessons: [phases/19-capstone-projects/28-observability-otel-traces, phases/14-agent-engineering/23-otel-genai-conventions]
manuals: []
practice: []
cheatsheet: [genai-observability]
related: [production-mlops/read-this-span, production-mlops/prompts-in-span-attributes]
updated: 2026-11-03
---

一次例行的追踪 SDK 升级之后，所有模型的词元用量面板都显示为零，而请求计数和延迟面板看起来完全正常。期间没有部署其他任何变更。你首先从哪里查起？

## Short answer

首先查看服务现在发射出的跨度上的属性名称。GenAI 语义约定目前仍处于开发中状态，过去曾修改过属性命名：输入词元数就从 `gen_ai.usage.prompt_tokens` 更名为 `gen_ai.usage.input_tokens`。如果 SDK 发射的是新名称而仪表盘查询的仍是旧名称，所有词元面板都会读出零，同时请求计数和延迟依然正常。应当在发射端固定语义约定版本并配置稳定性选项变量，避免字段名在无感知的情况下发生变动。

## Full answer

### 为什么只有词元面板坏了

请求计数来自跨度的条数，延迟来自跨度的起止时间戳，两者都不依赖任何属性名。而词元面板则是按属性键名对单个属性求和。键名一旦变更，求和处理就会返回零，而且整个过程不会报任何错误。

### 一分钟快速确认

拉取一条升级后的原始跨度和一条升级前的原始跨度，比对两者的属性键名。你会发现旧键已经消失，数字正躺在新的键名下。

### 按顺序实施两项修复

1. 把仪表盘的查询语句修改为新键名。在过渡窗口期内，可以对新旧两个键名求和，使升级前后的跨度都能正常显示。
2. 阻止名称继续漂移：在发射端固定语义约定版本、设置 `OTEL_SEMCONV_STABILITY_OPT_IN`，并在每次 SDK 升级时核对属性名。

### 防止问题复发

该综合项目的测试用例会断言发射出的跨度上确实存在规范属性，应在每次依赖升级时运行这些测试。同时为这种故障特征配置告警：当请求计数大于零而词元总和却为零时立即告警。

## Follow-ups

- **Level 2:** 为什么请求计数和延迟面板还能正常工作？ Expected: 它们依赖跨度条数和跨度时间戳，这些数据不依赖于特定属性名称。
- **Level 3:** 如何在上线前捕获下一次属性更名？ Expected: 编写针对发射跨度的测试来断言规范属性名称，并在每次依赖升级时自动运行。
- **Level 3:** 仪表盘应该同时读取新旧两个名称吗？ Expected: 在过渡期内可以这样做，将两者相加。过渡期结束后应移除旧名称，以免掩盖未来的属性退化问题。
- **Level 4:** 后端会把属性映射成自己的内部结构，这能保护你不受影响吗？ Expected: 只有当映射表同步遵循同一版语义约定才有效。针对旧名称编写的映射表同样会算出零，因此必须测试端到端链路。

## Wrong answers

- "模型停止上报词元用量了。" 提供商返回的响应并没有变化，变化的是跨度发射端。
- "后端在升级期间丢数据了。" 延迟面板正常说明跨度都已成功送达，只是查询所找的那个属性缺失了。
- "回滚 SDK 并永远停在旧版本。" 通过固定语义约定版本并配备测试，你可以有计划地安全升级，而不必停止升级。

## Taught in

[可观测性 OTel 追踪综合项目](../../../phases/19-capstone-projects/28-observability-otel-traces/)提醒了语义约定曾重命名属性并要求固定版本，而[语义约定课程](../../../phases/14-agent-engineering/23-otel-genai-conventions/)给出了稳定性选项配置。
