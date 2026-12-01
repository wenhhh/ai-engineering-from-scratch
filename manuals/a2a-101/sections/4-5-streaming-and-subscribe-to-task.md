# SendStreamingMessage 与 SubscribeToTask

> 流只是单个任务的实时视图，因此连接断开只会让你错过离开期间发出的帧，绝不会影响任务本身。

规划器请求 `test-runner` 在提交 `9f3c2e1` 上运行 `payments-api` 的完整测试套件，并通过流实时接收日志。收到四帧后，客户端关闭了连接。测试套件仍在继续运行，规划器仍希望拿到剩余的日志。

学完本节后，你将能够通过这两种操作开启流、判断流何时结束，并在断线后恢复接收。

## 流中传输的内容 {#s-streaming-and-subscribe-to-task-what-a-stream-carries}

**流（Stream）：** 类型为 `text/event-stream` 的 HTTP 响应，其响应体为一系列服务器推送事件（SSE） {{spec §9.4.2}} {{spec §11.7}}。每个事件都携带一个 `StreamResponse`，其中恰好包含 `task`、`message`、`statusUpdate` 或 `artifactUpdate` 之一 {{proto StreamResponse}}。

有两个操作可以开启流：`SendStreamingMessage` 发送一条消息并监听由此启动的工作；`SubscribeToTask` 则监听一个已经存在的任务 {{spec §3.5.1}}。

```listing
title: 第一条流，客户端在四帧后关闭连接
source: capture/out/14-resubscribe.http
lang: sse
note: 每一帧都在行内做了截断。最后一行是套件自身在记录中留下的注释，写入于客户端断开连接之时。
---
HTTP/1.1 200 OK
Content-Type: text/event-stream

data: {"jsonrpc": "2.0", "id": 1, "result": {"task": {… "state": "TASK_STATE_SUBMITTED", …

data: {"jsonrpc": "2.0", "id": 1, "result": {"statusUpdate": {… "state": "TASK_STATE_WORKING", …

data: {"jsonrpc": "2.0", "id": 1, "result": {"artifactUpdate": {… "name": "test-log.txt", …

data: {"jsonrpc": "2.0", "id": 1, "result": {"artifactUpdate": {… "append": true}}}

# the client closes the connection after 4 events
```

流式指南将每个载荷称为 JSON-RPC 2.0 Response 对象，通常是 `SendStreamingMessageResponse` {{docs streaming-and-async}}，但 proto 并未定义该类型 {{proto A2AService}}（[冲突 D33](#s-ref-sources)）。迁移指南把更新成员命名为 `taskStatusUpdate` 和 `taskArtifactUpdate` {{docs whats-new-v1}}，而 proto 与实际报文帧中的字段名是 `statusUpdate` 和 `artifactUpdate`（[冲突 D9](#s-ref-sources)）。请以 proto 名称为准。

规范未定义任何 `event:` 类型、`id:` 行、`retry:` 值或保活（keep-alive）机制 {{spec §11.7}}。参考 SDK 会发送保活注释并用 `event: error` 标记延迟错误 {{sdk src/a2a/server/routes/jsonrpc_dispatcher.py}}，因此请跳过注释行，并检查每个载荷中是否包含 `error`。

## 顺序与关闭时机 {#s-streaming-and-subscribe-to-task-order-and-the-close}

每个实现都必须按事件生成的顺序投递事件 {{spec §3.5.2}}，并且必须把每个事件发给该任务所有开启的流 {{spec §3.5.2}}。但没有任何一条流拥有该任务：

```rule
label: 流不等于任务本身
source: spec §3.5.2
---
任务的生命周期不依赖于任何单条流的生命周期。
```

1.0 版本没有结束标记，因为它从 `TaskStatusUpdateEvent` 中移除了布尔字段 `final` {{docs whats-new-v1}}。任务流必须在任务进入终态时关闭 {{spec §3.1.2}}，`SubscribeToTask` 流也是如此 {{spec §3.1.6}}。在发送一帧 `message` 之后，流会立即关闭 {{spec §3.1.2}}。

遇到中断态时，第 11.7 节和流式指南要求关闭流，而第 7.6.1 节要求智能体在 `TASK_STATE_AUTH_REQUIRED` 期间保持流开启 {{spec §11.7}} {{docs streaming-and-async}} {{spec §7.6.1}}（[冲突 D3](#s-ref-sources)）。[中断态](#s-input-required-and-auth-required)列出了各 SDK 的关流时机，因此连接关闭本身只表示读取结束。

## 断线与 SubscribeToTask {#s-streaming-and-subscribe-to-task-a-dropped-connection-and-subscribetotask}

```figure
id: fig-stream-resubscribe
kind: sequence
title: 四帧后断开并重新接上的流
claim: 断开的流会丢失关闭期间发出的帧，而 SubscribeToTask 会以一个已经包含这些内容的 Task 快照重新开始。
caption: 从上到下阅读。步骤 1 至 5 是第一条流，图中只画出了无人看到的那些写入任务存储的操作。帧号按各条流分别计数。出自 capture/out/14-resubscribe.http，ID 缩短为 8 个字符。
```

第 4 帧之后，智能体把第 03 和 04 个分块追加到了 `test-log.txt`，此时没有任何开启的连接传输它们的 `artifactUpdate` 事件，正如[图](#fig-stream-resubscribe) 所示。这些事件已经丢失，但已存储的任务保存着这两个分块。

**SubscribeToTask：** 根据任务 `id` 为已有任务开启一条新流的操作 {{proto SubscribeToTaskRequest}}。它的第一帧是一份快照：流的第一个事件必须是一个 `Task` 对象 {{spec §3.1.6}}。

```listing
title: SubscribeToTask 后的第一帧：完整的 Task 快照
source: capture/out/14-resubscribe.events.json
lang: json
note: 状态消息和 history 已截去，日志的第 02 和 03 部分也已截去。
---
{
  "jsonrpc": "2.0",
  "id": 2,
  "result": {
    "task": {
      "id": "25239d4c-798b-4754-be06-d1f94d0645b1",
…
      "status": {
        "state": "TASK_STATE_WORKING",
…
      "artifacts": [
        {
          "artifactId": "test-log",
          "name": "test-log.txt",
          "parts": [
            {
              "text": "tests/test_suite_01.py ........\n"
…
              "text": "tests/test_suite_04.py ........\n"
```

第 2 至第 5 帧追加了第 05 至 08 个分块，第 6 帧携带着 `TASK_STATE_COMPLETED` 与 `96 passed`。没有任何历史事件会重放，规范也没有定义游标。因此，先用快照里的产物替换你手里残缺的 `test-log.txt`，再把后续到达的帧追加上去。

快照只包含当前的 `status`，因此重连的客户端可能会错过部分状态更新 {{spec §3.7}}，这也再次说明结果应当放在产物中。

在任务完成后再次调用 `SubscribeToTask` 会失败，并以纯 JSON（而非流）返回 `UnsupportedOperationError`（`-32004`） {{spec §3.1.6}} {{sdk src/a2a/server/routes/jsonrpc_dispatcher.py}}。此时应停止重连，改用 `GetTask` 读取最终任务，正如 [GetTask 与 ListTasks](#s-get-task-and-list-tasks) 所示。

## HTTP+JSON 下的 subscribe HTTP 动词 {#s-streaming-and-subscribe-to-task-the-subscribe-verb-over-http-json}

HTTP+JSON 的路由是 `/tasks/{id}:subscribe`，而规范为它写出了两个 HTTP 动词。proto 将其绑定为 `GET` {{proto A2AService}}，而方法表和 URL 列表写着 `POST` {{spec §5.3}} {{spec §11.3.2}}（[冲突 D1](#s-ref-sources)）。2026-09-29，项目指导委员会在 [PR #2068](https://github.com/a2aproject/A2A/pull/2068) 中选择了与 proto 一致的 `GET`。该改动目前尚未发布、位于 `dev-1.1` 分支，而要求改为 `POST` 的 [PR #1891](https://github.com/a2aproject/A2A/pull/1891) 在 main 分支仍处于开启状态。各 SDK 分成了三种做法：

| SDK | 服务端接受 | 客户端发送 |
|---|---|---|
| a2a-python 1.2.2（Python 版） {{sdk src/a2a/server/routes/rest_routes.py}} | `GET` 与 `POST` | `POST` |
| a2a-go（Go 版） {{sdk-go a2asrv/rest.go at v2.6.0}} | `GET` 与 `POST` | `POST` |
| a2a-java（Java 版） {{sdk-java reference/rest/src/main/java/org/a2aproject/sdk/server/rest/quarkus/A2AServerRoutes.java at v1.4.0.Final}} | `POST` | `POST` |
| a2a-js（JS 版） {{sdk-js src/server/express/rest_handler.ts at v1.3.0}} | `GET` 与 `POST` | `POST` |
| a2a-dotnet（.NET 版） {{sdk-dotnet src/A2A.AspNetCore/A2AEndpointRouteBuilderExtensions.cs at v1.0.0-preview2}} | `POST` | `POST` |
| a2a-rs（Rust 版） {{sdk-rust a2a-server/src/rest.rs at a2a-server-lf-v0.5.1}} | `GET` 与 `POST` | `GET` |

`POST` 可以打通全部六个服务端，而 `GET` 只能打通四个，因此客户端应像六个 SDK 中的五个那样发送 `POST`。服务端则应当同时接受这两种动词。

```takeaways
- 只有当最后一帧携带终态时才认定任务结束，绝不要仅凭流关闭就判定任务结束。
- 断线后调用 `SubscribeToTask`，并先依据其第一帧（`Task` 快照）重建本地副本。
- 当 `SubscribeToTask` 返回 `-32004` 时停止重连，改用 `GetTask` 读取结果。
- 向 `/tasks/{id}:subscribe` 发送 `POST`，因为有两个 SDK 服务端没有为 `GET` 注册路由。
```

Sources: 本节参考来源：spec §3.1.2, §3.1.6, §3.5.1, §3.5.2, §3.7, §5.3, §7.6.1, §9.4.2, §11.3.2, §11.7 (research/sources/specification.md); proto StreamResponse, SubscribeToTaskRequest, A2AService (research/sources/a2a.proto); docs whats-new-v1, streaming-and-async (research/sources/docs.md); a2aproject/A2A PR #2068 and PR #1891, checked 2026-10-06; sdk src/a2a/server/routes/jsonrpc_dispatcher.py, src/a2a/server/routes/rest_routes.py, src/a2a/client/transports/rest.py (a2a-python 1.2.2); sdk-go a2asrv/rest.go, a2aclient/rest.go (a2a-go v2.6.0); sdk-java reference/rest/src/main/java/org/a2aproject/sdk/server/rest/quarkus/A2AServerRoutes.java, client/transport/rest/src/main/java/org/a2aproject/sdk/client/transport/rest/RestTransport.java (a2a-java v1.4.0.Final); sdk-js src/server/express/rest_handler.ts, src/client/transports/rest_transport.ts (a2a-js v1.3.0); sdk-dotnet src/A2A.AspNetCore/A2AEndpointRouteBuilderExtensions.cs, src/A2A/Client/A2AHttpJsonClient.cs (a2a-dotnet v1.0.0-preview2); sdk-rust a2a-server/src/rest.rs, a2a-client/src/rest.rs (a2a-rs a2a-server-lf-v0.5.1); capture/out/14-resubscribe.http, 14-resubscribe.events.json
