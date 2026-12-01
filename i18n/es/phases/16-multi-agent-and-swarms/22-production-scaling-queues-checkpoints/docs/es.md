# Producción de productos: línea de producción, puntos de control y durabilidad

> Para ampliar el sistema multiinteligente a miles de operaciones, se necesita**持久化执行（durable execution）**El trabajo de la línea de trabajo se realiza en el punto de control, para que cualquier proceso de trabajo pueda recuperar cualquier operación después de cualquier caída, con el supuesto de tener un tratamiento de alquiler, efectos secundarios y una reapertura de la determinación.`thread_id`写入检查点(默认使用 Postgres); el proceso de trabajo se desploma, se libera el alquiler, se recupera por otro proceso de trabajo。 el cuerpo inteligente puede descansar indefinidamente, esperar a la entrada artificial。**MegaAgent**(arXiv:2408.09955) para cada grupo de productores y consumidores de la empresa, con tres estados:**纤程 / 异步（Fiber/async）**优于每任务一线程:线程 99% 的时间空等待代币, 纤程在 I/O 时协作式让出执行权──相反观点:Ashpreet Bedi's Scaling Agentic Software主张,在载证明需要更多组件前,只用**FastAPI + Postgres，不加其他东西**La estructura simple puede ir más lejos de lo previsto. Esta clase construye un diario de puntos de control de perpetuidad, una línea de trabajo por cuerpo inteligente con un estado de transformación, un paso diferente y un camino en comparación con la presentación, y se implementa desde el principio práctico de la simple iniciación.

**Type:** Learn + Build
**Languages:** Python (stdlib, `asyncio`, `sqlite3`), TypeScript
**Prerequisites:** Phase 16 · 09 并行群体网络（Parallel Swarm Networks）, Phase 16 · 13 共享记忆（Shared Memory）
**Time:** ~75 分钟

## 问题(Problema)

El prototipo de un cuerpo inteligente funciona en una sola libreta, tres cuerpos inteligentes comparten un ciclo de eventos de memoria.

- 智能体有时运行数小时(长期研究、 la gente está esperando en el circuito)
- 工作进程会崩, reiniciar el estado perdido.
- La carga de la cima es 10 veces la media, necesita una expansión del nivel.
- El usuario según el sistema operativo paga, el cargo necesita de una vez por todas.

El ciclo de eventos de memoria no puede tratar ningún problema.

1. 带检查点工作流引擎(Temporal、LangGraph 运行时)
2. 带状态存储的消息队列(Postgres + SQS/RabbitMQ)
3. 行动者模型框架(MegaAgent para cada cuerpo inteligente que establece productor consumidor)
4. Autogestión de la información y la información sobre la información

Esta clase es una versión de cada tipo de programa.

## 概念(Concepto)

### 持久化执行模式(Ejecución duradera, el patrón)

持久化执行引擎在每步(LangGraph 称为超步) después de la duración del proceso completo.

```
工作进程在步骤中途崩溃
  -> 租约超时
  -> 另一个工作进程接手 thread_id
  -> 从最后的检查点恢复
  -> 不产生重复副作用
```

成立条件:

- **可序列化状态（Serializable state）。**Todos los estados de los cuerpos inteligentes deben ser perdurables.
- **确定性恢复（Deterministic resume）。**给定相同状态和输入,智能体产生相同行动 (), o LLM 调用交给外部确定性预言机)
- **幂等副作用（Idempotent side effects）。**Exterior调用 () 工具调用 () 支付 () 支付 () 支付) 必须等,或使用去重键──

LangGraph en cada superpaso después de escribir un punto de control; Temporal en cada actividad después de escribir un registro;Restate Uso de eventos de origen de la historia.

### Cada paso de control de un punto de control por paso)

Es un ejemplo de la forma en que cada cuerpo inteligente tiene una`thread_id`El estado es un tipo de guión; cada paso superal punto de control escribe una línea. Cuando se recupera, se vuelve a replicar desde el último punto de control, no desde el principio.`interrupt()`Esperar la entrada artificial; el estado de perpetuidad en el funcionamiento y el proceso de liberación de trabajo.

Este es el diseño de producción de referencia de abril de 2026

### Cuadradas de MegaAgent por persona inteligentes (MegaAgent's queue per-agent)

ArXiv:2408.09955  describe un experimento a gran escala:

```
智能体 i：
  state ∈ {Idle, Processing, Response}
  in_queue   <- 发给智能体 i 的消息
  out_queue  -> 回复 + 副作用

协调者：
  组内聊天（同组智能体）
  组间管理员聊天（高层路由）
```

La coordinación de dos niveles hace que el diálogo entre grupos se mantenga intenso, el diálogo entre grupos se mantenga poco frecuente, es un modelo de mantenimiento de los costes lineales a escala de miles de inteligentes.

### 异步与每任务一线程(Asíncrono vs hilo por trabajo)

LLM 调用受 I/O 限制──等下一个代币线程 99% del tiempo está en el espacio. Cada línea ocupa aproximadamente 1MB de memoria; 10.000 发调用, sólo 需要 10GB──

纤程(Python `asyncio`、Vete a las rutinas 、Rust `tokio`En el caso de los programas de I/O, los cambios no son una optimización, sino una estructura en sí misma.

Ejemplo: La CPU está limitada a su posterior procesamiento (incluido en la configuración de los dispositivos de la CPU) y todavía necesita un proceso o un proceso.

### El punto de vista contrario de Bedi)

Scaling Agentic Software(Ashpreet Bedi,2026) cree que la mayoría de los equipos están en la medida de carga previamente en exceso de diseño。

- FastAPI + Postgres.
- Cada vez que un cuerpo inteligente se ejecuta en su propio estado, el uso de un cuerpo inteligente se actualiza en su estado.
-  Por el `pg_notify`O simplemente de celería 工作进程 ejecutar posterior tareas。
- En aplicación de código implementar estrategias de retraso.

Cuando el funcionamiento de un cuerpo inteligente es menor que 100 veces, la escala de las tareas es controlada, esto es normalmente todo lo que se necesita.

Principio: Cuando se encuentran problemas concretos que no pueden ser resueltos por una estructura simple, sólo se adoptan un marco de ejecución de perpetuidad.

### 恰好一次语义(Exactamente una vez semántica)

Para pagar por el funcionamiento de un sistema inteligente, se necesita una vez más que una vez más que se entrega a un consumidor.

- **每次运行一个去重键（Dedup key per run）。**En cada lado secundario de la rutina de llevarlo.
- **发件箱模式（Outbox pattern）。**Los efectos secundarios primero se escriben en el gráfico, luego se ejecutan en el proceso independiente.
- **补偿事务（Compensating transactions）。**副作用成功、但追踪记录写入失败时,安排补偿──

Estos son modelos de ingeniería de base de datos, no son LLM especiales.

### 彩虹部署 (Deplojo del arco iris)

Antropic's Multi-Smart Body Research System utilizando 彩虹部署: múltiples sistemas inteligentes funcionan cuando las versiones se lanzan y se lanzan, evitando que cada código se lance a tiempo completo.

Esta es la práctica estándar de los sistemas de larga duración; el punto de adaptación para el año 2026 es que el sistema inteligente es sostenible en un número de horas, por lo que el ciclo de implementación debe ser compatible.

### 典型生产检查清单(La lista de control de producción canónica)

- 持久化状态 (检查点、快照,或发件箱 + 可重放日志)
- Ellos efectos secundarios
- Para el LLM 调用提供异步 I/O 层──
- Al menos una vez se entrega y se vuelve.
- Para tener un trabajo de carga de la adopción del Rainbow / 金丝雀部署.
- 可观测性: cada uno de ellos tiene un sistema de control de la velocidad.

```figure
sw-checkpoint-replay
```

## 动手构建(Construirlo)

`code/main.py`实现:

- `CheckpointStore`En SQLite para el extremo posterior, en ID de la línea para el registro de puntos de control clave.
- `run_with_checkpoint(agent, thread_id)`El segundo proceso de trabajo, desde el último punto de control, se recupera.
- `AgentQueue`:逐智能体的空 / Processing / Response 状态机,带小型工作队列──
- `demo_async_vs_threads()`Se han realizado más de 500 operaciones de la línea de trabajo en el sector de la información y de la información.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

预期输出:模拟崩后检查点恢复成功;异步版本在 < 1 秒内处理 500 发调用;线程版本需要几秒,且每发单元使用内存高出若干数级.

## 实际使用(Use It)

`outputs/skill-scaling-advisor.md`Para la perdurada ejecución de los programas de evaluación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la ley.

## 交付上线(Envío)

典型生产加固:

- **从简单开始（Start simple，Bedi 原则）。**Utiliza FastAPI + Postgres, hasta que la medida demuestre que no funciona.
- **优化前先全面埋点（Instrument everything before optimizing）。**逐次运行延迟直方图、每步耗时、重试次数、失败分类──
- **副作用采用发件箱模式（Outbox pattern for side effects）。**∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙                                                                                                                                                                                                                                                                                                                                                                                                                                            
- **彩虹部署（Rainbow deploys）。**Durante la implementación, el desarrollo de un sistema inteligente en curso se ha terminado.
- **遇到以下具体问题时，采用持久化执行引擎（Adopt durable-execution engines，Temporal / LangGraph / Restate）：**长达一小时的人在回路等待、跨区域协调、复杂重试 / 补偿策略──
- **I/O 层采用异步（Async for the I/O layer）。**线程 sólo se utiliza para el procesamiento posterior de la CPU 限量.

## 练习(Ejercicios)

1. 运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py` Confirmar que el punto de control de recuperación es válido; medir las diferencias de los pasos y de las líneas.
2.  realización**发件箱（outbox）**表: cada vez que el instrumento se utiliza primero para escribir en la caja de envío, se realiza de nuevo por rutina independiente / 任务执行──将工具调用运行两次,验证等性──
3. 模拟**彩虹部署（rainbow deploy）**Dos versiones se han lanzado; cada una de ellas tiene una mitad de nuevos thread_ids; confirma que las líneas en marcha en la versión anterior no se interrumpen.
4. 阅读下列链接中的 LangGraph 运行时文档――En la versión de FastAPI + Postgres que se ha construido por sí mismo, ¿cuáles funciones de funcionamiento tardan más? ¿Es la razón por la que se ha creado o se puede retrasar?
5. 阅读 MegaAgent(arXiv:2408.09955) 节三──其两层协调(组内 + 组间管理员聊天) es evidente── dibujar cómo se proyecta en una línea de mensajes de dos tipos de filas──

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 持久化执行（Durable execution） | “持久化程序状态” | 引擎在每个超步后写入状态；崩溃恢复具有确定性。 |
| 超步（Super-step） | “事务边界” | 检查点之间的工作单元。LangGraph 术语。 |
| thread_id | “智能体运行标识符” | 绑定检查点与恢复逻辑的键。 |
| 幂等性（Idempotency） | “可安全重试” | 重复副作用产生的结果与执行一次相同。 |
| 发件箱模式（Outbox pattern） | “解耦副作用” | 将意图写入表；由独立执行器执行并标记完成。 |
| 至少一次投递（At-least-once delivery） | “可能重复” | 消息队列语义；去重键使消费者实现有效一次。 |
| 彩虹部署（Rainbow deploy） | “版本重叠” | 长时工作负载期间，多个运行时版本并发存在。 |
| 异步纤程（Async fiber） | “协作式让出” | 用户态并发；对于受 I/O 限制的负载，比线程便宜。 |
| 检查点（Checkpoint） | “状态快照” | 超步边界处的序列化状态，是恢复的关键。 |

## 延伸阅读(Lea más)

- [LangChain：生产级深度智能体背后的运行时（The runtime behind production deep agents）](https://www.langchain.com/conceptual-guides/runtime-behind-production-deep-agents):LangGraph 运行时设计。
- [MegaAgent](https://arxiv.org/abs/2408.09955): cada uno de los productores de inteligencia; mil personas y dos niveles de coordinación de los inteligentes.
- [Matrix](https://arxiv.org/abs/2511.21686)El sistema de información se utiliza como un marco de descentralización de la base coordinada.
- [Temporal 文档（docs）](https://docs.temporal.io/)El trabajo de la empresa se ha desarrollado en el sector de la construcción.
- [Anthropic：多智能体研究系统（Multi-agent research system）](https://www.anthropic.com/engineering/multi-agent-research-system)En el marco de la investigación, el proyecto de investigación de la Comisión de Medio Ambiente y de Medio Ambiente (CEDEFOP) se ha desarrollado en el ámbito de la investigación y la investigación.
