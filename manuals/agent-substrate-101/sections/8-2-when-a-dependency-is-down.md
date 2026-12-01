# 当某个依赖项发生故障时

> 发往运行中 Actor 的请求必须经过 Postgres 与 `ate-api-server`，而绝不经过 Kubernetes API server；每种组件的失联都会产生各自独特的报错文本。

所有智能体在同一分钟内齐刷刷开始报错。Worker Pod 健康，几秒前这些 Actor 还运行得好好的。你面前有三个嫌疑对象：数据库、Substrate API server 和 Kubernetes API server。只要认得这三种故障模式，响应体本身就会告诉你到底是谁挂了。

学完本节后，你可以根据 HTTP 状态码、响应延迟与响应体判断是哪个依赖项离线，还能说清恢复需要多长时间，以及节点重启会对 Actor 造成什么影响。

## 为什么运行中的 Actor 依赖数据库 {#s-when-a-dependency-is-down-why-a-running-actor-needs-the-database}

路由器并不会缓存 Actor 当前运行在哪个位置。每收到一个请求，它都会向 `ate-api-server` 调用 `ResumeActor`，而 `ate-api-server` 则从 Postgres 读取该 Actor 的数据行。对于运行中的 Actor，读取结果直接返回 Worker 地址，这次调用只消耗一次数据库读操作。[第 1.2 节](#s-one-request-from-client-to-actor)追踪了这条请求路径。Kubernetes API server 并不在这条路径上——Kubernetes 负责启动 Pod，之后请求链路便不再向它询问任何信息。

我们通过依次移除各个依赖项验证了这一结论，测试期间同时运行三条请求流：

- **running：** 每秒向一个 RUNNING 状态的 Actor `e-run` 发送一次请求，发起方为集群内持有客户端证书的 Pod。
- **suspended：** 每 5 s 向一个全新的 SUSPENDED Actor 发送一次请求，使每次请求都必须触发完整的恢复流程。
- **proxy：** 每秒从集群外部经由 `kubectl ate proxy` 向 `e-run` 发送一次请求。

**我们实测**了这组故障：环境为第二台 x86 服务器虚拟机（16 vCPU，23 GB），采用 Envoy 数据面。故障注入前，running 流的中位耗时为 27 ms（n=30），全新恢复的中位耗时为 411 ms（n=6），客户端超时设置为 9 s。[图 8.2](#fig-8-2) 逐秒展示了三场故障的完整过程。

```figure
id: fig-8-2
kind: timeline
title: 三场依赖故障的逐秒时间线
claim: 失去 Postgres 或 ate-api-server 时请求均失败，而失去 Kubernetes API server 期间集群内部发出的每一次请求都成功了。
caption: 每个面板从左到右阅读。0 点是依赖项离线的一秒，灰色色带表示故障持续区间；绿色柱表示请求成功，玫瑰色柱表示失败，每行末尾的数字为失败请求总数。数据来自 capture/lab/summary/dependency-loss-x86.json。
```

## Postgres 离线：先卡死，再返回 500 {#s-when-a-dependency-is-down-postgres-down-a-hang-then-500}

我们将 Postgres StatefulSet 缩容至零并维持 61 s。running 流从下一秒开始就失败了：每个请求都会一直阻塞，直到客户端在 9 s 超时放弃；当 Postgres 恢复时仍处于打开状态的请求则返回了 500。

```listing
title: 三场故障期间各请求流的典型返回值
source: capture/lab/E-dependency-loss/12-probe-incluster.tsv
lang: text
note: 每种失败各自截取一行；各列依次为开始时间、请求流、Actor 名称、状态码、耗时（秒）与响应体，状态码 000 代表客户端超时。
---
1794481295	running	e-run	000	9.002294
…
1794481358	running	e-run	500	2.311091	error resuming actor lab-e/e-run
…
1794481304	suspended	e-s-009	503	5.013150	actor lab-e/e-s-009 unavailable
…
1794481454	running	e-run	503	4.539254	actor lab-e/e-run unavailable
```

**我们实测**到该次故障中 running 流在 158 次请求里失败了 66 次：首次失败出现在缩容后 1 s，最后一次失败出现在第 66 s（即 Postgres 报告就绪后的第 3 s）。恢复操作需要更长时间才能复原：新挂起 Actor 的恢复请求一直失败到第 90 s，也就是 Postgres 就绪后 27 s。它们的报错要么是 5 s 后返回带 `actor lab-e/e-s-009 unavailable` 的 503，要么是带 `error resuming actor` 的 500。

这 27 s 至关重要。如果监控面板只盯着一个运行中的 Actor，它会在新会话真正能够恢复启动之前整整半分钟就提前误报“已恢复”。

起初这组延迟仅来自一台机器上的一次测试，下面的复测进一步验证了它。在后来的故障演练中，我们在另一台机器（第二台 x86 服务器虚拟机，16 vCPU，31 GB）上让 Postgres 离线约 30 s，结果已挂起的 Actor 在 Postgres 就绪 0.4 s 后就成功响应。两次运行的测试机与故障时长均不相同，因此我们不对两者差异下定论，规划时请按更长的延迟做准备。[故障演练](#s-a-failure-drill)展示了耗时较短的那次案例。

**我们实测**了导致这一长延迟的原因：第三次测试运行在 x86 服务器虚拟机（24 vCPU，47 GB，嵌套 KVM），测试一次故障。该集群使用集群外部的 Postgres，数据库离线 60.6 s。运行中的 Actor 在 Postgres 就绪 0.7 s 后即恢复应答；而已挂起 Actor 的恢复请求继续失败，最后一次失败发生在数据库就绪后 28.7 s。`ate-api-server` 日志中的一条失败恢复记录包含 `worker cache not ready`，而日志行 `worker cache synced` 直到数据库就绪后 29.5 s 才出现。

也就是说，API server 能立刻为运行中的 Actor 提供服务，但在重新拉齐完整 Worker 列表之前无法调度新恢复的 Actor。无论是内置数据库还是外部数据库，这段延迟几乎完全一致——分别是 27 s 与 29 s。该外部数据库的安装过程见[第 8.1 节](#s-postgres-and-the-object-store)。

**我们实测**了另外两次约 63 s 的故障：环境为第二台 x86 服务器虚拟机（16 vCPU，23 GB），数据库运行在同一物理机的另一台虚拟机上。在第二次故障中，运行中的 Actor 在 219 次请求中失败 69 次，于 Postgres 就绪 5.2 s 后恢复应答；新恢复在 44 次请求中失败 18 次，最后一次失败发生在就绪后 23.2 s。

该次故障的日志解释了为什么这段延迟总是半分钟左右：`ate-api-server` 的 Worker 缓存在失败后分别等待 1、2、4、8 与 16 s 重试拉取 Worker 列表，下一次重试安排在 30 s 之后并最终成功（此时已是 Postgres 就绪后 26.9 s）。可见，这段延迟是故障期间指数退避增长的重试计时器所致，而不是 API server 本身必须执行那么久的同步工作。

**我们实测**了内置数据库的另外三次故障：环境为 x86 服务器虚拟机（24 vCPU，47 GB，嵌套 KVM），每次持续约 63 s，在同一新集群上接连执行，测试对象为三个运行中 Actor 及相同的请求流。Worker 缓存在 Postgres 就绪后分别于 28.1、25.8 与 29.3 s 重新同步完成。

| 轮次 | 故障期间成功响应的运行中 Actor | 本轮失败次数及类型 | 最后一次失败恢复（就绪后发送时刻） |
|---|---|---|---|
| 1 | 63 次中 0 次 | 215 次中 70 次：61 次达到 9 s 客户端超时，9 次返回 500 | 24.4 s |
| 2 | 63 次中 0 次 | 215 次中 67 次：58 次达到客户端超时，9 次返回 500 | 24.8 s |
| 3 | 63 次中 4 次 | 214 次中 60 次：55 次在 3.01 s（中位数）后返回 503 `unavailable`，5 次返回 500 | 25.9 s |

同一套集群上，不同轮次返回的失败文本也会变化。因此不要仅仅根据状态码来区分数据库故障和 API server 故障。但恢复耗时却高度一致：在两台虚拟机、三种数据库部署方式下共测了七次数据库故障，每一次的最后失败恢复都落在 Postgres 就绪后的 23 至 29 s 之间。

还有两个明显指向数据库的征兆：两个 `ate-api-server` Pod 都会停留在 `Running` 状态，但就绪容器数从 2 降为 1；此时 CLI 会打印 `Error: failed to connect to ate-api-server: no ready api pods in ate-system`。这条报错嘴上写着 API server，病根却在 Postgres——见到它时请先检查数据库。

### 一个运行中的 Actor 一直返回 504 直至路由器重启 {#s-when-a-dependency-is-down-one-running-actor-stayed-at-504-until-the-router-restarted}

上面那两场故障中的第一场还有个不同的收尾。**我们实测**了这一次异常现象：Postgres 恢复后，其中一个运行中的 Actor 在我们持续观察的 121 s 内一次请求也没有成功响应，它在 232 次请求中失败了 185 次，每次都在 9 s 客户端超时处失败；把客户端超时调大后，接下来的 8 个请求都在 10.01 s 后返回 504。而另外两个运行中的 Actor 都在 0.04 s 内正常应答，API 查询该 Actor 状态仍显示为 `ACTOR_STATE_RUNNING`。

路由器日志中只记录了为该 Actor 发起的 `ResumeActor`，却没有任何结果返回。手动执行 `kubectl ate resume actor` 在 0.17 s 内返回但毫无改变；耗时 0.67 s 的同步挂起执行成功了，但随后的两次请求依然返回 504。在 Postgres 就绪 357 s 后，我们重启了 `atenet-router` Deployment（重启耗时 7 s），紧接着的下一个请求在 0.33 s 内返回 200 及计数值 49，说明 Actor 完整保留了自己的状态。

我们尚未查明原因，已将排查列入下一版计划。它只在跨机器数据库的 2 次故障中出现过 1 次，在同机外部数据库以及 4 次内置数据库故障中均未发生。在最后三次故障每次结束后，我们都向六个运行中的 Actor 各发了三次请求，18 次全部返回 200。汇总起来，我们在 7 次数据库故障中遇到了 1 次。

**我们的立场：** 数据库故障恢复后，向每个关键的运行中 Actor 发送一次探活请求。如果某个 Actor 在 10 s 后返回 504 而其他 Actor 均正常应答，请重启 `atenet-router`。切勿对该 Actor 执行回退，因为它的状态是完好的。

## ate-api-server 离线：3 至 5 秒内返回 503 {#s-when-a-dependency-is-down-ate-api-server-down-503-in-3-to-5-seconds}

我们将 `ate-api-server` Deployment 缩容至零并维持 60 s。所有请求流都返回了相同的响应体 `actor lab-e/e-run unavailable` 以及状态码 503。

**我们实测**到该次故障中 running 流在 166 次请求里失败 60 次：失败请求的中位耗时为 3.01 s，最长 5.02 s。这 5 s 就是路由器的驻留预算（parking budget），详见[第 4.4 节](#s-request-parking)——路由器会暂留请求并不断重试，直到耗尽该预算。

首次失败发生在缩容后 6 s，最后一次失败发生在重新扩容后 5 s。恢复过程无需人工介入，路由器会自动发现新启动的 Pod。

**我们实测**了第二次运行：环境为 x86 服务器虚拟机（24 vCPU，47 GB，嵌套 KVM），测试 1 次，API Pod 离线 70.1 s。running 流在 235 次请求中失败 75 次，全部为 503 `unavailable`，中位耗时 3.01 s，最大耗时 5.02 s。首次失败出现在缩容后 5 s，最后一次出现在扩容后 5 s，与第一次实测几乎一秒不差。

对比该模式下运行中 Actor 遇到的两种故障表现：失去 Postgres 时客户端一直阻塞到超时；失去 `ate-api-server` 时客户端在 5 s 内收到 503。

不要过度解读响应体的字面意思。带 `unavailable` 且后面没有任何追加说明的 503，仅表示路由器没有从 `ate-api-server` 拿到响应，并不能说明具体原因。同一条响应体在 Postgres 故障中也出现过——该次实验里有 10 个已挂起 Actor 的恢复拿到了它；而在[第 9.4 节](#s-a-failure-drill)的演练中，Postgres 离线时运行中 Actor 与已挂起 Actor 都返回了它。因此见到这条报错时，请同时检查 `ate-api-server` Pod 是否就绪以及 Postgres 是否在线。

[图 8.2c](#fig-8-2c) 绘制了 running 流中每个请求的延迟分布。

```figure
id: fig-8-2c
kind: chart
title: 三场故障期间每个请求的延迟
claim: 失去 Postgres 时失败请求会耗尽客户端完整的 9 s 超时，而失去 ate-api-server 时最多等待 5 s。
caption: 每个玫瑰色圆点代表发往运行中 Actor 的一次失败请求，横坐标为发送时刻（秒），纵坐标为收到响应的耗时，绿色线条代表返回 200 的正常请求。数据来自 capture/lab/summary/dependency-loss-x86.json。
```

## Kubernetes API server 离线：除了 proxy 一切如常 {#s-when-a-dependency-is-down-kubernetes-api-server-down-nothing-except-the-proxy}

我们将 kube-apiserver 的静态 Pod 清单移出节点 86 s，`kubectl` 打印 `Unable to connect to the server: EOF`。

**我们实测**到：在 86 s 故障期间，running 流的 86 次请求中全部 86 次均正常响应，17 次已挂起 Actor 的恢复也全部成功——集群内部发出的 103 次请求无一失败。把观测窗口放宽到故障前 10 s 至清单恢复后 95 s，223 次请求全部成功。一次恢复需要的只是 Worker、快照、Postgres 与 `ate-api-server`，它不需要 Kubernetes。

**我们实测**了同一项测试的复验：环境为 x86 服务器虚拟机（24 vCPU，47 GB，嵌套 KVM），测试 1 次，API server 离线 90.7 s。一个运行中 Actor 在故障期间响应了 91/91 次请求，另外两个也响应了 182/182 次。该次运行的恢复请求无效（因为前几轮留下的运行中 Actor 已经占满了池），因此上面 17/17 的恢复数据仍属于单次实测。

proxy 流是唯一的例外。`kubectl ate proxy` 通过端口转发连接路由器，而端口转发必须经过 Kubernetes API server。在故障期间它响应了 81 次中的 0 次，并在 API server 恢复健康后又继续失败了 21 s，总共失败 105 次。所有 `kubectl ate` 子命令都以同样的方式失效。

**我们的立场：** 切勿通过 `kubectl ate proxy` 来判断 Actor 的健康状况，应当按照[第 5.1 节](#s-client-authentication)的做法，从集群内部持有客户端证书的 Pod 发起探测。通过 proxy 探测会把一场用户完全感知不到的 Kubernetes 故障误报成业务不可用。

## agentgateway 上的三场相同故障 {#s-when-a-dependency-is-down-the-same-three-outages-on-agentgateway}

我们在 agentgateway 数据面上用相同的三条请求流重复了这三场故障。核心结论在两种数据面上完全成立：Postgres 与 `ate-api-server` 位于每条请求路径上，而 Kubernetes API server 不在任何一条上。有两点存在差异：失败响应体内容，以及运行中 Actor 恢复应答所需的时长。

**我们实测**了每场故障各 1 次：环境为第二台 x86 服务器虚拟机（16 vCPU，23 GB），单 kind 节点搭配 agentgateway v1.7.0。故障注入前，running 流中位耗时为 21 ms（n=29），全新恢复中位耗时为 470 ms（n=6）。Postgres 离线 61 s：running 流从第 6 s 起在 160 次请求中失败 81 次，失败请求中位耗时 3.0 s、最大耗时 5.0 s；最后一次失败出现在 Postgres 就绪后 21 s（相比之下 Envoy 上仅需 3 s）。

**我们实测**了同一次运行中的其他请求流（各 n=1）：没有 Postgres 时，新恢复从第 1 s 起在 32 次请求中失败 19 次，持续至 Postgres 就绪后 26 s；没有 `ate-api-server` 的 61 s 内，running 流从第 17 s 起在 166 次请求中失败 70 次，最后一次失败发生在 API Pod 就绪后 15 s；Kubernetes API server 离线 87 s 的整个窗口内，发往运行中 Actor 的 188 次请求与 38 次全新恢复全部成功。

```listing
title: agentgateway 上所有失败都返回相同的响应体
source: capture/lab/Q-network/g-dependency-loss-agw/12-probe-incluster.tsv
lang: text
note: 从 Postgres 故障中为每种状态码各截取一行；各列依次为开始时间、请求流、Actor 名称、状态码、耗时（秒）与响应体。
---
1794488149	running	e-run	500	0.043341	ingress failed
…
1794488157	running	e-run	504	3.010174	ingress failed
…
1794488178	running	e-run	503	2.009588	ingress failed
…
1794488174	suspended	e-s-013	503	5.018422	ingress failed
```

在 Envoy 上，响应体会点明 Actor 并给出线索（如 `actor lab-e/e-run unavailable` 或 `error resuming actor`）。而在 agentgateway 上，无论是 500、504 还是 503，响应体一律只是 `ingress failed`。客户端无法通过响应体分辨原因，必须结合状态码与耗时，并每次同时检查 Postgres 和 `ate-api-server` Pod。

[图 8.2e](#fig-8-2e) 将两种数据面的 running 流画在了同一条时间轴上。

```figure
id: fig-8-2e
kind: timeline
title: 两种数据面上运行中 Actor 在三场故障中的表现
claim: Postgres 就绪后，运行中 Actor 在 Envoy 上 3 s 后恢复应答，而在 agentgateway 上则耗时 21 s（各基于一次实测）。
caption: 每对行从左到右阅读。0 点为依赖离线时刻，灰色色带为故障区间，虚线为恢复就绪时刻；绿色表示请求成功，玫瑰色表示失败。数据来自 capture/lab/summary/dependency-loss-x86.json 与 capture/lab/summary/dependency-loss-agw-x86.json。
```

请按较长的恢复时长来做容量与告警预案，但不要把它当成数据面固有的规律：两种数据面各只跑了一次测试，且 agentgateway 测试时同一虚拟机上还在跑另一个集群的节点实验。我们也没能定位为什么缩容 `ate-api-server` 后首次失败在这里发生在第 17 s、而在 Envoy 上发生在第 6 s。

proxy 流在这里的失败方式与 Envoy 上完全一致：通过 `kubectl ate proxy`，173 次请求中有 103 次在 Kubernetes API 故障期间及其恢复后 19 s 内失败。

## 一个卡在 RESUMING 状态的 Actor {#s-when-a-dependency-is-down-one-actor-stayed-in-resuming}

有一个请求恰巧在 Postgres 离线那一秒发起了恢复，结果该 Actor `e-s-007` 就再也没能离开当时的状态。

```listing
title: 没能恢复的那个 Actor
source: capture/lab/E-dependency-loss/21-nonsteady-actors-after.txt
lang: text
note: 完整文件内容，列出了最后一场故障结束后所有未处于 RUNNING 或 SUSPENDED 状态的 Actor。
---
ATESPACE   NAME      TEMPLATE          STATE                   WORKER POD                     WORKER IPS    VERSION   AGE
lab-e      e-s-007   lab-e/e-counter   ACTOR_STATE_RESUMING    lab-e/e-pool-77cc8bf9f-p888v   10.244.0.37   2         9m54s
```

五分钟后，131 个 Actor 里依然只有它停留在 `ACTOR_STATE_RESUMING`，并且一直占着一个 Worker 名额。我们直接删除了它，没有对它尝试 `RevertActor` 或二次恢复，因此目前尚无法告诉你哪种操作能修复它。每次数据库故障之后，务必列出所有 Actor 并排查是否出现这一状态。

**我们实测**了同样的现象：在 x86 服务器虚拟机（24 vCPU，47 GB，嵌套 KVM）上针对内置数据库连续跑了三次故障，每次结束后都会多出 1 个卡在 `ACTOR_STATE_RESUMING` 的 Actor：依次为 1 个、2 个、3 个。随后进行的 `ate-api-server` 与 Kubernetes API server 故障均未新增此类 Actor。我们的日志文件只记录了各状态的数量而未记录具体名称，因此无法指明具体是哪个请求遗留了它们。

**我们实测**了在[第 4.5 节](#s-sizing-a-pool)的突发负载实验中出现的另外两个案例（4 副本 `ate-api-server` 将内置 Postgres 连接打满）：两个 Actor 收到带 `error resuming actor` 的 500 响应，并在 4 s 后及 4 分 12 s 后依然停留在 `ACTOR_STATE_RESUMING`；直到大约在 500 报错发生 6 分钟后向它们发送的下一次请求才返回了 200。

那次运行还出现了第二种与外部故障无关的卡顿：2,800 个突发请求中有 4 个在客户端 90 s 超时前一直未收到响应，而这些 Actor 在随后的突发请求中全部正常返回 200。这两种卡顿的根因我们尚未查明，两项排查均已列入[下一版规划](#s-next-edition)。

## 节点重启：API 在 8 秒内返回，Actor 却不会 {#s-when-a-dependency-is-down-a-node-restart-the-api-returns-in-8-s-the-actors-do-not}

节点重启会一次性拿掉所有依赖项，连同沙箱与 Worker 注册信息一起清空。我们用 `docker restart kind-control-plane` 重启了第一个测试集群唯一的节点。其中有个名为 `r1` 的 Actor 当时处于挂起状态，且它的最新快照尚未上传到存储桶。[图 8.2b](#fig-8-2b) 展示了事件发生的先后顺序。

```figure
id: fig-8-2b
kind: timeline
title: 单次节点重启及 Actor r1 的返回结果
claim: Kubernetes API 在 8 s 后恢复、全部 Pod 在 147 s 后就绪，而该 Actor 经历了一次 revert 并又多等了 78 s 才应答。
caption: 从左到右阅读。上方轨道是节点状态变化，下方轨道是发往 Actor r1 的每次请求及其状态码。数据来自 capture/lab/D-durability/40-node-reboot.tsv 与 capture/lab/D-durability/46-after-reboot-followup.txt。
```

```listing
title: 节点恢复后的请求记录
source: capture/lab/D-durability/40-node-reboot.tsv
lang: text
note: 截取重启后的六行关键记录，中间的状态采样行已省略。
---
2026-11-12T11:41:39.118Z	kube-api-back	8 s
2026-11-12T11:43:58.809Z	pods-ready	147 s, not-running=0
2026-11-12T11:44:00.610Z	call-after-reboot	500	0.408692	error resuming actor lab-c/r1
…
2026-11-12T11:44:05.915Z	call-again	503	0.070858	actor lab-c/r1 unavailable: AssignWorker prerequisite not met for Actor: lab-c/r1 (got: ACTOR_STATE_CRASHED, want ACTOR_STATE_SUSPENDED)
…
2026-11-12T11:44:11.607Z	call-after-revert	503	5.060362	actor lab-c/r1 unavailable: no worker has room for the actor
```

**我们实测**了这一过程（1 次，环境为 x86 服务器虚拟机，24 vCPU，47 GB，嵌套 KVM）。发生了三件仅靠观察 Pod 重启不会告诉你的事情：

1. 在所有 Pod 变成 Running 不到 2 s 时到达的第一个请求直接把一个已挂起的 Actor 搞崩溃了：请求返回 500，`r1` 转为 `ACTOR_STATE_CRASHED`。下方崩溃记录里并没有说快照丢失，而是写着 Worker 尚未完成注册。
2. `RevertActor` 将它回退到了最近一次持久化快照；该快照之后的两次调用丢失，见[第 3.5 节](#s-crashed-and-revertactor)。
3. 回退之后的请求等待了 5.06 s 后返回 `no worker has room for the actor`——此时所有 Pod 其实已经 Running 了 13 s。同一请求在大约 78 s 后才终于返回 200。

```listing
title: 首个请求导致 Actor 崩溃的原因
source: capture/lab/D-durability/44-r1-after-reboot.yaml
lang: yaml
note: 首个请求失败后 Actor r1 的 crash 字段内容。
---
  crash:
    crashTime: "2026-11-12T11:44:00.591165797Z"
    message: 'resume failed: atelet Restore: worker restore failed with a retryable
      error 3 times in a row, giving up: while calling worker RestoreWorkload: rpc
      error: code = Unavailable desc = worker has not registered yet: not accepting
      workloads'
```

一个正在运行的 Pod 不等于一个已注册的 Worker。Worker 进程必须先向 `ate-api-server` 重新注册，才能开始接收 Actor。节点重启后过早到达的请求会把已挂起的 Actor 打成崩溃，届时只能通过回退回到最近一次持久化快照。

为了找出第三条现象的原因，我们又执行了第二次重启，每 2 至 3 s 尝试一次恢复：

**我们实测**了第二次重启（同一 x86 服务器虚拟机，24 vCPU，47 GB，嵌套 KVM，1 次）。`ate-api-server` 在重启命令后 160 s 首次恢复应答，此时它列出的全部 11 个 Worker 都还是 active；从 163 s 到 171 s，它陆续把这些 Worker 标记为 `WORKER_STATE_UNAVAILABLE`；直到 174 s 第一次恢复才成功，191 s 时全部 11 个 Worker 重新回到 active。

控制平面恢复时沿用的是重启前的旧 Worker 列表，随后逐个将它们标记为不可用，直到对应 Worker 重新上线注册。在这个过渡窗口内 Worker 池中没有任何可用 Worker，因此恢复请求会因缺乏空间或报错 `is unavailable` 而失败，这个窗口通常持续 10 至 30 s。

第一次测试中我们在 78 s 后才重试，所以才显得窗口像是很长。规划恢复流程时需预留这段等待，不要把这时的 503 误判成池容量不足。[第 4.3 节](#s-placement)列出了完整时间线。

重启期间处于 RUNNING 状态的 Actor `my-counter-1` 在重启后同样处于 `ACTOR_STATE_CRASHED`，在执行回退之前一直返回 `AssignWorker prerequisite` 503。

## 停机且不再恢复的节点 {#s-when-a-dependency-is-down-a-node-that-stops-and-does-not-return}

节点重启终究会回来，而停机且一直不恢复的节点则是另一种故障——Substrate v1.0.0 并不会自动修复它。在一套双 Worker 节点的集群上，我们在 13 种场景下停掉了其中一个节点，结果没有任何一个 Actor 自动离开停机节点。本小节提供对应的值班手册，背后的调度放置规则见[第 4.3 节](#s-placement)。

**我们实测**了这 13 种场景（每例 1 次，环境为第二台 x86 服务器虚拟机，16 vCPU，23 GB，Envoy 数据面、gVisor 沙箱、默认计时器）。Worker 池在两个 Worker 节点上各运行两个 Worker Pod，且所有场景下另一节点均有空闲 Worker。测试 Actor 内含一个计数器并占用 50 MB 内存，因此响应中的计数值能反映它来自哪份快照。在 5 个场景中，停机节点的 Worker 于停机命令后 45 至 52 s 变为 `WORKER_STATE_UNAVAILABLE`；在 2 个场景中，Kubernetes 于 342 至 350 s 后驱逐了该节点上的池 Pod；在 4 个场景中，位于该节点且处于 `ACTOR_STATE_RESUMING` 的 Actor 于 342 至 350 s 变为 `ACTOR_STATE_CRASHED`。

| 节点停机时 Actor 所处状态 | 客户端看到的现象 | 有效的处理顺序 | 恢复耗时 | 丢失内容 |
|---|---|---|---|---|
| 以 `--mode sync` 挂起，且故障期间无请求 | 无任何感知（因未发请求） | 等待 `kubectl ate get worker` 将该节点 Worker 标为 `UNAVAILABLE`，然后执行 `revert actor`，再发送请求 | 回退 7.1 s；随后首个请求在另一节点耗时 0.56 s 返回 200 | 无丢失，计数从快照延续 |
| 同上，但在 Worker 标为 `UNAVAILABLE` 前就执行 `revert` | `revert` 等待 20.2 s 后在 `atelet Terminate` 处失败；Actor 停在 `REVERTING`，请求立即收到 503 | 故障期间无法处理（4 次回退全部失败）。待节点及其 `atelet` 恢复后，执行一次 `revert`（0.2 s）再发请求 | 整个停机时长外加 17 s；请求在 0.47 s 返回 200 | 快照中的数据无丢失 |
| 已挂起，且故障期间有请求到达 | 10 s 处客户端超时，随后约每 5 s 返回 503 `actor ... unavailable`；Actor 在停机节点进入 `RESUMING`，并在约 345 s 变为 `CRASHED` | 快速方案：用停机前打好的标签执行 `create actor <new> --template <t> --tag <tag>`，改向新名称发请求。慢速方案：不执行回退，等节点回来后再执行 `revert` 并请求 | 用标签方案：创建命令后 1.2 s 发出首个请求并在 0.58 s 返回 200；不用标签：等故障结束再回退（0.3 s）并请求（0.90 s 返回 200） | 用标签：丢失带标签快照之后的所有工作，且需更换 Actor 名称；不用标签：无丢失 |
| 同上，且故障期间执行了 `revert` | `RESUMING` 期间 19 次中有 19 次拒绝 `revert`（`not in a revertable state`）；变为 `CRASHED` 后一次回退在 `atelet Terminate` 处失败，Actor 卡在 `REVERTING`，144 次请求全部失败 | 故障期间无法处理；两次运行中后续分别又尝试了 13 次与 15 次回退全部失败 | 在观测的 579 s 与 602 s 内均未恢复 | 在节点恢复前该 Actor 完全不可用 |
| 以默认模式挂起，最新快照在节点上仍处于 `PENDING` | 在 `UNAVAILABLE` 后执行 `revert` 于 0.8 s 在 `atelet Terminate` 处失败，Actor 卡在 `REVERTING`，请求返回 503 | 故障期间不要执行任何命令。节点恢复后直接发请求，不要回退 | 节点启动后 25 s Worker 重新激活，请求在 0.36 s 返回 200 | 无丢失（5 之后计数为 6）；若先执行了 `revert` 则会丢失最近持久化快照后的两次调用 |
| `RUNNING` | 503 `upstream connect error or disconnect/reset before headers`，状态一直保持 `RUNNING` | 快速方案：用先前打的标签新建 Actor（原 Actor 仍为 `RUNNING` 时新 Actor 就已可用）。慢速方案：等待节点恢复（节点启动 18 s 后 Actor 变为 `CRASHED`），然后 `revert` 并请求 | 用标签：各创建命令后 1.2 s 即可在 0.48 与 0.51 s 返回 200；不用标签：等故障结束再回退（0.3 s）并请求（0.48 s 返回 200） | 丢失所选快照或标签之后的所有工作 |
| `RUNNING`，且故障期间执行了 `revert` | 回退在 `atelet Terminate` 处失败，Actor 卡在 `REVERTING`，后续 27 次回退全部失败 | 故障期间无法处理 | 在 718 s 故障期间始终未恢复 | 在节点恢复前该 Actor 完全不可用 |
| 位于该节点上的任意 Actor，对其执行 `suspend`、`resume` 或 `delete` | `suspend`：`MarkSuspending prerequisite not met`；`resume`：`worker ... assigned to actor ... is unavailable`；`delete`：在 `atelet Terminate` 处失败，Actor 卡在 `DELETING` | 无 | 故障期间无法恢复；使用同名新建 Actor 会报错 `AlreadyExists` | 节点恢复前该名称被永久占用 |

整张表背后的规律其实就是一次远程调用：凡是要修改停机节点上 Actor 的控制命令（`revert`、`suspend`、`resume` 与 `delete`），都会尝试调用该节点上的 `atelet`。节点离线时该调用必然失败，而失败的 `revert` 或 `delete` 还会把 Actor 永久卡在 `ACTOR_STATE_REVERTING` 或 `ACTOR_STATE_DELETING`，直到节点重新上线。由此得出三条操作准则：

**对静默 Actor，务必等到 `UNAVAILABLE` 再执行 `revert`。** 静默 Actor 指的是通过 `--mode sync` 挂起、且停机后未收到任何请求的 Actor。我们在停机命令后 45 s 发送了一次 `revert`，成功释放了该 Actor，下一次请求顺利调度到了另一节点；而在另一轮测试中，我们在停机后仅 10 s 就发了回退，结果在 20.2 s 后失败，Actor 卡死在 `ACTOR_STATE_REVERTING` 直至节点回来。

**绝不要对停机期间收到过请求的 Actor 执行 `revert` 或 `delete`。** 首个请求就会把 Actor 绑定到停机节点的某个 Worker 上，此后任何命令都无济于事。同一条规则也适用于以默认模式挂起的 Actor：它的最新状态就存放在该节点上并会随节点恢复一起回来，此时执行 `revert` 只会白白丢掉这段状态。

**提前打好标签以备不时之需。** `kubectl ate create tag <name> --actor <a>` 可直接对已挂起 Actor 生效，不到 1 s 即返回 `Ready`——即使该 Actor 的最新快照仍处于 `PENDING` 状态也能成功。`create actor --tag` 是唯一在全部 3 次救援中 100% 奏效的方法：新 Actor 在创建命令发出后 1.2 s 就在另一节点上响应了首个请求。代价是 Actor 名称会改变，因此你的客户端必须支持切换所调用的 Actor 名称。

```listing
title: 原 Actor 无法恢复时通过标签成功救援
source: capture/lab/P-node-loss/80-tag-rescue.tsv
lang: text
note: 停机命令发出 60 s 后的三条轨迹记录；各列依次为时间戳、距停机秒数、事件与详情。
---
2026-11-12T14:16:17.202Z	t=60.4	tag-attempt-on-stuck-actor	state=ACTOR_STATE_RESUMING | Error: failed to create tag: rpc error: code = FailedPrecondition desc = Actor lab-n/t1 must be ACTOR_STATE_SUSPENDED to be tagged (got: ACTOR_STATE_RESUMING) 
…
2026-11-12T14:16:19.269Z	t=62.5	rescue-first-request	1.2 s after create | 200	0.581895	count=4 mb=50 sum=6613 process_age_s=4.9	|	ACTOR_STATE_RUNNING	multi-worker	SNAPSHOT_OWNER_TAG:SNAPSHOT_STORAGE_STATE_COMPLETED:gen1:-
2026-11-12T14:16:19.765Z	t=63.0	rescue-second-request	200	0.064394	count=5 mb=50 sum=6613 process_age_s=5.2	|	ACTOR_STATE_RUNNING	multi-worker	SNAPSHOT_OWNER_TAG:SNAPSHOT_STORAGE_STATE_COMPLETED:gen1:- pod lab-n/ballast-5d6cf97747-zzzdn
```

第一行日志正印证了第三条准则：事故发生后再补打标签是行不通的。对原 Actor 执行 `create tag` 先是报错 `another operation is in progress for this actor`，随后就变成了列表中的文本。[图 8.2d](#fig-8-2d) 将整套值班处置流程浓缩在了一页图表中。

```figure
id: fig-8-2d
kind: decision
title: 节点停机后如何处置单个 Actor
claim: 停机前创建的标签能在 1.2 s 内救出一个可用 Actor，其余所有路径都只能等待 Worker 或节点恢复。
caption: 每行从左到右阅读：节点停机时 Actor 的状态、应采取的操作以及我们的实测结果。玫瑰色两行表示故障期间执行命令无济于事，虚线框展示此类命令留下的僵死状态。数据来自 capture/lab/summary/node-loss-x86.json。
```

### 当节点重新上线后 {#s-when-a-dependency-is-down-when-the-node-comes-back}

**我们实测**了上述各个场景中节点回归后的表现（同一台虚拟机，16 vCPU，23 GB，各 1 次）：节点启动后 2.6 至 4.7 s，Kubernetes 即报告节点为 `Ready`。如果停机时长短于 Pod 驱逐超时（51 至 263 s），节点上仍保留着原来的两个 Worker Pod，其中的 Worker 在 4 次回归中于 24 至 31 s 后重新激活；在 5 次回归中，首个新 Actor 于启动后 23 至 45 s 被调度到该节点。

**我们实测**了超过驱逐时长的 7 次回归（停机 372 至 718 s，同一虚拟机）：节点回归后没有任何 Worker 池 Pod，替代 Pod 全部运行在另一台节点上且一直留在那里。在我们持续观察的 216 至 223 s 内，没有任何新 Actor 被调度到回归节点，最后是我们手动删除部分 Pod 才让两台节点各自重新拥有两个 Worker。

可见 Substrate 不会自动对 Worker 池做重均衡：经历长时间停机并回归的节点会一直闲置，直到运维手动迁移 Pod。此外，在故障期间被操作卡在 `ACTOR_STATE_REVERTING` 的 Actor，在节点回来后还需再执行一次 `revert`（详见[第 3.5 节](#s-crashed-and-revertactor)的实测与注意事项）。

## 排空（drain）节点 {#s-when-a-dependency-is-down-a-node-that-you-drain}

排空（drain）是有计划的节点停机方式，结果与硬停机截然不同。`kubectl drain` 会驱逐 Worker Pod 但保留 DaemonSet Pod，因此 `atelet` 依然留在节点上，控制平面仍然能读取那里的快照文件。[图 8.2f](#fig-8-2f) 展示了我们实测的五种场景。

```figure
id: fig-8-2f
kind: timeline
title: 单节点五次排空下的逐次请求时间线
claim: 排空节点会使所有运行中的 Actor 崩溃，但不会惊动任何一个已挂起的 Actor。
caption: 每行从左到右阅读，0 点为执行排空命令的时刻。绿色标记代表返回 200 的请求，玫瑰色标记代表失败请求，虚线表示我们发出的回退操作。数据来自 capture/lab/summary/node-drain-x86.json。
```

**我们实测**了这五种场景（各 1 次，环境为第二台 x86 服务器虚拟机，16 vCPU，23 GB，Envoy 与 gVisor，双 Worker 节点）。执行命令为带有 `--ignore-daemonsets --delete-emptydir-data --force` 的 `kubectl drain`，在 5 次中有 5 次都在 1.2 至 2.2 s 内返回。

该 Worker 池没有配置 PodDisruptionBudget。在排空期间没有请求的两次测试中，新 Pod 在命令执行后 2.5 s 就已经在另一节点运行。

| 排空开始时 Actor 所处状态 | 客户端看到的现象 | 是否自动迁走 | 有效的处理方法 | 丢失内容 |
|---|---|---|---|---|
| `RUNNING`，约每秒一次请求 | 0.4 s 起返回 503；62 次请求中 46 次失败，多数报错 `AssignWorker prerequisite not met` | 否，变为 `ACTOR_STATE_CRASHED` | 执行一次 `revert`（0.2 s）；0.8 s 后下一请求在另一节点返回 200 | 最近一次持久化快照后的 6 次调用 |
| 以 `--mode sync` 挂起，排空期间无请求 | 无任何感知 | 是，在首个请求到达时自动迁移 | 直接发送请求，0.58 s 返回 200 | 无 |
| 以 `--mode sync` 挂起，排空后第 2 s 起每秒一次请求 | 30 次请求全部返回 200，首请求耗时 0.49 s | 是 | 无需任何命令 | 无 |
| 以默认模式挂起，最新快照在节点上仍处于 `PENDING` | 无任何感知 | 是，在首个请求到达时自动迁移 | 直接发送请求，1.19 s 返回 200 | 无丢失，5 之后计数为 6 |
| `RUNNING`，带有一个持续 120 s 的在途长请求 | 在途请求于排空命令后 0.4 s 收到 503 `connection termination`，随后 16/16 次请求全部 503 | 否，变为 `ACTOR_STATE_CRASHED` | 执行一次 `revert`（0.2 s）；0.7 s 后下一请求返回 200 | 该在途请求，以及最近一次持久化快照后的 2 次调用 |

脚本在第一个场景于排空后 64.8 s 发送了回退，在最后一个场景于 24.8 s 后发送；排空后前 20 s 内立即回退的效果留待下一版验证。

有两点现象尤为突出：第一，排空不会先帮你挂起运行中的 Actor，而是直接终止 Worker Pod——两次测试中运行中 Actor 都在 7 s 内变成了 `ACTOR_STATE_CRASHED`；尽管 Worker Pod 配置了 3,600 s 的 termination grace period，排空命令依然在约 2 s 内就返回了。

第二，排空不会伤害任何已挂起的 Actor（三次测试全部无损）。这与节点停机恰好相反：停机后首个请求会把 Actor 绑定到已死节点的 Worker；而排空后该节点已没有 Worker，节点上的 `atelet` 却仍在线，因此恢复流程会自动把快照从被排空节点搬走并把 Actor 放到另一节点上。在静默排空测试中，被排空节点在请求前还存有 52 MiB 快照，请求后就降到了 1 MiB。

**我们的立场：** 执行节点排空之前，先用 `--mode sync` 挂起节点上的所有运行中 Actor，然后再执行 drain。已挂起 Actor 会在下一次请求时带着完整状态无感迁移；而运行中 Actor 会崩溃，只能通过 `revert` 回到上一份持久化快照。[第 8.4 节](#s-upgrade-and-stale-advice)对 Worker 升级也给出了完全相同的操作顺序。

在执行 `kubectl uncordon` 解除封锁后，5 次回归中该节点全部保持空载：它的池 Pod 已经在另一节点运行，Kubernetes 不会自动迁回。我们在每次回归后的 86 s 内创建了 15 个新 Actor，总共 75 个 Actor 里没有一个被调度到回归节点，最终还是由我们手动迁移了 Pod。

## 节点停机且另一节点也没有空闲 Worker {#s-when-a-dependency-is-down-a-stopped-node-and-no-free-worker-on-the-other-node}

前文节点停机值班手册的前提是另一节点上还有空闲 Worker。我们将另一节点填满后重新跑了一遍测试：该池每个 Worker 的容量为 1,984 Mi，因此单个申请 1,900 Mi 上限的 Actor 就能占满一个 Worker。

**我们实测**了在另一节点满载情况下的两次节点停机（同一虚拟机，16 vCPU，23 GB，各 1 次）。Worker 变为 `UNAVAILABLE` 后发出的 `revert` 分别在 2.8 与 3.1 s 内被受理，Actor 变为 `ACTOR_STATE_SUSPENDED`。随后的每个请求在等待 5.05 至 5.07 s 后返回 503 `no worker has room for the actor`（8 次全部如此），`kubectl ate resume actor` 报错 `ResourceExhausted`。`create actor --tag` 可以正常创建，但发往新 Actor 的请求同样拿到 503。

两次测试中，只要释放出容量等待就会结束：第一次我们在满载节点上挂起了一个 Actor（耗时 0.6 s），1.6 s 后请求便以 0.80 s 返回 200；第二次我们把 Worker 池从 4 个扩容到 6 个，1.7 s 后请求便以 1.55 s 返回 200。

基于标签新建的两个 Actor 分别在 0.64 与 0.63 s 正常应答，两次实验均没有任何数据丢失。

可见，即使另一节点满载也不会打破那套值班手册：回退和基于标签救援依然有效，只是之后都在排队等空闲 Worker。节点丢失后若见到 `no worker has room for the actor`，请直接按容量不足处理，挂起闲置 Actor 或扩容 Worker。[第 4.3 节](#s-placement)记录了双节点均在线时的同款满载现象。

## 对象存储失联 {#s-when-a-dependency-is-down-the-object-store-away}

从节点本地副本恢复并不需要访问存储桶；但同步挂起必须访问它，唯一副本只存于存储桶的 Actor 在恢复时同样离不开它。我们用两种方式让存储桶失联：第一种直接拒绝所有连接（Connection refused），第二种丢弃数据包（Packets dropped）让每次调用一直等待。

**我们实测**了上述场景（各 1 次，同一虚拟机，16 vCPU，23 GB，使用无内存数据的 Actor；如[第 8.1 节](#s-postgres-and-the-object-store)所述，存储桶部署在集群外部）。

| 存储桶失联期间的操作 | 连接被拒 | 丢弃数据包 |
|---|---|---|
| 发往运行中 Actor 的请求 | 0.06 s 内返回 200 | 未记录 |
| 发往仅在存储桶存有副本的已挂起 Actor 的请求 | 4.11 s 后返回 500 `error resuming actor`，Actor 变为 `ACTOR_STATE_CRASHED` | 10.05 s 后返回 504，Actor 停留在 `ACTOR_STATE_RESUMING` |
| 存储桶恢复后的同一个 Actor | 22 次请求全部返回 503；执行一次 0.2 s 的 `revert` 后，请求在 0.33 s 返回 200 并保留状态 | 无需任何命令，0.63 s 返回 200 并保留状态（存储桶此前失联 137 s） |
| 对运行中 Actor 执行 `suspend --mode sync` | 调用在 4.28 s 后于 `CallAteletSuspend` 步骤失败，Actor 变为 `ACTOR_STATE_CRASHED` | 调用在 126.3 s 后失败，Actor 变为 `ACTOR_STATE_CRASHED` |
| 该 Actor 之后的表现 | 在执行 `revert` 前一直返回 503；之后从最近持久化快照返回 200，其后的 2 次调用丢失 | 表现相同，最近持久化快照后的 2 次调用丢失 |
| 以默认模式执行 `suspend` | 耗时 0.31 s；快照以 `PENDING` 留在节点上，下一请求在 0.22 s 返回 200 | 未记录 |
| 基于模板执行 `create actor` 并发送请求 | 0.27 s 内返回 200 | 0.24 s 内返回 200 |

最需要牢记的是“同步挂起”那一行：当存储桶失联时，你原本为了保护 Actor 状态而发起的同步挂起反而会直接搞崩它。调用前它明明健康且处于 `RUNNING`，调用后却必须靠 `revert` 擦屁股。同一分钟内，默认的异步挂起反而安然无恙，因为它不等待上传完成。

前两行还揭示了第二处差异：连接被拒会立刻搞崩已挂起 Actor，即使存储桶回来它也依然处于崩溃态；而丢包会让它停在 `ACTOR_STATE_RESUMING`，待存储桶恢复后自己就能应答。

**我们实测**了带有 200 MiB 内存数据的 Actor 的同样场景（各 1 次，存储桶位于另一台虚拟机）：在第一轮中将存储桶停止 57 s，在第二轮中丢弃其数据包 176 s。

| 操作 | 存储桶停止 | 丢弃数据包 |
|---|---|---|
| 发往运行中 Actor 的请求 | 2 次均返回 200 | 2 次均返回 200 |
| 发往仅在存储桶存有副本的已挂起 Actor 的请求 | 3.87 s 后返回 500 `error resuming actor`，随后返回 503 | 两次均在 10.05 s 后返回 504 |
| 存储桶恢复后的同一个 Actor | 无命令时返回 503；执行一次 0.2 s 的 `revert` 后，2.52 s 返回 200 并保留计数 | 无命令时返回 503；执行一次 0.3 s 的 `revert` 后，2.74 s 返回 200 并保留计数 |
| 对运行中 Actor 执行 `suspend --mode sync` | 调用在 1.62 s 后于 `CallAteletSuspend` 步骤失败，Actor 变为 `ACTOR_STATE_CRASHED` | 调用在 103.05 s 后失败，Actor 变为 `ACTOR_STATE_CRASHED` |
| 该 Actor 在执行 `revert` 后 | 2.50 s 返回 200；挂起前计数为 5，之后为 4，丢失 2 次调用 | 2.60 s 返回 200，丢失 2 次调用 |
| 以默认模式执行 `suspend` | 耗时 0.83 s；快照以 `PENDING` 留在节点上，下一请求在 0.39 s 返回 200 | 耗时 0.70 s，下一请求在 0.49 s 返回 200 |
| 存储桶恢复后的该 Actor | 从节点副本在 0.40 s 返回 200 并保留计数 | 从存储桶在 2.41 s 返回 200 并保留计数 |
| 基于模板执行 `create actor` 并发送请求 | 0.60 s 内返回 200 | 0.47 s 内返回 200 |

带着内存数据时，两条核心结论依然成立：同步挂起在 2 次测试中全部搞崩了健康的 Actor 并丢失了最近持久化快照后的 2 次调用；而默认异步挂起在 2 次测试中均毫发无损。

但有一点发生了改变：在丢包测试中，唯一副本在存储桶的 Actor 最终还是崩溃了并需要 `revert`，而在前面无内存数据的测试中同一场景却不需任何命令就自行恢复了。因此切勿指望丢包场景一定能自动复原。

**我们的立场：** 在批量执行同步挂起（例如节点排空或 Worker 升级之前）之前，先确认存储桶能够正常响应。如果存储桶不响应，要么让 Actor 保持运行，要么改用默认模式挂起并接受快照暂存在节点本地副本。

## 后续计划 {#s-when-a-dependency-is-down-coming-next}

节点停机、节点排空与存储桶失联的每个案例各只测了一次。在 Envoy 上，Postgres 故障在四种部署配置下共测了七次，其余两种依赖故障各测了两次；在 agentgateway 上，三种故障各测了一次。所有依赖故障均测试于单节点 kind 集群。故障期间 Actor 的出站流量（egress），以及跨越一次故障的长连接表现已列入下一版计划。

节点停机实验还有四处空白：本次测试使用的是 `docker stop`，它会优雅关闭 kubelet 与 `atelet`，因此物理断电或断网的表现可能有所不同。下一版将调整 Kubernetes 节点计时器、增加第三个 Worker 节点，并在 agentgateway 上复测全部场景。此外，本次我们是按内存填满另一节点，按 CPU 或按 Actor 数量填满节点的测试也已排入下一版计划。

节点排空实验还有三项后续计划：本次 Worker 池未配置 PodDisruptionBudget，下一轮测试将加上它；同时还会测试排空运行 `ate-system` 的节点，以及在排空后前 20 s 内就发送 `revert`。

带有内存数据的存储桶故障各只用 200 MiB 测了一次。下一版将记录停机存储桶恢复后处于 pending 状态的快照何时补传完成，并补充丢包模式下的数据库故障测试。我们尚未查明为什么一次数据库故障后会有单个运行中的 Actor 一直卡在 504，该排查也已列入[下一版规划](#s-next-edition)的同一清单中。

```takeaways
- 当看到客户端超时随后伴随 `error resuming actor` 时，优先按数据库故障排查。
- 当看到以 `unavailable` 结尾的 503 时，判断为 `ate-api-server` 不可达，同时也要排查 Postgres。
- 始终从集群内部 Pod 探测 Actor 健康度，绝不要通过 `kubectl ate proxy` 来做健康检查。
- Postgres 恢复就绪后至少等待 30 s，才能指望新会话正常启动。
- 每次数据库故障之后，列出全部 Actor 并排查是否有卡在 `ACTOR_STATE_RESUMING` 的实例。
- 节点重启后，先截留客户端请求直至一次试探性恢复成功，因为最初的 Worker 列表是陈旧的。
- 对因节点重启而崩溃的每个 Actor 执行 `kubectl ate revert actor`。
- 在 agentgateway 上，请结合状态码与耗时做判断，因为所有故障响应体一律都是 `ingress failed`。
- 节点停机前，提前为不可丢失的已挂起 Actor 创建标签。
- 节点停机后，务必等到 `WORKER_STATE_UNAVAILABLE` 再去回退静默 Actor。
- 切勿向在节点停机期间收到过请求的 Actor 发送 `revert` 或 `delete`。
- 经历长时间节点故障后，节点恢复时需手动将 Worker 池 Pod 迁回该节点。
- 排空节点前先用 `--mode sync` 挂起运行中 Actor，因为排空会直接搞崩运行中的 Actor。
- 节点丢失后见到 `no worker has room for the actor`，按容量不足处理，释放或增补 Worker。
- 执行同步挂起前先确认存储桶响应正常，因为失败的同步挂起会直接搞崩 Actor。
- 数据库故障恢复后，向每个运行中的 Actor 发一次探活请求；若有实例返回 504，重启 `atenet-router`。
```

Sources: capture/lab/summary/dependency-reruns-x86.json, capture/lab/summary/bursts-one-node-x86.json, capture/lab/Z-bursts/10-run/40-errors/00-actors-065903.txt, capture/lab/Z-bursts/10-run/40-errors/01-actors-before-unstick.txt, capture/lab/Z-bursts/10-run/41-non-200-rows.tsv, capture/lab/summary/node-drain-x86.json, capture/lab/summary/full-node-x86.json, capture/lab/summary/object-store-x86.json, capture/lab/summary/external-postgres-x86.json, capture/lab/T-drain-store/20-b-suspended-sync-quiet.tsv, capture/lab/T-drain-store/04-pdb-and-grace.txt, capture/lab/T-drain-store/95-store-unreachable.tsv, capture/lab/T-drain-store/97-store-unreachable-recovery.tsv, capture/lab/U-pg-upgrade-scale/20-extpg-tests/34-api-server-log.excerpt.txt, capture/lab/N-demos/failure-drill/drill-run.log, capture/lab/summary/demos-x86.json, capture/lab/E-dependency-loss/10-timeline.tsv, capture/lab/E-dependency-loss/12-probe-incluster.tsv, capture/lab/E-dependency-loss/12-probe-proxy.tsv, capture/lab/E-dependency-loss/20-analysis.txt, capture/lab/E-dependency-loss/14-T1-pods-during.txt, capture/lab/E-dependency-loss/14-T1-cli-during.txt, capture/lab/E-dependency-loss/16-T3-kubectl-during.txt, capture/lab/E-dependency-loss/21-nonsteady-actors-after.txt, capture/lab/E-dependency-loss/22-actors-5min-later.txt, capture/lab/summary/dependency-loss-x86.json, capture/lab/D-durability/40-node-reboot.tsv, capture/lab/D-durability/46-after-reboot-followup.txt, capture/lab/D-durability/44-r1-after-reboot.yaml, capture/lab/summary/failures-x86.json, capture/lab/L-gaps/restart/10-poll.tsv, capture/lab/L-gaps/restart/11-workers-each-poll.txt, capture/lab/L-gaps/restart/23-ateapi.log, capture/lab/L-gaps/multinode/70-stop-after-upload.tsv, capture/lab/L-gaps/multinode/75-stop-after-upload-revert.tsv, capture/lab/L-gaps/multinode/80-stop-before-upload.tsv, capture/lab/L-gaps/multinode/90-stop-while-running.tsv, capture/lab/L-gaps/multinode/96-controller-events.log, capture/lab/Q-network/g-dependency-loss-agw/12-probe-incluster.tsv, capture/lab/Q-network/g-dependency-loss-agw/12-probe-proxy.tsv, capture/lab/Q-network/g-dependency-loss-agw/20-analysis.txt, capture/lab/summary/dependency-loss-agw-x86.json, capture/lab/summary/node-loss-x86.json, capture/lab/P-node-loss/10-a-quiet-revert.tsv, capture/lab/P-node-loss/74-second-revert.tsv, capture/lab/P-node-loss/80-tag-rescue.tsv, capture/lab/P-node-loss/20-b60-requests-revert-loop.tsv, capture/lab/P-node-loss/30-bevict-requests-revert-after-eviction.tsv, capture/lab/P-node-loss/40-balt-suspend-resume-delete.tsv, capture/lab/P-node-loss/50-c-pending-snapshot.tsv, capture/lab/P-node-loss/55-c-pending-snapshot-with-requests.tsv, capture/lab/P-node-loss/88-pending-snapshot-node-returns.tsv, capture/lab/P-node-loss/60-d-running.tsv, capture/lab/P-node-loss/85-tag-rescue-running-and-pending.tsv, capture/lab/P-node-loss/return-tag.tsv, capture/lab/P-node-loss/return-tag2.tsv, capture/lab/P-node-loss/return-b60.tsv, capture/lab/P-node-loss/return-balt.tsv; cmd/atenet/internal/router/ingress/parking.go（5 s 驻留预算）与 cmd/ateapi/internal/controlapi/workflow_resume.go（对应 v1.0.0）。, capture/lab/summary/remote-store-x86.json, capture/lab/summary/remote-postgres-x86.json, capture/lab/X-remote-store-pg/30-outage-stopped.tsv, capture/lab/X-remote-store-pg/30-outage-dropped.tsv, capture/lab/X-remote-store-pg/50-pg-tests/30-timeline.tsv, capture/lab/X-remote-store-pg/50-pg-tests/30-timeline-run2.tsv, capture/lab/X-remote-store-pg/50-pg-tests/33-probe.tsv, capture/lab/X-remote-store-pg/50-pg-tests/33-probe-run2.tsv, capture/lab/X-remote-store-pg/50-pg-tests/37-follow-up.txt, capture/lab/X-remote-store-pg/50-pg-tests/41-x-run-recovery.txt, capture/lab/X-remote-store-pg/50-pg-tests/42-x-run-router-restart.txt, capture/lab/X-remote-store-pg/50-pg-tests/47-worker-cache-lines.txt
