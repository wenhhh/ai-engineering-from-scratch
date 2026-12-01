# 快照保真度与快照的存放位置

> 快照保存什么取决于其保真度设置，体积等于持有数据的内存大小，并且在挂起后的五分钟内仅存在于单台节点上。

你的智能体向 `/tmp` 写了一个文件、启动了一个后台进程，然后结束了这一轮。下一轮启动时，文件没了，进程也不在了。什么都没有报错——只是模板指定了仅保存文件的快照，而 `/tmp` 并不在保存范围内。第二个意外还在节点上等着你：一分钟前拍下的快照，此时还没有进入对象存储。

学完本节后，你可以为模板选择合适的保真度，并估算已挂起 Actor 所需的磁盘空间；你还可以说出挂起后的每一分钟里快照究竟位于何处。

## 三种保真度 {#s-snapshot-fidelity-and-where-a-snapshot-lives-three-fidelities}

**快照保真度（Snapshot fidelity）：** 指快照所保留的状态层级集合。模板在 `snapshotConfig.preferredFidelity` 中指定希望达到的最高级别，且每个级别都包含它下方所有级别的内容 {{code}}。

| 保真度 | 快照保存的内容 | 恢复行为 |
|---|---|---|
| `SNAPSHOT_FIDELITY_VOLUMES` | `durableDir` 卷 | 从镜像重新启动容器，并挂载回这些卷 |
| `SNAPSHOT_FIDELITY_ROOTFS` | 卷内容，加上自启动以来对根文件系统的写入 | 从镜像重新启动容器，并还原这些写入 |
| `SNAPSHOT_FIDELITY_MEMORY` | 卷内容、根文件系统写入以及进程内存 | 直接延续原有的进程继续运行 |

kagent 使用第一级。它的模板在 `/data` 下挂载了一个 `durableDir` 卷，并将保真度设为 `SNAPSHOT_FIDELITY_VOLUMES`。在某个会话的第一轮，我们让智能体向三个位置写入内容并启动一个后台进程：

```listing
title: 第 1 轮写入的内容
source: capture/lab/K-kagent/session1/turn1.txt
lang: text
note: 文件第一行。省略了命令末尾仅用于打印数值的部分。
---
RUN: mkdir -p /data/workspace && echo hello-from-turn1 > /data/workspace/note.txt; echo scratch-turn1 > /tmp/scratch.txt; echo rootfs-turn1 > /root-marker.txt 2>/dev/null; (nohup sleep 100000 >/dev/null 2>&1 &) ;…
```

kagent 在那一轮结束后挂起了该 Actor。第二轮读取了同样的位置：

```listing
title: 第 2 轮读到的结果
source: capture/lab/K-kagent/session1/turn2.out
lang: text
note: 文件的前四行。
---
note=hello-from-turn1
scratch=cat: can't open '/tmp/scratch.txt': No such file or directory
bg=
uptime=0.74
```

`/data` 下的笔记还在，`/tmp` 里的文件消失了，`sleep` 进程也不见了，沙箱的运行时长变成了 0.74 秒。第 1 轮向 `/` 写入失败，是因为该编排框架不以 root 身份运行。

另一端则是 `SNAPSHOT_FIDELITY_MEMORY`，我们的计数器和内存测试用的就是这一级。为了对比三个级别，我们在每个级别下各运行了一个 Actor。该 Actor 持有 50 MiB 随机字节并启动一个子进程，同时分别在内存、根文件系统文件以及 `durableDir` 卷文件中各维护一个计数。

| 保真度 | 内存计数 | 根文件系统计数 | 卷计数 | 恢复后的进程 | 节点上的快照大小 | 10 次恢复中位数 |
|---|---|---|---|---|---|---|
| `SNAPSHOT_FIDELITY_VOLUMES` | 重置回 1 | 重置回 1 | 延续到 25 | 新进程，已运行 0.2 至 0.4 s | 44 KiB | 0.52 s |
| `SNAPSHOT_FIDELITY_ROOTFS` | 重置回 1 | 延续到 25 | 延续到 25 | 新进程，已运行 0.2 至 0.3 s | 72 KiB | 0.50 s |
| `SNAPSHOT_FIDELITY_MEMORY` | 延续到 25 | 延续到 25 | 延续到 25 | 同一进程，子进程仍在 | 56.9 MiB | 0.25 s |

**我们实测**过 x86 服务器客户机（24 vCPU、47 GB、嵌套 KVM）上的这三个 Actor，使用 gVisor，每个级别各 1 个 Actor。每个 Actor 接收 25 次请求、中间穿插 13 次挂起，全部 75 次请求均返回 200。恢复耗时列是在快照位于节点本地时，客户端对已挂起 Actor 发起单次请求的耗时。每次测 10 次异步挂起的中位数耗时在两个较低级别下为 0.32 秒，在内存级别下为 0.54 秒。

在两个较低级别下，每次恢复都是一次容器冷启动。由于快照只有几十 KiB，主要耗时就是你的应用启动时间。我们的 Go Actor 启动只需 0.3 秒，因此它的恢复花了 0.5 秒，是内存级恢复的两倍。kagent 实验运行在第二台 x86 服务器客户机（16 vCPU、31 GB）上，在 `SNAPSHOT_FIDELITY_VOLUMES` 下其框架镜像恢复的中位数耗时为 0.38 秒。

Python 智能体的启动要慢得多。我们在同一台客户机的第 9 部分示例集群上测试了一个 Python 智能体，在每个保真度级别下各跑了三轮对话。在 `SNAPSHOT_FIDELITY_VOLUMES` 下，挂起后的下一轮耗时 4.5 至 5.1 秒；而在 `SNAPSHOT_FIDELITY_MEMORY` 下，只需 0.30 至 0.32 秒。[有状态智能体 Actor](#s-a-stateful-agent-actor)展示了该次运行。

```figure
id: fig-3-4b
kind: comparison
title: 每种保真度各自保留的内容
claim: 只有 SNAPSHOT_FIDELITY_MEMORY 会保留进程，两个较低级别在每次恢复时都会启动新进程。
caption: 每列从上往下阅读。青绿色层级保存在快照中，灰色层级会在挂起时丢失。最下方几行给出了各级别单个 Actor 在 x86 服务器客户机上实测的恢复中位数与三项计数结果。数据来自 capture/lab/summary/validation-fidelity-x86.json。
```

`preferredFidelity` 只是一个上限，内存快照在恢复时可能会降级。内存快照会记录拍摄它的 Worker 所使用的 CPU 架构、CPU 特性以及沙箱构建版本，并且只能恢复到完全匹配的 Worker 上。如果匹配的 Worker 都没有空闲容量，Substrate 会改为在另一台 Worker 上恢复文件并重新启动进程 {{docs}}。我们在实验中没有触发过这种降级，但你在编写 Actor 时仍应保证它即便从文件重新启动也能正常工作——哪怕你使用的是内存级保真度。

## 快照体积等于持有数据的内存大小 {#s-snapshot-fidelity-and-where-a-snapshot-lives-a-snapshot-is-as-large-as-the-memory-that-holds-data}

先看最坏情况：一个内存中装满随机字节的 Actor。

| Actor 持有的内存 | 节点上的快照大小 |
|---|---|
| 0 MiB | 1.3 MiB |
| 50 MiB | 51.7 MiB |
| 200 MiB | 201.9 MiB |
| 500 MiB | 502.2 MiB |
| 1,000 MiB | 1,002.7 MiB |

几乎全部体积都来自同一个文件：

```listing
title: 200 MiB Actor 快照中最大的文件
source: capture/lab/C-resume-vs-size/snapdir-b200-1.txt
lang: text
note: 文件的最后一行。第一个数字是字节大小，省略了检查点文件夹的名称。
---
211574784 /var/lib/ate/snapshots/a77c2723-c524-46d0-9a7e-caa97f36ab9c/local-checkpoint/…/pages.img
```

**我们实测**了这些体积，通过 `du` 在 x86 服务器客户机的 kind 节点上读取，每种规格各 1 个 Actor，内存内容为随机字节。每个 Actor 的快照目录以其 uid 命名。

随机字节是同内存规模下能生成的最大快照。我们用全零字节以及半零半随机字节再次运行了同一个 Actor：

```figure
id: fig-3-4d
kind: chart
title: 三种内存内容下节点上的快照体积
claim: 持有 500 MiB 全零字节的 Actor 快照仅有 4.6 MiB，而持有等量随机字节的同一 Actor 快照为 504.1 MiB。
caption: 每个圆点代表节点上一个 Actor 的快照大小，每条折线连接同一类内存的两种规格。虚线表示快照大小等于所持内存大小。紫罗兰色文字为从节点恢复 10 次的中位数耗时。测于 x86 服务器客户机。数据来自 capture/lab/summary/validation-memory-x86.json。
```

| Actor 持有的内存 | 节点上的快照 | 对象存储中的副本 | 从节点恢复中位数 | 异步挂起中位数 |
|---|---|---|---|---|
| 200 MiB 全零字节 | 4.0 MiB | 1.1 MiB | 0.24 s | 0.35 s |
| 500 MiB 全零字节 | 4.6 MiB | 1.1 MiB | 0.23 s | 0.35 s |
| 200 MiB 半零半随机 | 103.8 MiB | 101.1 MiB | 0.28 s | 0.66 s |
| 500 MiB 半零半随机 | 254.4 MiB | 251.2 MiB | 0.57 s | 0.79 s |
| 200 MiB 全随机字节 | 203.8 MiB | 201.2 MiB | 0.42 s | 0.80 s |
| 500 MiB 全随机字节 | 504.1 MiB | 501.3 MiB | 1.07 s | 1.07 s |

**我们实测**了 x86 服务器客户机（24 vCPU、47 GB、嵌套 KVM）上的 6 个 Actor，每行对应一个。每个 Actor 均执行 10 次恢复与 10 次异步挂起，全部 60 次恢复均返回 200，且每次计数正常延续。表格中的体积均为节点上及对象存储数据目录中单次 `du` 的读数。

因此，快照体积取决于实际装有数据的内存，而恢复耗时也遵循同一批字节。持有 500 MiB 全零内存页的 Actor 在 0.23 秒内就完成了恢复，跟空 Actor 一样快。不过对于真实的程序堆内存不要指望如此——前文那个带有百万随机值字典的 Python 进程报告了 245 MiB 的峰值内存，它在节点上的快照为 215.2 MiB，恢复时间见[第 3.3 节](#s-suspendactor-and-resumeactor)。

对象存储并没有缩小随机字节快照的体积。Substrate 在上传前会压缩每个对象 {{code}}，而随机字节无法压缩。Python Actor 的副本在对象存储中占 110.1 MiB，大约只有其节点副本的一半。我们尚未定位是哪一步缩小了它的体积，该项排查留待下一版完成。

| 位置 | 存在 25 个已挂起 Actor 时 | 将它们全部删除后 |
|---|---|---|
| 节点上的快照 | 8,801 MiB | 1 MiB |
| 节点上的快照缓存 | 1,765 MiB | 1,765 MiB |
| 对象存储 | 10,824 MiB | 2,064 MiB |

**我们实测**过 x86 服务器客户机（24 vCPU、47 GB、嵌套 KVM）上的这套磁盘占用。节点上共有五种规格各 5 个 Actor，合计持有 8,750 MiB 内存，每个 Actor 存活了 3 至 8 分钟。删除后留在对象存储中的 2,064 MiB 属于黄金快照——只要不删除模板，模板就会一直保留它的黄金快照。

```figure
id: fig-3-4c
kind: chart
title: 25 个已挂起 Actor 的磁盘占用及删除后的残留
claim: 合计持有 8,750 MiB 内存的 25 个已挂起 Actor 在节点上占用了 8,801 MiB，在对象存储中占用了 10,824 MiB。
caption: 每组一对柱子代表一个存储位置。实心柱表示存在 25 个已挂起 Actor 时的大小，轮廓柱表示全部删除后的大小。虚线标出所有 Actor 合计持有的内存大小。测于 x86 服务器客户机。数据来自 capture/lab/summary/footprint-x86.json。
```

一个 Actor 在对象存储中通常拥有一份快照，而在异步挂起后可能同时存在两份。同步挂起会删除较早的快照；异步挂起会暂时保留旧快照，因为新快照尚未完成持久化。直到新快照持久化之后的下一次挂起，旧快照才会被删除；删除 Actor 则会同时移除这两份 {{docs}}。

因此，请按所有已挂起 Actor 所持有效数据内存的两倍上限来规划对象存储空间，并为每个模板额外留出一份黄金快照。节点磁盘空间则应按最近 30 分钟内挂起的 Actor 来规划，并加上快照缓存空间——在我们删除了全部 25 个 Actor 之后，快照缓存依然占着 1,765 MiB。

## 两个定时器决定快照在哪里 {#s-snapshot-fidelity-and-where-a-snapshot-lives-two-timers-decide-where-the-snapshot-is}

**节点本地快照（Node-local snapshot）：** Worker 在挂起时写入所在节点磁盘的副本，由 atelet 管理。

**持久化快照（Durable snapshot）：** 存放在对象存储中的副本。在上传完成前其状态为 `SNAPSHOT_STORAGE_STATE_PENDING`，上传完成后变为 `SNAPSHOT_STORAGE_STATE_COMPLETED`。

在一次异步挂起之后，atelet 会为每个快照启动两个定时器 {{code}}：

- `--snapshot-upload-delay`，默认 5 分钟：开始上传到对象存储前的等待时间。
- `--snapshot-detach-delay`，默认 30 分钟：atelet 删除节点上的本地副本并清除 Actor 节点绑定之前的等待时间。

我们挂起了五个 Actor，并连续 42 分钟每隔 10 秒读取一次它们的状态。其中第五个 1,000 MiB 的 Actor 因为资源池容量不足从未获得过 Worker，没有生成自己的快照，因此下面的数据对应另外四个 Actor：

```listing
title: 挂起五分钟后的上传完成记录
source: capture/lab/D-durability/10-watch-part1.tsv
lang: text
note: 节选自 Actor d0 的三行记录，省略了每行中第一个快照（即黄金快照）。
---
2026-11-12T10:31:10.270Z	d0	suspended-async	ACTOR_STATE_SUSPENDED	kind-control-plane	…SNAPSHOT_OWNER_ACTOR:SNAPSHOT_STORAGE_STATE_PENDING:gen2:kind-control-plane
…
2026-11-12T10:36:01.379Z	d0	state	ACTOR_STATE_SUSPENDED	kind-control-plane	…SNAPSHOT_OWNER_ACTOR:SNAPSHOT_STORAGE_STATE_PENDING:gen2:kind-control-plane
2026-11-12T10:36:12.367Z	d0	state	ACTOR_STATE_SUSPENDED	kind-control-plane	…SNAPSHOT_OWNER_ACTOR:SNAPSHOT_STORAGE_STATE_COMPLETED:gen2:kind-control-plane
```

```listing
title: 挂起三十分钟后的解绑记录
source: capture/lab/D-durability/10-watch-part2.tsv
lang: text
note: 节选自 Actor d0 的两行记录。第五列及快照末尾的节点名变成了一个短横线。
---
2026-11-12T11:01:02.649Z	d0	state	ACTOR_STATE_SUSPENDED	kind-control-plane	…SNAPSHOT_OWNER_ACTOR:SNAPSHOT_STORAGE_STATE_COMPLETED:gen2:kind-control-plane
2026-11-12T11:01:13.670Z	d0	state	ACTOR_STATE_SUSPENDED	-	…SNAPSHOT_OWNER_ACTOR:SNAPSHOT_STORAGE_STATE_COMPLETED:gen2:-
```

**我们实测**了 x86 服务器客户机（24 vCPU、47 GB、嵌套 KVM）上使用默认定时器的这四个 Actor（分别持有 0、50、200 和 500 MiB）。挂起后 301 至 311 秒上传完成；挂起后 1,801 至 1,803 秒节点本地副本被清除，此时节点上的快照目录大小从 758 MiB 骤降至 1 MiB。由于我们的采样间隔为 10 秒，每个记录时间点最多会有 10 秒的观测延迟。

```figure
id: fig-3-4
kind: timeline
title: 异步挂起后快照的存放位置变化
claim: 在异步挂起后的前五分钟内，新快照的唯一副本只存在于单台节点上。
caption: 每一行代表一个 Actor，标注了其内存大小（MiB）。玫瑰红时段仅有节点上一份副本，紫罗兰色时段同时有两份副本，青绿色时段仅剩对象存储副本。琥珀色圆点是结束本次观察的那次恢复及客户端测得的耗时。各行下方的圆点标出了节点磁盘上快照的体积。数据来自 capture/lab/summary/timers-x86.json 与 capture/lab/summary/resume-x86.json。
```

这三个时段对你意味着三种不同的风险与性能特征：

1. 在前 5 分钟内，节点保存着唯一的副本。如果该副本丢失，Actor 会进入 `ACTOR_STATE_CRASHED`，自上一次持久化快照以来的工作成果将全部丢失。[第 3.5 节](#s-crashed-and-revertactor)展示了这种数据丢失。
2. 在第 5 至 30 分钟内，两份副本同时存在。此时恢复会直接读取节点本地副本，耗时沿着[第 3.3 节](#s-suspendactor-and-resumeactor)下方那条更快的曲线走。
3. 30 分钟过后，只有对象存储里还留着快照。恢复前必须先下载快照，每 MiB 的恢复时间大约翻倍。而且这个翻倍数字是在集群内置存储桶上测得的——[第 8.1 节](#s-postgres-and-the-object-store)测试了网络延迟多出 20 ms 的远程存储桶。

文档既不保证上传何时开始，也不保证何时结束 {{docs}}。请把 5 分钟当作最短风险窗口，而不是上限。

我们的立场：不要让重要状态暴露在第一时段的风险之下。对于单个 Actor，使用同步挂起即可消除这个窗口；在集群层面调小 atelet 的 `--snapshot-upload-delay` 可以缩短窗口，但无法彻底消除它。我们在一次测试中把 atelet 配成 3 秒和 10 秒，该次测试的全部 55 次请求均成功。缩短解绑延迟可以节省节点磁盘空间，但会让之后的每次恢复都变成一次下载。

## 标签是不依赖节点的副本 {#s-snapshot-fidelity-and-where-a-snapshot-lives-a-tag-is-a-copy-that-does-not-depend-on-the-node}

**标签（Tag）：** 为已挂起 Actor 的持久化快照创建的一个具名副本。通过 `kubectl ate create tag <name> --actor <actor>` 创建；如果快照尚未上传，该命令会先触发上传 {{code}}。随后可通过 `kubectl ate create actor <new> --tag <name>` 从该副本创建一个新的 Actor。

标签在对象存储中有自己独立的对象，位于该 atespace 下、Actor 各自目录之外。因此它不依赖于原 Actor 所在的节点，原 Actor 之后继续运行也不会影响它。这也让标签成了在节点停机前把 Actor 状态迁出该节点的唯一手段。

```listing
title: 某个 atespace 下的标签列表
source: capture/lab/P-node-loss/86-tags.txt
lang: text
note: 完整文件。前两个标签是两个模板的黄金标签，后三个是我们为两个 Actor 创建的标签。
---
ATESPACE   NAME                                   SCOPE                 STATE   SNAPSHOT                                                                       FIDELITY                   AGE
lab-n      09fee120-cd19-4121-8bae-5623fcbe70eb   TAG_SCOPE_PUBLISHED   Ready   gs://ate-snapshots/atespaces/lab-n/tags/1010ca2e-25b0-44d6-864f-a31a80da48c2   SNAPSHOT_FIDELITY_MEMORY   147m
lab-n      d8328610-2fdb-4974-a6ab-7c8671586d37   TAG_SCOPE_PUBLISHED   Ready   gs://ate-snapshots/atespaces/lab-n/tags/8d60620d-653e-469f-9dd1-9f11a89ce7e0   SNAPSHOT_FIDELITY_MEMORY   147m
lab-n      keep-t1                                TAG_SCOPE_ATESPACE    Ready   gs://ate-snapshots/atespaces/lab-n/tags/aca8c8e0-6dfd-4ee5-9e55-ced17f7c346e   SNAPSHOT_FIDELITY_MEMORY   12m
lab-n      keep-u1                                TAG_SCOPE_ATESPACE    Ready   gs://ate-snapshots/atespaces/lab-n/tags/13e4dabd-ad64-417f-95a5-ec1d5909c786   SNAPSHOT_FIDELITY_MEMORY   72s
lab-n      pend-u1                                TAG_SCOPE_ATESPACE    Ready   gs://ate-snapshots/atespaces/lab-n/tags/cfefcc57-5a75-418c-ae29-424958706266   SNAPSHOT_FIDELITY_MEMORY   69s
```

**我们实测**过节点停机实验中的三个标签，环境为第二台 x86 服务器客户机（16 vCPU、23 GB），每种情况各跑一次。使用 `--mode sync` 挂起的 Actor 在不到 1 秒内就生成了 `Ready` 状态的标签；最新快照仍处于节点上 `PENDING` 状态的 Actor 也是如此，且新标签完整保存了那份最新状态。随后我们停止了原节点。在另一台节点上，基于这些标签创建的新 Actor 在创建命令返回 1.2 秒后便响应了首个请求，该次首请求耗时 0.48 至 0.58 秒。

标签有三个局限：它的状态停留在所复制的那次挂起时刻，之后的工作不会包含在内；从它创建出来的 Actor 必须使用新名称；而且事后无法补救——对停机节点上滞留的 Actor 执行 `create tag` 会报错 `must be ACTOR_STATE_SUSPENDED to be tagged`。[第 8.2 节](#s-when-a-dependency-is-down)的节点停机处置手册使用了标签。

### 切勿删除黄金标签 {#s-snapshot-fidelity-and-where-a-snapshot-lives-do-not-delete-a-golden-tag}

模板的黄金标签也在同一张列表里，其作用域为 `TAG_SCOPE_PUBLISHED`，名称是一个 uid。`kubectl ate delete tag` 会直接接受并删除它——我们自己的清理脚本就犯过这个错，它删掉了该 atespace 下的所有标签，连带把两个模板的黄金标签也删掉了。

```listing
title: 黄金标签被删除后的模板状态
source: capture/lab/P-node-loss/96-golden-tag-deleted.txt
lang: text
note: 节选自文件中的八行，省略了末尾创建两个新模板的行。
---
## get actor-templates
ATESPACE   NAME         GOLDEN TAG                             ERROR   AGE
lab-n      ballast-0    d8328610-2fdb-4974-a6ab-7c8671586d37           170m
lab-n      ballast-50   09fee120-cd19-4121-8bae-5623fcbe70eb           170m
## get tags
ATESPACE   NAME   SCOPE   STATE   SNAPSHOT   FIDELITY   AGE
## create actor from template ballast-50
Error: failed to create actor: rpc error: code = FailedPrecondition desc = Tag not found
…
```

模板表面上看起来一切正常，实际上已经损坏。`get actor-templates` 依然列着原来的黄金标签 ID，且 `ERROR` 列为空；但每次执行 `create actor --template` 都会报错 `Tag not found`。我们在同一台客户机上遇到过一次这种情况，当时只能新建模板来继续实验。黄金标签被删后能否恢复，留待下一版验证。

```takeaways
- 仅在必须延续运行中进程时才选择 SNAPSHOT_FIDELITY_MEMORY。
- 在两个较低保真度级别下，将必须保留的文件存放在 durableDir 卷中。
- 编写 Actor 时确保它能从文件重新启动，即便使用了内存级别也是如此。
- 根据 Actor 实际持有的数据内存规划节点磁盘与对象存储空间。
- 在两个较低保真度级别下，每次恢复都要预期一次完整的应用冷启动。
- 把处于 PENDING 状态的快照视为仅存于单台节点上的孤本。
- 对不能丢失的状态，调小 --snapshot-upload-delay 或使用 --mode sync 挂起。
- 若需要能够将已挂起 Actor 的状态迁离原节点，请为其创建标签。
- 按名称精确删除标签，切勿删除模板列出的 TAG_SCOPE_PUBLISHED 标签。
```

Sources: 见 capture/lab/summary/timers-x86.json、capture/lab/summary/footprint-x86.json、capture/lab/summary/validation-memory-x86.json、capture/lab/summary/validation-fidelity-x86.json、capture/lab/summary/demos-x86.json、capture/lab/summary/kagent-turns-x86.json、capture/lab/V-validation/01-compressible/10-compressible.tsv、capture/lab/V-validation/02-python-runtime/10-python.tsv、capture/lab/V-validation/04-fidelity/10-fidelity.tsv、capture/lab/D-durability/10-watch-part1.tsv、capture/lab/D-durability/10-watch-part2.tsv、capture/lab/D-durability/00-atelet-args.txt、capture/lab/C-resume-vs-size/20-storage-footprint.txt、capture/lab/C-resume-vs-size/23-storage-after-delete.txt、capture/lab/C-resume-vs-size/snapdir-b200-1.txt、capture/lab/C-resume-vs-size/31-atelet-args-patched.txt、capture/lab/C-resume-vs-size/32-object-store.tsv、capture/lab/K-kagent/session1/turn1.txt、capture/lab/K-kagent/session1/turn2.out、capture/lab/K-kagent/session1/actor-template.yaml、capture/lab/B-lifecycle/20-trace-ops.tsv、capture/lab/B-lifecycle/22-actor-after-async-suspend.yaml、capture/lab/P-node-loss/86-tags.txt、capture/lab/P-node-loss/80-tag-rescue.tsv、capture/lab/P-node-loss/85-tag-rescue-running-and-pending.tsv、capture/lab/P-node-loss/96-golden-tag-deleted.txt、capture/lab/summary/node-loss-x86.json；以及 Agent Substrate v1.0.0：cmd/ateapi/internal/controlapi（CreateTag、DeleteTag）、api/ateapi/v1/ateapi.proto（SnapshotFidelity、Snapshot、SnapshotStorageState）、cmd/atelet/internal/snapshottracker/background.go（两个延迟参数）、internal/objectstoreplugin/node.go（压缩对象）、docs/reference/api-guide.md（Snapshot Storage Layout、Snapshot lifetime、Eviction）。
