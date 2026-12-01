# 沙箱类：gVisor 与 microVM

> 每个资源池只运行一种沙箱类，而 Actor 从第一份快照起就终身绑定在该沙箱类上。

安全评审人员向你的智能体平台提出一个问题：每个智能体究竟是跑在容器里还是虚拟机里？对于 Substrate，诚实的回答是“都不是，而且具体选哪一种由你决定”。Actor 要么运行在 gVisor 沙箱中，要么运行在轻量虚拟机里。这个选项只是 WorkerPool 中的一个字段，但一旦选定，日后很难更改。

学完本节后，你可以为资源池选择合适的沙箱类并核查节点是否具备运行条件，也能说出这两种沙箱类在行为上的差异。

本手册中的大多数数据来自 `gvisor` 沙箱类；在 x86 服务器客户机上，我们还在 0、200 和 500 MiB 内存下用同一测试 Actor 对两类沙箱做了对比运行。本节汇报了这次对比结果，并列出了待后续补充的实验。

## 两种沙箱类，一个配置字段 {#s-sandbox-classes-two-classes-one-field}

**沙箱类（Sandbox class）：** 指资源池中 Worker 为每个 Actor 提供的隔离形态，取值为 `gvisor` 或 `microvm`。

你在 [WorkerPool](#s-workerpool) 的 `spec.sandboxClasses[0].name` 中指定沙箱类。这是一个封闭集合：API 只接受这两个名称，不支持使用普通的 Linux 容器 {{code}}。

```figure
id: fig-4-2
kind: comparison
title: 两种沙箱类中 Actor 与节点之间的隔离层
claim: gVisor Actor 通过用户态内核共享宿主机内核，而 microVM Actor 运行在 KVM 之上属于自己的客户机内核中。
caption: 每列从底部的节点向上读到顶部的 Actor。紫罗兰色为 Worker 侧，绿色为 Actor。每列下方的两行总结了你在实践中会遇到的差异。源自 v1.0.0 下的 docs/reference/sandbox-classes.md。
```

| 维度 | `gvisor` | `microvm` |
|---|---|---|
| 隔离机制 | `runsc`，一个用户态内核 | KVM 客户机：运行在 Cloud Hypervisor 上的 Kata Containers |
| 节点要求 | 任意 Linux 节点 | 带有 `/dev/kvm` 的节点 |
| Actor 看到的 CPU 数 | 无论 limit 多小，至少为 2 | 按 limit 向上取整，至少为 1 |
| 最小内存 limit | 无限制 | 128 MiB |
| 单容器资源限制 | 接受配置但忽略执行 | 在客户机内强制生效 |
| 快照中的文件 | `runsc` 检查点包 | tar 归档文件 |

## 节点必须提供什么 {#s-sandbox-classes-what-the-node-must-provide}

gVisor Worker 可以运行在任何 Linux 节点上，这也是它能在笔记本电脑上跑起来的原因。

microVM Worker 则需要 `/dev/kvm` 设备。`atelet` 只会在存在该设备的节点上把它作为资源 `ate.dev/kvm` 暴露给 Kubernetes，而控制器会为每个 microVM Worker Pod 自动添加该资源请求 {{code}}。因此，在没有 KVM 的集群上创建 microVM 资源池不会直接报错失败，而是会让 Pod 一直卡在 Pending 状态。

创建 kind 集群的脚本会直接告诉你当前处于哪种情况。在配备 Apple silicon 的笔记本电脑 Docker Desktop 下，脚本输出如下：

```listing
title: 笔记本电脑上的 KVM 探测结果
source: capture/lab/M-mac-arm64/10-kind-cluster.log
lang: text
---
Probing for /dev/kvm in the Docker environment...
/dev/kvm not available: micro-VM support disabled (gVisor still works).
```

而在支持嵌套 KVM 的 x86 服务器客户机上，同一脚本给出了另一种结果：

```listing
title: x86 服务器客户机上的 KVM 探测结果
source: capture/lab/A-quickstart/10-kind-cluster.log
lang: text
---
Probing for /dev/kvm in the Docker environment...
/dev/kvm found: micro-VM (kata + cloud-hypervisor) support will be enabled.
```

在那台客户机上，启用 `microvm` 不需要任何额外步骤——kind 脚本已经把 `/dev/kvm` 透传进了节点，安装器也创建好了对应的 SandboxConfig。

所以，在 Mac 的 Docker Desktop 上你只能使用 `gvisor`；而在云虚拟机上，所选实例类型必须支持嵌套虚拟化。计划启用 `microvm` 前，请务必先核查节点机型。

安装器默认会同时准备好两种沙箱类：为每类创建一个 SandboxConfig，并将客户机内核及其他 microVM 文件加载到对象存储。传入 `--sandbox-classes=gvisor` 可以跳过 microVM 部分 {{docs}}。

## 资源限制如何生效 {#s-sandbox-classes-how-the-limits-apply}

ActorTemplate 为 Actor 声明了一个 CPU limit 和一个内存 limit，但两种沙箱类会将它们落实成不同的东西 {{docs}}：

**CPU。** limit 为 500 或 1000 millicores 的 gVisor Actor 在内部会看到 2 颗 CPU，再由节点内核把它限流到配额；而 500 millicores 的 microVM Actor 启动时只有 1 颗虚拟 CPU，并获得半颗宿主机 CPU 的时间。凡是按 CPU 核数创建线程池的程序，在两类沙箱上的行为都会不一样。

**内存。** 在 `gvisor` 上，limit 就是沙箱可以使用的内存；在 `microvm` 上，limit 对应客户机的物理内存（RAM），而虚拟机监控器本身还需要在其之上额外占用内存。Worker 会把这部分额外开销一并计入已预订容量，因此同一个资源池能装下的 microVM Actor 比单纯按模板 limit 算出来的更少。在我们的实测中，一个 limit 为 456 MiB 的 Actor 额外占用了 7.6 MiB。

**多容器。** 一个 Actor 可以包含多个容器。在 `gvisor` 上，所有容器共用同一个 Sentry 进程，单个容器上的资源限制不起作用；在 `microvm` 上，每个容器在客户机内部都有各自的 cgroup——超出内存限制的容器会被单独杀掉，而同一 Actor 内的其他容器会继续运行。

最后这一行为有一个别人反馈过的隐患。在 issue 3615 中，一个 microVM Actor 内的容器因内存超限被杀，但 Actor 本身依然保持 `ACTOR_STATE_RUNNING`，没有任何日志输出 {{issue #3615}}。[Actor 及其七种状态](#s-actor-states)展示了我们在 `gvisor` 上实测到的进程退出后的相同“静默”现象。

## 快照会锁定沙箱类 {#s-sandbox-classes-a-snapshot-pins-the-class}

沙箱类不只是资源池的属性。Actor 的第一份快照就会记录下它，此后该 Actor 的每一次恢复都必须调度到同一沙箱类的 Worker 上 {{docs}}。下面是我们的计数器 Actor 在一次同步挂起后的快照记录：

```listing
title: 快照记录中的沙箱运行时信息
source: capture/lab/B-lifecycle/23-actor-after-sync-suspend.yaml
lang: yaml
note: 节选自 status.snapshots 中的一个条目，省略了 fidelity 之前与 attributes 之后的内容。
---
    fidelity: SNAPSHOT_FIDELITY_MEMORY
    generation: 3
    locality: kind-control-plane
    owner: SNAPSHOT_OWNER_ACTOR
    sandboxRuntime:
      sandboxClass: gvisor
      version:
        attributes:
        - key: architecture
          value: amd64
        - key: cpu_features
          value: 8c0000002e500800008003f70000000f00400004219c01ab178bfbfffff83203
        - key: sandbox_bundle_hash
          value: sha256:88e9809119d7fa2204897a60f8bb155add102018b4b4947e7876c9bc447312fa
```

microVM 快照记录了不同的属性。以下是同一个计数器 Actor 跑在 microVM 资源池上的对应片段：

```listing
title: microVM 快照记录中的沙箱运行时信息
source: capture/lab/L-gaps/microvm/26-actor-suspended.yaml
lang: yaml
note: 节选自 status.snapshots 中的一个条目，省略了 fidelity 之前与 attributes 之后的内容。
---
    fidelity: SNAPSHOT_FIDELITY_MEMORY
    generation: 5
    locality: kind-control-plane
    owner: SNAPSHOT_OWNER_ACTOR
    sandboxRuntime:
      sandboxClass: microvm
      version:
        attributes:
        - key: architecture
          value: amd64
        - key: cpu_model
          value: "23:49"
        - key: cpu_vendor
          value: AuthenticAMD
        - key: sandbox_bundle_hash
          value: sha256:1d40aaaf66896731f227d4cfe129ab724721b592ff89c73df603e8e2372a67b8
```

gVisor 快照用位串记录 CPU 特性，microVM 快照则记录 CPU 厂商和具体型号。这些记录直接带来三个后果：

- **你无法把 Actor 迁移到另一种沙箱类。** 即使模板同时匹配了两种沙箱类的资源池，每个 Actor 依然只会固定在它黄金快照所使用的那一种上。
- **内存快照绑定的不只是沙箱类。** 它还记录了 CPU 架构、CPU 特性或型号，以及精确的沙箱构建哈希。只有运行时完全兼容的 Worker 才能恢复它的内存。
- **不兼容的结果就是退化成冷启动。** 如果没有兼容的 Worker 有空位，Substrate 会从对象存储拉取快照，在同类的另一个 Worker 上仅恢复文件。进程会重新启动，Actor 内存中保存的状态全部丢失。

第三点尤其需要提前规划：如果同一个资源池混用了不同 CPU 型号的节点，或者滚动升级了新的沙箱构建版本，都可能把原本的恢复变成一次冷启动。[调度与放置](#s-placement)说明了这一步是在哪里决定的。

## 社区反馈的兼容性差异 {#s-sandbox-classes-what-others-reported-about-parity}

在 v1.0.0 中，两种沙箱类的行为并不完全对等，项目方在 issue 3226 中追踪了这些差距 {{issue #3226}}。下表均整理自 GitHub issue，我们尚未亲自复现其中任何一项：

| 反馈来源 | 沙箱类 | 反馈的现象 |
|---|---|---|
| Issue 3615 {{issue #3615}} | `microvm` | 容器因内存超限被杀后，Actor 仍停留在 RUNNING，且无日志 |
| Issue 3720 {{issue #3720}} | `microvm` | 文件写入会计入内存上限，写入 2 GB 文件的 Actor 被直接杀掉 |
| Issue 3801 {{issue #3801}} | `microvm` | 恢复过程受限于 Actor 的 CPU 上限，因此较小的上限会拖慢恢复 |
| Issue 3153 {{issue #3153}} | `microvm` | 每次小文件操作都要从客户机穿透到宿主机，大量文件操作会变慢 |
| Issue 3408 {{issue #3408}} | `gvisor` | 单节点约 6,000 个 Actor 时，沙箱纷纷死亡，而 Actor 仍保持 RUNNING |

## 两类沙箱的实测对比 {#s-sandbox-classes-the-two-classes-measured}

我们在一个 microVM 资源池上重跑了[SuspendActor 与 ResumeActor](#s-suspendactor-and-resumeactor)中的测试 Actor。机器、节点配置以及测试镜像都与之前的 gVisor 数据完全一致，Actor 持有固定大小的随机内存。

```figure
id: fig-4-2b
kind: chart
title: 两种沙箱类的恢复耗时与持有内存关系
claim: 在 0 MiB 时 microVM 恢复耗时 0.33 秒而 gVisor 为 0.22 秒；到了 500 MiB 时 microVM 为 0.80 秒而 gVisor 为 1.07 秒。
caption: 每个圆点代表从节点快照恢复一次，两条折线连接两类沙箱的中位数。紫罗兰色为 microvm 类，灰色虚线为 gvisor 类。测于 x86 服务器客户机。数据来自 capture/lab/summary/microvm-x86.json 与 capture/lab/summary/resume-x86.json。
```

| 持有内存 | 阶段 | `microvm` | `gvisor` |
|---|---|---|---|
| 0 MiB | 新 Actor 首次调用 | 0.45 s | 0.23 s |
| 0 MiB | 从节点恢复 | 0.33 s | 0.22 s |
| 0 MiB | 异步挂起 | 0.39 s | 0.34 s |
| 0 MiB | 同步挂起 | 0.72 s | 0.40 s |
| 200 MiB | 新 Actor 首次调用 | 0.79 s | 0.62 s |
| 200 MiB | 从节点恢复 | 0.49 s | 0.47 s |
| 200 MiB | 异步挂起 | 0.80 s | 0.79 s |
| 200 MiB | 同步挂起 | 1.89 s | 2.02 s |
| 500 MiB | 新 Actor 首次调用 | 1.39 s | 5.76 s |
| 500 MiB | 从节点恢复 | 0.80 s | 1.07 s |
| 500 MiB | 异步挂起 | 1.17 s | 1.17 s |
| 500 MiB | 同步挂起 | 3.35 s | 3.59 s |

**我们实测**过 x86 服务器客户机（24 vCPU、47 GB、嵌套 KVM）上这两列数据，使用单节点 kind 集群与 Envoy 数据面。每个单元格都是中位数；每种内存规格均包含 5 次首次调用、10 次恢复、10 次异步挂起和 5 次同步挂起。首次调用和恢复均在客户端通过 `kubectl ate proxy` 计时。microVM 实验的全部 90 次请求均返回 200；发往运行中 Actor 的请求在 `microvm` 上耗时 0.065 秒，在 `gvisor` 上耗时 0.064 秒。

这张表揭示了四个结论：

- **小型 Actor 在 `microvm` 上有一笔固定开销。** 在 0 MiB 时，恢复慢了 0.10 秒，首次调用慢了 0.22 秒，因为恢复前需要先拉起带独立内核的客户机。
- **内存增长在 `microvm` 上代价更低。** 从 0 到 500 MiB，恢复耗时在 `microvm` 上每 MiB 约增加 1 ms，而在 `gvisor` 上每 MiB 约增加 2 ms。两者在 200 MiB 时中位数仅差 0.02 秒，超过这一体量后 `microvm` 反超成为更快的选择。
- **大型新 Actor 在 `microvm` 上首次启动快得多。** 在 500 MiB 时，5 次首次调用在 `microvm` 上耗时 1.26 至 2.96 秒，而在 `gvisor` 上则高达 1.86 至 6.76 秒。
- **异步挂起耗时几乎相同。** 在所有规格下中位数差距都不超过 0.06 秒。小型 Actor 的同步挂起在 `microvm` 上更慢，因为它的快照更大。

### 单个 Actor 在节点上的开销 {#s-sandbox-classes-what-one-actor-costs-on-the-node}

| 项目 | `microvm` | `gvisor` |
|---|---|---|
| 节点上对应单个 Actor 的进程 | 1 个 `cloud-hypervisor` 与 2 个 `virtiofsd` | 1 个 `runsc-sandbox` 与 1 个 `runsc-gofer` |
| 持有 200 MiB 时的常驻内存 | 280 MiB | 237 MiB 与 11 MiB |
| 节点上的快照，持有 0 MiB | 58.6 MiB | 1.3 MiB |
| 节点上的快照，持有 200 MiB | 264.0 MiB | 201.9 MiB |
| 节点上的快照，持有 500 MiB | 569.7 MiB | 502.2 MiB |
| 内存快照包含的文件 | `memory-ranges`、`state.json`、`config.json`，以及每个容器一个 tar 归档 | `pages.img`、`checkpoint.img`、`pages_meta.img`，以及一个 `rootfs` 目录 |
| 在 Worker 上预订的内存 | limit 为 456 MiB 时预订 463.6 MiB | limit 为 250 MiB 时预订 250 MiB |

**我们实测**过同一台 x86 服务器客户机上的这些数值，每格各取一次采样。常驻内存读取自节点上的 `ps` 输出；快照体积为单个 Actor 快照目录的磁盘占用；gVisor 的预订值则来自第二台 x86 服务器客户机上的资源池。

microVM 快照打包了整台客户机（包括它的内核和内置代理），因此总比 Actor 自身持有的内存大出 59 到 70 MiB。在[规划资源池规模](#s-sizing-a-pool)中计算节点磁盘和对象存储桶大小时，需要为每个 Actor 加上这笔开销。其中 `memory-ranges` 是稀疏文件：表观大小等于客户机分配的 RAM，实际磁盘占用则等于客户机真实写入过的内存页。

### Actor 内部的时钟 {#s-sandbox-classes-the-clock-inside-the-actor}

测试 Actor 在每次响应中都会返回其进程的存活时长，两类沙箱对这段时长的计算方式截然不同。

**我们实测**过每类沙箱中 0 MiB Actor 的三个“挂起—恢复”周期（在同一台客户机上），每个周期耗时 1.6 至 1.8 秒。在 `microvm` 上，进程存活时长在每个周期增长了 1.8 或 1.9 秒（28.4、30.3、32.1 秒）；而在 `gvisor` 上，每个周期只增长了 0.2 或 0.3 秒（0.5、0.8、1.0 秒）。

也就是说，microVM Actor 会把处于挂起状态流逝的时间也算进去，而 gVisor Actor 只计算它真正运行的时间。因此，Actor 内部基于超时、缓存有效期或令牌过期时间的判断在两类沙箱上会给出不同的结果。我们只读取了进程的运行流逝时钟，没有对比日历墙钟时间。

### 后续测试计划 {#s-sandbox-classes-coming-next}

以上所有数据均源自搭载同一款 CPU 型号的单台 x86 机器。下一版将在以下场景中补充 `microvm` 实测：

- arm64 架构上
- 搭配 agentgateway 数据面
- 从对象存储恢复
- 持有超过 500 MiB 内存
- 节点包含不同 CPU 型号的资源池
- 节点丢失故障场景

上方表格中摘自 issue tracker 的反馈同样仍属于他人报告，我们尚未验证其中任何一项。

## 我们的立场 {#s-sandbox-classes-our-position}

根据 Actor 持有的内存量来做选择。如果 Actor 较小，请从 `gvisor` 起步：它能在所有节点上运行，小型 Actor 恢复快 0.10 秒，快照大小与内存相当且没有额外膨胀，同时它也是 kagent 默认安装的沙箱类。

在三种情况下选择 `microvm`：安全合规要求租户之间采用硬件虚拟化隔离；你需要为同一个 Actor 内的各个容器分别强制实施资源上限；或者你的 Actor 持有超过约 200 MiB 内存——在最后这种场景下，我们机器上的 `microvm` 恢复不慢反快，而且 500 MiB 新 Actor 的首次启动快了四倍。代价是你需要支持 KVM 的节点机型，并为每个 Actor 多付出 59 至 70 MiB 的快照存储空间。

最后务必实测你自己的工作负载。上面列出的社区反馈表明，两类沙箱恰恰在最让人头疼的极端场景——内存压力与大量小文件读写——上存在明显差异。

还要记住，两种沙箱类都不会让 Worker Pod 成为安全边界。两类 Worker 都以 root 身份携带 `SYS_ADMIN` 与 `NET_ADMIN` 能力运行，Substrate 的威胁模型也将这两类沙箱的该层风险评定为同等 {{docs}}。

```takeaways
- 规划 microvm 资源池前，先确认目标节点机型带有 /dev/kvm。
- 对于持有不足约 200 MiB 内存的 Actor，先从 gvisor 起步。
- 对更大的 Actor 实测 microvm，它在我们的机器上恢复更快。
- 规划磁盘与对象存储桶容量时，为每个 microvm 快照额外加上 59 至 70 MiB。
- 保持同一资源池内 CPU 型号与沙箱构建版本一致，以保护内存恢复不被降级。
- 不要指望跨沙箱类迁移 Actor，因为首份快照就会锁定它的沙箱类。
- 在正式依赖 microvm 之前，先实测内存压力和密集文件读写场景。
```

Sources: 见 capture/lab/M-mac-arm64/10-kind-cluster.log、capture/lab/A-quickstart/10-kind-cluster.log、capture/lab/B-lifecycle/23-actor-after-sync-suspend.yaml、capture/lab/L-gaps/microvm/26-actor-suspended.yaml、capture/lab/L-gaps/microvm/40-microvm-local.tsv、capture/lab/L-gaps/microvm/49-summary.tsv、capture/lab/L-gaps/microvm/41-node-processes-v200-1.txt、capture/lab/L-gaps/microvm/50-gvisor-rss.txt、capture/lab/L-gaps/microvm/42-workers-v200-1.txt、capture/lab/L-gaps/multinode/71-workers.txt、capture/lab/L-gaps/multinode/32-tmpl-50.yaml、capture/lab/L-gaps/microvm/44-snapdir-v0-1.txt、capture/lab/L-gaps/microvm/44-snapdir-v200-1.txt、capture/lab/L-gaps/microvm/44-snapdir-v500-1.txt、capture/lab/L-gaps/microvm/23-node-processes-counter.txt、capture/lab/C-resume-vs-size/10-local.tsv、capture/lab/C-resume-vs-size/snapdir-b200-1.txt、capture/lab/summary/microvm-x86.json、capture/lab/summary/resume-x86.json、capture/lab/summary/suspend-x86.json、capture/lab/summary/footprint-x86.json、capture/lab/K-kagent/inventory/workerpools.yaml、capture/lab/K-kagent/inventory/worker-pod-spec.json；v1.0.0 下的 docs/reference/sandbox-classes.md、docs/reference/api-guide.md、docs/dev/microvm-local.md、docs/security/threat-model.md、cmd/ate-setup/commands.md；v1.0.0 下的 cmd/atecontroller/internal/controllers/workerpool_apply.go、api/infra/k8s/ate/v1/sandboxconfig_types.go、cmd/ateapi/internal/scheduling/scheduling.go；以及 issue https://github.com/agent-substrate/substrate/issues/3226、https://github.com/agent-substrate/substrate/issues/3615、https://github.com/agent-substrate/substrate/issues/3720、https://github.com/agent-substrate/substrate/issues/3801、https://github.com/agent-substrate/substrate/issues/3153、https://github.com/agent-substrate/substrate/issues/3408。
