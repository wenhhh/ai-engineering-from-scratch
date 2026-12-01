# A2A-Version 与 A2A-Extensions

> 两个服务参数会作为 HTTP 请求头或 gRPC 元数据随每次请求发送；缺少 `A2A-Version` 意味着版本 0.3，而 1.0 智能体必须拒绝此类请求。

套件向 `test-runner` 发送了一条仅带 `Host` 和 `Content-Type` 请求头的 `SendMessage`，模拟忘记填写版本号的客户端。在 `11-errors.http` 的第 2 次交互中，该智能体返回 `-32009` 并将该请求报告为 `0.3 (no header)`。捕获记录中的其余所有请求都携带 `A2A-Version: 1.0`。

读完本节后，你可以在任意绑定中正确设置这两个请求头，并预测各 SDK 在缺少版本号时的行为。

## 服务参数 {#s-version-and-extension-headers-service-parameters}

**服务参数（Service parameter）：** 键值映射中的一个条目，用于携带适用于所有操作的上下文或参数。键是不区分大小写的字符串，值是区分大小写的字符串 {{spec §3.2.6}}。规范定义了两个参数 `A2A-Version` 和 `A2A-Extensions`，并保留 `a2a-` 前缀供自身使用 {{spec §3.2.6}}。各绑定分别规定了它们的传输方式：在 JSON-RPC 和 HTTP+JSON 中作为 HTTP 请求头 {{spec §9.2}} {{spec §11.2}}，在 gRPC 中作为元数据键 {{spec §10.2}}。自定义绑定必须写明其携带服务参数的方式 {{spec §12.3}}。

这两个请求头的 IANA 注册模板均引用了规范第 3.2.5 节 {{spec §14.2.1}} {{spec §14.2.2}}。但 3.2.5 节实际上是元数据小节，服务参数位于 §3.2.6（[冲突 D17](#s-ref-sources)）。[Issue #2305](https://github.com/a2aproject/A2A/issues/2305) 正在跟踪该问题，目前仍处于打开状态。

## A2A-Version {#s-version-and-extension-headers-a2a-version}

版本号格式为 `Major.Minor`（例如 `1.0`），请求、响应和 AgentCard 中均不应携带补丁号（patch number） {{spec §3.6}}。客户端必须在每次请求中发送 `A2A-Version` 请求头 {{spec §3.6.1}}，1.0 客户端应发送 `1.0`。服务端承担两项职责：按该版本的语义处理请求，并在接口不支持该版本时返回 `VersionNotSupportedError` {{spec §3.6.2}}。空值情况具有固定语义：智能体必须将空值视为版本 0.3 {{spec §3.6.2}}。因此，忘记携带该请求头的客户端在仍支持 0.3 的智能体上会得到 0.3 语义，而在不支持 0.3 的智能体上会收到如下错误：

```listing
title: 缺少 A2A-Version 请求头，被视为 0.3 并遭拒绝
source: capture/out/11-errors.http
lang: http
note: 请求体与错误详情已精简。该请求仅携带 Host 和 Content-Type，而套件仅支持 1.0。
---
POST /a2a/jsonrpc HTTP/1.1
Host: localhost:41241
Content-Type: application/json
…
HTTP/1.1 200 OK
Content-Type: application/json

{
  "jsonrpc": "2.0",
  "id": 2,
  "error": {
    "code": -32009,
    "message": "Protocol version not supported",
…
          "requested": "0.3 (no header)",
          "supported": "1.0"
```

`VersionNotSupportedError` 在 JSON-RPC 中为 `-32009`，在 HTTP+JSON 中为 `400`，在 gRPC 中为 `FAILED_PRECONDITION` 且原因为 `VERSION_NOT_SUPPORTED` {{spec §5.4}}，如[错误](#s-errors)所列。要发送的版本号来自名片：每个 `supportedInterfaces` 条目都会声明各自的 `protocolVersion`。同一个智能体可以在同一传输层上暴露多个不同版本的接口 {{spec §3.6.2}}，详见 [AgentCard 字段](#s-agentcard-fields)。

规范中的三个示例发送了 `A2A-Version: 0.3` {{spec §9.2}} {{spec §11.2}} {{spec §14.2.1}}，§10.2 的 gRPC 示例也作为元数据发送了相同的值 {{spec §10.2}}。切勿把示例中的值直接复制到 1.0 客户端中（[冲突 D39](#s-ref-sources)）。§3.6.1 还允许客户端将 `A2A-Version` 作为请求参数而非请求头发送 {{spec §3.6.1}}，但两种 JSON 绑定都明确要求使用请求头（[冲突 D31](#s-ref-sources)）。参考 SDK 只读取请求头 {{sdk src/a2a/utils/version_validator.py}}，而套件同时读取两者，因此请始终发送请求头。

## 各 SDK 在缺少请求头时的行为 {#s-version-and-extension-headers-what-each-sdk-does-without-the-header}

| 实现 | 缺少或空请求头 | 接受的值 | 检查位置 |
|---|---|---|---|
| 套件 `a2a_ref.py` | 作为 `0.3 (no header)` 拒绝 | 仅精确匹配 `1.0`，可来自请求头或查询参数 | JSON-RPC 与 HTTP+JSON |
| a2a-python 1.2.2 | 视作 `0.3` 后拒绝 | `1`、`1.0`、`1.0.0` 和 `1.5`，因为只要求主版本号为 1 {{sdk src/a2a/utils/version_validator.py}} | JSON-RPC 与 HTTP+JSON，从不检查 gRPC {{sdk src/a2a/server/request_handlers/grpc_handler.py}} |
| a2a-js 1.3.0 | 视作 `0.3`，除非名片列出否则拒绝 | 仅限名片为该绑定声明的字符串，因此 `1.0.0` 会被拒绝 {{sdk-js src/server/version.ts at v1.3.0}} | 全部三种绑定 |
| a2a-java 1.4.0.Final | 视作 `0.3` 后拒绝 | 相同主版本号且为 `major.minor` 形式，因此 `1` 会被拒绝 {{sdk-java server-common/src/main/java/org/a2aproject/sdk/server/version/A2AVersionValidator.java at v1.4.0.Final}} | 全部三种，但 gRPC 返回 `UNIMPLEMENTED` 而非 `FAILED_PRECONDITION` |
| a2a-go 2.6.0 | 接受 | 任意值，因为没有任何服务端代码读取该请求头 {{sdk-go a2a/svcparams.go at v2.6.0}} | 无检查 |
| a2a-dotnet 1.0.0-preview2 | 按 1.0 接受 | `1.0` 或 `0.3`，且将 `0.3` 按 1.0 处理 {{sdk-dotnet src/A2A.AspNetCore/A2AJsonRpcProcessor.cs at v1.0.0-preview2}} | 仅 JSON-RPC |
| a2a-rs, a2a-server 0.5.1 | 视作 `0.3` 后拒绝 | 主版本号为 1 {{sdk-rust a2a-server/src/jsonrpc.rs at a2a-server-lf-v0.5.1}} | 仅 JSON-RPC |

上述列表中的每个客户端在每次调用时都会发送 `1.0`，Python 和 JS 客户端在获取名片时也会发送它。因此请发送字面字符串 `1.0`，不要带补丁号，也不要依赖服务端来拦截缺少的请求头。

## A2A-Extensions {#s-version-and-extension-headers-a2a-extensions}

`A2A-Extensions` 是客户端希望在本次请求中启用的扩展 URI 逗号分隔列表 {{spec §3.2.6}}。它在两种 JSON 绑定中是单个请求头字段 {{spec §9.2}} {{spec §11.2}}，在 gRPC 中是单个元数据条目 {{spec §10.2}}。§4.6.1 也允许以 JSON-RPC 请求参数作为传递机制 {{spec §4.6.1}}，而 §9.2 要求使用请求头，因此请发送请求头（[冲突 D30](#s-ref-sources)）。参考 SDK 的 `with_a2a_extensions` 辅助函数在客户端用逗号拼接这些 URI {{sdk src/a2a/client/service_parameters.py}}，其服务端则将它们读入调用上下文 {{sdk src/a2a/server/routes/common.py}}。服务端如何处理它们、以 URI 为键的载荷以及 `ExtensionSupportRequiredError` 详见[扩展](#s-extensions)。

```takeaways
- 在每次请求中将 `A2A-Version: 1.0` 作为请求头或元数据发送，不要包含补丁号。
- 当你的服务仅支持 1.0 时，对缺少 `A2A-Version` 的请求返回 `VersionNotSupportedError`。
- 切勿依赖查询参数，也不要指望服务端必定会拒绝缺少版本号的请求。
- 将 `A2A-Extensions` 作为单个逗号分隔的请求头字段发送，切勿作为请求参数发送。
```

Sources: 本节参考来源：spec §3.2.6, §3.6, §3.6.1, §3.6.2, §4.6.1, §5.4, §9.2, §10.2, §11.2, §12.3, §14.2.1, §14.2.2 (research/sources/specification.md); sdk src/a2a/utils/version_validator.py, src/a2a/server/request_handlers/grpc_handler.py, src/a2a/client/service_parameters.py, src/a2a/server/routes/common.py (a2a-python 1.2.2); sdk-js src/server/version.ts at v1.3.0; sdk-java server-common/src/main/java/org/a2aproject/sdk/server/version/A2AVersionValidator.java at v1.4.0.Final; sdk-go a2a/svcparams.go at v2.6.0; sdk-dotnet src/A2A.AspNetCore/A2AJsonRpcProcessor.cs at v1.0.0-preview2; sdk-rust a2a-server/src/jsonrpc.rs at a2a-server-lf-v0.5.1; capture/out/11-errors.http, 01-agent-cards.http; capture/a2a_ref.py
