# TLS 拦截与信任束

> `https` 规则会让网关用自己签发的证书终结 TLS 会话，因此 actor 必须信任投射进来的信任束；而 `tlsPassthrough` 会原样透传 TLS。

你的 agent 通过 HTTPS 调用某个 API，且出站策略已放行该主机。调用却因一个你在自己笔记本电脑上无法复现的证书错误而失败。目标主机本身没问题，而是 actor 实际对话的对象是 `atenet-egress`：网关用私有 CA 签发的证书应答了连接，而 actor 内部的客户端并不信任这个 CA。

读完本节后，你可以为主机在 `https` 规则与 `tlsPassthrough` 规则之间做出选择，也能为 actor 配置信任束，并说明在两个数据面上 CA 私钥分别存放在何处。

## 两种规则类型，两张证书 {#s-tls-interception-two-rule-kinds-two-certificates}

这两种规则都允许向目标主机发起 TLS 连接，区别在于由谁终结并持有该会话。

使用 `https` 规则时，网关会终结 actor 的 TLS 会话。它为所请求的主机名动态签发一张证书，读取每条请求并逐条执行策略，然后再用公网根证书校验目标主机并与其建立网关自己的 TLS 会话 {{code}}。

使用 `tlsPassthrough` 规则时，网关只读取握手中的服务器名称（SNI）。只要规则中列出了该域名和端口，网关就直接转发字节流，绝不解密 {{code}}。

我们分别用 `https` 放行 `example.com`、用 `tlsPassthrough` 放行 `example.org`，并打印了 actor 在各自连接中收到的证书。

```listing
title: https 规则下的证书（Envoy 数据面）
source: capture/lab/F-egress/envoy/20-results.txt
lang: text
note: 在 actor 内对 example.com 运行 openssl 的输出。签发者是集群的拦截 CA。
---
issuer=CN=U7ICLCR3N66DBMBSAQNS5JHTHI
subject=
notBefore=Nov 12 10:48:04 2026 GMT
notAfter=Nov 12 11:08:04 2026 GMT
X509v3 Subject Alternative Name: critical
DNS:example.com
```

```listing
title: tlsPassthrough 规则下的证书
source: capture/lab/F-egress/envoy/20-results.txt
lang: text
note: 在 actor 内对 example.org 运行 openssl 的输出。这是该站点的公开证书。
---
issuer=C=US, O=SSL Corporation, CN=Cloudflare TLS Issuing ECC CA 3
subject=CN=example.org
notBefore=Sep 26 22:05:05 2026 GMT
notAfter=Dec 25 22:13:27 2026 GMT
```

```figure
id: fig-6-4
kind: comparison
title: 谁持有 TLS 会话
claim: 在 https 规则下，actor 与 atenet-egress 建立会话；而在 tlsPassthrough 规则下，actor 直接与真实主机建立会话。
caption: 每列自上而下从 actor 读到目标主机。图中签发者名称为 actor 内 openssl 打印的原文。数据来自 capture/lab/F-egress/envoy/20-results.txt 与 capture/lab/F-egress/agentgateway/40-supplement.txt。
```

| 对比维度 | `https` 规则 | `tlsPassthrough` 规则 |
|---|---|---|
| actor 看到的证书 | 网关现场签发 | 目标主机的真实证书 |
| actor 需要的信任配置 | 投射进来的信任束 | 正常的系统根证书库 |
| 何时检查策略 | 逐条请求检查 | 仅在握手时检查一次 |
| 凭据注入 | 支持 | 不支持 |
| 网关能否读取请求 | 可以，包括请求头与请求体 | 不能 |
| 对服务端证书做固定校验（pinning）的客户端 | 失败 | 成功 |

我们的原则是：对所有需要凭据注入的主机，以及需要按请求逐条裁决的主机，使用 `https`；对执行证书固定校验或需要自带客户端证书的客户端，使用 `tlsPassthrough`。但请清楚你为此放弃了什么：网关只在握手时放行一次，此后这条连接上可以传输 actor 发送的任何内容。

## 向 actor 注入信任束 {#s-tls-interception-give-the-actor-the-trust-bundle}

没有信任束时，actor 内的客户端会拒绝网关签发的证书；配置信任束后，同一请求即可通过。

```listing
title: 同一 https 主机在使用默认证书库与使用信任束时的对比（Envoy 数据面）
source: capture/lab/F-egress/envoy/40-supplement.txt
lang: console
note: actor 内两条 curl 命令及其结果。报错后 curl 打印的帮助文本已截去。
---
$ curl -sS -m 15 -o /dev/null -w 'code=%{http_code} verify=%{ssl_verify_result}\n' https://example.com/
exit=60
code=000 verify=20
…
stderr: curl: (60) SSL certificate problem: unable to get local issuer certificate
…
$ curl -sS -m 15 -o /dev/null -w 'code=%{http_code} verify=%{ssl_verify_result} http=%{http_version}\n' --cacert /run/ate/egress-trust-bundle/trust-bundle.pem https://example.com/
exit=0
code=200 verify=0 http=2
```

**信任束（Trust bundle）：**由 Substrate 投射进 actor 的文件，其中同时包含集群的拦截 CA 与一套公网根证书。你可以在 ActorTemplate 中通过 `systemInfo` 卷来挂载它。

```listing
title: 投射信任束的卷配置
source: capture/lab/F-egress/envoy/shell-template.yaml
lang: yaml
note: 我们测试 actor 所用 ActorTemplate 的 volumes 配置块。容器将 system-info 挂载在 /run/ate。
---
volumes:
- name: system-info
  systemInfo:
    dataSources:
    - trustBundle:
        names:
        - egress-mitm.ate.dev
        - system-roots.ate.dev
        path: egress-trust-bundle/trust-bundle.pem
```

第一个名称是拦截 CA，第二个是公网根证书集合，因此单个文件就能同时满足被拦截主机与透传主机的校验需求。我们的信任束包含 149 张证书，总计 222,672 字节。

大多数客户端不会主动读取该路径。在我们的运行中，将 `SSL_CERT_FILE` 设为该路径就足以让 curl 正常工作。其他运行时会读取各自的环境变量，例如 Python requests 的 `REQUESTS_CA_BUNDLE` 和 Node.js 的 `NODE_EXTRA_CA_CERTS` {{docs}}。请把它们配置在模板的 `env` 中，而不是写进 agent 提示词里。

切勿把信任束打进容器镜像。拦截 CA 可以轮换，投射进去的文件会随轮换自动更新，而打进镜像里的副本不会 {{docs}}。

## 两个数据面签发的叶子证书不同 {#s-tls-interception-the-leaf-certificate-differs-between-the-dataplanes}

两个数据面使用同一个 CA 签名，但它们签发出来的叶子证书外观并不一样。

| 签发证书字段 | Envoy 数据面 | agentgateway 数据面 |
|---|---|---|
| Subject | 空 | `CN=example.com` |
| Subject Alternative Name | `DNS:example.com`，标记为 critical | `DNS:example.com` |
| 生效起始时间 | 请求前 5 分钟 | 1975 年 1 月 1 日 |
| 过期时间 | 起始后 20 分钟 | 4096 年 1 月 1 日 |
| 网关发送的证书链 | 仅叶子证书 | 叶子证书与 CA 证书 |
| 缺少信任束时的 curl 报错 | `unable to get local issuer certificate` | `self-signed certificate in certificate chain` |

在 Envoy 上，一个独立进程使用 `--leaf-cert-ttl=15m` 参数现场签发每张叶子证书，并将生效时间回拨到 5 分钟前。在 agentgateway 上，叶子证书的有效期长达 2,121 年。

对客户端来说两者都能工作，但对你而言这一差异会带来两点影响。第一，缺少信任束时的报错文案不同，排查日志时要同时检索这两个字符串。第二，不要编写断言叶子证书字段的测试，切换数据面会改变上表中的每一行。

我们更倾向于 Envoy 签发的短生命期叶子证书。有效期长达数个世纪的叶子证书会让 CA 成为唯一防线——一旦 CA 私钥泄露，轮换 CA 是使伪造证书失效的唯一手段。

## CA 私钥存放在哪里 {#s-tls-interception-where-the-ca-private-key-lives}

拦截 CA 存储在 `ate-system` 命名空间的 Secret `egress-mitm-ca-pool` 中。凡是拿到它私钥的人，都能向任何信任该信任束的 actor 出示任意主机名的受信任证书。因此，私钥挂载在何处远比叶子证书的任何字段更重要。

在 Envoy 数据面上，`atenet-egress` Pod 包含三个容器。私钥仅挂载在其中的 `sdsmint` 容器中，该容器只监听一个 Unix 套接字，不对外暴露任何网络端口。Envoy 通过该 Unix 套接字向它申请证书；真正负责解析 actor 流量的进程从不持有私钥。

```listing
title: 持有私钥的容器（Envoy 数据面）
source: capture/lab/G-dataplane/envoy/03-containers-atenet-egress.tsv
lang: text
note: sdsmint 容器的启动命令。镜像与其他列已截去。
---
sdsmint --uds-path=/var/run/sdsmint/sdsmint.sock --ca-pool-path=/run/ca-state/mitm-pool.json --leaf-cert-ttl=15m --log-level=info …
```

在 agentgateway 数据面上，Pod 只有一个容器，私钥就挂载在这个容器里。

```listing
title: agentgateway 配置中的密钥
source: capture/lab/G-dataplane/agentgateway/10-atenet-egress-agentgateway-substrate-config.yaml
lang: yaml
note: 拦截 TLS 的监听器配置中的四行。egress-mitm 卷来自 Secret egress-mitm-ca-pool。
---
tls:
  mode: dynamicCa
  cert: /run/egress-mitm/tls.crt
  key: /run/egress-mitm/tls.key
```

同一个进程既接收来自所有 actor 的连接、解析它们的请求，又直接持有签名私钥。在我们的安装环境中，这个容器还没有配置 `securityContext`；相比之下，`envoy` 容器移除了所有 Linux capabilities 并以非 root 用户运行。

我们目前并不知道针对 agentgateway 读取该私钥的具体攻击手段，但我们关注的是风险一旦发生时的破坏半径：在 Envoy 中，代理里的内存泄漏漏洞暴露的是流量；在 agentgateway 中，同一类漏洞暴露的是整个拦截 CA。无论选用哪个数据面，都务必严格限制谁可以读取 `ate-system` 中的 Secret，因为底层的 Secret 是同一个。

## 网关信任哪些上游证书 {#s-tls-interception-which-upstream-certificates-the-gateway-trusts}

TLS 拦截包含第二段 TLS 连接，即从网关连向真实主机。actor 通过信任束来信任网关，而网关必须自己校验并信任上游主机。在两个数据面上，网关都从自身容器里的同一个文件 `/etc/ssl/certs/ca-certificates.crt` 读取根证书。agentgateway 配置中称其为 `backendTLS.root`，Envoy 配置中称其为 `trusted_ca`。Substrate v1.0.0 没有任何参数也没有文档化的配置项来额外增加上游 CA。

因此，在 `https` 规则下访问使用私有 CA 证书的主机必定失败。我们在集群内启动了一个使用这类证书的网关，并让 actor 通过 `https` 规则调用它。

**我们实测**了两个数据面上的该场景：在第二台 x86 服务器客户机（16 vCPU、23 GB）上各运行 30 次请求。使用默认安装时，两边都是 30 次请求 0 次成功。在 agentgateway 上，actor 收到 503 及响应体 `upstream connection failed`，网关日志记录 `invalid peer certificate: UnknownIssuer`；在 Envoy 上，actor 收到 503 及 `upstream connect error or disconnect/reset before headers. reset reason: remote connection failure`，Envoy 日志记录 `CERTIFICATE_VERIFY_FAILED`。

可行的修复方式是覆盖挂载根证书文件。我们将公网根证书与我们的私有 CA 合并为一个共 122 张证书的 ConfigMap，并挂载进 `atenet-egress` 的代理容器。

```listing
title: 为出站网关添加私有 CA 的补丁
source: capture/lab/Q-network/i-model-gateway/43-trust-patch.json
lang: json
note: 针对 Deployment atenet-egress 的完整 JSON patch。在两个数据面上，索引 0 的容器都是代理容器。
---
[
  {"op": "add", "path": "/spec/template/spec/volumes/-", "value": {"name": "extra-roots", "configMap": {"name": "egress-extra-roots"}}},
  {"op": "add", "path": "/spec/template/spec/containers/0/volumeMounts/-", "value": {"name": "extra-roots", "mountPath": "/etc/ssl/certs/ca-certificates.crt", "subPath": "ca-certificates.crt"}}
]
```

打上该补丁后，同样的请求在两个数据面上都返回了 200（30 次中 30 次成功）。但该补丁独立于安装器之外，不会持久化保留：随后再次运行 `ate-setup deploy ate-system` 后，代理容器上的这个挂载就会消失。每次运行安装器后都要重新打上补丁，并向私有主机发一次请求验证。

actor 永远看不到这个私有 CA。它看到的仍是由拦截 CA 为该主机名现场签发的叶子证书，并用投射进来的信任束去校验它。

## 新建一条拦截连接的开销 {#s-tls-interception-what-a-new-intercepted-connection-costs}

**我们实测**了同一台客户机（16 vCPU、23 GB）上经由同一私有主机的请求开销，请求体大小为 60 字节。每次请求都新建连接时，agentgateway 的中位耗时为 618 ms，Envoy 为 614 ms（各 n=10）；其中与拦截端点进行 TLS 握手就占用了 606 ms 与 600 ms。而在一条复用的连接上，中位耗时分别仅为 10.0 ms 与 11.9 ms（各 n=30）。相比之下，通过 `http` 规则新建连接访问集群内主机只需 23 到 28 ms。

因此，TLS 拦截在单次请求上很便宜，但每条新建连接的代价高达约 0.6 s（两个数据面均如此）。每次调用都新建 HTTPS 连接的客户端每次都要支付这笔开销。请保持长连接，或使用带连接池的客户端。我们尚未定位出握手内部究竟是哪一步消耗了这些时间。[agentgateway 与 Substrate](#s-agentgateway) 给出了完整的耗时对照表。

```takeaways
- 对需要凭据注入或按请求校验的主机使用 `https` 规则。
- 对固定校验服务端证书的客户端使用 `tlsPassthrough` 规则，并接受每条连接只校验一次的约束。
- 为所有配置了 `https` 规则的 ActorTemplate 添加 `systemInfo` 信任束卷。
- 在模板中将 `SSL_CERT_FILE` 及对应运行时环境变量设为信任束路径。
- 切勿将信任束打进容器镜像。
- 选择数据面时，将 CA 私钥的存放位置纳入评估。
- 将私有 CA 挂载覆盖进 `atenet-egress` 的根证书文件，并在每次重新运行安装器后重新应用。
- 在 `https` 规则下务必复用 HTTPS 连接，因为每次新建连接都要耗时约 0.6 s。
```

Sources: capture/lab/F-egress/envoy/20-results.txt, capture/lab/F-egress/envoy/40-supplement.txt, capture/lab/F-egress/agentgateway/20-results.txt, capture/lab/F-egress/agentgateway/40-supplement.txt, capture/lab/F-egress/envoy/shell-template.yaml, capture/lab/F-egress/envoy/05-template.yaml, capture/lab/G-dataplane/envoy/03-containers-atenet-egress.tsv, capture/lab/G-dataplane/envoy/04-volumes-atenet-egress.json, capture/lab/G-dataplane/envoy/05-sec-res-atenet-egress.json, capture/lab/G-dataplane/agentgateway/03-containers-atenet-egress.tsv, capture/lab/G-dataplane/agentgateway/04-volumes-atenet-egress.json, capture/lab/G-dataplane/agentgateway/05-sec-res-atenet-egress.json, capture/lab/G-dataplane/agentgateway/10-atenet-egress-agentgateway-substrate-config.yaml, capture/lab/G-dataplane/envoy/10-atenet-egress.yaml, capture/lab/Q-network/i-model-gateway/40-egress-agentgateway-config.yaml, capture/lab/Q-network/i-model-gateway/41-egress-503-line.log, capture/lab/Q-network/i-model-gateway/44-envoy-egress-503.excerpt.log, capture/lab/Q-network/i-model-gateway/20-results-agentgateway.txt, capture/lab/Q-network/i-model-gateway/20-results-envoy.txt, capture/lab/Q-network/i-model-gateway/31-latency-agentgateway.tsv, capture/lab/Q-network/i-model-gateway/31-latency-envoy.tsv, capture/lab/Q-network/i-model-gateway/43-trust-patch.json, capture/lab/Q-network/i-model-gateway/43-trust-patch.log, capture/lab/Q-network/i-model-gateway/45-trust-patch-envoy.log, capture/lab/Q-network/i-model-gateway/31-latency-agentgateway-private-ca-trusted.tsv, capture/lab/Q-network/i-model-gateway/31-latency-envoy-private-ca-trusted.tsv, capture/lab/Q-network/i-model-gateway/51-connection-cost-agentgateway.tsv, capture/lab/Q-network/i-model-gateway/51-connection-cost-envoy-private-ca-trusted.tsv, capture/lab/Q-network/00-dataplane-switch-to-agentgateway/17-after-rerun-rust-log-and-roots.json, capture/lab/Q-network/00-dataplane-switch-to-envoy/15-egress-mounts-after-switch.json, capture/lab/summary/network-x86.json, manifests/ate-install/atenet-egress.yaml, manifests/ate-install/components/agentgateway-egress/kustomization.yaml, api/ateapi/v1/ateapi.proto, docs/guides/egress-trust-bundle.md 与 docs/guides/network-egress.md（v1.0.0）.
