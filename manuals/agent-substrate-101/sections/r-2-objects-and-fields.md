# 对象与字段

> 有三种类型是描述 Worker 容量的 Kubernetes 对象，其余所有 Substrate 对象均是只能通过 Substrate API 获取的记录。

下述字段名采用 `kubectl ate -o yaml` 输出的小驼峰格式，proto 文件中则对应蛇形命名。标注为“预览”的字段会被拒绝，除非启用相应预览特性，详见[标志参考](#s-ref-flags-and-gates)。

## Kubernetes 对象类型（组 ate.dev/v1） {#s-ref-objects-and-fields-kubernetes-kinds-group-ate-dev-v1}

这三种资源均通过 `kubectl apply` 进行管理。

### WorkerPool（命名空间级） {#s-ref-objects-and-fields-workerpool-namespaced}

| 字段 | 含义 |
|---|---|
| `spec.replicas` | Worker Pod 的副本数，在外部修改前保持固定。 |
| `spec.workerImage` | Worker 镜像，决定 Pod 启动哪种沙箱运行时。 |
| `spec.sandboxClasses[].name` | `gvisor` 或 `microvm`。 |
| `spec.sandboxClasses[].configRef.name` | 指向该沙箱类对应的 SandboxConfig；若省略则使用该类的默认配置。 |
| `metadata.labels` | WorkerPool 对象自身的标签。模板按这些标签筛选池，池中每个 Worker 都会上报这些标签。 |
| `spec.template.labels` | 添加到 Worker Deployment 及其 Pod 上的标签，Substrate 的任何选择器都不读取它们。 |
| `spec.template.resources` | Worker 容器的资源 requests 与 limits，其中的 limits 即成为 Worker 上报的总容量。 |
| `spec.template.nodeSelector`, `tolerations`, `nodeAffinity`, `priorityClassName`, `annotations`, `serviceAccountName` | 原样传递给 Worker Pod。 |
| `status.replicas`, `status.readyReplicas` | 观测到的 Pod 数量。 |
| `status.sandboxClasses[].conditions` | 每个沙箱类的 `Resolved` 状态条件，包含如 `SandboxConfigNotFound` 等原因。 |

```listing
title: 恢复耗时实验中的 WorkerPool 配置
source: capture/lab/C-resume-vs-size/pool.yaml
lang: yaml
note: WorkerPool 资源清单，省略了前面的 Namespace 清单。
---
apiVersion: ate.dev/v1
kind: WorkerPool
metadata:
  name: ballast
  namespace: lab-c
  labels:
    workload: ballast
spec:
  replicas: 2
  workerImage: localhost:5001/ateworker-gvisor@sha256:ad6957f41bccaa8bb5f3eb5b34b7812babb862f1a3187a11578c21a7d799491c
  sandboxClasses:
  - name: gvisor
  template:
    resources:
      limits:
        cpu: "2"
        memory: 3Gi
      requests:
        cpu: 500m
        memory: 3Gi
```

未设置 limits 的 Worker 容器会把整台宿主机节点容量上报为自身容量，[第 4.1 节](#s-workerpool)展示了该案例。

### SandboxConfig（集群级） {#s-ref-objects-and-fields-sandboxconfig-cluster}

| 字段 | 含义 |
|---|---|
| `spec.sandboxClass` | `gvisor` 或 `microvm`。 |
| `spec.defaultVersion` | 新建 Actor 默认启用的运行时版本。 |
| `spec.versions[].name` | 版本名称。 |
| `spec.versions[].state` | `Enabled` 或 `Disabled`。 |
| `spec.versions[].assets` | 按 CPU 架构区分的运行时文件列表，包含 `url` 与 `sha256`。 |

注解 `sandboxconfig.ate.dev/is-class-default` 用于标记某一沙箱类的默认配置。

### CSIDriverConfig（集群级，供预览特性使用） {#s-ref-objects-and-fields-csidriverconfig-cluster-used-by-a-preview-feature}

| 字段 | 含义 |
|---|---|
| `spec.driverName` | CSI 驱动名称。 |
| `spec.controllerEndpoint` | CSI 控制器服务地址。 |
| `spec.nodeSocketOverride` | 节点套接字的替代路径。 |
| `spec.tls.enabled`, `spec.tls.usePodIdentity`, `spec.tls.serverName` | 连接 CSI 控制器时的 TLS 配置。 |

## 所有 API 对象的通用元数据 {#s-ref-objects-and-fields-metadata-of-every-api-object}

| 字段 | 含义 |
|---|---|
| `metadata.atespace` | 所属 atespace。对于 Worker、atespace 自身以及访问策略为空（访问策略请求需在独立字段中指定 atespace）。 |
| `metadata.name` | 对象名称，在所属 atespace 内唯一。 |
| `metadata.uid` | 服务端分配的唯一标识。沿用旧名称创建的新对象会获得新的 uid。 |
| `metadata.version` | 每次写入自增。执行更新时必须提供当前版本号。 |
| `metadata.createTime`, `updateTime`, `deleteTime` | 时间戳。 |

## Actor {#s-ref-objects-and-fields-actor}

| 字段 | 含义 |
|---|---|
| `actorTemplate.atespace`, `actorTemplate.name` | Actor 所使用的模板。 |
| `sourceTag` | Actor 启动时依据的标签（若有）。 |
| `workerSelector.matchLabels` | 进一步收窄模板的 Worker 选择器；WorkerPool 必须同时匹配两个选择器（逻辑与）。修改后在下次恢复时生效。 |
| `status.state` | 七种状态之一，详见[状态参考](#s-ref-states)。 |
| `status.workerAssignment` | 当 Worker 持有该 Actor 时存在，包含：`workerPod`、`workerPool`、`workerNamespace`、`workerPodIps`、`nodeName`、`workerEpoch`、`sandboxRuntime`。 |
| `status.assignedNode` | Actor 运行时所在 Worker 的节点，或挂起后保存本地快照的节点。它会保留至快照卸载（默认 30 分钟，`--snapshot-detach-delay`）或执行回退为止。 |
| `status.snapshots[]` | Actor 的快照列表，字段含义见下表。 |
| `status.lastAssignedGeneration` | 最近一次挂起分配的代数（generation）。执行回退不会降低该值，因此它可能高于最新保留快照的代数。 |
| `status.crash.message`, `status.crash.crashTime` | 当 Actor 进入 `ACTOR_STATE_CRASHED` 时写入，执行回退后清除。 |
| `status.externalVolumes` | 预览字段：Actor 挂载的 CSI 卷。 |

### status.snapshots 中的单条记录 {#s-ref-objects-and-fields-one-entry-of-status-snapshots}

| 字段 | 含义 |
|---|---|
| `uuid` | 快照存储地址的末尾标识。 |
| `generation` | 递增计数器，每次挂起加 1。 |
| `owner` | `SNAPSHOT_OWNER_ACTOR`，若为借用的黄金快照或标签快照则为 `SNAPSHOT_OWNER_TAG`。 |
| `fidelity` | `SNAPSHOT_FIDELITY_VOLUMES`、`SNAPSHOT_FIDELITY_ROOTFS` 或 `SNAPSHOT_FIDELITY_MEMORY`。 |
| `locality` | 持有本地副本的节点名称；节点副本被清理后该字段消失。 |
| `durableSnapshot.state` | 上传完成前为 `SNAPSHOT_STORAGE_STATE_PENDING`，完成后变为 `SNAPSHOT_STORAGE_STATE_COMPLETED`。 |
| `durableSnapshot.object.snapshotUri` | 快照在存储桶中的对象地址。 |
| `sandboxRuntime` | 沙箱类与版本属性：`architecture`、`cpu_features`、`sandbox_bundle_hash`。 |
| `actorTemplateUid` | 拍摄该快照时对应的模板 UID。 |

异步挂起完成后，Actor 的快照列表会包含两条记录：较早的已完成快照与新的待上传快照。[第 3.4 节](#s-snapshot-fidelity-and-where-a-snapshot-lives)追踪了它们的变化过程。

## ActorTemplate {#s-ref-objects-and-fields-actortemplate}

| 字段 | 含义 |
|---|---|
| `workerSelector.matchLabels` | 按 WorkerPool 对象的 `metadata.labels` 匹配 WorkerPool（跨命名空间生效）。 |
| `containers[]` | `name`、`image`、`command`、`args`、`env`、`volumeMounts`、`securityContext.capabilities`、`resources`。 |
| `containers[].wakeupProbe` | `httpGet.path`、`httpGet.port`、`timeoutSeconds`。恢复过程会等待一次探针成功。 |
| `volumes[]` | 包含 `name` 及以下四种来源之一：`durableDir`、`image.reference`、`systemInfo` 或 `external`（预览）。 |
| `volumes[].systemInfo` | 来源为 `actorMetadata.items[]` 或 `trustBundle`。每项包含 `path` 与 `field`（`ACTOR_METADATA_FIELD_NAME`、`ACTOR_METADATA_FIELD_ATESPACE` 或 `ACTOR_METADATA_FIELD_UID`）。 |
| `resources.limits.cpuMillicores`, `resources.limits.memoryBytes` | 必填。Actor 运行期间，Worker 会全额预留这两项资源。 |
| `snapshotConfig.preferredFidelity` | 挂起时期望的最高保真度。实际快照保真度可能更低，因此应读取快照自身的 fidelity 字段。 |
| `snapshotConfig.goldenSnapshotConfig.mode` | `GOLDEN_SNAPSHOT_MODE_ENABLED` 或 `GOLDEN_SNAPSHOT_MODE_DISABLED`。 |
| `snapshotConfig.storageLocation` | 预览字段：为该模板单独指定快照存储位置。 |
| `goldenEgressPolicy.rules` | 预览字段：仅用于构建黄金 Actor 阶段的出站规则。 |
| `status.goldenSnapshotStatus` | `goldenTag`、`snapshotTime`、`errorMessage`。 |

```listing
title: 50 MiB 压载 Actor 的模板清单
source: capture/lab/C-resume-vs-size/tmpl-50.yaml
lang: yaml
note: 完整清单文件。
---
metadata:
  atespace: lab-c
  name: ballast-50
workerSelector:
  matchLabels:
    workload: ballast
containers:
- name: ballast
  image: localhost:5001/ballast@sha256:93dba82ad560e7fc4ccb2a33a63d64713b519a7895ba3fd98130ce789eab7fd3
  command:
  - /ballast
  - --mb=50
  wakeupProbe:
    httpGet:
      path: /readyz
      port: 80
resources:
  limits:
    cpuMillicores: 1000
    memoryBytes: 320864256
snapshotConfig:
  preferredFidelity: SNAPSHOT_FIDELITY_MEMORY
```

## EgressPolicy {#s-ref-objects-and-fields-egresspolicy}

一个出站策略归属于一个 Actor，包含 `metadata` 与 `rules[]`。每条规则必须且只能采用以下三种形式之一。

| 规则形式 | 字段 | 含义 |
|---|---|---|
| `http` | `hostnames`, `ports`, `effects` | 发往指定主机的明文 HTTP 流量，端口默认 80。 |
| `https` | `hostnames`, `ports`, `effects` | 由网关拦截解密的 TLS 流量，使网关可以读取并改写请求。 |
| `tlsPassthrough` | `hostnames`, `ports` | 由网关原样透传不解密的 TLS 流量，`ports` 为必填项。 |

`ports` 可设置为 `all` 或 `numbers` 列表。`effects.replaceHeaders[]` 包含 `header`、`prefix` 以及一种凭据来源：读取存储密钥的 `credentialUri`，或配置 `audiences` 与 `expirationSeconds` 的 `actorJwt`。[第 6.5 节](#s-credential-injection)展示了这两种来源。

## Tag、Atespace、Worker 与 AccessPolicy {#s-ref-objects-and-fields-tag-atespace-worker-accesspolicy}

| 对象 | 字段 | 含义 |
|---|---|---|
| Tag | `sourceActor`, `scope`, `status.snapshot` | 已命名的一份快照副本。`scope` 为 `TAG_SCOPE_ATESPACE` 或 `TAG_SCOPE_PUBLISHED`。 |
| Atespace | `metadata.name` | 用于归组 Actor、模板、标签及单一访问策略的逻辑名称。 |
| Worker | `workerNamespace`, `workerPool`, `workerPod`, `workerPodUid`, `nodeName`, `labels` | 一个已注册的 Worker Pod。其自身名称是不透明标识，应通过 `workerPod` 与 `workerPodUid` 定位对应 Pod。`labels` 复制自所属 WorkerPool 的 `metadata.labels`。 |
| Worker | `status.ips` | Worker Pod 的 IP 地址列表，每个 IP 地址族最多一个。 |
| Worker | `status.issuedEpoch`, `status.registeredEpoch`, `status.observedEpoch` | Worker 进程的纪元计数器。`registeredEpoch` 增长意味着先前进程已退出，服务端随后会将其承载的 Actor 标记为崩溃。 |
| Worker | `status.state` | `WORKER_STATE_ACTIVE`、`WORKER_STATE_DRAINING` 或 `WORKER_STATE_UNAVAILABLE`。 |
| Worker | `status.capacity`, `status.allocated` | `cpuMillicores`、`memoryBytes` 与 `actors`，即 `kubectl ate get worker` 打印的用量。 |
| Worker | `status.sandboxClasses[]` | 该 Worker 可运行及恢复的沙箱类与运行时版本。 |
| AccessPolicy | `bindings[].role`, `bindings[].members` | 将角色授予指定身份的绑定列表，作用域可为单个 atespace 或整个安装实例。 |

Sources: v1.0.0 标签处的 api/infra/k8s/ate/v1/workerpool_types.go、sandboxconfig_types.go 与 csidriverconfig_types.go、api/ateapi/v1/ateapi.proto（ResourceMetadata、Actor、ActorStatus、Snapshot、WorkerAssignment、ActorTemplate、Container、Volume、SnapshotConfig、EgressPolicy、EgressRule、CredentialHeader、Tag、Atespace、Worker、WorkerStatus、AccessPolicy、Binding 等消息）；capture/lab/C-resume-vs-size/pool.yaml, capture/lab/C-resume-vs-size/tmpl-50.yaml, capture/lab/B-lifecycle/22-actor-after-async-suspend.yaml, capture/lab/B-lifecycle/23-actor-after-sync-suspend.yaml, capture/lab/B-lifecycle/25-actor-crashed.yaml, capture/lab/D-durability/46-after-reboot-followup.txt, capture/lab/F-egress/envoy/19b-second-run-passthrough-ports-required.txt。
