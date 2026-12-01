---
id: a2a-version-header-missing
title: 忘记携带版本号的客户端引发的两个错误
card: protocols
kind: debug
level: 2
roles: [agentic-ai-engineer, forward-deployed-ai-engineer, ai-developer-relations-engineer]
rounds: [debugging, coding]
tags: [a2a, versioning, json-rpc, migration, headers]
minutes: 8
lessons: []
manuals: [a2a-101#s-version-and-extension-headers, a2a-101#s-from-0-3-to-1-0]
practice: []
cheatsheet: [a2a, a2a-and-agent-messaging]
related: [protocols/a2a-card-before-the-call, protocols/a2a-rejected-task-loop]
updated: 2026-11-03
---

一个为旧版 A2A 编写的客户端调用当前版本的智能体。它的第一次 `SendMessage` 调用仅携带了 `Host` 和 `Content-Type` 请求头，结果收到 HTTP 200 及错误码为 `-32009` 的 JSON-RPC 错误。第二次调用附带了 `A2A-Version: 1.0`，方法名写为 `message/send`，收到了错误码 `-32601`。请解释这两次响应，并指出该客户端需要做的两处修改。

## Short answer

这两次响应都是当前服务器在解读旧客户端请求时给出的反馈。空的 `A2A-Version` 必须按 0.3 版本解析，而仅提供 1.0 服务的接口会回复 `VersionNotSupportedError`；录制的运行记录在面对 `supported: 1.0` 时将该请求记为 `0.3 (no header)`。`message/send` 是旧版方法名，而 1.0 使用诸如 `SendMessage` 这样的帕斯卡命名（PascalCase）RPC 名称，因此第二次调用触发了方法未找到错误。客户端必须在每次请求中都发送 `A2A-Version: 1.0`，并将方法名切换到 1.0 命名。

## Full answer

### 版本请求头

`A2A-Version` 和 `A2A-Extensions` 属于服务参数。它们在 JSON-RPC 和 HTTP+JSON 绑定中作为 HTTP 请求头传输，在 gRPC 中作为小写元数据键传输。版本号格式为 `Major.Minor`，请求、响应和卡片都不应携带修订号（patch number）。服务器有两项职责：按该版本的语义处理请求，并在接口不支持该版本时返回 `VersionNotSupportedError`。该错误在 JSON-RPC 中为 `-32009`，在 HTTP+JSON 中为 `400`，在 gRPC 中为 `FAILED_PRECONDITION`。

切勿依赖服务器一定会拒绝缺失请求头的调用。在录制的 SDK 对比测试中，有一个服务器根本不读取该请求头，另一个则把缺失请求头当作 1.0 放行。规范自身的三份示例也仍在发送旧值，因此务必从卡片的 `protocolVersion` 复制版本号，而不要照搬示例。

### 还有哪些改动

| 领域 | 旧版 | 1.0 |
|---|---|---|
| 方法名 | `message/send`、`tasks/get`、`tasks/resubscribe` | `SendMessage`、`GetTask`、`SubscribeToTask` |
| 任务状态与角色 | `"working"`、`"user"` | `TASK_STATE_WORKING`、`ROLE_USER` |
| 分部（Parts） | 带 `kind` 的 `TextPart`、`FilePart`、`DataPart` | 统一的 `Part`，由 `text`、`raw`、`url` 或 `data` 成员标识类型 |
| 流结束标记 | 在最后一条状态更新上设置 `final: true` | 由底层绑定直接关闭流 |
| 卡片端点 | `url`、`preferredTransport`、`additionalInterfaces` | `supportedInterfaces[]`，含 `url`、`protocolBinding`、`protocolVersion` |
| 错误格式 | problem details | 带有 `ErrorInfo` 详情的 `Status` 对象，外加 `-32008` 和 `-32009` |

### 迁移指南漏掉的变化

旧版的 `blocking` 标志默认为 false，因此发送会立即返回。它的替代字段 `returnImmediately` 同样默认为 false，但现在的含义是发送会一直等待直到任务进入终态或中断状态。迁移后的客户端如果要在发送后轮询，必须显式设置 `returnImmediately: true`，否则单个请求会一直挂起直到整个任务结束。

### 在过渡期同时服务旧客户端

每个 SDK 都自带 0.3 兼容层。参考 SDK 在路由构建器上接收一个开关，并在卡片上添加第二个 `protocolVersion` 为 `0.3` 的 `AgentInterface`，且在检查版本号之前先按方法名路由。其他实现则按请求头或第二个 URL 进行路由。当迁移指南提到的字段在 proto 中不存在时，以 proto 为规范准绳。

## Follow-ups

- **Level 2:** 为什么发送 `1.0` 而不是发行版本 `1.0.1`？ Expected: 版本号采用 `Major.Minor` 格式，请求、响应和卡片中都不允许携带修订号。
- **Level 3:** 修复之后，客户端的每次发送调用都会挂起，持续整个任务的耗时。原因是什么？ Expected: 旧版 `blocking` 默认为 false，而新版 `returnImmediately` 默认也是 false 但语义变为等待；将其设为 true 再进行轮询或订阅即可。
- **Level 3:** 每个服务器都会拒绝完全没有携带版本号的请求吗？ Expected: 不会；有一个 SDK 从不读取该请求头，另一个则会放行缺失请求头的调用，因此客户端必须在每次调用时主动发送版本号。
- **Level 4:** 你必须在一个季度内同时服务新旧两版客户端，服务器上要改什么？ Expected: 开启 SDK 的 0.3 兼容层，在卡片中增加第二个 `protocolVersion` 为 `0.3` 的接口，并按该 SDK 的方式依据请求头、方法名或 URL 进行路由。

## Wrong answers

- "HTTP 200 代表调用成功。" JSON-RPC 错误是封装在 200 响应体里返回的，读取 `result` 前必须先检查 `error` 成员。
- "改用查询参数传递版本号。" 两种 JSON 绑定都强制要求使用请求头，且参考 SDK 也只读取请求头。
- "方法名是不区分大小写的。" 方法名必须精确匹配帕斯卡命名的 RPC 名称，1.0 服务器不认识带斜杠的旧格式。

## Taught in

[版本与扩展请求头章节](../../../manuals/a2a-101/sections/5-4-version-and-extension-headers.md)展示了录制的 `-32009` 响应及各 SDK 的行为差异，而[从 0.3 到 1.0 迁移章节](../../../manuals/a2a-101/sections/7-4-from-0-3-to-1-0.md)对照列出了全部重命名字段。
