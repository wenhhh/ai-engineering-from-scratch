# 凭据注入

> 网关会将占位请求头替换为 actor 从未持有的密钥；但如果上游在响应中回显请求头，密钥就会通过响应回到 actor 手中。

agent 需要 API 密钥才能调用模型或代码托管平台，同时它也会运行由模型编写的代码。每次挂起时，Substrate 都可能把沙箱的内存与文件复制到对象存储中。你绝不想让密钥出现在沙箱内部、环境变量里或快照中。

读完本节后，你可以编写用于注入凭据的出站规则，并授权一个 atespace 访问 Kubernetes Secret；你也能说出替换失败的几种情形，以及密钥唯一会流入 actor 的场景。

## 单次请求中的替换过程 {#s-credential-injection-the-swap-in-one-request}

凭据注入是 `http` 或 `https` 规则上的一种效果（effect）。规则中指定一个请求头与一个密钥。actor 发送带有任意值的该请求头，网关在请求离开集群前覆写其值。

**占位请求头（Placeholder header）：**actor 发送的带有非密钥值的请求头，例如 `Authorization: placeholder-from-actor`。它的存在会触发替换，其原始值会被直接丢弃。

下面是我们测试中使用的规则文件。它包含三个请求头，以便用一次请求就覆盖各种结果。

```listing
title: 包含三个凭据请求头的单条规则
source: capture/lab/F-egress/envoy/P4.yaml
lang: yaml
note: 完整规则文件。只有第一个请求头指向已获授权命名空间中存在的 Secret。
---
rules:
- http:
    hostnames: ["whoami.egress-target.svc.cluster.local"]
    effects:
      replaceHeaders:
      - header: Authorization
        prefix: "Bearer "
        credentialUri: ate-secret://k8s.io/default/cred-ns/api-token/token
      - header: X-Other-Token
        credentialUri: ate-secret://k8s.io/default/cred-ns-not-granted/api-token/token
      - header: X-Missing-Token
        credentialUri: ate-secret://k8s.io/default/cred-ns/does-not-exist/token
```

每个条目包含一个 `header`、一个可选的 `prefix`，以及一个凭据来源：`credentialUri` 或 [第 5.3 节](#s-actor-jwts) 介绍的 `actorJwt`。每条规则最多支持 16 个条目 {{code}}。

测试中的上游服务会打印收到的每条请求。actor 发送了占位符，下面是上游实际收到的内容。

```listing
title: 上游收到的请求
source: capture/lab/F-egress/envoy/20-results.txt
lang: console
note: actor 内执行的命令以及响应中的匹配行。上游服务器会把收到的请求原样返回。
---
$ curl -sS -m 8 -i -H 'Authorization: placeholder-from-actor' http://whoami.egress-target.svc.cluster.local/ | grep -i -E 'HTTP/|authorization|x-forwarded|RemoteAddr|egress'
…
HTTP/1.1 200 OK
RemoteAddr: 10.244.0.22:36554
GET / HTTP/1.1
Host: whoami.egress-target.svc.cluster.local
Authorization: Bearer lab-granted-marker-1794480266
```

```figure
id: fig-6-5
kind: sequence
title: 携带占位请求头的一次请求
claim: 密钥从 Kubernetes Secret 流向 atenet-egress 再发往上游，只有在上游把请求头回显给调用方时，密钥才会进入 actor。
caption: 自上而下阅读。每次携带该请求头的请求都会触发第 2 步与第 3 步。第 6 步展示了我们测试上游导致的泄漏路径。数据来自 capture/lab/F-egress/envoy/20-results.txt 与 capture/lab/F-egress/envoy/P4.yaml。
```

actor 的环境变量中没有任何密钥。我们列出了全部环境变量，并在 `/run`、`/etc` 和 `/tmp` 中搜索了该密钥值，无一匹配。从未进入沙箱的密钥，绝不可能出现在它的快照里。

我们的测试对集群内 Service 使用了 `http` 规则。使用 `http` 时，凭据会以明文离开网关 {{code}}；面向真实外部 API 时，请将该效果放在 `https` 规则上。

## `ate-secret://` 引用与内置提供方 {#s-credential-injection-the-ate-secret-reference-and-the-bundled-provider}

**凭据提供方（Credential provider）：**将凭据引用解析为密钥值的 gRPC 服务。网关根据引用中的主机部分选择提供方，并把引用与 actor 身份发送给它 {{code}}，由提供方判断该 actor 是否有权获取该密钥。

当传入 `--credential-provider='{"name":"k8s.io"}'` 时，Substrate v1.0.0 会安装一个内置提供方。它作为 Deployment `k8s-credential-provider` 运行在 `ate-system` 中，读取 Kubernetes Secret。其引用格式如下：

```text
ate-secret://k8s.io/default/<namespace>/<secret>/<key>
```

提供方在收到每次调用时现场读取 Secret，自身不保留副本 {{code}}。而轮换后的 Secret 多久生效则取决于数据面，因为由网关决定调用提供方的频率。

| 数据面 | 网关的行为 | 轮换后的 Secret 何时生效 |
|---|---|---|
| Envoy | 对每条携带该请求头的请求都调用一次提供方，不保留缓存副本 {{code}}。 | 下一条请求或再下一条：在我们的运行中为 1.0 至 1.6 s |
| agentgateway v1.7.0 | 按单个 actor 和单个引用将取回的凭据缓存 300 秒。`ate-setup` 不配置其他值 {{agentgateway}}。 | 在这 300 秒的剩余时间之后：在我们的运行中为 100.6 至 280.5 s |

agentgateway 这一行涵盖所有 kagent 安装，因为该发行版运行的就是 agentgateway。我们先在代码里读到了这两行的实现，随后进行了实测验证。

**我们实测**了第二台 x86 服务器客户机（16 vCPU、23 GB）上两个数据面各三次 Secret 变更。一个运行中的 actor 配置了一条带该效果的 `http` 规则，大约每秒向集群内一个回显服务发送一次请求，我们记录该服务首次看到新值的时刻。

**我们实测**到的同一客户机（16 vCPU、23 GB，每个数据面 n=3 次变更）延迟如下：在 agentgateway 上，延迟分别为 280.5、200.9 和 100.6 s，期间分别仍有 233、168 和 84 条请求携带旧值；在 Envoy 上，延迟分别为 1.0、1.0 和 1.6 s，总计只有 1 条请求携带旧值。在共计 759 条与 275 条请求中，两个数据面均无任何请求失败。

```listing
title: agentgateway 上三次 Secret 变更记录
source: capture/lab/Q-network/l-credential-rotation/agentgateway/20-rotations.tsv
lang: text
note: 完整表格。前三列为变更序号、变更前等待秒数及变更时间戳；第四列为上游首次看到新值的时间戳；最后两列为延迟秒数与仍携带旧值的请求数。
---
rotation	wait_before_s	secret_changed_epoch	first_seen_epoch	lag_s	old_values_after_change
1	5	1794493351.752	1794493632.272	280.5	233
2	100	1794493732.380	1794493933.328	200.9	168
3	200	1794494133.509	1794494234.122	100.6	84
```

```figure
id: fig-6-5b
kind: chart
title: 上游看到变更后凭据所需的秒数
claim: 变更后的 Secret 在 Envoy 上需 1.0 至 1.6 s 抵达上游，而在 agentgateway 上需 100.6 至 280.5 s。
caption: 按从左到右阅读三次变更对应的折线。时间轴为对数刻度。实线代表 agentgateway，虚线代表 Envoy，玫瑰色线标记 300 s。数据来自 capture/lab/summary/rotation-x86.json。
```

agentgateway 的三次延迟并非随机。上游首次看到新值的三个时刻彼此正好相隔 301 s。这说明网关每次是在其缓存副本满 300 s 时重新拉取凭据；变更后的延迟就是距离下一个 300 s 周期还剩下的时间，它可以落在 0 到约 300 s 之间的任意值。在 Envoy 上，由于我们的探测每秒只发一次请求，因此无法测出小于 1 s 的延迟。

在变更过渡期间，上游要么看到旧值，要么看到新值；它从未收到过空请求头，也从未收到过 actor 的占位符，这就是为什么没有请求失败。这也意味着，在 agentgateway 上，被你吊销的密钥仍可能继续被使用长达 5 分钟——当必须立即阻断使用时，请同时在上游吊销旧密钥；当进行常规无故障轮换时，请在变更后让旧密钥在上游继续有效 5 分钟。

我们只测试了一个 Secret 和一个 actor。重启 `atenet-egress` 是否会强制重新拉取，留待下一版验证。

在资源开销方面，Envoy 会为每条携带该请求头的请求调用一次提供方并读取一次 Kubernetes API；而在 agentgateway 上，大多数请求都不会调用提供方。

提供方启动时没有任何读取权限。ConfigMap `k8s-credential-provider-namespace-policy` 将每个 atespace 映射到其 actor 可以使用哪些命名空间的 Secret，安装脚本创建它时内容为空。

```listing
title: 针对一个 atespace 的命名空间授权
source: capture/lab/F-egress/envoy/provider-policy.yaml
lang: yaml
note: 该 ConfigMap 中 namespace-policy.yaml 键的完整内容。
---
policies:
- atespace: lab-f
  allowedNamespaces:
  - cred-ns
```

提供方仅在启动时读取一次该文件 {{docs}}。我们在编辑后重启了 Deployment，授权随即生效。注意这项授权粒度很宽：该 atespace 中的所有 actor 都可以指定该命名空间中的任意 Secret。请专门划出一个命名空间，只存放允许 agent 使用的 Secret。

安装器的帮助文本称凭据提供方需要 Envoy 数据面。但在我们的运行中，安装器同样接受了将 `k8s.io` 与 agentgateway 搭配使用，且两者的注入结果完全一致。

## 替换何时不会发生 {#s-credential-injection-when-the-swap-does-not-happen}

| actor 发送的内容 | 引用指向 | Envoy 数据面 | agentgateway 数据面 |
|---|---|---|---|
| 携带占位符的 `Authorization` | 已授权命名空间中的 Secret | `200`，上游收到真实密钥 | `200`，上游收到真实密钥 |
| 携带占位符的 `X-Other-Token` | 未授权命名空间中的 Secret | `403`，`egress denied` | `403`，`actor egress policy denied` |
| 携带占位符的 `X-Missing-Token` | 不存在的 Secret | `403`，`egress denied` | `403`，`actor egress policy denied` |
| 不带任何凭据请求头 | 任意 | `200`，请求原样通过 | `200`，请求原样通过 |

两个 `403` 用例故意返回了完全相同的响应体：调用方无法利用响应差异探测哪些 Secret 存在 {{code}}。同样地，你也无法从错误体区分原因，因此需要人工核对命名空间授权与 Secret 名称。

最后一行需要格外留意。仅当请求头已经存在时，替换效果才会执行；如果请求头缺失，网关不会拉取任何凭据，而是按原样转发请求。由于主机本身在允许列表中，请求最终会在没有凭据的情况下到达上游。

```listing
title: 不带请求头发送的同一请求
source: capture/lab/F-egress/envoy/20-results.txt
lang: console
note: 命令与匹配行。没有返回 Authorization 行，因为根本没有发往上游。
---
$ curl -sS -m 8 -i http://whoami.egress-target.svc.cluster.local/ | grep -i -E 'HTTP/|authorization'
…
HTTP/1.1 200 OK
GET / HTTP/1.1
```

在实际应用中，这通常表现为来自目标 API 的 `401`，而不是网关报错。自行构造 HTTP 请求的工具（例如在 shell 中直接执行 `wget`）不会发送占位符，自然也就拿不到凭据。我们在 kagent 运行中就看到了这一幕：从 actor 内发起的 `wget` 到达模型主机时只带了三个默认请求头，没有 `authorization`。

## 会回显请求头的上游 {#s-credential-injection-the-upstream-that-returns-headers}

再看一眼本节的第二个列表。actor 执行了那条 `curl`，而响应体里赫然写着 `Authorization: Bearer lab-granted-marker-1794480266`。因为我们的测试上游会把收到的请求原封不动地返回给发送方，actor 于是直接读到了那个它本不该拿到的密钥。

网关无法阻止这种行为——它能控制发出去的请求，却无法控制上游如何处理它。由此得出几条你必须遵守的规则：凭据的保密程度，只和规则中所列主机一样高。

- 在规则中写明拥有该凭据的确切主机名。切勿在 hostnames 包含 `*` 的规则上附加凭据。
- 不要把凭据附加到可能被 actor 诱导回显请求头的主机上，例如调试端点或请求检查服务。
- 为 agent 分配目标 API 所允许的最小权限范围凭据，并在风险评估上将其视为可能被 agent 知晓。

在我们的运行中，日志表现得很干净：无论哪个数据面，注入的密钥值都没有出现在网关或提供方的任何日志行中。agentgateway 出站 Pod 以 `RUST_LOG=debug` 运行并打印每条请求的请求头，它把 `authorization` 打印为 `Sensitive`；对于注入的 `X-Api-Key`，它打印的是 actor 发送的占位符而非真实密钥。但要注意，actor 自己在自定义请求头中发送的值会被以明文记录在那里。

## kagent 如何使用它 {#s-credential-injection-what-kagent-does-with-it}

kagent 使用这项特性来保护模型密钥，因此你无需手写规则就能直接使用。对于每个会话，kagent 会写一条针对 ModelConfig 中模型主机的规则。

```listing
title: kagent 写入的模型规则
source: capture/lab/K-kagent/session1/egress-policy-actor.yaml
lang: yaml
note: 单个会话 actor 策略的三条规则中的第二条。
---
- http:
    effects:
      replaceHeaders:
      - credentialUri: ate-secret://k8s.io/default/kagent/kagent-openai/OPENAI_API_KEY
        header: authorization
        prefix: 'Bearer '
    hostnames:
    - mock-llm.kagent.svc.cluster.local
    ports:
      numbers:
      - 8080
```

同时，kagent 会在 actor 的环境变量中设置 `OPENAI_API_KEY=kagent-credential-injected`。模型客户端读取该变量并将其作为 `authorization` 请求头发送，正好充当占位符。我们的模拟模型服务器在 10 次调用中全部 10 次都收到了我们虚构的测试值 `Bearer sk-mock-not-a-real-key`。

我们当时是在集群内通过 HTTP 运行 kagent 对接模拟模型；通过 HTTPS 对接真实模型主机的测试计划在下一版补充。[第 7.1 节](#s-kagent-on-substrate) 展示了该策略的其余部分。

```takeaways
- 对集群外的任意主机，将凭据注入效果放在 `https` 规则上。
- 为每个 atespace 授权一个独立命名空间，且仅在其中存放允许 agent 使用的 Secret。
- 修改命名空间授权后，重启 `k8s-credential-provider`。
- 使用 agentgateway 数据面时，轮换后的旧密钥应在上游继续保持 5 分钟有效。
- 发生密钥泄漏时也应在上游吊销密钥，因为 agentgateway 最多仍可能再发送它 5 分钟。
- 确保每个客户端都发送占位请求头，遇到 `401` 时排查是否漏发占位符。
- 在携带凭据的规则中始终填写确切主机名，切勿使用 `*`。
- 只要上游会回显请求头，就应假定 agent 已经获知该凭据。
```

Sources: capture/lab/F-egress/envoy/20-results.txt, capture/lab/F-egress/envoy/P4.yaml, capture/lab/F-egress/envoy/policy-f-main-P4-live.yaml, capture/lab/F-egress/envoy/provider-policy.yaml, capture/lab/F-egress/envoy/04-provider-policy-apply.log, capture/lab/F-egress/envoy/32-marker-in-logs.txt, capture/lab/F-egress/agentgateway/20-results.txt, capture/lab/F-egress/agentgateway/32-marker-in-logs.txt, capture/lab/F-egress/agentgateway/50-custom-header.txt, capture/lab/G-dataplane/agentgateway/03-containers-atenet-egress.tsv, capture/lab/K-kagent/session1/egress-policy-actor.yaml, capture/lab/K-kagent/session1/mock.log, capture/lab/K-kagent/session1/turn2.out, capture/lab/K-kagent/session1/actor-template.yaml, capture/lab/Q-network/l-credential-rotation/agentgateway/20-rotations.tsv, capture/lab/Q-network/l-credential-rotation/envoy/20-rotations.tsv, capture/lab/Q-network/l-credential-rotation/agentgateway/10-probe.tsv, capture/lab/Q-network/l-credential-rotation/envoy/10-probe.tsv, capture/lab/Q-network/l-credential-rotation/agentgateway/01-policy-live.yaml, capture/lab/summary/rotation-x86.json, api/ateapi/v1/ateapi.proto (HttpRuleEffects, CredentialHeader), cmd/atenet/internal/router/egress/credentials.go, cmd/credential-provider/kubernetes-secrets/kubeprovider.go, cmd/ate-setup/internal/steps/overlay.go, docs/guides/egress-credential-injection.md（v1.0.0）; agentgateway v1.7.0 crates/agentgateway/src/http/substrate/egress.rs（300 秒凭据缓存）.
