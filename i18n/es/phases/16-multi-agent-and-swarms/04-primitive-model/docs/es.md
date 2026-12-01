# 多智能体原语模型 (El modelo primitivo multi-agente)

> 只有四种原语(Primitivo):智能体(Agent) 交接(Handoff) 共有状态(Shared state) y编排者(Orchestrator)  ellas张成四维设计空间,2026 lanzado año principal多智能体框架(AutoGen、LangGraph、CrewAI、OpenAI Agents SDK、Microsoft Agent Framework) son uno de los puntos.

**Type:** Learn
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** Phase 14 智能体工程（Agent Engineering）, Phase 16 · 01 为什么使用多智能体（Why Multi-Agent）
**Time:** ~60 分钟

## 问题(Problema)

Cada seis meses se publica un nuevo marco multiinteligente: AutoGen de 2023; CrewAI de 2024. LangGraph de 2024; y OpenAI Swarm de 2025. Google ADK de abril de 2026.

个个学习会让你疲于奔命――API看起来不同,文档对智能体的定义也不一致――un marco de compartir内存 se llama黑板, otro se llama消息池, otro se llama状态图, otro se llama StateGraph──

No es así. Bajo el modelo de marketing, cuatro idiomas originales son estables.

## 概念(Concepto)

### El cuatro primitivos)

1. **智能体（Agent）**El sistema de información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información.
2. **交接（Handoff）**El control se transfiere de un organismo inteligente a otro en un mecanismo estructurado, que es volver a utilizar los nuevos instrumentos del organismo inteligente, o a saltar a pie de la hoja.
3. **共享状态（Shared state）**El sistema de datos de la memoria de datos es el sistema de datos de datos de la información de la información.
4. **编排者（Orchestrator）**La estructura de los grupos de grupos es la siguiente: decide下一位发言人的一方──可选显式图(确定性) LLM 发言人选择器(柔性) 上一位发言人交接调用(OpenAI Swarm), o队列调度器(群体架构) 

Esto es todo el espacio de diseño. Cada marco tiene un valor de referencia, el resto es sólo la lenguaje de superficie.

### 2026 年框架如何映射到原语(Cómo cada marco 2026 se mapea a él)

| 框架 | 智能体 | 交接 | 共享状态 | 编排者 |
|-----------|-------|---------|--------------|--------------|
| OpenAI Swarm / Agents SDK | `Agent(instructions, tools)` | 工具返回 Agent | 调用者负责 | LLM 的下一次交接调用 |
| AutoGen v0.4 / AG2 | `ConversableAgent` | GroupChat 中的发言者选择器 | 消息池 | 选择函数（LLM 或轮询） |
| CrewAI | `Agent(role, goal, backstory)` | `Process.Sequential / Hierarchical` | 串联 Task 输出 | 管理者 LLM 或静态顺序 |
| LangGraph | 节点函数 | 图边 + 条件 | `StateGraph` 归约器（Reducer） | 图本身，确定性 |
| Microsoft Agent Framework | 智能体 + 编排模式 | 依模式而定 | 线程 / 上下文 | 依模式而定 |
| Google ADK | 智能体 + A2A 卡片 | A2A 任务 | A2A 交付物 | 宿主决定 |

La diferencia superficial parece grande, pero la parte inferior es la misma de cuatro dimensiones.

### ¿Por qué es importante?

Después de lo que se dice, el marco de comparación se convierte en simple:

- ¿Es que el programa de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de ley de la ley de ley de la ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de
- 共享状态包含完整历史(GroupChat), ¿o es que es un proyecto de vídeo?
- ¿Es que el equipo de equipo de los organizadores de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de las organizaciones de la organización de la organización de la organización de la organización de las organizaciones de la organización de las organizaciones de la organización de las organizaciones de la organización de las organizaciones de la organización de las organizaciones de la organización de las organizaciones de las organizaciones de las organizaciones de las organizaciones de las organizaciones de las organizaciones de las organizaciones de las organizaciones de las organizaciones de las organizaciones de los Estados de los Estados Unidos de los Estados Unidos de los Estados Unidos de Estados Unidos de Estados Unidos de América (PA de América (PAA) se ha hecho?

Estos tres problemas pueden resolverse en un marco de elección de un 80% de la opinión. Deje de buscar el mejor marco multiinteligente, y empiece a pensar en el diseño de los eje de la posición que realmente te preocupa.

### 无状态的洞见 (La visión sin estado)

Además del estado compartido, cada tipo de lengua original es inestable.**系统中唯一有状态的事物就是共享状态。**Todos los errores que hay que preocuparse por ellos están aquí: memorias de intoxicación, 15o curso) 、 noticias de clasificación, edición de gestión, escribir en la lucha contra la droga.

藏共享状态的框架(Swarm) pone el problema en el rodaje.

### 单个原语的剖析(Anatomía de un solo primitivo)

#### 智能体(Agencia)

```
Agent = (system_prompt, tools, model, optional_name)
```

没有记忆,没有状态――系统提示词和工具的两个智能体可以互换――看似属于每个智能体的状态,实际上都在共享状态或交互协议中――

#### 交接(Handoff)

```
Handoff = (from_agent, to_agent, reason, payload)
```

Tres tipos de realización:

- **函数返回（Function return）**El sistema de inteligencia es un sistema de inteligencia que se utiliza para crear un sistema de inteligencia.
- **图边（Graph edge）**:LangGraph──边是声明式的,LLM 产出一个值,条件根据此选择下一节点──
- **发言者选择（Speaker selection）**AutoGen GroupChat── seleccionar funciones有时本身就是LLM 调用)读取消息池,选择下一位发言人──

#### 共享状态(Estado compartido)

```
SharedState = { messages: [], artifacts: {}, context: {} }
```

Al menos contiene una lista de mensajes, que normalmente incluye también entregas estructuradas de objetos (MCP 向量数据库) 

Hay dos tipos de exposiciones:**完整消息池（Full pool）**, cada inteligente ve todas las noticias;**投影（Projected）**, el sistema inteligente ve un rango de papel limitado.

#### 编排者 (Orquesta)

```
Orchestrator = ({state, last_speaker}) -> next_agent
```

Cuatro formas:

- **静态（Static）**:图在构建时固定(Langgraph 确定性模式、CrewAI Sequential)
- **LLM 选择（LLM-selected）**El nombre de la persona que ha sido nombrada en el documento es:
- **交接驱动（Handoff-driven）**El equipo de inteligencia de la empresa de inteligencia de la compañía de inteligencia de la compañía de inteligencia de la compañía de inteligencia de la compañía de inteligencia de la compañía de inteligencia de la compañía de inteligencia de la compañía de inteligencia de la compañía de inteligencia de la compañía de inteligencia de la compañía de inteligencia de la compañía de inteligencia de la compañía de inteligencia de la compañía de inteligencia de la compañía de inteligencia de la compañía de inteligencia de la compañía de inteligencia de la compañía de inteligencia de la compañía de inteligencia de la compañía de inteligencia de la compañía de inteligencia de la compañía de inteligencia de la compañía de inteligencia de la compañía de la compañía de inteligencia de la compañía de inteligencia de la compañía de la compañía de inteligencia de la compañía de la compañía de inteligencia de la compañía de la compañía de la compañía de inteligencia de la compañía de la compañía de la compañía de inteligencia de la compañía de la compañía de la compañía de la compañía de inteligencia de la compañía de la compañía de la compañía de la compañía de la compañía de inteligencia de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de inteligencia de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la compañía de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de
- **队列驱动（Queue-driven）**El trabajo de los trabajadores se realiza en la línea de trabajo compartida, no hay un alto nivel de trabajo en la línea de trabajo.

### 框架间的变化(Qué cambios hay entre los marcos)

Después de determinar el idioma original, el resto de decisiones de diseño son:

- **记忆策略（Memory strategy）**El estado temporal es el de la máquina de control de tiempo.
- **安全边界（Safety boundary）**Quien puede ratificar el contacto, es el hombre en el círculo.
- **成本核算（Cost accounting）**El presupuesto de cada cuerpo inteligente.
- **可观测性（Observability）**: Seguimiento de la comunicación, mantenimiento del estado para volver a ponerlo en marcha.

Todo esto puede realizarse en el idioma original, no hay uno que sea nuevo.

```figure
a5-primitive-radar
```

## 动手实现(Construirlo)

`code/main.py`Utilizando aproximadamente 150 páginas de Python                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     

文件导出:

- `Agent`: contenen nombre、 sistema提示词、工具、策略函数的数据类──
- `Handoff`: regresar a la función del nuevo cuerpo inteligente.
- `SharedState`Por el camino de seguridad.
- `Orchestrator`: Tres tipos de cambios, es decir:`StaticOrchestrator`¿Qué es esto?`HandoffOrchestrator`¿Qué es esto?`LLMSelectorOrchestrator`(模拟)

演示用三种编排者运行同一条三智能体流水线(研究 → 写作 → 评审),最后印印消息池──可以看,输出差异只在*谁选择下一位*; los cuerpos inteligentes de cada operación son completamente idénticos al estado compartido──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

预期输出: tres veces el editor ejecuta, cada uno de los modelos una vez, cada uno imprime su mensaje final.

## 实际应用(Use It)

`outputs/skill-primitive-mapper.md`Es leer cualquier código de código multi-inteligente o archivo de marco y volver a las habilidades de la maquetación en cuatro idiomas.

## 交付成果(Envío)

 adopta un nuevo marco previo, escribe su original                                                                                                                                                                                                                                                        

Cuando un nuevo miembro se une a la red, primero se inicia la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de la red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de

## 练习(Ejercicios)

1. Usando diferentes estrategias inteligentes `code/main.py`Tres veces, observar cómo los organizadores eligen cambiar los funcionamientos de los cuerpos inteligentes.
2. 实现第四种编排者:智能体轮询共享状态领取工作的队列驱动模式――¿Qué puede ocurrir de muerte en el bloqueo, cómo detectar?
3. 将 LangGraph 快速入门(https://docs.langchain.com/oss/python/langgraph/workflows-agents）重写为四原语形式。哪些LangGraph 抽象一一对应, ¿cuál es el empaque más fácil?
4. 阅读 OpenAI Swarm示例指南(https://developers.openai.com/cookbook/examples/orchestrating_agents）。指出Swarm 让哪种原语最易用,哪种又推给调用者──
5. En el cuadro se encuentra un marco de estado compartido completamente oculto.

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 智能体（Agent） | “带工具的 LLM” | `(system_prompt, tools, model)` 三元组，无状态。 |
| 交接（Handoff） | “控制权转移” | 指明下一智能体和可选有效载荷的结构化调用。三种实现：函数返回、图边、发言者选择。 |
| 共享状态（Shared state） | “记忆”/“上下文” | 多智能体系统唯一有状态的部分，即消息池或黑板。 |
| 编排者（Orchestrator） | “协调者” | 决定谁接着运行的一方：静态图、LLM 选择器、交接驱动或队列驱动。 |
| 原语（Primitive） | “抽象” | 每个框架参数化的四个维度之一，不是框架特性。 |
| 消息池（Message pool） | “共享聊天历史” | 保存完整历史的共享状态，易理解但扩展性差。 |
| 投影状态（Projected state） | “限定范围的视图” | 共享状态中面向特定角色的视图。可扩展，需要模式设计。 |
| 发言者选择（Speaker selection） | “谁接着说” | 由函数（通常为 LLM）从群组中选出下一智能体的编排模式。 |

## 延伸阅读(Lea más)

- [OpenAI 示例指南：编排智能体，例程与交接（Orchestrating Agents — Routines and Handoffs）](https://developers.openai.com/cookbook/examples/orchestrating_agents): el más claro del que se puede hablar sobre el
- [AutoGen 稳定版文档（AutoGen stable docs）](https://microsoft.github.io/autogen/stable/):GroupChat + 发言人选择是 LLM 选择式编排的参考
- [LangGraph 工作流与智能体（LangGraph workflows and agents）](https://docs.langchain.com/oss/python/langgraph/workflows-agents): Estatus de distribución de imágenes y de distribución basado en el redator
- [CrewAI 简介（CrewAI introduction）](https://docs.crewai.com/en/introduction):角色、目标、背景故事智能体, secuenciales / jerárquicos 流程
- [AG2，社区延续的 AutoGen（community AutoGen continuation）](https://github.com/ag2ai/ag2)Microsoft va a convertir la versión 0.4 en un sistema operativo de AutoGen v0.2
