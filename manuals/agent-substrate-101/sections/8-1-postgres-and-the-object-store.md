# Postgres 与对象存储

> 每个 Actor、模板与 Worker 都是 Postgres 中的一行记录，每份持久化快照都是存储桶中的一组对象，只有同时保护这两处存储，才能真正保住一个 Actor。

你在全新安装的集群上运行 `kubectl get crd` 寻找 Actor，却只看到三种资源类型，而且其中没有一种是 Actor。可你一分钟前创建的 Actor 明明正在响应请求，所以它一定存放在某个地方。它存放在安装程序为你启动的数据库中，而它的内存则是存储桶里的一组文件。

学完本节后，你可以指明哪一处存储保存着 Actor 的哪一部分，能够看懂快照地址的含义，并能估算已挂起 Actor 在节点磁盘和存储桶中所占用的空间。

## Actor 是 Postgres 中的数据行 {#s-postgres-and-the-object-store-actors-are-rows-in-postgres}

安装过程会创建三个 CustomResourceDefinitions，它们只用来描述 Worker 容量，除此之外再无其他用途。

```listing
title: Kubernetes 所知晓的三种资源类型
source: capture/lab/A-quickstart/60-state.log
lang: text
note: 安装完成后状态转储输出中的连续四行。
---
NAME                       SCOPE        VERSIONS      CREATED AT
csidriverconfigs.ate.dev   Cluster      v1(storage)   2026-11-12T10:05:33Z
sandboxconfigs.ate.dev     Cluster      v1(storage)   2026-11-12T10:05:33Z
workerpools.ate.dev        Namespaced   v1(storage)   2026-11-12T10:05:33Z
```

其余一切都是数据库表中的行。**源码实现**默认创建一个名为 `substrate` 的 schema，包含以下数据表。

| 数据表 | 每行代表什么 | 由谁写入 |
|---|---|---|
| `atespaces` | 一个 atespace | `ate-api-server`，在执行 `CreateAtespace` 时 |
| `actors` | 一个 Actor，包含其状态和快照列表 | 每一次生命周期调用 |
| `actor_egress_policies` | 一个 Actor 的出口策略 | 出口策略相关调用 |
| `actor_templates` | 一个 ActorTemplate | `CreateActorTemplate` |
| `tags` | 一份快照的命名副本 | `CreateTag`，以及每个模板的黄金快照 |
| `workers` | 一个已注册的 Worker Pod | `ate-controller` 与 `atelet` |
| `worker_assignments` | 哪个 Actor 占用了哪个 Worker | 恢复、挂起以及崩溃报告 |
| `worker_outbox` | Worker 行变更的变更流（change feed） | 与每次 Worker 变更处于同一事务中 |
| `worker_outbox_trim` | 标记变更流中已被清理旧行所到的位置 | 变更流的维护任务 |
| `leases` | 对单个 Actor、标签、模板或 Worker 的一把锁 | 每个工作流在运行期间不断续期 |
| `global_access_policy`, `atespace_access_policies` | 角色绑定 | 访问策略相关调用 |

同一个 schema 中还保存着运行在 `ate-api-server` 内部的 OpenFGA 鉴权器所需的五张表。授权规则与 Actor 处于同一数据库中，因此一次数据库备份就能同时覆盖两者。

**租约（Lease）：** `leases` 表中的一行记录，授予单个工作流修改单个资源的权限。工作流会不断续租，租约在上次续期后 30 秒过期。失去租约的工作流会立即中止。

这一设计带来了三个你在运维中必定会遇到的结果：

- `kubectl get`、`kubectl describe` 以及 Kubernetes 的 watch 机制都看不到任何 Actor。请改用 `kubectl ate get actor`，如[第 2.2 节](#s-kubectl-ate)所示。
- 备份 etcd 不会包含任何 Actor。跳过 Postgres 的集群备份只能恢复 Worker 池，无法恢复任何工作负载。
- 每一行记录都带有 `uid` 和 `version`。指明旧版本号的写入请求会失败，这就是为什么更新出口策略必须先通过一次新的 `get` 获取这两个字段的值，如[第 6.2 节](#s-egresspolicy-and-default-deny)所示。

## 内置 Postgres 只有单个副本 {#s-postgres-and-the-object-store-the-bundled-postgres-has-one-replica}

在 kind 上，`ate-setup` 会自动为你安装 Postgres。**源码实现**将其部署为一个 `replicas: 1` 的 StatefulSet，使用镜像 `postgres:18-alpine` 和一份 500 GiB 的卷声明（kind overlay 会将其缩容）。我们的安装实例中可以看到一个名为 `postgres-0` 的 Pod，内含两个容器。

`ate-api-server` 使用两个登录账号连接数据库：owner 账号用于执行 schema 迁移，read-write 账号用于处理日常请求。两者均使用客户端证书认证，因此内置数据库不设密码。

kagent 发行版在这一点上有所不同。我们的 kagent 集群在 `ate-system` 中没有 Postgres，而是在 `kagent` 命名空间下运行了一个名为 `kagent-postgresql` 的 PostgreSQL 18.4 Deployment。kagent 安装清单为其设置了 `POSTGRES_HOST_AUTH_METHOD=trust`，允许所有能连通它的客户端免密登录。[第 7.1 节](#s-kagent-on-substrate)介绍了该安装形态。

安装清单没有为内置数据库配置任何备库或故障转移。`ate-api-server` 运行了两个副本，但两个副本都依赖这唯一一个 Pod。[第 8.2 节](#s-when-a-dependency-is-down)展示了当我们将该 Pod 停掉 61 秒时客户端会看到什么现象。

**我们的立场：** 只把内置 Postgres 当作测试夹具。在任何有人依赖的集群中，务必将 `ate-api-server` 指向一个具备备库与备份方案的外部数据库。

## 使用外部 Postgres {#s-postgres-and-the-object-store-use-an-external-postgres}

我们在集群外部部署了一套 Postgres 并完成了一次完整安装。下方紧跟实测之后的条目均来自该版本 tag 的源码与文档。

**我们实测**了这一过程：环境为 x86 服务器虚拟机（24 vCPU，47 GB，嵌套 KVM），基于发布镜像新建了一个 kind 集群。Postgres 18 运行在该宿主机上的一个容器中，位于 kind 网络之外，启用了 TLS 与密码登录。安装一共尝试了三次：第一次因我们写错安装变量而失败；第二次在数据库初始化步骤出错，随后 `ate-setup deploy ate-system` 在 198 s 后失败；第三次部署耗时 29 s 成功。

```listing
title: 未在事务中运行的数据库初始化脚本
source: capture/lab/U-pg-upgrade-scale/10-extpg-install/20-pg-setup-attempt2-no-transaction.log
lang: text
note: psql 输出的五行错误日志；脚本试图从一个已经失效的会话配置中构造角色名。
---
ERROR:  zero-length delimited identifier at or near """"
LINE 1: CREATE ROLE "" NOLOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE N...
                    ^
QUERY:  CREATE ROLE "" NOLOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION
CONTEXT:  PL/pgSQL function inline_code_block line 28 at EXECUTE
```

数据库指南要求使用管理员连接运行 `setup.sql` {{docs}}。该脚本通过 `set_config` 保存输入参数，且配置形式仅在单个事务内有效 {{code}}。若通过管道执行，每条 SQL 语句各自成为独立事务，脚本读取角色名时便会变空。加上 `psql --single-transaction` 后，同一份脚本即可零错误执行完毕。安装程序对内置数据库会自动用 `BEGIN` 和 `COMMIT` 包裹该脚本 {{code}}，但文档并未提醒外部数据库也必须这样做。

在角色尚未就绪期间，`ate-api-server` 每 2 s 打印一次 `password authentication failed`。遇到这行日志时，不仅要排查密码错误，还要想到数据库可能根本尚未初始化。

外部 Postgres 安装与内置版有四处差异：

- 两个环境变量负责传递连接串：`ATE_API_POSTGRES_READ_WRITE_CONNECTION_STRING` 与 `ATE_API_POSTGRES_OWNER_CONNECTION_STRING`。参数 `--ateapi-postgres-server-ca-file` 指定服务器 CA 证书。
- 在服务器证书使用 IP 地址的情况下，`sslmode=verify-full` 仍能正常工作。`ate-api-server` 的全部 14 条连接均使用了 TLS 1.3。
- 安装程序不再部署 `postgres` StatefulSet，但仍会部署 `postgres` NetworkPolicy（此时它不会选中任何 Pod）。
- 磁盘上的安装记录不会保存连接串，重试安装时安装器会再次要求输入这两个连接串。

**我们实测**了该集群上的生命周期耗时：`create actor` 耗时 0.24 s，首次请求耗时 0.48 s（各测 1 次）。在 10 轮循环中，同步挂起中位耗时为 0.86 s（0.59 至 1.16），随后的恢复中位耗时为 0.31 s（0.25 至 0.74）。当时同一宿主机上还有另一个安装任务在运行，因此请把这组耗时当作上限参考。每次挂起后计数依然连续递增。

**我们实测**了该外部数据库的一次长达 60.6 s 的故障。运行中的 Actor 在 211 次请求中有 62 次失败：54 次达到客户端 9 s 超时，8 次返回 500。在数据库就绪 0.7 s 后，该 Actor 恢复应答。新建恢复（resume）在 43 次请求中失败了 19 次，最后一次失败发生在数据库就绪后的 28.7 s。内置数据库也曾出现完全相同的模式（158 次中失败 66 次，恢复耗时 27 s），见[第 8.2 节](#s-when-a-dependency-is-down)。由此可见，把 Postgres 搬到外部固然消除了单 Pod 隐患，但本身并不能缩短故障后的恢复窗口。

### 将 Postgres 部署在另一台机器上的同一套安装 {#s-postgres-and-the-object-store-the-same-install-with-postgres-on-another-machine}

**我们实测**了数据库位于另一台机器上的第二次安装（1 次）。测试集群为部署在第二台 x86 服务器虚拟机（16 vCPU，23 GB）上的全新 kind 集群。Postgres 18 运行在同一台物理服务器的另一台虚拟机容器中，通过 TLS 1.3 与 `sslmode=verify-full` 连接。`setup.sql` 通过 `psql --single-transaction` 跨网络执行并成功返回 0。部署耗时 173 s（当时同一虚拟机上还在并行跑存储桶循环测试）。同样的三个配置项已足够完成安装，安装程序同样没有部署 `postgres` StatefulSet。

两台虚拟机通过 hypervisor 的用户态网络互通，单次查询的中位延迟为 0.56 ms。随后我们用 `tc netem` 向数据库方向增加了 20 ms 延迟，单次查询耗时升至 26.5 ms。

| 向 Postgres 方向增加的延迟 | 单次查询中位数（n=20） | 同步挂起中位数（范围，n=10） | 恢复中位数（范围，n=10） | 发往运行中 Actor 的请求中位数（n=10） |
|---|---|---|---|---|
| 无 | 0.56 ms | 0.64 s (0.61 to 0.70) | 0.32 s (0.30 to 0.36) | 0.03 s |
| 20 ms | 26.5 ms | 1.13 s (1.01 to 1.81) | 0.82 s (0.71 to 1.20) | 0.08 s |

也就是说，数据库方向 20 ms 的往返延迟使单次挂起和单次恢复各自增加了约 0.5 s，而发往运行中 Actor 的请求增加了 0.05 s。一次挂起或恢复都要串行发起多次数据库调用，每一次调用都会累加一次网络往返。[第 8.2 节](#s-when-a-dependency-is-down)记录了该数据库的两场故障。

本部分其余结论来自该版本 tag 的源码与文档：

- `ate-api-server` 接收两个连接串参数：`--postgres-owner-connection-string` 与 `--postgres-read-write-connection-string`。owner 角色负责迁移，read-write 角色处理请求，默认角色名分别为 `substrate_owner` 和 `substrate_readwrite`。
- 代码库内置了通过代理接入 Cloud SQL 的 overlay；其余 PostgreSQL 服务需由你自行对接。
- 项目的 Cloud SQL 扩容指南称事务模式（transaction mode）的连接池无法工作，理由是存在监听 Worker 变更的长会话 {{docs}}。然而该 tag 下的源码与这一说法不符：Worker 监听每隔 50 ms 轮询一次 `worker_outbox` 表，且咨询锁（advisory lock）仅持续单个事务 {{code}}。连接池测试已列入下一版计划；在此之前请先使用会话模式，或自行测试事务模式。
- 新版本的第一个副本会直接迁移数据库 schema，且没有任何迁移支持回滚。升级前务必先备份，详见[第 8.4 节](#s-upgrade-and-stale-advice)。
- 公开规模最大的负载报告直接把 Postgres 列为瓶颈所在：在 9,000 个沙箱同时使用时，数据库耗尽了 64 核中的 53 至 60 核，而 API server 却十分空闲。该数据来自针对候选版本的公开 issue，并非我们的实测结果。

## 快照地址中包含 atespace 与 Actor UID {#s-postgres-and-the-object-store-a-snapshot-address-has-the-atespace-and-the-actor-uid-in-it}

持久化快照是同一前缀下的一组对象目录，Actor 数据库行中存储着该地址。

```listing
title: my-counter-1 的快照存放在哪里
source: capture/lab/B-lifecycle/23-actor-after-sync-suspend.yaml
lang: yaml
note: 同步挂起后的快照条目；沙箱运行时属性已截去。
---
  snapshots:
  - actorTemplateUid: 71a3a39c-5f37-4d6e-937f-9c314fea7668
    durableSnapshot:
      object:
        snapshotUri: gs://ate-snapshots/atespaces/ate-demo-counter/actors/6f80f612-7547-4f5b-b3ab-831595621806/snapshots/13e256c4-7067-424f-a106-2cfe9ea38578
      state: SNAPSHOT_STORAGE_STATE_COMPLETED
    fidelity: SNAPSHOT_FIDELITY_MEMORY
    generation: 3
    locality: kind-control-plane
    owner: SNAPSHOT_OWNER_ACTOR
…
  state: ACTOR_STATE_SUSPENDED
```

从左到右读出该地址：快照位置、`atespaces`、atespace 名称、`actors`、Actor UID、`snapshots`、快照 UUID。标签拥有独立前缀，用 `tags` 和标签 UID 替代 Actor 那一段。由于路径使用 UID，即使新建一个同名 Actor，也绝不会误读已删除 Actor 的快照。

在 kind 集群上，存储桶后端是 rustfs——一个运行在 `ate-system` 中单 Pod 的 S3 兼容服务，但地址前缀依然写成 `gs://`。URL scheme 仅标识安装器设置的存储位置，实际由对象存储插件决定数据发往哪项服务，不要把该 scheme 当作数据传往了 Google Cloud 的证据。

另外两点事实同样来自该 tag 的源码与文档：一个 Actor 同一时间只拥有一份持久化快照，下一次成功的挂起会释放前一份快照。`ate-api-server` 会先删除存储桶中的对象，然后再删除数据库行。如果在这两步之间发生故障，数据库行会停留在 `ACTOR_STATE_DELETING`（其对象已清空），再次执行删除即可完成清理；而不会出现“行已删光、对象却残留成孤儿”的情况。

[图 8.1](#fig-8-1) 把这三处存放位置汇总在一起。

```figure
id: fig-8-1
kind: structure
title: 保存一个 Actor 的三个位置
claim: Postgres 保存每个 Actor 的记录，存储桶保存其持久化快照，而节点磁盘会在 30 分钟内额外保留一份本地副本。
caption: 圆柱代表 Postgres，水桶代表对象存储，节点上的托盘代表节点磁盘。各存储上的标注列出了组件名称以及我们在 25 个已挂起 Actor 下实测的占用空间。数据来自 capture/lab/C-resume-vs-size/20-storage-footprint.txt、capture/lab/C-resume-vs-size/23-storage-after-delete.txt 以及 v1.0.0 版的 schema 迁移脚本。
```

## 25 个已挂起 Actor 的磁盘开销 {#s-postgres-and-the-object-store-what-25-suspended-actors-cost-in-disk}

内存保真度的快照大小约等于 Actor 中实际写入数据的内存总量。我们的压载（ballast）Actor 持有随机字节，因此每一 MiB 都包含有效数据，展示了最坏情况下的占用；而同样持有 500 MiB 全零字节的 Actor 在节点上仅生成了 4.6 MiB 快照，如[第 3.4 节](#s-snapshot-fidelity-and-where-a-snapshot-lives)所示。

**我们实测**了单次运行下 25 个已挂起 Actor 的磁盘占用：环境为 x86 服务器虚拟机（24 vCPU，47 GB，嵌套 KVM）。每组 5 个 Actor，分别持有 0、50、200、500 与 1,000 MiB 数据，总计 8,750 MiB。

| 位置 | 存在 25 个已挂起 Actor 时 | 删除这 25 个 Actor 后 |
|---|---|---|
| 节点 `/var/lib/ate/snapshots` | 8,801 MiB | 1 MiB |
| 节点 `/var/lib/ate/snapshot-cache` | 1,765 MiB | 1,765 MiB |
| 存储桶 `ate-snapshots` | 10,824 MiB | 2,064 MiB |

[第 3.4 节的资源占用图](#fig-3-4c)以柱状图展示了这组数字。

节点为每份快照保留了一份本地副本：8,750 MiB Actor 内存共占用 8,801 MiB 磁盘空间。存储桶除了保存同样的数据外，还存有 2,064 MiB 的黄金快照（只要模板还在，黄金快照就不会被删）。Actor 删除后，快照缓存并不会立刻缩小，而是由 `atelet` 按自身周期定时清理。

节点副本最容易被忽视。异步挂起之后，`atelet` 会在节点上将文件保留 30 分钟，如[第 3.4 节](#s-snapshot-fidelity-and-where-a-snapshot-lives)所示。这些文件存放在宿主机目录中，Kubernetes 不会把它们算入任何 Pod 的磁盘限额。曾有一份公开 issue 报告节点因此触及磁盘压力阈值，导致 kubelet 驱逐了 Worker Pod。

**我们的立场：** 为节点磁盘预留足够空间，容量至少能装下 30 分钟内可能在该节点挂起的所有 Actor 内存总和，再加上快照缓存；为存储桶预留空间时，需覆盖全部已挂起 Actor 的内存加上每个模板的一份黄金快照。针对内存保真度，按实际持有数据的内存总量上浮约 1% 估算（我们的测试节点上 8,750 MiB 占用了 8,801 MiB），并在此之上保持安全余量。仅文件快照则小得多：对于卷中仅有一个小文件的 Actor，节点上只占 44 KiB，存储桶中只占 48 KiB。

## 集群外部的存储桶，以及网络距离的代价 {#s-postgres-and-the-object-store-a-bucket-outside-the-cluster-and-what-distance-costs}

本手册中的其他实验均使用集群内部的存储桶。在本部分，我们把存储桶移出集群并注入了网络延迟。[图 8.1b](#fig-8-1b) 展示了每一轮循环的耗时。

```figure
id: fig-8-1b
kind: chart
title: 集群外部的存储桶，注入 20 ms 与 100 ms 往返延迟
claim: 注入 20 ms 往返延迟后，1,000 MiB Actor 从存储桶恢复耗时达到 10.2 s，而非原先的 4.8 s。
caption: 每个面板从左到右阅读，依次从集群内存储桶过渡到延迟更高的外部存储桶。每个圆点代表一轮循环，折线连接同一内存规模下的中位数；横轴步长未按比例绘制。数据来自 capture/lab/summary/object-store-x86.json。
```

**我们实测**了这组对比：环境为第二台 x86 服务器虚拟机（16 vCPU，23 GB），除非表格另有说明，每个单元格测试 5 轮循环。一轮循环包括一次 `--mode sync` 挂起、等待节点副本清理完成，以及发送一次请求。仅在本组测试中，`atelet` 配置了 3 s 上传延迟与 10 s 分离延迟。外部存储桶是运行在同一台虚拟机容器中的 rustfs（位于 kind 网络之外）。我们用 `tc netem` 注入延迟，从节点发起的连接实际往返耗时分别为 20.3 ms 与 100.4 ms。全部 49 个请求均返回 200。

| 存储桶位置 | 增加的往返延迟 | 内存数据量 | 同步挂起中位数（范围） | 从存储桶恢复中位数（范围） |
|---|---|---|---|---|
| 集群内 | 无 | 0 MiB | 0.52 s (0.44 to 0.55) | 0.25 s (0.22 to 0.28) |
| 集群内 | 无 | 200 MiB | 2.07 s (1.83 to 2.21) | 1.04 s (0.91 to 1.09) |
| 集群内 | 无 | 1,000 MiB | 6.44 s (5.32 to 7.11) | 4.50 s (4.49 to 4.84) |
| 集群外 | 无 | 0 MiB | 0.47 s (0.45 to 0.55) | 0.25 s (0.22 to 0.34) |
| 集群外 | 无 | 200 MiB | 2.14 s (1.84 to 2.31) | 1.08 s (1.03 to 1.10) |
| 集群外 | 无 | 1,000 MiB | 7.09 s (5.80 to 7.23) | 4.79 s (4.54 to 4.95) |
| 集群外 | 20 ms | 0 MiB | 0.66 s (0.61 to 0.76) | 0.37 s (0.35 to 0.45) |
| 集群外 | 20 ms | 200 MiB | 2.70 s (2.44 to 2.81) | 2.50 s (2.49 to 2.71) |
| 集群外 | 20 ms | 1,000 MiB，4 轮循环 | 8.39 s (7.17 to 8.90) | 10.24 s (9.62 to 10.87) |
| 集群外 | 100 ms | 0 MiB | 1.53 s (1.41 to 1.59) | 0.94 s (0.86 to 1.06) |

从表格中可以得出三条结论：在不加延迟的情况下，把存储桶移到集群外几乎没有影响；20 ms 的往返延迟使 200 MiB 与 1,000 MiB 的恢复时间翻倍以上，而挂起耗时增幅较小；在 100 ms 延迟下，即使没有任何内存数据的 Actor 也要承受开销，恢复耗时从 0.25 s 升至 0.94 s。

使用这些数据前请注意测试边界：该存储桶运行在同一台虚拟机上，因此延迟是模拟出来的，且存储桶与节点共享同一块磁盘与同一颗 CPU，带宽也未加限制。该次运行缺失了 100 ms 下的两个单元格，下一部分补齐了它们；20 ms 下 1,000 MiB 的第 5 轮循环仍然空缺。下一部分还将存储桶进一步移到了另一台虚拟机上。

**我们的立场：** 在向用户承诺恢复耗时之前，先实测集群节点到存储桶的网络往返延迟。务必将存储桶部署在与集群相同的区域（region）。必须快速唤醒的 Actor 离不开节点本地副本，请按照[第 3.4 节](#s-snapshot-fidelity-and-where-a-snapshot-lives)的方法，将分离延迟设置为该 Actor 的最长空闲时长。

## 另一台机器上的存储桶 {#s-postgres-and-the-object-store-a-bucket-on-another-machine}

随后我们把存储桶部署到了另一台虚拟机上。[图 8.1c](#fig-8-1c) 展示了每一轮循环的数据。

```figure
id: fig-8-1c
kind: chart
title: 另一台虚拟机上的存储桶：TLS、限速与附加延迟下的表现
claim: 当存储桶位于另一台虚拟机时，发往 1,000 MiB Actor 的请求在 10 s 后收到 504，并在 12 s 后拿到首个 200 响应。
caption: 每个面板从左到右阅读，从明文直连路径过渡到带限制的路径。每个圆点是一轮循环，短横线是一组数据的中位数，组上方的数字是内存数据量（MiB）。纵轴每升一格放大十倍。数据来自 capture/lab/summary/remote-store-x86.json。
```

**我们实测**了这一组场景：环境为第二台 x86 服务器虚拟机（16 vCPU，23 GB），除非表格另有说明，每个单元格测试 5 轮循环。存储桶是运行在同一台物理服务器上另一台虚拟机容器中的 rustfs。

测试方法与前面相同，仅有一处调整：当请求返回 504 时，客户端每隔 1 秒重发一次直至收到首个 200 响应，且不发送 `revert`。因此最后一列属于上限值，精度约为 1 s。全部 51 轮循环最终都返回了 200 与正确的计数值。

此处每项数值都取决于网络路径本身：两台虚拟机通过 hypervisor 的用户态网络相连，5 次测试中节点发起连接的耗时为 0.7 至 1.8 ms；拷贝 300 MiB 数据上传耗时 3.9 s、下载耗时 4.5 s（包含约 1 s 的客户端启动时间），折合传输速率约为每秒 100 MiB。

| 访问存储桶的路径 | 内存数据量 | 同步挂起中位数（范围） | 首次响应 | 耗时至首个 200 的中位数（范围） |
|---|---|---|---|---|
| 明文 HTTP | 0 MiB | 0.49 s (0.47 to 0.56) | 200 | 0.28 s (0.26 to 0.30) |
| 明文 HTTP | 200 MiB | 3.07 s (3.00 to 3.15) | 200 | 2.64 s (2.63 to 2.68) |
| 明文 HTTP | 1,000 MiB | 13.10 s (11.73 to 14.06) | 10.05 s 后返回 504，5 次全部如此 | 12.15 s (11.44 to 12.45) |
| TLS | 0 MiB | 0.48 s (0.46 to 0.52) | 200 | 0.26 s (0.25 to 0.32) |
| TLS | 200 MiB | 4.96 s (4.64 to 5.01) | 200 | 2.54 s (2.48 to 2.61) |
| TLS | 1,000 MiB | 20.78 s (20.12 to 22.35) | 504，5 次全部如此 | 12.45 s (12.24 to 12.72) |
| 明文 HTTP，限速 100 Mbit/s | 200 MiB | 18.63 s (18.42 to 18.90) | 504，5 次全部如此 | 18.06 s (17.90 to 18.20) |
| 明文 HTTP，限速 20 Mbit/s | 200 MiB | 88.50 s (88.32 to 88.55) | 504，5 次全部如此 | 87.80 s (87.79 to 87.86) |
| 明文 HTTP，增加 100 ms 延迟 | 0 MiB | 1.54 s (1.35 to 1.79) | 200 | 1.98 s (1.46 to 2.15) |
| 明文 HTTP，增加 100 ms 延迟 | 200 MiB | 107.4 s (106.8 to 107.6) | 504，5 次全部如此 | 55.1 s (54.7 to 55.2) |
| 明文 HTTP，增加 100 ms 延迟 | 1,000 MiB，1 轮循环 | 424.2 s | 504 | 213.4 s |

从表中可以得出四条结论：

- **跨机器比同机容器开销更高。** 无流量整形时，200 MiB 恢复耗时 2.64 s，而同机容器存储桶仅为 1.08 s；1,000 MiB 为 12.15 s 对比 4.79 s。
- **超过 10 s 的恢复会先返回 504。** 在这 51 轮循环中有 26 轮首次在 10.05 s 后收到 504。但后台恢复并未中断，后续请求成功返回 200 及正确状态。[第 4.4 节](#s-request-parking)解释了这一超时上限。
- **当快照较大时，带宽直接决定耗时。** 在 20 Mbit/s 限速下，200 MiB 双向传输均耗时约 88 s，与“数据量除以带宽”基本吻合。
- **只要数据仍在传输，同步挂起就没有固定超时上限。** 其中一次挂起持续了 424 s 并最终成功。

请勿把带有 100 ms 延迟的那几行当作真实广域网链路的表现。在这条测试路径上，加延迟后拷贝 300 MiB 双向都要耗时 55 s（速率仅约每秒 5.5 MiB），因为用户态网络将每条连接都经由宿主机上的单个进程转发，延迟使吞吐降到了原来的约 1/18。我们未实测 100 ms 延迟的真实物理链路，因此无法给出真实链路数据。

**我们实测**并补全了前一轮测试缺失的两个单元格：沿用前一轮方法，每格 5 轮循环，存储桶位于同一虚拟机容器中，注入 100 ms 延迟。在 200 MiB 下同步挂起中位耗时为 7.17 s（5.26 至 8.43），请求到首个 200 耗时 8.74 s（6.98 至 12.83）；在 1,000 MiB 下同步挂起中位耗时为 14.17 s（12.89 至 14.66），请求到首个 200 耗时 16.16 s（16.05 至 16.47）。这 10 次请求中有 6 次先收到了 504。

可见同样的 200 MiB 与同样的 100 ms 延迟，在一条路径上耗时 8.74 s，在另一条路径上则耗时 55.1 s。

### 通往存储桶的 TLS {#s-postgres-and-the-object-store-tls-to-the-bucket}

Substrate v1.0.0 没有提供用于配置存储桶 CA 的安装选项。**源码实现**使用 AWS SDK 的默认配置构建对象存储插件客户端 {{code}}，而该 SDK 会读取环境变量 `AWS_CA_BUNDLE`。因此我们通过一个补丁把 CA 传给了该插件。

```listing
title: 为对象存储插件注入 CA 的补丁
source: capture/lab/X-remote-store-pg/_scripts/x1-store.sh
lang: bash
note: 截取自该次运行脚本的四行，省略了一行，补丁行的中间部分做了截断。该补丁向插件容器添加了一个卷、一个挂载点以及一个环境变量。
---
  kc -n ate-system create configmap x-store-ca --from-file=ca.crt=$HOME/x/tls/ca.crt --dry-run=client -o yaml | kc apply -f - >> 11-patches.log 2>&1
  for w in ds/atelet deploy/ate-api-server; do
    i=$(idx $w objectstore-plugin initContainers)
…
    kc -n ate-system patch $w --type=json -p "[{\"op\":\"add\",\"path\":\"/spec/template/spec/volumes/-\",\"value\":{\"name\":\"x-store-ca\",\"configMap\":{\"name\":\"x-store-ca\"}}},…{\"op\":\"add\",\"path\":\"/spec/template/spec/initContainers/$i/env/-\",\"value\":{\"name\":\"AWS_CA_BUNDLE\",\"value\":\"/x-store-ca/ca.crt\"}}]" >> 11-patches.log 2>&1
```

脚本中的 `kc` 是带有该集群 kubeconfig 的 `kubectl`。该插件同时运行在 `atelet` 与 `ate-api-server` 中，因此补丁需要同时应用到这两者。

**我们实测**了同一虚拟机上的效果：持有 CA 的客户端顺利完成 TLS 1.3 握手，而未配置 CA 的 `curl` 以退出码 60 中止。从表中可以看出，TLS 仅增加了挂起耗时：200 MiB 挂起从 3.07 s 增至 4.96 s，1,000 MiB 挂起从 13.10 s 增至 20.78 s；而恢复耗时依然落在明文路径的区间之内。

**我们的立场：** 请将此补丁视作你自行维护的定制变更，并在每次执行 `ate-setup deploy` 或升级后重新检查。安装器并不知道该环境变量，重新部署会直接覆盖容器定义并抹去它。

## 后续计划 {#s-postgres-and-the-object-store-coming-next}

本手册所有实验中的对象存储都是 rustfs，分别运行在集群内部、同一虚拟机容器以及同一物理机的另一台虚拟机上；外部 Postgres 则分别运行在同一虚拟机与另一台虚拟机上。下一版将补充 Google Cloud Storage、Amazon S3 以及 100 ms 延迟的真实链路测试，同时还会补充托管数据库、Postgres 恢复以及存储桶恢复。[下一版规划](#s-next-edition)列出了完整清单。

在这些实验补齐之前，我们暂不提供经过实测验证的备份操作步骤。同一时钟时刻分别触发的两份备份并不构成一份一致性备份：在两者之间发生的任何挂起或删除操作，都会导致数据库行与存储桶对象失去同步。

```takeaways
- 使用 `kubectl ate get actor` 列出 Actor，因为 Kubernetes 本身不保存 Actor 对象。
- 必须将 Postgres 与存储桶放在一起备份，并在恢复时一并还原。
- 在业务依赖集群之前，务必替换掉内置的单副本 Postgres。
- 在存储桶中查找快照时，从 `snapshotUri` 中读取 atespace 与 Actor UID。
- 按 30 分钟内单节点上可能挂起的所有 Actor 内存总和来规划节点磁盘容量。
- 初始化外部 Postgres 时，必须在单个事务内执行 `setup.sql`。
- 在承诺恢复耗时之前，先实测节点到存储桶的往返延迟。
- 从远端存储桶恢复遇到 504 时只需重新发送请求，不要执行回退。
- 通过 `AWS_CA_BUNDLE` 为对象存储插件配置 CA，因为安装器不提供该参数。
```

Sources: capture/lab/summary/external-postgres-x86.json, capture/lab/summary/object-store-x86.json, capture/lab/U-pg-upgrade-scale/10-extpg-install/steps.tsv, capture/lab/U-pg-upgrade-scale/10-extpg-install/20-pg-setup-attempt2-no-transaction.log, capture/lab/U-pg-upgrade-scale/10-extpg-install/20-pg-setup.log, capture/lab/U-pg-upgrade-scale/10-extpg-install/29-deploy-diff.txt, capture/lab/U-pg-upgrade-scale/10-extpg-install/31-api-server-log-db-not-provisioned.txt, capture/lab/U-pg-upgrade-scale/10-extpg-install/30-deploy-attempt2-db-not-provisioned.log, capture/lab/U-pg-upgrade-scale/10-extpg-install/41-ate-system-objects.txt, capture/lab/U-pg-upgrade-scale/10-extpg-install/43-pg-connections-and-tables.txt, capture/lab/T-drain-store/90-store-cycles.tsv, capture/lab/T-drain-store/83-netem-rtt.txt, capture/lab/T-drain-store/82-atelet-args-patched.txt, capture/lab/summary/validation-memory-x86.json, capture/lab/summary/validation-fidelity-x86.json, capture/lab/A-quickstart/60-state.log, capture/lab/B-lifecycle/23-actor-after-sync-suspend.yaml, capture/lab/C-resume-vs-size/20-storage-footprint.txt, capture/lab/C-resume-vs-size/23-storage-after-delete.txt, capture/lab/summary/footprint-x86.json, capture/lab/K-kagent/inventory/workloads.txt（PostgreSQL Deployment）; go/core/pkg/install/bundled_postgres.yaml（kagent v1.0.0，trust 认证设置）; cmd/ateapi/main.go（Postgres 命令行标志）, docs/dev/cloud-sql-scaling-guide.md 与 issue #3702（负载报告）; cmd/ateapi/internal/store/atepg/migrations/000001_initial.sql（数据表定义）, cmd/ateapi/internal/store/atepg/lease.go（租约实现）, manifests/ate-install/postgres/postgres.yaml（副本数、镜像、卷声明）, manifests/ate-install/ate-api-server.yaml（副本数）与 manifests/ate-install/kind/（对应 v1.0.0）; docs/guides/postgres.md, docs/guides/node-storage.md 与 docs/reference/api-guide.md（快照布局、删除顺序，对应 v1.0.0）; issue #3101（节点本地快照导致的磁盘压力）。, capture/lab/summary/remote-store-x86.json, capture/lab/summary/remote-postgres-x86.json, capture/lab/X-remote-store-pg/22-store-cycles.tsv, capture/lab/X-remote-store-pg/13-path.txt, capture/lab/X-remote-store-pg/19-tls-store-check.txt, capture/lab/X-remote-store-pg/_scripts/x1-store.sh, capture/lab/X-remote-store-pg/40-pg-install/steps.tsv, capture/lab/X-remote-store-pg/40-pg-install/30-pg-setup.log, capture/lab/X-remote-store-pg/40-pg-install/10-pg-reach.txt, capture/lab/X-remote-store-pg/40-pg-install/51-ate-system-objects.txt, capture/lab/X-remote-store-pg/50-pg-tests/05-pg-round-trip.txt, capture/lab/X-remote-store-pg/50-pg-tests/11-cycles-delay0.tsv, capture/lab/X-remote-store-pg/50-pg-tests/11-cycles-delay20.tsv, capture/lab/X-remote-store-pg/50-pg-tests/12-running-requests-delay0.tsv, capture/lab/X-remote-store-pg/50-pg-tests/12-running-requests-delay20.tsv
