# CRASHED 与 RevertActor

> 已崩溃的 Actor 会一直维持崩溃状态，直到你调用 RevertActor——该调用会把它退回到最近一次已完成的快照，并丢弃之后的所有调用。

集群里的一台节点在夜里重启了。早上起来，有些会话返回 503 并提示 `AssignWorker`，还有一个返回 503 并提示上游连接错误。`kubectl get pods` 显示所有 Pod 都处于 Running。Substrate 不会自己修复这些会话，新的请求也不会自动拉起它们。

学完本节后，你可以从报错文本判断 Actor 处于什么状态；你还可以用 `RevertActor` 将 Actor 恢复回来，并准确说出丢失了哪些调用。

## 进入 CRASHED 的每一种途径 {#s-crashed-and-revertactor-every-way-we-reached-crashed}

**ACTOR_STATE_CRASHED：** 当 Actor 的沙箱、Worker 或恢复过程丢失时进入的状态。该 Actor 没有关联的 Worker，其 `status.crash` 字段记录了崩溃时间和错误信息。

| 我们做了什么 | 调用方首次收到的响应 | `status.crash.message` |
|---|---|---|
| 删除了一个运行中 Actor 的 Worker Pod | 503，`AssignWorker prerequisite not met` | `worker pod went away while hosting the actor` |
| 在上传完成前删除节点上的快照，再发送请求 | 500，`error resuming actor lab-c/x1` | `resume failed: atelet Restore: snapshot` … `has no usable local copy and no uploaded copy` |
| 在上传完成前重启节点，再发送请求 | 500，`error resuming actor lab-c/r1` | `resume failed: atelet Restore: worker restore failed with a retryable error 3 times in a row, giving up` |
| 让 Actor 分配超过上限的内存 | 先 503 `upstream connect error`，随后 503 `AssignWorker prerequisite not met` | `killed for exceeding its memory limit` |
| 在 Actor 运行期间重启节点 | 503，`AssignWorker prerequisite not met` | 我们未做记录 |

第一行是最直接的情况，Actor 对象清楚地记录了经过：

```listing
title: 删除 Worker Pod 后 my-counter-1 的状态
source: capture/lab/B-lifecycle/25-actor-crashed.yaml
lang: yaml
note: 省略了两部分之间的快照列表。
---
status:
  assignedNode: kind-control-plane
  crash:
    crashTime: "2026-11-12T10:30:11.170436971Z"
    message: worker pod went away while hosting the actor
  lastAssignedGeneration: 3
  …
  state: ACTOR_STATE_CRASHED
```

第二行和第三行则是异步挂起的代价。在这两种情况中，最新快照的状态都是 `SNAPSHOT_STORAGE_STATE_PENDING`，因此唯一副本只存在于单台节点上。在出事之前，Actor 表面上看起来完全正常，状态也是 `ACTOR_STATE_SUSPENDED`。直到下一个试图唤醒它的请求发现快照丢失，才把它标记为崩溃：

```listing
title: pending 快照丢失后，下一个请求导致 Actor 崩溃
source: capture/lab/D-durability/30-local-loss.tsv
lang: text
note: 节选自 Actor x1 的六行记录，省略了两条状态行中的快照列。
---
2026-11-12T11:30:18.606Z	x1	removed-node-local-snapshot	uid 085b45fb-edb9-4523-ad30-3da55b3f34f0
2026-11-12T11:30:18.708Z	x1	call-after-loss	500	0.082402	error resuming actor lab-c/x1
2026-11-12T11:30:18.911Z	x1	state	ACTOR_STATE_CRASHED	kind-control-plane	…
2026-11-12T11:30:23.997Z	x1	call-again	503	0.063957	actor lab-c/x1 unavailable: AssignWorker prerequisite not met for Actor: lab-c/x1 (got: ACTOR_STATE_CRASHED, want ACTOR_STATE_SUSPENDED)
…
2026-11-12T11:30:25.241Z	x1	call-after-revert	200	0.416152	count=4 mb=50 fill=random sum=6296 process_age_s=0.8
2026-11-12T11:30:25.434Z	x1	state	ACTOR_STATE_RUNNING	kind-control-plane	…
```

Substrate 不会自动退回使用较早的已完成快照。明明对象存储里就有一份，请求依然失败了。

节点重启这一行还有一个表格没体现出的细节。

**我们实测**过一次 x86 服务器客户机上的节点重启。Kubernetes API 在 8 秒后恢复响应，全部 Pod 在 147 秒后进入 Running。我们在不到两秒后就发送了请求。崩溃信息里并没有写快照丢失，而是写着恢复连续三次失败，因为 Worker 尚未完成注册。也就是说，节点重启后过早到达的请求也会把挂起状态的 Actor 打崩溃；至于等更久再发请求会怎样，我们当时没有测试。

有一件事没有导致任何崩溃：我们在快照处于 pending 时删除了 atelet Pod，结果下一个请求依然返回 200 且计数完好。因为快照保存在节点磁盘上，而不是 atelet 进程里。

## 调用方看到什么 {#s-crashed-and-revertactor-what-the-caller-sees}

有两类报错文本会告诉你 Actor 已经崩溃：

- 状态码 500 的 `error resuming actor <atespace>/<name>`：只有发现快照丢失的那一个请求会收到这条文本。
- 状态码 503 的 `actor <atespace>/<name> unavailable: AssignWorker prerequisite not met for Actor: <atespace>/<name> (got: ACTOR_STATE_CRASHED, want ACTOR_STATE_SUSPENDED)`：此后所有请求都会立即收到这条文本。

`kubectl ate resume actor` 同样会被拒绝，返回同一段文本以及 gRPC 错误码 `FailedPrecondition`：

```listing
title: 针对已崩溃 Actor 的恢复请求被拒绝
source: capture/lab/B-lifecycle/20-trace-ops.tsv
lang: text
note: 单行记录。我们的追踪脚本只保留了输出的前 200 个字符，因此末尾的状态名被截断。
---
2026-11-12T10:30:17.301Z	resume-while-crashed	0.207s	Error: failed to resume actor: rpc error: code = FailedPrecondition desc = AssignWorker prerequisite not met for Actor: ate-demo-counter/my-counter-1 (got: ACTOR_STATE_CRASHED, want ACTOR_STATE_SUSPEN
```

再怎么重试都没用。千万不要把这个 503 和资源池满载时的 503 放进同一个重试循环里。

## 状态还是运行中，沙箱却已死亡 {#s-crashed-and-revertactor-running-in-the-state-dead-in-the-sandbox}

有一种故障根本不会进入 `ACTOR_STATE_CRASHED`。我们让一个 Actor 直接调用 `os.Exit(3)`：

```listing
title: 进程退出后 Actor 仍保持 RUNNING
source: capture/lab/J-container-death/10-trace.tsv
lang: text
note: 节选自 Actor j1 的五行记录。文件中紧随其后还有五组第二行与第三行的配对。省略了快照列与错误末尾。
---
2026-11-12T11:30:45.229Z	j1	exit-request	200	0.065314	exiting with code 3
2026-11-12T11:30:47.441Z	j1	state	ACTOR_STATE_RUNNING	kind-control-plane	…
2026-11-12T11:30:47.518Z	j1	call	503	0.058459	upstream connect error or disconnect/reset before headers. reset reason: connection termination
…
2026-11-12T11:31:00.122Z	j1	suspend-attempt	Error: failed to suspend actor: rpc error: code = Internal desc = internal server error: workflow failed at step CallAteletSuspend: actor lab-c/j1 crashed…
2026-11-12T11:31:00.333Z	j1	state	ACTOR_STATE_CRASHED	kind-control-plane	…
```

**我们实测**过 x86 服务器客户机上两种死亡方式各 1 个 Actor。进程主动退出后，在 14 秒内的 6 次采样中状态全部为 `ACTOR_STATE_RUNNING`，且全部 6 次请求都收到了 Envoy 返回的 503。而内存超限被杀（OOM）则不同：Substrate 在触发内存分配的请求发出 2.3 秒后就记录了崩溃，只有落在这个时间差里的 1 次请求收到了 Envoy 的错误文本。

14 秒说明不了全部问题，于是我们又重复了进程退出实验并持续观察了 20 分钟：其中一个 Actor 不接收任何请求，另一个 Actor 每 60 秒接收一次请求。

```listing
title: 退出 20 分钟后执行一次挂起
source: capture/lab/V-validation/11-process-exit-long-watch/10-watch.tsv
lang: text
note: 节选自不接收请求的 Actor e1 的六行记录。省略了中间 80 行状态记录，它们全为 ACTOR_STATE_RUNNING；也省略了快照列与错误末尾。
---
2026-11-12T12:45:20.264Z	e1	exit-request	200	0.068987	exiting with code 3
2026-11-12T12:45:36.467Z	e1	state	ACTOR_STATE_RUNNING	kind-control-plane	…
…
2026-11-12T13:05:57.588Z	e1	call-after-watch	503	0.070948	upstream connect error or disconnect/reset before headers. reset reason: connection termination
2026-11-12T13:05:57.886Z	e1	suspend-attempt	Error: failed to suspend actor: rpc error: code = Internal desc = internal server error: workflow failed at step CallAteletSuspend: actor lab-v/e1 crashed…
2026-11-12T13:05:58.168Z	e1	state	ACTOR_STATE_CRASHED	kind-control-plane	…
2026-11-12T13:05:58.604Z	e1	after-revert	ACTOR_STATE_SUSPENDED	-	…
```

**我们实测**了 x86 服务器客户机（24 vCPU、47 GB、嵌套 KVM）上的这两个 Actor，在进程退出后持续观察了 20 分 36 秒。每隔 15 秒采样一次，两个 Actor 在全部 81 次与 80 次采样中均保持 `ACTOR_STATE_RUNNING`；发往第二个 Actor 的全部 20 次请求均返回了 Envoy 的 503。观察结束后首次尝试挂起失败，并将 Actor 标记为崩溃；随后一次回退将其恢复为 `ACTOR_STATE_SUSPENDED`，再下一个请求便成功返回 200 并保留了上一次持久化快照时的计数。

可见，无论有没有请求，Substrate 在 20 分钟内都不会自行发现进程退出。不仅如此，每个已经死掉的 Actor 在这整段时间里还一直占着 Worker 的一颗 CPU，[第 4.5 节](#s-sizing-a-pool)会将这算进容量损耗。更长时间的观察以及 Worker 重启的影响留待下一版测试。

两次实验中，都是挂起操作发现了进程退出——检查点制作失败，失败的挂起随即把 Actor 标记为已崩溃。

你的编排框架必须处理好进程退出的情况。如果请求返回 `upstream connect error` 而状态仍是 `ACTOR_STATE_RUNNING`，请调用 `SuspendActor` 并预期它会失败。在每轮任务结束后都会挂起 Actor 的编排框架无需额外代码就能自动触发这一步。

## 停机节点上的 Actor {#s-crashed-and-revertactor-an-actor-on-a-node-that-stops}

当一台节点停机且不再恢复时，还会出现另外三种情况，而且没有一种在一开始就显示为 `ACTOR_STATE_CRASHED`。我们在双 Worker 节点集群上停止了其中一台节点并实测了这些情况，时间线与调度器视角见[调度与放置](#s-placement)。

| 节点停机时 Actor 的状态 | 你看到的状态 | 请求或调用返回的文本 |
|---|---|---|
| 已挂起，随后有新请求到达 | 持续数分钟处于 `ACTOR_STATE_RESUMING`，之后变为 `ACTOR_STATE_CRASHED` | 客户端先超时收到 504，5 至 8 秒后收到 503 `actor lab-n/u1 unavailable` |
| 运行中 | `ACTOR_STATE_RUNNING` | 503 `upstream connect error or disconnect/reset before headers. reset reason: connection termination` |
| 上述任一状态，此时调用 `revert` | `ACTOR_STATE_RESUMING` 或 `ACTOR_STATE_REVERTING` | `another operation is in progress for this actor`，或 `is not in a revertable state (got: ACTOR_STATE_RESUMING`，或 `while calling atelet Terminate` |

**我们实测**过第二台 x86 服务器客户机（16 vCPU、23 GB）上的这些情况，使用 gVisor，每种情况各 1 个 Actor。对于带有已完成快照的已挂起 Actor，在收到首个请求后于 `ACTOR_STATE_RESUMING` 停留了 5 分 33 秒，在停机命令发出 5 分 44 秒后进入崩溃状态。对于带有 pending 快照的已挂起 Actor，停机命令发出 10 分 42 秒后它仍停留在 `ACTOR_STATE_RESUMING`（其中最后 8 分 43 秒未收到请求）。运行中的 Actor 在 10 分钟和 150 次探测请求期间始终保持 `ACTOR_STATE_RUNNING`。

```listing
title: 节点宕机期间两次回退均被拒绝
source: capture/lab/L-gaps/multinode/80-stop-before-upload.tsv
lang: text
note: 节选自 Actor p3 的五行记录。省略了两次回退之间的请求与 10 分钟间隔。追踪脚本保留了每条 CLI 错误的前 200 个字符。
---
2026-11-12T12:22:55.258Z	node-stop	docker stop multi-worker2
2026-11-12T12:23:15.930Z	first-request	504	10.054853		|	ACTOR_STATE_RESUMING	multi-worker2	SNAPSHOT_OWNER_ACTOR:SNAPSHOT_STORAGE_STATE_COMPLETED:gen2:-,SNAPSHOT_OWNER_ACTOR:SNAPSHOT_STORAGE_STATE_PENDING:gen3:multi-worker2
2026-11-12T12:23:16.115Z	revert-attempt-1	Error: failed to revert actor: rpc error: code = Aborted desc = another operation is in progress for this actor 
…
2026-11-12T12:33:37.802Z	revert-attempt-2	Error: failed to revert actor: rpc error: code = FailedPrecondition desc = Actor lab-n/p3 is not in a revertable state (got: ACTOR_STATE_RESUMING, want one of [ACTOR_STATE_RUNNING ACTOR_STATE_CRASHED], or ACTOR_STATE_SUS
2026-11-12T12:33:38.407Z	probe-after-revert	503	0.193436	actor lab-n/p3 unavailable: AssignWorker prerequisite not met for Actor: lab-n/p3 (got: ACTOR_STATE_CRASHED, want ACTOR_STATE_SUSPENDED)	|	ACTOR_STATE_CRASHED	multi-worker2	SNAPSHOT_OWNER_ACTOR:SNAPSHOT_STORAGE_STATE_COMPLETED:gen2:-,SNAPSHOT_OWNER_ACTOR:SNAPSHOT_STORAGE_STATE_PENDING:gen3:multi-worker2
```

从这些实验可以总结出三条规律：

- **长时间停留在 `ACTOR_STATE_RESUMING` 是一个故障信号。** 小型 Actor 的正常恢复不到一秒，而这个状态却持续了好几分钟。第一次实验中，Actor 是在 Kubernetes 驱逐 Worker Pod（即节点变为 `NotReady` 5 分钟后）的一秒后才被标记崩溃；如果没有请求进来，没有任何机制会让它脱离那个状态。
- **停机节点上原本运行中的 Actor 不会被自动标记为崩溃。** 调用方收到的是与进程退出相同的报错文本。要区分这两种情况，请运行 `kubectl ate get workers`：如果节点已停机，该 Worker 要么显示为 `WORKER_STATE_UNAVAILABLE`，要么已从列表中消失。
- **节点宕机期间执行回退于事无补。** 在三个 Actor 的 4 次尝试中，回退要么直接失败，要么没有持久效果。对运行中 Actor 执行回退还会把它留在 `ACTOR_STATE_REVERTING`，此后每个请求都会收到带 `(got: ACTOR_STATE_REVERTING, want ACTOR_STATE_SUSPENDED)` 的 503。

脱离 `ACTOR_STATE_REVERTING` 的办法是再次执行回退——但必须等到节点恢复之后。`RevertActor` 接受已经处于该状态的 Actor，并从上次失败的步骤继续执行 {{code}}。后续的一组节点停机用例验证了这一点。

**我们实测**过一个使用 `--mode sync` 挂起的 Actor，环境为第二台 x86 服务器客户机（16 vCPU、23 GB），在一次测试中发起了五次回退。第一次回退在停机命令后 10 秒发起，20.2 秒后失败并将 Actor 留在 `ACTOR_STATE_REVERTING`。随后在 50 秒、71 秒和 371 秒时发起的三次回退都在 0.2 秒内失败。接着我们重新启动节点，15 秒后其 `atelet` 恢复运行，此时 Actor 已变成 `ACTOR_STATE_CRASHED`。第五次回退在 0.2 秒内成功返回，紧接着下一个请求在另一台节点上耗时 0.47 秒返回了 200。

```listing
title: 节点宕机期间四次回退失败，节点恢复后第五次成功
source: capture/lab/P-node-loss/74-second-revert.tsv
lang: text
note: 节选自 Actor i9 的六行记录。各列依次为时间、距停机命令的秒数、事件及详情。每条错误在失败调用名称后截断，第五次回退的 Actor 行也已截断。
---
2026-11-12T14:51:05.501Z	t=30.6	revert-1-right-after-stop	20.2 s | Error: failed to revert actor: rpc error: code = Unavailable desc = while calling atelet Terminate: …
2026-11-12T14:51:24.853Z	t=50.0	revert-2-after-workers-unavailable	0.2 s | Error: failed to revert actor: rpc error: code = Unavailable desc = while calling atelet Terminate: …
…
2026-11-12T14:56:45.527Z	t=370.7	revert-4-after-eviction	0.2 s | Error: failed to revert actor: rpc error: code = Unavailable desc = while calling atelet Terminate: …
…
2026-11-12T14:57:00.955Z	t=386.1	atelet-on-node-running	atelet-gsmxg:Running atelet-tfq5g:Running 
2026-11-12T14:57:01.180Z	t=386.3	state-before-revert-5	ACTOR_STATE_CRASHED	multi-worker2	SNAPSHOT_OWNER_ACTOR:SNAPSHOT_STORAGE_STATE_COMPLETED:gen2:multi-worker2
2026-11-12T14:57:01.440Z	t=386.6	revert-5-after-node-return	0.2 s | ATESPACE   NAME   TEMPLATE      STATE                   WORKER POD   WORKER IPS   VERSION   AGE lab-n      i9     lab-n/nb-50   ACTOR_STATE_SUSPENDED   <none> …
```

因此，节点宕机期间反复执行回退根本完不成清理。在其他测试用例中，对处于 `ACTOR_STATE_REVERTING` 的 Actor 连续执行 3 到 28 次额外回退同样全部失败——每次失败都只是多调用了一次根本不在线的 `atelet`。

节点恢复后的结果也有一个需要注意的细节：在早先的四个测试用例中，节点重启 216 到 223 秒后（期间未发送任何命令），Actor 依然显示为 `ACTOR_STATE_REVERTING`。在那几个用例里，资源池 Pod 此前已被驱逐，节点回来时上面还没有池 Pod，随后我们的清理脚本删掉了这些 Actor，没有逐一记录后续结果。也就是说，节点恢复后这个状态在一次实验中自己消除了，而在另外四次实验中没有。因此节点恢复后请先查看状态，如果仍停留在 `ACTOR_STATE_REVERTING`，请再发一次回退。

早期实验留下的一种可行路径也已得到实测验证：只要等到 Worker 显示为 `WORKER_STATE_UNAVAILABLE` 后再执行回退，就能成功解救一类特定的 Actor——即使用 `--mode sync` 挂起且在节点停机后未收到过任何请求的 Actor。该次操作耗时 7.1 秒，随后下一个请求便成功运行在了另一台节点上。[第 8.2 节](#s-when-a-dependency-is-down)给出了涵盖所有场景的处置手册。

**切勿回退按默认异步模式挂起的 Actor。** 它的最新快照仍以 `PENDING` 状态保存在停机节点上，节点回来后它也会一起回来。在一次实验中，节点在 81 秒后重新启动；未执行回退直接发送的请求在 0.36 秒内返回 200，计数从 5 延续到了 6。而同一状态下的另一个 Actor 被先执行了回退，结果它下一次回复的计数是 4——上一次持久化快照之后的那两次调用全部丢失了。

## RevertActor {#s-crashed-and-revertactor-revertactor}

**RevertActor：** 丢弃 Actor 当前的执行状态，将其退回到最近一次已完成的持久化快照并置为 `ACTOR_STATE_SUSPENDED` 的调用。它接受已崩溃的 Actor、运行中的 Actor，以及最新快照留在节点上的已挂起 Actor {{docs}}；也接受处于 `ACTOR_STATE_REVERTING` 的 Actor，以便你在失败后重新发起回退 {{code}}——在我们的实验中，这第二次回退只有等原节点恢复上线后才能成功。

回退会停止所有相关沙箱、清理节点上的快照文件，并删除尚未完成的上传任务 {{docs}}。之后 Actor 会解除节点绑定，下一个请求到来时再从对象存储恢复。

| 实验场景 | 最近一次已完成快照 | 之后发出的调用 | 回退后的首次响应 |
|---|---|---|---|
| 删除 Worker Pod | 计数 8 | 9、10、11 | 计数 9 |
| 删除节点上的快照 | 计数 3 | 4、5 | 计数 4 |
| 重启节点 | 计数 3 | 4、5 | 计数 4 |

第三列中的调用全部丢失，Actor 在响应时会表现得像这些调用从未发生过一样。

**我们实测**过 x86 服务器客户机上计数器 Actor 的一次回退：`kubectl ate revert actor` 在 0.22 秒内返回；在三次测试中，回退后的首个请求分别耗时 0.38 至 0.42 秒。而在节点重启那次测试中，回退后的首个请求等了 5 秒，然后收到 `no worker has room for the actor`，尽管所有 Pod 都已在运行。78 秒后再次发送请求才返回 200。[调度与放置](#s-placement)解释了这个 503：在控制面恢复后的若干秒内，资源池中还没有进入 Active 状态的 Worker。

回退只倒转 Actor 自身。Actor 在快照之后已经发起过的工具调用依然保留其外部副作用，外部卷中的内容也会保持不变 {{docs}}。外部卷的实测计划在下一版补充。

```figure
id: fig-3-5
kind: decision
title: 我的 Actor 返回了 503 或 500
claim: 错误文本指明了 Actor 的状态，而状态指明了唯一有效的修复调用。
caption: 每行从左向右阅读。玫瑰红方框表示错误与失败状态，最后一行表示资源池满载但 Actor 本身健康。秒数源自我们在 x86 服务器客户机上的实测。数据来自 capture/lab/D-durability/30-local-loss.tsv、capture/lab/J-container-death/10-trace.tsv 与 capture/lab/D-durability/10-watch-part1.tsv。
```

我们的立场：必须在你的编排框架中定义崩溃后的处理策略，因为 Substrate 不会替你决定。在我们重启节点后，`my-counter-1` 一直停在崩溃状态，直到我们手动执行回退。如果你的 Actor 最近几步调用即使重放也不会产生重复副作用，那么自动化执行回退是安全的——但已经执行过的工具调用不会回滚，所以工具本身必须具备幂等性。对于任何其他类型的 Actor，请务必在每个不能丢失的关键节点使用 `--mode sync` 挂起。

```takeaways
- 先读报错文本：AssignWorker 在 got 之后给出了状态，upstream connect error 则意味着进程或节点已死。
- 对已崩溃的 Actor 调用 kubectl ate revert actor，因为恢复调用会被直接拒绝。
- 当运行中的 Actor 返回 503 时调用 SuspendActor，让 Substrate 将其标记为崩溃。
- 记住在执行回退后，自上一次 COMPLETED 快照以来的所有调用都会丢失。
- 节点重启后，等 Worker 完成注册后再发送请求。
- 不要把崩溃产生的 503 放进处理满载资源池的重试循环中。
- 把长时间停留在 RESUMING 的 Actor 视作滞留在宕机节点上，并检查其 Worker 状态。
- 只有当 Actor 经过 sync 挂起、之后无新请求且 Worker 已变为不可用时，才在节点停机期间执行回退。
- 节点恢复上线后，若 Actor 仍处于 REVERTING，再次发送回退。
- 当节点宕机时，切勿对按默认模式挂起的 Actor 执行回退。
```

Sources: 见 capture/lab/summary/failures-x86.json、capture/lab/B-lifecycle/20-trace-ops.tsv、capture/lab/B-lifecycle/25-actor-crashed.yaml、capture/lab/B-lifecycle/26-actor-after-revert.yaml、capture/lab/D-durability/30-local-loss.tsv、capture/lab/D-durability/32-x1-after-loss.yaml、capture/lab/D-durability/34-x2-atelet-restart.log、capture/lab/D-durability/40-node-reboot.tsv、capture/lab/D-durability/44-r1-after-reboot.yaml、capture/lab/D-durability/46-after-reboot-followup.txt、capture/lab/D-durability/10-watch-part1.tsv、capture/lab/J-container-death/10-trace.tsv、capture/lab/J-container-death/14-j2-after-oom.yaml、capture/lab/V-validation/11-process-exit-long-watch/10-watch.tsv、capture/lab/V-validation/11-process-exit-long-watch/11-workers-end.txt、capture/lab/L-gaps/multinode/70-stop-after-upload.tsv、capture/lab/L-gaps/multinode/75-stop-after-upload-revert.tsv、capture/lab/L-gaps/multinode/80-stop-before-upload.tsv、capture/lab/L-gaps/multinode/90-stop-while-running.tsv、capture/lab/L-gaps/multinode/98-worker-state-rpcs.log、capture/lab/P-node-loss/74-second-revert.tsv、capture/lab/P-node-loss/10-a-quiet-revert.tsv、capture/lab/P-node-loss/88-pending-snapshot-node-returns.tsv、capture/lab/P-node-loss/return-b60.tsv、capture/lab/P-node-loss/return-bevict.tsv、capture/lab/P-node-loss/return-cquiet.tsv、capture/lab/P-node-loss/return-creq.tsv、capture/lab/summary/node-loss-x86.json；以及 Agent Substrate v1.0.0：api/ateapi/v1/ateapi.proto（ActorStatus.crash、RevertActorRequest、ReportActorCrashed）、cmd/ateapi/internal/controlapi/workflow_revert.go、docs/reference/api-guide.md（ResumeActor、RevertActor、Eviction）。
