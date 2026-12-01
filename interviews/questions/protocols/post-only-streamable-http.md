---
id: post-only-streamable-http
title: 现代传输层上的粘性会话、GET 流与断点续传
card: protocols
kind: concept
level: 2
roles: [agentic-ai-engineer, forward-deployed-ai-engineer]
rounds: [system-design, ml-breadth]
tags: [mcp, streamable-http, transport, sse, subscriptions]
minutes: 9
lessons: [phases/13-tools-and-protocols/09-mcp-transports]
manuals: []
practice: []
cheatsheet: [mcp-client-transports]
related: [protocols/stateless-request-metadata, protocols/draft-lost-across-replicas]
updated: 2026-11-03
---

一个平台团队在带有两个副本的负载均衡器背后，通过 Streamable HTTP 部署了一台 MCP 服务器。他们配置了基于 `Mcp-Session-Id` 的粘性路由，保留了一个独立的 `GET /mcp` 流用于接收变更通知，并计划使用 `Last-Event-ID` 恢复断开的流。这三项做法中哪些属于当前协议修订，其余又该用什么替代？

## Short answer

这三项做法都不属于当前协议修订，因为端点只接受单一方法的 `POST` 请求：`GET /mcp` 和 `DELETE /mcp` 返回 `405`，`Mcp-Session-Id` 会被忽略且绝不会签发，`Last-Event-ID` 同样会被忽略因为流不支持恢复。变更通知改为通过客户端发起的 `subscriptions/listen` POST 请求传回（其响应保持为 SSE 打开状态），而一旦流断开，则由客户端发起新的监听请求并重新拉取受影响的数据。

## Full answer

### 一张表看清现代传输报文

| 消息 | HTTP 形态 |
|---|---|
| 任意 JSON-RPC 请求 | 一次新的 POST，请求体包含单条消息 |
| 响应 | 包含单条响应的 `application/json`，或先发送相关通知再返回最终响应的 `text/event-stream` |
| 已受理的通知 | `202 Accepted`，无响应体 |
| 针对端点的 `GET` 或 `DELETE` | `405 Method Not Allowed` |

客户端通过 `Accept: application/json, text/event-stream` 同时通告这两种响应类型。

### 为什么不需要会话粘性

每次请求都在 `params._meta` 中携带自己的协议版本和客户端能力，因此任意健康的工作进程都能独立校验它。三个镜像请求头向网关暴露请求体字段用于路由和策略检查：`MCP-Protocol-Version`、`Mcp-Method`，以及针对 `tools/call`、`resources/read` 和 `prompts/get` 的 `Mcp-Name`。服务器在执行前先逐一比对每个请求头与请求体。请求头缺失或不一致时返回 HTTP `400` 与 JSON-RPC `-32020`。

### 通知从哪里来

客户端像发送普通请求一样发出 `subscriptions/listen`，并在其中携带 `notifications` 过滤条件，例如 `toolsListChanged: true` 以及 `resourceSubscriptions` 列表。流上的第一条消息是 `notifications/subscriptions/acknowledged`。之后每一条事件以及最终结果都带有等于该监听请求 ID 的 `io.modelcontextprotocol/subscriptionId`。流断开时，客户端使用新的请求 ID 重新发起监听，并重新拉取工具、资源或提示词列表。`resources/subscribe` 属于旧版时期的机制。

### 请求作用域流断开意味着什么

这意味在途请求已经丢失。如果该操作允许安全重试，客户端可以用新的 JSON-RPC 请求 ID 发起新请求。客户端绝不能尝试恢复流，服务器也不得为回放而添加 SSE 事件 ID。

### 边界处的另外两条规则

- 使用精确匹配校验 `Origin`，当存在且不在允许列表内时返回 `403`。本地服务器绑定到 `127.0.0.1`。这用于防御 DNS 重绑定攻击，并不等于身份认证。
- 如果确实需要保留旧版 HTTP+SSE 桥接层，将其放在独立端点上，绝不要把它的 GET 流、会话 ID 或断点回放描述成当前修订的一部分。

## Follow-ups

- **Level 2:** 在这种传输下，客户端如何取消一个在途请求？ Expected: 直接关闭该请求的响应流；协议没有取消专用的 POST 请求。
- **Level 3:** 为什么用 `startswith` 检查受信任的 Origin 是不安全的？ Expected: 它会放行主机名末尾被攻击者拼接后缀的域名；必须对规范化的 Origin 做精确匹配。
- **Level 3:** 双时期客户端从未知服务器收到 `405`，它会直接回退到旧版 GET 端点吗？ Expected: 只有先读取响应体之后才会决定；已被识别的现代 JSON-RPC 错误证明服务器处于现代时期，只有空响应体或未识别响应体才适合尝试旧版回退。
- **Level 4:** 某个工作流需要在两个副本上的两次调用之间保持状态，状态应当存在哪里？ Expected: 存在共享存储中、由服务器签发的不透明句柄背后，作为普通结果返回给客户端，并绑定主体、设置过期时间及在每次使用时做授权校验。

## Wrong answers

- "粘性路由无害，留着当安全网也行。" 它会掩盖正确性缺陷，直到滚动发布、重新调度或故障转移把下一次请求打到另一个副本时才爆发。
- "加上 SSE 事件 ID 让客户端可以断点续传。" 现代流不支持恢复；当操作允许时，丢失的请求应使用新请求 ID 重试。
- "Origin 校验就能完成调用方认证。" 它只能阻挡 DNS 重绑定攻击；网络服务依然必须对每次请求执行身份认证和授权。

## Taught in

[MCP 传输课程](../../../phases/13-tools-and-protocols/09-mcp-transports/)定义了仅限 POST 的端点、镜像请求头以及 `subscriptions/listen` 流机制。
