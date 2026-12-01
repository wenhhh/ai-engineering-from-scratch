---
id: mcp-server-build
title: 构建 MCP 服务器
code: BM
subtitle: 校验、分发、封装并缓存无状态 MCP 2026-07-28 服务器，涵盖工具、资源、提示词与策略。
hue: 172
sources: phases/13-tools-and-protocols/07-building-an-mcp-server, phases/13-tools-and-protocols/10-mcp-resources-and-prompts, phases/13-tools-and-protocols/28-mcp-tool-contracts-and-content, phases/19-capstone-projects/13-mcp-server-with-registry, projects/memory-server
source_hash: 6f27bd4cd5883092
---

## 运行课程服务器
type: task-table
from: phases/13-tools-and-protocols/07-building-an-mcp-server/docs/en.md, phases/13-tools-and-protocols/07-building-an-mcp-server/code/main.py, phases/13-tools-and-protocols/10-mcp-resources-and-prompts/docs/en.md, phases/13-tools-and-protocols/28-mcp-tool-contracts-and-content/docs/en.md, phases/19-capstone-projects/13-mcp-server-with-registry/docs/en.md

| 任务 | 代码 |
|---|---|
| 通过 stdio 提供服务 | `python3 main.py` |
| 运行有限步演示 | `python3 main.py --demo` |
| 运行 TypeScript 移植版 | `npx tsx main.ts --demo` |
| 运行课程单元测试 | `python3 -m unittest discover tests -v` |
| 构造带 `_meta` 的请求 | `make_request(2, "tools/list")` |
| 运行综合项目模型 | `python3 code/main.py` |
| 检查综合项目 TypeScript 类型 | `npm run typecheck` |

## 分发循环
type: flow
from: phases/13-tools-and-protocols/07-building-an-mcp-server/docs/en.md, phases/13-tools-and-protocols/07-building-an-mcp-server/code/main.py

1. **serve_stdio**: 从 stdin 读取一行，无效 JSON 返回 `-32700`。
2. **dispatch**: 无 `id` 表示通知，服务器不返回响应。
3. **validate_request**: 校验 `params._meta` 中的版本与能力声明。
4. **HANDLERS**: 按 `method` 路由，未知方法返回 `-32601`。
5. **complete**: 向处理结果添加 `resultType` 与 serverInfo。
6. **serve_stdio**: 向 stdout 写入一行 JSON，刷新缓冲并丢弃元数据。

## 校验并封装每个请求
type: annotated-code
lang: python
from: phases/13-tools-and-protocols/07-building-an-mcp-server/code/main.py

```python
meta = params.get("_meta")                     # 缺失时返回 -32602
requested = meta.get(VERSION_KEY)              # 读取 protocolVersion 键
if requested not in SUPPORTED_VERSIONS:
    raise RpcProblem(-32022, "Unsupported protocol version",
        {"requested": requested, "supported": SUPPORTED_VERSIONS.copy()})
if not isinstance(meta.get(CAPABILITIES_KEY), dict):
    raise RpcProblem(-32602, f"{CAPABILITIES_KEY} is required")
result = {"resultType": "complete", **payload,
    "_meta": {SERVER_INFO_KEY: SERVER_INFO.copy()}}
if ttl_ms is not None:                         # 适用于列表、读取与发现接口
    result["ttlMs"] = ttl_ms
    result["cacheScope"] = cache_scope         # 默认值为 "private"
```

## 注册工具及其执行器
type: annotated-code
lang: python
from: phases/13-tools-and-protocols/07-building-an-mcp-server/code/main.py

```python
TOOL_EXECUTORS = {"notes_search": exec_notes_search}  # 名称映射到函数
def handle_tools_list(params):
    return complete({"tools": sorted(TOOLS, key=lambda tool: tool["name"])},
                    ttl_ms=60_000, cache_scope="public")
def handle_tools_call(params):
    executor = TOOL_EXECUTORS.get(name)
    if executor is None:                      # 返回工具结果而非 RPC 错误
        return complete({"content": [...], "isError": True})
    try:
        return complete({"content": executor(arguments), "isError": False})
    except (KeyError, TypeError, ValueError) as exc:
        return complete({"content": [...], "isError": True})
```

## 工具、资源与提示词对比
type: comparison
from: phases/13-tools-and-protocols/10-mcp-resources-and-prompts/docs/en.md

| 维度 | 工具 | 资源 | 提示词 |
|---|---|---|---|
| 意图 | 执行操作 | 按 URI 读取内容 | 启动消息工作流 |
| 选择方 | 模型或应用 | 宿主、应用或用户 | 用户通过宿主界面 |
| 返回结果 | 结构化操作结果 | 文本或二进制内容 | 提示词消息列表 |
| 接口方法 | `tools/list`, `tools/call` | `resources/list`, `resources/read` | `prompts/list`, `prompts/get` |
| 示例 | `delete_note` | `notes://note-1` | `review_note` |

## 实用提示
type: tips
from: phases/13-tools-and-protocols/07-building-an-mcp-server/docs/en.md, phases/13-tools-and-protocols/10-mcp-resources-and-prompts/docs/en.md, phases/13-tools-and-protocols/28-mcp-tool-contracts-and-content/docs/en.md, phases/19-capstone-projects/13-mcp-server-with-registry/docs/en.md, projects/memory-server/solution

- 对用户数据使用 `cacheScope: "private"`，对机密数据使用 `ttlMs: 0`。
- 拒绝将 `password`、`secret`、`token` 或 `authorization` 镜像到请求头的描述符。
- 限制请求体大小，memory server 超过 50000 字节返回 413。

## 课程中的缓存提示默认值
type: defaults
span: 1
from: phases/13-tools-and-protocols/07-building-an-mcp-server/code/main.py, phases/13-tools-and-protocols/10-mcp-resources-and-prompts/code/main.py, phases/13-tools-and-protocols/28-mcp-tool-contracts-and-content/code/main.py, phases/19-capstone-projects/13-mcp-server-with-registry/code/main.py

| 设置 | 默认值 | 说明 |
|---|---|---|
| `server/discover` ttl | 3_600_000 | 毫秒，`cacheScope` 为 public |
| `tools/list` ttl | 60_000 | public，综合项目中使用 private |
| `resources/list` ttl | 10_000 | 第 07 课，private |
| `resources/read` ttl | 5_000 | 第 07 课，private |
| `prompts/list` ttl | 600_000 | 第 10 课，public |
| `cache_scope` | private | 第 07 课 `complete()` 默认值 |
| `notes_search` 的 `limit` | 10 | 1 到 50 之间的整数 |
| `MAX_TOOL_LIST_PAGES` | 100 | 第 28 课客户端分页上限 |

## 错误码速查
type: troubleshooting
from: phases/13-tools-and-protocols/07-building-an-mcp-server/docs/en.md, phases/13-tools-and-protocols/07-building-an-mcp-server/code/main.py, phases/13-tools-and-protocols/10-mcp-resources-and-prompts/docs/en.md, phases/13-tools-and-protocols/28-mcp-tool-contracts-and-content/docs/en.md

| 现象 | 原因 | 修复方法 |
|---|---|---|
| `-32700` Parse error | 该行不是合法 JSON | 每行发送一个完整 JSON 对象 |
| `-32600` Invalid Request | 缺少 `jsonrpc` 2.0 或 method | 修正请求信封结构 |
| `-32602` invalid params | 缺少 `params._meta` | 每次请求都发送版本与能力声明 |
| `-32022` | 协议版本字符串不受支持 | 使用 `supported` 中的版本重试 |
| `-32601` | 方法不在 `HANDLERS` 中 | 注册处理函数或修正方法名 |
| `resources/read` 返回 `-32602` | 未知或无效的 URI | 绝不返回空读取结果 |
| HTTP `400` 与 `-32020` | `Mcp-Param-*` 请求头与正文不符 | 在分发之前直接拒绝 |
| 客户端解析失败 | 日志输出到了 stdout | 将诊断日志写入 stderr |

## 工具契约
type: concepts
from: phases/13-tools-and-protocols/28-mcp-tool-contracts-and-content/docs/en.md, phases/13-tools-and-protocols/28-mcp-tool-contracts-and-content/code/main.py

- **inputSchema**: 采用 JSON Schema。未指定 `$schema` 时默认为 2020-12 方言。
- **无参数模式**: 设为 `{"type": "object", "additionalProperties": false}`。
- **outputSchema**: 可选。一旦发布，每次结果都必须附带符合规范的 `structuredContent`。
- **structuredContent**: 任意 JSON 值，同时将序列化 JSON 作为文本块返回。
- **内容块类型**: 支持 `text`、`image`、`audio`、`resource_link`、`resource`。
- **x-mcp-header**: 将顶层参数镜像到 `Mcp-Param-{name}`，仅限字符串、整数或布尔值。
- **请求头编码**: 非 ASCII 或带前后空白的值使用 `=?base64?{Base64UTF8}?=` 编码。
- **游标分页**: 游标为不透明字符串，空 `nextCursor` 有效，仅在返回 `None` 时停止。

## 记忆服务器项目
type: command-table
from: projects/memory-server/README.md, projects/memory-server/API.md, projects/memory-server/project.json, projects/memory-server/solution

| 命令 | 作用 |
|---|---|
| `project_test.py --init <workspace>` | 创建工作区，初始模板默认不通过测试 |
| `project_test.py --all --path <workspace> --strict` | 评测全部四个阶段 |
| `cli.ts --data-dir <dir> --put <file>` | 向 JSONL 日志追加第 1 版修订 |
| `cli.ts --data-dir <dir> --query "<text>"` | 按 0.6 词法分加 0.4 余弦分检索 |
| `cli.ts --data-dir <dir> --history <id>` | 列出每个修订版本及其来源 |
| `--put <file> --revision 1` | 追加第 2 版修订，传入 revision 0 会冲突 |
| `cli.ts --data-dir <dir> --serve --port 8788` | 在同一存储上启动 REST 与 MCP，需配置 MEMORY_TOKEN |

## 综合项目策略门禁
type: architecture
from: phases/19-capstone-projects/13-mcp-server-with-registry/docs/en.md, phases/19-capstone-projects/13-mcp-server-with-registry/code/main.py

```arch
node | reg | 1,1 | 注册表 API | server.json | store
node | client | 2,1 | MCP 客户端 | discover, list | client
node | gw | 3,1 | policy_decide | 签发方与作用域 | process
node | ro | 4,1 | 只读副本 | 无亲和性 | process
node | appr | 2,2 | 审批记录 | arguments_digest | store
node | rw | 3,2 | 状态变更副本 | 破坏性工具 | process
node | audit | 4,2 | 审计接收器 | 脱敏条目 | store
edge | reg | client | 远程 URL
edge | client | gw | tools/call
edge | gw | ro | 允许
edge | gw | rw | 允许
edge | appr | rw | 审批
edge | ro | audit |
edge | rw | audit |
```

## 常见问题
type: qa
from: phases/13-tools-and-protocols/07-building-an-mcp-server/docs/en.md, phases/13-tools-and-protocols/10-mcp-resources-and-prompts/docs/en.md, phases/13-tools-and-protocols/28-mcp-tool-contracts-and-content/docs/en.md, phases/19-capstone-projects/13-mcp-server-with-registry/docs/en.md, projects/memory-server/project.json

- **工具错误还是协议错误？** 合法调用执行失败返回 `isError: true`，信封格式错误返回 JSON-RPC 错误。
- **服务发现能解锁后续调用吗？** 不能。`tools/list` 仍需携带相同的请求元数据。
- **服务器能主动向客户端请求输入吗？** 服务器返回 `input_required`，从不主动发起请求。
- **客户端如何得知资源已变更？** 订阅 `subscriptions/listen`，随后重新调用 `resources/read`。
- **工具注解能授予权限吗？** 不能。`readOnlyHint` 与 `destructiveHint` 仅作提示。
