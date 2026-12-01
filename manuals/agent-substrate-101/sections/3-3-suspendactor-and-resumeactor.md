# SuspendActor 与 ResumeActor

> Substrate 只有在调用方主动请求时才会挂起 Actor；在我们的测试服务器上，恢复时每 MiB 有效数据内存大约耗时 2 ms。

你下午创建了一个 Actor，给它发了五个请求，然后下班回家。快速入门曾告诉你 Substrate 会为空闲的 Actor 制作检查点。第二天早上回来，这个 Actor 依然处于 `ACTOR_STATE_RUNNING`，而且仍然占着其 Worker 上的一整颗 CPU。这并不是故障——Substrate v1.0.0 根本没有空闲计时器。

学完本节后，你可以决定在自己的系统中由谁来调用 `SuspendActor`，并在两种挂起模式之间做出选择；你还可以根据 Actor 持有的数据内存量来预测恢复耗时。

## Substrate 不会挂起空闲 Actor {#s-suspendactor-and-resumeactor-substrate-does-not-suspend-an-idle-actor}

我们向 `my-counter-1` 发送了五个请求，随后在 900 秒内不发送任何请求，并由脚本每 15 秒读取一次它的状态：

```listing
title: 900 秒无请求的观察记录
source: capture/lab/B-lifecycle/10-trace.tsv
lang: text
note: 观察的起点与终点。省略了中间 58 行状态记录，它们的值全为 ACTOR_STATE_RUNNING。
---
2026-11-12T10:14:22.822Z	idle-watch-start	no requests for 900 s
2026-11-12T10:14:37.832Z	state	ACTOR_STATE_RUNNING	-
…
2026-11-12T10:29:35.957Z	state	ACTOR_STATE_RUNNING	-
2026-11-12T10:29:36.168Z	idle-watch-end
2026-11-12T10:29:36.265Z	call-after-idle	200	0.080377	preserved memory count: 6 | preserved file counter: 6 | preserved rootfs counter: 6
```

全部 60 次采样结果都是 `ACTOR_STATE_RUNNING`，而第 6 次调用也在 0.08 秒内延续了计数。源码同样证实了这一点：v1.0.0 中没有任何组件会因空闲而挂起 Actor {{code}}。API 参考文档也给出了相同结论，只是快速入门页面没有挑明 {{docs}}。

一个空闲但处于运行态的 Actor 并非零成本。它会一直占着模板在 Worker 上预留的 CPU 和内存。在 `my-counter-1` 运行期间，其所在 Worker 显示已使用 1,000 / 1,000 millicores。[第 4.5 节](#s-sizing-a-pool)会将这一占用换算为资源池规模。

因此，挂起的职责属于调用方——在实践中通常属于智能体编排框架（harness）。在我们的实验中，kagent 在全部 98 轮对话中都在每轮结束后主动挂起了 Actor。[第 7.1 节](#s-kagent-on-substrate)展示了这一模式及其代价。

## SuspendActor：异步或同步 {#s-suspendactor-and-resumeactor-suspendactor-asynchronous-or-synchronous}

**SuspendActor：** 用于为运行中的 Actor 制作检查点、停止其沙箱并释放其在 Worker 上占用的位置。它有两种持久化模式：

- 异步模式为默认模式。当快照写入节点磁盘后调用即返回，之后由 atelet 异步上传到对象存储。
- 同步模式仅在快照进入对象存储后才返回。通过 `kubectl ate suspend actor --mode sync` 调用。

Actor 对象直接体现了这两种模式的差异：

```listing
title: 同一 Actor 在两种挂起模式下的快照记录
source: capture/lab/B-lifecycle/20-trace-ops.tsv
lang: text
note: 节选自追踪记录中的两行。第一行紧随异步挂起之后，第二行紧随使用 --mode sync 的挂起之后。
---
2026-11-12T10:30:08.028Z	state	ACTOR_STATE_SUSPENDED	kind-control-plane	5	SNAPSHOT_OWNER_TAG:SNAPSHOT_STORAGE_STATE_COMPLETED:gen1,SNAPSHOT_OWNER_ACTOR:SNAPSHOT_STORAGE_STATE_PENDING:gen2
…
2026-11-12T10:30:09.378Z	state	ACTOR_STATE_SUSPENDED	kind-control-plane	9	SNAPSHOT_OWNER_ACTOR:SNAPSHOT_STORAGE_STATE_COMPLETED:gen3
```

异步挂起之后，第 2 代（generation 2）快照处于 `SNAPSHOT_STORAGE_STATE_PENDING`。对象存储中还没有它，因此较早的那一代仍然保留作为持久化兜底副本。而同步挂起之后，第 3 代快照直接为 `SNAPSHOT_STORAGE_STATE_COMPLETED`，Substrate 随即释放了更早的快照。[第 3.4 节](#s-snapshot-fidelity-and-where-a-snapshot-lives)对这样一个快照持续追踪了 42 分钟。

| 持有内存 | 异步挂起中位数 | 同步挂起中位数 |
|---|---|---|
| 0 MiB | 0.34 s | 0.40 s |
| 50 MiB | 0.50 s | 1.03 s |
| 200 MiB | 0.79 s | 2.02 s |
| 500 MiB | 1.17 s | 3.59 s |
| 1,000 MiB | 1.95 s | 6.41 s |

**我们实测**过在 x86 服务器客户机（24 vCPU、47 GB、嵌套 KVM）上使用 gVisor 时 `kubectl ate suspend actor` 返回前的耗时。异步列每种规格测试 10 次挂起，同步列测试 5 次。Actor 中填充的是不可压缩的随机字节。同步挂起多出的耗时几乎就等于上传本身的时间：在另一次单独测试中，atelet 日志记录了四次上传 500 MiB 快照各耗时 2.0 至 2.1 秒。

```figure
id: fig-3-3b
kind: chart
title: 异步挂起与同步挂起耗时对比
claim: 在 1,000 MiB 时，同步挂起耗时 6.4 秒，而默认的异步挂起耗时 2.0 秒。
caption: 每个圆点代表一次挂起，两条折线分别连接两种模式的中位数。紫罗兰色在快照落盘到节点时返回，青绿色在上传完成后返回。测于 x86 服务器客户机。数据来自 capture/lab/summary/suspend-x86.json。
```

## 挂起不会等待在途请求 {#s-suspendactor-and-resumeactor-a-suspend-does-not-wait-for-open-requests}

挂起会立即停止沙箱，哪怕此时 Actor 正在处理某个请求。我们给一个 Actor 配了一个休眠 10 秒的处理函数，向它发送请求后，在 2 秒时对其执行挂起：

```listing
title: 在耗时 10 秒的请求进行到第 2 秒时执行挂起
source: capture/lab/V-validation/12-suspend-during-request/10-inflight.tsv
lang: text
note: 节选自异步测试中的三行。省略了挂起输出行的末尾部分以及各行之间的内容。
---
2026-11-12T12:52:10.848Z	async	slow-request-ended	503	2.218030	upstream connect error or disconnect/reset before headers. reset reason: connection termination
2026-11-12T12:52:10.992Z	async	suspend-2s-into-request	0.376s	ATESPACE   NAME       TEMPLATE       STATE                   WORKER POD   WORKER IPS   VERSION   AGE lab-v      sl-async   lab-v/tiny-0   ACTOR_STATE_SUSPENDED…
…
2026-11-12T12:52:11.431Z	async	next-call	200	0.228121	tag=v3 count=2 mb=0 fill=zero sum=0 rootfs=-1 data=-1 pid=1 process_age_s=2.4 child[none]
```

**我们实测**过一次 x86 服务器客户机（24 vCPU、47 GB、嵌套 KVM）上的两种模式。在两种模式下，发起在途请求的客户端都在 2.2 秒后收到了 503。挂起调用本身在异步模式下耗时 0.38 秒、同步模式下耗时 0.48 秒成功返回，没有任何警告。随后发出的下一个请求在 0.23 秒内恢复了该 Actor，计数继续从 2 开始。

Substrate 不会重放被切断的请求。快照保存的是处理函数执行到一半时的状态，而当函数最终跑完时客户端连接早已断开。因此，调用 `SuspendActor` 的一方必须确切知道 Actor 正处于空闲状态。在每轮结束后挂起的编排框架知道这一点，而只按固定时钟周期挂起的定时器则不知道。

## ResumeActor：谁来调用以及在哪里运行 {#s-suspendactor-and-resumeactor-resumeactor-who-calls-it-and-where-it-runs}

**ResumeActor：** 将已挂起的 Actor 调度到某个 Worker 上并恢复其最新快照的调用。路由器会为每个请求调用它，因此一次普通请求就足以拉起一个 Actor；而 `kubectl ate resume actor` 则可以在没有业务请求的情况下触发同样的操作。

恢复过程会优先查找原节点。Actor 挂起后，只要该节点上仍保留着这份快照，Actor 就会继续保持与该节点的绑定，于是 `ResumeActor` 会优先尝试该节点上的 Worker {{docs}}。如果快照只存在于对象存储中，atelet 会先将它下载到调度器选中 Worker 所在的节点上，再执行恢复。

## 恢复耗时与持有内存的关系 {#s-suspendactor-and-resumeactor-resume-time-against-the-memory-held}

我们构建了一个持有固定大小随机内存的 Actor，每次请求都会读取每 MiB 中的一个字节。我们将它挂起、等待一段时间，然后测量下一个请求的耗时。

```figure
id: fig-3-3
kind: chart
title: 从节点与从对象存储恢复的耗时与内存大小的关系
claim: 在 1,000 MiB 时，从节点恢复耗时 2.2 秒，从对象存储恢复耗时 4.7 秒。
caption: 每个圆点代表一次恢复，两条折线分别连接两种路径的中位数。紫罗兰色直接恢复节点上的快照，青绿色则先从对象存储下载再恢复。虚线标出 0.5 秒基线。在 1,000 MiB 规格下，从节点的第一次恢复耗时 5.09 秒，其余九次均不超过 2.45 秒。测于 x86 服务器客户机。数据来自 capture/lab/summary/resume-x86.json。
```

| 持有内存 | 从节点恢复中位数 | 10 次测试范围 | 从对象存储恢复中位数 | 5 次测试范围 |
|---|---|---|---|---|
| 0 MiB | 0.22 s | 0.22 to 0.23 s | 0.24 s | 0.24 to 0.25 s |
| 50 MiB | 0.24 s | 0.23 to 0.26 s | 0.41 s | 0.37 to 0.47 s |
| 200 MiB | 0.47 s | 0.35 to 0.54 s | 0.96 s | 0.90 to 1.01 s |
| 500 MiB | 1.07 s | 1.00 to 1.34 s | 2.26 s | 1.93 to 2.41 s |
| 1,000 MiB | 2.16 s | 1.94 to 5.09 s | 4.68 s | 4.23 to 4.97 s |

**我们实测**过在 x86 服务器客户机（24 vCPU、47 GB、嵌套 KVM）上、采用 gVisor 与单节点 kind 集群时，发往已挂起 Actor 的单次请求耗时。计时在客户端经由 `kubectl ate proxy` 测得；同一条路径上发往运行中 Actor 的请求耗时 0.06 秒。对于对象存储列，我们把 atelet 的上传延迟设为 3 秒、解绑（detach）延迟设为 10 秒。该轮测试的全部 55 次请求均返回 200：包括 5 次首次调用、25 次恢复调用以及 25 次对运行中 Actor 的调用。

atelet 日志揭示了第二列的时间花在了哪里：

```listing
title: atelet 记录的 500 MiB Actor 从对象存储恢复的时间拆解
source: capture/lab/C-resume-vs-size/33-atelet-upload-detach.log
lang: text
note: 单条日志行。保留了八个字段，其余字段已省略。
---
{"time":"2026-11-12T11:37:01.905071369Z","level":"INFO","msg":"Restore timing breakdown",…"ate.actor.name":"o500",…"ate.snapshot.fidelity":"memory",…"ate.actor.restore.duration.download":1.171619862,…"ate.actor.restore.duration.worker_restore":0.326837467,"ate.actor.restore.duration.total":1.5049079490000001,…
```

在 atelet 统计的 1.50 秒中，下载占用了 1.17 秒，Worker 执行恢复本身只用了 0.33 秒。

在这台机器上，我们的经验公式包含两个数字：从节点恢复耗时约为固定 0.2 秒加上每 MiB 约 2 ms；而从对象存储恢复时，每 MiB 的成本大约翻倍。应用这条经验公式需要核对四个前提条件是否符合你的场景：

- 测试用的是随机内存，因此每 1 MiB 都装满了真实数据。公式计算的是装有数据的内存，如下一小节所示。
- 对象存储与集群运行在同一台机器的同一块磁盘上。在另一台客户机上，往返存储桶多出 20 ms 延迟就让 1,000 MiB Actor 的恢复耗时从 4.8 秒升到了 10.2 秒。[第 8.1 节](#s-postgres-and-the-object-store)记录了那次实验。
- 沙箱使用的是 gVisor。在 microVM 类上做同样测试，500 MiB 以内耗时约为固定 0.3 秒加上每 MiB 约 1 ms。[第 4.2 节](#s-sandbox-classes)进行了详细对比。
- 测试机器是一台搭载 2019 年款服务器 CPU 的嵌套虚拟化客户机。

项目官方宣称恢复耗时低于 500 ms，但既没有说明 Actor 大小也没有说明硬件条件。在我们的客户机上，从节点恢复在约 200 MiB 以内能满足这一标准，而从对象存储恢复只有在约 50 MiB 以内才成立。

## 经验公式只计算持有数据的内存 {#s-suspendactor-and-resumeactor-the-rule-counts-memory-that-holds-data}

随机字节是快照体积与恢复耗时的最坏情况。我们在 200 MiB 和 500 MiB 规格下用三种内存内容重跑了节点恢复路径：

| 持有内存 | 全零字节 | 半零半随机 | 全随机字节 |
|---|---|---|---|
| 200 MiB | 0.24 s | 0.28 s | 0.42 s |
| 500 MiB | 0.23 s | 0.57 s | 1.07 s |

**我们实测**过 x86 服务器客户机（24 vCPU、47 GB、嵌套 KVM）上每个单元格各 10 次从节点恢复的耗时。单元格数值为中位数，沙箱为 gVisor。全部 60 次恢复均返回 200，且每次计数均正常延续。全随机列与前文表格的误差在 12% 以内。

持有 500 MiB 全零内存页的 Actor 恢复得跟空 Actor 一样快；装了一半数据，额外耗时也大约减半。因此，代入公式的应该是实际装有数据的 MiB 数，而不是模板上的内存限额。[第 3.4 节](#s-snapshot-fidelity-and-where-a-snapshot-lives)证明快照大小同样遵循这一规律。

## 常规运行时：持有 245 MiB 的 Python {#s-suspendactor-and-resumeactor-an-ordinary-runtime-python-with-245-mib}

压载测试程序（ballast）不是真实应用。我们又用了一个 Python 服务来检验这条经验公式：它在启动时会构建一个包含一百万个 100 字节随机值的字典，同时在内存中维护一个计数器，并在 `durableDir` 卷上维护一个 SQLite 文件。

```listing
title: Python Actor 从启动到建表的代码
source: capture/lab/V-validation/02-python-runtime/img/app.py
lang: python
note: 节选自文件前十一行，省略了下方的 HTTP 处理逻辑。
---
import os, resource, sqlite3, time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

started = time.time()
state = {"count": 0, "ready": False}
data = {i: os.urandom(100) for i in range(1_000_000)}
os.makedirs("/data", exist_ok=True)
db = sqlite3.connect("/data/app.db", check_same_thread=False)
db.execute("create table if not exists hits (n integer)")
db.commit()
state["ready"] = True
…
```

| 步骤 | 结果 |
|---|---|
| 从节点恢复 | 中位数 0.41 s，范围 0.37 至 0.54 s，n=10 |
| 新 Actor 首次调用 | 中位数 0.63 s，范围 0.62 至 0.99 s，n=5 |
| 异步挂起 | 中位数 0.81 s，n=10 |
| 同步挂起 | 中位数 1.93 s，n=3 |
| 节点上的快照大小 | 215.2 MiB |

**我们实测**过一个基于 `python:3.13-slim` 镜像的 Actor，运行在 x86 服务器客户机（24 vCPU、47 GB、嵌套 KVM）上。沙箱为 gVisor，内存上限 768 MiB，保真度为内存级别。进程报告的峰值常驻内存（RSS）为 245 MiB。全部 29 次请求均返回 200；历经 13 次挂起后，内存计数器、SQLite 行数以及字典全部完好延续，进程 PID 也始终保持为 1。

经验公式依然成立：0.2 秒加上 215 MiB 乘以 2 ms 得到 0.63 秒，而实测中位数为 0.41 秒。解释器堆内存并非全是随机数据，因此经验公式对它来说是一个偏保守的上限估计。

有一个细节对读取时钟的代码很关键：该进程在第一次请求时报告的运行时长为 32.9 秒，而在经历了 13 次挂起后的最后一次请求时只报告了 65.1 秒。在 gVisor 下，Actor 内部的时钟不会计入处于挂起状态的时间。[第 4.2 节](#s-sandbox-classes)在这一细节上对比了两种沙箱类。

## Apple silicon 上的同一测试 {#s-suspendactor-and-resumeactor-the-same-test-on-apple-silicon}

**我们实测**过一台 Apple silicon 笔记本电脑上 Docker Desktop 环境的节点路径，分配了 10 个 CPU 和 8 GB 内存给 Docker。每种内存规格各测试 10 次恢复。从节点恢复的中位数耗时在 0 MiB 时为 0.09 秒，50 MiB 时为 0.09 秒，200 MiB 时为 0.16 秒；异步挂起的中位数耗时分别为 0.10、0.15 和 0.24 秒。全部 66 次请求均返回 200，且每次计数正常延续。超过 200 MiB 的规格以及笔记本上的对象存储路径留待下一版补充实测。

笔记本电脑与服务器客户机是两台完全不同的机器。请独立阅读各自的表格，不要跨机器直接做比例换算。

## 我们的立场 {#s-suspendactor-and-resumeactor-our-position}

由确切知道一轮任务何时结束的组件来主动调用 `SuspendActor`。常规场景下使用异步模式，因为在 1,000 MiB 时调用方等待的时间只有同步模式的三分之一；对于绝对不能丢失的状态，则使用同步模式，因为它会在调用返回前把快照持久化。

持久化快照并不会自动迁移 Actor。在我们的双节点实验中，一个通过同步方式挂起的 Actor 在原节点被警戒隔离（cordon）后，依然在原节点上恢复运行；当该节点停机后，该 Actor 的请求全部失败并进入 `ACTOR_STATE_CRASHED`。唯一的例外是节点排空（drain）：排空后三个已挂起的 Actor 在下次请求时都顺利恢复到了另一个节点上。[第 4.3 节](#s-placement)记录了这些实验。

只在 Actor 没有在途请求时才执行挂起。请按 Actor 实际持有的数据内存来预算恢复耗时，而不是轻信宣传口径里的数字。

```takeaways
- 由你的编排框架调用 SuspendActor，因为 Substrate 不会自动挂起空闲 Actor。
- 当调用方不能等待上传完成时，使用默认的异步模式。
- 对不能丢失的状态使用 --mode sync，但不要指望它能把 Actor 迁离当前节点。
- 仅在 Actor 没有在途请求时挂起，否则在途请求会收到 503。
- 从节点恢复按 0.2 s 加上每 MiB 数据内存 2 ms 来做预算。
- 当快照来自对象存储时，将每 MiB 的恢复时间预算翻倍。
- 实测你自己的 Actor，把经验公式视为真实堆内存耗时的上限估计。
```

Sources: 见 capture/lab/summary/object-store-x86.json、capture/lab/summary/node-drain-x86.json、capture/lab/L-gaps/multinode/60-sticky-cordon.tsv、capture/lab/L-gaps/multinode/70-stop-after-upload.tsv、capture/lab/summary/resume-x86.json、capture/lab/summary/suspend-x86.json、capture/lab/summary/resume-mac.json、capture/lab/summary/failures-x86.json、capture/lab/B-lifecycle/10-trace.tsv、capture/lab/B-lifecycle/20-trace-ops.tsv、capture/lab/B-lifecycle/13-workers.txt、capture/lab/C-resume-vs-size/10-local.tsv、capture/lab/C-resume-vs-size/32-object-store.tsv、capture/lab/C-resume-vs-size/31-atelet-args-patched.txt、capture/lab/C-resume-vs-size/33-atelet-upload-detach.log、capture/lab/C-resume-vs-size/main.go、capture/lab/M-mac-arm64/80-local.tsv、capture/lab/summary/kagent-turns-x86.json、capture/lab/summary/validation-memory-x86.json、capture/lab/V-validation/01-compressible/10-compressible.tsv、capture/lab/V-validation/02-python-runtime/10-python.tsv、capture/lab/V-validation/02-python-runtime/img/app.py、capture/lab/V-validation/02-python-runtime/tmpl-pyagent.yaml、capture/lab/V-validation/12-suspend-during-request/10-inflight.tsv；以及 Agent Substrate v1.0.0：api/ateapi/v1/ateapi.proto（SuspendActorRequest、DurabilityMode、ResumeActorRequest）、cmd/ateapi/internal/controlapi/workflow_suspend.go、workflow_resume.go、internal/ateworker/suspend（未被任何二进制文件引入）、docs/reference/api-guide.md（Eviction、ResumeActor、SuspendActor）、docs/get-started/quickstart.md、README.md（关于恢复耗时的表述）。
