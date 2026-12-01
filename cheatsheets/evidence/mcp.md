# Evidence: cheatsheets/mcp.md

缩写: L06 = phases/13-tools-and-protocols/06-mcp-fundamentals, L07 = phases/13-tools-and-protocols/07-building-an-mcp-server, L08 = phases/13-tools-and-protocols/08-building-an-mcp-client, L09 = phases/13-tools-and-protocols/09-mcp-transports, L12 = phases/13-tools-and-protocols/12-mcp-roots-and-elicitation, L16 = phases/13-tools-and-protocols/16-mcp-security-oauth-2-1, L29 = phases/13-tools-and-protocols/29-mcp-reliability-cancellation-and-flow-control.

## 前置元数据（Front matter）
- subtitle 2026-07-28, stdio 与 Streamable HTTP: L06/docs/en.md:22, L09/docs/en.md:28-42

## 常用任务 (task-table, 8)
- python3 main.py 启动 stdio 服务（无参数）: L07/code/main.py:401-406
- python3 main.py --demo: L07/docs/en.md:162, L07/code/main.py:403
- python3 main.py --serve: L09/code/main.py:568-572
- python3 main.py --probe: L09/docs/en.md:191
- make_request(1, "server/discover"): L07/code/main.py:381
- make_request(2, "tools/list"): L07/code/main.py:382
- make_request(5, "tools/call", {"name", "arguments"}): L07/code/main.py:385-389
- client.add_server(..., allow_legacy=True): L08/code/main.py:567, L08/docs/en.md:97

## 定义并执行工具 (annotated-code, 14 lines)
- TOOLS 条目含 notes_search、description、inputSchema、required、annotations readOnlyHint: L07/code/main.py:39-51 (省略 limit 属性与 idempotentHint)
- annotations 仅为提示，由服务端强校验: L07/docs/en.md:104-111
- handle_tools_call, TOOL_EXECUTORS.get，未知工具 isError True，成功 isError False: L07/code/main.py:254-269 (省略类型检查与异常分支)

## 经 HTTP 发起一次 tools/call (annotated-code, 10 lines)
- POST /mcp，每条 POST 仅一条消息: L09/docs/en.md:42-44
- Accept 请求头: L09/docs/en.md:56
- MCP-Protocol-Version, Mcp-Method, Mcp-Name 及其相等规则: L09/docs/en.md:82-93
- 请求体含 _meta 版本与 clientCapabilities: L06/docs/en.md:59-74, L09/docs/en.md:128-147

## 整体架构 (7 nodes)
- 智能体宿主合并工具目录: L08/docs/en.md:21
- MultiServerClient，每个服务端一个 Peer: L08/code/main.py:270, 290; L08/docs/en.md:36
- stdio 每行一条 JSON、子进程、stdin: L09/docs/en.md:30-33
- MCP 服务端 dispatch, HANDLERS: L07/code/main.py:330-341
- 授权服务器签发令牌: L16/docs/en.md:39
- Streamable HTTP POST /mcp: L09/docs/en.md:42
- 核心原语 tools, resources, prompts: L06/docs/en.md:37-41

## 发现、列出与调用流程 (flow, 7)
1. 携带 _meta 发送 server/discover: L06/docs/en.md:57-77, 108
2. 返回 supportedVersions、capabilities，不建会话: L07/docs/en.md:74-96, L06/docs/en.md:145
3. tools/list 返回排序列表及 ttlMs, cacheScope: L07/code/main.py:246-251, L07/docs/en.md:100
4. tools/call 携带 name, arguments 与新 id: L07/code/main.py:255-256, 385-389
5. validate_request, -32022: L07/code/main.py:154-173
6. dispatch 按 method 路由: L07/code/main.py:341-352
7. resultType complete, content, isError: L07/code/main.py:137-151, 265

## 核心方法 (command-table, 8)
- server/discover: L06/docs/en.md:108-114
- tools/list: L06/docs/en.md:39
- tools/call: L06/docs/en.md:39
- resources/list: L06/docs/en.md:40
- resources/read: L06/docs/en.md:40
- prompts/list, prompts/get: L06/docs/en.md:41
- 可缓存的列表结果: L06/docs/en.md:104
- subscriptions/listen: L09/docs/en.md:124-150
- notifications/cancelled，无响应: L29/docs/en.md:45-60

## 核心概念 (concepts, 8)
- 无状态内核: L06/docs/en.md:22, 192
- 必填与推荐元数据: L06/docs/en.md:77
- 完整结果: L06/docs/en.md:83
- 可缓存结果: L06/docs/en.md:104
- 工具注解仅为提示: L07/docs/en.md:104-111
- stdio stdout/stderr 分离: L07/docs/en.md:43, L09/docs/en.md:30-34
- Streamable HTTP 单端点、每消息一 POST: L09/docs/en.md:42-44
- 遗留 initialize 与 notifications/initialized 沿用至 2025-11-25: L06/docs/en.md:149

## 默认值 (defaults, 8)
- PROTOCOL_VERSION 2026-07-28: L07/code/main.py:17
- server/discover ttl 3_600_000 public: L07/code/main.py:241-242
- tools/list ttl 60_000 public: L07/code/main.py:249-250
- resources/read ttl 5_000 private: L07/code/main.py:291-292
- complete() cache_scope 默认 private: L07/code/main.py:141
- --serve 绑定 127.0.0.1 端口 8017: L09/code/main.py:572
- MAX_REQUEST_BYTES 1_048_576: L09/code/main.py:37
- legacy_probe_timeout_ms 1_000: L08/code/main.py:298

## 故障排查 (troubleshooting, 8)
- -32022 从 data.supported 选版本并换新 id: L08/docs/en.md:79, L06/docs/en.md:127
- -32602 缺少元数据: L07/docs/en.md:70
- HTTP 400 -32020 请求头与体不匹配: L09/docs/en.md:104
- 403 Origin 不在白名单，精确匹配: L09/docs/en.md:72, 76
- 405 GET 与 DELETE: L09/docs/en.md:63-64
- stdout 仅输出 JSON，日志输出至 stderr: L07/docs/en.md:43
- 401 令牌无效、过期或受众错误: L16/docs/en.md:176
- 403 insufficient_scope 增量申请权限: L16/docs/en.md:180-183

## 术语表 (glossary, 7)
- JSON-RPC 2.0: L06/docs/en.md:47-51
- SSE text/event-stream: L09/docs/en.md:49, 224
- MRTR: L07/docs/en.md:144, L12/docs/en.md:289
- PKCE: L16/docs/en.md:290
- CIMD: L16/docs/en.md:287
- DCR: L16/docs/en.md:288
- RFC 9728: L16/docs/en.md:49-60, 286

## 常见问答 (qa, 5)
- 工具报错对比协议错误: L07/docs/en.md:102
- 无服务端发起请求，改用 input_required: L07/docs/en.md:140-144
- stdio 与 HTTP 上的取消方式: L29/docs/en.md:47-72
- stdio 无需 OAuth: L16/docs/en.md:43-45
- 仅对白名单遗留节点发送 initialize: L08/docs/en.md:100-102, L06/docs/en.md:151

## 实用建议 (tips, 6)
- 对列表排序: L06/docs/en.md:104, L08/docs/en.md:132
- 绑定 127.0.0.1，Origin 不等于认证: L09/docs/en.md:74
- 精确匹配 Origin: L09/docs/en.md:76
- 令牌放 Authorization 头勿放 URL: L16/docs/en.md:47
- 显式状态句柄，粘性路由会失效: L09/docs/en.md:156-168
- 工具名冲突加前缀或拒绝，勿覆盖: L08/docs/en.md:136-140
