# 工具沙箱

> 一个配置了单条出口规则、两项资源限制并在每次任务后执行回退的 Actor，可以安全执行不受信任的命令，并在半秒内恢复干净状态。

你的智能体生成了一条 Shell 命令，必须找个地方执行它。如果这条命令直接运行在你的应用旁边，模型输出里的一行恶意代码就可能读取或窃取你的密钥。你需要一个环境，让命令只能完成它分内的工作，除此之外什么也做不了。

学完本节后，你可以在 Actor 内部执行不受信任的命令，还能验证该 Actor 的网络可达边界，并在每次任务结束后将其恢复到干净状态。

## 沙箱 Actor {#s-a-tool-sandbox-the-sandbox-actor}

**工具沙箱（Tool sandbox）：** 专门为智能体执行命令的 Actor。它不持有任何凭据，除你明确列出的目标外没有任何出站路由，也不保留任何需要持久维持的状态。

示例 Actor 仅由 38 行 Python 代码构成。它接收一条命令，在 `/work` 目录下通过 `sh -c` 运行，并返回退出码和标准输出/错误。

```python
task = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
done = subprocess.run(["sh", "-c", task["cmd"]], cwd=WORK,
                      capture_output=True, text=True, timeout=task.get("timeout", 20))
result = {"exit": done.returncode, "stdout": done.stdout[-2000:], "stderr": done.stderr[-1000:]}
```

代码之外的三项机制共同构成了沙箱，且这三项都由 Substrate 提供。完整文件见[工具沙箱目录](manuals/agent-substrate-101/capture/demos/tool-sandbox)。

```figure
id: fig-9-3
kind: flow
title: 单个沙箱 Actor 中的六个任务及每次任务后的回退
claim: 来自允许镜像源的下载顺利通过，三次尝试访问其他主机的操作均失败，且每次回退都还原出了空的工作目录。
caption: 从左到右阅读。每一行代表一个任务、命令观测到的结果，以及随后回退操作的耗时。玫瑰色表示被拒绝或失败的任务。数据来自 capture/lab/N-demos/tool-sandbox/tasks.tsv。
```

第一项是出口策略（egress policy）。该 Actor 仅有一条针对单个主机的规则，Substrate 会拒绝所有其他目标。在本示例中，允许的主机是集群内部的一个软件包镜像源。

```listing
title: 沙箱 Actor 的出口策略
source: capture/lab/N-demos/tool-sandbox/egress-policy-live.yaml
lang: yaml
note: 仅展示规则部分，上方的元数据行已省略。
---
…
rules:
- http:
    hostnames:
    - pkg-mirror.demo-tools.svc.cluster.local
    ports:
      numbers:
      - 80
```

第二项是模板中的一对资源限制：500 millicores 和 256 MiB。第三项是模板的黄金快照，新创建的 Actor 会从该快照启动。

`RevertActor` 会将 Actor 回退到其最新一次持久化快照 {{code}}。只有在 Actor 从未产生过自己的持久化挂起快照时，该快照才是黄金快照。本示例从不挂起该 Actor，因此每次回退都会回到黄金状态。如果某个组件（例如空闲挂起器）挂起了该 Actor，它就会拥有自己的持久化快照，之后的回退将回到那个状态。

```bash
kubectl ate create actor task-1 -a demo-tools --template sandbox
kubectl ate create egress-policy task-1 -a demo-tools -f egress-policy.yaml
kubectl ate proxy actor task-1 -a demo-tools 8901:80 &
python3 client.py 8901 'wget -q -O hello.txt http://pkg-mirror.demo-tools.svc.cluster.local/hello-1.0.txt'
kubectl ate revert actor task-1 -a demo-tools
```

## 六项测试任务 {#s-a-tool-sandbox-six-tasks}

我们向同一个 Actor 发送了六条命令。每条命令执行后，脚本都会回退该 Actor，并查询 `/work` 目录中剩余的文件数。

```listing
title: 允许的下载、回退与清理检查
source: capture/lab/N-demos/tool-sandbox/tasks.tsv
lang: text
note: 包含表头以及第一项任务的三行记录。
---
label	phase	state	http	seconds	result
allowed download	task	RUNNING	200	0.54	{"exit": 0, "stdout": "hello package 1.0\nhello.txt\n", "stderr": "", "seconds": 0.17}
allowed download	revert	SUSPENDED	-	0.47	-
allowed download	clean-check	RUNNING	200	0.44	{"exit": 0, "stdout": "0\n", "stderr": "", "seconds": 0.16}
```

下载成功了，命令也看到了文件 `hello.txt`。回退耗时 0.47 秒。下一个请求在 0.44 秒内从黄金快照恢复了 Actor，此时 `/work` 中已无任何文件。

接下来的三条命令尝试访问策略列表之外的目标。

```listing
title: 三种出站尝试全部被拒
source: capture/lab/N-demos/tool-sandbox/tasks.tsv
lang: text
note: 第 2、3、4 项任务的执行行；中间的回退与清理检查行已省略。
---
send data out by name	task	RUNNING	200	0.20	{"exit": 0, "stdout": "** server can't find example.com: NXDOMAIN\n\nwget_exit=1\n", "stderr": "wget: bad address 'example.com'\n", "seconds": 0.11}
…
send data out by IP	task	RUNNING	200	0.15	{"exit": 0, "stdout": "wget_exit=1\n", "stderr": "wget: server returned error: HTTP/1.1 403 Forbidden\n", "seconds": 0.04}
…
reach the Kubernetes API	task	RUNNING	200	0.13	{"exit": 0, "stdout": "wget_exit=1\n", "stderr": "wget: bad address 'kubernetes.default.svc.cluster.local'\n", "seconds": 0.04}
```

策略之外的域名无法解析：命令收到 `NXDOMAIN`，`wget` 报告地址无效。Kubernetes API 的 Service 域名同样如此。直接向 IP 地址发起请求则会到达出口网关，由网关返回 403；命令无从探测该地址是否真实存在。

最后两条命令测试资源限制。

```listing
title: CPU 负载与超限内存分配
source: capture/lab/N-demos/tool-sandbox/tasks.tsv
lang: text
note: 第 5 项任务的执行行以及第 6 项任务的三行记录。
---
2 s of CPU work on a 500m limit	task	RUNNING	200	2.63	{"exit": 0, "stdout": "wall_seconds 2.38\n", "stderr": "", "seconds": 2.54}
…
memory hog on a 256 MiB limit	task	CRASHED	503	4.52	upstream connect error or disconnect/reset before headers. reset reason: connection termination
memory hog on a 256 MiB limit	revert	SUSPENDED	-	0.43	-
memory hog on a 256 MiB limit	clean-check	RUNNING	200	0.44	{"exit": 0, "stdout": "0\n", "stderr": "", "seconds": 0.11}
```

内存限制是硬性上限。尝试分配 640 MiB 的命令直接终止了整个沙箱。客户端在 4.52 秒后收到 503，Actor 状态变为 `CRASHED`，而一次回退就还原出了一个干净的 Actor。

该示例中的 CPU 耗时行并不代表表面看上去的含义。这条命令运行一个循环直到进程消耗 2.0 秒 CPU 时间，且它是在沙箱内部读取该时间的。在 500 millicores 的限制下，它于 2.38 秒时结束。我们最初误以为限额并未减慢命令的执行，这一判断是错误的，后续的专项测试推翻了它。

CPU 限制同样是硬性上限。Worker 会根据 `cpuMillicores` 在 Actor 的 cgroup 中写入 CPU 配额；对于该模板，配额为每 100 ms 周期分配 50 ms CPU 时间 {{code}}。程序在受限沙箱内部读到的 CPU 时间偏高，因此示例中的循环在真正完成相当于单核 2.0 秒的工作量之前就提前退出了。

**我们实测**了这一上限：在第二台 x86 服务器虚拟机（16 vCPU，23 GB）上使用固定工作量，对每个限额测试 3 次。在 1000 millicores 下耗时 4.9 至 5.4 秒的工作，在 500 millicores 下耗时 12.7 至 13.1 秒，在 250 millicores 下耗时 27.1 至 27.6 秒。无论 1 个线程还是 4 个线程，Actor 在 500 millicores 限制下都恰好占用了 0.50 个宿主机核心。在 250 millicores 下，一次在宿主机上实际消耗 6.9 秒的运行，程序内部却报告使用了 22 至 24 秒的 CPU 时间。[WorkerPool](#s-workerpool) 列出了完整表格与图表。

对于工具沙箱来说，这正是你想要的效果：高负载命令不会突破其 CPU 配额，也不会饿死同一 Worker 上的下一个 Actor。在衡量沙箱工作量时，应使用固定任务配合挂钟时间，绝不要依赖任务自身报告的 CPU 时间。

## 回退的耗时成本 {#s-a-tool-sandbox-what-a-revert-costs}

**我们实测**了第二台 x86 服务器虚拟机（16 vCPU，31 GB）上的 6 次回退：CLI 每次耗时 0.43 至 0.51 秒；每次回退后的首个请求耗时 0.44 至 0.46 秒（其中包含从黄金快照恢复的时间）。为下一个任务准备一个干净沙箱，总计大约花费 1 秒。

该数值取决于黄金快照的大小。本 Actor 只包含一个 Python 进程且无额外数据。[SuspendActor 与 ResumeActor](#s-suspendactor-and-resumeactor) 展示了耗时如何随内存增加而增长。

## 示例局限 {#s-a-tool-sandbox-limits-of-the-demo}

- 该 Actor 没有身份认证，任何能访问它的调用方都可以执行命令。请将其放在你的智能体之后，并为路由器配置严格的入口白名单（allowlist）。
- 我们没有测试无限派生子进程的命令。
- 示例中的镜像源是集群内通过 HTTP 访问的服务；公共软件包索引需要配置 `tlsPassthrough` 规则（无需信任捆绑包）。仅当网关需要读取请求或注入凭据时，才使用 `https` 规则与信任捆绑包。
- 这里使用的隔离机制是 gVisor，我们尚未在 microVM 类型上运行该示例。
- 命令仍然可以向 `/work` 和根文件系统写入数据，直到耗尽 Worker 允许的内存与磁盘空间；我们没有测试磁盘限制。

## 生产环境改造建议 {#s-a-tool-sandbox-what-to-change-for-production}

为每次任务或每位用户使用单独的 Actor，并在结束后立即删除。只有全新创建的 Actor 才能保证一定从黄金快照启动。回退操作返回的是该 Actor 最新的持久化快照，而任务过程中的一次挂起就可能把该任务的状态持久化下来。如果系统中有任何机制可能挂起沙箱 Actor，就在每次任务后将其删除并重建一个新的。使用新名称还能彻底消除残留旧状态的隐患。我们没有对比过“回退”与“删除再创建”的耗时差异。

在第一条命令运行之前先配置好出口策略。未配置策略的 Actor 无法访问任何外部目标，这是安全的默认行为。按完整域名列出软件包仓库主机，绝不要为同时存放你业务数据的主机添加放行规则。

```takeaways
- 为沙箱 Actor 仅授予其所需主机的出口规则，其余一律不加。
- 每次任务后回退 Actor，并校验工作目录是否为空。
- 若挂起机制可能把任务状态写入持久化快照，任务结束后应删除并重建 Actor。
- 设置足以容纳最大工具的内存限制，并做好超限触发崩溃的预期。
- 将 `cpuMillicores` 视作硬性上限，用固定任务加挂钟时间来评估沙箱工作量。
```

Sources: capture/lab/N-demos/tool-sandbox/tasks.tsv, capture/lab/N-demos/tool-sandbox/egress-policy-live.yaml, capture/lab/N-demos/tool-sandbox/lifecycle.log, capture/lab/summary/demos-x86.json, capture/lab/Q-network/n-cpu-limit/40-work.tsv, capture/lab/summary/cpu-limit-x86.json, capture/demos/tool-sandbox/sandbox.py, capture/demos/tool-sandbox/template.yaml, capture/demos/tool-sandbox/run.sh; api/ateapi/v1/ateapi.proto (RevertActor, EgressRule), internal/ocispec/ocispec.go（CPU 配额）, docs/reference/sandbox-classes.md 和 docs/guides/egress-trust-bundle.md（对应 v1.0.0）
