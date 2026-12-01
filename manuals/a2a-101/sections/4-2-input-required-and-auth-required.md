# 中断态：INPUT_REQUIRED 与 AUTH_REQUIRED

> 任务可以暂停并等待你的响应，而这两种等待需要送到不同的地方：输入直接发回任务本身，授权则在协议之外完成。

规划器向 `code-reviewer` 发送了 `payments-api` 的 diff 请求评审。评审智能体无法开工，因为它不知道该 diff 应当对照哪个分支。随后，规划器请 `deployer` 将构建 `2026.10.06-1` 部署到 staging，该任务也会暂停下来等待操作员批准。

这两个任务都没有失败。学完本节后，你将能够识别中断中的任务、在正确的位置作出响应，并捕获任务恢复运行的瞬间。

## 两种等待中的状态 {#s-input-required-and-auth-required-two-states-that-wait}

**中断态（Interrupted state）：** 智能体暂停执行、需要外部提供某项信息才能继续下去的状态。proto 恰好将两个状态标记为中断态：`TASK_STATE_INPUT_REQUIRED` 和 `TASK_STATE_AUTH_REQUIRED` {{proto TaskState}}。

处于中断态的任务保留其 ID、历史记录和产物，其状态消息会说明智能体缺少什么。阻塞式的 `SendMessage` 会在任务到达任一中断态时立即返回 {{spec §3.2.2}}。`TASK_STATE_INPUT_REQUIRED` 需要一条新消息作为回答，发送到同一个任务上；而 `TASK_STATE_AUTH_REQUIRED` 需要凭据或审批，在 A2A 之外完成，任务无需客户端再发送消息即可恢复。

## 在同一个任务上作答 {#s-input-required-and-auth-required-answering-on-the-same-task}

评审智能体为规划器的 diff 创建了任务 `e5c95b09`，随后停下来等待，阻塞调用返回了带有提问的任务对象：

```listing
title: 第一次回复：提出问题的任务
source: capture/out/06-input-required.http
lang: json
note: 任务外层的信封、状态消息内部的 ID 以及 history 已截去。history 中此时只有规划器的第一条消息。
---
    "task": {
      "id": "e5c95b09-6d4b-4b3b-8693-91e81472d12f",
      "contextId": "49c5a238-4158-455d-8d63-b2cb39c0ecac",
      "status": {
        "state": "TASK_STATE_INPUT_REQUIRED",
        "message": {
          …
          "role": "ROLE_AGENT",
          "parts": [
            {
              "text": "Which base branch should I compare this diff against?"
            }
          ]
        },
        "timestamp": "2026-10-06T09:00:00.500Z"
      },
      …
```

回答方式就是一次指定该任务的普通 `SendMessage`：客户端发送一条带有相同 `taskId` 和 `contextId` 的新消息即可继续 {{spec §3.4.3}}。规划器携带这两个 ID 回复了 `main`。第二次回复便返回了处于 `TASK_STATE_COMPLETED` 的同一个任务，并附带 `review.json` 产物。[图](#fig-input-required) 追踪了完整交互。

```figure
id: fig-input-required
kind: sequence
title: 评审提问及其回答
claim: 问题作为暂停任务的状态消息到达，而回答则是一条携带相同任务 ID 和上下文 ID 的新消息。
caption: 从上到下阅读。步骤 1 至 3 是第一次 `SendMessage` 及其回复，步骤 4 至 9 在同一任务上回答了该问题。ID 缩短为 8 个字符。出自 capture/out/06-input-required.http。
```

## 在 A2A 之外到达的授权 {#s-input-required-and-auth-required-authorization-that-arrives-outside-a2a}

智能体在任务执行中途可能需要权限，例如在破坏性操作前等待人工审批 {{spec §7.6}}。此类智能体必须将任务推进到 `TASK_STATE_AUTH_REQUIRED` {{spec §7.6.1}}。凭据走的是另一条通道：

```rule
label: 凭据的传输路径
source: spec §7.6.1
---
智能体必须通过 A2A 之外的通道获取凭据。唯一例外是双方在 A2A 之外或通过某项扩展事先约定的带内机制。
```

deployer 发出的第三个流帧指明了操作员在哪里批准：

```listing
title: 第 3 帧：部署请求审批
source: capture/out/07-auth-required.events.json
lang: json
note: JSON-RPC 信封及状态消息内部的 ID 已截去。
---
          "statusUpdate": {
            "taskId": "ecf2dcb6-79c8-48f8-8868-24a0541781f4",
            "contextId": "9e8e6bcf-b117-48b9-992a-67971cddcb1b",
            "status": {
              "state": "TASK_STATE_AUTH_REQUIRED",
              "message": {
                …
                "role": "ROLE_AGENT",
                "parts": [
                  {
                    "text": "An operator must approve this deploy at http://localhost:41243/approve/ecf2dcb6-79c8-48f8-8868-24a0541781f4"
                  }
                ]
              },
              "timestamp": "2026-10-06T09:00:00.750Z"
            }
          }
```

审批操作从未进入 A2A 协议。在套件中，操作员向 deployer 发送 `POST /approve/<task id>`，正如[套件 README](manuals/a2a-101/capture/README.md) 所列出的那样。之后客户端无需跟进任何消息：智能体在收到凭据后可以立即继续执行任务，客户端不必再发一条消息 {{spec §7.6.1}}。

本身也是智能体的客户端可以通过将自己的任务推进到 `TASK_STATE_AUTH_REQUIRED` 来把请求继续往上游传递 {{spec §7.6.2}}。[安全方案与任务内授权](#s-security-schemes-and-in-task-authorization)讨论了这种调用链如何处理凭据。

```figure
id: fig-auth-required
kind: sequence
title: 等待操作员批准的部署任务
claim: 部署任务在 `TASK_STATE_AUTH_REQUIRED` 期间保持流开启，操作员在 A2A 之外完成审批，随后同一条流继续传回结果。
caption: 从上到下阅读。步骤 2 至 4 与 7 至 9 构成同一条流的六个帧。步骤 5 和 6 是 A2A 之外的普通 HTTP 请求。ID 缩短为 8 个字符。出自 capture/out/07-auth-required.http。
```

## 流在什么时候关闭 {#s-input-required-and-auth-required-when-the-stream-closes}

在本次捕获中，流在整个等待期间保持开启。规范仅在终态时强制（MUST）关闭流 {{spec §3.1.2}}，而 HTTP+JSON 绑定章节则写着在终态或中断态时关闭 {{spec §11.7}}。在 A2A 之外等待凭据的智能体在将任务推进至 `TASK_STATE_AUTH_REQUIRED` 后应当保持打开的响应流不断开 {{spec §7.6.1}}。规范本身对此并未统一（[冲突 D3](#s-ref-sources)）。

在上游仓库中，位于 `dev-1.1` 分支、于 2026-09-29 获批但尚未发布的 [PR #2270](https://github.com/a2aproject/A2A/pull/2270) 明确将两种中断态定义为非终态，并指出进入中断态不要求关闭流。而在 `main` 分支上，第 11.7 节和流式指南仍然写着在两类状态下均关闭流。

套件在 `TASK_STATE_INPUT_REQUIRED` 时关闭流，在 `TASK_STATE_AUTH_REQUIRED` 时保持开启，正如套件 README 所列出的那样。各 SDK 同样分成了不同阵营：

| SDK | 服务端何时关闭 `SendStreamingMessage` 流 |
|---|---|
| a2a-python 1.2.2 | 当智能体的 `execute()` 调用返回时关闭，因此由智能体代码自行决定 {{sdk src/a2a/server/agent_execution/active_task.py}} |
| a2a-go | 在返回 `Message`、到达终态或 `TASK_STATE_INPUT_REQUIRED` 后关闭，而在 `TASK_STATE_AUTH_REQUIRED` 时保持开启 {{sdk-go internal/taskupdate/final.go at v2.6.0}} |
| a2a-java | 在到达终态、返回 `Message` 或发生错误后关闭，两个中断态在 `execute()` 返回后都保持流开启 {{sdk-java events/EventConsumer.java at v1.4.0.Final}} |
| a2a-js | 在到达终态、`TASK_STATE_INPUT_REQUIRED` 或 `Message` 后关闭，而在 `TASK_STATE_AUTH_REQUIRED` 时保持开启 {{sdk-js src/server/events/execution_event_queue.ts at v1.3.0}} |
| a2a-dotnet | 当处理器返回或针对终态/中断态调用 `TaskUpdater` 方法时关闭 {{sdk-dotnet src/A2A/Server/TaskUpdater.cs at v1.0.0-preview2}} |
| a2a-rs | 在终态事件之后或执行器流结束时关闭，没有专门针对中断态的规则 {{sdk-rust a2a-server/src/handler.rs at a2a-server-lf-v0.5.1}} |

流关闭只意味着你停止了监听，绝不意味着任务已经结束。请调用 `GetTask`；若任务尚未进入终态，根据其状态采取相应行动并调用 `SubscribeToTask`，正如 [SendStreamingMessage 与 SubscribeToTask](#s-streaming-and-subscribe-to-task) 所示。

## 当他人在操作时保持监听 {#s-input-required-and-auth-required-keep-watching-while-someone-else-acts}

没有开启的流时，客户端可能会错过任务更新 {{spec §7.6.2}}，因此要使用 `SubscribeToTask` 订阅、注册 Webhook，或通过 `GetTask` 轮询。

套件中的规划器选择了订阅。它的阻塞 `SendMessage` 收到了处于 `TASK_STATE_AUTH_REQUIRED` 的任务 `a31361b3`，于是它在 `19-planner.http` 的第 7 和第 8 次交互中立即调用 `SubscribeToTask`。并且直到第一帧到达之后它才通知操作员审批，因为规范没有定义对早期事件的重放机制。

```takeaways
- 遇到 `TASK_STATE_INPUT_REQUIRED` 时，发送带有该任务 `taskId` 和 `contextId` 的新消息来作答。
- 遇到 `TASK_STATE_AUTH_REQUIRED` 时，通过 A2A 之外的通道把请求转交给有权批准的人。
- 在任何人执行审批动作之前，先完成订阅、Webhook 注册或轮询。
- 只要流意外关闭，就立即调用 `GetTask`，因为不同服务端对何时关流的实现并不一致。
```

Sources: 本节参考来源：spec §3.1.2, §3.2.2, §3.4.3, §7.6, §7.6.1, §7.6.2, §11.7 (research/sources/specification.md); proto TaskState (research/sources/a2a.proto); sdk src/a2a/server/agent_execution/active_task.py (a2a-python 1.2.2); sdk-go internal/taskupdate/final.go at v2.6.0; sdk-java server-common/src/main/java/org/a2aproject/sdk/server/events/EventConsumer.java at v1.4.0.Final; sdk-js src/server/events/execution_event_queue.ts at v1.3.0; sdk-dotnet src/A2A/Server/TaskUpdater.cs at v1.0.0-preview2; sdk-rust a2a-server/src/handler.rs at a2a-server-lf-v0.5.1; a2aproject/A2A PR #2270 (unreleased, branch dev-1.1); capture/out/06-input-required.http, 07-auth-required.http, 07-auth-required.events.json, 19-planner.http; capture/planner.py; capture/README.md
