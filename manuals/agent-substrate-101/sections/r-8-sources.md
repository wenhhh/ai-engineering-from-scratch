# 信息来源

> 本手册按权威性对信息来源分级，实测记录排在第一位；本页列出了每一级来源及其在各章的采信范围。

权威级别对应[本手册的编写方法](#s-ref-how-this-manual-was-made)中的划分。当两类来源出现冲突时，以级别更高者为准，正文对应章节也会明确说明。所有来源均于 2026-11-12（Agent Substrate v1.0.0 发布一周后）完成阅读或实测录制。

## 来源权威分级 {#s-ref-sources-the-ranked-sources}

| 级别 | 来源 | 本手册采信的内容 |
|---|---|---|
| 1 | 我们在四台机器六个集群上的实测记录：其中五个运行 Agent Substrate v1.0.0，一个运行 kagent v1.0.0 自带的 Substrate 分发版；六个集群中有两个使用 agentgateway v1.7.0 | 所有清单输出，以及所有以“我们实测”开头的段落中的数值 |
| 2 | 发行版标签 v1.0.0 处的 Agent Substrate 源码 | 所有默认值、状态枚举、标志、内部机制以及参考速查表 |
| 3 | 同一标签处的 Agent Substrate 官方文档 | 安装步骤、升级顺序以及我们尚未实测的文档化行为 |
| 4 | GitHub 上的 Agent Substrate Issue 与 Pull Request | 已知故障、能力边界以及特性演进历史 |
| 5 | v1.0.0 标签处的 kagent 源码 | Session 如何映射为 Actor，以及 kagent 自动编写的出站策略 |
| 6 | v1.7.0 标签处的 agentgateway 源码 | agentgateway 数据面实现的 Substrate 策略 |
| 7 | 指定提交处的 Agent Executor 源码与文档，先后在无模型与 CPU 小型开源模型下构建实测 | [7.5](#s-agent-executor) 中任务如何映射为 Actor |

我们将实测结果置于源码之上是有意为之。源码说明系统被设计成什么样，而实测则揭示它在真实集群中搭配发行版镜像、默认计时器与安装器时的实际表现。凡实测与文档冲突之处，相应章节都会并列展示。

## 第 1 级：我们的实测记录 {#s-ref-sources-rank-1-our-recorded-runs}

共 24 组实验，每组实验的脚本与原始输出均保存在[实验记录目录](manuals/agent-substrate-101/capture/lab)中。[本手册的编写方法](#s-ref-how-this-manual-was-made)介绍了测试机器与实验方法。

| 实验 | 录制内容 | 应用章节 |
|---|---|---|
| A，从源码快速起步 | 每个安装步骤的耗时秒数，以及 buildx 报错 | 第 2 部分、[8.3](#s-symptom-cause-fix) |
| B，生命周期 | 空闲 900 s 无请求，随后执行挂起、恢复、崩溃与回退 | 第 1 部分、第 3 部分 |
| C，恢复耗时与内存关系 | 持有 0 至 1,000 MiB 内存的 Actor 从节点与存储桶恢复及挂起的耗时与磁盘占用 | 第 3 部分、[8.1](#s-postgres-and-the-object-store) |
| D，持久性 | 快照计时器、丢失节点副本、`atelet` 重启与节点重启 | 第 3 部分、[8.2](#s-when-a-dependency-is-down) |
| E，依赖故障 | Postgres、`ate-api-server` 与 Kubernetes API Server 宕机期间每秒一次请求探测 | [1.2](#s-one-request-from-client-to-actor)、[8.2](#s-when-a-dependency-is-down) |
| F，出站流量 | 两种数据面上的默认拒绝、白名单放行、TLS 拦截、透传与凭据注入 | 第 6 部分 |
| G，数据面对比 | 使用发行版镜像安装，以及 Envoy 与 agentgateway 各自的资源清单对比 | 第 2 部分、第 6 部分、[7.2](#s-agentgateway) |
| I，容量上限 | WorkerPool 满载与请求停靠演示 | 第 4 部分 |
| J，沙箱内进程死亡 | 进程主动退出以及内核 OOM 杀死 | [3.5](#s-crashed-and-revertactor)、[8.3](#s-symptom-cause-fix) |
| K，kagent 集成 | 文档化 kagent 安装、98 轮对话、并发轮次以及仅文件快照保留的内容 | [7.1](#s-kagent-on-substrate) |
| L，空白补充实验 | 第一台虚拟机上的 microVM 沙箱类、第二台虚拟机（16 vCPU、23 GB）双 Worker 节点集群的节点停止，以及节点重启后的 Worker 恢复 | [4.2](#s-sandbox-classes)、[4.3](#s-placement)、[3.5](#s-crashed-and-revertactor)、[8.2](#s-when-a-dependency-is-down) |
| M，Apple Silicon | 笔记本上使用发行版镜像安装及三种内存规格 Actor 测试 | 第 2 部分、第 3 部分 |
| N，构建示例 | 在第二台虚拟机（16 vCPU、31 GB）全新安装上运行第 9 部分的四个示例程序 | 第 9 部分 |
| P，节点停止处置 | 双 Worker 节点集群上的 13 种情形：宕机期间与恢复后的回退、从标签抢救、异步挂起 Actor、运行中 Actor 以及节点恢复 | [3.4](#s-snapshot-fidelity-and-where-a-snapshot-lives)、[3.5](#s-crashed-and-revertactor)、[4.3](#s-placement)、[8.2](#s-when-a-dependency-is-down) |
| Q，网络专项检查 | 第二台虚拟机（16 vCPU、23 GB）上的八项核验：agentgateway 下的依赖故障、规则移除后的连接复用、出站 TLS 后的模型网关、出站日志级别、挂起切断连接、Secret 变更生效延迟、路由器端口与 CPU 硬限制 | [4.1](#s-workerpool)、第 6 部分、[7.2](#s-agentgateway)、[8.2](#s-when-a-dependency-is-down) |
| R，Agent Executor | 将头提交版本的 Agent Executor 安装到 Agent Substrate v1.0.0，核对对象映射、生命周期耗时以及文档与实测的分歧 | [7.5](#s-agent-executor) |
| S，真实模型测试 | 在 CPU 上运行小型开源模型测试 kagent 对话轮次，以及 Agent Executor 的五项后续验证：模型调用、示例智能体镜像、工作区克隆、任务运行中丢失 Worker 与发行版 v0.3.1 | [7.1](#s-kagent-on-substrate)、[7.5](#s-agent-executor) |
| T，节点排空与外部存储桶 | 在第二台虚拟机（16 vCPU、23 GB）上测五次节点排空、另一节点满载时的节点停止，以及带模拟延迟和故障的外部存储桶 | [4.3](#s-placement)、[8.1](#s-postgres-and-the-object-store)、[8.2](#s-when-a-dependency-is-down) |
| U，外部 Postgres、升级与规模 | 在第一台虚拟机上安装外部 Postgres 并断网、从 v1.0.0-rc.3 升级至 v1.0.0，以及单节点最多 10,750 行 Actor 记录的并发恢复压测 | [1.1](#s-what-substrate-does-and-what-it-leaves-to-you)、[4.5](#s-sizing-a-pool)、[8.1](#s-postgres-and-the-object-store)、[8.4](#s-upgrade-and-stale-advice) |
| X，跨机存储桶与 Postgres | 在第二台虚拟机（16 vCPU、23 GB）上测带 TLS、限速与延迟的跨机存储桶周期测试、两次含数据 Actor 的存储桶中断、跨机 Postgres 安装与两次断库测试 | [4.4](#s-request-parking)、[8.1](#s-postgres-and-the-object-store)、[8.2](#s-when-a-dependency-is-down)、[8.3](#s-symptom-cause-fix) |
| W，轮次边界与打开命令 | 限制 kagent 轮次的两项设置，以及 Agent Executor 复测：命令打开时丢失 Worker、工作区的技能与 MCP 服务器、使用自有提示词和仓库运行示例，以及复测克隆与智能体镜像 | [7.1](#s-kagent-on-substrate)、[7.5](#s-agent-executor) |
| Y，故障复测、回滚与 v0.6.0 | 在第一台虚拟机上三次复测内置 Postgres 中断与 `ate-api-server`/Kubernetes API 中断、二次升级与回滚，以及安装 v0.6.0 后的直接升级、重装与 Agent Executor v0.3.1 | [4.3](#s-placement)、[7.5](#s-agent-executor)、[8.2](#s-when-a-dependency-is-down)、[8.4](#s-upgrade-and-stale-advice) |
| Z，单节点大并发突发 | 在第一台虚拟机上每次扩容 50 个 Worker 直至 300 个、150/200/300 并发恢复压测、Worker 内部恢复耗时、各组件 CPU 占用以及 1 至 4 副本的 `ate-api-server` 与路由器对比 | [1.1](#s-what-substrate-does-and-what-it-leaves-to-you)、[4.5](#s-sizing-a-pool)、[8.2](#s-when-a-dependency-is-down)、[8.3](#s-symptom-cause-fix) |
| V，十二项断言核验 | 在第一台虚拟机上的十二项核验：全零内存、Python 运行时、同时刻并发恢复、三种保真度、模板与黄金快照竞态、模板迁移、跨命名空间池、访问策略、Actor JWT、预览特性、进程退出与请求中挂起 | 第 3 部分、[4.4](#s-request-parking)、[4.5](#s-sizing-a-pool)、第 5 部分、[8.5](#s-limits-at-v1-0-0) |

## 第 2 级：源码 {#s-ref-sources-rank-2-the-code}

| 来源 | 应用章节 |
|---|---|
| Agent Substrate，标签 `v1.0.0`，提交 `b34fbee742906494b5eb4f1f36987176bf8770a4`，2026-11-05 发布，[github.com/agent-substrate/substrate](https://github.com/agent-substrate/substrate) | 全部章节 |
| 同一仓库的 `v0.1.0` 标签，用于新旧安装指令对比 | [8.4](#s-upgrade-and-stale-advice) |
| kagent，标签 `v1.0.0`，2026-11-09 发布，[github.com/kagent-dev/kagent](https://github.com/kagent-dev/kagent) | [7.1](#s-kagent-on-substrate), [8.1](#s-postgres-and-the-object-store) |
| agentgateway，标签 `v1.7.0`，[github.com/agentgateway/agentgateway](https://github.com/agentgateway/agentgateway) | [6.6](#s-the-dataplane-choice), [7.2](#s-agentgateway) |

本手册最常查阅 Substrate 源码中的七个部分：API proto 定义、API Server 生命周期工作流、`atelet` 快照跟踪器、路由器请求停靠逻辑、数据库迁移脚本、安装清单以及命令行插件。每节末尾的源码引用记录了该节核对过的文件，审计脚本会自动检查这些引用。

## 第 3 级：标签处的官方文档 {#s-ref-sources-rank-3-documentation-at-the-tag}

正文中按页面标题引用了以下 Agent Substrate 官方文档页面。凡是重述文档结论之处，我们都对照源码做过核对，有实验条件的均对照实测做过验证。

项目官网 ate.dev 提供 1.0 版本的对应页面。我们于 2026-11-12 通读了官网全部 48 个页面，并将其中 38 个在代码标签中有源文件的页面与标签源码逐一比对，仅发现链接文本或占位符等渲染差异，内容完全一致。官网首页则是独立来源，因为它给出了不附带任何前提条件的结论；[Substrate 做什么，又把什么留给你](#s-what-substrate-does-and-what-it-leaves-to-you)将这些宣称与我们的实测结果并列对照。

| 文档页面 | 应用章节 |
|---|---|
| 快速入门（quickstart） | 第 2 部分、[8.4](#s-upgrade-and-stale-advice) |
| 架构页（architecture） | 第 1 部分 |
| API 指南（API guide） | 第 3 部分、第 4 部分、[8.1](#s-postgres-and-the-object-store) |
| 资源模型与术语表 | 第 3 部分、[术语表](#s-ref-glossary) |
| 请求停靠页 | [4.4](#s-request-parking) |
| 沙箱类页 | [4.2](#s-sandbox-classes) |
| 认证、鉴权与 Actor JWT 指南 | 第 5 部分 |
| 网络出站、信任包与凭据注入指南 | 第 6 部分 |
| PostgreSQL 指南与节点存储指南 | [8.1](#s-postgres-and-the-object-store) |
| 升级手册与版本偏差策略 | [8.4](#s-upgrade-and-stale-advice) |
| 预览特性页 | [8.5](#s-limits-at-v1-0-0)、[标志参考](#s-ref-flags-and-gates) |
| Actor JWT 密钥轮换指南 | [8.5](#s-limits-at-v1-0-0) |
| 安装器命令参考与运维安装指南 | 第 2 部分、[标志参考](#s-ref-flags-and-gates) |
| `kubectl ate` 参考 | [2.2](#s-kubectl-ate)、[命令参考](#s-ref-kubectl-ate) |

这些文档中有三处表述与发行版实际情况不符：快速入门称 Substrate 会自动挂起空闲 Actor，而我们的实测与源码表明它不会；升级手册给出了一个并不存在的示例版本号；安装器某个标志的帮助文本称凭据提供方需要 Envoy，而实测中该提供方在 agentgateway 下同样生效。

## 第 4 级：GitHub Issue {#s-ref-sources-rank-4-issues}

Issue 来自用户与维护者的反馈。凡用于解释我们尚未实测的限制时，正文中都会明确点明 Issue 编号。

| Issue | 报告内容 | 应用章节 |
|---|---|---|
| [#3101](https://github.com/agent-substrate/substrate/issues/3101) | 节点本地快照填满节点磁盘，导致 kubelet 驱逐 Worker | [8.1](#s-postgres-and-the-object-store) |
| [#3775](https://github.com/agent-substrate/substrate/issues/3775), [#2972](https://github.com/agent-substrate/substrate/issues/2972) | 用于检测存活沙箱内已死亡进程的设计方案 | [8.5](#s-limits-at-v1-0-0) |
| [#3441](https://github.com/agent-substrate/substrate/issues/3441) | 允许为每个 Actor 预留低于声明上限资源的提案 | [8.5](#s-limits-at-v1-0-0) |
| [#3589](https://github.com/agent-substrate/substrate/issues/3589) | 入站鉴权目前对所有 atespace 一视同仁 | [8.5](#s-limits-at-v1-0-0) |
| [#3203](https://github.com/agent-substrate/substrate/issues/3203) | 支持其他存储后端的提案，维护者在发布前已拒绝 | [8.5](#s-limits-at-v1-0-0) |
| [#3602](https://github.com/agent-substrate/substrate/issues/3602) | 持久目录目前没有容量上限 | [8.5](#s-limits-at-v1-0-0) |
| [#3347](https://github.com/agent-substrate/substrate/issues/3347) | 复用相同名称存在并发安全问题 | [8.5](#s-limits-at-v1-0-0) |
| [#3285](https://github.com/agent-substrate/substrate/issues/3285) | 修改出站策略不会关闭已打开的连接（我们的实测已验证） | [6.6](#s-the-dataplane-choice)、[8.5](#s-limits-at-v1-0-0) |

其他章节还会引用更多 Issue，并在各自正文中注明出处。

图表中出现的各项目标识归其各自所有者所有，本手册仅用其标示对应项目。

Sources: front.md; manual.json（sources 与 pin）；sections/ 下各文件的 Sources 行与引用标记；capture/README.md。
