# 标志与预览特性

> 真正会改变 Actor 行为的标志并不多：`atelet` 上的两个快照计时器、路由器上的停靠预算，以及安装器中的数据面与镜像选项。

下表列出 v1.0.0 代码中的字面标志名与默认值。若实测记录到了实际启动参数，表中也会注明我们安装时的取值。各组件还有更多未列出的标志；本表聚焦于本手册使用到或会产生可观测行为差异的参数。

## 安装程序 ate-setup {#s-ref-flags-and-gates-the-installer-ate-setup}

`ate-setup` 读取配置的优先级依次为：命令行标志、配置文件、环境变量，最后是默认值。

| 标志 | 默认值 | 作用 | 章节 |
|---|---|---|---|
| `--image-repo`, `--image-tag` | 无 | 安装已发布的镜像。若未指定，安装器会从源码目录编译全部镜像。这两个标志必须成对出现。 | [2.1](#s-install-with-ate-setup) |
| `--kind` | `false`（环境变量 `ATE_INSTALL_KIND`） | 启用 kind 覆盖配置：内置 Postgres、rustfs 与本地镜像仓库。 | [2.1](#s-install-with-ate-setup) |
| `--namespace` | `ate-system` | 控制面所在命名空间。 | [2.4](#s-what-the-install-created) |
| `--credential-provider` | 无，必填 | JSON 对象。`{"name":"k8s.io"}` 安装读取 Kubernetes Secret 的提供方；`{"enabled":false}` 关闭凭据注入。 | [6.5](#s-credential-injection) |
| `--ingress-allowed-spiffe-ids` | 无 | 路由器允许接入的客户端身份列表。未配置时任何客户端都无法访问 Actor。 | [5.1](#s-client-authentication) |
| `--atenet-dataplane` | `envoy` | 可选 `envoy` 或 `agentgateway`。在运行中的集群上用另一个值重跑即可切换数据面。 | [6.6](#s-the-dataplane-choice) |
| `--sandbox-classes` | `gvisor,microvm` | 准备就绪的沙箱类，kind 环境下默认值相同。 | [4.2](#s-sandbox-classes) |
| `--preview` | 空 | 为所有组件开启的预览特性列表。 | 本页 |
| `--cluster-size` | `size0` | `size10` 假定你自行提供高配 PostgreSQL 节点，它会让内置 Postgres 请求 80 CPU 与 140 GiB 内存并调整数据库参数，但不会自动创建或预留节点。切勿在 kind 或小型集群中使用。 | [8.1](#s-postgres-and-the-object-store) |
| `--rollout-timeout` | `60s` | 安装器等待每个工作负载就绪的超时时间。 | [2.1](#s-install-with-ate-setup) |
| `--cordon-system-infra-components` | 关闭 | 禁止系统组件调度到 Worker 节点上。搭配 `size10` 时可将 Postgres 独占隔离在专属节点上。 | [8.4](#s-upgrade-and-stale-advice) |
| `--ateapi-log-level` | 无：沿用已安装级别，否则为 `info` | `ate-api-server` 的日志级别。 | - |
| `--snapshot-location` | 无。kind 配置文件设为 `gs://ate-snapshots/`。 | `ate-api-server` 的 `--snapshot-location`。除非开启 `PerTemplateSnapshotLocation`，否则必填。 | [3.4](#s-snapshot-fidelity-and-where-a-snapshot-lives) |
| `--actor-jwt-issuer` | `https://idp.<namespace>.svc` | 每个 Actor JWT 中的签发者（issuer）。 | [5.3](#s-actor-jwts) |
| `--actor-jwt-algorithm` | `ES256` | 新 Actor JWT 密钥的签名算法：`ES256` 或 `RS256`。 | [5.3](#s-actor-jwts) |
| `--ateapi-authz-bootstrap-owners` | `system:serviceaccount:<namespace>:ate-client` | `ate-api-server` 的 `--authz-bootstrap-owners` 参数。 | [5.2](#s-access-policies) |
| `--e2e-tuning` | `false` | 将 `atelet` 计时器缩短为上传延迟 2 s、卸载延迟 30 s，专用于端到端测试。 | [3.4](#s-snapshot-fidelity-and-where-a-snapshot-lives) |
| `--setup-csi` | `none` | 额外安装 CSI 驱动：`nfs`、`hostpath` 或 `both`。 | - |
| `--record-dir` | 当前用户的缓存目录 | 安装器写入每次安装记录的目录。 | [2.4](#s-what-the-install-created) |

`--credential-provider` 的帮助文本称凭据提供方依赖 Envoy，但在我们的实测中，安装器同样允许与 agentgateway 搭配使用 `{"name":"k8s.io"}`，且凭据注入正常生效。

## atelet：快照何时持久化 {#s-ref-flags-and-gates-atelet-when-a-snapshot-becomes-durable}

| 标志 | 默认值 | 作用 |
|---|---|---|
| `--snapshot-upload-delay` | `5m` | 异步挂起后，快照在节点上等待多久才开始上传。 |
| `--snapshot-detach-delay` | `30m` | 已挂起 Actor 保持绑定在原节点并保留节点副本的时长，不得短于上传延迟。 |
| `--snapshot-upload-timeout` | `2m` | 单次上传尝试的基础超时（未计入按体积加宽的余量）。连续失败时每次翻倍，最高为初始值的 8 倍。 |
| `--snapshot-upload-est-throughput-mib` | `100` | 按体积计算余量的估算吞吐率（MiB/s），在基础超时之上追加对应传输时间。 |
| `--snapshot-upload-workers` | `2` | 单节点上允许并发执行的上传任务数。 |
| `--snapshot-detach-workers` | `2` | 单节点上允许并发执行的卸载任务数。 |
| `--snapshot-report-workers` | `1` | 同时向 `ate-api-server` 上报快照状态的工作协程数。 |
| `--snapshot-report-give-up-after` | `10m` | `atelet` 重试失败的状态上报的最长时间。 |
| `--snapshot-cache-min-age` | `10m` | 缓存时间短于该值的快照文件不会被清理。 |
| `--snapshot-cache-fetch-timeout` | `10m` | 下载单个缓存快照文件的超时上限；若下载卡住，恢复操作也会等待这么久。 |
| `--actor-stats-poll-interval` | `1m` | `atelet` 采样 Actor 资源占用的周期。 |
| `--drain-delay` | `0` | 收到 `SIGTERM` 后 `atelet` 继续接收新调用的时间窗口。 |
| `--drain-timeout` | `5m` | 停止时 `atelet` 等待存量任务结束的超时。 |
| `--log-level` | `info` | 我们从源码安装时的实际运行级别为 `debug`。 |

```listing
title: 我们安装环境下的 atelet 默认计时器参数
source: capture/lab/D-durability/00-atelet-args.txt
lang: text
note: 完整文件。参数中未包含计时器标志，因此默认 5 分钟与 30 分钟生效。
---
atelet --localhost-registry-replacement=kind-registry:5000 --grpc-server-cred-bundle=/run/podidentity.podcert.ate.dev/credential-bundle.pem --client-ca-certs=/run/podidentity.podcert.ate.dev/trust-bundle.pem --log-level=debug --preview=
```

在其中一项实验中，我们调短了两个计时器，以便在几秒内复现从存储桶恢复的场景，[第 3.3 节](#s-suspendactor-and-resumeactor)使用了该实验数据。

```listing
title: 调短计时器后的 atelet 参数
source: capture/lab/C-resume-vs-size/31-atelet-args-patched.txt
lang: text
note: 文件唯一一行的末尾部分，前面四个标志与上方相同。
---
… --log-level=debug --preview= --snapshot-upload-delay=3s --snapshot-detach-delay=10s
```

调短计时器会更快将快照推入存储桶；卸载延迟结束后再恢复就需要从存储桶拉取（速度更慢），而在此之前仍会使用节点上的本地副本。切勿将 3 s 这样的配置直接复制到面向用户的生产集群。

## 路由器：请求停靠与端口 {#s-ref-flags-and-gates-the-router-parking-and-ports}

| 标志 | 默认值 | 作用 |
|---|---|---|
| `--parked-request-budget` | `5s` | 当暂无可用 Worker 时，路由器替请求等待的最长时间。 |
| `--parked-request-max` | `1024` | 路由器同时保留在队列中的最大停靠请求数；`0` 表示关闭停靠。 |
| `--parked-request-retry-interval` | `100ms` | 停靠请求两次重试之间的初始等待间隔。 |
| `--parked-request-retry-factor` | `1.1` | 每次重试等待时间的退避倍率。 |
| `--parked-request-retry-jitter` | `0.1` | 每次等待时间中的随机抖动比例（0 到 1）。 |
| `--extproc-max-requests` | `0` | Envoy 连接路由器进程允许的并发请求上限；`0` 表示取 `--parked-request-max` 的两倍且不少于 1024。 |
| `--drain-delay` | `13s` | 收到 `SIGTERM` 后路由器先继续服务多久再开始排空。 |
| `--drain-timeout` | `0` | 排空阶段的超时上限；`0` 表示停靠预算加 10 s 再加 5 s 余量（默认即 20 s）。显式设定值不得小于停靠预算，已停靠的请求会在此窗口内处理完毕。 |
| `--route-timeout` | `5m` | 单个完整请求的超时上限。 |
| `--ingress-allowed-spiffe-ids` | 无 | 由安装器标志设定的客户端身份白名单。 |
| `--port-https` | `8443` | 接收带 `ate-target-actor` 请求头的 HTTPS 监听端口。 |
| `--port-connect-tls` | `8444` | 接收 `CONNECT` 隧道的监听端口，供 `kubectl ate proxy` 使用。 |
| `--upstream-connect` | `true` | 路由器通过 `CONNECT` 协议连接 Worker。 |
| `--egress-policy-cache-ttl` | `10s` | 出站网关缓存已读取策略的时长。 |

```listing
title: 我们安装环境下的路由器启动参数
source: capture/lab/I-capacity/17-router-args.txt
lang: text
note: 第一行的部分片段。未显式传入停靠标志，因此默认 5 秒预算生效。
---
atenet-router router --mode=ingress --namespace=ate-system … --port-https=8443 … --port-connect-tls=8444 … --drain-delay=13s --ingress-allowed-spiffe-ids=spiffe://cluster.local/ns/ate-system/sa/atenet-client --preview=
```

在实测中每次返回 `no worker has room` 均耗时 5.05 至 5.16 s，这正是 5 秒停靠预算加上单次请求往返耗时。[第 4.4 节](#s-request-parking)解释了具体机制。

## ate-api-server 与 ate-controller {#s-ref-flags-and-gates-ate-api-server-and-ate-controller}

| 组件 | 标志 | 默认值 | 作用 |
|---|---|---|---|
| `ate-api-server` | `--snapshot-location` | 无。除非开启 `PerTemplateSnapshotLocation`，否则必填。 | 持久快照的存储地址前缀，例如 `gs://ate-snapshots/`。未配置且未开启该特性时服务无法启动。 |
| `ate-api-server` | `--postgres-schema` | `substrate` | 存放所有数据表的数据库 schema。 |
| `ate-api-server` | `--postgres-pool-max-conns` | `0` | 读写连接池大小（鉴权器共用该池）。`0` 表示沿用连接串或驱动默认值；owner、watch 与 readiness 连接池不受此限制。 |
| `ate-api-server` | `--template-resync-interval` | `20s` | 协调器检查模板及其黄金快照的周期。 |
| `ate-api-server` | `--authz-bootstrap-owners` | 无，至少配置一个。`ate-setup` 设为 `ate-client`。 | 只要列表中包含某身份，无论存储的全局访问策略如何配置，该身份始终拥有全局 owner 权限。 |
| `ate-api-server` | `--actor-jwt-issuer` | 无，必填。`ate-setup` 设为 `https://idp.ate-system.svc`。 | 每个 Actor JWT 的签发者，必须是无查询参数且无片段的 `https` 地址。 |
| `ate-api-server` | `--drain-delay`, `--drain-timeout` | `13s`, `15s` | 副本停止前的等待窗口与停止过程中的排空超时。 |
| `ate-controller` | `--dns-egress-policy` | 空 | 安装清单默认设为 `enforce-in-atunnel`，使 DNS 中继强制执行出站策略。 |
| `ate-controller` | `--worker-sync-concurrency` | `2` | 控制器同时向 API 注册 Worker 记录的并发数。 |

代码中还有两项硬编码且无命令行标志的限制：Worker 在收到 `SIGTERM` 后会给其上的 Actor 保留 30 分钟宽限；`ate-api-server` 会在 10 分钟后强制结束任何调用。

## 预览特性 {#s-ref-flags-and-gates-preview-features}

预览特性默认关闭，必须同时打开两个开关才能生效。

1. 服务端开关：每个组件均接收 `--preview` 参数，可传入特性名称列表或 `ALL`。安装器的同名标志会将其统一传给全部组件。
2. 客户端开关：请求必须携带 `Ate-Preview-Allowed: true` 请求头，`kubectl ate --preview` 会自动附加该请求头。

| 名称 | 允许使用的字段 | 默认状态 |
|---|---|---|
| `ExternalVolumes` | 模板中的 `volumes[].external`（配合 CSIDriverConfig） | 关闭 |
| `GoldenEgressPolicy` | 模板中的 `goldenEgressPolicy` | 关闭 |
| `PerTemplateSnapshotLocation` | 模板中的 `snapshotConfig.storageLocation` | 关闭 |

官方文档称，特性开启期间创建的对象在特性关闭后仍可继续使用 {{docs}}。这仅适用于校验层面，即服务端不会重新校验未修改的字段；但源码中存在两处文档未提及的运行时影响 {{code}}。

| 被关闭的特性 | 对已使用该特性的对象有何影响 |
|---|---|
| `ExternalVolumes` | 恢复带有外部卷的 Actor 会失败，报错 `external volumes are not supported unless the ExternalVolumes preview gate is enabled`。 |
| `PerTemplateSnapshotLocation` | 服务端会忽略模板中的 `snapshotConfig.storageLocation`，新快照统一写入 `--snapshot-location`。 |
| `GoldenEgressPolicy` | 源码中未发现运行时检查。 |

我们未实测上述两种关闭后的情形。稳妥起见，请先清理使用该特性的对象再关闭开关。

我们在 x86 服务器虚拟机上实测过一次两个开关的四种组合，测试命令为带 `goldenEgressPolicy` 字段的 `kubectl ate create actor-template`。

| `ate-api-server` 的 `--preview` | `kubectl ate` 的 `--preview` | 结果 |
|---|---|---|
| 空 | 未传入 | `Error: failed to create actor template: rpc error: code = InvalidArgument desc = actor_template.golden_egress_policy: Forbidden` |
| 空 | 已传入 | 相同错误 |
| `GoldenEgressPolicy` | 未传入 | 相同错误 |
| `GoldenEgressPolicy` | 已传入 | 创建成功，30 s 内生成黄金标签 |

报错只点名字段而不提及特性名称。后续用 `kubectl ate get` 读取该模板无需客户端标志。在该实验中只有 `ate-api-server` 打开了服务端开关，实验结束后我们即还原了参数；其余全部实验记录的启动参数均为 `--preview=`（空值），因此所有其他实验均在关闭全部三个预览特性的条件下完成。

## 集群必须具备的 Kubernetes 特性 {#s-ref-flags-and-gates-kubernetes-features-that-the-cluster-must-have}

Substrate 依赖 Kubernetes Pod 证书机制签发内部证书。kind 集群初始化脚本专门启用了三项 Kubernetes 特性门控与一个 API 组。

| 名称 | 类型 |
|---|---|
| `ClusterTrustBundle` | Kubernetes 特性门控 |
| `ClusterTrustBundleProjection` | Kubernetes 特性门控 |
| `PodCertificateRequest` | Kubernetes 特性门控 |
| `certificates.k8s.io/v1beta1` | API 组与版本 |

缺少上述特性的集群无法启动 Substrate 组件。我们在所有实验中均运行 Kubernetes 1.37.0。

Sources: v1.0.0 标签处的 cmd/ate-setup/commands.md 与 docs/guides/operator-install.md（安装器设置）、cmd/atelet/main.go、cmd/atelet/snapshotcache.go 与 cmd/atelet/internal/snapshottracker/background.go（atelet 标志与计时器默认值）、cmd/atenet/internal/router/cmd.go、cmd/atenet/internal/router/ingress/parking.go、cmd/atenet/internal/router/xds.go 与 cmd/atenet/internal/router/egress/policycache.go（路由器标志与默认值）、cmd/atenet/internal/router/config.go（排空超时）、cmd/ateapi/main.go、cmd/ateapi/internal/controlapi/workflow_resume.go 与 snapshot_helpers.go（预览特性的运行时检查）、cmd/ate-setup/internal/config/setting.go 与 load.go、cmd/ate-setup/internal/cmd/deploy.go、cmd/ate-setup/internal/steps/postgres.go 与 microvm.go、manifests/ate-install/components/e2e/kustomization.yaml、cmd/atelet/internal/snapshottracker/report.go、cmd/atecontroller/、internal/preview/preview.go、docs/dev/preview-gates.md 与 hack/create-kind-cluster.sh；capture/lab/D-durability/00-atelet-args.txt, capture/lab/C-resume-vs-size/31-atelet-args-patched.txt, capture/lab/I-capacity/17-router-args.txt, capture/lab/G-dataplane/00-install/steps.tsv, capture/lab/F-egress/agentgateway/20-results.txt, capture/lab/V-validation/10-preview-feature/10-preview.tsv, capture/lab/V-validation/10-preview-feature/tmpl-gep.yaml, capture/lab/V-validation/10-preview-feature/11-patch-on.log。
