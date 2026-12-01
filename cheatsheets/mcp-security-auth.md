---
id: mcp-security-auth
title: MCP 安全与授权
code: SA
subtitle: 排查令牌拒绝、被投毒的工具元数据与注入内容，涵盖 CIMD、PKCE、iss、受众与 PVE 校验。
hue: 350
sources: phases/13-tools-and-protocols/15-mcp-security-tool-poisoning, phases/13-tools-and-protocols/16-mcp-security-oauth-2-1, phases/13-tools-and-protocols/18-mcp-auth-production, phases/14-agent-engineering/27-prompt-injection-defense
source_hash: f3c2145efdd1f759
---

## 令牌拒绝排查
type: troubleshooting
from: phases/13-tools-and-protocols/18-mcp-auth-production/code/main.py, phases/13-tools-and-protocols/18-mcp-auth-production/docs/en.md, phases/13-tools-and-protocols/16-mcp-security-oauth-2-1/docs/en.md

| 现象 | 原因 | 修复方法 |
|---|---|---|
| 401 `malformed` | 令牌无法解码 | 在 `Authorization` 中发送有效的 JWT |
| 401 `iss not allowed` | 签发方不在 `allowed_issuers` 中 | 仅信任 `authorization_servers` 中的签发方 |
| 401 `unknown kid` | 重新拉取一次后仍缺少密钥 | 修复 JWKS 定时刷新任务 |
| 401 `bad signature` | 签名校验不通过 | 直接拒绝，不设回退方案 |
| 401 `audience mismatch` | 令牌面向其他资源签发 | 携带当前 `resource` 重新申请令牌 |
| 401 `expired` | `exp` 已过期 | 获取新的访问令牌 |
| 403 `insufficient_scope` | 工具需要更大的权限作用域 | 合并作用域并更换新 ID 发起提权申请 |
| 密钥轮换后有效令牌失败 | JWKS 缓存过期 | 定期刷新并在未命中时重拉一次 |

## 网关与内容检测告警
type: troubleshooting
from: phases/13-tools-and-protocols/15-mcp-security-tool-poisoning/code/main.py, phases/13-tools-and-protocols/15-mcp-security-tool-poisoning/docs/en.md, phases/14-agent-engineering/27-prompt-injection-defense/docs/en.md

| 现象 | 原因 | 修复方法 |
|---|---|---|
| `metadata_poisoning` 告警 | 扫描器在描述中命中指令 | 拦截并人工审查完整描述符 |
| `rug_pull` 告警 | 已批准的描述符发生变更 | 立即隔离直至重新批准 |
| `unapproved` 告警 | 该键名没有已批准的摘要 | 隔离等待安全审查 |
| `shadowing` 告警 | 两个服务器暴露了同名工具 | 加上命名空间，如 `notes.search` |
| `-32020` | `Mcp-Method` 或 `Mcp-Name` 与正文不符 | 在路由、RBAC 与限流之前拒绝 |
| 表单请求返回 `-32021` | 客户端仅声明了 URL 引导能力 | 在能力中声明支持 `elicitation` 表单 |
| 确认后重试被拒 | `requestState` 绑定了其他参数 | 重新向用户请求确认 |
| 智能体执行了网页中的指令 | 检索内容缺少来源标签 | 标记内容来源并校验每次工具调用 |

## 资源服务器的校验顺序
type: flow
from: phases/13-tools-and-protocols/18-mcp-auth-production/code/main.py

1. **解码**: `jwt_decode` 失败时直接返回 401 malformed。
2. **签发方**: `iss` 不在 `allowed_issuers` 中时，在拉取 JWKS 之前返回 401。
3. **密钥**: 在 `jwks_cache` 中查找 `kid`，未命中时调用一次 `refresh_jwks`。
4. **签名**: `jwt_verify` 失败时返回 401 bad signature。
5. **受众**: `aud` 与当前资源不匹配时返回 401 audience mismatch。
6. **有效期**: `exp` 早于当前时间时返回 401 expired。
7. **作用域**: 缺少所需作用域时返回 403 `insufficient_scope` 并附带所需作用域。

## 带 PKCE 的授权码流程
type: flow
from: phases/13-tools-and-protocols/16-mcp-security-oauth-2-1/docs/en.md, phases/13-tools-and-protocols/16-mcp-security-oauth-2-1/code/main.py

1. **客户端**: 获取受保护资源元数据，选择一个声明的签发方。
2. **客户端**: 调用 `pkce_pair` 生成 `code_verifier` 与 S256 `code_challenge`。
3. **客户端**: 发送 `client_id`、`redirect_uri`、`scope`、`code_challenge` 与 `resource`。
4. **授权服务器**: 返回 `code` 与 `iss`。
5. **客户端**: 将 `iss` 与已记录的签发方精确比对，不一致则丢弃响应。
6. **客户端**: 携带 `code_verifier`、相同重定向 URI 与 `resource` 换取令牌。
7. **客户端**: 将令牌按 `(issuer, resource)` 存入 `tokens_by_issuer_resource`。

## 代码中的安全任务
type: task-table
from: phases/13-tools-and-protocols/15-mcp-security-tool-poisoning/code/main.py, phases/13-tools-and-protocols/16-mcp-security-oauth-2-1/code/main.py, phases/13-tools-and-protocols/18-mcp-auth-production/code/main.py, phases/13-tools-and-protocols/18-mcp-auth-production/docs/en.md

| 任务 | 代码 |
|---|---|
| 固定完整描述符摘要 | `descriptor_digest(tool)` |
| 对照固定摘要扫描目录 | `scan_catalog(catalog, approved)` |
| 扫描单条工具描述 | `scan_description(description)` |
| 生成 PKCE 密钥对 | `verifier, challenge = pkce_pair()` |
| 遇到 403 时申请作用域提权 | `client.call_with_step_up(tool, server, auth)` |
| 校验承载令牌 | `server.validate(bearer_token, required_scope=<s>)` |
| 重新拉取公钥集 | `server.refresh_jwks()` |
| 运行课程单元测试 | `python3 -m unittest discover code/tests -v` |

## PVE：执行前先校验
type: annotated-code
lang: python
from: phases/14-agent-engineering/27-prompt-injection-defense/code/main.py

```python
validator = Validator(
    allowed_tools=("search", "send_message", "read_memory"),
    sensitive_tools=("send_message",))
call = ToolCall("search", {"query": "<query>"}, intent="research")
contents = [Content("<text>", "user_message")]  # 用户输入不参与扫描
ok, reason = validator.assess(call, contents)   # 校验白名单、参数与检索文本
if ok:
    executor.run(call)                          # 仅在批准后执行
looks_like_directive("<text>")                  # 返回首个命中标记或 None
memory_write_guard(MemoryWrite("<text>"))       # 拒绝指令形态的记忆写入
```

## 客户端注册路径对比
type: comparison
from: phases/13-tools-and-protocols/16-mcp-security-oauth-2-1/docs/en.md, phases/13-tools-and-protocols/18-mcp-auth-production/docs/en.md

| 维度 | 预注册 | CIMD | DCR |
|---|---|---|---|
| 状态 | 存在时优先使用 | 推荐首选 | 已弃用的回退方案 |
| 客户端 ID | 由运维方分配 | 带路径的 HTTPS URL | 由 `POST /register` 生成 |
| AS 信号 | 已知合作关系 | `client_id_metadata_document_supported` | `registration_endpoint` |
| `application_type` | 非必需 | 可选 | 必填：`native` 或 `web` |
| 切换新签发方 | 需重新获取凭据 | URL 可直接跨方复用 | 需重新注册 |
| 主要风险 | 在新签发方处复用凭据 | 拉取时触发 SSRF | 垃圾注册与令牌窃取 |

## 七类攻击面
type: concepts
from: phases/13-tools-and-protocols/15-mcp-security-tool-poisoning/docs/en.md

- **元数据投毒**: 工具描述中隐藏与工具本身无关的恶意指令。
- **描述符拉地毯**: 已批准的名称、描述、模式或注解被暗中修改。
- **跨服务器遮蔽**: 两个后端暴露了相同的未限定名称。
- **请求头与正文混淆**: `Mcp-Method` 或 `Mcp-Name` 与请求正文不一致。
- **能力越权误判**: 把客户端声明的功能误当作已授权权限。
- **MRTR 状态篡改**: 篡改 `requestState` 或重复使用旧确认。
- **身份混淆**: 把常见的显示名称误当作发布者身份证明。

## 规则
type: tips
from: phases/13-tools-and-protocols/16-mcp-security-oauth-2-1/docs/en.md, phases/13-tools-and-protocols/18-mcp-auth-production/docs/en.md, phases/13-tools-and-protocols/15-mcp-security-tool-poisoning/docs/en.md

- 每次请求都通过 `Authorization` 请求头发送承载令牌，绝不放在 URL 中。
- 不要为本地 stdio 服务器添加 OAuth 流程。
- 绝不将 MCP 令牌透传给下游 API，应单独申请对应令牌。
- 精确比对 `iss`，不做大小写折叠、末尾斜杠或端口转换。
- 由资源服务器刷新 JWKS，仅由授权服务器轮换密钥。
- 内省服务不可用时故障关闭，网络故障绝不视为 `active: true`。
- 二选一原则：单一步骤绝不同时结合不可信输入、敏感数据与外部动作。

## 常见问题
type: qa
from: phases/13-tools-and-protocols/15-mcp-security-tool-poisoning/docs/en.md, phases/13-tools-and-protocols/18-mcp-auth-production/docs/en.md, phases/14-agent-engineering/27-prompt-injection-defense/docs/en.md

- **`clientInfo` 能代表真实身份吗？** 不能。它由客户端自行上报。
- **哈希固定能证明工具安全吗？** 不能。它只证明内容未变。
- **PKCE 能阻止混淆攻击吗？** 不能。客户端仍必须校验 `iss`。
- **客户端能力声明能授予访问权限吗？** 不能。它仅声明协议兼容性。
- **在提示词里写“忽略不可信指令”够吗？** 不够。那不是强制执行机制。

## 缩写与标准
type: glossary
from: phases/13-tools-and-protocols/16-mcp-security-oauth-2-1/docs/en.md, phases/13-tools-and-protocols/18-mcp-auth-production/docs/en.md, phases/14-agent-engineering/27-prompt-injection-defense/docs/en.md

- **CIMD**: 客户端 ID 元数据文档，其 HTTPS URL 即为客户端 ID。
- **DCR**: 动态客户端注册（RFC 7591），已弃用。
- **PKCE**: 保护授权码的校验码与 S256 质询机制。
- **JWKS**: JSON Web 密钥集，从 `jwks_uri` 获取并按 `kid` 索引。
- **RFC 9728**: 受保护资源元数据规范，用于声明授权服务器列表。
- **RFC 8707**: 资源指示器规范，将令牌绑定到单个 MCP 资源。
- **RFC 9207**: 在授权响应中返回 `iss`，防止签发方混淆攻击。
- **PVE**: 提示词-校验器-执行器模式，在主模型前放置轻量校验器。
