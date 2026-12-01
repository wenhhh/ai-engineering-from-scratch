# Evidence: cheatsheets/mcp-gateways-operations.md

缩写: P = phases/13-tools-and-protocols. L17 = P/17-mcp-gateways-and-registries, L23 = P/23-capstone-tool-ecosystem, L30 = P/30-mcp-registry-supply-chain-and-drift, L31 = P/31-mcp-conformance-versioning-and-operations. d = docs/en.md, c = code/main.py.

## 网关请求路径 (architecture, 8 nodes)
- 客户端通过 POST 发送 bearer 与 _meta: L17/d:62-69, 109-120
- 在查询后端前校验 validate_wire 请求头与正文一致性及 -32020: L17/c:160, L17/d:73
- 按主体实施 RBAC 与 TokenBucket 限流: L17/c:39-42, 231-245, 383-394
- 通过 descriptor_digest 固定工具描述符: L17/c:126-128, 290-294, 397-404
- 注册表记录仅作为发布元数据: L17/d:156-175
- 准入状态关联已验证发布者与记录: L17/d:177-190, L17/c:131-157
- notes 与 issues 后端获取新的请求 ID: L17/c:248-289, L17/d:332
- 公开工具名 notes.search 与 issues.list: L17/d:128-133

## 运行与验证 (command-table, 5)
- 运行课程主程序 python3 code/main.py: L17/d:328, L23/d:205, L30/d:165, L31/d:267
- 运行网关测试 python3 -m unittest discover code/tests -v: L17/d:329
- 运行注册表与一致性测试 python3 -m unittest discover -s code/tests -v: L30/d:291, L31/d:398
- 在 code/ 下启动交互环境 python3 -q: L30/d:224-225, L31/d:320-321
- 导入实验函数 from main import *: L30/d:241, L31/d:327

## 代码中的网关任务 (task-table, 7)
- 构造请求 make_request(method, request_id, params): L17/c:116
- 以主体调用 gateway.handle("bearer-alice", body, headers): L17/c:463
- 校验传输层 validate_wire(body, headers): L17/c:160
- 计算描述符摘要 descriptor_digest(tool): L17/c:126
- 令牌桶限流 TokenBucket().consume(): L17/c:231-245, 386-387
- 检查注册表记录准入 registry_record_is_admissible: L17/c:131
- 综合项目作用域校验 gateway_call(token, tool_name, args, ...): L23/c:224

## 注册表准入、漂移与回滚 (annotated-code, 11 lines)
- 构造 RegistryAdmissionController(clock=lambda: next(ticks)) 与 active_meta: L30/c:515-516
- controller.admit 传入 namespace_for_domain("example.com")、evidence_for 与 sample_live: L30/c:518-530
- namespace_for_domain 将域名标签反转为 com.example: L30/c:32-36
- controller.check_live 检测到多余工具时进行隔离: L30/c:532, L30/d:121, 249
- 调用 observe_registry_status 标记 deprecated: L30/c:533
- 回滚至 1.0.0 "unexpected delete tool": L30/c:534
- controller.ledger.verify 在任何修改后校验失败: L30/c:543, L30/d:153
- namespace_matches 检测 com.exampleevil 返回 False: L30/d:232-236, L30/c:39-41

## 一致性测试框架 (annotated-code, 12 lines)
- validate_result 在 legacy 下推断为 complete，在 modern 下抛出 ProtocolViolation: L31/d:328-332
- select_era 遇到 timeout 时故障关闭，遇到 -32021 证明支持 modern: L31/d:335-345
- 运行 15 条对话套件 cases = [run_transcript(case) for case in transcript_suite()]: L31/c:884, L31/d:270
- compare_sdk_view 报告 droppedFields 与 futureHint: L31/d:278, 358-362
- inspect_proxy(exchange) 发现 400 被折叠为 500: L31/c:750, L31/d:217, 280
- 哈希前先调用 redact(value) 脱敏: L31/c:116, L31/d:224
- evaluate_health(healthy_window()) 检查样本数、错误率与 p95: L31/c:782-790, 873-880
- ReleaseGate(...).evaluate(cases, [sdk_report], [proxy_report], healthy_window(), rollback): L31/c:921-923, L31/d:283

## 七项准入控制 (flow, 7)
1. 命名空间按段精确比对已验证输入: L30/d:61-67
2. 关联来源溯源字段: L30/d:73-79
3. 固定完整摘要而非 ^1.4 或 latest: L30/d:91-104
4. 通过 server/discover 检测在线漂移并按摘要隔离: L30/d:110-121
5. 检查官方 _meta 状态为 deprecated 或 deleted 时隔离: L30/d:125-131
6. 回滚至已准入、激活且未隔离的固定版本: L30/d:137-145
7. 账本记录前一条哈希与自身哈希: L30/d:153

## 网关错误 (troubleshooting, 8)
- 401 -32001 未认证: L17/c:358-364
- 403 -32003 RBAC 禁止访问: L17/c:383-385, 445
- 429 -32029 触发速率限制: L17/c:386-394
- 409 -32010 描述符变更需重新审批再更新固定版本: L17/c:397-404, L17/d:145-150
- 400 -32020 请求头与正文不匹配: L17/d:73-75
- 400 -32022 不支持的版本及 supported 列表: L17/d:75
- subscriptions/listen 缺少 text/event-stream 返回 406: L17/c:408-415
- 拒绝 GET 与 DELETE 返回 405: L17/c:354-355, L17/d:71

## 默认值与关键数值 (defaults, 8)
- discover ttlMs 默认 30_000 且 cacheScope 为 private: L17/c:372-373
- tools/list ttlMs 默认 10_000 且按用户过滤设为 private: L17/c:376-380, L17/d:137
- TokenBucket 容量 5 与补充速率 refill_per_second 1.0: L17/c:232-233
- 最大错误率 maxErrorRate 0.01: L31/c:786
- 最大 p95 延迟 maxP95Ms 500: L31/c:788
- MODERN_VERSION 2026-07-28 要求 resultType: L31/c:17, L31/d:42
- LEGACY_VERSION 2025-11-25 需白名单与有效 initialize: L31/c:18, L31/d:61
- 注册表模式 2025-12-11 独立于协议版本: L30/d:49

## 发布故障 (troubleshooting, 6)
- 收到 -32021 后错误降级: L31/d:426, 63
- SDK 自行合成判别字段: L31/d:425
- 代理将 400 折叠为 500: L31/d:430
- 金丝雀样本数为零: L31/d:435, L31/c:784
- 批准后出现新工具: L30/d:315
- 回滚目标从未准入: L30/d:318

## 规则 (tips, 7)
- 绝不透传外层网关令牌: L17/d:217
- 不复制外层客户端能力: L17/d:122
- 速率限制键维度: L17/d:221
- 保留 requestState 并对重试重新鉴权: L17/d:289-291
- 按 Mcp-Name 中的 params.taskId 路由任务: L17/d:299
- 在 tools/list 暴露前先准入: L30/d:213
- 序列化、哈希、日志与上传前脱敏: L31/d:224

## 常见问题 (qa, 5)
- 注册表在列不等于批准: L17/d:190, 202
- serverInfo 仅作诊断用途: L17/d:105, L30/d:117
- 未知字段与未知 resultType 的区别: L31/d:164-176
- 回滚只改路由不改旧记录: L30/d:137
- 本地绿灯仅验证模拟环境: L23/d:181
