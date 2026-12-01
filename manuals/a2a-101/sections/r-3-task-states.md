# 任务状态

> 九个枚举值描述任务状态；当前状态属于活跃、中断还是终态，决定了客户端接下来能做什么。

proto 标记了四个终态和两个中断状态 {{proto TaskState}}。无论 proto 还是正文都未给出状态转换表，因此转换顺序由智能体决定。阻塞模式的 `SendMessage` 会在进入终态或中断状态时返回 {{spec §3.2.2}}。[Task、TaskStatus 与 TaskState](#s-task-and-task-state) 对这些值进行了分类并汇总了套件产生的状态转换。[中断状态](#s-input-required-and-auth-required)与[CancelTask 与终态](#s-cancel-task-and-terminal-states)说明了客户端的下一步操作。

| 状态 | 类别 | 设置方 | 客户端的下一步操作 |
|---|---|---|---|
| TASK_STATE_UNSPECIFIED | 无 | 无人设置：零值 | 将其以及任何未知名称视为错误。 |
| TASK_STATE_SUBMITTED | 活跃 | 服务端，在创建任务时 | 等待、轮询或订阅。 |
| TASK_STATE_WORKING | 活跃 | 智能体，在执行工作期间 | 与已提交任务相同 |
| TASK_STATE_INPUT_REQUIRED | 中断 | 智能体，附带一个问题 | 发送一条携带相同 `taskId` 和 `contextId` 的新消息作答。 |
| TASK_STATE_AUTH_REQUIRED | 中断 | 智能体，用于请求授权 | 在 A2A 之外将请求转交审批方，并订阅、注册 Webhook 或轮询。 |
| TASK_STATE_COMPLETED | 终态 | 智能体，当工作完成时 | 读取产物获取结果。如需后续操作，在附带 `referenceTaskIds` 的新任务中继续。 |
| TASK_STATE_FAILED | 终态 | 智能体，无法完成工作时 | 读取状态消息，修正输入后启动一个新任务。 |
| TASK_STATE_CANCELED | 终态 | 智能体，在执行 `CancelTask` 后 | 在同一上下文中启动一个新任务。 |
| TASK_STATE_REJECTED | 终态 | 智能体，拒绝接受任务时 | 停止循环，并按状态消息指示处理。 |

在任务结束之前，`CancelTask` 会请求服务端停止该任务，但不保证一定成功 {{spec §3.1.5}}。处于终态的任务永不再变化。向其 `taskId` 发送消息或调用 `SubscribeToTask` 会失败并返回 `UnsupportedOperationError`，调用 `CancelTask` 会失败并返回 `TaskNotCancelableError` {{spec §3.1.1}} {{spec §3.1.5}} {{spec §3.1.6}}。只要服务端仍保留该任务，`GetTask` 依然可以返回它 {{spec §3.1.3}}。

当任务进入终态时，流必须关闭 {{spec §3.1.2}}。在中断状态下的行为则存在来源分歧（[冲突 D3](#s-ref-sources-the-conflict-register)）。套件会在 `TASK_STATE_INPUT_REQUIRED` 时关闭流，并在 `TASK_STATE_AUTH_REQUIRED` 期间保持流打开，详见套件 README。因此每次流关闭后，都应调用 `GetTask` 并根据其返回的状态采取行动。

Sources: 本节参考来源：proto TaskState (research/sources/a2a.proto); spec §3.1.1, §3.1.2, §3.1.3, §3.1.5, §3.1.6, §3.2.2, §3.3.2, §3.4.3, §7.6.1, §7.6.2 (research/sources/specification.md); docs life-of-a-task (research/sources/docs.md); research/brief-spec.md sections 4.1 to 4.5, 5.4 and 12.2; manuals/a2a-101/capture/README.md; capture/out/03-blocking-task.http, 04-polling.http, 05-streaming.http, 06-input-required.http, 07-auth-required.http, 08-rejected.http, 09-failed.http, 10-cancel.http
