# v1.0.0 版本的边界与局限

> 在 v1.0.0 中，Substrate 负责按请求运行、挂起和恢复 Actor，而何时挂起、Worker 池规模、故障转移和密钥轮换都交由你来决定。

你在规划上线时写下平台能为你兜底的几件事：它会自动停止空闲会话，会在负载上升时自动扩容，会在单个 Pod 故障时安然无恙。然而对于 Agent Substrate v1.0.0 来说，这三句话没有一句是对的，而且发行说明也没有把这些集中写在一处。

学完本节后，你可以列出 Substrate 在 v1.0.0 中不提供的能力，也能分辨本手册哪些结论基于实测、哪些实验将在下一版中补齐。

## Substrate 交由你负责的部分 {#s-limits-at-v1-0-0-what-substrate-leaves-to-you}

[图 8.5](#fig-8-5) 把平台团队通常期望的能力与 v1.0.0 中实际由哪一方承担做了一一对照。

```figure
id: fig-8-5
kind: comparison
title: v1.0.0 中各项职责由谁承担
claim: Substrate 只在你显式请求时执行生命周期操作，至于何时发起这些请求，完全由你的编排框架或平台团队决定。
caption: 按从左到右的顺序阅读每一行。左列是 Substrate 提供的能力，右列是你或你的编排框架必须补齐的部分。依据 v1.0.0 源码以及 capture/lab/B-lifecycle/10-trace.tsv 与 capture/lab/J-container-death/10-trace.tsv 的实测记录整理。
```

### 没有自动空闲挂起 {#s-limits-at-v1-0-0-no-idle-suspend}

Substrate 中没有任何机制会因为 Actor 长时间未收到请求而主动挂起它。**源码实现**在 `ate-api-server`、`atelet` 以及两种 Worker 中都没有空闲计时器。Worker API 确实提供了一个供 Worker 主动请求挂起的方法 `RequestActorSuspend`，`atelet` 会转发该调用，代码库里也存在相应的客户端库，但 v1.0.0 中没有任何 Worker 使用该库，因此没有任何地方会发出这个调用。

**我们实测**了这一行为：环境为 x86 服务器虚拟机（24 vCPU，47 GB，嵌套 KVM）。一个 900 s 内未收到任何请求的 Actor 在 60 次采样中全部显示 RUNNING。运行中的 Actor 在整个期间一直独占着 Worker 上为其声明的全部 CPU 与内存配额。

编排框架必须自己调用 `SuspendActor`。在我们的实测中，kagent 在每轮对话结束后都会调用它（98 轮中有 98 轮执行了挂起），如[第 7.1 节](#s-kagent-on-substrate)所示。如果你自研编排框架，最先要补上的就是挂起调用。

### 没有自动扩缩容，也不支持超卖 {#s-limits-at-v1-0-0-no-autoscaler-and-no-overcommit}

WorkerPool 的 `replicas` 是一个固定数值，安装清单里没有任何组件会修改它。WorkerPool 资源类型提供了 scale 子资源，因此外部自动扩缩器可以修改该数字——接入自动扩缩器的实测已列入下一版计划。需要注意，CPU 与内存实际利用率并不是理想的扩缩容信号：只要 Actor 处于运行状态，无论是否正在干活，都会把声明的配额全部占满。

同时，Substrate 会按声明上限的 100% 为每个运行中 Actor 记账预占。公开 issue 中已有按低于上限预占（超卖）的提案，但维护者将其推迟到了本版本之后。

**我们实测**了这一机制在 kagent 测试中的影响：环境为第二台 x86 服务器虚拟机（16 vCPU，31 GB）。当同时发起 24 轮对话时，单个 Worker 汇报共有 16,000 millicores，而每个 Actor 预占 1,000 millicores，于是 Worker 在跑满 16 个运行中 Actor 后便不再接收，其余 8 轮对话只能排队等待。

Worker 池满载时，请求最多等待 5 s 便会返回 503。[第 4.5 节](#s-sizing-a-pool)给出了 Worker 池容量的计算方法。

### 不支持 GPU {#s-limits-at-v1-0-0-no-gpu}

v1.0.0 中的 ActorTemplate 只能声明两项资源：`cpuMillicores` 与 `memoryBytes`。API 中不存在用于申请 GPU 或任何其他硬件设备的字段，因此我们未进行 GPU 测试。

### 单副本组件 {#s-limits-at-v1-0-0-single-replica-components}

**源码实现**在安装清单中写死了以下副本数：

| 组件 | 副本数 | 当唯一 Pod 离线时会中断什么 |
|---|---|---|
| `ate-api-server` | 2 | 无中断（只要还有一个副本存活） |
| `ate-idp-server` | 2 | 无中断（只要还有一个副本存活） |
| `atenet-router` | 1 | 所有发往任意 Actor 的请求 |
| `atenet-egress` | 1 | Actor 发起的所有新建出站连接 |
| `ate-controller` | 1 | 对 Worker 池的变更处理 |
| `podcertificate-controller` | 1 | 新证书签发与证书续期 |
| 内置 Postgres | 1 | 所有请求（实测见[第 8.2 节](#s-when-a-dependency-is-down)） |

除最后一行内置 Postgres 我们已实际测试外，右列结论均依据请求路径推断得出。路由器在内存中保存着当前驻留（parked）的请求，优雅停机不会直接丢弃它们：收到停止信号后，路由器会继续保留这些驻留请求，直到各自耗尽完整的驻留预算或拿到正常响应 {{docs}}。`--drain-timeout` 标志设定了该等待上限，其默认值长于驻留预算 {{code}}；只有发生崩溃、强制杀死或排空耗时超过 `--drain-timeout` 时才会丢弃驻留请求。

我们在[第 8.2 节](#s-when-a-dependency-is-down)的故障处理中执行过一次路由器重启；路由器重启对驻留请求的影响以及出口网关重启的实测均已列入下一版计划。

### 崩溃检测存在盲区 {#s-limits-at-v1-0-0-crash-detection-has-a-gap}

当沙箱销毁或内核因内存超限（OOM）杀死进程时，Substrate 会将 Actor 标记为 crashed；但如果沙箱本身还在运行而内部进程已经退出，Substrate 则察觉不到。[第 8.3 节](#s-symptom-cause-fix)展示了这一现象的实测案例，相关的检测方案目前在公开 issue 中仍处于讨论阶段。

**我们实测**了两个出现此类情况的 Actor：环境为 x86 服务器虚拟机（24 vCPU，47 GB，嵌套 KVM）。进程退出后，两个 Actor 在 81 次与 80 次采样中于 20 分 36 秒内一直显示为 RUNNING；发往其中一个 Actor 的全部 20 个请求均返回 503，而两者各自依然占着 Worker 的 1,000 millicores CPU。直到首次调用挂起失败，它们的状态才变为 crashed。更长时间的持续观测以及 Worker 重启后的表现已列入下一版计划。

同样，当运行中 Actor 所在的节点停机时，Substrate 也不会将其标记为 crashed。在一个双 Worker 节点的集群上，该 Actor 在我们探测的 10 分钟内始终显示 RUNNING，而全部 150 个请求都收到了 503。

### Actor 不会自动迁离故障节点 {#s-limits-at-v1-0-0-an-actor-does-not-leave-a-dead-node-by-itself}

已挂起的 Actor 绑定在它上次挂起所在的节点上，Substrate v1.0.0 在该节点停机时不会解除这一绑定。

**我们实测**了这一情况：环境为第二台 x86 服务器虚拟机（16 vCPU，23 GB），集群包含两个 Worker 节点，测试了四种场景（每种 1 个 Actor）。其中一个 Actor 在对象存储中已有完整快照，但在节点停机后，它从首次请求起在停机节点上停留了 5 分 33 秒的 RESUMING 状态，并在停机命令后 5 分 44 秒变为 crashed，尽管另一个节点还有两个空闲 Worker。在三个 Actor 上的 4 次故障期间 `revert` 尝试均以失败告终或没有产生持久效果。

停机节点上的 Worker 在停机命令发出后还会被列为 active 状态长达 43 至 51 s，这段时间内的恢复请求仍可能被调度到死节点上。5 分钟后 Kubernetes 会把 Worker Pod 迁往另一节点，但之后不会迁回。[第 4.3 节](#s-placement)列出了完整时间线。

**我们实测**了另外 13 种节点停机场景（同一虚拟机，各 1 次，均使用默认计时器）：没有任何一种情况下 Actor 会自动离开停机节点。`revert` 仅在一种条件下能解救 Actor：它此前以 `--mode sync` 挂起、停机后未收到任何请求，且所在 Worker 已被标记为不可用——该次回退耗时 7.1 s。在其他所有条件下，`revert` 只会把 Actor 卡在 REVERTING 状态直至节点恢复。而从停机前预先创建的标签重建一个新 Actor，3 次救援均在 1.2 s 后即可正常响应首个请求。

因此，节点丢失后的恢复能力必须由你自行构建。Substrate 既不会迁移 Actor，也不会在节点恢复后把 Worker Pod 重新均衡回去。[第 8.2 节](#s-when-a-dependency-is-down)给出了完整的值班手册。

### 路由器的访问控制较为粗粒度 {#s-limits-at-v1-0-0-access-is-coarse-at-the-router}

入口白名单（ingress allowlist）记录着允许接入的客户端身份，而白名单里的每一个客户端都可以访问任意 atespace 中的任意 Actor。各 atespace 自己的访问策略只管 API 调用，详见[第 5.2 节](#s-access-policies)；在 v1.0.0 中，它们并不约束经由路由器发起的请求。

### 需要手动轮换密钥 {#s-limits-at-v1-0-0-manual-key-rotation}

签发 Actor JWT 的密钥存放在密钥池中，需由运维人员手工维护。CLI 提供了 `kubectl ate admin add-jwt-key`、`activate-jwt-key` 与 `remove-jwt-key`，文档规定了各步之间的等待时长，但没有任何组件会按计划自动轮换密钥。[第 5.3 节](#s-actor-jwts)介绍了相关令牌；我们的安装实例中只有一把密钥，解码后的令牌也印证了这一点。密钥轮换实测已列入下一版计划。

### 挂起不会等待在途请求 {#s-limits-at-v1-0-0-a-suspend-does-not-wait-for-requests}

`SuspendActor` 会立即停止沙箱。此时仍在处理中的在途请求会收到 503，而挂起调用本身依然返回成功。我们在两种挂起模式下都观测到了这一现象，见[第 3.3 节](#s-suspendactor-and-resumeactor)。发起挂起的调用方必须自行确保 Actor 处于空闲状态。

### 预览特性默认关闭 {#s-limits-at-v1-0-0-preview-features-are-off}

有三个特性受服务端开关与客户端开关共同控制，默认全部关闭。

| 预览特性名称 | 新增能力 |
|---|---|
| `ExternalVolumes` | 供 Actor 挂载、但不包含在任何快照中的 CSI 卷 |
| `GoldenEgressPolicy` | 用于构建黄金快照的那台 Actor 所使用的出口策略 |
| `PerTemplateSnapshotLocation` | 为单个模板单独指定快照存储位置，覆盖集群级默认配置 |

要启用某项预览特性，必须用 `--preview` 带上该特性名启动所有组件，并在调用 `kubectl ate` 时同样传入 `--preview`。不带客户端开关的请求表现得如同特性未开启。我们用包含 `goldenEgressPolicy` 字段的模板实测了开关的四种组合：

| 服务端 `--preview` | `kubectl ate --preview` | `create actor-template` 结果 |
|---|---|---|
| 空 | 否 | `InvalidArgument desc = actor_template.golden_egress_policy: Forbidden` |
| 空 | 是 | 相同错误 |
| `GoldenEgressPolicy` | 否 | 相同错误 |
| `GoldenEgressPolicy` | 是 | 创建成功，黄金标签在 30 s 内就绪 |

```listing
title: 缺失任一开关时的报错
source: capture/lab/V-validation/10-preview-feature/10-preview.tsv
lang: text
note: 服务端开关已开而客户端开关缺失时的一行日志记录。
---
2026-11-12T13:06:36.842Z	on	no-flag	Error: failed to create actor template: rpc error: code = InvalidArgument desc = actor_template.golden_egress_policy: Forbidden 
```

我们在 x86 服务器虚拟机上对每种组合各测了一次。报错信息里既没有提到预览特性名，也没有提示缺少开关，因此你必须事先知道该字段属于预览特性。模板一旦创建完成，不加客户端开关也能用 `kubectl ate get` 读取它。

我们的测试存在两处局限：我们仅通过编辑 Deployment 在 `ate-api-server` 上开启了开关，而文档要求通过 `ate-setup` 在所有组件上开启；另外，黄金 Actor 的出口规则本身是否生效也留待下一版验证。本手册其余全部实验均保持 `--preview=` 为空，因此没有涉及这三项特性开启后的实际行为。

### 不可忽略的细节限制 {#s-limits-at-v1-0-0-smaller-limits-that-will-reach-you}

- 已建立的响应流或透传连接不会因出口规则被删除而立刻断开。删除规则后，包括复用连接在内的新请求会在 9 s 内被拒；只有执行挂起才能切断存量连接，如[第 6.6 节](#s-the-dataplane-choice)所示。
- 在 agentgateway 上，更新后的 Secret 最多需要 5 分钟才会在请求中生效。我们在 agentgateway 上实测耗时为 100.6 至 280.5 s，而在 Envoy 上仅为 1.0 至 1.6 s，见[第 6.5 节](#s-credential-injection)。
- 出口网关默认只信任公共根证书。访问使用私有 CA 签发证书的主机时会返回 503，直到你在代理容器中替换根证书文件；但每次运行安装器都会覆盖该补丁，见[第 6.4 节](#s-tls-interception)。
- 在 agentgateway 上，路由器的统计端口 15020 无需凭据即可访问 `/metrics`，且每次运行安装器后出口网关都会恢复为 `debug` 日志级别，分别见[第 6.1 节](#s-the-router-and-ingress)与[第 6.6 节](#s-the-dataplane-choice)。
- `kubectl ate delete tag` 允许直接删除某个模板的黄金标签。此后该模板仍列着那个已不存在的标签，而 `create actor` 会报错 `Tag not found`，见[第 3.4 节](#s-snapshot-fidelity-and-where-a-snapshot-lives)。
- 无论设置多大的 CPU 限额，Actor 内部都固定只能看到 2 个 CPU，而限额会作为硬性上限生效，实测见[第 4.1 节](#s-workerpool)。
- 名称即身份标识。文档明确警告绝不要复用已删除 atespace 的名称，因为曾授予旧名称的权限规则会继续作用于同名的新建 atespace。
- Postgres 是唯一受支持的元数据存储，维护者在发布前拒绝了存储插件化方案。
- API 中没有为持久化目录设置容量上限，因此单个 Actor 就有可能写满节点磁盘。该问题来自一个公开 issue，相关测试已列入下一版计划。
- gVisor 类型虽然允许在各个容器上声明资源限额，但实际只强制执行 Actor 级别的整体限额。

**我们的立场：** 这些限制并不意味着 v1.0.0 无法投入使用，但它们共同说明 Substrate 只是整套平台中的一层。请至少为四项工作预留工程研发时间：能主动挂起空闲实例的编排框架、读取空闲 Worker 槽位的自动扩缩器、具备故障转移能力的数据库，以及用于发现死进程的探测机制。[第 7.4 节](#s-when-to-choose-substrate)权衡了这项工程投入与其他替代方案的得失。

## 下一版规划 {#s-next-edition}

本版手册在自有物理机上的 kind 集群完成了全部实测，下一版将补齐下表所列实验；在此之前，请将表中各项视作未经实测。

本版大多数数据采集自单节点 kind 集群，仅有一套集群配置了两个 Worker 节点。每套集群只启用了两种数据面中的一种。除两次特殊实验（一次位于集群外同机容器、一次位于第二台虚拟机）外，对象存储均部署在集群内部。

| 领域 | 计划补测项目 |
|---|---|
| 云平台 | 优先测试 GKE，随后覆盖其他托管 Kubernetes 服务 |
| 存储 | Google Cloud Storage、Amazon S3、100 ms 真实链路访问存储桶、跨虚拟机 100 ms 延迟下 1,000 MiB 的多轮循环、托管版 Postgres、丢包模式下的 Postgres 故障、连接池，以及两处存储各自的备份恢复；此外还要排查导致单个运行中 Actor 在 Postgres 故障后卡在 504 的根因（我们只遇到一次且尚未定位） |
| 规模与扩展 | 单集群超过 10,750 行 Actor 记录、超过 450 个拥有独立快照的 Actor、单次并发恢复超过 300 个、单节点超过 300 个 Worker、多节点并发突发、快照仅存于存储桶的 Actor 突发恢复、探究 gVisor 恢复速率卡在每秒约 37 次的内部瓶颈、提高 Postgres 连接上限后扩展更多 `ate-api-server` 副本、200 与 300 并发恢复的第三次复测、超过 24 个并发对话轮次、超过两个 Worker 节点、跨节点超过 20 个 Actor，以及官网宣传的百万级智能体与十倍密度指标 |
| 沙箱 | arm64 架构下的 microVM 类型、搭配 agentgateway 的 microVM、从对象存储恢复的 microVM、500 MiB 以上规模以及跨 CPU 型号测试；另外包括带 init 系统的镜像、非 root 镜像以及大尺寸根文件系统 |
| 智能体 | 托管模型、GPU 模型或足以在 kagent 后承担真实智能体任务的模型、模型网关后的真实模型、带限额失控的 kagent 对话、ModelConfig 的 `maxCompletionTokens` 字段、通过模型网关的流式回复、模型网关的客户端认证、codex 与 claude 编排框架，以及经由出口网关访问的 MCP 服务器 |
| 生命周期 | 保留 Actor 的 v0.6.0 跨版本迁移、两个受支持版本间的升级、跨越 schema 变更的回滚、多节点或 microVM 下的升级、升级步骤的第三次复测、Worker 池配置 PodDisruptionBudget 后的排空、排空运行 `ate-system` 的节点、排空后前 20 s 内执行回退、恢复被误删的黄金标签，以及在本测试机上对启动较慢的应用测试两种较低保真度的恢复 |
| 网络 | 通过挂起切断 `tlsPassthrough` 长连接、拆解被拦截 TLS 握手中耗费 0.6 s 的步骤、`atenet-router` 日志级别、通过重启 `atenet-egress` 刷新凭据、agentgateway 统计端口上所有指标标签的内容，以及 Envoy 容器的 9902 端口 |
| 资源限制 | 高负载下的内存限额表现、单个 Worker 上多个繁忙 Actor 竞争时的 CPU 限额、挂载外部自动扩缩器，以及持久化目录写满节点磁盘的实测 |
| 身份与安全 | 使用公开密钥校验 Actor JWT 签名、密钥轮换实测、多签发方或云厂商联邦身份、客户端的多令牌签发方 |
| 快照 | 探究为何 Python Actor 的对象存储快照体积只有节点副本的一半，而随机字节却几乎相等 |
| 故障演练 | 死进程在超过 20 分钟或经历 Worker 重启后是否仍停留在 `RUNNING`、多节点下的三类依赖故障、故障期间的出站流量、路由器重启期间的驻留请求、出口网关重启、节点存活但网络失联、节点断电或断网、microVM 或 agentgateway 上的节点丢失、按 CPU 或 Actor 数量占满节点、带空闲 Worker 恢复的 Kubernetes API 故障二次复测、包含备用 Worker 的三节点池、调整其他 Kubernetes 节点计时器；此外继续排查已遇到但未定因的两项问题：突发请求 90 s 无响应，以及数据库故障后卡在 `ACTOR_STATE_RESUMING` 的 Actor |
| Agent Executor | 在任务中使用托管或大模型、搭配能胜任任务的模型运行示例智能体、任务执行中的节点丢失、大型或私有仓库克隆、以命令形式在镜像内启动的 MCP 服务器、含已注册列表的 MCP 注册表、集群外部的 MCP 服务器，以及在其指定 Substrate 提交上实测 v0.3.1 发布版 |
| Apple Silicon | 200 MiB 以上的 Actor，以及从对象存储恢复的实测 |
| 预览特性 | 上游 Substrate 上的 `ExternalVolumes` 与 `PerTemplateSnapshotLocation`、在所有组件开启预览开关，以及黄金出口策略的实际拦截效果 |

在此之前，手册中提及上述领域事实的章节若引用自该版本 tag 的源码或文档，都会在行文中明确注明。

```takeaways
- 最先在你的编排框架中补上挂起调用，因为 Substrate 绝不会自动挂起空闲 Actor。
- 基于空闲 Worker 槽位扩缩容 WorkerPool，绝不要看 CPU 利用率。
- 在业务依赖集群前将路由器扩至多副本，并亲自测试切换效果。
- 密切关注 `upstream connect error` 503，它通常指向死进程或死节点。
- 把节点停机当作完整故障来预案，因为没有任何 Actor 会自己逃离死节点。
- 参照第 8.2 节编写自己的节点丢失值班手册，并为关键 Actor 预先打好标签。
- 除非接受本手册只验证过“如何开启”，否则请保持预览特性处于关闭状态。
- 只挂起空闲状态的 Actor，因为挂起操作会直接切断在途请求。
- 目前请将 GKE 与云上存储桶的描述视为文档说明，并将我们的升级数据视作针对候选版本的两次实测。
```

Sources: capture/lab/summary/upgrade-x86.json, capture/lab/summary/scale-x86.json, capture/lab/summary/bursts-one-node-x86.json, capture/lab/summary/restore-limit-x86.json, capture/lab/summary/object-store-x86.json, capture/lab/summary/node-drain-x86.json, api/ateapi/v1/ateapi.proto (Resources, RequestActorSuspend, AccessPolicy), internal/preview/preview.go, api/infra/k8s/ate/v1/workerpool_types.go（副本数与 scale 子资源）, manifests/ate-install/ate-api-server.yaml, ate-idp-server.yaml, atenet-router.yaml, atenet-egress.yaml, ate-controller.yaml, pod-certificate-controller.yaml 与 postgres/postgres.yaml（副本数）, cmd/kubectl-ate/internal/cmd/admin.go, cmd/ate-setup/commands.md（入口白名单，对应 v1.0.0）; docs/guides/actor-jwt-key-rotation.md, docs/dev/preview-gates.md, docs/reference/api-guide.md 与 docs/reference/sandbox-classes.md（对应 v1.0.0）; issues #3775 与 #2972（死进程检测）, #3441（超卖）, #3589（入口鉴权）, #3203（存储插件）, #3602（持久化目录容量）, #3347（名称复用）, #3285（长连接）; capture/lab/L-gaps/multinode/70-stop-after-upload.tsv, capture/lab/L-gaps/multinode/75-stop-after-upload-revert.tsv, capture/lab/L-gaps/multinode/80-stop-before-upload.tsv, capture/lab/L-gaps/multinode/90-stop-while-running.tsv, capture/lab/L-gaps/multinode/96-controller-events.log, capture/lab/L-gaps/multinode/85-node-return.tsv, capture/lab/summary/node-loss-x86.json, capture/lab/P-node-loss/10-a-quiet-revert.tsv, capture/lab/P-node-loss/80-tag-rescue.tsv, capture/lab/P-node-loss/96-golden-tag-deleted.txt, capture/lab/summary/rotation-x86.json, capture/lab/summary/network-x86.json, capture/lab/summary/cpu-limit-x86.json, capture/lab/summary/microvm-x86.json, capture/lab/B-lifecycle/10-trace.tsv, capture/lab/J-container-death/10-trace.tsv, capture/lab/K-kagent/parallel/, capture/lab/K-kagent/logs/actor-state-changes.tsv, capture/lab/C-resume-vs-size/31-atelet-args-patched.txt, capture/lab/I-capacity/17-router-args.txt, capture/lab/summary/failures-x86.json, capture/lab/summary/kagent-turns-x86.json, capture/lab/V-validation/10-preview-feature/10-preview.tsv, capture/lab/V-validation/10-preview-feature/tmpl-gep.yaml, capture/lab/V-validation/11-process-exit-long-watch/10-watch.tsv, capture/lab/V-validation/11-process-exit-long-watch/11-workers-end.txt, capture/lab/V-validation/12-suspend-during-request/10-inflight.tsv, capture/lab/V-validation/09-actor-jwt/16-jwks-key-ids.json, capture/lab/V-validation/03-parallel-resume/24-summary.tsv., capture/lab/summary/remote-store-x86.json, capture/lab/summary/remote-postgres-x86.json
