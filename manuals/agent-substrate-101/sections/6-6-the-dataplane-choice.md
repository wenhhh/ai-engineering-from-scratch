# 数据面选型：Envoy 与 agentgateway

> agentgateway 用 38 MB 内存与两个容器完成了 Envoy 数据面的工作，但它把拦截 CA 私钥放在了直接与 actor 通信的同一进程中。

安装器提供了一个参数 `--atenet-dataplane`，有两个可选值，却没有附带选型建议。如果你安装 kagent，选择已经替你做好了：它运行 agentgateway。无论选哪种，你都在运维两套不同的代理之一；当请求被拒绝或规则被移除时，它们的行为并不相同。

读完本节后，你可以为集群选定合适的数据面并给出理由，也能说明移除某条规则后，已打开的连接会发生什么。

## 一个参数同时切换两个网关 {#s-the-dataplane-choice-one-flag-changes-both-gateways}

**数据面（Dataplane）：**运行在 `atenet-router` 与 `atenet-egress` Pod 内部的代理软件。参数 `--atenet-dataplane` 可取默认值 `envoy`，或取 `agentgateway`。同一个参数值同时作用于这两个 Pod。

Substrate API 不会随该参数变化。actor、策略与 `kubectl ate` 的工作方式完全一致；改变的只是负责执行策略的底层代码。

在 Envoy 数据面上，由两段 Substrate 代码做出决策：Envoy 旁的一个 Substrate 进程负责认证 actor、裁决每条 HTTP 请求并提供规则；Envoy 进程内加载的一个 Substrate 模块负责按服务器名称裁决 TLS 连接。而在 agentgateway 数据面上，则由 agentgateway v1.7.0 内置的策略代码完成决策 {{code}}。同一份策略的两种不同实现，解释了本节所列的所有差异。

你可以在运行中的集群上直接切换：使用相同的其他参数并传入新的参数值，再次运行 `deploy ate-system` 即可。

**我们实测**了在第二台 x86 服务器客户机（16 vCPU、23 GB）上从 Envoy 原地切换到 agentgateway（测一次）。命令耗时 32 s，退出码为 0。切换期间，两个运行中的 actor 始终保持在 `ACTOR_STATE_RUNNING` 状态。由于我们在那 32 秒内没有发送请求，因此无法给出期间会有多少请求失败。

## 全面对比 {#s-the-dataplane-choice-the-full-comparison}

我们在同一台集群上对两个数据面采集了相同的清单并执行了相同的探测。

| | Envoy 数据面 | agentgateway 数据面 |
|---|---|---|
| `atenet-router` 中的容器 | `atenet-router`、`envoy` | `agentgateway` |
| `atenet-egress` 中的容器 | `envoy`、`ext-proc`、`sdsmint` | `agentgateway` |
| 路由器监听端口 | 8443、8444 | 8443、8444 |
| 路由器 Service 端口 | 443、8444 | 443、8444、80、8081、15020 |
| 无客户端证书的调用方 | 连接被切断 | TLS 告警 `certificate required` |
| 携带未列入允许列表身份的调用方 | TLS 告警 `certificate unknown` | 连接被重置 |
| 携带允许身份的调用方 | 443 与经由 8444 均返回 `200` | 443 与经由 8444 均返回 `200` |
| 未知 actor 或缺少路由请求头 | `404`，响应体说明原因 | `404`，`ingress failed` |
| 无策略 actor 发出的 HTTP | 连接被重置 | `403`，`actor egress policy denied` |
| 发往策略外主机的 HTTP | `403`，`egress denied` | `403`，`actor egress policy denied` |
| 签发的叶子证书 | 有效期 20 分钟，Subject 为空 | 1975 年至 4096 年，证书链包含 CA |
| 拦截 CA 私钥 | 仅位于 `sdsmint` 容器 | 位于 `agentgateway` 容器内 |
| 容器 `securityContext` | 移除所有 capabilities | 未设置 |
| 出站日志级别 | 默认 | `RUST_LOG=debug` |
| 运行同一测试脚本后的出站日志行数 | 1,369 | 6,477 |
| 空闲内存（路由器与出站网关合计） | 5 个容器约 91 MB | 2 个容器约 38 MB |
| 规则移除后的新请求 | 3 至 6 s 后被拒绝 | 1 至 2 s 内被拒绝 |

```figure
id: fig-6-6
kind: chart
title: 两个数据面逐容器的空闲内存占用
claim: Envoy 数据面将工作分散在 5 个容器与 91 MB 内存中，而 agentgateway 仅用 2 个容器与 38 MB，但将 CA 私钥放在其中之一内。
caption: 每条横向条带代表一个数据面，每个方框代表一个容器，每个括号代表一个 Pod。方框宽度对应启动后不久单次采样的容器空闲内存（MB）。粗边框标记持有 CA 私钥的容器。数据来自 capture/lab/G-dataplane/envoy/13-crictl-stats-atenet.txt 与 capture/lab/G-dataplane/agentgateway/13-crictl-stats-atenet.txt。
```

**我们实测**了第二台 x86 服务器客户机（16 vCPU、23 GB）上启动后不久各容器的空闲内存（单次采样）。Envoy 数据面的五个容器分别占用 25.6、21.6、22.8、12.0 与 8.9 MB；agentgateway 的两个容器分别占用 19.9 与 17.8 MB。在高达 300 次并发恢复的突发负载下，路由器的 Envoy 进程平均只使用了 0.12 至 0.19 核，正如 [第 4.5 节](#s-sizing-a-pool) 所示，它并不是速率瓶颈。我们没有对 agentgateway 做压测，也没有对比两者在高负载下的表现。

表格中有三行需要进一步说明。

日志那一行关乎日志量，也关乎内容安全。在 debug 级别下，agentgateway 会打印每条请求的请求头。在我们的运行中，它屏蔽了 `authorization`，也从未打印注入的密钥，但它确实以明文打印了 actor 自己发送的自定义请求头值。请以与请求头同等的敏感级别来存储这些日志。

`securityContext` 那一行反映的是安装器原生生成的配置。我们没有尝试手动为 agentgateway 容器补充该配置。

最后一行对 agentgateway 更有利，下一小节将结合完整上下文来讨论它。

## 已打开的连接会活过其规则 {#s-the-dataplane-choice-an-open-connection-outlives-its-rule}

你从策略中移除某个主机，是希望 actor 立刻停止与它通信。但网关只会把新策略应用到新的工作上——这是 v1.0.0 的已知行为 {{issue #3285}}，两个数据面都如此。

背后有两个机制。其一，网关会缓存 actor 的策略（Envoy 上默认 10 秒），因此变更会延迟生效 {{code}}。其二，一旦作出放行决策就不会重新审查：对于 `http` 或 `https`，决策对单次请求有效；而对于 `tlsPassthrough`，决策对整条连接有效 {{docs}}。

**我们实测**了第二台 x86 服务器客户机（16 vCPU、23 GB）上每个数据面各一次的全部场景，大约每 2 秒轮询一次。零点为更新命令返回的时刻。

| 规则移除后 | Envoy 数据面 | agentgateway 数据面 |
|---|---|---|
| 对该主机的新 DNS 查询 | 首次采样即返回 `NXDOMAIN`（2 s 内） | 3 s 内返回 `NXDOMAIN` |
| 向已知 IP 发起的新 HTTP 请求 | 1 s 与 3 s 时返回 `200`，6 s 起返回 `403` | 首次采样即返回 `403`（2 s 内） |
| 新的透传连接 | 首次采样即被拒绝（2 s 内） | 首次采样即被拒绝（2 s 内） |
| 已经开始传输的 HTTP 响应 | 一直运行到结束（移除后第 39 s） | 一直运行到结束（移除后第 18 s） |
| 20 s 后在同一条已打开透传连接上的第二次请求 | `200` | `200` |
| `http` 规则下复用的 HTTP/1.1 连接上的下一条请求 | 6.5 s 时返回 `200`，8.5 s 起返回 `403` | 从第一条请求起即返回 `403`（0.8 s） |
| `https` 规则下复用的 HTTP/2 连接上的下一条请求 | 4.6 s 时返回 `200`，6.6 s 起返回 `403` | 从第一条请求起即返回 `403`（0.7 s） |

**我们实测**了最后两行：在同一客户机（16 vCPU、23 GB）上为每个数据面与每种协议分别跑了一次后续测试。actor 内的一个 curl 进程在单条连接上每 2 s 发送一次请求，共发送 20 次；我们在开始约 13 s 后移除了规则。每次运行的起始时间戳精度为 1 s，因此这两行中的每个时间值都有最多 1 s 的误差。

```figure
id: fig-6-6b
kind: timeline
title: 规则被移除之后
claim: 两个数据面都在 9 秒内拒绝了新请求以及复用连接上的后续请求，但都没有关闭已经打开的流式响应或透传连接。
caption: 按从左到右阅读每条轨迹，零点为规则移除时刻。每个圆点代表一次采样，绿色为放行，玫瑰色为拒绝。长条表示在移除前已建立并持续传输数据的连接。39 s 与 18 s 只是我们测试响应的自然结束时刻，并非网关的上限。数据来自 capture/lab/F-egress/envoy/20-results.txt、capture/lab/F-egress/envoy/40-supplement.txt、capture/lab/F-egress/agentgateway/40-supplement.txt 与 capture/lab/summary/network-x86.json。
```

```listing
title: 跨越规则移除的一条已打开透传连接（Envoy 数据面）
source: capture/lab/F-egress/envoy/40-supplement.txt
lang: text
note: example.org 的规则于 10:57:53 被移除。两次响应均在同一条 TLS 连接上完成。
---
HTTP/1.1 200 OK
Date: Thu, 12 Nov 2026 10:57:50 GMT
HTTP/1.1 200 OK
Date: Thu, 12 Nov 2026 10:58:13 GMT
end=10:58:17
```

39 s 与 18 s 仅仅是我们测试响应的结束时间。在所有运行中，网关从未主动中断任何已打开的连接，因此我们无法给出上限值。只要 actor 保持一条透传连接不关闭，它就能一直维持访问权限。

复用连接则是另一回事，它不会让已移除的规则继续生效。在 `http` 或 `https` 规则下，两个数据面都会对每条请求重新检查策略。同一条连接上的下一条请求无论在 HTTP/1.1 还是 HTTP/2 下都收到了 `403`，延迟与新建请求相同：agentgateway 约 1 s，Envoy 为 5 至 9 s。而在移除之后试图新建的连接会失败得更早，因为域名已经无法解析。

```listing
title: 跨越规则移除的一条 HTTP/1.1 连接（agentgateway 数据面）
source: capture/lab/Q-network/h-keepalive/agentgateway/results.txt
lang: text
note: 同一条连接上 20 次请求中的第 6 至第 9 次。new_conns=0 且相同的本地端口表明 curl 复用了连接。其余请求已截去。
---
200 http=1.1 new_conns=0 lport=50509 t=0.012208
200 http=1.1 new_conns=0 lport=50509 t=0.008836
403 http=1.1 new_conns=0 lport=50509 t=0.007677
403 http=1.1 new_conns=0 lport=50509 t=0.009808
…
```

由此得出规则：移除规则能拦截新请求，但不能中断正在流式传输的响应或透传连接。因此，移除规则本身不是立即切断 actor 通信的手段。在 `http` 规则下，先移除规则，然后挂起该 actor。

**我们实测**了两个数据面上各一次的切断操作（同一客户机，16 vCPU、23 GB）。actor 持有一条由每秒写入一个数据块的主机发出的未结束 HTTP 响应。异步的 `suspend actor` 在 agentgateway 上于 0.64 s 返回，在 Envoy 上于 0.54 s 返回；上游在挂起调用开始后分别于 2.2 s 与 1.3 s 观测到连接断开。由于上游每秒只写一次，真实断开时刻可能还要早最多 1 s。

断开的连接不会复活。恢复 actor 后，没有任何新数据块到达 actor。actor 进程列表里依然能看到从内存中恢复出来的 curl 进程，但它们持有的套接字已经失效。因此，你所挂起的应用必须具备断线重连能力。本测试使用的是 `http` 规则；针对 `tlsPassthrough` 连接的重复验证计划放在下一版。

## 我们的裁决 {#s-the-dataplane-choice-our-verdict}

如果集群中 actor 会运行不可信代码且策略包含 `https` 规则，请选择默认的 Envoy。原因在于 CA 私钥：Envoy 将私钥隔离在解析 actor 流量的进程之外，而 [第 6.4 节](#s-tls-interception) 已经说明该私钥的威力。Envoy 在路由器侧也提供了更清晰的错误响应体，同时它是唯一支持额外出站过滤器的实验性钩子的数据面 {{code}}。

在三种情况下选择 agentgateway：你使用自带它的 kagent；你运行大量小型集群，每个集群节省 53 MB 内存很有价值；或者你本就在运维 agentgateway，希望只维护一种代理。最后一种情况见 [第 7.2 节](#s-agentgateway)。

如果选择 agentgateway，请做好三件事：限制谁能读取 `ate-system` 中的 Secret 以及谁能进入 `atenet-egress` 的 shell；将出站日志发送到带有访问控制规则的存储；并将出站 Deployment 的日志级别设为 `RUST_LOG=info`。

**我们实测**了同一客户机（16 vCPU、23 GB）上各日志级别分别发送 100 条请求的输出量（各一次运行）。在安装器默认的 `debug` 级别下，网关写出了 4,380 行、共 1,590,006 字节日志，其中 200 行打印了 actor 发送的自定义请求头值；在 `info` 级别下，它仅写出 100 行、共 46,300 字节（每条请求一行，且不含任何请求头值）；在 `warn` 级别下没有任何输出。所有级别下的全部请求均返回 200。

```bash
kubectl -n ate-system set env deploy/atenet-egress RUST_LOG=info
```

这条命令会重启出站网关 Pod。安装器在下次运行时会重新写回 `debug`，因此该设置需要由你自己持续维护。`atenet-router` 的日志级别，以及 `info` 级别是否足以排查被拒绝的请求，留待下一版验证。

不要单凭速度做选型。在我们的单次探测中，一条放行请求在 Envoy 上耗时 0.037 s，在 agentgateway 上耗时 0.035 s——两边各一次请求并不能说明任何高负载下的性能。

```takeaways
- 当 actor 运行不可信代码且策略拦截 TLS 时，选择 Envoy。
- 使用 kagent 或需要在每个集群节省 53 MB 内存时，选择 agentgateway。
- 将 agentgateway 的出站日志视为敏感数据，因为其中记录了请求头。
- 当工具报告请求被拒时，同时检索两个数据面各自的报错文案。
- 不要指望移除规则能立刻切断正在进行的流式响应或透传连接。
- 必须立即切断 actor 与外部主机的通信时，在移除规则后挂起该 actor，并预期恢复后旧套接字已失效。
- 使用 agentgateway 时，将 `atenet-egress` 设为 `RUST_LOG=info`，并在每次运行安装器后重新设置。
```

Sources: capture/lab/summary/restore-limit-x86.json, capture/lab/G-dataplane/envoy/01-pods.txt, capture/lab/G-dataplane/envoy/03-containers-atenet-router.tsv, capture/lab/G-dataplane/envoy/03-containers-atenet-egress.tsv, capture/lab/G-dataplane/envoy/05-sec-res-atenet-router.json, capture/lab/G-dataplane/envoy/05-sec-res-atenet-egress.json, capture/lab/G-dataplane/envoy/06-services.txt, capture/lab/G-dataplane/envoy/13-crictl-stats-atenet.txt, capture/lab/G-dataplane/envoy/ingress-auth/10-results.txt, capture/lab/G-dataplane/envoy/ingress-auth/51-rightid-results.txt, capture/lab/G-dataplane/agentgateway/01-pods.txt, capture/lab/G-dataplane/agentgateway/03-containers-atenet-router.tsv, capture/lab/G-dataplane/agentgateway/03-containers-atenet-egress.tsv, capture/lab/G-dataplane/agentgateway/05-sec-res-atenet-router.json, capture/lab/G-dataplane/agentgateway/05-sec-res-atenet-egress.json, capture/lab/G-dataplane/agentgateway/06-services.txt, capture/lab/G-dataplane/agentgateway/13-crictl-stats-atenet.txt, capture/lab/G-dataplane/agentgateway/ingress-auth/10-results.txt, capture/lab/G-dataplane/agentgateway/ingress-auth/51-rightid-results.txt, capture/lab/G-dataplane/01-switch-in-place/11-timing.txt, capture/lab/G-dataplane/01-switch-in-place/10-deploy-agentgateway-in-place.log, capture/lab/F-egress/agentgateway/00-actors-after-switch.txt, capture/lab/F-egress/envoy/20-results.txt, capture/lab/F-egress/envoy/40-supplement.txt, capture/lab/F-egress/envoy/32-marker-in-logs.txt, capture/lab/F-egress/agentgateway/20-results.txt, capture/lab/F-egress/agentgateway/40-supplement.txt, capture/lab/F-egress/agentgateway/32-marker-in-logs.txt, capture/lab/F-egress/agentgateway/50-custom-header.txt, capture/lab/Q-network/h-keepalive/agentgateway/results.txt, capture/lab/Q-network/h-keepalive/envoy/results.txt, capture/lab/Q-network/k-suspend-cutoff/agentgateway/10-events.tsv, capture/lab/Q-network/k-suspend-cutoff/envoy/10-events.tsv, capture/lab/Q-network/k-suspend-cutoff/agentgateway/results.txt, capture/lab/Q-network/k-suspend-cutoff/envoy/results.txt, capture/lab/Q-network/k-suspend-cutoff/agentgateway/12-drip-server-after-suspend.log, capture/lab/Q-network/j-log-level/10-volume.tsv, capture/lab/Q-network/j-log-level/set-info.log, capture/lab/Q-network/00-dataplane-switch-to-agentgateway/17-after-rerun-rust-log-and-roots.json, capture/lab/summary/network-x86.json, cmd/atenet/internal/router/cmd.go, cmd/atenet/internal/router/egress/policycache.go, cmd/ate-setup/internal/config/load.go, manifests/ate-install/components/agentgateway/kustomization.yaml, docs/guides/network-egress.md（v1.0.0）, 议题 #3285.
