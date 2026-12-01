# 智能体框架权衡:图、角色与参与者编排(Agente Marco de Compras  Gráfico, papel y orquestación de actores)

> Cada marco muestra la misma demostración: el estudio de los informes de generación de cuerpos inteligentes, también oculta el mismo problema: el estado de los modelos y la clasificación de los niveles de conflicto entre sí.

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 11 · 09（函数调用，Function Calling）、阶段 11 · 16（LangGraph）
**Time:** 约 45 分钟

## 问题(El problema)

Usted tiene una tarea que necesita varias veces para el LLM. Puede ser un asistente de trabajo de investigación: planificación, búsqueda, resumen, cita; también puede ser un asistente de revisión de código: resolver diferencias, comentarios, reparaciones, verificación; también puede ser un asistente de turnos para el planeamiento de vuelos, redacción de mensajes y presentación de informes.

Tres días después, descubres que el abstracto del marco tiene una fuga de información. La Abstracción filtrada. La tripulación ofrece un papel, pero los investigadores necesitan un plan estructurado para entregarlo al autor. Cuando el abstracto te impide. AutoGen ofrece un chat inteligente, pero no tiene un estado de equilibrio, por lo que tu punto de control es simplemente un diario de diálogo en secuencia. La LangGraph proporciona un estado de equilibrio, que te requiere que sepases lo que hace el cuerpo inteligente. No se puede dar un nombre para cada transferencia.

La solución no es elegir el mejor marco, sino hacer que el marco de base se ajuste a la estructura del problema.

## 概念(El concepto)

![智能体框架矩阵：核心抽象与问题结构](../assets/framework-matrix.svg)

Cuatro marcos se basan en la edición de 2026 y su abstracción central no es la misma.

| 框架 | 核心抽象 | 最适合 | 最不适合 |
|-----------|------------------|----------|-----------|
| **LangGraph** | `StateGraph`：类型化状态、节点、条件边、检查点保存器（Checkpointer）。 | 具有显式状态和人类在环（Human-in-the-loop）中断的工作流；需要时间旅行（Time-travel）调试的生产智能体。 | 拓扑未知、松散且由角色驱动的头脑风暴。 |
| **CrewAI** | `Crew`：角色（目标、背景故事）、任务、流程（顺序或层级）。 | 具有简短线性或层级计划的角色扮演、人格驱动工作流。 | 超出团队轮次历史的状态需求；复杂分支。 |
| **AutoGen** | 成对的 `ConversableAgent`：两个或更多智能体轮流发言，直到满足退出条件。 | 思考从聊天中涌现的多智能体*对话*，例如教师与学生、提案者与批评者、执行者与审查者。 | 已知有向无环图（DAG）的确定性工作流；任何需要跨重启持久状态的场景。 |
| **Agno** | `Agent`：单个 LLM + 工具 + 记忆，可组合成团队。 | 快速构建单智能体和轻量团队；多模态能力强，且内置存储驱动。 | 具有自定义归约器（Reducer）、深层显式分支的图。 |

### 抽象的实际含义(Qué significa realmente "abstracción")

El abstracto central del marco es lo que se pinta en la tabla blanca.

- **LangGraph**→ 你画一张图──节点是步骤,边是转移, cada posición tiene un tipo de objeto.
- **CrewAI**→ Usted pinta la estructura de la organización. Cada papel tiene un lugar en el que se le asigna una tarea.
- **AutoGen**→ Tú dibujas un fragmento de Slack 私信── dos cuerpos inteligentes se envían mensajes, necesitan un presentador cuando vuelvan a unirse al tercer.
- **Agno**→ Tú dibujas un cuadro de herramientas en el cuadro. Tú dibujas un cuadro de herramientas en el cuadro.

### 状态问题 (la pregunta del estado)

La mayoría de los modelos de marco de trabajo en el entorno de producción no funcionan, todo ocurre en la gestión del estado.

- **LangGraph。**类型化状态`TypedDict`O Pydantic 模型) 、逐字段归约器,以及一等检查点保存器(SQLite、Postgres、Redis) ⋅ recuperación、中断和时间旅行能力自然具备──*参见阶段 11 · 16──*
- **CrewAI。** estado a través `context`字段以字符串形式 entre tareas, o por`output_pydantic`结构化传递──没有开箱即便的每团队持久存储; si el equipo tiene que recuperarse después de reiniciar, tienes que auto-conseguir──
- **AutoGen。** estado es chat historia y usuario definido `context`🏻                                                                                                                                                                                                                                                              
- **Agno。** Por el `storage=`Se puede utilizar un sistema de almacenamiento de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de cuyo de cuyo de cuyo de cuyo`Agent`, conversación y memoria del usuario se perpetuará automáticamente.

### 分支问题(La pregunta de ramificación)

Cada cuerpo inteligente con un poco de complejidad está dividido. Es importante que decida quién se dividirá.

- **LangGraph**Por ejemplo, el sistema de control de datos de un sistema de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de cuyo cuyo cuyo cuyo cuyo cuyo cuyo cuyo cuyo cuyo cuyo cuyo cuyo cuyo cuyo cuyo cuyo cuyo cuyo cuyo cuyo cuyo cuyo cuyo cuyo cuyo cuyo cuyo cuyo cuyo cuya cuya cuya cuya cuya cuya cuya cuya cuya cuya cuya cuya cuya cuya cuya cuya cuya cuya cuya cuya cu
- **CrewAI**El modelo de nivel es decidido por el gerente, el modelo de orden es decidido por usted en la construcción.
- **AutoGen**El número de personas que hablan en el mundo de la inteligencia es el número de personas que hablan en el mundo de la inteligencia.`GroupChatManager`选择下一位发言人; puedes escribir con la mano `speaker_selection_method`Pero es un proceso de LLM.
- **Agno**El equipo tiene un coordinador, un conductor, un modelo de autor, más allá de estos modelos, y es responsable por el desarrollador.

### 可观测性问题 (la pregunta de observabilidad)

- **LangGraph**Por ejemplo, el sistema de detección de datos de los puntos de contacto de los usuarios de la red de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de
- **CrewAI**Desde finales de 2025 se iniciará OpenTelemetry como una de las primeras capacidades, y se integrará con Langfuse、Phoenix、Opik、AgentOps 集集集──
- **AutoGen**Por el camino .`autogen-core`集成 OpenTelemetry;AgentOps 和 Opik 提供连接器──追踪粒度是每条智能体消息,而不是每节点──
- **Agno**:内置 `monitoring=True`标记和 OpenTelemetry 导出器; 与Langfuse 紧密集成提供会话追踪──

### 成本与延迟(Costo y latencia)

Cuatro marcos aumentarán la unilateral de la utilización de los gastos, incluyendo la lógica, la experiencia y la secuenciación de los gastos.`GroupChatManager`También es así. LangGraph sólo se escribe.`llm.invoke`El consumo local de energía en Agno es de aproximadamente un millón de millones de dólares.

Cuando el costo de operación es importante, priorizar el uso de una ruta explícita, como LangGraph y AutoGen.`speaker_selection_method`, en lugar de por LLM 选择路由──

### 互操作性(Interoperabilidad)

- **LangGraph**¿ Qué es esto ?**LangChain**La aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la ley en la ley en la ley en la ley en la ley en la ley en la ley en la ley en la ley en la ley en cuestión de la ley en cuestión de la aplicación de la ley en cuestión de la aplicación de la ley en cuestión de la aplicación de la ley en cuestión de la ley en cuestión de la aplicación de la ley en cuestión de la ley en cuestión de la ley en cuestión de la ley en cuestión de la ley en cuestión de la ley en cuestión de la aplicación de la ley en cuestión de la ley en cuestión de la ley en cuestión de la ley en cuestión de la ley en cuestión de la ley en cuestión de la ley en cuestión de la ley en cuestión de la ley en cuestión de la ley en la ley.
- **CrewAI** 工具继承                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        `BaseTool`La cadena larga, el índice de llamas y el instrumento MCP pueden ser adaptados a todo el mundo.`allow_delegation=True`实现团队之间的委派 (delegación) ⋅
- **AutoGen**¿ Qué es esto ?`FunctionTool` empaquetado en cualquier Python, objetos de ajuste; hay MCP 适配器──其智能体间交互模式与AG2 生态紧密合──
- **Agno**¿ Qué es esto ?`@tool`装饰器或BaseTool 子类;MCP 适配器; herramientas que pueden ser compartidas entre el cuerpo inteligente y el equipo.

## 技能(La Habilidad)

> Puedes explicar con una frase, por qué un marco se adapta a un problema de un cuerpo inteligente.

构建前检查清单:

1. **画出结构。**¿Es un tipo de personaje que tiene un equipo de trabajo? ¿Es un equipo de trabajo?
2. **决定谁选择分支。**开发者决定 → LangGraph;经理智能体决定 → CrewAI 层级模式;聊天中涌现 → AutoGen;工具调用决定 → Agno。
3. **检查状态需求。**¿Necesita una interrupción artificial en el funcionamiento desde el punto de control hasta el punto de recuperación?
4. **检查成本预算。**LLM 选择路由会在每轮消耗额外词元──如果智能体每天运行数千次,优先使用显式路由──
5. **计入框架开销。**Cada marco es una dependencia extra. Si la tarea es sólo dos veces LLM y una herramienta, escribir 30 行 puro Python y así; no hay marco que no usar marco es más barato.

Antes de poder dibujar un cuadro de estructuras organizativas, charlas o cuadros de cuerpos inteligentes, no te apresures a usar un marco.

## 决策矩阵 (La matriz de la decisión)

| 问题结构 | 首选框架 | 原因 |
|---------------|---------------------|-----|
| 具有类型化状态、人工审批且长时间运行的工作流 DAG | LangGraph | 一等状态、检查点保存器、中断和时间旅行。 |
| 角色分工明确的研究或写作流水线 | CrewAI 顺序模式，或 LangGraph 子图 | CrewAI 中按任务分配角色很容易表达；分支复杂后用 LangGraph 扩展。 |
| 提案者与批评者，或教师与学生对话 | AutoGen | 双智能体聊天是其原生结构。 |
| 具有工具、会话和记忆的单智能体 | Agno | 配置最精简，内置存储和记忆。 |
| 带归约器的数千路并行扇出 | LangGraph + `Send` | 四者中唯一提供一等并行分派 API 的框架。 |
| 快速原型，不想绑定框架 | 纯 Python + 供应商 SDK | 不使用框架就是最快的框架。 |

```figure
l5-framework-fit
```

## 练习(Ejercicios)

1. **简单。** Para la misma tarea estudiar Antropic 总部, escribir un 200 词简报并引用来源,分别使用LangGraph (la tarea de planificación, búsqueda, escritura, citar cuatro puntos) y CrewAI (la tarea de investigadores, autores, editores y editores) realizar.
2. **中等。**Usando AutoGen(Researchers y autores, editado por `GroupChat`加入) 和 Agno(具有 `search_tools`¿Qué es esto?`write_tools`Y se puede decir que el sistema de gestión de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de
3. **困难。**构建决策树脚本                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      `pick_framework.py`,接收简短问题描述, JSON 为 `{has_typed_state, has_roles, has_dialogue, has_parallel_fanout, needs_resume}`, retorno a la recomendación y una frase de razones.

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 编排（Orchestration） | “智能体如何协调” | 决定下一个运行哪个节点、角色或智能体的层。 |
| 持久状态（Durable state） | “重启后恢复” | 在进程终止后仍保留的状态，附着于检查点或会话存储。 |
| LLM 选择路由（LLM-selected routing） | “让模型决定” | 规划器 LLM 每轮选择下一步；灵活，但每次决策都消耗词元。 |
| 显式路由（Explicit routing） | “开发者决定” | Python 函数或静态边选择下一步；成本低且可审计。 |
| 团队（Crew） | “CrewAI 团队” | 将角色、任务和流程（顺序或层级）绑定成单个可运行对象。 |
| 群聊（GroupChat） | “AutoGen 的多智能体聊天” | 具有发言者选择器、由 N 个智能体参与的受管理对话。 |
| 团队（Team，Agno） | “多智能体 Agno” | 在一组智能体上采用路由、协调或协作模式。 |
| 状态图（StateGraph） | “LangGraph 的图” | 类型化状态、节点、条件边和检查点保存器的抽象。 |

## 延伸阅读(Lea más)

- [LangGraph 文档（documentation）](https://langchain-ai.github.io/langgraph/):StateGraph、checkpoint guardador、中断和时间旅行──
- [CrewAI 文档（documentation）](https://docs.crewai.com/)Los equipos de trabajo, los flujos, los agentes, las tareas y los procesos.
- [AutoGen 文档（documentation）](https://microsoft.github.io/autogen/):ConversableAgent,Cata de grupo, equipo y herramientas.
- [Agno 文档（documentation）](https://docs.agno.com/):Agent,Equipo,Flujo de trabajo, almacenaje y memoria.
- [Anthropic：构建有效智能体（Building effective agents，2024 年 12 月）](https://www.anthropic.com/research/building-effective-agents): no depende de los modelos de los frameworks, incluyendo los elementos de la cadena de sugerencias, los métodos de trabajo, los organizadores y los trabajadores, los evaluadores y los optimizadores.
- [Yao 等，《ReAct：协同推理与行动》（ReAct: Synergizing Reasoning and Acting，ICLR 2023）](https://arxiv.org/abs/2210.03629)El ciclo de cada marco de trabajo
- [Wu 等，《AutoGen：通过多智能体对话实现下一代 LLM 应用》（AutoGen: Enabling Next-Gen LLM Applications via Multi-Agent Conversation，2023）](https://arxiv.org/abs/2308.08155): AutoGen's diseño
- [Park 等，《生成式智能体：人类行为的交互式模拟》（Generative Agents: Interactive Simulacra of Human Behavior，UIST 2023）](https://arxiv.org/abs/2304.03442)El equipo de trabajo de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la marca de la compañía de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la
- 阶段 11 · 16 Langgraph): Este curso se utiliza para comparar los
- 阶段 11 · 19(Reflexión): puede naturalmente se mapear hasta LangGraph、 pero es más difícil de mapear hasta el modelo de CrewAI。
- 阶段 11 · 22(生产可观测性,Producción observabilidad): independientemente de la elección de qué marco, cómo se le añade la observación de los puntos de observación.
