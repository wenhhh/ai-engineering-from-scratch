# 调度与放置：哪个 Worker 承接 Actor

> `ate-api-server` 在每次恢复时都会重新挑选 Worker：先过滤出候选 Worker，再随机抽取两个，并将 Actor 绑定到负载较低的那一个。

你的 Actor 上午还跑在某个 Worker Pod 上，午饭后就跑到了另一个上面；或者明明 `kubectl ate get workers` 显示还有空闲 CPU，请求却返回 `no worker has room for the actor`。这两种情况源于同一个机制：Substrate 在每次恢复时都会重新放置（place）Actor，而且它遵循的并不是 Kubernetes 调度器的规则。

学完本节后，你可以列出 Worker 必须通过的过滤条件并预测 Actor 会恢复到哪里，也能解释为什么资源池明明没满却会报 `no worker has room`。

本手册中的大多数实验在单节点上完成；而针对本节，我们还搭建了一个包含 1 个控制面节点和 2 个 Worker 节点的集群，并将其中一个 Worker 节点先后停止了四次。其中有一项实测结果与我们读代码做出的预期相反，下文会明确指出是哪一项。

## 两个调度器，各自不同的职责 {#s-placement-two-schedulers-two-jobs}

Kubernetes 只在资源池启动时把 Worker Pod 调度到节点上一次，它根本看不到 Actor 的存在。

Substrate 则负责把 Actor 放置到 Worker 上。它的调度器是 `ate-api-server` 内部的一个函数，在 `ResumeActor` 调用期间执行，读取的是内存和 Postgres 中的 Worker 信息，而不是 Kubernetes API {{code}}。正因如此，在我们的 Kubernetes API server 宕机实验中，调度放置依然能够照常进行，详见[当依赖组件宕机时](#s-when-a-dependency-is-down)。

新建的 Actor 没有关联的 Worker。`CreateActor` 只写入一行状态为 `ACTOR_STATE_SUSPENDED` 的记录，真正的放置要等到第一个请求到来时才会发生；而一次挂起又会再次释放 Worker。

**放置（Placement）：** 在每次恢复时，为单个 Actor 选定一个承接它的 Worker。

## 过滤条件 {#s-placement-the-filters}

```figure
id: fig-4-3
kind: flow
title: ate-api-server 如何为一次恢复挑选 Worker
claim: Worker 必须先通过六项检查才能成为候选者，随后调度器从随机抽取的两个候选者中选出负载较低的一个。
caption: 从左上角开始阅读。每个横条代表 Worker 必须通过的一项检查，玫瑰红色代表无候选者的结果，青绿色代表将 Actor 绑定关系写入 Postgres。源自 v1.0.0 下的 cmd/ateapi/internal/scheduling/scheduling.go。
```

只有同时满足以下全部六个条件的 Worker 才会成为候选者 {{code}}：

1. 已完成注册，且状态为 `WORKER_STATE_ACTIVE`。
2. 其沙箱类与 Actor 准备从中恢复的快照所属的沙箱类一致。
3. 若 Actor 存在节点本地快照，该 Worker 必须位于持有该本地快照的节点上。
4. 若快照包含内存，该 Worker 的运行时必须能够恢复这份内存快照。
5. 所属资源池的标签匹配模板以及 Actor 自身声明的 `workerSelector`。
6. 具备足够空余容量：至少一个空闲 Actor 槽位，以及足以容纳该 Actor 预订量的空闲 CPU 和内存。

如果没有任何 Worker 符合条件，调用会报错 `no worker has room for the actor`。无论最后一个候选 Worker 是被哪一条规则过滤掉的，报错文本都完全相同。因此，这个报错并不总是意味着资源池已满——也可能是仅存有空位的 Worker 沙箱类不对，或者标签不匹配。

当只有一个候选者时，就由这个 Worker 承接 Actor；当有多个候选者时，调度器随机抽取两个，选出负载更轻的那一个。Worker 的负载按它最满的那个维度来衡量：Actor 槽位数、CPU 或内存。

最终绑定是一次 Postgres 事务：锁定该 Worker 对应的记录行、再次校验剩余空间，然后写入分配结果。两个并发争夺最后一个名额的恢复请求不可能同时获胜，落败的一方会换另一个 Worker 重试。

## 我们的实测结果 {#s-placement-what-our-runs-showed}

我们在一个包含两个 Worker 的资源池上创建了四个 Actor，然后依次向每个 Actor 发送一个请求：

```listing
title: 两个 Worker 上的四个 Actor
source: capture/lab/I-capacity/03-actors-when-full.txt
lang: text
note: 节选自表头和前五行，省略了下方处于挂起状态的 Actor。
---
ATESPACE   NAME    TEMPLATE           STATE                   WORKER POD                       WORKER IPS    VERSION   AGE
lab-c      b0-1    lab-c/ballast-0    ACTOR_STATE_RUNNING     lab-c/ballast-65cf95d875-bzgjd   10.244.0.26   43        69s
lab-c      b0-2    lab-c/ballast-0    ACTOR_STATE_RUNNING     lab-c/ballast-65cf95d875-f65dl   10.244.0.27   3         68s
lab-c      b0-3    lab-c/ballast-0    ACTOR_STATE_RUNNING     lab-c/ballast-65cf95d875-bzgjd   10.244.0.26   3         66s
lab-c      b0-4    lab-c/ballast-0    ACTOR_STATE_RUNNING     lab-c/ballast-65cf95d875-f65dl   10.244.0.27   3         65s
lab-c      b0-5    lab-c/ballast-0    ACTOR_STATE_SUSPENDED   <none>                                         1         63s
```

四个 Actor 交替分布在了两个 Pod 上。由于始终只有两个候选者，调度器每次都会比较两者，于是更空的那一个胜出；第五个 Actor 找不到候选者，只能继续保持挂起。

请求排队实验展示了规则的另一面：Actor `p3` 一直在等待空余 Worker，当我们挂起 `p1` 后，`p3` 立刻恢复到了原本由 `p1` 占用的那个 Pod 上 {{run}}。Actor 没有固定的“主 Worker”，它只会去往那一刻正好有空位的地方。

### 跨两个节点放置 {#s-placement-across-two-nodes}

调度器比较的是 Worker，而不是节点。在双 Worker 节点集群上，资源池共有 4 个 Worker，每个节点各 2 个。我们创建了 20 个 Actor，依次向每个发送请求，并让它们全部保持运行：

```listing
title: 20 个 Actor 在两个节点与四个 Worker 上的分布
source: capture/lab/L-gaps/multinode/52-placement-counts.txt
lang: text
---
node multi-worker 10
node multi-worker2 10
worker lab-n/ballast-5d6cf97747-xlw7d 6
worker lab-n/ballast-5d6cf97747-dpjlc 5
worker lab-n/ballast-5d6cf97747-5cmpq 5
worker lab-n/ballast-5d6cf97747-67bkm 4
```

**我们实测**了第二台 x86 服务器客户机（16 vCPU、23 GB）上的这一分布，共测试一轮、20 个运行在 gVisor 上的 Actor。两个节点各分到 10 个 Actor，四个 Worker 分别承接了 6、5、5 和 4 个。通过 CLI 完成一次创建与一次恢复共耗时 0.95 至 1.19 秒，中位数为 1.00 秒。

## 上一次挂起所在的节点 {#s-placement-the-node-of-the-last-suspend}

第 3 条过滤规则最容易让人意外。异步挂起后，快照存放在单台节点的磁盘上，而 Actor 会记住这台节点：

```listing
title: 记住自身节点的 Actor 记录
source: capture/lab/B-lifecycle/22-actor-after-async-suspend.yaml
lang: yaml
note: 节选自 status 中的两行，省略了对象其余部分。
---
  assignedNode: kind-control-plane
  lastAssignedGeneration: 2
```

只要 `assignedNode` 不为空，就只有这台节点上的 Worker 能成为候选者。这么做是为了速度：从本地磁盘恢复可以跳过从对象存储下载的步骤。在我们的实验中，按 `atelet` 的 `--snapshot-detach-delay` 默认值，节点会绑定该 Actor 长达 30 分钟；30 分钟过后该字段清空，任意节点都可以接管它。实测时间线见[快照保真度与快照的存放位置](#s-snapshot-fidelity-and-where-a-snapshot-lives)。

在双 Worker 节点集群上，每次恢复都严格遵守了这条规则。

**我们实测**了第二台 x86 服务器客户机（16 vCPU、23 GB）上的单个 Actor：连续执行 5 次异步挂起，每次之后发一次请求。全部 5 次恢复都落在了原挂起节点上，只是期间会在该节点自己的两个 Worker Pod 之间切换。随后我们对该节点执行了 `kubectl cordon`，紧接着的 2 次恢复依然落在了这台被隔离的节点上，耗时分别为 0.41 秒和 0.29 秒：

```listing
title: 在被 cordon 隔离的节点上发生的两次恢复
source: capture/lab/L-gaps/multinode/60-sticky-cordon.tsv
lang: text
note: 节选自追踪记录中的六行，从执行 cordon 到第二次恢复。
---
2026-11-12T12:02:26.555Z	cordon	multi-worker2
2026-11-12T12:02:26.986Z	resume-call-while-cordoned	200	0.408920	count=8 mb=50 sum=6613 process_age_s=8.2
2026-11-12T12:02:27.433Z	resumed-on	multi-worker2 pod lab-n/ballast-5d6cf97747-xlw7d
2026-11-12T12:02:28.977Z	suspended-sync	ACTOR_STATE_SUSPENDED	multi-worker2	SNAPSHOT_OWNER_ACTOR:SNAPSHOT_STORAGE_STATE_COMPLETED:gen8:multi-worker2
2026-11-12T12:02:29.292Z	resume-call-while-cordoned	200	0.293103	count=9 mb=50 sum=6613 process_age_s=9.0
2026-11-12T12:02:29.727Z	resumed-on	multi-worker2 pod lab-n/ballast-5d6cf97747-xlw7d
```

cordon 是 Kubernetes 用于阻止调度新 Pod 的标记，Substrate 调度器并不读取它，因此 cordon 不会阻止已挂起的 Actor 回到原节点。第 4 行还揭示了另一件事：即使执行了同步挂起、快照已经完成上传，Actor 依然记录着原节点名。

当原节点已满而另一台节点还有空闲 Worker 时，这条规则会带来额外开销。源码会在同一次恢复调用中处理这种局面 {{code}}：`ate-api-server` 会要求原节点上的 `atelet` 上传快照并删除本地副本，然后再去尝试其他节点。

**我们实测**过一次该路径，环境为第二台 x86 服务器客户机（16 vCPU、23 GB），两台 Worker 节点均在线。我们占满了全部 4 个 Worker，此时向一个已挂起的 Actor 发送请求，两次尝试均在 5.05 秒后收到 503，响应体为 `no worker has room for the actor`，同时 `ate-api-server` 日志记录了名为 `DetachFromFullNode` 的步骤。接着我们在另一台没有该快照的节点上释放了一个 Worker，下一个请求便成功在该节点上以 0.61 秒返回 200，且 Actor 计数正常延续。

节点排空（drain）走的是同一条路径：执行 `kubectl drain` 后，原节点上已没有 Worker Pod，但节点上的 `atelet` 仍在运行，于是 3 个已挂起的 Actor 在收到下一条请求时全部顺利恢复到了另一台节点，耗时 0.49 至 1.19 秒。[当依赖组件宕机时](#s-when-a-dependency-is-down)记录了全部五个 drain 测试用例。

## 当节点停机时 {#s-placement-when-the-node-stops}

我们最初阅读源码时，认为拥有持久化快照的 Actor 会忘掉已宕机的节点并自动恢复到另一台节点上——但我们的实测并未出现这种行为。我们先后四次停止了其中一台 Worker 节点，每次让目标 Actor 处于不同的前提状态，而另一台节点上始终保留着两个有空位的活跃 Worker。

```figure
id: fig-4-3b
kind: timeline
title: 节点停机后已挂起 Actor 的状态演变
claim: 在停机节点上，一个拥有已完成快照的已挂起 Actor 在收到首个请求后于 RESUMING 停留了 5 分 33 秒，随后转为 CRASHED。
caption: 自停机命令起从左向右阅读。各条轨道依次为节点状态、API 列出的两个 Worker、Actor u1 的状态以及每个请求的时间条。琥珀色表示中间步骤状态，玫瑰红色表示失败。数据来自 capture/lab/L-gaps/multinode/70-stop-after-upload.tsv、capture/lab/L-gaps/multinode/96-controller-events.log 与 capture/lab/L-gaps/multinode/98-worker-state-rpcs.log。
```

首先看 Substrate 是如何感知节点掉线的。

**我们实测**过第二台 x86 服务器客户机（16 vCPU、23 GB）上的四次停机检测过程：在 4 次停机中，停机节点上的 Worker 在停机命令发出后仍被列为 `WORKER_STATE_ACTIVE` 长达 43 至 51 秒；直到 Kubernetes 将该节点标记为 `NotReady` 时，它们才被标记为 `WORKER_STATE_UNAVAILABLE`。5 分钟后 Kubernetes 驱逐了这些 Worker Pod，Deployment 随即将两个新 Pod 重建在了另一台节点上。

```listing
title: ate-controller 如何得知 Worker 已经下线
source: capture/lab/L-gaps/multinode/96-controller-events.log
lang: json
note: 第一次停机命令发出 43 秒后的一条日志。
---
{"time":"2026-11-12T12:03:19.231654833Z","level":"INFO","msg":"Syncer: marking worker unavailable (pod not Ready)","worker":"090b9723-a53d-4e0c-a139-741942971a78","pod":"lab-n/ballast-5d6cf97747-67bkm"}
```

日志里写的原因是 Pod 处于 not Ready 状态。Substrate 是通过 Kubernetes 间接得知节点死亡的，在我们的实验里没有任何 Substrate 内部机制能更早发现这一点。因此，在那 43 到 51 秒的窗口内，调度器依然可能把新的恢复任务派发给已离线节点上的 Worker。

其次看四次实验中 Actor 各自的遭遇：

| 节点停机时 Actor 所处状态 | 调用方看到的结果 | Actor 状态变化 |
|---|---|---|
| 使用 `--mode sync` 挂起、快照 `COMPLETED`，随后每隔几秒发一次请求 | 先在 10 秒后收到 504（Envoy 停止等待路由器），之后在 5 至 8 秒后收到 503 `actor lab-n/u1 unavailable`；停机命令 5 分 44 秒后立即收到带 `AssignWorker prerequisite not met` 的 503 | 从首个请求开始一直停留在停机节点的 `RESUMING`，之后转为 `CRASHED` |
| 同上，但在停机命令 31 秒后、任何请求到达前先执行 `revert` | `revert` 返回 `SUSPENDED` 且清除节点；但随后第一个请求又把 Actor 绑定回了停机节点的 Worker，先在 10 秒后收到 504（Envoy 超时），之后连续 19 个请求全部收到 503 | 在我们探测的 2.5 分钟内一直停留在停机节点的 `RESUMING` |
| 默认模式挂起、快照 `PENDING`，前 2 分钟持续发请求，之后停发 | 先 504，后 503。首次请求后执行 `revert` 报错：`another operation is in progress for this actor` | 停机命令 10 分 42 秒后仍处于 `RESUMING`（且最后 8 分 43 秒无任何请求）。第二次 `revert` 报错 `not in a revertable state`；0.6 秒后的下一次请求发现 Actor 已变为 `CRASHED`。追踪记录无法判断是哪一步触发了转变 |
| 在节点上处于 `RUNNING` | 连续 150 个请求全部返回 503：`upstream connect error or disconnect/reset before headers`；执行 `revert` 报错：`while calling atelet Terminate` | 在我们探测的 10 分钟内始终保持 `RUNNING`，失败的回退之后变为 `REVERTING` |

```listing
title: 第一次实验：从挂起到崩溃的全过程
source: capture/lab/L-gaps/multinode/70-stop-after-upload.tsv
lang: text
note: 节选自追踪记录中的七行，省略了第二次请求到处于 RESUMING 状态的最后一次请求之间的 40 个请求。
---
2026-11-12T12:02:36.103Z	suspended-sync	ACTOR_STATE_SUSPENDED	multi-worker2	SNAPSHOT_OWNER_ACTOR:SNAPSHOT_STORAGE_STATE_COMPLETED:gen2:multi-worker2
2026-11-12T12:02:36.563Z	node-stop	docker stop multi-worker2
2026-11-12T12:02:46.908Z	node-stopped	multi-worker2
2026-11-12T12:02:57.202Z	probe	504	10.055616		|	ACTOR_STATE_RESUMING	multi-worker2	SNAPSHOT_OWNER_ACTOR:SNAPSHOT_STORAGE_STATE_COMPLETED:gen2:multi-worker2
2026-11-12T12:03:07.214Z	probe	503	7.777073	actor lab-n/u1 unavailable	|	ACTOR_STATE_RESUMING	multi-worker2	SNAPSHOT_OWNER_ACTOR:SNAPSHOT_STORAGE_STATE_COMPLETED:gen2:multi-worker2
…
2026-11-12T12:08:14.892Z	probe	503	5.051588	actor lab-n/u1 unavailable	|	ACTOR_STATE_RESUMING	multi-worker2	SNAPSHOT_OWNER_ACTOR:SNAPSHOT_STORAGE_STATE_COMPLETED:gen2:multi-worker2
2026-11-12T12:08:20.312Z	probe	503	3.190662	actor lab-n/u1 unavailable: AssignWorker prerequisite not met for Actor: lab-n/u1 (got: ACTOR_STATE_CRASHED, want ACTOR_STATE_SUSPENDED)	|	ACTOR_STATE_CRASHED	multi-worker2	SNAPSHOT_OWNER_ACTOR:SNAPSHOT_STORAGE_STATE_COMPLETED:gen2:multi-worker2
```

我们的客户端为这些请求设置了 12 秒超时，因此 10.06 秒时出现的 504 来自数据面——恰好撞上了[第 4.4 节](#s-request-parking)描述的上限，一开始我们还误以为是客户端自己的超时。

**已挂起的 Actor 并没有自动迁往另一台节点。** 这正是与我们读代码预期相反的实测结果。在第一次实验中，快照已经完整保存在对象存储中，另一台节点上也有两个空闲 Worker，但 Actor 依然死死绑在已停机的节点上：从首个请求开始在 `ACTOR_STATE_RESUMING` 滞留了 5 分 33 秒，在停机命令 5 分 44 秒后转为 `ACTOR_STATE_CRASHED`。在我们的任何一次实测中，Substrate v1.0.0 都没有自动把 Actor 迁离死亡节点。

`revert` 在前三次实验的 4 次尝试中也同样没能解救 Actor：在第二次实验中回退得太早，停机节点的 Worker 当时仍被列为活跃，于是下一个请求又选中了它们；在第三次实验中，正在卡住的恢复操作阻塞了两次回退尝试；在第四次实验中，回退需要调用停机节点上的 `atelet`，结果把 Actor 卡在了 `ACTOR_STATE_REVERTING`。

这四次实验留下了一个悬念：如果等到 Worker 被标记为不可用之后再发 `revert`，究竟管不管用？随后的 13 个节点停机测试用例回答了这个问题：管用，但只对特定一类 Actor 成立。

**我们实测**过第二台 x86 服务器客户机（16 vCPU、23 GB）上的每个用例各一次，集群包含两台 Worker 节点、Envoy 数据面与默认定时器。在第一组用例中，一个 Actor 使用 `--mode sync` 挂起，且节点停机后未收到任何请求。停机 45 秒时该节点的 Worker 变为 `WORKER_STATE_UNAVAILABLE`，此时执行一次 `revert` 耗时 7.1 秒成功返回并清除了节点绑定，随后下一个请求在 0.56 秒内顺利在另一台节点上恢复并延续了快照中的计数：

```listing
title: 节点宕机期间唯一一次奏效的回退
source: capture/lab/P-node-loss/10-a-quiet-revert.tsv
lang: text
note: 节选自追踪记录中的四行。各列依次为时间、距停机命令的秒数、事件及详情。省略了回退打印出的 Actor 行。
---
2026-11-12T12:53:34.330Z	t=0.7	node-stopped	multi-worker2
2026-11-12T12:54:18.228Z	t=44.6	workers-of-stopped-node-not-active	      2 WORKER_STATE_ACTIVE       2 WORKER_STATE_UNAVAILABLE 
2026-11-12T12:54:25.821Z	t=52.1	revert	7.1 s | ATESPACE   NAME   TEMPLATE           STATE                   WORKER POD   WORKER IPS   VERSION   AGE lab-n      a1     lab-n/ballast-50   ACTOR_STATE_SUSPENDED   <none>                    8         56s 
2026-11-12T12:54:26.821Z	t=53.1	first-request	200	0.560088	count=4 mb=50 sum=6613 process_age_s=4.9	|	ACTOR_STATE_RUNNING	multi-worker	SNAPSHOT_OWNER_ACTOR:SNAPSHOT_STORAGE_STATE_COMPLETED:gen2:-
```

成立的条件非常苛刻：同样类型的 Actor，如果提前到停机后第 10 秒就回退，就会掉进 `ACTOR_STATE_REVERTING` 并一直卡到节点恢复；只要收过请求并进入了 `ACTOR_STATE_RESUMING`，19 次回退全部被拒；而拥有 `PENDING` 快照的 Actor 和处于 `RUNNING` 状态的 Actor，第一次回退就会卡进 `ACTOR_STATE_REVERTING`。在所有这些失败情况里，回退都会去调用停机节点上的 `atelet`，而那次调用必定失败。

只有一条路径在任何状态下都有效：节点停机前就已经创建好的标签（tag）。在全部 3 次救援测试中，基于标签创建的新 Actor 都在创建命令返回 1.2 秒后于另一台节点上成功响应了首个请求。[第 8.2 节](#s-when-a-dependency-is-down)给出了每种场景的处置手册，[图 8.2d](#fig-8-2d) 则将其浓缩在一页之中。如果没有提前建好标签，就把节点停机当作对停机后收到请求的每个 Actor 的一次故障中断。

在死亡节点上处于 `RUNNING` 状态的 Actor 是最难察觉的情况：在 10 分钟内它的状态完全不会变化，列表里看不出任何异常。[CRASHED 与 RevertActor](#s-crashed-and-revertactor)列出了每种情况对应的报错文本。

节点恢复上线后几秒内就会变为 `Ready`，但在四次恢复中有三次该节点上一个池 Pod 都没有，因为驱逐时新建的 Pod 已经跑到了另一台节点上。Kubernetes 不会自动把它们迁回来，导致恢复后的节点在超过 3 分钟内没有分到任何新 Actor；直到我们手动删掉两个池 Pod 触发重建，首个 Actor 才在节点启动 23 到 35 秒后调度过去。

第二组实验的多次节点恢复验证了同一分界线：当停机时长短于驱逐超时时，原节点保留了它的池 Pod，在 5 次恢复中首个新 Actor 在启动 23 到 45 秒后便调度到了该节点；而当停机时长超过驱逐超时时，7 次恢复中该节点回来后全都没有池 Pod，在 216 到 223 秒的观察期内没有任何新 Actor 调度过去。Substrate 不会对资源池做再均衡。

**我们实测**过两次另一台节点也没有空余容量的情形（同一客户机）：`revert` 成功被接受，随后发出的全部 8 个请求都在 5 秒后收到 `no worker has room for the actor` 的 503，Actor 保持 `ACTOR_STATE_SUSPENDED`。一次实验中我们在释放一个 Worker 1.6 秒后它恢复响应，另一次在扩容资源池 1.7 秒后它恢复响应。[当依赖组件宕机时](#s-when-a-dependency-is-down)记录了这两次实验。

下一版将在第三台节点增加备用 Worker 的场景下复测、补充 microVM 沙箱类的节点丢失实验，并测试节点存活但网络不可达的情况。

## 节点重启之后 {#s-placement-after-a-node-restart}

重启整台节点会同时移除所有 Worker。我们在 x86 服务器客户机的单节点上重启了两次：第一次在 Pod 全部恢复后只发了一个请求；第二次则每 2 至 3 秒尝试一次恢复，并同时列出 Worker 状态。

**我们实测**过一次 x86 服务器客户机（24 vCPU、47 GB、嵌套 KVM）上的第一次恢复过程：8 秒后 Kubernetes API 恢复响应，147 秒后所有 Pod 回到 Running。此时发往已挂起 Actor 的请求却返回了 503 `no worker has room for the actor`，直到约 80 秒后再次发送同一请求才返回 200。

第二次实验解释了原因：

| 距重启命令发出的秒数 | 观测到的现象 |
|---|---|
| 0 至 10 | 重启命令执行。 |
| 10 至 157 | `kubectl ate` 报错 `no ready api pods in ate-system`；Kubernetes 从第 18 秒起报告节点 `Ready`。 |
| 160 | `ate-api-server` 首次恢复响应，此时它将全部 11 个 Worker 都列为 `WORKER_STATE_ACTIVE`；恢复调用报错 `while calling atelet Restore`。 |
| 163 至 171 | 重启前的每个旧 Worker 被标记为 `WORKER_STATE_UNAVAILABLE`；恢复调用因分配给该 Actor 的 Worker `is unavailable` 而失败。 |
| 174 | 首次恢复成功。 |
| 178 至 191 | 各 Worker 陆续恢复为 `WORKER_STATE_ACTIVE`；到第 191 秒时 11 个 Worker 全部就绪。 |

**我们实测**过 x86 服务器客户机（24 vCPU、47 GB、嵌套 KVM）上的这条时间线，包含一次重启与一个已挂起的 Actor，每次轮询发起一次恢复尝试。

背后机制分为三步：当控制面恢复时，它首先沿用重启前的 Worker 列表；接着把这些旧 Worker 逐一标记为不可用；最后各 Worker 通过 `atelet` 重新注册后才变回 Active，流程见[WorkerPool](#s-workerpool)。在第二步和第三步之间的窗口期内，资源池里没有任何合格的候选 Worker。

在这个窗口期内发起的恢复会因缺少可用空间或 Worker 不可用而失败。在本次实验中窗口期持续了 10 至 30 秒——第一次实验之所以看起来更长，只是因为我们等了 80 秒才发起唯一一次重试。

重启恢复中耗时最长的是控制面而不是 Worker：191 秒里有 160 秒花在了等 `ate-api-server` 就绪。

节点重启后请按此预期应对：在 `ate-api-server` 恢复响应前任何调用都会失败，恢复响应后还需再等约 30 秒重试恢复才会成功。不要把“所有 Pod 均为 Running”当作就绪信号——Kubernetes 一开始显示的是重启前的旧状态（第 10 秒时非 Running Pod 为 0，第 18 秒时才变成 21）。

节点重启时原本正在运行的 Actor 会变成 `ACTOR_STATE_CRASHED`，处理方式见[CRASHED 与 RevertActor](#s-crashed-and-revertactor)。整台节点永久停机则是另一回事，如前文表格所示。我们尚未在控制面与 Worker 分别位于不同节点的集群上复测节点重启。

## 用标签引导放置位置 {#s-placement-steer-placement-with-labels}

你手头有两类工具，本质上都是标签 {{docs}}：

- **资源池标签与选择器。** 在 WorkerPool 对象上打标签，然后在模板中用 `workerSelector.matchLabels` 匹配它。Actor 也可以追加自己的选择器，两者必须同时满足。
- **资源池的节点调度规则。** 资源池上的 `spec.template.nodeSelector`、`tolerations` 和 `nodeAffinity` 决定了 Worker Pod 落在哪些节点上。它们作用于 Kubernetes 层面，在任何 Actor 存在之前就已经生效。

Substrate 没有办法把某个 Actor 固定到某个特定 Worker 上，也不支持 Actor 之间的优先级。一个模板虽然可以同时匹配 CPU 型号不同的多个资源池，但这么做并不可取——来自一种 CPU 型号的内存快照未必能恢复到另一种型号上。

```takeaways
- 把 no worker has room 解读为“无合格候选者”，随后依次排查沙箱类、节点、标签与剩余空间。
- 预期一个 Actor 在每次恢复后可能会运行在不同的 Worker 上。
- 在每台节点上都留出空闲 Worker，因为已挂起的 Actor 只会恢复到它上一次所在的节点。
- 不要指望 cordon 或同步挂起会把已挂起的 Actor 迁离当前节点。
- 将节点停机视为停机后收到请求的每一个 Actor 的故障中断。
- 仅在 Worker 已经显示为 WORKER_STATE_UNAVAILABLE 后，才对未收过请求的 sync 挂起 Actor 执行回退。
- 为不能丢失的重要 Actor 提前创建标签，需要救援时用 create actor --tag 拉起新实例。
- 被排空（drain）的节点会在已挂起 Actor 下一次收到请求时释放它们。
- 节点重启后，先等 ate-api-server 恢复响应，再持续重试恢复约 30 秒。
```

Sources: 见 capture/lab/summary/full-node-x86.json、capture/lab/summary/node-drain-x86.json、capture/lab/T-drain-store/70-f3-survivor-full-no-revert-request-only.tsv、capture/lab/T-drain-store/78-control-plane-events.log、capture/lab/I-capacity/03-actors-when-full.txt、capture/lab/I-capacity/14-workers-full.txt、capture/lab/I-capacity/15-actors-after.txt、capture/lab/B-lifecycle/22-actor-after-async-suspend.yaml、capture/lab/A-quickstart/60-state.log、capture/lab/D-durability/10-watch-part2.tsv、capture/lab/D-durability/40-node-reboot.tsv、capture/lab/D-durability/46-after-reboot-followup.txt、capture/lab/summary/timers-x86.json、capture/lab/summary/failures-x86.json、capture/lab/L-gaps/multinode/50-placement.tsv、capture/lab/L-gaps/multinode/52-placement-counts.txt、capture/lab/L-gaps/multinode/60-sticky-cordon.tsv、capture/lab/L-gaps/multinode/70-stop-after-upload.tsv、capture/lab/L-gaps/multinode/71-workers.txt、capture/lab/L-gaps/multinode/75-stop-after-upload-revert.tsv、capture/lab/L-gaps/multinode/80-stop-before-upload.tsv、capture/lab/L-gaps/multinode/90-stop-while-running.tsv、capture/lab/L-gaps/multinode/85-node-return.tsv、capture/lab/L-gaps/multinode/96-controller-events.log、capture/lab/L-gaps/multinode/97-k8s-node-events.txt、capture/lab/L-gaps/multinode/98-worker-state-rpcs.log、capture/lab/L-gaps/restart/10-poll.tsv、capture/lab/L-gaps/restart/11-workers-each-poll.txt、capture/lab/L-gaps/restart/23-ateapi.log、capture/lab/P-node-loss/10-a-quiet-revert.tsv、capture/lab/P-node-loss/74-second-revert.tsv、capture/lab/P-node-loss/20-b60-requests-revert-loop.tsv、capture/lab/P-node-loss/50-c-pending-snapshot.tsv、capture/lab/P-node-loss/60-d-running.tsv、capture/lab/P-node-loss/80-tag-rescue.tsv、capture/lab/P-node-loss/85-tag-rescue-running-and-pending.tsv、capture/lab/summary/node-loss-x86.json；v1.0.0 下的 cmd/ateapi/internal/scheduling/scheduling.go、cmd/ateapi/internal/controlapi/workflow_resume.go、cmd/ateapi/internal/controlapi/workflow_resume_detach.go、cmd/ateapi/internal/store/atepg/worker_assignment.go、cmd/atelet/main.go；以及 v1.0.0 下的 docs/reference/api-guide.md 与 docs/reference/sandbox-classes.md。
