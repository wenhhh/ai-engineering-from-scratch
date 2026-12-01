# 路由器与入站流量

> 发往 actor 的每次请求都必须经过 `atenet-router`，它会要求携带允许列表中 SPIFFE ID 的客户端证书，并在转发任何字节前先调用 `ResumeActor`。

你的 actor 通过 `kubectl ate proxy` 可以正常应答。随后另一个命名空间里的服务直接调用路由器，结果连接在 TLS 握手阶段就失败了，甚至没有 HTTP 状态码可看。actor 本身并没有问题，而是路由器在读取请求之前就拒绝了调用方。

读完本节后，你可以经由路由器向 actor 发送请求，并说出路由器接受的身份形式，也能辨认两种数据面各自拒绝调用方的三种方式。

## 所有 actor 共用同一个 Service {#s-the-router-and-ingress-one-service-for-every-actor}

actor 没有独立的 Service，也没有自己的主机名。集群中的每一个 actor 都经由同一个 Service `atenet-router.ate-system.svc` 访问，调用方通过请求头指定目标。

**路由请求头（Routing header）：**HTTP 请求头 `ate-target-actor`，其值为 `<atespace>/<actor>`，例如 `ate-demo-counter/my-counter-1`。这样 `Host` 请求头可以留给你的应用自由使用 {{docs}}。

该 Service 有两个核心端口。443 端口用于向 actor 的 80 端口发送普通 HTTPS 请求。8444 端口则接受基于 TLS 的 HTTP `CONNECT` 隧道，用于监听在其他端口的 actor。路由请求头放在外层 `CONNECT` 请求上，目标端口写在请求权威部分（authority）中 {{docs}}。我们的探测向 `CONNECT actor:80` 发送请求，得到了与 443 端口相同的响应。

| | Envoy 数据面 | agentgateway 数据面 |
|---|---|---|
| 路由器 Pod 中的容器 | `atenet-router` 与 `envoy` | 单个 `agentgateway` |
| 面向调用方的监听端口 | 8443 与 8444 | 8443 与 8444 |
| Service 端口 | 443 与 8444 | 443、8444、80、8081 与 15020 |
| 80 或 8081 上的明文 HTTP | 无此 Service 端口 | 连接被拒绝 |

agentgateway 的 Service 列出了 80 和 8081 端口，且 NetworkPolicy 也放行了它们，但实际上没有任何进程在监听。发往这两个端口的明文 HTTP 请求在 3 ms 内就因连接被拒绝而失败。切勿把 Service 定义当作端口已开放的证明。

```listing
title: agentgateway 数据面上的路由器 Service
source: capture/lab/G-dataplane/agentgateway/06-services.txt
lang: text
note: 列表中的一行。外部 IP、存活时间与选择器列已截去。
---
atenet-router             ClusterIP   10.96.5.247     <none>        443/TCP,8444/TCP,15020/TCP,80/TCP,8081/TCP …
```

随后的探测从两个 Pod 测试了所有端口：一个位于其他命名空间且没有证书，另一个位于 `ate-system` 并持有允许的身份。

| 端口 | Envoy 数据面 | agentgateway 数据面 |
|---|---|---|
| Service 443，容器 8443 | TLS。无客户端证书时连接被关闭。携带允许的身份与路由请求头：`200`。缺少请求头：`404`，`invalid actor reference` | TLS。无客户端证书时：触发 `certificate required` 告警。携带允许的身份与路由请求头：`200`。缺少请求头：`404`，`ingress failed` |
| Service 8444 | TLS。无客户端证书时连接被关闭。携带该身份发送 `POST` 返回 `404` | TLS，相同告警。携带该身份发送 `POST` 返回 `405`，`method not allowed`，因为该监听器仅接受 `CONNECT` |
| Service 80，容器 8080 | 不在 Service 中，超时 | 在 Service 中，连接被拒绝，无监听进程 |
| Service 8081 | 不在 Service 中，超时 | 在 Service 中，连接被拒绝，无监听进程 |
| Service 15020，stats | 不在 Service 中，超时 | 无需 TLS 且无需凭据直接开放。其他命名空间的 Pod 请求 `/metrics` 返回 `200` |
| Pod 端口 15021 | 超时 | 明文 HTTP 返回 `404`，为就绪探测监听器 |
| Pod 端口 15000 | 超时 | 超时 |

**我们实测**了两个数据面上的每一个端口：在第二台 x86 服务器客户机（16 vCPU、23 GB）上各测一次，客户端超时设为 4 s。两个数据面上的 443 与 8444 端口都需要客户端证书。在 agentgateway 上，Service 声明了五个端口，容器声明了六个端口，而渲染出的配置仅绑定了 8443 与 8444 面向调用方——80 与 8081 只是 Service 中的死端口条目。在 Envoy 上，Service 只有两个端口。

```listing
title: agentgateway 数据面上的另外三次探测
source: capture/lab/Q-network/m-router-ports/agentgateway/11-port-probes-supplement.txt
lang: text
note: 文件中的三行。第一行来自另一个命名空间的 Pod，另两行使用了允许的客户端证书。状态码后的字段依次为字节大小、指标族数量及响应体首行。
---
stats 15020 /metrics from another namespace: 200|13394|58|# HELP agentgateway_substrate_request_parking_active Number of requests waiting for a Substrate actor to become routable.|
…
service 8444 with allowed client cert, POST with routing header: 405 exit=0 err=|method not allowed
service 443 with allowed client cert, no routing header: 404|ingress failed
```

**安全提示：agentgateway 的状态端口无需凭据。**任何能够访问该 Service 的 Pod 都可以通过明文 HTTP 读取 15020 端口上的 `/metrics`。我们从另一个命名空间的 Pod 读取到了 13,394 字节、共 58 个指标族，其中包含 actor 的请求停泊（request parking）指标。我们在输出中未发现 actor 名称或请求头内容，但并未逐一检查每个标签的内容。在你亲自审查输出之前，应将该端口视为集群内所有租户可读；为路由器 Pod 的 15020 端口配置一条 NetworkPolicy 即可封堵。

调用时请使用 Service 的短名称。路由器证书仅对 `atenet-router.ate-system.svc` 有效；更长的名称 `atenet-router.ate-system.svc.cluster.local` 在两个数据面上均未通过证书名称校验。

## 一次请求的完整步骤 {#s-the-router-and-ingress-one-request-step-by-step}

路由器自身不保存运行中 actor 的路由表。对于每一次请求，它都会向 `ate-api-server` 询问 actor 在哪里——用的正是唤醒已挂起 actor 的同一个 `ResumeActor` 调用。应答中包含状态、worker IP 与 worker 身份。随后路由器向该 worker 打开一条双向 TLS（mTLS）隧道并转发请求。

```figure
id: fig-6-1
kind: sequence
title: 经由路由器的一次请求
claim: 路由器对每次请求都会调用 ResumeActor（即使 actor 已经处于运行中），只有拿到结果后才会打开通往 worker 的隧道。
caption: 自上而下阅读。第 2 步对每次请求都会发生，因此把 ate-api-server 与 Postgres 放进了每条请求路径。括号内的耗时来自路由器日志中本次请求第 2 步到第 4 步的间隔。数据来自 capture/lab/G-dataplane/envoy/ingress-auth/51-rightid-results.txt 与 capture/lab/G-dataplane/envoy/ingress-auth/52-router-log-atenet-router.log。
```

路由器日志记录了对一个已处于 `ACTOR_STATE_RUNNING` 状态的 actor 的调用过程。我们的探测脚本每秒发送一次请求，每次都会产生下面这样的一对日志。

```listing
title: 路由器查询运行中的 actor
source: capture/lab/E-dependency-loss/15-T2-router-during.log
lang: text
note: 对应同一次请求的两行日志。每行末尾的追踪字段已截去。
---
{"time":"2026-11-12T11:04:04.204261373Z","level":"INFO","msg":"ResumeActor","actor":{"type":"*ateapi.Actor","atespace":"lab-e","name":"e-run"},…
{"time":"2026-11-12T11:04:04.208776711Z","level":"INFO","msg":"ResumeActor result","actor":{"type":"*ateapi.Actor","atespace":"lab-e","name":"e-run"},"state":"ACTOR_STATE_RUNNING","workerIP":"10.244.0.36","workerSPIFFEID":"spiffe://cluster.local/ns/lab-e/sa/ateworker",…
```

这种设计在热路径上有直接代价：运行中 actor 的可用性受限于 `ate-api-server` 与 Postgres 的可用性。我们曾将 `ate-api-server` 缩容至 0 持续 60 秒，结果运行中的 actor 连续 60 次请求都返回 `503`，响应体为 `actor lab-e/e-run unavailable`。[当依赖组件宕机时](#s-when-a-dependency-is-down) 提供了完整的时间线。

**我们实测**了第二台 x86 服务器客户机（16 vCPU、23 GB，Envoy 数据面）上的放行路径（每次 1 个请求）：通过 443 端口访问运行中的 actor 耗时 0.037 s，路由器日志显示其中 `ResumeActor` 调用占 9.2 ms；通过 8444 端口 `CONNECT` 的相同请求耗时 0.032 s。在 agentgateway 数据面上，这两次请求分别耗时 0.035 s 与 0.029 s。

当没有 worker 有空余容量时，路由器会暂存（park）请求并持续重试。[请求停泊](#s-request-parking) 详细介绍了这段等待过程。

## 路由器放行谁 {#s-the-router-and-ingress-who-the-router-lets-in}

路由器仅提供 TLS 服务，要求提供由集群 Pod 身份签发器签发的客户端证书，随后将证书中的 SPIFFE ID 与一份固定列表比对。

**入站允许列表（Ingress allowlist）：**路由器接受的 SPIFFE ID 列表，在安装时通过 `--ingress-allowed-spiffe-ids` 配置。该参数没有默认值。列表上的身份可以访问任意 atespace 中的任意 actor {{docs}}。

最后一句务必牢记：路由器只负责认证调用方身份，不会检查该调用方是否有权访问特定 actor。当调用方不能互访彼此的 actor 时，请务必在路由器前端放置你自己的鉴权服务。[客户端认证](#s-client-authentication) 介绍了客户端侧的配置。

我们从三个 Pod 发送了相同的请求：第一个没有客户端证书；第二个持有有效的 `spiffe://cluster.local/ns/probe/sa/default` 证书，但不在列表内；第三个持有允许的身份。

| 调用方 | Envoy 数据面 | agentgateway 数据面 |
|---|---|---|
| 无客户端证书 | 连接被切断，curl 报 `Broken pipe` | TLS 告警 `certificate required` |
| 有效证书，但身份不在列表中 | TLS 告警 `certificate unknown` | 连接被重置 |
| 允许的身份 | 443 与经由 8444 均返回 `200` | 443 与经由 8444 均返回 `200` |
| 允许的身份，但 actor 不存在 | `404`，`actor ate-demo-counter/does-not-exist not found` | `404`，`ingress failed` |
| 允许的身份，但缺少路由请求头 | `404`，`invalid actor reference` | `404`，`ingress failed` |

```figure
id: fig-6-1b
kind: decision
title: 两种数据面上路由器调用方看到的响应
claim: 两个数据面都在 TLS 层拒绝无证书或 SPIFFE ID 错误的调用方，因此调用方拿不到 HTTP 状态码。
caption: 按从左到右阅读每行请求在两种数据面上的结果。玫瑰色虚线框表示无 HTTP 状态码的连接拒绝；玫瑰色实线框表示带响应体的 404；绿色框表示成功抵达 actor 的请求，并附带调用方侧耗时。数据来自 capture/lab/G-dataplane/envoy/ingress-auth/10-results.txt、capture/lab/G-dataplane/agentgateway/ingress-auth/10-results.txt、capture/lab/G-dataplane/envoy/ingress-auth/51-rightid-results.txt 与 capture/lab/G-dataplane/agentgateway/ingress-auth/51-rightid-results.txt。
```

```listing
title: 无客户端证书（agentgateway 数据面）
source: capture/lab/G-dataplane/agentgateway/ingress-auth/10-results.txt
lang: text
note: curl 输出中的三行。其之前的 TLS 建连行已截去。
---
* TLSv1.3 (IN), TLS alert, unknown (628):
curl: (56) OpenSSL SSL_read: OpenSSL/3.3.2: error:0A00045C:SSL routines::tlsv13 alert certificate required, errno 0
exit=56
```

上述拒绝都不带 HTTP 状态码，因此客户端库会报告传输层错误。排查调用方问题时，请优先查看 TLS 告警。agentgateway 在认证通过后的错误体信息也较少：对于未知 actor 和缺少请求头，它统一返回 `ingress failed`。

较早资料中的一项说法在已部署集群上并不成立：agentgateway 路由器确实会认证调用方。安装器会为它部署的每一个 agentgateway 实例自动配置客户端证书校验与允许列表。我们还特意用空允许列表执行了安装，结果路由器配置中的规则变成了 `source.spiffeId in []`，两个测试调用方全被路由器拒绝。

## 快速入门中的身份并不存在 {#s-the-router-and-ingress-the-identity-in-the-quickstart-does-not-exist}

快速入门指南向安装器传入了一个身份：`spiffe://cluster.local/ns/ate-system/sa/atenet-client`。安装结束后，`ate-system` 命名空间里其实并没有同名的 ServiceAccount。

```listing
title: 安装完成后 ate-system 中的 ServiceAccount 列表
source: capture/lab/G-dataplane/envoy/ingress-auth/00-serviceaccounts.txt
lang: text
note: 安装完成约三分钟后的完整列表。
---
NAME                      AGE
ate-api-server            3m33s
ate-client                3m31s
ate-controller            3m31s
ate-idp-server            3m32s
atelet                    3m30s
atenet-egress             3m20s
atenet-router             3m28s
default                   4m18s
k8s-credential-provider   3m21s
```

`kubectl ate proxy` 依然能工作，因为它不是作为 Pod 运行的：它会直接向集群请求包含该身份的证书，证书里指定了并不存在的 Pod 与 ServiceAccount {{docs}}。你自己的 Pod 做不到这一点。为了从 Pod 内使用快速入门身份调用路由器，我们先执行了 `kubectl create serviceaccount atenet-client -n ate-system`，然后才从 Pod 身份签发器挂载 Pod 证书。

切勿把这种做法照搬到生产环境。快速入门身份是所有 `kubectl ate proxy` 用户共用的名称。请为每个调用服务创建自己的 ServiceAccount，并将其 SPIFFE ID 加入 `--ingress-allowed-spiffe-ids`。在 `ate-system` 中请求证书的权限，实质上等价于伪装成其中任意组件的权限 {{docs}}。

```takeaways
- 向 `atenet-router.ate-system.svc` 的 443 端口发送带 `ate-target-actor: <atespace>/<actor>` 的请求。
- 仅当 actor 监听非 80 端口时，才在 8444 端口使用 `CONNECT`。
- 在 agentgateway 上用 NetworkPolicy 限制路由器 15020 端口，因为 `/metrics` 无需凭据即可读取。
- 在路由器处遇到 TLS 握手失败时，优先排查客户端身份缺失或不在允许列表内。
- 为每个调用服务创建专属 ServiceAccount，并将其 SPIFFE ID 加入允许列表。
- 若调用方不能访问所有 actor，请在路由器前放置你自己的授权服务。
- 保持 `ate-api-server` 与 Postgres 的可用性不低于 actor 本身，因为每次请求都依赖二者。
```

Sources: capture/lab/Q-network/m-router-ports/agentgateway/00-service.yaml, capture/lab/Q-network/m-router-ports/agentgateway/02-router-containers.json, capture/lab/Q-network/m-router-ports/agentgateway/06-config-binds.txt, capture/lab/Q-network/m-router-ports/agentgateway/10-port-probes.tsv, capture/lab/Q-network/m-router-ports/agentgateway/11-port-probes-supplement.txt, capture/lab/Q-network/m-router-ports/envoy/00-service.yaml, capture/lab/Q-network/m-router-ports/envoy/02-router-containers.json, capture/lab/Q-network/m-router-ports/envoy/10-port-probes.tsv, capture/lab/Q-network/m-router-ports/envoy/11-port-probes-supplement.txt, capture/lab/summary/network-x86.json, capture/lab/G-dataplane/envoy/ingress-auth/10-results.txt, capture/lab/G-dataplane/envoy/ingress-auth/51-rightid-results.txt, capture/lab/G-dataplane/envoy/ingress-auth/52-router-log-atenet-router.log, capture/lab/G-dataplane/envoy/ingress-auth/00-serviceaccounts.txt, capture/lab/G-dataplane/envoy/ingress-auth/50-create-sa.log, capture/lab/G-dataplane/envoy/06-services.txt, capture/lab/G-dataplane/envoy/03-containers-atenet-router.tsv, capture/lab/G-dataplane/envoy/11-listening.txt, capture/lab/G-dataplane/agentgateway/ingress-auth/10-results.txt, capture/lab/G-dataplane/agentgateway/ingress-auth/51-rightid-results.txt, capture/lab/G-dataplane/agentgateway/06-services.txt, capture/lab/G-dataplane/agentgateway/11-listening.txt, capture/lab/G-dataplane/agentgateway/10-atenet-router-agentgateway-config.yaml, capture/lab/G-dataplane/02-agentgateway-without-ingress-allowlist/14-probe-no-allowlist.txt, capture/lab/G-dataplane/02-agentgateway-without-ingress-allowlist/30-config-diff.txt, capture/lab/E-dependency-loss/15-T2-router-during.log, capture/lab/E-dependency-loss/20-analysis.txt, cmd/atenet/internal/router/README.md, cmd/atenet/internal/router/ingress/ingress.go, docs/reference/api-guide.md 与 docs/get-started/quickstart.md（v1.0.0）.
