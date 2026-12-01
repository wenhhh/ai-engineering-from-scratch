# CancelTask 与终态

> 任务共有四个终态，其中三个由智能体决定，第四个由 CancelTask 请求触发；一旦进入终态，任何后续调用都无法再改变它。

规划器请 `test-runner` 在提交 `9f3c2e1` 上运行单元测试。其中一个测试失败了，但任务依然以 `TASK_STATE_COMPLETED` 返回。只看状态的规划器会把有缺陷的代码部署出去，而读取产物的规划器则会拦下这次发布。

学完本节后，你将能够区分四种结局、调用 `CancelTask`，并预判已结束的任务会对后续调用返回什么。

## 终态 {#s-cancel-task-and-terminal-states-terminal-states}

**终态（Terminal state）：** 结束任务的四个状态之一：`TASK_STATE_COMPLETED`、`TASK_STATE_FAILED`、`TASK_STATE_CANCELED` 和 `TASK_STATE_REJECTED`。proto 将这四个值全部标记为终态 {{proto TaskState}}。

终态任务永远不会再改变：一旦任务处于已完成、已取消、已拒绝或已失败状态，就无法重新启动 {{docs life-of-a-task}}。[图](#fig-task-endings) 将这四种结局并排呈现。

```figure
id: fig-task-endings
kind: comparison
title: 任务结束的四种方式
claim: 其中三种结局由智能体选择，一种由客户端选择；一旦任务结束，服务端便拒绝任何后续消息或取消请求。
caption: 每张卡片对应套件中的一个任务：谁选择了结局、最终的状态消息以及留下的产物。底部几行展示了被取消的任务在事后对后续请求的响应。ID 缩短为 8 个字符。出自 capture/out/03-blocking-task.http、09-failed.http、10-cancel.http 与 08-rejected.http。
```

## 智能体的三种结局 {#s-cancel-task-and-terminal-states-the-agent-s-three-endings}

任务 `3d8f7801` 在 `9f3c2e1` 上运行了测试套件。十二个测试中有一个失败，但任务依然以 `TASK_STATE_COMPLETED` 结束：

```listing
title: 汇报了失败测试的已完成任务
source: capture/out/03-blocking-task.http
lang: json
note: 裁剪至状态、状态消息以及 summary.json 数据 Part 的开头。
---
    "task": {
      "id": "3d8f7801-f421-4e4e-aa2d-8b6da17d9281",
      …
        "state": "TASK_STATE_COMPLETED",
        …
              "text": "1 failed, 11 passed"
      …
          "artifactId": "summary",
          "name": "summary.json",
          "parts": [
            {
              "data": {
                "passed": 11,
                "failed": 1,
```

已完成意味着任务成功运行结束 {{proto TaskState}}——而这里的任务本身就是“运行测试套件”。代码本身是否通过测试属于执行结果，结果通过产物传递 {{spec §3.7}}。套件里的规划器会在部署前检查 `summary.json` 中的 `failed` 计数。

提交 `deadbee` 并不存在，因此任务 `8ae21dcb` 以 `TASK_STATE_FAILED` 结束，表示任务因错误而终止 {{proto TaskState}}。同样的请求会以同样的方式失败，因此请修正输入并启动一个新任务。如果智能体本身崩溃，参考 SDK 会把任务记录为失败，但阻塞发送调用会收到一个错误 {{sdk src/a2a/server/agent_execution/active_task.py}}——请将此类错误视为结果未知。

规划器曾请求 `deployer` 执行一次生产环境部署。任务 `23cf3710` 直接进入了 `TASK_STATE_REJECTED`，表示智能体决定不执行该任务 {{proto TaskState}}。如果轮询循环只会在 completed、failed 和 canceled 时停止，就会永远卡在 rejected 任务上。同样的请求仍会收到同样的拒绝，所以应当遵照状态消息的指引："Production deploys are outside this agent's policy. Use the release train."

## CancelTask {#s-cancel-task-and-terminal-states-canceltask}

**CancelTask：** 根据任务 `id` 请求服务端停止该任务的操作 {{proto CancelTaskRequest}}。当规划器调用它时，任务 `f22ed7af` 正在运行完整测试套件。响应返回了处于 `TASK_STATE_CANCELED` 的任务，以及它已经写出的两段日志分块。

取消只是一种请求：服务端会尝试取消任务，但并不保证一定成功 {{spec §3.1.5}}。规范没有规定服务端必须支持取消哪些未完成状态，参考 SDK 会尝试取消任何尚未进入终态的任务 {{sdk src/a2a/server/request_handlers/default_request_handler_v2.py}}。

第二次调用 `CancelTask` 时，套件和参考 SDK 都会返回 `TaskNotCancelableError`（`-32002`） {{sdk src/a2a/server/request_handlers/default_request_handler_v2.py}}，这符合第 3.1.5 节对已结束任务的说明 {{spec §3.1.5}}。但第 3.3.1 节与此矛盾：它称 Cancel Task 是幂等的，因此多次取消请求应具有相同效果 {{spec §3.3.1}}。此外，对已删除任务的重复取消允许返回 `TaskNotFoundError` {{spec §3.3.1}}。

因此，当取消调用报错时，请接着调用 `GetTask`。如果返回已取消，说明先前的取消生效了；如果是其他终态，说明任务抢先一步结束了；如果仍在运行，说明服务端无法停止它 {{spec §3.1.5}}。

## 对已结束任务的调用 {#s-cancel-task-and-terminal-states-calls-on-a-finished-task}

已结束的任务仍会回应查询。`GetTask` 返回最终状态的任务 {{spec §3.1.3}}。带着它的 `taskId` 调用 `SendMessage` 会收到 `UnsupportedOperationError`（`-32004`） {{spec §3.1.1}}，调用 `SubscribeToTask` 也会收到相同的错误 {{spec §3.1.6}}。调用 `CancelTask` 则收到 `TaskNotCancelableError` {{spec §3.1.5}}。由于 `UnsupportedOperationError` 也用于其他类型的失败，因此请读取其错误详情，正如[错误](#s-errors)所解释的那样。

各官方 SDK 都会返回相同的错误，但在其他绑定中存在两处差异：

| SDK 实现 | JSON-RPC | HTTP+JSON | gRPC |
|---|---|---|---|
| a2a-python 1.2.2（Python 版） {{sdk src/a2a/server/agent_execution/active_task.py}} {{sdk src/a2a/utils/errors.py}} | `-32004` | `400` | `FAILED_PRECONDITION` |
| a2a-go（Go 版） {{sdk-go a2asrv/agentexec.go at v2.6.0}} | `-32004` | `400` | `FAILED_PRECONDITION` |
| a2a-java（Java 版） {{sdk-java server-common/src/main/java/org/a2aproject/sdk/server/requesthandlers/DefaultRequestHandler.java at v1.4.0.Final}} | `-32004` | `400` | `UNIMPLEMENTED` |
| a2a-js（JS 版） {{sdk-js src/server/request_handler/default_request_handler.ts at v1.3.0}} | `-32004` | `400` | `FAILED_PRECONDITION` |
| a2a-dotnet（.NET 版） {{sdk-dotnet src/A2A/Server/A2AServer.cs at v1.0.0-preview2}} | `-32004` | `400`，一个 problem-details 响应体 | 当前版本暂不支持 |
| a2a-rs（Rust 版） {{sdk-rust a2a-server/src/handler.rs at a2a-server-lf-v0.5.1}} | `-32004` | `400` | `FAILED_PRECONDITION` |

a2a-java 在 gRPC 下返回 `UNIMPLEMENTED`，而第 5.4 节将该错误映射为 `FAILED_PRECONDITION` {{spec §5.4}}。a2a-go 在其实验性集群模式下则会返回 `InvalidParamsError`（`-32602`） {{sdk-go internal/taskexec/distributed_manager.go at v2.6.0}}。

要继续推进工作，请在同一个上下文中开启一个新任务，并在 `referenceTaskIds` 中列出已结束的任务 {{spec §3.4.3}}，正如 [contextId](#s-context-id) 所示。

```takeaways
- 遇到全部四种终态（包括 `TASK_STATE_REJECTED`）时，都应当结束任何等待或轮询循环。
- 从产物中读取执行结果，因为已完成的测试运行依然可能包含失败的测试用例。
- 当取消操作返回错误后，调用 `GetTask` 并根据其返回的实际状态继续处理。
- 在同一个上下文中配合 `referenceTaskIds` 启动新任务，而不要向已结束的任务继续发消息。
```

Sources: 本节参考来源：spec §3.1.1, §3.1.3, §3.1.5, §3.1.6, §3.3.1, §3.4.3, §3.7, §5.4 (research/sources/specification.md); proto TaskState, CancelTaskRequest (research/sources/a2a.proto); docs life-of-a-task (research/sources/docs.md); sdk src/a2a/server/agent_execution/active_task.py, src/a2a/server/request_handlers/default_request_handler_v2.py, src/a2a/utils/errors.py (a2a-python 1.2.2); sdk-go a2asrv/agentexec.go, internal/taskexec/distributed_manager.go (a2a-go v2.6.0); sdk-java server-common/src/main/java/org/a2aproject/sdk/server/requesthandlers/DefaultRequestHandler.java (a2a-java v1.4.0.Final); sdk-js src/server/request_handler/default_request_handler.ts (a2a-js v1.3.0); sdk-dotnet src/A2A/Server/A2AServer.cs (a2a-dotnet v1.0.0-preview2); sdk-rust a2a-server/src/handler.rs (a2a-rs a2a-server-lf-v0.5.1); capture/out/03-blocking-task.http, 08-rejected.http, 09-failed.http, 10-cancel.http, 14-resubscribe.http; capture/planner.py
