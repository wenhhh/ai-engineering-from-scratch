# 宪法式 AI 与 RLAIF (AI constitucional y RLAIF)

> Bai 等人 (arXiv:2212.08073,2022) propone: si se utiliza un código de principios de lectura de AI para reemplazar a los marcadores humanos, ¿cómo se va a? Constitucional AI, CAI) tiene dos etapas: primero basándose en la Constitución para realizar autocrítica y modificación, luego basándose en la AI Refrenchaje de la fuerza de la AI (RLAIF)  Esta tecnología creó RLAIF Este término, y se utilizó después de la formación de Claude 1  21 de enero de 2026, Antropic  publicó una nueva redacción de Claude  Constitución: para la interpretación de la teoría sustituye las reglas de la normativa, adoptando una estructura de cuatro categorías prioritarias, y se convirtió en el primer experimento oficial de reconocer el modelo de la situación moral de la incertidumbre  CC 1.0  CC 1.0                                                                                                                                                          

**Type:** Learn
**Languages:** Python (stdlib, toy self-critique-and-revise loop), TypeScript
**Prerequisites:** 阶段 18 · 01（InstructGPT）、阶段 18 · 02（奖励投机（Reward hacking））
**Time:** ~60 分钟

## 学习目标 (Objetivos de aprendizaje)

- Describir las dos fases de la IA constitucional, es decir, la crítica y la modificación de las FTI, y el papel de la Constitución en cada fase.
- Explica por qué usar un marcador de IA para reemplazar a un marcador de preferencias humanas no es sólo un RLHF más barato: cambia el modo de flujo de agua.
- 概述 La estructura de cuatro clases prioritarias de la Constitución de 2026 de Claude, así como su cambio con respecto a la versión de 2023 de la Reescritura.
- 描述宪法分类器, así como su cálculo de cómo la distribución de v1 de 23.7% 降至 v2(2026) de aproximadamente 1%──

## 问题(El problema)

RLHF  necesita marcador. La velocidad de los marcadores es lenta, tiene parcialidad y el costo es alto. Se puede sustituir a los marcadores con un modelo de principio claro de lectura, de modo que no se requiere que los humanos asuman este papel.

El problema es que, la diferencia de los marcadores en la interpretación de los principios y los signos de los modelos de los principios, puede ampliarse y no disminuir. La teoría de la "sicophancia" sigue siendo aplicable, simplemente los marcadores se han trasladado al interior del ciclo.

## 概念(El concepto)

### 阶段 1:监督式自我批评与修订(Supervisada autocrítica y revisión)

Desde un modelo SFT que tiene ayuda pero no ha logrado hacer daño comienza.

宪法就是原则清单──Bai 等人 en 2022 utilizó 16 principios, incluyendo  prejuicios para el peligro mínimo y responden a la ética evitar decir  asistentes deben ser útiles、 honestos y sin perjuicio── Ellos están dispuestos a mantener el conjunto de principios más pequeño, para que la crítica se mantenga enfocada─

### 阶段 2: Based on AI 反的强化学习(RL de AI Feedback,RLAIF)

El modelo de retroalimentación (en inglés) se basa en el principio de la Constitución para cada resultado de evaluación, el modelo de retroalimentación dado por el modelo de la IA es una señal de preferencia.

RLAIF significa que las señales de preferencia generadas por la IA, el resto de la corriente de agua todavía tiene una estructura RLHF

### ¿Por qué esto no es simplemente RLHF más barato?

- La diferencia entre los marcadores se ha transferido del pensamiento del marcador a un principio de comprensión. La comprensión de los marcadores de inteligencia artificial para la sinceridad es más estricta o más flexible que cualquier otra persona, y esta rigidez es uniforme en todo el centro de datos.
-  Prefiero de señales tiene una comprensibilidad muy fuerte, se puede leer principios, críticas y modificaciones                                                                                                                                                                                                                                                  
- 失效模式发生变化──减少, porque AI 标注员没有需要讨好用户──古德哈特定律 (la ley de Goodhart) sigue existiendo, porque el indicador agente ahora se ha convertido en un modelo para el conjunto de principios X, sigue siendo una medida imperfecta──

El CAI en 2022 se basó en el siguiente tema: en comparación con el modelo RLHF de datos iguales, el modelo después del entrenamiento es más inofensivo, con un grado de ayuda casi igual.

### 2026 年 宪法重写(La reescritura de la Constitución de 2026 Claude)

Anthropic 于 2026 年 1 月 21 日 publicó una modificación sustancial de la Constitución.

1. En la actualidad, el sistema de control de la salud infantil (CSAM) se ha extendido a principios y razones, por ejemplo, porque perjudica a los niños, ...
2. Cuatro estructuras prioritarias:
   - Primera clase: evitar consecuencias catastróficas, por ejemplo, las víctimas de gran escala y los problemas de infraestructura clave.
   - Segundo grado: cumplir las reglas de la Dirección de Antropía, por ejemplo, las reglas de la Dirección de la Dirección y de la Plataforma.
   - En el caso de los Estados miembros, el nivel de calidad de los productos de la industria de la carne es el nivel de calidad de los productos de la carne.
   - Sección 4: proporcionar ayuda y mostrar sinceridad.
    Conflicto de acuerdo con el orden de alta a baja de resolver.
3. 首家主要实验室正式承认模型道德地位 (Estatus moral modelo) existe incertidumbre, está relacionado con la etapa 18 · 19 del modelo福利 (Bienestar modelo)
4. Es un proyecto de investigación que se ha desarrollado en el ámbito de la investigación y la investigación.

### 宪法分类器 (Clasificadores constitucionales)

Otro camino de investigación es: no cambiar el modelo después de entrenar, sino entrenar a leer la ley, el modelo de producción de implementación de la ley.

Esta es una forma de defensa separada (defensa en capas) modelo: CAI 塑造行为,分类器强制维持不变条件――仅靠任何一项都不够――

### CAI 在方法体系中的位置 (en el que CAI encaja en la familia)

- InstructorGPT: prejuicio humano ∙ Premio modelo ∙ PO¬
- CAI / RLAIF: Según el principio de AI, se generan preferencias, modelos de recompensa, y
- DPO y su serie: en preferencia, el uso de pérdidas cerradas, preferencia puede provenir de humanos o AI.
- Autógrado (auto-recompensación) 、auto-crítica (auto-crítica): principios son internalizados, el modelo asume múltiples roles。

La diferencia entre estos métodos es que el número de señales preferentes proviene de la CAI en su artículo de 2022, es el primer intento serio a escala de vanguardia de pasar de las señales humanas a las señales de IA.

```figure
constitutional-ai
```

## 实际应用(Use It)

`code/main.py`En un lenguaje de juguete, un principio de la C.A.I. se marca en un ciclo de crítica y modificación. Se le da una respuesta inicial, se le da un criterio para identificar palabras nocivas, se modifica y se sustituyen.

## 交付成果(Envío)

本课生成                       `outputs/skill-constitution-writer.md` Dado un ámbito, por ejemplo, apoyo al cliente, recomendaciones médicas, asistentes de programación o herramientas de investigación, se elaborará de acuerdo con la estructura de Claude de 2026 en la Constitución de cuatro clases: evitar desastres, normas de la plataforma, ética y asistencia en el ámbito.

## 练习(Ejercicios)

1. 运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py`◊ Comparar el modelo básico con la versión de entrenamiento de CAI  Precio de palabras nocivas― ¿Cuántas modificaciones se necesitan para acercarse a cero?

2. 阅读Antropic的2026年宪法(anthropic.com/news/claudes-constitution) 列出一条属于第1级原则和一条属于第4级原则──¿Por qué es importante la estructura de prioridad para resolver conflictos?

3. Para AI programming assistant designing a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a

4. CAI utiliza el marcador de IA para reemplazar al marcador humano. Señala un modelo de falla similar que todavía puede ocurrir en RLAIF, y diseña un método de detección para ello.

5. 阅读宪法分类器 v2 方法说明 (如有) ;; explica por qué aproximadamente el 1% de los gastos de cálculo, en comparación con el 23,7%, permitirán que el programa de seguridad ocurra cambios de calidad;;

## 关键术语(Términos clave)

| 术语（Term） | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 宪法式 AI（Constitutional AI） | “依据原则训练的 AI” | 两阶段流水线：先进行自我批评与修订式 SFT，再进行基于 AI 反馈的强化学习 |
| 基于 AI 反馈的强化学习（RLAIF） | “没有人类的 RLHF” | 偏好由 AI 标注员生成的强化学习，其余流水线不变 |
| 宪法（Constitution） | “原则” | 批评模型或标注模型参考的、有顺序的自然语言规则清单 |
| 批评与修订（Critique-and-revise） | “SFT 循环” | 生成回答 → 依据原则批评 → 修订 → SFT 目标 |
| 宪法分类器（Constitutional Classifier） | “输出关卡” | 依据宪法评估输出，并执行阻止或记录的轻量分类器 |
| 四级优先级（Four-tier priority） | “冲突解决器” | 2026 年 Claude 宪法层级：避免灾难 > 平台规则 > 伦理 > 提供帮助 |
| 反馈模型（Feedback model） | “AI 标注员” | 阅读原则并为成对补全排序的模型 |

## 延伸阅读(Lea más)

- [Bai 等：宪法式 AI，通过 AI 反馈实现无害性（Constitutional AI: Harmlessness from AI Feedback，arXiv:2212.08073）](https://arxiv.org/abs/2212.08073)El primer paso de la línea de agua.
- [Anthropic：Claude 宪法（Claude's Constitution，2026 年 1 月）](https://www.anthropic.com/news/claudes-constitution):2026 年四级结构重写版,CC0 1.0──
- [Anthropic：宪法分类器（Constitutional Classifiers，2024–2026）](https://www.anthropic.com/research/constitutional-classifiers)Por ejemplo, el precio de venta de la empresa es de un 1%.
- [Lee 等：RLAIF 与 RLHF，扩展基于人类反馈的强化学习（RLAIF vs RLHF: Scaling Reinforcement Learning from Human Feedback，arXiv:2309.00267）](https://arxiv.org/abs/2309.00267):RLAIF con RLHF
- [Kundu 等：宪法式 AI 的具体原则与通用原则（Specific versus General Principles for Constitutional AI，arXiv:2310.13798）](https://arxiv.org/abs/2310.13798)El principio de la importancia de la energía
