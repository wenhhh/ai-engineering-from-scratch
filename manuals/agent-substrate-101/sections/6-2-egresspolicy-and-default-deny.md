# EgressPolicy 与默认拒绝

> 没有 EgressPolicy 的 actor 无法访问任何外部主机；策略仅通过三种规则类型放行指定的主机名与端口，且不支持 CIDR 规则。

你的 agent 运行了一个下载软件包的工具，工具报错称无法解析主机名。你进入 actor 的 shell，发现尝试的每一个域名 `curl` 都会失败。网络并没有故障，而是该 actor 没有任何策略，因此 Substrate 拒绝了全部出站流量。

读完本节后，你可以为一个 actor 编写 EgressPolicy 并用 `kubectl ate` 下发，也能从报错信息判断是哪一层拒绝了连接。

## 出站连接的路径 {#s-egresspolicy-and-default-deny-the-path-of-an-outgoing-connection}

actor 并不直接位于 Pod 网络上。它的沙箱只有一条包含四个地址的点对点链路，链路的对端属于 worker。

```listing
title: actor 内部看到的网络配置
source: capture/lab/F-egress/envoy/20-results.txt
lang: text
note: actor f-deny 内部 resolv.conf、网卡地址与路由表的输出。回环与 IPv6 行已截去。
---
nameserver 169.254.17.1
search ate-demo-egress.svc.cluster.local svc.cluster.local cluster.local
options ndots:5
…
inet 169.254.17.2/30 scope global dynamic eth0
…
default via 169.254.17.1 dev eth0 scope link
```

Substrate 的三个部分共同处理离开这条链路的流量 {{code}}：

1. worker 内的防火墙规则将每条 TCP 连接重定向到 worker Pod 中的 `atunnel` 进程。除发往 `169.254.17.1` 的 DNS 外，其余协议一概拒绝。
2. `atunnel` 向 Service `atenet-egress` 发起一条双向 TLS `CONNECT` 连接，出示该 actor 的证书，目标为原始 IP 与端口。
3. `atenet-egress` 校验该证书，并向 `ate-api-server` 确认该 actor 正在运行或恢复中，随后读取该 actor 的策略并做出放行或拒绝决策。

```figure
id: fig-6-2
kind: flow
title: 出站连接在何处被裁决
claim: 来自 actor 的连接要经过两道检查——DNS 中继检查域名、atenet-egress 检查请求——两者读取同一份策略。
caption: 按从左到右阅读。上方路径为域名查询，下方路径为连接本身。顶部向下的虚线箭头表示两道检查各自读取的策略。上游主机看到的是 atenet-egress 的 IP，绝不会看到 actor 的 IP。数据来自 capture/lab/F-egress/envoy/20-results.txt 以及 v1.0.0 的 atunnel 与路由器源码。
```

上游主机永远看不到 actor。在我们的运行中，测试服务器记录到的调用方 IP 是 `10.244.0.22`，即 `atenet-egress` 的 Pod IP。当前版本的 actor 网络仅支持 IPv4 {{docs}}。

## 策略是一条 API 记录，每个 actor 一份 {#s-egresspolicy-and-default-deny-the-policy-is-an-api-record-one-per-actor}

**EgressPolicy：**单个 actor 的允许规则列表。它是 Substrate API 中的一条记录，名称固定为 `default`，存储在对应 actor 名下。它不是 Kubernetes 对象，因此 `kubectl get` 看不到它。

你必须在 actor 创建之后再创建它的策略。新建的 actor 不会复制其模板的策略 {{docs}}。因此，创建 actor 的驱动框架必须为每个 actor 各自写入一份策略，kagent 正是这么做的（见 [第 7.1 节](#s-kagent-on-substrate)）。

一份策略最多包含 256 条规则，规则顺序没有意义 {{code}}。每条规则属于以下三种类型之一。

| 规则类型 | 网关读取的内容 | 默认端口 | 凭据注入效果 |
|---|---|---|---|
| `http` | 每条明文请求的 `Host` 请求头 | 80 | 支持 |
| `https` | 网关解密 TLS 会话后的每条请求 | 443 | 支持 |
| `tlsPassthrough` | 每条连接建立时 TLS 握手中的服务器名称 | 无，必须显式列出端口 | 不支持 |

每条规则有三个字段：`hostnames`、`ports` 与 `effects`。主机名可以是小写 DNS 域名、以 `*` 作为完整首级标签的泛域名，或单独的 `*` {{code}}。IP 地址不合法，没有任何规则类型支持 CIDR 网段。规则也没有针对路径、HTTP 方法、模型或工具的字段——策略只决定 actor 能连向哪些主机，不决定它向主机请求什么内容。

下面是从 API 读回的测试 actor `f-main` 的策略。我们只编写了三条规则，API 自动补上了默认端口与元数据。

```listing
title: 包含三种类型各一条规则的 EgressPolicy
source: capture/lab/F-egress/envoy/policy-f-main-P2-live.yaml
lang: yaml
note: 使用 -o yaml 执行 get egress-policy 的完整输出。
---
metadata:
  atespace: lab-f
  createTime: "2026-11-12T10:45:59.339191794Z"
  name: default
  uid: 06d478d7-7a70-4ca0-91f8-4524c40ea9bc
  updateTime: "2026-11-12T10:52:47.315685233Z"
  version: "6"
rules:
- http:
    hostnames:
    - whoami.egress-target.svc.cluster.local
    ports:
      numbers:
      - 80
- https:
    hostnames:
    - example.com
    ports:
      numbers:
      - 443
- tlsPassthrough:
    hostnames:
    - example.org
    ports:
      numbers:
      - 443
```

## 创建与更新策略 {#s-egresspolicy-and-default-deny-create-and-update-a-policy}

为 actor 创建第一份策略时，只需提供规则即可。

```bash
kubectl ate create egress-policy f-main -a lab-f -f policy.yaml
kubectl ate get egress-policy f-main -a lab-f -o yaml
```

更新操作则更严格，我们曾在这个地方出错两次。第一次，我们只提交了一个包含 `rules` 的文件。

```listing
title: 未携带前置条件的更新
source: capture/lab/F-egress/envoy/19-first-run-update-refused.txt
lang: text
note: 向 update egress-policy 提交只有 rules 没有 metadata 的文件时的响应。
---
Error: manifest for actor "f-main" in atespace "lab-f" lacks the metadata.uid and metadata.version preconditions that "get egress-policy -o yaml" prints
```

`update egress-policy` 会替换整份策略，因此它需要知道你是在哪一个版本上做的修改。先用 `-o yaml` 读出策略，保留 `metadata.uid` 与 `metadata.version`，修改规则后再把文件传回。

如果已存储的策略在你读取和更新之间发生了变化，服务器会拒绝此次更新，CLI 会提示你重新执行 `get egress-policy -o yaml` {{code}}。CLI 本身只检查这两个字段是否存在于文件中；若被拒绝，重新读取策略再修改提交即可。我们未实测该并发冲突场景。

第二次出错时，文件里有一条未指定端口的 `tlsPassthrough` 规则。

```listing
title: 缺少端口的 tlsPassthrough 规则
source: capture/lab/F-egress/envoy/19b-second-run-passthrough-ports-required.txt
lang: text
note: update egress-policy 的报错输出。规则索引从零开始计数。
---
Error: failed to update egress policy for actor "f-main" in atespace "lab-f": rpc error: code = InvalidArgument desc = egress_policy.rules[2].tls_passthrough.ports: Required value
```

不填端口的 `http` 规则默认是 80 端口，`https` 规则默认是 443 端口；而 `tlsPassthrough` 规则没有默认值，每次都必须显式写明 `ports: {numbers: [443]}`。

## 被拒绝请求的表现 {#s-egresspolicy-and-default-deny-what-a-denied-request-looks-like}

两个数据面执行同一套策略，但拒绝时的报错措辞不同。这两种字符串都要记住，因为 agent 会在它的工具输出里看到它们。

| actor 的操作 | Envoy 数据面 | agentgateway 数据面 |
|---|---|---|
| 无策略时解析任意域名 | `NXDOMAIN` | `NXDOMAIN` |
| 解析不在策略中的域名 | `NXDOMAIN` | `NXDOMAIN` |
| 查询其他 DNS 解析器（如 `8.8.8.8`） | 超时 | 超时 |
| 无策略时向 IP 发送 HTTP | 连接被重置 | `403`，`actor egress policy denied` |
| 向不在策略中的 IP 发送 HTTP | `403`，`egress denied` | `403`，`actor egress policy denied` |
| 无策略时向 IP 发起 TLS | 握手被切断 | 握手被切断 |
| 发起 TLS 但规则中无匹配服务器名 | 握手被切断 | 握手被切断 |
| 向允许的主机发送 WebSocket 升级请求 | `403` | `403`，`WebSocket egress is not supported` |

不在策略中的域名甚至根本到不了网关，因为 DNS 中继会先拦截并回答。[第 6.3 节](#s-the-dns-relay) 专门介绍该中继。只有当 actor 已经拿到 IP 地址直接发起连接时，才轮到网关做出响应。

```listing
title: 无策略时向 IP 发送 HTTP（agentgateway 数据面）
source: capture/lab/F-egress/agentgateway/20-results.txt
lang: text
note: 来自 actor f-deny 向 IP 地址发送请求的响应。date 响应头已截去。
---
HTTP/1.1 403 Forbidden
content-type: text/plain
content-length: 26
…
actor egress policy denied
```

在 Envoy 上，来自同一 actor 的同一请求以 `curl: (56) Recv failure: Connection reset by peer` 结束。Envoy 的文本 `egress denied` 仅在 actor 已有策略且该请求不匹配任何规则时才会出现。

## Host 请求头不能打开其他主机 {#s-egresspolicy-and-default-deny-the-host-header-does-not-open-another-host}

基于主机名的策略很容易让人想到一种攻击手法：连向任意一个 IP，然后在 `Host` 请求头里伪造一个策略允许的域名。我们对此做了测试。策略只放行 `whoami.egress-target.svc.cluster.local`。actor 连向另一个服务 `drip` 的 IP，并发送了允许的域名。

```listing
title: 携带允许的 Host 请求头连向另一台 IP 的请求
source: capture/lab/F-egress/envoy/20-results.txt
lang: console
note: 执行的命令以及显示实际应答服务器的行。两者之间的响应头已截去。
---
$ curl -sS -m 8 -i -H 'Host: whoami.egress-target.svc.cluster.local' 'http://10.96.185.134/drip?n=1' | head -14
…
HTTP/1.1 200 OK
…
Hostname: whoami-5bdb4584f6-4gqz6
```

应答来自 `whoami`，而不是 `drip`。网关从请求头中提取出域名，确认它在策略内后，由网关自己发起连接连向该域名对应的主机，完全忽略了 actor 拨号的目标 IP。两个数据面的行为完全一致。因此，无论 actor 拨号哪个地址，它都只能触达策略中列出的主机。

反之亦然：由于策略针对的是主机名，它无法固定绑定某一个 IP。如果明天该域名解析到了新的地址，网关就会跟着连向新地址。

```takeaways
- 为每个 actor 单独编写 EgressPolicy，因为新创建的 actor 没有任何策略。
- 需要凭据注入时使用 `https`，需要客户端看到真实证书时使用 `tlsPassthrough`。
- 每次调用 `update egress-policy` 时，务必保留文件里的 `metadata.uid` 与 `metadata.version`。
- 在每条 `tlsPassthrough` 规则中显式列出 `ports`。
- 在 actor 内遇到 `NXDOMAIN` 时，应将其视为该域名未在策略中列出。
- 不要指望 EgressPolicy 去限制路径、HTTP 方法、模型或工具。
```

Sources: capture/lab/F-egress/envoy/20-results.txt, capture/lab/F-egress/agentgateway/20-results.txt, capture/lab/F-egress/envoy/policy-f-main-P2-live.yaml, capture/lab/F-egress/envoy/P2.yaml, capture/lab/F-egress/envoy/19-first-run-update-refused.txt, capture/lab/F-egress/envoy/19b-second-run-passthrough-ports-required.txt, capture/lab/F-egress/envoy/applied-P2.yaml, capture/lab/K-kagent/session1/egress-policy-actor.yaml, api/ateapi/v1/ateapi.proto (EgressPolicy, EgressRule, HttpRule, HttpsRule, TlsPassthroughRule, Ports), internal/ateworker/actornet/sandbox.go, cmd/atenet/internal/router/egress/egress.go, docs/guides/network-egress.md, docs/guides/egress-traffic.md 与 docs/reference/kubectl-ate.md（v1.0.0）.
