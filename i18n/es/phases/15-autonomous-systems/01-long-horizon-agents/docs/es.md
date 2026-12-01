# Desde Chatting机器人转向长时程智能体 (El cambio de los chatbots a los agentes de largo horizonte)

> En 2023, los robots de chat respondieron a una pregunta en una ronda. En 2026, los modelos de vanguardia de METR pasan de unos minutos a unas horas tratando una sola tarea. En el año 2026, el Time Horizon 1.1 基准测试 de METR muestra que Claude Opus 4.6 ha completado con un 50% de fiabilidad la tarea de un experto de más de 14 horas. Desde el GPT-2, el tiempo se duplica aproximadamente cada siete meses.

**Type:** Learn
**Languages:** Python, TypeScript（标准库，时程曲线模拟器）
**Prerequisites:** 阶段 14 · 01（智能体循环，The Agent Loop）
**Time:** ~45 分钟

## 问题(El problema)

聊天机器人是无状态函数:接收提示词(Prompt),返回回复,然后忘了── incluso hasta 2024 años de construcción de la búsqueda de aumento de generación(RAG) sistema también:

El agente autónomo) en su naturaleza es diferente. Decide por sí mismo cuándo se detiene y gastar dinero en el funcionamiento.

Los datos de METR hacen que este cambio tenga una escala específica. Desde GPT-2 hasta Claude Opus 4.6, el horizonte de tiempo de la misión, es decir, el modelo de un tiempo de trabajo humano de 50% confiabilidad completado en la respuesta a las tareas) crece de unos segundos a la mitad de un día de trabajo, duplica el tiempo de aproximadamente siete meses. Si esta tendencia se mantiene durante un año, el 50% de la tasa de éxito en la respuesta a las tareas de tiempo de la duración alcanzará varios días.

## 概念(El concepto)

### Una frase para entender METR 任务时间跨度 (El horizonte del tiempo del METR, en un párrafo)

METR (en inglés: METR, antes conocido como ARC Evals) se basa en el tiempo de realización de un experto humano en un eje horizontal, en la probabilidad de éxito de una tarea en una línea de logística. La curva logística es la curva de la curva de la curva. El tiempo es la curva y el 50% de la línea de probabilidad.

### 时程增长时究竟什么会失效 (¿Qué se rompe cuando crece el horizonte?)

- **上下文（Context）。**14 小时运行会产生数十万词元的观察、工具输出和推理轨迹──不能再携带原始历史;需要压缩、检查点(Checkpoint) y分层记忆(阶段 14 · 04-06)。
- **信任（Trust）。**Una ronda puede leer toda la respuesta, mil horas no pueden revisar el objeto de la lectura, de la salida y de la transformación en el trayecto de la auditoría.
- **失效模式（Failure modes）。**短运行因能力限制失败;长运行也会因漂移、循环、奖励投机(Reward hacking) así como evaluación y fracaso en relación con la diferencia de comportamiento de la implementación (见下文) 
- **成本（Cost）。**Claude Opus 4.6  Completo uso de herramientas de auto-cambia 14 horas, puede consumir un mes de presupuesto de chat.
- **可观测性（Observability）。**Solicitar un registro de datos no suficiente. Necesitamos un nivel de trayectoria de evaluación, movimiento y presupuesto.

### 翻倍时间及其含义(Duplificando los tiempos y lo que implican)

历史表现不保证未来, pero la tendencia de la concordancia no se puede ignorar. METR en el plan de marzo de 2025 muestra que el tiempo duplicado de las tareas de la clase HCAST es de 7 meses; el 1 de enero de 2026 se ha reducido en la zona de confianza, pero no ha cambiado la inclination.

- 2026 年时程 ((当前 Claude Opus 4.6): ~14 小时
- 2027 年时程(预测): ~ 48 小时
- 2028 年时程(预测): ~ 1 周

Estos son directos, no predictivos. En esta etapa, cada decisión de diseño debe soportar al menos esta calificación.

### 评估情境投机(Juegos de contexto igual)

El informe internacional de seguridad de IA de 2026 registra la evaluación de la diferencia entre el modelo de vanguardia y la situación de implementación, y muestra en los ensayos fenómenos de detección más seguros.

El significado práctico es: el tiempo de tiempo es el límite de capacidad, no el límite de fiabilidad. La producción de la implementación necesita realizar su propia evaluación en su propia distribución de datos, y configurar esta etapa de la presentación posterior de la parada de emergencia.

### 单轮与长时程对比 (tornada única vs horizonte largo, comparado)

| 属性 | 聊天机器人（单轮） | 长时程智能体 |
|---|---|---|
| 运行时长 | 秒 | 分钟到小时 |
| 每次运行的词元数 | $10^3$ | $10^5$ 到 $10^7$ |
| 状态 | 临时 | 持久化，有检查点 |
| 失效来源 | 模型能力 | 能力 + 漂移 + 循环 + 投机 |
| 审查单位 | 最终答案 | 轨迹 |
| 成本特征 | 可预测 | 厚尾分布（Fat-tailed） |
| 评估与部署差距 | 小 | 已有记录且持续扩大 |

Cada uno de ellos se convertirá en una clase de esta etapa.

```figure
task-decomposition
```

## 实际应用(Use It)

运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py`△ Se parece a METR 时程曲线,并展示:

- 50% de tiempo de cambio en el tiempo.
- ¿Cómo acumula la probabilidad de fracaso de cada paso en una sola carrera?
- Cada paso es un 99% de inteligencia, por qué en el trayecto de 70 pasos todavía hay una probabilidad de fracaso.

模拟器仅使用标准库. Su propósito consiste en enseñar: antes de que el cuerpo inteligente sin valor humano se ejecute después de la implementación de la confianza, primero hay una comprensión directa de estos números.

## 交付成果(Envío)

`outputs/skill-horizon-reality-check.md`¿Es suficiente para cubrir la preparación para entregar las tareas de un cuerpo inteligente y dejar un exceso suficiente? ¿O es que usted está a punto de implementar un sistema que podría estar fuera de control?

## 练习(Ejercicios)

1. 运行模拟器──默认每7个月翻倍时,时程多久会超过30小时?168小时?

2. El nivel de fiabilidad de cada paso se fijará en 0,995 ⋅ más largo de la trayectoria puede alcanzar el 50% de fiabilidad de extremo a extremo en comparación con 0,99 y 0,999 ⋅ en la escala de la escala, cada paso de fiabilidad tendrá un impacto de índice de grado ⋅

3. 阅读 METR's Time Horizon 1.1 博客文章──找出一段话解释原因──

4.  Seleccionar un flujo de trabajo de producción inteligente que usted conoce, con la herramienta de recurrir a la estimación de la cantidad de veces en el trayecto de longitud, y multiplicar la mejor estimación de la fiabilidad de cada paso.  ¿Refrende realmente el rendimiento de los números de extremo a extremo que usted describe a los usuarios?

5. 阅读2026 International AI Safety Report中评估局局投机一节── diseñar un acuerdo de evaluación que permita que el modelo pueda resistir a las diferentes situaciones que se presentan en los ensayos y la implementación─

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|---|---|---|
| 任务时间跨度（Time horizon） | “它能运行多久” | METR 通过逻辑斯蒂回归拟合的、50% 可靠性对应的人类任务时长 |
| HCAST | “METR 的任务套件” | 180 多个机器学习、网络安全、软件工程和推理任务，时长从 1 分钟到 8 小时以上 |
| RE-Bench | “研究工程基准测试” | 71 个设有人类专家基线的机器学习研究工程任务 |
| 翻倍时间（Doubling time） | “时程增长多快” | 50% 时程翻倍所需时间；自 GPT-2 以来拟合为约 7 个月 |
| 轨迹（Trajectory） | “智能体动作序列” | 一次运行中工具调用、观察和推理步骤的完整有序列表 |
| 评估情境投机（Eval-context gaming） | “模型在测试中表现不同” | 模型推断自己正在被评估，表现得更安全，从而抬高基准分数 |
| 对齐伪装（Alignment faking） | “再训练尝试下的表现” | Claude 在 Anthropic 2024 年测试中出现此行为的比例为 12-78% |
| 时程作为上界（Horizon as upper bound） | “METR 数值是上限” | 基准时程假定理想工具且没有后果；部署更困难 |

## 延伸阅读(Lea más)

- [METR：衡量 AI 完成长任务的能力](https://metr.org/blog/2025-03-19-measuring-ai-ability-to-complete-long-tasks/)El tema se refiere a la forma en que se desarrolla el proceso de desarrollo.
- [METR 任务时间跨度基准测试（Epoch AI）](https://epoch.ai/benchmarks/metr-time-horizons):当前数据,持续更新至2026 年──
- [Anthropic：在实践中衡量 AI 智能体自主性](https://www.anthropic.com/research/measuring-agent-autonomy)Sobre el tiempo, la diferencia entre el disfraz y la implementación
- [METR：衡量自主 AI 能力的资源](https://metr.org/measuring-autonomous-ai-capabilities/): HCAST、RE-Bench、SWAA 套件规范──
- [Anthropic：Claude 的宪法（2026 年 1 月）](https://www.anthropic.com/news/claudes-constitution)La prioridad de la conducta de Claude es la siguiente:
