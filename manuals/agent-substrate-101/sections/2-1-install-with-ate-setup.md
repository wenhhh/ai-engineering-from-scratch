# 使用 ate-setup 安装

> 从发布镜像安装：该路径可跳过镜像构建、Rust 编译，以及上游快速入门中未提及的一处报错。

你在干净的机器上按快速入门操作。第三条命令运行了将近三分钟，随后 Docker 因一个你从未输入过的标志报错并中止。我们在首次安装时遇到了这个错误，而你完全可以避开它。

学完本节后，你可以从发布镜像在 kind 集群上安装 Agent Substrate v1.0.0；你还能说明从源码构建需要什么，并解决我们遇到过的安装错误。

## 准备工作 {#s-install-with-ate-setup-what-you-need}

- 配有 Docker 的 Linux 或 macOS。在 Apple silicon 上，我们使用了分配 10 个 CPU 和 8 GB 内存的 Docker Desktop。
- Go 1.27。代码检出目录要求工具链 `go1.27.3`，且 Go 会为你下载 kind {{code}}。
- `git` 与 `kubectl`。
- 约 13 GB 磁盘空间。在完成此安装后，我们的客户机（含操作系统）总共占用了 13 GB。

**安装器：** `ate-setup` 是代码检出目录中用于安装和卸载 Agent Substrate 的 Go 程序。发布版中不包含 `ate-setup` 二进制文件，因此你需要从对应标签的检出目录中通过 `go run` 运行它 {{docs}}。资源清单（Manifest）同样来自该检出目录，因此请检出你要安装的对应标签。

在 Linux 上，我们在安装前调高了两项 inotify 上限，因为单节点上运行大量 Pod 会使用很多 watch：

```bash
sudo sysctl -w fs.inotify.max_user_instances=8192 fs.inotify.max_user_watches=1048576
```

## 创建 kind 集群 {#s-install-with-ate-setup-create-the-kind-cluster}

克隆目标标签，然后从仓库根目录运行集群脚本：

```bash
git clone --branch v1.0.0 https://github.com/agent-substrate/substrate.git
cd substrate
hack/create-kind-cluster.sh
```

该脚本不只是执行 `kind create cluster`。Substrate 需要普通 kind 集群默认未开启的三项配置 {{code}}：

- 它会在 `127.0.0.1:5001` 上启动名为 `kind-registry` 的本地镜像仓库。
- 它会开启三项 Kubernetes 预览特性：`ClusterTrustBundle`、`ClusterTrustBundleProjection` 和 `PodCertificateRequest`。Substrate 通过它们为每个 Pod 颁发证书。
- 它会检查 `/dev/kvm`。存在 KVM 时，节点可以运行 microVM 沙箱类；没有 KVM 时，只能使用 gVisor。

该脚本会在创建新集群前删除同名的现有 kind 集群。默认集群名称为 `kind`。如果你已有同名集群，请设置 `KIND_CLUSTER_NAME`。

## 从发布镜像安装控制面 {#s-install-with-ate-setup-install-the-control-plane-from-the-release-images}

告知 `ate-setup` 目标环境为 kind，然后执行部署：

```bash
export ATE_INSTALL_KIND=true
go run ./cmd/ate-setup deploy ate-system \
  --credential-provider='{"name":"k8s.io"}' \
  --ingress-allowed-spiffe-ids=spiffe://cluster.local/ns/ate-system/sa/atenet-client \
  --image-repo ghcr.io/agent-substrate/substrate --image-tag v1.0.0
```

每个标志都有明确用途 {{docs}}：

- `ATE_INSTALL_KIND=true` 选择 kind 配置档（Profile）：即 kind 覆盖层、本地镜像仓库和集群内的对象存储。在每次运行 `ate-setup` 的 shell 中都需导出该变量。
- `--credential-provider` 为必填项。取值 `{"name":"k8s.io"}` 会部署用于读取 Kubernetes Secret 的内置凭据提供程序。[第 6.5 节](#s-credential-injection)会使用它。
- `--ingress-allowed-spiffe-ids` 列出路由器放行的客户端身份。若不传值，任何客户端都无法访问任何 Actor。本命令中的身份正是 `kubectl ate proxy` 所出示的身份。
- `--image-repo` 与 `--image-tag` 用于安装已发布的镜像。这两个标志必须同时指定。

安装器会先打印所有配置项，再逐行输出每个步骤。以下输出行表明镜像来自镜像仓库，且安装已完成：

```listing
title: 从发布镜像安装的日志输出
source: capture/lab/G-dataplane/00-install/20-deploy-ate-system-prebuilt.log
lang: text
note: 节选自 142 行中的 7 行。省略了配置表、Secret 以及其他 rollout 输出行。
---
>> Downloading kata-static 4.3.1 (amd64)...
>> Downloading cloud-hypervisor v53.0 (cloud-hypervisor-static)...
…
[step]: images: pre-built from ghcr.io/agent-substrate/substrate, tag v1.0.0
…
[step]: Waiting for ATE system components to be ready...
  (rollout status deployment/ate-api-server took 0.005s)
…
  (rollout status daemonset/atelet took 0.003s)
  (rollout status deployment/k8s-credential-provider took 0.003s)
```

前两行展示了一次即便使用发布镜像也不会跳过的下载。在同一目录下首次安装时，安装器会从 GitHub 拉取 microVM 沙箱类的客户机文件，并保存在 `bin/microvm-assets` 下。此后若从同一目录再次安装，只要这些文件及其版本标记存在，就会跳过下载 {{code}}。安装器文档还说明可用 `--sandbox-classes=gvisor` 仅安装 gVisor {{docs}}。我们在第二台 x86 服务器客户机（16 vCPU、23 GB）上使用三节点 kind 集群实测了该标志一次，系统安装步骤耗时 114 秒。

## 部署计数器示例 {#s-install-with-ate-setup-deploy-the-counter-demo}

该示例会为你创建一个用于测试的 WorkerPool、一个模板以及一个 atespace：

```bash
go run ./cmd/ate-setup deploy demo counter
```

即使在发布镜像安装路径下，这一步也会使用 ko 构建两个镜像并推送到 `kind-registry`。发布镜像中不包含示例程序 {{docs}}。当 `counter` 模板的黄金快照准备就绪时，该步骤结束。

## 实测数据 {#s-install-with-ate-setup-what-we-measured}

[图 2.1](#fig-2-1) 展示了两次 x86 安装的各步骤耗时。

```figure
id: fig-2-1
kind: chart
title: 从发布镜像与从源码安装的各步骤耗时
claim: 从发布镜像安装时 deploy ate-system 在一台客户机上耗时 162 秒；在更大的客户机上从源码安装时首次失败，修复后耗时 266 秒。
caption: 每根柱子代表一次安装中的一个步骤，横轴单位为秒。两次安装运行在规格不同的两台 x86 客户机上，因此请分别独立阅读每组数据。玫瑰红柱代表失败的步骤。数据来自 capture/lab/summary/install-steps.json。
```

**我们实测**过一次第二台 x86 服务器客户机（16 vCPU、23 GB）上的发布镜像安装。创建 kind 集群耗时 55 秒，`deploy ate-system` 耗时 162 秒，`deploy demo counter` 耗时 94 秒。安装完成后磁盘占用 13 GB。

**我们实测**过一次第一台 x86 服务器客户机（24 vCPU、47 GB、支持嵌套 KVM）上的源码构建安装。第一次 `deploy ate-system` 在 163 秒后失败。补装一个软件包后，同一命令耗时 266 秒，示例部署耗时 47 秒。安装完成后磁盘占用 18 GB。

**我们实测**过一次 Apple silicon 笔记本电脑上 Docker Desktop 环境的发布镜像安装。创建 kind 集群耗时 119 秒，`deploy ate-system` 耗时 702 秒。日志中等待时间最长的是对象存储 Pod，达 178 秒。安装完成后 kind 节点占用 2.7 GiB 内存。

两次 x86 安装运行在不同的客户机上，因此 162 秒与 266 秒之间 104 秒的差距仅供参考，并非受控对比实验。我们可以不依赖具体数字就明确指出两条路径的差异：发布镜像路径跳过了镜像构建与 Rust 编译，而下一节会在源码构建日志中展示这两部分开销。笔记本电脑属于第三台处于不同网络环境的机器，请勿将其秒数与服务器客户机的秒数混为一谈。

## 从源码构建的开销 {#s-install-with-ate-setup-what-the-build-from-source-costs}

如果不传 `--image-repo` 和 `--image-tag`，`ate-setup` 会从检出目录构建所有镜像。上游快速入门展示的正是这种写法，其中列出的依赖为 Go、`kubectl` 和 Docker {{docs}}。在安装系统默认 Docker 软件包的 Ubuntu 24.04 上，这份清单少了一项：

```listing
title: 缺少 Docker buildx 插件时的源码安装报错
source: capture/lab/A-quickstart/20-deploy-ate-system.FAILED-no-buildx.log
lang: text
note: 省略了这两行之间的 Docker 用法提示文本。
---
unknown flag: --platform
…
Error: while building the envoy-dataplane image: exit status 125
```

Envoy 数据面镜像是通过 `docker buildx` 从 Dockerfile 构建的，其他镜像则通过 ko 构建。在 Ubuntu 上只需安装一个软件包即可解决：

```bash
sudo apt-get install -y docker-buildx
```

第二项开销是 Rust 编译。Envoy 镜像中包含一个用于 egress 策略的 Rust 模块。构建过程会克隆 Envoy 仓库并编译该模块：

```listing
title: 源码构建中的 Rust 模块编译输出
source: capture/lab/A-quickstart/22-deploy-ate-system-retry.log
lang: text
note: 节选自 Envoy 数据面镜像构建输出中的 4 行，省略了约 90 行依赖编译输出。
---
#11 0.323     Updating git repository `https://github.com/envoyproxy/envoy`
…
#11 53.04    Compiling proc-macro2 v1.0.107
…
#11 91.89     Finished `release` profile [optimized] target(s) in 1m 31s
…
#11 DONE 92.2s
```

仅这一步构建就占用了 266 秒中的 92 秒。每当构建缓存为空时，你都必须再次付出这笔时间。只有当你需要修改 Substrate 本身时才应从源码构建；其他所有场景请使用发布镜像。

## 后续切换数据面 {#s-install-with-ate-setup-change-the-dataplane-later}

同一条命令可以将运行中的集群从 Envoy 切换为 agentgateway。只需追加一个标志并重新运行即可：

```bash
go run ./cmd/ate-setup deploy ate-system \
  --credential-provider='{"name":"k8s.io"}' \
  --ingress-allowed-spiffe-ids=spiffe://cluster.local/ns/ate-system/sa/atenet-client \
  --image-repo ghcr.io/agent-substrate/substrate --image-tag v1.0.0 \
  --atenet-dataplane=agentgateway
```

**我们实测**过一次在第二台 x86 服务器客户机（16 vCPU、23 GB）上执行该切换。整个过程耗时 32 秒，且无需重建集群。[第 6.6 节](#s-the-dataplane-choice)对两种数据面进行了对比。

## 安装失败排查 {#s-install-with-ate-setup-if-the-install-fails}

| 你看到的现象 | 原因 | 解决方法 |
|---|---|---|
| 出现 `unknown flag: --platform`，随后 `exit status 125` | 未安装 Docker buildx 插件就从源码构建 | 安装该插件，或改用发布镜像安装 |
| 安装器中止并打印 `retry with: ate-setup deploy ate-system --config` 与一个文件路径 | 某一步失败，安装器已保存本次运行的配置 | 修复原因后运行打印出的命令。需改以 `go run ./cmd/ate-setup` 开头，因为发布版没有 `ate-setup` 二进制文件 |
| `kubectl` 显示了你不认识的 Pod | kubeconfig 上下文指向的不是你的 kind 集群 | 运行 `kubectl config use-context kind-kind`。如果你自定义了 `KIND_CLUSTER_NAME`，上下文名则为 `kind-` 加上该名称 |

最后一行的问题我们在笔记本电脑上遇到过。Docker Desktop 重启后，`kubectl` 指向了 Docker Desktop 自带的集群，我们的第一次测试就跑到了那里。

如需彻底清理，可删除集群与本地镜像仓库：

```bash
./hack/delete-kind-cluster.sh
```

针对 v0.x 的旧指南使用了现已不存在的安装脚本。[第 8.4 节](#s-upgrade-and-stale-advice)列出了各项变更。

```takeaways
- 运行 ate-setup 前先检出 v1.0.0 标签，因为资源清单来自该检出目录。
- 同时传入 --image-repo 和 --image-tag 以从发布镜像安装。
- 在每次运行 ate-setup 的 shell 中都导出 ATE_INSTALL_KIND=true。
- 从源码构建前先安装 Docker buildx 插件。
- 测试前将 kubectl 上下文固定为 kind-kind。
```

Sources: 见 capture/lab/L-gaps/multinode/02-steps.tsv、capture/lab/L-gaps/_scripts/g2a-multi-setup.sh、capture/lab/summary/install-steps.json、capture/lab/G-dataplane/00-install/steps.tsv、capture/lab/G-dataplane/00-install/20-deploy-ate-system-prebuilt.log、capture/lab/G-dataplane/00-install/60-state.log、capture/lab/G-dataplane/01-switch-in-place/11-timing.txt、capture/lab/A-quickstart/02-steps.tsv、capture/lab/A-quickstart/20-deploy-ate-system.FAILED-no-buildx.log、capture/lab/A-quickstart/21-install-buildx.log、capture/lab/A-quickstart/22-deploy-ate-system-retry.log、capture/lab/A-quickstart/30-deploy-counter.log、capture/lab/A-quickstart/60-state.log、capture/lab/M-mac-arm64/02-steps.tsv、capture/lab/M-mac-arm64/20-deploy-ate-system.log、capture/lab/M-mac-arm64/60-state.log、capture/lab/_scripts/a1-provision.sh、capture/lab/_scripts/a2-quickstart.sh、capture/lab/_scripts/a3-retry.sh、capture/lab/_scripts/g2-install-envoy.sh、capture/lab/_scripts/g6-switch-agw.sh、capture/lab/_scripts/m2-install.sh；以及 v1.0.0 下的 docs/get-started/quickstart.md、cmd/ate-setup/README.md、cmd/ate-setup/commands.md、hack/create-kind-cluster.sh 与 go.mod。
