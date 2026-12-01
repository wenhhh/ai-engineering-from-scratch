# 故障演练

> 单个脚本在测试集群上依次触发六种故障，并打印每一种故障的症状、状态、修复命令与恢复耗时。

你的第一次 Actor 崩溃总会来得很不凑巧：用户报告 503，日志里却是一堆你从未见过的报错文本。其实你今天就能在没人依赖的测试集群上、花大约一分钟亲眼见识这每一种报错文本。

学完本节后，你可以在自己的集群上重现本手册覆盖的六种故障，还能把你的恢复时间与我们的实测对比，明确每种症状各自对应哪条修复命令。

## 演练脚本的原理 {#s-a-failure-drill-what-the-drill-does}

**故障演练（Failure drill）：** 在一个允许损坏的集群上刻意触发每一种已知故障，并记录客户端所见现象的脚本。

演练使用一个小型 Actor。它会统计请求次数，并提供两个额外路径：请求 `/exit` 会终止进程，请求 `/oom` 会持续分配内存直至沙箱将其杀死。Worker 池包含两个 Worker，每个只能容纳 1 个 Actor，因此很容易把池填满。

```figure
id: fig-9-4
kind: timeline
title: 六种故障：从出现症状到首次正常响应
claim: 六种故障在执行修复后均于 1 秒内恢复正常应答，且只有一种故障需要两条修复命令。
caption: 从左到右阅读。玫瑰色标记表示首次失败请求，标签注明修复方式，绿色标记表示修复后的首次正常响应。数据来自 capture/lab/summary/demos-x86.json。
```

脚本为每种场景打印同样的五项事实：症状（symptom）是首次失败请求的状态码、耗时与响应体；状态（state）是 `kubectl ate get actor` 报告的状态；修复（fix）是我们运行的命令；恢复行（recover）是修复后首个返回 200 的请求。

```bash
export REGISTRY=localhost:5001
export KIND_NODE=kind-control-plane
./drill.sh setup
./drill.sh run | tee my-drill.log
```

这套 Shell 脚本约 200 行，测试 Actor 为 45 行 Python，均位于[故障演练目录](manuals/agent-substrate-101/capture/demos/failure-drill)。每个场景的核心代码都很简短，下面是第一个场景：

```bash
actor d1 8701
call 8701 / > /dev/null
pod=$(K get actor d1 -a "$SPACE" | awk 'NR == 2 { print $5 }' | cut -d/ -f2)
kubectl -n "$SPACE" delete pod "$pod" --grace-period=0 --force
report detect "CRASHED after $(wait_state d1 ACTOR_STATE_CRASHED)"
report symptom "$(call 8701 /)"
K revert actor d1 -a "$SPACE"
report recover "$(call 8701 /)"
```

## 录制实测结果 {#s-a-failure-drill-the-recorded-run}

**我们实测**了一轮完整演练：环境为第二台 x86 服务器虚拟机（16 vCPU，31 GB），Substrate 使用发布镜像与 Envoy 数据面。六个场景总计耗时 70 秒。

其中三种场景无需人工干预就会进入 `ACTOR_STATE_CRASHED`，各自只需一条命令即可修复。

```listing
title: 被删除的 Worker Pod、丢失的快照与超出内存限制的 Actor
source: capture/lab/N-demos/failure-drill/drill-run.log
lang: text
note: 场景 1、2 与 4；过长行在省略号处截断。
---
== 1 worker pod deleted under a running actor
  detect    CRASHED after 0.2 s
  symptom   503 in 0.073744 s: actor demo-drill/d1 unavailable: AssignWorker prerequisite not met for Actor: demo-dril …
  state     ACTOR_STATE_CRASHED
  fix       kubectl ate revert actor d1 -a demo-drill (0.2 s)
  recover   200 in 0.327434 s: count=1 process_age_s=27.9
== 2 node-local snapshot removed before the upload
  symptom   500 in 0.078639 s: error resuming actor demo-drill/d2
  state     ACTOR_STATE_CRASHED
  fix       kubectl ate revert actor d2 -a demo-drill (0.2 s)
  recover   200 in 0.413543 s: count=4 process_age_s=32.3 (durable snapshot held count=3)
…
== 4 the actor uses more memory than its limit
  detect    CRASHED after 2.9 s
  symptom   503 in 0.062056 s: actor demo-drill/d4 unavailable: AssignWorker prerequisite not met for Actor: demo-dril …
  state     ACTOR_STATE_CRASHED
  fix       kubectl ate revert actor d4 -a demo-drill (0.2 s)
  recover   200 in 0.364615 s: count=1 process_age_s=47.3 (new actor from the golden snapshot)
```

请仔细看上面三行恢复记录，因为每个 Actor 回到的是不同的历史点：场景 1 的 Actor 没有自己的快照，因此从黄金快照重启，计数回到 1；场景 2 的 Actor 有一份计数值为 3 的持久化快照，恢复后应答 4，故障前第 4、5 次调用的状态已经丢失。[CRASHED 与 RevertActor](#s-crashed-and-revertactor) 解释了这一规则。

第三个场景是最值得反复练习的：沙箱内的进程已退出，Substrate 却毫无察觉。

```listing
title: 进程退出后 Actor 仍停留在运行状态
source: capture/lab/N-demos/failure-drill/drill-run.log
lang: text
note: 场景 3；过长行在省略号处截断。
---
== 3 the actor process exits inside the sandbox
  symptom   503 in 0.055202 s: upstream connect error or disconnect/reset before headers. reset reason: connection ter …
  state     ACTOR_STATE_RUNNING (5 s after the exit)
  detect    suspend fails, state ACTOR_STATE_CRASHED
  fix       kubectl ate suspend actor d3, then kubectl ate revert actor d3 (0.7 s)
  recover   200 in 0.408503 s: count=2 process_age_s=41.6 (durable snapshot held count=1)
```

进程退出 5 秒后，状态依然显示 `ACTOR_STATE_RUNNING`，而每个请求都会收到来自代理的 503。演练脚本调用 `SuspendActor` 迫使 Substrate 去检查沙箱；该调用失败后，状态才变成崩溃，接着回退便能生效。两条命令合计耗时 0.7 秒。

最后两个场景不属于崩溃，没有任何 Actor 需要回退。

```listing
title: 满载的 Worker 池与断连 30 秒的 Postgres
source: capture/lab/N-demos/failure-drill/drill-run.log
lang: text
note: 场景 5 与 6；过长行在省略号处截断。
---
== 5 more running actors than the pool has room for
  symptom   503 in 5.050146 s: actor demo-drill/d5c unavailable: no worker has room for the actor
  state     d5a ACTOR_STATE_RUNNING, d5b ACTOR_STATE_RUNNING, d5c ACTOR_STATE_SUSPENDED
  fix       kubectl ate suspend actor d5a -a demo-drill (0.4 s)
  recover   200 in 0.321061 s: count=1 process_age_s=58.1
== 6 Postgres is away for 30 s
  symptom   running actor: 503 in 5.055445 s: actor demo-drill/d6 unavailable
  symptom   suspended actor: 503 in 5.053930 s: actor demo-drill/d6s unavailable
  state     kubectl ate get actor fails: Error: failed to connect to ate-api-server: no ready api pods in ate-system
  fix       kubectl -n ate-system scale statefulset postgres --replicas=1 (ready after 2.1 s)
  recover   running actor answers after 0.9 s
  recover   suspended actor answers after 0.4 s
  state     d6 ACTOR_STATE_RUNNING, d6s ACTOR_STATE_RUNNING
total 70 s
```

Worker 池满载时会在耗尽 5 秒驻留预算后返回 503，挂起另一个 Actor 即可腾出空间。当 Postgres 离线时，运行中的 Actor 与已挂起的 Actor 都会在 5 秒后返回 503；此时 CLI 也会失败，因为它找不到处于 Ready 状态的 `ate-api-server` Pod 来建立端口转发。

## 本次演练对前文的补充 {#s-a-failure-drill-what-our-run-adds-to-the-earlier-sections}

本次演练运行在与第 3 部分及第 8 部分不同的虚拟机与安装实例上。在六个场景中，有五个场景的症状文本与状态完全吻合；唯有 Postgres 场景表现不同，因此两套症状现象你都需要掌握。

| | 本节故障演练 | [依赖项故障](#s-when-a-dependency-is-down) 中的依赖测试 |
|---|---|---|
| 测试机器 | 第二台 x86 服务器虚拟机（16 vCPU，31 GB） | 第二台 x86 服务器虚拟机（16 vCPU，23 GB） |
| Postgres 离线时长 | 约 30 s | 61 s |
| 运行中的 Actor | 5.06 s 后返回 503，`actor demo-drill/d6 unavailable` | 一直挂起直至客户端 9 s 超时，随后返回 500 `error resuming actor`，无 503 |
| 已挂起的 Actor | 5.05 s 后返回 503，`actor demo-drill/d6s unavailable` | 5 s 后返回带相同 `unavailable` 文本的 503，或返回 500 `error resuming actor` |
| 首次成功恢复 | Postgres 就绪后 0.4 s | Postgres 就绪后 27 s |

因此，Postgres 故障对运行中 Actor 而言可能呈现两种模式之一：一种是先卡死直至超时再返回 500；另一种是 5 秒后返回带 `unavailable` 的 503——而后者也正是 `ate-api-server` 离线时的报错文本。无论见到哪一种，都要同时检查数据库与 `ate-api-server` Pod。

两次运行的差异在于测试机器、安装实例以及故障时长。我们不直接横向对比两者的秒数，也尚未定位究竟是哪一个条件改变了症状表现。在规划时请按更长的恢复时间来做打算。

## 演练局限 {#s-a-failure-drill-limits-of-the-drill}

- 它依赖 kind 集群，因为场景 2 会在节点容器内部删除一个目录。
- 它没有重启节点，也没有停止 `ate-api-server` 或 Kubernetes API server；这些实验在第 8 部分。
- 它只使用了一个小型 Actor；内存更大的 Actor 在每次恢复时需要更多时间。
- 它通过缩容到零来停止 Postgres；网络故障或磁盘变慢在客户端看来可能表现不同。

## 生产环境改造建议 {#s-a-failure-drill-what-to-change-for-production}

切勿在承载真实用户的集群上运行演练。应当在每次升级 Substrate 后在预发布（staging）集群上跑一遍并保留日志。一旦日志中出现变化的症状文本或新状态，就意味着你的告警规则和值班手册（runbook）需要同步更新。

把你自己的 Actor 也接入演练：将模板中的镜像替换成你的业务镜像，验证在回退到较旧快照后你的应用行为是否符合预期。

```takeaways
- 在首次线上故障发生前先在测试集群跑通演练，并妥善保存日志。
- 按报错文本匹配修复动作：Actor 崩溃就执行回退，池满就挂起其他 Actor。
- 当运行中的 Actor 返回 `upstream connect error` 且 Postgres 正常时，先执行挂起，再执行回退。
- 每次升级之后重新运行演练，并比对症状文本是否发生变化。
```

Sources: capture/lab/N-demos/failure-drill/drill-run.log, capture/lab/summary/demos-x86.json, capture/lab/E-dependency-loss/20-analysis.txt, capture/lab/summary/dependency-loss-x86.json, capture/demos/failure-drill/drill.sh, capture/demos/failure-drill/drill_actor.py, capture/lab/N-demos/install/steps.tsv（以上为数据与源码路径）
