# 请求停泊（Request parking）

> 当没有 Worker 有空余容量时，路由器最多会将请求停泊等待 5 秒并不断重试恢复，之后才会返回 503。

二十个用户在同一个瞬间打开了会话，而你的资源池最多只能容纳十六个 Actor，于是有四个请求没有可用的 Worker。你必须弄清楚这四个用户究竟会立刻看到报错、等一会儿拿到结果，还是等了一会儿之后再看到报错——答案是这三种情况都有可能发生，具体走哪一种取决于路由器。

学完本节后，你可以准确预测资源池满载时客户端会看到什么，也能分辨两种容量类 503 的报错文本，并合理设置客户端超时时间。

## 资源池满载时路由器会做什么 {#s-request-parking-what-the-router-does-when-a-pool-is-full}

发往 Actor 的每个请求都要经过 `atenet-router`，并由路由器调用 `ResumeActor`。如果 Actor 正处于挂起状态，`ate-api-server` 就必须找到一个有空位的 Worker；当没有 Worker 有空位时，该调用会失败，并返回 gRPC 错误码 `ResourceExhausted` 与文本 `no worker has room for the actor`。

**停泊请求（Parked request）：** 指路由器在持续重试恢复目标 Actor 期间暂时挂起保持的请求。

路由器不会立刻把这个失败直接退回给客户端，而是先将请求“停泊”下来并重试。接下来发生什么由五条规则决定 {{code}}：

- **重试间隔。** 首次重试在 100 ms 后发起，之后的每次等待间隔延长为上一次的 1.1 倍，并附带少量随机抖动。
- **等待预算。** 路由器在 5 秒后停止重试（由 `--parked-request-budget` 控制），随后客户端会收到 503。
- **按 Actor 共享一份预算。** 发往同一个 Actor 的多个请求共享同一次恢复调用和同一个预算计时器，因此较晚加入的请求可能等不到 5 秒就失败。
- **容量上限。** 同一时刻最多只能停泊 1,024 个请求（由 `--parked-request-max` 控制）。只有当请求的第一次恢复尝试失败并开始等待时，才会占用一个停泊位；当没有空闲停泊位时，路由器在首次尝试失败后就会直接拒绝该请求并返回 503，响应体为 `actor "<atespace/name>" unavailable: router at capacity`。
- **不取消进行中的恢复。** 当等待预算耗尽时，如果一次恢复已经开始执行，路由器不会取消它，而是继续等待结果——因此请求也有可能在超过 5 秒后仍然成功返回。

将 `--parked-request-max=0` 即可关闭停泊机制，此时满载的资源池会立即返回 503。

默认安装没有显式配置这些标志，因此全部采用默认值，我们路由器的启动参数也证明了这一点：

```listing
title: 我们安装环境中路由器的启动参数
source: capture/lab/I-capacity/17-router-args.txt
lang: text
note: 省略了 mode 与 drain delay 之间的参数，其中没有任何以 --parked-request 开头的标志。
---
atenet-router router --mode=ingress --namespace=ate-system … --drain-delay=13s --ingress-allowed-spiffe-ids=spiffe://cluster.local/ns/ate-system/sa/atenet-client --preview=
```

## 路由器停泊哪些情况，不泊哪些情况 {#s-request-parking-what-the-router-parks-and-what-it-does-not}

停泊机制只用于那些无需人工干预就有可能自行缓解的暂时性条件，对于其他任何错误，路由器都会立即原样返回 {{docs}}：

| 恢复调用的结果 | 路由器如何处理 | 客户端看到的结果 |
|---|---|---|
| Actor 正在运行 | 直接路由请求 | Actor 的正常响应 |
| 没有 Worker 有空位 | 停泊并重试 | 正常响应，或预算耗尽后返回 503 |
| `ate-api-server` 不可用 | 停泊并重试 | 正常响应，或预算耗尽后返回 503 |
| 同一个 Actor 的另一次恢复正在进行中 | 重试 | 正常响应 |
| Actor 处于 `ACTOR_STATE_CRASHED` | 直接返回错误 | 立即收到 503 |
| Actor 不存在 | 直接返回错误 | 立即收到 404 |

第三行在 `ate-api-server` 滚动更新期间非常重要：控制面的短暂重启对客户端而言只会表现为一段短暂延迟，而不是直接报错。[当依赖组件宕机时](#s-when-a-dependency-is-down)展示了这层保护的极限所在。

第五行则解释了为什么 5 秒后的 503 和 60 ms 后的 503 是两种完全不同的问题：带有 `no worker has room` 的慢 503 意味着资源池太小；只包含 `unavailable` 字样的慢 503 意味着路由器连 `ate-api-server` 的响应都没拿到；而带有 `AssignWorker prerequisite not met` 的快 503 则说明 Actor 已经崩溃，修复方法见[CRASHED 与 RevertActor](#s-crashed-and-revertactor)。

## 一个请求，三种结局 {#s-request-parking-one-request-three-outcomes}

Substrate 的请求停泊示例程序会创建一个包含两个 Worker、每个 Worker 只能容纳一个 Actor 的资源池，并创建 `p1` 到 `p4` 共四个 Actor。我们各发一个请求给 `p1` 和 `p2`，于是两个 Worker 全部占满；紧接着我们先后两次向 `p3` 发送请求。

```figure
id: fig-4-4
kind: timeline
title: 发往满载资源池的请求与 5 秒停泊预算
claim: 若在 5 秒预算内有 Worker 腾出空位，停泊中的请求就能得到响应；若没有，则会收到 503。
caption: 每条横条从请求发起延伸到收到响应，每个圆点代表一个请求。绿色代表 200，玫瑰红代表 503。紫罗兰色标记对应挂起 p1 腾出 Worker 的瞬间。虚线横条对应压测运行，标出了平均耗时与最慢成功请求耗时。数据来自 capture/lab/summary/parking-x86.json 与 capture/lab/I-capacity/01-unplanned-full-pool-503.tsv。
```

```listing
title: p3 先失败一次，随后在等待后成功得到响应
source: capture/lab/I-capacity/13-parking-trace.tsv
lang: text
note: 省略了表头与前两行。各列依次为时间、事件、HTTP 状态码、秒数和响应体。最后一行的请求在挂起之前就已开始，因此按请求开始时间排序。
---
2026-11-12T11:32:40.522Z	p3-no-free-worker	503	5.059628	actor ate-demo-parking/p3 unavailable: no worker has room for the actor
2026-11-12T11:32:45.600Z	p3-request-start	parked while pool is full
2026-11-12T11:32:47.970Z	suspend-p1-done	freed a worker 2 s after p3 request started
2026-11-12T11:32:45.603Z	p3-served-after-park	200	2.647469	preserved memory count: 1 | preserved file counter: -1 | preserved rootfs counter: 1
```

发给 `p3` 的第一个请求在整个预算周期内都没等到空余 Worker。第二个请求起初也一样陷入停泊，但在等待 2 秒后我们挂起了 `p1`，腾出了一个 Worker；路由器紧接着的下一次重试发现了这个空位，`p3` 恢复上去，客户端拿到了响应。

**我们实测**过 x86 服务器客户机（24 vCPU、47 GB、嵌套 KVM、Envoy 数据面）上满载资源池的等待耗时。9 个始终没等到 Worker 的请求都在 5.05 至 5.06 秒后返回了 503；而我们主动为其释放 Worker 的那个请求在 2.65 秒后返回了 200。在那次等待中，`p1` 的挂起于第 2.37 秒完成，路由器大约只用了 0.3 秒就完成了重试、恢复 Actor 与转发请求（最后这个数字来自单次运行）。

慢 503 的响应体始终是同一句包含 atespace 与 Actor 名称的文本：

```listing
title: 满载资源池返回的 503 响应体
source: capture/lab/I-capacity/01-unplanned-full-pool-503.tsv
lang: text
note: 首个失败行的一个单元格。
---
actor lab-c/b0-5 unavailable: no worker has room for the actor
```

## 两个 Worker 承载四个 Actor 的三十秒压测 {#s-request-parking-thirty-seconds-with-four-actors-on-two-workers}

示例程序自带一个压测脚本：在 30 秒内持续向全部四个 Actor 发送请求，并在每次收到响应后挂起对应 Actor。2 个 Worker 要服务 4 个 Actor，因此有一半请求必须等待其他 Actor 挂起腾位：

```listing
title: 压测脚本的输出结果
source: capture/lab/I-capacity/16-load-30s.log
lang: text
note: 省略了结果段落之前的输出行。
---
==> results
    total requests : 92
    200 OK         : 90
    503 unavailable: 2
    other          : 0
    200 latency    : avg 0.847s, slowest 4.269406s  <- parked requests sit here
```

**我们实测**过同一台 x86 服务器客户机上的这轮 30 秒压测，共 92 个请求。路由器成功处理了 90 个，对 2 个返回了 503。成功请求的平均延迟为 0.85 秒，最慢的达到 4.27 秒；而在同一个资源池中向空闲 Worker 发起一次请求的耗时大约只有 0.35 秒。

把这些数字放在一起看：请求停泊把一个容量只有需求一半的资源池，撑成了能回应 98% 请求的服务——代价则是延迟。平均请求延迟比有空闲 Worker 时慢了两倍多，最慢的慢了十二倍，而且即便在这个专门展示停泊最佳效果的示例里，依然有 2 个请求失败了。

## 突发恢复洪峰 {#s-request-parking-a-burst-of-resumes}

示例脚本是一个接一个发请求的，而真实的流量洪峰往往在同一瞬间涌入，于是我们也测试了瞬时并发。资源池配有 2 个 Worker，总共可容纳 16 个单核 Actor。我们将 n 个各占 50 MiB 的 Actor 全部挂起，然后同一瞬间向它们各发 1 个请求，每种 n 跑五轮。

```figure
id: fig-4-4b
kind: chart
title: 恢复耗时与瞬时并发恢复数量的关系
claim: 同时恢复 16 个 Actor 时单请求中位数耗时 0.37 秒，而单独恢复 1 个时为 0.23 秒。
caption: 每个圆点代表发往已挂起 Actor 的一次请求，折线连接各并发级别的中位数。横轴每一级翻倍，灰色数字表示返回 200 的请求数，虚线标出 0.5 秒基线。测于 x86 服务器客户机。数据来自 capture/lab/summary/validation-parallel-x86.json。
```

| 瞬时并发恢复数 | 总请求数 | 返回 200 数 | 中位数 | 最慢耗时 |
|---|---|---|---|---|
| 1 | 5 | 5 | 0.23 s | 0.24 s |
| 2 | 10 | 10 | 0.23 s | 0.24 s |
| 4 | 20 | 20 | 0.26 s | 0.31 s |
| 8 | 40 | 40 | 0.29 s | 0.33 s |
| 16 | 80 | 80 | 0.37 s | 0.45 s |

**我们实测**过 x86 服务器客户机（24 vCPU、47 GB、嵌套 KVM）上、使用 gVisor 与 Envoy 数据面的这 155 个请求。每个请求通过各自独立的 `kubectl ate proxy` 发出，在客户端测得耗时，全部 155 个请求均返回 200。16 个并发恢复时，每个请求的耗时比单个恢复高出 64%；突发期间 `ate-api-server` 没有打印任何错误日志。

可见控制面在 16 个瞬时并发下并没有排队拥堵。只要资源池装得下，一次突发恢复只需十分之几秒，没有任何请求需要去消耗等待预算。

而一旦突发数量超出资源池容量，资源池会直接将其劈成两半，中间没有任何缓冲。我们在资源池仅有 14 个空闲槽位时，同时向 32 个已挂起的 Actor 发送请求。

**我们实测**过一次同一台客户机上的该突发测试：14 个请求以 0.37 秒的中位数返回 200；其余 18 个在 5.11 至 5.15 秒后全部返回 503，响应体为 `no worker has room for the actor`。在第二次 32 并发测试中，我们在等待第 1.5 秒时主动挂起了 16 个 Actor，结果 21 个请求返回 200（最慢耗时 2.69 秒），11 个返回 503。

顺带一提，当时池子里只有 14 个空位而不是 16 个，原因正是[第 3.5 节](#s-crashed-and-revertactor)解释过的：有两个进程早已退出的 Actor 依然停留在 `ACTOR_STATE_RUNNING`，各自占着一颗 CPU。

## 耗时超过 10 秒的恢复 {#s-request-parking-a-resume-that-takes-more-than-10-seconds}

停泊预算并不是唯一在倒数的计时器。Envoy 在等待路由器决定请求发往何处时也有固定的超时上限。**源码**将该超时设为“停泊预算再加 5 秒” {{code}}——按默认预算就是 10 秒。恢复一旦超过 10 秒，Envoy 就会返回 504，但已经在进行的恢复过程不会被取消。

**我们实测**过第二台 x86 服务器客户机（16 vCPU、23 GB）上的这种情况，见[第 8.1 节](#s-postgres-and-the-object-store)的对象存储桶实验。在 61 个周期中有 32 次恢复需要从较远或较慢的存储桶读取大快照：在这 32 次里，第一次请求全都在 10.05 秒后收到了空响应体的 504；之后客户端每秒重发一次请求且不执行其他命令，结果 32 次全部成功返回了 200 且计数正确；最慢的一次在经过 213 秒和 19 次请求后收到了第一个 200。

这个 10 秒限制只卡在路由器的路由决策阶段，而不是整个请求的总耗时。在早先一次实验中，有三个请求就是在 10.09 至 10.87 秒后成功返回了 200。

10 秒后的 504 还有第二种成因，查看 Actor 状态就能把两者区分开：缓慢恢复期间 Actor 处于 `ACTOR_STATE_RESUMING`；而在数据库中断之后，一个仍显示为 `ACTOR_STATE_RUNNING` 的 Actor 同样在每次请求时都返回了 504，详见[第 8.2 节](#s-when-a-dependency-is-down)。

## 我们的立场 {#s-request-parking-our-position}

请求停泊只能掩盖短暂的容量缺口，并不能凭空变出算力。一个整天都在停泊请求的资源池就是太小了，你的用户正在为每一次请求多付出几秒的等待时间。

这对你的客户端配置和告警策略提出了四点要求：

- **客户端超时。** 对于可能处于挂起状态的 Actor，将请求超时至少设为 10 秒。因为停泊预算是 5 秒，而临近预算末尾才启动的恢复仍会继续完成，Envoy 数据面会在预算结束 5 秒后才终止等待 {{docs}}。
- **对 504 也要重试。** 发往已挂起 Actor 的请求在 10 秒后收到 504，通常说明恢复仍在后台进行中。请暂停片刻后重试该请求，切勿发送 `revert`——正如[第 8.2 节](#s-when-a-dependency-is-down)所示，对处于 `ACTOR_STATE_RESUMING` 的 Actor 执行回退会被直接拒绝。
- **合理重试 503。** 收到带有 `no worker has room` 的 503 时，暂停片刻后再重试。切忌紧循环高频重试，因为每次重试都会在路由器里占掉一个停泊名额。
- **配置告警。** 路由器通过指标 `atenet.router.parking.active` 统计当前停泊请求数，并通过 `atenet.router.parking.rejected` 统计超出上限被拒绝的请求数 {{docs}}。一旦第一个指标持续大于零就应触发告警。

本节以上所有现象都对应 Envoy 数据面，即由 Substrate 自己的路由器进程处理请求。而在 agentgateway 数据面上，我们没有见到过满载资源池返回 503 的情况：使用 agentgateway 的 kagent 实验跑满了它唯一的 Worker（16 个 Actor 在运行，同时发起的 24 轮交互中有 8 轮排队等待并最终全部完成），详情见[规划资源池规模](#s-sizing-a-pool)。

我们没有测试超过 1,024 个停泊请求的极限。打满资源池的突发实验最多测到 32 个并发请求，且每个请求走的是各自的 `kubectl ate proxy`；之后更高规模（最多 300 并发）的突发测试改由路由器入口直接打向空闲 Worker，均未触发满池 503，详见[规划资源池规模](#s-sizing-a-pool)。

项目官网宣称每秒可完成 `500+/s` 次挂起与恢复激活。在我们的单节点实测中，从 50 并发到 300 并发每秒大约完成了 32 至 39 次恢复，其中 300 并发的 600 次请求全部成功，详情同样见[规划资源池规模](#s-sizing-a-pool)。

```takeaways
- 把 5 秒后带有 no worker has room 的 503 识别为资源池容量不足。
- 收到快速返回的 503 时先看报错文本：它会明确指出是 Actor 已崩溃还是路由器停泊队列已满。
- 对可能挂起的 Actor，将客户端超时设为 10 秒或以上。
- 对 atenet.router.parking.active 配置告警，一旦它持续大于零就增加 Worker。
- 对容量类 503 间隔片刻再重试，切勿紧循环重试。
- 恢复过程中在第 10 秒收到 504 时重新发送请求，因为恢复任务仍在后台推进。
```

Sources: 见 capture/lab/summary/bursts-one-node-x86.json、capture/lab/summary/scale-x86.json、capture/lab/I-capacity/13-parking-trace.tsv、capture/lab/I-capacity/16-load-30s.log、capture/lab/I-capacity/17-router-args.txt、capture/lab/I-capacity/01-unplanned-full-pool-503.tsv、capture/lab/I-capacity/12-pool-spec.yaml、capture/lab/I-capacity/14-workers-full.txt、capture/lab/I-capacity/15-actors-after.txt、capture/lab/summary/parking-x86.json、capture/lab/summary/validation-parallel-x86.json、capture/lab/V-validation/03-parallel-resume/20-parallel.tsv、capture/lab/V-validation/03-parallel-resume/24-summary.tsv、capture/lab/V-validation/03-parallel-resume/10-parallel-first-run-n16-n32.tsv、capture/lab/V-validation/03-parallel-resume/11-workers-before-32.txt、capture/lab/V-validation/03-parallel-resume/12-ateapi-error-lines-during-bursts.txt、capture/lab/B-lifecycle/20-trace-ops.tsv、capture/lab/summary/kagent-turns-x86.json；v1.0.0 下的 cmd/atenet/internal/router/ingress/parking.go、cmd/atenet/internal/router/ingress/resumer.go、cmd/atenet/internal/router/cmd.go；v1.0.0 下的 docs/concepts/request-parking.md 与 site/layouts/_shortcodes/home.html、capture/lab/summary/remote-store-x86.json、capture/lab/X-remote-store-pg/22-store-cycles.tsv 与 capture/lab/summary/object-store-x86.json。
