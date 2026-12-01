# API 方法

> Substrate v1.0.0 API 由两个包含 50 个方法的 gRPC 服务，以及四个可由第三方实现的插件服务组成。

`ate-api-server` 在 `ate-system` 命名空间下名为 `api` 的 Service 中通过同一个 443 端口提供这两项服务。Proto 包名为 `substrate.ateapi.v1`，因此方法的完整路径形如 `/substrate.ateapi.v1.Control/GetActor`。对应的 Go 包为 `go.ate.dev/substrate/api/ateapi/v1`。客户端按[第 5.1 节](#s-client-authentication)所述方式完成认证，而每个 `Control` 方法都会依据[第 5.2 节](#s-access-policies)中的访问策略进行鉴权。

下表列出了每个方法在 v1.0.0 中的作用以及对应的 `kubectl ate` 子命令，短横线表示 CLI 暂未提供对应命令。我们的实验调用了全部 Actor 方法、出站策略方法，以及模板、atespace 和 Worker 的创建、查询与列举方法。`UpdateActor` 在[第 3.1 节](#s-actortemplate-and-the-golden-snapshot)的模板迁移实验中运行过；在[第 5.2 节](#s-access-policies)中，我们也创建、替换并删除了 atespace 访问策略，并读取了全局访问策略。

我们在[第 3.4 节](#s-snapshot-fidelity-and-where-a-snapshot-lives)创建了三个标签、据此启动了三个 Actor 并删除了标签，但未修改过标签的作用域（scope）。

## Control：Actor 操作 {#s-ref-api-methods-control-actors}

| 方法 | 作用 | `kubectl ate` |
|---|---|---|
| `CreateActor` | 根据模板或标签创建 Actor，新建 Actor 初始处于 `ACTOR_STATE_SUSPENDED`。 | `create actor` |
| `GetActor` | 返回单个 Actor 及其状态和快照列表。 | `get actor <name>` |
| `ListActors` | 列举某个或全部 atespace 中的 Actor。 | `get actor` |
| `UpdateActor` | 修改 Actor 绑定的模板或 Worker 选择器，需要提供 `uid` 与 `version`。 | `update actor` |
| `SuspendActor` | 将运行中的 Actor 检查点保存为新快照。若 Actor 已挂起则原样返回。`options.mode` 默认为异步。 | `suspend actor` |
| `ResumeActor` | 从最新快照恢复已挂起的 Actor。若 Actor 已在运行则原样返回且 `resumed=false`。路由器对每次请求都会调用它并依赖这一返回行为。 | `resume actor` |
| `RevertActor` | 将 Actor 退回至其持久快照对应的 `ACTOR_STATE_SUSPENDED` 状态。接受崩溃中、运行中以及持有节点本地快照的已挂起 Actor，也接受已处于 `ACTOR_STATE_REVERTING` 的 Actor 以供重试。在我们的实验中，仅当 Actor 所在节点恢复在线后该重试才成功。回退操作会调用所分配节点上的 `atelet`；只有当已挂起 Actor 的最新快照本就已持久化时，才无需 `atelet` 即可直接完成 {{code}}。 | `revert actor` |
| `DeleteActor` | 停止工作负载、释放 Worker 并移除记录，接受任何状态。 | `delete actor` |
| `MintActorJwt` | 签发声明 Actor 身份的令牌，仅允许出站网关调用。 | - |

## Control：出站策略操作 {#s-ref-api-methods-control-egress-policies}

每个出站策略隶属于一个 Actor，[第 6.2 节](#s-egresspolicy-and-default-deny)解释了其规则语法。

| 方法 | 作用 | `kubectl ate` |
|---|---|---|
| `CreateActorEgressPolicy` | 为 Actor 创建出站策略。 | `create egress-policy <actor> -f` |
| `GetActorEgressPolicy` | 返回指定 Actor 的出站策略。 | `get egress-policy <actor>` |
| `UpdateActorEgressPolicy` | 替换出站策略，需要提供 `metadata.uid` 与 `metadata.version`。 | `update egress-policy <actor> -f` |
| `DeleteActorEgressPolicy` | 删除出站策略，使 Actor 恢复默认拒绝状态。 | `delete egress-policy <actor>` |

## Control：模板、标签与 Atespace 操作 {#s-ref-api-methods-control-templates-tags-and-atespaces}

| 方法 | 作用 | `kubectl ate` |
|---|---|---|
| `CreateActorTemplate` | 创建模板，随后由协调器为其构建黄金快照。 | `create actor-template -f` |
| `GetActorTemplate` | 返回单个模板及其黄金快照状态。 | `get actor-template <name>` |
| `ListActorTemplates` | 列举模板。 | `get actor-template` |
| `DeleteActorTemplate` | 删除模板及其黄金 Actor 和黄金标签。 | `delete actor-template` |
| `CreateTag` | 为已挂起 Actor 的持久快照复制一份并命名；若快照尚未上传则会先触发上传。 | `create tag --actor` |
| `GetTag` | 返回单个标签。 | `get tag <name>` |
| `ListTags` | 列举标签。 | `get tag` |
| `UpdateTag` | 在 `atespace` 与 `published` 之间切换标签作用域。 | `update tag --scope` |
| `DeleteTag` | 删除标签及其快照。此前从该标签启动的 Actor 此后将无法恢复。它也允许删除模板的黄金标签，随后针对该模板执行 `create actor` 会报错 `Tag not found`。 | `delete tag` |
| `CreateAtespace` | 创建 atespace。 | `create atespace` |
| `GetAtespace` | 返回单个 atespace。 | `get atespace <name>` |
| `ListAtespaces` | 列举 atespace。 | `get atespace` |
| `DeleteAtespace` | 删除空的 atespace；若其中仍存在 Actor 或标签则会失败。 | `delete atespace` |

## Control：Worker 操作 {#s-ref-api-methods-control-workers}

下列方法中大多数由 `ate-controller` 和 `atelet` 调用，运维人员通常只读取 Worker 而不直接修改它们。

| 方法 | 作用 | `kubectl ate` |
|---|---|---|
| `ListWorkers` | 列举 Worker 及其容量与已预留资源。 | `get worker`, `top worker` |
| `GetWorker` | 返回单个 Worker。 | `get worker <name>` |
| `ListWorkerActorAssignments` | 列举某个 Worker 上承载的所有 Actor。 | - |
| `CreateWorker` | 当 Worker Pod 获得 IP 地址时进行注册，初始状态为不可用。 | - |
| `UpdateWorker` | 更新控制器观测到的池状态。 | - |
| `DeleteWorker` | 移除 Worker 记录。 | - |
| `DrainWorker` | 将 Worker 标记为正在排空（draining），调度器不再向其放置新 Actor，该操作不可逆。 | - |
| `MarkWorkerAvailable` | 将不可用 Worker 切换为活跃状态。 | - |
| `MarkWorkerUnavailable` | 将活跃 Worker 切换为不可用（例如其 Pod 尚未就绪时）。 | - |

## Control：访问策略操作 {#s-ref-api-methods-control-access-policies}

| 方法 | 作用 | `kubectl ate` |
|---|---|---|
| `GetGlobalAccessPolicy` | 返回整个安装实例唯一的全局访问策略。 | `get access-policy --global` |
| `CreateGlobalAccessPolicy` | 创建全局访问策略，安装时指定的引导所有者始终有权执行此操作。 | `create access-policy --global -f` |
| `UpdateGlobalAccessPolicy` | 替换全局访问策略。空绑定会移除除安装引导所有者之外的所有授权。 | `update access-policy --global -f` |
| `GetAtespaceAccessPolicy` | 返回单个 atespace 的访问策略。 | `get access-policy -a` |
| `CreateAtespaceAccessPolicy` | 创建 atespace 访问策略。 | `create access-policy -a -f` |
| `UpdateAtespaceAccessPolicy` | 替换 atespace 访问策略。 | `update access-policy -a -f` |
| `DeleteAtespaceAccessPolicy` | 删除 atespace 访问策略。 | `delete access-policy -a` |

全局访问策略没有删除方法。

## WorkerService：仅供 atelet 调用 {#s-ref-api-methods-workerservice-for-atelet-only}

每个节点上的 `atelet` 会调用以下八个方法，你的客户端程序绝不会调用它们，但它们有助于理解日志和状态变化。

| 方法 | 作用 |
|---|---|
| `AcquireWorkerEpoch` | 在 Worker 进程启动时为其分配新的纪元编号（epoch）。 |
| `RegisterWorker` | 记录 Worker 进程正以该纪元运行，旧纪元的 Actor 均转为崩溃状态。 |
| `SetWorkerSandboxRuntimes` | 上报该 Worker 能够运行与恢复哪些沙箱类及版本。 |
| `MintWorkerActorCertificate` | 为代表特定 Actor 执行操作的 Worker 签发证书。其 SPIFFE 路径以 `worker-for-actor` 开头，并非 Actor 自身的身份。 |
| `MintWorkerActorJwt` | 为代表特定 Actor 执行操作的 Worker 签发令牌。其 subject 为 `worker-for-actor/<atespace>/<name>`，代表的是 Worker。 |
| `RequestActorSuspend` | 代表 Worker 请求控制面挂起某个 Actor。`atelet` 会转发来自 Worker 侧客户端库的调用，但 v1.0.0 中没有任何二进制文件导入该库，因此不会有组件主动触发它。 |
| `ReportActorSnapshotState` | 上报待处理快照已上传至存储桶，或报告该 Actor 已离开节点。 |
| `ReportActorCrashed` | 上报沙箱已死亡，使 Actor 从运行中转为崩溃状态。 |

## 插件服务 {#s-ref-api-methods-plugin-services}

Substrate 通过 gRPC 调用这些插件服务。代码仓库中为每项服务提供了一套默认实现，第三方也可自行提供实现。

| 服务 | 方法 | 调用方 | 用途 |
|---|---|---|---|
| `NodeProvider` | `FetchSnapshot`, `UploadSnapshot` | `atelet` | 在节点与存储桶之间传输快照文件 |
| `ControlProvider` | `CleanupSnapshot`, `CopySnapshot` | `ate-api-server` | 删除快照，或为标签复制快照 |
| `AssetProvider` | `FetchAsset` | `atelet` | 下载沙箱运行时文件 |
| `CredentialProvider` | `FetchSecret` | 出站网关 | 返回用于替换请求头的密钥，如[第 6.5 节](#s-credential-injection)所示 |

## 所有方法遵循的通用约定 {#s-ref-api-methods-conventions-that-every-method-shares}

- **命名：** 多数对象通过 atespace 与名称联合寻址；Worker 与 atespace 本身只有名称。
- **前置条件：** 每个对象都带有 `metadata.uid` 和 `metadata.version`。使用旧版本号执行更新或带条件删除时会以 `ABORTED` 失败。
- **状态不匹配：** 在不支持当前状态的生命周期阶段发起调用会以 `FAILED_PRECONDITION` 失败；我们实测记录过恢复已崩溃 Actor 时的该类报错。
- **列表分页：** 列举方法均接收 `page_size` 与 `page_token` 参数。
- **超时限制：** 服务端会在 10 分钟后终止任何未完成的调用。
- **预览字段：** 属于预览特性的字段会被拒绝，除非服务端开启该特性且客户端携带 `Ate-Preview-Allowed: true` 请求头。

Sources: capture/lab/P-node-loss/86-tags.txt, capture/lab/P-node-loss/74-second-revert.tsv, capture/lab/P-node-loss/96-golden-tag-deleted.txt, v1.0.0 标签处的 api/ateapi/v1/ateapi.proto（Control 与 WorkerService 服务及请求消息）、api/objectstore/v1/objectstore.proto、api/credprovider/v1/credprovider.proto、cmd/ateapi/main.go（端口与超时限制）、cmd/kubectl-ate/internal/cmd/（各方法对应命令）与 docs/dev/preview-gates.md；capture/lab/B-lifecycle/20-trace-ops.tsv、capture/lab/F-egress/envoy/20-results.txt、capture/lab/A-quickstart/60-state.log、capture/lab/K-kagent/session1/（实测调用过的方法）。
