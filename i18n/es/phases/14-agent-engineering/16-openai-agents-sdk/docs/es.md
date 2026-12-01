# SDK de agentes de OpenAI:交接、护与追踪(Handoffs, Guardrails, Tracing)

> OpenAI Agents SDK es basado en Respuestas API de la estructura de múltiples inteligentes.`transfer_to_<agent>`La información de los datos de los usuarios se puede obtener en el sitio web de la empresa.

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 第 14 阶段 · 01（智能体循环），第 14 阶段 · 06（工具使用）
**Time:** 约 75 分钟

## 学习目标 (Objetivos de aprendizaje)

- 列出 OpenAI Agents SDK de cinco componentes básicos:
- 解释交接:为何将它建模为工具、模型看的名称形式,以及上下文如何转移──
- 区分输入护、输出护和工具护; explicación `run_in_parallel`Con el modo de bloqueo.
- Utilizaciones de la norma de implementación de la aplicación de la norma de seguimiento de la información.

## 问题(El problema)

Los inteligentes que no pueden determinar claramente el trabajo que se les ha delegado, finalmente se llenarán de todo en un solo mensaje. Los inteligentes que carecen de cuidado pueden revelar información personal de identidad.

## 概念(El concepto)

### 五种基本构件 (cinco primitivos)

1. **智能体（Agent）。**La lengua más común es la lengua más común.
2. **交接（Handoff）。**Enfrentar las tareas a otro cuerpo inteligente.`transfer_to_<agent_name>`De herramientas.
3. **护栏（Guardrail）。**校验输入 (只能使用) 输出 (只能使用) 输出 (只能使用) 输出 (只能使用) 输出 (只能使用) 输出 (只能使用) 输出 (只能使用) 输出 (只能使用) 输出 (只能使用) 输出 (只能使用) 输出 (只能使用) 输出 (只能使用) 输出 (只能使用) 输出 (只能使用) 输出 (只能使用) 输出 (只能使用) 输出 (只能使用) 输出 (只能使用) 输出 (只能使用) 输出 (只能使用) 输出 (只能使用) 输出 (只能使用) 输出) 输出 (只能使用) 输出 (只能使用) 输出) 输出 (只能使用) 输出) 输出 (只能使用) 输入) 输入 (只能使用) 输入)
4. **会话（Session）。**Autómaticamente mantenimiento de la historia del diálogo en la siguiente etapa.
5. **追踪（Tracing）。**Para el LLM, el desarrollo de herramientas de comunicación y de comunicación se ha incorporado a la historia de la vida.

### 作为工具的交接 (Como herramientas se les entregan como herramientas)

模型会在工具列表中看到 `transfer_to_billing_agent`❖调用它会通知运行时执行以下操作:

1. 复制对话上下文 或通过在测试阶段的 `nest_handoff_history`Se doblan.
2. Utiliza instrucciones de objetivo inteligente para iniciar este inteligente.
3. Por el objetivo inteligente continúa su operación.

Esta es la realización de la producción del patrón de supervisores.

### 护(Gardrails)

Tres tipos:

- **输入护栏（Input guardrails）。**作用于第一智能体的输入──在任何LLM调用之前拒绝不安全或超越范围的请求──
- **输出护栏（Output guardrails）。**作用在最后一个智能体的输出――捕获 PII 泄漏、策略违规和格式错误的响应──
- **工具护栏（Tool guardrails）。**Para cada herramienta de función, el proceso de ejecución de los controles y de la auditoría.

运行模式:

- **并行（Parallel）**(默认) 护 LLM 与主 LLM 同时运行,尾延迟更低.
- **阻塞（Blocking）**(El artículo`run_in_parallel=False`Si se hace un interceptor, el principal uso no se pierde.

触发拦截时会抛出 `InputGuardrailTripwireTriggered`- ¿ Qué ?`OutputGuardrailTripwireTriggered`¿Qué es eso?

### 追踪(Racing)

默认开启──每次 LLM 生成、工具调用、交接和护执行都发发出一个跨度──设置 `OPENAI_AGENTS_DISABLE_TRACING=1`¿Qué pasa?`add_trace_processor(processor)`Se dividirá el transcurso simultáneamente en tu propio extremo y en el extremo posterior de OpenAI.

### Las sesiones

`Session`Se trata de un proyecto de investigación que se ha desarrollado en el ámbito de la tecnología de la información.`Runner.run(agent, input, session=session)`会自动加载历史并添加新内容──

### 模式的失效点 ((donde este patrón va mal)

- **交接漂移（Handoff drift）。**智能体 A 交给 B,B 又交回 A──应添加跳数计器──
- **护栏绕过（Guardrail bypass）。**工具护 仅对函数工具触发;内置工具(文件读取、网页获取) requiere estrategias individuales。
- **过度追踪（Over-tracing）。**跨度可能包含敏感内容──应结合 OTel GenAI 内容采集规则 (第 23 课),将内容存存到外部,通过ID 引用──

```figure
ae-agent-handoff
```

## 动手实现(Construirlo)

`code/main.py`Utilizando el estándar de la biblioteca ha realizado la forma básica de SDK:

- `Agent`¿Qué es esto?`FunctionTool`¿Qué es esto?`Handoff`(具有转移语义的函数工具)
- incluyen las entradas, salidas y herramientas de control                                                                                                                                                                                                                                                       `Runner`¿Qué es eso?
- Utilizado para mostrar la estructura de seguimiento de un simple transmisor de transcursión.
- Según la consulta del usuario, entregue un plan de contabilidad o apoyo a un sistema inteligente; una de las entradas será la de la interrupción de la entrada.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             

## 实际应用(Use It)

- **OpenAI Agents SDK**: para productos de OpenAI como principal.
- **Claude Agent SDK**(第 17 课): para productos de Claude en su mayoría.
- **LangGraph**(§ 13 课): para el caso de la necesidad de un estado de recuperación evidente y permanente.
- **自定义实现（Custom）**Para el uso de escenarios que requieren un control preciso, como el lenguaje, los servicios y la implementación de la información.

## 交付成果(Envío)

`outputs/skill-agents-sdk-scaffold.md`Para los agentes SDK  aplicación de construcción de estructura, que contiene un sistema inteligente, de comunicación, de entrada/salida/herramienta, de almacenamiento y de seguimiento de datos.

## 练习(Ejercicios)

1. 添加交接跳数计计器:转移 N 次后拒绝继续── rastrear este comportamiento──
2. ¿ Qué ?`nest_handoff_history`实现为可选配置, preéntró transferencia, ponga esta anterior información en un resumen.
3. 编写一个阻塞式输出护──比较触发拦截和通过检查的提示词各自的延迟──
4. ¿ Qué ?`add_trace_processor`¿Qué estructura se dirige a cada transcurso de salida?
5. 阅读 SDK 文档──将标准库实验程序移植到 `openai-agents-python`¿Qué partes se han construido?

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 智能体（Agent） | “LLM + 指令” | SDK 中的智能体类型，拥有工具和交接 |
| 交接（Handoff） | “转移” | 模型调用的工具，用于委派给另一个智能体 |
| 护栏（Guardrail） | “策略检查” | 对输入、输出或工具调用进行校验 |
| 触发线（Tripwire） | “护栏触发拦截” | 护栏拒绝时抛出的异常 |
| 会话（Session） | “历史存储” | 在运行之间持久保存的对话记忆 |
| 追踪（Tracing） | “跨度” | 对 LLM、工具、交接和护栏提供内置可观测性 |
| 阻塞式护栏（Blocking guardrail） | “顺序检查” | 先运行护栏；拦截时不浪费词元 |
| 并行式护栏（Parallel guardrail） | “并发检查” | 护栏同时运行；延迟更低，但拦截时会浪费词元 |

## 延伸阅读(Lea más)

- [OpenAI Agents SDK 文档](https://openai.github.io/openai-agents-python/): componentes básicos, comunicación, cuidado y seguimiento
- [Claude Agent SDK 概览](https://platform.claude.com/docs/en/agent-sdk/overview)El programa de respuesta de Claude
- [Anthropic《构建有效的智能体》（Building Effective Agents）](https://www.anthropic.com/research/building-effective-agents)¿Cuándo vale la pena usar el enlace ?
- [OpenTelemetry GenAI 语义约定](https://opentelemetry.io/docs/specs/semconv/gen-ai/): Agentes SDK 跨度所映射的标准
