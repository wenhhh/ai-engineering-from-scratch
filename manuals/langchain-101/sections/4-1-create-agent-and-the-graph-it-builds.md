# create_agent 与它所构建的图

> `create_agent` 会编译出一个 LangGraph 图：包含一个 `model` 节点、存在工具时的 `tools` 节点，以及对应每个中间件钩子的节点，默认递归限制为 9999。

你向 `create_agent` 传入一个模型、两个工具和一段提示词，拿到一个带有 `invoke` 与 `stream` 方法的对象。表面上看它像个对话辅助工具，实际上它是一个编译后的 LangGraph 图。智能体运行时抛出的每一个错误、产出的每一个流式块和保存的每一个检查点，都会带着它里面某个节点的名字。

读完本节后，你将能够说出 `create_agent` 的每一个参数会往图里添加什么节点，以及节点间的循环何时终止。你还可以读懂编译后图上的默认配置，并了解智能体层本身的时间开销。

## create_agent 接收的参数 {#s-create-agent-and-the-graph-it-builds-what-create-agent-takes}

**create_agent：** `langchain.agents` 中的工厂函数，用于将模型、工具、提示词和中间件组装并编译为一个 `CompiledStateGraph`。

在固定版本下，它的函数签名包含 2 个位置参数和 13 个关键字参数 {{code libs/langchain_v1/langchain/agents/factory.py}}。下表列出了每个参数对所构建的图产生的影响：

| 参数 | 默认值 | 对图结构或行为的影响 |
|---|---|---|
| `model` | 必填 | 字符串会经由 `init_chat_model` 解析。模型在 `model` 节点中被调用。 |
| `tools` | `None` | 普通函数和 `BaseTool` 对象在 `tools` 节点中执行。`dict` 代表模型提供商内置工具，仅绑定给模型而不会由图本地执行。 |
| `system_prompt` | `None` | 字符串会转换为 `SystemMessage`，在每次模型调用时置于消息最前方，且不会写入状态。 |
| `middleware` | `()` | 中间件的每个钩子会变为图节点或包装器。中间件还可以额外注册工具与状态键。 |
| `response_format` | `None` | 传入 Schema 会添加结构化输出工具或模型提供商原生格式要求。[第 4.2 节](#s-structured-output-autostrategy-providerstrategy-toolstrategy)详细解释两种方式。 |
| `state_schema`, `context_schema` | `None` | 分别指定图状态的类型，以及每次运行传入 `context` 的类型。 |
| `checkpointer`, `store` | `None` | 分别用于按线程保存状态和提供长期记忆存储。第 5 部分涵盖这两者。 |
| `interrupt_before`, `interrupt_after` | `None` | 在指定节点执行前或执行后插入静态暂停断点。 |
| `name`, `debug`, `cache`, `transformers` | `None`, `False`, `None`, `None` | 依次为图名称、调试输出、节点级缓存与流式转换器。 |

[第 3.2 节](#s-init-chat-model-and-model-profiles)讲解了模型字符串的解析方式，[第 3.5 节](#s-the-system-prompt)解释了为什么系统提示词不会进入状态。

## 图中的节点 {#s-create-agent-and-the-graph-it-builds-the-nodes}

捕获套件按[第 1.3 节](#s-one-create-agent-run)的方式构建了一个带有一个工具、不带中间件的智能体，编译后的图共有四个节点：

```listing
title: 只有一个工具的智能体节点列表
source: capture/out/05-agent-graph.txt
lang: json
---
[
  "__start__",
  "model",
  "tools",
  "__end__"
]
```

只有当智能体拥有至少一个可执行工具，或者挂载了实现 `wrap_tool_call` 钩子的中间件时，图中才会出现 `tools` 节点 {{code libs/langchain_v1/langchain/agents/factory.py}}。没有任何工具时，同样的调用只会构建出三个节点：

```listing
title: 没有工具的智能体节点列表
source: capture/out/05-agent-graph.txt
lang: json
---
[
  "__start__",
  "model",
  "__end__"
]
```

中间件会进一步增加节点。`before_agent`、`before_model`、`after_model` 和 `after_agent` 中的每一个钩子都会变成一个以“中间件名.钩子名”命名的独立节点。捕获套件添加了三个分别名为 `A`、`B`、`C` 且实现全套钩子的中间件：

```listing
title: 挂载三个中间件时的节点列表
source: capture/out/09-middleware-order.txt
lang: json
note: 省略 B 和 C 的节点，它们遵循完全相同的命名模式。
---
[
  "__start__",
  "model",
  "tools",
  "A.before_agent",
  "A.before_model",
  "A.after_model",
  "A.after_agent",
…
  "__end__"
]
```

而 `wrap_model_call` 和 `wrap_tool_call` 钩子不会新增图节点，它们直接运行在 `model` 节点与 `tools` 节点的内部。[第 4.5 节](#s-middleware-hooks-and-their-order)给出了全部六个钩子的完整执行顺序。[Figure](#fig-4-1) 将各个参数映射到它们构建的图组成部分上。

```figure
id: fig-4-1
kind: structure
title: create_agent 的各个参数分别构建出什么结构
claim: tools 参数构建出 tools 节点，middleware 构建出钩子节点与包装器，而 system_prompt 和 response_format 只改变每次模型调用而不产生独立节点。
caption: 自上而下阅读三张图，每张图依次向 create_agent 增加一个参数。实线边指向固定的下一节点，虚线琥珀色边在运行时动态决定下一节点。数据来自 capture/out/05-agent-graph.txt 与 capture/out/09-middleware-order.txt。
```

## 状态结构 {#s-create-agent-and-the-graph-it-builds-the-state}

**AgentState：** 所有智能体的基础状态类型，包含 `messages`、`jump_to` 和 `structured_response` 三个键。

`messages` 使用 `add_messages` 归约器，因此每个节点都会按 ID 追加或替换消息。`jump_to` 为私有临时字段，仅在单步内有效，中间件通过设置它把流程跳转至 `model`、`tools` 或结束节点。`structured_response` 只出现在输出中，从不作为输入字段 {{code libs/langchain_v1/langchain/agents/middleware/types.py}}。中间件也可以声明自己的状态键；若键名发生冲突，你显式传入的 `state_schema` 优先胜出。

## 循环与终止条件 {#s-create-agent-and-the-graph-it-builds-the-loop-and-when-it-stops}

`model` 节点之后的边均为条件边：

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

条件路由函数在每次模型调用后按以下顺序检查状态 {{code libs/langchain_v1/langchain/agents/factory.py:1991-2042}}：

1. 若中间件设置了 `jump_to`，直接按该值跳转。
2. 状态中没有任何 AI 消息时，结束运行。
3. 最新的 AI 消息不包含任何工具调用时，结束运行。
4. 尚无对应结果的工具调用全部发往 `tools`，每个调用封装为独立的 `Send`，因此并行调用会作为并行任务执行。
5. 产生了新的 `structured_response` 时，结束运行。
6. 其余情况回到 `model`。

请求结构化输出的工具调用不会发往 `tools`，而是由 `model` 节点直接处理，详见[第 4.2 节](#s-structured-output-autostrategy-providerstrategy-toolstrategy)。如果智能体没有普通工具但配置了 `ToolStrategy` 或 `AutoStrategy`，图中会用一条从 `model` 指回 `model` 的边来代替 `tools` 节点，该边先检查 `jump_to`、再检查是否生成新的 `structured_response`，否则继续循环 {{code libs/langchain_v1/langchain/agents/factory.py:2045-2068}}。而在无工具且使用 `ProviderStrategy` 时，`model` 节点执行一次后便直接通向结束 {{code libs/langchain_v1/langchain/agents/factory.py:1790-1803}}。

## 绘制你的图 {#s-create-agent-and-the-graph-it-builds-draw-your-graph}

构建好智能体后，你可能想在真正运行前看一眼它的图结构。编译后的图不需要调用任何模型或实际运行就能自我描述。

**get_graph()：** 编译后图上的方法，返回来自 `langchain_core` 的 `Graph` 对象，包含全部节点与边 {{code libs/langgraph/langgraph/pregel/main.py}}。

```listing
title: get_graph() 返回的节点信息
source: capture/out/48-draw-agent.txt
lang: json
note: 仅截取 tools 节点，其余节点不含元数据。
---
graph.nodes:
{
…
  "tools": {
    "name": "tools",
    "data": "ToolNode",
    "metadata": {
      "__tools": [
        "add"
      ]
    }
  },
…
}
```

每个节点保存着实际运行它的对象（例如 `tools` 对应的 `ToolNode`），每条边带有 `conditional` 标志，`tools` 节点还会把工具名列表放进元数据中。

**draw_mermaid()：** `Graph` 上的方法，将图导出为 Mermaid 流程图文本，既不需要额外安装包也不需要联网 {{code libs/core/langchain_core/runnables/graph_mermaid.py}}。

```listing
title: 单工具智能体调用 draw_mermaid() 的输出
source: capture/out/48-draw-agent.txt
lang: text
---
graph TD;
	__start__([<p>__start__</p>]):::first
	model(model)
	tools(tools<hr/><small><em>__tools = add</em></small>)
	__end__([<p>__end__</p>]):::last
	__start__ --> model;
	model -.-> __end__;
	model -.-> tools;
	tools -.-> model;
	classDef default fill:#f2f0ff,line-height:1.2
	classDef first fill-opacity:0
	classDef last fill:#bfb6fc
```

每个节点行给出 ID 与显示标签，`:::first` 标记 `__start__`，`:::last` 标记 `__end__`。边定义中 `-->` 表示普通边，`-.->` 表示条件边。[Figure](#fig-4-1b) 将文本中的每一行与绘制出的图形逐一对应。本手册中所有的图结构插图均基于从编译后图捕获的此类文本离线绘制。

```figure
id: fig-4-1b
kind: structure
title: 从 draw_mermaid 文本行到图形的映射关系
claim: draw_mermaid 中的每一行节点定义对应图中的一个节点，每一行边定义对应一条箭头（--> 为实线，-.-> 为虚线）。
caption: 将左侧带编号的文本行与右侧带编号的节点一一对应，每条边行还标出了它转换后的箭头样式。数据来自 capture/out/48-draw-agent.txt。
```

**xray：** `get_graph` 的参数，用于展开每个子图节点并在方框内绘制其内部节点。传入 `True` 会展开所有层级，传入整数则展开指定层数 {{code libs/langgraph/langgraph/pregel/main.py}}。

对于一个包含子图的父图，两者差异立现：`get_graph()` 只把子图当成单个节点 `inner`，而 `get_graph(xray=True)` 会将其内部的两个节点展开出来：

```listing
title: 传入 xray=True 时父图的节点列表
source: capture/out/52-draw-subgraph.txt
lang: json
---
[
  "__start__",
  "prepare",
  "finish",
  "__end__",
  "inner:shout",
  "inner:ask_ok"
]
```

[第 6.7 节](#s-subgraphs-and-multi-agent-patterns)用两种方式绘制了该父图。由于 `create_agent` 构建的智能体不含子图节点，因此 `xray` 对其不会产生任何变化。

**draw_ascii()：** `Graph` 上的方法，用于将图绘制为纯文本字符画。它依赖 `grandalf` 包，而 `langchain-core` 并未自带该依赖 {{code libs/core/langchain_core/runnables/graph_ascii.py:205}}。套件固定版本未安装它，因此直接调用会抛出异常：

```listing
title: 固定版本下调用 draw_ascii() 的报错
source: capture/out/48-draw-agent.txt
lang: text
---
draw_ascii():

raised builtins.ImportError: Install grandalf to draw graphs: `pip install grandalf`.
```

如果需要在终端里直接输出文本图形，请在自己的环境中单独安装 `grandalf`。

**draw_mermaid_png()：** `Graph` 上的方法，将 Mermaid 文本渲染为 PNG 图片。它的默认渲染方式是调用公开 API：

```listing
title: 固定版本下 draw_mermaid_png() 的默认参数
source: capture/out/48-draw-agent.txt
lang: json
---
keyword defaults:
{
  "draw_method": "api",
  "base_url": null,
  "max_retries": 1,
  "output_file_path": null
}
```

API 方式会把整段 Mermaid 文本做 Base64 编码，塞进一个发往公共渲染服务的 GET 请求 URL 中 {{code libs/core/langchain_core/runnables/graph_mermaid.py:463-501}}。这意味着你的节点名、工具名和节点元数据都会通过这个 URL 离开本地机器，因此切勿对名称敏感的私有图直接调用默认方式。

传入 `base_url` 可以把相同请求发往你自己部署的 Mermaid 服务 {{code libs/core/langchain_core/runnables/graph_mermaid.py:463}}；而 `PYPPETEER` 方式虽利用 `pyppeteer` 在本地无头浏览器渲染，但页面依然会从公共 CDN 加载 Mermaid 脚本，同样需要访问外网 {{code libs/core/langchain_core/runnables/graph_mermaid.py:389-393}}。捕获套件两种方式都未调用，它仅保存 Mermaid 文本，本手册的所有图均据此离线绘制。

## 并行工具调用与 max_concurrency {#s-create-agent-and-the-graph-it-builds-parallel-tool-calls-and-max-concurrency}

**max_concurrency：** 运行配置中的键，用于限制单一步骤内同时运行的任务并发上限。

**我们实测了** 32 vCPU 的 x86 服务器虚拟机上的并行工具调用表现。让 Qwen3 4B 分别尝试发起 1 到 16 次并行调用，模型实际发起了 2、2、4、8、16 次。`ToolNode` 组直接回放模型的真实工具调用回复，每格运行 5 次；`create_agent` 组在每次运行中真实调用模型并要求发起 8 次调用，每格运行 3 次。工具内部在 PostgreSQL 上执行一次 200 毫秒的 `pg_sleep`。

| `ToolNode` 与调用方式 | 16 次调用，上限 1 | 16 次调用，上限 8 | 16 次调用，不设上限 |
|---|---|---|---|
| `invoke`，同步工具 | 3,331.0 ms, 1 at a time | 460.0 ms, 8 at a time | 264.2 ms, 16 at a time |
| `ainvoke`，异步工具 | 233.7 ms, 16 at a time | 233.1 ms, 16 at a time | 233.7 ms, 16 at a time |
| `ainvoke`，同步工具 | 267.1 ms, 16 at a time | 266.5 ms, 16 at a time | 269.2 ms, 16 at a time |

| `create_agent` 与调用方式 | 8 次调用，上限 1 | 8 次调用，上限 4 | 8 次调用，不设上限 |
|---|---|---|---|
| `invoke`，同步工具 | 1,674.0 ms, 1 at a time | 437.2 ms, 4 at a time | 229.2 ms, 8 at a time |
| `ainvoke`，异步工具 | 1,668.7 ms, 1 at a time | 421.9 ms, 4 at a time | 210.5 ms, 8 at a time |
| `ainvoke`，同步工具 | 1,669.7 ms, 1 at a time | 431.0 ms, 4 at a time | 231.2 ms, 8 at a time |

ToolNode 表的每个单元格给出了中位挂钟耗时与同时运行的最大调用数；`create_agent` 表则给出了从首个工具启动到最后一个工具结束的中位耗时（包含模型在内的整次运行共耗时 12 到 14 秒）。所有成功运行都精确执行了每次工具调用一次，并各自产出了对应的 `ToolMessage`。

`create_agent` 在所有模式下都严格遵守了并发上限，因为它的每个工具调用都被拆成了独立的 `Send` 任务。不设上限时，同步工具会在线程池中执行——Python 默认线程池大小为 min(32, cpu+4)，在 10 核 Mac 上是 14，而在 32 vCPU 虚拟机上是 32，因此 16 个同步调用得以在 264 毫秒内全部并发跑完。

`max_concurrency` 键同时还决定了该线程池的大小，因此设得比默认值更大时也能相应扩大线程池 {{code libs/core/langchain_core/runnables/config.py:659-675}}。异步工具在 `ainvoke` 下则没有默认上限。此外，只定义了异步函数体的工具如果在 `invoke` 下运行，在 125 次 ToolNode 测试和 9 次智能体运行中无一例外全部抛出了 `NotImplementedError`。

但单独使用 `ToolNode` 配合 `ainvoke` 时却忽略了这个并发上限，无论异步工具还是同步工具都是如此。Issue langgraph#8517 报告了异步工具的情况 {{issue langgraph#8517}}，我们的测试不仅复现了它，还发现异步路径上的同步工具同样受影响；而 `ToolNode` 在 `invoke` 下是遵守上限的。当工具要调用有速率限制的外部服务时，请在运行配置中设置 `max_concurrency`；如果你需要使用 `ainvoke` 并且必须限流，请直接使用 `create_agent`。

## 编译后图上的默认设置 {#s-create-agent-and-the-graph-it-builds-the-defaults-on-the-compiled-graph}

`create_agent` 会在返回编译后的图之前为其挂上一组默认配置：

```listing
title: 每个智能体的默认配置与流式模式
source: capture/out/05-agent-graph.txt
lang: text
note: 仅保留 config、stream_mode 与对象类型。
---
agent.config:
{
  "recursion_limit": 9999,
  "metadata": {
    "ls_integration": "langchain_create_agent"
  },
  "configurable": {}
}

agent.stream_mode = 'updates'
type langgraph.graph.state.CompiledStateGraph
```

只要运行时不单独指定 `recursion_limit`，就会默认使用 9999 步的限制。默认流式模式为 `updates`，因此不传模式直接流式读取时，每运行一个节点就会收到一个数据块。[第 1.3 节](#s-one-create-agent-run)展示了智能体撞上该限制以及流式分块的实际表现。若传入 `name` 参数，元数据中还会追加 `lc_agent_name`。

## 智能体层本身的开销 {#s-create-agent-and-the-graph-it-builds-what-the-agent-layer-costs}

**我们实测了** Mac 上的一组对比任务：包含两个工具和三次模型调用，使用 Ollama 上的 Qwen3 4B，每种方案交替运行 40 次。普通 `openai` 循环与 `create_agent` 发送了完全相同的工具 Schema，并在每次运行中得到了完全相同的答案。前置代理测量每次模型调用的耗时，总时间减去模型时间即为模型之外的开销：

| 方案变体 | 模型之外的中位耗时 | 相比同轮次普通循环增加的耗时 |
|---|---|---|
| 普通 `openai` 循环 | 25.1 ms | 基线 |
| `ChatOpenAI.bind_tools` 循环 | 29.3 ms | 6.6 ms |
| `create_agent` | 37.6 ms | 15.6 ms |
| 搭配 `InMemorySaver` 的 `create_agent` | 37.6 ms | 12.2 ms |
| 手写 `StateGraph` | 36.7 ms | 11.5 ms |

智能体层平均每次模型调用只增加了约 5 毫秒。在一次耗时 1.8 秒的 `create_agent` 运行中，模型之外的耗时仅占 2.3%。[第 8.3 节](#s-cost-the-framework-against-a-plain-sdk-loop)将给出包含 Token、请求字节数与导入耗时的完整成本对比。

```takeaways
- 只有当智能体拥有工具或挂载了 wrap_tool_call 中间件时，图中才会出现 tools 节点。
- 通过诸如 A.before_model 的节点名，可以精确识别运行的是哪个中间件钩子。
- 每次调用都显式传入 recursion_limit，因为智能体默认上限高达 9999 步。
- 不传 mode 参数调用 stream 时默认使用 updates，这是每个智能体的默认模式。
- 智能体层在每次模型调用上仅增加约 5 毫秒开销，远小于模型自身耗时。
- 需要限制并行工具调用时，在配置中设置 max_concurrency 并使用 create_agent，因为普通 ToolNode 在 ainvoke 下会忽略该限制。
- 如果智能体会通过 invoke 同步运行，务必为每个工具提供同步函数体。
- 优先使用 draw_mermaid 导出图文本自行绘制，因为默认的 draw_mermaid_png 会将图结构文本发往公共服务。
```

Sources: 捕获输出与代码 capture/out/05-agent-graph.txt, capture/out/09-middleware-order.txt, capture/out/48-draw-agent.txt, capture/out/52-draw-subgraph.txt, capture/s_draw.py；实验数据 capture/lab/summary/parallel-tools-x86.json, capture/lab/T08-parallel-tools-x86/01-counts.jsonl, capture/lab/T08-parallel-tools-x86/04-toolnode.jsonl, capture/lab/T08-parallel-tools-x86/05-agent.jsonl, capture/lab/T08-parallel-tools-x86/t08_real.py；issue langgraph#8517；capture/lab/summary/overhead-mac-real.json, capture/lab/T01-overhead-mac-real/01-runs.jsonl, capture/lab/T01-overhead-mac-real/t01_real.py；源码位置 libs/langchain_v1/langchain/agents/factory.py、libs/langchain_v1/langchain/agents/middleware/types.py 与 libs/core/langchain_core/runnables/config.py（langchain==1.5.0）；libs/langgraph/langgraph/graph/state.py 与 libs/langgraph/langgraph/pregel/main.py（langgraph 1.2.22）；libs/core/langchain_core/runnables/graph.py、libs/core/langchain_core/runnables/graph_mermaid.py 与 libs/core/langchain_core/runnables/graph_ascii.py（langchain-core 1.8.0）。
