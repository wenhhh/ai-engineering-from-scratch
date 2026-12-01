# agentgateway 与 Substrate

> agentgateway 既可以作为 Substrate 的数据面、kagent 发行版内部的数据面，也可以作为部署在出站规则之后的独立网关——只有第三种位置才能选择模型和工具。

有同事告诉你，所有 agent 流量都经过 agentgateway，因此你可以限制 agent 能调用哪些模型。前半句在某些集群里是对的，但后半句完全取决于 agentgateway 处于请求路径中的哪个位置。它可以出现在三个地方，每个地方负责裁决完全不同的事情。

读完本节后，你可以判断 agentgateway 在集群中所处的位置，也能说明 Substrate 出站策略能表达什么、以及何时需要在它后面再部署第二层网关。

```figure
id: fig-7-2
kind: flow
title: agentgateway 的三个位置
claim: 在位置 A 与 B 中，agentgateway 只执行 Substrate 策略；只有在位置 C 中，它才会读取模型与工具流量。
caption: 每行表示一条请求路径，从左向右阅读。靛蓝色方框为 Substrate 数据面。每行下方的粗体文字说明 agentgateway 在该位置做出的决策。虚线方框表示由你自己部署的网关。数据来自 capture/lab/G-dataplane、capture/lab/K-kagent、capture/lab/summary/network-x86.json 以及 agentgateway v1.7.0 源码。
```

| 位置 | 由谁安装 | 它负责裁决什么 | 我们的实测内容 |
|---|---|---|---|
| A. Substrate 的数据面 | 你，通过一条 `ate-setup` 参数 | 入站身份、出站策略、凭据注入 | 与 Envoy 的完整对比测试 |
| B. kagent 发行版中的数据面 | kagent 安装器 | 与 A 相同 | 经由它跑通了 98 个 kagent 轮次 |
| C. 出站之后的模型或 MCP 网关 | 你，作为你自己的工作负载 | 模型、工具、预算 | 部署带两个模拟模型的模型网关，在两个数据面上经 TLS 完成实测 |

## 位置 A：Substrate 的数据面 {#s-agentgateway-place-a-the-dataplane-of-substrate}

Substrate 在每条请求路径中都有两个代理：`atenet-router` 负责入站，`atenet-egress` 负责出站。两者默认的代理二进制文件是 Envoy。向 `ate-setup` 传入 `--atenet-dataplane=agentgateway`，两者就会改用 agentgateway {{code}}。

我们使用该参数把一个运行中的集群从 Envoy 切换到了 agentgateway。命令耗时 32 s 并以退出码 0 结束，不需要重建集群。

**我们实测**了 x86 服务器客户机（16 vCPU、23 GB）上两个数据面在空闲时的内存（各采样一次）。路由器与出站网关在 agentgateway 上以 2 个容器共占约 38 MB，而在 Envoy 上以 5 个容器共占约 91 MB。

我们的简短结论包含四点：

- **更轻量。**用两个容器完成五个容器的工作，空闲内存不到一半。
- **会认证入站客户端。**无证书的客户端收到 TLS 告警 `certificate required`；携带允许身份的客户端返回 200。
- **拦截 CA 私钥就在数据面容器里。**而在 Envoy 上，只有独立的 sidecar 容器持有该私钥。
- **出站网关默认以 debug 级别输出日志。**它会打印每条请求的请求头。注入的凭据从未出现在日志中，但 actor 自己设置的自定义请求头以明文出现在日志里。

当每台节点的内存占用对你很关键时，选择 agentgateway。上生产前，务必调低日志级别，并评估是否能接受私钥放在代理容器内。[数据面选型](#s-the-dataplane-choice) 给出了逐项完整对比。

日志级别由出站 Deployment 上的一个环境变量控制，安装器默认将其设为 `debug`。

```bash
kubectl -n ate-system set env deploy/atenet-egress RUST_LOG=info
```

**我们实测**了同一客户机（16 vCPU、23 GB）上单个 actor 在每个日志级别分别发送 100 条请求的日志输出（各一次运行）。每条请求均携带一个自定义请求头与测试值的 `Authorization` 请求头。在 `debug` 级别下，网关写出 4,380 行、1,590,006 字节，其中 200 行包含自定义请求头的值；在 `info` 级别下，写出 100 行、46,300 字节，不含任何请求头值；在 `warn` 级别下无任何输出。所有 300 条请求均返回 200。

这一改动不会持久化。下次运行 `ate-setup deploy ate-system` 后，Deployment 又会变回 `RUST_LOG=debug`。请在每次运行安装器后重新设置它，或交给你的清单部署工具维护。

## 位置 B：kagent 发行版内部的数据面 {#s-agentgateway-place-b-the-dataplane-inside-the-kagent-distribution}

正如 [Substrate 上的 kagent 1.0](#s-kagent-on-substrate) 所示，kagent 安装了自己的 Substrate 发行版。在该发行版中，agentgateway 是我们唯一看到的数据面——我们的集群在 `atenet-router` 与 `atenet-egress` 中运行的都是 agentgateway v1.7.0 {{run}}。kagent 安装器传给 Substrate chart 的参数值里并未指定数据面 {{kagent}}，而那些 chart 本身不在 kagent 仓库中，因此我们无法确认它们是否提供 Envoy 选项。

该数据面有一项与凭据相关的特定代价：agentgateway v1.7.0 会将每次拉取的凭据缓存 300 秒，因此轮换后的 Secret 最多可能需要 5 分钟才会反映到请求上 {{agentgateway}}；而使用 Envoy 搭配内置提供方时，下一条请求就能拿到新值。

**我们实测**了第二台 x86 服务器客户机（16 vCPU、23 GB）上位置 A 两个数据面各自三次 Secret 变更。在 agentgateway 上，上游分别在 280.5、200.9 与 100.6 s 后看到新值；在 Envoy 上，仅耗时 1.0、1.0 与 1.6 s。两边均无请求失败。位置 B 运行的是同一套代码，因此请在那里也按同样的 5 分钟窗口做规划。[凭据注入](#s-credential-injection) 记录了该运行。

我们在位置 B 也看到了与位置 A 相同的两项代价：出站网关以 `RUST_LOG=debug` 运行（3 分钟内 4,199 行日志中有 3,376 行为 debug 日志），且 CA 私钥直接挂载在其容器内。

同时我们也验证了相同的入站认证：一个没有证书的普通 Pod 无法触达任何 actor。

```listing
title: kagent 发行版的路由器拒绝无证书 Pod
source: capture/lab/K-kagent/parallel/ingress-probe.txt
lang: text
note: 从 default 命名空间中的 Pod 发起的探测。该命名空间另有三行输出已截去。
---
from namespace default:
http://atenet-router.ate-system.svc:80/ code=000 curl_exit=7 Failed to connect to atenet-router.ate-system.svc port 80 after 3 ms: Could not connect to server
http://atenet-router.ate-system.svc:8081/ code=000 curl_exit=7 Failed to connect to atenet-router.ate-system.svc port 8081 after 2 ms: Could not connect to server
https://atenet-router.ate-system.svc:443/ code=000 curl_exit=56 OpenSSL SSL_read: OpenSSL/3.3.2: error:0A00045C:SSL routines::tlsv13 alert certificate required, errno 0
https://atenet-router.ate-system.svc:8444/ code=000 curl_exit=56 OpenSSL SSL_read: OpenSSL/3.3.2: error:0A00045C:SSL routines::tlsv13 alert certificate required, errno 0
…
```

80 与 8081 端口拒绝连接，443 与 8444 端口要求客户端证书。整个探测期间，Session actor 始终保持 `ACTOR_STATE_SUSPENDED`。

kagent 本身并不直接配置 agentgateway：它只是通过 Substrate API 为每个 actor 写入一份出站策略，由数据面负责执行。因此位置 B 给 kagent 提供的能力与位置 A 给你的完全相同，不多也不少。

## 位置 C：actor 调用的网关 {#s-agentgateway-place-c-a-gateway-that-actors-call}

你可能会看到资料说策略可以规定 actor 能调用哪些模型、工具或其他 agent。在 v1.0.0 中，Substrate 的出站策略没有任何字段能表达这些内容。下表就是策略的全部能力边界。

| 出站策略能做到 | 出站策略做不到 |
|---|---|
| 放行精确主机名或带一个通配符标签的主机名 | 允许或拒绝某个模型名称 |
| 放行该主机上的指定端口 | 允许或拒绝 MCP 服务器的某个工具 |
| 选择 `http`、带拦截的 `https` 或 `tlsPassthrough` | 设置 token 预算或速率限制 |
| 将某个请求头替换为 Secret 值或 Actor JWT | 检查提示词或回答内容 |

出站网关的实际配置印证了同样的边界：每条路由只有一个 `substrateEgress` 策略以及一种后端类型 `dynamic`。动态后端即 actor 请求的目标主机，配置文件里既没有模型后端，也没有 MCP 路由。

```listing
title: agentgateway 出站网关的请求策略
source: capture/lab/G-dataplane/agentgateway/10-atenet-egress-agentgateway-substrate-config.yaml
lang: yaml
note: 该路由上方的监听器与下方的凭据提供方配置已截去。
---
…
        - backends:
          - dynamic: {}
            policies:
              backendTLS:
                root: /etc/ssl/certs/ca-certificates.crt
          policies:
            substrateEgress: &egressPolicy
…
```

agentgateway 作为独立产品确实能做其余的事：它的模型网关模式可以将请求路由到模型提供方并施加预算、负载均衡与故障转移；它的 MCP 网关模式可以聚合来自多个 MCP 服务器的工具 {{agentgateway}}。只是无论在位置 A 还是位置 B，Substrate 数据面都没有启用这两个模式。

要使用这些能力，请将第二个 agentgateway 作为你自己的工作负载部署在出站网关之后：

1. 在集群中以模型网关或 MCP 网关模式运行一个独立的 agentgateway。
2. 编写一条只放行该网关主机名与端口的出站规则。
3. 为该规则添加携带 [Actor JWT](#s-actor-jwts) 的 `replaceHeaders` 效果，让后端网关知道是哪个 actor 在发起调用。
4. 让该网关使用 Substrate 的签发方公钥校验令牌，并在其中配置模型与工具权限规则。

这样一来，actor 无法直接连接任何模型主机，而第二层网关就能精确裁决每个 actor 被允许调用什么。

### 我们的实测过程 {#s-agentgateway-what-we-ran}

我们实测了这套方案的前两步，部署了一个无真实模型的模型网关：将 agentgateway v1.7.0 作为普通 Deployment 运行在独立命名空间中，后端挂载两个兼容 OpenAI API 的模拟服务以代表两个模型提供方，各自记录收到的请求；网关使用我们用 `openssl` 自建私有 CA 签发的证书提供 TLS。

```listing
title: 模型网关的配置
source: capture/lab/Q-network/i-model-gateway/gw-tls.yaml
lang: yaml
note: 完整文件。两个密钥变量中存放的是我们虚构的测试值。
---
config: {}
llm:
  port: 8443
  tls:
    cert: /tls/tls.crt
    key: /tls/tls.key
  models:
  - name: fast
    provider: openAI
    params:
      model: small-1
      hostOverride: mock-a.model-gw.svc.cluster.local:80
      apiKey: $KEY_A
  - name: smart
    provider: openAI
    params:
      model: big-1
      hostOverride: mock-b.model-gw.svc.cluster.local:80
      apiKey: $KEY_B
```

actor 拥有一条针对该网关主机的 `https` 规则，规则将 `X-Lab` 请求头替换为 Kubernetes Secret 的值。actor 在该请求头与 `Authorization` 中都发送了占位符，并请求模型 `fast`。

```listing
title: 从 actor 经出站网关发往模型网关的一次请求
source: capture/lab/Q-network/i-model-gateway/20-results-agentgateway-private-ca-trusted.txt
lang: console
note: 在 agentgateway 数据面上执行的一次请求，以及请求未知模型名时的回答。两者之间的其余请求已截去。所有值均为虚构测试值。
---
$ curl -sS -m 15 --cacert /run/ate/egress-trust-bundle/trust-bundle.pem -w '\ncode=%{http_code} t=%{time_total} verify=%{ssl_verify_result}\n' -H 'content-type: application/json' -H 'Authorization: Bearer placeholder-from-actor' -H 'X-Lab: placeholder-from-actor' -d '{"model":"fast","messages":[{"role":"user","content":"hi"}]}' https://modelgw.model-gw.svc.cluster.local/v1/chat/completions
exit=0
{"model":"small-1","usage":{"prompt_tokens":1,"completion_tokens":1,"total_tokens":2},"choices":[{"message":{"content":"served_by=backend-a model=small-1 authorization=Bearer provider-key-for-backend-a x_lab=lab-gw-client-credential-1794488723","role":"assistant"},"index":0,"finish_reason":"stop"}],"id":"chatcmpl-lab","object":"chat.completion","created":1794488852}
code=200 t=0.744791 verify=0
…
{"error":{"message":"Model not found","type":"invalid_request_error","code":"model_not_found"}}
code=404
```

**我们实测**了同一客户机（16 vCPU、23 GB）上的这条路径（两个数据面各一次）。后端 `mock-a` 收到了模型名 `small-1`、网关的提供方密钥以及 `X-Lab` 中的 Secret 值；请求 `"model":"smart"` 时，后端 `mock-b` 收到了 `big-1` 与第二个提供方密钥。actor 的占位符在任何后端的 0 行日志中都未出现。请求 `"model":"other"` 时，模型网关返回了 404 与 `model_not_found`。

由此可见，是模型网关而不是出站策略在挑选模型。路径上存在两把密钥，actor 一把也不需要发送。由于我们的模拟后端把收到的值打印在了响应里，actor 在响应中读到了它们；真实后端绝不能回显任何凭据。

出站网关负责注入标识调用方的请求头，而模型网关则会用自己的提供方密钥覆盖 `Authorization`。因此，发往模型网关自身的鉴权凭据必须放在另一个请求头中。在模型网关上启用基于 Actor JWT 的客户端认证计划在下一版实测。

**私有 CA 一开始就失败了。**在默认安装下，通过 `https` 规则发起的请求在两个数据面上都返回了 503。原因是出站网关用自身容器的系统根证书校验上游证书，并不认识我们的私有 CA。[TLS 拦截](#s-tls-interception) 给出了两条报错文案以及修复补丁；每次重新运行安装器后该补丁都会丢失。

**我们实测**了同一客户机（16 vCPU、23 GB）上各路径的延迟中位数（n=30 或 n=10），请求体 60 字节，响应约 250 字节。

| 路径 | 每次请求新建连接 | 复用单条连接 |
|---|---|---|
| 普通 Pod 直连模拟后端（无出站网关） | 4.2 至 4.4 ms | 未测 |
| 普通 Pod 经 TLS 模型网关 | 14.7 至 14.9 ms | 未测 |
| actor 经出站网关到模拟后端（`http` 规则） | 22.8 至 27.5 ms | agentgateway 为 9.2 ms，Envoy 为 4.4 ms |
| actor 经出站网关（`https` 规则）到 TLS 模型网关 | agentgateway 为 618 与 690 ms，Envoy 为 614 ms | agentgateway 为 10.0 ms，Envoy 为 11.9 ms |

最后一行是架构设计时必须围绕规划的重点。在 `https` 规则下，两个数据面上每次新建连接都要耗费约 0.6 s，其中绝大部分时间花在与拦截端点进行 TLS 握手上（agentgateway 618 ms 中占 606 ms，Envoy 614 ms 中占 600 ms）。而在复用连接上，同一请求仅需 10 至 12 ms。每次调用模型都新建 HTTPS 连接的 agent 每次都会白白支付 0.6 s。请在 actor 的整个生命周期内维护一个带连接池的客户端。

测试期间，同一台客户机上还并行跑着另一个集群的节点测试，因此几毫秒的差值请视为噪声。我们也尚未查明那 0.6 s 具体花在握手中的哪一步；该排查以及真实模型主机、流式响应与 MCP 网关均计划在下一版补充。

出站网关的三条边界同样约束这一方案，每条均已在对应章节验证：

- 网关只在请求已经携带目标请求头时才会替换它；不带 `authorization` 请求头的请求会原样通过。[凭据注入](#s-credential-injection) 记录了该运行。
- WebSocket 升级请求会返回 403，因此位于出站网关之后的网关必须使用普通 HTTP 请求或流式 HTTP 响应。[EgressPolicy 与默认拒绝](#s-egresspolicy-and-default-deny) 记录了该运行。
- 移除规则不会切断正在流式传输的响应或透传连接，但复用的 HTTP 连接会在下一条请求被拒绝。[数据面选型](#s-the-dataplane-choice) 记录了这些运行。

```takeaways
- 在对策略做出承诺前，先弄清 agentgateway 在你集群中的位置。
- 用 Substrate 出站策略管理主机名、端口、TLS 模式与单个凭据请求头。
- 在一条出站规则后面部署第二个网关，以实现模型与工具的粒度控制。
- 上生产前将 `atenet-egress` 设为 `RUST_LOG=info`，并在每次运行安装器后重新设置。
- 模型调用务必复用同一条 HTTPS 连接，因为每次新建拦截连接耗时 0.6 s。
- 调用私有网关前，将你的私有 CA 加入出站网关容器的根证书文件中。
- 切换运行中集群的数据面前，先阅读第 6.6 节。
```

Sources: capture/lab/G-dataplane/01-switch-in-place/11-timing.txt, capture/lab/G-dataplane/agentgateway/13-crictl-stats-atenet.txt, capture/lab/G-dataplane/envoy/13-crictl-stats-atenet.txt, capture/lab/G-dataplane/agentgateway/ingress-auth/10-results.txt, capture/lab/G-dataplane/agentgateway/04-volumes-atenet-egress.json, capture/lab/G-dataplane/agentgateway/10-atenet-egress-agentgateway-substrate-config.yaml, capture/lab/F-egress/agentgateway/20-results.txt, capture/lab/F-egress/agentgateway/50-custom-header.txt, capture/lab/F-egress/envoy/20-results.txt, capture/lab/K-kagent/inventory/images.tsv, capture/lab/K-kagent/inventory/deploy-atenet-egress.yaml, capture/lab/K-kagent/parallel/ingress-probe.txt, capture/lab/K-kagent/session1/egress-policy-actor.yaml, capture/lab/K-kagent/session1/mock.log, capture/lab/Q-network/i-model-gateway/gw-tls.yaml, capture/lab/Q-network/i-model-gateway/Pgw.yaml, capture/lab/Q-network/i-model-gateway/20-results-agentgateway-private-ca-trusted.txt, capture/lab/Q-network/i-model-gateway/20-results-envoy-private-ca-trusted.txt, capture/lab/Q-network/i-model-gateway/23-mock-a-received-agentgateway-private-ca-trusted.log, capture/lab/Q-network/i-model-gateway/24-marker-counts-agentgateway-private-ca-trusted.txt, capture/lab/Q-network/i-model-gateway/31-latency-agentgateway-private-ca-trusted.tsv, capture/lab/Q-network/i-model-gateway/31-latency-envoy-private-ca-trusted.tsv, capture/lab/Q-network/i-model-gateway/51-connection-cost-agentgateway.tsv, capture/lab/Q-network/i-model-gateway/51-connection-cost-envoy-private-ca-trusted.tsv, capture/lab/Q-network/j-log-level/10-volume.tsv, capture/lab/Q-network/00-dataplane-switch-to-agentgateway/17-after-rerun-rust-log-and-roots.json, capture/lab/Q-network/l-credential-rotation/agentgateway/20-rotations.tsv, capture/lab/Q-network/l-credential-rotation/envoy/20-rotations.tsv, capture/lab/summary/network-x86.json, capture/lab/summary/rotation-x86.json; Agent Substrate v1.0.0 源码: cmd/atenet/internal/router/config.go, cmd/ate-setup/commands.md, manifests/ate-install/agentgateway; agentgateway v1.7.0 源码: README.md, crates/agentgateway/src/http/substrate (README.md, egress.rs); kagent v1.0.0 Substrate 发行版 charts.
