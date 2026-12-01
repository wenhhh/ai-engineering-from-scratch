---
id: two-error-layers
title: 协议层错误不同于工具层错误
card: protocols
kind: concept
level: 1
roles: [agentic-ai-engineer, forward-deployed-ai-engineer]
rounds: [screen, coding]
tags: [mcp, json-rpc, iserror, output-schema, tools]
minutes: 6
lessons: [phases/13-tools-and-protocols/07-building-an-mcp-server, phases/13-tools-and-protocols/28-mcp-tool-contracts-and-content]
manuals: []
practice: []
cheatsheet: [mcp-server-build]
related: [protocols/tool-resource-or-prompt]
updated: 2026-11-03
---

你所维护的 MCP 服务器向外部客户端暴露了一个名为 `route_report` 的工具，用于从上游数据源读取报告。代码审查员读了处理器后发现两处现象：当上游数据源宕机时，处理器返回了一个 JSON-RPC 错误；当客户端发来一个服务器不认识的工具名时，处理器却返回了一个带有 `isError: true` 的结果。这种做法的顺序是不是反了？

## Short answer

是的，这两种情况正好完全写反了。JSON-RPC 错误表示请求根本无法被分发处理：例如未知的工具名、格式错误的信封、缺失请求元数据或无效游标。而带有 `isError: true` 的完整结果，表示一个合法调用已经到达工具内部，且工具报告了模型可以据此采取行动的失败，例如某个数据源此刻暂时不可用。

## Full answer

### 两层错误，两类受众

| 错误层级 | 适用场景 | 由谁修复 |
|---|---|---|
| JSON-RPC `error` | 信封或方法参数不合法 | 客户端或开发者 |
| 带有 `isError: true` 的结果 | 工具已运行并报告了可应对的失败 | 通常由模型调整参数或稍后重试 |

模型读到「report source unavailable」后，可以稍后重试或如实告知用户。但若服务器把一个格式完全正确的请求当成工具失败拒绝掉，或者反过来把无法分发的请求塞给模型，模型无从得知请求根本没有跑起来，自然也无法修复它。

### 输出 schema 依然有效

一旦服务器发布了 `outputSchema`，每一个完整结果都必须遵守 `structuredContent` 的结构契约。`isError` 标志只负责归类结果的成败，并不会豁免契约。因此应当在 schema 内部对失败情形建模。课程示例 `route_report` 的失败结果会返回所请求的区域并带有 `accepted: false`，同时附上错误文本以及 `isError: true`。

### 错误码写错会传递错误信号

缺失请求元数据属于参数无效，对应 `-32602`。不支持的协议版本对应 `-32022`，并在错误 data 中附带 `requested` 和 `supported`。未知方法则是方法未找到错误。必须严格区分这些错误码，因为客户端需要依据错误码来决定是修正请求、换个版本重试，还是直接停止。

### 注解并不参与这些决策

`readOnlyHint`、`destructiveHint`、`idempotentHint` 和 `openWorldHint` 只是用于界面展示和确认提示的建议标记。服务器依然必须独立执行授权检查，客户端也依然必须校验返回结果。

## Follow-ups

- **Level 1:** 收到的请求在 `params._meta` 中缺少协议版本，该返回哪个错误码？ Expected: `-32602`（参数无效），绝不能从更早的调用里补填。
- **Level 2:** 工具发布了输出 schema，报错结果也必须符合该 schema 吗？ Expected: 是的；包括 `isError: true` 在内的每一个完整结果，都必须返回符合契约的 `structuredContent`。
- **Level 2:** 为什么宿主要校验 `structuredContent`，而不是直接相信描述符？ Expected: 服务器完全可能违背自己声明的 schema，而模型修不好这类问题，因此客户端必须在交给模型前完成校验。
- **Level 3:** 一个合法工具调用中的某个参数未通过输入 schema 校验，属于哪一层错误？ Expected: 方法参数无效，规范上应返回 JSON-RPC 错误；而综合实践中的 TypeScript 模型选择不调用执行器、直接返回带 `isError: true` 的完整结果，因此请明确你的选择并保持全局一致。

## Wrong answers

- "所有情况都返回 `isError`，这样模型总能看到文本说明。" 这会让畸形信封看起来像工具执行失败，诱使模型不断重试一条永远不可能跑通的请求。
- "未知工具属于工具层失败。" 这次调用根本没有抵达任何工具，属于协议层的分发错误。
- "报错结果可以跳过输出 schema 校验。" `isError` 标志只标明结果分类，已发布的输出契约依然生效。

## Taught in

[构建 MCP 服务器课程](../../../phases/13-tools-and-protocols/07-building-an-mcp-server/)区分了这两个错误层级，而[MCP 工具契约与内容课程](../../../phases/13-tools-and-protocols/28-mcp-tool-contracts-and-content/)把报错结果绑定到了输出 schema 之上。
