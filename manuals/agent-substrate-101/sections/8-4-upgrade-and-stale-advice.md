# 升级与过时经验

> 1.0.0 之前的任何版本均不支持原地升级，且大多数针对早期版本撰写的教程在 v1.0.0 下都会按本节指出的方式直接失效。

你搜到一个报错并找到一篇三个月前的教程：它的第一条命令要运行的脚本在你的代码检出里根本不存在，第二条命令传入的参数又被 CLI 拒绝。这篇教程在 v0.1.0 时其实是对的；但 Agent Substrate 在 1.0.0 之前改掉了安装器、API 包路径、状态枚举以及请求路径，并且没有为旧写法保留任何兼容。

学完本节后，你可以将一条旧教程命令改写为 v1.0.0 形式，也能说清项目支持哪些升级路径，以及各组件必须按什么顺序升级。

## 旧指令在当今版本中的表现 {#s-upgrade-and-stale-advice-old-instructions-and-what-they-do-now}

下表列出了我们在 v0.1.0 代码树及当时文章中见到的每一条旧指令，中间一列是它在 v1.0.0 下的实际结果。除非文中明确注明为实测，否则每行结论均依据这两个版本 tag 的**源码实现**得出。

| 旧指令 | 在 v1.0.0 下的表现 | 正确做法 |
|---|---|---|
| `hack/install-ate-kind.sh --deploy-ate-system` | 代码库中已无此脚本。 | 运行 `ate-setup deploy ate-system`，见[第 2.1 节](#s-install-with-ate-setup)。 |
| `go run ./tools/setup-gcp bootstrap` | 代码库中已无此工具，已迁至独立的 GKE 仓库。 | 按[第 7.3 节](#s-substrate-on-gke)操作。 |
| `kubectl ate create actor --template-ref counter` | 该参数不存在。 | 改用 `--template counter`。 |
| `kubectl port-forward svc/atenet-router 8000:80`，然后带 `Host` 请求头 | 80 端口无任何服务监听。路由器改为读取 `ate-target-actor` 请求头，并要求提供客户端证书。 | 使用 `kubectl ate proxy actor`，见[第 2.3 节](#s-your-first-actor-and-the-proxy)。 |
| `kubectl ate pause actor`, `PauseActor`, `ACTOR_STATE_PAUSED` | 命令、方法与状态均已不存在。 | 改用 `kubectl ate suspend actor`。 |
| 硬编码存储的状态编号（例如用 7 表示 crashed） | 编号已重排：crashed 现在是 5，deleting 是 6，reverting 是 7。 | 始终存储状态名称，绝不依赖数字编号。 |
| WorkerPool 中使用 `apiVersion: ate.dev/v1alpha1` | CRD 仅提供 `v1`，无版本转换，apply 直接失败。 | 改写为 `ate.dev/v1`。 |
| Go 代码导入 `pkg/proto/ateapipb` | Go 模块为 `go.ate.dev/substrate`，包路径为 `api/ateapi/v1`。 | 基于 v1.0.0 的 proto 文件重新生成客户端。 |
| 向 `/ateapi.Control/GetActor` 发起 gRPC 调用 | 服务名已改为 `substrate.ateapi.v1.Control`，旧方法名请求不到任何目标。 | 使用基于 v1.0.0 proto 生成的客户端。 |
| 模板字段 `snapshotsConfig.onPause` 与 `sandboxConfig` | 这些字段已不存在。模板改用 `snapshotConfig.preferredFidelity`，沙箱类型由 WorkerPool 决定。 | 按[第 3.1 节](#s-actortemplate-and-the-golden-snapshot)的格式编写模板。 |
| 未设置资源限额的模板 | API 强制要求在 `resources.limits` 下同时指定 `cpuMillicores` 与 `memoryBytes`。 | 两个字段都必须配置。 |
| 节点标签 `ate.dev/substrate-version` | 没有任何组件读取该标签。 | 删除该步骤。 |
| 安装器标志 `--cordon-control-plane` | 已更名为 `--cordon-system-infra-components`，节点标签也随之变更。 | 改用新标志，并使用标签 `ate.dev/workloadType=ate-system-infra`。 |

其中有两行值得展开说明：

**请求路径出于安全性发生了彻底变化。** 在 v0.1.0 中，集群内任何能访问路由器 Service 的 Pod 都可以用 `Host` 请求头调用任意 Actor。而在 v1.0.0 中，路由器会索要客户端证书并与白名单核对身份。我们在两种数据面上探测了旧端口：在 agentgateway 上，80 和 8081 端口直接拒绝连接；在 Envoy 上，Service 中根本没有这两个端口，连接会直接超时。

两个数据面的端口清单也有细微差别：Envoy 的路由器 Service 只暴露 443 与 8444；而 agentgateway 的 overlay 仍在 Service 与 NetworkPolicy 中保留了 80 与 8081 端口 {{code}}，但在我们的安装实例中它们背后并没有进程监听。`ate-setup` 生成的网关配置只声明了 8443 与 8444 端口，agentgateway 进程也只监听了这两个端口 {{run}}。因此，在 agentgateway 上，Service 会列出两个永远拒绝连接的端口。

第五个端口更特殊：统计端口 15020 会向其他命名空间的 Pod 直接返回 `/metrics`，且不需要任何凭据。[路由器与入口流量](#s-the-router-and-ingress)给出了完整端口表和相关说明。

凡是结尾让你对路由器执行明文 `curl` 的教程现在都跑不通，也不要指望找到什么开关把旧路径恢复回来。

**API 对状态枚举重新编了号。** 在响应中使用状态名称是安全的；但若数据库字段、监控指标标签或告警规则里还存着 1.0.0 之前的数字编号，它们现在对应的已经是完全不同的状态。过去用来针对状态 7（crashed）报警的旧规则，现在会在 Actor 处于回退中（reverting）时触发告警。

## 更为隐蔽的过时经验 {#s-upgrade-and-stale-advice-advice-that-is-stale-in-a-quieter-way}

有些说法不会立刻抛出报错，它们本身是错的，而系统表面上仍能照常运行。

| 常见说法 | 常见出处 | 我们的实测结论 |
|---|---|---|
| Substrate 会自动挂起没有请求的 Actor。 | 该版本 tag 下的快速上手文档，以及多篇博客文章 | 没有任何机制会自动挂起它，调用方必须自行调用 `SuspendActor`。 |
| 挂起返回即代表快照已经安全落盘。 | v0.1.0 时代的教程（当时确实如此） | 默认是异步挂起，快照最初只存在于单个节点上。 |
| agentgateway 数据面会放行任意客户端。 | 仅凭清单文件表面阅读得出的推论 | 安装器始终会强制开启客户端证书校验。 |
| 凭据注入（credential provider）必须使用 Envoy 数据面。 | 安装器参数的帮助文本 | 安装器允许在 agentgateway 下配置该参数，且注入功能实测可用。 |
| 使用 `NEW_RELEASE=v0.4.2` 执行升级。 | 该版本 tag 下升级文档中的示例 | 根本不存在 v0.4.2，且同一文档明确排除了所有 0.x 版本的升级。 |

**我们实测**了前两行结论：环境为 x86 服务器虚拟机（24 vCPU，47 GB，嵌套 KVM）。一个 900 s 内未收到任何请求的 Actor 在 60 次采样中全部显示 RUNNING；默认挂起后，4 个 Actor 的快照都停留在 pending 状态，直到挂起后 5 分 01 秒至 5 分 11 秒才完成上传。[第 3.3 节](#s-suspendactor-and-resumeactor)与[第 3.4 节](#s-snapshot-fidelity-and-where-a-snapshot-lives)完整记录了这两组实验。

**我们的立场：** 阅读任何 Substrate 指南前先核对它的日期。如果文章写于 2026-11-05 之前，务必先对照 v1.0.0 的命令行帮助输出逐条校验指令。该项目在发布前三周做了最大规模的破坏性变更，10 月份的文章可能和 7 月份的文章一样过时。

## 项目支持哪些升级路径 {#s-upgrade-and-stale-advice-which-upgrades-the-project-supports}

该版本 tag 下的升级文档列出了五种情况，版本偏移策略（version skew policy）从 1.0.0 起正式生效。

| 起始版本与目标版本 | 是否支持 | 操作方式 |
|---|---|---|
| 同一小版本的后续补丁版，例如 1.0.0 升 1.0.2 | 支持，且允许跨补丁版跳跃升级 | 按下方四个步骤执行。 |
| 相邻的下一个小版本，例如 1.0 升 1.1 | 支持 | 按下方四个步骤执行。 |
| 一次跨越两个小版本，例如 1.0 升 1.2 | 不支持 | 先升级到 1.1。 |
| 跨越主版本 | 不支持 | 重新全新安装。 |
| 任意 0.x 版本升级到 1.0.0 | 不支持 | 使用全新数据库重新安装。 |

最后一行背后有一个硬性限制：项目在 2026-10-23 将全部 schema 迁移合并为单一初始文件，而 `ate-api-server` 会拒绝没有版本号的数据库 schema。该日期之前的数据库无法升级，0.x 集群中的 Actor 及其快照也无法迁移至 1.0.0。

## 升级顺序以及运行中 Actor 的表现 {#s-upgrade-and-stale-advice-the-order-and-what-running-actors-see}

组件必须按固定顺序升级：某个组件最多比排在它后面的组件超前一个发行版，且绝不允许比排在它前面的组件更新。[图 8.4](#fig-8-4) 展示了这四个步骤。

```figure
id: fig-8-4
kind: flow
title: 受支持升级路径的四个步骤
claim: 只有升级 Worker 这一步会终止运行中的 Actor，而且只有当 Actor 进程能扛住 SIGTERM 时，它才真正享有 30 分钟宽限期。
caption: 从上到下阅读。每一行对应一个步骤，左侧方框列出要升级的组件，右侧方框说明运行中的 Actor 会受到什么影响。依据 v1.0.0 的升级文档与版本偏移策略整理。
```

1. `podcertificate-controller`（负责签发组件间互信证书）。运行中的 Actor 毫无感知。
2. `atelet`，逐节点滚动升级。运行中的 Actor 继续运行；在我们的两次实测中，该节点上的挂起与恢复分别失败了 24 s 与 34 s。
3. Worker。修改每个 WorkerPool 的 `spec.workerImage`，Worker 池每次按 10% 的批次替换 Worker。
4. 先升级 `ate-api-server` 与 `ate-idp-server`，随后升级 CRD 与 `ate-controller`，接着是路由器与出口网关，然后是 SandboxConfig，最后升级其余系统组件包。

第 3 步最容易丢失进度。旧 Worker 上的每个 Actor 都会收到 `SIGTERM`。升级文档声称之后会有 30 分钟时间 {{docs}}，但我们的实测表明，只有进程本身不会因该信号退出时，这段时间才真正存在；Substrate 不会在这期间主动帮你挂起它。

如果外部没有任何调用方执行 `SuspendActor`，该 Actor 最终会变成 `ACTOR_STATE_CRASHED` 并丢失自上次快照以来的全部工作。这又回到了空闲挂起那条铁律：你的编排框架必须自己响应信号。而抢占式（spot）实例通常只留给节点 15 秒到 2 分钟，绝不会有 30 分钟。

第 4 步包含一项不可逆的操作：第一个启动的新版 `ate-api-server` Pod 会直接迁移数据库 schema，即使回滚也会保留新 schema。因此执行第 4 步之前务必先备份数据库，且你最多只能回滚到升级前的那个版本。

**我们的立场：** 在滚动升级 Worker 之前，先截断新请求并等待在途请求结束，然后亲自用 `--mode sync` 挂起每一个 Actor。在所有 Worker 替换完成前保持拒绝外部请求，因为新请求会重新唤醒 Actor。同步挂起能确保返回前快照已经进入存储桶，这样第 3 步开始时集群内没有任何运行中的 Actor，那 30 分钟也就无关紧要了。

## 两次实测升级：从 v1.0.0-rc.3 到 v1.0.0 {#s-upgrade-and-stale-advice-two-upgrades-that-we-ran-v1-0-0-rc-3-to-v1-0-0}

由于升级策略从 1.0.0 起才算正式开启，目前还没有更早的受支持发行版。镜像仓库里只保留了三个候选版本与 v1.0.0 的镜像，更早版本已不可拉取——我们尝试从发布镜像安装 v0.6.0 时，拉取第一个镜像就报 404。因此我们在新建集群上安装了 v1.0.0-rc.3，并按上述步骤两次升级至 v1.0.0（策略本身不覆盖此路径，且这两个版本拥有相同的 schema 版本号）。[图 8.4b](#fig-8-4b) 将两次升级的各个步骤与请求流对照展示。

```figure
id: fig-8-4b
kind: timeline
title: 从 v1.0.0-rc.3 升级到 v1.0.0 的两次实测与请求流对照
claim: 两次升级中的挂起与恢复都在 atelet 步骤失败，而收到 SIGTERM 即退出的运行中 Actor 在切换 Worker 镜像时全部崩溃。
caption: 每个面板从左到右阅读。顶部一行标注各步骤的执行时段，下方各行展示不同请求流的逐次请求结果（绿色为 200，玫瑰色为失败）。第二次测试还额外加入了一个能处理 SIGTERM 的运行中 Actor。数据来自 capture/lab/summary/upgrade-x86.json 与 capture/lab/summary/upgrade-rerun-x86.json。
```

**我们实测**了第一次升级：环境为 x86 服务器虚拟机（24 vCPU，47 GB，嵌套 KVM），单 kind 节点搭配一个 8 Worker 的池。升级期间共有三条请求流持续运行：一条约每 3.5 s 对一个 Actor 执行挂起与恢复循环，一条每 2 s 列出全部 Actor，另一条每秒向一个 `RUNNING` Actor 发送一次请求。

**我们实测**了第二次升级：在同一虚拟机上新建集群（1 次），使用内置 Postgres 与 10 个 Worker 的池。三条流维持不变，只是请求流同时打向两个 `RUNNING` Actor——其中一个进程收到 `SIGTERM` 会直接退出，另一个则会捕获并处理它。

| 步骤 | 首次耗时（s） | 第二次耗时（s） | 客户端看到的现象 |
|---|---|---|---|
| 1, `podcertificate-controller` | 33.9 | 19.3 | 无异常 |
| 2, `atelet` | 30.9 | 40.7 | 首次连续 7 轮挂起与恢复在 24 s 内失败，第二次连续 10 轮在 34 s 内失败。挂起报错 `while getting atelet conn` 或来自 `atelet` 的 `Unavailable`，请求返回 503 |
| 3, 池的 Worker 镜像 | patch 用时 0.4 | patch 用时 0.3 | 收到 `SIGTERM` 即退出的 `RUNNING` Actor 崩溃。首次在 patch 后 1.2 s 开始返回 503；第二次在 18 s 起返回 503，并在 patch 后 22 s 的采样中显示为 `ACTOR_STATE_CRASHED` |
| 4a, `ate-api-server` 与 `ate-idp-server` | 28.4 | 45.3 | 无异常 |
| 4b, CRD 与 `ate-controller` | 12.3 | 19.4 | 无异常 |
| 4c, 路由器与出口网关 | 21.8 | 40.7 | 无异常 |
| 4d, SandboxConfig | 18.7 | 3.6 | 无异常 |
| 4e, 系统组件包 | 29.5 | 36.1 | 无异常 |

在首次升级中，从第 1 步到第 4e 步结束总计耗时 343 s（其中包含第 3 步观察池滚动的 160 s）。循环流在 110 轮中成功 103 轮，全部 7 次失败均发生在第 2 步；列表流 211 次请求全部成功。

在第二次升级中，总耗时为 346 s（含第 3 步 135 s）；列表流 199 次请求全部成功。两次升级前后 schema 版本均未变化，最终所有 Substrate Pod 都运行在 v1.0.0。

我们在每次升级前都预置了各种状态的 Actor，并在升级后逐一发起调用验证。

| 升级前的 Actor 状态 | 首次升级后 | 第二次升级后 |
|---|---|---|
| 计数 3，通过 `--mode sync` 挂起 | 200，计数 4 | 200，计数 4 |
| 计数 3，通过默认模式挂起 | 200，计数 4 | 200，计数 4 |
| 计数 5，已挂起并打有标签 | 200，计数 6 | 200，计数 6 |
| 已创建但从未运行 | 200，计数 1 | 200，计数 1 |
| 基于候选版生成的黄金快照创建的新 Actor | 200，计数 1 | 200，计数 1 |
| 基于标签创建的新 Actor | 200，计数 6 | 200，计数 6 |
| 第 3 步期间 `RUNNING`，进程收到 `SIGTERM` 即退出 | `ACTOR_STATE_CRASHED`，469 次中 368 次返回 503；执行 0.22 s 的 `revert` 后计数回到 1 | `ACTOR_STATE_CRASHED`，441 次中 118 次返回 503；执行 0.22 s 的 `revert` 后计数从黄金快照重新开始 |
| 第 3 步期间 `RUNNING`，进程会处理 `SIGTERM` | 本次未测试 | 441 次请求全部成功；耗时 0.62 s 的挂起将其迁至新 Worker，并完整保留了计数 |
| 第 3 步期间正处于挂起与恢复循环中 | 第 3 步每轮均成功 | 在 patch 后 15 s 挂起操作因 `atelet` 返回 `Unavailable` 而失败，进入 `ACTOR_STATE_CRASHED` 并持续 395 s 直至人工执行 `revert`，丢失 1 次调用 |

可见，来自候选版本的快照、标签和黄金快照在两次升级后都能在 v1.0.0 上正常使用。所有损失都集中在第 3 步：未处理 `SIGTERM` 的 Actor 每次必崩；正在执行挂起期间恰逢 Worker 下线的 Actor 在第二次测试中也崩溃了一次，直到我们手动执行 `revert` 才恢复。

### 30 分钟宽限期取决于 Actor 自身 {#s-upgrade-and-stale-advice-the-30-minutes-depend-on-the-actor}

升级文档写明每个运行中的 Actor 会先收到 `SIGTERM`，然后享有 30 分钟宽限期 {{docs}}。然而我们的第一个运行中 Actor 根本没有拿到 30 分钟：它的进程一收到 `SIGTERM` 就直接退出，结果几秒之内便崩溃了。

**我们实测**了同一 Worker 池（此时已升至 v1.0.0）的第二次滚动升级（1 次）。两个 Actor 同时运行：第一个进程在收到 `SIGTERM` 后退出，在 patch 后 5 s 的首次采样中就已处于 `ACTOR_STATE_CRASHED`；第二个进程捕获并忽略 `SIGTERM` 继续运行，在所属 Worker Pod 处于 `Terminating` 的 175 s 内依然保持 `RUNNING`，并正常应答了全部 36 次请求。

随后我们用 `--mode sync` 在 0.64 s 内将其挂起，之后它顺利在新 Worker 上恢复，计数连续衔接。

前面第二次升级以及下文的回滚测试也都各自包含这两个 Actor（各测 1 次）。在所有这些池滚动测试中，未处理信号的 Actor 4 次中有 4 次崩溃，而处理了信号的 Actor 3 次中有 3 次全部存活并完整保留了计数。

可见，30 分钟窗口只对主进程能够抗住 `SIGTERM` 的 Actor 有效。绝大多数程序如果不专门注册信号处理器，收到该信号都会立即退出。

此外，我们的实测还把挂起时机提前到了比升级文档更早的位置：在单节点上重启 `atelet` 期间，挂起与恢复分别失败了 24 s 与 34 s。因此请在第 2 步之前就截断请求并挂起所有 Actor，待第 3 步全部完成后再恢复流量。前面那个在循环中崩溃的 Actor 也证明了 Worker 下线瞬间仍在途的挂起操作会付出怎样的代价。

## 一次回滚实测：从 v1.0.0 回退到 v1.0.0-rc.3 {#s-upgrade-and-stale-advice-a-rollback-that-we-ran-v1-0-0-to-v1-0-0-rc-3}

升级文档只用一句话带过了回滚：基于旧版本代码按相反顺序执行同一份清单，对崩溃的 Actor 使用 `kubectl ate revert actor` 回到最近快照 {{docs}}。

**我们实测**了紧接第二次升级之后在同一集群上的一次完整回滚。我们切回 v1.0.0-rc.3 代码，使用升级前保存的配置按逆序执行；开始前先把上一轮循环中崩溃的 Actor 回退恢复。同样的三条请求流持续运行。

| 步骤 | 耗时（s） | 客户端看到的现象 |
|---|---|---|
| 4d, SandboxConfig | 3.5 | 无异常 |
| 4c, 路由器与出口网关 | 23.3 | 无异常 |
| 4b, CRD 与 `ate-controller` | 5.0 | 无异常 |
| 4a, `ate-api-server` 与 `ate-idp-server` | 25.0 | 无异常 |
| 3, 将池的 Worker 镜像回退至 v1.0.0-rc.3 | patch 用时 0.4 | 收到 `SIGTERM` 即退出的 Actor 从 patch 后 6.4 s 起返回 503，306 次中失败 130 次；耗时 0.21 s 的 `revert` 后计数从黄金快照重新开始。带有信号处理器的 Actor 306 次请求全部成功 |
| 2, `atelet` | 12.7 | 1 次挂起与恢复循环失败 |
| 1, `podcertificate-controller` | 3.7 | 无异常 |

我们没有逆向执行第 4e 步。回滚完成后每个 Actor 都返回 200，所有已挂起的 Actor 都完整保留了计数值；全部 Substrate 镜像回到了 v1.0.0-rc.3，schema 版本没有变化，列表流 138 次请求全部成功。

回滚的代价与升级完全一致，而且也发生在同一步骤。由于这一对版本之间没有 schema 变更，本次实验无法演示跨 schema 变更的回滚后果——升级文档指出新 schema 会被保留，你必须依靠第 4 步之前做的备份来恢复那种场景。

## 从 v0.6.0 出发：无法升级，重装也需跨过两道坎 {#s-upgrade-and-stale-advice-from-v0-6-0-no-upgrade-and-a-reinstall-that-needs-two-fixes}

镜像仓库中没有 v0.6.0 的预构建镜像，因此我们在同一虚拟机上新建集群并从其 tag 源码构建（1 次）。该版本 README 中的快速上手文档接连失败了两次，第一次部署一上来就报错中止。

```listing
title: v0.6.0 README 中的安装命令输出
source: capture/lab/Y-reruns-rollback-scale/40-v060/00-install/20-deploy-ate-system.log
lang: text
note: 输出末尾最有参考价值的一行。
---
Error: at least one of ATE_INGRESS_ALLOWED_SPIFFE_IDS, config.ingressAllowedSPIFFEIDs or --ingress-allowed-spiffe-ids must be set, got none
```

补上入口身份后，部署耗时 278 s 完成。接着 README 中用于启动示例的命令 `deploy demo-counter` 只打印了帮助并退出 0，而 `deploy demo counter` 才真正跑通。随后 README 尝试通过路由器 80 端口发送请求，端口转发却因 `Service atenet-router does not have a service port 80` 而失败——按 README 路径，我们没能把请求发到在 v0.6.0 上创建的四个 Actor。

接着我们直接在该集群上运行 v1.0.0 安装器尝试原地升级，它在 3 s 内即宣告中止。

```listing
title: 从 v0.6.0 直接升级至 v1.0.0 的输出
source: capture/lab/Y-reruns-rollback-scale/40-v060/20-direct-upgrade/10-deploy.log
lang: text
note: 错误行在第一句之后做了截断。
---
[step]: deploy_crds
[step]: images: pre-built from ghcr.io/agent-substrate/substrate, tag v1.0.0
…
Error: while applying customresourcedefinition/csidriverconfigs.ate.dev: CustomResourceDefinition.apiextensions.k8s.io "csidriverconfigs.ate.dev" is invalid: status.storedVersions[0]: Invalid value: "v1alpha1": missing from spec.versions …
```

原有的 v0.6.0 系统依然继续运行。v1.0.0 CLI 无法与其通信，报错 `unknown service substrate.ateapi.v1.Control`，但通过 v1.0.0 的 `kubectl ate proxy` 仍可访问旧系统上四个 Actor 中的三个。v0.6.0 的升级文档明确要求重新安装，于是我们在同一集群上照做：

| 步骤 | 结果 |
|---|---|
| 运行 v1.0.0 的 `ate-setup delete all` | 耗时 346 s 完成，清除了所有 Substrate 命名空间与卷 |
| 部署 v1.0.0 | 1 s 后在 `sandboxconfigs.ate.dev` CRD 的 stored version 处失败。该 CRD 一直卡在删除中，因为 SandboxConfig `gvisor-default` 仍挂着 finalizer `sandboxconfig.ate.dev/workerpool-protection`，而对应控制器已被删除 |
| 手动移除该 finalizer 后再次部署 | 157 s 后失败，`atelet` 报错停止：`image cache at "/var/lib/ate/image-cache" has layout version "2" and this atelet supports "3"` |
| 在节点上删除该缓存目录后再次部署 | 30 s 完成 |

新装系统里没有任何 Actor 也没有任何 atespace，我们在 v0.6.0 上创建的一切无一幸存。

**我们的立场：** 不要试图把 0.x 集群升级到 1.0。请在新集群上全新安装 1.0，重建你的模板，再切换流量。如果实在必须复用旧集群，请提前做好清理 CRD finalizer 和节点镜像缓存的准备，并接受最终得到一个空集群的结果。

## 后续计划 {#s-upgrade-and-stale-advice-coming-next}

我们在单节点上各自实测了两次升级和一次回滚，且两次升级都是从候选版本起步；而在 v0.6.0 上没有找到任何能保住 Actor 的迁移路径。下一版将补充两个受支持正式版之间的升级、跨越 schema 变更的回滚，以及在多节点、microVM 类型和外部 Postgres 上的升级测试。

在我们进行 kagent 测试当天，新的 kagent v1.0.1 刚刚发布；本手册所有 kagent 数据均来自 v1.0.0。

```takeaways
- 阅读任何 Substrate 教程前先看发布日期，对 2026-11-05 之前写的内容保持警惕。
- 从任何 0.x 版本迁移到 1.0 都应在新集群上重新安装，因为没有任何 Actor 能跨版本留存。
- 始终存储 Actor 的状态名称，绝不要依赖状态枚举的数值编号。
- 在升级的 `atelet` 步骤开始前，先截断请求并用 `--mode sync` 挂起所有 Actor。
- 在 Actor 进程内正确处理 `SIGTERM`，否则每次滚动更新 Worker 都会导致 Actor 崩溃。
- 在升级的 API server 步骤开始前先备份数据库。
- 严格按照文档规定的组件顺序，每次只升级一个小版本。
```

Sources: capture/lab/summary/upgrade-x86.json, capture/lab/summary/upgrade-rerun-x86.json, capture/lab/summary/v060-x86.json, capture/lab/U-pg-upgrade-scale/30-upgrade-v1.0.0-rc.3/20-upgrade/00-timeline-steps.tsv, capture/lab/U-pg-upgrade-scale/30-upgrade-v1.0.0-rc.3/20-upgrade/02-cycle-stream.tsv, capture/lab/U-pg-upgrade-scale/30-upgrade-v1.0.0-rc.3/30-after/10-actors-after.txt, capture/lab/U-pg-upgrade-scale/30-upgrade-v1.0.0-rc.3/40-worker-roll-on-v1.0.0/10-watch.tsv, capture/lab/U-pg-upgrade-scale/30-upgrade-v0.6.0/00-install-v0.6.0/51-ghcr-release-tags.txt, capture/lab/U-pg-upgrade-scale/30-upgrade-v0.6.0/00-install-v0.6.0/20-deploy-ate-system.log, capture/lab/Q-network/m-router-ports/agentgateway/10-port-probes.tsv, capture/lab/Q-network/m-router-ports/envoy/10-port-probes.tsv, capture/lab/Q-network/m-router-ports/agentgateway/11-port-probes-supplement.txt, README.md, v0.1.0 与 v1.0.0 的 ActorState 枚举及 CLI（新旧命令对照）; cmd/kubectl-ate/internal/cmd/actor.go, api/ateapi/v1/ateapi.proto, manifests/ate-install/generated/ate.dev_workerpools.yaml, cmd/ate-setup/commands.md 与 go.mod（对应 v1.0.0）; docs/guides/upgrade.md, docs/reference/version-skew-policy.md, docs/dev/postgresql-schema-evolution.md 与 docs/get-started/quickstart.md（对应 v1.0.0）; capture/lab/B-lifecycle/10-trace.tsv, capture/lab/D-durability/10-watch-part1.tsv, capture/lab/G-dataplane/envoy/ingress-auth/, capture/lab/G-dataplane/agentgateway/ingress-auth/, capture/lab/G-dataplane/02-agentgateway-without-ingress-allowlist/, capture/lab/F-egress/agentgateway/20-results.txt, capture/lab/summary/failures-x86.json, capture/lab/summary/timers-x86.json, capture/lab/G-dataplane/agentgateway/06-services.txt, capture/lab/G-dataplane/agentgateway/11-listening.txt, capture/lab/G-dataplane/agentgateway/10-atenet-router-agentgateway-config.yaml, capture/lab/G-dataplane/envoy/06-services.txt; manifests/ate-install/atenet-router.yaml 与 manifests/ate-install/components/agentgateway/kustomization.yaml（对应 v1.0.0）。
