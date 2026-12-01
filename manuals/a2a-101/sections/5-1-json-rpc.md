# JSON-RPC

> JSON-RPC 将所有操作 POST 到同一个 URL，在 `method` 中写明操作名、在 `params` 中携带请求消息，并在 200 响应中返回响应消息或错误。

规划器在发送任何 diff 之前先向 `code-reviewer` 提了一个问题：「What languages can you review?」。名片在 `JSONRPC` 绑定下给出了 `http://localhost:41242/a2a/jsonrpc`，于是规划器向该 URL 发送了一次 POST。评审智能体直接回复了一条消息而未创建任务，完整记录保存在 `02-message-reply.http`。

学完本节后，你将能够把任意 A2A 调用编写为 JSON-RPC 请求，并看懂它的回复、流式帧以及错误响应。

## 信封结构 {#s-json-rpc-the-envelope}

**协议绑定（Protocol binding）：** 十一个操作在某一种传输方式上的具体形态，包括命名、路由、信封、请求头和错误格式。标准绑定共有三种：JSON-RPC {{spec §9}}、gRPC {{spec §10}} 和 HTTP+JSON {{spec §11}}，名片会在 `protocolBinding` 中指明每一种 {{proto AgentInterface}}。核心概念指南至今仍说所有请求和响应都使用 JSON-RPC 2.0 作为载荷格式 {{docs key-concepts}}——这其实只描述了三种绑定之一（[冲突 D27](#s-ref-sources)）。

JSON-RPC 请求是一个包含四个成员的 JSON 对象 {{spec §9.3}}：`jsonrpc` 固定为 `2.0`，`id` 由客户端选择，`method` 填写操作名，`params` 携带请求消息。方法名采用 PascalCase，与 gRPC 名称一致 {{spec §9.1}}，因此 `method` 填 `SendMessage` 或 `GetTask`，即 `A2AService` 的 rpc 名称 {{proto A2AService}}。第 9.3 节的模板仍然写着 0.3 风格的 `"method": "category/action"` {{spec §9.3}}，请直接从第 9.1 节或[按绑定划分的操作](#s-ref-operations-by-binding)复制名称（[冲突 D14](#s-ref-sources)）。套件对旧名称 `message/send` 返回 `-32601`，正如 `11-errors.http` 第 3 次交互所示。

响应会重复请求的 `id`，并将响应消息放在 `result` 中 {{spec §9.4.1}}。对于 `SendMessage`，该消息是一个包含 `task` 或 `message` 的 `SendMessageResponse` {{proto SendMessageResponse}}：

```listing
title: 通过 JSON-RPC 发送的提问及其直接回复
source: capture/out/02-message-reply.http
lang: http
note: Host、A2A-Version 请求头以及两条消息的 parts 已截去。[SendMessage](#s-send-message) 解释了何时会返回 message，何时会返回 task。
---
POST /a2a/jsonrpc HTTP/1.1
Content-Type: application/json
…
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "SendMessage",
  "params": {
    "message": {
      "messageId": "d95bafc8-f2a4-427b-9cf4-bb99f4bea973",
      "role": "ROLE_USER",
…
HTTP/1.1 200 OK
Content-Type: application/json

{
  "jsonrpc": "2.0",
  "id": 1,
  "result": {
    "message": {
      "messageId": "3b4b1206-4b6f-467f-b735-2d7e4f7f4bcd",
      "contextId": "dc423c62-d5f4-48e5-82c0-4963b9bc4334",
      "role": "ROLE_AGENT",
…
```

## 单一 URL，单一内容类型 {#s-json-rpc-one-url-one-content-type}

每次调用都是向所选接口的 URL 发起 POST，因为该绑定是建立在 HTTP 或 HTTPS 之上的 JSON-RPC 2.0 {{spec §9.1}}。路径中不包含操作名，套件在 `/a2a/jsonrpc` 上统一服务全部十一个操作。请求和响应都使用 `application/json` {{spec §9.1}}，而 HTTP+JSON 使用它自己的内容类型，正如 [HTTP+JSON](#s-http-json) 所解释的那样。

请求体之外的头部是两个服务参数 `A2A-Version` 和 `A2A-Extensions`，在该绑定下它们必须作为标准 HTTP 请求头传输 {{spec §9.2}}。[A2A-Version 与 A2A-Extensions](#s-version-and-extension-headers) 给出了它们的规则，以及各 SDK 在缺少它们时的表现。

## 作为 SSE 帧的流 {#s-json-rpc-streams-as-sse-frames}

`SendStreamingMessage` 和 `SubscribeToTask` 返回 `Content-Type: text/event-stream`，而不是单个 JSON 响应体 {{spec §9.4.2}}。每条 `data:` 行都是一个完整的 JSON-RPC 响应：带有与请求相同的 `id`，并在 `result` 中包含一个 `StreamResponse` {{spec §9.4.2}} {{proto StreamResponse}}。因此，同一套解析器可以同时读取单次回复和每一条流帧。

```listing
title: 流的前两帧，每一帧都是完整的 JSON-RPC 响应
source: capture/out/05-streaming.http
lang: sse
note: 请求体和每一帧的内部细节已截去。该文件包含全部九帧，而 05-streaming.events.json 打印了完整内容。
---
HTTP/1.1 200 OK
Content-Type: text/event-stream

data: {"jsonrpc": "2.0", "id": 1, "result": {"task": {"id": "728ba084-97eb-422b-b94b-b0fe9153ce2c", …

data: {"jsonrpc": "2.0", "id": 1, "result": {"statusUpdate": {"taskId": "728ba084-97eb-422b-b94b-b0fe9153ce2c", …
```

HTTP+JSON 帧只携带 `StreamResponse` 本身，而 gRPC 返回服务端流式 rpc，正如 [HTTP+JSON](#s-http-json) 和 [gRPC](#s-grpc) 所示。无论在哪个绑定下，流帧都承载相同的四种载荷并出于相同的原因结束，[流式与订阅](#s-streaming-and-subscribe-to-task) 详细介绍了这一点。

## 同一信封中的错误 {#s-json-rpc-errors-in-the-same-envelope}

失败的调用仍然是一个 JSON-RPC 响应：带有 `code`、`message` 和 `data` 的 `error` 成员取代了 `result` {{spec §9.5}}。规范没有为此设定 HTTP 状态码，套件和参考 SDK 都发送 `200` {{sdk src/a2a/server/routes/jsonrpc_dispatcher.py}}。A2A 专属错误占用 `-32001` 到 `-32009` 错误码，指明具体错误类型的详情位于 `data` 中。[错误](#s-errors) 逐一解读了每种绑定下的错误格式。

```takeaways
- 将所有操作 POST 到名片上的同一个 JSON-RPC URL，并在 `method` 中填入 PascalCase 名称。
- 发送 `Content-Type: application/json`，并从 `result` 中读取响应消息。
- 将每条 SSE `data:` 行解析为带有原请求 `id` 的完整 JSON-RPC 响应。
- 在读取 `result` 之前，先检查每条回复和每一帧是否包含 `error` 成员。
```

Sources: 本节参考来源：spec §9, §9.1, §9.2, §9.3, §9.4.1, §9.4.2, §9.5, §10, §11 (research/sources/specification.md); proto AgentInterface, A2AService, SendMessageResponse, StreamResponse (research/sources/a2a.proto); docs key-concepts (research/sources/docs.md); sdk src/a2a/server/routes/jsonrpc_dispatcher.py (a2a-python 1.2.2); capture/out/02-message-reply.http, 05-streaming.http, 05-streaming.events.json, 11-errors.http; capture/a2a_ref.py
