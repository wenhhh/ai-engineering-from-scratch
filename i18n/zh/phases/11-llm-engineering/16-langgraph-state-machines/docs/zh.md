# 智能体状态机:图、节点与检查点(代理国家机器 图,节点,检查点)

> 手写的反应循环是一个`while True`△将同一循环写成显式图后,你就能保存检查点 (检查点) △中断 (中断) △中断 (中断) △分支,并回归历史状态.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 11 · 09（函数调用，Function Calling）、阶段 11 · 14（模型上下文协议，Model Context Protocol）
**Time:** 约 75 分钟

## 问题问题问题

你上线了一个支持函数调用智能体――它正常运行三轮,然后出现问题:模型尝试的工具返回500,用户在任务中改变主意,或者智能体未经人工签名批准就决定退款订单――`while True:`循环没有子(克) ──你不能暂停,不能回来,也不能开出分支来探索 如果模型选择另一个工具,它会怎么样──一旦超出表现范围交付,智能体就变成一个只能知道成功或失败的黑盒子──

看清这一点后,下一步就很清楚:智能体本来就是状态机 (State Machine),由系统提示词、消息历史、执行工具调用和下一动作组成.将状态机显式化:为模型思考工具执行人工批准设置节点,用边表示它们之间的条件转移.图一旦显式化,运行框架就自然获得四种能力:检查点保存(在步骤之间保存状态) 中止暂停等等人工处理) 流传输 (流传输,输出词元和中间事件),以及时间旅行 (时间旅行,回到前面并尝试不同的状态支支) 图.

这种抽象的参考实现是LangGraph──它不是一个在LangChain意义上的智能体框架,不会只给你一个代理执行官让你处理剩余问题──它是运行时的图片,将状态,持久性,持续性,和中断都作为一等能力──智能体循环由你绘制出来,不必用手写出来──

## 概念:概念

![LangGraph StateGraph：节点、边与检查点保存器](../assets/langgraph-stategraph.svg)

`StateGraph`包含三部分.

1. **状态（State）。**在图中流动的类型化字典 (图中流动的类型化字典) ]]TypedDict 或 Pydantic 模型) ]]。每个节点接收完整状态,返回部分更新;LangGraph 使用各节段的*归约器 (图中流动的类型化字典) ]]Reducer) *合并更新。需要累积列表使用`operator.add`默认行为则是覆盖的.
2. **节点（Nodes）。**形如`state -> partial_state`字符串的每个节点都是一个独立的步骤,例如调用模型执行工具生成摘要──
3. **边（Edges）。**节点之间的转移――静态边通向固定位置;条件边接收形如`state -> next_node_name`的路由函数(路由器),让图根据模型输出选择分支──

你需要编译这张图片.编译会绑定拓.`thread_id`执行的每一步都会持续到一个`(thread_id, checkpoint_id)`为了关键的检查点.

### 四项核心能力 (四个超级大国)

**检查点保存（Checkpointing）。**每次节点转移都将新状态写入存储,测试使用内存,生产使用 Postgres、Redis或 SQLite──使用相同的`thread_id`恢复可行,从暂停继续.

**中断（Interrupts）。**用`interrupt_before=["human_review"]`标记节点,执行就会在该节点运行前停止.状态被持久化,API向用户返回.`thread_id`要求携带`Command(resume=...)`能恢复执行.

**流式传输（Streaming）。** `graph.stream(state, mode="updates")`在现状增长出现时,立即产出它们.`mode="messages"`流式输出模型节点内的LLM词元──`mode="values"`产出完整快照――你来选择在UI中展示哪些内容――

**时间旅行（Time-travel）。** `graph.get_state_history(thread_id)`返回完整检查点日志――将任意先前的`checkpoint_id`传给我`graph.invoke`通过测试,可以从该分叉点中进行调试,例如如果模型改选工具B会怎样,也适用于重放生产追踪的回归测试 (回归测试)

### 归约器是关键的 (减速器是重点)

每个状态字段都有归约器.`operator.add`通过回约器合并更新. 如果两个节点都更新.`messages`你忘了了`Annotated[list, add_messages]`首次写就会覆盖了第一次,让你丢失了这轮内容的一半.

### 四节点 ReAct 图(ReAct图表在四个节点)

一个生产 ReAct 智能体由四个节点和两边组成:

1. `agent`携带当前消息历史调用 LLM,返回助手消息,其中可能包含工具_调用──
2. `tools`执行最后一条助手消息中的所有工具_调用,并将工具结果作为工具消息添加.
3. 从`agent`发出条件边:如果最后一个消息包含工具_调用,则路由至`tools`否则路由至`END`,我知道.
4. 从`tools`返回`agent`静态边缘.

基本上,你就能得到完整的反应循环:思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,思考,以及如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何如何

### 州图与发送:扇出(州图与发送: fanout)

`Send(node_name, state)`让节点分派并行子图 (图) 图 (图) 图 (图) 图 (图) 图 (图) 图 (图) 图 (图) 图 (图) 图) 图 (图) 图 (图) 图 (图) 图 (图) 图 (图) 图) 图 (图) 图 (图) 图) 图 (图) 图 (图) 图) 图 (图) 图) 图 (图) 图) 图 (图) 图 (图) 图) 图 (图) 图 (图) 图 (图) 图 (图) 图 (图) 图 (图) 图 (图) 图 (图) 图 (图) 图 (图) 图 (图) 图 (图) 图) 图 (图) 图 (图) 图) 图 (图) 图) 图 (图) 图) 图 (图) 图 (图) 图) 图 (图) 图) 图 (图) 图) 图 (图) 图) 图 (图) 图) 图 (图) 图) 图 (图) 图 (图) 图) 图 (图) 图) 图 (图) 图 (图) 图) 图 (图) 图) 图 (图) 图 (图) 图) 图 (图) 图) 图 (图) 图) 图 (图) 图) 图 (图)`Send`通过状态输出到约器合并. 长图由此无需线程原语,就能表达编排器与工作者 (Orchestrator-workers) 模式.

### 图片 (副图片)

编译后图可以作为另一张图的节点. 外层图是一个节点,内层图则拥有自己的状态和检查点. 团队可以根据此构建监督者和工作者 (监督者-工作者) 智能体:监督者图将用户意图路由到应对领域的工作者图.

```figure
l5-state-graph-ledger
```

## 动手构建(建造它)

### 第1步:状态与节点 (状态和节点)

```python
from typing import Annotated, TypedDict
from langchain_core.messages import AnyMessage, HumanMessage, AIMessage
from langgraph.graph import StateGraph, END
from langgraph.graph.message import add_messages
from langgraph.prebuilt import ToolNode
from langgraph.checkpoint.memory import MemorySaver

class State(TypedDict):
    messages: Annotated[list[AnyMessage], add_messages]

def agent_node(state: State) -> dict:
    response = llm.invoke(state["messages"])
    return {"messages": [response]}

def should_continue(state: State) -> str:
    last = state["messages"][-1]
    return "tools" if getattr(last, "tool_calls", None) else END

tool_node = ToolNode(tools=[search_web, read_file])

graph = StateGraph(State)
graph.add_node("agent", agent_node)
graph.add_node("tools", tool_node)
graph.set_entry_point("agent")
graph.add_conditional_edges("agent", should_continue, {"tools": "tools", END: END})
graph.add_edge("tools", "agent")

app = graph.compile(checkpointer=MemorySaver())
```

`add_messages`忘记它是最常见的长图错误.

### 第2步:使用线程运行 (用线程运行)

```python
config = {"configurable": {"thread_id": "user-42"}}
for event in app.stream(
    {"messages": [HumanMessage("find the Anthropic headquarters address")]},
    config,
    stream_mode="updates",
):
    print(event)
```

每次更新都是一个.`{node_name: state_delta}`字典──前端可以将这些更新流式传输到UI,让用户看到智能体正在思考......调用搜索_网页......获得结果......正在回答──

### 第3步:添加人类在环中断

标记一个节点,使执行在该节点运行前暂停.

```python
app = graph.compile(
    checkpointer=MemorySaver(),
    interrupt_before=["tools"],  # pause before every tool call
)

state = app.invoke({"messages": [HumanMessage("delete the production database")]}, config)
# state["__interrupt__"] is set. Inspect proposed tool calls.
# If approved:
from langgraph.types import Command
app.invoke(Command(resume=True), config)
# If denied: write a rejection message and resume
app.update_state(config, {"messages": [AIMessage("Blocked by human reviewer.")]})
```

状态,检查点和线程都会跨中断持久保留――除执行期间,没有内容仅仅存储在内存中――

### 第4步:利用时间旅行调试 (用于调试时间旅行)

```python
history = list(app.get_state_history(config))
for snapshot in history:
    print(snapshot.values["messages"][-1].content[:80], snapshot.config)

# Fork from a prior checkpoint
target = history[3].config  # three steps back
for event in app.stream(None, target, stream_mode="values"):
    pass  # replay from that point forward
```

传入`None`作为输入,将从指定检查点重放;输入一个值,则在恢复前将其作为更新添加到该检查点状态――这样就能恢复失败的智能体运行,而无需重跑整个对话――

### 第5步:换为生产用检查点保存器 (换检查点保存器)

```python
from langgraph.checkpoint.postgres import PostgresSaver

with PostgresSaver.from_conn_string("postgresql://...") as checkpointer:
    checkpointer.setup()
    app = graph.compile(checkpointer=checkpointer)
```

已有SQLite、Redis 和 Postgres 实现──`MemorySaver`为了测试,任何需要跨重启数据存储的场景都应该使用真正的存储.

## 技能 (技能)

> 智能体的构建为图,而不是`while True`循环

使用LangGraph 前,花 60 秒完成设计:

1. **命名节点。**每个独立决策或副作用的动作都是一个节点,例如智能体思考工具执行审查员批准响应流式输出.
2. **声明状态。**使用最小的TypedDict,并为每个列表字段配置归约器.`messages`将任务特有段段升级至顶层,例如工作中`plan`,我知道.`budget`计数器`retrieved_docs`列表:
3. **画出边。**除了下一步依赖模型输出,否则使用静态边缘.
4. **预先选择检查点保存器。**测试使用`MemorySaver`没有保存器就不要交付,因为这意味着无法恢复,无法中断,无法时间旅行.
5. **在工具执行前决定中断，而不是执行后。**审批将放在具有副作用节点边缘,以便在造成损害之前取消; 审批将放在模型的外边,以低成本拒绝错误调用.
6. **默认使用流式传输。**使用用户`mode="updates"`;模型节点内的词元级流式输出使用 `mode="messages"`评估期间的完整快照使用`mode="values"`,我知道.

拒绝交付没有检查点保存器的 LangGraph 智能体――拒绝交付后副作用发生*才中断的智能体――拒绝交付未使用`add_messages`作为归约器的`messages`字段.

## 练习(练习)

1. **简单。**使用计算器工具和网页搜索工具实现上述四节点 ReAct图.`list(app.get_state_history(config))`至少回来四个检查点.
2. **中等。**添加在`agent`之前运行的`planner`节点,将结构化`plan: list[str]`写入状态.`agent`标记完成的计划步骤.`plan`丢失,即归约器配置错误,则让测试失败.
3. **困难。**构建监督者图,使用 `Send`在三个子图`researcher`,我知道.`writer`,我知道.`reviewer`之间路由──每个图片都有自己的状态和检查点保存器──在外层图加`interrupt_before=["writer"]`让人工能够批准研究简报. 确认从前检查点进行时间旅行时,只重跑分叉出分支.

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 状态图（StateGraph） | “LangGraph 的图” | 编译前用于添加节点和边的构建器对象。 |
| 归约器（Reducer） | “字段如何合并” | 节点返回该字段的更新时应用的 `(old, new) -> merged` 函数；默认覆盖，`add_messages` 则追加。 |
| 线程（Thread） | “对话 ID” | 一个 `thread_id` 字符串，用于限定某次会话所有检查点的范围。 |
| 检查点（Checkpoint） | “暂停的状态” | 节点转移后完整图状态的持久化快照，以 `(thread_id, checkpoint_id)` 为键。 |
| 中断（Interrupt） | “暂停等待人工” | `interrupt_before` / `interrupt_after` 在节点边界停止执行；通过 `Command(resume=...)` 恢复。 |
| 时间旅行（Time-travel） | “从先前步骤分叉” | `graph.invoke(None, config_with_old_checkpoint_id)` 从该检查点向前重放。 |
| 分派（Send） | “并行子图分派” | 节点可以返回的构造器，用于启动目标节点的 N 次并行执行。 |
| 子图（Subgraph） | “将编译后的图作为节点” | 用作另一张图中节点的已编译 StateGraph，保留自己的状态作用域。 |

## 延伸阅读(进一步阅读)

- [LangGraph 文档（documentation）](https://langchain-ai.github.io/langgraph/)查查点保存器和中断权力参考.
- [LangGraph 概念：状态、归约器、检查点保存器（state, reducers, checkpointers）](https://langchain-ai.github.io/langgraph/concepts/low_level/)课程的使用心智模型的直接来源.
- [LangGraph 持久化与检查点（Persistence and Checkpoints）](https://langchain-ai.github.io/langgraph/concepts/persistence/)后代:SQLite、Redis 存储、检查点命名空间和线程ID的详细说明──
- [LangGraph 人类在环（Human-in-the-loop）](https://langchain-ai.github.io/langgraph/concepts/human_in_the_loop/)其他:`interrupt_before`,我知道.`interrupt_after`,我知道.`Command(resume=...)`和编辑状态模式.
- [Yao 等，《ReAct：协同语言模型中的推理与行动》（ReAct: Synergizing Reasoning and Acting in Language Models，ICLR 2023）](https://arxiv.org/abs/2210.03629)每个LangGraph 智能体实现模式;阅读它以了解推理轨迹的依据.
- [Anthropic：构建有效智能体（Building effective agents，2024 年 12 月）](https://www.anthropic.com/research/building-effective-agents)如何优先选择链路由器,编排器和工作者,评估器和优化器等图结构
- 阶段 11 · 09(函数调用,函数调用):每个 LangGraph 智能体节点复用工具调用原语。
- 阶段 11 · 14(模型上下文协议,模拟文本协议):通过MCP 适配器接入LangGraph `ToolNode`发现的外部工具.
- 阶段 11 · 17(智能体框架权衡,代理框架权衡):何时应选择LangGraph,而不是CrewAI、AutoGen或Agno。
