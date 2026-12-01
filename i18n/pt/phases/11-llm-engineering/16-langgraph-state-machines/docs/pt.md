# 智能体状态机:图、节点与检查点(Agente de máquinas do Estado  Gráficos, Nodos, Pontos de Controle)

> Handwriting de ReAct  ciclo é um `while True` Vai escrever o mesmo ciclo em um quadro manifesto, você já consegue conservar o checkpoint (checkpoint)  interrupção (interrupt)  branca (branca)  retorno ao estado histórico (histórico).

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 11 · 09（函数调用，Function Calling）、阶段 11 · 14（模型上下文协议，Model Context Protocol）
**Time:** 约 75 分钟

## 问题(O problema)

Você colocou em linha um dispositivo inteligente que usava funções de suporte. Ele funcionava normalmente em três rodadas, e então surgiu um problema: o modelo tentou devolver 500 ferramentas, o usuário mudou de ideias no meio da missão, ou o dispositivo inteligente não recebeu a aprovação artificial para decidir o reembolso da encomenda.`while True:`循环没有子(Hook) ―― Você não pode parar, não pode voltar, nem pode abrir uma divisão para explorar Como seria se o modelo escolhesse outro instrumento── Uma vez que o alcance de exibição ultra-extremo se entregue, o corpo inteligente se torna uma caixa negra que só pode saber o sucesso ou o fracasso──

Depois disso, o próximo passo está muito claro: o corpo inteligente é o estado da máquina, por meio do sistema de informação, história, execução e execução. O estado da máquina é definido como um ponto de transferência de condições entre eles.

Esta referência abstrata é a implementação de LangGraph. Não é um quadro de inteligência no sentido de LangChain. Não lhe dará apenas um Agente Executivo para que você se encarregue do resto dos problemas. É um plano de execução, estado, persistência e interrupção.

## 概念(O conceito)

![LangGraph StateGraph：节点、边与检查点保存器](../assets/langgraph-stategraph.svg)

`StateGraph`包含三部分──

1. **状态（State）。**Em diagramas em movimento, o tipo de cálculo é feito em um gráfico de dados.`operator.add`, o comportamento de um homem é sobre-
2. **节点（Nodes）。**- Como ?`state -> partial_state`de Python  função── cada ponto é um passo independente, por exemplo调用模型执行工具生成摘要──
3. **边（Edges）。**节点之间的转移──静态边通到固定位置;条件边接收形如 `state -> next_node_name`de rotação (router), fazer um desenho de modo que o modelo possa ser usado para fazer uma escolha.

Você precisa compilar este quadro. Você precisa compilar este quadro. Você precisa compilar este mapa.`thread_id` Cada passo de execução será perpetuado em um `(thread_id, checkpoint_id)`Por um ponto de verificação.

### O poder central das quatro superpotências

**检查点保存（Checkpointing）。**Cada ponto de transferência vai escrever um novo estado em armazém, testar usando memória, produzir usando Postgres、Redis ou SQLite。 usar o mesmo `thread_id`Re-reutilizar o quadro é recuperável, o quadro continua a ser suspendido.

**中断（Interrupts）。**- Não .`interrupt_before=["human_review"]`标记节点,执行就会在该节点运行前停止――状态被持久化,API向用户返回等待批准──后续针对相同 `thread_id`Of petição transportar `Command(resume=...)`, é possível recuperar a execução.

**流式传输（Streaming）。** `graph.stream(state, mode="updates")`Quando o estado aumenta, imediatamente surgem.`mode="messages"`流式输出模型节点内 LLM 词元──`mode="values"`产出完整快照──你来选择在 UI 中展示什么内容──

**时间旅行（Time-travel）。** `graph.get_state_history(thread_id)`返回完整检查点日志──将任意先前的 `checkpoint_id`Transmitir .`graph.invoke`, é capaz de partir deste ponto de divisão. Isto é adequado para o teste, por exemplo, se o modelo mudar de ferramenta B, também é adequado para o teste de regresso de produção de rastreamento.

### 归约器是关键(Redutores são o ponto)

Cada estado é um elemento de registo. Na maioria das vezes, o comportamento de parceria é suficiente, ou seja, o novo valor cobre o antigo valor.`operator.add`, fazer novas notícias adicionais em vez de substituídas.`messages`E tu esqueceste-te .`Annotated[list, add_messages]`, segunda vez escrever sobre a primeira, deixe-te perder metade do conteúdo dessa rodada.

### O gráfico ReAct em quatro nós)

Uma produção ReAct 智能体 é composta por quatro nodos e duas bordas:

1. `agent`Por exemplo, a aplicação de um sistema de gestão de dados de um sistema de gestão de dados de um sistema de gestão de dados de um sistema de gestão de dados de um sistema de gestão de dados de um sistema de gestão de dados de um sistema de gestão de dados de dados de um sistema de gestão de dados de dados de um sistema de gestão de dados de dados de um sistema de gestão de dados de dados de um sistema de gestão de dados de dados de dados de um sistema de gestão de dados de dados de dados de um sistema de gestão de dados de dados de dados de um sistema de gestão de dados de dados de dados de dados de um sistema de dados de dados de dados de dados de dados de dados de um sistema de dados de dados de dados de dados de dados de dados de dados de dados de dados de um sistema de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de um banco de dados de dados de dados de dados de dados de dados de dados de dados de um banco de dados de dados de dados de dados de dados de dados de dados de um banco de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de um banco de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de um banco de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de
2. `tools`A resposta é: executar todas as ferramentas_calls em última redação.
3. De`agent`Se a última mensagem contém ferramentas, então viaja até`tools`,否则路由至 `END`- Não.
4. De`tools` Retorno `agent`O que é que se passa?

É isso mesmo. Há cerca de 40 anos, você pode obter um ciclo completo de reação: pensar, pensar, agir, observar, pensar, pensar, e ter capacidade de controle, de conservação, de interrupção e de transmissão.

### EstadoGraph 与 Enviar:扇出(EstadoGraph vs Enviar: fanout)

`Send(node_name, state)`让节点分派并行子图 (Subgraph) ⋅ por exemplo, o corpo inteligente decide simultaneamente consultar três mecanismos de pesquisa (Retriever) ⋅ cada ⋅`Send`O seu resultado é o resultado de um processo de execução de um ponto de meta.

### 子图(Subgraphs)

O quadro posterior pode ser interpretado como um ponto de outro quadro. O quadro exterior é um ponto, o quadro interno possui seu próprio estado e ponto de inspecção.

```figure
l5-state-graph-ledger
```

## 动手构建(Construir)

### 第 1 步: estado与节点 (estado e nós)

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

`add_messages`É fazer com que a lista de notícias se acumula em vez de cobrir o registo. Esqueça que é o erro mais comum de LangGraph.

### 第 2 步: usar o fio de transporte

```python
config = {"configurable": {"thread_id": "user-42"}}
for event in app.stream(
    {"messages": [HumanMessage("find the Anthropic headquarters address")]},
    config,
    stream_mode="updates",
):
    print(event)
```

Cada atualização é uma .`{node_name: state_delta}`字典──前端可以将这些更新流式传输到 UI,让用户看到智能体正在思考......调用搜索_web......获得结果......正在回答──

### 第 3 步: Add人类在环中断 (add a human-in-the-loop interruption)

Marque um ponto, para que a execução no ponto funcione antes de parar.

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

状态、检查点和线程都会跨中断持久保留── exceto durante a execução, não há nada que permaneça apenas no内存──

### 第 4 步:利用时间旅行调试 (viagem no tempo para depurar)

```python
history = list(app.get_state_history(config))
for snapshot in history:
    print(snapshot.values["messages"][-1].content[:80], snapshot.config)

# Fork from a prior checkpoint
target = history[3].config  # three steps back
for event in app.stream(None, target, stream_mode="values"):
    pass  # replay from that point forward
```

传入 `None`Como entrada, será re-postado a partir do ponto de verificação designado; como entrada, será repostado a partir de um valor, e será adicionado ao estado do ponto de verificação como uma atualização antes da recuperação. Assim, será possível recuperar o funcionamento do corpo inteligente falhado, sem necessidade de re-exercer o diálogo.

### 第 5 步: substituir por produção de checkpoint guardador (swap the checkpoint for production)

```python
from langgraph.checkpoint.postgres import PostgresSaver

with PostgresSaver.from_conn_string("postgresql://...") as checkpointer:
    checkpointer.setup()
    app = graph.compile(checkpointer=checkpointer)
```

已有SQLite、Redis 和 Postgres 实现──`MemorySaver`Para testes, todos os que precisam reiniciar a retenção de dados devem usar o armazenamento real.

## 技能(A Habilidade)

> Construir um corpo inteligente para desenho, em vez de`while True`Circulo.

Utilize LangGraph 前,花 60 秒完成设计:

1. **命名节点。**Cada decisão independente ou movimento com efeitos secundários é um ponto, por exemplo, o instrumento de pensamento inteligente executado pelo revisor aprovado em resposta ao fluxo de saída.
2. **声明状态。**Utilize minimal TypedDict,并为每个列表字段配置归约器──不要把所有内容塞进 `messages`• a tarefa específica tem um nível elevado para o nível superior, por exemplo, no trabalho`plan`- Não.`budget`Contador`retrieved_docs`Lista de pessoas.
3. **画出边。**Além do seguinte passo dependendo do modelo de saída, ou então usar o lado estático.
4. **预先选择检查点保存器。**测试使用 `MemorySaver`Não há guardador, não deve ser entregue, porque isso significa não poder recuperar, não poder interromper, não poder viajar tempo.
5. **在工具执行前决定中断，而不是执行后。**A aprovação será colocada na margem do ponto de efeitos secundários, para que seja eliminada antes de causar danos; a aprovação será colocada na margem externa do modelo, a um baixo custo, para rejeitar o erro de utilização.
6. **默认使用流式传输。**UI `mode="updates"`; modelo de um ponto em um nível de expressão`mode="messages"`; avaliação periodical completo `mode="values"`- Não.

拒绝交付没有检查点保存器的 LangGraph 智能体──拒绝交付后后*才中断的智能体──拒绝交付未使用`add_messages`Como um registo de`messages`- Não.

## 练习(Exercícios)

1. **简单。**Utilize calculador tools e webpage search tools para realizar os quatro pontos acima ReAct 图──验证两轮对话的 `list(app.get_state_history(config))`Pelo menos, volte a quatro pontos de inspecção.
2. **中等。**- Adicionado`agent`之前运行的 `planner`- O que é que é?`plan: list[str]`- Não, não.`agent`标记已完成计划步骤── se o ponto de inspecção se recuperar `plan`丢失,即归约器配置错误,则让测试失败──
3. **困难。**构建监督者图,使用 `Send`Em três filhos`researcher`- Não.`writer`- Não.`reviewer`(Brasil) entre os dois estruturas. Cada um deles tem seu próprio estado e controle de pontos de conservação.`interrupt_before=["writer"]`, fazer o trabalho humano para aprovar o estudo.

## 关键术语(Condimentos-chave)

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

## 延伸阅读(Ler mais)

- [LangGraph 文档（documentation）](https://langchain-ai.github.io/langgraph/)O EstadoGráfico, o Registro, o Inspector de pontos de conservação e o Referência de autoridade de interrupção
- [LangGraph 概念：状态、归约器、检查点保存器（state, reducers, checkpointers）](https://langchain-ai.github.io/langgraph/concepts/low_level/)O que é o "conhecimento" é um "conhecimento"
- [LangGraph 持久化与检查点（Persistence and Checkpoints）](https://langchain-ai.github.io/langgraph/concepts/persistence/):Postgres、SQLite、Redis 存储、检查点命名空间和线程 ID 详细说明──
- [LangGraph 人类在环（Human-in-the-loop）](https://langchain-ai.github.io/langgraph/concepts/human_in_the_loop/)- Não .`interrupt_before`- Não.`interrupt_after`- Não.`Command(resume=...)`E o seu estado de edição.
- [Yao 等，《ReAct：协同语言模型中的推理与行动》（ReAct: Synergizing Reasoning and Acting in Language Models，ICLR 2023）](https://arxiv.org/abs/2210.03629)Cada LangGraph  智能体实现的模式; lê-lo para entender a base do trilho de raciocínio.
- [Anthropic：构建有效智能体（Building effective agents，2024 年 12 月）](https://www.anthropic.com/research/building-effective-agents)Quando é que é prioritário escolher cadeias, routers, editores e trabalhadores, avaliadores e optimizadores, etc.
- 阶段 11 · 09(函数调用,Function Calling): cada LangGraph 智能体节点复用工具调用原语。
- 阶段 11 · 14(模型上下文协议,Model Context Protocol): através de MCP 适配器接入 LangGraph `ToolNode`O instrumento externo é o descobrimento.
- 阶段 11 · 17(智能体框架权衡,Agente quadro tradeoffs):何时应选择 LangGraph,而不是 CrewAI、AutoGen或 Agno。
