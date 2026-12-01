# Evidence: cheatsheets/mcp-client-transports.md

缩写: L14 = phases/11-llm-engineering/14-model-context-protocol, C08 = phases/13-tools-and-protocols/08-building-an-mcp-client, T09 = phases/13-tools-and-protocols/09-mcp-transports, S11 = phases/13-tools-and-protocols/11-mcp-sampling, J22 = phases/19-capstone-projects/22-jsonrpc-stdio-transport, PJ = projects/mcp-at-scale. d = docs/en.md, c = code/main.py.

## 多服务端客户端 (architecture, 6 nodes, 5 edges)
- 宿主持有模型与 UI，客户端与各服务端通信: C08/d:21, L14/d:37
- MultiServerClient 为每个服务端维护一个 Peer: C08/c:270, 290, 326-330, C08/d:36
- 注册表将规范名映射到 Peer 与本地工具名: C08/c:283-286, 311, 521-526
- notes 与 files 为现代节点: C08/c:560-561, 565-566
- archive 为遗留节点，设置 allow_legacy=True: C08/c:562, 567, C08/d:97
- 边 规范名: C08/d:142, 148-150
- 边 每次附带 _meta: C08/c:472-481, C08/d:45
- 边 一次 initialize 探测: C08/c:358-369, C08/d:102

## stdio 协议代际探测 (flow, 7 steps)
1. 其他一切请求前先发 server/discover: C08/d:76
2. DiscoverResult 判定现代服务端，取最高共同支持版本: C08/d:70, 78, C08/c:340-342
3. -32022，从 data.supported 选版本并换新 id 重试: C08/d:79
4. -32020 与 -32021 属于现代响应，修正请求，不发 initialize: C08/d:79, 84-88
5. 未知错误、超时、关闭、空响应均属模糊状态，故障安全中止: C08/d:80
6. 白名单节点限时发一次 initialize，校验 protocolVersion, capabilities, serverInfo: C08/d:100-108
7. 在传输生命周期内缓存代际结果: C08/d:112, 124

## 代码中的客户端任务 (task-table, 8 rows)
- client.add_server("notes", notes): C08/c:565
- client.add_server("archive", archive, allow_legacy=True): C08/c:567, C08/d:97
- client.connect_all() 按名称排序探测节点: C08/c:468-470, 569
- client.discover_tools() 列出存活节点工具: C08/c:499-504, 570
- client.merge(policy="reject"): C08/c:506-517
- client.call("notes/search", {}): C08/c:529, 580-581
- http_headers_for(message): T09/c:147-166
- serve(handler, StdioTransport(stdin, stdout)): J22/c:112, 186, 250-251

## 运行各课演示 (command-table, 7 rows)
- python3 code/main.py，demo-server 使用 2026-07-28: L14/d:217, 222
- 13.08 于 code/ 运行 python3 main.py，节点、合并工具、调用: C08/d:179-180, C08/c:573-582
- python3 main.py --probe: T09/d:190-191, T09/c:502-504, 569-571
- python3 main.py --serve, http://127.0.0.1:8017/mcp: T09/c:569-573
- 13.11 于 code/ 运行 python3 main.py，请求 id [1, 2, 3]: S11/d:211-212, 222
- python3 code/main.py BytesIO 演示打印 server_responses: J22/c:8, 217-254
- python3 -m unittest discover tests -v: L14/d:219, C08/d:181, T09/d:192, S11/d:213

## 为每个现代请求盖章元数据 (annotated-code, 8 lines)
- modern_request 签名与函数体: C08/c:46-55
- body_params["_meta"] = request_meta(version, capabilities): C08/c:54
- 返回 JSON-RPC 信封: C08/c:55
- VERSION_KEY: C08/c:16, 必填校验位于 C08/c:133-135
- CAPABILITIES_KEY: C08/c:17, 必填校验位于 C08/c:142-143
- CLIENT_INFO_KEY: C08/c:18, 22
- RECOGNIZED_MODERN_ERRORS: C08/c:20, 438-440

## stdio 与 Streamable HTTP 对比 (comparison, 8 rows)
- 场景: 客户端子进程 vs 网络服务: T09/d:12, 30
- 分帧: 每行一条 UTF-8 消息 vs 每次 POST 一条消息: T09/d:32-33, 44
- 版本上下文存于 params._meta，HTTP 头做镜像: T09/d:36, 80-94
- 响应: stdout 单行 vs JSON 或请求作用域 SSE: T09/d:33, 46-49
- 通知: 无响应 vs 202 Accepted 无响应体: J22/d:43 (共用 stdio 规则), T09/d:51
- 诊断: stderr vs HTTP 状态码加 JSON-RPC 错误体: T09/d:34, 104-106
- 变更事件: 重启重开 vs subscriptions/listen POST 流: T09/d:38, 126, 150
- 安全: stdin EOF 退出 vs 校验 Origin 并绑定 127.0.0.1: T09/d:35, 72-74

## 采样的 MRTR 多轮流程 (flow, 6 steps)
1. tools/call 并在 clientCapabilities 声明 sampling: S11/d:44-60, S11/c:221-226
2. input_required 携带 inputRequests 与 requestState: S11/d:84-108, S11/c:189-195
3. 客户端检查能力与审批策略并询问自身模型: S11/d:113, 178
4. 保持方法与参数不变，换新 id 带 inputResponses 与原样 requestState 重试: S11/d:113, 143, S11/c:351-357
5. 服务端校验 HMAC、主体、参数摘要与有效期: S11/d:156-164, S11/c:148-162
6. 终态 resultType complete: S11/d:72, 202

## 课程代码默认值 (defaults, 8 rows)
- discovery_timeout_ms 1_000，必须为正数: C08/c:297, 302-303
- legacy_probe_timeout_ms 1_000，传给传输层: C08/c:298, 369, C08/d:110
- merge 策略 prefix-on-collision 或 reject: C08/c:506-507
- discovery ttl_ms 3_600_000 且 cache_scope="public": C08/c:183-184
- MAX_REQUEST_BYTES 1_048_576，超限报解析错误 -32700: T09/c:37, 415-419, 428
- READ_TIMEOUT_SECONDS 5.0 读取超时: T09/c:38, 420-421
- maxTokens 400 每次采样请求上限: S11/c:178
- requestState 有效期 300 秒: S11/c:235, 268

## 状态码与错误码排查 (troubleshooting, 8 rows)
- HTTP 400 与 -32020 请求头缺失或不匹配: T09/d:104, T09/c:209-219
- HTTP 400 与 -32022 附带 supported 列表: T09/d:104, T09/c:193-198
- -32021 附带 data.requiredCapabilities: S11/d:64
- -32602 缺少 _meta 或无效 requestState: L14/d:61, S11/d:164
- HTTP 403 Origin 未放行，需精确匹配: T09/d:72, 76, T09/c:372
- HTTP 404 配 -32601 未知现代方法: T09/d:106, T09/c:459
- HTTP 405 GET 与 DELETE，改用 subscriptions/listen: T09/d:63-64, 126
- -32700 且 id 为 null，循环继续: J22/d:59, 63, 90

## 常见问题 (qa, 5 bullets)
- -32601 不是遗留证据，仅允许白名单节点探测一次: C08/d:90
- 不支持流恢复，忽略 Last-Event-ID，换新 id 发新请求: T09/d:66-68
- 工作流状态存于服务端签发的句柄中，作为参数回传: T09/d:156
- 无服务端主动反向请求，采用 input_required 重试: C08/d:166
- 模型偏好为相互独立的提示权重: S11/d:170

## 实战项目：MCP 工具发现工作台 (command-table, 4 rows)
- --all --path --strict 评测器，先用 --init 初始化: PJ/README.md:12, 19
- cli.py samples/inventory.json --query "pods count" --max-chars 500，预算内最优 schema: PJ/README.md:21, 33, 38
- cli.py /absolute/inventory.json --serve 提供 catalog_search: PJ/README.md:44, PJ/API.md:3
- 检查 initialize 前返回 -32002、每页 32 工具、8 页 250 个名称: PJ/project.json:74, 84, PJ/solution/protocol.py:54, 65-69

## 实用建议 (tips, 5 bullets)
- 检查最终序列化请求: C08/d:66
- Mcp-Name 非 ASCII 使用 Base64 哨兵格式: T09/d:96-99
- 限制 MRTR 轮次并校验每次采样响应: S11/d:179-180
- 流丢失后重发 subscriptions/listen 并重新拉取: T09/d:150
- stdio 诊断日志写入 stderr: T09/d:34
