# Atespace 与命名体系

> atespace 在 Substrate API 中对 Actor、模板和标签进行分组；尽管它常与 Kubernetes 命名空间同名，但两者并不是同一种东西。

你执行 `kubectl get ns` 想看看自己的 Actor 住在哪里，结果只找到了一个和示例同名的命名空间，里面放着 Worker Pod，却没有任何 Actor。接着你为另一个团队新建了第二个 atespace，结果它的模板竟然跑到了第一个团队的资源池上。这两个现象都源于同一个事实：Substrate 维护着两套相互独立的名称列表，两者之间仅靠标签来关联。

学完本节后，你可以创建一个 atespace 并在其中命名 Actor 与模板；你还可以从模板准确选择 WorkerPool，并根据 URI 在对象存储中定位一份快照。

## atespace 不是命名空间 {#s-atespaces-an-atespace-is-not-a-namespace}

**Atespace：** Substrate API 中用来归类 Actor、ActorTemplate 和标签（tag）的分组。atespace 是 Postgres 中的一行记录。在创建任何从属对象之前它必须先存在，而且只有当它为空时才能删除 {{docs}}。

| 对象 | 存放位置 | 查看方式 |
|---|---|---|
| Atespace | Substrate API，全局 | `kubectl ate get atespaces` |
| Actor | Substrate API，位于某个 atespace 内 | `kubectl ate get actors -a <atespace>` |
| ActorTemplate | Substrate API，位于某个 atespace 内 | `kubectl ate get actor-templates -a <atespace>` |
| Tag | Substrate API，位于某个 atespace 内 | `kubectl ate get tags -a <atespace>` |
| 访问策略 | Substrate API，每个 atespace 一份 | [第 5.2 节](#s-access-policies) |
| WorkerPool 与 Worker Pod | Kubernetes，位于某个命名空间内 | `kubectl get workerpools -n <namespace>` |
| Worker 记录 | Substrate API，全局 | `kubectl ate get workers` |

在我们的测试环境里，我们刻意给这两种对象起了相同的名字。这是我们自己的命名习惯，Substrate 并不作此要求：

```listing
title: 我们命名的同一个名称：一个命名空间、一个 WorkerPool 和一个 atespace
source: capture/lab/_scripts/c1-ballast-setup.sh
lang: bash
note: 节选自准备恢复测试的脚本，省略了资源池规格以及三部分之间的代码。
---
kind: Namespace
metadata:
  name: lab-c
…
kind: WorkerPool
metadata:
  name: ballast
  namespace: lab-c
  labels:
    workload: ballast
…
kubectl apply -f pool.yaml
kubectl ate create atespace lab-c 2>&1 | tail -1
```

`kubectl apply` 将命名空间和资源池写入了 Kubernetes，`kubectl ate create atespace` 则通过 `ate-api-server` 写入了一行数据库记录。快速入门示例对 `ate-demo-counter` 也用了同样的做法，导致新用户看到同一个名字就误以为它们是同一个对象。

```figure
id: fig-3-6
kind: tree
title: atespace 与 Kubernetes 命名空间的对照
claim: atespace 容纳模板、Actor 和标签，命名空间容纳 WorkerPool，唯有标签选择器将两侧连接起来。
caption: 两棵树均自上而下阅读。左侧树位于 Postgres，右侧树位于 Kubernetes，虚线箭头表示模板的 workerSelector。名称取自我们的恢复测试。数据来自 capture/lab/_scripts/c1-ballast-setup.sh 与 capture/lab/C-resume-vs-size/tmpl-200.yaml。
```

atespace 同时也是访问控制的边界。针对某个 atespace 授予的角色会覆盖其中的所有 Actor 和所有模板，不存在针对单个 Actor 的授权 {{docs}}。切勿复用已删除 atespace 的名称——官方文档警告，原本授权给旧 atespace 的请求可能会访问到同名的新建 atespace {{docs}}。

## 资源池选择会跨越命名空间 {#s-atespaces-pool-selection-crosses-namespaces}

模板通过 `workerSelector.matchLabels` 选择 Worker。调度器将这些标签与 WorkerPool 对象上的标签进行比对；它既不读取 Pod 的标签，也不读取资源池所在的命名空间 {{code}}。每个 Worker 都会携带所属 WorkerPool 对象的标签副本，调度器匹配的就是这份副本。

从源码和文档中可以得出三条规则：

- 只有完全相等的标签才会匹配，不支持集合表达式 {{code}}。
- Actor 可以额外添加自己的选择器。调度器会同时应用这两个选择器，因此 Actor 的选择器只会进一步缩小范围，且修改会在下一次恢复时生效 {{code}}。
- 未配置选择器的模板可以在任意资源池上运行 {{docs}}。

因此，资源池所在的命名空间并不是隔离围栏。任意 atespace 里的模板都可以指定任意资源池的标签，Kubernetes 在该命名空间上的 RBAC 规则无法阻止它 {{code}}。v1.0.0 的任何文档都没有写明这条规则，它是直接由源码决定的，下面我们的实测也证实了这一点。

我们实际跑了这个场景：创建一个名为 `xa` 的 atespace，且不创建同名的 Kubernetes 命名空间。让 `xa` 中的一个模板去匹配 `workload: vpool`——这是位于 `lab-v` 命名空间中某个资源池的标签。

```listing
title: atespace xa 中的 Actor 运行在命名空间 lab-v 的 Worker Pod 上
source: capture/lab/V-validation/07-cross-namespace-pool/13-actors.txt
lang: text
note: 文件的全部两行，省略了最后三列。
---
ATESPACE   NAME   TEMPLATE     STATE                 WORKER POD                     …
xa         x1     xa/cross-0   ACTOR_STATE_RUNNING   lab-v/vpool-69595c64bf-p4slt   …
```

该模板就在那个资源池上构建了黄金快照，Actor 也直接运行在了 `lab-v` 的 Worker Pod 上。

反过来，写一个匹配不到任何资源池的选择器则会导致另一种错误，而 Substrate 创建时不会拒绝它。我们在 `xa` 中创建了第二个模板，标签写为 `workload: no-such-pool`。创建调用成功返回了，只是这个模板永远不会获得黄金标签，而它的 `ERROR` 列也一直保持为空。发往该模板下 Actor 的请求则直接失败：

```listing
title: 向模板未匹配到任何资源池的 Actor 发送请求
source: capture/lab/V-validation/07-cross-namespace-pool/10-cross.tsv
lang: text
note: 追踪记录中的一行。
---
2026-11-12T12:51:40.304Z	call-unmatched-selector	503	5.060180	actor xa/x2 unavailable: no worker has room for the actor
```

**我们实测**过一次 x86 服务器客户机（24 vCPU、47 GB、嵌套 KVM）上的这两个模板。跑在 `lab-v` 资源池上的那个 Actor 首次请求耗时 0.26 秒返回 200；而选错选择器的那个请求在等待 5.06 秒后返回了 503。

这句报错文本跟资源池满载时的报错一字不差。`ate-api-server` 在 40 秒的日志里为这个模板记录了 8 次相同原因，而模板对象本身却不显示任何错误。当你看到 `no worker has room for the actor` 时，在急着扩充 Worker 之前，请先核对模板选择器与资源池标签是否匹配。[第 8.3 节](#s-symptom-cause-fix)收录了这一排查项。

kagent 展示了一种弥补这一缺口的命名约定：它把资源池的名称和命名空间分别写入两个标签，并让模板同时匹配这两个标签：

```listing
title: kagent 写入模板的选择器
source: capture/lab/K-kagent/session1/actor-template.yaml
lang: yaml
note: 文件的最后四行。
---
workerSelector:
  matchLabels:
    kagent.dev/worker-pool-name: kagent-default
    kagent.dev/worker-pool-namespace: kagent
```

第二个标签看上去像是在校验命名空间，但它本质上和普通标签没有任何区别——如果在另一个命名空间里也建一个带着相同两个标签的资源池，它照样会被匹配上。

查询 Worker 列表的命令刚好对应两套命名体系，为每套体系都提供了过滤标志：

```listing
title: kubectl ate get workers 的过滤选项
source: capture/lab/A-quickstart/60-state.log
lang: text
note: 命令打印的帮助文本中的四行。
---
-a, --atespace string        filter worker pods hosting actors in a specific atespace
…
-n, --namespace string       scope output to a specific Kubernetes namespace
--sandbox-class string   filter by sandbox class (e.g. gvisor, microvm)
-l, --selector string        filter by worker pool labels
```

## 命名规范 {#s-atespaces-names}

Substrate API 中的每个名称都必须是合法的 DNS 标签：仅包含小写字母、数字和连字符，最长 63 个字符 {{code}}。名称在创建时即被固定。

| 实体 | 格式 | 我们实验中的示例 |
|---|---|---|
| Actor 地址 | `<atespace>/<name>` | `ate-demo-counter/my-counter-1` |
| 模板引用 | `<atespace>/<name>` | `lab-c/ballast-200` |
| Actor uid | 由服务端分配 | `6f80f612-7547-4f5b-b3ab-831595621806` |
| Worker 名称 | Worker Pod 的 uid | `c572e96d-dd9b-4500-b0e3-880a98d9f61d` |
| 黄金标签名称 | 模板的 uid | `b9f97b82-b187-419d-8789-6c8c7b8a6c8c` |
| kagent Actor | `session-<session id>` | `session-01a1cf43-d760-747a-b907-5e0640126e4e` |

Actor 地址是你最常看到的形式：错误文本用它、`kubectl ate` 通过 `-a` 和名称接收这两部分、路由器也是从请求头里读取它。[第 6.1 节](#s-the-router-and-ingress)介绍了那个请求头。

当你删除一个 Actor 后又用同名重建时，uid 就很关键了。新 Actor 会分到全新的 uid，而快照路径里包含 uid，因此新 Actor 无法从旧 Actor 的状态恢复 {{docs}}。

## 我们观测到的快照 URI 布局 {#s-atespaces-the-snapshot-uri-layout-we-saw}

Actor 对象中的每份快照都带有 `snapshotUri`，atespace 与所有者都包含在路径中：

```listing
title: my-counter-1 首次挂起后的两个快照 URI
source: capture/lab/B-lifecycle/22-actor-after-async-suspend.yaml
lang: yaml
note: 节选自文件中的两行。第一行是黄金快照，第二行是该 Actor 自己的快照。
---
snapshotUri: gs://ate-snapshots/atespaces/ate-demo-counter/tags/ad19ee28-1519-432a-bcc5-40cf99cce3ca
…
snapshotUri: gs://ate-snapshots/atespaces/ate-demo-counter/actors/6f80f612-7547-4f5b-b3ab-831595621806/snapshots/8faccdff-15cc-493d-8474-5ebcb1c18d56
```

| 所有者 | 路径布局 |
|---|---|
| 标签（Tag） | `<location>/atespaces/<atespace>/tags/<tag uid>` |
| Actor | `<location>/atespaces/<atespace>/actors/<actor uid>/snapshots/<snapshot uuid>` |
| 节点上的 Actor | `/var/lib/ate/snapshots/<actor uid>/local-checkpoint/<snapshot uuid>` |

我们还观察到了三个单看路径布局不容易注意到的细节：

- 在 kind 安装环境下，路径前缀是 `gs://ate-snapshots/`，尽管实际存储是集群里的 rustfs Pod。
- kagent 会为每个模板单独指定位置，因此其 URI 以 `s3://ate-snapshots/kagent/` 开头。这个字段在上游项目中属于预览特性 {{docs}}。
- 黄金快照 URI 的最后一段是标签自身的 uid，而不是标签的名字（标签的名字是模板的 uid）。

路径中包含 atespace 是有意为之：对象存储可以按路径前缀授予权限，从而让你只把某一个 atespace 下快照的读取权限分配给对应的团队 {{docs}}。我们尚未实测过这类授权配置。

我们的立场：当同一个团队同时拥有一个 atespace 和一个命名空间时，就像示例那样为两者使用相同的名字；同时务必把资源池标签仅当作放置规则，而不要当作安全围栏——任何 atespace 都可以引用它们，我们在 v1.0.0 中没有发现任何能把资源池限制给单个 atespace 的配置。请有意识地规划标签，并定期检查究竟哪些模板选择了它们。

```takeaways
- 在创建第一个模板前，先用 kubectl ate create atespace 创建 atespace。
- 用 kubectl ate 列出 Actor，因为 kubectl get 只能看到资源池和 Pod。
- 有意识地为每个 WorkerPool 打标签，因为任意模板都可以按标签选中它。
- 为每个模板设置 workerSelector，避免它跑到任意资源池上运行。
- 当新模板迟迟没有黄金标签时，先核对选择器与资源池标签是否一致。
- 从快照 URI 中读取所属的 atespace、所有者与 uid。
- 切勿复用已删除 atespace 的名称。
```

Sources: 见 capture/lab/_scripts/c1-ballast-setup.sh、capture/lab/C-resume-vs-size/tmpl-200.yaml、capture/lab/C-resume-vs-size/pool.yaml、capture/lab/C-resume-vs-size/02-templates.txt、capture/lab/C-resume-vs-size/actor-b200-1-suspended.json、capture/lab/C-resume-vs-size/snapdir-b200-1.txt、capture/lab/A-quickstart/60-state.log、capture/lab/A-quickstart/50-create-actor.log、capture/lab/B-lifecycle/22-actor-after-async-suspend.yaml、capture/lab/B-lifecycle/26-actor-after-revert.yaml、capture/lab/K-kagent/session1/actor-template.yaml、capture/lab/K-kagent/session1/actors-after-turn1.json、capture/lab/D-durability/46-after-reboot-followup.txt、capture/lab/V-validation/07-cross-namespace-pool/10-cross.tsv、capture/lab/V-validation/07-cross-namespace-pool/12-kubernetes-namespace-xa.txt、capture/lab/V-validation/07-cross-namespace-pool/13-actors.txt、capture/lab/V-validation/07-cross-namespace-pool/15-templates-with-unmatched-selector.txt、capture/lab/V-validation/07-cross-namespace-pool/tmpl-cross-none.yaml、capture/lab/V-validation/10-preview-feature/13-ateapi-lines.log；以及 Agent Substrate v1.0.0：api/ateapi/v1/ateapi.proto（ResourceMetadata、Selector、Actor.worker_selector、Worker）、docs/reference/glossary.md（Atespace）、docs/reference/resource-model.md、docs/reference/api-guide.md（Snapshot Storage Layout、Best Practices）、docs/guides/authorization.md（角色与限制）、cmd/atecontroller/internal/workersync/syncer.go（Worker 标签即 WorkerPool 对象的标签）。
