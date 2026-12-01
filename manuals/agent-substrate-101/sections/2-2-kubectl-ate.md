# kubectl ate

> `kubectl ate` 与 `ate-api-server` 通信并读取 Postgres；若不指定 `--token-file`，所有调用方都会以同一个共享身份执行操作。

你在运行着 Agent Substrate 的集群中输入 `kubectl get actors`，Kubernetes 却回答不存在这种资源。Actor 确实存在，只是你问错了服务器。Actor、模板和 Worker 都是 Substrate 数据库中的记录行，由专门的插件负责读取。

学完本节后，你可以安装 `kubectl ate`，并说明每条命令是如何抵达控制面的。你还可以解释它在每次调用时打印的那条警告。

## 安装插件 {#s-kubectl-ate-install-the-plugin}

**插件：** `kubectl-ate` 是一个独立的可执行二进制文件。只要它位于你的 `PATH` 中，对于所有以 `kubectl ate` 开头的命令，`kubectl` 都会调用它。

发布版提供了 Linux 和 macOS 的二进制文件，均支持 amd64 与 arm64 架构，但不提供 Windows 版本 {{docs}}。下载二进制文件及其校验和，完成校验后安装：

```bash
BASE=https://github.com/agent-substrate/substrate/releases/download/v1.0.0
curl -LO $BASE/kubectl-ate-linux-amd64
curl -LO $BASE/kubectl-ate-linux-amd64.sha256
shasum -a 256 -c kubectl-ate-linux-amd64.sha256
mkdir -p ~/.local/bin
install -m 0755 kubectl-ate-linux-amd64 ~/.local/bin/kubectl-ate
```

在配备 Apple silicon 的 Mac 上，对应的文件名为 `kubectl-ate-darwin-arm64`。如果你本地已有对应标签的检出目录和 Go 环境，也可以直接从源码构建该插件：

```bash
go install ./cmd/kubectl-ate
```

`kubectl` 只会在你的 `PATH` 中查找该插件。请确认 `~/.local/bin` 已在其中，若使用 `go install`，则确认 `$(go env GOPATH)/bin` 也在其中。

**我们实测**过一次在 16 vCPU、23 GB 内存的 x86 服务器客户机上构建该插件。在安装完控制面后执行 `go install` 耗时 5 秒，因为 Go 模块此时已缓存在磁盘上。在我们的所有实验运行中，我们始终从该标签源码构建此插件。我们确认了两个发布版文件均存在，但未对下载耗时计时。

继续前请先检查版本：

```bash
kubectl ate --version
```

## 命令如何抵达控制面 {#s-kubectl-ate-how-a-command-reaches-the-control-plane}

`kubectl ate` 不会向 Kubernetes API 查询 Actor。它利用你的 kubeconfig 打开一条通往 `ate-system` 命名空间中 `api` Service 的端口转发（port-forward）。若未传入 `--token-file`，它还会使用 kubeconfig 请求共享 `ate-client` ServiceAccount 的令牌。随后，它通过该端口转发向 `ate-api-server` 发送 gRPC 请求，而 `ate-api-server` 从 Postgres 读取并返回结果 {{code}}。[图 2.2](#fig-2-2) 将这条路径与普通 `kubectl` 命令的路径并列展示。

```figure
id: fig-2-2
kind: flow
title: kubectl ate 与 kubectl 各自的读取来源
claim: kubectl ate 通过 ate-api-server 从 Postgres 读取 atespace、模板、Actor 和 Worker，而 kubectl 仅从 etcd 读取三种自定义资源。
caption: 上方一行对应除 proxy 之外的所有 kubectl ate 命令；下方一行对应普通 kubectl。虚线框表示上方一行默认使用的身份。数据来自 capture/lab/A-quickstart/50-create-actor.log 与 capture/lab/A-quickstart/60-state.log。
```

从图中可以得出两个结论。

首先，每条命令都会自行打开一次端口转发。因此 `kubectl ate` 需要 Kubernetes API server 处于可用状态，且你的账号拥有向 `ate-system` 发起端口转发的权限。当 kube-apiserver 宕机时，命令会按如下方式失败：

```listing
title: kube-apiserver 宕机时执行 kubectl ate 命令的报错
source: capture/lab/E-dependency-loss/16-T3-cli-during.txt
lang: text
---
Error: failed to connect to ate-api-server: getting api service: Get "https://127.0.0.1:44015/api/v1/namespaces/ate-system/services/api": EOF
```

在那次故障期间，Actor 仍然正常处理请求，发生故障的只有 CLI 和 proxy。[第 2.3 节](#s-your-first-actor-and-the-proxy)给出了具体数据。

其次，`--endpoint` 标志会跳过端口转发。运行在集群内部的程序可以传入 `ate-api-server` 的地址直接发起拨号连接。但该 Pod 所在的命名空间必须带有标签 `ate.dev/api-access=true` {{docs}}。我们并未手动设置过该标签，但我们在 kagent 实验中确实观察到了背后的网络规则在起作用：`default` 命名空间中的 Pod 无法访问该 API，而 `kagent` 命名空间中的 Pod 可以。[第 5.1 节](#s-client-authentication)记录了该探测结果。

## 共享身份警告 {#s-kubectl-ate-the-shared-identity-warning}

在我们的记录中，每条命令的输出都以同一行开头：

```listing
title: 未使用令牌文件创建的首个 Actor
source: capture/lab/A-quickstart/50-create-actor.log
lang: text
---
Warning: no --token-file given; acting as the shared identity system:serviceaccount:ate-system:ate-client rather than as yourself. Pass --token-file to act as yourself.
ATESPACE           NAME           TEMPLATE                   STATE                   WORKER POD   WORKER IPS   VERSION   AGE
ate-demo-counter   my-counter-1   ate-demo-counter/counter   ACTOR_STATE_SUSPENDED   <none>                    1         0s
```

**共享身份：** 指 `ate-system` 中的 ServiceAccount `ate-client`。当你不提供令牌时，插件会向 Kubernetes 请求该 ServiceAccount 的令牌并将其发送给 `ate-api-server` {{code}}。

这条警告说得很准确，在多人共用的集群上绝对不能忽视。每个能够向 `ate-system` 发起端口转发的人和脚本，在 Substrate 看来都是同一个调用方。由于只看到同一个名字，访问策略无法将它们区分开。

在你自己机器上的 kind 集群里，使用共享身份没有问题。但在多团队共用的集群上，请为每个调用方分配独立令牌并通过 `--token-file` 传入。[第 5.1 节](#s-client-authentication)说明了应使用哪种令牌，[第 5.2 节](#s-access-policies)则介绍如何限制调用方在 atespace 中的操作权限。

我们的脚本使用 `grep -v '^Warning: no --token-file'` 过滤掉了这一行。在需要解析表格的脚本中可以这样做，但不要为给人看的输出隐藏这条警告。

## 第一天用到的命令 {#s-kubectl-ate-the-commands-of-the-first-day}

每个 Actor 都由其 atespace 和名称共同定位，因此大多数命令都需要用 `-a` 指定一个 atespace。Substrate 不存在默认 atespace {{docs}}。

| 命令 | 作用 |
|---|---|
| `kubectl ate get actors -a ate-demo-counter` | 列出指定 atespace 下的 Actor |
| `kubectl ate get actors -A` | 列出所有 atespace 下的 Actor |
| `kubectl ate get actor my-counter-1 -a ate-demo-counter -o yaml` | 打印单个 Actor 及其快照信息 |
| `kubectl ate create actor my-counter-1 -a ate-demo-counter --template counter` | 根据模板创建一个 Actor |
| `kubectl ate suspend actor my-counter-1 -a ate-demo-counter` | 写入快照并释放 Worker |
| `kubectl ate resume actor my-counter-1 -a ate-demo-counter` | 将 Actor 恢复到某个 Worker 上 |
| `kubectl ate revert actor my-counter-1 -a ate-demo-counter` | 将已崩溃的 Actor 回退到最近一次持久化快照 |
| `kubectl ate logs actor my-counter-1 -a ate-demo-counter` | 打印 Actor 在其 Worker 上的日志 |
| `kubectl ate get workers` | 列出 Worker 及其已用 CPU 和内存 |
| `kubectl ate proxy actor my-counter-1 -a ate-demo-counter` | 将本地端口转发至指定 Actor |

`-o json` 和 `-o yaml` 会打印完整的对象信息。排障时请使用它们，因为表格输出会隐藏快照。以下是新建 Actor 的 JSON 输出：

```listing
title: 新建 Actor 的状态信息
source: capture/lab/B-lifecycle/00-actor-before.json
lang: json
note: 节选自 Actor 对象，省略了元数据和沙箱版本属性。
---
  "status": {
    "lastAssignedGeneration": 1,
    "snapshots": [
      {
…
        "durableSnapshot": {
…
          "state": "SNAPSHOT_STORAGE_STATE_COMPLETED"
        },
        "fidelity": "SNAPSHOT_FIDELITY_MEMORY",
        "generation": 1,
        "owner": "SNAPSHOT_OWNER_TAG",
…
    "state": "ACTOR_STATE_SUSPENDED"
```

这个 Actor 从未运行过，却已经拥有一个快照。它的所有者是一个标签（tag），而该标签属于模板。[第 3.1 节](#s-actortemplate-and-the-golden-snapshot)会解释这个快照，[命令参考](#s-ref-kubectl-ate)列出了所有命令与标志。

## 我们踩过的三个坑 {#s-kubectl-ate-three-mistakes-we-made}

**对 Worker 使用 `-A`。** Worker 属于 Kubernetes 命名空间，而不属于 atespace。适用于 Actor 的标志在 Worker 上会报错：

```listing
title: -A 不是 get worker 支持的标志
source: capture/lab/A-quickstart/60-state.log
lang: text
note: 省略了其余用法帮助文本。
---
Error: unknown flag "-A"
…
  -a, --atespace string        filter worker pods hosting actors in a specific atespace
…
  -n, --namespace string       scope output to a specific Kubernetes namespace
```

不加任何标志运行 `kubectl ate get workers` 即可查看所有 Worker。

**对 Actor 使用 `kubectl get`。** `kubectl get actor` 和 `kubectl get actortemplate` 不会返回任何对象，因为它们不是自定义资源。而 `kubectl get workerpool` 是有效的，因为 WorkerPool 属于自定义资源 {{docs}}。

**沿用旧指南里的标志。** 面向 v0.x 的旧指南在创建 Actor 时使用 `--template-ref`。到了 v1.0.0，该标志已改为 `--template` {{code}}。[第 8.4 节](#s-upgrade-and-stale-advice)列出了其他变更。

```takeaways
- 下载 kubectl-ate 发布版二进制文件并核对校验和，或直接从对应标签源码构建。
- 操作 Actor、模板和 Worker 时使用 kubectl ate，操作 WorkerPool 时使用普通 kubectl。
- 在每条 Actor 命令上都通过 -a 传入 atespace。
- 在任何多人共用的集群上都应传入 --token-file。
- 调试 Actor 时使用 -o yaml，因为表格输出会隐藏快照。
```

Sources: 见 capture/lab/A-quickstart/50-create-actor.log、capture/lab/A-quickstart/60-state.log、capture/lab/A-quickstart/02-steps.tsv、capture/lab/summary/install-steps.json、capture/lab/B-lifecycle/00-actor-before.json、capture/lab/E-dependency-loss/16-T3-cli-during.txt、capture/lab/_scripts/g6-switch-agw.sh、capture/lab/_scripts/m1-crossbuild.sh；以及 v1.0.0 下的 docs/reference/kubectl-ate.md、docs/dev/releasing.md、docs/guides/authentication.md、cmd/kubectl-ate/internal/cmd 与 internal/ateclient/builder.go。
