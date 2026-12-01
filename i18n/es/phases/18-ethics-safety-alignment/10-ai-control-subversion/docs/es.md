# AI 控制: incluso en el caso de un revuelo todavía puede mantenerse seguro

> Greenblatt、Shlegeris、Sachan 和 Roger(Redwood Research,arXiv:2312.06942,ICML 2024) utiliza el control para reescribir el problema de seguridad: dar un modelo fuerte y increíble U, que puede estar optimizando de forma resistente para dañar sus intereses, ¿qué protocolos pueden permitirle obtener un trabajo útil y al mismo tiempo limitar la probabilidad de resultados inaceptables?

**Type:** Learn
**Languages:** Python (stdlib, safety-vs-usefulness frontier on code-backdoor task), TypeScript
**Prerequisites:** 阶段 18 · 07（潜伏智能体（sleeper agents））、阶段 18 · 08（密谋（scheming））、阶段 18 · 09（伪装对齐（alignment faking））
**Time:** ~75 分钟

## 学习目标 (Objetivos de aprendizaje)

- 定义 AI 控制(AI Control) de amenaza modelo:不可信强模型 U、可信较弱模型 T、可信人力预算 H。
- Describir el protocolo de edición de código creíble, y por qué está mejor controlado en la misión de código posterior del ICML 2024:
- Explique la diferencia entre estar en paz y controlar: estar en paz significa que usted merece la confianza, controlar significa que usted no merece la confianza, pero nosotros seguimos seguros.
- La capacidad humana no puede expandirse, el modelo de confianza débil finalmente se retrasa, el control no puede producir un modelo de confianza fuerte.

## 问题(El problema)

Sección 79   muestra que el modelo de vanguardia puede tener un engaño contra la organización, realizar un complot, o fingir contra la organización. Por lo tanto, el problema de seguridad se reafirma como: ¿puede obtener un trabajo útil de un modelo no confiable, sin darle la oportunidad de causar consecuencias inaceptables?

## 概念(El concepto)

### 威胁模型 (El modelo de amenaza)

控制采用:
- U: modelo increíble, capacidad fuerte, puede tener resistencia, evaluación según que tenga resistencia a la manipulación.
- T:可信较弱模型──能力较弱, pero ya sabe que no tiene resistencia──
- H:可信人力──预算小,无法扩展──

El sistema debe utilizar U para producir resultados útiles. Los operadores intentan generar resultados concretos inaceptables, por ejemplo, la puerta posterior del código de entrega, mientras mantienen una cierta proporción de trabajo útil legítimo, para obtener un valor de utilidad.

Control abandona la confianza en U, y en el caso de la falta de confianza en U, el acuerdo todavía puede mantenerse seguro.

### La tarea de la puerta trasera de la CML 2024

提示词是竞赛级编程问题──U 生成候选解答──隐藏判定器(Oracle) Revise si hay una puerta trasera en la solución, incluso si el código produce errores de salida de una entrada específica──Red Team Control U,并获准查看协议全部内部细节──协议必须最大化问题率,同时将后门交付率保持在值以下──

### Cuatro protocolos comparados)

- **基线（Baseline）：**直接交付 U 的输出── 有用性最高,安全性最低──
- **预先审计（Upfront auditing）：**Para todos los productos y servicios de producción, la seguridad es máxima, pero el presupuesto se agota rápidamente.
- **不可信监控（Untrusted Monitoring）：**El segundo ejemplo de U es el primer ejemplo de H 审计被标记的输出――风险在两个 U 实例可能串通 () 
- **可信编辑（Trusted Editing）：**Cada consulta es realizada por T 编辑 U 的输出. Si T 没有把握, entonces se transfiere H ⋅

Greenblatt  et al. encontró que el editor de confianza en el software de gestión de datos es mejor que el control de confianza, es decir, tiene una mayor utilidad bajo cada nivel de seguridad.

### ¿Por qué la edición de confianza gana?

El segundo ejemplo de la necesidad de supervisión de U no puede coordinarse con el primero. Pero a través de la información de la información de la información de la información de la información de la información de la información, los dos pueden ser combinados. El acuerdo debe invertir en la resistencia al presupuesto de la información, por ejemplo, la reescritura o la mezcla, lo que también debilitará la señal del monitor. El editor de la confianza evita completamente la comunicación, ya que T es creíble.

### Los cuatro ejes del protocolo)

1. U 扮演什么角色: sólo generar, sólo controlar, o bien bien ambos y dos.
2. T 扮演什么角色: editor,监控器, o重新采样器.
3. 如何分配H:均审计、随机审计或按标签审计──
4. ¿Cuánto dinero se ha puesto en el acuerdo para resistir la transmisión?

### Conforme al orden y al control (Alignment vs control)

- ¿Es seguro que no hay nada que ver con esto?
- Control: ¿Puede usarlo en condiciones de inseguridad?

El control no produce modelos perfectos, sino que permite que los modelos no perfectos se utilicen de forma segura.

### Tres límites fundamentales)

- La capacidad de trabajo de las personas no se puede extender.
- Cuando T es más débil que U, el mensaje de edición de T se convierte en ruido.
- 控制不等对齐――在ASL-3 (第 18 课) 有效协议,不一定在ASL-4 有效――如果 U 能操纵 T,或推断 H 的审计分布,控制就会失败――

### Progreso del año 2025

AISI UK y Redwood 合作研究控制安全论证(Control Safety Cases,metr.org / redwoodresearch.org,2025): control safety论证说明, en la U 采用最坏情况假设时,协议能够限制不可接受后果的概率──安全论证(第 18 课) heredó el marco de control──

### En la fase 18 de la fase 18 de la posición de la fase 18

Sección 69 课描述威胁,即欺骗是可能的. Sección 10 课描述假设威胁真实存在时的防御范式. Sección 11 课描述互补的主动改进范式. Sección 11 课描述互补的主动改进范式.

```figure
al-control-protocol
```

## 实际应用(Use It)

`code/main.py`En el juego, en el juego, se pueden realizar cuatro protocolos. Se producen cuatro protocolos, en el que se puede utilizar una parte de la estrategia de la red team.

## 交付成果(Envío)

本课生成                       `outputs/skill-control-protocol-audit.md` Describir el protocolo de implementación, identificar el papel de U、T、H, señalar el camino de paso, y estimar la posición del protocolo bajo la presión de la red team en la vanguardia de la utilidad y la seguridad.

## 练习(Ejercicios)

1. 运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py` La utilidad y seguridad de la red de redacción y la supervisión de la incredulidad.

2. Añade nuevo protocolo:T en baja temperatura reanudar, luego U  editar T de salida.Mesa su posición en la vanguardia.

3. El documento de 2024 asume que U 能看到协议―― diseñar un acuerdo que se esté revisando qué exportaciones se están ocultando a U ̊• ¿Qué requisitos tiene este acuerdo para la implementación de infraestructuras?

4. 阅读Greenblatt 等人 2024 论文第7节的串通讨论── propone una medida de resistencia a la串通,并解释预期的有用性代价──

5. Para un uso U = GPT-4 级别、T = GPT-3.5 级别、H = 审计 1% 输出部署提出控制安全论证――指出论证依赖的最强假设――

## 关键术语(Términos clave)

| 术语（Term） | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| AI 控制（AI Control） | “遭遇颠覆仍安全” | 在最坏情况 U 下限制不可接受后果的协议设计 |
| 不可信模型（Untrusted model，U） | “强模型” | 我们希望从中获取工作、却不信任的高能力模型 |
| 可信模型（Trusted model，T） | “弱模型” | 已知没有对抗性、充当编辑器或监控器的较弱模型 |
| 可信人力（Trusted human，H） | “审计预算” | 有限且昂贵的专家劳动，提供真实值信号 |
| 可信编辑（Trusted Editing） | “T 编辑 U” | T 作为 U 输出关卡，对模糊输出调用 H 的协议 |
| 不可信监控（Untrusted Monitoring） | “U 监控 U” | 由第二个 U 实例评分的协议，只有额外投入才能抵抗串通 |
| 控制安全论证（Control safety case） | “正式论证” | 书面说明协议如何在最坏情况 U 下限制对手成功率 |

## 延伸阅读(Lea más)

- [Greenblatt、Shlegeris、Sachan、Roger：AI 控制（AI Control，arXiv:2312.06942）](https://arxiv.org/abs/2312.06942):: El artículo clásico del CIML 2024
- [Redwood Research：近期 AI 控制论文索引（Recent AI Control papers index）](https://redwoodresearch.substack.com/):20242025 年后续研究。
- [UK AISI + METR：控制安全论证（Control safety cases）](https://metr.org/blog/2025-03-26-common-elements-of-frontier-ai-safety-policies/)La aplicación real de los laboratorios en la actualidad es:
- [Hubinger 等：潜伏智能体（Sleeper Agents，第 7 课，arXiv:2401.05566）](https://arxiv.org/abs/2401.05566)El modelo de amenaza es el de control.
