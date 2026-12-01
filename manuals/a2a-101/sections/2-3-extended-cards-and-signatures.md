# 扩展名片与签名

> `GetExtendedAgentCard` 向通过认证的调用方返回更完整的名片，而 `signatures` 让任何调用方都能验证名片确实由其发布者签发。

规划器持有一个 Bearer 令牌，并读取了 `deployer` 的公开名片。该名片带有一条签名，且其 `extendedAgentCard` 标志表明经过认证的调用方可以看到更多信息。

学完本节后，你将能够获取扩展名片，并按照规范的要求对名片进行签名和验签。

## GetExtendedAgentCard {#s-extended-cards-and-signatures-getextendedagentcard}

**扩展名片（Extended Card）：** 智能体通过 `GetExtendedAgentCard` 返回给已认证调用方的更完整名片，包含比公开名片更详尽的信息或更多技能 {{spec §3.1.11}}。

该调用需要凭据。客户端必须使用公开名片在 `AgentCard.securitySchemes` 和 `AgentCard.security` 中声明的某一种方案来认证请求 {{spec §3.1.11}}。这条规则仍写着 `security`，而 1.0 已将其替换为 `securityRequirements` {{proto AgentCard}}（[冲突 D6](#s-ref-sources)）。[PR #2046](https://github.com/a2aproject/A2A/pull/2046) 修复了 main 分支上的第 8.5 节示例，而第 3.1.11 节的正文仍然写着 `security`。

附录 A.2.2 将 0.3 版的标志称为 `supportsExtendedAgentCard`，而迁移指南写的是 `supportsAuthenticatedExtendedCard` {{spec §A.2.2}} {{docs whats-new-v1}}（[冲突 D40](#s-ref-sources)）。规范正文给新标志分配了字段编号 5，而 proto 使用的是 4 {{spec §1.4}} {{proto AgentCapabilities}}（[冲突 D7](#s-ref-sources)）。

[图](#fig-extended-card) 展示了 `deployer` 先是在缺少令牌时拒绝调用，随后在附带令牌后返回了不包含 `signatures`、但增加了第二个技能的完整名片。

```figure
id: fig-extended-card
kind: sequence
title: 通过认证获取扩展名片
claim: 同一个 `GetExtendedAgentCard` 调用在运行任何 A2A 方法之前因缺少令牌而返回 HTTP 401，一旦附带令牌便返回包含第二个技能的名片。
caption: 时间自上而下推进。步骤 1 和 2 来自捕获的智能体名片。步骤 3 和 4 是扩展名片捕获文件中的第 1 次交互，步骤 6 和 7 是第 2 次交互。令牌来自 A2A 之外的平台团队。
```

```listing
title: 附带令牌调用 GetExtendedAgentCard 及其新增的技能
source: capture/out/18-extended-card.http
lang: http
note: 第 2 次交互，裁剪至只保留令牌和第二个技能。名片其余部分与公开名片一致，只是去掉了 signatures。
---
### 2 · GetExtendedAgentCard: with a token
…
Authorization: Bearer dpl_test_7c1e4b
…
HTTP/1.1 200 OK
…
      {
        "id": "rollback",
        "name": "Roll back a deploy",
        "description": "Return staging to the previous build. Shown only to authenticated callers.",
        "tags": [
          "deploy",
          "rollback"
        ]
      }
```

客户端应当用扩展名片替换其缓存的公开名片。该替换在整个已认证会话期间有效，直到名片的 `version` 发生变化为止 {{spec §3.1.11}}。此类名片不应包含一旦泄露即可被攻击者利用的敏感信息 {{spec §13.3}}。如果名片声明了该标志但服务端并未配置扩展名片，则会返回 `ExtendedAgentCardNotConfiguredError`（错误码 `-32007`） {{spec §3.3.4}} {{spec §5.4}}。

官方 SDK 将凭据校验交给了宿主方，下表列出了当宿主方不添加任何拦截逻辑时谁能收到名片。

| SDK | 宿主方未加校验时谁能收到扩展名片 |
|---|---|
| Python 1.2.2 | 任何调用方。`extended_card_modifier` 钩子会收到调用上下文，并可动态修改名片 {{sdk src/a2a/server/request_handlers/default_request_handler_v2.py}}。 |
| Go v2.6.0 | 任何调用方。可通过 `CallInterceptor` 或名片生成器拒绝该调用 {{sdk-go a2asrv/handler.go at v2.6.0}}。 |
| Java v1.4.0.Final | 按设计，核心处理器放行任何调用方。Quarkus 参考服务端将该路由标记为 `@Authenticated` {{sdk-java SECURITY.md at v1.4.0.Final}} {{sdk-java reference/jsonrpc/src/main/java/org/a2aproject/sdk/server/apps/quarkus/A2AServerRoutes.java at v1.4.0.Final}}。 |
| JS v1.3.0 | 名片为静态对象时放行已认证用户，其他调用方无报错直接收到公开名片。使用提供函数时由函数自行决定 {{sdk-js src/server/request_handler/default_request_handler.ts at v1.3.0}}。 |
| .NET v1.0.0-preview2 | 默认无人能获取，因为该方法直接抛出 `ExtendedAgentCardNotConfiguredError`。应用需重写该方法并自行校验 {{sdk-dotnet src/A2A/Server/A2AServer.cs at v1.0.0-preview2}}。 |
| Rust a2a-server-lf-v0.5.1 | 任何调用方。解析器可以看到请求头并据此调整名片 {{sdk-rust a2a-server/src/handler.rs at a2a-server-lf-v0.5.1}}。 |

## 为名片签名 {#s-extended-cards-and-signatures-signing-a-card}

**名片签名（Card Signature）：** `signatures` 中的可选条目，保存依据 RFC 7515 对该名片计算的 JSON Web Signature {{spec §8.4}}。

每个条目包含 base64url 编码的 `protected` 头和 `signature` {{proto AgentCardSignature}}，验证方按照三条规则从收到的名片重建被签名的字节序列 {{spec §8.4.1}}：

1. **字段存在性。** 标记为 `REQUIRED` 的字段必须始终保留，即使其值为默认值 {{spec §8.4.1}}。带有 `optional` 关键字的字段只要被显式设置就保留，其他处于默认值的字段则被丢弃。
2. **RFC 8785。** JSON 规范化方案（JCS）对对象键排序、为每个值固定唯一格式，并移除所有空白字符 {{spec §8.4.1}}。
3. **不包含签名字段。** 必须从被签名内容中排除 `signatures` 字段，因为签名无法覆盖它自身 {{spec §8.4.1}}。

受保护的头部包含 `alg`、`typ` 和 `kid` {{spec §8.4.2}}，其中关于 `typ` 的那一行在 MUST 小标题下却写了 SHOULD（[冲突 D20](#s-ref-sources)）。可选的 `jku` 指向存放公钥的 JSON Web Key Set {{spec §8.4.2}}。

签名时，用英文句号拼接 base64url 头部和规范化载荷，并使用 `kid` 指定的密钥对该输入进行签名 {{spec §8.4.2}}。

```listing
title: deployer 名片的规范化、签名与校验过程
source: capture/out/17-signed-card.txt
lang: text
note: 载荷与签名输入在行内做了截断。第 2 步为了可读性在头部打印了空格，实际编码的字节中不含空格。
---
# 1. canonical payload (RFC 8785): the card without signatures, keys sorted, no spaces
{"capabilities":{"extendedAgentCard":true,"streaming":true},…"version":"1.4.1"}

# 2. protected header, decoded
{"alg": "HS256", "typ": "JOSE", "kid": "deployer-key-1"}

# 3. JWS signing input: BASE64URL(header) '.' BASE64URL(payload)
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpPU0UiLCJraWQiOiJkZXBsb3llci1rZXktMSJ9.eyJjYXBhYmlsaXRpZXMiOnsi…

# 4. the signature entry published in the card
{
  "protected": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpPU0UiLCJraWQiOiJkZXBsb3llci1rZXktMSJ9",
  "signature": "yPk834ji_dOVmxElhzV3yTYBT9NVp8Bx1j5K0LQmOww"
}

# 5. verify the published card: True
# 6. verify after changing the description to name production: False
```

套件使用 `HS256` 签名，正如[套件 README](manuals/a2a-101/capture/README.md) 所列出的那样。真实名片应使用 `ES256` 或 `RS256` {{spec §8.4.2}}，因为使用 HMAC 时验证方会持有签名密钥。

## 验证名片 {#s-extended-cards-and-signatures-verifying-a-card}

验签包含六个 MUST 步骤 {{spec §8.4.3}}。它们提取一条签名，根据 `kid` 和 `jku` 或从可信存储中获取公钥，并对照重建的载荷进行校验。

重建时请应用规则 1。签名步骤和验签步骤中仍都写着移除具有默认值的属性 {{spec §8.4.2}} {{spec §8.4.3}}（[冲突 D21](#s-ref-sources)，已在 [issue #2249](https://github.com/a2aproject/A2A/issues/2249) 中登记）。

套件的校验在已发布名片上通过，而在将描述改为提及 production 的副本上失败，因为规范化后的字节发生了变化。[图](#fig-card-signature) 展示了这两次校验。

```figure
id: fig-card-signature
kind: flow
title: 为 deployer 名片签名与验签
claim: 签名覆盖去掉 `signatures` 后名片的 RFC 8785 字节流，因此修改描述会改变这些字节并导致验签失败。
caption: 上半部分先从左到右再向下阅读，下半部分从左到右阅读。步骤 5 和 6 是签名名片捕获文件的最后两行。各项值缩短为 8 个字符。
```

客户端在信任一张 Agent Card 之前应当至少验证一条签名 {{spec §8.4.3}}，且绝不使用已过期或已吊销的密钥。请像参考 SDK 那样为验证器提供一个显式的允许算法列表，以防止算法混淆攻击 {{sdk src/a2a/utils/signing.py}}。[安全要求](#s-security-requirements) 讨论了名片伪造风险。

```takeaways
- 调用 `GetExtendedAgentCard` 时附上名片声明的凭据，并在服务端为其前置认证检查。
- 对去掉 `signatures` 后名片的 RFC 8785 字节进行签名，使用 `ES256` 或 `RS256` 并公布公钥。
- 信任名片前至少验证一条签名，并显式限制允许的签名算法列表。
```

Sources: 本节参考来源：spec §1.4, §3.1.11, §3.3.4, §5.4, §8.4, §8.4.1, §8.4.2, §8.4.3, §13.3, §A.2.2 (research/sources/specification.md); proto AgentCard, AgentCapabilities, AgentCardSignature (research/sources/a2a.proto); docs/whats-new-v1.md at v1.0.1; sdk src/a2a/server/request_handlers/default_request_handler_v2.py, src/a2a/utils/signing.py; sdk-go a2asrv/handler.go at v2.6.0; sdk-java SECURITY.md, reference/jsonrpc/src/main/java/org/a2aproject/sdk/server/apps/quarkus/A2AServerRoutes.java at v1.4.0.Final; sdk-js src/server/request_handler/default_request_handler.ts at v1.3.0; sdk-dotnet src/A2A/Server/A2AServer.cs at v1.0.0-preview2; sdk-rust a2a-server/src/handler.rs at a2a-server-lf-v0.5.1; capture/README.md, capture/run.py; capture/out/01-agent-cards.http, 17-signed-card.txt, 18-extended-card.http
