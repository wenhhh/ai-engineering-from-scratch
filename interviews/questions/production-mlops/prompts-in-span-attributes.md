---
id: prompts-in-span-attributes
title: 是否应该把完整提示词写入追踪跨度
card: production-mlops
kind: tradeoff
level: 2
roles: [ai-evaluation-reliability-engineer, inference-engineer, ai-data-engineer]
rounds: [system-design, design-review]
tags: [tracing, pii, content-capture, genai-conventions]
minutes: 8
lessons: [phases/14-agent-engineering/23-otel-genai-conventions, phases/13-tools-and-protocols/20-opentelemetry-genai]
manuals: []
practice: []
cheatsheet: [genai-observability]
related: [production-mlops/read-this-span, production-mlops/renamed-token-attribute]
updated: 2026-11-03
---

你的追踪后端支持在每条模型跨度上存储完整的提示词与补全内容。客服团队希望开启它，因为他们需要通过追踪来排查工单；安全团队则希望关闭它。你会如何决策，同时又怎样满足客服团队的排查需求？

## Short answer

保持关闭内容采集，这也是语义约定推荐的默认行为。将提示词与补全内容存放在受你自己的访问控制和保留周期约束的独立存储中，只在跨度上记录一个引用 ID。客服人员可以通过追踪上的该 ID 跳转到对应内容，而追踪后端永远不会持有客户数据。

## Full answer

### 默认行为是什么

默认情况下，跨度只携带耗时与指标，不携带提示词或补全文本。内容采集必须通过稳定性选项环境变量以及专门的内容采集变量显式开启。开启后，文本内容会落入 `gen_ai.input.messages`、`gen_ai.output.messages` 和 `gen_ai.system_instructions` 属性中，或写入跨度的内容事件里。

### 开启之后会出什么问题

提示词中往往包含个人数据、机密信息和客户文档。运维人员可以直接浏览追踪数据，而追踪后端往往遵循独立的数据保留周期。语义约定课程将“在跨度中采集完整提示词”列为该模式的首要失败方式。此外，把所有内容集中在同一个追踪后端里，也会使它成为极具吸引力的攻击目标。

### 行之有效的模式

把文本内容存放在追踪之外：放入你自己的日志存储或对象存储，施加专门的访问控制、审计日志和保留策略，然后在跨度上只放置一个引用 ID。本课称之为外部引用模式，同时它还能防御内容投毒，因为受污染的文本根本不会进入遥测存储。

### 客服团队能得到什么

排查路径与原来基本一致，只是多了一步：追踪、跨度、引用 ID、内容存储。内容存储还可以在写入时对已知敏感模式脱敏，并对每次读取记录审计日志。实际上，大多数工单根本用不着查看原文，因为跨度本身已经展示了模型名称、词元数、延迟、工具调用和状态。

### 你需要放弃什么

只是放弃了在追踪界面里一键直接展开提示词原文的便利。与整个追踪后端塞满客户敏感数据相比，这点代价微不足道。

## Follow-ups

- **Level 2:** 开启内容采集时，哪些跨度可以携带原始内容？ Expected: 生产环境中一个也不行。保持统一规则，即只存引用 ID，避免让人按单个跨度临时做判断。
- **Level 3:** 开发者在预发环境开启了一天的内容采集，有什么风险？ Expected: 预发环境经常回放生产提示词，而追踪后端会按自身的保留周期持续保存这些数据。应当使用合成提示词，或在导出前进行脱敏清洗。
- **Level 3:** 如何防止独立的内容存储变成同样的泄漏源？ Expected: 实施基于角色的访问控制、建立读取审计日志、设置明确的保留期限，并在写入前对已知敏感模式做脱敏。

## Wrong answers

- "开启没关系，追踪后端是内部系统。" 内部人员同样能查阅追踪，而且后端的数据保留策略并不受你自己的合规规则控制。
- "在跨度上存一个提示词哈希。" 哈希只能看出请求是否重复，却无法让客服读取原文。指向受控存储的引用 ID 才能同时满足两方面需求。
- "把内容留在跨度上，再用正则剥离个人数据。" 正则总会漏网，而且跨度依然是错误的数据存放位置与错误的保留策略载体。

## Taught in

[OpenTelemetry GenAI 语义约定课程](../../../phases/14-agent-engineering/23-otel-genai-conventions/)确立了默认关闭的选择加入规则与外部存储模式，而[端到端追踪课程](../../../phases/13-tools-and-protocols/20-opentelemetry-genai/)给出了具体的内容事件名称。
