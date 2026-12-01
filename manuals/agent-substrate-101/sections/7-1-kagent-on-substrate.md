# Substrate 上的 kagent 1.0

> kagent 将每个 Session 映射为一个 actor，在每一轮开始前恢复它、完成后立即挂起它，因此在模型耗时之外，每一轮只需多付约半秒，且快照仅保留文件。

你安装了 kagent 1.0 并向你的 agent 发送一条消息。大约一秒后回答就返回了。接着你执行 `kubectl get pods`，却只看到一个 worker Pod，完全找不到你的 agent Pod。因为该 agent 是一个 actor，而 kagent 在你查看之前就已经再次把它挂起了。

读完本节后，你可以安装 kagent 1.0、编写构成一个 agent 的三个对象，并估算单轮对话的延迟开销；你也能说明 kagent 快照会保留什么，以及 agent 能访问哪些主机。

我们运行的是 kagent v1.0.0。kagent v1.0.1 在我们运行当天（2026-11-12）发布，未纳入测试。我们共运行了两次：第一次使用集群内的模拟模型服务器，该组耗时剔除了模型推理时间，纯粹展示 Substrate 的开销；第二次接入了运行在 CPU 上的小型开源模型。下面专门的一小节报告了真实模型的轮次数据，本节其余全部数字均来自第一次运行。

## 我们的安装过程 {#s-kagent-on-substrate-the-install-as-we-ran-it}

文档给出的 CLI 安装路径无需任何修补即可跑通。我们使用基于 Kubernetes 1.37 的 kind 集群，仅靠一条命令完成安装。我们未在 kagent v1.0.0 文档中找到要求该 Kubernetes 版本的硬性说明，也未测试其他版本。

| 步骤 | 秒数 |
|---|---|
| `kind create cluster --name kagent --image kindest/node:v1.37.0` | 26.1 |
| 下载 kagent CLI v1.0.0 | 5.5 |
| `kagent --config kagent-config.yaml install --namespace kagent` | 216.1 |

**我们实测**了第二台 x86 服务器客户机（16 vCPU、31 GB）上的每一步耗时（各一次）。安装命令共耗时 216 s，以退出码 0 结束。

安装命令只读取一份简短的配置文件。

```listing
title: 我们使用的安装器配置
source: capture/lab/K-kagent/install/kagent-config.yaml
lang: yaml
note: 完整文件内容。其中指定的 values 文件只含一项设置，即 config.server 下的 grpcReflection 为 true。
---
install:
  kagent:
    valuesFiles: [kagent-values.yaml]
```

kagent 不会复用你之前安装的 Substrate。它会用 `ghcr.io/kagent-dev/substrate/*:v1.0.0` 镜像部署自带的 Substrate 发行版。安装器共创建了六个 Helm release：`kagent-crds`、`substrate-crds`、`substrate-podcert`、`substrate-atelet`、`substrate` 与 `kagent`。在该发行版中，`atenet-router` 与 `atenet-egress` 各自运行一个 agentgateway v1.7.0 容器，没有 Envoy。

这些 Substrate chart 并不在 kagent 代码库中；安装器会直接从 kagent 项目的 chart 仓库拉取它们。kagent 代码针对 kagent 自己维护的 Substrate v1.0.0 副本构建 {{kagent}}。安装器同时设置了四项改变集群行为的 Substrate 参数 {{kagent}}。

| kagent 安装器的设置 | 实际效果 |
|---|---|
| 预览特性 `PerTemplateSnapshotLocation` 与 `GoldenEgressPolicy` | 两者均为开启状态。普通的 `ate-setup` 安装默认关闭它们。 |
| 两个引导所有者：kagent 控制器的身份与 `ate-client` | kagent 控制器拥有整个安装实例，与 `kubectl ate` 权限相同。 |
| 路由器的入站允许列表：kagent 控制器的 SPIFFE ID | 只有 kagent 控制器能向 actor 发送请求。`ate-setup` 安装所用的 `atenet-client` 身份不在列表内。 |
| 凭据提供方的命名空间策略：atespace `kagent` 指向命名空间 `kagent` | atespace `kagent` 内的 actor 可以读取命名空间 `kagent` 中的 Secret。 |

安装器创建了一个名为 `kagent-default` 的 WorkerPool（包含一个 worker Pod），但没有创建默认的 Harness。声称可以选择名为 `kagent-default` 的 Harness 的资料描述的是更早期的构建版本。在 v1.0.0 中，你必须自己编写 Harness。

## 你需要编写的三个对象 {#s-kagent-on-substrate-the-three-objects-you-write}

在 v1.0.0 中，一个 agent 由 API 组 `api.kagent.dev/v1alpha3` 下的三个 Kubernetes 对象组成。使用 `kagent.dev` API 组的 YAML 属于 1.0 之前的旧版本，无法应用。

```listing
title: 我们运行中所用的 Harness、AgentTemplate 与 Agent
source: capture/lab/K-kagent/agent/lab-agent.yaml
lang: yaml
note: 这三个对象上方的 ModelConfig 已截去。它指向模拟模型服务器。
---
…
apiVersion: api.kagent.dev/v1alpha3
kind: Harness
metadata:
  name: lab-harness
  namespace: kagent
spec:
  kagent: {}
  substrate:
    workerPoolRef:
      name: kagent-default
    snapshotPolicy:
      location: s3://ate-snapshots/kagent/
---
apiVersion: api.kagent.dev/v1alpha3
kind: AgentTemplate
metadata:
  name: lab-template
  namespace: kagent
spec:
  description: Lab agent that runs shell commands for the Substrate manual experiments
  modelConfig:
    name: mock-model
  systemPrompt: You are a lab agent. Use the bash tool when the user asks you to run a command.
---
apiVersion: api.kagent.dev/v1alpha3
kind: Agent
metadata:
  name: lab-agent
  namespace: kagent
spec:
  template:
    ref:
      name: lab-template
  harnessRef:
    name: lab-harness
```

**Harness：**执行 agent 的运行时，同时指定所使用的 WorkerPool 与快照存储位置。`kagent: {}` 选中 kagent 引擎；其余类型为 `codex`、`claude` 与 `byo`。`codex` 与 `claude` harness 计划在下一版中实测。

**AgentTemplate：**定义模型、系统提示词与工具。它不包含任何 Substrate 字段。

**Agent：**将一个 AgentTemplate 与一个 Harness 配对。kagent 会通过 Substrate API 将这一配对的每个修订版编译为一个 ActorTemplate {{kagent}}。我们得到的模板名为 `lab-agent-7f643ac37f02`。

我们应用 YAML 后约 24 s，Agent 进入 `Ready` 状态，其中构建黄金快照用去了 9.84 s。Substrate 本身没有 Actor CRD 也没有 ActorTemplate CRD，因此 `kubectl get` 查不到这两个对象，必须使用 `kubectl ate`。

## 一个 Session 对应一个 Actor {#s-kagent-on-substrate-one-session-is-one-actor}

**Session（会话）：**与 Agent 的一次对话。kagent 为它创建一个名为 `session-<uuid>` 的 actor，放在 atespace `kagent` 中；该 atespace 与 Agent 所在的 Kubernetes 命名空间同名。

该 actor 创建时即处于 `ACTOR_STATE_SUSPENDED`，kagent 不会立刻恢复它，而是等到第一条消息到达时才恢复。在 20 次创建中，创建一个 Session 的中位耗时为 0.39 s。

```figure
id: fig-7-1
kind: sequence
title: 一次实录的 kagent 轮次：从消息到应答
claim: 每一轮都会经由路由器恢复 Session actor，任务一结束 kagent 就会立即调用 SuspendActor。
caption: 自上而下阅读。每条生命线上方的图标代表对应角色及其所属项目标志。左侧一列为一次实录轮次中各步骤相对于收到消息的时刻。琥珀色箭头表示状态转换。模型为模拟服务器。数据来自 capture/lab/K-kagent/latency/timings.tsv、capture/lab/K-kagent/latency/server-times.tsv、capture/lab/K-kagent/logs/actor-state-changes.tsv 与 capture/lab/summary/kagent-turns-x86.json。
```

`ate-api-server` 的日志展示了完整周期。下面几行对应同一个 Session：创建，以及间隔 4 s 的两个轮次。

```listing
title: 状态日志中的单个 Session：创建与两轮对话
source: capture/lab/K-kagent/logs/actor-state-changes.tsv
lang: text
note: 各列依次为时间戳、actor 名称、操作与新状态。
---
2026-11-12T10:20:35.633350007Z	session-01a1cf46-0786-748f-ad16-cc3bb0e1f2e1	create	suspended
2026-11-12T10:20:36.067645235Z	session-01a1cf46-0786-748f-ad16-cc3bb0e1f2e1	resume	resuming
2026-11-12T10:20:36.485975028Z	session-01a1cf46-0786-748f-ad16-cc3bb0e1f2e1	resume	running
2026-11-12T10:20:36.862693911Z	session-01a1cf46-0786-748f-ad16-cc3bb0e1f2e1	suspend	suspending
2026-11-12T10:20:36.995534634Z	session-01a1cf46-0786-748f-ad16-cc3bb0e1f2e1	suspend	suspended
2026-11-12T10:20:41.387075902Z	session-01a1cf46-0786-748f-ad16-cc3bb0e1f2e1	resume	resuming
2026-11-12T10:20:41.796382831Z	session-01a1cf46-0786-748f-ad16-cc3bb0e1f2e1	resume	running
2026-11-12T10:20:42.143125306Z	session-01a1cf46-0786-748f-ad16-cc3bb0e1f2e1	suspend	suspending
2026-11-12T10:20:42.270402046Z	session-01a1cf46-0786-748f-ad16-cc3bb0e1f2e1	suspend	suspended
```

我们运行中的全部 98 个轮次都遵循相同形状：恢复、运行、挂起。正如 [SuspendActor 与 ResumeActor](#s-suspendactor-and-resumeactor) 所示，Substrate 不会主动挂起空闲 actor，而 kagent 在每轮结束后替你完成了这项工作。

## 单个轮次的开销 {#s-kagent-on-substrate-what-one-turn-costs}

```figure
id: fig-7-1b
kind: chart
title: kagent 运行中每次恢复、挂起与轮次的耗时分布
claim: 紧接上一轮、毫无停顿的轮次与间隔 4 s 的轮次耗时相同，因为每一轮都要重新恢复 actor。
caption: 每个圆点代表一次运行，每列均按从快到慢排序，黑线表示中位数。琥珀色列为轮次内的两次状态转换耗时，梅红色列为 kagent 报告的整轮耗时。数据来自 capture/lab/summary/kagent-turns-x86.json。
```

**我们实测**了同一台第二 x86 服务器客户机（16 vCPU、31 GB）上使用模拟模型时的 98 个轮次。恢复（resume）的中位耗时为 0.380 s（范围 0.216 至 0.542 s）；在 99 次挂起（suspend）中，挂起的中位耗时为 0.142 s（范围 0.120 至 0.398 s）。在间隔 4 s 发送的 20 个轮次中，集群内整轮中位耗时为 0.726 s，客户端侧为 1.224 s。

不存在“热轮次”（warm turn）。连续无停顿发送的 20 个轮次中位耗时为 0.738 s，而间隔发送为 0.726 s；沙箱内看到的 uptime 在每一轮都只有 0.6 至 0.9 s。因此每一轮固定要付约 0.52 s 的恢复与挂起开销，再加上真实模型本身的耗时。下一小节同时测量这两部分。

这种仅文件模式的恢复之所以如此之快，完全得益于 kagent 驱动框架进程本身启动极快——每一次这样的恢复都是容器镜像的重新启动。我们在同一台客户机、第 9 部分演示集群上以相同快照保真度运行过一个 Python agent，它每次挂起后的轮次需要 4.5 至 5.1 s。[快照保真度](#s-snapshot-fidelity-and-where-a-snapshot-lives) 对比了这几种模式。

98 个轮次中有一个特例：第一个会话的第 3 轮耗时 6.56 s，在恢复开始前出现了 5.5 s 的空隙。我们未能定位原因。

## 接入真实模型的轮次 {#s-kagent-on-substrate-a-turn-with-a-real-model}

模拟模型会立刻返回，从而掩盖了真实轮次中最大的一块耗时。我们用真实模型重新跑了一遍同一套集群：选用开源模型 `qwen2.5` 的两个尺寸，由运行在客户机容器中的 Ollama 0.40.16 提供服务（分配 12 个 CPU，单次仅处理一个请求，无 GPU）。

| 模型 | 体积 | 每秒 token 数（5 次请求） | 正确发起工具调用（10 次请求） |
|---|---|---|---|
| `qwen2.5:3b` | 1.9 GB | 中位数 7.1（范围 6.9 至 7.3） | 10 次中 10 次成功 |
| `qwen2.5:1.5b` | 986 MB | 中位数 13.9（范围 13.1 至 14.3） | 10 次中 9 次成功 |

这是跑在慢速硬件上的小模型——当时服务器的两张显卡正被另一个团队占用。使用 GPU 模型或托管模型服务会得到完全不同的模型耗时，因此请把下表中的模型秒数仅当作我们机器的参考。而 Substrate 自身的秒数与模型无关。

每一轮都要求 agent 用 `bash` 工具执行一条命令并汇报一个数字，因此一轮包含两次模型请求：一次返回工具调用，另一次读取工具执行结果。

```figure
id: fig-7-1d
kind: chart
title: CPU 上小型真实模型的每个 kagent 轮次耗时
claim: 模型耗时约占每个正常轮次的十分之九，且 50 个轮次中有 1 个未能自行结束。
caption: 每根柱子代表按运行顺序排列的一个轮次。梅红色部分为该轮次模型请求的耗时，琥珀色部分为包括恢复与挂起在内的其余耗时。玫瑰色柱子表示未结束的轮次或阻塞在其后的轮次，两者在图表顶部截断。数据来自 capture/lab/summary/kagent-model-x86.json。
```

**我们实测**了同一台第二 x86 服务器客户机（16 vCPU、31 GB）上的 50 个轮次。每个模型各在一个 Session 中连续运行 20 轮，再分别运行 5 个新 Session 的首轮。

| 序列 | 轮次数 | 完成数 | 客户端侧轮次耗时 | 模型请求耗时 | 恢复 | 挂起 | 模型占比 |
|---|---|---|---|---|---|---|---|
| 3b，单 Session 连续 | 20 | 20 | 中位数 17.1 s（11.8 至 19.2） | 15.9 s | 0.46 s | 0.24 s | 0.93 |
| 3b，新 Session 首轮 | 5 | 5 | 中位数 14.4 s（13.4 至 16.4） | 13.0 s | 0.45 s | 0.17 s | 0.92 |
| 1.5b，单 Session 连续 | 20 | 20 | 中位数 11.0 s（10.0 至 19.7） | 9.8 s | 0.47 s | 0.23 s | 0.89 |
| 1.5b，新 Session 首轮 | 5 | 4 | 三个干净轮次为 12.2、13.2 与 13.4 s | 7.2 至 12.3 s | 0.46 s | 0.16 s | 见下文 |

在全部 49 个正常完成的轮次中，依然全部呈现“恢复、运行、挂起”的形状。恢复与挂起合计约 0.7 s，与模拟模型一致；客户端总耗时则从 1.2 s 增长到 11 至 17 s，差值完全来自模型。恢复与挂起列的数据取自 `ate-api-server` 日志；由于两个长序列最后一轮的已保存日志缺失恢复记录，因此这两行对应的中位数基于 19 个样本。

1.5b 序列中有三轮发起了三次（而非两次）模型请求；另外两轮出现了约 5 s 既不属于模型也不属于 Substrate 的耗时，原因未明。

### 一次未能结束的轮次 {#s-kagent-on-substrate-one-turn-did-not-end}

在 1.5b 序列的第三个新 Session 中，模型没有停下来。直到我们在请求开始 7 分 40 s 后重启模型服务器时，它已经生成了 2,800 个 token。kagent CLI 则在 300.13 s 后因 `context deadline exceeded` 超时退出，退出码为 1。

在客户端超时前，没有任何机制去终止这个轮次。第 193 s 时该 Session actor 依然处于 `ACTOR_STATE_RUNNING`，并在整个过程中一直占着 worker CPU。下一轮也跟着排在同一个模型请求后面等待（因为模型服务器一次只处理一个请求），最终在 189.8 s 后才完成。

这虽然只是小模型上的个例（大模型更不容易失控），但该事件暴露的系统代价与模型大小无关：只要 actor 还在等模型响应，它就处于 `RUNNING`，kagent 只在轮次彻底完成时才挂起它。默认没有任何配置能限制轮次时长。好在 ModelConfig 中有两个参数可以做到，我们在后续运行中测试了它们。

### 限制轮次的两个配置项 {#s-kagent-on-substrate-two-settings-that-bound-a-turn}

kagent v1.0.0 的 ModelConfig 在 `spec.openAI` 下有三个用于约束的字段：`maxTokens`、`maxCompletionTokens` 与 `timeout` {{kagent}}。其中 `timeout` 单位为秒，是调用模型的 HTTP 客户端超时；两个 token 字段互斥。Agent、AgentTemplate 与 Harness 均没有针对轮次秒数或模型调用次数的限制字段。kagent CLI 提供了 `--timeout`，默认 5 分钟。

```listing
title: 分别配置两种上限的 ModelConfig 对象
source: capture/lab/W-ax-kagent-2/10-kagent-bound/01-bounded.yaml
lang: yaml
note: 使用这两个 ModelConfig 的 AgentTemplate 与 Agent 对象已截去。
---
apiVersion: api.kagent.dev/v1alpha3
kind: ModelConfig
metadata: {name: w-tok, namespace: kagent}
spec:
  provider: OpenAI
  model: qwen2.5:1.5b
  apiKeySecret: kagent-openai
  apiKeySecretKey: OPENAI_API_KEY
  stream: true
  openAI:
    baseUrl: http://ollama.kagent.svc.cluster.local:11434/v1
    maxTokens: 128
…
apiVersion: api.kagent.dev/v1alpha3
kind: ModelConfig
metadata: {name: w-time, namespace: kagent}
spec:
  provider: OpenAI
  model: qwen2.5:1.5b
  apiKeySecret: kagent-openai
  apiKeySecretKey: OPENAI_API_KEY
  stream: true
  openAI:
    baseUrl: http://ollama.kagent.svc.cluster.local:11434/v1
    timeout: 20
```

我们起初尝试复现自然失控，但没有重现——未加限制的 1.5b agent 在 10 个新 Session 首轮中全部在 5.9 至 11.5 s 内正常结束。于是我们用一个要求从 1 数到 3000（每行一个数字）的提示词来强制触发长输出。直接发往模型服务器时，该提示词在请求于 75 s 终止时仍在持续吐字（此前另一个要求重复输出某个词 5000 次的提示词则在 7 次测试中全部自行停止）。

**我们实测**了重启同一客户机（16 vCPU、31 GB）后的下表各行。每一轮都是使用该计数提示词与 1.5b 模型的新 Session 首轮。

| 配置 | 轮次数 | 结果 | 客户端侧轮次耗时 | 事后的 actor 与模型状态 |
|---|---|---|---|---|
| `maxTokens: 128` | 3 | `TASK_STATE_COMPLETED`，输出 128 token，回答停在 46 | 15.6、19.0 与 19.4 s | 每轮结束时均为 `ACTOR_STATE_SUSPENDED` |
| `timeout: 20` | 3 | `TASK_STATE_FAILED`，CLI 以退出码 1 结束 | 20.8、20.9 与 21.2 s | 5 s 后转为 `ACTOR_STATE_SUSPENDED`，模型服务器 CPU 降为 0% |
| 无上限，CLI 指定 `--timeout 60s` | 1 | CLI 于 60.12 s 因 `context deadline exceeded` 退出 | 未结束 | 在 240 s 内的全部 8 次采样中均保持 `ACTOR_STATE_RUNNING`，模型服务器 CPU 约 1,200% |

配置 `timeout: 20` 时，任务报错文本为：`llm error response (code STREAM_ERROR): "context deadline exceeded (Client.Timeout or context cancellation while reading body)"`。模型服务器记录这三次请求均停在 19.9 s。该 Session 依然可用——我们在其中再发一轮正常消息，一次就在 17.1 s 内完成。

两种上限均未破坏正常的工具调用轮次：在 `maxTokens: 128` 下 5 次工具轮次全部在 5.5 至 8.0 s 内完成；在 `timeout: 20` 下 5 次全部在 5.8 至 12.1 s 内完成。在我们慢速的模型服务器上，12.1 s 的工具轮次已经接近 20 s 上限——请根据你实际模型的速度设定合理的超时秒数。

无上限那一行揭示了客户端超时**做不到**什么：CLI 放弃等待后，模型请求依然在后台跑了 10 分 10 s，直到我们重启模型服务器才停。新 Session 的一轮请求排在它后面等到 CLI 默认的 300.13 s 才退出；向第一个 Session 发送第二轮请求则在 0.13 s 后返回 `resource conflict`。客户端超时只会中止客户端本身，既不会中断模型调用，也不会挂起 actor。

配置了上限后，我们没有再见到失控发生。自然失控情况与 `maxCompletionTokens` 留待下一版验证。

**我们的立场：**在每个 ModelConfig 上都设置 `timeout`，因为它还能中断卡死的模型调用；如果对用户而言截断的回答比失败的轮次更好，再叠加 `maxTokens`；切勿把 CLI 客户端超时当作有效上限。然后算清楚同一时间能有多少个 Session 一起等待模型，因为每个等待中的 Session 都占着 worker 的 1 个 CPU。下文并发轮次一小节给出了具体算式。

## 快照会保留什么 {#s-kagent-on-substrate-what-the-snapshot-keeps}

kagent 向 Substrate 请求的是仅文件保真度 `SNAPSHOT_FIDELITY_VOLUMES`，并采用同步挂起模式 {{kagent}}。因此快照在轮次结束前就已写入对象存储，但只保留 `/data` 目录，其他一律不保留。

在第 1 轮，我们的 agent 在 `/data` 下写了一个文件、在 `/tmp` 下写了一个文件，并启动了一个后台 `sleep` 进程。第 2 轮检查这三者。

```listing
title: 经过一次挂起与恢复后，第 2 轮看到了什么
source: capture/lab/K-kagent/session1/turn2.out
lang: text
note: 其余输出（环境变量与挂载点）已截去。
---
note=hello-from-turn1
scratch=cat: can't open '/tmp/scratch.txt': No such file or directory
bg=
uptime=0.74
PID   ELAPSED COMMAND
    1  0:01   /app
…
```

`/data` 下的文件留了下来；`/tmp` 下的文件与后台进程全部消失，且 PID 1 是一个全新的进程。请把下一轮需要保留的一切都写进 `/data`。[快照保真度](#s-snapshot-fidelity-and-where-a-snapshot-lives) 将这一模式与内存快照做了对比。

## kagent 写入的三条出站规则 {#s-kagent-on-substrate-the-three-egress-rules-that-kagent-writes}

kagent 通过 Substrate API 为每个 actor 写入一份出站策略。因此集群中完全看不到 Kubernetes 的 `EgressPolicy` 对象。

```listing
title: 单个 Session actor 的出站策略
source: capture/lab/K-kagent/session1/egress-policy-actor.yaml
lang: yaml
note: CLI 警告与 rules 上方的元数据已截去。
---
…
rules:
- http:
    effects:
      replaceHeaders:
      - actorJwt:
          audiences:
          - kagent-runtime
          expirationSeconds: "300"
        header: authorization
        prefix: 'Bearer '
    hostnames:
    - kagent-controller.kagent.svc.cluster.local
    ports:
      numbers:
      - 8083
- http:
    effects:
      replaceHeaders:
      - credentialUri: ate-secret://k8s.io/default/kagent/kagent-openai/OPENAI_API_KEY
        header: authorization
        prefix: 'Bearer '
    hostnames:
    - mock-llm.kagent.svc.cluster.local
    ports:
      numbers:
      - 8080
- https:
    hostnames:
    - api.openai.com
    ports:
      numbers:
      - 443
```

1. 8083 端口上的 kagent 控制器：网关将 `authorization` 请求头替换为受众为 `kagent-runtime` 的 [Actor JWT](#s-actor-jwts)。
2. ModelConfig 中指定的模型主机：网关将 `authorization` 请求头替换为 Kubernetes Secret 的值。[凭据注入](#s-credential-injection) 解释了该机制。
3. 443 端口上的 `api.openai.com`：只要是 OpenAI 类型的 ModelConfig，即使模型部署在其他主机上，kagent 也会加上这条规则 {{kagent}}。

actor 本身从未拿到过密钥。它的环境变量里是 `OPENAI_API_KEY=kagent-credential-injected`，而模拟模型服务器在全部 10 次调用中都收到了真实密钥值。

由于使用了 agentgateway 数据面，密钥轮换会比 Envoy 更慢：agentgateway v1.7.0 会将每次拉取到的凭据缓存 300 秒，因此 Secret 的新值最多可能需要 5 分钟才会生效到模型调用上 {{agentgateway}}。我们在上游 Substrate 的 agentgateway 数据面上实测了这一延迟（并非在 kagent 集群上）：Secret 的三次变更分别在 280.5、200.9 与 100.6 s 后抵达上游，期间没有任何请求失败。[凭据注入](#s-credential-injection) 记录了该次测试。

策略之外的一切全被拒绝：请求 `example.com` 在 DNS 阶段失败；请求 IP 地址 `1.1.1.1` 返回 403；短名称 `mock-llm.kagent` 同样返回 403，只有完整域名 `mock-llm.kagent.svc.cluster.local` 返回 200。请务必为 kagent 中的模型与工具主机提供完整 DNS 域名。

## 单个 worker 上的并发轮次 {#s-kagent-on-substrate-parallel-turns-on-one-worker}

该安装的 worker Pod 没有设置资源限制，因此它上报整台节点的核数：16,000 millicores。每个 actor 预留 1 个 CPU，因此该 worker 最多同时运行 16 个 actor。

**我们实测**了同一台 x86 服务器客户机上单个 worker 的并发表现：同时启动的 8 个轮次全部成功，耗时 2.47 至 3.57 s；同时启动的 24 个轮次也全部成功，耗时 4.25 至 7.85 s。期间 worker 上有 16 个运行中的 actor，其余 8 个轮次排队等待。[评估池容量](#s-sizing-a-pool) 给出了容量计算方法。

```figure
id: fig-7-1c
kind: chart
title: 单个 worker 上同时运行 8 与 24 个 kagent 轮次
claim: 24 个并发轮次中有 16 个在 5.45 s 内结束，其余 8 个等待空闲 CPU，最多延后 2.4 s 结束。
caption: 每个圆点代表一个轮次，按客户端侧耗时排序。紫罗兰色色带为 worker 跑满 16 个 actor 期间排队等待的轮次，虚线代表单独运行一个轮次的耗时。数据来自 capture/lab/summary/kagent-turns-x86.json 与 capture/lab/K-kagent/parallel/workers-during.txt。
```

## CLI 端口转发冲突 {#s-kagent-on-substrate-the-cli-port-forward-collision}

kagent CLI 每次调用都会自己打开一条通往 8083 端口的 port-forward。我们同时发起的 8 次 CLI 调用中有 5 次直接失败。

```listing
title: 抢端口失败的 kagent CLI 调用
source: capture/lab/K-kagent/latency/D-par-2.err
lang: text
note: 第二个监听错误及随后的两行已截去。
---
Error: connect to kagent gateway: kubectl port-forward exited before the server became ready (kubectl: Unable to listen on port 8083: … bind: address already in use …
```

请自己提前开启一条指向控制器的 `kubectl port-forward`，并让所有 CLI 调用都复用它。使用常驻端口转发后，创建一个 Session 的中位耗时从 0.39 s 降到了 0.17 s。

```takeaways
- 在新集群上安装 kagent，因为它会部署自己自带的 Substrate 发行版。
- 在 v1.0.0 中需要自己编写 Harness。
- 将下一轮需要的全部文件写入 `/data` 目录下。
- 在每轮的模型耗时之外，预留约 0.5 s 的恢复与挂起开销。
- 为 ModelConfig 配置 `timeout` 与 `maxTokens`，因为默认没有任何轮次超时保护。
- 为模型和工具主机配置完整 DNS 域名。
- 并发调用 CLI 时，提前维护一条常驻的 port-forward。
```

Sources: capture/lab/summary/demos-x86.json, capture/lab/K-kagent/install/steps.tsv, capture/lab/K-kagent/install/commands.log, capture/lab/K-kagent/install/40-kagent-install.log, capture/lab/K-kagent/inventory/images.tsv, capture/lab/K-kagent/inventory/helm-list.yaml, capture/lab/K-kagent/inventory/workerpools.yaml, capture/lab/K-kagent/agent/lab-agent.yaml, capture/lab/K-kagent/agent/objects.txt, capture/lab/K-kagent/agent/agent-conditions.trace, capture/lab/K-kagent/logs/actor-state-changes.tsv, capture/lab/summary/kagent-turns-x86.json, capture/lab/summary/install-steps.json, capture/lab/K-kagent/latency/timings.tsv, capture/lab/K-kagent/latency/server-times.tsv, capture/lab/K-kagent/latency/D-par-2.err, capture/lab/K-kagent/session1/turn2.out, capture/lab/K-kagent/session1/timings.tsv, capture/lab/K-kagent/session1/egress-policy-actor.yaml, capture/lab/K-kagent/session1/k8s-egresspolicies.yaml, capture/lab/K-kagent/session1/turn5-egress.out, capture/lab/K-kagent/session1/mock.log, capture/lab/K-kagent/parallel/timings.tsv, capture/lab/K-kagent/parallel/workers-during.txt; capture/lab/summary/kagent-model-x86.json; capture/lab/S-ax-model/10-model/10-bench.tsv, 06-list.txt, 02-image.txt, 12-ollama-ps.txt; capture/lab/S-ax-model/20-kagent/01-real-model.yaml, 04-ready.txt; capture/lab/S-ax-model/20-kagent/loop/per-turn.tsv, summary.txt, timings.tsv, events.log, prompt.txt, ollama.excerpt.log, ate-api.log, C-1p5b-first-3.err, stuck-turn-01-time.txt, stuck-turn-02-actor.yaml, stuck-turn-05-ollama-runaway.log, stuck-turn-06-restart-note.txt; capture/lab/S-ax-model/_scripts/s01-model.sh, s11-kagent-loop.sh, s12-kagent-analyze.py; capture/lab/summary/kagent-bound-x86.json; capture/lab/W-ax-kagent-2/10-kagent-bound/01-bounded.yaml, 00-explain-maxTokens.txt, 00-explain-maxCompletionTokens.txt, 00-explain-timeout.txt, 00-explain-agent-spec.txt, 00-explain-agenttemplate-spec.txt, events.log; capture/lab/W-ax-kagent-2/11-long-prompt/results.tsv; capture/lab/W-ax-kagent-2/12-kagent-bound-long/events.log, timings.tsv, ollama-gin.log, T-tok-count-1.json, U-time-count-1.json, U-time-count-1.after.log, F-free-count-1.after.log, prompt-count.txt; capture/lab/W-ax-kagent-2/_scripts/w10-kagent-bound.sh, w12-kagent-bound2.sh; kagent v1.0.0 源码: go/api/v1alpha3 (Harness, AgentTemplate, Agent 与包含 maxTokens, maxCompletionTokens, timeout 的 modelconfig_types.go), go/core/internal/substrate (client.go, actor_template.go), go/core/internal/controller/translator, go/core/pkg/install/charts.go, go/core/pkg/install/plan.go (Substrate 参数), go/core/pkg/config/defaults.go (chart 仓库), go/go.mod; kagent docs/architecture/runtime-and-lifecycle.md（v1.0.0）; agentgateway v1.7.0 crates/agentgateway/src/http/substrate/egress.rs (凭据缓存).
