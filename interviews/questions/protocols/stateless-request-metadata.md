---
id: stateless-request-metadata
title: 为什么每个 MCP 请求都要重复携带元数据
card: protocols
kind: concept
level: 2
roles: [agentic-ai-engineer, forward-deployed-ai-engineer]
rounds: [ml-breadth, system-design]
tags: [mcp, stateless, json-rpc, discovery, protocol-version]
minutes: 8
lessons: [phases/13-tools-and-protocols/06-mcp-fundamentals, phases/13-tools-and-protocols/07-building-an-mcp-server]
manuals: []
practice: []
cheatsheet: [mcp, mcp-server-build]
related: [protocols/two-error-layers, protocols/post-only-streamable-http]
updated: 2026-11-03
---

一位同事将一台 MCP 服务器从 2025 版协议修订迁移过来。迁移后的代码保留了 `initialize` 握手，并把客户端声明的能力缓存在连接对象上供后续请求使用，且所有旧测试都能通过。在当前协议修订下，这会破坏什么？元数据又必须存放在哪里？

## Short answer

当前协议修订既没有握手，也没有协议会话。服务器如果记住早先消息里的能力声明，就可能把错误的权限或错误的报文格式套用到下一条请求上，因为下一条请求可能来自同一个进程上的另一个客户端，或路由到另一个工作进程。每条请求都必须在 `params._meta` 中携带 `io.modelcontextprotocol/protocolVersion` 和 `io.modelcontextprotocol/clientCapabilities`，服务器在每次请求时校验并在应答后立即丢弃。

## Full answer

### 请求才是最小的解释单元

```json
{
  "jsonrpc": "2.0",
  "id": 7,
  "method": "tools/list",
  "params": {
    "_meta": {
      "io.modelcontextprotocol/protocolVersion": "2026-07-28",
      "io.modelcontextprotocol/clientCapabilities": {},
      "io.modelcontextprotocol/clientInfo": {"name": "course-client", "version": "1.0.0"}
    }
  }
}
```

协议版本和客户端能力都是必需字段。`clientInfo` 属于推荐字段，是客户端自报的信息，绝不能作为凭据。服务器不得仅凭更早的请求、stdio 进程、HTTP 连接或传输请求头来推断上述任何一项。

### 服务器返回什么

每个成功结果都必须包含 `resultType: "complete"`，并应在 `_meta` 中附带 `io.modelcontextprotocol/serverInfo`。列表结果、`resources/read` 和 `server/discover` 还应携带 `ttlMs` 与 `cacheScope`，并保持确定性排序，以便等价结果生成稳定的缓存键。

### 发现是一个方法，而不是前置门槛

每台服务器都必须实现 `server/discover`。它返回 `supportedVersions`、能力、可选说明以及服务器身份。客户端可以先调用它，也可以直接发送 `tools/list`，因为后一条请求本身已经自带了完整的元数据。

### 取代协商的错误码

| 情形 | 错误码 |
|---|---|
| 元数据缺失或格式错误 | `-32602` |
| HTTP 边界处请求头与请求体不一致 | `-32020` |
| 版本一致但服务器不支持 | `-32022`，附带 `requested` 和 `supported` |

客户端从 `supported` 中挑选双方都支持的版本，并使用新的请求 ID 重试。

### 把不同协议时期隔离开

直到 `2025-11-25` 的各版本修订才使用 `initialize`、`notifications/initialized` 以及连接作用域的能力声明。双时期服务器可以把那条路径保留为仅在收到 `initialize` 时才会选中的隔离旧版适配器。它绝不能把现代请求路由到握手路径，也绝不能在旧版结果上打上 `resultType` 标记。

### 应用层状态依然允许存在

工作流或草稿可以存放在共享存储中并绑定到不透明句柄。客户端把句柄当作普通参数传入，每个副本独立完成认证与授权检查。绝不能把协议上下文泄漏进这个存储，当作被移除的协议会话的替代品。

## Follow-ups

- **Level 2:** `clientInfo` 是必需字段吗，能靠它做授权吗？ Expected: 它是推荐字段而非必需字段；它仅用于展示与调试，绝不能作为认证凭据。
- **Level 2:** 客户端没有先调用 `server/discover` 就直接发了 `tools/list`，服务器会拒绝吗？ Expected: 不会；该请求自带版本和能力元数据，因此发现并不是前置门槛。
- **Level 3:** 关闭标准输入（stdin）或结束一个 HTTP 响应，究竟终止了什么？ Expected: 只终止了传输活动；因为根本没有协议会话可言，下一条请求依然必须自描述。
- **Level 4:** 现在多步骤工作流应该把状态保存在哪里？ Expected: 保存在共享持久化存储中、由服务器签发的不透明句柄背后，作为正常结果返回，并与已认证主体绑定、设置过期时间且在每次使用时鉴权。

## Wrong answers

- "无状态意味着服务器不能保留任何状态。" 显式句柄背后的持久化应用状态完全允许保留，被移除的只是隐藏的协议上下文。
- "为了兼容所有服务器，先发送 `initialize` 最保险。" 现代服务器默认情况下绝不应收到 `initialize`；旧版模式只面向明确固定的对端作为有文档记录的回退路径。
- "连接本身就标识了客户端，所以每条连接检查一次能力就够了。" 两个客户端可以先后复用同一个进程或 HTTP 工作进程，而远程请求也可能落到任意副本上。

## Taught in

[MCP 基础课程](../../../phases/13-tools-and-protocols/06-mcp-fundamentals/)追踪了单次请求从校验到返回完整结果的全过程，而[构建 MCP 服务器课程](../../../phases/13-tools-and-protocols/07-building-an-mcp-server/)搭建了请求分发循环。
