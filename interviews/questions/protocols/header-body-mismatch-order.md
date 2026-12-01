---
id: header-body-mismatch-order
title: 授权了读取却执行了删除的网关
card: protocols
kind: debug
level: 3
roles: [agentic-ai-engineer, forward-deployed-ai-engineer]
rounds: [debugging, system-design]
tags: [mcp, streamable-http, headers, gateway, validation-order]
minutes: 10
lessons: [phases/13-tools-and-protocols/06-mcp-fundamentals, phases/13-tools-and-protocols/09-mcp-transports, phases/13-tools-and-protocols/15-mcp-security-tool-poisoning]
manuals: []
practice: []
cheatsheet: [mcp-gateways-operations, mcp-security-auth]
related: [protocols/post-only-streamable-http, protocols/descriptor-pin-rug-pull]
updated: 2026-11-03
---

放置在 MCP 服务器前端的网关通过读取 `Mcp-Name` 请求头来对每次 `tools/call` 进行授权，并将其与调用方角色比对。后端源服务器则执行 JSON 请求体中的 `params.name`。攻击者发送 `Mcp-Name: notes.read`，而请求体里的 `params.name` 却是 `notes.delete`。此外，该网关还会在检查其他任何内容之前先拒绝不受支持的 `MCP-Protocol-Version`。请推演会发生什么，并给出你应该上线的校验顺序。

## Short answer

网关批准了读取操作，而源服务器却执行了删除操作，因为两个组件各自依据不同字段做决策。应当上线一条固定的校验顺序：先校验 JSON-RPC 与元数据字段类型，再比对每个镜像请求头与请求体是否一致，只有在证明相等之后才检查匹配的版本号是否受支持。即使两个版本值之一不被支持，不一致也必须返回 HTTP `400` 与 `-32020`，从而确保请求在选择后端、检查角色或消耗限流令牌之前就被终止。

## Full answer

### 镜像请求头对照表

| 请求头 | 必须相等的请求体字段 |
|---|---|
| `MCP-Protocol-Version` | `params._meta.io.modelcontextprotocol/protocolVersion` |
| `Mcp-Method` | JSON-RPC 的 `method` |
| `Mcp-Name` | `params.name`，对于 `resources/read` 则是 `params.uri` |

请求头名称不区分大小写，而请求头的值区分大小写。非 ASCII 或不安全名称通过 `=?base64?{value}?=` 哨兵格式传输，服务器在比对前先对其解码。

### 校验顺序与错误码

1. 解析单个信封：确认 `jsonrpc` 为 `"2.0"`、普通请求带有 `id`（通知则没有）、`method` 为字符串，且 `params` 为对象。
2. 要求 `params._meta` 中包含版本字符串与能力对象。元数据缺失或格式错误返回 `-32602`。
3. 逐一比对每个镜像请求头与请求体。任何不一致均返回 HTTP `400` 与 `-32020`，即便其中一个版本值本身不受支持。
4. 确认相等后，若匹配的版本号不受支持，返回 HTTP `400` 与 `-32022`，其中 data 精确为 `{"supported":["2026-07-28"],"requested":"<actual>"}`。
5. 检查所需能力，按 `method` 路由，并校验特定方法的参数。
6. 在处理器运行前，完成对具体操作的认证与授权。
7. 返回携带服务器身份的完整结果，随后丢弃该请求作用域的元数据。

未知方法返回 HTTP `404` 与 `-32601`。通知没有 `id` 且不返回 JSON-RPC 响应体；已受理的通知返回 `202` 与空响应体。

### 为什么校验顺序至关重要

每一步都会留下边界清晰的审计证据：格式错误、请求头混淆、版本协商、能力缺失、授权失败和处理器异常互不混杂。如果在检查请求头一致之前先校验版本支持，就会把两类错误混为一谈，让伪造的请求头参与后续决策。在策略执行之前先校验路由一致性，可以彻底堵住「一个组件按请求体授权、另一个组件按请求头路由」的漏洞。

### 校验之后网关做什么

授权依然来自已认证的主体和资源策略，而不是来自请求头，也不来自 `clientCapabilities`。完整序列为：认证传输层凭据，校验版本、请求头和报文结构，检查能力兼容性，然后针对精确的动词、资源和规范化参数对主体进行授权，只有通过之后才执行操作或向用户请求输入。

## Follow-ups

- **Level 3:** 请求头和请求体都写着版本 `2027-01-01`，应该返回什么响应？ Expected: HTTP `400` 与 `-32022`，data 为 `{"supported":["2026-07-28"],"requested":"2027-01-01"}`。
- **Level 3:** `Mcp-Name` 携带了包含非 ASCII 字符的资源 URI，服务器如何比对？ Expected: 客户端发送精确的 base64 UTF-8 哨兵值，服务器先解码后再与 `params.uri` 比较。
- **Level 4:** 为什么不一致检查必须放在消耗限流令牌之前？ Expected: 被拒绝的请求不应消耗任何配额，并应留下独立证据；否则攻击者不仅能白白消耗配额，还可能针对错误对象触发策略。
- **Level 4:** 攻击者的请求同时携带了合法的 Bearer 令牌，结果会改变吗？ Expected: 不会；报文与一致性校验在授权之前先一步失败，认证只能说明是谁发来了畸形请求，不能允许它越界执行。

## Wrong answers

- "信任请求头，因为网关本来就是按它路由的。" 实际被执行的是请求体，在把两者用于任何决策前，必须先证明它们相等。
- "先检查版本支持，这样坏客户端能更快失败。" 即使版本号不受支持，只要头与体不一致就必须返回 `-32020`；只有在相等之后才校验版本支持。
- "请求头的值和名称一样不区分大小写。" 请求头的值区分大小写，仅仅大小写不同的名称也属于不同的名称。

## Taught in

[MCP 基础课程](../../../phases/13-tools-and-protocols/06-mcp-fundamentals/)给出了生命周期顺序，[MCP 传输课程](../../../phases/13-tools-and-protocols/09-mcp-transports/)定义了镜像请求头，而[MCP 安全课程](../../../phases/13-tools-and-protocols/15-mcp-security-tool-poisoning/)将路由校验置于策略检查之前。
