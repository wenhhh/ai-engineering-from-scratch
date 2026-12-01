# WorkerPool

> WorkerPool 是一组由你指定规格和数量的 Worker Pod，每个 Pod 都把自身的 CPU 与内存 limit 上报为可用容量。

你创建了一个 Actor，向它发送请求，然后去集群里找它的 Pod——结果找不到任何以这个 Actor 命名的 Pod。因为 Actor 运行在早在它之前就已经存在的 Worker Pod 内部，而且同一个 Worker Pod 里还住着其他 Actor。真正创建出这个 Pod 的对象，就是 WorkerPool。

学完本节后，你可以编写一个 WorkerPool、读懂 `kubectl ate get workers` 的输出，并说清其中每一个容量数字的来源。

## 三个 CRD，其中并没有 Actor {#s-workerpool-three-crds-and-no-actor-among-them}

**WorkerPool：** 一个命名空间作用域的 Kubernetes 对象，用于申请指定数量、属于同一沙箱类的 Worker Pod。

Substrate 会向集群添加三个 CRD，全部位于 `ate.dev` 组的 `v1` 版本下。日常你需要频繁编写的只有 WorkerPool：SandboxConfig 用于声明某个沙箱类对应的二进制程序，安装器会为每个类创建默认对象；CSIDriverConfig 则属于外部卷的预览特性。

```listing
title: 安装后的 CRD 列表
source: capture/lab/A-quickstart/60-state.log
lang: text
note: 节选自快速入门之后导出的状态文件中的三行。
---
csidriverconfigs.ate.dev   Cluster      v1(storage)   2026-11-12T10:05:33Z
sandboxconfigs.ate.dev     Cluster      v1(storage)   2026-11-12T10:05:33Z
workerpools.ate.dev        Namespaced   v1(storage)   2026-11-12T10:05:33Z
```

Actor、ActorTemplate 和 atespace 并不在这份列表里。它们是 `ate-api-server` 托管在 Postgres 中的记录行，因此 `kubectl get` 看不到它们 {{run}}。管理资源池用 `kubectl`，管理跑在池子上的对象则用 `kubectl ate`。

## 我们使用的资源池 {#s-workerpool-the-pool-we-used}

本手册中的大多数实测都基于下面这个资源池：它申请两个 gVisor Worker，每个配置 2 颗 CPU 和 3 GiB 内存。

```listing
title: 拥有两个 Worker 的 WorkerPool
source: capture/lab/C-resume-vs-size/pool.yaml
lang: yaml
note: 省略了资源池上方的 Namespace 对象。
---
apiVersion: ate.dev/v1
kind: WorkerPool
metadata:
  name: ballast
  namespace: lab-c
  labels:
    workload: ballast
spec:
  replicas: 2
  workerImage: localhost:5001/ateworker-gvisor@sha256:ad6957f41bccaa8bb5f3eb5b34b7812babb862f1a3187a11578c21a7d799491c
  sandboxClasses:
  - name: gvisor
  template:
    resources:
      limits:
        cpu: "2"
        memory: 3Gi
      requests:
        cpu: 500m
        memory: 3Gi
```

其中四个字段最为关键 {{code}}：

- `spec.replicas` 是 Worker Pod 的数量。该资源拥有 `scale` 子资源，因此 `kubectl scale` 和自动扩缩容控制器都可以修改它。
- `spec.workerImage` 是对应沙箱类的 Worker 二进制镜像：`gvisor` 使用 `ateworker-gvisor`，`microvm` 使用 `ateworker-microvm`。
- `spec.sandboxClasses` 在 v1.0.0 中只能填恰好一个条目，且之后不能修改 `name`。[沙箱类](#s-sandbox-classes)对两者进行了对比。
- `spec.template.resources.limits` 决定了每个 Worker 的可用容量，是整个对象中最重要的字段。

标签 `workload: ballast` 写在资源池对象自己的 `metadata.labels` 下。ActorTemplate 通过 `workerSelector.matchLabels` 选择资源池，匹配的就是资源池对象上的标签；而写在 `spec.template.labels` 下的标签只会传给 Deployment 及其 Pod，并不会影响该资源池接收哪些 Actor {{code}}。

标签选择器是连接模板与资源池的唯一纽带，资源池所在的命名空间与 Kubernetes RBAC 都不会限制哪些模板可以选中它 {{code}}。Actor 也可以追加自己的 `workerSelector`，进一步收窄模板的选择范围并在下次恢复时生效。请为每个资源池配置只有目标模板才会使用的专用标签。

## 从资源池到已注册的 Worker {#s-workerpool-from-the-pool-to-a-registered-worker}

```figure
id: fig-4-1
kind: flow
title: 从一个 WorkerPool 到两个已注册的 Worker
claim: WorkerPool 会转化为一个由 Worker Pod 组成的 Deployment，每个 Pod 又对应一条将 Pod 的 limits 上报为容量的 Worker 记录。
caption: 从左向右阅读。灰色为 Kubernetes，蓝色为 Substrate 控制面，紫罗兰色为 Worker 侧。每个 Worker 下方的数字对应 kubectl ate get workers 的一行输出。数据来自 capture/lab/C-resume-vs-size/pool.yaml 与 capture/lab/I-capacity/02-workers-when-full.txt。
```

从你的 YAML 到一个可以接收 Actor 的 Worker，要经历四个步骤 {{code}}：

1. `ate-controller` 读取 WorkerPool 并创建一个相同副本数的 Deployment，每个 Pod 都带有标签 `ate.dev/worker-pool`。
2. `ate-controller` 监听这些 Pod，并为每个 Pod 在 `ate-api-server` 中创建一条 Worker 记录，记录名即 Pod 的 UID。
3. 节点上的 `atelet` 注册该 Worker，并上报它能运行的沙箱运行时。
4. 当 Pod 变为 Ready 后，该 Worker 转换到 `WORKER_STATE_ACTIVE`。只有处于 Active 状态的 Worker 才会接收 Actor。

**Worker：** `ate-api-server` 中对应单个 Worker Pod 的记录，包含它的状态、总容量以及 Actor 已预订的资源量。

Worker 共有三种状态：`WORKER_STATE_UNAVAILABLE` 表示已注册但尚未 Ready；`WORKER_STATE_ACTIVE` 表示已就绪可接收 Actor；`WORKER_STATE_DRAINING` 表示 Pod 正在终止，且 Worker 一旦进入该状态就永远不会再离开。

正在终止的 Worker Pod 会特意拖得很慢：控制器将其优雅终止宽限期设为了 3,600 秒，Worker 也会留给上面运行的 Actor 最多 30 分钟的停止时间 {{code}}。因此，对一个跑着 Actor 的资源池执行滚动更新（rollout）可能要花这么久。

## `kubectl ate get workers` 显示什么 {#s-workerpool-what-kubectl-ate-get-workers-shows}

当四个各占 1 颗 CPU 的 Actor 在该资源池上运行时，我们执行了这条命令：

```listing
title: 两个 Worker 均已满载
source: capture/lab/I-capacity/02-workers-when-full.txt
lang: text
---
NAME                                   POOL      STATE                 ACTORS   CPU(MILLICORES)   MEMORY         POD                              AGE
b17a6492-9643-42f1-bfdb-8bb88ee46772   ballast   WORKER_STATE_ACTIVE   2/1000   2000/2000         512Mi/3008Mi   lab-c/ballast-65cf95d875-bzgjd   114s
ee4ba8b4-dbfa-4555-a621-7cf7662c1091   ballast   WORKER_STATE_ACTIVE   2/1000   2000/2000         512Mi/3008Mi   lab-c/ballast-65cf95d875-f65dl   114s
```

中间三列每一列都是一对数字：斜杠前是已预订量，斜杠后是总容量。

| 列名 | 容量来源 | 在我们的资源池中 |
|---|---|---|
| `ACTORS` | Worker 启动标志 `--max-actors`，默认 1000 | 1000 中占了 2 |
| `CPU(MILLICORES)` | Worker 容器的 CPU limit | 2000 中占了 2000 |
| `MEMORY` | 内存 limit 减去 Worker 为自身预留的部分 | 3008Mi 中占了 512Mi |

Worker 从 3 GiB 的 limit 中为自身保留了 64 MiB，因此上报总容量为 3008Mi；同理，1 GiB limit 的示例资源池少掉同样的 64 MiB 后上报为 960Mi {{run}}。

已预订量是每个运行中 Actor 在其 ActorTemplate 里声明的资源上限之和。这里的每个 Actor 声明了 1000 millicores 和 256 MiB，因此 2 个 Actor 就占满了全部 CPU 容量，而内存只占用了六分之一。此时 Worker 已满，瓶颈在 CPU。

`cpuMillicores` 有双重作用：Worker 一方面用它来记账调度，另一方面还会把它作为每 100 ms 周期的 CPU 配额写入沙箱 {{code}}。文档说明节点内核会将 Actor 限制在这个配额以内 {{docs}}。

这个配额是一道硬性上限。我们写了一个运行固定循环步数的程序（在单颗空闲核上大约跑 5 秒）来验证它：分别在 1 线程和 4 线程、四种模板配置下运行，并在每次运行前后从节点上的 cgroup 读取该 Actor 消耗的 CPU 时间。

**我们实测**了第二台 x86 服务器客户机（16 vCPU、23 GB）上每行各 3 次运行的数据。资源池里只有一个 Worker Pod，其 Kubernetes limit 为 6 颗 CPU。

| `cpuMillicores` | 线程数 | 墙钟耗时（s） | 实际占用的宿主机核心数 |
|---|---|---|---|
| 250 | 1 | 27.1 to 27.6 | 0.25 |
| 250 | 4 | 26.5 to 27.9 | 0.25 |
| 500 | 1 | 12.7 to 13.1 | 0.50 to 0.51 |
| 500 | 4 | 12.4 to 12.8 | 0.50 |
| 1000 | 1 | 4.9 to 5.4 | 1.01 |
| 1000 | 4 | 5.3 to 5.5 | 1.00 to 1.01 |
| 2000 | 1 | 4.1 to 4.5 | 1.12 |
| 2000 | 4 | 1.38 to 1.42 | 1.96 to 2.01 |

```figure
id: fig-4-1b
kind: chart
title: 四种 CPU 上限下 Actor 实际使用的宿主机核心数
claim: 在 250、500 和 1000 millicores 上限下，Actor 分别使用了 0.25、0.50 和 1.0 颗宿主机核心；在 2000 上限下需要 4 个线程才能跑满 2.0 颗核心。
caption: 纵轴为相对模板上限实际使用的核心数。实线为 1 线程，虚线为 4 线程，每个圆点代表一次运行，细虚线标出上限本身。数据来自 capture/lab/summary/cpu-limit-x86.json。
```

Actor 从未用超它的宿主机核心上限。在 1000 millicores 及以下，4 个线程拿到的 CPU 并不比 1 个线程多；在 250 millicores 下跑完同一份计算耗时是 1000 millicores 下的 5.4 倍。只有一行没碰到上限：2000 millicores 配 1 个线程只用了 1.12 颗核，因为单个线程最多只能跑满一颗核，到 4 个线程才用满了全部配额。

这道硬上限来自 Worker Pod cgroup 内部为每个 Actor 单独建的子 cgroup。Worker Pod 自己的 `cpu.max=600000 100000` 对应它 6 颗 CPU 的 Kubernetes limit；而在它里面，每个 Actor 都有一个以自身 uid 加上 `_sandbox` 后缀命名的子 cgroup，其 `cpu.max` 正是模板的上限值，该 Actor 的 gVisor 进程就运行在里面：

```listing
title: 节点上读取到的四个 Actor 的 CPU 配额
source: capture/lab/Q-network/n-cpu-limit/42-cgroup-after.txt
lang: text
note: 运行结束后读取的完整文件。各列依次为上限（millicores）、配额与周期（微秒）以及 cgroup 计数器。
---
250 25000/100000 usage_usec 41467478 nr_periods 1672 nr_throttled 1649 throttled_usec 428931388 
500 50000/100000 usage_usec 38723256 nr_periods 793 nr_throttled 765 throttled_usec 157096786 
1000 100000/100000 usage_usec 31895780 nr_periods 345 nr_throttled 312 throttled_usec 30529410 
2000 200000/100000 usage_usec 23220151 nr_periods 204 nr_throttled 38 throttled_usec 854079 
```

关于沙箱内部还有两个很容易误导你的事实：

- **Actor 自己看不到这个上限。** 在全部四种上限下，测试程序读到的 CPU 数量都是 2，而且它读不到宿主机的 cgroup 文件。如果某个运行时根据 CPU 核数去建线程池，它在 250 millicores 下照样会看到 2 颗 CPU。
- **在被限流的沙箱内部读取到的 CPU 时间是错的。** 在 250 millicores 配 1 线程时，沙箱内部程序报告自己用了 22 到 24 秒 CPU 时间，但同一轮在宿主机上实际只使用了 6.9 秒。千万不要在 Actor 内部用 `getrusage` 或 `/proc` 来统计 CPU 用量，请直接读取节点上的 cgroup。

第二个事实也解释了我们早先的一次困惑：之前一条示例命令在 500 millicores 下用 2.38 秒就报告跑了 2.0 秒 CPU 时间，乍看好像没被限流。其实那个 CPU 时间是从沙箱内部读出来的，根本作不得数。[工具沙箱](#s-a-tool-sandbox)记录了那次运行与纠偏。

这里我们每次只测了一个 Actor。内存限制以及多个繁忙 Actor 共用同一 Worker 时的 CPU 限制表现，留待下一版补充。表格中还有一行暂未完全解释：在 2000 millicores 下，4 线程跑同一份工作只花了 2.8 秒宿主机 CPU，而 1 线程花了 4.6 至 5.1 秒。

已挂起的 Actor 不预订任何容量，命令只统计正在运行的 Actor。

`kubectl` 的两个习惯在这里不适用：这条命令没有 `-A` 标志，它默认就会列出所有命名空间的 Worker；另外它提供四个过滤选项：`-n` 按 Kubernetes 命名空间过滤、`-l` 按资源池标签过滤、`-a` 按承载指定 atespace 中 Actor 的 Worker 过滤，以及 `--sandbox-class` 过滤。

## 没有设置 limits 的资源池会上报整台节点 {#s-workerpool-a-pool-without-limits-reports-the-whole-node}

kagent v1.0.0 安装了一个名为 `kagent-default` 的资源池，其中完全没有设置 `resources`。我们在拥有 16 vCPU、31 GiB 内存的客户机上查看了它的 Worker：

```listing
title: 未设置 limits 的资源池对应的 Worker
source: capture/lab/K-kagent/inventory/workers-end.txt
lang: text
---
NAME                                   POOL             STATE                 ACTORS   CPU(MILLICORES)   MEMORY         POD                                      AGE
6dfb9d1d-cce7-4e42-af53-799a4132fa5d   kagent-default   WORKER_STATE_ACTIVE   0/1000   0/16000           0/32797744Ki   kagent/kagent-default-679c58c6cb-pljdk   19m
```

这个 Worker 声称自己拥有整台节点全部 16 颗 CPU 和全部内存。Substrate 文档称未设置 limits 的 Worker 会上报零且无上限，但我们的实测结果恰恰相反——Worker 直接读取整台节点的规格并上报了出来。另一位用户在更大的集群上也报告了完全相同的现象 {{issue #3479}}。

结果就是出现了一笔没有任何实际预留作支撑的虚高容量。由于 Pod 没有设置 limit，Kubernetes 不会为它保留任何资源；如果同一节点上还有第二个资源池，它也会再次宣称拥有同样的 16 颗 CPU，而控制面、数据面和 Postgres 也都跑在这台节点上。[kagent 1.0 运行在 Substrate 上](#s-kagent-on-substrate)展示了这个 Worker 在高负载下的表现。

我们的立场：务必为每个资源池设置 `limits`，并将内存 request 设为等于内存 limit，这样 Worker 上报的内存才是 Kubernetes 真正为你预留的内存。至于 CPU，Kubernetes 只按 CPU request 的数值做预留——上面的示例只请求了 500 millicores 却上报了 2 颗 CPU。如果希望 Actor 一定能拿到它预订的 CPU，请把 CPU request 也设为等于 limit。[规划资源池规模](#s-sizing-a-pool)会把这条原则转化为具体计算数字。

在把资源池交给业务团队之前，还有一点必须明白：Worker Pod 以 root 身份运行，带有 `SYS_ADMIN` 和 `NET_ADMIN` 能力，且其 seccomp 配置档为 unconfined {{run}}。Pod 内部的沙箱确实隔离了 Actor，但 Pod 本身并没有把 Worker 与宿主机节点隔离开——所以请只把资源池部署在你完全信任的节点上。

```takeaways
- 用 kubectl 管理 WorkerPool，用 kubectl ate 管理 Worker、Actor 和模板。
- 把选择器标签写在资源池对象的 metadata.labels 下，模板匹配的是这里。
- 为每个资源池设置 CPU 与内存 limits，并将内存 request 设为等于 limit。
- 将 kubectl ate get workers 中每对数字理解为“已预订量 / 总容量”。
- 把 cpuMillicores 当作每个 Actor 的硬上限，并在模板里自行配置合理的线程数。
- 从节点上的 cgroup 统计 Actor 的 CPU 用量，切勿在沙箱内部读取。
- 预期运行中资源池的滚动更新可能需要等待长达 30 分钟。
```

Sources: 见 capture/lab/summary/demos-x86.json、capture/lab/N-demos/tool-sandbox/tasks.tsv、capture/lab/summary/cpu-limit-x86.json、capture/lab/Q-network/n-cpu-limit/40-work.tsv、capture/lab/Q-network/n-cpu-limit/42-cgroup-after.txt、capture/lab/Q-network/n-cpu-limit/22-cgroup-250.txt、capture/lab/Q-network/n-cpu-limit/41-info-250.json、capture/lab/Q-network/n-cpu-limit/03-worker-pod-resources.json、capture/lab/Q-network/n-cpu-limit/10-burn.tsv、capture/lab/A-quickstart/60-state.log、capture/lab/C-resume-vs-size/pool.yaml、capture/lab/C-resume-vs-size/tmpl-0.yaml、capture/lab/I-capacity/02-workers-when-full.txt、capture/lab/I-capacity/03-actors-when-full.txt、capture/lab/I-capacity/14-workers-full.txt、capture/lab/K-kagent/inventory/workers-end.txt、capture/lab/K-kagent/inventory/workerpools.yaml、capture/lab/K-kagent/inventory/worker-pod-spec.json；v1.0.0 下的 api/infra/k8s/ate/v1/workerpool_types.go、cmd/atecontroller/internal/controllers/workerpool_apply.go、cmd/atecontroller/internal/workersync/syncer.go、cmd/ateworker-gvisor/main.go、cmd/ateworker-gvisor/memory.go、api/ateapi/v1/ateapi.proto（Worker、WorkerStatus、WorkerState）、cmd/kubectl-ate/internal/cmd/worker.go；v1.0.0 下的 docs/reference/api-guide.md；以及 issue https://github.com/agent-substrate/substrate/issues/3479。
