# 空闲挂起器

> 一个记录每个 Actor 最后一次请求并在静默 30 秒后调用 SuspendActor 的小型代理，在仅容纳两个并发的名额中跑通了三个 Actor。

你安装 Substrate，正是因为大多数智能体（Agent）绝大部分时间都在等待。然而当你查看 Worker 池时，会发现曾收到过请求的每个 Actor 都依然处于运行状态。没有任何组件将它们挂起，因为在 Substrate v1.0.0 中本来就没有这个机制。缺失的这一环需要由你亲手补上，而它的实现其实很小巧。

学完本节后，你可以运行一个能挂起空闲 Actor 的程序，并能说清它依赖什么信号、会给客户端带来多少额外延迟，以及这一设计的边界在哪里。

## 哪个信号能表明 Actor 处于空闲状态 {#s-an-idle-suspender-which-signal-says-that-an-actor-is-idle}

**空闲挂起器（Idle suspender）：** 位于 Substrate 之外的程序，用于判断某个 Actor 何时已经静默足够长时间，并为其调用 `SuspendActor`。

难点在于找到合适的信号。我们在服务端排查了一圈，没有发现哪一个信号能直接满足需求。

| 候选信号 | 所在位置 | 不适合的原因 |
|---|---|---|
| 路由器的请求指标 | `atenet.router.route.duration` | 指标标签不允许包含 Actor 名称，因此无法分辨具体是哪个 Actor 处于静默 {{docs}} |
| 每个 Actor 的用量事件 | `ate.actor.usage_sampled` | 每分钟上报一次 CPU 时间和内存，衡量的是计算工作量而非请求是否到达 {{docs}} |
| Actor 记录本身 | `kubectl ate get actor` | 仅包含状态和更新时间，没有最后一次请求的时间 |

因此，挂起器必须亲自观测请求。它就处在流量的必经之路上，而每个 Actor 的最后请求时间只是它自身内存中的一个值。

```figure
id: fig-9-1
kind: flow
title: 请求路径中的空闲挂起器
claim: 挂起器转发每个请求、为每个 Actor 记录最后一次请求的时间，并在 Actor 静默超时后调用 SuspendActor。
caption: 处理请求时从左到右阅读，触发挂起时从上到下阅读。中间的表格是挂起器唯一维护的状态。数据来自 capture/demos/idle-suspender/suspender.py。
```

## 挂起器程序 {#s-an-idle-suspender-the-program}

这个示例是一个仅 125 行、零外部依赖的 Python 文件。它会为你指定的每个 Actor 启动一个 `kubectl ate proxy actor` 进程，然后在单个端口上监听，并将 `/<actor>/<path>` 转发给对应 Actor 的代理。

```bash
python3 suspender.py --atespace demo-idle --idle 30 --listen 8080 busy bursty rare
curl http://127.0.0.1:8080/busy/
```

一个循环每秒做一次判定：当某个 Actor 处于运行状态、当前没有未完成的请求，且距离上次请求结束至少已过去 `--idle` 秒时，即判定为到期需要挂起。

```python
due = [name for name, actor in actors.items()
       if actor["running"] and actor["open"] == 0 and now - actor["last"] >= args.idle]
for name in due:
    done, seconds = cli("suspend", "actor", name)
```

如果挂起过程中有新请求到达，请求会先等待挂起完成。挂起器本身从不负责唤醒（resume）Actor；下一条请求会像往常一样发往路由器，由路由器完成 Actor 的恢复。完整代码见[空闲挂起器目录](manuals/agent-substrate-101/capture/demos/idle-suspender)。

## 三台 Actor 共享两个名额的十分钟实测 {#s-an-idle-suspender-ten-minutes-with-three-actors-and-room-for-two}

本次录制所用的 Worker 池只有一个拥有 2 个 CPU 的 Worker，而每个 Actor 申请 1 个 CPU，因此同一时间最多只能运行两个 Actor。我们创建了三个 Actor，并分别发送不同模式的流量：

- `busy` 每 5 秒收到 1 个请求。
- `bursty` 在 5 秒内收到 5 个请求，随后静默 145 秒。
- `rare` 分别在第 60 秒和第 400 秒各收到 1 个请求。

```listing
title: 挂起器日志的前两分钟
source: capture/lab/N-demos/idle-suspender/suspender.tsv
lang: text
note: 包含启动、首次挂起、发往第三个 Actor 的首次请求以及该 Actor 的挂起；中间的预热请求行已省略。
---
2026-11-12T12:50:05	watch	busy	port=18080	running=False
2026-11-12T12:50:05	watch	bursty	port=18081	running=False
2026-11-12T12:50:06	watch	rare	port=18082	running=False
2026-11-12T12:50:09	listen	http://127.0.0.1:8080/<actor>/<path>	idle=30s
2026-11-12T12:50:13	request	bursty	200	0.443	resumed
2026-11-12T12:50:13	request	busy	200	0.487	resumed
2026-11-12T12:50:14	request	bursty	200	0.063	warm
…
2026-11-12T12:50:44	request	busy	200	0.069	warm
2026-11-12T12:50:49	suspend	bursty	idle=31s	0.386	ok
2026-11-12T12:50:49	request	busy	200	0.063	warm
…
2026-11-12T12:51:09	request	busy	200	0.065	warm
2026-11-12T12:51:13	request	rare	200	0.242	resumed
2026-11-12T12:51:15	request	busy	200	0.062	warm
…
2026-11-12T12:51:40	request	busy	200	0.058	warm
2026-11-12T12:51:44	suspend	rare	idle=31s	0.349	ok
2026-11-12T12:51:45	request	busy	200	0.065	warm
```

观察每个请求行的第 5 列。`resumed` 表示该请求遇到了处于挂起状态的 Actor。在 12:50:49，挂起器在 `bursty` 静默 31 秒后将其挂起，从而腾出了两个名额中的一个。在 12:51:13，发往 `rare` 的首个请求到达，路由器在 0.24 秒内将其恢复进空出的名额中。

```figure
id: fig-9-1b
kind: timeline
title: 三个 Actor 在十分钟内共享两个名额
claim: 全部 140 个请求均返回 200；在 58 次采样中，Worker 有 38 次仅驻留 1 个 Actor，却承载了 3 个有流量的 Actor。
caption: 每一行代表一个 Actor。绿色色带表示 Actor 运行时段，圆点表示单次请求，琥珀色标记表示挂起器执行的挂起操作。最上方一行显示 Worker 上已预占的 CPU。数据来自 capture/lab/summary/demos-x86.json。
```

**我们实测**了这一过程：环境为第二台 x86 服务器虚拟机（16 vCPU，31 GB），挂起器与集群运行在同一台虚拟机上。在 10 分钟内三个 Actor 共收到 140 个请求，全部返回 200。

| 结果 | 数值 |
|---|---|
| 遇到 Actor 处于挂起状态的请求 | 140 次中的 7 次 |
| 上述请求的耗时（前两次之后） | 0.24 至 0.26 s |
| 发往运行中 Actor 的请求耗时（中位数） | 0.06 s |
| 挂起器执行的挂起次数 | 共 7 次，CLI 每次耗时 0.33 至 0.39 s；其中 6 次发生在 10 分钟内，第 7 次发生在启动后 10 分 34 秒 |
| Worker 上预占的 CPU（58 次采样均值） | 2,000 millicores 中的 1,345 millicores |

最初两次恢复请求耗时分别为 0.44 秒和 0.49 秒，因为当时有两个 Actor 在同一秒启动。对于这个小型 Actor，客户端遇到已挂起 Actor 时，相比热请求大约多花 0.2 秒。[SuspendActor 与 ResumeActor](#s-suspendactor-and-resumeactor) 展示了这项开销如何随内存占用增长。

## 不使用挂起器时的相同流量 {#s-an-idle-suspender-the-same-traffic-without-the-suspender}

我们又用 `--dry-run` 模式重新运行了前两分钟的测试：挂起器照常转发请求并记录每次判定，但不执行实际挂起。

```listing
title: 未启用挂起器时发往第三个 Actor 的请求
source: capture/lab/N-demos/idle-suspender/requests-without-suspender.tsv
lang: text
note: 表头及发往名为 rare 的 Actor 的那一行记录。
---
ts	actor	http	seconds	body
…
2026-11-12T13:05:30.579Z	rare	503	5.054876	actor demo-idle/rare unavailable: no worker has room for the actor
```

60 秒后，两个名额依然被 `busy` 和 `bursty` 占满，而 `bursty` 其实已经静默了 55 秒。发往 `rare` 的请求耗尽了 5 秒的驻留预算（parking budget），随后返回 503。[请求驻留](#s-request-parking)解释了这一等待机制。

## 设计局限 {#s-an-idle-suspender-limits-of-the-design}

- **只能观测经过自身的流量。** 通过其他路径到达路由器的请求不会重置计时器。必须让所有流量都经过挂起器，否则挂起器会把正在使用的 Actor 停掉。
- **空闲指的是“无请求”，而非“无计算”。** 如果某个 Actor 在返回响应后仍在后台计算，挂起器会将其视为闲置。这类场景可以借助用量事件来兜底，但会有 1 分钟的延迟。
- **单进程持有状态。** 重启进程会丢失最后一次请求时间。示例程序在重启后会读取各 Actor 的状态并重新启动计时器。
- **挂起期间仍可能收到请求。** 示例程序会暂存新请求直至当前挂起调用结束，然后再行转发。你自己的挂起器也需要对每个 Actor 实施同样的规则；绕过挂起器直接到达路由器的请求仍然会收到 503。
- **示例使用了 CLI。** 每次挂起都会拉起一个子进程，并共用 CLI 的默认共享身份。

## 生产环境改造建议 {#s-an-idle-suspender-what-to-change-for-production}

将挂起器部署在集群内部，紧邻路由器运行。为其配置带有入口白名单身份的客户端证书，并让它使用自己的独立身份直接调用 `ate-api-server`，这样它就不再需要为每个请求经过 Kubernetes API server。

根据实测的 Actor 恢复耗时来设定空闲超时时间。如果恢复耗时只有 0.25 秒，30 秒空闲超时就很稳妥；如果恢复需要 5 秒，过短的空闲时间会让大量用户等待，过长则会让 Worker 长期处于满载状态。

像示例一样采用默认的异步模式执行挂起。接着阅读[快照保真度与快照存放位置](#s-snapshot-fidelity-and-where-a-snapshot-lives)，了解前 5 分钟内节点丢失会带来什么代价。

```takeaways
- 在请求路径上部署一个组件，专门记录每个 Actor 的最后一次请求时间。
- 仅当 Actor 没有在途请求且静默时长达到阈值时才将其挂起。
- 让所有 Actor 流量都经过该组件，否则它会误挂起仍在服务中的 Actor。
- 根据实测的自身 Actor 恢复耗时来选择空闲超时时间。
```

Sources: capture/lab/N-demos/idle-suspender/suspender.tsv, capture/lab/N-demos/idle-suspender/requests-with-suspender.tsv, capture/lab/N-demos/idle-suspender/requests-without-suspender.tsv, capture/lab/N-demos/idle-suspender/capacity-requests-with-suspender.tsv, capture/lab/summary/demos-x86.json, capture/demos/idle-suspender/suspender.py, capture/demos/idle-suspender/run.sh, docs/metrics/registry/metrics.yaml（对应 v1.0.0）, docs/guides/observability.md（对应 v1.0.0）
