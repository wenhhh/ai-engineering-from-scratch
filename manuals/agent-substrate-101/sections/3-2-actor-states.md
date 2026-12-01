# Actor 及其七种状态

> Actor 始终处于七种状态之一，而该状态决定了请求、恢复和挂起操作各自会有什么结果。

发往你 Actor 的请求返回了 503。`kubectl get pods` 显示所有 Pod 都是 Running，Worker Pod 的日志里也没有提到你的 Actor。Kubernetes 无法告诉你更多信息，因为 Actor 不是 Pod。它的状态是 Postgres 中的一行记录，只有 `kubectl ate get actors` 才能读取它。

学完本节后，你可以读懂 Actor 的状态并说出推动状态转换的调用，也能预测请求在每种状态下的表现。

## Actor 对象 {#s-actor-states-the-actor-object}

**Actor：** ActorTemplate 的一个实例，名称在所属 atespace 内唯一。Actor 是 Substrate 执行挂起与恢复的基本单元，每次恢复后它可以运行在不同的 Worker 上。

以下是快速入门中计数器 Actor 在运行时的状态对象：

```listing
title: 处于 ACTOR_STATE_RUNNING 状态的 Actor my-counter-1
source: capture/lab/B-lifecycle/26-actor-after-revert.yaml
lang: yaml
note: 省略了快照列表与运行时属性。
---
actorTemplate:
  atespace: ate-demo-counter
  name: counter
metadata:
  atespace: ate-demo-counter
  createTime: "2026-11-12T10:13:40.987568669Z"
  name: my-counter-1
  uid: 6f80f612-7547-4f5b-b3ab-831595621806
  updateTime: "2026-11-12T10:30:18.103768100Z"
  version: "16"
status:
  assignedNode: kind-control-plane
  lastAssignedGeneration: 3
  snapshots:
  …
  state: ACTOR_STATE_RUNNING
  workerAssignment:
    nodeName: kind-control-plane
    …
    workerPod: counter-7cc7dcd596-fps97
    …
    workerPodUid: c572e96d-dd9b-4500-b0e3-880a98d9f61d
    workerPool: counter
```

| 字段 | 含义 |
|---|---|
| `metadata.version` | 每次 Actor 发生变更都会递增的计数器。这个 Actor 在 17 分钟内递增到了 16。 |
| `status.state` | 七种状态之一。 |
| `status.workerAssignment` | 承载该沙箱的 Worker Pod。仅当有 Worker 持有该 Actor 时才会有值。 |
| `status.assignedNode` | Actor 运行时所在 Worker 的节点；挂起后则指磁盘上仍保留其最新快照的节点。 |
| `status.snapshots` | 该 Actor 可从中恢复的快照列表，最多保留 16 个 {{code}}。 |
| `status.crash` | 时间与错误信息。当 Actor 进入 `ACTOR_STATE_CRASHED` 时设置，执行回退后会清除 {{code}}。 |

`workerAssignment` 与 `assignedNode` 回答的是两个不同的问题：前者告诉你 Actor 此刻在哪里运行，后者还告诉你挂起后最新快照留在哪个节点上——至于这份本地副本能保留多久，见[第 3.4 节](#s-snapshot-fidelity-and-where-a-snapshot-lives)。

## 七种状态 {#s-actor-states-the-seven-states}

在 v1.0.0 中，枚举 `ActorState` 共有七个取值 {{code}}。项目架构页上的状态图只画了其中四种，因此请以枚举定义为准。

| 状态 | Actor 拥有什么 | 请求会触发什么 |
|---|---|---|
| `ACTOR_STATE_SUSPENDED` | 没有沙箱，有零个或多个快照 | 路由器先恢复该 Actor，再由 Actor 响应 |
| `ACTOR_STATE_RESUMING` | 一个 Worker，以及尚未完成的恢复过程 | 等待这次恢复完成 {{code}} |
| `ACTOR_STATE_RUNNING` | 某个 Worker 上的沙箱 | 由 Actor 直接响应 |
| `ACTOR_STATE_SUSPENDING` | 一个 Worker，以及尚未完成的检查点制作过程 | 挂起开始时仍未结束的在途请求会收到 503；我们未测试在此状态下新到达的请求 |
| `ACTOR_STATE_CRASHED` | 没有沙箱，带有一条 `crash` 记录 | 立即返回 503，并在报错文本中带有该状态名 |
| `ACTOR_STATE_REVERTING` | 尚未完成的回退过程 | 立即返回 503，并在报错文本中带有该状态名 |
| `ACTOR_STATE_DELETING` | 尚未完成的删除过程 | 立即返回 503，并在报错文本中带有该状态名 |

其中三种属于稳定状态：`ACTOR_STATE_SUSPENDED` 会一直保持，直到收到请求或恢复调用；`ACTOR_STATE_CRASHED` 会一直保持，直到执行回退或删除，普通请求不会解除该状态；`ACTOR_STATE_RUNNING` 会一直保持，直到调用方将 Actor 挂起，或者 Substrate 将其标记为已崩溃。[第 3.3 节](#s-suspendactor-and-resumeactor)证明了 Substrate 不会自动将其挂起。其余四种状态都是某项操作的中间步骤状态。

`ACTOR_STATE_RUNNING` 并不能证明进程还活着。在我们长达 20 分钟的观察中，两个进程早已退出的 Actor 依然显示为 `ACTOR_STATE_RUNNING`。[第 3.5 节](#s-crashed-and-revertactor)展示了那次实验。

旧版教程中曾提到状态 `ACTOR_STATE_PAUSED` 和命令 `kubectl ate pause actor`，这两者在 v1.0.0 中均已移除 {{code}}。

```figure
id: fig-3-2
kind: state
title: Actor 的七种状态
claim: Actor 只能通过 RevertActor 或 DeleteActor 离开 ACTOR_STATE_CRASHED，没有任何普通请求能够恢复它。
caption: 恢复流程从上行由左向右读，挂起流程沿右侧边向下读。粗箭头是唯一能离开玫瑰红状态的转换。琥珀色和玫瑰红箭头来自我们的实测追踪记录，灰色虚线箭头仅源自源码。两个耗时为 kagent 客户机上的中位数。数据来自 capture/lab/B-lifecycle/20-trace-ops.tsv、capture/lab/D-durability/30-local-loss.tsv、capture/lab/J-container-death/10-trace.tsv、capture/lab/K-kagent/logs/actor-state-changes.tsv 与 capture/lab/summary/kagent-turns-x86.json。
```

## 我们观测到的状态转换 {#s-actor-states-the-transitions-we-saw}

我们在 13 秒内驱动 `my-counter-1` 依次经历了挂起、恢复、崩溃与回退，并用脚本在每一步之后读取其状态：

```listing
title: 单个 Actor 从挂起到崩溃再到恢复的追踪记录
source: capture/lab/B-lifecycle/20-trace-ops.tsv
lang: text
note: 节选自追踪记录中的五行。各列依次为时间、事件、状态、分配节点、版本号以及快照信息。
---
2026-11-12T10:30:09.378Z	state	ACTOR_STATE_SUSPENDED	kind-control-plane	9	SNAPSHOT_OWNER_ACTOR:SNAPSHOT_STORAGE_STATE_COMPLETED:gen3
2026-11-12T10:30:10.310Z	state	ACTOR_STATE_RUNNING	kind-control-plane	11	SNAPSHOT_OWNER_ACTOR:SNAPSHOT_STORAGE_STATE_COMPLETED:gen3
…
2026-11-12T10:30:11.590Z	state-after-crash	ACTOR_STATE_CRASHED	kind-control-plane	12	SNAPSHOT_OWNER_ACTOR:SNAPSHOT_STORAGE_STATE_COMPLETED:gen3
…
2026-11-12T10:30:17.724Z	state	ACTOR_STATE_SUSPENDED	-	14	SNAPSHOT_OWNER_ACTOR:SNAPSHOT_STORAGE_STATE_COMPLETED:gen3
…
2026-11-12T10:30:18.333Z	state	ACTOR_STATE_RUNNING	kind-control-plane	16	SNAPSHOT_OWNER_ACTOR:SNAPSHOT_STORAGE_STATE_COMPLETED:gen3
```

观察版本号那一列：一次恢复让版本号从 9 跳到了 11，一次回退又让它从 12 跳到了 14。每次操作都会写入两次 Actor 记录——一次写入中间步骤状态，一次写入稳定状态。我们的脚本只在命令返回后读取状态，因此错过了中间那个状态。

不过 `ate-api-server` 的日志确实记录了这些中间状态。[第 3.1 节](#s-actortemplate-and-the-golden-snapshot)的日志列表里就能看到 `running` 之前的 `resuming`、`suspended` 之前的 `suspending`，以及 `deleted` 之前的 `deleting`。

**我们实测**过 kagent 实验中的中间步骤耗时，环境为第二台 x86 服务器客户机（16 vCPU、31 GB）。在该场景下，调度框架会在每一轮交互前后恢复并挂起 Actor。在 98 轮对话中，Actor 处于 `ACTOR_STATE_RESUMING` 的中位数时间为 0.38 秒；在 99 次挂起中，处于 `ACTOR_STATE_SUSPENDING` 的中位数时间为 0.14 秒。这些 Actor 仅保存文件，因此耗时很低。

中间状态有时也会卡住不动。在我们的依赖故障测试中，有一个 Actor 在 Postgres 恢复五分钟后仍停留在 `ACTOR_STATE_RESUMING`。[第 8.2 节](#s-when-a-dependency-is-down)记录了这个案例。

## 谁负责推动 Actor 转换状态 {#s-actor-states-who-moves-an-actor}

| 调用 | 允许的起始状态 | 目标状态 | 由谁调用 |
|---|---|---|---|
| `CreateActor` | 无 Actor | `SUSPENDED` | 你，或你的编排框架 |
| `ResumeActor` | `SUSPENDED`、`RESUMING`（继续本次恢复）以及 `RUNNING`（无变更） | 先 `RESUMING`，后 `RUNNING` | 处理每次请求的路由器，或 `kubectl ate resume actor` |
| `SuspendActor` | `RUNNING` | 先 `SUSPENDING`，后 `SUSPENDED` | 你，或你的编排框架 |
| `RevertActor` | `CRASHED`、`RUNNING`、在节点上存有快照的 `SUSPENDED`，以及 `REVERTING`（继续本次回退） | 先 `REVERTING`，后 `SUSPENDED` | 你，或你的编排框架 |
| `DeleteActor` | 任意状态 | 先 `DELETING`，后 Actor 消失 | 你，或你的编排框架 |

Substrate 本身只会触发一次状态迁移：当沙箱、Worker 或恢复过程失败丢失时，将 Actor 标记为 `ACTOR_STATE_CRASHED`。[第 3.5 节](#s-crashed-and-revertactor)列出了我们触发该状态的每一种情形。

在错误的状态下发起调用不会阻塞等待：对已崩溃的 Actor 调用 `ResumeActor` 会立即返回 `FailedPrecondition`，请求端也会收到包含同一文本的 503；对已挂起的 Actor 调用 `SuspendActor` 则会原样返回该 Actor，不做任何修改 {{docs}}。

路由器会对每一个请求调用 `ResumeActor`，即便 Actor 正在运行也不例外。当目标 Actor 处于运行状态时，该调用会直接成功、不做任何修改，并返回 `resumed=false` {{code}}。正因如此，一个普通的 HTTP 请求就足以拉起处于挂起状态的 Actor。[第 1.2 节](#s-one-request-from-client-to-actor)追踪了这样一次请求的完整链路。

我们的立场：排查网络问题前先看 Actor 状态。执行一次 `kubectl ate get actors -a <atespace>` 只需一次调用，就能立刻区分开崩溃的 Actor、满载的资源池和已经退出的进程——而这三种情况各自需要完全不同的修复方式。

```takeaways
- 读取 Pod 日志前，先用 kubectl ate get actors 查看状态。
- 以 proto 中的枚举作为状态权威清单，不要依赖文档里的示意图。
- 通过 metadata.version 判断两次读取之间 Actor 是否发生过变化。
- 直接发送请求即可拉起挂起的 Actor，因为路由器会自动调用 ResumeActor。
- 记住只有你自己的调用才能结束 CRASHED，也只有主动调用或崩溃才会结束 RUNNING。
```

Sources: 见 capture/lab/V-validation/11-process-exit-long-watch/10-watch.tsv、capture/lab/V-validation/12-suspend-during-request/10-inflight.tsv、capture/lab/L-gaps/multinode/90-stop-while-running.tsv、capture/lab/L-gaps/multinode/93-after-node-return.tsv、capture/lab/summary/kagent-turns-x86.json、capture/lab/B-lifecycle/26-actor-after-revert.yaml、capture/lab/B-lifecycle/20-trace-ops.tsv、capture/lab/B-lifecycle/00-actor-before.json、capture/lab/B-lifecycle/25-actor-crashed.yaml、capture/lab/D-durability/30-local-loss.tsv、capture/lab/J-container-death/10-trace.tsv、capture/lab/K-kagent/logs/actor-state-changes.tsv、capture/lab/E-dependency-loss/21-nonsteady-actors-after.txt、capture/lab/summary/failures-x86.json；以及 Agent Substrate v1.0.0：api/ateapi/v1/ateapi.proto（ActorState、ActorStatus、Actor）、cmd/ateapi/internal/controlapi/workflow_resume.go、workflow_suspend.go、workflow_revert.go、docs/reference/api-guide.md（ResumeActor、SuspendActor、RevertActor、DeleteActor）、docs/concepts/architecture.md（状态图）。
