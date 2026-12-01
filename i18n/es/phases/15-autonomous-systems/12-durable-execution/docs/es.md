# 长时间后台智能体:持久执行(Agentes de fondo de larga duración: ejecución duradera)

> El tiempo de producción en el entorno de la vida es un tiempo de vida.`while True`循环持续运行──每次 LLM 调用都被封装为支持检查点、重试和重放活动(Actividad)──Temporal of OpenAI Agents SDK 集集成于 2026 年 3 月正式全面可用(General availability,GA)──Claude Code Routines(Antropic) 无需在本地维持常驻进程,就能定时调用Claude Code──会话可以暂停等待人工输入,重新部署后仍保留状态,并从以`thread_id`Por último, el último punto de control de recuperación. Estos interfaces más fáciles de usar, detrás de la red de trabajo, son un modelo maduro de la orquestación de flujos de trabajo.

**Type:** Learn
**Languages:** Python（标准库，最小持久执行状态机）, TypeScript
**Prerequisites:** 阶段 15 · 10（权限模式，Permission modes），阶段 15 · 01（长时程智能体，Long-horizon agents）
**Time:** ~60 分钟

## 问题(El problema)

设想智能体运行四小时,调用三个工具,两次询问用户,发出四十次 LLM 调用,运行到一半,主机重启,会怎么样?

- 朴素                        `while True`循环: Todo perdido, de nuevo iniciado.
- 持久执行(Durable execution): desde el último checkpoint恢复──已完成活动不重执行,而从持久日志重放结果──用户不重批准,已完成 LLM 调用不重复计费──

Este es el modelo que el motor de la circulación de trabajo ha entregado durante diez años.

Este curso siempre se centra en un problema: la tarea dura más tiempo, la fiabilidad es más baja. METR  observado 35 minutos de degradación  fenómeno, la tasa de éxito con el tiempo de la tarea se reduce en segundo lugar  Continuidad de ejecución permite que el cuerpo inteligente pueda funcionar más tiempo, incluso más tiempo que su fiabilidad puede soportar  Esto también trae nuevos riesgos de fallas: diseño de entonces, fallas pueden ocurrir en lugar controlado; diseño no de entonces, fallas pueden causar daños 

## 概念(El concepto)

### 活动、工作流与重放 (actividades, flujos de trabajo y reproducción)

- **工作流（Workflow）**El código de ordenamiento de la determinación, la definición de la secuencia de ejecución de la actividad, los límites y las condiciones de espera.
- **活动（Activity）**Unidad de trabajo no determinada, como LLM 调用、工具调用、文件写入、HTTP 请求──记录每一个活动输入及完成后的输出──
- **事件日志（Event log）**El archivo de datos de cada actividad se realiza en el archivo de datos de cada actividad, y se realiza en el archivo de datos de cada actividad.
- **重放（Replay）**Resolución de la operación: restablecer el tiempo de trabajo; realizar la actividad en marcha; realizar la actividad en marcha; realizar la actividad en marcha; realizar la actividad en marcha; realizar la actividad en marcha; realizar la actividad en marcha; realizar la actividad en marcha; realizar la operación en marcha; realizar la operación en marcha; realizar la operación en marcha; realizar la operación en marcha; realizar la operación en marcha; realizar la operación en marcha; realizar la operación en marcha; realizar la operación en marcha; realizar la operación en marcha; realizar la operación en marcha; realizar la operación en marcha; realizar la operación en marcha; realizar la operación en marcha; realizar la ejecución en marcha; realizar la ejecución en marcha; realizar la ejecución en marcha; realizar la ejecución en marcha; realizar la ejecución en marcha; realizar la ejecución en marcha; realizar la ejecución en marcha; realizar la ejecución en marcha; realizar la ejecución en marcha en marcha; realizar la ejecución en marcha en marcha; realizar la ejecución en marcha en marcha; realizar la ejecución en marcha en marcha; realizar la ejecución en marcha en marcha; realizar la ejecución en marcha en marcha; realizar la ejecución en marcha en marcha en marcha; realizar la ejecución en marcha en marcha en marcha; realizar la ejecución en marcha en marcha en marcha en marcha;

Esto se traduce en la misma forma que React facer a la DOM virtual, o Git  desde la presentación de la forma del árbol de trabajo de reconstrucción  la determinación del organizador  hacer que el coste de perdurada sea bajo 

### LLM 调用为何适配(Por qué las llamadas de LLM encajan en el patrón)

LLM 调用 tiene las siguientes características:
- 结果不确定(温度 > 0; incluso la temperatura es 0, diferentes modelos versiones的结果也可能变化)。
- 成本高( ya tiene gastos, también tiene retraso)
- Puede que no lo hagas.
- Puede tener efectos secundarios (en inglés).

Esta es la característica de la actividad. Se utilizará el embalaje para cada LLM, para obtener índices de retorno de la prueba, puntos de revisión y trayectoria de revisión.

### Es`thread_id`Por clave de checkpoint(Puntos de control con teclado por thread_id)

LangGraph、Microsoft Agent Framework、Cloudflare Durable Objects、Claude Code Routines se han convertido en el mismo formato de API:`thread_id`O igual precio identificando la determinación de la conversación, cada estado de transferencia de duración a última hora,

后端选择 es muy importante:

- **PostgreSQL**El análisis de datos de LangGraph se ha realizado en el marco de la investigación y la investigación.
- **SQLite**: solo para el desarrollo local, se traslada a otros equipos de gestión y se pierden los datos de los equipos de gestión originales.
- **Redis**: Rapido, pero no está configurado AOF/
- **Cloudflare Durable Objects**: transparente distribuido, en un único rango de definición clave, de duración de un número de horas a un número de semanas.

### 人工输入作为一等状态 (Inputo humano como estado de primera clase)

Pre-proposición después de presentarse (§ 15 课) necesita de duración  espera del estado humano                                                                                                                                                                                                                                                   

### 35 分钟退化 (la degradación de 35 minutos)

METR observo que cada clase de inteligentes que reciben mediciones en un funcionamiento continuo supera ~35 minutos, la fiabilidad disminuye. La duración de las tareas se duplica, la tasa de fracaso se vuelve aproximadamente cuatro veces. El funcionamiento de la duración no puede resolver este problema, simplemente para que el funcionamiento de un cuerpo inteligente pueda funcionar hasta su fiabilidad insuficiente para soportar el tiempo.

### 何时持久执行不是正确答案 ((cuando la ejecución duradera es la respuesta equivocada)

- 短短几分钟且无人工输入的运行,开销 > 收益──
- 严格只读的信息检索──
- Requisito de exactitud de tareas realizadas de extremo a extremo en una sola ventana de texto siguiente, por ejemplo, algunas tareas de cálculo ‧ generación de una vez ‧

```figure
memory-consolidation
```

## 实际应用(Use It)

`code/main.py`Us Python 标准库实现最小持久执行引擎,支持:

- `@activity`装饰器,将输入输出记录到 JSON 事件日志──
- 串联活动的工作流函数──
- `run_or_replay(workflow, event_log)`函数,重放已完成活动而不重执行──

驱动程序模拟三活动工作流,中途崩,展示(a) simplemente intentar reexécuter toda la actividad, con(b) sólo reexercerse en la falta de actividad en comparación

## 交付成果(Envío)

`outputs/skill-durable-execution-review.md`审查拟议长时间 ¿Tiene el Método de Ejecución de la Inteligencia de tiempo prolongado correctamente: actividad, determinación, punto de control, estado de entrada artificial, recuperación, HITL 策略──

## 练习(Ejercicios)

1. 运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py`◊ observar la diferencia entre el número de veces que se ejecutan en el proceso de reinstalación y reinstalación, modificar los puntos de desintegración, mostrar la variación en el número de veces que se reinstala en el mismo.

2. Cambiar el motor de juguete para uso definido`thread_id`◊ 模拟共享引擎的两个发发会话,确认事件日志不冲突──

3. 选引擎中的一个活动,引入不确定性,例如在工作流决策中读取实际时钟时间──展示重放分歧,解释真实引擎如何处理(副注册、`Workflow.now()`API) 

4. 阅读 LangChain生产深度智能体背后的运行时文章,列出运行时持久化的每种状态及其覆盖的失效模式──

5. Para 6 horas de programación autónoma de tareas diseño de puntos de control estrategia: ¿Dónde establecer puntos de control  desplome  cómo se lleva a cabo  ¿Qué necesita nuevo HITL?

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|---|---|---|
| 工作流（Workflow） | “智能体脚本” | 确定性编排代码，可从事件日志重放 |
| 活动（Activity） | “一个步骤” | 非确定单元（LLM/工具调用），前后记录日志 |
| 事件日志（Event log） | “后端存储” | 每次状态转移的持久记录 |
| 重放（Replay） | “恢复” | 重跑工作流，已完成活动返回日志结果而不重执行 |
| 检查点（Checkpoint） | “存档点” | 以 thread_id 为键的持久状态，恢复取最新 |
| thread_id | “会话键” | 界定持久状态范围的标识符 |
| 35 分钟退化（35-minute degradation） | “可靠性衰减” | METR：成功率随时程近似二次下降 |
| 非确定性（Non-determinism） | “重放漂移” | 实际时钟、随机数、LLM 输出，必须注册为副作用 |

## 延伸阅读(Lea más)

- [Anthropic：Claude Code Agent SDK 智能体循环](https://code.claude.com/docs/en/agent-sdk/agent-loop)El presupuesto, la reestructuración y la recuperación de la economía
- [Microsoft：Agent Framework 人在回路与检查点](https://learn.microsoft.com/en-us/agent-framework/workflows/human-in-the-loop)Requerimiento de informaciónEvent 形态。
- [LangChain：生产深度智能体背后的运行时](https://www.langchain.com/conceptual-guides/runtime-behind-production-deep-agents)El proyecto de ley de la Unión Europea (UE) se ha desarrollado en el marco de la aplicación del artículo 10 del Tratado.
- [OpenAI Agents SDK + Temporal 集成（Trigger.dev 公告）](https://trigger.dev)• Formación de actividades 调用活动形态──
- [Anthropic：在实践中衡量智能体自主性](https://www.anthropic.com/research/measuring-agent-autonomy)¡No hay nada que me haga sentir mal!
