# 并行 / 群体 / 网络化架构(Parallel / Swarm / Arquitecturas en red)

> En cambio, aquí no hay un centro de decisión. En el caso de los supervisores, el sistema de control y los datos se representan en una serie de mensajes distribuidos en filas de secuencias, eliminando los contenidos de redacción. El peso es claro: con determinación y trazabilidad se puede cambiar la expansibilidad.

**Type:** Learn + Build
**Languages:** Python (stdlib, `threading`, `queue`), TypeScript
**Prerequisites:** Phase 16 · 05 监督者模式（Supervisor Pattern）, Phase 16 · 04 原语模型（Primitive Model）
**Time:** ~75 分钟

## 问题(Problema)

El supervisor puede extenderse a varios trabajadores, que son cientos? El supervisor se convierte en un botellón: quien hace cada decisión de qué pasa por un cuerpo inteligente.

群体架构反转设计── no más por el planificador central, sino que el trabajador toma tareas de la línea compartida de la línea de trabajo──协调内置于事件总线语义──没有编排者, el sistema puede continuar expandiéndose hasta que la línea de trabajo alcance el límite──

## 概念(Concepto)

### 结构(La forma)

```
                ┌──── 共享队列 ───────┐
                │                      │
       ┌────────┼────────┐  ◄──────┬───┘
       ▼        ▼        ▼         │
     工作者   工作者   工作者   工作者
      A        B        C        D
       │        │        │         │
       └────────┴────────┴─────────┘
                 │
                 ▼
               结果池
```

没有编排者──每个工作者重复:拉取任务、处理、写结果,并可将后续任务进入队伍──

### 群体何时适合 (cuando el enjambre se ajusta)

- **大量独立任务。**抓取、转换、分类, tareas no dependen de los demás.
- **耗时不同的工作。**Si algunas tareas tardan 100 ms, otras 10 s, el grupo se autoequilibra la carga, el rápido trabajador se lleva a la siguiente tarea; el supervisor debe predecir el tiempo.
- **吞吐量优先于确定性。**关注总完成时间,而非严格顺序──

### 群体何时失败 (cuando el enjambre falla)

- **有序工作流。**Cuando el segundo paso necesita el segundo paso de salida, el grupo puede terminar el segundo paso antes de iniciar el tercer paso.
- **需要全局计划的任务。** Los problemas de investigación complejos se benefician de los planificadores  Los grupos de investigadores producen hechos independientes, en lugar de informes coherentes
- **调试。**没有中心日志,又是异步工作,复现缺陷成本高──

### Matrix (arXiv) 2511.21686)

Matrix es un trabajo de 2025 que llevará la idea del grupo al final natural: el flujo de control y el flujo de datos son mensajes de secuenciación en la fila distribuida.

贡献 es un modelo de programación:多智能体协调变成这个智能体订阅什么消息主题?, en lugar de监督者接着选哪个智能体?──系统因此像发布/订阅(Pub/sub)事件网格──

### 图框架中的群体(Cuna en los marcos gráficos)

LangGraph 2025 文档明确将群体架构列为多智能体模式之一:智能体是节点,边构构有环有图,任何节点都可从池中激活──工作者根据条件选择可用工作,而不是由监督人分配──

### 故障模式: hambre y calor (en inglés: hunger and heat point concentration)

Si todos los trabajadores toman las tareas más rápidas disponibles, las tareas durarán sin que nadie las tome hasta que solo queden.

缓解措施:
- 带显式老化 (se agrega la edad) 带显式老化 (se agrega la edad) 带显式老化 (se agrega la edad) 带显式老化 (se agrega la edad) 带显式老化 (se agrega la edad) 带显式老化 (se agrega la edad) 带显显式老化 (se agrega la edad) 带显显显显老化 (se agrega la edad) 带显显显老化 (se agrega la edad) 带显显老化 (se agrega la edad) 带显显老化 (se agrega la edad) 带显老化 (se agrega la edad) 带显老化 (se agrega la edad) 带等等等等越久,等等等越高,等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等
- 工作者专门化: ciertos trabajadores sólo reciben tareas de duración limitada.
- 背压(Back-pressure): limita la cantidad de tareas cortas que pueden entrar en la línea de trabajo.

### Con el enlace de enrutamiento basado en el contenido)

群体天然适合基于内容的路由 (→ Rutación basada en contenido, n° 22) ⋅ no sólo con la línea general de cuentas, sino para cada tipo de cuentas, los trabajadores especializados sólo suscriben su propio tipo de cuentas.

```figure
sw-work-stealing
```

## 动手实现(Construirlo)

`code/main.py`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `queue.Queue`拉取任务的4 工作者线程群群──task耗时不同,有快有慢──演示对比:

- **串行基线：**Un trabajador se encarga de todas las tareas.
- **固定分配：**Cada tarea se asigna previamente a un trabajador específico, similar a un supervisor.
- **群体：**工作者 de la co-compartida de la línea de trabajo 

群体自动平衡负载; fijación de la distribución de tareas más lenta, hace que los trabajadores más rápidos se encuentren en la misma situación.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出显示各工作者任务数(grupos distribuidos no uniformes pero mejores) y tiempo de trabajo.

## 实际应用(Use It)

`outputs/skill-swarm-fit.md`评估任务应使用群体还是监督者──输入为任务独立性、耗时差、排序要求、可调试性需要──

## 交付成果(Envío)

检查清单:

- **带老化的优先队列。**防止长任务饥饿──
- **工作者幂等性（Idempotency）。**工作者中途崩时, las tareas pueden ser retrasadas varias veces.
- **持久队列（Durable queue）。**Productos de la producción de Kafka, Redis Streams o de la base de datos.`queue.Queue`Sólo en la memoria.
- **按任务观测。**Cada tarea tiene un ID de seguimiento, cada empleado lo usa para registrarlo.
- **背压。**La línea de trabajo aumenta rápidamente cuando los trabajadores se consumen, y los productores se retrasan.

## 练习(Ejercicios)

1. 运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py`◊ ¿Cuánto más tiempo se tarda en cambiar de carga de trabajo, cuánto más grupos se distribuyen?
2. 增加优先队列变体(用 `queue.PriorityQueue`)。 en función de la importancia de las tareas  字段 distribución de prioridades, observar si las tareas de baja prioridad están hambrientas bajo la carga continua。
3. 实现热点检测器:任一工作者处理任务超过最慢工作者 3 veces时记录日志―― ¿Qué características tiene esta distribución de la tarea?
4. 阅读Matrix 论文(arXiv:2511.21686) resumen y la sección 3, señala una ganancia concreta (extensora) y una sacrificio (tracadibilidad, determinación) ⋅
5. 把演示改为包含 (task_type, payload) 元组的 `queue.Queue`¿Qué reglas de trabajo son razonables bajo las tareas de trabajo de tipo específico?

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 群体架构（Swarm architecture） | “去中心化智能体” | 工作者从共享队列拉取任务，无中心编排者。 |
| 事件总线（Event bus） | “智能体订阅主题” | 按类型或内容向工作者路由任务的消息代理。 |
| 饥饿（Starvation） | “任务从不运行” | 高优先级工作持续到达，使低优先级任务一直无人领取。 |
| 热点集中（Hot-spotting） | “一个工作者被淹没” | 大部分任务落到一个工作者的负载不均。 |
| 背压（Back-pressure） | “减慢生产者” | 队列满时通知上游停止生产的机制。 |
| 幂等工作者（Idempotent worker） | “可安全重跑” | 同一任务处理两次产生相同结果；工作者可能中途崩溃，因此必须如此。 |
| 持久队列（Durable queue） | “崩溃后仍存活” | 磁盘或复制存储支持的队列，工作者崩溃不会丢任务。 |
| Matrix 框架（Matrix framework） | “完全消息传递的群体” | 数据流和控制流都是分布式队列上的序列化消息。 |

## 延伸阅读(Lea más)

- [LangGraph 工作流与智能体：群体架构（Swarm Architecture）](https://docs.langchain.com/oss/python/langgraph/workflows-agents): apoyo de grupos
- [Matrix：多智能体系统去中心化框架（A Decentralized Framework for Multi-Agent Systems）](https://arxiv.org/abs/2511.21686): completa noticias y noticias
- [Anthropic 工程：Research 为何选监督者而非群体（why supervisor not swarm in Research）](https://www.anthropic.com/engineering/multi-agent-research-system): sistema de producción específico ¿Por qué se ha decidido esta elección
- [AutoGen v0.4 行为者模型文档（actor-model docs）](https://microsoft.github.io/autogen/stable/): eventos impulsores de los actores reescribir, que en v0.2 de GroupChat más cerca de los grupos
