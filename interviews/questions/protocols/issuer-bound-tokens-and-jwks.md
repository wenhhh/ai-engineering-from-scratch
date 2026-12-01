---
id: issuer-bound-tokens-and-jwks
title: 双签发者、单资源服务器与零中断密钥轮换
card: protocols
kind: design
level: 4
roles: [agentic-ai-engineer, forward-deployed-ai-engineer]
rounds: [system-design, design-review]
tags: [mcp, oauth, cimd, audience, jwks, issuer]
minutes: 15
lessons: [phases/13-tools-and-protocols/16-mcp-security-oauth-2-1, phases/13-tools-and-protocols/18-mcp-auth-production]
manuals: []
practice: []
cheatsheet: [mcp-security-auth]
related: [protocols/header-body-mismatch-order, protocols/descriptor-pin-rug-pull]
updated: 2026-11-03
---

你部署了一个远程 MCP 服务器，需要同时接收来自员工与合作伙伴两个授权服务器的令牌。请设计客户端登记、逐请求令牌校验和密钥处理机制，确保三条底线成立：为兄弟 MCP 服务器签发的令牌必须被拒绝；签名密钥轮换不能引起服务中断；被引导到恶意令牌端点的客户端绝不会交出授权码。

## Short answer

发布同时列出两个签发者的 RFC 9728 受保护资源元数据，并将该列表作为签发者白名单。当客户端与对应签发者存在显式合作关系时，使用预注册凭据登记；否则在签发者支持时使用客户端 ID 元数据文档（CIMD）；仅将已弃用的动态注册作为显式配置回退方案并声明正确的 `application_type`。每次请求都要校验固定的 `iss`、等于本服务器规范资源 URI 的 `aud`、`exp` 以及工具所需的作用域：无效令牌返回 `401`，有效但缺少作用域的令牌返回 `403` 与 `insufficient_scope`。按计划定时刷新 JWKS，遇到未知 `kid` 时仅同步重拉一次；同时客户端必须在重定向前记录预期签发者，并在兑换授权码前按精确字符串比对授权响应中返回的 RFC 9207 `iss`。

## Full answer

### 发现流程与部署门禁

客户端从 MCP 资源 URL 出发，获取 RFC 9728 文档，选择一个已通告的授权服务器并拉取其 RFC 8414 元数据。构造 well-known URL 时必须保留资源路径：挂载在 `/mcp` 路径的资源会解析到同一主机下的 `/.well-known/oauth-protected-resource/mcp`。信任签发者前先机械核查元数据：必须通告 `S256` 否则中止，`response_types_supported` 须为 `["code"]`，且至少存在一种登记路径。

### 登记优先级

| 路径 | 适用条件 | 说明 |
|---|---|---|
| 预注册客户端 | 与该签发者存在显式合作关系 | 凭据按签发者索引存储 |
| 客户端 ID 元数据文档（CIMD） | 签发者通告支持该机制 | 带路径的 HTTPS URL 即为 `client_id`，且文档内的 `client_id` 必须与之相等 |
| 动态客户端注册 | 以上两者均不具备 | 已弃用；须声明 `native` 或 `web`；绝不能在 CIMD 失败后静默回退 |

拉取 CIMD 对签发者而言属于易受 SSRF 影响的敏感操作。签发者生成的凭据必须按精确签发者保存，访问令牌则按 `(issuer, resource)` 索引。如果发现结果从一个签发者切换到了另一个，必须重新评估信任关系，绝不能把第一个签发者的密钥、注册令牌或访问令牌发给第二个。CIMD URL 具备可移植性，因为它由客户端自行托管而非签发者铸造。

### 每次请求的校验规则

```text
token.iss in protected_resource_metadata.authorization_servers
token.aud == canonical MCP resource URI
token.exp in the future
required scope present
```

缺失 `aud` 一律拒绝，绝不能视作通配符。重放演练：把发给 `notes.example.com` 的令牌提交给 `tasks.example.com`，它会通过签发者检查但在受众检查时失败，服务器返回 `401`，并附带 `WWW-Authenticate: Bearer error="invalid_token"` 及 `resource_metadata` 指针。规范将这称为访问令牌特权限制。绝不要把入站令牌直接转发给下游 API，而应另行获取下游令牌。

### 在签发者轮换，在服务器刷新

签发者通过先发布新密钥、再退役旧密钥的方式轮换，因此同时存在两个密钥才是稳态。资源服务器只负责刷新：定时任务覆盖写入 `cache[issuer] = {keys, fetched_at}`，遇到未知 `kid` 的令牌时触发一次同步重拉，若仍找不到该密钥则直接失败。绝不要将缓存未命中直接绑定到轮换并签发新密钥，因为新密钥依然匹配不上，而且攻击者挑选的任意 `kid` 值会演变成密钥生成型的拒绝服务攻击。

### 防御混淆攻击的防线在客户端

恶意授权服务器会诱导客户端把诚实签发者的授权码提交到攻击者的令牌端点。PKCE 拦不住这种攻击，因为客户端会把 `code_verifier` 一起交给被引导到的任何端点。客户端必须在重定向前记录预期签发者，并在向任何地方发送授权码之前，以纯字符串精确比对返回的 `iss`（不做大小写折叠，也不做斜杠或端口规范化）。

### 明确的故障策略

| 故障情形 | 处置行为 |
|---|---|
| 定时 JWKS 刷新失败，但已知 `kid` 仍在缓存中 | 仅在声明的容忍过期窗口内继续服务 |
| 遇到未知 `kid` 且那一次同步刷新失败 | 拒绝请求 |
| 不透明令牌的内省接口不可用 | 故障关闭（fail closed）；绝不把网络错误转成 `active: true` |
| 签发者元数据发生意外变更 | 停止新的登记与令牌获取 |

## Follow-ups

- **Level 3:** 为什么按连接做一次令牌校验是不够的？ Expected: 协议没有会话概念；每个请求都自带 Bearer 令牌，必须独立校验。
- **Level 3:** 某个工具需要权限提升（scope step-up），服务器返回什么？ Expected: 返回 `403` 与 `WWW-Authenticate: Bearer error="insufficient_scope"`，指明所需作用域和 `resource_metadata` URL；客户端获取授权同意后，携带新的请求 ID 重试。
- **Level 4:** 两次并发权限提升产出了两枚带有不同作用域的令牌，校验器该以哪枚为准？ Expected: 严格以当前请求所提交的那枚令牌为准，绝不反查「用户当前作用域」，以免打开检查时点竞态窗口。
- **Level 4:** 合作方签发者在发现文档中更改了其签发者 URL，客户端可以复用什么？ Expected: 只能复用具有可移植性的 CIMD URL；此前由旧签发者颁发的凭据、注册令牌和访问令牌一律作废，客户端必须重新登记。

## Wrong answers

- "只要来自我们自己的身份提供方，任何令牌都可以接受。" 为兄弟服务器签发的令牌同样能通过签发者检查，只有受众（audience）校验才能将其拦截。
- "启动时拉取一次 JWKS 就够了。" 下一次密钥轮换后，校验器在重启前会拒绝所有令牌；必须按计划定时刷新并在未命中时补刷一次。
- "CIMD 校验失败时自动回退到动态注册。" 安全校验失败绝不能降级选择更弱的登记路径，是否回退必须是显式的配置决策。

## Taught in

[MCP 授权 OAuth 2.1 课程](../../../phases/13-tools-and-protocols/16-mcp-security-oauth-2-1/)搭建了客户端登记与授权流，而[生产环境中的 MCP 授权课程](../../../phases/13-tools-and-protocols/18-mcp-auth-production/)补充了 JWKS 刷新、受众重放防护以及故障策略表。
