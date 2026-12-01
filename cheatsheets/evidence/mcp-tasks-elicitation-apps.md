# Evidence: cheatsheets/mcp-tasks-elicitation-apps.md

缩写: P = phases/13-tools-and-protocols. L12 = P/12-mcp-roots-and-elicitation, L13 = P/13-mcp-async-tasks, L14 = P/14-mcp-apps, L29 = P/29-mcp-reliability-cancellation-and-flow-control. d = docs/en.md, c = code/main.py.

## MRTR 信息引导往返流程 (flow, 7 steps)
1. 发送 id 为 1 的 tools/call 并在 _meta 中声明表单引导能力: L12/d:136-144, L12/c:117-126, 473-486
2. 返回 resultType input_required 与 inputRequests.delete_choice: L12/d:69-99, L12/c:294-298
3. requestState 签名包含 principal、method、argumentsDigest、candidateIds、nonce 与 expiresAt: L12/d:208-215, L12/c:285-293
4. 宿主渲染表单供用户接受、拒绝或取消: L12/d:102
5. 携带新 id 2、inputResponses 与 requestState 重试: L12/d:102-130, L12/c:494-503
6. 校验状态、重新鉴权工作区并复核包含关系: L12/d:132
7. 一次性消费 nonce、执行删除并返回 resultType complete: L12/d:219, L12/c:92-115, 428-437, L12/d:239

## 无状态核心上的任务生命周期 (architecture, 8 nodes)
- 客户端声明 io.modelcontextprotocol/tasks 扩展: L13/d:63-80
- tools/call 返回 resultType task: L13/d:116-133, L13/c:236
- 持久化存储必须在返回前落盘: L13/d:135, 457, L13/c:167-180
- 工作进程调用 advance_worker: L13/c:281-322. 工作进程租约: L13/d:384
- 状态包含 working、input_required、completed、cancelled、failed: L13/d:144
- statusMessage 说明: L13/d:148. input_required 附 inputRequests，completed 附嵌套 result，failed 附 error: L13/d:152-154
- tasks/update 将任务恢复为 working: L13/c:261-267
- tasks/cancel 将状态置为 cancelled: L13/c:270-279

## 任务方法与信号 (command-table, 8)
- tasks/get 返回完整快照且外层 resultType 为 complete: L13/d:189, 451
- tasks/update 发送 inputResponses 并返回空确认: L13/d:309, 452
- tasks/cancel 仅记录意图，确认非终态: L13/d:315, L29/d:146
- subscriptions/listen 通过 POST 建立 SSE 响应流: L13/d:356
- notifications/tasks 附带监听请求 ID 的完整快照: L13/d:358
- notifications/cancelled 仅限 stdio，不用于 Task: L29/d:52, 70, L13/d:348
- Streamable HTTP 通过关闭响应流请求取消: L29/d:68-70
- tasks/status、tasks/result、tasks/list 已移除返回方法未找到: L13/d:430, 462

## 驱动持久化任务 (annotated-code, 12 lines)
- TaskService(directory) 与 TaskStore: L13/c:193-195, 444
- 分发 generate_report size large 的 tools/call 请求: L13/c:451-457
- 从结果读取 taskId: L13/c:459. resultType task 与状态 working: L13/d:423
- 新建 TaskService(directory) 实例重载任务: L13/c:461, L13/d:397
- advance_worker 将 working 推进至 input_required: L13/c:465, 281-306
- 发送 id 3 的 tasks/get: L13/c:466-468
- 发送 tasks/update 批准 approve_outline: L13/c:471-485
- advance_worker 从阶段 2 推进至 completed: L13/c:307-310, 487
- make_http_request 将 Mcp-Name 设为 params.taskId: L13/c:417-440, L13/d:344

## 幂等性、缓冲区与重连 (annotated-code, 10 lines)
- MutationLedger 使用 mutations.sqlite3: L29/c:543
- 以 idempotency_key checkout-7 对 rpc_id 41 与 42 扣款 acct-7 1200: L29/c:544-555
- ledger.executions 仅执行一次并返回相同回执: L29/c:556, 571-572, L29/d:402-403
- classify_retry 在 side_effect True 且无键时判定不安全: L29/c:244-259
- BoundedSseBuffer(3) 容量至少为 2: L29/c:437, 558
- push_final 确保最终响应不被丢弃: L29/c:466-470
- reconnect_plan 参数与 sendLastEventId False: L29/c:490-501
- retry_delay_ms 上限 8000: L29/c:504-511

## 信息引导应答语义对比 (comparison, 5 rows)
- 各应答动作的含义与服务器行为: L12/d:196-200
- accept 消费 nonce 并执行删除: L12/c:428-433, 317-337
- decline 消费 nonce 但不删除: L12/c:411-421, L12/d:221
- cancel 不产生变更且过期前可重试: L12/c:405-410, L12/d:221
- structuredContent 返回 deleted True 或 False: L12/c:409, 419, 436

## 关键数值与默认值 (defaults, 8)
- _meta 中的协议版本 2026-07-28: L13/c:20, L12/c:26
- 自创建起算的 ttl_ms 900_000: L13/c:177, L13/d:382
- 轮询间隔 poll_interval_ms 1_000: L13/c:116, L13/d:147
- server/discover ttlMs 300_000 与 cacheScope public: L13/c:205-206, L14/c:200-201
- tools/list ttlMs 60_000 按名称排序: L13/c:212-213, L14/c:211
- requestState 过期时间 300 秒: L12/c:292
- ReplayStore max_entries 1_000，存满返回 -32023: L12/c:82, 110-111
- 退避从 250 起每次乘以 2，上限 8_000: L29/c:507, L29/d:281-286

## 错误与常见故障 (troubleshooting, 8)
- -32602 缺少或非字符串协议版本: L12/d:148, L13/d:84
- -32022 返回 supported 与 requested 数据: L12/d:148, L14/d:200
- -32021 缺少 form、tasks 或 ui 能力: L12/d:148, L13/d:84, L14/d:201
- -32020 请求头与正文不匹配: L14/d:157, 199
- 返回句柄后任务未找到: L13/d:135
- 使用新 RPC ID 导致变更重复执行: L29/d:417
- 进度上报重置截止时间: L29/d:416
- 将取消确认误当作终态: L29/d:427

## Apps 规范要点 (concepts, 7)
- 双方声明 io.modelcontextprotocol/ui 扩展: L14/d:45, 302
- 调用前在工具上声明 _meta.ui.resourceUri: L14/d:101-119
- ui://notes/timeline.html 的 MIME 为 text/html;profile=mcp-app: L14/c:23-24, L14/d:304
- 默认 CSP 列表为空: L14/c:33-38, L14/d:212
- 先 ui/initialize 后 ui/notifications/initialized: L14/d:227-229
- 降级时省略 _meta.ui 并返回文本结果: L14/d:246-251
- 缓存键组成字段: L14/d:189

## 作用域规则 (tips, 6)
- Roots 已弃用，改用 workspaceUri 或资源 URI: L12/d:34-38
- 鉴权、包含校验与沙箱三层防御: L12/d:47-51
- 先规范化再比较路径段: L12/d:63
- 禁止用表单模式收集敏感凭据: L12/d:167
- URL 模式 accept 不等于操作完成: L12/d:188
- 空 elicitation 表示支持表单，仅 URL 则不支持: L12/d:146

## 常见问题 (qa, 6)
- 服务器决定是否创建任务: L13/d:92
- 最终结果位于 tasks/get 的 result 字段下: L13/d:198
- 任务创建前与创建后提供输入的区别: L13/d:239-245
- ui/initialize 不是 MCP 核心会话: L14/d:33, 229
- isError true 的任务状态为 completed: L13/d:372
- 不使用 Last-Event-ID，应新建监听并重新拉取: L29/d:263-269
