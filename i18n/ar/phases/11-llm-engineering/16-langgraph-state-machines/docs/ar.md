# 智能体状态机:图、节点与检查点(آلات الدولة الوكالة  الرسوم البيانية، العقد، نقاط التفتيش)

> 手写的 ReAct 循环是一个 `while True` سوف تكتب نفس الدورة إلى صورة واضحة بعد ذلك، يمكنك حفظ نقطة التفتيش (checkpoint)  وقف (中断)  وقف (分支)  التوجه إلى الحالة التاريخية.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 11 · 09（函数调用，Function Calling）、阶段 11 · 14（模型上下文协议，Model Context Protocol）
**Time:** 约 75 分钟

## مشكلة (المشكلة)

أنت على الخط جهاز ذكي يدعم وظيفة تعيينها. يعمل بشكل طبيعي ثلاث دورات، ثم تظهر مشكلة: ماكيل تجربة الوسائل العودة إلى 500، المستخدم في طريق المهمة تغيير رأيه، أو جهاز ذكي دون توقيع اصطناعي يوافق على قرار إعادة طلب.`while True:`循环没有子(Hook) ――أنت لا تستطيع أن تتوقف 无法回归,也不能开出分支来探索 إذا اختار النموذج أداة أخرى، كيف ستصبح ── بمجرد تسليم نطاق المظهر الفائق، يصبح الذكي مربعاً أسوداً يعرف فقط النجاح أو الفشل──

بعد ذلك، الخطوة التالية على صراحة: الذكاء هو الحالة المكونة من آلة الدولة ، بواسطة النظام المفاوضات الكلمات والخبرات التاريخية والإنتظار الأدوات التنفيذية والحركات التالية.

هذا المرجح المرجعي هو إنجاز LangGraph. انها ليست إطار الذكاء على مقارنة مع LangChain. لن تعطيك فقط وكيل تنفيذي لتسمح لك بمعالجة بقية المشاكل. انها رسم في الوقت الذي تعمل فيه الرسم البياني.

## مفهوم (المفهوم)

![LangGraph StateGraph：节点、边与检查点保存器](../assets/langgraph-stategraph.svg)

`StateGraph`包含三部分──

1. **状态（State）。**في الصورة الحركة من نوعية الكتب ((TypedDict أو Pydantic 模型)  كل قطعة تلقى حالة كاملة، عادت إلى جزء جديد؛ LongGraph استخدام كل قطعة من * المعدات المعدنية  Reducer) *合并更新── بحاجة إلى جمع قائمة استخدام `operator.add`,المعتمدة هي تغطية
2. **节点（Nodes）。**形如 `state -> partial_state`في Python 函数── كل نقطة هي خطوة مستقلة، على سبيل المثال调用模型执行工具生成摘要──
3. **边（Edges）。**节点之间的转移──静态边通到固定位置;条件边接收形如 `state -> next_node_name`                                                                                                                                                                                                                                                              

تحتاج إلى تدوين هذا الصورة.`thread_id`كل خطوة من التنفيذ ستستمر في التميز`(thread_id, checkpoint_id)`لمفتاحات التفتيش

### أربعة قوى خارقة)

**检查点保存（Checkpointing）。**كل مرة يتم تحويل النقطة إلى الحالة الجديدة، يتم كتابة الاحتفاظ، وتجربة استخدام الاحتفاظ، وإنتاج استخدام Postgres、Redis أو SQLite── استخدام نفس `thread_id`إعادة استخدام الصورة هي إعادة، الصورة من توقفها استمر

**中断（Interrupts）。**استخدام`interrupt_before=["human_review"]`标记节点,执行就会在该节点运行前停止──状态被持久化,API向用户返回等待批准──后续针对相同 `thread_id`من طلبات حمل`Command(resume=...)`, إستعادة تنفيذها

**流式传输（Streaming）。** `graph.stream(state, mode="updates")`في حالة زيادة في الحالة تظهر فور انتاجها.`mode="messages"`流式输出模型节点内的 LLM 词元──`mode="values"`产出完整快照──你来选择在UI展示哪些内容──

**时间旅行（Time-travel）。** `graph.get_state_history(thread_id)`返回完整检查点日志──将任意先前的 `checkpoint_id`إرسال`graph.invoke`، على أن يكون من هذا النقطة分叉. . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . .

### 归约器是关键(القلصون هم النقطة)

في معظم الحالات، فإن الاعتراف بالعمل الكافي، أي القيمة الجديدة تغطي القيمة القديمة.`operator.add`، إضافة الأخبار الجديدة بدلاً من البدولة.`messages`و أنت نسيت`Annotated[list, add_messages]`، كتابة ثانية على المجموعة  تغطية الأولى ، جعلك تفقد نصف المحتوى هذا الجولة  المجموعة هي التفاصيل الوحيدة في المكتبة التي تحتاج إلى فهمها بعمق ؛ التنظيم صحيح ، والباقي يمكن أن يتم جمعها 

### 四节点 ReAct 图(الرسم البياني ReAct في أربعة عقدات)

إنتاج ReAct  الذكاء يتكون من أربع نقاط وجانبين:

1. `agent`: حملة حالية خبر تاريخ调用 LLM,返回助手消息,其中可能包含 tool_calls。
2. `tools`: تنفيذ جميع المكالمات الأداة_المكالمات في آخر المشاركة،并将工具结果作为工具消息追加──
3. من`agent`إصدار الشروط: إذا كانت الأخبار الأخيرة تحتوي على tool_calls، فإن الطريق إلى `tools`, وإلا طريق `END`.
4. من`tools`عودتي`agent`-من الجانب

هذا هو. حوالي 40 行代码,你就能得到完整的 ReAct 循环:思考(思考) 动作(عمل) 观察(观察) 观察) 思考 → ......,并具备检查点保存、中断和流式传输能力──

### StateGraph 与 Send:扇出(StateGraph vs Send: fanout)

`Send(node_name, state)`让节点分派并行子图(Subgraph)  على سبيل المثال، الذكاء decide同时查询三个检索器(Retriever)  كل `Send`تم تشغيل نقطة الهدف في وقت واحد، وتخرجها من خلال حالة إلى الجهاز المرتبط.

### 子图(سورة فرعية)

يمكن أن تكون الرسمة بعد المعدل كقطعة أخرى من الرسمة. الرسمة الخارجية هي نقطة واحدة، الرسمة الداخلية تمتلك حالةها الخاصة ومراقبة نقطة.

```figure
l5-state-graph-ledger
```

## 动手构建(بنيها)

### 第 1 步: حالة وقطعة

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

`add_messages`هو جعل قائمة الرسائل تتراكم بدلا من تغطية المجموعة. نسيانها هي الأكثر شيوعا لنجراف الخطأ.

### 第2 步: استخدام线程运行 ((التي تشغلها بخيط)

```python
config = {"configurable": {"thread_id": "user-42"}}
for event in app.stream(
    {"messages": [HumanMessage("find the Anthropic headquarters address")]},
    config,
    stream_mode="updates",
):
    print(event)
```

كل تحديث هو واحد`{node_name: state_delta}`字典──前端可以将这些更新流式传输到UI,让用户看到智能体正在思考......调用搜索_web......获得结果......正在回答──

### 第 3 步: اضيف البشر في حلقاتها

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

状态、检查点和线程都会跨中断持久保留── باستثناء فترة التنفيذ، لا يوجد أي محتوى يبقى فقط في الذاكرة──

### 第 4 步:利用时间旅行调试 (سفر الزمن للتحليل)

```python
history = list(app.get_state_history(config))
for snapshot in history:
    print(snapshot.values["messages"][-1].content[:80], snapshot.config)

# Fork from a prior checkpoint
target = history[3].config  # three steps back
for event in app.stream(None, target, stream_mode="values"):
    pass  # replay from that point forward
```

传入 `None`كإدخال، سوف يتم إعادة إرسالها من نقطة فحص محددة؛ وإدخال قيمة، إذا تم إضافةها كإصدار جديد إلى حالة نقطة فحص قبل الاسترداد.

### 第5 步: استبدال للإنتاج

```python
from langgraph.checkpoint.postgres import PostgresSaver

with PostgresSaver.from_conn_string("postgresql://...") as checkpointer:
    checkpointer.setup()
    app = graph.compile(checkpointer=checkpointer)
```

已有SQLite、Redis 和 Postgres 实现──`MemorySaver`تستخدم للتجربة. كل ما يحتاج إلى إعادة تشغيل الاحتفاظ بالبيانات، يجب أن تستخدم الاحتفاظ الحقيقي.

## 技能(المهارة)

> أن تكون الذكاء على وشك أن يُبني`while True`الحلقة

استخدام LangGraph 前,花 60 秒完成设计:

1. **命名节点。**كل قرار مستقل أو حركة لها آثار جانبية هي نقطة واحدة، على سبيل المثال:  الذكية التفكير أداة تنفيذ المراجع الموافقة الإجابة  الناتج
2. **声明状态。**استخدام أدنى نوع من النصوص،并为每个列表字段配置归约器──不要把所有内容塞进`messages`؛将任务特有字段升级到顶层,例如工作中 `plan`.`budget`الحاسبات`retrieved_docs`列表:
3. **画出边。**ما عدا الخطوة التالية تعتمد على النموذج الإخراج، وإلا باستخدام الحدود静态.
4. **预先选择检查点保存器。**测试使用 `MemorySaver`لا يوجد جهاز حفظ لذلك لا تسليم، لأن هذا يعني عدم القدرة على الاسترداد، عدم القدرة على الانقطاع، عدم القدرة على السفر في الوقت نفسه.
5. **在工具执行前决定中断，而不是执行后。**ووضع الموافقة على جانب نقاط الضرر، حتى يتم إلغاءها قبل أن تسبب الضرر؛ ووضع الاختبار على جانب خارج النموذج، لرفض التخطئ على نطاق منخفض التكلفة.
6. **默认使用流式传输。**استخدام UI `mode="updates"`؛ نموذج النقطة داخل كلمة:`mode="messages"`؛ كامل النظام التطبيق خلال فترة التقييم `mode="values"`.

رفض تسليم بدون فحص نقطة حفظ LangGraph 智能体──رفض تسليم بعد وقوع الجانب العضوي*才中断的智能体──رفض تسليم غير مستخدم `add_messages`كـ " إعادة التأمين "`messages`字段。

## 练习(تمارين)

1. **简单。**استخدام أدوات الحاسب والبحث عن صفحات الإنترنت لتحقيق النقاط الأربعة المذكورة أعلاه ReAct 图──验证两轮对话 `list(app.get_state_history(config))`على الأقل عد إلى أربع نقاط فحص
2. **中等。**إضافة في`agent`之前运行的 `planner`节点,将结构化 `plan: list[str]`写入状态――让 `agent`علامة قد تم الانتهاء من خطة الخطوات. إذا تم استعادة نقطة التفتيش.`plan`丢失,即归约器配置错误,则让测试失败.
3. **困难。**构建监督者图,使用 `Send`في ثلاثة أطفال`researcher`.`writer`.`reviewer`بين الطرق. كل صورة لها حالة خاصة بها ومراقبة نقطة الاحتفاظ.`interrupt_before=["writer"]`، جعل الإنشاءات قادرة على الموافقة على البحث المختصر. تأكيد أن من قبل نقطة التفتيش للقيام بالرحلة الزمنية، فقط إعادة تشغيل الفرق.

## 关键术语(شروط مفتاح)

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

## 延伸阅读(تعالي القراءة)

- [LangGraph 文档（documentation）](https://langchain-ai.github.io/langgraph/):StateGraph、归约器、检查点保存器和中断权威参考──
- [LangGraph 概念：状态、归约器、检查点保存器（state, reducers, checkpointers）](https://langchain-ai.github.io/langgraph/concepts/low_level/): هذا المصل المباشر للموديل الذكري
- [LangGraph 持久化与检查点（Persistence and Checkpoints）](https://langchain-ai.github.io/langgraph/concepts/persistence/):Postgres、SQLite、Redis 存储、检查点命名空间和线程 ID التفاصيل
- [LangGraph 人类在环（Human-in-the-loop）](https://langchain-ai.github.io/langgraph/concepts/human_in_the_loop/):`interrupt_before`.`interrupt_after`.`Command(resume=...)`ووضع المقالة
- [Yao 等，《ReAct：协同语言模型中的推理与行动》（ReAct: Synergizing Reasoning and Acting in Language Models，ICLR 2023）](https://arxiv.org/abs/2210.03629): كل لنجراف  الذكاء الهيكل النموذجية لتحقيقها؛ قراءتها لفهم أساس التفكير المسار.
- [Anthropic：构建有效智能体（Building effective agents，2024 年 12 月）](https://www.anthropic.com/research/building-effective-agents): متى تُفضل اختيار السلاسل، المُتوجّهات، المُعدّات والعاملين، المُقيّرات والمُحَسّنات، والهيكلات الإلكترونية
- 阶段 11 · 09(函数调用,Function Calling): كل LangGraph 智能体节点复用工具调用原语。
- 阶段 11 · 14(模型上下文协议,Model Context Protocol): من خلال MCP 适配器接入 LangGraph `ToolNode`أدوات خارجية
- 阶段 11 · 17(智能体框架权衡,وكلاء إطار التداولات):何时应选择 LangGraph,而不是 CrewAI、AutoGen أو Agno。
