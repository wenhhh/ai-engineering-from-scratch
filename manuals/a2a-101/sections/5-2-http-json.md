# HTTP+JSON

> HTTP+JSON 通过 proto 中的 `google.api.http` 注解以 HTTP 动词和路径标识每个操作，并将请求与响应消息作为纯 JSON 体发送。

规划器通过 `test-runner` 的第二个接口——使用 `HTTP+JSON` 绑定的 `http://localhost:41241/a2a/rest`——重复了它的第一次测试运行。在 `16-rest-binding.http` 中作答的是同一个智能体和任务存储，与 `03-blocking-task.http` 相比，只有传输信封不同。

学完本节后，你将能够把任意操作映射到它的路由、设置正确的内容类型，并在名片要求时传入 `tenant`。

## 来自 proto 的路由 {#s-http-json-routes-from-the-proto}

`A2AService` 的每个 rpc 都带有一条包含 HTTP 动词和路径模板的 `option (google.api.http)` {{proto A2AService}}，第 11.3 节也列出了同样的路由 {{spec §11.3}}。带请求体的操作采用带有 `body: "*"` 的 `POST`：`/message:send`、`/message:stream`、`/tasks/{id}:cancel` 和 `/tasks/{task_id}/pushNotificationConfigs`。读取类操作使用 `GET`，删除配置使用 `DELETE`。[按绑定划分的操作](#s-ref-operations-by-binding) 列出了全部十一条路由及其消息类型。

对于订阅操作，proto 写的是 `get: "/tasks/{id=*}:subscribe"` {{proto A2AService}}，而第 5.3 节和第 11.3.2 节写的是 `POST /tasks/{id}:subscribe` {{spec §5.3}} {{spec §11.3.2}}（[冲突 D1](#s-ref-sources)）。参考 SDK 的服务端同时接受这两个动词，而它的客户端发送 `POST` {{sdk src/a2a/server/routes/rest_routes.py}} {{sdk src/a2a/client/transports/rest.py}}。Java 和 .NET 服务端则只接受 `POST` {{sdk-java reference/rest/src/main/java/org/a2aproject/sdk/server/rest/quarkus/A2AServerRoutes.java at v1.4.0.Final}} {{sdk-dotnet src/A2A.AspNetCore/A2AEndpointRouteBuilderExtensions.cs at v1.0.0-preview2}}。因此服务端应当同时接受两者，客户端则发送 `POST`。

```listing
title: HTTP+JSON 下的 SendMessage，不带任何信封
source: capture/out/16-rest-binding.http
lang: http
note: Host 与两个请求/响应体的其余部分已截去。在 JSON-RPC 下，相同的回复位于 03-blocking-task.http 的 result 字段中。
---
POST /a2a/rest/message:send HTTP/1.1
A2A-Version: 1.0
Content-Type: application/a2a+json

{
  "message": {
    "messageId": "48f165d5-7b00-47f4-b81e-f86f5c8cc1ab",
    "role": "ROLE_USER",
…
HTTP/1.1 200 OK
Content-Type: application/a2a+json

{
  "task": {
    "id": "bbfb9ea5-50ea-4441-b991-2a8ba0d6f3f3",
    "contextId": "41c0d462-fed8-4f6b-8569-6c9afe9497c3",
…
```

## 查询参数与内容类型 {#s-http-json-query-parameters-and-content-types}

`GET` 和 `DELETE` 不带请求体，因此它们的请求字段以 camelCase 形式作为路径参数或查询参数传递 {{spec §11.5}}。`GetTask` 将任务 `id` 放在路径中，把 `historyLength` 放在查询参数中。`ListTasks` 接收 `contextId`、`status`、`pageSize`、`pageToken`、`historyLength`、`statusTimestampAfter` 和 `includeArtifacts` {{proto ListTasksRequest}} {{spec §11.5}}。嵌套对象无法放进查询字符串，因此这类请求必须使用 `POST` {{spec §11.5}}。[图](#fig-two-json-bindings) 将这两个操作与它们的 JSON-RPC 形式放在一起对比。

```figure
id: fig-two-json-bindings
kind: comparison
title: 两种 JSON 绑定下的 SendMessage 与 GetTask
claim: JSON-RPC 将所有操作 POST 到同一个 URL 并在请求体中指明方法，HTTP+JSON 通过动词与路径指明操作，而 gRPC 直接调用 rpc。
caption: 每一行代表一个操作，顶部标出其在 a2a.proto 中的 rpc 定义行。粗体标出每种绑定在何处指明操作名，斜体类型名代表填充该位置的消息。左侧为阻塞任务和轮询捕获，右侧为 HTTP+JSON 捕获。ID 缩短为 8 个字符。
```

请求和响应应当使用 `application/a2a+json` {{spec §11.1}}，套件在每个请求和响应体上都使用了它。参考 SDK 返回错误时使用 `application/json` {{sdk src/a2a/utils/error_handlers.py}}，而 Java 和 Go 服务端对所有响应体都同样使用该类型 {{sdk-java transport/rest/src/main/java/org/a2aproject/sdk/transport/rest/handler/RestHandler.java at v1.4.0.Final}} {{sdk-go a2asrv/rest.go at v2.6.0}}。因此发送时请用 `application/a2a+json`，读取时同时兼容这两种类型。

## 流与错误 {#s-http-json-streams-and-errors}

流与 JSON-RPC 中一样是 `text/event-stream` 响应 {{spec §11.7}}。区别在于每条 `data:` 行只包含 `StreamResponse` 本身，没有任何外层信封。套件没有录制该绑定下的流，因此请参考 [流式与订阅](#s-streaming-and-subscribe-to-task) 中的 JSON-RPC 流帧。

错误使用 HTTP 状态码，并在 `error` 对象中返回 `google.rpc.Status` 的 JSON 形式 {{spec §11.6}}。捕获记录中的第 3 和第 4 次交互展示了两个错误，[错误](#s-errors) 会具体解读其响应体。

## tenant 字段 {#s-http-json-the-tenant-field}

**租户（Tenant）：** 接口上的可选不透明字符串，用于将请求路由到单个智能体 {{proto AgentInterface}}，或者在多个智能体共享同一个端点时路由到其中一个租户。从 `SendMessageRequest` 到 `GetExtendedAgentCardRequest`，全部十个请求消息都带有相同的 `tenant` 字段 {{proto SendMessageRequest}} {{proto GetExtendedAgentCardRequest}}。客户端将名片中的值复制到每次请求中，若该条目未设置 `tenant`，则必须省略该字段 {{spec §8.3.2}}。协议未规定该值的格式，套件名片也均未设置。

在 HTTP+JSON 下，该值也可以在路径中传输。每个 rpc 都有第二种带有 `/{tenant}` 前缀的 `google.api.http` 形式，例如 `post: "/{tenant}/message:send"` {{proto A2AService}}。只有 proto 列出了这些带前缀的路由，第 5.3、11.3 和 11.5 节只展示了不带前缀的普通路由 {{spec §11.3}}。在 JSON-RPC 中该值是 `params.tenant`，在 gRPC 中它是请求消息字段。迁移指南将其描述为内置在 gRPC 请求中的租户隔离（tenant scoping） {{docs whats-new-v1}}，这低估了它的实际适用范围。

项目指南为同一主机上托管多个智能体的场景列出了三种路由键：URL 前缀、凭据以及 `tenant` 字段 {{docs multi-tenancy}}。一个部署可以同时使用其中多种方式 {{docs multi-tenancy}}。

当所选接口设置了租户时，参考 SDK 的客户端会用 `TenantTransportDecorator` 包装传输层 {{sdk src/a2a/client/client_factory.py}} {{sdk src/a2a/client/transports/tenant_decorator.py}}。它的 HTTP+JSON 传输将该值放入路径前缀 {{sdk src/a2a/client/transports/rest.py}}。它的服务端则在 `/{tenant}` 下重新挂载每一条路由，将该值复制到调用上下文中，但从不将其与名片做比对 {{sdk src/a2a/server/routes/rest_routes.py}} {{sdk src/a2a/server/routes/rest_dispatcher.py}}。智能体直接读取 `RequestContext.tenant` 并自行决定其含义 {{sdk src/a2a/server/agent_execution/context.py}}。

```takeaways
- 根据 proto 的 `google.api.http` 注解构建每条路由，并在 `:subscribe` 上同时接受 `GET` 和 `POST`。
- 发送时使用 `application/a2a+json`，读取时同时兼容 `application/json`。
- 将 `GET` 或 `DELETE` 的字段以 camelCase 形式放入路径或查询字符串。
- 将接口的 `tenant` 复制到每次请求中；若名片未设置，则省略该字段。
```

Sources: 本节参考来源：spec §5.3, §8.3.2, §11.1, §11.3, §11.3.2, §11.5, §11.6, §11.7 (research/sources/specification.md); proto A2AService, AgentInterface, SendMessageRequest, GetTaskRequest, ListTasksRequest, GetExtendedAgentCardRequest (research/sources/a2a.proto); docs multi-tenancy, whats-new-v1 (research/sources/docs.md); sdk src/a2a/server/routes/rest_routes.py, src/a2a/server/routes/rest_dispatcher.py, src/a2a/server/agent_execution/context.py, src/a2a/client/client_factory.py, src/a2a/client/transports/tenant_decorator.py, src/a2a/client/transports/rest.py, src/a2a/utils/error_handlers.py (a2a-python 1.2.2); sdk-java reference/rest/src/main/java/org/a2aproject/sdk/server/rest/quarkus/A2AServerRoutes.java, transport/rest/src/main/java/org/a2aproject/sdk/transport/rest/handler/RestHandler.java at v1.4.0.Final; sdk-dotnet src/A2A.AspNetCore/A2AEndpointRouteBuilderExtensions.cs at v1.0.0-preview2; sdk-go a2asrv/rest.go at v2.6.0; capture/out/16-rest-binding.http, 03-blocking-task.http, 04-polling.http; capture/a2a_ref.py
