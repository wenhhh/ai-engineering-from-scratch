# 按绑定分类的操作

> 每个 A2A 操作在 JSON-RPC 和 gRPC 中拥有同一个名称、在 HTTP+JSON 中对应一条路由、具有固定的请求与响应消息，以及一份固定的错误列表。

proto 在单个 gRPC 服务 `A2AService` 中定义了十一个操作，而 JSON-RPC 的 `method` 使用与 RPC 相同的名称 {{proto A2AService}} {{spec §5.3}}。各路由来自 proto 中的 `google.api.http` 模板 {{proto A2AService}}。第一列将每个操作链接到详解它的章节。

| JSON-RPC 方法 | gRPC RPC | HTTP+JSON 路由 | 请求输入，响应输出 |
|---|---|---|---|
| [SendMessage](#s-send-message) | `SendMessage` | `POST /message:send` | `SendMessageRequest`，`SendMessageResponse` |
| [SendStreamingMessage](#s-streaming-and-subscribe-to-task) | `SendStreamingMessage` | `POST /message:stream` | `SendMessageRequest`，`StreamResponse` 流 |
| [GetTask](#s-get-task-and-list-tasks) | `GetTask` | `GET /tasks/{id=*}` | `GetTaskRequest`，`Task` |
| [ListTasks](#s-get-task-and-list-tasks) | `ListTasks` | `GET /tasks` | `ListTasksRequest`，`ListTasksResponse` |
| [CancelTask](#s-cancel-task-and-terminal-states) | `CancelTask` | `POST /tasks/{id=*}:cancel` | `CancelTaskRequest`，`Task` |
| [SubscribeToTask](#s-streaming-and-subscribe-to-task) | `SubscribeToTask` | proto 为 `GET /tasks/{id=*}:subscribe`，§5.3 和 §11.3.2 为 `POST`，因此应像参考 SDK 那样同时接受两个动词（[冲突 D1](#s-ref-sources-the-conflict-register)） {{sdk src/a2a/server/routes/rest_routes.py}} | `SubscribeToTaskRequest`，`StreamResponse` 流 |
| [CreateTaskPushNotificationConfig](#s-push-notification-configs) | `CreateTaskPushNotificationConfig` | `POST /tasks/{task_id=*}/pushNotificationConfigs` | 输入输出均为 `TaskPushNotificationConfig`，无请求包装对象（[冲突 D5](#s-ref-sources-the-conflict-register)） |
| [GetTaskPushNotificationConfig](#s-push-notification-configs) | `GetTaskPushNotificationConfig` | `GET /tasks/{task_id=*}/pushNotificationConfigs/{id=*}` | `GetTaskPushNotificationConfigRequest`，`TaskPushNotificationConfig` |
| [ListTaskPushNotificationConfigs](#s-push-notification-configs) | `ListTaskPushNotificationConfigs` | `GET /tasks/{task_id=*}/pushNotificationConfigs` | `ListTaskPushNotificationConfigsRequest`，`ListTaskPushNotificationConfigsResponse` |
| [DeleteTaskPushNotificationConfig](#s-push-notification-configs) | `DeleteTaskPushNotificationConfig` | `DELETE /tasks/{task_id=*}/pushNotificationConfigs/{id=*}` | `DeleteTaskPushNotificationConfigRequest`，`google.protobuf.Empty` |
| [GetExtendedAgentCard](#s-extended-cards-and-signatures) | `GetExtendedAgentCard` | `GET /extendedAgentCard` | `GetExtendedAgentCardRequest`，`AgentCard` |

每个 RPC 在其 `additional_bindings` 中还有第二条路由，即带有 `/{tenant}` 前缀的相同路径，例如 `POST /{tenant}/message:send` {{proto A2AService}}。§5.3、§11.3 和 §11.5 的正文仅列出了不带前缀的普通路由（[差异 N12](#s-ref-sources-discrepancies-found-after-the-register)）。在 JSON-RPC 中同一值通过 `params.tenant` 传输，在 gRPC 中作为请求对象的 `tenant` 字段传输。在任何绑定下，只要所选接口设置了 `tenant`，该值就必须与之匹配 {{proto SendMessageRequest}}，详见 [HTTP+JSON](#s-http-json)。

`SendMessageResponse` 包含一个 `task` 或一个 `message`。发送消息必需 `message`；查询、取消和订阅必需任务 `id`。查询、列出和删除推送配置请求必需 `taskId`，查询和删除同时必需 `id`，创建则必需 `url`。JSON-RPC 将每次调用作为单个信封通过 POST 发送，将操作名放在 `method` 中，请求消息放在 `params` 中 {{spec §9.3}}。

每个操作都可能抛出 §3.1 为其列出的错误。最后一列标明了必须为 `true` 的名片能力标志。当该标志为 `false` 或缺失时，推送配置方法会失败并返回 `PushNotificationNotSupportedError`，其余方法则失败并返回 `UnsupportedOperationError` {{spec §3.3.4}}。

| 方法 | 其他 A2A 错误 | 能力标志 |
|---|---|---|
| SendMessage | `ContentTypeNotSupportedError`、`TaskNotFoundError`，以及针对终态任务的 `UnsupportedOperationError` | 无 |
| SendStreamingMessage | 与 `SendMessage` 相同的三种错误 | streaming |
| GetTask | `TaskNotFoundError` | 无 |
| ListTasks | 除标准协议错误外无其他错误 | 无 |
| CancelTask | `TaskNotCancelableError`、`TaskNotFoundError` | 无 |
| SubscribeToTask | `TaskNotFoundError`，以及针对终态任务的 `UnsupportedOperationError` | streaming |
| 四个推送配置方法 | `TaskNotFoundError`（当配置不存在时 `GetTaskPushNotificationConfig` 也会返回该错误） | pushNotifications |
| GetExtendedAgentCard | 当标志开启但未配置扩展名片时返回 `ExtendedAgentCardNotConfiguredError` | extendedAgentCard |

任何操作还可能因 `VersionNotSupportedError`、`ExtensionSupportRequiredError` 或认证/授权错误而失败 {{spec §3.6.2}} {{spec §3.3.2}}。[错误](#s-ref-errors)给出了各绑定下的错误码，[gRPC 绑定](#s-grpc)展示了带完整注解的一个 RPC 示例。

Sources: 本节参考来源：proto `A2AService` with its `google.api.http` routes and `additional_bindings`, and the request and response messages from `SendMessageRequest` to `ListTaskPushNotificationConfigsResponse` (research/sources/a2a.proto); spec §3.1.1 to §3.1.11, §3.3.2, §3.3.4, §3.6.2, §5.3, §9.3, §11.3, §11.3.2, §11.5 (research/sources/specification.md); research/brief-spec.md sections 2.7, 2.8, 3.0, 7.5 and 12.2; research/migration.md section D.6 (N12); sdk src/a2a/server/routes/rest_routes.py at v1.2.2
