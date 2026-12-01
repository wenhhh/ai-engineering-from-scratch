# 智能体状态机:图、节点与检查点(Machines del Estado de los agentes  Gráficos, nodos, puntos de control)

> Handwriting de ReAct  ciclo es una`while True` escribir el mismo ciclo en un gráfico visible, tú sólo puedes guardar el punto de control (checkpoint)  interrupción (interrupt)  branches, y retroceder al estado histórico.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 11 · 09（函数调用，Function Calling）、阶段 11 · 14（模型上下文协议，Model Context Protocol）
**Time:** 约 75 分钟

## 问题(El problema)

Usted ha puesto en línea un dispositivo inteligente que utiliza funciones de apoyo. Funciona normalmente en tres vueltas, y luego se produce un problema: el modelo intenta devolver el equipo 500, el usuario cambia de idea en el medio de la tarea, o el dispositivo inteligente no ha sido aprobado por la firma artificial para decidir el reembolso del pedido.`while True:`循环没有子(Hook) ―― tú no puedes suspender, no puedes volver, ni puedes abrir una rama para explorar ¿cómo sería si el modelo eligiera otro instrumento── una vez que el alcance de la superapariencia se entregue, el cuerpo inteligente se convierte en una caja negra que solo puede saber el éxito o el fracaso──

Después de esto, el siguiente paso es muy claro: el cuerpo inteligente es el estado de máquina, la máquina de estado, el sistema de sugerencias, la historia, la ejecución de la información, la comunicación y la acción de la información. El estado de máquina se manifiesta: el modelo de pensamiento, la ejecución de la aprobación, la creación de un punto de control.

Esta referencia abstracta es la realización de LangGraph. No es un marco de cuerpos inteligentes en el sentido de LangChain, no te dará sólo un agente ejecutor para que te dejes encargar por ti mismo de los demás problemas. Es el gráfico de ejecución, el estado, la persistencia y el interrupción como una capacidad de primer nivel.

## 概念(El concepto)

![LangGraph StateGraph：节点、边与检查点保存器](../assets/langgraph-stategraph.svg)

`StateGraph`包含三部分──

1. **状态（State）。**En el gráfico se utiliza un tipo de gráfico de cada uno de los segmentos de la lista de reducción.`operator.add`, el comportamiento de la gente es un revés.
2. **节点（Nodes）。**¿ Qué es esto ?`state -> partial_state`de Python  función。 cada punto es un paso independiente, por ejemplo调用模型执行工具生成摘要──
3. **边（Edges）。**节点之间的转移──静态边通向固定位置;条件边接收形如 `state -> next_node_name`La función de la ruta es la de la ruta.

Usted necesita compilar este gráfico. Usted necesita compilar este gráfico. Usted necesita compilar este gráfico.`thread_id` Cada paso de ejecución se perdurará en un`(thread_id, checkpoint_id)`Por el punto de control clave.

### Cuatro superpotencias)

**检查点保存（Checkpointing）。**Cada nodo se transfiere a un nuevo estado para escribir en el almacén, probar el uso de la memoria, producir el uso de Postgres, Redis o SQLite.`thread_id`Re-reutilizar el mapa es recuperado, el mapa continúa desde el punto de interminación.

**中断（Interrupts）。**¿ Qué ?`interrupt_before=["human_review"]`标记节点,执行就会在该节点运行前停止──状态被持久化,API向用户回归等待批准──后续针对相同`thread_id`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `Command(resume=...)`, que puede ser ejecutado de nuevo.

**流式传输（Streaming）。** `graph.stream(state, mode="updates")`En el estado de aumento surge inmediatamente producirse de ellos.`mode="messages"`LLM 流式输出模型节点内 流式输出模型节点内 LLM 词元──`mode="values"`产出完整快照──你来选择在UI展示哪些内容──

**时间旅行（Time-travel）。** `graph.get_state_history(thread_id)`返回完整检查点日志──将任意先前的 `checkpoint_id`¿ Qué pasa ?`graph.invoke`, se puede utilizar desde este punto de la división. Esto es adecuado para el proceso de modificación, por ejemplo, si el modelo cambia de herramienta B, se puede utilizar también para el proceso de regreso de la producción de seguimiento.

### 归约器是关键(Los reducidores son el punto)

Cada estado tiene un tipo de contenido. En la mayoría de los casos, el contenido está disponible, es decir, el nuevo valor cubre el viejo valor.`operator.add`, añadir nuevas noticias en lugar de sustituirlas.`messages`, y te olvidaste .`Annotated[list, add_messages]`, segunda vez escribir en la primera, deja perder la mitad de este ciclo de contenido.

### El gráfico ReAct en cuatro nodos)

Una producción ReAct 智能体 está compuesta por cuatro nodos y dos bordes:

1. `agent`Por ejemplo, el programa de formación de estudiantes de la Universidad de Madrid (UAE) se utiliza para el programa de formación de estudiantes de la Universidad de Madrid (UAE).
2. `tools`: ejecutar todas las llamadas de herramientas en la última sección de ayuda, y el resultado de las llamadas será utilizado como herramienta adicional.
3. Desde`agent`Fuente de la condición: Si la última noticia contiene herramientas_llamadas, entonces se conduce a `tools`,否则路由至 `END`¿Qué es eso?
4. Desde`tools` regresar `agent`De estado de ánimo.

Es decir, hay un sistema de control de la información que permite a los usuarios de la información que se encuentran en el sistema de control de datos.

### EstadoGrafa con Enviar:扇出(EstadoGrafa vs Enviar: fanout)

`Send(node_name, state)`让节点分派并行子图 (Subgraph) ⋅ por ejemplo, el cuerpo inteligente decide a la vez consultar tres buscadores (Retriever) ⋅ cada uno ⋅`Send`Los grupos de trabajo de los grupos de trabajo de los grupos de trabajo de los grupos de trabajo de los grupos de trabajo de los grupos de trabajo de los grupos de trabajo de los grupos de trabajo de los grupos de trabajo de los grupos de trabajo de los grupos de trabajo de los grupos de trabajo de los grupos de trabajo de los grupos de trabajo de los grupos de trabajo de los grupos de trabajo de los grupos de trabajo de los grupos de trabajo de los grupos de trabajo de los grupos de trabajo de los grupos de trabajo de los grupos de trabajo de los grupos de trabajo de los grupos de trabajo de los grupos de trabajo de los grupos de trabajo de los grupos de trabajo de los grupos de trabajo de los grupos de trabajo de los grupos de trabajo de los grupos de trabajo de los grupos de trabajo de los grupos de trabajo de los grupos de trabajo de los grupos de trabajo de los grupos de trabajo de los grupos de trabajo de los grupos de trabajo de los grupos de trabajo de los grupos de trabajo de los grupos de trabajo de los grupos de trabajo de los grupos de trabajo de los grupos de trabajo de los grupos de trabajo de los grupos de trabajo de los grupos de trabajo de los grupos de trabajo de los grupos de trabajo de los grupos de trabajo de trabajo de los grupos de trabajo de los grupos de trabajo de trabajo de los grupos de trabajo de los grupos de trabajo de trabajo de los grupos de trabajo de los grupos de trabajo de los grupos de trabajo de trabajo de los grupos de trabajo de los grupos de trabajo de los grupos de trabajo de trabajo de los grupos de trabajo de los grupos de los grupos de trabajo de trabajo de los grupos de trabajo de los grupos de trabajo de trabajo de los grupos de trabajo de trabajo de los grupos de trabajo de los grupos de trabajo de los grupos de los grupos de trabajo de trabajo de trabajo de los grupos de trabajo de trabajo de los grupos de los grupos de trabajo de trabajo de los grupos de trabajo de trabajo de los grupos de trabajo de los grupos de los grupos de trabajo de trabajo de los grupos de trabajo de los grupos de los grupos de trabajo de los grupos de trabajo de los grupos de los grupos de trabajo de los grupos de los grupos de trabajo de los grupos de los grupos de los grupos de los grupos de los grupos de los grupos de los grupos de los grupos de los grupos de los grupos de los grupos de los grupos de los grupos de los grupos de los grupos de los grupos de los grupos de los grupos de los grupos de los grupos de los grupos de los grupos de los grupos de los grupos

### 子图(Subgrafos)

编译后图可以作为另一张图的节点──外层图是看到一个节点,内层图则拥有自己的状态和检查点──团队可根据此构建监督者与工作者 (supervisor-worker)智能体:监督者图将用户意图路由至应对领域的工作者图──

```figure
l5-state-graph-ledger
```

## 动手构建(Construirlo)

### 第 1 步: estado y puntos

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

`add_messages`Es hacer que la lista de mensajes se acumula en lugar de cubrir la red de datos. Olvídate de que es el error LangGraph más común.

### Se trata de un proyecto de investigación que se desarrolla en el campo de la investigación.

```python
config = {"configurable": {"thread_id": "user-42"}}
for event in app.stream(
    {"messages": [HumanMessage("find the Anthropic headquarters address")]},
    config,
    stream_mode="updates",
):
    print(event)
```

Cada actualización es una .`{node_name: state_delta}`字典──前端 puede transmitir estas actualizaciones al usuario, para que el usuario vea que el sistema inteligente está pensando......调用 search_web...... obtener resultados...... está respondiendo──

### Paso 3: Añadir humanos en el círculo de interrupción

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

状态、检查点和线程都会跨中断持久保留── excepto durante el período de ejecución, ningún contenido sólo permanece en la memoria──

### 第 4 步:利用时间旅行调试 (viaje en el tiempo para el desbateo)

```python
history = list(app.get_state_history(config))
for snapshot in history:
    print(snapshot.values["messages"][-1].content[:80], snapshot.config)

# Fork from a prior checkpoint
target = history[3].config  # three steps back
for event in app.stream(None, target, stream_mode="values"):
    pass  # replay from that point forward
```

传入 `None`Como entrada, se volverá a colocar desde el punto de control designado; se volverá a colocar en un valor, se lo añadirá como una actualización al estado del punto de control antes de la recuperación. Así se puede recuperar el funcionamiento del cuerpo inteligente fallido, sin necesidad de volver a correr durante todo el diálogo.

### 第 5 步: sustitución por producción de controles y puntos de conservación (swap the checkpointer for production)

```python
from langgraph.checkpoint.postgres import PostgresSaver

with PostgresSaver.from_conn_string("postgresql://...") as checkpointer:
    checkpointer.setup()
    app = graph.compile(checkpointer=checkpointer)
```

已有SQLite、Redis 和 Postgres 实现──`MemorySaver`Para probar, todo lo que requiera reiniciar la reserva de datos, debe utilizarse de verdadero almacenamiento.

## 技能(La Habilidad)

> Construir un cuerpo inteligente para dibujo, en lugar de`while True`循环:

Utiliza LangGraph 前,花 60 秒完成设计:

1. **命名节点。**Cada decisión independiente o acción con efectos secundarios es un punto, por ejemplo, un instrumento de pensamiento inteligente, un instrumento de ejecución, un instrumento de evaluación, un instrumento de evaluación, un instrumento de evaluación, un instrumento de evaluación, un instrumento de evaluación, un instrumento de evaluación, un instrumento de evaluación, un instrumento de evaluación, un instrumento de evaluación, un instrumento de evaluación, un instrumento de evaluación, un instrumento de evaluación, un instrumento de evaluación, un instrumento de evaluación, un instrumento de evaluación, un instrumento de evaluación, un instrumento de evaluación, un instrumento de evaluación, un instrumento de evaluación, un instrumento de evaluación, un instrumento de evaluación, un instrumento de evaluación, un instrumento de evaluación, un instrumento de evaluación, un instrumento de evaluación, un instrumento de evaluación, un instrumento de evaluación, un instrumento de evaluación, un instrumento de evaluación, un instrumento de evaluación, un instrumento de evaluación, un instrumento de evaluación, un instrumento de evaluación y un instrumento de evaluación.
2. **声明状态。**Utiliza el mínimo de TypedDict,并为每个列表字段配置归约器──不要把所有的内容塞进 `messages`• las tareas se desarrollan en el nivel superior, por ejemplo en el trabajo.`plan`¿Qué es esto?`budget`Cuentas de cuentas`retrieved_docs`¿Qué es esto?
3. **画出边。**A menos que el siguiente paso dependa del modelo de salida, o bien se utiliza el lado estático.
4. **预先选择检查点保存器。**测试使用 `MemorySaver`, otros escenarios utilizan Postgres、Redis o SQLite。 sin conservadores, no se entregue, porque esto significa que no se puede recuperar、 no puede interrumpirse、 no puede viajar tiempo。
5. **在工具执行前决定中断，而不是执行后。**La aprobación se colocará en el extremo del punto de efectos secundarios, para que se elimine antes de causar el daño; la aprobación se colocará en el extremo exterior del modelo, para rechazar el error de uso a bajo costo.
6. **默认使用流式传输。**Uso de la UI `mode="updates"`; modelo de los puntos de referencia `mode="messages"`; evaluación del período de uso completo `mode="values"`¿Qué es eso?

拒绝交付没有检查点保存器的 LangGraph 智能体──拒绝交付后后副作用发生*才中断的智能体──拒绝交付未使用`add_messages` Como un instrumento de regeneración `messages`¿Qué es eso?

## 练习(Ejercicios)

1. **简单。**Utilización de herramientas de cálculo y herramientas de búsqueda de páginas web para realizar los cuatro puntos anteriores ReAct 图──验证两轮对话的 `list(app.get_state_history(config))`Al menos vuelve a cuatro puntos de control.
2. **中等。**添加在 `agent`之前运行的 `planner`节点, se estructurará `plan: list[str]`写入状态――让 `agent`标记已完成计划步骤── si el punto de inspección se recupera `plan`丢失,即归约器配置错误,则让测试失败.
3. **困难。**构建监督者图,使用 `Send`En tres niños`researcher`¿Qué es esto?`writer`¿Qué es esto?`reviewer`Cada uno de los cuadros tiene su propio estado y control de puntos de conservación.`interrupt_before=["writer"]`, hacer que los trabajadores puedan ratificar el estudio de la información.

## 关键术语(Términos clave)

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

## 延伸阅读(Lea más)

- [LangGraph 文档（documentation）](https://langchain-ai.github.io/langgraph/):StateGraph、归约器、检查点保存器和中断的权威参考──
- [LangGraph 概念：状态、归约器、检查点保存器（state, reducers, checkpointers）](https://langchain-ai.github.io/langgraph/concepts/low_level/)El estudio de la ciencia y la ciencia
- [LangGraph 持久化与检查点（Persistence and Checkpoints）](https://langchain-ai.github.io/langgraph/concepts/persistence/): Postgres、SQLite、Redis 存储、检查点命名空间和线程 ID 的详细说明──
- [LangGraph 人类在环（Human-in-the-loop）](https://langchain-ai.github.io/langgraph/concepts/human_in_the_loop/)¿Qué es esto ?`interrupt_before`¿Qué es esto?`interrupt_after`¿Qué es esto?`Command(resume=...)`Y el estado de la edición.
- [Yao 等，《ReAct：协同语言模型中的推理与行动》（ReAct: Synergizing Reasoning and Acting in Language Models，ICLR 2023）](https://arxiv.org/abs/2210.03629)Cada LangGraph  智能体实现的模式; lea para entender la base de la trayectoria de la hipótesis.
- [Anthropic：构建有效智能体（Building effective agents，2024 年 12 月）](https://www.anthropic.com/research/building-effective-agents)¿Cuándo priorizar la selección de cadenas, routers, ordenadores y trabajadores, evaluadores y optimizadores, etc.
- 阶段 11 · 09(函数调用,Function Calling): cada LangGraph 智能体节点复用工具调用原语。
- 阶段 11 · 14(模型上下文协议,Modelo de Protocolo de Contexto): a través de MCP 适配器接入 LangGraph `ToolNode`De las herramientas externas de la búsqueda.
- 阶段 11 · 17(智能体框架权衡,Agente marco de compensaciones):何时应选择 LangGraph, en lugar de CrewAI、AutoGen o Agno。
