# 状态机与枚举

> Actor 有七种状态，快照有两种存储状态，Worker 有三种状态，每一种都会改变请求返回的结果。

下述名称与数值取自 v1.0.0 的 proto 文件。请务必存储并比对枚举名称而非数值，因为这些数值在 1.0.0 之前曾发生过变更，详见[第 8.4 节](#s-upgrade-and-stale-advice)。

“实测中请求的返回结果”一列来自我们通过 `kubectl ate proxy` 发起的请求。大多数行测自 24 vCPU、47 GB 内存且开启嵌套 KVM 的 x86 服务器虚拟机；节点停止与数据库宕机相关的行则测自第二台 16 vCPU、23 GB 内存的 x86 服务器虚拟机，对应第一个表中的 `ACTOR_STATE_RESUMING` 和 `ACTOR_STATE_REVERTING`，以及第二个表中涉及节点停止的行。

## Actor 状态 {#s-ref-states-actor-states}

| 编号 | 状态 | 含义 | 实测中请求的返回结果 |
|---|---|---|---|
| 1 | `ACTOR_STATE_RESUMING` | 已绑定 Worker，沙箱正在恢复中。 | 位于已停止节点上的 Actor，先在客户端超时时返回 504，随后返回 503 `actor lab-n/u1 unavailable`。另有一次数据库宕机后，一个 Actor 也停留在这一状态。 |
| 2 | `ACTOR_STATE_RUNNING` | Actor 占用着一个 Worker，API 将其视作运行中。但该状态不保证内部进程仍能响应。 | 0.06 至 0.09 s 内返回 200。若内部进程已退出，Actor 仍处于此状态并返回 503。 |
| 3 | `ACTOR_STATE_SUSPENDING` | Worker 正在写入检查点快照。 | 挂起开始时仍处于打开状态的请求收到了 503。尚未测试在此状态下发起的新请求。 |
| 4 | `ACTOR_STATE_SUSPENDED` | Actor 不占用 Worker，持有快照或尚未运行过。 | 经过恢复后在 0.36 s 内返回 200。 |
| 5 | `ACTOR_STATE_CRASHED` | 沙箱或所在 Worker 丢失，或恢复失败。 | 0.06 s 内返回 503，`AssignWorker prerequisite not met`。 |
| 6 | `ACTOR_STATE_DELETING` | 工作负载正在停止，随后记录将被删除。 | 0.06 至 0.08 s 内返回 503，`AssignWorker prerequisite not met`。 |
| 7 | `ACTOR_STATE_REVERTING` | Actor 正在回退至持久快照。 | 若因节点不可达导致回退未能完成，0.06 s 内返回 503，`AssignWorker prerequisite not met`。 |

编号 0 是 `ACTOR_STATE_UNSPECIFIED`，不会出现在任何已存储的 Actor 上。不存在空闲（idle）、暂停（paused）或已创建（created）状态；新建的 Actor 直接处于已挂起状态。

```figure
id: fig-r-3
kind: state
title: 七种 Actor 状态、全部流转路径及请求返回结果
claim: 崩溃的 Actor 只能通过 RevertActor 恢复服务，而进入 RUNNING 的每一条路径都必须经过 ResumeActor。
caption: 从左侧的 SUSPENDED 开始阅读。每个方框中的数字是枚举值，每条箭头标注了触发流转的调用或事件。玫瑰色箭头代表故障，灰色虚线箭头仅源自源码阅读。源自 v1.0.0 的 ActorState 枚举与生命周期工作流、capture/lab/B-lifecycle/20-trace-ops.tsv 以及 capture/lab/J-container-death/10-trace.tsv。
```

## 状态流转 {#s-ref-states-transitions}

| 源状态 | 目标状态 | 触发条件 | 是否实测验证 |
|---|---|---|---|
| 无 | SUSPENDED | `CreateActor` | 是，1 s 内完成 |
| SUSPENDED | RESUMING，随后 RUNNING | `ResumeActor`（路由器在每次请求时调用） | 是 |
| RESUMING | CRASHED | 恢复失败。实测中表现为节点本地快照缺失，或节点重启后 Worker 尚未重新注册；文档补充了唤醒探针超时情形。 | 是，返回 500 `error resuming actor` |
| RUNNING | SUSPENDING，随后 SUSPENDED | `SuspendActor` | 是 |
| SUSPENDED | SUSPENDED | 对已挂起 Actor 调用 `SuspendActor` 会将其原样返回。 | 依据源码 |
| SUSPENDING | CRASHED | 挂起过程未能记录快照。 | 依据源码 |
| RUNNING | CRASHED | Worker Pod 被删除。 | 是，0.6 s 内完成 |
| RUNNING | CRASHED | 内核因内存耗尽杀死了 Actor 进程。 | 是，2 至 4 s 之间 |
| RUNNING | CRASHED | 节点重启。 | 是 |
| RUNNING | RUNNING | 进程退出但沙箱仍在运行，不会发生状态转换。 | 是，持续至少 20 min |
| RUNNING | RUNNING | Actor 所在节点停止，不会发生状态转换。 | 是，持续至少 10 min |
| RESUMING | CRASHED | 恢复前或恢复过程中 Actor 所在节点停止。 | 是，停止命令后 5 min 44 s，此前携带请求停留在 RESUMING 达 5 min 33 s |
| RUNNING 或 CRASHED | REVERTING，随后 SUSPENDED | `RevertActor` | 是，从 CRASHED 恢复耗时 0.22 s |
| 持有节点本地快照的 SUSPENDED | REVERTING，随后 SUSPENDED | `RevertActor` 会丢弃节点上的副本。只有当该快照尚未完成上传时，快照本身才会丢失。 | 是，待所在节点恢复后：下一次响应计数值为 4，后续两次调用丢失。节点宕机期间 Actor 停留在 REVERTING |
| REVERTING | REVERTING，随后 SUSPENDED | 再次调用 `RevertActor`，续接中途停滞的回退流程。 | 是，在节点及其 `atelet` 恢复后耗时 0.2 s。节点宕机期间 4/4 次回退均失败且状态保持 REVERTING |
| REVERTING | CRASHED | Actor 所在节点恢复在线，但未发送任何命令。 | 是，在一次运行中于节点启动 15 s 后发生；在另四次运行中，216 至 223 s 后仍处于 REVERTING |
| RUNNING | RUNNING | 对运行中的 Actor 调用 `ResumeActor` 会原样返回且 `resumed=false`，路由器每次请求都依赖此行为。 | 是，在每次发往运行中 Actor 的请求中均有体现 |
| 任意状态 | DELETING，随后移除 | `DeleteActor` | 是 |

上表可归纳出四条规则。

- `ResumeActor` 接受已挂起、正在恢复中以及正在运行的 Actor（原样返回）；对崩溃中的 Actor 调用会返回 `FAILED_PRECONDITION`。
- `RevertActor` 接受已处于回退中的 Actor，因此对停滞的回退再次调用它是脱困途径。
- 崩溃的 Actor 绝不会自行脱离该状态，必须由外部调用 `RevertActor` 或 `DeleteActor`。
- 回退会将 Actor 还原至最近一次已完成的持久快照，该快照之后发生的所有调用都会丢失。

## 快照存储状态 {#s-ref-states-snapshot-storage-states}

| 状态 | 含义 | 实测持续时间 |
|---|---|---|
| `SNAPSHOT_STORAGE_STATE_PENDING` | 快照仅保存在某个节点上，尚未进入存储桶。 | 采用默认计时器执行异步挂起后，四个 Actor 均持续 5 min 1 s 至 5 min 11 s |
| `SNAPSHOT_STORAGE_STATE_COMPLETED` | 快照已写入存储桶。 | 同步挂起在返回前即达到该状态 |

快照的 `locality` 字段记录了仍持有本地副本的节点名称；在我们的实验中，该字段在挂起后保持 30 分钟，随后消失。`owner` 字段取值中，`SNAPSHOT_OWNER_ACTOR` 代表 Actor 自身的快照，`SNAPSHOT_OWNER_TAG` 代表黄金快照或标签快照。

## 快照保真度 {#s-ref-states-snapshot-fidelity}

| 取值 | 恢复时还原的内容 |
|---|---|
| `SNAPSHOT_FIDELITY_VOLUMES` | 持久目录；进程重新启动。 |
| `SNAPSHOT_FIDELITY_ROOTFS` | 持久目录以及根文件系统的改动；进程重新启动。 |
| `SNAPSHOT_FIDELITY_MEMORY` | 上述全部内容及进程内存；进程直接延续执行。 |

## Worker 状态 {#s-ref-states-worker-states}

| 状态 | 含义 |
|---|---|
| `WORKER_STATE_UNAVAILABLE` | 已注册，但调度器不会向其放置 Actor；新 Worker 从此状态开始。 |
| `WORKER_STATE_ACTIVE` | 只要仍有空余容量，调度器即可向其放置 Actor。 |
| `WORKER_STATE_DRAINING` | 正在终止。不再放置新 Actor，已绑定的 Actor 会保留直至被挂起；状态单向不可逆。 |

`kubectl ate get worker` 会输出该状态，并附带已绑定的 Actor 数以及相对于总容量已预留的 CPU 与内存。

## 挂起的持久化模式 {#s-ref-states-durability-modes-of-a-suspend}

| 取值 | CLI 参数 | 何时返回 |
|---|---|---|
| `DURABILITY_MODE_ASYNCHRONOUS` | `--mode async`（默认） | 当快照写入节点本地时立即返回。 |
| `DURABILITY_MODE_SYNCHRONOUS` | `--mode sync` | 当新快照写入存储桶后返回。若 Actor 本身已挂起则直接原样返回，此时其快照仍可能仅待上传于节点本地。 |

Sources: capture/lab/P-node-loss/74-second-revert.tsv, capture/lab/P-node-loss/88-pending-snapshot-node-returns.tsv, capture/lab/P-node-loss/return-b60.tsv, capture/lab/summary/node-loss-x86.json, capture/lab/V-validation/11-process-exit-long-watch/10-watch.tsv, v1.0.0 标签处的 api/ateapi/v1/ateapi.proto（ActorState、SnapshotStorageState、SnapshotOwner、SnapshotFidelity、WorkerState、DurabilityMode 枚举及 RevertActor 与 SuspendActor 注释）、cmd/ateapi/internal/controlapi/workflow_resume.go、workflow_suspend.go 与 workflow_revert.go 以及 docs/reference/api-guide.md；capture/lab/L-gaps/multinode/70-stop-after-upload.tsv, capture/lab/L-gaps/multinode/90-stop-while-running.tsv, capture/lab/L-gaps/multinode/93-after-node-return.tsv, capture/lab/B-lifecycle/10-trace.tsv, capture/lab/B-lifecycle/20-trace-ops.tsv, capture/lab/D-durability/10-watch-part1.tsv, capture/lab/D-durability/10-watch-part2.tsv, capture/lab/D-durability/30-local-loss.tsv, capture/lab/D-durability/46-after-reboot-followup.txt, capture/lab/J-container-death/10-trace.tsv, capture/lab/E-dependency-loss/21-nonsteady-actors-after.txt, capture/lab/summary/failures-x86.json。
