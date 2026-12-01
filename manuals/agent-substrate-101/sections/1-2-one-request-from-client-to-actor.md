# 一次请求：从客户端到 Actor 再返回

> 发往已挂起 Actor 的请求会依次经过代理、`atenet-router`、`ate-api-server` 与 Postgres，再由 Worker 恢复该 Actor；而发往正在运行 Actor 的请求依然会询问这四个组件。

你执行了 `curl -X POST http://localhost:8000/` 并收到一个计数值。背后共有六个程序参与了这次请求，其中之一还在 Actor 运行前写入了数据库。当后续请求失败时，报错文本会点名其中某个程序，因此你必须清楚它们的先后顺序。

读完本节后，你可以说出单次请求经过的每一跳，并指出正在运行的 Actor 会跳过哪几步。你还能明确集群中哪些组件必须在线才能保证请求通过。

## 实测记录 {#s-one-request-from-client-to-actor-the-recording}

我们在 `ate-demo-counter` atespace 中创建了 `my-counter-1`，并启动 `kubectl ate proxy`。随后连续发送了五次请求。下面是记录文件的开头部分，各列依次为时间戳、事件类型、HTTP 状态码、客户端观测秒数以及响应体。

```listing
title: 发往新建 Actor 的五次请求
source: capture/lab/B-lifecycle/10-trace.tsv
lang: text
note: 追踪文件的前八行。分别在第一次请求前与第五次请求后读取了 Actor 状态。
---
ts	event	detail
2026-11-12T10:14:21.286Z	state	ACTOR_STATE_SUSPENDED	-
2026-11-12T10:14:21.837Z	call-1	200	0.358379	preserved memory count: 1 | preserved file counter: 1 | preserved rootfs counter: 1
2026-11-12T10:14:21.944Z	call-2	200	0.090770	preserved memory count: 2 | preserved file counter: 2 | preserved rootfs counter: 2
2026-11-12T10:14:22.030Z	call-3	200	0.066903	preserved memory count: 3 | preserved file counter: 3 | preserved rootfs counter: 3
2026-11-12T10:14:22.109Z	call-4	200	0.061842	preserved memory count: 4 | preserved file counter: 4 | preserved rootfs counter: 4
2026-11-12T10:14:22.196Z	call-5	200	0.068053	preserved memory count: 5 | preserved file counter: 5 | preserved rootfs counter: 5
2026-11-12T10:14:22.203Z	state	ACTOR_STATE_RUNNING	-
```

**我们实测**过这组请求（在配备 24 vCPU、47 GB 内存的 x86 服务器虚拟机上通过 `kubectl ate proxy` 运行一次）。第一次请求耗时 0.358 s，随后四次分别耗时 0.091 s、0.067 s、0.062 s 与 0.068 s。

第一次请求前 Actor 处于 `ACTOR_STATE_SUSPENDED`，第五次请求后处于 `ACTOR_STATE_RUNNING`。期间没有任何命令主动恢复它，是第一次请求触发了恢复。

## 逐跳解析 {#s-one-request-from-client-to-actor-hop-by-hop}

[图 1.2](#fig-1-2) 绘制了首次请求的完整路径，下述编号与图中行号一一对应。

```figure
id: fig-1-2
kind: sequence
title: 发往 my-counter-1 的首次请求
claim: 发往已挂起 Actor 的首次请求会促使路由器调用 ResumeActor，而 ate-api-server 会在转发请求前完成 Actor 恢复。
caption: 按编号从上到下阅读。每条生命线上方的小图标代表对应组件及其所属项目标识。只有第 2 行经过 kube-apiserver。第 5、6 行使用琥珀色编号，因为发往运行中 Actor 的请求会跳过这两步。第 6 行下方的注释给出了同一 Actor 后续某次恢复的耗时。数据源自 capture/lab/B-lifecycle/10-trace.tsv、capture/lab/B-lifecycle/12-actor-running.json 与 capture/lab/B-lifecycle/27-lifecycle.log。
```

1. `curl` 将请求发送到 `127.0.0.1:8000`，即 `kubectl ate proxy` 监听的地址。
2. 代理通过 Kubernetes API Server 打开一条通往 `atenet-router` 的端口转发，并在该转发隧道内携带客户端证书向路由器 8444 端口建立 mTLS CONNECT 隧道 {{code}}。
3. 路由器读取目标 Actor 标识，并向 `ate-api-server` 调用 `ResumeActor`。由于路由器自身不缓存 Actor 的运行位置，它对每次请求都会发起该调用 {{code}}。同一时刻发往同一个 Actor 的并发请求会合并共享一次调用。
4. `ate-api-server` 从 Postgres 读取该 Actor 行，发现状态为 `ACTOR_STATE_SUSPENDED`。
5. `ate-api-server` 获取该 Actor 的租约、挑选一个有空余容量的 Worker，并在同一个事务中将分配结果写入 Postgres {{code}}。
6. `ate-api-server` 通知所在节点上的 `atelet` 恢复快照。Worker 据此启动沙箱，Actor 状态随之变为 `ACTOR_STATE_RUNNING`。
7. `ate-api-server` 将 Actor 信息连同 Worker Pod 的 IP 地址和 Worker 身份返回给路由器。
8. 路由器向该 Worker Pod 的 8443 端口建立隧道并校验其身份，随后 Worker 将请求转发至 Actor 内部的 80 端口 {{code}}。
9. 响应沿原路返回。

新建 Actor 从未运行过，因此第 6 步使用的并非它自己的快照，而是所属模板的黄金快照，[第 3.1 节](#s-actortemplate-and-the-golden-snapshot)对此做了详细说明。第 7 步完成后，Actor 对象中就记录了如下分配信息：

```listing
title: 首次请求后的 Actor 对象
source: capture/lab/B-lifecycle/12-actor-running.json
lang: json
note: 节选自 Actor 对象。省略了 metadata、快照列表以及沙箱版本属性。
---
    "state": "ACTOR_STATE_RUNNING",
    "workerAssignment": {
      "nodeName": "kind-control-plane",
…
      "workerEpoch": "1",
      "workerNamespace": "ate-demo-counter",
      "workerPod": "counter-7cc7dcd596-ffxwt",
      "workerPodIps": [
        "10.244.0.23"
      ],
…
      "workerPool": "counter",
      "workerSpiffeId": "spiffe://cluster.local/ns/ate-demo-counter/sa/ateworker"
```

## 0.36 s 花在了哪里 {#s-one-request-from-client-to-actor-where-the-0-36-s-goes}

首次请求支付了恢复快照的开销，而后续四次请求没有。在这台虚拟机上，对于几乎不占内存的 Actor，两者之差约为 0.29 s。

Worker 会在开始恢复和完成恢复时各写一行日志。首次请求时我们没有保存这段日志，但在同一 Actor 后续另一次恢复时保存了日志：

```listing
title: 生命周期日志中的一次恢复记录
source: capture/lab/B-lifecycle/27-lifecycle.log
lang: text
note: 已裁剪每行中的 span 与 trace 字段。
---
{"time":"2026-11-12T10:30:17.846333794Z","message":"Actor restoring",…
{"time":"2026-11-12T10:30:18.098955499Z","message":"Actor restored",…
```

**我们实测**过那次恢复（在同一台虚拟机上运行一次）。两行日志相隔 0.253 s，而触发此次恢复的请求在客户端总共耗时 0.382 s。可见首次请求的耗时中约有三分之二花在恢复本身。

这一占比会随着 Actor 内存增长而上升。恢复过程需要读取 Actor 持有的内存，[第 3.3 节](#s-suspendactor-and-resumeactor)显示持有 1000 MiB 内存数据的 Actor 恢复耗时达 2.16 s。

## 发往正在运行 Actor 的请求 {#s-one-request-from-client-to-actor-a-request-to-a-running-actor}

发往正在运行 Actor 的请求仍需走完第 1 至第 4 步。`ate-api-server` 读取数据库记录，确认其为 `ACTOR_STATE_RUNNING` 后立即返回 {{code}}，跳过第 5 步与第 6 步。因此即使不需要恢复，每次请求仍要付出一次 `ate-api-server` 调用与一次 Postgres 读取。同时到达同一 Actor 的并发请求会共享这次调用。

我们记录中看到的约 0.06 s 延迟主要来自代理，而非 Substrate 本身。

**我们实测**过两条路径的耗时（在第二台 16 vCPU、23 GB 内存的 x86 虚拟机上，于实验前 30 s 内采集）。集群内 Pod 直接向路由器发送 30 次请求的中位耗时为 0.027 s；而通过 `kubectl ate proxy` 访问同一 Actor，28 次请求的中位耗时为 0.067 s。

规划生产延迟时请以集群内 Pod 直连路由器的数据为准。代理只是供本机调试的工具，[第 2.3 节](#s-your-first-actor-and-the-proxy)解释了为什么绝不能用它承载真实流量。

## 哪些组件必须在线 {#s-one-request-from-client-to-actor-what-must-be-up}

从上述请求路径可以得出三条结论。

- **Postgres 与 `ate-api-server` 位于每次请求的路径上。** 哪怕 Actor 正在运行且无需恢复，只要这两个组件任一不可用，请求就会失败。在第二台虚拟机上，两者各自宕机几秒内，发往运行中 Actor 的请求就全部失败。[第 8.2 节](#s-when-a-dependency-is-down)给出了详细时间线。
- **Kubernetes API Server 不在请求路径上。** 图中只有第 2 行经过它，而那一步属于调试代理。在同一实验中，kube-apiserver 宕机了 86 s，期间从集群内 Pod 发出的 103 次请求全部成功：其中 86 次发往运行中 Actor，17 次触发了恢复。
- **只有当快照不在本地节点上时，对象存储才在请求路径上。** [第 3.4 节](#s-snapshot-fidelity-and-where-a-snapshot-lives)说明了这种情况何时发生。

默认安装只运行一个 `atenet-router` Pod 和一个 Postgres Pod，所有发往任何 Actor 的请求都要经过它们。[第 8.1 节](#s-postgres-and-the-object-store)讲解了 Postgres 的部署与防护要点。

## Actor 保持运行状态 {#s-one-request-from-client-to-actor-the-actor-stays-up}

第五次请求结束后，我们在 900 s 内未再发送任何请求。[图 1.2b](#fig-1-2b) 展示了该记录中的全部六次请求，以及最后两次请求之间的每一次状态采样。

```figure
id: fig-1-2b
kind: chart
title: 发往 my-counter-1 的六次请求及 900 秒空闲期内的状态
claim: 只有第一次请求支付了恢复耗时，空闲 900 秒后的请求依然与前几次一样快，因为该 Actor 从未停止。
caption: 每根柱条代表客户端观测到的单次请求耗时。琥珀色柱条包含了从黄金快照恢复的开销，虚线为第 2 至第 5 次请求的中位数。下半部分每个圆点对应 900 秒无请求期间的一次状态采样。数据源自 capture/lab/B-lifecycle/10-trace.tsv。
```

第六次请求耗时 0.080 s 并返回计数值 6。若发生过挂起与恢复，耗时本应在 0.36 s 左右。可见该 Actor 从未挂起，在整整 15 分钟内一直占用着它的 Worker。[第 1.1 节](#s-what-substrate-does-and-what-it-leaves-to-you)将此列为 Substrate 留给你的首要工作。

```takeaways
- 把路由器返回的报错当作 ate-api-server 的响应来排查，因为路由器每次请求都会询问它。
- 评估延迟时应测量集群内 Pod 直连路由器的耗时，不要用 kubectl ate proxy 的结果。
- 优先保障 Postgres 与 ate-api-server 的健康，因为每次请求都依赖两者。
- 发往已挂起 Actor 的首次请求必然伴随一次快照恢复开销，需纳入延迟预算。
- 当 Actor 任务完成时，由你的程序主动挂起它。
```

Sources: capture/lab/B-lifecycle/10-trace.tsv, capture/lab/B-lifecycle/12-actor-running.json, capture/lab/B-lifecycle/27-lifecycle.log, capture/lab/B-lifecycle/20-trace-ops.tsv, capture/lab/B-lifecycle/01-proxy.log, capture/lab/summary/dependency-loss-x86.json, capture/lab/E-dependency-loss/20-analysis.txt, capture/lab/E-dependency-loss/12-probe-proxy.tsv, capture/lab/E-dependency-loss/12-probe-incluster.tsv, capture/lab/summary/resume-x86.json; v1.0.0 标签处的 cmd/atenet/internal/router/ingress、cmd/ateapi workflow_resume.go、internal/ateclient/router.go、cmd/kubectl-ate/internal/cmd/proxy.go 与 docs/concepts/architecture.md。
