---
id: a2a-card-before-the-call
title: A2A 客户端在首条消息前读取什么
card: protocols
kind: concept
level: 1
roles: [agentic-ai-engineer, forward-deployed-ai-engineer, ai-developer-relations-engineer]
rounds: [screen, system-design]
tags: [a2a, agent-card, discovery, capabilities]
minutes: 7
lessons: []
manuals: [a2a-101#s-agentcard-fields, a2a-101#s-discovery-and-supported-interfaces]
practice: []
cheatsheet: [a2a]
related: [protocols/a2a-rejected-task-loop]
updated: 2026-11-03
---

你的规划器智能体需要将一次测试运行委派给一个仅知道主机和端口的远程智能体。请描述它首先获取什么、如何决定调用哪个端点，以及在向该智能体请求流式传输之前需要检查什么。

## Short answer

它通过向 `/.well-known/agent-card.json` 发起普通 GET 请求来获取智能体卡片。接着从 `supportedInterfaces` 中选取第一个自身支持的绑定与版本条目，并向该条目的 URL 发起调用。在调用 `SendStreamingMessage` 之前，它会读取 `capabilities.streaming`，因为当该标志缺失或为 false 时，服务器必须返回 `UnsupportedOperationError` 拒绝请求。

## Full answer

### 一次 GET，一份文档

规范列出了三种获取卡片的途径：well-known URI、注册中心或目录，以及直接配置。其中仅第一种实现了标准化。配置中存有主机列表的规划器会从 well-known 路径拉取每张卡片。

proto 为 `AgentCard` 定义了 14 个字段，其中八个为必需（REQUIRED）：`name`、`description`、`supportedInterfaces`、`version`、`capabilities`、`defaultInputModes`、`defaultOutputModes` 和 `skills`。其中四个是列表，且必需列表至少要包含一个元素。缺少任一元素的卡片应予拒绝。

### 端点来自接口列表

每个 `supportedInterfaces` 条目都必须包含 `url`、`protocolBinding` 和 `protocolVersion`。该列表有序，客户端选择其支持的第一个条目。“支持”指客户端实现了该绑定和版本。客户端还会将该条目的 `tenant` 复制到每次请求中；若条目未设置该字段，则省略。

### 标志位决定哪些操作可用

| `capabilities` 中的标志 | 允许的操作 | 缺失或为 `false` 时的错误 |
|---|---|---|
| `streaming` | `SendStreamingMessage`、`SubscribeToTask` | `UnsupportedOperationError`，`-32004` |
| `pushNotifications` | 四项推送配置操作 | `PushNotificationNotSupportedError`，`-32003` |
| `extendedAgentCard` | `GetExtendedAgentCard` | `UnsupportedOperationError`，`-32004` |

缺失的标志按 `false` 处理。在录制的错误运行记录中，向未开启该标志的智能体发送推送配置时，即使任务 ID 根本不存在，返回的也是 `-32003`。智能体卡片早已给出了答案。

### 像普通文档一样缓存

智能体卡片很少变更。服务器应返回带有 `max-age` 的 `Cache-Control` 以及 `ETag`。客户端遵循这些缓存头，并使用 `If-None-Match` 重新验证。

## Follow-ups

- **Level 1:** 哪个字段告诉你智能体能完成哪些工作？ Expected: `skills`，其中每一项都包含 `id`、`name`、`description` 和至少一个标签；按技能和媒体模式来选择智能体。
- **Level 2:** 卡片中第一条列出 gRPC，第二条列出 JSON-RPC，而你的客户端只支持 JSON-RPC。你会调用哪个 URL？ Expected: 调用 JSON-RPC 对应的那一条，因为规则是选择第一个你所支持的条目。
- **Level 2:** 媒体类型是如何传递给智能体的？ Expected: 通过卡片的 `defaultInputModes` 和 `defaultOutputModes`、技能自身的 `inputModes` 和 `outputModes`，以及客户端在每个 Part 上附带的 `mediaType`。
- **Level 3:** 你持有 Bearer 令牌，且卡片设置了 `extendedAgentCard`。流程有什么变化？ Expected: 携带声明的凭据调用 `GetExtendedAgentCard`，并在该会话期间（或直到卡片的 `version` 变更之前）用返回的更完整卡片替代缓存的公开卡片。

## Wrong answers

- "读取卡片顶层的 `url` 字段。" 当前版本已将端点移入 `supportedInterfaces`，卡片顶层不再有 `url` 字段。
- "先尝试发起流式请求，失败了再回退。" 能力标志已经提前回答了这个问题，一次注定失败的调用只会白白浪费一次往返。
- "把技能 ID 放进消息里，让服务器运行对应技能。" `SendMessageRequest` 或 `Message` 中没有任何字段用于指定技能，技能列表只是用来描述智能体的能力。

## Taught in

[AgentCard 字段章节](../../../manuals/a2a-101/sections/2-1-agentcard-fields.md)列出了卡片字段，而[发现机制章节](../../../manuals/a2a-101/sections/2-2-discovery-and-supported-interfaces.md)给出了接口选择规则和能力标志表。
