# 边、Send 与 Command

> 普通边（Plain edge）每次都会执行，条件边（Conditional edge）根据状态选择分支，`Send` 为每一项启动一个任务，而 `Command` 则在同一次返回中同时完成状态更新与路由。

你手头有一个长度只有在运行时才能确定的主题列表，你想针对每个主题各自发起一次模型调用；全部完成后，再由一个节点在两个终点之间做选择并记录原因。这样一来，你在同一张图里就需要三种截然不同的路由方式。

读完本节后，你将能够使用普通边与条件边连接节点，使用 `Send` 启动动态数量的任务，并在节点中使用 `Command` 直接路由。

## 图结构 {#s-edges-send-and-command-the-graph}

[第 6.1 节](#s-stategraph-state-and-reducers)中的捕获套件图包含五个节点，下面这段代码将它们连接起来：

```listing
title: 笑话图的节点与边定义
source: capture/s_graph.py
lang: python
---
    graph = StateGraph(Fanout)
    graph.add_node("plan", plan)
    graph.add_node("write_joke", write_joke)
    graph.add_node("pick", pick)
    graph.add_node("publish", publish)
    graph.add_node("retry", retry)
    graph.add_edge(START, "plan")
    graph.add_conditional_edges("plan", fan_out, ["write_joke"])
    graph.add_edge("write_joke", "pick")
    graph.add_edge("publish", END)
    graph.add_edge("retry", END)
    app = graph.compile()
```

`compile` 会校验整张图并返回可运行对象。官方文档的 graph API 页面指出，在调用 invoke 或 stream 之前必须先编译图 {{docs oss/python/langgraph/graph-api}}。编译后生成的 Mermaid 文本列出了每一条边：实线箭头 `-->` 代表普通边，虚线箭头 `-.->` 代表条件边：

```listing
title: 编译后图的所有边
source: capture/out/34-stategraph-reducers-send-command.txt
lang: text
note: 仅保留 Mermaid 文本中的边定义行，节点行与样式行已节略。
---
	__start__ --> plan;
	pick -.-> publish;
	pick -.-> retry;
	plan -.-> write_joke;
	write_joke --> pick;
	publish --> __end__;
	retry --> __end__;
```

代码里并没有任何离开 `pick` 的 `add_edge` 调用，但图中却出现了两条从它出发的边——它们来自 `pick` 的返回类型注解，下一小节会详细说明。

[图](#fig-6-2b)从上到下绘制了完整的 Mermaid 图结构。

```figure
id: fig-6-2b
kind: structure
title: LangGraph 绘制的笑话图结构
claim: Mermaid 文本中出现了三条来自 plan 和 pick 的条件边，而它们都不是通过 add_edge 添加的。
caption: 从顶部的 __start__ 开始向下阅读。实线箭头对应 add_edge 调用，琥珀色虚线箭头来自 Send 以及 Command 返回类型注解。数据源自 capture/out/50-draw-fanout.txt。
```

[图](#fig-6-2)则展示了这张图及其中的一次实际运行路径。

```figure
id: fig-6-2
kind: flow
title: 笑话图及其单次运行过程
claim: Send 在同一步中启动三个 write_joke 任务，pick 返回的 Command 更新 best 并路由到 publish，从而使 retry 从未运行。
caption: 从左侧的 __start__ 向右侧的 __end__ 阅读。实线箭头为普通边，琥珀色虚线箭头为运行时选定的路由，灰色的 retry 节点未执行。下方表格展示了每一步向状态写入的内容。数据源自 capture/out/34-stategraph-reducers-send-command.txt。
```

## 普通边与条件边 {#s-edges-send-and-command-plain-and-conditional-edges}

**普通边（Plain edge）：** 从一个节点指向另一个节点的固定连接，每当源节点完成，LangGraph 都会沿着它继续执行。

**条件边（Conditional edge）：** 附带路由函数的边。源节点运行完毕后，路由函数读取当前状态，并返回下一个节点名、节点名列表或 `END`。

`add_conditional_edges` 的第三个参数用于声明路由函数可能返回的所有目标节点，LangGraph 会据此绘制图结构。[第 1.3 节](#s-one-create-agent-run)展示过智能体的条件边：`model` 运行之后，根据最后一条消息里是否包含工具调用来选择前往 `tools` 或 `__end__`。

## Send：为每一项启动一个任务 {#s-edges-send-and-command-send-one-task-for-each-item}

**Send：** 一个指明目标节点名称及单次运行输入参数的对象。路由函数返回一个 Send 列表时，会在同一步内为每一项各启动一个独立任务。

`plan` 之后的路由函数是 `fan_out`。它读取 `subjects`，为每个主题生成一个 `Send`。每个 `write_joke` 任务只拿到自己对应的那份小字典作为输入，而看不到整个图状态：

```listing
title: 扇出路由函数及其启动的任务节点
source: capture/s_graph.py
lang: python
---
    def fan_out(state):
        return [Send("write_joke", {"subject": s}) for s in state["subjects"]]

    def write_joke(arg):
        return {"jokes": [f"a joke about {arg['subject']}"], "log": [f"write_joke({arg['subject']})"]}
```

`updates` 流会为每个任务产出一个数据块，三个 `write_joke` 数据块会依次出现在 `plan` 的数据块与 `pick` 的数据块之间：

```listing
title: 三个 write_joke 任务产出的数据块
source: capture/out/34-stategraph-reducers-send-command.txt
lang: json
note: 节选了 updates 流六个数据块中的三个，仅保留 jokes 键。
---
  "write_joke": {
    "jokes": [
      "a joke about cats"
    ],
…
  "write_joke": {
    "jokes": [
      "a joke about dogs"
    ],
…
  "write_joke": {
    "jokes": [
      "a joke about owls"
    ],
```

由于三个任务在同一步内同时写入 `jokes`，该键必须配置第 6.1 节介绍的归约器。官方文档关于 `Send` 和 `Command` 的页面将这种模式称为 map-reduce {{docs oss/python/langgraph/graph-api-send-command}}。

请从 `langgraph.types` 导入 `Send`。在当前固定版本下，从 `langgraph.constants` 导入仍然有效，但会发出该路径已弃用的警告 {{code libs/langgraph/langgraph/constants.py}}。

## Command：在一次返回中同时更新与路由 {#s-edges-send-and-command-command-update-and-route-in-one-return}

**Command：** 节点返回的一种对象，用于在同一步内同时更新状态并指定下一个节点，包含 `update`、`goto`、`graph` 与 `resume` 四个字段。

`pick` 按字典序选出第一条笑话，然后返回一个 `Command` 来设置 `best`、向 `log` 追加一行，并决定前往 `publish` 还是 `retry`：

```listing
title: 返回 Command 的节点实现
source: capture/s_graph.py
lang: python
---
    def pick(state) -> Command[Literal["publish", "retry"]]:
        best = sorted(state["jokes"])[0]
        target = "publish" if "cats" in best else "retry"
        return Command(update={"best": best, "log": [f"pick -> {target}"]}, goto=target)
```

返回类型注解中的 `Literal` 列出了两个可能的目标节点。LangGraph 会读取该注解来绘制离开 `pick` 的两条虚线边，文档也明确要求必须标注这一类型才能绘出连接 {{docs oss/python/langgraph/graph-api-send-command}}。本次运行选择了 `publish`，`retry` 没有执行，流末尾的两个数据块清楚体现了这一点：

```listing
title: 运行末尾的两个数据块
source: capture/out/34-stategraph-reducers-send-command.txt
lang: json
---
{
  "pick": {
    "best": "a joke about cats",
    "log": [
      "pick -> publish"
    ]
  }
}

{
  "publish": {
    "log": [
      "publish"
    ]
  }
}
```

当路由逻辑只依赖状态时，使用条件边；当计算状态更新的节点本身同时也掌握下一步去向时（如这里的 `pick`），使用 `Command`。

`Command` 还有两种常见用法：传入 `resume` 时，它作为回答中断（interrupt）的输入，[第 6.4 节](#s-interrupt-and-resume)将专门演示；传入 `graph=Command.PARENT` 时，子图内的节点可以直接路由到父图中的节点 {{docs oss/python/langgraph/graph-api-send-command}}。捕获套件目前尚未运行 `Command.PARENT`，相关捕获将在下一版补充，详见[第 8.8 节](#s-limits-at-the-pin-and-what-comes-in-the-next-edition)。

```takeaways
- 在 add_conditional_edges 的第三个参数中列出路由函数所有可能的目标节点。
- 返回 Send 列表，以在同一步中针对每个输入项分别运行一次同一节点。
- 为并行任务共同写入的每一个键配置归约器。
- 为返回 Command 的节点标注 Command[Literal[...]]，列明所有可能目标。
- 从 langgraph.types 导入 Send 和 Command。
```

Sources: capture/s_graph.py, capture/out/34-stategraph-reducers-send-command.txt, capture/out/50-draw-fanout.txt; libs/langgraph/langgraph/types.py、libs/langgraph/langgraph/constants.py 与 libs/langgraph/langgraph/graph/state.py（langgraph 1.2.22）; docs.langchain.com（docs 提交 04d4d4a：oss/python/langgraph/graph-api、oss/python/langgraph/graph-api-send-command）。
