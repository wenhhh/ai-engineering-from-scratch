# METR 时间跨度与外部能力评估(METR Horizontes temporales y evaluación de la capacidad externa)

> METR(original ARC Evals) se convirtió en un 501 (c) (3) organización sin ánimo de lucro independiente a partir de diciembre de 2023 (con carácter de 501 (c) ̊) ̊) ̊. su tiempo ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊. ̊.

**Type:** Learn
**Languages:** Python（标准库，逻辑斯蒂拟合时间跨度估计器）, TypeScript
**Prerequisites:** 阶段 15 · 01（长时程智能体，Long-horizon agents），阶段 15 · 19（负责任扩展政策，RSP）
**Time:** 约 60 分钟

## 问题(El problema)

La prácticalidad de la política de ampliación (§ 19 ̊ 20 课) depende de si la medida de su referencia es útil.

En 20242026 años, muchos de estos indicadores de medición son definidos por la organización de evaluación externa METR. Este modelo de evaluación se realiza normalmente en condiciones de acuerdo con un acuerdo de confidencialidad con el laboratorio antes de la publicación del modelo, y luego se realiza un método de evaluación pública. El tiempo transcurrido 1.1 基准 (nuevo de enero de 2026) es su resultado representativo: con una medida, se generaliza la capacidad para una medida fácil de entender.

Esta parte de la clase habla de cómo calcular el tiempo transcurrido, otra parte explica por qué el tiempo transcurrido es el límite superior, y no el despliegue de la previsión de rendimiento.

## 概念(El concepto)

### METR 背景(METR trasfondo)

- 成立时间:2023 年 12 月(原 ARC Evals,拆分为独立的 501 (c) 3) organización no lucrativa) 
- 范围: evalúa la capacidad autónoma del modelo de la primera línea, normalmente realizada antes de la publicación.
- 合作实验室:Antropic、OpenAI(20252026 años tiene varias evaluaciones de cooperación)
- 代表性交付物: tiempo跨度 1.0(2025 年 3 月) 、时间跨度 1.1(2026 年 1 月) 、监控评估原型──

### 时间跨度拟合 (El horisonte del tiempo se ajusta)

方法(依据 METR 博客和论文):

1. 收集一套任务,覆盖专家完成时间从分钟级到小时级的范围──当前套件:HCAST(180多项任务)、RE-Bench(71项任务)、SWAA──
2. 让模型运行每项任务,记录成功或失败──
3. 拟合逻辑斯蒂曲线(curva logística):将 $P(\text{success})$Se muestra$\log(\text{expert completion time})$De la función.
4. P (successo) = 0,5 时对应专家耗时,就是时间跨度──

La forma de lógica está adaptada, ya que entre la capacidad y la dificultad de la tarea suele presentarse un aumento y una tendencia gradual a la relación de la plataforma.

### Datos de enero de 2026)

Según el tiempo transcurrido 1.1:

- Claude Opus 4.6:截至时间跨度 1.1(2026年1月), en 50%可靠性下约为 14 小时──
- El tiempo de la HCAST 类任务的翻倍时间:时间跨度 1.1(1月2026年) del informe de 2023 años después de datos 拟合结果约为 4.3 个月(130.8 天); aproximadamente 7 个月这个数字来自时间跨度 1.0对20192025年完整数据的拟合,TH1.1将其与 2023年后的数字并列报告──

Estos son los números concretos de la fase 15 de su curso.

### 基准套件 (basas de referencia)

- **HCAST**Las tareas de la tecnología de la información y de la información incluyen:: abarca las 189 tareas de aprendizaje de máquinas, seguridad en la red, ingeniería de software y la concepción general.
- **RE-Bench**:71 项机器学习研究工程任务,带人类专家基线;; medir el modelo de capacidad de realización de los trabajos de investigación y desarrollo de máquinas relacionados con la IA R&D-4 值
- **SWAA**: Más corta de tareas; ayuda a la calificación del tiempo de la curva de la longitud de la curva baja.

### 监控评估原型(Evaluaciones de monitoreo de prototipos)

METR en 20252026 trabajos incluyen la evaluación de la monitorización de los modelos: monitorización de la capacidad de encontrar el modelo está ejecutando tareas adicionales; cosas que están fuera de los requisitos del operador; inteligencia de la capacidad de controlar la capacidad de controlar. Estas evaluaciones sirven directamente a la categoría de medidas de protección contra la destrucción de OpenAI PF v2, así como a la de DeepMind FSF v3 de la fraude contra la monitorización.

### ¿Por qué el tiempo transcurre es el límite superior?

- **理想化的工具条件（Idealized tooling）**La base de la misión es proporcionar un modelo de medio ambiente de herramientas y un buen formato de datos.
- **没有真实后果（No real consequences）**El modelo no se encargará de la facturación de los clientes, eliminará los datos reales o contactará a la gente real.
- **评估情境投机（Eval-context gaming）**Se trata de un fenómeno que se registra con pruebas prácticas en el informe Internacional de Seguridad de la IA de 2026.
- **未涵盖真实用户请求的差异（No legitimate user variance）**El usuario real propone una petición de contenido, dependiendo de lo que se ha escrito.

 El tiempo transcurrido está limitado por la capacidad bajo condiciones favorables La fiabilidad de la implementación es otro número más bajo; el equipo debe medir su distribución de tareas para saber cuánto es

### Exterior evaluación de la situación del evaluador externo)

La independencia de METR, es decir, como organización sin fines de lucro (3) y el método de declaración pública y el trabajo de revisión de la misma, es una medida de alivio estructural.

### 实践中如何使用时间跨度数字 (Cómo usar números horizontales en la práctica)

- **作为能力筛选条件**Si el tiempo de transcursión del modelo es mucho menor que el tiempo de expertos requeridos para realizar las tareas propuestas, no lo haga en línea de forma autónoma.
- **作为趋势指标**El doble tiempo te dice que, incluso si no se añaden nuevas medidas de alivio, las prácticas actuales también pueden mantenerse seguras durante mucho tiempo.
- **作为先验**La duración del tiempo es sólo el punto de partida. Se debe ajustar en función de la distribución de sus tareas, la calidad de los instrumentos y la situación de la implementación.

```figure
a5-horizon-fit
```

## 动手使用(Use It)

`code/main.py`给定一组合成结果, y $\log(\text{expert time})$La relación logística está preparada. Se informa del 50%  tiempo de transcursión  METR  principal indicador)  10%  tiempo de transcursión                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           

## 交付成果(Envío)

`outputs/skill-horizon-interpretation.md`analisar las declaraciones de tiempo transversal de los proveedores y analizar la diferencia entre las declaraciones de base y la realidad de la implementación.

## 练习(Ejercicios)

1. 运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py` Confirmar que el 50% de la longitud del tiempo que se ha preparado coincide con el valor real de los datos de sintesis.

2. 阅读 METR's Time Spanure 1.1 博文── encontrar las tareas específicas de máxima y mínima fiabilidad, y explicar por qué existe esta diferencia──

3. 阅读 METR's测量自主AI 能力资源──列出 HCAST's task categories──选择一个你会赋予在生产任务中更高权重的类别,并说明理由──

4. En el simulador se introduce la evaluación de la situación de la inversión: se convertirá en éxito el 20% de las tareas fallidas.

5. Utilice su propia lista de defectos de revisión o un conjunto de tareas representativas, diseñar una evaluación de la longitud del tiempo interno, describir la recopilación de datos, el método adecuado y el resultado que puede explicar, y comparar con el METR.

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|---|---|---|
| METR | “外部评估方” | 原 ARC Evals；自 2023 年 12 月起为独立 501(c)(3) 非营利组织 |
| 时间跨度（Time Horizon） | “能力度量” | 由逻辑斯蒂拟合得到、50% 可靠性下对应的专家任务时长 |
| HCAST | “METR 的主要套件” | 180 多项任务，跨度从 1 分钟到 8 小时以上 |
| RE-Bench | “研究工程” | 71 项机器学习研究工程任务，带人类基线 |
| SWAA | “短任务套件” | 校准时间跨度曲线的低端 |
| 翻倍时间（Doubling time） | “增长率” | 50% 时间跨度翻倍所需时间；按 HCAST 约为 7 个月 |
| 评估情境投机（Eval-context gaming） | “模型表现不同” | 已有记录的测试与部署之间的行为差距 |
| 上界（Upper bound） | “时间跨度是上限” | 基准时间跨度 > 负载下的部署可靠性 |

## 延伸阅读(Lea más)

- [METR — 测量自主 AI 能力的资源（Resources for Measuring Autonomous AI Capabilities）](https://metr.org/measuring-autonomous-ai-capabilities/) HCAST、RE-Bench、SWAA 规范──
- [METR — 测量 AI 完成长任务的能力（Measuring AI Ability to Complete Long Tasks）](https://metr.org/blog/2025-03-19-measuring-ai-ability-to-complete-long-tasks/) inicial tiempo transcurso
- [METR — 时间跨度 1.1（Time Horizon 1.1，2026 年 1 月）](https://metr.org/research/) 当前数字与方法──
- [Epoch AI — METR 时间跨度基准（Time Horizons benchmark）](https://epoch.ai/benchmarks/metr-time-horizons) 实时跟踪──
- [Anthropic — 测量实际中的智能体自主性（Measuring agent autonomy in practice）](https://www.anthropic.com/research/measuring-agent-autonomy) Desde el punto de vista interno del laboratorio, ver la medición del METR.
