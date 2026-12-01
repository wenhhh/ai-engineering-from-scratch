# 错误对照

> 每个 A2A 错误都有一个 JSON-RPC 错误码、一个 HTTP 状态码、一个 gRPC 状态码和一个 `ErrorInfo` 原因字段；在 HTTP 上，正是该原因字段用来区分其中的七种错误。

九种 A2A 错误的错误码取自 §5.4 的规范性映射表 {{spec §5.4}}。每种错误还对应一个 `ErrorInfo` 原因：去掉 `Error` 后缀并转为大写蛇形命名的错误名，例如 `TASK_NOT_FOUND`。规范仅明确拼写出了这一项和 `TASK_NOT_CANCELABLE`，参考 SDK 使用了同样的九个字符串 {{spec §11.6}} {{sdk src/a2a/utils/errors.py}}。

| 错误 | JSON-RPC | HTTP | gRPC |
|---|---|---|---|
| TaskNotFoundError | -32001 | 404 | NOT_FOUND |
| TaskNotCancelableError | -32002 | 400 | FAILED_PRECONDITION |
| PushNotificationNotSupportedError | -32003 | 400 | FAILED_PRECONDITION |
| UnsupportedOperationError | -32004 | 400 | FAILED_PRECONDITION |
| ContentTypeNotSupportedError | -32005 | 400 | INVALID_ARGUMENT |
| InvalidAgentResponseError | -32006 | 500 | INTERNAL |
| ExtendedAgentCardNotConfiguredError | -32007 | 400 | FAILED_PRECONDITION |
| ExtensionSupportRequiredError | -32008 | 400 | FAILED_PRECONDITION |
| VersionNotSupportedError | -32009 | 400 | FAILED_PRECONDITION |
| JSONParseError | -32700 | 无 | 无 |
| InvalidRequestError | -32600 | 无 | 无 |
| MethodNotFoundError | -32601 | 无 | 无 |
| InvalidParamsError | -32602 | 400 | INVALID_ARGUMENT |
| InternalError | -32603 | 500 或 503 | INTERNAL 或 UNAVAILABLE |
| 认证错误 | 自定义 | 401 | UNAUTHENTICATED |
| 授权错误 | 自定义 | 403 | PERMISSION_DENIED |

最后七行没有专属的 A2A 错误码。其中五项是标准 JSON-RPC 错误，其错误消息分别为 `Invalid JSON payload`、`Request payload validation error`、`Method not found`、`Invalid parameters` 和 `Internal error` {{spec §9.5}}。§3.3.2 为其中两项以及认证、授权错误给出了 HTTP 和 gRPC 状态码示例 {{spec §3.3.2}}。JSON-RPC 为 A2A 错误保留了 `-32001` 到 `-32099` 区间，目前仅分配了 `-32001` 到 `-32009`。

官方测试套件 a2a-tck（`1.0.0.alpha2` 标签）维护着自己的一份映射表，在六处与 §5.4 存在分歧。它预期 `TaskNotCancelableError` 返回 HTTP `409`、`ContentTypeNotSupportedError` 返回 `415`、`InvalidAgentResponseError` 返回 `502`；同时预期 `UnsupportedOperationError`、`PushNotificationNotSupportedError` 和 `VersionNotSupportedError` 返回 gRPC `UNIMPLEMENTED`。遵循 §5.4 的服务端在这些用例上会失败，而 a2a-java 在 `UnsupportedOperationError` 上与 TCK 一致。[一致性测试](#s-conformance-testing)说明了如何运行该测试套件。

[按绑定分类的操作](#s-ref-operations-by-binding)列出了每个操作会抛出的 A2A 错误，没有任何操作列出 `InvalidAgentResponseError` {{spec §3.3.2}}。`UnsupportedOperationError` 覆盖了终态任务、流式关闭以及扩展名片关闭三种情况，因此需要读取其消息与元数据 {{spec §3.1.1}} {{spec §3.3.4}}。当客户端无权访问某个资源时，服务端不得泄露该资源是否存在 {{spec §3.3.2}}，因此对调用方无权访问的任务请统一返回 `TaskNotFoundError`。

每个错误都携带错误码、消息和可选的 details，每条详情均带有 `@type` 键 {{spec §3.3.2}}。JSON-RPC 将它们放在 `error.code`、`error.message` 和 `error.data` 中，规范未固定其 HTTP 状态码 {{spec §9.5}}，而套件和 SDK 都返回 `200 OK` {{sdk src/a2a/server/routes/jsonrpc_dispatcher.py}}。gRPC 绑定发送 `google.rpc.Status`，HTTP+JSON 则在 `error` 对象中发送其 JSON 形式。对于 A2A 错误，两者都包含一个带有 `reason` 且 `domain` 为 `a2a-protocol.org` 的 `ErrorInfo` {{spec §10.6}} {{spec §11.6}}。[错误](#s-errors)给出了这两种绑定的具体报文示例。

Sources: 本节参考来源：spec §3.1.1 to §3.1.11, §3.3.2, §3.3.4, §5.4, §9.5, §10.6, §11.6 (research/sources/specification.md); research/brief-spec.md sections 7.1 to 7.5 and 12.1; sdk src/a2a/utils/errors.py and src/a2a/server/routes/jsonrpc_dispatcher.py at v1.2.2; a2a-tck tck/requirements/base.py and tests/compatibility/http_json/test_http_status.py at tag 1.0.0.alpha2 (research/conformance-tools.md); capture/out/10-cancel.http, 11-errors.http, 16-rest-binding.http
