# Actor JWT

> actor 不会自己保存身份令牌：由出站网关签发一个 actor JWT，并将其填入出站规则所指定的请求头中。

你的 actor 需要调用你运行的服务，而该服务必须知道是哪一个 actor 在发起调用。常见的做法是在工作负载内部放置一个密钥。但 actor 并不适合存放密钥，因为它的内存会进入每一次快照，而任何 editor 都可以复制它。Substrate 为 actor 提供了一种无需由 actor 自身保存的身份机制。不过，当上游服务原样回显请求头时，actor 仍然能读到该令牌。

读完本节后，你可以编写用于附加 actor JWT 的出站规则，并列出令牌中的各项声明（claim），也能说明服务端在信任令牌之前必须完成哪些检查。

我们的运行展示了两条此类规则的实际效果：一条是 kagent 为每个会话写入的规则；另一条是我们自己编写的规则，它将令牌发送到会回显请求头的服务，从而让我们能够解码该令牌。文末的限制来自 v1.0.0 文档，其中我们会标注哪些已被实测印证。

## 网关去请求，actor 不经手 {#s-actor-jwts-the-gateway-asks-the-actor-does-not}

**Actor JWT：**由 `ate-api-server` 签发的签名令牌，其中标明了一个 actor 及其一个或多个受众（audience）。

没有任何 API 允许 actor 自行请求自己的令牌。该令牌仅出现在出站请求中，且仅在出站规则明确要求时才会附加 {{code}}。

```figure
id: fig-5-3
kind: sequence
title: actor JWT 如何抵达 actor 所调用的服务
claim: 出站网关签发令牌并替换请求头，因此上游服务收到的身份并非由 actor 直接发送。
caption: 自上而下阅读。绿色代表 actor，靛蓝色代表出站网关，蓝色代表控制面，梅红色代表 kagent 控制器。图中的名称与数字取自一次 kagent 会话的策略。数据来自 capture/lab/K-kagent/session1/egress-policy-actor.yaml。
```

具体步骤如下：

1. actor 向其出站策略所允许的主机发送一条普通请求。
2. 出站网关找到匹配该主机的规则，并看到其中的 `actorJwt` 效果（effect）。
3. 网关向 `ate-api-server` 调用 `MintActorJwt`，并传入规则中的受众与有效期。
4. 网关将该令牌写入规则指定的请求头中，然后继续转发请求。

只有出站网关被允许调用 `MintActorJwt`。如 [按 atespace 划分的访问策略](#s-access-policies) 所述，连 global owner 也会被拒绝。

## kagent 写入的规则 {#s-actor-jwts-the-rule-that-kagent-writes}

kagent 自身的流量就需要这种机制。每个会话对应一个 actor，而 actor 内部的驱动框架（harness）会向 kagent 控制器汇报状态。以下是我们运行中 kagent 为单个会话写入的出站策略的第一条规则 {{run}}。

```listing
title: 带有 actor JWT 的出站规则
source: capture/lab/K-kagent/session1/egress-policy-actor.yaml
lang: yaml
note: 三条规则中的第一条。元数据与另外两条规则已截去。
---
rules:
- http:
    effects:
      replaceHeaders:
      - actorJwt:
          audiences:
          - kagent-runtime
          expirationSeconds: "300"
        header: authorization
        prefix: 'Bearer '
    hostnames:
    - kagent-controller.kagent.svc.cluster.local
    ports:
      numbers:
      - 8083
```

请从下往上阅读。该规则匹配发往 8083 端口指定主机的明文 HTTP 流量。对于匹配的请求，网关会将 `authorization` 请求头替换为 `Bearer ` 加上一枚新令牌。该令牌的受众为 `kagent-runtime`，生命周期为 300 秒——这是 API 所接受的最短有效期。

出站网关的日志展示了结果：驱动框架调用了控制器，请求携带了 `authorization` 请求头，控制器返回了 200。

```listing
title: 携带该令牌的一条请求
source: capture/lab/K-kagent/session1/atenet-egress.excerpt.log
lang: text
note: 日志中的一行，靠近末尾部分已截去。agentgateway 数据面会在其调试日志中将 authorization 请求头的值打印为 Sensitive。
---
2026-11-12T10:19:50.777573Z	info	request request.id=64 gateway=default/default listener=listener1 route=default/route0 endpoint=kagent-controller.kagent.svc.cluster.local:8083 src.addr=10.244.0.23:59184 http.method=POST http.host=kagent-controller.kagent.svc.cluster.local http.path=/kagent.runtime.v1.TaskStoreService/SettleTask http.version=HTTP/2.0 http.status=200 grpc.status=0 protocol=http ate.actor.name=session-01a1cf43-d760-747a-b907-5e0640126e4e ate.actor.uid=d64e21f4-05eb-49a3-a81e-69ca2d893b06 ate.atespace=kagent …
```

这条规则使用的是 `http` 类型，因此令牌在网关与控制器之间跨集群网络传输时没有使用 TLS。对于集群外的任何服务，请使用 `https` 类型。[凭据注入](#s-credential-injection) 将介绍 `replaceHeaders` 另一种读取密钥的效果。

## 令牌里的内容 {#s-actor-jwts-what-the-token-says}

我们为 atespace `lab-v` 中名为 `jw2` 的 actor 编写了一条与 kagent 类似的规则。受众设为 `lab-echo`，有效期设为 600 秒，目标主机是集群内一个会回显请求头的服务。actor 调用该服务后，我们解码了返回的令牌。下方列表展示了头部（header）与声明（claims），省略了签名部分。

```listing
title: 一枚 actor JWT 的头部与声明
source: capture/lab/V-validation/09-actor-jwt/24-jwt-decoded.txt
lang: text
note: 文件开头的请求头以及声明之后的两行已截去。
---
…
header: {
 "typ": "JWT",
 "alg": "ES256",
 "kid": "E38XLIprTZzZkY7RinXF7sPyw-HxHT-ysnVHFvvTCAU"
}
claims: {
 "iss": "https://idp.ate-system.svc",
 "sub": "actor/lab-v/jw2",
 "aud": [
  "lab-echo"
 ],
 "exp": 1794488570,
 "nbf": 1794487670,
 "iat": 1794487970,
 "jti": "VLZDMDBJ2UA3ME2Z5M62BADKQK",
 "actor.ate.dev": {
  "atespace": "lab-v",
  "actorName": "jw2",
  "actorUID": "93e670a4-3215-41e5-be33-4dffaca75d42"
 }
}
…
```

| 声明 | 含义 | 在我们令牌中的值 |
|---|---|---|
| `iss` | 安装实例的签发方 URL | `https://idp.ate-system.svc` |
| `sub` | `actor/<atespace>/<name>` | `actor/lab-v/jw2` |
| `aud` | 规则中指定的受众，始终为数组 | `["lab-echo"]` |
| `exp` | 签发时间加上 `expirationSeconds`，须在 300 至 3600 之间 {{code}} | `iat` 加 600 秒 |
| `nbf` | `iat` 前五分钟 | `iat` 减 300 秒 |
| `iat` | 签发时间 | 存在 |
| `jti` | 随机 ID | 存在 |
| `actor.ate.dev` | 包含 `atespace`、`actorName` 与 `actorUID` 的对象 | 三个字段齐全 |

头部标明的算法为 `ES256`。其 `kid` 与签发方公开密钥集中的唯一密钥一致。代码中同样支持 `RS256` {{code}}。

我们在 x86 服务器客户机上的这次运行中，还观察到另外四件事（均测试一次）：

- **网关会复用令牌。**连续两次请求携带了同一枚令牌，拥有相同的 `jti`。在 actor 挂起并恢复之后的请求依然携带了同一枚令牌。因此 `jti` 不是请求 ID，挂起也不会终止令牌。
- **actor 必须主动发送该请求头。**该效果只负责替换现有请求头，而不会凭空新增。actor 发送的不带 `authorization` 请求头的请求，到达服务时仍然没有该请求头；而我们的其他请求发送了 `Bearer placeholder`，网关随后将其替换。
- **actor 可以拿到该令牌。**因为服务原样返回了请求头，actor 在响应中读到了自己的令牌。只应向不会回显请求头的服务发送令牌。
- **有一项声明并未出现。**OIDC 发现文档列出了一个名为 `worker-for-actor.ate.dev` 的声明，但我们的令牌中没有它。

还有两个细节会影响你如何使用该令牌：

- **`sub` 只是一个名字。**如果你删除一个 actor 后再用相同名字重建，新 actor 会得到完全相同的 `sub`。当是否重建事关重要时，请绑定到 `actorUID`。
- **Substrate 不会替你约束受众。**规则决定了 `aud`，而编写规则的人也同时决定了哪个主机会收到这枚令牌。

请先创建策略，再让 actor 查询域名。在我们第一次尝试时，actor 在任何策略存在前就解析了目标主机；随后我们创建了策略，4.5 秒后该域名仍然无法解析。第二次尝试时我们先创建策略，域名立刻解析成功。[DNS 中继](#s-the-dns-relay) 记录了另一例类似的更新延迟。

## 服务端必须检查的项目 {#s-actor-jwts-what-the-service-must-check}

在 OpenID Connect 术语中，接收该令牌的服务属于依赖方（relying party）。`ate-idp-server` 在签发方 URL 下的 `/.well-known/openid-configuration` 发布发现文档，并在 `/openid/v1/jwks` 发布公钥集。我们的 kagent 安装将签发方设为 `https://idp.ate-system.svc` {{run}}。

服务端必须完成五项校验 {{docs}}：

1. `iss` 等于你配置的签发方。
2. 签名能够通过密钥集中对应 `kid` 的公钥验证。
3. `aud` 包含服务端期望的受众。
4. `exp` 与 `nbf` 符合当前时间。
5. `sub` 以 `actor/` 开头。

切勿跳过最后一项检查。同一套密钥还会签发第二种令牌，其 `sub` 以 `worker-for-actor/` 开头，Substrate 组件用它来传输快照。如果不做检查而接受它，服务就会把一个 worker 当成 actor 本身。

默认签发方是一个集群内 Service 名称，因此只有集群内的校验方才能访问它。对于集群外的校验方，你必须在自己拥有的域名上公开这两个路径，并将签发方配置为该域名。安装器不会替你创建 Ingress、DNS 记录或证书。

## 已知限制 {#s-actor-jwts-limits}

文档列出了以下限制 {{docs}}。我们在运行中印证了第二条，其余各项未做测试：

- **无法吊销。**令牌在到达 `exp` 前一直有效，即便你删除了该 actor 也不例外。除非服务确实需要更长有效期，否则请保持 300 秒。
- **它本质上是 Bearer 令牌。**只要服务端在响应中返回请求头，就相当于把令牌交给 actor。我们的回显服务就是这么做的，在出站测试中也对注入凭据观察到了同样现象。
- **同名重建的新 actor。**重新创建同名 actor 后，网关仍可能发送带有旧 actor `actorUID` 的令牌，时间窗口最长可达令牌有效期的三分之二（issue 2208）{{issue #2208}}。
- **无法直接用于换取云厂商凭据。**云令牌服务通常要求把 JWT 放在请求体中，而网关只能替换请求头（issue 1661）{{issue #1661}}。
- **密钥轮换为手动操作。**密钥不会自动过期。你需要通过 `kubectl ate admin` 添加、激活并移除密钥。

下一版计划补充三项验证：一项像真实服务一样用公开密钥校验签名，一项执行密钥轮换，另一项配置与第二个签发方或云厂商的联合认证。

## 我们的立场 {#s-actor-jwts-our-position}

将 actor JWT 用于 actor 向你可控的服务发起的调用。它把密钥从 actor 内部移出，且 300 秒的有效期限制了泄漏的破坏范围。不要把受众当作完整的访问决策依据——每位 atespace editor 都可以写出把任意受众令牌发往任意主机的规则。因此请为每个服务分配专属受众，并让每个服务拒绝其他所有受众；同时，每个服务还必须自行判断允许服务 `sub` 中的哪些 actor。

```takeaways
- 在出站规则的 replaceHeaders 下使用 actorJwt 效果即可附加 actor JWT。
- 除非服务确实需要更长有效期，否则将 expirationSeconds 保持在 300。
- 校验 iss、签名、aud、exp、nbf，以及 sub 是否以 actor/ 开头。
- 当名称可能被复用时，绑定到 actor.ate.dev 中的 actorUID。
- 为每个服务使用独立受众，并拒绝面向其他受众的令牌。
```

Sources: capture/lab/K-kagent/session1/egress-policy-actor.yaml, capture/lab/K-kagent/session1/atenet-egress.excerpt.log, capture/lab/K-kagent/inventory/kagent-configmaps.yaml, capture/lab/F-egress/envoy/20-results.txt, capture/lab/V-validation/09-actor-jwt/24-jwt-decoded.txt, capture/lab/V-validation/09-actor-jwt/20-jwt-second-try.tsv, capture/lab/V-validation/09-actor-jwt/10-jwt.tsv, capture/lab/V-validation/09-actor-jwt/12-policy-live.yaml, capture/lab/V-validation/09-actor-jwt/15-openid-configuration.json, capture/lab/V-validation/09-actor-jwt/16-jwks-key-ids.json; cmd/ateapi/internal/controlapi/actor.go (MintActorJwt), internal/actoridjwt/actoridjwt.go, api/ateapi/v1/ateapi.proto (ActorJwtSource, MintActorJwtRequest), cmd/atenet/internal/router/egress/actorjwt/actorjwt.go, cmd/ate-idp-server/internal/server/server.go（v1.0.0）; docs/guides/actor-jwts.md, docs/guides/actor-jwt-federation.md, docs/guides/actor-jwt-key-rotation.md, docs/guides/authorization.md（v1.0.0）; 议题 https://github.com/agent-substrate/substrate/issues/2208 与 https://github.com/agent-substrate/substrate/issues/1661.
