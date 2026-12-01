---
id: mcp-client-transports
title: MCP 客户端与传输层
code: MP
subtitle: 通过 stdio 与 Streamable HTTP 探测、合并并路由 MCP 2026-07-28 节点。重试 MRTR 轮次并封装 JSON-RPC 帧。
hue: 190
sources: phases/11-llm-engineering/14-model-context-protocol, phases/13-tools-and-protocols/08-building-an-mcp-client, phases/13-tools-and-protocols/09-mcp-transports, phases/13-tools-and-protocols/11-mcp-sampling, phases/19-capstone-projects/22-jsonrpc-stdio-transport, projects/mcp-at-scale
source_hash: 03fcfe385f02a8fd
---

## 多服务端客户端
type: architecture
from: phases/13-tools-and-protocols/08-building-an-mcp-client/docs/en.md, phases/13-tools-and-protocols/08-building-an-mcp-client/code/main.py

```arch
node | host | 1,1 | 宿主 | 模型与 UI | client
node | client | 2,1 | MultiServerClient | 每服务端一个 Peer | process
node | reg | 2,2 | 注册表 | 规范名映射 Peer | store
node | notes | 3,1 | notes | 现代节点 | process
node | files | 3,2 | files | 现代节点 | process
node | archive | 3,3 | archive | 遗留, allow_legacy=True | process
edge | host | client | 规范名
edge | client | reg | 查找
edge | client | notes | 每次附带 _meta
edge | client | files | 每次附带 _meta
edge | client | archive | 一次 initialize 探测
```

## stdio 协议代际探测
type: flow
from: phases/13-tools-and-protocols/08-building-an-mcp-client/docs/en.md

1. **Client**: 在其他一切请求前先行发送 `server/discover`。
2. **Result**: 判定为现代服务端，择优选用双方支持的最高版本。
3. **-32022**: 判定为现代服务端，从 `data.supported` 中择优并换新 id 重试。
4. **-32020, -32021**: 判定为现代服务端，修正请求格式后重发，不走 `initialize`。
5. **超时、连接关闭或未知错误**: 结果不明确，按故障安全原则（fail closed）中止。
6. **Allowlisted peer**: 在超时限制内发送一次 `initialize`，校验 `protocolVersion`、`capabilities` 与 `serverInfo`。
7. **代际缓存**: 在当前传输通道生命周期内缓存探测出的协议代际。

## 代码中的客户端任务
type: task-table
span: 2
from: phases/13-tools-and-protocols/08-building-an-mcp-client/code/main.py, phases/13-tools-and-protocols/08-building-an-mcp-client/docs/en.md, phases/13-tools-and-protocols/09-mcp-transports/code/main.py, phases/19-capstone-projects/22-jsonrpc-stdio-transport/code/main.py

| 任务 | 代码 |
|---|---|
| 注册现代协议节点 | `client.add_server("notes", notes)` |
| 允许一次遗留协议探测 | `client.add_server("archive", archive, allow_legacy=True)` |
| 按名称顺序探测全部节点 | `client.connect_all()` |
| 列出全部存活节点的工具 | `client.discover_tools()` |
| 拒绝重复的工具名 | `client.merge(policy="reject")` |
| 按规范名称发起调用 | `client.call("notes/search", {})` |
| 将请求体字段镜像到请求头 | `http_headers_for(message)` |
| 持续服务 JSON-RPC 行直到 EOF | `serve(handler, StdioTransport(stdin, stdout))` |

## 运行各课演示
type: command-table
from: phases/11-llm-engineering/14-model-context-protocol/docs/en.md, phases/13-tools-and-protocols/08-building-an-mcp-client/docs/en.md, phases/13-tools-and-protocols/09-mcp-transports/docs/en.md, phases/13-tools-and-protocols/09-mcp-transports/code/main.py, phases/13-tools-and-protocols/11-mcp-sampling/docs/en.md, phases/19-capstone-projects/22-jsonrpc-stdio-transport/code/main.py

| 命令 | 作用 |
|---|---|
| `python3 code/main.py` | 11.14：以 `2026-07-28` 发现 `demo-server` |
| `python3 main.py` | 13.08（于 `code/`）：连接节点、合并工具并调用 |
| `python3 main.py --probe` | 13.09：在空闲端口执行 HTTP 探测 |
| `python3 main.py --serve` | 13.09：在 `http://127.0.0.1:8017/mcp` 启动服务 |
| `python3 main.py` | 13.11（于 `code/`）：请求 id 序列 `[1, 2, 3]` |
| `python3 code/main.py` | 19.22：BytesIO 演示，打印 `server_responses` |
| `python3 -m unittest discover tests -v` | 在 `code/` 目录下运行全部单元测试 |

## 为每个现代请求盖章元数据
type: annotated-code
lang: python
from: phases/13-tools-and-protocols/08-building-an-mcp-client/code/main.py

```python
def modern_request(request_id, method, params, version, capabilities=None):
    body_params = dict(params or {})
    body_params["_meta"] = request_meta(version, capabilities)  # 每次调用重新生成
    return {"jsonrpc": "2.0", "id": request_id, "method": method, "params": body_params}
VERSION_KEY = "io.modelcontextprotocol/protocolVersion"          # 必填元数据字段
CAPABILITIES_KEY = "io.modelcontextprotocol/clientCapabilities"  # 必填元数据字段
CLIENT_INFO_KEY = "io.modelcontextprotocol/clientInfo"           # 客户端身份标识
RECOGNIZED_MODERN_ERRORS = {-32020, -32021, -32022}              # 遇到后绝不降级
```

## stdio 与 Streamable HTTP 对比
type: comparison
from: phases/13-tools-and-protocols/09-mcp-transports/docs/en.md, phases/11-llm-engineering/14-model-context-protocol/docs/en.md

| 维度 | stdio | Streamable HTTP |
|---|---|---|
| 适用场景 | 客户端拉起的子进程 | 独立网络服务 |
| 消息分帧 | 每行一条 UTF-8 JSON-RPC 消息 | 每次 POST 承载一条 JSON-RPC 消息 |
| 版本上下文 | `params._meta` | `params._meta` 加镜像 HTTP 请求头 |
| 响应方式 | stdout 输出单行 JSON | 普通 JSON 或请求作用域 SSE 流 |
| 通知消息 | 无响应行输出 | `202 Accepted` 且无响应体 |
| 诊断输出 | 仅写入 stderr | HTTP 状态码加 JSON-RPC 错误体 |
| 变更事件 | 进程重启后重新打开 | `subscriptions/listen` 长连接 POST 流 |
| 安全约束 | 遇到 stdin EOF 即退出 | 校验 `Origin` 并绑定 `127.0.0.1` |

## 采样的 MRTR 多轮流程
type: flow
from: phases/13-tools-and-protocols/11-mcp-sampling/docs/en.md, phases/13-tools-and-protocols/11-mcp-sampling/code/main.py

1. **Client**: 调用 `tools/call`，并在能力声明中附带 `sampling`。
2. **Server**: 返回 `input_required`、`inputRequests` 与 `requestState`。
3. **Client**: 校验策略与权限后，向本地托管模型发起采样请求。
4. **Client**: 保持相同方法与参数不变，更换新 id 并携带 `inputResponses` 与原样 `requestState` 重试。
5. **Server**: 校验 HMAC 签名、主体身份、参数摘要及状态过期时间。
6. **Server**: 最后一轮返回 `resultType: "complete"`。

## 课程代码默认值
type: defaults
from: phases/13-tools-and-protocols/08-building-an-mcp-client/code/main.py, phases/13-tools-and-protocols/09-mcp-transports/code/main.py, phases/13-tools-and-protocols/11-mcp-sampling/code/main.py

| 设置 | 默认值 | 说明 |
|---|---|---|
| `discovery_timeout_ms` | 1_000 | 必须为正数 |
| `legacy_probe_timeout_ms` | 1_000 | 透传给底层传输适配器 |
| `merge` 策略 | prefix-on-collision | 或设为 `reject` |
| 发现 `ttl_ms` | 3_600_000 | 默认 `cache_scope="public"` |
| `MAX_REQUEST_BYTES` | 1_048_576 | 超限请求体返回 `-32700` |
| `READ_TIMEOUT_SECONDS` | 5.0 | 读取请求体时的 Socket 超时 |
| `maxTokens` | 400 | 每次嵌入式采样请求的 token 上限 |
| `requestState` 有效期 | 300 | 自首次调用起的秒数 |

## 状态码与错误码排查
type: troubleshooting
from: phases/13-tools-and-protocols/09-mcp-transports/docs/en.md, phases/13-tools-and-protocols/09-mcp-transports/code/main.py, phases/11-llm-engineering/14-model-context-protocol/docs/en.md, phases/13-tools-and-protocols/11-mcp-sampling/docs/en.md, phases/19-capstone-projects/22-jsonrpc-stdio-transport/docs/en.md

| 现象 | 原因 | 修复方法 |
|---|---|---|
| HTTP 400、`-32020` | 请求头缺失或与请求体不一致 | 基于最终序列化请求体生成请求头 |
| HTTP 400、`-32022` | 所请求协议版本不被支持 | 从 `supported` 列表选一个值后重试 |
| `-32021` | 客户端缺少必需能力声明 | 读取 `data.requiredCapabilities` 补全 |
| `-32602` | 缺少 `_meta` 或 `requestState` 无效 | 补全 `_meta` 并原样回传状态句柄 |
| HTTP 403 | `Origin` 不在允许名单内 | 使用精确的 Origin 字符串匹配 |
| HTTP 404、`-32601` | 未知的现代协议方法 | 切勿将其误判为遗留服务端证据 |
| HTTP 405 | 对 `/mcp` 发起了 GET 或 DELETE | 改用 POST，并经 `subscriptions/listen` 收事件 |
| `-32700`，id 为 null | stdio 某一行出现损坏 JSON | 记录错误后继续读取下一行循环 |

## 常见问题
type: qa
from: phases/13-tools-and-protocols/08-building-an-mcp-client/docs/en.md, phases/13-tools-and-protocols/09-mcp-transports/docs/en.md, phases/13-tools-and-protocols/11-mcp-sampling/docs/en.md

- **-32601 能证明对方是遗留服务端吗？** 不能。它只允许白名单中的节点获得一次遗留探测机会。
- **SSE 流断开后可以断点续传吗？** 不能。协议忽略 `Last-Event-ID`，请换新 id 发送新请求。
- **多轮工作流状态应该保存在哪里？** 保存在服务端签发的不透明句柄中，由客户端作为参数回传。
- **服务端能主动反向调用客户端吗？** 不能。服务端返回 `input_required` 后由客户端发起新请求重试。
- **modelPreferences 的权重之和必须等于 1 吗？** 不必。各项偏好只是彼此独立的提示权重。

## 实战项目：MCP 工具发现工作台
type: command-table
span: 2
from: projects/mcp-at-scale/README.md, projects/mcp-at-scale/API.md, projects/mcp-at-scale/project.json, projects/mcp-at-scale/solution

| 命令 | 作用 |
|---|---|
| `python3 scripts/project_test.py mcp-at-scale --all --path <dir> --strict` | 运行评测器；先用 `--init <dir>` 初始化模板 |
| `python3 cli.py samples/inventory.json --query "pods count" --max-chars 500` | 在字符预算内选出最匹配的 Tool Schema |
| `python3 cli.py /absolute/inventory.json --serve` | 启动带 `catalog_search` 的 stdio 服务端 |
| 检查项 | initialize 之前报错 -32002；每页 32 个工具；共 8 页 250 个工具名 |

## 实用建议
type: tips
from: phases/13-tools-and-protocols/08-building-an-mcp-client/docs/en.md, phases/13-tools-and-protocols/09-mcp-transports/docs/en.md, phases/13-tools-and-protocols/11-mcp-sampling/docs/en.md

- 发送前务必检查最终序列化后的请求头与请求体是否一致。
- 若 `Mcp-Name` 含非 ASCII 字符，编码为 `=?base64?{Base64EncodedValue}?=`。
- 为 MRTR 轮次设置上限，并严格校验每次采样返回的响应内容。
- 监听流意外断开时，重新发起 `subscriptions/listen` 并重新拉取状态。
- 在 stdio 传输模式下，所有诊断日志一律输出到 stderr。
