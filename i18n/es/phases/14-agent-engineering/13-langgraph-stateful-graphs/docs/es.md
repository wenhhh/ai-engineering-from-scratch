# Tiene un estado de ejecución y un punto de control.

> 智能体是状态机(State machine),节点是函数,边是转移, cada节后都保存状态检查点── cualquier fracaso es de reciente éxito de la revisión de puntos de recuperación──LangGraph es una referencia de 2026 de este modelo de clasificación de estado de nivel inferior ⋅

**Type:** Learn + Build
**Languages:** Python (stdlib)
**Prerequisites:** 阶段 14 · 01（智能体循环，Agent Loop）、阶段 14 · 12（工作流模式，Workflow Patterns）
**Time:** ~75 分钟

## 学习目标 (Objetivos de aprendizaje)

- describir LangGraph modelo central:带类型状态、函数节点、条件边和节点后检查点的状态机──
- Cuatro capacidades: 持久执行 (durable execution) 流式输出 (durable execution) 流式输出 (durable execution) 流式输出 (durable execution) 流式输出 (durable execution) 流式输出 (durable execution) 流式输出 (durable execution) 流式输出 (durable execution) 流式输出 (durable execution) 流式输出 (durable execution) 流式输出 (durable execution) 流式输出 (durable execution) 流式输出 (durable execution) 流式输出 (durable execution) 流式输出 (durable execution) 流式输出 (durable execution) 流式输出 (durable execution) 流式输出 (durable execution) 流式输出 (durable execution) 流式输出) 流式输出 (durable execution) 流式输出) 流程) 流程 (durable memory) 程内存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存存
- 解释 LangGraph 支持的三种编排拓:监督者 (Supervisor) 点对点群体 (Peer-to-peer / swarm) 分层 (Huerárquico,嵌套子图) ⋅
- Utiliza la base de estándares para lograr con el estado de tipo, condiciones y puntos de control de conservación, recuperación del ciclo de estado.

## 问题(El problema)

智能体和工作流 tienen un problema común: cuando el 40 paso de funcionamiento falla en el 38 paso, usted desea recuperarse desde el 38 paso, en lugar de volver a empezar.

La respuesta de diseño de LangGraph es: el estado es un objeto de tipo de banda igual, el cambio ocurre de forma evidente, cada nodo después de todo el tiempo de control.`load_state(session_id)`调用── también

## 概念(El concepto)

### 图(El gráfico)

图由以下内容定义:

- **状态类型（State type）。**带类型字典或 Pydantic 模型, cada punto de la página de texto de la página de texto de la página de texto de la página de texto de la página de la página de texto de la página de la página de texto de la página de la página de la página de texto de la página de la página de la página de texto de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la
- **节点（Nodes）。**纯函数 `(state) -> state_update`                                                                                                                                                                                                                                                              
- **边（Edges）。**节点之间的条件转移或直接转移──
- **入口与出口（Entry and exit）。** `START`Y `END`哨兵节点标记边界──

Por ejemplo, un cuerpo inteligente contiene`classify`¿Qué es esto?`refund`¿Qué es esto?`bug`¿Qué es esto?`sales`¿Qué es esto?`done`节点,即以图表示的路由工作流──

### 持久执行(Ejecución duradera)

Cada nodo regresa después, el estado de secuenciación de la operación, y se escribe en el punto de control de almacenamiento, puede ser utilizado en SQLite, Postgres, Redis o auto-construcción.`resume(session_id)`, en estado preciso desde la n+1 步继续──

LangGraph documentos señalan especialmente la importancia de esta capacidad para los usuarios de producción Klarna, Uber, JP Morgan, etc. La propuesta no se basa en la forma del gráfico en sí, sino en la composición de los puntos de control que reducen el costo de recuperación.

### 流式输出(Streaming)

Cada nodo puede producirse en parte de la salida. El diseño de cada nodo se transmite a los usuarios de forma fluida, haciendo que la interfaz se actualice con el diseño.

### El hombre en el círculo)

En el punto de control, el punto de almacenamiento de control hace que esto sea fácil de lograr, ya que el estado ya se ha secuenciado.

### 记忆(Memoria)

 Memoria de corto plazo se encuentra en un solo operativo, es decir, en el estado de conversación historia; memoria de largo plazo transcurso, mediante el control de puntos de almacenamiento y el mantenimiento de almacenamiento de largo plazo independiente LongGraph  mediante herramientas integradas en sistemas de memoria externos, como Mem0 o sistema de autodeterminación

### 三种拓(Tres topologías)

1. **监督者（Supervisor）。**Centro de la LLM, en el que se distribuye el material de la escuela.`langgraph-supervisor`de la `create_supervisor()`, aunque LangChain  equipo en 2026 sugiere directamente a través de herramientas de la implementación, para un mejor control sobre la siguiente.
2. **群体 / 点对点（Swarm / peer-to-peer）。**智能体 通过共享工具接口直接接口, no hay un router central.
3. **分层（Hierarchical）。**监督者管理子监督者, mediante la implementación de la

### Este modelo va a salir de error (donde este patrón va mal)

- **检查点太小（Checkpoints too small）。**Sólo conservar las rondas de conversación, hará que el estado de la herramienta y la memoria no puedan ser restauradas.
- **非确定性节点（Non-deterministic nodes）。** restablecer la hipótesis de que los puntos de entrada generan el mismo estado de actualización  随机种子、墙上时钟和外部API 必须记录
- **过度使用条件边（Over-use of conditional edges）。**Cada lado es un gráfico de la condición, es difícil de deducir el estado de la máquina.

```figure
langgraph-state
```

## 动手实现(Construirlo)

`code/main.py`实现 estándares de estado:

- `State`:带类型字典,包含 `messages`¿Qué es esto?`step`¿Qué es esto?`route`¿Qué es esto?`output`¿Qué es esto?`human_approval`¿Qué es eso?
- `Node`El estado de la información: aceptación, regreso, actualización de los textos.
- `StateGraph`:节点 + 边 + 条件边 + 运行 + 恢复。
- `SQLiteCheckpointer`(内存模拟实现): estado de secuenciación de cada punto después,`load(session_id)`Para recuperarse.
- 演示图:分类 -> 分支(退款 / 缺陷 / 销售)-> 人工门禁 -> 发送──

运行:

```
python3 code/main.py
```

轨迹展示首次运行在人工门禁处失败、持久化,然后恢复并生成最终输出──

## 实际应用(Use It)

- **LangGraph**: se puede utilizar en la producción para la realización de la producción.`create_react_agent`¿Qué es esto?`create_supervisor`O construir su propio dibujo.
- **AutoGen v0.4**(第 14 课): Face向高并发场景的参与者模型 (modelo de actor) alternativa方案──
- **Claude Agent SDK**(第 17 课):带内置会话存储的托管执行框架 (en inglés)
- **自定义（Custom）**Necesita un control preciso de la estructura del estado o de la inspección de los puntos de control.

## 交付成果(Envío)

`outputs/skill-state-graph.md`Para cualquier objetivo de ejecución, generar gráfico de estado de LangGraph, reciba un buen chequeo de punto de conservación y recuperación.

## 练习(Ejercicios)

1. 添加从                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          `classify`¿ Qué ?`end`La configuración manual es una opción de selección de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la cuadro.`route`后恢复运行──
2. Clasificar SQLite 模拟实现转换为真实SQLite 检查点存储器,测量每步序列化开销──
3. 实现并行边: dos nodos并发运行, por definición propia 约器  Reducer 合并── aquí, invariable state ¿qué valor tiene?
4. 阅读   Cómo es`langgraph-supervisor`参考文档──将玩具实现迁移到 `create_supervisor`, comparado con el trayecto de la obra.
5. 添加流式输出: cada punto de la operación cuando se produce en su estado, en aumento hasta el momento de la impresión.

## 关键术语(Términos clave)

| 术语（Term） | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 状态图（State graph） | “智能体即状态机” | 带类型状态 + 节点 + 边 + 归约器 |
| 检查点存储器（Checkpointer） | “持久化后端” | 每个节点后序列化状态，支持恢复 |
| 归约器（Reducer） | “状态合并器” | 将当前状态与节点更新组合起来的函数 |
| 条件边（Conditional edge） | “分支” | 由状态函数选择的边 |
| 子图（Subgraph） | “嵌套图” | 在另一个图中充当节点的图 |
| 持久执行（Durable execution） | “从失败中恢复” | 以精确状态从最近成功节点重新开始 |
| 监督者（Supervisor） | “路由 LLM” | 专门子智能体的中央分派器 |
| 群体（Swarm） | “点对点智能体” | 通过共享工具交接，没有中央路由器 |

## 延伸阅读(Lea más)

- [LangGraph 概览（Overview）](https://docs.langchain.com/oss/python/langgraph/overview): referencias a los archivos
- [langgraph-supervisor 参考文档（Reference）](https://reference.langchain.com/python/langgraph/supervisor/)El gobierno de la República Federal de China ha adoptado una nueva política de control de la población.
- [AutoGen v0.4，Microsoft Research](https://www.microsoft.com/en-us/research/articles/autogen-v0-4-reimagining-the-foundation-of-agentic-ai-for-scale-extensibility-and-robustness/)El modelo de participante sustituye el esquema.
- [Claude Agent SDK 概览（Overview）](https://platform.claude.com/docs/en/agent-sdk/overview)El tiempo de la vida es el tiempo de la vida.
