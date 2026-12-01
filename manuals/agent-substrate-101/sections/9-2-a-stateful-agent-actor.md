# 有状态的智能体 Actor

> 将每轮对话写入持久化目录的智能体，在两种快照保真度下都能保留对话历史，而保真度决定了它还能保留什么状态以及恢复速度有多快。

你有一个会调用模型并维持多轮对话的智能体。你想为每位用户运行一个独立实例，但又不想在用户阅读回复时继续为运行中的 Pod 付费。决定架构设计的问题其实很简单：在经历一次挂起（suspend）之后，智能体还记得什么？

学完本节后，你可以构建一个能在挂起后保留对话历史的智能体 Actor，还能依据实测成本选择快照保真度，并在不向智能体暴露真实密钥的前提下赋予它模型访问凭据。

## 智能体实现 {#s-a-stateful-agent-actor-the-agent}

示例智能体是一个 100 行、零外部依赖的 Python 文件。它提供三个接口路径，且每次只处理一轮对话：

- `POST /chat` 将你的消息加入对话、调用模型，并保存双方消息。
- `POST /note` 将一段文本保存在一个 Python 变量以及 `/tmp` 下的文件中；没有任何持久化存储保留它。
- `GET /history` 返回完整对话以及关于进程状态的 5 项指标。

智能体将对话保存在两个地方：一处是进程内存中的列表，另一处是 `/data` 目录下的 SQLite 文件（模板将其挂载为持久化目录）。当进程启动时，它会从该文件加载对话列表。

```python
def stored_turns():
    with database() as connection:
        return [{"role": role, "content": content}
                for role, content in connection.execute("select role, content from turns order by n")]


memory = stored_turns()
rehydrated = len(memory)
```

启动时的这一行加载就是全部设计。一个空内存重启的新进程会直接从持久化目录读取自己的历史记录。完整代码见[有状态智能体目录](manuals/agent-substrate-101/capture/demos/stateful-agent)。

```figure
id: fig-9-2
kind: comparison
title: 不同保真度下智能体在挂起后保留的状态
claim: 对话历史在两种保真度下均能保留，而内存便签、/tmp 下的文件以及进程本身仅在内存保真度下得以保留。
caption: 将两列对比视作同一个智能体在首次挂起后的状态。绿色行表示保留成功，玫瑰色行表示丢失。数值来自两次录制会话，数据源自 capture/lab/N-demos/stateful-agent/session-memory.tsv 与 session-volumes.tsv。
```

## 模型密钥 {#s-a-stateful-agent-actor-the-model-key}

智能体在请求头的 `Authorization` 中只发送文本 `Bearer placeholder`，本身不持有任何其他密钥。真实密钥存放在 Actor 无法读取的命名空间中的一个 Kubernetes Secret 里，由出口网关在流量离开时替换请求头。

```listing
title: API 中存储的智能体 Actor 出口策略
source: capture/lab/N-demos/stateful-agent/egress-policy-memory-live.yaml
lang: yaml
note: 仅展示规则部分，上方的元数据行已省略。
---
…
rules:
- http:
    effects:
      replaceHeaders:
      - credentialUri: ate-secret://k8s.io/default/demo-agent-secrets/model-key/token
        header: Authorization
        prefix: 'Bearer '
    hostnames:
    - mock-llm.demo-agent.svc.cluster.local
    ports:
      numbers:
      - 80
```

本示例中的模型是集群内的一个模拟（mock）服务，而非真实模型。它会根据收到的消息应答，并回报实际到达它的密钥内容。在我们两轮会话的全部 16 次模型调用中，它回报的都是真实密钥。[凭据注入](#s-credential-injection)解释了这一机制及其限制。

## 两种保真度的两场会话 {#s-a-stateful-agent-actor-two-sessions-one-for-each-fidelity}

我们将同一个模板创建了两份，一份指定 `SNAPSHOT_FIDELITY_MEMORY`，另一份指定 `SNAPSHOT_FIDELITY_VOLUMES`。每场会话先进行两轮对话并记录一条便签，随后执行三轮“挂起 -> 一轮对话 -> 再一轮对话”的循环。

```listing
title: 内存保真度下的会话记录
source: capture/lab/N-demos/stateful-agent/session-memory.tsv
lang: text
note: 包含表头、前三步以及首次挂起后的两轮对话；回复文本在省略号处截断。
---
step	http	seconds	reply
turn 1, new actor	200	0.584397	{"reply": "turn 1: you said 'my name is Ada'. Your first message was 'my name is Ada'. Gateway sent the real key.", "memory_turns": 2, "db_turns": 2, "rehydrated_from_db": 0, "note": null, "scratch_file": false, "proces …
note, memory only	200	0.072225	{"memory_turns": 2, "db_turns": 2, "rehydrated_from_db": 0, "note": "remember the number 42", "scratch_file": true, "process_age_s": 10.8}
turn 2, warm	200	0.112794	{"reply": "turn 2: you said 'what is my name'. Your first message was 'my name is Ada'. Gateway sent the real key.", "memory_turns": 4, "db_turns": 4, "rehydrated_from_db": 0, "note": "remember the number 42", "scratch_file" …
turn 3, after suspend 1	200	0.297402	{"reply": "turn 3: you said 'message after suspend 1'. Your first message was 'my name is Ada'. Gateway sent the real key.", "memory_turns": 6, "db_turns": 6, "rehydrated_from_db": 0, "note": "remember the number …
turn 3b, warm	200	0.101483	{"reply": "turn 4: you said 'warm message 1'. Your first message was 'my name is Ada'. Gateway sent the real key.", "memory_turns": 8, "db_turns": 8, "rehydrated_from_db": 0, "note": "remember the number 42", "scratch_file" …
```

在内存保真度下，挂起之后的智能体仍是同一个进程：便签还在，`/tmp` 下的文件还在，`process_age_s` 也持续增长。智能体没有从 SQLite 重新加载任何内容，因为它从未重启。

```listing
title: 卷保真度下的会话记录
source: capture/lab/N-demos/stateful-agent/session-volumes.tsv
lang: text
note: 包含表头、前三步以及首次挂起后的两轮对话；回复文本在省略号处截断。
---
step	http	seconds	reply
turn 1, new actor	200	5.083124	{"reply": "turn 1: you said 'my name is Ada'. Your first message was 'my name is Ada'. Gateway sent the real key.", "memory_turns": 2, "db_turns": 2, "rehydrated_from_db": 0, "note": null, "scratch_file": false, "proces …
note, memory only	200	0.068069	{"memory_turns": 2, "db_turns": 2, "rehydrated_from_db": 0, "note": "remember the number 42", "scratch_file": true, "process_age_s": 0.4}
turn 2, warm	200	0.096986	{"reply": "turn 2: you said 'what is my name'. Your first message was 'my name is Ada'. Gateway sent the real key.", "memory_turns": 4, "db_turns": 4, "rehydrated_from_db": 0, "note": "remember the number 42", "scratch_file" …
turn 3, after suspend 1	200	5.059144	{"reply": "turn 3: you said 'message after suspend 1'. Your first message was 'my name is Ada'. Gateway sent the real key.", "memory_turns": 6, "db_turns": 6, "rehydrated_from_db": 4, "note": null, "scratch_file": …
turn 3b, warm	200	0.093130	{"reply": "turn 4: you said 'warm message 1'. Your first message was 'my name is Ada'. Gateway sent the real key.", "memory_turns": 8, "db_turns": 8, "rehydrated_from_db": 4, "note": null, "scratch_file": false, "process_ag …
```

在卷保真度下，每次挂起后再恢复的都是一个全新进程，返回应答时进程年龄只有 0.3 秒。便签和临时文件都已消失，但对话是完整的，因为新进程从 SQLite 加载了之前 4 条对话记录。每次模型调用中，模型依然能收到该会话的第一条消息。

## 每种保真度的耗时开销 {#s-a-stateful-agent-actor-what-each-fidelity-costs}

**我们实测**了客户端处每轮对话的耗时：环境为第二台 x86 服务器虚拟机（16 vCPU，31 GB），流量经过 `kubectl ate proxy`。每场会话包含 3 轮紧接挂起之后的对话和 4 轮在运行中 Actor 上的对话。模拟模型会立即响应，因此这些时间不含模型推理耗时。

```figure
id: fig-9-2b
kind: chart
title: 按保真度与 Actor 状态划分的单轮耗时
claim: 触发 Actor 恢复的一轮对话在内存保真度下耗时 0.30 秒，在卷保真度下耗时 4.5 至 5.1 秒。
caption: 每个圆点代表一轮对话。左侧一组是向运行中 Actor 发起的对话，右侧一组是需要先恢复 Actor 的对话。数据来自 capture/lab/summary/demos-x86.json。
```

| 对话轮次 | 内存保真度 | 卷保真度 |
|---|---|---|
| 在运行中 Actor 上 | 0.09 至 0.11 s | 0.09 至 0.10 s |
| 挂起之后 | 0.30 至 0.32 s | 4.49 至 5.06 s |
| 新 Actor 的第一轮 | 0.58 s | 5.08 s |

Actor 的生命周期日志揭示了时间花在哪里。在内存保真度下，恢复仅耗时 0.15 至 0.17 秒；而在卷保真度下则要花 4.3 至 4.8 秒，因为每次沙箱都要重新引导镜像并启动 Python。我们没有进一步拆分启动过程中哪一步占时最多。

这一结果不同于 [Substrate 上的 kagent 1.0](#s-kagent-on-substrate) 中的测试——在那边，卷保真度下的恢复耗时仅为 0.38 秒。kagent 的执行框架是另一个镜像中的编译型程序。因此具体耗时由你自己的镜像决定，在选型前务必先实测。

## 示例局限 {#s-a-stateful-agent-actor-limits-of-the-demo}

- 模型是模拟服务；真实模型会为每轮对话增加自身的延迟。
- 每场会话只运行了一个 Actor，我们未测试大量智能体同时恢复的场景。[规划 Worker 池容量](#s-sizing-a-pool)包含最多 300 个计数器 Actor 并发突发的测试。
- 每一轮是在模型响应之后才写入 SQLite；如果在模型应答后、落盘前发生崩溃，这一轮对话就会丢失。
- 该智能体没有做身份认证，任何能访问路由器的调用方都能读取对话内容。

## 生产环境改造建议 {#s-a-stateful-agent-actor-what-to-change-for-production}

即便选用内存保真度，也务必保留向持久化目录写入数据的逻辑。崩溃的 Actor 会回退到最近一次持久化快照，而回退（revert）会丢弃最新的内存状态；持久化目录包含在该快照中，因此其中的文件也会随之回溯。一轮对话只有在下一次同步挂起完成之后，或写入 Actor 之外的存储后才真正安全。

当用户会在暂停之后等待首条回复、且智能体内存占用不大时，选择内存保真度；当智能体占用大量内存、或希望每次挂起后都获得干净进程时，选择卷保真度。若要保证每轮都运行在干净进程中，编排框架必须在轮次之间挂起 Actor，同时应尽量缩短镜像的冷启动时间。

```takeaways
- 将每轮对话写入持久化目录，并在进程启动时加载。
- 为智能体配置占位密钥，让出口策略在出站时注入真实密钥。
- 在选型之前，先用你自己的镜像分别实测两种保真度下的恢复耗时。
- 使用卷保真度时，视作进程内存与 /tmp 下的文件在挂起后全部丢失。
```

Sources: capture/lab/N-demos/stateful-agent/session-memory.tsv, capture/lab/N-demos/stateful-agent/session-volumes.tsv, capture/lab/N-demos/stateful-agent/egress-policy-memory-live.yaml, capture/lab/N-demos/stateful-agent/lifecycle-memory.log, capture/lab/N-demos/stateful-agent/lifecycle-volumes.log, capture/lab/N-demos/stateful-agent/mock-llm.log, capture/lab/summary/demos-x86.json, capture/demos/stateful-agent/agent.py, capture/demos/stateful-agent/template.yaml（以上为数据与源码路径）
