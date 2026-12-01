# 一次 create_agent 运行全貌：从 invoke 到最后一个检查点

> 对 `create_agent` 智能体调用一次 `invoke`，会执行四个图步骤、发起两次模型调用与一次工具调用；在配有检查点器时，还会保存五个检查点。

你向 `agent.invoke` 传入一个问题，最后拿回四条消息。表面上看，这就像与模型进行了一次问答。但在背后，状态图实际上运行了四个步骤，模型被调用了两次，工具运行了一次。当后续某次运行出错时，报错信息往往会点名其中一个步骤，因此你必须清楚它们的执行顺序。

读完本节后，你将能够说出单次智能体运行的每一步以及每步结束后的状态。你还可以说明检查点器在每一步保存了什么，以及一次追踪（Trace）会记录哪些内容。

## 运行过程 {#s-one-create-agent-run-the-run}

来自[首次运行](#s-front)的智能体带有一个 `add` 工具，以及系统提示词 `You add numbers.`，所用模型为 Ollama 上的 Qwen3 4B。它传入参数 2 和 3 调用了 `add`，随后给出回答。以下是运行结束时的状态：

```listing
title: 单次运行的最终状态
source: capture/out/06-agent-run.txt
lang: json
note: 省略了键列表以及每条回复的元数据，完整保留全部四条消息。
---
  {
    "type": "HumanMessage",
    "content": "What is 2 + 3?",
    "id": "<uuid-1>"
  },
  {
    "type": "AIMessage",
    "content": "",
    "id": "lc_run--<uuid-2>-0",
    "tool_calls": [
      {
        "name": "add",
        "args": {
          "a": 2,
          "b": 3
        },
        "id": "<uuid-3>",
        "type": "tool_call"
      }
    ],
…
  {
    "type": "ToolMessage",
    "content": "5",
    "name": "add",
    "id": "<uuid-4>",
    "tool_call_id": "<uuid-3>",
    "status": "success"
  },
  {
    "type": "AIMessage",
    "content": "2 + 3 = 5.",
    "id": "lc_run--<uuid-5>-0",
```

状态中只包含一个键 `messages`，系统提示词并不在其中。两条模型回复的 ID 都以 `lc_run--` 开头，因为 LangChain 会把每次运行的 ID 赋给对应的模型输出。人类消息与工具消息则在图添加它们时获得普通 UUID。工具调用 ID 同样是一个 UUID，由 `ChatOllama` 为每次调用生成。每条模型回复还附带来自 Ollama 的 `response_metadata` 与 `usage_metadata`，记录该次调用的 Token 统计信息。

## 模型实际收到了什么 {#s-one-create-agent-run-what-the-model-received}

捕获套件通过回调处理器记录了每次调用。模型共运行两次，两次调用都在最前面收到了系统提示词以及同一个绑定工具：

```listing
title: 两次模型调用的输入
source: capture/out/06-agent-run.txt
lang: json
note: 仅截取消息列表与绑定工具列表，省略模型标签。
---
    "call": 1,
    "messages": [
      "system: You add numbers.",
      "human: What is 2 + 3?"
    ],
    "tools": [
      "add"
    ]
…
    "call": 2,
    "messages": [
      "system: You add numbers.",
      "human: What is 2 + 3?",
      "ai: calls add",
      "tool: 5"
    ],
```

由此可见，智能体在每次调用时都会发送截至目前的全部对话，并把系统提示词放在每次请求的最前面。[第 3.5 节](#s-the-system-prompt)将解释为什么提示词不会存进状态里。

## 分步拆解 {#s-one-create-agent-run-step-by-step}

[Figure](#fig-1-3) 绘制了本次运行的完整过程，下方列表的序号与图中的每一行一一对应。

```figure
id: fig-1-3
kind: sequence
title: 一次 create_agent 运行的分步时序
claim: model 节点运行两次、tools 节点运行一次，检查点器在输入阶段以及四个执行步骤后各自保存一次状态。
caption: 自上而下阅读各行。每条青色箭头代表一个检查点及对应步骤号。每个检查点下方的琥珀色标注表示接下来要运行的节点。右侧方块为该检查点保存的消息，加粗方块表示该步新增的消息。数据来自 capture/out/06-agent-run.txt、capture/out/05-agent-graph.txt 与 capture/out/30-state-history-forks.txt。
```

1. `invoke` 将输入送入图。若配置了检查点器，LangGraph 会保存输入检查点，即第 `-1` 步。
2. `__start__` 节点将人类消息写入 `messages`。第 `0` 步检查点记录下一节点为 `model`。
3. `model` 节点拼入系统提示词、绑定工具并调用模型。模型返回一次工具调用。第 `1` 步检查点记录下一节点为 `tools`。
4. `tools` 节点执行 `add(a=2, b=3)`，并追加一条 `ToolMessage`，其 `tool_call_id` 与该次调用 ID 对应。第 `2` 步检查点记录下一节点为 `model`。
5. `model` 节点携带全部三条消息再次调用模型。这次模型直接返回文本，不再发起工具调用。
6. `model` 之后的条件边检测到无工具调用，于是路由至 `__end__`。第 `3` 步检查点没有下一节点，`invoke` 返回最终状态。

编译后图中的边定义也印证了这一点。从 `model` 出发有两条条件边，是否包含工具调用决定了走哪一条：

```listing
title: 智能体图的边结构
source: capture/out/05-agent-graph.txt
lang: json
---
[
  "__start__ -> model",
  "model -> __end__ (conditional)",
  "model -> tools (conditional)",
  "tools -> model (conditional)"
]
```

如果一个智能体没有任何工具，图中就不会有 `tools` 节点，整个图只有 `__start__`、`model` 和 `__end__`，且只执行一次模型调用。

[Figure](#fig-1-3c) 根据编译后图导出的 Mermaid 文本绘制了该智能体的图结构。[第 4.1 节](#s-create-agent-and-the-graph-it-builds)将介绍如何绘制你自己的智能体图。

```figure
id: fig-1-3c
kind: structure
title: 本次运行中智能体的图结构
claim: 一条普通边通向 model，另有三条条件边从 model 和 tools 离开，因此运行路径在运行时动态决定。
caption: 从顶部的 __start__ 开始阅读。实线箭头为普通边，虚线琥珀色箭头为条件边，tools 节点内列出了它所包含的工具。数据来自 capture/out/48-draw-agent.txt。
```

## 检查点 {#s-one-create-agent-run-the-checkpoints}

**检查点（Checkpoint）：** 某个线程在执行完一步之后保存的状态快照，包含当前步骤号、待执行的下一节点列表以及上一个检查点的 ID。

上面那次运行没有配置检查点器。捕获套件在另外两个场景中为同款智能体配置了 `InMemorySaver`。第一个场景在同一线程上先问 `What is 2 + 3?`，接着再问第二个问题。两轮对话结束后，该线程共有 8 个检查点，最后一个是第 6 步：

```listing
title: 两轮对话结束后的线程状态
source: capture/out/28-checkpoint-memory.txt
lang: text
note: 仅保留最后一个检查点的步骤号与总数统计。
---
  "step": 6,
  "source": "loop",
…
8 checkpoints
```

第一轮保存了步骤 `-1` 到 `3`，共 5 个检查点。第二轮保存了步骤 `4` 到 `6`，由于模型未调用工具直接作答，因此只进行了一次模型调用。

另一个场景要求 `charge` 工具扣费 10，并按时间倒序回读历史记录。其中的步骤号与前文的清单逐一对应：

```listing
title: 单轮运行的历史记录（最新在前）
source: capture/out/30-state-history-forks.txt
lang: json
note: 仅保留每个检查点的步骤号、来源与下一节点列表，省略 ID 与消息体。
---
  "step": 3,
  "source": "loop",
  "next": [],
…
  "step": 2,
  "source": "loop",
  "next": [
    "model"
  ],
…
  "step": 1,
  "source": "loop",
  "next": [
    "tools"
  ],
…
  "step": 0,
  "source": "loop",
  "next": [
    "model"
  ],
…
  "step": -1,
  "source": "input",
  "next": [
    "__start__"
  ],
```

任何 `next` 字段列出了节点名称的检查点，都是运行可以暂停并从此处恢复的断点。第 5 部分将说明每个检查点何时写入，以及在两个检查点之间发生崩溃时会重放哪些操作。

## 同一次运行的流式输出 {#s-one-create-agent-run-the-stream-of-the-same-run}

每个编译后的 `StateGraph` 默认流式模式都是 `updates`，而智能体本身就是一个编译后的状态图 {{code libs/langgraph/langgraph/graph/state.py}}。因此不指定模式调用 `agent.stream(input)` 时，每个步骤都会产出一个以当前运行节点名为键的数据块（Chunk）：

```listing
title: 不指定模式时的流式输出块
source: capture/out/21-stream-updates-values.txt
lang: json
note: 截取自该文件末尾部分，每个数据块仅显示顶层键。
---
chunk 0 keys:
[
  "model"
]

chunk 1 keys:
[
  "tools"
]

chunk 2 keys:
[
  "model"
]
```

三次节点运行对应三个数据块，而 `__start__` 步骤不会产出数据块。第 5 部分将详细介绍其余流式输出模式。

## 追踪记录 {#s-one-create-agent-run-the-trace}

开启追踪后，LangChain 会为每一段执行工作向 LangSmith 发送一次运行（Run）记录。捕获套件将同一个智能体包裹在本地追踪器中，记录客户端本应发出的请求：

```listing
title: 单轮追踪下的运行记录树
source: capture/out/42-langsmith.txt
lang: text
note: 截取自该文件第 82 至 99 行的请求次数统计与运行树。
---
  "PATCH /runs/<run-id>": 7,
  "POST /runs": 7
}

chain agent_turn
  chain LangGraph
    chain model
      llm ChatOllama
    chain tools
      tool add
    chain model
      llm ChatOllama
```

这棵树共有八个运行节点。最外层的 `agent_turn` 是套件自身的 `traceable` 函数，它仅停留在内存中；其下的七个 LangChain 运行节点则在启动时各发送一次 `POST`，结束时各发送一次 `PATCH`。[Figure](#fig-1-3b) 绘制了这棵树：图的每个节点对应一个 `chain` 运行，而每次模型调用和工具调用则是叶子节点。

```figure
id: fig-1-3b
kind: tree
title: 单轮受追踪智能体对话的运行记录树
claim: 受追踪的一轮对话是一棵运行树，每个图节点对应一个 chain 运行，每次模型调用和工具调用各对应一个叶子节点。
caption: 从顶部的根节点开始阅读。每个方框代表一次运行，上方为名称、下方为运行类型。紫色根节点留在内存中，客户端收到了其下方的七个运行。梅红色叶子为模型调用，绿色叶子为工具调用。数据来自 capture/out/42-langsmith.txt。
```

## 递归限制 {#s-one-create-agent-run-the-recursion-limit}

每执行一步都会计入本次运行的递归限制（Recursion Limit）。`create_agent` 在编译后的图上将该上限设为 9999，略低于普通 LangGraph 图的默认值 10007：

```listing
title: 编译后智能体上的默认配置
source: capture/out/05-agent-graph.txt
lang: json
note: 编译后图的配置信息，来自同一文件。
---
{
  "recursion_limit": 9999,
  "metadata": {
    "ls_integration": "langchain_create_agent"
  },
  "configurable": {}
}
```

如果模型一直不断请求调用工具，就会持续运行直到触发该限制。捕获套件曾让 Qwen3 4B 用 `add` 不断向上累加且不要停止。当配置中传入 `recursion_limit=6` 时，运行在 3 次模型调用和 2 次工具调用后终止，并抛出 `GraphRecursionError: Recursion limit of 6 reached without hitting a stop condition.`。

**我们实测了** x86 服务器虚拟机上一个陷入死循环的智能体。使用 Qwen3 4B 时，它在脚本于 1200 秒强制中止前共发起了 121 次模型调用，且没有任何停止迹象。将 `recursion_limit=25` 传入配置后，在 3 次运行中有 3 次均在 13 次模型调用后停止。请务必根据任务需要设定合适的上限，因为死循环发起的每一次模型调用都会产生实打实的开销。

```takeaways
- 模型在每一次调用时都会收到系统提示词和迄今为止的全部对话。
- 查看检查点中的 next 字段，即可知道恢复运行后会执行哪个节点。
- 需要保存运行步骤时，务必传入检查点器与 thread_id。
- 不指定模式直接调用 stream，即可按每次节点运行收到一个数据块。
- 每次运行都应显式设置 recursion_limit，因为默认的 9999 步大约允许执行 5000 次模型调用（此处为按步数折算的算术值，而非实测上限）。
```

Sources: 捕获输出与实验记录 capture/out/06-agent-run.txt, capture/out/05-agent-graph.txt, capture/out/48-draw-agent.txt, capture/out/28-checkpoint-memory.txt, capture/out/30-state-history-forks.txt, capture/out/21-stream-updates-values.txt, capture/out/46-recursion-agent.txt, capture/out/42-langsmith.txt；capture/lab/summary/recursion-x86.json, capture/lab/T17-claims-x86/01-claims.jsonl, capture/lab/T17-claims-x86/02-nolimit.jsonl, capture/lab/summary/recursion-mac.json, capture/lab/T17-claims-mac/01-recursion-limit.jsonl；源码位置 libs/langchain_v1/langchain/agents/factory.py（langchain==1.5.0），libs/langgraph/langgraph/graph/state.py 与 libs/langgraph/langgraph/_internal/_config.py（langgraph 1.2.22）。
