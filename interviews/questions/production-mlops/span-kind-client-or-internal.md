---
id: span-kind-client-or-internal
title: 哪些智能体跨度标记为 CLIENT 而哪些标记为 INTERNAL
card: production-mlops
kind: concept
level: 1
roles: [ai-evaluation-reliability-engineer, inference-engineer, ai-data-engineer]
rounds: [screen, ml-breadth]
tags: [opentelemetry, tracing, spans, genai-conventions]
minutes: 5
lessons: [phases/13-tools-and-protocols/20-opentelemetry-genai, phases/14-agent-engineering/23-otel-genai-conventions]
manuals: []
practice: []
cheatsheet: [genai-observability]
related: [production-mlops/read-this-span, production-mlops/trace-context-over-stdio]
updated: 2026-11-03
---

你在为一个智能体添加追踪。单次运行中它两次调用模型 API、在自身进程内执行了两个工具，并向另一台机器上的工具服务器发送了一次请求。这些操作中哪些应使用 CLIENT 跨度、哪些应使用 INTERNAL 跨度，为什么这很重要？

## Short answer

跨出当前进程的调用获得 CLIENT 跨度：包括那两次模型 API 调用以及发往远程工具服务器的请求。智能体循环步骤以及在你自己进程内运行的工具则使用 INTERNAL 跨度。跨度类型告诉追踪后端每次调用的方向，使其能够区分哪些操作跨越了进程边界、哪些留在进程内部。

## Full answer

### 本次运行的跨度树

```text
invoke_agent            INTERNAL
 ├── chat               CLIENT
 ├── execute_tool       INTERNAL
 │    └── remote call   CLIENT
 ├── execute_tool       INTERNAL
 └── chat               CLIENT
```

每个跨度共享同一个追踪 ID，每个子跨度都携带其父跨度的 ID。正是这一点把一次运行串联成一棵完整的树，而不是六条互不相关的零散记录。

### 判定规则

CLIENT 用于标记跨越进程边界的调用：模型提供商、远程工具服务器或托管智能体服务。INTERNAL 用于标记智能体自身的循环步骤以及同进程内执行的任何工具。语义约定对智能体跨度本身也采用相同规则：对调用方而言，作为远程服务运行的智能体是 CLIENT，而在同进程内运行的智能体框架则是 INTERNAL。

### 各类跨度对应的关键属性

| 跨度类型 | 必需属性 |
|---|---|
| 模型调用 | `gen_ai.operation.name`、`gen_ai.provider.name`、`gen_ai.request.model`、`gen_ai.response.model`、`gen_ai.usage.input_tokens`、`gen_ai.usage.output_tokens`、`gen_ai.response.id` |
| 工具调用 | `gen_ai.tool.name`、`gen_ai.tool.call.id` |
| 智能体运行 | `gen_ai.agent.name`、`gen_ai.agent.id` |

### 为什么这很重要

追踪后端会依据跨度类型和父级链接绘制瀑布图。缺少响应 ID 的 CLIENT 跨度无法与提供商日志对齐；缺少父跨度的工具跨度则会沦为孤儿，让你看不出究竟是智能体的哪一步发起了这次调用。

## Follow-ups

- **Level 1:** 是什么把所有跨度串联成一棵树的？ Expected: 共享同一个追踪 ID，并且每个子跨度都记录了父跨度 ID。
- **Level 2:** 智能体改用托管在远程服务中的子智能体而非本地实例，该跨度应该用什么类型？ Expected: CLIENT，因为该智能体运行在另一个独立进程中。
- **Level 2:** 哪个属性能让仪表盘按提供商维度拆分成本？ Expected: `gen_ai.provider.name`，一旦缺失，多提供商成本面板就会失效。
- **Level 3:** 一个子智能体在同一进程内运行，它需要开启一条新追踪吗？ Expected: 不需要。它应当作为父智能体跨度下的子跨度存在，让整次执行保持在同一条追踪内。

## Wrong answers

- "所有工具调用都是 CLIENT 跨度。" 运行在自身进程内的工具应标为 INTERNAL，只有跨越进程边界的调用才是 CLIENT。
- "跨度类型只是装饰字段。" 后端会读取类型以展示调用方向，而且语义约定针对不同跨度类别明确规定了各自的类型。
- "为每次工具调用开启独立追踪以实现隔离。" 拆分追踪会丢失父子关联，导致无法排查是哪一步触发了调用。

## Taught in

[端到端追踪课程](../../../phases/13-tools-and-protocols/20-opentelemetry-genai/)绘制了跨度层级结构，而[语义约定课程](../../../phases/14-agent-engineering/23-otel-genai-conventions/)给出了各类跨度的分类与类型规范。
