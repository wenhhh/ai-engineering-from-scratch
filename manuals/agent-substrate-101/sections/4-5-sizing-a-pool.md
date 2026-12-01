# 规划资源池规模

> 你声明的资源上限决定了同一时刻能运行多少个 Actor，而磁盘空间决定了你能保留多少个已挂起的 Actor。

有人问你集群一共能承载多少个智能体。这个问题有两个截然不同的答案，彼此相差几个数量级：一个是同一瞬间正在运行的 Actor 数量，另一个是已经存在、正处于挂起等待状态的 Actor 数量。

学完本节后，你可以为资源池算出这两个数字、确定 Worker 的资源上限，并说出哪种资源会最先耗尽。

## 运行中的 Actor：按声明上限做算术 {#s-sizing-a-pool-running-actors-the-arithmetic-of-declared-limits}

Worker 会上报自己的可用容量，而每个运行中的 Actor 都会从中预订一部分——[WorkerPool](#s-workerpool) 已经展示过容量的来源。预订量等于 ActorTemplate 声明的上限，再加上沙箱运行时上报的一笔内存额外开销 {{code}}。调度器从不看 Actor 实际消耗了多少资源。

单个 Worker 能同时运行的 Actor 数量取决于以下三者中的最小值：

- Worker 的 CPU limit 除以 Actor 的 CPU limit
- Worker 的内存 limit 减去 64 MiB，再除以 Actor 的内存预订量
- 1,000，即 `--max-actors` 的默认值

```figure
id: fig-4-5
kind: comparison
title: 每个 Worker 上运行的 Actor 数量取决于 Worker 上报的 CPU 容量
claim: 两个带有 2 CPU limit 的 Worker 共运行了 4 个单核 Actor，而一个未设 limits 的 Worker 在 16 vCPU 节点上同时运行了 16 个。
caption: 每个绿色方块代表一个声明了 1 CPU 的运行中 Actor，玫瑰红方块代表未找到空位的 Actor，琥珀色方块代表排队等待的交互轮次。两列对应两台不同的测试机器。数据来自 capture/lab/I-capacity/02-workers-when-full.txt 与 capture/lab/K-kagent/parallel/workers-during.txt。
```

**我们实测**过左侧一列，环境为 x86 服务器客户机（24 vCPU、47 GB、嵌套 KVM）。资源池有 2 个 Worker，每个 limit 为 2 CPU、3 GiB；每个 Actor 声明 1 CPU、256 MiB。结果共运行了 4 个 Actor，每个 Worker 各 2 个；需要启动第 5 个运行中 Actor 的 8 次请求全部返回了 503。卡住容量的是 CPU：每个 Worker 的 3008Mi 内存中其实只预订了 512Mi。

**我们实测**过右侧一列，环境为第二台 x86 服务器客户机（16 vCPU、31 GB）上的 kagent 实验。kagent 资源池未设任何 limits，而每个 Actor 声明 1 CPU 和 1 GiB。我们同时发起了 24 轮交互（单次运行）：Worker 达到了 16 个运行中 Actor、占满 16000 / 16000 millicores，其余 8 轮进入等待，最终全部 24 轮在 4.3 至 7.8 秒内完成；而当同时发起 8 轮时，全部 8 轮在 2.5 至 3.6 秒内完成。

[第 7.1 节中的并行轮次图](#fig-7-1c)展示了这两次运行中每一轮的耗时。

右边这个结果看似“白赚了免费容量”，实则恰恰相反：那个 Worker 把整台节点的所有 CPU 都许诺给了 Actor，而控制面也跑在同一台节点上。如[WorkerPool](#s-workerpool)所述，务必设置 limits。

模板的 CPU 数值不仅用于调度记账，Worker 还会把它作为 CPU 配额写入沙箱 {{code}}，而这道配额是硬上限。

**我们实测**过第二台 x86 服务器客户机（16 vCPU、23 GB）上四种限制下的固定计算任务，八行配置各跑 3 次。无论是 1 线程还是 4 线程，在 250、500 和 1000 millicores 下 Actor 分别消耗了 0.25、0.50 和 1.01 颗宿主机核心；在 2000 millicores 下，1 线程使用了 1.12 颗核，4 线程使用了 1.96 至 2.01 颗核。在 250 millicores 下任务耗时 27.1 至 27.6 秒，而在 1000 millicores 下耗时 4.9 至 5.4 秒。

[WorkerPool](#s-workerpool) 给出了完整的表格与图表。

因此，虽然把单个 Actor 的 CPU 上限调小能在 Worker 上塞进更多 Actor，但每个 Actor 真正干活时也会相应变慢。请按单轮计算实际需要的 CPU 来设定该值，而不是按平均值；并且由于 Actor 在任意上限下都会看到 2 颗 CPU，请自行在模板中配置合适的线程数。多个繁忙 Actor 同时共享一个 Worker 的实测留待下一版补充。

在资源池容量范围之内的突发恢复成本很低。

**我们实测**过 x86 服务器客户机（24 vCPU、47 GB、嵌套 KVM）上同时发起 16 个恢复的情况（5 轮共 80 次请求）：中位数耗时 0.37 秒，对比单个独立恢复的 0.23 秒，全部 80 次请求均返回 200。图表见[请求停泊](#s-request-parking)。

已经死亡的 Actor 依然算作运行中。进程退出的 Actor 会一直停留在 `ACTOR_STATE_RUNNING` 并继续占着资源预订：两个这样的 Actor 在我们 20 分钟的观察期间各自占用了 Worker 的 1,000 millicores，导致随后针对容量为 16 的资源池发起 32 并发恢复时只剩 14 个空位。如何发现并释放它们见[CRASHED 与 RevertActor](#s-crashed-and-revertactor)。

另有两份他人提交的实测报告有助于你确定 Actor 的 CPU 上限，我们未复测其中任何一项：

一位贡献者在 issue 3441 中测量了已被完全订满的 Worker 上的真实 CPU 使用量 {{issue #3441}}：7 个各声明 1 CPU 的 Actor 合计的中位数 CPU 占用仅在 0.55 到 0.8 颗核之间。由于 Substrate v1.0.0 不支持超卖（overcommit），把上限设得过于宽裕会白白浪费掉 Worker 的大部分算力。

另一位用户在 issue 3431 中于 v1.0.0 候选版上测量了恢复耗时与 Actor CPU 上限的关系 {{issue #3431}}：50 millicores 时中位数为 0.46 秒，100 millicores 时为 0.23 秒，250 millicores 及以上约稳定在 0.15 秒。将上限压到 250 millicores 以下虽然省了容量，却会拖慢恢复时间。

## 已挂起的 Actor：三个位置上的磁盘占用 {#s-sizing-a-pool-suspended-actors-disk-in-three-places}

已挂起的 Actor 不在 Worker 上预订任何容量，因此你能保留的挂起 Actor 数量远超运行中 Actor——每个挂起 Actor 消耗的是磁盘空间。

[第 3.4 节中的占用柱状图](#fig-3-4c)以柱形图形式展示了这些体积。

**我们实测**过 x86 服务器客户机（24 vCPU、47 GB、嵌套 KVM）上 25 个已挂起 Actor 的磁盘占用（单次采样）。这些 Actor 合计持有 8,750 MiB 内存；节点上存放了 8,801 MiB 快照，对象存储中存放了 10,824 MiB。将它们全部删除后，节点上残留 1 MiB 快照，对象存储中保留 2,064 MiB，而节点上始终留有一份 1,765 MiB 的缓存。

从这些数字可以得出三条规律：

- **内存快照大小等于持有数据的内存大小。** 持有 200 MiB 随机字节的 Actor 生成了 201.9 MiB 快照（随机字节是最坏情况）；同样持有 200 MiB 但全为零字节时快照只有 4.0 MiB，半零半随机时为 103.8 MiB。在 microVM 类下快照还包含整台客户机，会再大出 59 至 70 MiB，见[沙箱类](#s-sandbox-classes)。
- **在 30 分钟内需要付双份空间。** 按默认定时器，挂起后节点会保留本地副本 30 分钟，而 5 分钟后对象存储就会生成第二份副本，时间线见[快照保真度与快照的存放位置](#s-snapshot-fidelity-and-where-a-snapshot-lives)。
- **黄金快照会一直保留。** 删掉所有 Actor 后剩下的 2,064 MiB 属于那五个模板——删除 Actor 并不会释放模板的空间。

因此，单台节点所需的快照磁盘空间，等于 30 分钟内发生的挂起次数乘以单次快照大小。如果一台节点每半小时挂起 200 个各占 200 MiB 的 Actor，仅快照就需要 40 GiB。快照目录是节点宿主机上的路径，Kubernetes 不会把它计入任何 Pod 的磁盘限额。

在跨越多个节点的资源池中，必须按每台节点独立核算空间：按默认定时器，已挂起的 Actor 在 30 分钟内只会恢复到它上一次挂起所在的节点。在我们的双 Worker 节点实验中，没有一个 Actor 会从停机节点自动迁走；当节点恢复上线后，Kubernetes 也把新建的 Worker Pod 留在了另一台节点上，详见[调度与放置](#s-placement)。

## 同一时刻的大量恢复 {#s-sizing-a-pool-many-resumes-at-one-time}

哪怕资源池里有大把空闲 Worker，单节点同时启动 Actor 的速率也有天花板。我们向单台节点发送了不同规模的突发恢复并记录了每个请求的耗时，[图 4.5b](#fig-4-5b) 展示了两轮实验的每一次请求。

```figure
id: fig-4-5b
kind: chart
title: 单节点上同一时刻的并发恢复表现
claim: 从 50 到 300 并发恢复，单台节点每秒完成 32 至 39 次恢复，因此等待时间随突发规模线性增长。
caption: 左图中每条折线代表一次突发测试，请求按从最先响应到最后响应的顺序排列（每条折线抽样 31 个点，横轴规模非等比例）。右图展示各次突发的恢复速率与突发规模的关系，虚线为项目官网宣称的 0.5 秒基线。第二轮实验中有 4 个请求在 90 秒内未返回，未绘制在图中。数据来自 capture/lab/summary/scale-x86.json 与 capture/lab/summary/bursts-one-node-x86.json。
```

**我们实测**过 x86 服务器客户机（24 vCPU、47 GB、嵌套 KVM）上的第一轮实验：单节点 kind 集群，200 个 gVisor Worker 的资源池，Actor 为限额 128 MiB 的 Python 计数器，且每个 Actor 在节点上都有自己的本地快照。测试由 Pod 内的单个客户端进程通过 1 到 2 条 HTTP/2 连接向路由器发送突发流量，每种并发规模运行三轮，全部 933 个请求均返回 200：

| 瞬时并发恢复数 | 每轮突发中位数 | 最慢请求 | 每秒完成恢复数 |
|---|---|---|---|
| 1（连续 30 次） | 0.36 s（0.33 至 0.40） | 0.40 s | 非突发 |
| 10 | 0.38 至 0.40 s | 0.43 s | 23 至 24 |
| 50 | 1.16 至 1.34 s | 1.38 s | 36 至 38 |
| 100 | 2.21 至 2.26 s | 2.73 s | 36 至 39 |
| 150 | 3.16 至 3.42 s | 4.14 s | 36 至 38 |

恢复速率在大约每秒 37 次后就不再上升。超过这个阈值，更大的突发只会让队尾等得更久——规模翻倍，耗时也翻倍。从黄金快照首次启动新 Actor 的速率也一样：分三波启动 150 个新 Actor 时，速率为每秒 34 至 38 个。

**我们实测**过同一台客户机上的第二轮实验，换用了配置 700 Pod 上限的新 kind 节点。资源池从 50 个 Worker 以每次 50 个的步长扩到 300 个，每步都在 17 至 21 秒内就绪；每一步之后 Kubernetes API 响应 `/readyz` 的中位数都稳定在 105 至 108 ms，说明 300 个 Worker 并没有拖慢它。Actor 仍为同一计数器，每个请求各自建立独立连接。在 20 次单次恢复中，中位数耗时为 0.35 秒：

| 瞬时并发恢复数 | 突发轮次 | 每轮突发中位数 | 95 分位耗时 | 每秒完成恢复数 |
|---|---|---|---|---|
| 150 | 3 | 3.15 至 3.55 s | 3.83 至 4.09 s | 35 至 39 |
| 200 | 2 | 4.33 与 4.55 s | 5.42 与 5.61 s | 35 与 36 |
| 300 | 2 | 7.29 与 7.42 s | 9.10 与 9.17 s | 32 与 32 |

在这些突发测试中，1,450 个请求有 1,448 个返回了 200，另外 2 个在 90 秒内未返回；速率按直到最慢成功响应为止完成的数量计算。分两批每批 150 个首次启动 300 个新 Actor 的速率为每秒 30 和 34 个。也就是说，从 50 到 300 并发，恢复速率稳定在每秒 32 至 39 次，在 300 并发时略有下降。

## 是什么卡住了这个速率 {#s-sizing-a-pool-what-sets-that-rate}

[图 4.5c](#fig-4-5c) 展示了 Worker 内部的恢复阶段——整个恢复流程中最耗时的环节。

```figure
id: fig-4-5c
kind: chart
title: 单个 Actor 在 Worker 内部的恢复耗时：单独执行与突发并发对比
claim: 突发期间大约有 100 个恢复同时在运行，而每一个的耗时变成了单独恢复时的大约十倍。
caption: 第一列为依次单独发送的 20 次恢复（每个圆点代表一次）。其余各列分别对应 134 至 150 并发恢复的突发测试，以箱线图展示 Worker 内部恢复耗时。箱线图上方的数字为同一时刻正在进行的恢复数的中位数。200 和 300 并发的突发数据未记入该日志。数据来自 capture/lab/summary/restore-limit-x86.json。
```

**我们实测**了第二轮实验中的这一数据，来自 `atelet` 的恢复日志以及每秒采样的各进程 CPU 占用。单独执行时，20 次恢复在 Worker 内部的中位数耗时只有 0.27 秒；而在 8 次突发中，同一时刻在途恢复数的中位数高达 75 至 116 个，结果每一个在 Worker 内部的中位数耗时拉长到了 2.1 至 2.9 秒，而每次突发每秒完成 35 至 41 次恢复。可见没有任何机制限制同时启动多少次恢复，于是一旦大约 100 个恢复撞在一起，彼此都会被拖慢。

在 13 次没有挂死请求的突发测试中，我们逐一排除了所有可调整或可观测的组件：

- `ate-api-server`：分别配置 1、2 和 4 个副本时，速率依次为每秒 36 至 37、35 至 39 以及 32 至 36 次；突发期间平均只用了 0.24 至 0.39 颗核，没有任何线程超过 0.06 颗核。
- 路由器：`atenet-router` 1 个副本时速率为 35 至 39，4 个副本时为 35.5 和 36.3。
- Postgres、`kube-apiserver` 与 etcd：各自平均使用不到 0.25 颗核，没有任何线程超过 0.07 颗核。
- 客户端：用 1 个还是 4 个 curl 进程速率完全相同；每个请求单独建连接与复用 1 到 2 条连接也完全相同。
- 节点：24 颗核在突发期间平均繁忙 9.5 至 11.4 颗，峰值 14 至 16 颗；在记录了 I/O 等待的突发中，平均 I/O wait 只有 0.02 至 0.12 颗核。

真正最忙的进程是 gVisor 沙箱（平均 2.1 至 2.9 颗核）和 Worker 进程（1.5 至 2.2 颗核）。因此，瓶颈就在节点本地、并发执行的 gVisor 恢复过程内部；纯 CPU 算力、磁盘 I/O 等待以及 Substrate 控制面都已被排除。本版尚未定位到确切根因，留待下一版测出——可能是客户机内核或 gVisor 内部的锁竞争，也可能是嵌套虚拟化的开销。我们确定瓶颈不在哪里，但还不太确定它具体在内核或沙箱里的哪一处。

## 增加 ate-api-server 副本数 {#s-sizing-a-pool-more-replicas-of-ate-api-server}

**我们实测**过第二轮实验中将 `ate-api-server` 扩至 4 个副本后跑两次 150 并发突发：300 个请求中有 33 个返回 500，3 个返回 503。原因是内置 Postgres 默认上限只有 100 个连接，4 个副本把它耗尽了。API server 打印了 `FATAL: remaining connection slots are reserved for roles with the SUPERUSER attribute (SQLSTATE 53300)` 和 `FATAL: sorry, too many clients already`，而且它的启动参数里没有限制自身数据库连接池大小的配置项。

那次实验中有 8 个 Actor 最终变成了 `ACTOR_STATE_CRASHED`，每次 `revert` 花 0.33 至 0.38 秒将它们救回；另有 2 个 Actor 在 `ACTOR_STATE_RESUMING` 卡了至少 4 分钟，见[第 8.2 节](#s-when-a-dependency-is-down)。

**我们的立场：** 当你使用内置 Postgres 时，请保持安装默认的 2 个 `ate-api-server` 副本。在单节点上增加副本并没有提高恢复速率，4 个副本反而把数据库打爆并弄崩溃了 Actor。如果你为了高可用需要更多副本，请先调高 Postgres 的连接数上限；带该调整的实测计划在下一版进行。

## 已存储的 Actor 总数 {#s-sizing-a-pool-the-count-of-stored-actors}

数据库中存储了多少个 Actor 并没有改变上述性能数字。在第一轮实验中，我们把 Postgres 中的 Actor 记录增加到了 10,750 行。在四个不同规模阶段分别测 10 次单次恢复，中位数耗时依然稳在 0.36 至 0.38 秒。在 10,750 行时数据库大小只有 20 MB，`kubectl ate get actors` 耗时 0.86 秒；批量创建速率达每秒 76 至 86 个，10,000 次创建无一失败。

**我们的立场：** 请按并发突发规模来规划资源池，而不要只盯着峰值总量。如果像我们测试机这样的单节点在同一瞬间唤醒 100 个会话，最后一个大约要等 2.7 秒；唤醒 300 个则要等大约 9 秒。请在客户端把大规模唤醒错峰摊开，或者增加节点数。在下一版完成多节点突发实测前，请务必在你的目标硬件上实测这个速率。

实验最后被两项空间限制叫停：这种规格的已挂起 Actor 每个要在节点磁盘占 12.9 MB，创建 450 个后客户机只剩 3.9 GB 空闲空间，因此我们在 10,750 行停了下来（未达到原计划的 20,000 行）；在第二轮实验中，300 个快照的延迟上传在一分钟内就把客户机剩余磁盘从 4.9 GB 压到了 4.0 GB，因此 200 和 300 并发各只跑了两轮而非三轮。此外，在 200 个 Worker 的统计中，一个空闲 Worker 进程占用的内存中位数为 16.7 MB。

## 没有自动扩缩容 {#s-sizing-a-pool-no-autoscaler}

Substrate v1.0.0 中没有任何代码会自动修改 `spec.replicas` {{code}}。WorkerPool 确实暴露了 `scale` 子资源，因此你可以用 HorizontalPodAutoscaler 或自研控制器来调整副本数，控制器也为此发布了 `ate.workerpool.desired_workers` 与 `ate.workerpool.ready_workers` 指标 {{docs}}。搭配自动扩缩容的实测计划在下一版补充。

现阶段请按“没有自动扩缩容”来做容量规划。[请求停泊](#s-request-parking)只会把请求留住 5 秒，千万不要指望一个新 Worker Pod 能在 5 秒内完成启动并注册。

**我们实测**过两次这种启动耗时（各测一次）：在 x86 服务器客户机（24 vCPU、47 GB、嵌套 KVM）上，一个新建的 200 Worker 资源池在 75 秒后全部就绪；在第二台 x86 服务器客户机（16 vCPU、23 GB）上，我们趁一个请求正在停泊等待空位时把资源池从 4 个 Worker 扩到 6 个，结果该请求在扩容命令发出 1.7 秒后成功返回了 200（请求本身耗时 1.55 秒）。这两次实验前节点上都已经缓存了 Worker 镜像，因此没有包含首次拉取镜像的时间。

请直接按运行中 Actor 的峰值需求来配置资源池规模，并留出余量。

## 大规模场景下的社区反馈 {#s-sizing-a-pool-what-others-reported-at-scale}

我们自己实测的最大集群规模是 2 个 Worker 节点，单节点最多存储了 10,750 行 Actor 记录（其中 150 个拥有独立快照）。项目官网宣称密度可达容器运行时的 `10×`，文档中给出了压测方法却没有实测结果。我们只测量了该宣称的两个侧面，未与容器运行时做横向对比：一个已挂起的 Actor 占用 0 个 Worker 与 12.9 MB 节点磁盘，而一个空闲 Worker 占用 16.7 MB 内存。

下表整理自 Substrate 的 issue tracker，由社区作者亲自跑出，我们未曾复测：

| 反馈来源 | 实验条件 | 结果 |
|---|---|---|
| Issue 3479，未设 limits 的资源池 {{issue #3479}} | 320 个 Worker，每台 8 vCPU 节点跑 8 个，资源池未设 limits | 每个 Worker 都把整台节点算力上报为可用容量，导致调度放置永远不会拒绝 Actor |
| Issue 3408，单节点高密度 {{issue #3408}} | 单台 192 vCPU、503 GiB 节点，gVisor，开发构建版 | 跑到 6,200 个 Actor 时，1,187 个沙箱死亡而所有 Actor 仍保持 RUNNING；换用较新 gVisor 构建后，5,600 个 Actor 稳定运行，6,000 个时节点内存耗尽 |
| Issue 3702，高负载下的 Postgres {{issue #3702}} | 9,000 个 Actor 不断创建与删除，900 个 Worker，v1.0.0-rc.1 | Postgres 跑满了 64 核中的 53 至 60 核，create 之后要等 4 至 18 秒才收到首条命令；改用 2,700 个较小 Worker 后等待消失 |
| Issue 3101，异步挂起后的磁盘压力 {{issue #3101}} | 50 GB 节点磁盘，10 次各 512 MB 的挂起 | kubelet 先驱逐了两个 Worker Pod，随后又驱逐了 `atelet`，节点在超过 34 分钟内一直处于磁盘压力状态 |

可以把这张表看作四道彼此独立的瓶颈：漏设 limits、节点内存、Postgres 行锁与节点磁盘——每一种都会比 CPU 更早耗尽。Postgres 那条还附带一条架构建议：在那种规模下，大量小规格 Worker 的表现优于少量大规格 Worker（每个 Worker 大约放 3 个 Actor，而不是 10 个）。

## 规划步骤 {#s-sizing-a-pool-a-procedure}

1. 实测单个 Actor 的峰值内存，将模板的内存上限设得略高于该值。
2. 将 Actor 的 CPU 上限设为 250 millicores 或以上。
3. 确定每个 Worker 承载的 Actor 数量，然后将 Worker 的 limits 设为“该数量 × 单个 Actor 预订量 + 64 MiB”（在 `microvm` 上，内存预订量还要加上一笔额外开销，我们实测为 7.6 MiB）。
4. 将 `replicas` 设为“运行中 Actor 峰值 ÷ 单 Worker 承载数”，再加上备用冗余 Worker。
5. 按 30 分钟内的快照总量规划节点磁盘空间，并持续监控它。

```takeaways
- 按模板声明的 limits 计算每个 Worker 可运行的 Actor 数，切勿按实际用量估算。
- 把进程已死亡但尚未挂起的 Actor 依然计作占用容量的运行中 Actor，直到挂起将其标记为崩溃。
- 将 Actor 的 CPU 上限保持在 250 millicores 或以上，以保障恢复速度。
- 按“30 分钟内的挂起次数 × 单次快照体积”来规划节点磁盘。
- 按峰值需求预设资源池规模，因为 Substrate 没有内置自动扩缩容。
- 按单节点每秒约 37 次恢复来规划并发，规模更大的唤醒请错峰分散。
- 使用内置 Postgres 时保持 ate-api-server 为 2 个副本，4 个副本会耗尽数据库连接。
- 在盲目增加 CPU 之前，先盯紧节点内存、节点磁盘与 Postgres。
```

Sources: 见 capture/lab/summary/scale-x86.json、capture/lab/summary/bursts-one-node-x86.json、capture/lab/summary/restore-limit-x86.json、capture/lab/Z-bursts/10-run/20-concurrency.tsv、capture/lab/Z-bursts/00-setup/20-growth.tsv、capture/lab/Z-bursts/10-run/51-restore-concurrency.txt、capture/lab/Z-bursts/10-run/40-errors/40-postgres.log、capture/lab/Z-bursts/10-run/43-ateapi-pool-settings.json、capture/lab/summary/full-node-x86.json、capture/lab/U-pg-upgrade-scale/40-scale/10-run/20-concurrency.tsv、capture/lab/U-pg-upgrade-scale/40-scale/10-run/30-rows.tsv、capture/lab/U-pg-upgrade-scale/40-scale/00-setup/30-setup.log、capture/lab/summary/microvm-x86.json、capture/lab/summary/validation-parallel-x86.json、capture/lab/summary/validation-memory-x86.json、capture/lab/summary/demos-x86.json、capture/lab/summary/cpu-limit-x86.json、capture/lab/Q-network/n-cpu-limit/40-work.tsv、capture/lab/V-validation/03-parallel-resume/11-workers-before-32.txt、capture/lab/V-validation/11-process-exit-long-watch/11-workers-end.txt、capture/lab/N-demos/tool-sandbox/tasks.tsv、capture/lab/L-gaps/multinode/52-placement-counts.txt、capture/lab/L-gaps/multinode/70-stop-after-upload.tsv、capture/lab/L-gaps/multinode/85-node-return.tsv、capture/lab/I-capacity/01-unplanned-full-pool-503.tsv、capture/lab/I-capacity/02-workers-when-full.txt、capture/lab/I-capacity/03-actors-when-full.txt、capture/lab/C-resume-vs-size/pool.yaml、capture/lab/C-resume-vs-size/tmpl-0.yaml、capture/lab/C-resume-vs-size/20-storage-footprint.txt、capture/lab/C-resume-vs-size/23-storage-after-delete.txt、capture/lab/summary/footprint-x86.json、capture/lab/summary/parking-x86.json、capture/lab/K-kagent/parallel/workers-during.txt、capture/lab/K-kagent/parallel/states-during.txt、capture/lab/K-kagent/parallel/timings.tsv、capture/lab/K-kagent/inventory/workers-end.txt、capture/lab/D-durability/10-watch-part1.tsv、capture/lab/E-dependency-loss/00-setup.log、capture/lab/E-dependency-loss/22-actors-5min-later.txt；v1.0.0 下的 cmd/ateapi/internal/scheduling/scheduling.go、cmd/ateworker-gvisor/memory.go、cmd/ateworker-gvisor/main.go、api/infra/k8s/ate/v1/workerpool_types.go、cmd/atelet/main.go；v1.0.0 下的 docs/reference/api-guide.md、docs/guides/observability.md、docs/guides/node-storage.md、docs/guides/benchmarking.md、site/layouts/_shortcodes/home.html；以及 issue https://github.com/agent-substrate/substrate/issues/3479、https://github.com/agent-substrate/substrate/issues/3408、https://github.com/agent-substrate/substrate/issues/3702、https://github.com/agent-substrate/substrate/issues/3101、https://github.com/agent-substrate/substrate/issues/3441、https://github.com/agent-substrate/substrate/issues/3431。
