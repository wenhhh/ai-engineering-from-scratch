---
id: trace-context-over-stdio
title: 跨越 HTTP 与 stdio 工具服务器的单条追踪传播
card: production-mlops
kind: design
level: 3
roles: [ai-evaluation-reliability-engineer, inference-engineer]
rounds: [system-design, debugging]
tags: [tracing, mcp, traceparent, propagation]
minutes: 12
lessons: [phases/13-tools-and-protocols/20-opentelemetry-genai]
manuals: []
practice: []
cheatsheet: [genai-observability]
related: [production-mlops/span-kind-client-or-internal, production-mlops/read-this-span]
updated: 2026-11-03
---

你的智能体通过 MCP 协议使用三个工具服务器。其中两个采用可流式传输的 HTTP（Streamable HTTP），另一个作为本地子进程通过 stdio 通信。请设计如何让同一个追踪 ID 贯通全部三个服务器，并说明每个服务器收到上下文后必须执行哪些操作。

## Short answer

对于 HTTP 服务器，像任何已埋点的 HTTP 客户端一样在每次请求中注入 W3C `traceparent` 请求头。由于 stdio 传输没有请求头，在协议补充正式字段之前，应把相同的值放入每条 JSON-RPC 请求的 `_meta` 字段中。每个服务器读取该上下文后，以其为父级开启自己的子跨度、将追踪 ID 写入自身日志，并在继续调用下游服务时将该上下文传递下去。

## Full answer

### 为什么值得费心做透传

本课以一条来自生产的故障报告开篇：智能体有时 3 秒返回结果，有时却耗时 30 秒，而日志里只能看到模型调用、看不到其他任何线索。事后查明原因是一个工具服务器在冷启动时卡住了，若没有端到端追踪根本无法定位。

### HTTP 服务器路径

可流式传输的 HTTP 支持标准请求头。客户端注入 `traceparent`，服务端在该父级之下启动跨度。客户端视角看到的是 `execute_tool` 跨度下的一个 CLIENT 子跨度，服务端视角则是同一条追踪下的工作子跨度，两者之间的时间差就是网络传输耗时。

### stdio 服务器路径

stdio 通信没有 HTTP 请求头。MCP 协议路线图已计划在 JSON-RPC 调用中支持 `_meta.traceparent` 字段。在规范正式落地前，应由客户端自行在每次请求的 `_meta` 中带上 `traceparent` 值，并让服务端从该处读取。服务端同时把追踪 ID 写入日志，以便日后将日志行与跨度关联起来。

### 每个服务器收到上下文后的固定步骤

1. 从请求头或 `_meta` 字段中解析追踪上下文。
2. 以该上下文为父级创建子跨度，切勿另起一条新追踪。
3. 把追踪 ID 写入该次请求的每一条日志行。
4. 若服务端自身还会调用其他下游，继续向下传播该上下文。

### 事后能看到什么

一幅完整的调用瀑布图：智能体步骤、工具调用与服务器内部处理一目了然。卡顿会清晰呈现为一个长客户端跨度底下包着一个长服务端跨度。在跨度之外，再按工具维度输出工具执行耗时直方图，就能无需翻查具体追踪直接回答仪表盘问题。

## Follow-ups

- **Level 3:** 如果某个服务器忽略了 `_meta` 字段，在追踪里会看到什么？ Expected: 服务端的处理要么分裂成一条独立的新追踪，要么完全不可见；客户端跨度虽然能显示总等待耗时，但看不出时间究竟花在哪里。
- **Level 3:** 究竟是客户端跨度还是服务端跨度记录了卡顿耗时？ Expected: 两者都会记录。客户端跨度展示智能体侧的总等待时间，服务端跨度展示服务端实际执行耗时，两者之差反映传输耗时。
- **Level 4:** 其中一个工具服务器由另一个团队运维，你需要对方配合承诺什么？ Expected: 从请求头或 `_meta` 接收上下文、延续现有追踪而非新开追踪、在日志中输出追踪 ID，并将跨度导出到双方团队都能查阅的后端。

## Wrong answers

- "打一个请求 ID，事后再把日志拼接起来。" 请求 ID 既没有父子层级结构，也没有精确起止耗时，而追踪两者兼备。
- "stdio 服务器就在本地运行，不需要追踪。" 本课里的卡顿恰恰发生在本地服务器的冷启动阶段。本地不等于一定快。
- "把追踪 ID 塞进提示词里让模型帮忙透传。" 模型不是传输层，而且提示词中每次变化的字段还会破坏前缀缓存。

## Taught in

[端到端追踪课程](../../../phases/13-tools-and-protocols/20-opentelemetry-genai/)讲解了跨 MCP 传输方式的上下文传播与工具耗时指标。
