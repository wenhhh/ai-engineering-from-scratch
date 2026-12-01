# 何时选择 Substrate

> 当你有大量绝大多数时间处于空闲、无需 GPU 且必须保留状态的 CPU agent，并且你有能力自行运维 Postgres 与发送挂起调用时，才选择 Substrate。

你每天运行 400 个 agent 会话，每个会话独占一个 Pod。其中大部分 Pod 都在等待用户输入，你的节点账单随会话数水涨船高，于是有人问引入 Agent Substrate 能否把成本砍下来。真实答案取决于关于你的 agent 与团队的五项事实。

读完本节后，你可以在 Substrate、单 agent 单 Pod、单会话单沙箱以及托管沙箱之间做出取舍，也能列出采用 Substrate 所需付出的各项代价及背后的数据依据。

首先说明本节的一个边界：我们实机运行了 Substrate 与 kagent，但未实机运行其余替代方案，因此其余方案的行为描述均来自各自文档，我们也不为其提供实测耗时。

## Substrate 为你提供什么 {#s-when-to-choose-substrate-what-substrate-gives-you}

**在少数几个 worker Pod 上承载大量有状态 actor。**挂起的 actor 不占用任何 worker CPU 与内存，只占其快照的字节空间。在我们的 kagent 运行中，单个 worker Pod 支撑了整个集群的全部 Session，并能同时运行 16 个 actor。

**快照与恢复。**actor 可以在空闲期间保留内存或文件状态，空闲结束后的第一条请求会自动唤醒并恢复它。调用客户端无需为此编写特殊代码，只是那条请求要多等一会儿。

**按 actor 隔离的出站策略与凭据注入。**每个 actor 拥有独立的允许主机列表。网关把 API 密钥写入出站请求，密钥从不进入沙箱内部。常规的“单 agent 单 Pod + NetworkPolicy + 挂载 Secret”方案无法同时满足这两点。

**请求路径不经过 Kubernetes API。**即使 kube-apiserver 宕机 86 s，发往运行中 actor 的每一次请求仍然全部正常返回。

## Substrate 要你付出什么代价 {#s-when-to-choose-substrate-what-substrate-costs-you}

**Postgres 与 `ate-api-server` 位于每条请求路径上。**只要其中任意一个宕机，发往 actor 的请求就会失败——即使是已经在运行中的 actor 也不例外。[当依赖组件宕机时](#s-when-a-dependency-is-down) 展示了完整时间线。

**我们实测**了在 x86 服务器客户机（16 vCPU、23 GB）上每秒发送 1 次请求时的影响：Postgres 宕机 61 s 期间，发往运行中 actor 的请求从第 1 秒起就开始失败；`ate-api-server` 宕机 60 s 期间，请求从第 6 秒起开始失败。

**挂起与扩缩容由你负责。**在我们的运行中，Substrate 从未自动挂起过任何空闲 actor——在 900 s 等待期间的每次采样都显示 `ACTOR_STATE_RUNNING`。你必须自己运行程序去调用 `SuspendActor`，也必须自己负责在池满时扩容 worker。当池满时，一条请求在等待 5.06 s 后收到了 503。

**恢复时间随内存大小增长。**官方宣传的“小于 500 ms”没有注明 actor 内存大小。在我们的测试机上，这个数字只在约 200 MiB 以内成立。

**我们实测**了 x86 服务器客户机（24 vCPU、47 GB）上恢复耗时与 actor 占用内存的关系：从节点本地副本恢复时，10 次恢复的中位数在 0 MiB 时为 0.22 s，在 200 MiB 时为 0.47 s，而在 1000 MiB 时达到 2.16 s；从对象存储恢复时，5 次恢复的中位数在 200 MiB 时为 0.96 s，在 1000 MiB 时达到 4.68 s。

**快照不会立即安全落盘。**默认异步挂起后，快照会在单台节点上停留 5 分钟才上传。一旦丢失那份节点副本，actor 就会变成 `ACTOR_STATE_CRASHED`，必须手动回退；自上一次已上传快照之后的全部工作都会丢失。

**节点故障恢复由你负责。**Substrate 不会自动把 actor 从停机节点迁走，也不会在节点恢复后把 Pool Pod 迁回。这必须依靠你的运维手册处理，而在故障期间执行错误的命令会让情况雪上加霜。

**我们实测**了第二台 x86 服务器客户机（16 vCPU、23 GB）上双工作节点集群中的 13 种节点停机场景（每种场景一次）：没有任何 actor 自己离开停机节点；使用停机前已创建的标签新建 actor，在 3 次救援尝试中全部于 1.2 s 后就服务了第一条请求；`revert` 仅在一种情况下在 7.1 s 内释放了静默 actor，在其余所有场景中 `revert` 都会让 actor 卡在 `ACTOR_STATE_REVERTING`；当停机超过 6 分钟后，节点恢复上线时 7 次中有 7 次都没有 Pool Pod 自动调度回来。[当依赖组件宕机时](#s-when-a-dependency-is-down) 提供了完整运维手册。

单 agent 单 Pod 不会以同样形式产生这类代价：使用 Deployment 或 StatefulSet 时，Kubernetes 会自动在另一台节点拉起新 Pod，代价是旧 Pod 内存中的状态随之丢失。而使用 Substrate，只要你提前打过标签或使用同步挂起，且操作员严格按手册执行，状态就能活下来。

**无 GPU。**在 v1.0.0 中，actor 无法使用 GPU。

**特权 worker。**我们 kagent 安装中的 worker Pod 以 root 身份运行，并带有 `SYS_ADMIN` 与 `NET_ADMIN` capabilities。开启严格 Pod 安全策略的命名空间会拒绝这类 Pod。

## 决策树 {#s-when-to-choose-substrate-the-decision}

```figure
id: fig-7-4
kind: decision
title: 决定 Substrate 是否合适的五个问题
claim: 只有当五个问题全部回答“是”时才适合 Substrate；任何一个“否”都会指向一个更简单的替代方案。
caption: 自上而下阅读。每个问题下方的一行是支撑它的事实或实测数据。回答“否”会沿右侧分支跳出至更简单的选择，五个“是”最终指向 Agent Substrate。数据来自 capture/lab/summary/resume-x86.json、capture/lab/summary/dependency-loss-x86.json、capture/lab/summary/failures-x86.json、capture/lab/summary/kagent-turns-x86.json 以及各替代方案的官方文档。
```

1. **agent 是否只使用 CPU？**如果它需要 GPU，Substrate 跑不了。
2. **agent 是否绝大多数时间处于空闲？**整天忙碌的 actor 会一直占满 worker 容量，省不下任何资源。
3. **状态是否必须跨空闲期保留？**如果每次会话都可以从干净状态启动，就不需要快照。
4. **你能运维 Postgres 吗？**这个问题同时意味着还要运维对象存储、控制面以及带特权的 DaemonSet。
5. **是否有程序负责调用 `SuspendActor`？**没有调用方，所有 actor 都会一直运行到池满为止。

## 更简单的替代方案 {#s-when-to-choose-substrate-the-simpler-choices}

| 维度 | Substrate | 单 agent 单 Pod | 单会话单沙箱 | 托管沙箱服务 |
|---|---|---|---|---|
| 空闲 agent 的开销 | 仅快照占用的字节 | Pod 占用的 CPU 与内存 | 删除 Pod 后为零 | 服务定价 |
| 跨空闲期的状态 | 内存或文件 | Pod 存活期间保留一切 | 卷上的文件 | 由服务决定 |
| 空闲后的首条请求 | 一次恢复 | 无额外延迟 | 启动一个 Pod | 由服务决定 |
| 请求路径上的依赖 | Postgres 与 `ate-api-server` | 无额外组件 | 无额外组件 | 托管服务本身 |
| 由谁挂起 | 你或驱动框架 | 无人挂起 | 你或控制器 | 托管服务 |
| 凭据管理 | 由出站网关注入 | 挂载在 Pod 内 | 挂载在 Pod 内 | 由服务决定 |
| GPU | 不支持 | 支持 | 支持 | 由服务决定 |

**单 agent 单普通 Pod** 适合全天候工作或需要 GPU 的 agent，也适合需要完整 Pod 规约（带 sidecar）的场景。小规模集群是第三种情况——我们的 kind 安装在创建第一个 actor 前就已经跑了大约二十多个 Pod，几十个 agent 根本赚不回控制面的成本。

**无快照的单会话单沙箱**适合只把状态存在文件里或沙箱外部的短会话。开源项目 `kubernetes-sigs/agent-sandbox` 做的就是这件事：它通过 Kubernetes 资源为每个沙箱创建一个 Pod，并维护一个预热 Pod 池；暂停时删除 Pod 而保留磁盘，因此进程内存会丢失。它可以运行 GPU Pod 与完整 Pod 规约，这两点 Substrate 都不支持。

**托管沙箱**适合只想要 API、不想自己维护集群的团队。你交出了控制面控制权，但也免去了运维 Postgres 的负担。Google 于 2026-10-22 宣布了同类服务 Agent Compute Engine，截至 2026-11-12 尚未开放使用。

还有两个开源项目与 Substrate 并行存在，但并不替代它。NVIDIA OpenShell 通过内核控制与出站策略检查来约束单个 agent 能触碰的资源，其 README 未描述内存快照。kagent 是构建在 Substrate 之上的驱动框架，[Substrate 上的 kagent 1.0](#s-kagent-on-substrate) 展示了它补充的能力。项目网站还提到了第二个基于 Substrate 构建的系统——Google 的 Agent Executor：它把每个任务跑成一个 actor，但不会替你发挂起调用；我们在 Substrate v1.0.0 上无模型地运行了它的某个提交，见 [Substrate 上的 Agent Executor](#s-agent-executor)。

## 各场景下的选型建议 {#s-when-to-choose-substrate-our-recommendation-for-each-situation}

| 你的场景 | 推荐方案 | 理由 |
|---|---|---|
| 数百个仅用 CPU 的对话或编程 agent，一天中大多空闲 | Substrate 搭配 kagent 等驱动框架 | 在我们的运行中，1 个 worker 就撑起了全部 Session；每轮只需约 0.5 s 的恢复与挂起开销。 |
| 同类 agent，但还没有现成驱动框架 | 先写好挂起调用方，再用 Substrate | 系统绝不会替你挂起空闲 actor。 |
| 持有 1 GiB 内存且空闲后必须在 1 s 内响应的 agent | 普通 Pod，或仅文件快照 | 1000 MiB 内存从节点恢复耗时 2.16 s，从对象存储恢复耗时 4.68 s。 |
| 需要 GPU 的 agent | 单 agent 单 Pod | Substrate v1.0.0 不支持 GPU。 |
| 少于几十个 agent | 单 agent 单 Pod | 控制面本身的开销比整支车队还大。 |
| 无需保留状态的短代码执行会话 | 单会话单沙箱 | 不需要快照，也就不需要对象存储。 |
| 没有团队能够运维 Postgres 与控制面 | 托管沙箱服务 | 这两个组件位于每条请求路径上。 |
| 需要按模型或按工具制定规则 | Substrate 加第二层网关 | 出站策略只管到主机、端口与单个请求头。见 [agentgateway 与 Substrate](#s-agentgateway)。 |
| 绝对不能丢失最近 5 分钟状态 | 使用同步挂起的 Substrate | 默认挂起稍后才上传。同步挂起只保证快照持久落盘，不提供更多保证。见 [SuspendActor 与 ResumeActor](#s-suspendactor-and-resumeactor)。 |

最后一行解决的是数据持久性，而非高可用。同步挂起能在调用返回前把快照放进对象存储，但它不能在节点宕机或封锁（cordon）后让 actor 自动可用；它也只保护截至那次挂起时的状态，下一次恢复之后产生的新工作在下次同步挂起前依然暴露在风险中，因此请按你的容忍丢失窗口来决定挂起频率。

**我们实测**了第二台 x86 服务器客户机（16 vCPU、23 GB）上双工作节点集群中的这一情况（每种情况各测一次）：用 `--mode sync` 挂起的 actor 依然绑定在原节点上，即使节点被封锁（cordon），它依然恢复在原节点；当该节点停机时，发往它的请求失败，且 actor 在停机命令 5 分 44 s 后变为 `ACTOR_STATE_CRASHED`——尽管整个过程中另一台节点一直有空闲 worker。

节点排空（drain）是唯一的例外：执行 `kubectl drain` 后，3 个已挂起 actor 中有 3 个在下一次请求时成功恢复到了另一台节点，而 2 个运行中的 actor 则全部崩溃。[调度放置](#s-placement) 详细分析了这些情况，[当依赖组件宕机时](#s-when-a-dependency-is-down) 给出了每种情况下的运维操作步骤。

跑完这些实验后，我们的总体评价是：对于小型、空闲、仅用 CPU 的 actor，Substrate v1.0.0 确实兑现了它的承诺；搭配 kagent 时，你甚至无需自己编写挂起代码。但它本质上是第二套自带数据库的控制面——只有当你通过休眠释放出来的空闲算力价值高于运维这套控制面的成本时，才值得引入它。

```takeaways
- 在对比成本前，先统计你的空闲 agent 数量及它们的内存占用。
- 当 agent 需要 GPU 或全天忙碌时，选择单 agent 单 Pod。
- 在安装 Substrate 之前，先明确由谁负责调用 SuspendActor。
- 在你真实 agent 的内存规模下实测恢复耗时。
- 落实由谁来运维 Postgres，因为每条请求都依赖它。
- 用同步挂起确保快照持久，同时为节点失联制定好运维处置预案。
- 把节点故障运维手册以及为重要 actor 打标签的流程算作采用 Substrate 的成本之一。
```

Sources: capture/lab/summary/node-drain-x86.json, capture/lab/summary/node-loss-x86.json, capture/lab/P-node-loss/10-a-quiet-revert.tsv, capture/lab/P-node-loss/80-tag-rescue.tsv, capture/lab/summary/resume-x86.json, capture/lab/summary/dependency-loss-x86.json, capture/lab/summary/failures-x86.json, capture/lab/summary/parking-x86.json, capture/lab/summary/kagent-turns-x86.json, capture/lab/summary/timers-x86.json, capture/lab/B-lifecycle/10-trace.tsv, capture/lab/D-durability/30-local-loss.tsv, capture/lab/E-dependency-loss/20-analysis.txt, capture/lab/I-capacity/01-unplanned-full-pool-503.tsv, capture/lab/A-quickstart/60-state.log, capture/lab/K-kagent/inventory/worker-pod-spec.json, capture/lab/K-kagent/parallel/workers-during.txt, capture/lab/L-gaps/multinode/60-sticky-cordon.tsv, capture/lab/L-gaps/multinode/70-stop-after-upload.tsv; Agent Substrate v1.0.0 文档 (architecture, API guide); Google Cloud 文档 "Plan an architecture for AI agent workloads on GKE", 读取于 2026-11-12; kubernetes-sigs/agent-sandbox v1.0.10 README 与路线图; NVIDIA OpenShell v0.1.8 README; 2026-10-22 与 2026-10-23 关于 Agent Compute Engine 的 Google Cloud 博客.
