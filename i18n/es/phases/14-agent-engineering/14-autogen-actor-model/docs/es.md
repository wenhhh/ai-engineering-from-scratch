# 智能体的参与者模型:异步消息与带类型运行时(El modelo de actores para agentes  Mensajes sincronizados y tiempos de ejecución de tipo)

> El proyecto de desarrollo de un sistema de gestión de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de

**Type:** Learn + Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** 阶段 14 · 01（智能体循环，Agent Loop）、阶段 14 · 12（工作流模式，Workflow Patterns）
**Time:** ~75 分钟

## 学习目标 (Objetivos de aprendizaje)

- 描述参与者模型(Actor modelo):智能体即参与者,消息是唯一进程间通信(IPC)方式, cada participante está aislado de la situación.
- Explicar tres capas de API de AutoGen v0.4:Core,AgentChat y Extensiones, así como sus respectivos usos.
-  Explicar por qué se transmitirá el mensaje con el entendimiento, puede proporcionar fallas de aislamiento y la naturaleza 
- Cuando se realiza la ejecución de los participantes con Python standards library, el proceso de evaluación de código de dos cuerpos inteligentes se trasladará a él.

## 问题(El problema)

La mayoría de los sistemas inteligentes son simultáneos: uno produce un sistema inteligente, otro consume, todo está en ruido.

La respuesta de AutoGen v0.4 es el modelo de participante. Cada cuerpo inteligente es participante de una caja de recepción privada. La información es el único modo de comunicación, el funcionamiento será entregado y comprendido.

## 概念(El concepto)

### 参与者(Actores)

参与者拥有:

- En estado privado, el exterior no puede acceder directamente.
- 收件箱(Inbox), es decir, la línea de mensajes.
-  procesador:`receive(message) -> effects`, el efecto puede ser 回复发送给其他参与者创建新参与者更新状态停止自──

Dos participantes no pueden compartir su memoria, sólo pueden enviar mensajes.

### Tres capas de API (en inglés)

AutoGen v0.4 se dividirá en tres niveles:

1. **Core。**底层参与者框架,包含 `AgentRuntime`¿Qué es esto?`Agent`¿Qué es esto?`Message`¿Qué es esto?`Topic`◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊   ◊ ◊ ◊     ◊ ◊    ◊ ◊     ◊      ◊     ◊            ◊                                                                                                                                   
2. **AgentChat。**任务驱动的高层 API, sustituir v0.2 de ConversableAgent──包含 `AssistantAgent`¿Qué es esto?`UserProxyAgent`¿Qué es esto?`RoundRobinGroupChat`¿Qué es esto?`SelectorGroupChat`¿Qué es eso?
3. **Extensions。**集成层, incluido OpenAI、Antropic、Azure、工具和记忆──

### ¿Por qué es importante desacoplarse?

En el modelo 0.2,调用 `agent_a.chat(agent_b)`El agente se encuentra en el mismo sitio hasta que el agente regrese.`send(agent_b, msg)`El mensaje se enviará inmediatamente después de la caja de recepción del agente.

- **故障隔离（Fault isolation）。**智能体 B 崩 不会 hacer que el inteligente cuerpo A 崩; cuando se ejecuta captura el fracaso del procesador B, vuelve a decidir cómo manejar, como el registro、重试、送入死信队列。
- **自然并发（Natural concurrency）。**Al mismo tiempo, hay muchas noticias en camino, diferentes participantes y distribuidores de procesamiento de sus propias cajas de entrada.
- **适合分布式（Distribution-ready）。**Ya sea que el participante esté en el mismo proceso o en otra máquina de transmisión, la caja de recepción + transmisión son todos los mismos abstractos.

### 拓(Topologías)

- **RoundRobinGroupChat。**智能体按固定顺序轮流执行──
- **SelectorGroupChat。**选择器智能体根据对话上下文决定下一位执行者──
- **Magentic-One。**面向网页浏览、代码执行、文件处理的参考多智能体团队,建立在 AgentChat 之上──

### 可观测性 (Observabilidad)

Introducción a la tecnología de comunicación en el mundo del transporte electrónico (OTP)`gen_ai.*`属性──

### 状态:维护模式(Estado: modo de mantenimiento)

A principios de 2026, AutoGen v0.7.x  ha sido establecida, disponible para investigación y prototipos. Microsoft  ha desarrollado un enfoque de desarrollo hacia la producción de productos posteriores a Microsoft Agent Framework.

```figure
actor-mailbox
```

## 动手实现(Construirlo)

`code/main.py`实现标准库参与者运行时:

- `Message`:带类型载荷,包含 `sender`¿Qué es esto?`recipient`¿Qué es esto?`topic`¿Qué es esto?`body`¿Qué es eso?
- `Actor`:带 `receive(message, runtime)`De los tipos de abstracciones.
- `Runtime`En el caso de los casos de muerte, el número de casos de muerte es de aproximadamente un millón de personas.
- 双参与者演示:`ReviewerAgent`评审代码,`ChecklistAgent`运行检查清单; dos partes intercambiaron noticias hasta alcanzar el acuerdo.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

轨迹展示消息投递、un participante ocurrió un fallo simulado y otro no se desplomó, así como las partes recibieron una conclusión común―

## 实际应用(Use It)

- **AutoGen v0.4/v0.7**(维护中): apoyo estable a la investigación, el tipo original y el modelo multi-inteligente.
- **Microsoft Agent Framework**Producción rector, 2025 年 10 月公开预览; en la actualizada API utilizar el mismo modelo de participantes ideas。
- **LangGraph 群体拓扑（Swarm topology）**(第 13 课): a través de la compartición de herramientas de comunicación para lograr un modelo similar.
- **自定义参与者运行时（Custom actor runtime）**: necesita un determinado transmisor, como NATS, RabbitMQ, gRPC.

## 交付成果(Envío)

`outputs/skill-actor-runtime.md`Para determinar las tareas de múltiples cuerpos inteligentes para generar el mínimo de participantes en el tiempo de ejecución y el equipo de modelos, puede elegirse RoundRobin o Selector.

## 练习(Ejercicios)

1. 添加死信队列(Dead-letter queue,DLQ): ¿Cuál es la frecuencia de los procesadores lanzarse en forma inusual, pasará por el tiempo, para que se realicen controles artificiales?
2.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              `SelectorGroupChat`El usuario de la página web de la página web de la empresa puede acceder a la página web de la página web de la página web de la empresa.
3. 添加分布式传输: utilizar JSON-over-HTTP  servidor sustituir el proceso dentro de la cola, para que el participante pueda operar en diferentes procesos.
4. Para cada mensaje en OTel 跨度, o sin operación sustituta de realización.`gen_ai.agent.name`¿Qué es esto?`gen_ai.operation.name`¿Qué es eso?
5. 阅读AutoGen v0.4 架构文章──将玩具实现迁移到真实 `autogen_core`¿Qué cosas se te han olvidado de las que son importantes para la producción?

## 关键术语(Términos clave)

| 术语（Term） | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 参与者（Actor） | “智能体” | 私有状态 + 收件箱 + 处理器，没有共享内存 |
| 消息（Message） | “事件” | 带类型载荷，是参与者唯一交互方式 |
| 收件箱（Inbox） | “邮箱” | 每参与者的待处理消息队列 |
| 运行时（Runtime） | “智能体宿主” | 路由消息并隔离故障的事件循环 |
| 主题（Topic） | “通道” | 参与者间命名的发布订阅路由 |
| 故障隔离（Fault isolation） | “让它崩溃” | 单个参与者失败不会使其他参与者崩溃 |
| RoundRobinGroupChat | “固定轮转团队” | 智能体按顺序轮流执行 |
| SelectorGroupChat | “上下文路由团队” | 选择器决定下一位执行者 |
| Magentic-One | “参考团队” | 面向网页、代码、文件的多智能体团队 |

## 延伸阅读(Lea más)

- [AutoGen v0.4，Microsoft Research](https://www.microsoft.com/en-us/research/articles/autogen-v0-4-reimagining-the-foundation-of-agentic-ai-for-scale-extensibility-and-robustness/): rediseñar artículos
- [LangGraph 概览（Overview）](https://docs.langchain.com/oss/python/langgraph/overview)El proyecto de ley de la Unión Europea (UE) se ha desarrollado en el marco de la cooperación internacional.
- [OpenTelemetry GenAI 语义约定（Semantic conventions）](https://opentelemetry.io/docs/specs/semconv/gen-ai/)AutoGen 默认输出跨度──
