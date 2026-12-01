# 生产运行时:队列、事件与定时任务(Tiempos de ejecución de la producción: Cuadra, Evento, Cron)

> El sistema de producción inteligente se ejecuta en seis formas: solicitud respuesta, flujo, ejecución permanente, secuencia de ejecuciones, secuencia de eventos, movimiento de eventos, tiempo de ejecución, etc.

**Type:** Learn
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 第 14 阶段 · 13（LangGraph），第 14 阶段 · 22（语音）
**Time:** 约 60 分钟

## 学习目标 (Objetivos de aprendizaje)

- Se han enumerado seis formas de producción y de funcionamiento, y se han definido para cada tipo de marco o modelo de producto.
- 解释持久执行 (Langgraph) ¿Por qué es importante para las tareas de largo ciclo?
- 描述事件驱动运行时及 Claude Managed Agents 的适用场景──
- Explica por qué la observabilidad es la base indispensable del cuerpo inteligente en varios pasos.

## 问题(El problema)

Produce inteligencia corporativa en Jupitero  notas de dificultad para exponer fallas: 37 paso de la red superhora, usuario en el medio de la conversación en voz, tiempo de trabajo por el reinicio de la máquina y terminación, tiempo de trabajo de los trabajadores en el retorno.

## 概念(El concepto)

### Solicitud de respuesta

- Con el paso HTTP, el usuario espera a su finalización.
-  sólo se aplica para tareas cortas, <30 segundos
- 技术:Agno(Python + FastAPI)、Mastra(TypeScript + Express/Hono/Fastify/Koa)。
- 可观测性: estándar HTTP 访问日志与 OTel 跨度。

### 流式(Streaming)

-  a través de SSE o WebSocket  逐步输出──
- LiveKit se ampliará hacia el WebRTC de voz y vídeo (n.
- 技术: cualquier apoyo fluido de salida marco,加上能处理 SSE/WS的前端──
- 可观测性: cada uno de ellos tiene un tiempo, un tiempo, un tiempo, un tiempo, un tiempo, un tiempo, un tiempo, un tiempo, un tiempo, un tiempo, un tiempo, un tiempo, un tiempo, un tiempo, un tiempo, un tiempo, un tiempo, un tiempo, un tiempo, un tiempo, un tiempo, un tiempo, un tiempo, un tiempo, un tiempo, un tiempo, un tiempo, un tiempo, un tiempo, un tiempo, un tiempo, un tiempo, un tiempo, un tiempo, un tiempo, un tiempo, un tiempo, un tiempo, un tiempo, un tiempo, un tiempo, un tiempo, un tiempo, un tiempo, un tiempo.

### 持久执行(Ejecución duradera)

- Cada paso para establecer un punto de control para el estado, la recuperación automática después de la derrota.
- AutoGen v0.4  Participant Model will fail separarse a un solo cuerpo inteligente (§14 课) ⋅
- Capacidad de diferenciación central de LangGraph (§ 13 课)
- 步骤数未知且恢复成本高时不可缺少──

### 队列式 / 后台 (basado en la cola / fondo)

- 作业进入队列,工作者领取, via Webhook o publicar suscripciones y resultados.
- Para el ciclo largo, el cuerpo inteligente es indispensable; según la Antropic Computer Usage Announcement, cada tarea puede tener de decenas a cientos de pasos.
- 技术:Celery(Python)、BullMQ(Node)、SQS + Lambda(AWS)、自定义实现──
- 可观测性: cuadrícula profundidad 逐作业延迟分布 死信 cuadrícula DLQ) 大小──

### 事件驱动(Event-driven)

- 智能体订阅触发条件: 新邮件、PR 创建、定时任务触发──
- Claude Administrado Agentes 开箱即用地覆盖此场景 (sección 17)
- La organización de los eventos impulsados por los flujos de trabajo de la tripulación.
- 可观测性:触发来源、事件到启动的延迟、智能体延迟──

### 定时运行 (programado)

- Cron 式智能体, ciclo de operaciones
- Con el prolongado ejecutar en conjunto, dejar que el fracaso de la noche se ejecute en el siguiente touch.
- 技术:Kubernetes CronJob + 持久框架;托管服务如Render cron、Vercel cron。

### Modelo de implementación de 2026

- **CrewAI Flows**: para la producción de eventos.
- **Agno**: en estado libre FastAPI 服务 Python 微服务。
- **Mastra**Por el lado de la cámara, el sistema de conexión de la cámara se encuentra en el centro de la cámara.
- **Pipecat Cloud / LiveKit Cloud**El trabajo de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de
- **Claude Managed Agents**El tiempo de trabajo es un tiempo de trabajo.

### 可观测性是必要基础 (la observabilidad es una carga)

没有OpenTelemetry GenAI 跨度(第 23 课) y Langfuse/Phoenix/Opik 后端(第 24 课),就无法调试在第 40 步失败的多步骤智能体──在生产中这不是可选项──它决定你是快速调试,还是增加日志后从头重放──

### Punto de inactividad de la producción (cuando los tiempos de ejecución de la producción fallan)

- **形态选择错误（Wrong shape choice）。**Por lo tanto, el usuario puede interrumpir la conexión, el trabajador puede continuar acumulando, re-intentar aumentar aún más la carga.
- **没有死信队列（No DLQ）。**队列工作者没有死信机,失败作业就消失──
- **不透明的后台工作（Opaque background work）。**El sistema de inteligencia no se puede rastrear hasta que el usuario no sabe que ha fallado.
- **跳过持久状态（Skipping durable state）。**Cualquier operación que exceda los 30 segundos y no pueda soportar el costo de reinicio, requiere una ejecución prolongada.

```figure
wb-runtime-shapes
```

## 动手实现(Construirlo)

`code/main.py`Es un ejemplo de la forma en que se puede ver el texto.

- Por favor, use una función ordinaria.
- 流式处理器, utiliza generadores。
- 带死信队列的队列式工作者──
- 事件触发器注册表──
- Cron 式调度器──

运行:

```bash
python3 code/main.py
npx tsx code/main.ts
```

输出:五条追踪展示不同形态处理相同任务的行为──同样智能体逻辑,不同外──第六种形态持久执行,特意放在第13课 LangGraph 检查点讲解──

## 实际应用(Use It)

- **请求响应（Request-response）**: Chatting式用户体验──
- **流式（Streaming）**Por el paso.
- **持久执行（Durable）**El tiempo de trabajo es el tiempo de trabajo.
- **队列（Queue）**: cantidad, cambios, largo tiempo de trabajo.
- **事件（Event）**El problema es que el sistema de inteligencia no es un sistema de inteligencia.
- **定时任务（Cron）**El trabajo de mantenimiento, como memoria integrada, evaluación, informe de costes, etc.

## 交付成果(Envío)

`outputs/skill-runtime-shape.md`Para seleccionar el funcionamiento, el estado de funcionamiento y la capacidad de observación.

## 练习(Ejercicios)

1. En su propia técnica, ¿qué escenario de función de cada forma se adapta a los productos?
2. Para la presentación de la fila aumentó la fila de la fila de la fila de la fila.
3.  redactar 定時触发的评估智能体, evaluar cada noche los 20 artículos más importantes del día 追踪──
4. 实现带背压(Backpressure) de la fluctuación de la salida: cliente lento en el tiempo de suspensión de la inteligencia. ¿Cómo afectará esto el presupuesto de la ronda?
5. 阅读Claude Administrados Agentes 文档── ¿Cuándo pasará el autotorgamiento del ciclo largo del cuerpo inteligente a la administración?

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 请求响应（Request-response） | “同步” | 用户等待，仅用于短任务 |
| 流式（Streaming） | “SSE / WS” | 逐步输出，改善体验，可按块观测延迟 |
| 持久执行（Durable execution） | “失败后恢复” | 对状态建立检查点，从最后一步重启 |
| 队列式（Queue-based） | “后台作业” | 生产者 / 工作者池 / 死信队列 |
| 事件驱动（Event-driven） | “基于触发器” | 智能体响应外部事件 |
| DLQ | “死信队列（Dead-letter queue）” | 暂存失败作业的位置 |
| Claude Managed Agents | “托管执行框架（Harness）” | Anthropic 托管的长时间异步工作，带缓存与压缩 |

## 延伸阅读(Lea más)

- [LangGraph 概览](https://docs.langchain.com/oss/python/langgraph/overview):持久执行细节
- [Claude Managed Agents 概览](https://platform.claude.com/docs/en/managed-agents/overview):托管长时间异步
- [Anthropic《引入计算机使用能力》（Introducing computer use）](https://www.anthropic.com/news/3-5-models-and-computer-use)Cada tarea tiene de cientos a cientos de pasos.
- [AutoGen v0.4（Microsoft Research）](https://www.microsoft.com/en-us/research/articles/autogen-v0-4-reimagining-the-foundation-of-agentic-ai-for-scale-extensibility-and-robustness/): participante modelo故障隔离
