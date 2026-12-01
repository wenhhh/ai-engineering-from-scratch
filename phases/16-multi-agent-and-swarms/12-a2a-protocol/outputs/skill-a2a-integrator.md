---
name: a2a-integrator
description: 设计两个智能体之间的 A2A 集成：智能体卡片、任务模式、认证、流式或轮询。
version: 1.0.0
phase: 16
lesson: 12
tags: [multi-agent, a2a, protocol, interoperability, google]
---

给定需互操作的两个智能体系统，生成 A2A 集成计划：卡片内容、任务模式、认证、传输模式。

产出：

1. **智能体卡片。** 名称、描述、版本、技能（每项含 `id`、`name`、`description`、`tags`）、`supportedInterfaces`（每项含 `url`、`protocolBinding`、`protocolVersion`）、以媒体类型表示的 `defaultInputModes` 与 `defaultOutputModes`（文本、结构化 JSON、图像、音频、视频），以及 `securitySchemes` 与 `securityRequirements` 中的认证声明。
2. **各技能任务模式。** 输入 JSON 模式 + 交付物 JSON 模式。明确具体，客户端将进行验证。
3. **认证选择。** 持有者令牌（OAuth2 或不透明）、mTLS 或 API 密钥，各自声明为一项 `securitySchemes` 条目。根据威胁模型（公网、VPC、混合）说明理由。
4. **传输模式。** 轮询（`GetTask`）、SSE 流式（`SendStreamingMessage`、`SubscribeToTask`）或推送通知（`CreateTaskPushNotificationConfig`）。长任务或大量进度更新用流式，短任务用轮询。
5. **限流。** 按客户端、按任务设置限制，防止滥用。
6. **幂等性。** 重复 `POST /message:send` 请求的处理策略：稳定的客户端 `messageId`、服务器据此去重。
7. **故障处理。** 除 `TASK_STATE_FAILED` 之外的任务状态（可重试或致命）、死信策略、错误交付物模式。
8. **MCP 与 A2A 分工。** 远程智能体内部使用 MCP 时，说明暴露哪些工具、哪些仅内部使用。

必须排除：

- `supportedInterfaces` 条目未声明 `protocolVersion` 的智能体卡片。
- 用例应结构化却采用自由文本的任务模式。
- 公网部署中使用空的 `securityRequirements`。

拒绝规则：

- 两个智能体在同一进程中时，拒绝 A2A，推荐直接 Python/JS 调用。A2A 面向跨系统边界。
- 往返延迟要求低于 100ms 时，拒绝 A2A，推荐共享模式的直接 RPC。
- 远程智能体未声明卡片时，拒绝集成，推荐先发布卡片。

输出：一页集成简报。结尾直接附上智能体卡片 JSON，方便工程人员放入 `/.well-known/agent-card.json`。
