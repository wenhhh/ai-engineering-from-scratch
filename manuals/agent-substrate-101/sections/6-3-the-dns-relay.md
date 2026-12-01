# DNS 中继

> DNS 中继只回答 actor 策略中允许的域名，因此被拒绝的主机在 actor 甚至还没发起连接前就会以 NXDOMAIN 失败。

一名 agent 报错 `Could not resolve host: example.com`。你检查了 CoreDNS，它很健康，且日志里完全没有这条查询记录；你在一个调试 Pod 里解析同一个域名，一切正常。原因在于 actor 根本没有向 CoreDNS 提问——它询问的是 Substrate 为它运行的一个解析器，而这个解析器先检查了策略。

读完本节后，你可以解释 actor 内部的每一种 DNS 失败现象，也能说出策略变更需要多久才会反映到域名解析上。

## 唯一的解析器，且会读取策略 {#s-the-dns-relay-one-resolver-and-it-reads-the-policy}

actor 里的 `/etc/resolv.conf` 文件只指定了一台服务器：`169.254.17.1`。这个地址正是 actor 点对点链路的 worker 端。

**DNS 中继（DNS relay）：**运行在 worker Pod 的 `atunnel` 进程中的解析器，每个 actor 独享一个实例。只有当查询的域名匹配该 actor 某条规则中的主机名时，它才会把查询转发给集群解析器 {{code}}；规则类型并不影响是否转发。对于其余所有域名，它一律直接返回 `NXDOMAIN`。

中继会在拒绝应答上标记不可缓存，并且不会记录被它拒绝的域名 {{code}} {{docs}}。这就是为什么你在集群日志里什么也搜不到的原因。

下面是同一个 actor 在策略包含目标主机前后的两次相同查询：

```listing
title: 同一域名在无规则与有规则下的查询结果
source: capture/lab/F-egress/envoy/20-results.txt
lang: console
note: 两次执行相同的 dig 命令。第一个 actor 没有策略；第二个 actor 为该域名配置了一条 http 规则。警告行已截去。
---
$ dig +time=2 +tries=1 +noall +comments +answer whoami.egress-target.svc.cluster.local | grep -E 'status|IN'
…
;; ->>HEADER<<- opcode: QUERY, status: NXDOMAIN, id: 58397
…
;; ->>HEADER<<- opcode: QUERY, status: NOERROR, id: 26542
…
whoami.egress-target.svc.cluster.local.	30 IN A	10.96.79.253
```

默认拒绝同样覆盖集群内部域名。没有针对 Kubernetes API 规则的 actor 无法解析 `kubernetes.default.svc.cluster.local`。actor 并不是 Pod，不会免费获得集群 DNS 解析能力。

## 换用其他解析器也没用 {#s-the-dns-relay-another-resolver-does-not-help}

有些工具不信任本地解析器，有时会直接查询公共 DNS。在 actor 内部，这样的查询不会收到任何应答。

```listing
title: 从 actor 向公共解析器发起查询
source: capture/lab/F-egress/envoy/20-results.txt
lang: console
note: 命令及其输出。该 actor 当时没有任何策略。
---
$ dig @8.8.8.8 +time=2 +tries=1 example.com | grep -E 'status|timed out|refused|unreachable' ; echo rc=$?
;; communications error to 8.8.8.8#53: timed out
```

只有发往链路 worker 端的 DNS 流量才会到达中继 {{code}}。发往其他任何服务器的查询在 Substrate 看来都不是 DNS 流量，且 Substrate 不会把任何 UDP 数据包转发到沙箱外部。两个数据面上的结果完全一致，因为这项拦截发生在 worker 端而非网关。

DNS over HTTPS（DoH）的结果也一样：它本质上是发往某台主机的 HTTPS 请求，策略会像对待其他主机一样裁决它。

## 短名称与完整名称 {#s-the-dns-relay-short-names-against-full-names}

Kubernetes 用户每天都在写短 Service 名称，在 Pod 里这毫无问题。但在 actor 里，短名称会以一种极像策略 Bug 的方式失败。我们在 kagent 运行中亲眼遇到了这个问题。

kagent actor 的策略放行了 8080 端口上的 `mock-llm.kagent.svc.cluster.local`。该 actor 的搜索域列表（search list）为 `kagent.svc.cluster.local svc.cluster.local cluster.local`。我们用四种方式请求了模型列表。

| actor 发出的请求 | 结果 |
|---|---|
| `mock-llm.kagent.svc.cluster.local:8080` | `200`，返回模型列表 |
| `mock-llm.kagent:8080` | `403 Forbidden` |
| `example.com` | `bad address`，解析器返回 `NXDOMAIN` |
| `kubernetes.default.svc.cluster.local` | `bad address` |

短名称拿到的是 `403`，而不是 DNS 错误。原因在于 actor 里的解析器为它补上了搜索后缀，中继看到的是完整域名，因此解析成功；然而随后的 HTTP 请求携带的是 `Host: mock-llm.kagent:8080`。网关拿 `Host` 请求头与策略比对，而策略里只有完整名称。

```listing
title: 来自一个 kagent actor 的四次请求
source: capture/lab/K-kagent/session1/turn5-egress.out
lang: text
note: 单轮对话中工具调用的输出。其他探测行已截去。
---
A http-outside:
wget: bad address 'example.com'
…
E allowed-host:
{"object": "list", "data": [{"id": "mock-1", "object": "model", "owned_by": "lab"}]}
…
G kube-api:
wget: bad address 'kubernetes.default.svc.cluster.local'
H short-name:
wget: server returned error: HTTP/1.1 403 Forbidden
```

```figure
id: fig-6-3
kind: decision
title: 来自一个 kagent actor 的四个域名请求
claim: 短 Service 名称借助搜索列表通过了 DNS 中继，随后却被网关拒绝，因为其 Host 请求头不在策略中。
caption: 按从左到右阅读每一行从域名到结果的路径。第一道检查是 DNS 中继，第二道检查是 atenet-egress。数据来自 capture/lab/K-kagent/session1/turn5-egress.out 与 capture/lab/K-kagent/session1/egress-policy-actor.yaml。
```

修复方法在你这边：在策略中填写完整域名，并在 agent 的配置、提示词和工具定义中也统一使用完整域名。我们没有测试针对短名称编写规则；完整域名在所有运行中都能正常工作，直接用它即可。

## 策略变更需要多久生效到 DNS {#s-the-dns-relay-how-fast-a-policy-change-reaches-dns}

中继将所属 actor 的策略缓存 5 秒 {{code}}。因此，策略变更在 API 接受后的几秒内就会反映到域名查询上。我们每 2 秒轮询一次域名解析，并在轮询期间修改了策略。

```listing
title: 添加 example.com 规则期间的轮询输出（Envoy 数据面）
source: capture/lab/F-egress/envoy/40-supplement.txt
lang: text
note: 更新命令于 10:56:39.119 返回。此处展示 40 个采样中的前五个。
---
10:56:33 com=status: NXDOMAIN org=status: NXDOMAIN
10:56:35 com=status: NXDOMAIN org=status: NXDOMAIN
10:56:37 com=status: NXDOMAIN org=status: NXDOMAIN
10:56:39 com=status: NOERROR org=status: NOERROR
10:56:41 com=status: NOERROR org=status: NOERROR
```

**我们实测**了第二台 x86 服务器客户机（16 vCPU、23 GB）上的六次策略变更：两个数据面上各测一次新增规则与两次移除规则。在六次中有五次，更新返回后 2 s 内即采到新结果；第六次在 3 s 内采到。由于轮询间隔约为 2 s，我们无法给出更精细的耗时。

有一次运行不符合这个规律：在 Envoy 数据面上，我们为 actor 从未查询过的 `example.com` 添加了规则并等待了 12 秒。随后在更新后 14 s 与 16 s 完成的请求仍以 `Could not resolve host` 失败，直到第 18 s 的请求才成功。我们只见过这一次异常延迟，也未能复现它，因此无法指明原因。

```figure
id: fig-6-3b
kind: timeline
title: 策略变更后的 DNS 应答情况
claim: 在轮询运行中，新规则在 3 秒内即生效于 DNS；而在 Envoy 上的一次非轮询运行中，该域名在 16 秒内仍未解析。
caption: 按从左到右阅读每条轨迹，零点为更新命令返回的时刻。玫瑰色标记失败的查询，紫罗兰色标记成功应答。数据来自 capture/lab/F-egress/envoy/40-supplement.txt、capture/lab/F-egress/agentgateway/40-supplement.txt 与 capture/lab/F-egress/envoy/20-results.txt。
```

请针对慢速情况做打算，因为很多工具遇到一次 DNS 失败就会直接报错退出。在 actor 发出第一次请求前就写好策略；当向运行中的 actor 新增主机时，等待并重试 20 秒再报告失败。

还有一项我们在代码中看到、但未实测的行为：当 DNS 中继无法刷新策略时，它会保留最后一次读到的策略并据此继续应答 {{code}}。网关则恰好相反，无法读取策略时会拒绝请求。因此，在控制面故障期间，一条已移除主机的规则可能仍能从 DNS 拿到解析结果，但随后的连接仍会在网关处被拒绝。

```takeaways
- 在 actor 内遇到 `NXDOMAIN` 或 `bad address` 时，应视为规则未列出该域名，或该域名确实不存在。
- 为 actor 所需的每个集群 Service 添加规则，且使用完整域名。
- 只向 agent 提供完整 Service 名称，绝不使用短名称。
- 不要把工具指向公共 DNS 解析器，因为查询会直接超时。
- 在 actor 发起第一次请求之前就写好出站策略。
- 向运行中的 actor 新增主机后，应允许最长 20 秒的重试窗口。
```

Sources: capture/lab/F-egress/envoy/20-results.txt, capture/lab/F-egress/envoy/40-supplement.txt, capture/lab/F-egress/agentgateway/20-results.txt, capture/lab/F-egress/agentgateway/40-supplement.txt, capture/lab/K-kagent/session1/turn5-egress.out, capture/lab/K-kagent/session1/egress-policy-actor.yaml, capture/lab/K-kagent/probes/egress-deny-lines.txt, internal/atunnel/dns/readme.md, internal/atunnel/egresspolicy.go, internal/ateworker/actornet/sandbox.go, docs/guides/egress-traffic.md 与 docs/guides/network-egress.md（v1.0.0）.
