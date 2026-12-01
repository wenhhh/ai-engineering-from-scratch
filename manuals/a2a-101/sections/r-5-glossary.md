# 术语表

> 下表中的每个术语在本手册中都只有唯一含义，右侧链接指向定义它的小节。

| 术语 | 在本手册中的含义 | 定义位置 |
|---|---|---|
| A2A 错误（A2A error） | 规范定义并映射到所有绑定的九种错误之一，例如 `TaskNotFoundError` | [5.5](#s-errors) |
| 智能体名片（Agent card） | 描述智能体的 JSON 文档，通常位于 `/.well-known/agent-card.json` | [2.1](#s-agentcard-fields) |
| 产物（Artifact） | 任务的输出结果，由多个部件组成。较长的产物会分块传输。 | [3.3](#s-artifact-and-chunks) |
| 阻塞调用（Blocking call） | 等待任务进入终态或中断状态才返回的发送调用，为默认行为 | [4.1](#s-send-message) |
| 能力（Capability） | 名片上的标志位，例如 `streaming`，用于开启一组操作 | [2.1](#s-agentcard-fields) |
| 名片签名（Card signature） | `signatures` 中的一个条目：基于名片 RFC 8785 规范形式的 JSON Web Signature | [2.3](#s-extended-cards-and-signatures) |
| 上下文（Context） | 在同一个 `contextId` 下将任务与消息归组的对话容器 | [3.5](#s-context-id) |
| 直接回复（Direct reply） | 作为发送调用完整结果的单条 `Message`，不创建任务 | [4.1](#s-send-message) |
| 扩展名片（Extended card） | `GetExtendedAgentCard` 向已认证客户端返回的更完整名片 | [2.3](#s-extended-cards-and-signatures) |
| 扩展（Extension） | 由 URI 命名的协议补充，在 `capabilities.extensions` 中声明并用 `A2A-Extensions` 激活 | [6.2](#s-extensions) |
| 历史（History） | 任务保留的消息记录，上限受 `historyLength` 控制 | [4.3](#s-get-task-and-list-tasks) |
| 任务内授权（In-task authorization） | 智能体在任务执行中途请求许可。任务停留在 `TASK_STATE_AUTH_REQUIRED` 等待来自 A2A 之外的答复。 | [6.1](#s-security-schemes-and-in-task-authorization) |
| 接口（Interface） | `supportedInterfaces` 中的一个条目：包含 URL、协议绑定、协议版本和可选租户 | [2.1](#s-agentcard-fields) |
| 中断状态（Interrupted state） | `TASK_STATE_INPUT_REQUIRED` 或 `TASK_STATE_AUTH_REQUIRED`，表示任务正在等待。 | [4.2](#s-input-required-and-auth-required) |
| 消息（Message） | 一轮交互内容，包含 `messageId`、`role` 和多个部件 | [3.1](#s-message) |
| 不透明（Opaque） | 对调用方不可见。不透明智能体只展示它发回的内容。 | [1.1](#s-what-a2a-standardizes) |
| 部件（Part） | 最小的内容单元：`text`、`raw`、`url` 或 `data` 之一 | [3.2](#s-part) |
| 轮询（Polling） | 反复调用 `GetTask` 来跟踪任务进展 | [4.1](#s-send-message) |
| 协议绑定（Protocol binding） | 操作的具体传输形态：JSON-RPC、gRPC 或 HTTP+JSON | [5.1](#s-json-rpc) |
| 推送通知（Push notification） | 将 `StreamResponse` 通过 HTTP POST 发送到客户端注册的 Webhook | [4.6](#s-push-notification-configs) |
| 远程智能体（Remote agent） | 位于 A2A 端点之后、接收消息并执行任务的智能体 | [1.1](#s-what-a2a-standardizes) |
| 安全要求（Security requirement） | `securityRequirements` 中的一个条目，将方案名称映射到请求所需的权限范围 | [6.1](#s-security-schemes-and-in-task-authorization) |
| 安全方案（Security scheme） | 在名片 `securitySchemes` 中声明的命名认证方式 | [6.1](#s-security-schemes-and-in-task-authorization) |
| 服务参数（Service parameter） | 按请求传递的键值对，例如 `A2A-Version`，作为 HTTP 请求头或 gRPC 元数据发送 | [5.4](#s-version-and-extension-headers) |
| 技能（Skill） | 名片 `skills` 中的一个条目，例如 `run-tests` | [2.1](#s-agentcard-fields) |
| 状态消息（Status message） | `TaskStatus` 可携带的唯一一条 `message`，例如提问或原因说明 | [3.1](#s-message) |
| 流（Stream） | 传输 `StreamResponse` 帧的 Server-Sent Events 或 gRPC 流。`SubscribeToTask` 在任务上开启此类流。 | [4.5](#s-streaming-and-subscribe-to-task) |
| 任务（Task） | 服务端为一条消息创建的工作单元，带有 `id` 和 `TaskState` | [3.4](#s-task-and-task-state) |
| 租户（Tenant） | 接口上的可选路由字符串，需复制到发往该接口的每次请求中 | [5.2](#s-http-json) |
| 终态（Terminal state） | `TASK_STATE_COMPLETED`、`TASK_STATE_FAILED`、`TASK_STATE_CANCELED` 或 `TASK_STATE_REJECTED`。任务状态此后永不改变。 | [4.4](#s-cancel-task-and-terminal-states) |

Sources: 本节参考来源：spec §1, §1.2, §1.3, §2.2, §3.2.2, §3.2.6, §3.4.1, §3.4.2, §3.7, §4.6, §7.3, §7.6.1, §8.2, §8.3.2, §8.4, §B (research/sources/specification.md); proto TaskState, Role, Message, Part, Artifact, TaskStatus, TaskPushNotificationConfig, AgentCard, AgentCapabilities, AgentExtension, AgentInterface, SecurityRequirement (research/sources/a2a.proto); the definition paragraphs of sections 1.1 to 6.2; capture/planner.py, capture/agents.py, capture/out/05-streaming.events.json
