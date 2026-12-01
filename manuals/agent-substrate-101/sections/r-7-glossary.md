# 术语表

> 下述每个术语在全手册中均保持统一含义，最后一列标明了详细讲解的章节。

各术语释义源自 Agent Substrate v1.0.0 源码、文档以及我们的实测记录。等宽代码字体标注的是你在命令行输入或输出中直接看到的字面名称。

| 术语 | 本手册中的含义 | 详见章节 |
|---|---|---|
| 访问策略（Access policy） | 一组将角色授予特定身份的绑定规则，作用域可为单个 atespace 或整个安装实例 | [5.2](#s-access-policies) |
| Actor | 具有独立身份与状态的隔离工作负载，Substrate 可将其挂起为快照并在匹配的 Worker 上恢复。只要节点仍保有其最新快照，它就会在该节点恢复 | [1.1](#s-what-substrate-does-and-what-it-leaves-to-you) |
| Actor JWT | 声明单个 Actor 身份的签名令牌，出站网关可将其附加到出站请求上 | [5.3](#s-actor-jwts) |
| `ACTOR_STATE_CRASHED` | 沙箱、所在 Worker 或恢复过程丢失后的 Actor 状态，只有执行回退或删除才能离开此状态 | [3.5](#s-crashed-and-revertactor) |
| ActorTemplate | 描述 Actor 所用容器、资源限制及快照保真度的模板记录 | [3.1](#s-actortemplate-and-the-golden-snapshot) |
| Agent（kagent） | 一个 AgentTemplate 与一个 Harness 的组合，kagent 会将其编译为一个 ActorTemplate | [7.1](#s-kagent-on-substrate) |
| agentgateway | 开源代理软件，Substrate 可将其作为数据面以替代 Envoy | [6.6](#s-the-dataplane-choice) |
| AgentTemplate | kagent 对象，用于存放智能体的模型、提示词与工具定义 | [7.1](#s-kagent-on-substrate) |
| 异步挂起（Asynchronous suspend） | 默认挂起模式：快照写入节点本地后即返回，无需等待上传至存储桶 | [3.3](#s-suspendactor-and-resumeactor) |
| `ate-api-server` | Substrate API 服务器，提供两套 gRPC 服务，也是唯一直接读写 Postgres 的组件 | [1.2](#s-one-request-from-client-to-actor) |
| `ate-controller` | 负责将每个 WorkerPool 转换为 Worker Pod 并注册为 Worker 记录的组件 | [2.4](#s-what-the-install-created) |
| `ate-idp-server` | 负责发布用于校验 Actor JWT 的公钥的组件 | [5.3](#s-actor-jwts) |
| `ate-setup` | Substrate 仓库中自带的安装与卸载程序 | [2.1](#s-install-with-ate-setup) |
| `atelet` | 运行在每个节点上的 Substrate 代理，驱动本节点上的 Worker 并在节点与存储桶间传输快照 | [2.4](#s-what-the-install-created) |
| `atenet-egress` | 出站网关：Actor 发起的所有出站连接都必须经过的数据面 Pod | [6.2](#s-egresspolicy-and-default-deny) |
| `atenet-router` | 路由器：接收外部发往 Actor 的请求并将其转发至 Worker 的数据面 Pod | [6.1](#s-the-router-and-ingress) |
| Atespace | 用于归组 Actor、模板和标签且附带单一访问策略的名称。它是 Substrate 内部记录，与 Kubernetes 命名空间无绑定关系 | [3.6](#s-atespaces) |
| 压载 Actor（Ballast actor） | 我们的测试用 Actor，在内存中持有指定 MiB 数的随机字节并在每次请求时读取每 MiB 中的 1 字节 | [3.3](#s-suspendactor-and-resumeactor) |
| 绑定（Binding） | 访问策略内部将某一角色授予一组身份的规则条目 | [5.2](#s-access-policies) |
| 引导所有者（Bootstrap owner） | 通过服务端标志 `--authz-bootstrap-owners` 指定的主体，始终持有全局所有者角色 | [5.2](#s-access-policies) |
| 存储桶（Bucket） | 存放持久快照的对象存储位置。在我们的实验集群中为 rustfs 上的 `ate-snapshots` | [8.1](#s-postgres-and-the-object-store) |
| 已崩溃（Crashed） | 沙箱或 Worker 丢失、或恢复失败后的 Actor 状态，只有执行回退或删除才能离开此状态 | [3.5](#s-crashed-and-revertactor) |
| 凭据注入（Credential injection） | 出站网关将出站请求中的占位符请求头替换为真实密钥，而 Actor 自身从不持有该密钥 | [6.5](#s-credential-injection) |
| 凭据提供方（Credential provider） | 向出站网关返回真实密钥的插件服务 | [6.5](#s-credential-injection) |
| 数据面（Dataplane） | 路由器与出站网关的统称，基于 Envoy 或 agentgateway 构建 | [6.6](#s-the-dataplane-choice) |
| 默认拒绝（Default deny） | 未配置匹配出站规则时，Actor 无法访问任何主机也无法解析任何域名 | [6.2](#s-egresspolicy-and-default-deny) |
| DNS 中继（DNS relay） | 运行在沙箱网络内部的解析器，仅响应出站策略所放行的域名 | [6.3](#s-the-dns-relay) |
| 持久快照（Durable snapshot） | 文件已成功写入存储桶、存储状态标记为已完成的快照 | [3.4](#s-snapshot-fidelity-and-where-a-snapshot-lives) |
| EgressPolicy | 隶属于单个 Actor 的规则集，规定允许访问的主机、端口以及网关需替换的请求头 | [6.2](#s-egresspolicy-and-default-deny) |
| 纪元（Epoch） | Worker 进程启动时分配的编号；来自同一 Worker 旧纪元的 Actor 会被标记为崩溃 | [API 方法参考](#s-ref-api-methods) |
| 仅文件快照（Files-only snapshot） | 卷级别保真度的快照，仅保留持久目录，恢复时进程重新启动 | [3.4](#s-snapshot-fidelity-and-where-a-snapshot-lives) |
| 首次调用（First call） | 发往新建 Actor 的第一次请求，其中包含从黄金快照恢复的过程 | [3.1](#s-actortemplate-and-the-golden-snapshot) |
| 黄金快照（Golden snapshot） | Substrate 为每个模板启动一个初始 Actor 后拍摄的快照，供此后新建 Actor 从中恢复 | [3.1](#s-actortemplate-and-the-golden-snapshot) |
| 黄金标签（Golden tag） | Substrate 用来存放某个模板黄金快照的标签 | [3.1](#s-actortemplate-and-the-golden-snapshot) |
| gVisor | 在用户态内核中运行 Actor 的沙箱类。API 没有默认沙箱类，每个 WorkerPool 必须明确指定一个；counter 示例池选用 gVisor | [4.2](#s-sandbox-classes) |
| 框架 / 驱动层（Harness） | 负责驱动智能体执行并决定何时挂起对应 Actor 的运行时。在 kagent 中也是指定 WorkerPool 与快照存储位置的对象 | [7.1](#s-kagent-on-substrate) |
| 入站允许列表（Ingress allowlist） | 路由器允许接入的客户端身份列表 | [5.1](#s-client-authentication) |
| 安装器（Installer） | 安装与卸载程序 `ate-setup`，在对应版本标签的源码目录中运行 | [2.1](#s-install-with-ate-setup) |
| 拦截 CA（Interception CA） | 用于签发假证书的证书颁发机构，当命中 `https` 规则时出站网关向 Actor 出示其签发的证书 | [6.4](#s-tls-interception) |
| kagent | 面向 Kubernetes 的开源智能体框架，1.0.0 版自带一套定制分发的 Substrate | [7.1](#s-kagent-on-substrate) |
| `kubectl ate` | 用于操作 Substrate API 的命令行插件 | [2.2](#s-kubectl-ate) |
| 租约（Lease） | Postgres 中的一行锁记录，授予某个工作流修改指定对象的独占权；工作流会定期续约，若停止续约则在 30 秒后过期 | [8.1](#s-postgres-and-the-object-store) |
| microVM | 在轻量级虚拟机中运行 Actor 的沙箱类，要求节点支持 KVM | [4.2](#s-sandbox-classes) |
| 模拟模型（Mock model） | 我们 kagent 集群中用于以固定回复响应模型调用的服务，使模型推理耗时接近于零 | [7.1](#s-kagent-on-substrate) |
| 模型网关（Model gateway） | agentgateway 的一种工作模式，负责将请求路由到模型提供商并施加预算与故障转移，独立于 Substrate 数据面 | [7.2](#s-agentgateway) |
| 节点本地快照（Node-local snapshot） | 保存在节点磁盘上的快照副本。异步挂起后、上传完成前它是唯一副本 | [3.4](#s-snapshot-fidelity-and-where-a-snapshot-lives) |
| 对象存储（Object store） | 存放存储桶的服务：我们实验集群使用 rustfs，官方文档还支持 Google Cloud Storage 与 S3 | [8.1](#s-postgres-and-the-object-store) |
| 停靠请求（Parked request） | 当暂无可用 Worker 时被路由器暂挂并不断重试恢复的请求 | [4.4](#s-request-parking) |
| 停靠预算（Parking budget） | 路由器在无可用 Worker 时替请求等待的最长时限，超时后返回 503，默认 5 s | [4.4](#s-request-parking) |
| 占位符请求头（Placeholder header） | Actor 发送出站请求时携带的非密钥假值请求头，用于指示出站网关将其替换为真实密钥 | [6.5](#s-credential-injection) |
| 放置调度（Placement） | 为待恢复的 Actor 选择目标 Worker 的过程 | [4.3](#s-placement) |
| 插件（Plugin） | 二进制程序 `kubectl-ate`，执行所有以 `kubectl ate` 开头的子命令，由 `kubectl` 调用 | [2.2](#s-kubectl-ate) |
| 预览特性（Preview feature） | 必须同时由服务端 `--preview` 标志与客户端请求头放行才能启用的特性 | [标志参考](#s-ref-flags-and-gates) |
| 主体（Principal） | `ate-api-server` 从凭据中解析出的调用方身份，也是访问策略授予角色的对象 | [5.1](#s-client-authentication) |
| 代理（Proxy） | `kubectl ate proxy actor`：在本地打开监听端口，通过路由器将 TCP 流量转发给某个 Actor | [2.3](#s-your-first-actor-and-the-proxy) |
| 请求停靠（Request parking） | 当暂无可用 Worker 时，路由器暂存请求并周期性重试恢复的机制 | [4.4](#s-request-parking) |
| 恢复（Resume） | 在 Worker 上从最新快照还原 Actor。路由器对每次请求都会触发该操作 | [3.3](#s-suspendactor-and-resumeactor) |
| `ResumeActor` | 将已挂起的 Actor 调度到 Worker 并从其最新快照恢复的 API 调用 | [3.3](#s-suspendactor-and-resumeactor) |
| 回退（Revert） | 将 Actor 退回至最近一次持久快照，并丢弃此后产生的所有变更 | [3.5](#s-crashed-and-revertactor) |
| `RevertActor` | 丢弃 Actor 当前运行状态，将其恢复为基于最近已完成持久快照的已挂起状态的 API 调用 | [3.5](#s-crashed-and-revertactor) |
| 路由请求头（Routing header） | HTTP 请求头 `ate-target-actor`，值为 `<atespace>/<actor>`，告知路由器请求目标 | [6.1](#s-the-router-and-ingress) |
| 沙箱（Sandbox） | Worker 为单个 Actor 启动的隔离运行环境 | [4.2](#s-sandbox-classes) |
| 沙箱类（Sandbox class） | 沙箱的类型：`gvisor` 或 `microvm` | [4.2](#s-sandbox-classes) |
| SandboxConfig | 指定某类沙箱所含运行时版本及其文件地址的 Kubernetes 对象 | [4.2](#s-sandbox-classes) |
| 会话（Session） | 在 kagent 中指一次对话，kagent 将每个会话映射为一个 Actor | [7.1](#s-kagent-on-substrate) |
| 共享身份（Shared identity） | `ate-system` 中的 ServiceAccount `ate-client`，当未显式传入令牌时 `kubectl ate` 默认使用该身份 | [5.1](#s-client-authentication) |
| 快照（Snapshot） | Actor 在某次挂起时刻保存下来的状态 | [3.4](#s-snapshot-fidelity-and-where-a-snapshot-lives) |
| 快照缓存（Snapshot cache） | 节点上用于保存已下载快照文件以供后续恢复复用的目录 | [8.1](#s-postgres-and-the-object-store) |
| 快照保真度（Snapshot fidelity） | 快照保存的数据范围：仅卷目录、附加根文件系统，还是连同进程内存一起保存 | [3.4](#s-snapshot-fidelity-and-where-a-snapshot-lives) |
| SPIFFE ID | 客户端证书中携带的身份标识，例如 `spiffe://cluster.local/ns/ate-system/sa/atenet-client` | [5.1](#s-client-authentication) |
| 常驻端口转发（Standing port-forward） | 预先保持打开的一个 `kubectl port-forward` 进程，避免并发 CLI 调用各自抢占端口 | [7.1](#s-kagent-on-substrate) |
| 挂起（Suspend） | 将运行中的 Actor 写入快照并释放其占用的 Worker | [3.3](#s-suspendactor-and-resumeactor) |
| `SuspendActor` | 对运行中的 Actor 做检查点快照、停止其沙箱并释放 Worker 槽位的 API 调用 | [3.3](#s-suspendactor-and-resumeactor) |
| 同步挂起（Synchronous suspend） | 等待快照上传到存储桶后再返回的挂起模式 | [3.3](#s-suspendactor-and-resumeactor) |
| 标签（Tag） | 为已挂起 Actor 的快照创建的命名副本，新 Actor 可基于它启动 | [3.4](#s-snapshot-fidelity-and-where-a-snapshot-lives), [API 方法参考](#s-ref-api-methods) |
| TLS 拦截（TLS interception） | 出站网关终结 Actor 发起的 TLS 连接并另建连接访问目标主机，从而能够读取并改写请求内容 | [6.4](#s-tls-interception) |
| TLS 透传（TLS pass-through） | 出站网关校验 SNI 服务器名后，不解密直接转发 TLS 连接 | [6.4](#s-tls-interception) |
| 信任包（Trust bundle） | 保存拦截 CA 证书的文件，供 Actor 验证被拦截的连接。仅当模板挂载了 `trustBundle` 类型的 `systemInfo` 卷时沙箱内才会出现该文件，且 Actor 内程序也需配置信任它 | [6.4](#s-tls-interception) |
| 轮次（Turn） | 在 kagent 中指一次用户消息及其回复。kagent 在每轮开始前恢复 Actor，结束后挂起它 | [7.1](#s-kagent-on-substrate) |
| 唤醒探针（Wakeup probe） | 模板中的 HTTP 健康检查，恢复流程需等待该探针成功一次后才将 Actor 记为运行中 | [3.1](#s-actortemplate-and-the-golden-snapshot) |
| 热调用（Warm call） | 发往已处于运行中状态的 Actor 的请求 | [3.3](#s-suspendactor-and-resumeactor) |
| Worker | 已向 API 注册的 WorkerPool Pod，按自身容量上限承载多个 Actor | [4.1](#s-workerpool) |
| Worker 选择器（Worker selector） | 模板或 Actor 上用于筛选可承载它的 WorkerPool 的标签选择器 | [4.3](#s-placement) |
| WorkerPool | 声明一组具有相同镜像与资源规格的 Worker Pod 副本数的 Kubernetes 对象 | [4.1](#s-workerpool) |

Sources: v1.0.0 标签处的 api/ateapi/v1/ateapi.proto、api/infra/k8s/ate/v1/、docs/reference/glossary.md 与 docs/reference/api-guide.md；sections/ 下各文件中的术语定义；capture/lab/C-resume-vs-size/main.go（压载 Actor），capture/lab/K-kagent/agent/（模拟模型）。
