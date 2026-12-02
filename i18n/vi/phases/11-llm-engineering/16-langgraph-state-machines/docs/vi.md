# 智能体状态机:图、节点与检查点(Công ty Nhà nước Máy  Hình, nút, Điểm kiểm soát)

> 手写的 ReAct 循环 là một vòng lặp`while True` sẽ viết cùng một vòng lặp thành biểu tượng sau, bạn就能保存检查点 (checkpoint) 中断 (中断) 分支 (interrupt) 分支,并回归历史状态 (历史状态) 智能体没有改变,改变的是周围的运行框架 (运行框架) 运用 (运用) 

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 11 · 09（函数调用，Function Calling）、阶段 11 · 14（模型上下文协议，Model Context Protocol）
**Time:** 约 75 分钟

## 问题(Vấn đề)

Bạn lên mạng một hệ thống thông minh sử dụng chức năng điều khiển. Nó hoạt động bình thường trong ba vòng, sau đó xuất hiện một vấn đề: mô hình thử nghiệm của công cụ trở lại 500, người dùng thay đổi ý tưởng trong nhiệm vụ, hoặc hệ thống thông minh không được phê duyệt bởi chữ ký nhân tạo quyết định trả lại đơn đặt hàng.`while True:`循环没有子(Hook) ――你无法暂停,无法回归,也无法开出分支来探索 如果模型选择另一个工具,它会怎样── 一旦超出现象范围交付,智能体就变成一个只能知道成功或失败的黑盒──

Xem rõ, bước tiếp theo là rất rõ ràng: Smart Body đã là trạng thái của máy (State Machine), bởi hệ thống提示词、消息历史、待执行工具调用和下一动作组成.将状态机显式化:为模型思考工具执行人工批准设置节点, dùng边表示它们之间的条件转移.图一旦显式化,运行框架就自然获得四种能力:检查点保存(在步骤之间保存状态) 中止暂停等等人工处理) 流传式传输(流传输,输输词元和中间事件),以及时间旅行(Time-travel,回到前前并尝试状态不同分支) ⋅

Việc thực hiện của khái niệm trừu tượng này là LangGraph. Nó không phải là một khuôn khổ của một cơ thể thông minh trong nghĩa LangChain, sẽ không chỉ cung cấp cho bạn một AgentExecutor để bạn tự xử lý các vấn đề còn lại. Nó là một biểu đồ trong quá trình chạy, sẽ trạng thái, kéo dài, và gián đoạn như một khả năng.

## 概念(The Concept)

![LangGraph StateGraph：节点、边与检查点保存器](../assets/langgraph-stategraph.svg)

`StateGraph`包含三部分──

1. **状态（State）。**Trong hình ảnh trong chuyển động của kiểu hóa字典 (TypedDict hoặc Pydantic 模型) ⋅ mỗi节点 nhận được trạng thái hoàn chỉnh, quay lại phần更新; LongGraph sử dụng từng phần của các *归约器 (Reducer) *合并更新。 cần tích lũy danh sách sử dụng ⋅`operator.add`,默认行为则是覆盖.
2. **节点（Nodes）。**形如 `state -> partial_state`Phụng Python  hàm. Mỗi node là một bước độc lập, ví dụ:
3. **边（Edges）。**节点之间的转移──静态边通向固定位置;条件边接收形如 `state -> next_node_name`Trong khi đó, các bộ định tuyến có thể được sử dụng để tạo ra các mô hình.

Bạn cần phải biên tập bức tranh này. Bạn cần phải biên tập các vật thể có thể vận hành.`thread_id` Mỗi bước thực hiện sẽ được kéo dài thành một`(thread_id, checkpoint_id)`Vì điểm kiểm tra quan trọng.

### 四项核心能力 (Những siêu cường)

**检查点保存（Checkpointing）。**Mỗi lần chuyển động các node đều sẽ viết vào kho lưu trữ, test sử dụng内存, sản xuất sử dụng Postgres、Redis hoặc SQLite。 sử dụng tương tự `thread_id`Tái thiết kế có thể phục hồi, tiếp tục từ thời gian tạm dừng.

**中断（Interrupts）。**用 `interrupt_before=["human_review"]`标记节点,执行就会在该节点运行前停止――状态被持久化,API向用户返回等批准──后续针对相同`thread_id`                                                                                                                                                                                                                                                              `Command(resume=...)`, có thể được thực hiện lại.

**流式传输（Streaming）。** `graph.stream(state, mode="updates")`Trong tình trạng tăng lên xuất hiện ngay lập tức xuất hiện chúng.`mode="messages"`LLM 流式输出模型节点内的词元──`mode="values"`产出完整快照──你来选择在 UI中展示哪些内容──

**时间旅行（Time-travel）。** `graph.get_state_history(thread_id)`返回完整检查点日志──将任意先前的 `checkpoint_id`Chuyện này`graph.invoke`,就能从该点分叉. 这适合调试,例如如果模型改选工具 B 会怎样,也适合重放生产追踪的回归测试 (REGRITION TEST)

### 归约器是关键(Từ việc giảm là điểm)

Mỗi trạng thái có một phần của nó. Trong hầu hết các trường hợp, các hành vi giả định là đủ, tức là giá trị mới phủ lên giá trị cũ.`operator.add`, làm cho thông tin mới thêm thay vì thay thế.`messages`, và anh quên rồi`Annotated[list, add_messages]`, lần thứ hai viết trên cuộc họp  bao gồm lần đầu tiên, để bạn mất đi một nửa nội dung của vòng này                                                                                                                                                                                                                                                  

### 四节点 ReAct 图(Tình đồ ReAct trong bốn nút)

Một sản xuất ReAct 智能体 gồm bốn nút và hai bên:

1. `agent`Đánh lại thư trợ giúp, trong đó có thể bao gồm tool_calls。
2. `tools`: thực hiện tất cả các tool_call trong cuối cùng một assistant消息,并将 tool result作为工具消息追加──
3. Từ `agent`                                                                                                                                                                                                                                                              `tools`,否则路由至`END`
4. Từ `tools` quay lại `agent`                                                                                                                                                                                                                                                              

Chính vì vậy, bạn có thể có được một vòng lặp ReAct hoàn chỉnh: suy nghĩ, suy nghĩ, hành động, quan sát, quan sát, suy nghĩ, và có khả năng truyền tải.

### StateGraph 与 Send:扇出(StateGraph vs Send: fanout)

`Send(node_name, state)`让节点分派并行子图 (Subgraph) ⋅ Ví dụ,智能体决定同时查询三个检索器 (Retriever) ⋅ mỗi ⋅`Send`Đài khởi động các mục tiêu của các nút một lần và thực hiện, các sản phẩm của chúng được chuyển qua trạng thái của các thiết bị.

### 子图(Subgraphs)

编译后图可以作为另一张图的节点──外层图是一个节点,内层图则拥有自己的状态和检查点──团队可根据此构建监督者与工作者 (Supervisor-worker) 智能体:监督者图将用户意图路由至应对领域的工作者图──

```figure
l5-state-graph-ledger
```

## 动手构建(Xây dựng nó)

### 第 1 步: trạng thái与节点 ( trạng thái và nút)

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

`add_messages`Đó là để các danh sách tin được tích lũy thay vì là một thiết bị kết nối bao phủ.

### 第 2 步: sử dụng线程运行( chạy với một sợi dây)

```python
config = {"configurable": {"thread_id": "user-42"}}
for event in app.stream(
    {"messages": [HumanMessage("find the Anthropic headquarters address")]},
    config,
    stream_mode="updates",
):
    print(event)
```

Mỗi lần cập nhật đều là một .`{node_name: state_delta}`字典──前端可以将这些更新流式传输到 UI,让用户看到智能体正在思考......调用搜索_web......获得结果......正在回答──

### 第 3 步:添加人类在环中断 (Tổ thêm một sự gián đoạn của con người trong vòng)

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

状态、检查点和线程都会跨中断持久保留── ngoại trừ thời gian thực hiện, không có nội dung chỉ tồn tại trong内存──

### 第 4 步:利用时间旅行调试 (tạm dịch: sử dụng thời gian đi du lịch để cố định lỗi)

```python
history = list(app.get_state_history(config))
for snapshot in history:
    print(snapshot.values["messages"][-1].content[:80], snapshot.config)

# Fork from a prior checkpoint
target = history[3].config  # three steps back
for event in app.stream(None, target, stream_mode="values"):
    pass  # replay from that point forward
```

传入 `None`Như là nhập, sẽ từ một điểm kiểm tra được xác định để tái đặt; như là nhập vào một giá trị, thì trước khi phục hồi sẽ được thêm vào trạng thái của điểm kiểm tra đó như là cập nhật.

### 第 5 步: thay thế cho sản xuất kiểm tra điểm lưu trữ (checkpoint storage)

```python
from langgraph.checkpoint.postgres import PostgresSaver

with PostgresSaver.from_conn_string("postgresql://...") as checkpointer:
    checkpointer.setup()
    app = graph.compile(checkpointer=checkpointer)
```

已有SQLite、Redis 和 Postgres 实现──`MemorySaver`Sử dụng để kiểm tra. Bất cứ khi nào cần phải khởi động lại lưu trữ dữ liệu, bạn cũng nên sử dụng lưu trữ thực sự.

## 技能(The Skill)

> Để xây dựng một cơ thể thông minh, thay vì`while True`Chuyện này

Sử dụng LangGraph 前,花 60 秒完成设计:

1. **命名节点。**Mỗi quyết định độc lập hoặc động tác có tác dụng phụ là một nút, ví dụ:
2. **声明状态。**Sử dụng TypeDict tối thiểu,并为每个列表字段配置归约器──不要把所有内容塞进`messages`;将任务特有字段升级至顶层, ví dụ trong công việc`plan``budget`计计器`retrieved_docs`列表:
3. **画出边。**Trừ khi bước tiếp theo phụ thuộc vào mô hình xuất, nếu không sử dụng tĩnh边.
4. **预先选择检查点保存器。**测试使用 `MemorySaver`, các trường hợp khác sử dụng Postgres、Redis hoặc SQLite── không có bộ lưu trữ, vì điều này có nghĩa là không thể phục hồi, không thể gián đoạn, không thể thời gian đi lại──
5. **在工具执行前决定中断，而不是执行后。**Việc phê duyệt sẽ được đặt vào bên cạnh các nút có tác dụng phụ, để loại bỏ trước khi gây thiệt hại; sẽ được đặt trên bên ngoài mô hình, để giảm chi phí từ chối sử dụng sai lầm.
6. **默认使用流式传输。**UI `mode="updates"`;模型节点内词元级流式输出使用 `mode="messages"`; evaluation period                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          `mode="values"`

拒绝交付没有检查点保存器的 LangGraph 智能体──拒绝交付后副作用发生*才中断的智能体──拒绝交付未使用`add_messages`作为归约器的 `messages`字段。

## 练习(Các bài tập)

1. **简单。**Sử dụng công cụ tính toán và công cụ tìm kiếm trang web để thực hiện các 4 điểm trên ReAct 图──验证两轮对话的 `list(app.get_state_history(config))`Ít nhất quay lại 4 điểm kiểm tra.
2. **中等。**添加在 `agent`之前运行的 `planner`节点, sẽ được cấu trúc hóa `plan: list[str]`写入状态――让 `agent`标记已完成计划步骤── nếu kiểm tra điểm phục hồi `plan`丢失,即归约器配置错误,则让测试失败.
3. **困难。**构建监督者图,使用 `Send`Trong ba con`researcher``writer``reviewer`(Bằng đường, mỗi bức tranh có trạng thái và kiểm tra điểm lưu trữ của riêng mình.`interrupt_before=["writer"]`, để nhân tạo có thể phê duyệt nghiên cứu简报.

## 关键术语(Key Terms)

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

## 延伸阅读(Vì tiếp tục đọc)

- [LangGraph 文档（documentation）](https://langchain-ai.github.io/langgraph/)StateGraph、归约器、检查点保存器和中断权威参考──
- [LangGraph 概念：状态、归约器、检查点保存器（state, reducers, checkpointers）](https://langchain-ai.github.io/langgraph/concepts/low_level/): 本课所用心智模型的直接来源:
- [LangGraph 持久化与检查点（Persistence and Checkpoints）](https://langchain-ai.github.io/langgraph/concepts/persistence/):Postgres、SQLite、Redis 存储、检查点命名空间和线程 ID 的详细说明──
- [LangGraph 人类在环（Human-in-the-loop）](https://langchain-ai.github.io/langgraph/concepts/human_in_the_loop/)- Có thể là:`interrupt_before``interrupt_after``Command(resume=...)`Và biên tập trạng thái
- [Yao 等，《ReAct：协同语言模型中的推理与行动》（ReAct: Synergizing Reasoning and Acting in Language Models，ICLR 2023）](https://arxiv.org/abs/2210.03629): Mỗi LangGraph 智能体实现的模式; đọc nó để hiểu được cơ sở của các quỹ đạo suy luận.
- [Anthropic：构建有效智能体（Building effective agents，2024 年 12 月）](https://www.anthropic.com/research/building-effective-agents)Khi nào ưu tiên chọn chuỗi, bộ dẫn đường, bộ sắp xếp và người làm việc, bộ đánh giá và bộ tối ưu hóa, cấu trúc hình,...
- 阶段 11 · 09(函数调用,Function Calling): mỗi LangGraph 智能体节点复用工具调用原语。
- 阶段 11 · 14(模型上下文协议,Model Context Protocol): thông qua MCP 适配器接入 LangGraph `ToolNode`                                                                                                                                                                                                                                                              
- 阶段 11 · 17(智能体框架权衡,Công cụ framework tradeoffs):何时应选择 LangGraph, thay vì CrewAI、AutoGen或 Agno。
