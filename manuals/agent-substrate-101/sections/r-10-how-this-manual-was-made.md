# 本手册的编写方法

> 本页记录支撑手册每一条结论的软件版本、测试机器、实验方法与采集工具包，以及下一版计划补充的实验。

## 固定版本 {#s-ref-how-this-manual-was-made-the-version}

本手册锚定 Agent Substrate v1.0.0（2026-11-05 发布于提交 `b34fbee742906494b5eb4f1f36987176bf8770a4`）。集成章节锚定 kagent v1.0.0 与 agentgateway v1.7.0。所有集群均在 kind v0.33.0 上运行 Kubernetes 1.37.0。全部实测录制与事实核验均完成于 2026-11-12。

Agent Substrate 在 1.0.0 发布前几周修改过安装程序、API 名称与状态枚举。本手册中的每条陈述仅针对 v1.0.0。[第 8.4 节](#s-upgrade-and-stale-advice)列出了与旧版本资料的差异。

## 四类证据 {#s-ref-how-this-manual-was-made-four-kinds-of-evidence}

每条事实均带有四类标记之一，[信息来源页](#s-ref-sources)对它们进行了权威分级。

**我们实测：** 数值来自我们录制的一组实验。对应段落会标明测试机器与采样次数，你可以重新运行脚本并比对结果。

**源码表明：** 默认值或内部机制来自发行版标签处的源码。除非同一段落另有说明，否则仅作源码阅读而未实际运行。

**文档记载：** 陈述来自标签处的官方项目文档。主要用于本版尚未实测的路径（例如 GKE 安装），且正文会明确注明。

**公开 Issue：** 来自用户或维护者在公开问题跟踪器中的报告。文中会点明 Issue 编号，绝不将其冒充为我们的实测结果。

我们的实测结果排在首位。当实测与文档矛盾时，手册会如实报告实测表现并指出分歧。最典型的例子是空闲 Actor：快速入门声称 Substrate 会自动挂起它，而我们的 Actor 在 900 s 内的 60 次采样中 60 次均显示为 RUNNING。

## 四台测试环境 {#s-ref-how-this-manual-was-made-the-four-test-beds}

| 手册中的称呼 | 机器配置 | 在该机器上运行的实验 |
|---|---|---|
| x86 服务器虚拟机（24 vCPU、47 GB、嵌套 KVM） | 共享 x86 服务器上的 KVM 虚拟机，Ubuntu 24.04，Docker 29.1.3，Go 1.27.3 | 从源码构建 Agent Substrate、Envoy 数据面、gVisor：实验 A、B、C、D、I、J 与 V；microVM 沙箱类与实验 L 中的第二次节点重启；最后使用发行版镜像新建 kind 集群运行实验 U、Y、Z，以及基于 v0.6.0 源码构建运行实验 Y |
| 第二台 x86 服务器虚拟机（16 vCPU、23 GB） | 同一物理服务器上的另一台虚拟机 | 使用发行版镜像安装 Agent Substrate，先测 Envoy 后切至 agentgateway v1.7.0：实验 E、F 与 G；另有实验 L 的三节点 kind 集群；随后同时在三节点集群运行实验 P、在单节点集群运行实验 Q；最后在三节点集群运行实验 T |
| 第二台 x86 服务器虚拟机（16 vCPU、31 GB） | 同一物理服务器上的另一台虚拟机 | 依次运行两个集群：其一是自带 Substrate 分发版的 kagent v1.0.0 与模拟模型（实验 K）；其二是使用发行版镜像独立安装的 Agent Substrate（Envoy 数据面），用于第 9 部分的四个示例（实验 N），并在该集群上运行指定提交的 Agent Executor（实验 R）；最后在同一虚拟机容器中用 CPU 运行小型开源模型复测 kagent 与 Agent Executor（实验 S），重启虚拟机后在相同两个集群与同一模型下完成实验 W |
| 运行 Docker Desktop 的 Apple Silicon 笔记本 | 为 Docker 分配 10 CPU 与 8 GB 内存 | 使用发行版镜像安装 Agent Substrate，仅测试 gVisor：实验 M |

这四台属于不同的测试机器。其中两台均配有 16 vCPU，因此每段实测说明都会同时标明内存规格。切勿把不同机器测得的数值当作对照实验结果。

有三节将两台机器的数据并列呈现：[第 2.1 节](#s-install-with-ate-setup)对比了两种安装路径，[第 8.2 节](#s-when-a-dependency-is-down)与[第 9.4 节](#s-a-failure-drill)展示了两组 Postgres 恢复时间。每处均明确写明两台机器并提示秒数仅供参考。

## 实验方法 {#s-ref-how-this-manual-was-made-the-lab-method}

- **每条实验线独占一台虚拟机。** 互不干扰，避免某项破坏性测试影响另一组实验的计时。物理宿主机本身不安装任何测试组件。
- **磁盘驻留内存。** 每台虚拟机的磁盘均放在物理服务器内存中，磁盘写入速度高于云盘，因此我们测得的挂起与上传耗时属于真实云盘环境下的时间下限。
- **除一例外的单节点集群。** 除一组实验外其余集群均为单节点 kind 集群；唯一例外包含 1 个控制面节点和 2 个 Worker 节点，用于提供[第 4.3 节](#s-placement)的放置与节点失联数据以及[第 8.2 节](#s-when-a-dependency-is-down)的操作手册。
- **两项实验共用过同一虚拟机。** 实验 P 与实验 Q 在同一台虚拟机上的两个独立集群中同时运行，由于共享 CPU，这些数据中几毫秒的差异应视为噪声。
- **同机部署的对象存储。** 快照写入位于同一节点、同一磁盘的 rustfs。实验 T 中存储桶运行在集群外同一虚拟机上并注入了模拟延迟；实验 X 中存储桶运行在同一物理服务器的另一台虚拟机上。均未使用公有云对象存储，虚拟机间网络也不同于真实跨机房链路。
- **两条安装路径。** 我们在两台不同虚拟机上分别按快速入门从源码安装和用发行版镜像安装，从而捕获到 buildx 报错以及[第 2.1 节](#s-install-with-ate-setup)的两组安装耗时。
- **先测模拟模型，再测小型真实模型。** 实验 K 中集群内的轻量服务以固定文本响应模型调用，因此[第 7.1 节](#s-kagent-on-substrate)中的大部分轮次耗时几乎不含模型推理时间。实验 S 采用 1 至 2 GB 的开源模型 `qwen2.5`，在无 GPU 条件下使用 12 个 CPU 核心运行，速率为 7 至 14 tokens/s（服务器的两张显卡当时正被其他团队占用）。GPU 模型或托管大模型服务的耗时会明显不同。
- **客户端视角耗时。** 除非正文中另有说明，时间均指客户端通过 `kubectl ate proxy` 或集群内 Pod 观测到的端到端耗时。在第一台虚拟机上通过代理执行热调用耗时 0.058 至 0.068 s，所有经代理测得的耗时均包含这部分开销。
- **小样本观察。** 多数数据点采样 5 次或 10 次，部分极端事件仅录制一次。每个段落都会标明采样次数，请将单次实验数据视为观察事实而非统计分布。

## 实验总览 {#s-ref-how-this-manual-was-made-the-experiments}

| 编号 | 研究问题 | 主要结果 |
|---|---|---|
| A | 从源码按快速入门安装能否直接跑通？ | 必须先安装 `docker-buildx` 才能通过；系统安装步骤耗时 266 s。 |
| B | Substrate 会挂起空闲 Actor 吗？挂起、恢复、崩溃与回退分别返回什么？ | 不会自动挂起。各项操作详情见[第 3.3 节](#s-suspendactor-and-resumeactor)与[第 3.5 节](#s-crashed-and-revertactor)。 |
| C | 恢复耗时如何随 Actor 持有的内存大小增长？ | 从节点恢复每 MiB 随机字节约耗时 2 ms，从存储桶恢复约翻倍。 |
| D | 快照何时才真正安全持久化？ | 当持久副本状态显示 `COMPLETED` 时（默认约在挂起 5 分钟后）；仅凭时间流逝不足以证明，在此之前丢失节点副本会导致下次请求崩溃。 |
| E | 依赖组件不可用时哪些请求会失败？ | 没有 Postgres 或 `ate-api-server` 时全部请求失败；没有 Kubernetes API Server 时不受影响。 |
| F | 出站策略在两种数据面上分别如何表现？ | 默认拒绝、TLS 拦截、透传与凭据注入在两者上均生效，但错误文本不同。 |
| G | 两种数据面有何差异？ | agentgateway 使用更少的容器和更少的内存，并将拦截私钥保存在数据面容器内部。 |
| I | 池满时客户端会看到什么？ | 约 5 s 后返回 503；若等待期间有 Worker 腾出空间则请求成功。 |
| J | Substrate 能否感知沙箱内进程死亡？ | 内核 OOM 杀死约 4 s 内感知；进程正常/异常退出永不感知，直到调用挂起才会发现。 |
| K | kagent 1.0 如何使用 Substrate？ | 每个会话对应一个 Actor，每轮对话前恢复、结束后挂起（98/98 轮）。 |
| L | microVM 沙箱类与 gVisor 相比如何？双 Worker 节点中一台停机时会发生什么？节点重启后 Worker 如何恢复？ | microVM 每 MiB 恢复耗时约 1 ms（对比 gVisor 约 2 ms）。没有 Actor 自行离开已停机节点。节点重启控制面恢复后的 10 至 30 s 内恢复调用会失败。 |
| M | v1.0.0 能否在 Apple Silicon 上运行？ | 使用 gVisor 且内存不超过 200 MiB 的 Actor 可正常运行；无 KVM 因此不支持 microVM。 |
| N | 第 9 部分的模式在发行版镜像新装集群上能否跑通？ | 四个示例全部跑通：空闲挂起器、有状态智能体、工具沙箱与故障演练（第 9.1 至 9.4 节）。 |
| P | 当 Worker 节点停机且持续离线时运维能做什么？ | 13 种情形下无一例自行迁离。仅一种特定情形 `revert` 有效，其余均卡在 REVERTING；宕机前创建的标签可在 1.2 s 内新建可用 Actor。操作手册见[第 8.2 节](#s-when-a-dependency-is-down)。 |
| Q | 关于网络与 CPU 限制的八项待核验陈述在实测中是否成立？ | 下方第二张表逐行给出实测结果。 |
| R | Agent Executor 在 Substrate v1.0.0 上能否按文档所述运行？ | 指定提交在无模型条件下可安装运行任务，但任务无请求时保持 RUNNING 达 600 s；且任务尚无法绑定网关，导致工作区克隆失败。详见[第 7.5 节](#s-agent-executor)。 |
| S | 接入真实模型后有何变化，关于 Agent Executor 的五项待测陈述结果如何？ | 使用 CPU 小模型时，模型耗时占 kagent 单轮总耗时的约十分之九，且 50 轮中有 1 轮未能结束直至超时。下方第三张表列出 Agent Executor 各项结果。 |
| T | 节点排空、节点满载以及集群外存储桶对 Actor 有何影响？ | 节点排空会击溃运行中的 Actor，但不影响已挂起 Actor。下方第四张表逐行给出结果。 |
| U | 外部 Postgres、版本升级与万级 Actor 记录是否如官方文档所述正常工作？ | 安装需要一处修复，升级击溃了运行中 Actor，单节点每秒完成约 37 次恢复。详情见下方第四张表。 |
| V | 初稿中标注“未实测”的十二项陈述在实测中是否成立？ | 下方第一张表逐行给出结果。 |
| W | 能否限制 kagent 单轮耗时，Agent Executor 另外四项待测陈述结果如何？ | ModelConfig 中的两项设置可限制轮次边界。下方第五张表逐行给出结果。 |
| X | 跨机部署的存储桶与 Postgres 代价多大，各自宕机时会发生什么？ | 恢复超过 10 s 会先返回 504，后续请求可成功；断库恢复后有一个运行中 Actor 持续返回 504 直至路由器重启。详情见下方第四张表。 |
| Y | 三类组件中断与升级能否稳定复现，回滚及从 v0.6.0 升级是否可行？ | 中断与升级均稳定复现，回滚同样击溃了升级时受影响的 Actor；v0.6.0 创建的任何 Actor 均无法在升级后存活。详情见下方第六张表。 |
| Z | 单节点超过 150 次并发恢复能否跑通，速率瓶颈在哪里？ | 最高支持 300 并发恢复，速率稳定在每秒 32 至 39 次；瓶颈在 gVisor Worker 内部并发恢复，而非控制面。详情见下方第七张表。 |

编号 H 与 O 未出现在上表中：H 是一次单独验证纯 `scratch` 镜像能否作为 Actor 运行的检查；字母 O 被跳过未用。实验 L 补齐了早期实验的三处空白，具体数据见第 4 部分各节。

实验 V 在第一台虚拟机上运行，使用一个包含两个 Worker（共容纳 16 个单核 Actor）的池，专门对初稿中“尚未实测”的十二句话逐一做了实测。

| V 编号 | 验证问题 | 实测结果 | 章节 |
|---|---|---|---|
| 1 | 内存全零时快照体积会缩小吗？ | 会。500 MiB 全零字节生成 4.6 MiB 快照，恢复耗时 0.23 s；快照体积与恢复耗时取决于有效非零内存数据。 | [3.4](#s-snapshot-fidelity-and-where-a-snapshot-lives), [3.3](#s-suspendactor-and-resumeactor) |
| 2 | 恢复耗时规律是否适用于普通运行时？ | 峰值内存 245 MiB 的 Python 服务恢复耗时 0.41 s，其黄金快照构建耗时 39.3 s。 | [3.3](#s-suspendactor-and-resumeactor), [3.1](#s-actortemplate-and-the-golden-snapshot) |
| 3 | 同一时刻并发恢复的开销是多少？ | 16 并发时单次平均 0.37 s（单独恢复为 0.23 s），155/155 全部成功；在 14 个空闲槽位上突发 32 并发时，14 个成功，18 个在 5.1 s 后被拒。 | [4.4](#s-request-parking), [4.5](#s-sizing-a-pool) |
| 4 | 三种保真度各自保留什么？ | 根文件系统级保留文件并重启进程；两个较低级别均按冷启动方式恢复。 | [3.4](#s-snapshot-fidelity-and-where-a-snapshot-lives) |
| 5 | 在黄金快照就绪前创建的 Actor 会怎样？ | 它没有初始快照，首次调用按冷启动执行，且此后永不采纳黄金快照。 | [3.1](#s-actortemplate-and-the-golden-snapshot) |
| 6 | Actor 能否迁移到另一个模板？ | 仅在挂起状态下可以；持久卷得以保留，而内存与根文件系统全新启动。 | [3.1](#s-actortemplate-and-the-golden-snapshot) |
| 7 | 模板能否选用其他命名空间中的 WorkerPool？ | 可以。若选择器未匹配到任何池，创建仍会成功，但请求表现与池满完全相同。 | [3.6](#s-atespaces) |
| 8 | 访问策略与令牌文件是否按文档工作？ | 是。各角色在文档标明的位置被正确拦截，策略变更在 2 s 内生效。 | [5.1](#s-client-authentication), [5.2](#s-access-policies) |
| 9 | Actor JWT 中包含什么内容？ | 包含文档所列的声明，使用 ES256 签名；出站网关在多次请求及跨越挂起期间均复用了同一令牌。 | [5.3](#s-actor-jwts) |
| 10 | 启用预览特性需要满足什么条件？ | 必须同时开启服务端标志与客户端标志；任缺其一时报错仅提及字段名。 | [8.5](#s-limits-at-v1-0-0), [R.5](#s-ref-flags-and-gates) |
| 11 | Substrate 最终能发现已退出的进程吗？ | 20 分钟内未能发现；死亡 Actor 持续占用 CPU 配额，直到调用挂起才被标记为崩溃。 | [3.5](#s-crashed-and-revertactor) |
| 12 | 挂起操作会等待正在进行的请求结束吗？ | 不会。该请求在 2.2 s 后收到 503，而挂起调用报告成功。 | [3.3](#s-suspendactor-and-resumeactor) |

V 第 3 项的第一次测试因 1 至 8 并发使用了错误端口而作废，[第 4.4 节](#s-request-parking)的表格采用第二次运行数据，而 32 并发突发数据来自第一次运行。第 9 项首次尝试时因策略尚未创建就请求了目标域名而失败，[第 5.3 节](#s-actor-jwts)记录了该现象。

实验 P 与实验 Q 在 V 之后于第二台虚拟机（16 vCPU、23 GB）上开展。P 的每种节点停机情形运行一次；Q 针对初稿中仅凭源码推断或未测试的八项网络与资源陈述，在需要区分数据面的项目中对两种数据面分别实测。

| Q 编号 | 验证问题 | 实测结果 | 章节 |
|---|---|---|---|
| g | 三类依赖故障在 agentgateway 上是否表现一致？ | 是。所有失败响应体均为 `ingress failed`；Postgres 恢复就绪后运行中 Actor 耗时 21 s 恢复响应（Envoy 为 3 s）。 | [8.2](#s-when-a-dependency-is-down) |
| h | 复用连接能否绕过已被移除的出站规则？ | 不能。下一次请求即收到 403，agentgateway 约 1 s 后生效，Envoy 需 5 至 9 s。 | [6.6](#s-the-dataplane-choice) |
| i | 模型网关能否放在 TLS 出站规则之后工作？ | 可以，且能由网关路由选择模型。私有 CA 最初失败，替换出站容器根证书文件后通过；新建拦截连接约耗时 0.6 s。 | [7.2](#s-agentgateway), [6.4](#s-tls-interception) |
| j | 调低日志级别能否消除 agentgateway 出站日志中的请求头值？ | 可以。`RUST_LOG=info` 下 100 次请求输出 100 行日志且不含请求头明文；但重跑安装器会还原为 `debug`。 | [6.6](#s-the-dataplane-choice) |
| k | 挂起操作会切断已打开的长连接吗？ | 会，在 1.3 至 2.2 s 内切断，且恢复后连接不会重建。 | [6.6](#s-the-dataplane-choice) |
| l | 修改 Secret 后新密钥多久能到达上游？ | Envoy 下需 1.0 至 1.6 s，agentgateway 下需 100.6 至 280.5 s，期间无请求失败。 | [6.5](#s-credential-injection) |
| m | 两种数据面下路由器各自暴露哪些端口？ | 443 与 8444 在两者上均要求客户端证书；agentgateway 另有一个无需凭据的统计端口，以及两个无监听进程的 Service 端口。 | [6.1](#s-the-router-and-ingress) |
| n | Actor 的 CPU 限制是硬上限吗？ | 是，由每个 Actor 对应的 cgroup 强制封顶。沙箱内无论配额多少均观测到 2 个 CPU，且在限流状态下内部读取的 CPU 时间不准确。 | [4.1](#s-workerpool) |

Q 的 n 项首次测试以沙箱内读取到 10 s CPU 时间作为终止条件，由于限流状态下该计时失真，我们保留了原始文件作为误区记录，并改用固定计算量重新测试。实验 P 结束后的清理操作误删了两个模板的黄金标签，[第 3.4 节](#s-snapshot-fidelity-and-where-a-snapshot-lives)报告了由此引发的故障。

实验 S 在 P 和 Q 之后于 31 GB 内存虚拟机上进行，验证了[第 7.5 节](#s-agent-executor)列出的五项未测问题，并将实验 K 中的模拟模型替换为真实模型。

| S 编号 | 验证问题 | 实测结果 | 章节 |
|---|---|---|---|
| kagent | 接入真实模型后每轮对话耗时多少？ | CPU 小模型下中位耗时 11 至 17 s，其中恢复与挂起共占约 0.7 s；50 轮中有 1 轮未结束，在 300 s 客户端超时前没有任何服务端边界拦截它。 | [7.1](#s-kagent-on-substrate) |
| model | 任务能否通过 `Model` 对象调用模型？ | 不能，任务中没有任何字段引用 `Model`。在 Actor 上手动配置 `http` 规则后，20/20 次调用均返回 200。 | [7.5](#s-agent-executor) |
| agent | 示例智能体镜像能否运行？ | 在无厂商密钥条件下跑通一次短提示词运行，但智能体结束后任务状态仍停留在 `Running`。 | [7.5](#s-agent-executor) |
| clone | 工作区能否完成 Git 克隆？ | 仅靠 Agent Executor 无法完成；为 Actor 手动配置 443 端口 `tlsPassthrough` 规则后克隆成功，恢复耗时 9.57 s。使用 `https` 规则会因证书校验失败。 | [7.5](#s-agent-executor) |
| loss | 任务运行中 Worker 消失会发生什么？ | Actor 在约 1 s 内转为 `CRASHED`，`ax resume task` 在 0.3 s 内将其修复；消失前 8.7 s 挂起写入的文件已丢失。 | [7.5](#s-agent-executor) |
| release | 发行版 v0.3.1 能否在 Substrate v1.0.0 上运行？ | 不能，它调用的 gRPC 服务名在 v1.0.0 中已不再提供。 | [7.5](#s-agent-executor) |

实验 T 与实验 U 在 S 之后于两台虚拟机并行开展。T 运行在第二台虚拟机（16 vCPU、23 GB）的双 Worker 节点集群上；U 运行在第一台虚拟机由发行版镜像新建的 kind 集群上。两者覆盖了本页列出的六项待测内容，每种情形、中断与升级步骤均实测一次。

| 编号 | 验证问题 | 实测结果 | 章节 |
|---|---|---|---|
| T，排空 | `kubectl drain` 会对 Actor 造成什么影响？ | 2/2 个运行中 Actor 均崩溃，各执行一次 `revert` 后恢复；3/3 个已挂起 Actor 无需人工命令即自动在另一节点恢复。 | [8.2](#s-when-a-dependency-is-down) |
| T，节点满载 | 当另一节点没有空闲 Worker 时操作手册是否有效？ | 回退与标签抢救均可成功提交，请求在 5 s 后返回 503，直至池中出现空闲 Worker。 | [8.2](#s-when-a-dependency-is-down), [4.3](#s-placement) |
| T，存储桶 | 集群外存储桶的开销有多大，存储桶失联时会发生什么？ | 无额外延迟时开销很小；加入 20 ms 往返延迟后，1,000 MiB 恢复耗时 10.2 s。存储桶失联时，同步挂起击溃了运行中 Actor（存储桶运行在同一虚拟机并注入模拟延迟）。 | [8.1](#s-postgres-and-the-object-store), [8.2](#s-when-a-dependency-is-down) |
| U，Postgres | 使用集群外 Postgres 能否顺利安装？ | 第三次尝试成功；文档所给建库脚本必须在同一事务中执行否则报错。断库表现与内置数据库相同。 | [8.1](#s-postgres-and-the-object-store) |
| U，升级 | 升级期间客户端会看到什么？ | 从 v1.0.0-rc.3 升至 v1.0.0：`atelet` 升级步骤导致挂起与恢复失败 24 s，Worker 升级步骤击溃了运行中 Actor。更早版本已无可用镜像。 | [8.4](#s-upgrade-and-stale-advice) |
| U，规模 | 官网的规模宣称在单节点上是否成立？ | 直到 10,750 行 Actor 记录，单次恢复仍稳定在 0.36 s；单节点每秒完成 36 至 39 次恢复；扩容最终受限于虚拟机磁盘空间。 | [4.5](#s-sizing-a-pool), [1.1](#s-what-substrate-does-and-what-it-leaves-to-you) |
| X，存储桶 | 跨机部署的存储桶开启 TLS、限速与延迟后表现如何？ | 不限速时 200 MiB 恢复耗时 2.64 s，1,000 MiB 耗时 12.15 s；51 个周期中有 26 次首次响应在 10 s 后返回 504，随后重试返回 200。限速 20 Mbit/s 时 200 MiB 耗时 88 s；开启 TLS 需要一处补丁。 | [8.1](#s-postgres-and-the-object-store), [4.4](#s-request-parking) |
| X，存储桶中断 | 内存存有数据时存储桶中断表现相同吗？ | 是。同步挂起击溃运行中 Actor 并在 2/2 次测试中各丢失 2 次调用；默认异步挂起未丢失任何调用。 | [8.2](#s-when-a-dependency-is-down) |
| X，Postgres | 跨机部署的 Postgres 能否正常安装，断库有何影响？ | 可以。20 ms 往返延迟使每次挂起和恢复各增加约 0.5 s。2 次断库中有 1 次导致某个运行中 Actor 在断库恢复后仍持续返回 504，直到路由器重启才恢复。 | [8.1](#s-postgres-and-the-object-store), [8.2](#s-when-a-dependency-is-down) |

T 中两项实验第一次尝试时将请求发错了端口，我们均重跑了一遍；存储桶中断实验有一轮记录包含客户端自身报错，汇总时已将其剔除。采集工具包列出了所有被排除的文件。

实验 X 在 23 GB 虚拟机重启后与 W 同步进行，存储桶与数据库运行在 31 GB 虚拟机的容器中，两台虚拟机通过虚拟化层用户态网络以约 100 MiB/s 互通。存储桶周期测试首次尝试在收到 504 后误发送了 `revert`，我们随后在不发回退命令的条件下完整重跑。

实验 W 在 31 GB 虚拟机重启后开展，验证了本页与[第 7.5 节](#s-agent-executor)列出的四项未测问题，仍使用 CPU 上的两个相同小模型。

| W 编号 | 验证问题 | 实测结果 | 章节 |
|---|---|---|---|
| 边界 | kagent 配置能否限制单轮对话边界？ | 可以，通过 ModelConfig 的两个字段实现：设置 `maxTokens: 128` 后 3/3 轮正常结束并返回截断回答；设置 `timeout: 20` 后 3/3 轮约在 21 s 后失败并挂起 Actor。仅设客户端超时会让 Actor 保持 `RUNNING` 且模型空转忙碌 10 分钟。 | [7.1](#s-kagent-on-substrate) |
| 打开的命令 | Worker 消失时正在执行的 `ax ssh` 会怎样？ | 2/2 次运行均在 0.2 s 内报错退出且无自动重试；执行 `ax resume task` 修复了任务。 | [7.5](#s-agent-executor) |
| 技能与 MCP | 工作区配置中的 skills 与 MCP 字段哪些会真正传给智能体？ | 仅传入一个空的 skills 目录；四个 MCP 服务器中有两个作为命令行标志传给了智能体。为 Actor 手动配置出站规则后，3/3 次任务成功连上 HTTP MCP 服务器。 | [7.5](#s-agent-executor) |
| 官方示例 | 文档示例配合其自有提示词和仓库能否跑通？ | 做了两处修正后跑通：调小内存限额，以及每次改用删除重建（因为任务不可修改）；但 3b 小模型最终写出了一份失实的报告。 | [7.5](#s-agent-executor) |
| 二次复测 | S 中仅跑过一次的两项结论能否复现？ | 克隆复现成功，耗时 5.47 s；智能体镜像在第二次运行中未能写出目标文件，因此仅 1/2 次复现。 | [7.5](#s-agent-executor) |

在 W 中，前两次 Worker 丢失测试在删除 Pod 前就终止了，因为任务当时并未调度在测试池上，我们重新执行了两次；示例测试的首次尝试因未查明的恢复失败而中止。采集工具包记录了所有被排除的文件。

实验 Y 在 W 与 X 之后于第一台虚拟机（24 vCPU、47 GB）的新建 kind 集群上展开，验证了本页列出的五项未测问题，每次中断、升级与回滚均运行一次。

| Y 编号 | 验证问题 | 实测结果 | 章节 |
|---|---|---|---|
| 中断复测 | 三类依赖中断能否稳定复现？ | 可以。内置数据库三次中断中，最后一次失败的恢复请求出现在数据库就绪后 24 至 26 s，其中一次报错文本有所不同；X 中持续卡死在 504 的现象未再复现。没有 `ate-api-server` 时仍在 3 至 5 s 返回 503；没有 Kubernetes API Server 时运行中 Actor 全部正常响应。 | [8.2](#s-when-a-dependency-is-down) |
| 升级复测 | 升级行为能否稳定复现？ | 可以。`atelet` 步骤使挂起与恢复失败 34 s，而在 Worker 升级步骤中，捕获 SIGTERM 后退出的 Actor 发生了崩溃；处于挂起循环中的 Actor 同样崩溃，且保持崩溃直至执行 `revert`。 | [8.4](#s-upgrade-and-stale-advice) |
| 回滚 | 按逆序回滚版本是否可行？ | 可行，Worker 步骤出现相同的崩溃，但所有已挂起 Actor 均保留了计数状态。 | [8.4](#s-upgrade-and-stale-advice) |
| v0.6.0 | v0.6.0 集群能否升级至 v1.0.0？ | 不能，安装器因 CRD 存储版本冲突中止；在同一集群上重装需要两处修复，且无法保留任何原有 Actor。 | [8.4](#s-upgrade-and-stale-advice) |
| 发行版 v0.3.1 | Agent Executor v0.3.1 能否在 Substrate v0.6.0 上运行？ | 不能，它创建不带模板的 Actor，而 v0.6.0 拒绝该操作。 | [7.5](#s-agent-executor) |

在 Y 中，Kubernetes API 中断期间的恢复数据无效，因为此前实验遗留的运行中 Actor 占满了池容量；200 至 500 并发恢复压测也未能产出数据，因为该集群的 `kube-apiserver` 在拉起 520 个 Worker 中的 443 个时停止了响应。

最后，实验 Z 在第一台虚拟机（24 vCPU、47 GB）上一个将 Pod 上限调至 700 的全新 kind 集群上完成，以每次扩容 50 个 Worker 直至 300 个的方式完成了 Y 未能跑成的突发并发压测。

| Z 编号 | 验证问题 | 实测结果 | 章节 |
|---|---|---|---|
| 池规模 | 单节点能否容纳 300 个 Worker？ | 可以。每步扩容 50 个均在 17 至 21 s 内就绪，且每步完成后 Kubernetes API 响应时间稳定在 105 至 108 ms。 | [4.5](#s-sizing-a-pool) |
| 并发突发 | 同时发起 150、200 与 300 次恢复耗时多少？ | 中位数分别为 3.2 至 3.6 s、4.3 至 4.6 s 与 7.3 至 7.4 s，吞吐为每秒 32 至 39 次；2,800 次请求中有 4 次在 90 s 内未收到回复。 | [4.5](#s-sizing-a-pool), [1.1](#s-what-substrate-does-and-what-it-leaves-to-you) |
| 速率瓶颈 | 是什么将速率限制在每秒约 37 次恢复？ | 并非 `ate-api-server`、路由器、Postgres、客户端、纯 CPU 或磁盘等待；约 100 个恢复操作同时在 gVisor Worker 内部并发执行，使单次恢复变慢至单独执行时的约十倍。 | [4.5](#s-sizing-a-pool) |
| 多副本 | 增加 `ate-api-server` 副本数有帮助吗？ | 没有。4 个副本耗尽了内置 Postgres 默认的 100 个连接上限，导致 300 次请求中有 36 次失败、8 个 Actor 崩溃。 | [4.5](#s-sizing-a-pool), [8.3](#s-symptom-cause-fix) |

在 Z 中，首次统计 Worker 数时用错了过滤条件导致读数为 0，于是重新扩容测试；上传 300 份快照很快填满了虚拟机磁盘，因此我们删除了 150 个 Actor 后再分别运行两次 200 并发与两次 300 并发；在路由器测试前我们误删了一个以为卡在 `ACTOR_STATE_RESUMING` 的 Actor，其后两次请求返回 404，采集工具包已标注这些记录。

## 采集工具包 {#s-ref-how-this-manual-was-made-the-capture-kit}

[采集工具包](manuals/agent-substrate-101/capture)保存了全部实验记录与脚本。由于 Agent Substrate 依赖 Kubernetes 集群，录制阶段无法在仓库 CI 中运行；我们在自有机器上执行录制后，将原始输出存入[实验目录](manuals/agent-substrate-101/capture/lab)。

```bash
cd manuals/agent-substrate-101
python3 capture/run.py
python3 capture/run.py --check
```

第一条命令读取原始记录并生成[汇总文件](manuals/agent-substrate-101/capture/lab/summary)，它们是统计图表的唯一输入来源；第二条命令在临时目录中重建全部汇总文件并与仓库中提交的文件逐一比对。该校验无需网络或任何密钥，只会因不启动集群而打印一行 `skipped` 提示。

大型日志文件以节选形式存储，其中每一行都是原始日志的完整行。实验目录中的清单列出了所有被剔除或裁剪的文件及原因。出站与网络记录中的凭据均为我们虚构的测试值。

## 在你自己的集群上复现录制 {#s-ref-how-this-manual-was-made-record-it-again-on-your-cluster}

1. 使用 Agent Substrate v1.0.0 源码中的集群创建脚本建立 kind 集群。
2. 按照[第 2.1 节](#s-install-with-ate-setup)使用 `ate-setup` 完成安装。
3. 运行[脚本目录](manuals/agent-substrate-101/capture/lab/_scripts)中对应实验的脚本，每个脚本会输出到以其实验名命名的目录。
4. 将输出覆盖复制到实验目录对应子文件夹，然后在 `manuals/agent-substrate-101/` 下运行 `python3 capture/run.py`。

你机器上的具体秒数会与我们不同，但状态流转、报错文本与事件顺序不应有差异。若在 v1.0.0 上发现其中任何一项与本手册不一致，欢迎反馈给我们，因为这意味着本手册的某条结论依赖了特定实验机器。

## 我们实测了什么，又仅从源码/文档读了什么 {#s-ref-how-this-manual-was-made-what-we-measured-and-what-we-read}

| 主题 | 已实测验证 | 仅阅读源码或文档 |
|---|---|---|
| 安装部署 | 源码构建、发行版镜像、切换 agentgateway、kagent 安装、Apple Silicon | GKE、大型集群参数配置 |
| 生命周期 | 创建、恢复、两种挂起模式、请求进行中挂起、回退、删除、Pod 丢失崩溃、节点重启、双节点中一节点停止的 17 种情形、停机期间与恢复后的一次/二次回退、从标签抢救、另一节点满载时的节点丢失、5 次节点排空、内存 OOM 杀死、进程退出并观测 20 分钟、黄金快照就绪前创建 Actor、迁移至另一模板 | 带 PodDisruptionBudget 的排空、唤醒探针超时、修改标签作用域 |
| 快照 | gVisor 下全部三种保真度以及 microVM 下内存保真度的耗时与体积、全零/半随机/全随机字节内存、Python 运行时、两个计时器 | 跨运行时版本恢复 |
| 容量调度 | 池满、请求停靠、1 至 16 同时并发恢复、32 并发突发、200 与 300 Worker 单节点 10 至 300 并发突发、突发期间 Worker 内部恢复耗时、突发期间各组件 CPU、突发期间 1 至 4 副本的 `ate-api-server` 与路由器、1,750 至 10,750 行 Actor 记录下的单次恢复、跨命名空间池、双 Worker 节点放置 20 个 Actor、8 与 24 并发 kagent 对话轮次 | 自动扩缩容、低于限额预留 |
| 网络控制 | 默认拒绝、DNS 中继、TLS 拦截、透传、凭据注入、规则移除后的长连接与连接复用、挂起切断连接、修改 Secret、私有上游 CA、`https` 规则后的模型网关、agentgateway 出站网关日志级别、路由器全部端口 | 外部出站处理器、MCP 网关 |
| 身份认证 | 两种数据面的入站证书校验、共享身份警告、令牌文件、三类角色的访问策略、Actor JWT 头部与声明 | Actor JWT 验签、密钥轮换、Actor JWT 联邦互通 |
| 预览特性 | `ate-api-server` 上 `GoldenEgressPolicy` 的两个开关组合 | 其余两个特性、全组件统一开启标志 |
| 依赖故障 | Envoy 与 agentgateway 下 Postgres、`ate-api-server` 与 Kubernetes API Server 的失联以及 Envoy 下的二次复测；同虚拟机外部 Postgres 及其失联、同虚拟机加 20 与 100 ms 模拟延迟的外部存储桶及其失联；第二台虚拟机上带 TLS、限速与延迟的跨机存储桶和 Postgres 及其各自失联 | 云厂商对象存储桶、托管 Postgres、真实 100 ms 延迟广域网链路 |
| 版本升级 | 单节点从 v1.0.0-rc.3 升至 v1.0.0 两次、WorkerPool 二次滚动、一次回滚，以及安装 v0.6.0 后直接升级与重装 | 保留存量 Actor 的旧版升级、跨数据库结构变更的回滚、官方支持的升级路径 |

第 8.5 节的[下一版的计划实验](#s-next-edition)列出了全部计划补充的实验。

Sources: capture/lab/summary/bursts-one-node-x86.json, capture/lab/summary/restore-limit-x86.json, capture/lab/summary/dependency-reruns-x86.json, capture/lab/summary/upgrade-rerun-x86.json, capture/lab/summary/v060-x86.json, capture/lab/summary/node-drain-x86.json, capture/lab/summary/full-node-x86.json, capture/lab/summary/object-store-x86.json, capture/lab/summary/external-postgres-x86.json, capture/lab/summary/upgrade-x86.json, capture/lab/summary/scale-x86.json, manual.json（pin 与 sources）；capture/lab/summary/node-loss-x86.json, capture/lab/summary/network-x86.json, capture/lab/summary/rotation-x86.json, capture/lab/summary/cpu-limit-x86.json, capture/lab/summary/dependency-loss-agw-x86.json, capture/lab/Q-network/n-cpu-limit/10-burn.tsv, capture/lab/P-node-loss/96-golden-tag-deleted.txt, capture/lab/summary/microvm-x86.json, capture/lab/L-gaps/microvm/49-summary.tsv, capture/lab/L-gaps/multinode/52-placement-counts.txt, capture/lab/L-gaps/multinode/70-stop-after-upload.tsv, capture/lab/L-gaps/restart/10-poll.tsv, capture/lab/summary/kagent-model-x86.json, capture/lab/summary/agent-executor-followups-x86.json, capture/README.md, capture/run.py, capture/lab/REDACTIONS.txt, capture/lab/summary/install-steps.json, capture/lab/summary/resume-x86.json, capture/lab/summary/resume-mac.json, capture/lab/summary/failures-x86.json, capture/lab/summary/dependency-loss-x86.json, capture/lab/summary/kagent-turns-x86.json, capture/lab/A-quickstart/02-steps.tsv, capture/lab/B-lifecycle/10-trace.tsv, capture/lab/G-dataplane/00-install/steps.tsv, capture/lab/M-mac-arm64/02-steps.tsv, capture/lab/K-kagent/install/steps.tsv, capture/lab/summary/validation-memory-x86.json, capture/lab/summary/validation-parallel-x86.json, capture/lab/summary/validation-fidelity-x86.json, capture/lab/V-validation/00-setup/pool.yaml, capture/lab/V-validation/03-parallel-resume/24-summary.tsv, capture/lab/V-validation/05-golden-race/10-race.tsv, capture/lab/V-validation/06-template-move/10-move.tsv, capture/lab/V-validation/07-cross-namespace-pool/10-cross.tsv, capture/lab/V-validation/08-access-control/10-access.tsv, capture/lab/V-validation/09-actor-jwt/24-jwt-decoded.txt, capture/lab/V-validation/10-preview-feature/10-preview.tsv, capture/lab/V-validation/11-process-exit-long-watch/10-watch.tsv, capture/lab/V-validation/12-suspend-during-request/10-inflight.tsv; v1.0.0 标签处的 docs/get-started/quickstart.md、capture/lab/summary/remote-store-x86.json、capture/lab/summary/remote-postgres-x86.json。
