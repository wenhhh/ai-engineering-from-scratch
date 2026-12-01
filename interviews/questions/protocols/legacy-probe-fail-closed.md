---
id: legacy-probe-fail-closed
title: 当旧服务器真的很旧时如何探测
card: protocols
kind: design
level: 3
roles: [agentic-ai-engineer, forward-deployed-ai-engineer]
rounds: [system-design, design-review]
tags: [mcp, client, stdio, legacy, discovery, fail-closed]
minutes: 12
lessons: [phases/13-tools-and-protocols/08-building-an-mcp-client]
manuals: []
practice: []
cheatsheet: [mcp-client-transports]
related: [protocols/stateless-request-metadata, protocols/post-only-streamable-http]
updated: 2026-11-03
---

你的智能体宿主通过 stdio 启动了多个 MCP 服务器：一个是现代版本，一个是只认识 `initialize` 的老旧归档服务器，还有一个是现代版本但启动较慢。一位队友提出一条简单规则：先发 `server/discover`，只要遇到任何错误或超时就改发 `initialize`。请设计启动流程，确保慢启动的现代服务器绝不会被降级，同时旧归档服务器仍能正常工作。

## Short answer

把模糊信号就当作模糊信号来处理。超时、连接关闭、空响应或未识别的错误都不能判定协议年代，因此除非该对端被显式配置了 `allow_legacy=True`，否则客户端应当故障关闭（fail closed）。诸如 `-32022` 等已被识别的现代错误足以证明服务器处于现代时期，此时严禁再发送 `initialize`。对于白名单中的归档对端，在传输层强制截止时间约束下仅发送一次 `initialize`，且只有收到结构完全合法的正向结果后才选定旧时期。

## Full answer

### 探测的三种结果分类

| `server/discover` 的结果 | 含义 | 下一步 |
|---|---|---|
| 返回 `DiscoverResult` | 现代服务器 | 选取双方共同支持的最高版本，并携带逐请求元数据继续 |
| 已被识别的现代错误 | 现代服务器 | 修正请求或重试对方通告的版本，绝不发送 `initialize` |
| 模糊信号 | 未知状态 | 故障关闭，除非该固定对端允许执行一次有界旧版探测 |

已被识别的现代错误包括 `-32020` HeaderMismatch、`-32021` MissingRequiredClientCapability 和 `-32022` UnsupportedProtocolVersion。即便对端在旧版白名单中，这些错误依然代表现代时期，因为能说出这套现代错误词汇的服务器如果收到 `initialize` 就会被不当降级。

`-32601` 并不是旧版服务器的正面证据。它和超时、连接关闭或空响应一样，仅仅让显式加入白名单的对端获得执行一次旧版探测的资格。

### 白名单代表配置意图，而非证据

```python
client.add_server("archive", archive_transport, allow_legacy=True)
```

把这一选项严格绑定到已配置的具体命令或端点上。使用通配符会让任意服务器自我降格到更弱的语义。未启用该标志的对端一旦返回模糊结果就直接失败，永远不会收到 `initialize`。

### 正面的旧版证据

这唯一一次 `initialize` 运行在 `legacy_probe_timeout_ms` 时限之下，且真实适配器必须强制执行该超时。随后客户端必须核对以下全部条件：

- 带有匹配请求 ID 的 JSON-RPC `2.0` 响应；
- 恰好包含一个 `result` 且不存在 `error`；
- `protocolVersion` 位于客户端配置的旧版修订集合之中；
- 对象类型的 `capabilities`；
- 包含非空字符串 `name` 和 `version` 的 `serverInfo` 对象。

只要有任何一项不满足，对端就维持 `unknown` 且不可用状态。只有全部检查通过后，客户端才发送 `notifications/initialized`，并在该传输生命周期内使用旧版请求格式。

### 选定时期之后

按传输对端缓存协议时期，不要在每次调用前重复探测。当传输重启或端点变更时，丢弃缓存并重新协商。随后调用 `tools/list`，在合并前先排序，并执行声明的冲突策略：将后续重复项加上 `<server>/<tool>` 前缀，或直接拒绝重复项并在错误中列出双方对端名称，绝不静默覆盖。

### 为什么慢服务器得以幸免

慢服务器的首次探测超时属于模糊信号。由于它不在旧版白名单中，客户端只会将其标记为不可用，而不会发送 `initialize`。随后重试 `server/discover` 成功，该对端便以正确的现代时期正常加入。

## Follow-ups

- **Level 3:** 在白名单中的归档对端对发现请求回复了 `-32022`，它处于哪个时期？ Expected: 现代时期；已被识别的现代错误禁止触发旧版探测，应从 `data.supported` 中选择版本并用新请求 ID 重试。
- **Level 3:** `initialize` 探测超时了，该对端处于什么状态？ Expected: `unknown` 且不可用；未选定任何时期，也绝不发送 `notifications/initialized`。
- **Level 4:** 某旧版服务器在初始化前就接受 `tools/list`。为什么这反而让 stdio 上「发现优先」更安全？ Expected: 模糊的成功响应会掩盖真实时期；`server/discover` 在任何业务操作前先划出了清晰的时期边界。
- **Level 4:** 归档进程崩溃并重启了，可以复用之前缓存的旧版时期吗？ Expected: 不可以；必须丢弃对端时期缓存，重新发现、重新拉取列表、重新打开订阅，并且只用新请求 ID 重试安全操作。

## Wrong answers

- "发现请求只要返回任何错误，就说明服务器是旧版的。" 畸形请求、服务器过载、进程死亡以及旧服务器都可能产生相同的超时或连接关闭。
- "先发 `initialize`，现代服务器自然会拒绝它。" 向现代服务器发送 `initialize` 本身就是降级，绝不能作为默认路径。
- "方法未找到错误就足以证明服务器是旧版的。" 它只让白名单对端获得一次有界探测的机会，真正的正面证据是合法的 `initialize` 结果。

## Taught in

[构建 MCP 客户端课程](../../../phases/13-tools-and-protocols/08-building-an-mcp-client/)定义了探测结果分类、白名单机制与正面证据检查清单。
