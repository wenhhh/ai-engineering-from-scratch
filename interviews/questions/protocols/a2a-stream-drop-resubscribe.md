---
id: a2a-stream-drop-resubscribe
title: 在无回放机制下恢复断开的 A2A 流
card: protocols
kind: design
level: 3
roles: [agentic-ai-engineer, forward-deployed-ai-engineer]
rounds: [system-design, debugging]
tags: [a2a, streaming, subscribe, artifacts, reconnect]
minutes: 10
lessons: []
manuals: [a2a-101#s-streaming-and-subscribe-to-task, a2a-101#s-artifact-and-chunks]
practice: []
cheatsheet: [a2a, a2a-and-agent-messaging]
related: [protocols/a2a-rejected-task-loop, protocols/a2a-webhook-at-least-once]
updated: 2026-11-03
---

你的客户端通过 `SendStreamingMessage` 监听一次长时间的测试运行。在收到四个帧后连接断开，而此时智能体仍在继续工作并向日志产物追加新的行。请设计恢复方案：客户端如何获知断线期间错过了什么、如何重建日志，以及如何判断何时停止重连。

## Short answer

协议不会回放任何事件，因为流只是实时视图，且规范未定义游标。客户端使用任务 ID 调用 `SubscribeToTask`，而首个帧必须是包含客户端断线期间全部已写入分块的 `Task` 快照。客户端用快照中的副本替换本地残缺产物，并追加后续到达的帧。当后续订阅返回 `UnsupportedOperationError` 时，说明任务已进入终态，客户端停止重连并用 `GetTask` 读取最终任务。

## Full answer

### 什么是流

每个事件都携带一个 `StreamResponse`，其中恰好包含 `task`、`message`、`statusUpdate` 或 `artifactUpdate` 之一。所有实现都必须按事件生成顺序向该任务的每一个打开的流投递事件。任务的生命周期不依赖于任何单一连接流的生命周期。

在录制的运行记录中，客户端在四个帧后关闭了连接。随后智能体又追加了两个没有任何连接接收到的分块。那些事件已经消失，但已存储的任务保留了这两个分块。

### 快照才是权威事实来源

```text
SubscribeToTask {id}
  frame 1: task snapshot, state WORKING, artifact test-log with parts 01 to 04
  frames 2 to 5: artifactUpdate, chunks 05 to 08, append true
  frame 6: statusUpdate, TASK_STATE_COMPLETED, "96 passed"
```

按 `artifactId` 进行重建。不带 `append` 的分块会替换或创建对应产物，而带有 `append: true` 的分块会将其部分追加到该 ID 的已存产物中。快照只保留当前 `status`，因此重连的客户端可能会错过中间的状态更新，这也是为什么结果必须放在产物里。

### 流何时结束

1.0 版本移除了 `final` 标志，因此不再有帧专门宣告结束。当任务到达终态时，流必须关闭。在中断状态下的行为各方并不一致：录制套件会在 `TASK_STATE_INPUT_REQUIRED` 时关闭流，但在 `TASK_STATE_AUTH_REQUIRED` 期间保持打开，六个 SDK 也存在同样分歧。因此，流关闭本身只代表本次读取结束，应当调用 `GetTask`，若任务尚未进入终态，则根据其状态采取相应操作并重新订阅。

### 何时停止

对已完成任务调用 `SubscribeToTask` 会直接以普通 JSON（无流）返回 `UnsupportedOperationError`（`-32004`）。这就是停止信号。此时用 `GetTask` 读取最终任务，并将其中产物作为最终结果。

### 来自抓包记录的另外两条规则

- 每个产物的第一个分块都不要带 `append`，因为各服务器对未知 ID 携带 `append: true` 的处理并不一致：一个会直接让任务失败，一个会丢弃该分块，还有两个会新建产物。
- 在 HTTP+JSON 绑定下，向 `/tasks/{id}:subscribe` 发送 `POST` 请求，因为有两个 SDK 服务器根本没有注册 `GET` 路由；不过服务端应当同时兼容两种方法。

## Follow-ups

- **Level 3:** 为什么要用快照直接替换产物，而不是进行合并？ Expected: 错过的分块绝不会回放，而快照就是服务端存储的完整副本，合并反而会导致部分重复。
- **Level 3:** 在收到处于 `TASK_STATE_INPUT_REQUIRED` 的状态帧后，流立刻关闭了。任务结束了吗？ Expected: 没有；流关闭只是结束了本次读取，应调用 `GetTask` 并在同一任务上回答问题。
- **Level 4:** 最后一条状态消息写着「done」，但在流关闭前并未收到终态。你应该相信什么？ Expected: 相信 `GetTask` 返回的状态；只有记录到终态才算任务完成，绝不能凭流关闭或文本内容判断。
- **Level 4:** `lastChunk` 与任务结束有什么关系？ Expected: 它只关闭单个产物；录制的流在出现 `lastChunk` 后还继续发送了两个帧，而且被取消的任务中可能存有从未收到过 `lastChunk` 的产物。

## Wrong answers

- "重连时携带上一条事件 ID，让服务器回放。" 规范没有定义游标也没有回放机制，而是由 `SubscribeToTask` 在首帧返回快照。
- "流关闭就代表任务完成了。" 不同服务器会在不同状态下关闭流，停止前必须用 `GetTask` 确认状态。
- "保留本地已有的分块，再把快照里的内容追加上去。" 这会造成部分重复，正确做法是用快照替换本地副本，再追加后续帧。

## Taught in

[流式传输与订阅章节](../../../manuals/a2a-101/sections/4-5-streaming-and-subscribe-to-task.md)记录了断流过程与快照机制，而[产物与分块章节](../../../manuals/a2a-101/sections/3-3-artifact-and-chunks.md)给出了重建规则。
