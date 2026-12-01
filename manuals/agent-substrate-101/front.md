# 如何使用本手册

> 使用发行版镜像在 kind 集群上安装 Agent Substrate，发送请求唤醒一个 Actor，然后结合各项实测数据逐章深入掌握其运行机制。

本手册面向在 Kubernetes 上运行智能体、并需要评估是否引入 Agent Substrate 的工程师。开篇先带你搭起一个能够响应请求的集群，结尾则提供一张从错误文本直达根因的排障表。

以下命令会创建一个 kind 集群、使用发行版镜像安装 Agent Substrate v1.0.0，并创建一个 Actor：

```bash
git clone --branch v1.0.0 https://github.com/agent-substrate/substrate.git
cd substrate
hack/create-kind-cluster.sh
export ATE_INSTALL_KIND=true
go run ./cmd/ate-setup deploy ate-system \
  --credential-provider='{"name":"k8s.io"}' \
  --ingress-allowed-spiffe-ids=spiffe://cluster.local/ns/ate-system/sa/atenet-client \
  --image-repo ghcr.io/agent-substrate/substrate --image-tag v1.0.0
go run ./cmd/ate-setup deploy demo counter
go install ./cmd/kubectl-ate
export PATH="$(go env GOPATH)/bin:$PATH"
kubectl ate create actor my-counter-1 -a ate-demo-counter --template counter
kubectl ate proxy actor my-counter-1 -a ate-demo-counter
```

最后一条命令会留在前台运行并监听 8000 端口。在第二个终端中向该 Actor 发送请求：

```bash
curl -X POST http://localhost:8000/
```

该 Actor 会返回当前计数值，之后每次新请求都会将其加 1。[第 2.1 节](#s-install-with-ate-setup)逐步演示安装流程，给出预期输出及我们遇到的每处报错的修复方案。[第 2.3 节](#s-your-first-actor-and-the-proxy)解释 Actor 与代理的工作方式。

本机需要安装 Go 1.27、Docker、`git` 与 `kubectl`。发行版未提供编译好的 `ate-setup` 二进制文件，因此安装程序需在源码签出目录中通过 `go run` 运行。发行版已提供 `kubectl-ate` 二进制文件，[第 2.2 节](#s-kubectl-ate)介绍了无需 Go 环境的安装方式。

**我们实测**过一次该安装流程（在第二台 16 vCPU、23 GB 内存的 x86 服务器虚拟机上）。创建 kind 集群耗时 55 s，`deploy ate-system` 耗时 162 s，`deploy demo counter` 耗时 94 s，全过程约五分钟。

**我们实测**过在 Apple Silicon 笔记本的 Docker Desktop 上执行相同安装（分配 10 CPU 与 8 GB 内存）。创建 kind 集群耗时 119 s，`deploy ate-system` 耗时 702 s。在该环境中，基于 gVisor 沙箱类的挂起与恢复均可正常工作。笔记本与服务器虚拟机属于不同硬件，切勿直接比较秒数。

首次安装请勿从源码构建。若不传 `--image-repo` 和 `--image-tag`，安装器会从头构建所有镜像，这需要 Docker buildx 插件以及 Rust 编译环境。在另一台 24 vCPU、47 GB 内存且开启嵌套 KVM 的 x86 服务器虚拟机上，源码构建曾失败一次，修复后耗时 266 s。该机器同样不同于上述环境，因此秒数仅供参考。

## 读完本手册后你能做什么 {#s-front-what-you-can-do-after-this-manual}

- 使用发行版镜像在 kind 集群上安装 Agent Substrate，创建一个 Actor 并向其发送请求。
- 根据 Actor 内存中的有效数据量预测恢复耗时，并在异步挂起与同步挂起之间做出选择。
- 规划 WorkerPool 的容量大小，并说明当池满时客户端会收到什么响应。
- 编写出站策略、配置凭据注入，并在 Envoy 与 agentgateway 数据面之间做选型。
- 根据报错文本定位 500 或 503 的根因，并使用 `RevertActor` 恢复崩溃的 Actor。

## 本手册面向谁 {#s-front-who-this-manual-is-for}

你在 Kubernetes 上运行智能体，或正计划这样做。你熟悉 Pod、Service 和 `kubectl`，但尚未接触过 Agent Substrate，希望在上线依赖它之前先摸清它的能力边界与运行代价。

Agent Substrate 官方文档解释了每个对象与每个标志的含义，而本手册告诉你实际运行它们时会发生什么。我们在自己的集群上安装了 v1.0.0，刻意制造故障并测量耗时。当实测结果与官方文档存在出入时，我们会明确指出并展示原始记录。

我们总结了八项核心结论，每一项都来自真实实验。[第 1.1 节](#s-what-substrate-does-and-what-it-leaves-to-you)列出了这八项结论及背后的数据支撑。其中第一条最为关键：Substrate 不会自动挂起空闲的 Actor，这项动作必须由你自己的程序触发。

## 下一版的计划实验 {#s-front-coming-in-the-next-edition}

除一个多节点实验外，其余集群均为单节点 kind 集群；第 1、2 部分背后的全部运行均采用 gVisor 沙箱类。集群外部的对象存储分别运行在同一台虚拟机或同一物理服务器的另一台虚拟机上。规模测试均在单节点完成，最高同时运行 300 个 Worker 并触发 300 次并发恢复。下一版将补充 GKE 环境、云端对象存储桶以及真正的多节点规模实验。

实测中唯一用到的真实模型，是运行在 CPU 上的小型开源模型（分别挂在 kagent 与 Agent Executor 后端）。因此本手册中的模型耗时均不代表 GPU 或托管大模型服务的耗时。下一版计划补测托管模型与 GPU 推理实验。

凡涉及上述限制的章节，正文都会明确提示。[本手册的编写方法](#s-ref-how-this-manual-was-made)详细说明了测试机器与实验方法。[下一版的计划实验](#s-next-edition)列出了全部待测项目。

## 章节结构 {#s-front-how-the-parts-are-ordered}

第 1 部分用一页篇幅概览 Substrate：它做什么，以及一次请求如何从客户端到达 Actor 并返回。第 2 部分介绍安装部署并创建你的第一个 Actor。第 3 部分深入 Actor 本身：模板、状态机、挂起、恢复以及快照保存的内容。

第 4 部分聚焦容量与调度：WorkerPool、沙箱类以及池满后的处理。第 5 部分讲解身份认证，第 6 部分梳理入站与出站双向网络控制。第 7 部分介绍如何连接 kagent 与 agentgateway，并说明何时不该选用 Substrate。第 8 部分涵盖集群运维与排障。参考手册部分汇总了所有速查表：

```parts
```

每一节末尾都附有一段简短的行动清单。如果今天就需要解决具体问题，可以先读清单；若想理解背后原理，再读正文。

课程中有四节课对本手册涉及的核心概念做了更深入的剖析。[生产级运行时一课](phases/14-agent-engineering/29-production-runtimes)对比了在生产环境中运行智能体的多种方案。[持久执行一课](phases/15-autonomous-systems/12-durable-execution)与[检查点与回滚一课](phases/15-autonomous-systems/16-checkpoints-rollback)构建了挂起、恢复与回退背后的理论基础。[AI 网关一课](phases/17-infrastructure-and-production/19-ai-gateways)则聚焦于模型前置网关。本手册则专注于 Agent Substrate 本身。

## 图表中的颜色规范 {#s-front-colour-in-figures}

全书所有图表中，每种色调始终代表固定含义：

```palette
```

[图 0.1](#fig-0-1) 结合真实记录中的交互示例介绍箭头样式。实线箭头表示发起调用，同色虚线箭头表示对应回复。其余六种样式各自标记一类特定事件，箭头颜色与上表保持一致。

```figure
id: fig-0-1
kind: sequence
title: 如何阅读本手册中的时序图
claim: 每种箭头样式对应一类固定交互，图中所有名称、消息与数值均出自我们的实测记录。
caption: 按编号从上到下、从箭尾到箭头方向阅读。每条标签下方的小字标明了箭头样式。数据源自 capture/lab/B-lifecycle/10-trace.tsv、capture/lab/I-capacity/01-unplanned-full-pool-503.tsv、capture/lab/F-egress/envoy/20-results.txt 与 capture/lab/K-kagent/session1/egress-policy-actor.yaml。
```

Sources: manual.json; capture/lab/summary/install-steps.json, capture/lab/G-dataplane/00-install/steps.tsv, capture/lab/M-mac-arm64/02-steps.tsv, capture/lab/A-quickstart/02-steps.tsv, capture/lab/A-quickstart/20-deploy-ate-system.FAILED-no-buildx.log, capture/lab/_scripts/g2-install-envoy.sh, capture/lab/_scripts/m2-install.sh, capture/lab/B-lifecycle/10-trace.tsv; v1.0.0 标签处的 docs/get-started/quickstart.md、cmd/ate-setup/README.md 与 cmd/ate-setup/commands.md。
