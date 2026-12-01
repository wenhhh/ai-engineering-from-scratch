---
id: mcp
title: 模型上下文协议（MCP）
code: MC
subtitle: 基于 stdio 与 Streamable HTTP 构建、调用并运行无状态的 MCP 2026-07-28 服务端。
hue: 160
sources: phases/13-tools-and-protocols/06-mcp-fundamentals, phases/13-tools-and-protocols/07-building-an-mcp-server, phases/13-tools-and-protocols/08-building-an-mcp-client, phases/13-tools-and-protocols/09-mcp-transports, phases/13-tools-and-protocols/12-mcp-roots-and-elicitation, phases/13-tools-and-protocols/16-mcp-security-oauth-2-1, phases/13-tools-and-protocols/29-mcp-reliability-cancellation-and-flow-control
source_hash: be3ef5a6572dc9b7
---

## 常用任务
type: task-table
from: phases/13-tools-and-protocols/07-building-an-mcp-server/docs/en.md, phases/13-tools-and-protocols/07-building-an-mcp-server/code/main.py, phases/13-tools-and-protocols/08-building-an-mcp-client/code/main.py, phases/13-tools-and-protocols/09-mcp-transports/docs/en.md, phases/13-tools-and-protocols/09-mcp-transports/code/main.py

| 任务 | 代码 |
|---|---|
| 通过 stdio 启动服务 | `python3 main.py` |
| 运行 stdio 演示 | `python3 main.py --demo` |
| 启动 Streamable HTTP 服务 | `python3 main.py --serve` |
| 探测 HTTP 服务端 | `python3 main.py --probe` |
| 发现服务端能力 | `make_request(1, "server/discover")` |
| 列出可用工具 | `make_request(2, "tools/list")` |
| 调用指定工具 | `make_request(5, "tools/call", {"name": "<tool>", "arguments": <args>})` |
| 添加遗留协议节点 | `client.add_server("<name>", <transport>, allow_legacy=True)` |

## 定义并执行工具
type: annotated-code
lang: python
from: phases/13-tools-and-protocols/07-building-an-mcp-server/code/main.py

```python
TOOLS = [{
    "name": "notes_search",                    # 暴露给模型可见的工具名
    "description": "Search note titles and bodies by keyword.",
    "inputSchema": {"type": "object",          # 工具参数的 JSON Schema
        "properties": {"query": {"type": "string"}},
        "required": ["query"]},
    "annotations": {"readOnlyHint": True},     # 仅作提示，不代表强约束
}]
def handle_tools_call(params):
    executor = TOOL_EXECUTORS.get(params.get("name"))
    if executor is None:                       # 遇到未知工具名
        return complete({"content": [...], "isError": True})
    content = executor(params.get("arguments", {}))
    return complete({"content": content, "isError": False})
```

## 经 HTTP 发起一次 tools/call
type: annotated-code
lang: text
from: phases/13-tools-and-protocols/09-mcp-transports/docs/en.md, phases/13-tools-and-protocols/06-mcp-fundamentals/docs/en.md

```text
POST /mcp                                  # 每个 POST 请求仅承载一条消息
Accept: application/json, text/event-stream
MCP-Protocol-Version: 2026-07-28           # 必须等于请求体中 _meta 的版本号
Mcp-Method: tools/call                     # 必须等于 JSON-RPC 的 method
Mcp-Name: notes_search                     # 必须等于 params.name
{"jsonrpc": "2.0", "id": 7, "method": "tools/call",
 "params": {"name": "notes_search", "arguments": {"query": "MCP"},
  "_meta": {
   "io.modelcontextprotocol/protocolVersion": "2026-07-28",
   "io.modelcontextprotocol/clientCapabilities": {}}}}
```

## 整体架构
type: architecture
from: phases/13-tools-and-protocols/08-building-an-mcp-client/docs/en.md, phases/13-tools-and-protocols/08-building-an-mcp-client/code/main.py, phases/13-tools-and-protocols/07-building-an-mcp-server/code/main.py, phases/13-tools-and-protocols/09-mcp-transports/docs/en.md, phases/13-tools-and-protocols/16-mcp-security-oauth-2-1/docs/en.md

```arch
node | host | 1,1 | 智能体宿主 | 合并工具目录
node | client | 2,1 | MultiServerClient | 每个服务端一个 Peer
node | stdio | 3,1 | stdio | 每行一条 JSON
node | server | 4,1 | MCP 服务端 | dispatch, HANDLERS
node | authz | 2,2 | 授权服务器 | 签发访问令牌
node | http | 3,2 | Streamable HTTP | POST /mcp
node | prims | 4,2 | 核心原语 | tools, resources, prompts
edge | host | client | 路由
edge | client | stdio | 子进程
edge | client | authz | 令牌
edge | client | http | POST
edge | stdio | server | stdin
edge | http | server | /mcp
edge | server | prims | 处理器
```

## 发现、列出与调用流程
type: flow
from: phases/13-tools-and-protocols/06-mcp-fundamentals/docs/en.md, phases/13-tools-and-protocols/07-building-an-mcp-server/code/main.py, phases/13-tools-and-protocols/07-building-an-mcp-server/docs/en.md

1. **Client**: 发送 `server/discover`，在 `params._meta` 中携带协议版本与客户端能力。
2. **Server**: 返回 `supportedVersions` 与 `capabilities`；不建立有状态会话。
3. **Client**: 发送 `tools/list`，收到排序后的工具列表以及 `ttlMs` 和 `cacheScope`。
4. **Client**: 携带 `name`、`arguments` 与新的请求 `id` 发送 `tools/call`。
5. **Server**: `validate_request()` 校验 `params._meta`；版本不匹配返回 `-32022`。
6. **Server**: `dispatch()` 按 `method` 路由至 `handle_tools_call()`。
7. **Server**: 返回 `resultType` 为 complete 的结果，包含 `content` 与 `isError`。

## 核心方法
type: command-table
from: phases/13-tools-and-protocols/06-mcp-fundamentals/docs/en.md, phases/13-tools-and-protocols/09-mcp-transports/docs/en.md, phases/13-tools-and-protocols/29-mcp-reliability-cancellation-and-flow-control/docs/en.md

| 方法 | 作用 |
|---|---|
| `server/discover` | 返回支持的版本、能力、指令与服务端身份信息 |
| `tools/list` | 列出工具清单，支持结果缓存 |
| `tools/call` | 执行指定工具，返回内容块数组 |
| `resources/list` | 列出按 URI 寻址的资源，支持缓存 |
| `resources/read` | 按 URI 读取单个资源内容 |
| `prompts/list`, `prompts/get` | 列出并渲染提示词模板 |
| `subscriptions/listen` | 用于接收变更事件的长连接 POST 流 |
| `notifications/cancelled` | 在 stdio 上取消在途请求，无响应返回 |

## 核心概念
type: concepts
from: phases/13-tools-and-protocols/06-mcp-fundamentals/docs/en.md, phases/13-tools-and-protocols/07-building-an-mcp-server/docs/en.md, phases/13-tools-and-protocols/09-mcp-transports/docs/en.md

- **无状态内核**: 每个请求自身携带解释该请求所需的全部元数据。
- **请求元数据**: 协议版本与客户端能力为必填项；推荐附带 `clientInfo`。
- **完整结果**: 每次成功执行均将 `resultType` 设为 complete。
- **可缓存结果**: 列表、读取与发现响应均附带 `ttlMs` 和 `cacheScope`。
- **工具注解**: `readOnlyHint`、`destructiveHint` 仅作客户端提示，服务端仍须强制校验权限。
- **stdio**: 由客户端拉起的子进程；JSON 走 stdout，诊断日志走 stderr。
- **Streamable HTTP**: 统一挂载于单个 `/mcp` 端点，每条消息对应一次新 POST 请求。
- **遗留时代协议**: 在 `2025-11-25` 及之前版本中，采用 `initialize` 加 `notifications/initialized` 握手。

## 默认值
type: defaults
from: phases/13-tools-and-protocols/07-building-an-mcp-server/code/main.py, phases/13-tools-and-protocols/08-building-an-mcp-client/code/main.py, phases/13-tools-and-protocols/09-mcp-transports/code/main.py

| 设置 | 默认值 | 说明 |
|---|---|---|
| `PROTOCOL_VERSION` | 2026-07-28 | 本系列课程采用的现代协议修订版 |
| `server/discover` ttl | 3_600_000 | 毫秒，`cacheScope` 为 public |
| `tools/list` ttl | 60_000 | 毫秒，`cacheScope` 为 public |
| `resources/read` ttl | 5_000 | 毫秒，`cacheScope` 为 private |
| `cache_scope` | private | `complete()` 的默认缓存作用域 |
| HTTP 端口 | 8017 | `--serve` 默认绑定 `127.0.0.1` |
| `MAX_REQUEST_BYTES` | 1_048_576 | HTTP 请求体字节上限 |
| `legacy_probe_timeout_ms` | 1_000 | 单次 `initialize` 探测的超时时限 |

## 故障排查
type: troubleshooting
from: phases/13-tools-and-protocols/06-mcp-fundamentals/docs/en.md, phases/13-tools-and-protocols/07-building-an-mcp-server/docs/en.md, phases/13-tools-and-protocols/08-building-an-mcp-client/docs/en.md, phases/13-tools-and-protocols/09-mcp-transports/docs/en.md, phases/13-tools-and-protocols/16-mcp-security-oauth-2-1/docs/en.md

| 现象 | 原因 | 修复方法 |
|---|---|---|
| `-32022` | 服务端不支持所请求的协议版本 | 从 `data.supported` 择优后用新 id 重试 |
| `-32602` | 请求缺少必备元数据 | 确保每次请求都写入完整 `_meta` |
| HTTP 400 `-32020` | HTTP 请求头与请求体字段不一致 | 使请求头中的版本、方法与工具名与请求体严格一致 |
| POST 请求返回 HTTP 403 | `Origin` 不在允许名单内 | 将精确匹配的 Origin 加入白名单 |
| HTTP 405 | 对 `/mcp` 发起了 GET 或 DELETE 请求 | 统一用 POST，订阅事件改用 `subscriptions/listen` |
| stdio 客户端解析 JSON 失败 | 日志误打印到了 stdout | 将全部诊断日志输出到 stderr |
| HTTP 401 | 令牌无效、过期或受众（audience）不匹配 | 为当前资源重新获取正确受众的令牌 |
| 403 `insufficient_scope` | 调用该工具需要更高权限作用域 | 根据质询返回的 scope 申请增量授权 |

## 术语表
type: glossary
from: phases/13-tools-and-protocols/06-mcp-fundamentals/docs/en.md, phases/13-tools-and-protocols/09-mcp-transports/docs/en.md, phases/13-tools-and-protocols/12-mcp-roots-and-elicitation/docs/en.md, phases/13-tools-and-protocols/16-mcp-security-oauth-2-1/docs/en.md

- **JSON-RPC 2.0**: 每条 MCP 请求、响应与通知的外层信封协议。
- **SSE**: `text/event-stream` 响应格式，先流式发送通知，最后发送终态响应。
- **MRTR**: 多轮往返请求（Multi Round-Trip Request），服务端返回 `input_required`，客户端携带新请求重试。
- **PKCE**: 校验器与 S256 质询码机制，防止授权码在传输中被截获滥用。
- **CIMD**: 以自身 HTTPS 元数据文档 URL 直接作为客户端 ID 的注册机制。
- **DCR**: 已弃用的动态客户端注册（Dynamic Client Registration），仅保留用于兼容旧系统。
- **RFC 9728**: 受保护资源元数据规范，用于声明对应的授权服务器地址。

## 常见问答
type: qa
from: phases/13-tools-and-protocols/07-building-an-mcp-server/docs/en.md, phases/13-tools-and-protocols/08-building-an-mcp-client/docs/en.md, phases/13-tools-and-protocols/16-mcp-security-oauth-2-1/docs/en.md, phases/13-tools-and-protocols/29-mcp-reliability-cancellation-and-flow-control/docs/en.md, phases/13-tools-and-protocols/06-mcp-fundamentals/docs/en.md

- **工具执行报错与协议错误如何区分？** 请求合法但工具自身失败时返回 `isError: true`；请求格式或协议不合法时返回 JSON-RPC 错误。
- **服务端可以反向调用客户端吗？** 不行。服务端只能返回 `input_required`，等待客户端用新 id 发起下一轮重试。
- **如何取消在途请求？** stdio 发送 `notifications/cancelled` 通知；HTTP 直接关闭当前响应流即可。
- **stdio 传输需要接入 OAuth 吗？** 不需要。OAuth 授权仅适用于 HTTP 等网络传输层。
- **什么时候才应该发送 `initialize`？** 仅对白名单中允许降级的遗留节点发送，默认情况下绝不发送。

## 实用建议
type: tips
from: phases/13-tools-and-protocols/06-mcp-fundamentals/docs/en.md, phases/13-tools-and-protocols/08-building-an-mcp-client/docs/en.md, phases/13-tools-and-protocols/09-mcp-transports/docs/en.md, phases/13-tools-and-protocols/16-mcp-security-oauth-2-1/docs/en.md

- 对列表项保持确定性排序，稳定的顺序才能生成稳定的缓存键与模型上下文。
- 本地服务端绑定到 `127.0.0.1`；Origin 校验只防跨站请求，不能替代身份认证。
- 严格做 Origin 精确字符串匹配，前缀匹配会放行攻击者构造的后缀域名。
- 持有者令牌（Bearer token）必须放在 `Authorization` 请求头中，切勿拼入 URL。
- 需要跨轮保存状态时返回显式状态句柄；粘性路由在故障切换时会直接失效。
- 遇到工具重名冲突时应添加前缀或直接拒绝合并，绝不要静默覆盖。
