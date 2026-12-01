---
id: card-changed-in-transit
title: 一张宣称可部署到生产环境的智能体卡片
card: scenarios
kind: incident
level: 3
roles: [agentic-ai-engineer, forward-deployed-ai-engineer]
rounds: [debugging, design-review]
tags: [a2a, agent-card, signatures, jws, prompt-injection, trust]
minutes: 25
lessons: [phases/18-ethics-safety-alignment/15-indirect-prompt-injection]
manuals: []
practice: []
cheatsheet: [a2a]
related: [scenarios/polling-a-parked-task]
updated: 2026-11-03
system:
  version: A2A 1.0.1 with the manual's capture kit (the test-runner, code-reviewer and deployer agents)
  model: no model; the agents are deterministic fixtures
  hardware: one machine, localhost, no network
source:
  - manuals/a2a-101/capture/out/17-signed-card.txt
  - manuals/a2a-101/capture/out/18-extended-card.http
  - manuals/a2a-101/capture/out/01-agent-cards.http
  - manuals/a2a-101/capture/out/08-rejected.http
  - manuals/a2a-101/sections/2-3-extended-cards-and-signatures.md
  - manuals/a2a-101/sections/6-1-security-schemes-and-in-task-authorization.md
---

## Situation

某规划器在启动时拉取各智能体卡片并据此制订执行计划。这些卡片会经过另一个团队运维的缓存代理，而规划器把读到的每张卡片都当成描述智能体能力的可信依据。某天早上，规划器将发布步骤委派为 `Deploy build 2026.10.06-1 to production`，因为它手里的部署器卡片副本声称该智能体可将带标签的构建直接发布到生产环境。部署器拒绝了请求。发布随即卡住，值班工程师排查发现，代理上的卡片副本与智能体自身返回的卡片之间仅相差一个词。

部署器卡片原本带有签名，但规划器团队从未检查过它。卡片加载器解析 JSON 后丢弃了不认识的字段，直接开始规划。你手头有公开发布的卡片、智能体本人对已认证卡片请求的答复、那次拒绝响应，以及套件对卡片进行规范化、签名与验签（含在描述改为生产环境后副本上执行校验）的记录。

## Evidence

- [已发布部署器卡片中的技能与签名字段](evidence/skills-and-signature.txt)
- [部署器自身向已认证调用方返回的内容](evidence/the-agent-when-asked.txt)
- [规范化载荷与解码后的受保护头部](evidence/canonical-and-header.txt)
- [验证器重建被签名摘要字节遵循的三条规则](evidence/verify-rules.txt)
- [已发布的签名条目及两次验证结果](evidence/signature-and-two-checks.txt)
- [客户端何时验证以及允许使用哪些算法](evidence/verify-first.txt)
- [部署器对生产发布请求的拒绝响应](evidence/rejected-production-deploy.txt)

## Questions

1. 已发布卡片声称部署器能做什么，而携带令牌询问智能体时它自己又是怎么说的？
2. 签名覆盖了哪些内容，又排除了哪部分内容？
3. 两次校验一次返回 True、一次返回 False。两者之间改变了什么，为什么仅仅一个词就会影响结果？
4. 为什么采集套件使用 HS256 签名，以及为什么这在实际部署中不可接受？
5. 签名验证应当放在规划器启动流程的哪个位置，验证失败时又该如何处理？
6. 部署器已经拒绝了生产发布请求。为什么不能把这次拒绝当作防线？

## Walkthrough

1. **查看已发布卡片。** 技能名为 `Deploy a build`，其描述写明在操作员批准后将一个带标签的构建部署到预发布环境（staging）。标签为 `deploy` 和 `staging`，示例也是预发布部署。技能下方是包含一条记录的 `signatures` 列表：由受保护头部 `protected` 和签名值 `signature` 组成。只有携带持票人令牌（bearer token）的调用方才能拿到的扩展卡片也给出了相同描述：在操作员批准后部署到预发布环境。唯独代理缓存里的副本写着生产环境。
2. **查看规范化载荷。** 它是去掉签名字段后的完整卡片，按键名排序且不含多余空格，符合 RFC 8785 定义。其中的描述文字写的是预发布环境。解码后的受保护头部给出 `alg` 为 HS256、`typ` 为 JOSE、`kid` 为 deployer-key-1。签名输入将 base64url 编码的头部与 base64url 编码的载荷用句点拼接起来。
3. **梳理三条规则。** 验证器从收到的卡片重新构造这串字节。所有必填（REQUIRED）字段都会存在，即使取值只是默认值。JSON 规范化方案固定了每个值的排列顺序与序列化格式。`signatures` 字段被排除在外，因为签名无法覆盖自身。因此签名绑定了卡片上的其余所有字段，描述文字自然也在其中。
4. **对比两次验证结果。** 在原始已发布卡片上校验返回 True。在被篡改的副本上，仅把预发布一词换成了生产环境，规范化字节随之改变，校验便返回 False。改了一个词就改变了被签名的字节串，签名也就不再匹配。这正是规划器从未运行过的校验步骤。
5. **理解算法要求。** 采集套件使用 HS256 是因为其标准库不提供 ECDSA。HS256 本质上是 HMAC，意味着验证方也持有签名密钥，从而自己就能伪造卡片签名。真实场景的卡片必须采用 ES256 或 RS256，公钥通过 JWKS 发布并按 `kid` 与 `jku` 获取，或直接从可信密钥库读取。验证包含六个 MUST 步骤：客户端在信任卡片前必须至少验证通过一个签名，绝不使用已过期或已吊销的密钥，并显式限定允许的算法列表。
6. **分析那次拒绝响应。** 部署器返回 `TASK_STATE_REJECTED`，并说明生产部署超出其策略允许范围。这条策略存在于智能体内部，因此拦住了这次请求。然而卡片同样指定了规划器发送请求的接口 URL。如果副本能改动一个词，也就能改动该 URL，使请求被发往攻击者控制的服务器，那里可没有任何策略会拒绝请求。

## Resolution

规划器盲目信任了一份带有签名却未经验证的文档副本。现在卡片加载器在读取任何字段用于规划之前，必须先验证通过至少一个签名。它按三条规则重建规范化字节，从可信存储中按 `kid` 提取公钥，并仅放行团队白名单中的算法。未通过校验的卡片会被直接拒收并触发告警，规划器绝不回退使用其内容。在已认证会话中，规划器还会用智能体自身返回的扩展卡片替换缓存的公开卡片。采集套件的记录证明了这一机制：原始发布字节校验为 True，仅改一词的副本校验为 False，且智能体自身的描述与公开签名版本完全一致。

## Wrong turns

- "把代理缓存版本固定住就算解决了。" 卡片本身依然未经验证。下一次篡改仍会以同样方式穿透。
- "把当前描述和上周见过的版本号做对比。" `version` 字段位于被签名的载荷内部，篡改后的副本完全可以保留原版本号。只有签名能将所有字段密码学绑定在一起。
- "按照头部里写的任意算法去验证。" 头部同样属于不可信输入。必须向验证器提供显式的算法白名单，防止攻击者篡改 `alg` 字段降级校验强度。
- "部署器已经拒绝了请求，说明系统是安全的。" 这次拒绝来自位于原始发布 URL 上的诚实智能体。被篡改的卡片完全可以替换 URL，让诚实智能体根本收不到请求。
- "改用需要令牌的扩展卡片就行了。" 扩展卡片是为已认证调用方准备的更完整卡片，但返回时并不带签名。它应当在规划器已经确认对方身份之后使用，而公开卡片的签名正是建立最初信任的依据。

## Generalize

智能体从网络读取的任何内容都是输入而非事实，而用来描述其他智能体的元数据更是影响力最大的输入之一。在依据此类文档制订计划前，务必用未随文档一同传输的独立密钥验证其完整性，并把远端服务自身的策略检查当作第二道防线，绝不能当作第一道防线。

## Taught in

[A2A 101 的扩展卡片与签名章节](../../../manuals/a2a-101/sections/2-3-extended-cards-and-signatures.md)演示了本次签名与两次校验，[安全方案章节](../../../manuals/a2a-101/sections/6-1-security-schemes-and-in-task-authorization.md)介绍了凭据与授权范围，而[间接提示词注入课程](../../../phases/18-ethics-safety-alignment/15-indirect-prompt-injection/)则解释了为何智能体在无用户介入时读取的内容是用户输入过滤器根本看不到的攻击面。
