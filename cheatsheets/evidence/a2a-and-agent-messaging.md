# Evidence: cheatsheets/a2a-and-agent-messaging.md

缩写: L19 = phases/13-tools-and-protocols/19-a2a-protocol, F02 = phases/16-multi-agent-and-swarms/02-fipa-acl-heritage, C03 = phases/16-multi-agent-and-swarms/03-communication-protocols, A12 = phases/16-multi-agent-and-swarms/12-a2a-protocol. d = docs/en.md, c = code/main.py.

## 四种协议横向对比 (comparison, 8 rows)
- 核心定位: C03/d:561
- 规范格式: C03/d:560
- 服务发现: C03/d:562
- 身份认证: C03/d:563
- 审计追踪: C03/d:564
- 流式传输: C03/d:566
- 独特能力: C03/d:567
- 当前状态: C03/d:569

## 各协议适用场景 (concepts, 7)
- MCP 调用特定工具: L19/d:177
- A2A 委派完整任务: L19/d:177
- A2A + ACP 轨迹模式用于审计追踪: C03/d:1481-1482
- 组织外部且无共享基础设施时使用 ANP + A2A: C03/d:1483-1487
- 有共享基础设施时使用 A2A + 消息代理: C03/d:1485-1486
- 延迟敏感微调用适合直接 RPC，A2A 生命周期为异步: A12/d:119
- 智能体无需交互时不用协议: C03/d:1479-1480

## HTTP+JSON 上的 A2A 调用 (architecture, 5 nodes, 4 edges)
- 客户端发送 A2A-Version: 1.0: A12/d:92, A12/c:174
- 智能体名片位于 /.well-known/agent-card.json: A12/d:82-83, A12/c:136-137
- POST /message:send 配合 returnImmediately: A12/d:84, A12/c:186-195
- TaskStore 保存状态与产出物: A12/c:49-71, 87-93
- GET /tasks/{id} 轮询直至终态: A12/d:86-89, A12/c:199-206

## 带暂停的任务生命周期 (flow, 7 steps)
1. 不带 taskId 发送 SendMessage，服务端创建任务: L19/d:85, L19/c:81-93
2. 先 SUBMITTED 再转为 WORKING: L19/c:88, 95
3. 缺少数据转为 INPUT_REQUIRED 并带 ROLE_AGENT 消息: L19/c:96-100
4. 客户端携带相同 taskId 与 data 部分发送消息: L19/d:82, L19/c:157-162
5. 回到 WORKING 并追加产出物: L19/c:95, 109-113
6. COMPLETED，终态不可变: L19/c:114, C03/d:209
7. 后续追问在同一 contextId 下创建新任务: C03/d:209

## 线上的 A2A 任务操作 (task-table, 8)
- GET /.well-known/agent-card.json: A12/d:23, 192
- "method": "SendMessage": L19/d:141
- POST /message:send 配合 configuration.returnImmediately: A12/d:92
- GetTask 或 GET /tasks/{id}: L19/d:85, 128
- SendStreamingMessage 或 POST /message:stream: L19/d:85, A12/d:94
- SubscribeToTask 或 /tasks/{id}:subscribe: L19/d:85, A12/d:94
- CancelTask、ListTasks: L19/d:126
- python3 code/main.py: A12/d:156

## Agent Card 与 Message 结构 (annotated-code, 12 lines)
- name、version、supportedInterfaces 的 url/protocolBinding/protocolVersion: L19/d:37-46
- 选择 supportedInterfaces 中首个支持使用的绑定: L19/d:67
- capabilities 中的 streaming、pushNotifications: L19/d:47
- securitySchemes bearer httpAuthSecurityScheme: L19/d:48-50
- securityRequirements: L19/d:51
- defaultInputModes 即媒体类型: L19/d:52, 67
- skills 中的 id summarize_paper 与 tags: L19/d:54-59
- messageId、role 取 ROLE_USER 或 ROLE_AGENT: L19/d:89, 100-101
- Part 仅含一个内容字段 text/raw/url/data: L19/d:89-94, 103-105
- 不含 kind 字段: L19/d:89

## 默认值与关键数字 (defaults, 6)
- A2A_VERSION 为 "1.0"，发送 A2A-Version: 1.0: L19/c:23, A12/c:21, L19/d:130
- 缺少版本头按 0.3 版处理: L19/d:130
- returnImmediately 默认 False，SendMessage 阻塞等待: A12/c:157, A12/d:92
- A2A_MEDIA_TYPE 为 "application/a2a+json": A12/c:22
- PORT 8765: A12/c:23
- ANP 协商最多 10 轮后超时: C03/d:548, 551

## FIPA-ACL 历史传承 (comparison, 5 rows)
- MCP tools/call 对应 request: F02/d:138
- MCP resources/read 对应 query-ref: F02/d:139
- A2A 任务生命周期对应 contract-net + request-when: F02/d:140
- A2A 流式事件对应 subscribe/notify: F02/d:141
- NLIP 对应自然语言内容: F02/d:143

## 故障排查 (troubleshooting, 8)
- -32009 不支持的版本: L19/c:119-120
- -32601 未找到方法，需使用 PascalCase 名称: L19/c:121-122, L19/d:126
- HTTP 400 VERSION_NOT_SUPPORTED: A12/c:128-132
- HTTP 404 TASK_NOT_FOUND: A12/c:143-146
- 终态后的更新会被丢弃，需检查终态: C03/d:1453
- 模式漂移需对技能与输出模式版本化: C03/d:1451
- 语义漂移需在 content 上加 JSON Schema 并用强类型产出物: F02/d:126-131
- 50 个智能体并发查询 GET /agents 需用带 TTL 的名片缓存: C03/d:1459

## 缩写词表 (glossary, 8)
- A2A 即 Agent2Agent: L19/d:3, C03/d:1519
- ACP 携带 TrajectoryMetadata: C03/d:1520
- ANP 使用 did:wba 与 HPKE E2EE: C03/d:1521
- DID 为自有域名上的 W3C 身份: C03/d:1523
- NLIP 为 Ecma 自然语言交互协议: A12/d:129
- FIPA 于 2000 年标准化 ACL: F02/d:196
- ACL 为言语行为 + 内容 + 元数据: F02/d:197
- KQML 为 1993 年的 FIPA 前身: F02/d:199

## 常见问题 (qa, 6)
- 调用方仅见任务状态与产出物，内部不透明: L19/d:154
- 基于 messageId 去重: A12/d:170
- signatures 中的 JWS 对不含 signatures 的 RFC 8785 规范 JSON 签名: L19/d:71
- ACP 携带 tool_name、tool_input、tool_output 元数据: C03/d:375-389
- 按最小信任原则做故障关闭: C03/d:1455
- 值得迁移的协议为 Contract Net、Subscribe/Notify 与 Request-When: F02/d:116-120
