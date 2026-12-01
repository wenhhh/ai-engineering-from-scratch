# gRPC

> gRPC 绑定即 proto 定义本身：包 `lf.a2a.v1` 中 `A2AService` 的十一个 RPC，通过带 TLS 的 HTTP/2 传输，并在元数据（metadata）中携带服务参数。

规划器读取了三张名片，只发现了 `JSONRPC` 和 `HTTP+JSON` 接口，因此 `19-planner.http` 中没有任何调用使用 gRPC。本套件仅使用标准库，而标准库不包含 gRPC，所以本手册的捕获记录中未展示 gRPC 调用。参考 SDK 的示例智能体列出了第三个接口：位于纯主机和端口上的 `protocol_binding='GRPC'` {{sdk samples/hello_world_agent.py}}。

读完本节后，你可以看懂 `GRPC` 接口声明、通过生成的存根（stub）调用 `A2AService`，并读懂其错误与流式响应。

## 服务定义 {#s-grpc-the-service}

该绑定有四项要求：“基于带 TLS 的 HTTP/2 的 gRPC”、`specification/a2a.proto` 中的规范性定义、“Protocol Buffers 第 3 版”以及 `A2AService` 服务 {{spec §10.1}}。该文件声明了 `package lf.a2a.v1`，因此完整服务名为 `lf.a2a.v1.A2AService` {{proto A2AService}}。它的十一个 RPC 采用与 JSON-RPC 方法相同的 PascalCase 名称，[按绑定分类的操作](#s-ref-operations-by-binding)列出了所有方法及其消息类型。

其中两个 RPC 返回 `stream StreamResponse`：`SendStreamingMessage` 和 `SubscribeToTask` {{proto A2AService}} {{spec §10.7}}。其余九个均为一元调用（unary），且没有客户端流式调用。每个 RPC 还带有定义其 HTTP+JSON 路由的 `google.api.http` 注解，如 [HTTP+JSON](#s-http-json) 所示：

```listing
title: proto 中定义的流式发送接口
source: research/sources/a2a.proto
lang: text
note: 完整的 RPC 及其 HTTP 注解。additional_bindings 块用于定义租户路由。
---
  // Sends a streaming message to an agent, allowing for real-time interaction and status updates.
  // Streaming version of `SendMessage`
  rpc SendStreamingMessage(SendMessageRequest) returns (stream StreamResponse) {
    option (google.api.http) = {
      post: "/message:stream"
      body: "*"
      additional_bindings: {
        post: "/{tenant}/message:stream"
        body: "*"
      }
    };
  }
```

名片通过将 `protocolBinding` 设为 `GRPC` 来命名此绑定 {{proto AgentInterface}}。在当前版本标签下，proto 要求所有接口都使用绝对 HTTPS URL，而 gRPC 客户端实际连接的是主机与端口（[冲突 D34](#s-ref-sources)）。[AgentCard 字段](#s-agentcard-fields)中也指出了同一处差异。[PR #1997](https://github.com/a2aproject/A2A/pull/1997) 已在 main 分支将该注释修改为 `hostname:port` 形式，这是排入 1.0.2 版本（尚未发布）的唯一改动。

## 元数据、错误与流 {#s-grpc-metadata-errors-and-streams}

两个服务参数必须作为 gRPC 元数据（metadata）传输 {{spec §10.2}}。gRPC 会将元数据键名转为小写，因此键名为 `a2a-version` 和 `a2a-extensions`。服务端应当从元数据中校验必需的服务参数，例如 `A2A-Version` {{spec §10.2}}。§10.2 的示例发送了旧版示例值 `0.3` 作为 `a2a-version` {{spec §10.2}}，因此 1.0 客户端应发送 `1.0`，详见 [A2A-Version 与 A2A-Extensions](#s-version-and-extension-headers)。

错误表现为包含 `status.code`、`status.message` 和 `status.details` 的 `google.rpc.Status` {{spec §10.6}}。对于 A2A 错误，details 中必须包含一条 `google.rpc.ErrorInfo` 消息 {{spec §10.6}}。其 `reason` 为去掉 `Error` 后缀并转为大写蛇形命名（upper snake case）的错误名称，例如 `TASK_NOT_FOUND`，其 `domain` 为 `a2a-protocol.org` {{spec §10.6}}。[错误](#s-errors)中的表格列出了每个错误对应的状态码，其中 `FAILED_PRECONDITION` 覆盖了九个错误中的六个，因此务必读取 reason。

流是一个服务端流式 RPC，每条消息都是一个 `StreamResponse`，其中包含 `task`、`message`、`status_update` 或 `artifact_update` 之一 {{spec §10.7}} {{proto StreamResponse}}。当 RPC 以其状态码完成时流即结束，Go 服务端在事件序列结束时返回 `OK` {{sdk-go a2agrpc/v1/handler.go at v2.6.0}}。[图](#fig-grpc-call)展示了从请求到流结束的一次完整流式调用。

```figure
id: fig-grpc-call
kind: sequence
title: 一次基于 gRPC 的 SendStreamingMessage 调用
claim: 一次 RPC 携带元数据发送请求，服务端持续流式返回 StreamResponse 消息直到任务结束，最后由 RPC 状态码关闭流。
caption: 从上到下阅读。客户端发送一条在元数据中包含 a2a-version 的 SendMessageRequest，每次回复均为一个 StreamResponse 载荷。由于套件没有 gRPC 捕获记录，此处使用 proto 中的字段名称且未展示具体值。源自 research/sources/a2a.proto。
```

## SDK 支持情况 {#s-grpc-sdk-support}

| SDK | gRPC 服务端 | gRPC 客户端 | 启用方式 |
|---|---|---|---|
| a2a-python 1.2.2 | `GrpcHandler` {{sdk src/a2a/server/request_handlers/grpc_handler.py}} | `GrpcTransport` {{sdk src/a2a/client/transports/grpc.py}} | 执行 `pip install a2a-sdk[grpc]`，将处理器注册为 servicer，并在客户端工厂中列出 `GRPC` {{sdk src/a2a/client/client_factory.py}} |
| a2a-js 1.3.0 | `grpcService`，仅限 Node {{sdk-js src/server/grpc/grpc_service.ts at v1.3.0}} | `GrpcTransport` | 添加默认工厂省略的 `GrpcTransportFactory` {{sdk-js src/client/factory.ts at v1.3.0}} |
| a2a-go 2.6.0 | `a2agrpc/v1.NewHandler` {{sdk-go a2agrpc/v1/handler.go at v2.6.0}} | `a2agrpc/v1.WithGRPCTransport` | 添加默认客户端省略的传输选项 {{sdk-go a2aclient/factory.go at v2.6.0}} |
| a2a-java 1.4.0.Final | `transport/grpc` 与 Quarkus `reference/grpc` 服务端 | `client/transport/grpc` | 添加相应的 Maven 模块 {{sdk-java README.md at v1.4.0.Final}} |
| a2a-dotnet 1.0.0-preview2 | 无，仅有名称常量 {{sdk-dotnet src/A2A/Client/ProtocolBindingNames.cs at v1.0.0-preview2}} | 无 | `A2A.Grpc.AspNetCore` 与 `A2A.Grpc` 仅存在于 main 分支，尚未发布 |
| a2a-rs, a2a-grpc 0.3.9 | `a2a-grpc` crate 中的 `GrpcHandler` | 同一 crate 中的 `GrpcTransport` | 需自行注册，因为客户端工厂仅列出 JSON-RPC 与 HTTP+JSON {{sdk-rust a2a-client/src/factory.rs at a2a-server-lf-v0.5.1}} |

各服务端在版本检查上存在差异：Python、Go 和 Rust 的 gRPC 服务端从不读取 `a2a-version`，如 [A2A-Version 与 A2A-Extensions](#s-version-and-extension-headers) 的表格所示。

目前项目中存在一个自定义绑定 SLIMRPC：基于 SLIM 而非 HTTP/2 传输 Protocol Buffers RPC。名片将其命名为 `https://a2a-protocol.org/bindings/experimental-slimrpc/v1`，而[其代码仓库](https://github.com/a2aproject/experimental-cpb-slimrpc)将其标注为实验性质。自定义绑定应使用 URI 作为标识符 {{spec §5.8}}，项目指南给出了编写自定义绑定的规则 {{docs custom-protocol-bindings}}。

```takeaways
- 基于 `specification/a2a.proto` 中的 `lf.a2a.v1` 包生成存根，并保持其 RPC 名称不变。
- 每次调用都使用小写元数据键名发送 `a2a-version` 和 `a2a-extensions`。
- 从 `status.details` 中读取 `ErrorInfo.reason`，因为 `FAILED_PRECONDITION` 覆盖了六个 A2A 错误。
- 在 JS、Go 和 Rust 的客户端工厂中自行注册 gRPC 传输层。
```

Sources: 本节参考来源：spec §5.8, §10, §10.1, §10.2, §10.6, §10.7 (research/sources/specification.md); proto A2AService, AgentInterface, StreamResponse (research/sources/a2a.proto); docs custom-protocol-bindings (research/sources/docs.md); sdk samples/hello_world_agent.py, src/a2a/server/request_handlers/grpc_handler.py, src/a2a/client/transports/grpc.py, src/a2a/client/client_factory.py (a2a-python 1.2.2); sdk-go a2agrpc/v1/handler.go, a2aclient/factory.go at v2.6.0; sdk-js src/server/grpc/grpc_service.ts, src/client/factory.ts at v1.3.0; sdk-java README.md at v1.4.0.Final; sdk-dotnet src/A2A/Client/ProtocolBindingNames.cs at v1.0.0-preview2; sdk-rust a2a-client/src/factory.rs at a2a-server-lf-v0.5.1; capture/out/01-agent-cards.http, 19-planner.http; capture/README.md
