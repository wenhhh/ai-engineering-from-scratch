---
id: cancel-signal-per-transport
title: 看上去相同却截然不同的三种取消操作
card: protocols
kind: concept
level: 2
roles: [agentic-ai-engineer, forward-deployed-ai-engineer]
rounds: [ml-depth, coding]
tags: [mcp, cancellation, stdio, streamable-http, tasks]
minutes: 8
lessons: [phases/13-tools-and-protocols/29-mcp-reliability-cancellation-and-flow-control]
manuals: []
practice: []
cheatsheet: [mcp-client-transports, mcp-tasks-elicitation-apps]
related: [protocols/retry-is-not-idempotency]
updated: 2026-11-03
---

一个客户端库暴露了一个在 stdio 和 Streamable HTTP 上行为完全一致的 `cancel(request)` 方法：它针对该请求 ID 写入或 POST 一条 `notifications/cancelled` 通知。结果在 HTTP 上，服务器依然继续执行工作，有时甚至在取消之后还发回响应。另一个方法 `cancelTask` 返回了成功，界面显示「stopped」，而后台工作线程却仍在运行。这两个方法分别错在哪里？

## Short answer

请求取消信号随传输协议而异，而持久化任务（Task）则是第三种完全不同的机制。在 stdio 上客户端发送携带请求 ID 的 `notifications/cancelled` 且不期望响应；而在 Streamable HTTP 上，取消信号是直接关闭该请求的响应流，POST 发送取消通知是错误的信号。`tasks/cancel` 只是对持久化任务确认了取消意图，工作线程在检查点看到标记之前任务仍可能保持 `working` 状态，因此界面必须轮询直至到达终态。

## Full answer

### 三种机制

| 机制 | 目标对象 | 信号 | 成功意味着什么 |
|---|---|---|---|
| stdio 上的请求取消 | 单个在途 RPC | `notifications/cancelled` | 客户端放弃了该请求，服务器在可行时应停止 |
| HTTP 上的请求取消 | 单个在途响应流 | 关闭该流 | 同上 |
| `tasks/cancel` | 单个持久化 Task | 一次普通的 MCP 请求 | 服务器已确认收到取消意图 |

两种传输的意图一致：客户端不再需要结果。线上信号之所以不同，是因为 stdio 所有消息共享同一通道，而每条 HTTP 请求各自拥有独立的响应或 SSE 流。

### 取消天然存在竞态

两种发生顺序都是合法的。如果取消先到达，服务器将请求标记为已取消，并在工作线程结束时抑制响应发送。如果工作线程先提交结果，服务器发出响应并忽略迟到的通知，而客户端则会忽略其已放弃请求返回的迟到响应。双方都无法证明对方先看到哪个事件。格式错误、未知 ID 以及已完成请求的取消通知均直接忽略，因为把这些竞态转成报错只会制造更多竞态。

### 服务器允许发送什么

服务器不能使用 `notifications/cancelled` 去取消任意客户端调用。在 stdio 上，服务端发送取消通知仅保留用于终止 `subscriptions/listen` 请求。进度通知必须单调递增，且在任务完成或取消后必须停止发送。

### 为什么任务生命周期长于连接

创建 Task 的初衷就是让生命周期跨越单次请求与单条连接。当 HTTP 连接关闭时不要擦除任务状态，也不要把 `tasks/cancel` 的成功返回当作工作线程已停止的证明。应当持续轮询 Task，直到它进入终态。

### 两个超时计时器，而非一个

取消通常由超时触发。应当设置两个时钟：一个可被进度通知重置的空闲超时，以及一个从请求开始起算、任何事件都不能重置的最大超时。流上的保活注释（keepalive comment）不算作进度。

## Follow-ups

- **Level 2:** 服务器收到一条针对已完成请求的取消通知，它需要返回错误吗？ Expected: 不需要，直接忽略该通知；通知本身在任何情况下都没有响应。
- **Level 3:** 工作线程在取消请求到达服务器前一刻提交了一次变更。双方分别怎么处理？ Expected: 服务器已发出响应并忽略迟到的取消通知；客户端忽略迟到的响应，至于能否安全重试则由幂等契约决定。
- **Level 3:** 服务器自身何时可以发送 `notifications/cancelled`？ Expected: 仅在 stdio 传输下用于终止 `subscriptions/listen` 请求，绝不用于普通客户端调用。
- **Level 4:** 一条 `subscriptions/listen` 流在任务中途断开了。它背后的 Task 状态会改变吗？ Expected: 不会；客户端用新 ID 发起新的监听请求并重新拉取 Task，持久化状态不受断流影响。

## Wrong answers

- "为了保持对称，在 HTTP 上也 POST 发送 `notifications/cancelled`。" 每条 HTTP 请求都有自己专属的响应流，关闭该流才是与请求生命周期匹配的信号。
- "`tasks/cancel` 返回成功就说明工作线程已经停下来了。" 它只代表服务器确认了请求，任务在到达检查点前仍可能处于 `working` 状态，工作也可能先一步完成。
- "遇到未知请求 ID 的取消通知时返回错误。" 按协议设计，未知、格式错误及已完成的取消通知都应直接忽略。

## Taught in

[MCP 可靠性、取消与流量控制课程](../../../phases/13-tools-and-protocols/29-mcp-reliability-cancellation-and-flow-control/)阐述了这三种机制以及竞态的两种发生顺序。
