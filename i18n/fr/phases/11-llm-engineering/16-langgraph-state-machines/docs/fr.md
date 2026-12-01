# 智能体状态机:图、节点与检查点(Machines de l'État de l'agent  Graphes, nœuds, points de contrôle)

> Handwriting de ReAct cycle est un cycle`while True` Vous pouvez enregistrer le même cycle en graphique, puis le même cycle en enregistrant le même point de contrôle, le même point de contrôle, le même point de rupture, le même point de rupture, le même point de rupture, le même point de rupture, le même point de rupture, le même point de rupture, le même point de rupture, le même point de rupture, le même point de rupture, le même point de rupture, le même point de rupture, le même point de rupture, le même point de rupture, le même point de rupture, le même point de rupture, le même point de rupture, le même point de rupture, le même point de rupture, le même point de rupture, le même point de rupture, le même point de rupture, le même point de rupture, le même point de rupture, le même point de rupture, le même point de rupture.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 11 · 09（函数调用，Function Calling）、阶段 11 · 14（模型上下文协议，Model Context Protocol）
**Time:** 约 75 分钟

## 问题(Le problème)

Vous avez mis en ligne un intelligent utilisant une fonction de support. Il fonctionne normalement en trois rounds, puis il y a un problème: le modèle tente de retourner 500 ou le client change d'idée au cours de la tâche, ou le intelligent ne reçoit pas de signature artificielle pour décider de rembourser l'ordre.`while True:`循环没有子(Hook) ――you cannot suspend, cannot return, nor can open a branch to explore If the model chooses another tool ── Once the super-appearance range is delivered, the intelligent body becomes a black box which can only know success or failure──

Après ce point, la prochaine étape est très claire: le corps intelligent était le système de conservation de l'état de la machine, par le système de suggestion de mots, de nouvelles historiques, d'exécution de l'outil de référencement et de la prochaine action.

Cette référence abstraite est réalisée par LangGraph. Il ne s'agit pas d'un cadre de corps intelligent au sens de LangChain. Il ne vous donnera pas qu'un agent exécuteur pour vous permettre de traiter le reste des problèmes. Il s'agit d'un diagramme en cours de fonctionnement, de l'état, de la persistance et de la interruption.

## 概念(Le concept)

![LangGraph StateGraph：节点、边与检查点保存器](../assets/langgraph-stategraph.svg)

`StateGraph`包含三部分──

1. **状态（State）。**Dans le diagramme, le type de type de type de type de type de type de type de type de type de type de type de type de type de type de type de type de type de type de type de type de type de type de type de type de type de type de type de type de type de type de type de type de type de type de type de type de type de type de type de type de type de type de type de type de type de type de type de type de type de type de type de type de type de type de type de type de type de type de type de type de type de type de type de type de type de type de type de type de type de type de type de type de type de type de type de type de type de type de type de type de type de type de type de type de type de type de type de type de type de type de type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type`operator.add`Le comportement de l'homme est couvert.
2. **节点（Nodes）。**形如 `state -> partial_state`Chaque élément est un processus indépendant, par exemple, le modèle d'exécution.
3. **边（Edges）。**节点之间的转移──静态边通到固定位置;条件边接收形如 `state -> next_node_name`La fonction de routeur est de faire le diagramme selon le modèle.

Vous devez compiler ce diagramme. Vous devez compiler ce diagramme. Vous devez revenir à l'objet.`thread_id`◊ chaque étape de l'exécution sera perpétuée en un`(thread_id, checkpoint_id)`Pour les points de contrôle.

### Les quatre superpuissances)

**检查点保存（Checkpointing）。**Chaque point de transfert mettra un nouveau état dans le stockage, testera l'utilisation de la mémoire, produira l'utilisation de Postgres、Redis ou SQLite。 utiliser la même `thread_id`La réutilisation est rétablie, la réutilisation continue.

**中断（Interrupts）。**- Je veux le faire .`interrupt_before=["human_review"]`标记节点,执行就会在该节点运行前停止――状态被持久化,API向用户返回等待批准──后续针对相同`thread_id`Les demandes de transport`Command(resume=...)`, est à rétablir.

**流式传输（Streaming）。** `graph.stream(state, mode="updates")`Ils sont immédiatement produits lorsque l'augmentation de l'état apparaît.`mode="messages"`Le programme de formation en médecine est un programme de formation en médecine.`mode="values"`产出完整快照──你来选择在 UI中展示哪些内容──

**时间旅行（Time-travel）。** `graph.get_state_history(thread_id)`返回完整检查点日志──将任意先前的 `checkpoint_id`Je vous en prie .`graph.invoke`, on peut partir de ce point de séparation. Ceci est adapté à la réécriture, par exemple, si le modèle modifie l'outil de sélection B, il est également adapté à la réécriture de la production de la trace de retour test (Régression Test)

### Les réducteurs sont le point)

Chaque élément de l'état a un caractère de référence. Dans la plupart des cas, le comportement de mise en cache est suffisant, c'est-à-dire que la nouvelle valeur couvre l'ancienne valeur.`operator.add`, ajouter de nouvelles nouvelles au lieu de les remplacer.`messages`Tu as oublié .`Annotated[list, add_messages]`, la deuxième fois de l'écriture, la première fois de la couverture, la première fois, la moitié du contenu de cette série, vous la perdez.

### Le graphique ReAct en quatre nœuds)

Un produit ReAct 智能体 est composé de quatre nœuds et deux côtés:

1. `agent`Les informations suivantes peuvent être fournies par les utilisateurs:
2. `tools`: exécuter tous les appels à outils dans la dernière phrase de l'assistant,并将工具结果作为工具消息追加──
3. De `agent`Si la dernière message contient des appels à l'outil, alors la route est terminée.`tools`, sinon route de la`END`Il y a une autre.
4. De `tools`Retour`agent`Le paysage est en train de changer.

C'est ainsi que vous pouvez obtenir un cycle complet de réaction: penser, penser, agir, observer, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, penser, ou penser, ou penser, ou penser, ou penser, ou penser, ou penser, ou penser, ou penser, ou penser, ou penser, ou penser, ou penser, ou penser, ou penser, ou penser, ou penser, ou penser, ou penser, ou penser, ou penser, ou penser, ou penser, ou penser, ou penser, ou penser, ou penser, ou penser, ou penser, ou penser, ou penser, ou penser, ou penser, ou penser, ou penser, ou penser ou penser ou penser ou penser ou penser ou penser ou penser ou penser ou penser ou penser ou penser ou penser ou penser ou penser ou penser ou penser ou penser ou penser ou penser ou penser ou penser ou penser ou penser ou penser ou penser ou ou penser ou ou

### ÉtatGraphe avec Envoyer:扇出(ÉtatGraphe vs Envoyer: fanout)

`Send(node_name, state)`让节点分派并行子图 (Subgraph) ⋅ par exemple, le corps intelligent décide de consulter simultanément trois références ⋅ Retriever ⋅ pour chaque`Send`Les résultats de l'exécution de l'équipe de formation sont obtenus en fonction de la structure de l'équipe de formation.

### 子图(Subgraphes)

Le tableau de l'extérieur est un tableau qui possède son propre état et son propre point de contrôle.

```figure
l5-state-graph-ledger
```

## 动手构建(Cachez-le)

### 第 1 步: état et points de contact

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

`add_messages`Il est de faire accumuler la liste de messages plutôt que de couvrir le logger.

### 第 2 步: utiliser un fil de ligne

```python
config = {"configurable": {"thread_id": "user-42"}}
for event in app.stream(
    {"messages": [HumanMessage("find the Anthropic headquarters address")]},
    config,
    stream_mode="updates",
):
    print(event)
```

Chaque mise à jour est une .`{node_name: state_delta}`字典──前端 peut transférer ces mises à jour dans l'interface utilisateur, faire voir aux utilisateurs que les êtres intelligents réfléchissent...

### 第 3 步: Add人类在环中断 (ajouter une interruption humaine dans le circuit)

标记一个节点, faire exécuter le fonctionnement de ce节点前暂停.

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

状态、检查点和线程都会跨中断持久保留── sauf pendant la période d'exécution, aucun contenu ne reste uniquement dans l'in-memory──

### 第 4 步: Utiliser le temps de voyage pour le débogage)

```python
history = list(app.get_state_history(config))
for snapshot in history:
    print(snapshot.values["messages"][-1].content[:80], snapshot.config)

# Fork from a prior checkpoint
target = history[3].config  # three steps back
for event in app.stream(None, target, stream_mode="values"):
    pass  # replay from that point forward
```

- Je suis là .`None`∞ comme entrée, se ré-placera à partir du point de contrôle désigné; ∞ comme valeur, elle sera ajoutée à cet état du point de contrôle avant la récupération. ∞ ainsi, on pourra ré-constituer le fonctionnement du système intelligent qui a échoué, sans avoir à rediriger tout le dialogue.

### 第 5 步: remplacement pour la production de contrôles de point de conservation (swap the checkpointer for production)

```python
from langgraph.checkpoint.postgres import PostgresSaver

with PostgresSaver.from_conn_string("postgresql://...") as checkpointer:
    checkpointer.setup()
    app = graph.compile(checkpointer=checkpointer)
```

已有SQLite、Redis 和 Postgres 实现──`MemorySaver`Pour tester, tout ce qui doit être redémarré dans le cas de la conservation des données doit être utilisé en vrac.

## 技能(La compétence)

> Le design est un concept de construction de l'intelligence.`while True`Le cycle

Utilisation de LangGraph 前,花 60 秒完成设计:

1. **命名节点。**Chaque décision indépendante ou action ayant des effets secondaires est un élément, par exemple, un outil de pensée intelligent, un outil d'exécution, un outil de révision, un outil de réponse, un outil de production.
2. **声明状态。**Utilisez le plus petit type de dicton, et ne mettez pas tout le contenu dans la liste.`messages`Les tâches spécifiques sont en cours de promotion au niveau supérieur, par exemple dans le travail.`plan`- Je suis là.`budget`- Le compteur`retrieved_docs`- Je suis en train de faire une liste.
3. **画出边。**À moins que l'étape suivante ne soit basée sur le modèle de sortie, ou l'utilisation de la position statique.
4. **预先选择检查点保存器。**测试使用 `MemorySaver`, d'autres scénarios utilisent Postgres、Redis ou SQLite。 sans conservateur, ne pas livrer, car cela signifie impossible à récupérer、 impossible à interrompre、 impossible à voyager dans le temps。
5. **在工具执行前决定中断，而不是执行后。**L'approbation sera placée sur le côté du point d'utilisation avec des effets secondaires, afin de le supprimer avant de causer des dommages; l'expérience sera placée sur le côté extérieur du modèle, afin de rejeter les erreurs de traitement à faible coût.
6. **默认使用流式传输。**Utilisation de l' UI `mode="updates"`; modèle de l'utilisation de la même langue`mode="messages"`; complet rapidement utilisé pendant l'évaluation `mode="values"`Il y a une autre.

拒绝交付没有检查点保存器的 LangGraph 智能体──拒绝交付后后*才中断的智能体──拒绝交付未使用`add_messages`作为归约器的 `messages`Je suis en train de vous dire:

## 练习(Les exercices)

1. **简单。**Utilisation de l'outil de calcul et de l'outil de recherche de pages Web pour réaliser les quatre points ci-dessus ReAct 图──验证两轮对话 `list(app.get_state_history(config))`Au moins, retournez à quatre points de contrôle.
2. **中等。**- Je suis là.`agent`之前运行的 `planner`节点, sera structurée `plan: list[str]`写入状态――让 `agent`标记已完成计划步骤── si le point de contrôle est rétabli `plan`丢失,即归约器配置错误,则让测试失败.
3. **困难。**构建监督者图,使用 `Send`Dans trois petits dessins`researcher`- Je suis là.`writer`- Je suis là.`reviewer`) entre les routes. Chaque image a son propre état et un enregistrement de points de contrôle.`interrupt_before=["writer"]`, faire en sorte que l'homme puisse approuver le rapport de recherche.

## 关键术语(Conditions clés)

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

## 延伸阅读(Profondir la lecture)

- [LangGraph 文档（documentation）](https://langchain-ai.github.io/langgraph/):StateGraph、归约器、检查点保存器和中断的权威参考──
- [LangGraph 概念：状态、归约器、检查点保存器（state, reducers, checkpointers）](https://langchain-ai.github.io/langgraph/concepts/low_level/)Le modèle de l'intelligence est directement issu de cette classe.
- [LangGraph 持久化与检查点（Persistence and Checkpoints）](https://langchain-ai.github.io/langgraph/concepts/persistence/):Postgres、SQLite、Redis 存储、检查点命名空间和线程 ID 的详细说明──
- [LangGraph 人类在环（Human-in-the-loop）](https://langchain-ai.github.io/langgraph/concepts/human_in_the_loop/)- Le numéro de la liste:`interrupt_before`- Je suis là.`interrupt_after`- Je suis là.`Command(resume=...)`Et le mode de l'état de l'édition.
- [Yao 等，《ReAct：协同语言模型中的推理与行动》（ReAct: Synergizing Reasoning and Acting in Language Models，ICLR 2023）](https://arxiv.org/abs/2210.03629): chaque LangGraph   智能体实现的模式; lire pour comprendre la base de la trajectoire de la logique ⋅
- [Anthropic：构建有效智能体（Building effective agents，2024 年 12 月）](https://www.anthropic.com/research/building-effective-agents): quand choisir la chaîne, le routeur, l'éditeur et le travailleur, l'évaluateur et l'optimisateur, etc.
- 阶段 11 · 09(函数调用,Function Calling): chaque LangGraph 智能体节点复用工具调用原语。
- 阶段 11 · 14(模型上下文协议,Model Context Protocol): par le biais de MCP 适配器接入 LangGraph `ToolNode`Les outils externes sont trouvés.
- 阶段 11 · 17(智能体框架权衡,Agent framework tradeoffs):何时应选择LangGraph,而不是CrewAI、AutoGen或Agno。
