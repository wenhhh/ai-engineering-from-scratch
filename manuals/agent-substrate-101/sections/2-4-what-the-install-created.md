# 安装究竟创建了什么

> 系统安装过程在三个命名空间中创建了 15 个运行中的 Pod 以及三个自定义资源，并将所有 atespace、模板、Actor 和 Worker 写入 Postgres——而在 Postgres 里 `kubectl` 看不到它们。

安装顺利结束没有报错，`kubectl get pods -A` 此时打印出了一整页并非由你命名的资源。下周某条报错信息里就会出现其中之一。你想搞清楚每个 Pod 负责什么、哪些组件有第二个副本，以及你的 Actor 究竟存放在哪里。

学完本节后，你可以说出安装所创建的每个 Pod 的职责，也能分辨哪些对象存储在 etcd 中、哪些存储在 Postgres 中，以及哪些 Pod 以单副本运行。

## 这些 Pod {#s-what-the-install-created-the-pods}

以下是我们从源码安装后 `ate-system` 命名空间的状态。从发布镜像安装也会创建完全相同的 Pod。

```listing
title: ate-system 中的 Pod 列表
source: capture/lab/A-quickstart/60-state.log
lang: text
note: 节选自 kubectl get pods -A -o wide 的 12 行输出。省略了每行的 IP 和节点列。
---
NAMESPACE                          NAME                                         READY   STATUS      RESTARTS   AGE …
ate-system                         ate-api-server-696d95dd66-9q7f8              2/2     Running     0          117s …
ate-system                         ate-api-server-696d95dd66-t85dd              2/2     Running     0          117s …
ate-system                         ate-controller-7479ff54f-jrrtc               1/1     Running     0          114s …
ate-system                         ate-idp-server-7c46c85d94-66sf2              1/1     Running     0          116s …
ate-system                         ate-idp-server-7c46c85d94-cfbt4              1/1     Running     0          116s …
ate-system                         atelet-sqzvr                                 2/2     Running     0          113s …
ate-system                         atenet-egress-78f759fcb8-74d4m               3/3     Running     0          76s …
ate-system                         atenet-router-86454b57f5-7vtp5               2/2     Running     0          112s …
ate-system                         k8s-credential-provider-8df9859f8-jcfll      1/1     Running     0          89s …
ate-system                         postgres-0                                   2/2     Running     0          7m13s …
ate-system                         rustfs-54c86945fb-w9pnn                      1/1     Running     0          109s …
ate-system                         rustfs-bucket-init-bvq6z                     0/1     Completed   0          109s …
```

[图 2.4](#fig-2-4) 按命名空间对所有 Pod 进行分组，并按职责为每个组件着色。

```figure
id: fig-2-4
kind: layers
title: kind-control-plane 上安装创建的组件全景
claim: 安装程序将控制面、数据面、节点代理、Postgres 和对象存储部署在同一节点上的同一个命名空间中。
caption: 每个方框代表我们安装结果中的一个工作负载。蓝色为控制面，靛青色为数据面，紫罗兰色为 Worker 与沙箱，青绿色为持久化状态，灰色为 Substrate 之外的组件。数据来自 capture/lab/A-quickstart/60-state.log。
```

每个工作负载各有明确职责：

| 工作负载 | Pod 数量 | 职责 |
|---|---|---|
| `ate-api-server` | 2 | API 服务与调度器。为 `kubectl ate` 和路由器提供服务，并将全部状态保存在 Postgres 中 {{code}} |
| `ate-controller` | 1 | 将每个 WorkerPool 转化为一个由 Worker Pod 组成的 Deployment，并将每个 Worker Pod 注册到 `ate-api-server` {{code}} |
| `ate-idp-server` | 2 | 发布用于校验 Actor JWT 的公钥。[第 5.3 节](#s-actor-jwts)会使用它 |
| `atelet` | 每节点 1 个 | 节点代理。负责拉取镜像、恢复并制作沙箱检查点、在节点本地保留快照并执行上传 {{code}} |
| `atenet-router` | 1 | 入口网关（Ingress）。负责校验客户端证书、向 `ate-api-server` 查询 Actor 位置并转发请求 |
| `atenet-egress` | 1 | 出口网关（Egress）。每个 Actor 发起的每一条出站连接都会经过它 |
| `k8s-credential-provider` | 1 | 读取 Kubernetes Secret 以实现凭据注入 |
| `postgres-0` | 1 | Substrate 的数据库 |
| `rustfs` | 1 | kind 环境下的快照对象存储。云上安装会使用外部存储桶 |
| `rustfs-bucket-init` | 1 个已完成的 Job | 在初始化时创建一次 `ate-snapshots` 存储桶 |

还有一个 Pod 运行在它自己的命名空间中。`podcertificate-controller` 负责签发各 Pod 用于自证身份的证书。它依赖于集群脚本开启的那三项 Kubernetes 预览特性 {{code}}。

## 哪些组件是单副本 {#s-what-the-install-created-what-has-one-replica}

数一下列表中的 Pod 数量。只有 `ate-api-server` 和 `ate-idp-server` 有两个副本，其他所有组件都只有一个。

```figure
id: fig-2-4b
kind: layers
title: ate-system 中的 Pod 视图，每个对象对应一个 Pod
claim: 在 ate-system 中只有 ate-api-server 和 ate-idp-server 运行两个 Pod，其余所有工作负载（包括路由器和 Postgres）均只运行一个。
caption: 置于命名空间底板和节点底座上的每个图形对象代表我们安装结果中的一个 Pod。塔楼代表服务端，带端口的扁平设备代表网关，圆柱体代表 Postgres，桶代表对象存储，虚线轮廓代表已完成的 Job。徽标标明了程序所属的项目。数据来自 capture/lab/A-quickstart/60-state.log。
```

这对其中三个组件尤为关键。发往任意 Actor 的每个请求都要经过 `atenet-router`，且 `ate-api-server` 每次都会查询 Postgres。[第 1.2 节](#s-one-request-from-client-to-actor)展示了这条路径。也就是说，1 个路由器 Pod 和 1 个 Postgres Pod 挡在你所有 Actor 的前面。内置的 Postgres 没有第二个副本，也没有故障转移能力 {{code}}。

对于跑在你自己机器上的 kind 集群而言，这没问题。但如果你的业务要承载真正依赖它的用户，请先阅读[第 8.1 节](#s-postgres-and-the-object-store)，再继续往后部署。那一节介绍了外部数据库，以及 Postgres 宕机会对请求造成什么影响。

## 三个自定义资源 {#s-what-the-install-created-three-custom-resources}

安装程序向 Kubernetes 添加了三个自定义资源：

```listing
title: Agent Substrate 的自定义资源
source: capture/lab/A-quickstart/60-state.log
lang: text
---
NAME                       SCOPE        VERSIONS      CREATED AT
csidriverconfigs.ate.dev   Cluster      v1(storage)   2026-11-12T10:05:33Z
sandboxconfigs.ate.dev     Cluster      v1(storage)   2026-11-12T10:05:33Z
workerpools.ate.dev        Namespaced   v1(storage)   2026-11-12T10:05:33Z
```

**WorkerPool：** 一个命名空间作用域的对象，用于声明某种沙箱类的若干个 Worker Pod。它是你日常唯一需要用普通 `kubectl` 管理的 Substrate 对象。[第 4.1 节](#s-workerpool)会详细介绍它。

`SandboxConfig` 在集群作用域内描述一种沙箱类。安装程序默认创建了两个：`gvisor-default` 和 `microvm` {{docs}}。`CSIDriverConfig` 属于用于卷挂载的预览特性，相关实验计划在下一版补充。

其余所有对象都是 Postgres 中的记录行：atespace、模板、Actor、标签（tag）、Worker、egress 策略和访问策略。因此 `kubectl get` 列不出它们，etcd 备份里没有它们，Kubernetes RBAC 规则也管不到它们。要备份你的 Actor，必须备份 Postgres 和对象存储。默认异步挂起产生的快照大约在 5 分钟后才会到达对象存储，因此在这之前的备份不会包含它。[第 3.4 节](#s-snapshot-fidelity-and-where-a-snapshot-lives)给出了具体的计时数据，[第 3.6 节](#s-atespaces)和[第 5.2 节](#s-access-policies)则分别介绍命名规则与访问控制。

## 示例命名空间 {#s-what-the-install-created-the-demo-namespace}

`deploy demo counter` 创建了 `ate-demo-counter` 命名空间，并在其中创建了名为 `counter` 的 WorkerPool。`ate-controller` 将其展开为三个 Worker Pod。每个 Pod 都运行包含 gVisor 沙箱的 `ateworker-gvisor` 镜像。

示例还创建了两个 `kubectl` 看不到的对象：atespace `ate-demo-counter` 和模板 `counter`。用插件来查看它们：

```bash
kubectl get workerpools -A
kubectl ate get atespaces
kubectl ate get actor-templates -a ate-demo-counter
```

虽然这里的 atespace 与 Kubernetes 命名空间同名，但它们是两个完全不同的对象。atespace 是 Substrate 中的命名概念，没有任何机制将它绑定到某个命名空间。

Worker Pod 也不是普通 Pod。它以 root 身份运行并拥有 `SYS_ADMIN` 和 `NET_ADMIN` 能力，因为它需要在内部启动沙箱 {{docs}}。请只把 WorkerPool 调度到你信任执行这类权限的节点上。[第 4.2 节](#s-sandbox-classes)详细介绍了两种沙箱类。

## 遥测命名空间 {#s-what-the-install-created-the-telemetry-namespace}

kind 配置档还会安装 `otel-system`，包含三个 Pod：一个 OpenTelemetry collector、Prometheus 和 Jaeger {{docs}}。它们不属于 Substrate 本身，而是用来接收它的指标和链路追踪数据。

第一天排障时它们就很有用。在任意 `kubectl ate` 命令后加上 `--trace`，转发 Jaeger 端口，即可打开对应的追踪链路：

```bash
kubectl port-forward -n otel-system svc/jaeger 16686:16686 &
kubectl ate get actor my-counter-1 -a ate-demo-counter --trace
```

## 单机资源开销 {#s-what-the-install-created-what-it-costs-on-one-machine}

**我们实测**过一次在 16 vCPU、23 GB 内存 x86 服务器客户机上从发布镜像安装后的资源占用。Docker 占用了 2.1 GB 镜像空间和 4.8 GB 卷空间；整台客户机连同操作系统和 Go 缓存一共使用了 13 GB 磁盘。

**我们实测**过一次 Apple silicon 笔记本电脑在 Docker Desktop 下的内存占用。刚完成安装且没有任何 Actor 时，kind 节点占用了 2.7 GiB 内存。

安装过程还在集群外留下了两样东西。第一样是第二个容器——本地镜像仓库：

```listing
title: 宿主机上的容器列表
source: capture/lab/A-quickstart/60-state.log
lang: text
---
kind-control-plane kindest/node:v1.37.0
kind-registry registry:3
```

第二样是一个配置文件。`ate-setup` 会把每次安装的参数记录在你用户缓存目录下，每个 kubeconfig 上下文对应一个文件。Linux 上的路径为 `~/.cache/ate-setup/installs/`，macOS 上为 `~/Library/Caches/ate-setup/installs/`，也可用 `--record-dir` 指定其他目录 {{code}}。请保留好这个文件，它能让你日后查清运行中的集群当初是用哪些标志安装的。

```takeaways
- 管理 WorkerPool 使用 kubectl，管理其他所有 Substrate 对象使用 kubectl ate。
- 备份 Postgres 和对象存储，因为 Kubernetes 备份不包含你的 Actor。
- 在默认安装中，将 atenet-router 和 postgres-0 视为单点故障。
- 仅在信任拥有 root 和 SYS_ADMIN 权限的节点上运行 Worker Pod。
- 保留 ate-setup 为你的集群写入的安装配置文件。
```

Sources: 见 capture/lab/summary/install-steps.json、capture/lab/A-quickstart/60-state.log、capture/lab/A-quickstart/22-deploy-ate-system-retry.log、capture/lab/A-quickstart/30-deploy-counter.log、capture/lab/G-dataplane/00-install/60-state.log、capture/lab/G-dataplane/00-install/20-deploy-ate-system-prebuilt.log、capture/lab/G-dataplane/envoy/15-all-images.tsv、capture/lab/M-mac-arm64/60-state.log、capture/lab/B-lifecycle/13-workers.txt；以及 v1.0.0 下的 manifests/ate-install、cmd/atecontroller、cmd/atelet、cmd/ateapi、docs/concepts/architecture.md、docs/reference/api-guide.md、docs/reference/kubectl-ate.md 与 hack/create-kind-cluster.sh。
