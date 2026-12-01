# 错误

> 九种 A2A 错误映射到三种绑定中，由于它们的状态码会发生碰撞，真正用来区分它们的是 details 中的 `ErrorInfo` 原因字段。

规划器分别通过两种 JSON 绑定向 `test-runner` 查询一个不存在的任务 ID。JSON-RPC 返回 `HTTP/1.1 200 OK` 与错误码 `-32001`，而 HTTP+JSON 返回 `HTTP/1.1 404 Not Found`。两者都携带相同的 `ErrorInfo`，其原因为 `TASK_NOT_FOUND`，如[图](#fig-task-not-found)所示。

读完本节后，你可以看懂任意绑定中的错误、识别其背后的 A2A 错误类型，并决定下一步操作。

```figure
id: fig-task-not-found
kind: comparison
title: 两种 JSON 绑定中的 TaskNotFoundError
claim: 同一个 TaskNotFoundError 在 JSON-RPC 中表现为带错误码 -32001 的 HTTP 200，而在 HTTP+JSON 中表现为 HTTP 404，但两者携带相同的 ErrorInfo。
caption: 左侧为错误捕获记录中通过 JSON-RPC 调用 GetTask 的结果，右侧为 HTTP+JSON 捕获记录中的同一次查询。底部方框为两个响应共同携带的详情。ID 已缩短至 8 个字符。
```

## 指明错误的详情字段 {#s-errors-the-detail-that-names-the-error}

规范定义了九种 A2A 错误，并将每一种都映射到所有绑定中 {{spec §3.3.2}} {{spec §5.4}}。JSON-RPC 将它们编号为 `-32001` 到 `-32009` {{spec §9.5}}，HTTP 对其中七种返回 `400`，gRPC 对其中六种返回 `FAILED_PRECONDITION`，详见[错误对照表](#s-ref-errors)。

每个错误都包含一个错误码、一条消息以及可选的 `details`，每条详情在 `@type` 中指明自身类型 {{spec §3.3.2}}。对于 A2A 错误，起决定性作用的详情是一个 `google.rpc.ErrorInfo`：

```rule
label: 指明错误的详情字段
source: spec §11.6
---
对于 A2A 错误，实现必须在 `details` 数组中放入一个 `google.rpc.ErrorInfo` 对象。
```

其 `reason` 为去掉 `Error` 后缀并转为大写蛇形命名的错误名称，例如 `TASK_NOT_FOUND`，其 `domain` 为 `a2a-protocol.org` {{spec §11.6}}。gRPC 绑定带有相同的 MUST 要求 {{spec §10.6}}，而 JSON-RPC 仅要求 SHOULD {{spec §9.5}}。`metadata` 字段是自由格式的：套件会填充它，而参考 SDK 将其留空，如套件 README 所列。

## JSON-RPC 错误随 HTTP 200 返回 {#s-errors-json-rpc-errors-arrive-with-http-200}

JSON-RPC 错误是一个带有 HTTP `200` 的普通响应。原本存放 `result` 的位置由 `error` 成员取代，内含 `code`、`message` 和 `data` {{spec §9.5}}。五个标准 JSON-RPC 错误码 `-32700` 以及 `-32600` 到 `-32603` 保持原有含义 {{spec §9.5}}。

参数校验错误携带另一种详情类型——指明出错字段的 `google.rpc.BadRequest`：

```listing
title: 缺少 messageId 的消息被拒绝并返回 BadRequest 详情
source: capture/out/11-errors.http
lang: http
note: 请求已截取至缺少 messageId 的消息起始处。
---
    "message": {
      "role": "ROLE_USER",
…
HTTP/1.1 200 OK
Content-Type: application/json

{
  "jsonrpc": "2.0",
  "id": 4,
  "error": {
    "code": -32602,
    "message": "Invalid parameters",
    "data": [
      {
        "@type": "type.googleapis.com/google.rpc.BadRequest",
        "fieldViolations": [
          {
            "field": "message.messageId",
            "description": "messageId is required"
```

切勿基于错误消息文本做匹配：面对同一情况，参考 SDK 返回的是 "Validation failed"，并将字段命名为 `message.message_id` {{sdk src/a2a/utils/proto_utils.py}}。

认证可能在 JSON-RPC 运行之前就失败，如规范示例中的 HTTP `401` {{spec §3.3.2}}，因此应先读取 HTTP 状态码，详见[安全方案](#s-security-schemes-and-in-task-authorization)。

## HTTP+JSON 错误采用 google.rpc.Status {#s-errors-http-json-errors-are-google-rpc-status}

HTTP+JSON 错误使用 HTTP 状态码搭配 JSON 形式的 `google.rpc.Status` {{spec §11.6}}。其 `error` 对象在 `code` 中重复 HTTP 状态码，在 `status` 中标明 gRPC 状态名，并附上 `message` 和 `details`：

```listing
title: 通过 HTTP+JSON 取消已完成任务时的错误
source: capture/out/16-rest-binding.http
lang: http
note: 请求头和请求体已省略。在 JSON-RPC 中该错误码为 -32002，见 10-cancel.http。
---
POST /a2a/rest/tasks/bbfb9ea5-50ea-4441-b991-2a8ba0d6f3f3:cancel HTTP/1.1
…
HTTP/1.1 400 Bad Request
Content-Type: application/a2a+json

{
  "error": {
    "code": 400,
    "status": "FAILED_PRECONDITION",
    "message": "Task cannot be canceled",
    "details": [
      {
        "@type": "type.googleapis.com/google.rpc.ErrorInfo",
        "reason": "TASK_NOT_CANCELABLE",
        "domain": "a2a-protocol.org",
        "metadata": {
          "taskId": "bbfb9ea5-50ea-4441-b991-2a8ba0d6f3f3",
          "state": "TASK_STATE_COMPLETED"
```

规范中的两个示例仍展示了较旧的 RFC 9457 风格的 `application/problem+json` 响应体 {{spec §6.4}} {{spec §6.5}}（[冲突 D13](#s-ref-sources)）。[PR #1641](https://github.com/a2aproject/A2A/pull/1641) 和 [PR #1689](https://github.com/a2aproject/A2A/pull/1689) 旨在替换这些示例，但目前均未合并。迁移指南给出的类型是 `application/json` {{docs whats-new-v1}}，而 §11.6 展示的是 `application/a2a+json`。各个 SDK 实际发送了这三种类型中的不同选项，并且都以 HTTP `200` 返回 JSON-RPC 错误：

| SDK | JSON-RPC 错误类型 | HTTP+JSON 错误类型 |
|---|---|---|
| a2a-python 1.2.2 | `application/json` {{sdk src/a2a/server/routes/jsonrpc_dispatcher.py}} | `application/json` {{sdk src/a2a/utils/error_handlers.py}} |
| a2a-go | `application/json` {{sdk-go a2asrv/jsonrpc.go at v2.6.0}} | `application/json` {{sdk-go a2asrv/rest.go at v2.6.0}} |
| a2a-java | `application/json` {{sdk-java reference/jsonrpc/src/main/java/org/a2aproject/sdk/server/apps/quarkus/A2AServerRoutes.java at v1.4.0.Final}} | `application/json` {{sdk-java transport/rest/src/main/java/org/a2aproject/sdk/transport/rest/handler/RestHandler.java at v1.4.0.Final}} |
| a2a-js | `application/json` {{sdk-js src/server/express/json_rpc_handler.ts at v1.3.0}} | `application/a2a+json` {{sdk-js src/server/express/rest_handler.ts at v1.3.0}} |
| a2a-dotnet | `application/json` {{sdk-dotnet src/A2A.AspNetCore/JsonRpcResponseResult.cs at v1.0.0-preview2}} | `application/problem+json`，一种 problem-details 响应体 {{sdk-dotnet src/A2A.AspNetCore/A2AHttpProcessor.cs at v1.0.0-preview2}} |
| a2a-rs | `application/json` {{sdk-rust a2a-server/src/jsonrpc.rs at a2a-server-lf-v0.5.1}} | `application/problem+json` {{sdk-rust a2a-server/src/rest.rs at a2a-server-lf-v0.5.1}} |

发送时请使用 `application/a2a+json`，读取时请同时兼容这三种类型。无论响应头声明什么类型，都按 `google.rpc.Status` 解析响应体。唯一的例外是当前版本的 a2a-dotnet，它的 problem-details 响应体不携带 `ErrorInfo`。gRPC 绑定则将相同的三个部分放入 `status.code`、`status.message` 和 `status.details` 中 {{spec §10.6}}。

## 哪些错误应当重试 {#s-errors-what-to-retry}

`UnsupportedOperationError` 用同一个错误码 `-32004` 和同一个原因 `UNSUPPORTED_OPERATION` 涵盖了三种问题 {{spec §3.3.4}} {{spec §3.1.1}} {{spec §3.1.6}}。可能是名片未开启 `streaming` 或扩展名片，也可能是任务已进入终态，如 `10-cancel.http` 所示。只有 `message` 和 `metadata` 能区分这些情况，而规范并未固定它们的格式。因此当任务操作收到 `-32004` 时，请先用 `GetTask` 读取任务再做决定。

大多数 A2A 错误描述的是请求或任务本身的问题，因此原样重发相同字节只会得到相同答复：

- `-32603`、HTTP `500` 或 `503`，或连接断开：采用退避策略重试，并遵守 `Retry-After` {{spec §3.3.2}}。
- HTTP `401`：获取新凭据后再重试。
- `-32600`、`-32602`、`-32005`、`-32009` 及其 `400` 形式：先修正请求再重新发送。
- `-32001`：停止，因为 ID 错误、已被清理或对你不可见 {{spec §3.3.2}}。
- `-32002`，或终态任务上的 `-32004`：启动一个新任务，如 [CancelTask 与终态](#s-cancel-task-and-terminal-states)所示。
- `-32003`、`-32007`，或能力检查触发的 `-32004`：重新读取名片。

重试 `SendMessage` 可能会创建第二个任务，因为通过 `messageId` 去重是可选能力 {{spec §3.3.1}}。即便如此仍应发送相同的 `messageId`，详见 [Message](#s-message)。

```takeaways
- 先读取 HTTP 状态码，再解析 JSON-RPC 的 `error` 成员或 `google.rpc.Status` 响应体。
- 根据 `ErrorInfo` 的 `reason` 做判断，切勿只凭状态码或消息文本判断。
- 仅对传输层和系统错误执行带退避的重试。
- 重试发送请求时保持相同的 `messageId`。
```

Sources: 本节参考来源：spec §3.1.1, §3.1.6, §3.3.1, §3.3.2, §3.3.4, §5.4, §6.4, §6.5, §9.5, §10.6, §11.6 (research/sources/specification.md); docs whats-new-v1 (research/sources/docs.md); a2aproject/A2A PR #1641 and PR #1689, checked 2026-10-06; sdk src/a2a/utils/proto_utils.py, src/a2a/utils/error_handlers.py, src/a2a/server/routes/jsonrpc_dispatcher.py (a2a-python 1.2.2); sdk-go a2asrv/jsonrpc.go, a2asrv/rest.go (a2a-go v2.6.0); sdk-java reference/jsonrpc/src/main/java/org/a2aproject/sdk/server/apps/quarkus/A2AServerRoutes.java, transport/rest/src/main/java/org/a2aproject/sdk/transport/rest/handler/RestHandler.java (a2a-java v1.4.0.Final); sdk-js src/server/express/json_rpc_handler.ts, src/server/express/rest_handler.ts (a2a-js v1.3.0); sdk-dotnet src/A2A.AspNetCore/JsonRpcResponseResult.cs, src/A2A.AspNetCore/A2AHttpProcessor.cs (a2a-dotnet v1.0.0-preview2); sdk-rust a2a-server/src/jsonrpc.rs, a2a-server/src/rest.rs (a2a-rs a2a-server-lf-v0.5.1); capture/out/11-errors.http, 16-rest-binding.http, 10-cancel.http, 14-resubscribe.http; capture/README.md
