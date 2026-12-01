# ActorTemplate 与黄金快照

> Substrate 会为每个 ActorTemplate 制作一次快照，之后创建的 Actor 都从该快照以挂起状态启动，因此它的第一次请求会付出恢复耗时。

你的智能体镜像需要好几秒才能导入依赖库并加载工具。使用 Deployment 时，每个新 Pod 都要重新付出这几秒。Substrate 把这项开销转移到了模板上：它先启动一次镜像并拍下快照，之后创建的每个新 Actor 都直接从该快照起步。开销并没有凭空消失——新 Actor 收到的第一个请求会触发快照恢复，而且恢复耗时会随着快照中的内存体积增长。

学完本节后，你可以编写一个 ActorTemplate、确认它的黄金快照已经就绪，并预测新 Actor 的首次调用耗时。

## 我们使用的模板 {#s-actortemplate-and-the-golden-snapshot-the-template-we-used}

**ActorTemplate：** 对一个 Actor 的完整描述，包括它的容器、资源限制、卷、可运行的 WorkerPool 以及快照设置。模板归属于某一个 atespace，`ate-api-server` 将其保存在 Postgres 中。它不是 Kubernetes 对象，因此 `kubectl get` 无法列出它。

下面就是我们在恢复测试中使用的五个模板之一。该 Actor 是一个小型 Go 服务，在内存中持有 200 MiB 随机字节并统计收到的请求数。

```listing
title: 持有 200 MiB 内存的 ActorTemplate
source: capture/lab/C-resume-vs-size/tmpl-200.yaml
lang: yaml
note: 完整文件内容。我们通过 kubectl ate create actor-template -f 创建它。
---
metadata:
  atespace: lab-c
  name: ballast-200
workerSelector:
  matchLabels:
    workload: ballast
containers:
- name: ballast
  image: localhost:5001/ballast@sha256:93dba82ad560e7fc4ccb2a33a63d64713b519a7895ba3fd98130ce789eab7fd3
  command:
  - /ballast
  - --mb=200
  wakeupProbe:
    httpGet:
      path: /readyz
      port: 80
resources:
  limits:
    cpuMillicores: 1000
    memoryBytes: 478150656
snapshotConfig:
  preferredFidelity: SNAPSHOT_FIDELITY_MEMORY
```

有五个字段决定了 Actor 的行为：

- `image` 必须指定摘要（digest），只写镜像标签会被拒绝 {{code}}。我们的镜像是通过普通 `docker build` 构建的 `scratch` 镜像，没有针对 Substrate 做任何修改。
- `resources.limits` 必须同时填写两项上限 {{code}}。调度器会用它们向 Worker 扣减容量，具体机制见[第 4.1 节](#s-workerpool)。
- `workerSelector` 匹配 WorkerPool 对象的标签。[第 3.6 节](#s-atespaces)说明了为什么 Pool 所在的命名空间不起作用。
- `wakeupProbe` 是每次恢复时都会执行的就绪探针。只有通过该探针后，Actor 才会进入 `ACTOR_STATE_RUNNING` {{docs}}。
- `preferredFidelity` 指定快照保留多少状态。[第 3.4 节](#s-snapshot-fidelity-and-where-a-snapshot-lives)对比了三个保真度级别。

模板是不可变的，API 中没有更新模板的接口 {{code}}。要发布新代码，你需要创建一个新模板，然后使用 `kubectl ate update actor --template` 迁移每个已挂起的 Actor {{docs}}。

我们用两个镜像不同的模板实际测试了这次迁移。对运行中的 Actor 执行更新会被拒绝。

```listing
title: 对运行中的 Actor 修改模板
source: capture/lab/V-validation/06-template-move/10-move.tsv
lang: text
note: 节选自追踪记录中的一行，省略了行首的时间和事件名。
---
…Error: failed to update actor: rpc error: code = FailedPrecondition desc = actor must be ACTOR_STATE_SUSPENDED to change its actor template (got: ACTOR_STATE_RUNNING) 
```

在已挂起的 Actor 上更新被接受了，随后下一次请求运行了新镜像。内存中的计数重新从 1 开始，根文件系统上的计数也从 1 开始，而 `durableDir` 卷上的计数则延续到了 4。这说明迁移保留了 `durableDir` 卷并丢弃了旧的内存快照。带外部卷的迁移实验留待下一版补充。迁移前请先挂起 Actor，并预期新镜像在下次调用时会经历一次冷启动。

## 黄金快照只构建一次 {#s-actortemplate-and-the-golden-snapshot-the-golden-snapshot-is-built-once}

**黄金快照：** Substrate 从新模板启动一个临时 Actor 后所拍摄的快照。Substrate 会将它保存在一个标签——即黄金标签（golden tag）——之下，该模板之后创建的每个新 Actor 都从这个标签起步。

`ate-api-server` 分四步构建黄金快照 {{docs}}：

1. 在模板所在的 atespace 中创建一个临时黄金 Actor，并恢复运行该 Actor。
2. 等待该 Actor 就绪。如果容器没有配置 `wakeupProbe`，则额外再等待 20 秒 {{code}}。
3. 按照模板的 `preferredFidelity` 挂起该 Actor，并将快照复制到公开标签中。
4. 删除该临时黄金 Actor，并将该标签写入模板的 status 中。

我们在 kagent 集群上记录的 `ate-api-server` 日志完整展示了某个模板的这四个步骤：

```listing
title: 单个模板的黄金 Actor 从创建到删除的全过程
source: capture/lab/K-kagent/logs/actor-state-changes.tsv
lang: text
note: 节选自文件前 7 行。各列依次为时间、Actor 的 uid、操作以及新状态。
---
2026-11-12T10:16:44.165402326Z	dd7b8625-0d96-4d7d-89da-4ec9cc3b914a	create	suspended
2026-11-12T10:16:44.178659651Z	dd7b8625-0d96-4d7d-89da-4ec9cc3b914a	resume	resuming
2026-11-12T10:16:54.017864285Z	dd7b8625-0d96-4d7d-89da-4ec9cc3b914a	resume	running
2026-11-12T10:16:54.03004179Z	dd7b8625-0d96-4d7d-89da-4ec9cc3b914a	suspend	suspending
2026-11-12T10:16:54.180722259Z	dd7b8625-0d96-4d7d-89da-4ec9cc3b914a	suspend	suspended
2026-11-12T10:16:54.238242923Z	dd7b8625-0d96-4d7d-89da-4ec9cc3b914a	delete	deleting
2026-11-12T10:16:54.328177186Z	dd7b8625-0d96-4d7d-89da-4ec9cc3b914a	delete	deleted
```

时间戳显示恢复耗时 9.84 秒，因为黄金 Actor 是唯一需要从零启动镜像的 Actor；挂起耗时 0.15 秒，因为该模板采用仅保存文件的保真度，快照不包含内存。

这次构建一次性替你付出了应用完整启动的时间。

**我们实测**过一个 Python 服务模板，运行在 x86 服务器客户机（24 vCPU、47 GB、嵌套 KVM）上，n=1。该服务启动时会构建一个包含一百万个值的字典。在执行 `create actor-template` 39.3 秒后，黄金标签准备就绪；首次响应请求时进程已存活 32.9 秒，可见大部分时间都花在了 gVisor 下启动应用。此后用 5 个新 Actor 测试该模板，新 Actor 响应首次调用的中位数耗时为 0.63 秒。[第 3.3 节](#s-suspendactor-and-resumeactor)展示了该服务的源码。

创建模板的瞬间，黄金标签并不存在。在恢复测试中，我们在创建五个模板 21 秒后列出了它们的状态：

```listing
title: 创建 21 秒后的五个模板
source: capture/lab/C-resume-vs-size/02-templates.txt
lang: text
note: 完整文件。1,000 MiB 的模板尚未生成黄金标签。
---
ATESPACE   NAME           GOLDEN TAG                             ERROR   AGE
lab-c      ballast-0      e32029d7-3d9b-4212-8953-e88d7cede5b4           21s
lab-c      ballast-1000                                                  20s
lab-c      ballast-200    b9f97b82-b187-419d-8789-6c8c7b8a6c8c           20s
lab-c      ballast-50     0382e2fc-99db-461a-8845-a90d93484443           21s
lab-c      ballast-500    2fa7aaf9-1fe8-4076-9350-af27ba338a6b           20s
```

到第 118 秒再次查看时，五个模板就全部拥有标签了。请等 `GOLDEN TAG` 列出现后再创建 Actor。过早创建的 Actor 不会关联任何快照，首次调用时只能从镜像冷启动，直到它自己第一次挂起后才会有快照 {{docs}}。

我们特意复现了这个竞态条件：在创建模板后紧接着创建一个 Actor，结果 `create actor` 成功返回了。

```listing
title: 在黄金快照生成前创建的 Actor
source: capture/lab/V-validation/05-golden-race/10-race.tsv
lang: text
note: 节选自追踪记录中的四行。Actor rc1 创建过早，Actor rc2 创建于黄金标签就绪之后，省略了中间行。
---
2026-11-12T12:49:47.365Z	rc1-state	ACTOR_STATE_SUSPENDED	-	
2026-11-12T12:49:48.542Z	rc1-first-call	200	0.983729	tag=v3 count=1 mb=200 fill=random sum=26936 rootfs=-1 data=-1 pid=1 process_age_s=0.8 child[none]
…
2026-11-12T12:50:00.900Z	golden-ready	waited 11.137 s more
2026-11-12T12:50:01.888Z	rc2-state-new	ACTOR_STATE_SUSPENDED	-	SNAPSHOT_OWNER_TAG:SNAPSHOT_FIDELITY_MEMORY:SNAPSHOT_STORAGE_STATE_COMPLETED:gen1
```

**我们实测**过一次 x86 服务器客户机（24 vCPU、47 GB、嵌套 KVM）上的 200 MiB Actor。过早创建的 Actor 处于 `ACTOR_STATE_SUSPENDED`，但快照列表为空。它的第一次调用是一次冷启动，耗时 0.98 秒。11 秒后黄金标签就绪，在此之后创建的新 Actor 首次调用耗时 0.93 秒。另一个模板下过早创建的另外五个 Actor 在 25 秒后依然没有任何快照。

因此，过早创建的 Actor 永远不会补领黄金快照，只能等到自己第一次挂起时再生成属于自己的快照。我们的测试 Actor 启动不到 1 秒，所以两次首次调用耗时几乎一样；但如果你的应用启动需要 30 秒，过早创建的 Actor 就会在第一次调用时直接付出这 30 秒。

你可以通过设置 `snapshotConfig.goldenSnapshotConfig.mode: GOLDEN_SNAPSHOT_MODE_DISABLED` 关闭黄金快照 {{code}}。此时每个新 Actor 都会从镜像冷启动。

## 新 Actor 以挂起状态启动 {#s-actortemplate-and-the-golden-snapshot-a-new-actor-starts-suspended}

`kubectl ate create actor` 只在 Postgres 中写入一行记录，不接触任何 Worker，因此耗时与模板无关。新建的 Actor 处于挂起状态；如果创建时模板已经拥有黄金标签，它就立刻关联好了该快照。

```listing
title: 创建后紧接着查看的 Actor my-counter-1
source: capture/lab/B-lifecycle/00-actor-before.json
lang: json
note: 省略了 sandboxRuntime 代码块和文件末尾部分。
---
{
  "actorTemplate": {
    "atespace": "ate-demo-counter",
    "name": "counter"
  },
  "metadata": {
    "atespace": "ate-demo-counter",
    "createTime": "2026-11-12T10:13:40.987568669Z",
    "name": "my-counter-1",
    "uid": "6f80f612-7547-4f5b-b3ab-831595621806",
    "updateTime": "2026-11-12T10:13:40.987568669Z",
    "version": "1"
  },
  "status": {
    "lastAssignedGeneration": 1,
    "snapshots": [
      {
        "actorTemplateUid": "71a3a39c-5f37-4d6e-937f-9c314fea7668",
        "durableSnapshot": {
          "object": {
            "snapshotUri": "gs://ate-snapshots/atespaces/ate-demo-counter/tags/ad19ee28-1519-432a-bcc5-40cf99cce3ca"
          },
          "state": "SNAPSHOT_STORAGE_STATE_COMPLETED"
        },
        "fidelity": "SNAPSHOT_FIDELITY_MEMORY",
        "generation": 1,
        "owner": "SNAPSHOT_OWNER_TAG",
        …
    "state": "ACTOR_STATE_SUSPENDED"
  }
}
```

重点看三个字段：`state` 为 `ACTOR_STATE_SUSPENDED`，说明此时尚未创建任何沙箱；`owner` 为 `SNAPSHOT_OWNER_TAG`，说明该 Actor 借用的是黄金标签的快照，还没有属于自己的快照；URI 中包含 `tags` 路径段，而不含 Actor 的 uid。Actor 会在自己第一次挂起时写入属于自己的快照。

```figure
id: fig-3-1
kind: flow
title: 从 ActorTemplate 到第一次调用
claim: Substrate 为每个模板构建一次黄金快照，此后创建的 Actor 均从该快照以挂起状态启动。
caption: 上方一行每个模板执行一次，下方一行每个 Actor 执行一次。编号与图例对应。名称与秒数来自 x86 服务器客户机上的恢复测试。数据来自 capture/lab/C-resume-vs-size/10-local.tsv 与 capture/lab/C-resume-vs-size/02-templates.txt。
```

## 第一次调用承担恢复开销 {#s-actortemplate-and-the-golden-snapshot-the-first-call-pays-for-the-restore}

发往新 Actor 的首个请求会恢复黄金快照。对于小型 Actor 你几乎察觉不到，但对于大型 Actor，这会是它有生以来最慢的一次请求。

| 模板中的内存 | 新 Actor 首次调用中位数 | 5 次测试的最小值与最大值 | 同一 Actor 后续恢复中位数 |
|---|---|---|---|
| 0 MiB | 0.23 s | 0.22 to 0.24 s | 0.22 s |
| 50 MiB | 0.25 s | 0.24 to 0.40 s | 0.24 s |
| 200 MiB | 0.62 s | 0.56 to 0.86 s | 0.47 s |
| 500 MiB | 5.76 s | 1.86 to 6.76 s | 1.07 s |
| 1,000 MiB | 6.60 s | 3.46 to 12.75 s | 2.16 s |

**我们实测**过这些耗时，环境为 x86 服务器客户机（24 vCPU、47 GB、嵌套 KVM），使用 gVisor，每种内存规格测试 5 个新 Actor。每次计时均为客户端经由 `kubectl ate proxy` 发起的单次请求耗时；在同一条路径上请求已运行的 Actor 耗时 0.06 秒。表格最后一列的后续恢复取自节点本地快照 10 次恢复的中位数。所有 25 个 Actor 的 `kubectl ate create actor` 均在 0.20 至 0.26 秒内返回。

```figure
id: fig-3-1b
kind: chart
title: 新 Actor 首次调用耗时与内存大小的关系
claim: 在 1,000 MiB 时，新 Actor 的首次调用耗时 3.5 到 12.7 秒，而后续恢复只需 2.2 秒。
caption: 每个青绿色圆点代表一个新 Actor 的首次调用（每种规格 5 个），青绿色折线连接各规格中位数。紫罗兰色折线代表单个 Actor 从节点本地快照进行 10 次后续恢复的中位数。测于 x86 服务器客户机。数据来自 capture/lab/summary/resume-x86.json。
```

在 200 MiB 以内，首次调用耗时与后续恢复大致相当。到了 500 MiB 及以上，首次调用耗时达到后续恢复的三到五倍，且波动区间很宽。我们没有查明这种波动的根因，但能确认节点将数据存放在哪里：节点的 `snapshot-cache` 目录占用了 1,765 MiB，而五个模板的快照大小之和恰好为 1,760 MiB。

我们的立场：黄金快照适合用来消化慢启动代码，而不适合承载大块内存。如果你的模板持有超过约 200 MiB 的内存，请在用户访问前先向每个新 Actor 发送一次请求。请使用不修改状态的请求——我们的计数器每次调用都会加一。随后将其挂起。这样，之后从节点副本进行的恢复就会沿着下方那条更快的曲线运行。

```takeaways
- 用镜像摘要（digest）固定模板的镜像，并同时设置两项资源上限。
- 为每个容器配置 wakeupProbe，避免黄金快照多等 20 秒。
- 等待 GOLDEN TAG 列出现后再创建第一个 Actor。
- 发布新代码时创建新模板，将各个 Actor 挂起后再迁移。
- 对大型新 Actor，在用户请求前先发送一次不改变状态的请求。
```

Sources: 见 capture/lab/summary/resume-x86.json、capture/lab/C-resume-vs-size/tmpl-200.yaml、capture/lab/C-resume-vs-size/02-templates.txt、capture/lab/C-resume-vs-size/09-templates-at-start.txt、capture/lab/C-resume-vs-size/10-local.tsv、capture/lab/C-resume-vs-size/20-storage-footprint.txt、capture/lab/C-resume-vs-size/00-image.txt、capture/lab/B-lifecycle/00-actor-before.json、capture/lab/K-kagent/logs/actor-state-changes.tsv、capture/lab/summary/kagent-turns-x86.json、capture/lab/summary/footprint-x86.json、capture/lab/summary/validation-memory-x86.json、capture/lab/V-validation/02-python-runtime/10-python.tsv、capture/lab/V-validation/05-golden-race/10-race.tsv、capture/lab/V-validation/06-template-move/10-move.tsv；以及 Agent Substrate v1.0.0：api/ateapi/v1/ateapi.proto（ActorTemplate、GoldenSnapshotMode、Snapshot、SnapshotOwner）、cmd/ateapi/internal/controlapi/template_reconciler.go（goldenSnapshotWarmup）、docs/reference/api-guide.md（The Golden Snapshot、Container Wakeup Probe、UpdateActor）。
