# Substrate 做什么，又把什么留给你

> Substrate 在少量 Worker Pod 上运行大量有状态 Actor，并在请求到达时按需恢复；而何时挂起、池容量规划以及 GPU 计算则完全交给你自己处理。

你通常会为每个智能体会话运行一个 Pod。大多数会话都在等待用户或模型响应，但每个处于等待状态的 Pod 仍持续占用 CPU 与内存。如果删除 Pod，会话就会丢失内存状态；如果一直保留 Pod，你就要为毫无动作的进程持续付费。

读完本节后，你可以说出 Agent Substrate 如何解决这一矛盾，并列出它留给你自行承担的工作。你还能找到证明我们八项核心结论的具体章节。

## 核心机制：Actor、Worker 与快照 {#s-what-substrate-does-and-what-it-leaves-to-you-the-mechanism-actors-workers-and-snapshots}

Substrate 将会话与运行它的 Pod 解耦。

**Actor：** 带名称的有状态工作负载，例如 `my-counter-1`。一个 Actor 拥有内存、文件以及根文件系统。它在 Postgres 中体现为一行记录，而不是 Kubernetes 对象。

**Worker：** 可以在沙箱中运行 Actor 的 Pod。WorkerPool 是负责创建 Worker Pod 的 Kubernetes 对象，一个池包含固定数量的 Pod。

**快照（Snapshot）：** 某个 Actor 保存下来的状态。Substrate 在挂起 Actor 时写入快照，在恢复 Actor 时读取快照。

**Atespace：** 归属一组 Actor、模板和策略的命名分组。访问 Actor 时始终通过其 atespace 和名称进行寻址。

已挂起的 Actor 不占用任何 Worker，它仅表现为一份快照和一行数据库记录。当请求到达时，Substrate 会挑选一个有空余容量的 Worker，在其中恢复快照并转发请求。当外部再次触发挂起操作时，Substrate 写入新快照并释放该 Worker。[图 1.1](#fig-1-1) 展示了示例池中的三个 Worker Pod 以及正在运行的一个 Actor。

```figure
id: fig-1-1
kind: flow
title: Substrate 做什么，又把什么留给你
claim: Substrate 会在请求到达时将 Actor 恢复到某个 Worker 上，但再次将其挂起的调用必须由你发起。
caption: 顶部一排是 counter 示例的 WorkerPool，虚线框 Pod 当前未运行任何 Actor。琥珀色箭头表示恢复操作，由 Substrate 自动完成；粗青色箭头表示挂起操作，必须由你调用。底部两份列表划分了职责边界，并附上了我们实测的秒数。数据源自 capture/lab/A-quickstart/60-state.log、capture/lab/B-lifecycle/13-workers.txt、capture/lab/B-lifecycle/10-trace.tsv 与 capture/lab/B-lifecycle/20-trace-ops.tsv。
```

因此，只要同时运行的会话不多，一个仅有三个 Worker 的池就可以容纳数百个会话。这就是 Substrate 的全部价值所在。其代价则是恢复耗时，[第 3.3 节](#s-suspendactor-and-resumeactor)实测了恢复耗时与 Actor 内存数据量之间的关系。

## Substrate 标准化了什么 {#s-what-substrate-does-and-what-it-leaves-to-you-what-substrate-standardizes}

Substrate 为你提供五项名称固定的标准能力。

- **一套 API。** `ate-api-server` 提供 `Control` gRPC 服务，用于管理 atespace、模板、Actor、快照、Worker 和策略。`kubectl ate` 插件是它的客户端 {{code}}。另一个服务 `WorkerService` 仅限 `atelet` 使用。
- **一套生命周期。** 每个 Actor 拥有七种状态，五种操作驱动状态流转：创建、恢复、挂起、回退和删除。[第 3.2 节](#s-actor-states)绘制了完整状态图。
- **一种访问 Actor 的方式。** 客户端携带 `ate-target-actor` 请求头与客户端证书向 `atenet-router` 发送请求，路由器负责定位对应 Worker {{docs}}。
- **两种沙箱类。** Actor 运行在 gVisor 或 microVM 沙箱中，具体由 WorkerPool 决定 {{docs}}。我们在同一台机器上运行了这两种沙箱，[第 4.2 节](#s-sandbox-classes)进行了对比。
- **一条出站规则。** 除非出站策略明确列出目标主机，否则 Actor 无法访问任何外部网络。[第 6.2 节](#s-egresspolicy-and-default-deny)演示了默认拒绝效果。

项目方声明自 v1.0.0 起保持该 API 兼容 {{docs}}。但这项承诺仅覆盖 API 本身，而不覆盖以下必须由你承担的工作。

## 它把什么留给你 {#s-what-substrate-does-and-what-it-leaves-to-you-what-it-leaves-to-you}

### 挂起调用 {#s-what-substrate-does-and-what-it-leaves-to-you-the-suspend-call}

Substrate 不会自动挂起空闲的 Actor，它内部没有空闲计时器。一旦某个 Actor 收到请求，就会一直停留在 `ACTOR_STATE_RUNNING` 状态并持续占用 Worker，直到有调用方发送 `SuspendActor`。

**我们实测**过这一行为（在一台 24 vCPU、47 GB 内存的 x86 服务器虚拟机上运行一次）。我们向 `my-counter-1` 发送了五次请求，随后在 900 s 内不发送任何请求。每 15 s 采样一次状态，结果 60 次采样全部为 `ACTOR_STATE_RUNNING`。

项目官网的快速入门页面称空闲 Actor 会被自动挂起，而同一项目的 API 指南则明确指出不会自动挂起 {{docs}}。我们的实测与 API 指南一致。如果你按快速入门那句话来规划容量，WorkerPool 很快就会被空闲 Actor 填满。

这项职责属于驱动 Actor 的上层程序。kagent 承担了这项工作：在我们的 kagent 实验中，98 轮对话中有 98 轮都在结束后执行了挂起。[第 7.1 节](#s-kagent-on-substrate)展示了该实验记录。如果你自行编写智能体框架，挂起调用就必须成为框架的一部分。

### 池容量规划 {#s-what-substrate-does-and-what-it-leaves-to-you-the-pool-size}

Substrate 没有自动扩缩容组件 {{code}}。WorkerPool 拥有 `spec.replicas` 字段和 scale 子资源，因此外部 Kubernetes 自动扩缩器可以调整其副本数，但 Substrate 本身不会。当所有 Worker 都已占满时，发往新 Actor 的请求会先等待，随后失败。

**我们实测**过这种池满失败（在同一台虚拟机上对一次运行中的四个 Actor 发起八次请求）。每次请求的中位等待时间为 5.06 s（n=8），随后返回 503，报错文本为 `no worker has room for the actor`。[第 4.4 节](#s-request-parking)解释了这种等待机制，[第 4.5 节](#s-sizing-a-pool)给出池容量计算方法。

### GPU 计算 {#s-what-substrate-does-and-what-it-leaves-to-you-gpu-work}

Substrate v1.0.0 不支持为 Actor 分配 GPU。API 指南将设备支持标记为暂未支持 {{docs}}，因此本版手册未做 GPU 实测。请把模型推理放在专用推理服务系统中，让 Actor 通过出站策略去调用它。

### 故障恢复 {#s-what-substrate-does-and-what-it-leaves-to-you-recovery}

Substrate 会将异常 Actor 标记为崩溃状态，然后等待你来处置。崩溃的 Actor 对所有请求都返回 503，直到有调用方发送 `RevertActor`。还有一种情况甚至不会被标记为崩溃：如果沙箱内进程自行退出，Actor 会继续留在 `ACTOR_STATE_RUNNING` 状态。[第 3.5 节](#s-crashed-and-revertactor)展示了这两种情形。

**我们实测**过进程退出情形（在开启嵌套 KVM 的 24 vCPU、47 GB 内存 x86 服务器虚拟机上测试了两个 Actor）。两个 Actor 在进程退出后长达 20 分钟内始终显示为 `ACTOR_STATE_RUNNING`，直到我们手动调用挂起为止。其中之一在这段时间内收到 20 次请求，全部返回 503。两个已经死亡的 Actor 在整段时间里一直占用着 Worker 上的 CPU 配额。

此外，当节点宕机停止时，Substrate 也不会将 Actor 自动迁移走。

**我们实测**过这一行为（在第二台 16 vCPU、23 GB 内存的 x86 服务器虚拟机上，于双 Worker 节点集群中对每种情形运行一次）。某个已挂起的 Actor 在对象存储中存有完整快照。发出首次请求后，它在已停止节点上停留在 `ACTOR_STATE_RESUMING` 长达 5 min 33 s，并在执行停止节点命令 5 min 44 s 后变为崩溃状态。另一个正在运行的 Actor 在我们持续 10 分钟的探测中一直显示 `ACTOR_STATE_RUNNING`。而另一台节点全程都有空闲 Worker。[第 4.3 节](#s-placement)给出了全部四种情形。

**我们实测**过同一虚拟机（16 vCPU、23 GB）上的另外 13 种节点停止情形（每种运行一次），以确认运维人员能够采取哪些手段。没有任何 Actor 会自行离开已停止节点。仅有一次 `revert` 在 7.1 s 内解救了一个 Actor，前提是该 Actor 先前通过 `--mode sync` 挂起且尚未收到新请求。其余情况下，节点宕机期间执行 `revert` 只会让 Actor 停留在 `ACTOR_STATE_REVERTING`，直到节点恢复。而从宕机前创建的标签新建一个 Actor，在创建命令执行 1.2 s 后即可正常响应请求。因此节点丢失后的恢复工作需要由你负责，[第 8.2 节](#s-when-a-dependency-is-down)提供了操作手册。

Substrate 对智能体内部逻辑同样不做任何假设。它不选择模型、不运行工具，也不维护对话历史，这些都归属上层框架。

## 我们的八项核心结论 {#s-what-substrate-does-and-what-it-leaves-to-you-our-eight-positions}

每项结论均来自我们在自有集群上的实际运行。下表相当于本手册的导航图。

**我们实测**了下表中的每一项数据（在两台 x86 服务器虚拟机上完成，除非所在章节另有说明，否则每项运行一次）。最后一列给出了测试机器与采样次数的出处章节。两台虚拟机配置不同，因此不要将不同行之间的数值直接对比。

| 结论 | 背后的数据支撑 | 章节 |
|---|---|---|
| Substrate 不会挂起空闲 Actor | 900 s 内 60 次采样中有 60 次保持 `RUNNING` | [3.3](#s-suspendactor-and-resumeactor), [7.1](#s-kagent-on-substrate) |
| 挂起默认是异步的，快照不会立即持久化 | 在单节点上处于 `PENDING` 状态长达 5 分钟 | [3.4](#s-snapshot-fidelity-and-where-a-snapshot-lives), [3.5](#s-crashed-and-revertactor) |
| Postgres 与 `ate-api-server` 位于每次请求路径上，Kubernetes API Server 不在路径上 | kube-apiserver 宕机期间，Envoy 下 86 s 内 Pod 请求 103/103 全部成功；agentgateway 下 87 s 内 106/106 全部成功 | [1.2](#s-one-request-from-client-to-actor), [8.2](#s-when-a-dependency-is-down) |
| 恢复耗时随 Actor 内存中的有效数据量增长 | 0 MiB 耗时 0.22 s，1000 MiB 随机字节耗时 2.16 s，500 MiB 全零字节耗时 0.23 s | [3.3](#s-suspendactor-and-resumeactor) |
| agentgateway 是 Substrate 的可选数据面，同样校验入站客户端身份 | 空闲内存 38 MB 对比 91 MB | [6.6](#s-the-dataplane-choice), [7.2](#s-agentgateway) |
| 出站策略放行指定主机与端口，但移除规则不会关闭已建立的连接 | 移除规则 20 s 后，已打开的透传连接上仍有第二次请求通过；挂起可在 1.3 至 2.2 s 内切断打开的连接 | 策略见 [6.2](#s-egresspolicy-and-default-deny)，长连接行为见 [6.6](#s-the-dataplane-choice) |
| 崩溃的 Actor 并不总会被标记为崩溃 | 进程退出后在 81 次采样中 81 次保持 `RUNNING` 长达 20 分钟 | [3.5](#s-crashed-and-revertactor) |
| 应使用发行版镜像安装 | 第二台虚拟机（16 vCPU、23 GB）耗时 162 s；第一台虚拟机（24 vCPU、47 GB）在一次失败后从源码构建耗时 266 s（两台机器不同，秒数仅供参考） | [2.1](#s-install-with-ate-setup) |

请将这八项结论视作在自己集群上逐一核验的检查清单。你机器上的秒数会有所不同，但状态流转、报错文本与事件顺序应当一致。

## 官网宣称与我们的实测对比 {#s-what-substrate-does-and-what-it-leaves-to-you-what-the-project-site-says-and-what-we-measured}

项目官网 ate.dev 随发行版同步更新至 1.0 版，我们于 2026-11-12 进行了查阅。其文档页面由与发行版标签相同的源文件构建，内容上未发现差异 {{docs}}。官网首页给出了一些简短陈述，其中部分带有数字却未附加前提条件。下表将每条陈述与我们的实测结果并列对照。

**我们实测**了下表中的每一项结果（在 x86 服务器虚拟机上完成，除非所在章节另有说明，否则每项运行一次）。最后一列指明了测试机器与运行次数。

| 官网表述 | 我们的实测结果 | 章节 |
|---|---|---|
| 空闲智能体会自动挂起 | 未观察到。空闲 Actor 保持 `RUNNING` 达 900 s。架构文档也写明需要由调用方请求挂起。 | [3.3](#s-suspendactor-and-resumeactor), [9.1](#s-an-idle-suspender) |
| Actor 在 `500ms` 内恢复 | 在 gVisor 上从本机节点恢复单个 Actor（或并发 10 个以内、有效数据不超过约 200 MiB）时成立。1,000 MiB 时为 2.16 s；200 MiB 从对象存储恢复为 0.96 s。单节点并发 50 次恢复时中位数为 1.2 至 1.3 s，并发 300 次时为 7.3 至 7.4 s。 | [3.3](#s-suspendactor-and-resumeactor), [4.2](#s-sandbox-classes), [4.5](#s-sizing-a-pool) |
| Actor 可在任意就绪 Worker 上恢复 | 当节点宕机时未观察到。5 次恢复中 5 次仍停留在持有快照的节点上。在 17 次节点停止测试中无一例自行迁离；仅在恰当时机执行 `revert` 于 7.1 s 解救过一个空闲 Actor。执行 node drain 后，3 个已挂起 Actor 中有 3 个成功在另一节点恢复。 | [4.3](#s-placement), [8.2](#s-when-a-dependency-is-down) |
| Kubernetes API 不在请求路径上 | 两种数据面均已确认。kube-apiserver 宕机期间，Envoy 下 86 s 内 Pod 请求 103/103 全部成功，agentgateway 下 87 s 内 106/106 全部成功。 | [8.2](#s-when-a-dependency-is-down) |
| Kubernetes 负责故障恢复 | 适用于节点与 Pod 本身。位于宕机节点上的 Actor 需要人工干预：通过标签重建、适时执行 revert 或等待节点恢复。节点驱逐恢复后始终保持空载，直到我们手动调度迁移 Pod。 | [8.2](#s-when-a-dependency-is-down), [3.5](#s-crashed-and-revertactor) |
| 内存与文件在挂起后保留 | 使用内存保真度（memory fidelity）时确认成立。另两种保真度下，恢复时进程会重新启动。 | [3.4](#s-snapshot-fidelity-and-where-a-snapshot-lives) |
| 未经认证禁止入站访问 | 两种数据面的两个 Actor 端口均已确认。不过 agentgateway 路由器的统计端口无需凭据即可响应 `/metrics`。 | [6.1](#s-the-router-and-ingress) |
| 未经策略放行禁止出站访问 | 已确认。域名解析返回 `NXDOMAIN`，直接访问 IP 会收到连接重置或 403。 | [6.2](#s-egresspolicy-and-default-deny) |
| Actor 自身不持有密钥 | 使用占位符替换方式时确认成立。但若上游服务器在响应中回传请求头，Actor 仍能看到真实密钥。 | [6.5](#s-credential-injection) |
| 每秒 `500+/s` 次挂起与恢复激活 | 在单节点未复现。一台 24 vCPU 单节点在两轮并发 50 至 300 次恢复测试中每秒完成 32 至 39 次恢复。瓶颈不在控制面，据我们观测位于节点上 gVisor 恢复阶段。下一版计划测多节点，目前尚无大集群结论。 | [4.5](#s-sizing-a-pool) |
| 容器运行时密度的 `10×` | 留待下一版验证。目前已测：已挂起 Actor 不占用 Worker，仅占 12.9 MB 节点磁盘；空闲 Worker 占用 16.7 MB 内存。我们尚未对比其他容器运行时。 | [4.5](#s-sizing-a-pool) |
| 支撑数百万级智能体 | 留待下一版多节点测试。目前已测：单节点数据库包含 10,750 行 Actor 记录时体积为 20 MB，单次恢复仍耗时 0.36 s。 | [4.5](#s-sizing-a-pool) |
| 运行间隙会清理 Worker 状态 | 留待下一版验证。安全文档将该项保证标注为正在开发中。 | 暂无对应章节 |
| JWT 可与所有云厂商联邦互通 | 我们解码过一个令牌。联邦互通特性留待下一版验证。 | [5.3](#s-actor-jwts) |

三条表述与我们的实测完全一致；四条仅在官网未说明的前提条件下成立；两条与实际观测不符；一条未能在单节点复现；另有四条留待下一版验证。最需要提前做好架构预案的是那两条不符项：你必须自行发送挂起请求，也必须在节点宕机时主动接管恢复。

## 何时不该选用它 {#s-what-substrate-does-and-what-it-leaves-to-you-when-this-is-the-wrong-tool}

Substrate 适合那些需要保留状态、且绝大多数时间处于空闲的会话。它不适合全天候持续运行的智能体，因为这类 Actor 永远不会释放其占用的 Worker；也不适合需要在沙箱内部直接使用 GPU 的工作负载。[第 7.4 节](#s-when-to-choose-substrate)对比了不同选型方案，[第 8.5 节](#s-limits-at-v1-0-0)列出了 v1.0.0 的全部边界限制。

```takeaways
- 在规划任何容量之前，先统计同时处于活跃状态的会话数量。
- 将 SuspendActor 调用写进你的智能体框架中，或直接选用内置该调用的框架。
- 自行规划并调整 WorkerPool 大小，因为 Substrate 不会自动扩缩容。
- 在 v1.0.0 中把 GPU 模型推理放到 Actor 沙箱之外。
- 在上线依赖前，务必在自己的集群上逐项核验这八条核心结论。
```

Sources: capture/lab/summary/scale-x86.json, capture/lab/summary/bursts-one-node-x86.json, capture/lab/summary/restore-limit-x86.json, capture/lab/summary/node-drain-x86.json, capture/lab/summary/node-loss-x86.json, capture/lab/summary/dependency-loss-agw-x86.json, capture/lab/summary/network-x86.json, capture/lab/P-node-loss/10-a-quiet-revert.tsv, capture/lab/P-node-loss/80-tag-rescue.tsv, capture/lab/Q-network/m-router-ports/agentgateway/11-port-probes-supplement.txt, capture/lab/summary/failures-x86.json, capture/lab/summary/validation-memory-x86.json, capture/lab/V-validation/11-process-exit-long-watch/10-watch.tsv, capture/lab/B-lifecycle/10-trace.tsv, capture/lab/B-lifecycle/13-workers.txt, capture/lab/A-quickstart/60-state.log, capture/lab/I-capacity/01-unplanned-full-pool-503.tsv, capture/lab/summary/parking-x86.json, capture/lab/summary/kagent-turns-x86.json, capture/lab/summary/resume-x86.json, capture/lab/summary/install-steps.json, capture/lab/E-dependency-loss/20-analysis.txt, capture/lab/J-container-death/10-trace.tsv, capture/lab/L-gaps/multinode/70-stop-after-upload.tsv, capture/lab/L-gaps/multinode/90-stop-while-running.tsv, capture/lab/summary/microvm-x86.json; v1.0.0 标签处的 api/ateapi/v1/ateapi.proto、docs/reference/api-guide.md、docs/get-started/quickstart.md、docs/reference/sandbox-classes.md、docs/concepts/architecture.md、docs/get-started/overview.md、docs/security/security.md、docs/guides/benchmarking.md、site/layouts/_shortcodes/home.html 与 README.md；项目官网 ate.dev（2026-11-12 查阅）。
