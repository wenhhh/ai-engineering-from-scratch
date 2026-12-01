# 智能体状态机:图、节点与检查点(एजेंट स्टेट मशीन  ग्राफ, नोड्स, चेकपॉइंट)

>  手写的 ReAct 循环 एक `while True`🏻 एक ही चक्र को स्पष्ट रूप से चित्रित करने के बाद, आप चेकपॉइंट (Checkpoint) 中断 (Interrupt) 分支 (Interrupt)  से वापस ऐतिहासिक स्थिति में लौट आएंगे

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 11 · 09（函数调用，Function Calling）、阶段 11 · 14（模型上下文协议，Model Context Protocol）
**Time:** 约 75 分钟

## 问题(प्रश्न)

आप एक समर्थन फ़ंक्शन调用智能体―― इसे सामान्य रूप से तीन राउंड चलाने के लिए, फिर समस्या उत्पन्न होती हैः मॉडल प्रयास के उपकरण 500 वापस, उपयोगकर्ता कार्य के दौरान विचार बदलता है, या एक बुद्धिमान शरीर बिना कृत्रिम हस्ताक्षर के अनुमोदन के आदेश वापसी के लिए निर्णय लेता है――`while True:`循环没有子(Hook) ――你不能暂停,不能回归,也不能开出分支来探索 यदि मॉडल किसी अन्य उपकरण को चुनता है तो क्या होगा── एक बार जब सुपर-एजेंट शो का दायरा वितरित हो जाता है, तो बुद्धिमान शरीर एक ब्लैक बॉक्स बन जाता है जो केवल सफलता या विफलता को जानता है──

इस बिंदु के बाद, अगला कदम बहुत स्पष्ट हैः बुद्धिमान शरीर वास्तव में राज्य मशीन है, सिस्टम संकेत शब्द, समाचार इतिहास, निष्पादन उपकरण, और निम्न क्रियाओं का गठन।

यह सार का संदर्भ लांगग्राफ है। यह लैंगचेन के अर्थ में एक बुद्धिमान शरीर ढांचा नहीं है, यह आपको केवल एक एजेंट निष्पादक प्रदान नहीं करेगा ताकि आप शेष समस्याओं को स्वयं संभाल सकें। यह एक आरेख है।

## 概念(कन्सेप्ट)

![LangGraph StateGraph：节点、边与检查点保存器](../assets/langgraph-stategraph.svg)

`StateGraph`包含三部分──

1. **状态（State）。**図中流動的类型化字典 (TypedDict या Pydantic 模型) ⋅ प्रत्येक खंड पूर्ण स्थिति प्राप्त करता है, वापस भाग अपडेट करता है; LongGraph उपयोग प्रत्येक खंड का*归约器 (Reducer) *合并更新── आवश्यकता संचित की सूची उपयोग ⋅`operator.add`,默认行为则是覆盖──
2. **节点（Nodes）。**形如 `state -> partial_state`Python के  फ़ंक्शन── प्रत्येक खंड एक स्वतंत्र चरण है, उदाहरण के लिए 调用模型执行工具生成摘要──
3. **边（Edges）。**节点之间的转移──静态边通到固定位置; 条件边接收形如`state -> next_node_name`                                                                                                                                                                                                                                                              

आप को यह चित्र संकलित करने की आवश्यकता है।`thread_id` निष्पादन के प्रत्येक चरण को एक के रूप में स्थायी रूप से किया जाएगा `(thread_id, checkpoint_id)`मुख्य जाँच बिंदु

### चार कोर क्षमताएं

**检查点保存（Checkpointing）。**प्रत्येक node को स्थानांतरित किया जाता है, प्रत्येक node को नए स्टेटस में लिखा जाता है, परीक्षण किया जाता है, मेमोरी का उपयोग किया जाता है, पोस्टग्रेस, रेडिस या SQLite का उपयोग किया जाता है।`thread_id`पुनः प्रयोग किया जा सकता है, फिर से रोक से जारी है।

**中断（Interrupts）。**उपयोग `interrupt_before=["human_review"]`标记节点,执行就会在该节点运行前停止――状态被持久化,API向用户返回等待批准──后续针对相同`thread_id`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `Command(resume=...)`, जिसे पुनः निष्पादन किया जा सकता है।

**流式传输（Streaming）。** `graph.stream(state, mode="updates")`स्थिति वृद्धि के उद्भव पर तुरंत उत्पन्न होते हैं।`mode="messages"`流式输出模型节点内 LLM 词元──`mode="values"`产出完整快照──你来选择在 UI中展示什么内容──

**时间旅行（Time-travel）。** `graph.get_state_history(thread_id)`返回完整检查点日志──将任意先前的 `checkpoint_id`传给 `graph.invoke`, इस बिंदु से अलग-अलग भागों में से एक है। यह परीक्षण के लिए उपयुक्त है, उदाहरण के लिए, यदि मॉडल परिवर्तन चयन उपकरण बी होगा, तो यह भी पुनः उत्पादन का अनुगमन करने के लिए उपयुक्त है।

### 归约器是关键(Reducers बिंदु है)

प्रत्येक राज्य के लिए एक विशिष्ट श्रेणी है। अधिकांश मामलों में, एक नया मूल्य पुराने मूल्य को कवर करने के लिए पर्याप्त है।`operator.add`, नए समाचार को बदलते हुए जोड़ें।`messages`, और तुम भूल गए .`Annotated[list, add_messages]`, दूसरी बार लिखने पर चर्चा कवर पहली बार, आप इस दौर की सामग्री का आधा खो देते हैं।

### 四节点 ReAct 图(चार नोड्स में ReAct ग्राफ)

एक उत्पादन ReAct 智能体 में चार नोड्स और दो किनारों से मिलकर बनता हैः

1. `agent`:携带当前消息历史调用 LLM,返回助手消息, जिनमें उपकरण_कॉल शामिल हो सकता है
2. `tools`: अंतिम सहायक संदेश में सभी उपकरण_कॉल निष्पादित करें,并将工具结果作为工具消息追加──
3. से `agent`बाहर निकलने की स्थितिः यदि अंतिम संदेश में टूल_कॉल शामिल हैं, तो मार्ग से `tools`,否则路由至 `END`
4. से `tools` लौटें `agent`                                                                                                                                                                                                                                                              

यही है। लगभग 40 行代码, आप पूर्ण ReAct 循环 प्राप्त कर सकते हैं: सोचें, सोचें, क्रिया करें, निरीक्षण करें, ध्यान दें, विचार करें, ध्यान दें, ध्यान दें, ध्यान दें, ध्यान दें, ध्यान दें, ध्यान दें, ध्यान दें, ध्यान दें, ध्यान दें, ध्यान दें, ध्यान दें, ध्यान दें, ध्यान दें, ध्यान दें, ध्यान दें, ध्यान दें, ध्यान दें, ध्यान दें, ध्यान दें, ध्यान दें, ध्यान दें, ध्यान दें, ध्यान दें, ध्यान दें, ध्यान दें, ध्यान दें, ध्यान दें, ध्यान दें, ध्यान दें, ध्यान दें, ध्यान दें, ध्यान दें, ध्यान दें, ध्यान दें, ध्यान दें, ध्यान दें, ध्यान दें, ध्यान दें, ध्यान दें, ध्यान दें, ध्यान दें, ध्यान दें, ध्यान दें, ध्यान दें, ध्यान दें, ध्यान दें, ध्यान दें, ध्यान दें, ध्यान दें, ध्यान दें, ध्यान दें, ध्यान दें, ध्यान दें, ध्यान दें, ध्यान दें, ध्यान दें, ध्यान दें, ध्यान दें, ध्यान दें, ध्यान दें, ध्यान दें, ध्यान दें, ध्यान दें, ध्यान दें, और ध्यान दें।

### StateGraph 与 Send:扇出(StateGraph vs Send: fanout)

`Send(node_name, state)`让节点分派并行子图 (उदाहरण के लिए,智能体决定同时查询三个检索器 (Retriever) ⋅ प्रत्येक ⋅`Send`                                                                                                                                                                                                                                                              

### 子图(उपग्राफ)

编译后图可以作为另一张图的节点──外层图是一个节点,内层图则拥有自己的状态和检查点──团队可根据此构建监督者与工作者 (监督者-工作者)

```figure
l5-state-graph-ledger
```

## 动手构建(इसे बनाएं)

### 第 1 步: स्टेटस एवं नोड्स)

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

`add_messages`यह संदेश सूची को एकजुट करने के बजाय कवर करने के लिए एक अभिलेख है। भूल जाओ यह सबसे आम LangGraph त्रुटि है।

### 第 2 步:使用线程运行(एक धागे के साथ चलाएं)

```python
config = {"configurable": {"thread_id": "user-42"}}
for event in app.stream(
    {"messages": [HumanMessage("find the Anthropic headquarters address")]},
    config,
    stream_mode="updates",
):
    print(event)
```

हर बार एक अपडेट होता है`{node_name: state_delta}`字典──前端 इन अपडेट को यूआई में ट्रांसफर कर सकते हैं, ताकि उपयोगकर्ता देख सकें कि 智能体正在思考......调用搜索_web......获得结果......正在回答──

### 第 3 步:添加人类在环中断 (अन्य मानव-सिंगल में-अवरोध जोड़ें)

标记一个节点,使执行在该节点运行前暂停──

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

状态、检查点和线程都会跨中断持久保留── निष्पादन के दौरान छोड़कर, कोई भी सामग्री केवल内存 में बनी रहती है──

### 第 4 步:利用时间旅行调试 (डिबगिंग के लिए समय यात्रा)

```python
history = list(app.get_state_history(config))
for snapshot in history:
    print(snapshot.values["messages"][-1].content[:80], snapshot.config)

# Fork from a prior checkpoint
target = history[3].config  # three steps back
for event in app.stream(None, target, stream_mode="values"):
    pass  # replay from that point forward
```

传入 `None` इनपुट के रूप में, निर्दिष्ट चेकपॉइंट से पुनःस्थापित किया जाएगा; एक मान में प्रवेश किया जाएगा, तो पुनर्प्राप्ति से पहले इसे अद्यतन के रूप में उस चेकपॉइंट की स्थिति में जोड़ा जाएगा इस प्रकार हम असफल हुए स्मार्टफ़ोन को पुनःस्थापित कर सकते हैं, और वार्तालाप के पूरे भाग को पुनः चलाने की आवश्यकता नहीं है

### 第 5 步: उत्पादन के लिए चेक पॉइंट सेवरिंग मशीन को प्रतिस्थापित करना)

```python
from langgraph.checkpoint.postgres import PostgresSaver

with PostgresSaver.from_conn_string("postgresql://...") as checkpointer:
    checkpointer.setup()
    app = graph.compile(checkpointer=checkpointer)
```

已有SQLite、Redis 和 Postgres 实现──`MemorySaver`परीक्षण हेतु प्रयोग किया जाता है। यदि किसी को डेटा संग्रहण को पुनः आरंभ करने की आवश्यकता हो तो वास्तविक भंडारण का उपयोग किया जाना चाहिए।

## 技能( कौशल)

>                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              `while True`循环──

LangGraph का प्रयोग करें

1. **命名节点。**प्रत्येक स्वतंत्र निर्णय या दुष्प्रभाव वाली क्रिया एक ही बिंदु है, उदाहरण के लिए,  बुद्धिमान विचार  उपकरण निष्पादन  समीक्षक अनुमोदन  प्रतिक्रिया प्रवाह  आउटपुट । यदि भी सूची नहीं निकलती है, तो यह स्पष्ट करता है कि कार्य अभी तक बुद्धिजीवी के लिए उपयुक्त रूप में व्यवस्थित नहीं किया गया है।
2. **声明状态。**प्रयोग न्यूनतम TypedDict,并为每个列表字段配置归约器──不要把所有的内容塞进 `messages`                                                                                                                                                                                                                                                              `plan``budget`计计器`retrieved_docs`列表──
3. **画出边。**इसके अलावा अगले चरण मॉडल आउटपुट पर निर्भर करता है, अन्यथा स्थैतिक किनारे का उपयोग करना है। प्रत्येक स्थिति किनारे के लिए एक नामित शाखा वाला मार्ग फ़ंक्शन की आवश्यकता होती है।
4. **预先选择检查点保存器。**测试使用 `MemorySaver`, अन्य परिदृश्य Postgres、Redis अथवा SQLite  का उपयोग करते हैं। कोई सहेजने वाला यंत्र नहीं है, इसलिए इसे वितरित न करें, क्योंकि इसका मतलब है कि यह पुनः प्राप्ति करने में असमर्थ है।
5. **在工具执行前决定中断，而不是执行后。**अनुमोदन को नुकसान से पहले समाप्त करने के लिए दुष्प्रभाव वाले बिंदुओं के किनारे पर रखा जाएगा; परीक्षण को कम लागत पर गलत उपयोग से इनकार करने के लिए मॉडल के बाहरी किनारे पर रखा जाएगा।
6. **默认使用流式传输。**UI उपयोग `mode="updates"`;模型节点内词元级流式输出使用 `mode="messages"`; मूल्यांकन के दौरान पूर्ण शीघ्र उपयोग `mode="values"`

拒绝交付没有检查点保存器的 LangGraph 智能体──拒绝交付后后*才中断的智能体──拒绝交付未使用`add_messages`作为归约器的 `messages`字段──

## 练习(अनुশীলन)

1. **简单。**उपयोग करें गणना यंत्र औऱ वेब पेज खोज यंत्र उपरोक्त चार तत्वों को प्राप्त करने के लिए ReAct 图── सत्यापन दो दौर के वार्तालाप का `list(app.get_state_history(config))`कम से कम चार जाँच बिंदुओं पर वापस लौटें।
2. **中等。**添加在 `agent`之前运行的 `planner`节点,将结构化 `plan: list[str]`写入状态――让 `agent`标记已完成的计划步骤── यदि चेक पॉइंट पुनः प्राप्ति के बाद `plan`丢失,即归约器配置错误,则让测试失败──
3. **困难。**构建监督者图,使用 `Send`तीनों में से एक में`researcher``writer``reviewer`) के बीच मार्गों── प्रत्येक चित्र में अपनी स्थिति और जाँच बिंदु भंडारणकर्ता──`interrupt_before=["writer"]`,कृत्रिम रूप से अनुमोदित करने में सक्षम करें अध्ययन विवरण.

## 关键术语(की शर्तें)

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

## 延伸阅读( आगे पढ़ना)

- [LangGraph 文档（documentation）](https://langchain-ai.github.io/langgraph/):StateGraph、归约器、检查点保存器和中断的权威参考──
- [LangGraph 概念：状态、归约器、检查点保存器（state, reducers, checkpointers）](https://langchain-ai.github.io/langgraph/concepts/low_level/): इस वर्ग में प्रयोग बुद्धि मॉडल का प्रत्यक्ष स्रोत
- [LangGraph 持久化与检查点（Persistence and Checkpoints）](https://langchain-ai.github.io/langgraph/concepts/persistence/): पोस्टग्रेस,SQLite,Redis, भंडारण, चेकपॉइंट नेमस्पेस और लाइन ID का विवरण विवरण
- [LangGraph 人类在环（Human-in-the-loop）](https://langchain-ai.github.io/langgraph/concepts/human_in_the_loop/):`interrupt_before``interrupt_after``Command(resume=...)`और संपादकीय स्थिति मोड
- [Yao 等，《ReAct：协同语言模型中的推理与行动》（ReAct: Synergizing Reasoning and Acting in Language Models，ICLR 2023）](https://arxiv.org/abs/2210.03629): प्रत्येक लैंगग्राफ 智能体实现的模式; इसे पढ़ने के लिए विचार के आधार पर ट्रैक करें
- [Anthropic：构建有效智能体（Building effective agents，2024 年 12 月）](https://www.anthropic.com/research/building-effective-agents): किस समय प्राथमिकता के साथ श्रृंखलाएँ, मार्गदर्शक, संगठक और कार्यकर्ता, मूल्यांकनकर्ता और अनुकूलक आदि संरचनाएँ चुनें
- 阶段 11 · 09(函数调用,Function Calling): प्रत्येक LangGraph 智能体节点复用工具调用原语──
- 阶段 11 · 14(模型上下文协议,Model Context Protocol): एमसीपी के माध्यम से 适配器接入 LangGraph `ToolNode`                                                                                                                                                                                                                                                              
- 阶段 11 · 17(智能体框架权衡,एजेंट फ्रेमवर्क ट्रेडऑफ्स):何时应选择LangGraph,而不是CrewAI、AutoGen或Agno。
