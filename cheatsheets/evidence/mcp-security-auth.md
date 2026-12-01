# Evidence: cheatsheets/mcp-security-auth.md

缩写: P = phases/13-tools-and-protocols. L15 = P/15-mcp-security-tool-poisoning, L16 = P/16-mcp-security-oauth-2-1, L18 = P/18-mcp-auth-production, PI = phases/14-agent-engineering/27-prompt-injection-defense. d = docs/en.md, c = code/main.py.

## 令牌拒绝排查 (troubleshooting, 8)
- jwt_decode 失败返回 401 malformed: L18/c:486-489
- iss 不在 allowed_issuers 中返回 401，使用 authorization_servers 白名单: L18/c:494-495, L18/d:316
- 重新拉取一次后仍缺失 kid 返回 401，修复刷新任务: L18/c:500-509, L18/d:310
- 签名无效返回 401 bad signature，绝不接受不可验证签名: L18/c:512-513, L18/d:275
- 受众不匹配返回 401，需携带 resource 重新请求: L18/c:514-515, L18/d:176, L16/d:157
- 令牌过期返回 401 expired: L18/c:516-517, L16/d:176
- 权限不足返回 403 insufficient_scope，合并作用域并更换 JSON-RPC ID 提权: L18/c:518-519, L16/d:180-188
- 密钥轮换后 JWKS 过期，结合定期刷新与未命中重拉: L18/d:220, 310

## 网关与内容检测告警 (troubleshooting, 8)
- metadata_poisoning 告警时拦截并审查: L15/c:157-158, L15/d:99
- rug_pull 告警时隔离直至重新批准: L15/c:162-163, L15/d:97
- unapproved 告警时隔离等待审查: L15/c:160-161, L15/d:96
- shadowing 告警时使用 notes.search 等命名空间: L15/c:164-166, L15/d:98, 111-116
- -32020 请求头不匹配在后端、RBAC 与限流前拦截: L15/d:75, L15/c:237-241
- 仅支持 URL 引导时表单请求返回 -32021: L15/d:190
- requestState 绑定精确参数，不匹配时拒绝: L15/d:192, L15/c:330
- 缺少内容来源元数据，对每次工具调用运行校验器: PI/d:63, 55

## 资源服务器的校验顺序 (flow, 7)
1. jwt_decode 失败返回 401 malformed: L18/c:486-489
2. 在拉取 JWKS 前检查 iss 白名单: L18/c:491-495
3. 在 jwks_cache 查找 kid，未命中时调用一次 refresh_jwks: L18/c:496-507
4. jwt_verify 失败返回 bad signature: L18/c:512-513
5. aud 受众不匹配: L18/c:514-515
6. exp 已过期: L18/c:516-517
7. 403 insufficient_scope 附带所需作用域: L18/c:518-519

## 带 PKCE 的授权码流程 (flow, 7)
1. 获取受保护资源元数据与声明的签发方: L16/d:61
2. 用 pkce_pair 生成 code_verifier 与 S256 code_challenge: L16/d:149-150, L16/c:90-94
3. 发送 client_id、redirect_uri、scope、code_challenge 与 resource: L16/d:151
4. 返回 code 与 iss: L16/d:152
5. 精确比对 iss，不匹配则丢弃: L16/d:153, 163, L16/c:572-573
6. 用 code_verifier、相同重定向 URI 与 resource 换取令牌: L16/d:154
7. 按 (issuer, resource) 存储令牌: L16/d:155, L16/c:580

## 代码中的安全任务 (task-table, 8)
- 计算描述符摘要 descriptor_digest(tool): L15/c:129
- 对照固定摘要扫描目录 scan_catalog(catalog, approved): L15/c:146-149
- 扫描单条描述 scan_description(description): L15/c:134
- 生成 PKCE 密钥对 verifier, challenge = pkce_pair(): L16/c:90, 563
- 403 时作用域提权调用 client.call_with_step_up(tool, server, auth): L16/c:584, 621
- 校验令牌 server.validate(bearer_token, required_scope=...): L18/d:245
- 刷新公钥集 server.refresh_jwks(): L18/c:461, 703
- 运行单元测试 python3 -m unittest discover code/tests -v: L15/d:251, L16/d:255

## PVE：执行前先校验 (annotated-code, 10 lines)
- Validator 的 allowed_tools 与 sensitive_tools: PI/c:49-51, 114-117
- 构造 intent 为 research 的 ToolCall search: PI/c:125-126
- 来源为 user_message 的 Content 跳过扫描: PI/c:62-64, 128
- validator.assess 校验白名单、参数与检索内容: PI/c:53-72, 129
- 批准后调用 executor.run: PI/c:78-82, 131-132
- looks_like_directive 返回命中标记或 None: PI/c:31-38
- memory_write_guard(MemoryWrite(...)) 拒绝指令形态写入: PI/c:98-106, 162-166

## 客户端注册路径对比 (comparison, 6 rows)
- 优先级：预注册优先，其次 CIMD，DCR 为已弃用回退: L16/d:86, L18/d:130
- 客户端 ID 来源：运维配置、带路径 HTTPS URL、POST /register: L18/d:130, L16/d:103, L18/d:137, 153
- AS 元数据字段 client_id_metadata_document_supported 与 registration_endpoint: L18/d:80
- application_type 在 CIMD 中可选，在 DCR 中必填 native 或 web: L16/d:103, 113-126
- 切换新签发方：新凭据、可移植 CIMD URL、重新注册: L16/d:141-143
- 主要风险：CIMD 拉取 SSRF、垃圾注册与注册令牌窃取: L16/d:105, L18/d:125, 170-172

## 七类攻击面 (concepts, 7)
- 元数据投毒: L15/d:32
- 描述符拉地毯: L15/d:33
- 跨服务器遮蔽: L15/d:34
- 请求头与正文混淆: L15/d:35
- 能力越权误判: L15/d:36
- MRTR 状态篡改: L15/d:37
- 身份混淆: L15/d:38

## 规则 (tips, 7)
- 每次请求在 Authorization 头中携带 bearer，绝不放入 URL: L16/d:47
- stdio 不使用 OAuth 流程: L16/d:45
- 禁止令牌透传: L16/d:234
- iss 精确比对不做大小写折叠、斜杠或端口变更: L16/d:163
- 刷新与轮换职责分离: L18/d:217-218
- 内省不可用时故障关闭，绝不返回 active true: L18/d:276
- 二选一原则: L15/d:200-206

## 常见问题 (qa, 5)
- clientInfo 为客户端自报信息: L15/d:61
- 哈希固定只证明稳定性而非安全性: L15/d:101
- PKCE 无法阻止混淆攻击: L18/d:306
- 能力声明仅表示兼容性: L15/d:122
- 提示词指令不是强制执行: PI/d:65

## 缩写与标准 (glossary, 8)
- CIMD 客户端 ID 元数据文档: L16/d:287, L18/d:376
- DCR RFC 7591 已弃用: L18/d:377
- PKCE 保护授权码机制: L16/d:290
- JWKS 从 jwks_uri 获取并按 kid 索引: L18/d:378
- RFC 9728 受保护资源元数据: L16/d:286
- RFC 8707 资源指示器: L16/d:292
- RFC 9207 返回 iss 防止混淆: L18/d:384
- PVE 提示词-校验器-执行器: PI/d:113
