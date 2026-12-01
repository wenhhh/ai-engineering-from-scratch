# 子图与多智能体模式

> 子图（Subgraph）与父图共享状态键并在独立命名空间中运行，而它的完整输出会整体经过父图归约器——这可能会把旧条目重复添加一遍。

你把一个校验草稿的小图作为节点塞进了一张大图里。程序跑通了，可父图的步骤日志里却把第一条记录存了两遍。子图内部并没有写两遍，而是父图归约器把子图返回的整个输出列表又往父列表里拼了一次。

读完本节后，你将能够把图或智能体作为节点嵌入父图、读取其流式分块的命名空间、在子图内部暂停等待恢复，并为多智能体场景选择合适的协作模式。

## 把图作为节点 {#s-subgraphs-and-multi-agent-patterns-a-graph-as-a-node}

**子图（Subgraph）：** 被当作另一个图的节点来使用的已编译图。当两者的状态模式存在同名键时，子图可以直接读写父图的这些键。

捕获套件中的内层图将文本转为大写并询问是否满意；外层图先在文本后加上 `!`，接着运行内层图，最后收尾结束。两者共用 `Inner` 模式，其中 `steps` 键使用 `operator.add` 归约器：

```listing
title: 内层图与外层图定义
source: capture/s_graph.py
lang: python
note: 内层图的状态模式与节点函数定义已节略。
---
    inner = StateGraph(Inner)
    inner.add_node("shout", shout)
    inner.add_node("ask_ok", ask_ok)
    inner.add_edge(START, "shout")
    inner.add_edge("shout", "ask_ok")
    inner_app = inner.compile()

    outer = StateGraph(Inner)
    outer.add_node("prepare", lambda s: {"text": s["text"] + "!", "steps": ["outer.prepare"]})
    outer.add_node("inner", inner_app)
    outer.add_node("finish", lambda s: {"steps": ["outer.finish"]})
    outer.add_edge(START, "prepare")
    outer.add_edge("prepare", "inner")
    outer.add_edge("inner", "finish")
    app = outer.compile(checkpointer=InMemorySaver())
```

内层图本身没有单独传入检查点器，只有外层图配置了 `InMemorySaver`。调用 `get_graph(xray=True)` 时，绘图会把内层节点展开画在名为 `inner` 的虚线框中，节点 ID 形如 `inner:shout`。

[图](#fig-6-7b)根据两次调用的 Mermaid 文本，将带与不带 xray 的父图结构并列画出。

```figure
id: fig-6-7b
kind: comparison
title: 带与不带 xray 的同一张父图
claim: get_graph() 把子图显示为单个名为 inner 的节点，而 get_graph(xray=True) 将其展开为虚线框内的 shout 与 ask_ok。
caption: 按列从顶部向下阅读。右侧虚线框代表子图，父图边分别接入它的首节点并离开它的末节点。数据源自 capture/out/52-draw-subgraph.txt。
```

## 命名空间 {#s-subgraphs-and-multi-agent-patterns-namespaces}

**命名空间（Namespace）：** 子图运行在父图中的路径标识，例如 `inner:<task id>`。流式数据块、检查点与状态都会携带这一标识。

调用 `stream(..., subgraphs=True)` 会产出命名空间与数据块的二元组，其中根图的命名空间为空列表。`ask_ok` 触发的中断发出了两次通知，一次带着子图命名空间，一次带着根图命名空间：

```listing
title: 带命名空间的流式数据块
source: capture/out/36-subgraphs.txt
lang: json
note: 首次运行的四个数据块，已节略至只剩 namespace 与第一个键。
---
  "namespace": [],
  "chunk": {
    "prepare": {
…
  "namespace": [
    "inner:<uuid-1>"
  ],
  "chunk": {
    "shout": {
…
  "namespace": [
    "inner:<uuid-1>"
  ],
  "chunk": {
    "__interrupt__": [
…
  "namespace": [],
  "chunk": {
    "__interrupt__": [
```

运行暂停等待期间，调用 `get_state(config, subgraphs=True)` 可以同时看到两层状态：父图正停在 `inner` 节点上，而子图正停在 `ask_ok` 节点上，且任务状态里保存着子图内部的数据。在父线程上传入 `"yes"` 恢复后，回答顺着路径传给了 `ask_ok`，两层图随之全部跑完。

## 输出会再次经过父图归约器 {#s-subgraphs-and-multi-agent-patterns-the-output-passes-through-the-parent-reducer}

恢复完成后的最终状态如下：

```listing
title: 外层图的最终状态
source: capture/out/36-subgraphs.txt
lang: json
---
{
  "text": "HELLO!",
  "steps": [
    "outer.prepare",
    "outer.prepare",
    "inner.shout",
    "inner.ask_ok=yes",
    "outer.finish"
  ]
}
```

`outer.prepare` 出现了两次，尽管没有任何节点写过两次它。这是因为子图启动时拿到的 `steps` 已经是 `["outer.prepare"]`，子图接着往里添加了两条新记录，最后把包含这三条的完整列表作为自己的输出交还给父图；父图收到这份输出后执行 `operator.add`，于是把它整个拼接到了原本就已经装有 `outer.prepare` 的父列表中。[图](#fig-6-7)追踪了步骤列表在整次运行中的变化。

```figure
id: fig-6-7
kind: flow
title: steps 列表在子图运行中的流转过程
claim: 子图把收到的整个 steps 列表原样连同新增项一起返回，父图的 operator.add 再次将其拼接，导致 outer.prepare 出现两次。
caption: 从左向右阅读。每个方框显示对应节点执行后的 steps 内容，虚线框代表子图命名空间，玫红色条目即为父图归约器重复添加的副本。数据源自 capture/out/36-subgraphs.txt。
```

任何只做追加的归约器都会产生这种副本。如果是 `add_messages`，由于它会按相同的消息 ID 原地替换（见[第 6.1 节](#s-stategraph-state-and-reducers)），因此副本会覆盖原消息而不会重复。

有两种改法可以避免重复：一是在普通节点函数内部手动调用子图并只返回新增的条目，二是让子图使用不包含该共享键的独立状态模式。官方文档的 subgraphs 页面介绍了第一种作为状态模式不共享键时的标准写法 {{docs oss/python/langgraph/use-subgraphs}}。捕获套件目前尚未实测这两种改法以及带 `add_messages` 的子图，相关捕获将在下一版补充，详见[第 8.8 节](#s-limits-at-the-pin-and-what-comes-in-the-next-edition)。

## 子图的持久化设置 {#s-subgraphs-and-multi-agent-patterns-persistence-of-a-subgraph}

子图调用 `compile` 时可以传入 `checkpointer=None`、`True` 或 `False`。默认值 `None` 让子图每次被调用都从全新状态开始，并借用父图的检查点器处理中断；`True` 会跨多次调用保留子图在同一线程上的状态；`False` 则彻底关闭检查点 {{docs oss/python/langgraph/use-subgraphs}}。捕获套件采用的是 `None`，子图内部的中断依然通过父线程正常暂停并恢复。`True` 和 `False` 尚未在本版测试，将在下一版补充，详见[第 8.8 节](#s-limits-at-the-pin-and-what-comes-in-the-next-edition)。

## 把智能体作为节点 {#s-subgraphs-and-multi-agent-patterns-an-agent-as-a-node}

`create_agent` 返回的本就是一个已编译图，因此也能直接当作节点。捕获套件将一个名为 `adder` 的智能体放进使用 `MessagesState` 的父图中，开启 `subgraphs=True` 后，流中先出现了该智能体在自身命名空间下运行的三个节点分块，最后是根图中代表 `adder` 的一个分块：

```listing
title: 作为父图节点的智能体流输出
source: capture/out/45-subgraph-agent.txt
lang: json
note: 节选了四个分块中的第一个与最后一个。
---
{
  "namespace": [
    "adder:<uuid-1>"
  ],
  "nodes": [
    "model"
  ]
}
…
{
  "namespace": [],
  "nodes": [
    "adder"
  ]
}
```

[第 6.5 节](#s-human-in-the-loop-batched-and-per-call)的审批实验还测试了把处于逐调用模式的 Qwen3 4B 智能体作为子图（运行 3 次）：面对需要审批的两次调用，逐个批准后每个工具各自只执行了一次。

## 多种多智能体模式 {#s-subgraphs-and-multi-agent-patterns-patterns-for-several-agents}

官方文档的 multi-agent 页面列出了五种模式：子智能体（subagents）、交接（`handoffs`）、技能（skills）、路由器（router）以及自定义工作流 {{docs oss/python/langchain/multi-agent/index}}，同时明确指出“一个配备合适工具与提示词的单一智能体，往往就能做得和多个智能体一样好”。subagents 页面还注明 `langgraph-supervisor` 包已不再维护 {{docs oss/python/langchain/multi-agent/subagents}}。

**子智能体（Subagent）：** 被另一个智能体当作工具来调用的智能体。调用方只能看到子智能体的最后一条消息。

Deep Agents 为每个智能体配备了用于启动子智能体的 `task` 工具。在捕获套件的运行中，主智能体自己编写了一段任务描述并调用 `task`，子智能体则用一句话回复了它：

```listing
title: task 工具调用及其返回值
source: capture/out/41-deep-agent.txt
lang: json
note: 主智能体的第四次模型调用以及回答该调用的 ToolMessage。
---
        "name": "task",
        "args": {
          "description": "Verify that 2 + 3 equals 5 by performing a mathematical calculation and confirming the result.",
          "subagent_type": "general-purpose"
        },
        "id": "<uuid-11>",
        "type": "tool_call"
…
    "type": "ToolMessage",
    "content": "2 + 3 equals 5. This is a basic arithmetic fact and can be verified through direct calculation: 2 plus 3 is indeed 5.",
    "name": "task",
```

这次运行共发起了六次模型调用，其中第五次就是子智能体的调用。它只收到了两条消息——自己的系统提示词以及那段任务描述——且它的工具列表里没有 `task`。主智能体则只收到一条包含子智能体答复的 `ToolMessage`。可见，子智能体非常适合把冗长的子任务细节隔绝在主调用方的上下文之外。第 7 部分将专门深入讲解 Deep Agents。

## 五种模式在同一任务集上的横向实测 {#s-subgraphs-and-multi-agent-patterns-five-patterns-on-one-task-suite}

**我们实测了**这五种模式在[第 1.2 节](#s-do-you-need-langchain) 30 任务子集上的表现，使用 `langchain` 1.5.0 与 `deepagents` 0.7.38。五个领域智能体分别掌握测试集中的不同工具：`shop`、`orders_db`、`docs`、`files` 与 `notes`。五种模式配置如下：

- **single：** 单个智能体拥有全部工具，系统提示词中写明五个领域的指南。
- **subagents：** 一个 Deep Agents 协调器，通过 `task` 工具调用各个领域子智能体。
- **`handoffs`：** 将五个领域智能体设为图节点，并配备返回 `Command(goto=..., graph=Command.PARENT)` 的 `transfer_to_<agent>` 交接工具。
- **skills：** 单个智能体搭配一个 `load_skill` 工具，按需把领域指南加载进提示词。
- **router：** 先由分类器向相关领域智能体发起并行请求，再交由一个综合智能体汇总答案。

Claude Haiku 5.5 从 Mac 通过 API 运行；Qwen3 14B 在同一台 Mac 上通过 Ollama 0.31.1 运行（温度 0、随机种子 42）。每个表格单元均对 30 项任务各跑一次。

测试期间这台 Mac 处于共享负载状态，日志记录的六次系统平均负载（load average）在 2.7 到 9.1 之间，Ollama 服务端也在同时处理其他任务。我们还尝试了 gpt-oss 20B，但在第一项任务完成前就中止了运行，因此未列入下表。

| 模式 | Haiku 通过数 | Haiku 调用数 | Haiku 提示词 token | Haiku 费用 | 14B 通过数 | 14B 调用数 | 14B 提示词 token |
|---|---|---|---|---|---|---|---|
| single | 30 | 160 | 521,013 | $0.0130 | 22 | 140 | 251,620 |
| subagents | 30 | 271 | 1,247,292 | $0.0380 | 17 | 164 | 425,288 |
| `handoffs` | 30 | 187 | 373,993 | $0.0134 | 19 | 151 | 163,200 |
| skills | 30 | 194 | 314,352 | $0.0129 | 15 | 159 | 151,631 |
| router | 25 | 226 | 317,648 | $0.0237 | 18 | 187 | 105,174 |

在 Haiku 上，有四种模式拿到了 30/30 的满分，唯有 router 只通过了 25 项——它丢掉了 3 项链式任务、1 项 sql 任务和 1 项检索任务，错误类别全部是 `wrong_final_state`。真正拉开差距的是成本：subagents 模式消耗了 single 模式的 2.4 倍提示词 token，费用更是达到 2.9 倍；而 `handoffs` 与 skills 的花费几乎与 single 模式持平。[图](#fig-6-7c)展示了每种模式在其中一项链式任务上的执行轨迹。

```figure
id: fig-6-7c
kind: timeline
title: Haiku 上五种模式执行同一项链式任务的轨迹
claim: 在这项链式任务中，五种模式发起了 5 到 7 次模型调用，而 subagent 模式依次串行运行了两个智能体。
caption: 每个方框代表一次按序号排列的模型调用，放置在发起该调用的智能体泳道中，三角形标记工具调用。数据源自 capture/lab/summary/multiagent-mac.json。
```

到了包含三轮用户输入的多轮任务上，各模式的开销差异更加明显。在 `multi07` 上五种模式全部通过，但 single 模式只用了 9 次模型调用、读取 30.2k 提示词 token；subagents 模式用了 16 次调用、读取 72.6k token；router 模式则发起了 18 次调用。[图](#fig-6-7d)绘制了这五次运行并标出了每轮用户输入的起点。

```figure
id: fig-6-7d
kind: timeline
title: Haiku 上五种模式执行同一项三轮任务的轨迹
claim: 在三轮任务上，single 模式发起了 9 次模型调用，其余四种模式则需要 12 到 18 次调用。
caption: 每个方框代表一次按序号排列的模型调用，放置在发起该调用的智能体泳道中，虚线标示每轮用户输入的开始位置。数据源自 capture/lab/summary/multiagent-mac.json。
```

在 Qwen3 14B 上呈现出的则是另一番景象：single 模式通过了 22/30，没有任何多智能体模式超过它。subagents 只通过了 17 项，skills 只有 15 项；两者在 6 项文件任务和 6 项多轮任务上的通过数全部是 0。subagents 失败 13 项、skills 失败 15 项，绝大多数也是 `wrong_final_state`。五种配置之间的统计区间彼此重叠，因此只有那几组零分表现出明确差异。

由于 14B 的每个单元在存在其他负载的共享 Mac 上都只运行了一轮，重跑一次可能会使个别任务结果发生波动。

至于耗时，14B 单项任务的挂钟时间在 91 s 到 315 s 之间，这主要反映的是当时机器的负载，而非模式本身的优劣。

```takeaways
- 当子图与父图共享带追加归约器的状态键时，预期子图会把输入条目再重复追加一遍。
- 若父键使用追加归约器，请改从节点包装调用中仅返回子图新产生的条目。
- 使用 stream(subgraphs=True) 读取每个数据块所属的命名空间。
- 子图内部触发的中断应直接在父图线程上执行恢复。
- 优先从单一智能体起步，仅当某项子任务确实需要隔离上下文时再引入子智能体。
- 务必在目标模型上实测多智能体模式，例如 Qwen3 14B 上 subagents 与 skills 在多轮任务上全部拿了零分。
```

Sources: capture/s_graph.py, capture/out/36-subgraphs.txt, capture/out/52-draw-subgraph.txt, capture/out/45-subgraph-agent.txt, capture/out/41-deep-agent.txt; capture/lab/summary/approvals-x86.json, capture/lab/summary/multiagent-mac.json, capture/lab/multiagent/runs/patterns-haiku.jsonl, capture/lab/multiagent/runs/patterns-qwen3-14b.jsonl, capture/lab/multiagent/kit/patterns.py, capture/lab/multiagent/logs/uptime.log; libs/langgraph/langgraph/pregel/main.py 与 libs/langgraph/langgraph/types.py（langgraph 1.2.22）; libs/deepagents/deepagents/graph.py（deepagents==0.7.38）; docs.langchain.com（docs 提交 04d4d4a：oss/python/langgraph/use-subgraphs、oss/python/langchain/multi-agent/index、oss/python/langchain/multi-agent/subagents）。
