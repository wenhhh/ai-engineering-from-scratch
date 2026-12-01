# Task、TaskStatus 与 TaskState

> `Task` 携带一个 `TaskStatus`，其 `state` 为九个 `TaskState` 值之一；规范列出了这些枚举值，却没有给出它们之间的状态转换表。

你的规划器同时持有三个任务：`test-runner` 上的测试、`code-reviewer` 上的评审以及 `deployer` 上的部署。每个都是一个带有 `status` 的 `Task`，而规划器的下一步动作取决于 `status.state`：继续等待、采取行动还是停止。

学完本节后，你将能够读懂 `Task` 的每个字段、对每个 `TaskState` 值归类，并说出规范定义了哪些状态转换。

## Task {#s-task-and-task-state-task}

**Task：** A2A 中工作的基本单元，具有唯一 ID {{spec §2.2}}。proto 为 `Task` 定义了六个字段，并将 `id` 和 `status` 标为 REQUIRED {{proto Task}}。服务端负责生成 `id` {{proto Task}}，客户端不能自行提供 {{spec §3.4.2}}。

其余可选字段为 `contextId`、`artifacts`、`history` 和 `metadata` {{proto Task}}。[contextId](#s-context-id)、[Artifact 与分块](#s-artifact-and-chunks)以及 [GetTask 与 ListTasks](#s-get-task-and-list-tasks) 依次介绍了前三个字段。[图](#fig-task-object-model) 展开展示了阻塞运行中的任务 `3d8f7801`。

```figure
id: fig-task-object-model
kind: structure
title: 单个任务的对象模型
claim: 任务携带自身的 ID、所属上下文、一个当前状态、产物列表和历史记录，且内部每条消息与每个产物都由 Part 构成。
caption: 从上到下按阻塞运行填充字段的顺序阅读任务表。右侧方框展开其最后两行，下方芯片展示四种 Part。数值来自阻塞任务捕获文件，ID 缩短为 8 个字符；raw 和 url 示例分别来自 input-required 和错误捕获文件。
```

## TaskStatus {#s-task-and-task-state-taskstatus}

**TaskStatus：** 任务的当前状态，其中 `state` 为 REQUIRED，`message` 和 `timestamp` 为可选 {{proto TaskStatus}}。该消息从属于此状态 {{proto TaskStatus}}，而时间戳是记录该状态时的 ISO 8601 时间 {{proto TaskStatus}}。

同一时间任务只有一个当前状态，而先前的状态消息可能会移入 `history`，正如 `06-input-required.http` 所示。

## TaskState {#s-task-and-task-state-taskstate}

`TaskState` 枚举共有九个值，编号从 0 到 8 {{proto TaskState}}。在 JSON 中，状态以其枚举名称传输 {{spec §5.5}}。

**终态（Terminal state）：** 永久结束任务的状态。proto 将其中四个值标为终态 {{proto TaskState}}。

**中断态（Interrupted state）：** 任务正在等待来自智能体外部输入的状态。proto 将其中两个值标为中断态 {{proto TaskState}}。

**活跃态（Active state）：** 本手册为 `TASK_STATE_SUBMITTED` 和 `TASK_STATE_WORKING` 所取的名称，proto 未将它们归入上述两组中的任何一组。

| 枚举值 | 编号 | 类别 | 在套件中的出现场景 |
|---|---|---|---|
| `TASK_STATE_UNSPECIFIED` | 0 | 无 | 从不发送 |
| `TASK_STATE_SUBMITTED` | 1 | 活跃态 | 每个新任务，`04-polling.http` |
| `TASK_STATE_WORKING` | 2 | 活跃态 | 测试套件运行中，`05-streaming.http` |
| `TASK_STATE_COMPLETED` | 3 | 终态 | 测试运行结束，`03-blocking-task.http` |
| `TASK_STATE_FAILED` | 4 | 终态 | 提交 `deadbee`，`09-failed.http` |
| `TASK_STATE_CANCELED` | 5 | 终态 | 调用 `CancelTask` 后，`10-cancel.http` |
| `TASK_STATE_INPUT_REQUIRED` | 6 | 中断态 | 询问基准分支，`06-input-required.http` |
| `TASK_STATE_REJECTED` | 7 | 终态 | 生产环境部署，`08-rejected.http` |
| `TASK_STATE_AUTH_REQUIRED` | 8 | 中断态 | 等待操作员批准，`07-auth-required.http` |

`TASK_STATE_UNSPECIFIED` 是 proto3 的零值，表示任务状态未知 {{proto TaskState}}。套件从不发送它，因此应将其以及任何未知名称视为错误。

客户端必须同时掌握这两个命名集合，因为阻塞式 `SendMessage` 会在到达终态或中断态时返回 {{spec §3.2.2}}，正如 [SendMessage](#s-send-message) 所示。

## 规范允许的状态转换 {#s-task-and-task-state-the-transitions-the-specification-allows}

规范声称任务会经历一个明确定义的生命周期 {{spec §2.2}}，然而无论规范正文还是 proto 都没有给出状态转换表。规范对状态转换的说明可以归纳为四条规则：

- 输入：智能体可以在工作期间将任务推进到 `input-required` 状态以请求更多输入 {{spec §3.4.3}}。这是 `TASK_STATE_INPUT_REQUIRED` 在 0.3 中的名称（[冲突 D37](#s-ref-sources)）。
- 授权：智能体「必须（MUST）将 TaskState 转换为 `TASK_STATE_AUTH_REQUIRED`」以请求授权，并且无需客户端发送消息即可恢复运行 {{spec §7.6.1}}。
- 拒绝：智能体可以在创建任务时或之后的阶段拒绝该任务 {{proto TaskState}}。
- 终结性：处于终态的任务拒绝接收消息 {{spec §3.1.1}}、取消请求 {{spec §3.1.5}} 和订阅请求 {{spec §3.1.6}}。

迁移指南称 1.0 让取消操作的状态转换更加清晰 {{docs whats-new-v1}}，但规范中并未列出任何转换表（[冲突 D38](#s-ref-sources)）。扩展指南一方面列举了会新增状态或转换的扩展 {{docs extensions}}，另一方面又要求扩展应当使用现有的枚举值 {{docs extensions}}（[冲突 D29](#s-ref-sources)）。实践中只按这九个值处理即可。

由于协议中没有转换表，智能体会发生哪些状态转换完全取决于它的代码实现。[图](#fig-task-states) 汇集了套件中各智能体发出的全部状态转换。

```figure
id: fig-task-states
kind: state
title: 九种任务状态与套件实际发生的转换
claim: 套件的捕获文件展示了九次任务状态之间的转换，其中没有任何一次会离开带双线边框的终态。
caption: 方框代表去掉 TASK_STATE_ 前缀后的 TaskState 值。虚线箭头表示套件中智能体实际发出的转换，按捕获顺序排列，并标注了展示该转换的捕获文件。请将其视为单个实现的行为，而非协议规则。阻塞捕获只返回最终状态，因此其前置转换信息取自返回的 history 以及套件的智能体代码。
```

deployer 在无需客户端发送任何消息的情况下离开了 `TASK_STATE_AUTH_REQUIRED`，符合规范的允许 {{spec §7.6.1}}，并且它还会直接从 `TASK_STATE_SUBMITTED` 跳转到拒绝状态。参考 SDK 同样不强制执行转换表 {{sdk src/a2a/server/agent_execution/active_task.py}}，因此请接受从非终态出发的任何转换。

终态任务会以 `UnsupportedOperationError` 拒绝针对其 `taskId` 的消息和 `SubscribeToTask`，并以 `TaskNotCancelableError` 拒绝 `CancelTask` {{spec §3.1.1}} {{spec §3.1.5}} {{spec §3.1.6}}。[CancelTask 与终态](#s-cancel-task-and-terminal-states) 介绍了这四种结局，[状态表](#s-ref-task-states) 列出了客户端针对每个枚举值的下一步操作。

```takeaways
- 在代码中硬编码两个集合：终态为 `COMPLETED`、`FAILED`、`CANCELED`、`REJECTED`，中断态为 `INPUT_REQUIRED`、`AUTH_REQUIRED`，各自带有 `TASK_STATE_` 前缀。
- 按枚举名称比较状态，并将 `TASK_STATE_UNSPECIFIED` 或任何未知名称视为错误。
- 接受从非终态出发的任意状态转换，包括创建后直接被拒绝。
- 在发送消息、取消或订阅之前先检查任务状态，因为这三项操作在终态任务上都会失败。
```

Sources: 本节参考来源：spec §2.2, §3.1.1, §3.1.5, §3.1.6, §3.2.2, §3.4.2, §3.4.3, §5.5, §7.6.1 (research/sources/specification.md); proto Task, TaskStatus, TaskState (research/sources/a2a.proto); docs docs/topics/extensions.md and docs/whats-new-v1.md at v1.0.1; sdk src/a2a/server/agent_execution/active_task.py at a2a-python 1.2.2; capture/out/03-blocking-task.http, 04-polling.http, 05-streaming.http, 06-input-required.http, 07-auth-required.http, 08-rejected.http, 09-failed.http, 10-cancel.http, 11-errors.http; capture/agents.py
