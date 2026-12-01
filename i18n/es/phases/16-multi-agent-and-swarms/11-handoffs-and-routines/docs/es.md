# 交接与例程:无状态编排                                                                                                                                                                                                                                                          

> OpenAI Swarm (OpenAI Swarm) (en inglés) (en inglés)**例程（Routine）**, es decir, como instrucciones de sistema de instrucciones + 工具;**交接（Handoff）**, es decir, regresar a otro agente. No hay ningún tipo de dispositivo de comunicación en el área de comunicación. Los sistemas de comunicación son los principales medios de comunicación de comunicación.

**Type:** Learn + Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** Phase 16 · 04 原语模型（Primitive Model）
**Time:** ~60 分钟

## 问题(Problema)

Cada marco multiinteligente requiere aprender su DSL:LangGraph 节点和边、CrewAI 团队和任务、AutoGen GroupChat 和管理者──DSL es un verdadero abstracto, pero hacer que las cosas se vean más pesadas que las necesidades reales──

Swarm contraste con su camino, utiliza el modelo de herramientas de rotación capacidad.

## 概念(Concepto)

### 两种原语(Dos primitivos)

**例程（Routine）。**definición de los roles y las herramientas disponibles en el sistema de instrucciones, se puede ver como un conjunto de instrucciones de alcance limitado: 你是分流智能体; si el usuario pregunta por el reembolso, entregue a un reembolso de un dispositivo inteligente。

**交接（Handoff）。**智能体可调用、返回新代理对象的工具──Swarm 运行时检测 检测代理 返回值,将下一轮活动智能体切换为它──

Eso es todo un abstracto.

```
def transfer_to_refunds():
    return refund_agent  # Swarm sees Agent return → switch active agent

triage_agent = Agent(
    name="triage",
    instructions="Route the user to the right specialist.",
    functions=[transfer_to_refunds, transfer_to_sales, transfer_to_support],
)
```

Se puede utilizar el sistema de instrucciones de la información de los usuarios.

### ¿Por qué es viral?

- **小型 API。**Sólo necesito aprender dos conceptos.
- **复用模型已有能力。**El uso de los instrumentos de los diferentes servicios ha alcanzado el nivel de producción.
- **没有状态机负担。**No es necesario describir el dibujo;

### 无状态权衡 (El comercio sin estado)

El marco de ejecución de la operación es el de preservar la historia de la información, pero no tiene ningún contenido.

Uno de los principales cambios en el desarrollo de OpenAI Agents SDK (en inglés) (en inglés) es el siguiente: mantener el contacto con el idioma original, a la vez que aumentar el control interno de la conversación, el mecanismo de protección y el seguimiento.

### Cuando el grupo/espargos se ajusten)

- **分流模式（Triage patterns）。**Una línea inteligente hace que el usuario se envía a un equipo inteligente especializado.
- **基于技能的交接。** tareas necesitan código para contratar a un codificador, necesitan investigación para contratar a un investigador.
- **短而有界的对话。**客服、常见问题到工单、简单工作流──

### La situación es difícil cuando la gente lucha.

- **有共享记忆的长会话。**交接将对话状态重设为新智能体提示词加历史── sin memoria de gestión del usuario, no hay un estado permanente de trans-智能体──
- **并行执行。**交接每次只换一个活动智能体――并行需要调用者编排多次 Swarm 运行――
- **审计与重放。**无状态运行难以精确重放; LLM 交接选择不确定性──

### OpenAI Agents SDK(2025 年 3 月 / marzo 2025)

Productos de producción y producción

- **会话状态（Session state）。**跨运行持久对话线程── también se puede hablar de la
- **防护机制（Guardrails）。**输入输出验证 子。
- **追踪（Tracing）。**记录每次工具调用和交接── y también en el mismo
- **交接过滤器（Handoff filters）。**Control de contacto con los demás.

Se puede conservar el lenguaje original, aumentando la facilidad de producción en torno a la función de uso.

### Swarm vs. GrupoChat

两者都用LLM 驱动路由, pero**谁选下一位**No es igual:

- GrupoChat: externa seleccionador (FUNCTION OR LLM) seleccionar el siguiente hablante.
- Swarm: Ahora el cuerpo inteligente se encuentra en el centro de la historia.

El grupo es el que decide el siguiente paso, el grupo es el que decide el siguiente paso. El grupo es el que decide el siguiente paso.`GroupChatManager`¿Qué es eso?

```figure
sw-handoff-routing
```

## 动手实现(Construirlo)

`code/main.py`Desde el 0 realizando Swarm:Agent 数据类、交接机械(工具返回 Agent) 检测智能体切换的运行循环──

演示:分流智能体路由给退款、销售或支持专职智能体── cada uno tiene herramientas, opera un ciclo de impresión en cada contacto──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

## 实际应用(Use It)

`outputs/skill-handoff-designer.md`Para determinar el diseño de las redes de tareas: ¿Qué cuerpos inteligentes?, ¿qué redes pueden ser usadas?, ¿qué redes pueden ser usadas?, ¿qué pueden ser transferidas?

## 交付成果(Envío)

检查清单:

- **交接日志。**Cada contacto escrito contiene la fuente de inteligencia, el objetivo de inteligencia, el evento de seguimiento de la siguiente imagen.
- **上下文转移规则。**Decide transferir la historia completa, recientemente, o también resumen.
- **交接防护机制。**Se debe reconocer la conexión de un equipo de trabajo con diferentes herramientas, de lo contrario se puede introducir una conexión de trabajo con otros equipos de trabajo con otros equipos de trabajo.
- **循环检测。**Dos cuerpos inteligentes que vuelven a comunicarse son fallos habituales; con el simple reciente K siguiente ciclo de inspección de inspección.
- **兜底智能体。**目標不存在時, 回到安全默认智能体──

## 练习(Ejercicios)

1. 运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py`, distribuir a los cuerpos inteligentes de devolución, confirmar la segunda ronda de actividad de cuerpos inteligentes de devolución.
2. 增加循环检测规则: Con los dos cuerpos inteligentes连连交 3 times就强制退出, diseño底行为──
3. 阅读 OpenAI Agents SDK 交接过器文档──实现交接时摘要:移交方先把上下文压缩为要点摘要,再让接收方接管──
4. Comparar con Swarm 交接与 GroupChatManager 选择器── ¿qué tipo de modalidad hace que los comentarios se injesen más seriamente, por qué?
5. 阅读 Swarm示例指南(https://developers.openai.com/cookbook/examples/orchestrating_agents），指出OpenAI Agents SDK  modificar o conservar un proyecto definido Swarm  diseño de decisiones。

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 例程（Routine） | “智能体提示词” | 系统提示词 + 工具列表，定义角色和可用交接。 |
| 交接（Handoff） | “转给另一个智能体” | 活动智能体可调用、返回新 Agent 的工具，运行时切换活动智能体。 |
| 无状态（Stateless） | “运行间没有记忆” | Swarm 不持久化任何内容，记忆由调用者负责。 |
| 活动智能体（Active agent） | “现在谁在说” | 当前持有对话的智能体，交接改变它。 |
| 上下文转移（Context transfer） | “交接带走什么” | 接收智能体可见历史的策略：完整、最近 N 条或摘要。 |
| 交接循环（Handoff loop） | “智能体来回推” | 两个智能体不断交回彼此的故障模式。 |
| OpenAI Agents SDK | “生产级 Swarm” | 2025 年 3 月继任者，在交接原语之上增加会话、防护、追踪。 |
| 交接过滤器（Handoff filter） | “转移关卡” | SDK 在交接边界检查和修改上下文的功能。 |

## 延伸阅读(Lea más)

- [OpenAI 示例指南：编排智能体，例程与交接（Orchestrating Agents: Routines and Handoffs）](https://developers.openai.com/cookbook/examples/orchestrating_agents): en referencia a la exposición
- [OpenAI Swarm 仓库（repo）](https://github.com/openai/swarm): conservación de conceptos referencia de la realización original
- [OpenAI Agents SDK 文档（docs）](https://openai.github.io/openai-agents-python/): proporcionar conversaciones y seguimiento de los sucesores de producción
- [Anthropic Claude 交接说明（handoff-in-Claude notes）](https://docs.anthropic.com/en/docs/claude-code)Claude Código 子智能体 Cómo pasar `Task`Usar el mismo modo de comunicación
