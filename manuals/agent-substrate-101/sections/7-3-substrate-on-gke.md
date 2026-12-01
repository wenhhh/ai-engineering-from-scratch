# GKE 上的 Substrate

> GKE 上的 Agent Substrate 是一套安装器及文档，用于在你的自管 GKE Standard 集群上部署这套系统——Google 并不代管它的控制面。

你的团队使用 GKE，你看到新闻说 Agent Substrate 已在 GKE 上正式发布（GA）。你打开集群控制台页面寻找启用开关，却一无所获，`gcloud` 也没有相应命令。本版手册未在 GKE 上实机运行 Substrate；本节内容均基于我们于 2026-11-12 查阅的 Google 官方文档与安装器源码，并在关键处注明出处。实测 GKE 运行是下一版的第一项计划，列于 [下一版计划](#s-next-edition)。

读完本节后，你可以说出 GKE 安装器会创建什么、又把哪些运维工作留给你，也能对照要求核对集群并找出限制恢复速率的配额瓶颈。

## “在 GKE 上”究竟意味着什么 {#s-substrate-on-gke-what-on-gke-means}

GKE 上的 Agent Substrate 是部署在你自己 GKE Standard 集群中的开源软件 {{docs}}。Google 为你提供安装器、文档与监控仪表盘，但 Google 不托管 Substrate 控制面或数据库。两者都作为 Pod 运行在你的集群中，由你的团队负责值守运维。

| Google 提供的内容 | 由你运维的内容 |
|---|---|
| 位于 `ai-on-gke/substrate-gke` 仓库的安装器 | `ate-api-server`、`ate-controller` 与 `ate-idp-server` |
| 文档与容量规划指南 | PostgreSQL 实例及其磁盘 |
| Cloud Monitoring 仪表盘 | 数据面与每个节点上的 `atelet` |
| GKE 集群自身的 Kubernetes 控制面 | 挂起调用、扩缩容、升级以及每个 WorkerPool |

该产品本身不额外收费，你只需为安装器创建的集群、磁盘、存储桶和镜像仓库支付常规 GKE 费用 {{docs}}。

因此，如果有人说 Substrate 是 Google Cloud 的全托管能力，那就超出了文档的承诺。[当依赖组件宕机时](#s-when-a-dependency-is-down) 中的各种控制面故障模式，在 GKE 上同样需要你自己应对。

## 安装器会创建什么 {#s-substrate-on-gke-what-the-installer-creates}

安装器是一个在你本地机器上运行的交互式程序。它依赖 `git`、Go、`make`、`kubectl`、`gcloud` CLI 与 `gke-gcloud-auth-plugin`，同时还需要带 buildx 插件的 Docker（因为它会从源码构建 Substrate 镜像并推送到你的项目）。它无法在 Cloud Shell 中运行，因为那里的磁盘空间太小 {{docs}}。

```figure
id: fig-7-3
kind: tree
title: GKE 安装器创建的内容
claim: 安装器在你的项目中创建云资源，并在集群中部署与 ate-setup 在 kind 上完全相同的控制面。
caption: 自上而下阅读。左侧一列是 setup-gcp 工具创建的云资源；右侧一列是 ate-setup 工具安装的组件，且全部由你自行运维。数据来自 Google Cloud《Agent Substrate on GKE》文档与 v1.0.0-gke.0 版本的安装器仓库。
```

安装器会依次询问镜像源、项目、集群、存储桶名称与入站客户端，随后运行两个工具：`setup-gcp` 创建云资源，`ate-setup` 安装集群组件——后者正是 [使用 ate-setup 安装](#s-install-with-ate-setup) 在 kind 上使用的同一个工具。

安装中有四个细节如果漏掉会很浪费时间：

- **显式传入版本号。**文档中有一页称安装器会构建最新版本，而稍后一段写的是 v1.0.0。请手动输入标签 `v1.0.0`。
- **写明你的入站客户端。**安装器会询问哪些 SPIFFE ID 可以调用路由器。在这样的集群上，Counter 演示里的 port-forward 步骤无法直接用，因为你的笔记本电脑并不在这些允许身份之中。
- **做好现有集群控制面升级的准备。**安装器会启用 `podcertificaterequests` 与 `clustertrustbundles` API，文档预计该控制面更新需要约 10 分钟。
- **自行删除数据库磁盘。**清理命令不会删除 500 GiB 的 PostgreSQL 磁盘，在你手动删除它之前会一直计费。

## 前置要求 {#s-substrate-on-gke-requirements}

| 检查项 | 要求 |
|---|---|
| 集群模式 | GKE Standard。不支持 Autopilot。 |
| 版本 | 控制面与所有节点池均须在 1.37 或更高版本。不支持 Extended 发布通道。 |
| 集群特性 | Dataplane V2、GKE Workload Identity Federation 与 Managed OpenTelemetry。新建集群时安装器会自动开启它们；现有集群必须已启用 Dataplane V2。 |
| 工作节点 | 仅限 x86，`c3-standard-4` 或更大机型。不支持 E2 机型。 |
| GKE Sandbox | 在运行 worker 的节点池上必须关闭。 |
| microVM 类型 | 需要开启嵌套虚拟化，或使用 x86 裸金属机型。嵌套虚拟化只能在创建节点池时设置。 |
| 加速器 | actor 内部不支持 GPU 与 TPU。 |
| 单节点超过约 800 个沙箱 | 调高内核的 inotify 上限与邻接表（neighbour table）上限。安装器仅对它新建的集群做此配置。 |
| 你的账号 | 7 个 IAM 角色，从 Service Usage Admin 到 Monitoring Editor。 |

有两行需要补充说明。x86 的要求出自 GKE 官方文档；一篇更早的 Google 博客提到过 Arm 机器，但与文档冲突，因此我们以官方文档为准。在我们的 Apple Silicon 笔记本电脑上，上游发行镜像确实能在 arm64 上运行，但这并不能代表 GKE 的支持情况。

GPU 那一行是 Substrate 自身的限制，GKE 也无法突破。[v1.0.0 的已知限制](#s-limits-at-v1-0-0) 介绍了详情。

## 限制规模的配额与上限 {#s-substrate-on-gke-the-quotas-and-limits-that-bound-your-scale}

文档列出了以下数值 {{docs}}，计划中的 GKE 实测将逐一验证它们。

| 限制项 | 数值 | 为何重要 |
|---|---|---|
| Security Token Service 令牌交换 | 默认每个项目每分钟 6,000 次请求 | 每个 actor 传输快照都需要交换令牌。请按每秒峰值恢复数的 60 倍来规划配额。 |
| 单个 worker 上的 actor 数 | `--max-actors` 参数默认 1,000 | 当 CPU 或内存先耗尽时，实际数量会更低。 |
| PostgreSQL | 单实例 | 只有为该实例更换更大规格的机器才能扩容。 |
| 节点启动盘 | 100 GiB、3,600 IOPS、290 MiB/s | 除非另外挂载磁盘，否则快照的节点本地副本会使用这块盘。 |
| 快照上传延迟、节点本地副本保留 | 5 分钟、30 分钟 | 与我们在 kind 上实测的默认值相同。 |

令牌配额非常容易踩坑，因为它会与同一项目中所有使用 Workload Identity Federation 的其他工作负载共享。在每秒 200 次恢复的负载下，仅 Substrate 自己就需要每分钟 12,000 次请求，已经是默认配额的两倍。再加上其他工作负载的峰值，务必在压测前提前申请提升配额。

microVM worker 池还有另一条限制：microVM worker Pod 需要申请资源 `ate.dev/kvm`，而节点自动调配（NAP）在零节点的池子上看不到这项资源，因此这类池子无法从零节点自动扩容。文档给出了三种保持至少一个节点或缓冲池就绪的模式。

GKE 文档同样明确指出 Substrate 不会自动挂起空闲 actor。这与我们在 kind 上的运行完全一致——空闲 actor 在 900 s 内一直处于 `ACTOR_STATE_RUNNING`。

## 关键日期 {#s-substrate-on-gke-the-dates}

| 日期 | 事件 |
|---|---|
| 2026-05-20 | Google 发布 Agent Substrate。 |
| 2026-09-11 | GKE 发布说明：开放评估与非生产使用，生产使用需申请白名单。 |
| 2026-11-05 | Agent Substrate v1.0.0 发布。 |
| 2026-11-06 | GKE 安装器发布唯一版本 v1.0.0-gke.0。 |
| 2026-11-09 | GKE 发布说明：在 1.37 及以上版本的 GKE Standard 集群上正式可用（GA）。 |

2026 年 9 月称 GKE 上的 Substrate 为非生产特性的资料已经过时。一篇落款 2026-11-05 的 Google 博客比发布说明提前四天宣布 GA；请以发布说明日期为准。

## 我们的运行能说明与不能说明的 GKE 行为 {#s-substrate-on-gke-what-our-runs-say-about-gke-and-what-they-do-not}

GKE 上的控制面与我们在 kind 上跑的是同一套软件，因此我们的三项实测结论属于软件本身属性，在 GKE 上同样成立：Substrate 不会自动挂起空闲 actor；快照只有上传完成后才算持久；PostgreSQL 处于每条请求路径上。

我们的耗时数据则**不能**直接套用：我们的对象存储运行在集群内部，与节点共用同一块磁盘；而 Cloud Storage 存储桶位于集群之外的远端，因此在 GKE 上从对象存储恢复的耗时必须自行实测。在向他人承诺任何延迟数字前，请先在你的集群上运行 [SuspendActor 与 ResumeActor](#s-suspendactor-and-resumeactor) 中的恢复测试。

```takeaways
- 为控制面与 PostgreSQL 安排运维人力，因为 Google 并不代管它们。
- 运行安装器前，逐项对照前置要求表检查集群。
- 当安装器询问版本号时，输入标签 `v1.0.0`。
- 将令牌交换配额提升至每秒峰值恢复数的 60 倍再加上其他工作负载的用量。
- 清理资源后，别忘了手动删除残留的 PostgreSQL 磁盘。
- 使用你自己的集群和自己的存储桶，重新实测恢复耗时。
```

Sources: Google Cloud 文档（读取于 2026-11-12）: "About Agent Substrate on GKE", "Install Agent Substrate on GKE", "Plan and design Agent Substrate on GKE", "Plan an architecture for AI agent workloads on GKE", 以及 2026-09-11 与 2026-11-09 的 GKE 发布说明; 仓库 ai-on-gke/substrate-gke（v1.0.0-gke.0，README 与 install.sh）; 2026-05-20、2026-09-15 与 2026-11-05 的 Google Cloud 博客; Agent Substrate v1.0.0 发布说明; capture/lab/B-lifecycle/10-trace.tsv, capture/lab/M-mac-arm64/80-local.tsv.
