# 对象与字段

> proto 定义了请求、响应或流式帧中的每一个对象，每个字段都有一个 lowerCamelCase 的 JSON 名称、一个类型和一条存在性规则。

加粗行标出了 proto 消息名称（即数据对象的规范性来源），其下方各行是该消息的字段 {{spec §1.4}}。字段采用其 lowerCamelCase 形式的 JSON 名称 {{spec §5.5}}，尽管 §5.5 的示例转换了 `push_notification_config`，而 proto 中该字段名为 `task_push_notification_config`（[冲突 D22](#s-ref-sources-the-conflict-register)）。

“必填”列中的 *是* 标记一个 `REQUIRED` 字段，它必须在每一条有效消息中出现并设值 {{spec §5.7}}。必填数组通常应包含一个或多个元素，但空的 `tasks` 列表是合法的（[冲突 D19](#s-ref-sources-the-conflict-register)）。以 `optional` 开头的类型使用了 proto 关键字来记录字段是否被显式设置。

下表省略了部分可选字段。`Task`、`Message`、`Part`、`Artifact` 以及两种流式事件都带有 `metadata` 对象，`Message` 和 `Artifact` 还带有 `extensions`（一个 URI 列表）。部件可以指定 `filename`，产物可以指定 `description`，技能可以指定 `examples`，名片可以指定 `documentationUrl` 和 `iconUrl`。从 `SendMessageRequest` 到 `GetExtendedAgentCardRequest` 的每一个请求消息都带有可选的 `tenant` 字符串，当所选接口设置了 `tenant` 时必须与之匹配 {{proto SendMessageRequest}}。[按绑定分类的操作](#s-ref-operations-by-binding)列出了所有请求和响应消息。

## 任务与消息对象 {#s-ref-objects-and-fields-task-and-message-objects}

[Message](#s-message)、[Part](#s-part)、[Artifact 与分块](#s-artifact-and-chunks)、[Task、TaskStatus 与 TaskState](#s-task-and-task-state)、[SendMessage](#s-send-message) 以及[推送通知配置](#s-push-notification-configs)定义了这些对象。

| 字段 | 类型 | 必填 | 含义 |
|---|---|---|---|
| **Task** | | | 工作单元，由服务端创建 |
| id | string | 是 | 由服务端生成 |
| contextId | string | | 上下文 ID。两种流式事件都必需该字段。 |
| status | TaskStatus | 是 | 状态、状态消息及时间 |
| artifacts | repeated Artifact | | 输出产物。`ListTasks` 需设置 `includeArtifacts` 才会返回。 |
| history | repeated Message | | 保留的消息历史，上限受 `historyLength` 控制 |
| **TaskStatus** | | | 任务的状态 |
| state | TaskState | 是 | 来自[任务状态](#s-ref-task-states)的一个枚举值 |
| message | Message | | 智能体的附言，例如一个问题 |
| timestamp | google.protobuf.Timestamp | | 记录时间，ISO 8601 格式且为 UTC |
| **Message** | | | 一轮对话消息 |
| messageId | string | 是 | 由发送方生成。智能体可用其检测重复消息。 |
| contextId | string | | 上下文 ID。每条服务端消息都包含它。 |
| taskId | string | | 任务 ID。客户端传入时应指定与 `contextId` 匹配的现有任务。 |
| role | Role | 是 | 客户端发送 `ROLE_USER`，服务端发送 `ROLE_AGENT` |
| parts | repeated Part | 是 | 消息内容，包含一个或多个部件 |
| referenceTaskIds | repeated string | | 该消息引用的其他任务 |
| **Part** | | | 恰好包含 `text`、`raw`、`url` 和 `data` 之一 |
| text | string | | 文本内容 |
| raw | bytes | | 文件原始内容，JSON 中为 base64 编码 |
| url | string | | 指向文件内容的 URL |
| data | google.protobuf.Value | | 任意 JSON 值 |
| mediaType | string | | 媒体类型，适用于每一种部件 |
| **Artifact** | | | 任务产出的单个结果 |
| artifactId | string | 是 | 在任务内唯一。分块按该字段匹配。 |
| name | string | | 可读名称，例如 `test-log.txt` |
| parts | repeated Part | 是 | 产物内容，包含一个或多个部件 |
| **TaskStatusUpdateEvent** | | | 任务状态变更事件 |
| taskId, contextId | string | 是 | 任务及其所属上下文 |
| status | TaskStatus | 是 | 新状态 |
| **TaskArtifactUpdateEvent** | | | 新产物，或其中的一个分块 |
| taskId, contextId | string | 是 | 任务及其所属上下文 |
| artifact | Artifact | 是 | 产物或分块 |
| append | bool | | 为 true 时，追加到具有相同 `artifactId` 的产物上 |
| lastChunk | bool | | 为 true 时，表示这是最后一个分块 |
| **StreamResponse** | | | 流式帧或推送请求体，四选一 {{spec §3.2.3}} {{spec §4.3.3}} |
| task | Task | | 当前任务快照。用于开启任务流和订阅流。 |
| message | Message | | 仅含消息的流包含此字段，随后关闭流。 |
| statusUpdate | TaskStatusUpdateEvent | | 任务状态变更 |
| artifactUpdate | TaskArtifactUpdateEvent | | 新产物或分块 |
| **SendMessageConfiguration** | | | 发送消息时的 `configuration` 配置 |
| acceptedOutputModes | repeated string | | 客户端接受的媒体类型 |
| taskPushNotificationConfig | TaskPushNotificationConfig | | 要注册的 Webhook，不含 `taskId` |
| historyLength | optional int32 | | 未设置表示不限制，`0` 表示不返回历史。 |
| returnImmediately | bool | | 为 true 时在任务创建后立即返回；默认为等待。 |
| **TaskPushNotificationConfig** | | | 单个任务的 Webhook 配置 |
| tenant | string | | 若接口设置了 `tenant`，则必须与之匹配 |
| id | string | | 配置 ID，在创建时分配 |
| taskId | string | | 所属任务 ID |
| url | string | 是 | Webhook URL |
| token | string | | 任务或会话令牌。未定义具体传输方式。 |
| authentication | AuthenticationInfo | | 智能体如何认证：包含必需的 `scheme`（如 `Bearer`）和可选的 `credentials` |

## AgentCard 对象 {#s-ref-objects-and-fields-agent-card-objects}

[AgentCard 字段](#s-agentcard-fields)、[扩展名片与签名](#s-extended-cards-and-signatures)、[安全方案](#s-security-schemes-and-in-task-authorization)以及[扩展](#s-extensions)定义了这些对象。

| 字段 | 类型 | 必填 | 含义 |
|---|---|---|---|
| **AgentCard** | | | 智能体提供什么、在哪里访问以及有什么要求 |
| name | string | 是 | 可读名称，例如 `test-runner` |
| description | string | 是 | 智能体的功能说明 |
| supportedInterfaces | repeated AgentInterface | 是 | 访问方式列表，第一项为首选接口。 |
| provider | AgentProvider | | 提供方：包含必需的 `url` 和 `organization` |
| version | string | 是 | 智能体自身的版本号，例如 `2.3.0` |
| capabilities | AgentCapabilities | 是 | 所支持的可选特性 |
| securitySchemes | map<string, SecurityScheme> | | 按名称索引的可接受认证方案 |
| securityRequirements | repeated SecurityRequirement | | 方案名称到权限范围的映射，例如 `{"schemes": {"bearer": {"list": []}}}` |
| defaultInputModes | repeated string | 是 | 所有技能默认接受的输入媒体类型 |
| defaultOutputModes | repeated string | 是 | 所有技能默认产出的输出媒体类型 |
| skills | repeated AgentSkill | 是 | 智能体擅长的技能列表 |
| signatures | repeated AgentCardSignature | | 对名片 RFC 8785 规范形式计算的 JWS 签名 |
| **AgentInterface** | | | 访问智能体的一种方式 |
| url | string | 是 | 生产环境中应为绝对 HTTPS URL |
| protocolBinding | string | 是 | `JSONRPC`、`GRPC`、`HTTP+JSON` 或自定义绑定 URI |
| tenant | string | | 路由标识。若设置，需将其复制到发往该接口的每次请求中。 |
| protocolVersion | string | 是 | A2A 协议版本，例如 `1.0` |
| **AgentCapabilities** | | | 可选特性。缺省标志表示 `false`。 |
| streaming | optional bool | | 允许调用 `SendStreamingMessage` 和 `SubscribeToTask` |
| pushNotifications | optional bool | | 允许调用四个推送配置操作 |
| extensions | repeated AgentExtension | | 所支持的协议扩展 |
| extendedAgentCard | optional bool | | 允许调用 `GetExtendedAgentCard` |
| **AgentExtension** | | | 智能体支持的一个扩展，位于 `capabilities.extensions` |
| uri | string | | 标识该扩展的 URI |
| description | string | | 智能体如何使用该扩展 |
| required | bool | | 为 true 时，客户端必须理解并遵守该扩展 |
| params | google.protobuf.Struct | | 扩展的配置参数，以 JSON 对象表示 |
| **AgentSkill** | | | 智能体擅长的一项技能 |
| id | string | 是 | 技能 ID，例如 `run-tests` |
| name | string | 是 | 可读名称 |
| description | string | 是 | 技能说明 |
| tags | repeated string | 是 | 关键词，至少一个 |
| inputModes | repeated string | | 覆盖名片默认设置的输入媒体类型 |
| outputModes | repeated string | | 覆盖名片默认设置的输出媒体类型 |
| securityRequirements | repeated SecurityRequirement | | 该技能的安全要求 |

## proto 未定义的名称 {#s-ref-objects-and-fields-names-the-proto-does-not-define}

较旧的资料和过时的文档页面仍在使用下列名称，但它们在 v1.0.1 proto 中均不存在（[冲突 D10](#s-ref-sources-the-conflict-register)）。

| 旧名称 | 改用名称 |
|---|---|
| 部件或流式事件上的 `kind` | 使用成员名，例如 `text` 或 `statusUpdate` |
| `TextPart`、`FilePart`、`DataPart` | 统一的 `Part`，配合 `text`、`raw` 或 `url`、`data` |
| `TaskStatusUpdateEvent` 上的 `final` | 通过流关闭来表示结束 |
| `taskStatusUpdate`、`taskArtifactUpdate` | `statusUpdate`、`artifactUpdate` |
| `Task.createdAt`、`Task.lastModified` | `status.timestamp` |
| `TaskArtifactUpdateEvent.index` | `artifactId`，分块按该字段匹配 |
| `PushNotificationConfig`、`CreateTaskPushNotificationConfigRequest` | `TaskPushNotificationConfig`，创建操作直接以它作为请求体（[冲突 D4](#s-ref-sources-the-conflict-register)） |
| 推送配置上的 `configId` | `id` |
| 名片上的 `url`、`protocolVersion`、`preferredTransport`、`additionalInterfaces` | `supportedInterfaces`，在每个条目上填写 `url` 和 `protocolVersion` |
| 名片上的 `supportsAuthenticatedExtendedCard` | `capabilities.extendedAgentCard` |
| 名片上的 `security` | `securityRequirements`（[冲突 D6](#s-ref-sources-the-conflict-register)） |
| 名片顶层的 `extensions` | `capabilities.extensions`（[差异 N2](#s-ref-sources-discrepancies-found-after-the-register)） |
| `cursor`、`limit`、`nextCursor` | `pageToken`、`pageSize`、`nextPageToken` |

Sources: 本节参考来源：proto messages from Task to AgentSkill, with AgentExtension, AuthenticationInfo, AgentProvider, SecurityRequirement, and the request messages from SendMessageRequest to GetExtendedAgentCardRequest (research/sources/a2a.proto); spec §1.4, §3.1.4, §3.1.7, §3.2.2, §3.2.3, §3.3.4, §3.4.2, §4.3.3, §5.5, §5.6.1, §5.7, §A.2.1 (research/sources/specification.md); docs whats-new-v1 (research/sources/docs.md); research/brief-spec.md sections 2.0 to 2.8, 8.3 and 12.2; research/brief-docs.md; research/migration.md section D.6 (N2); capture/out/01-agent-cards.http
