# 逐请求追踪一个任务

> 一次流式运行的 test-runner 任务按顺序展示了协议的每一个环节：从读取名片开始，直到服务端关闭流为止。

你的规划器希望在提交 `9f3c2e1` 上运行 `payments-api` 的单元测试，并希望在测试运行期间实时看到日志增长。它已经持有 `test-runner` 的名片，其中能力字段包含 `"streaming": true`，于是它使用 `SendStreamingMessage` 发送请求。

本节逐帧追踪这次运行，素材取自[流式捕获文件](manuals/a2a-101/capture/out/05-streaming.http)，[图](#fig-one-streamed-task) 展示了完整过程。学完本节后，你将能够读懂任何任务流，并指出每一帧在已存储任务中修改了什么。

```figure
id: fig-one-streamed-task
kind: sequence
title: 从读取名片到关闭连接的完整流式任务
claim: 流式任务以任务对象本身开场，通过状态帧和产物帧汇报进展，并在到达终态后由服务端关闭流而结束。
caption: 从上到下阅读。未编号的行发生在建流之前，每个编号行对应一个数据帧，编号与流式捕获文件一致。右侧时间戳来自套件时钟，任务 ID 缩短为 8 个字符。
```

## 第一帧之前 {#s-one-task-request-by-request-before-the-first-frame}

除非名片将 `capabilities.streaming` 设为 `true`，否则智能体必须以 `UnsupportedOperationError` 拒绝 `SendStreamingMessage` {{spec §3.3.4}}，正如[发现与 supportedInterfaces](#s-discovery-and-supported-interfaces) 所解释的那样。请求本身非常简短：

```listing
title: 打开流式传输的请求
source: capture/out/05-streaming.http
lang: http
note: JSON-RPC 信封的首行及末尾闭合括号已截去。
---
POST /a2a/jsonrpc HTTP/1.1
Host: localhost:41241
Content-Type: application/json
A2A-Version: 1.0
Accept: text/event-stream
…
  "method": "SendStreamingMessage",
  "params": {
    "message": {
      "messageId": "5bc8fbbc-bde5-4099-8164-d8399f767c45",
      "role": "ROLE_USER",
      "parts": [
        {
          "text": "Run the unit tests for payments-api at commit 9f3c2e1"
        }
      ]
…
```

客户端自己生成了 `messageId`，并且没有发送 `taskId` 和 `contextId`，因此智能体创建了这两个 ID。响应头是 `HTTP/1.1 200 OK`，`Content-Type: text/event-stream`。随后的每个事件都是一条 `data:` 行，其中包含一个完整的 JSON-RPC 响应，带有原请求的 `id`（值为 `1`） {{spec §9.4.2}}。

## 第 1 帧：任务出现 {#s-one-task-request-by-request-frame-1-the-task-appears}

任务流有固定的开场方式：流必须以 `Task` 对象作为开始 {{spec §3.1.2}}。这个任务此时已经处于 `TASK_STATE_SUBMITTED`：

```listing
title: 第 1 帧，新建的任务
source: capture/out/05-streaming.events.json
lang: json
note: JSON-RPC 信封、消息内容块以及末尾闭合括号已截去。
---
"task": {
  "id": "728ba084-97eb-422b-b94b-b0fe9153ce2c",
  "contextId": "c026046c-6890-4830-9618-8fffa35cb080",
  "status": {
    "state": "TASK_STATE_SUBMITTED",
    "timestamp": "2026-10-06T09:00:01.750Z"
  },
  "history": [
    {
      "messageId": "5bc8fbbc-bde5-4099-8164-d8399f767c45",
      "contextId": "c026046c-6890-4830-9618-8fffa35cb080",
      "taskId": "728ba084-97eb-422b-b94b-b0fe9153ce2c",
      "role": "ROLE_USER",
      …
```

服务端生成了任务 `728ba084` 和上下文 `c026046c`，并将两个 ID 写入它保存的规划器消息副本中。从这里开始，规划器将后续每一帧都与这两个 ID 进行匹配。套件填充了首个状态中可选的 `timestamp` {{proto TaskStatus}}，而 SDK 会省略该字段，正如[套件 README](manuals/a2a-101/capture/README.md) 所列出的那样。

## 第 2 帧：工作开始 {#s-one-task-request-by-request-frame-2-the-work-starts}

第 2 帧是一个 `statusUpdate`，将任务推进到 `TASK_STATE_WORKING`，状态消息为 "Checking out 9f3c2e1 and starting the suite"。每个状态事件都会指明所属任务和上下文，因为 `taskId`、`contextId` 和 `status` 全部都是 REQUIRED 字段 {{proto TaskStatusUpdateEvent}}。

## 第 3 至 8 帧：结果分片到达 {#s-one-task-request-by-request-frames-3-to-8-the-results-arrive-in-pieces}

接下来的六帧是 `artifactUpdate` 事件，该类型没有时间戳字段 {{proto TaskArtifactUpdateEvent}}。第 3 至第 7 帧构建同一个产物 `test-log`，每次传输一行日志：

- 第 3 帧携带 `artifactId` 为 `test-log`、`name` 为 `test-log.txt` 以及第一个内容块。它没有设置 `append`，因此用于开启该产物。
- 第 4、5、6 帧重复了 `artifactId`，省略了 `name`，并设置了 `append: true`。
- 第 7 帧同时设置了 `append: true` 和 `lastChunk: true`，表示日志传输完毕。
- 第 8 帧在单个分块中启动了第二个产物 `summary`：一个媒体类型为 `application/json` 的数据块，并带有 `lastChunk: true`。

一个 `lastChunk` 只结束当前这一个产物，别无他意：第 8 帧自带该标志，而任务仍在继续运行。[Artifact 与分块](#s-artifact-and-chunks) 展示了客户端如何拼接分块，以及规范在哪些地方留有空白。

## 第 9 帧与连接关闭 {#s-one-task-request-by-request-frame-9-and-the-close}

第 9 帧是最后一个 `statusUpdate`。它在 `09:00:02.250Z` 将任务推进至 `TASK_STATE_COMPLETED`，状态消息为 "1 failed, 11 passed"。尽管有一个测试失败了，任务依然正常完成，因为测试失败属于执行结果的一部分。

随后服务端关闭连接，且没有任何帧专门宣告关闭，因为 1.0 版本移除了 `final` 标志 {{docs whats-new-v1}}。规范要求流必须在任务到达终态时关闭 {{spec §3.1.2}}。而在中断态时，规范关于流是否关闭存在自相矛盾（[冲突 D3](#s-ref-sources)）。[中断态](#s-input-required-and-auth-required) 说明了流何时会关闭，其中的[图](#fig-auth-required) 跟踪了一个保持开启的流。

## 流结束后的任务 {#s-one-task-request-by-request-the-task-after-the-stream}

连接关闭后，任务依然保留在存储中，客户端可以使用 `GetTask` 重新读取它。该操作用于在推送通知到达后或流结束后读取任务的最终状态 {{spec §3.1.3}}。[GetTask 与 ListTasks](#s-get-task-and-list-tasks) 详细介绍了它返回的内容。

```takeaways
- 从第一帧中获取任务 ID 和上下文 ID，并将后续每一帧与之匹配。
- 将 `lastChunk` 视为单个产物的结束，绝不能将其当作整个任务的结束。
- 在流关闭后，使用 `GetTask` 确认任务的最终状态。
```

Sources: 本节参考来源：spec §3.1.2, §3.1.3, §3.3.4, §9.4.2 (research/sources/specification.md); proto TaskStatus, TaskStatusUpdateEvent, TaskArtifactUpdateEvent (research/sources/a2a.proto); docs whats-new-v1 (research/sources/docs.md); capture/README.md, capture/a2a_ref.py; capture/out/01-agent-cards.http, 05-streaming.http, 05-streaming.events.json
