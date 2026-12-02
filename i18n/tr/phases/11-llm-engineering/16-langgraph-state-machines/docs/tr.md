# 智能体状态机:图、节点与检查点(Agent Devlet Makineleri  Grafikler, düğümler, kontrol noktaları)

> Handwriting ReAct  döngüsü bir `while True`△ Aynı döngüyü açık bir tabloya yazmak, △ kontrol noktasını kaydetmek, △ kesintisi, △ kesintisi, △ geri dönmek, △ tarihi durumuna geri dönmek.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 11 · 09（函数调用，Function Calling）、阶段 11 · 14（模型上下文协议，Model Context Protocol）
**Time:** 约 75 分钟

## 问题(Problem)

Bu durumda, bir akıllı cihazın normal çalışması için üç sıra kullanılır ve bir sorun ortaya çıkar: model deneme aracı 500'e geri döner, kullanıcı görev sırasında fikrini değiştirir veya bir akıllı cihazın imzasız onaylanması için bir sipariş geri ödeme kararını verir.`while True:`循环没有子(Hook) ・・・You cannot pause, cannot return, nor can open a branch to explore  If the model chooses another tool ── Once the super-appearance range is delivered, the intelligent body becomes a black box that can only know success or failure──

Bu noktayı netleştirdikten sonra, bir sonraki adım çok netleşmiş olur: Zeki vücut aslında durum makinesiydi. Bu durum makinesi, sistem önerisi, haber tarihi, yürütme araçları, uygulama ve sonraki hareketi oluşturur. Bu durum makinesi, bir kenara geçerek, bunların arasındaki koşulları ifade eder.

Bu soyut referans gerçekleştirilmesi LangGraph değildir. LangChain anlamında bir akıllı beden çerçevesidir. Bu sadece bir Ajan Eksekucümanı sağlamaz. Geri kalan sorunları kendin halledebilirsin.

## 概念(Konsep)

![LangGraph StateGraph：节点、边与检查点保存器](../assets/langgraph-stategraph.svg)

`StateGraph`包含三部分──

1. **状态（State）。**Çizgi:TypedDict veya Pydantic 模型) ⋅ her bölüm tam durumunu alır, geri döner bölümünü yenilir; LongGraph kullanır`operator.add`,默认行为则是覆盖──
2. **节点（Nodes）。**形如 `state -> partial_state`Python'un  işlevi. Her bir noktası bağımsız bir adımdır. Örneğin, 调用模型执行工具生成摘要──
3. **边（Edges）。**节点之间转移──静态边通通到固定位置;条件边接收形如 `state -> next_node_name`Ruter, modelye göre seçimi çıkartmak için bir yol seçer.

Bu tabloyu düzenlemek gerekir. Topolojiyi düzenlemek için bir kontrol noktası koruma cihazı kullanmak gerekir.`thread_id`❖ Yapacak her adım, bir süreliğine devam edecek.`(thread_id, checkpoint_id)`Bu önemli bir kontrol noktası.

### Dört süper güç.

**检查点保存（Checkpointing）。**Her node transferüde yeni durum yazılır depo, test kullanılır内存, üretilir Postgres、Redis veya SQLite¬ kullanılır aynı `thread_id`Yeniden kullanılabilir, durdurulandan sonra devam eder.

**中断（Interrupts）。**Kullan .`interrupt_before=["human_review"]`标记节点,执行就会在该节点运行前停止――状态被持久化,API向用户返回等待批准──后续针对相同`thread_id`Çekmek istedikleri`Command(resume=...)`, hemen geri yüklenebilir.

**流式传输（Streaming）。** `graph.stream(state, mode="updates")`Bu durumlar, artışla ortaya çıktığında hemen ortaya çıkıyor.`mode="messages"`流式输出模型节点内 LLM 词元──`mode="values"`产出完整快照──你来选择在 UI 中展示什么内容──

**时间旅行（Time-travel）。** `graph.get_state_history(thread_id)`返回完整检查点日志──将任意先前的 `checkpoint_id`- Söyledikleri .`graph.invoke`Bu, düzenlemeye uygun, örneğin, eğer model değiştirilmiş seçim aracı B nasıl olacak, aynı zamanda geri dönüş testini yeniden başlatmak için de uygundur.

### 归约器是关键(Kürtücüler önemli)

Her durum bölümünde bir kısım vardır. Çoğu durumda, yeni değer eski değerleri kapsar.`operator.add`Yeni haberleri değiştirmek yerine eklemek için.`messages`Sen unutmuşsun .`Annotated[list, add_messages]`İlk defa, bu sırada yazılanların yarısını kaybetmenizi sağlayan bir yazılımdır.

### 四节点 ReAct 图(ReAct grafikü dört düğümde)

Bir üretim ReAct 智能体 dört nokta ve iki kenardan oluşur:

1. `agent`Bu bilgi, bir araç çağrısı içerir.
2. `tools`: executing all tool_calls in the last assistant message,并将工具结果作为工具消息追加──
3. - Evet .`agent`Çıkış koşulları: Eğer son mesaj araç çağrıları içerirse, yol yoluyla `tools`,否则路由至`END`- Evet.
4. - Evet .`tools`Geri dön .`agent`Bu durumun sonu.

İşte bunlar. Yaklaşık 40 行代码,你就能得到完整的 ReAct 循环:思考(Think)→动作(Action)→ 观察(Observation)→ 思考 → ......,并具备检查点保存、中断和流式传输能力──

### StateGraph 与 Gönder:扇出(StateGraph vs Gönder: fanout)

`Send(node_name, state)`让节点分派并行子图(Subgraph) ・・・ Örneğin,智能体决定同时查询三个检索器(Retriever) ・・・ her `Send`LongGraph by this no need for thread origin, on can express editor and worker (Orkester-işçiler) mode。

### 子图(Yazılar)

编译后图可以作为另一张图的节点──外层图是一个节点,内层图则拥有自己的状态和检查点──团队可根据此构建监督者与工作者 (Suporororator-Workers) 智能体:监督者图将用户意图路由至应对领域的工作者图──

```figure
l5-state-graph-ledger
```

## 动手构建(Build It)

### 第 1 步: status与节点 (stat ve düğümler)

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

`add_messages`Bu, haber listesini toplamak yerine toplamak için kullanılır.

### 第 2 步: 使用线程运行(şırınla çalıştır)

```python
config = {"configurable": {"thread_id": "user-42"}}
for event in app.stream(
    {"messages": [HumanMessage("find the Anthropic headquarters address")]},
    config,
    stream_mode="updates",
):
    print(event)
```

Her güncelleme bir şey .`{node_name: state_delta}`字典──前端 字典──前端 字典──前端 字典──前端 字典──前端 字典──前端 字典──前端 字典──前端 字典──前端 字典──前端 字典──前端 字典──前端 字典──前端 字典──前端 字典──前端 字典──前端 字典──前端 字典──前端 字典──前端 字典──前端 字典──前端 字典──前端 字典──前端 字典──前端 字典──前端 字典──前端 字典──前端 字典──前端 字典──前端 字典──前端 字典──前端 字典──前端 字典──前端 字典──前端 字典──前端 字典──前端 字典──前端 字典──前端 字典──前端 字典──前端 字典──前端 字典──前端 字典──前端 字典──前端 字典──前端 字典──前端 字典──前端 字典──前端 字典──前端 字典──前端 字典──前端 字典──前端 字典──前端 字

### 第 3 步: Add人类在环中断 (insanın döngü içinde bir kesintisi ekle)

Bir noktayı işaretle, bu noktayı yürütmek için bir süreliğine izin ver.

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

状态、检查点和线程都会跨中断持久保留──执行期间 dışında, içerik sadece内存 içinde kalır──

### 第 4 步:利用时间旅行调试 (debugging için zaman yolculuğu)

```python
history = list(app.get_state_history(config))
for snapshot in history:
    print(snapshot.values["messages"][-1].content[:80], snapshot.config)

# Fork from a prior checkpoint
target = history[3].config  # three steps back
for event in app.stream(None, target, stream_mode="values"):
    pass  # replay from that point forward
```

传入 `None`Giriş olarak, belirtilen kontrol noktasından yeniden yüklenecek; bir değerye aktarılır, geri kazanmadan önce bu kontrol noktasının durumuna yenilik olarak eklenecek. Böylece başarısız olan akıllı işlevi yeniden yüklenebilir ve tüm sohbet boyunca tekrar çalıştırılmaya gerek yoktur.

### 第 5 步: üretim için kontrol noktasını değiştirmek için üretim için kontrol noktasını değiştirmek)

```python
from langgraph.checkpoint.postgres import PostgresSaver

with PostgresSaver.from_conn_string("postgresql://...") as checkpointer:
    checkpointer.setup()
    app = graph.compile(checkpointer=checkpointer)
```

已有SQLite、Redis 和 Postgres 实现──`MemorySaver`Test için kullanılır. Verileri yeniden başlatmak için gerçek depo kullanılması gerekir.

## 技能(İlmi)

> Zeki bir vücut inşa etmek için değil.`while True`Çeviri:

LangGraph kullanın Ön,花 60 秒完成设计:

1. **命名节点。**Her bağımsız karar veya yanlışı olan hareket bir nodudur, örneğin  akıllı beden düşünce  araçları yürütme  incelemeci onay  yanıt  akışı                                                                                                                                                                                                                                          
2. **声明状态。**En az Tipleme Dizi kullanın, her listenin bir bölümüne bir yapılandırma yapın.`messages`Görevlerin bir kısmı, örneğin işlerde yükseltilmektedir.`plan`- Evet.`budget`Sayıcı`retrieved_docs`Listesi:
3. **画出边。**Sonraki adım model çıkışına bağlı değilse, hareketsiz kenar kullanmakla birlikte.
4. **预先选择检查点保存器。**测试使用 `MemorySaver`Postgres、Redis veya SQLite kullanmak için başka bir durum var.
5. **在工具执行前决定中断，而不是执行后。**Onay, zarar vermeden önce iptal edilmesi için yan etkileri olan noktaların kenarına yerleştirilecektir.
6. **默认使用流式传输。**UI kullanımı `mode="updates"`;模型节点内词元级流式输出使用 `mode="messages"`; evaluation period                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          `mode="values"`- Evet.

拒绝交付没有检查点保存器的 LangGraph 智能体──拒绝交付后后*才中断的智能体──拒绝交付未使用`add_messages`作为归约器的 `messages`- Evet.

## 练习(Eğitimler)

1. **简单。**Kullanım hesaplama aracı ve web sayfa arama aracı yukarıdaki dört noktayı gerçekleştirmek ReAct 图──验证两轮对话的`list(app.get_state_history(config))`En azından dört kontrol noktasına dön.
2. **中等。**添加在 `agent`之前运行的 `planner`节点,将结构化 `plan: list[str]`写入状态――让 `agent`标记已完成的计划步骤──检查点恢复后`plan`丢失,即归约器配置错误,则让测试失败──
3. **困难。**构建监督者图,使用 `Send`Üç çocuk içinde`researcher`- Evet.`writer`- Evet.`reviewer`) 间路由──每个图都有自己的状态和检查点保存器──在外层图添加 `interrupt_before=["writer"]`, make artificial able to approve the study brief. ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ... ...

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

## 延伸阅读(Daha Fazla Okumak)

- [LangGraph 文档（documentation）](https://langchain-ai.github.io/langgraph/):StateGraph、归约器、检查点保存器和中断的权威参考──
- [LangGraph 概念：状态、归约器、检查点保存器（state, reducers, checkpointers）](https://langchain-ai.github.io/langgraph/concepts/low_level/)Bu ders, akıl modelinin doğrudan kaynağıdır.
- [LangGraph 持久化与检查点（Persistence and Checkpoints）](https://langchain-ai.github.io/langgraph/concepts/persistence/)Postgres、SQLite、Redis  depo、检查点命名空间和线程 ID 详细说明──
- [LangGraph 人类在环（Human-in-the-loop）](https://langchain-ai.github.io/langgraph/concepts/human_in_the_loop/)- ...`interrupt_before`- Evet.`interrupt_after`- Evet.`Command(resume=...)`Üstünlükleri:
- [Yao 等，《ReAct：协同语言模型中的推理与行动》（ReAct: Synergizing Reasoning and Acting in Language Models，ICLR 2023）](https://arxiv.org/abs/2210.03629)Her LangGraph 智能体实现的模式; düşünce tarzı temelini anlamak için okuyun.
- [Anthropic：构建有效智能体（Building effective agents，2024 年 12 月）](https://www.anthropic.com/research/building-effective-agents)Şebekeler, yolcular, düzenleyici ve çalışanlar, değerlendirici ve optimizörler ve diğer yapıları ne zaman seçilir?
- 阶段 11 · 09(函数调用,Function Calling): her LangGraph 智能体节点复用工具调用原语。
- 阶段 11 · 14(模型上下文协议,Model Context Protocol): MCP üzerinden 适配器接入 LangGraph `ToolNode`Dış aletlerin bulunması
- 阶段 11 · 17(智能体框架权衡,Agent framework tradeoffs):何时应选择 LangGraph,而不是 CrewAI、AutoGen 或 Agno。
