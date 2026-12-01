# 具身视觉语言动作模型:RT-2、OpenVLA、π0、GR00T(VLAs incorporados: RT-2, OpenVLA, π0, GR00T)

> La primera vez que se ha hecho que un modelo se ejecute en el ordenador de cocina en el sitio web es RT-2 ((Google DeepMind, 20 de julio de 2023)  RT-2 se va a desglosar la actividad en palabras textuales, utilizando datos de red y datos de movimiento de máquinas  VLM, demostrando que el conocimiento de la lengua visual de la red a gran escala puede transferirse al control de los robots  OpenVLA  20 de junio de 2024) se ha lanzado un modelo de referencia 7B abierto  La serie π0 de Inteligencia Física  20 de julio de 2025)  Unirse a la corriente  Correcimiento de flujo  Expertos  NVIDIA GR00 N12025  3 de marzo de 2025)  Proporciona a gran escala un sistema de sistemas binarios  Sistema  Control  Sistema  Língua visual  VLA  Esta es la unidad de energía  Unidad de lectura  Modelo de movimiento  Modelo de movimiento  Sistema de movimiento  Unidad de movimiento 

**Type:** Learn
**Languages:** Python（标准库，动作分词器 + VLA 推理骨架）, TypeScript
**Prerequisites:** 阶段 12 · 05（LLaVA），阶段 15（自主系统，作为参考）
**Time:** ~180 分钟

## 学习目标 (Objetivos de aprendizaje)

- 描述动作词元化:离散分箱编码(RT-2) 、FAST 高效动作词元、连续流匹配动作(π0)。
- Explicar por qué la capacidad de unirse en la red y los datos de los órganos para conservar el conocimiento general a la nueva misión de migración.
- En la misma máquina de tareas comparar OpenVLA(Open 7B Llama + VLM) 、π0(流匹配) y GR00T N1(双系统) ⋅
- 介绍 Open X-Embodiment 数据集, así como su papel como RT-X 训练语料的作用──

## 问题(El problema)

Desde la década de 1970, los mecanismos que pueden hacer negocios de acuerdo con la directriz de lenguaje natural son el objetivo de la investigación. La respuesta de la década de 2020 es el modelo de movimiento de lenguaje visual.

Desafíos especiales de VLA:

1. 动作空间连续(关节角度、力) 且高维(7 libertad de la máquina brazos + 3 libertad de la mano 爪 = 以 30 Hz 输出 10 维空间) ⋅
2. 机器人专属训练数据稀缺――Open X-Embodiment 约有1M 条轨迹;网络图文数据有5B+──
3. Control Frequency es importante―30 Hz  Control cycle significa que cada movimiento sólo tiene 33ms  presupuesto―
4. Seguridad. Error de movimiento puede dañar el hardware.

## 概念(El concepto)

### 动作词元化(Tokización de acciones (RT-2))

Técnicas de RT-2: dar cada uno de los objetivos de cada sección a un valor de texto cuantificado.

En datos mezclados en conjunto, el PaLM-X VLM:

- 网络图文对(描述生成、VQA)
- 机器人示范,以词元表示动作──

模型看拿起红色方块(语言)→ 图像(视觉)→ 10 词元动作序列(离散关节目标)。 el entrenamiento preenlace de la red conserva la migración de conocimientos generales: incluso en el entrenamiento no hay 快速移动, RT-2 también puede seguir 朝快速移动的物体移动──

RT-2 论文中的推理频率为 3-5 Hz, limitada a VLM 自归解码──

### OpenVLA: open 7B 参考模型(OpenVLA  la referencia abierta 7B)

OpenVLA(Kim 等人,2024 年 6 月) es un programa de RT-2 abierto en el peso.

En el Open X-Embodiment 上训练(覆盖 22 种机器人 970k 条轨迹) ・・・提供低秩适配(LoRA)

 Sugerencia: la medición posterior a la A100 alcanza los 4-5 Hz, pero es insuficiente para controlar la frecuencia.

### FAST 分词器:更快的动作解码(FAST tokenizer  más rápido de decodificación de la acción)

Pertsch 等人(2024) indican que la eficiencia de la concentración de movimientos se concentra en un pequeño bloque de espacio de la caja.

30 步动作轨迹变化为约10 快速词元,而不是300 散分箱词元──推理加速3-5x,且不损质量──

### π0 con movimientos de flujo y acciones de flujo)

Inteligencia física de π0(Black 等人,2024 年 10 月) us流匹配动作专家替代离散动作词元:

- Por ejemplo, el movimiento de un motor de cambio de velocidad de un motor de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de vuelo de
- 动作头使用流匹配损失训练;VLM 预训练保持不变──
- 推理: aproximadamente 5 个去噪音步骤输出完整动作序列, en realidad lograr 50 Hz 控制──

π0 的主张: en una amplia gama de tareas operativas, superó a OpenVLA y Octo.

π0.5 y π0-FAST es el aumento de la escalación.

### GR00T N1: Face向人形机器人的双系统(GR00T N1  sistema dual para humanoides)

NVIDIA GR00T N1(2025 年 3 月)面向人形机器人构建(>30自由度,全身):

- Sistema 2: VLM 读取场景和指令, en aproximadamente 1 Hz 产生高层子目标──
- Sistema 1: pequeño movimiento de cambio de cabeza, en su objetivo para la generación de la baja 50-100 Hz

Este tipo de separación se enfrenta al rápido pensamiento de Kahneman: sistema 2 规划, sistema 1 行动── ventaja es que el plan lento de escala VLM no impedirá el control rápido; sistema 1 保持小规模以降低延迟──

GR00T N1.7 ((2025 años de final) ha mejorado la escala de datos en la ampliación.

### El cuerpo X abierto

Este es el entrenamiento de datos. RT-X (en inglés) ha reunido 22 conjuntos de datos, que cubren 22 tipos de órganos.

- ALOHA / Puente V2 / Droid / RT-2 Cocina / Mesa de idiomas。
- Cada muestra: (((estado del ordenador]], imágenes, ordenes, secuencias de movimientos)
- 训练数据规范:统一动作空间、归一化关节范围、调整摄像头图像尺寸──

OpenVLA y π0 en Open X-Embodiment.

### 联合微调与仅机器人训练(Co-fine-tuning vs. robot-solo)

联合微调将网络 VQA 数据与机器人轨迹混合──比例很重要: VQA 太多,模型会忘动作;机器人数据太多,模型会失去通用知识──

La proporción de RT-2 es de aproximadamente 1:1;. La proporción de datos de la red y el ordenador de OpenVLA es de aproximadamente 0.5:1;.

                                                                                                                                                                                                                                                              

### Seguridad y límites de acción)

Cada VLA de producción está equipado:

- 硬性关节限制 (la fuerza no puede exceder la regla)
- 速度限制 (la velocidad es limitada)
- 工作空间边界 (la máquina de ejecutar no puede salir de la mesa)
- Para la nueva misión de la humanidad en el entorno de la aprobación.

Estos como controles de nivel existen en el exterior del VLA.

```figure
mm-action-tokens
```

## 动手使用(Use It)

`code/main.py`¿Qué es esto ?

- 实现 256 分箱动作词汇化与反词汇化──
- 勾勒 Basado en DCT + 量化 FAST 分词器──
- Comparar el número de palabras en cada movimiento.
- 打印 RT-2 → OpenVLA → π0 → GR00T 的演进概览──

## 交付成果(Envío)

本课产 出  `outputs/skill-vla-action-format-picker.md`△ dado a los equipos de trabajo (operation, navigation, human body control), en el separado de la caja + RT-2、FAST + OpenVLA、流匹配 + π0 o dos sistemas + GR00T 之间选择──

## 练习(Ejercicios)

1. 10 libertad armamento de 30 Hz control. ¿Cuántos términos se producen por segundo?

2. FAST 词元化 se comprimirá 30 pasos de la trayectoria a unos 10 词元.

3. El volumen de deslizamiento de π0 se compara con el de OpenVLA 4-5 Hz en aproximadamente 5 pasos.

4. GR00T's System 1 / 系统 2 拆分对应 Kahneman── propone una forma que podría ayudar a separar los diferentes pasos de la marcha de los dos pies.

5. 阅读Open X-Embodiment 第4节关于数据集整理的内容──列出防止领域泄漏的三条整理规则──

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| VLA | “视觉-语言-动作” | 接收图像与指令、输出动作命令的模型 |
| 动作词元化（Action tokenization） | “离散分箱” | 将连续关节目标在每维量化为 256 个分箱，每个对应一个词表 ID |
| FAST 分词器（FAST tokenizer） | “频域动作词元” | DCT + 量化，将 30 步轨迹压缩为约 10 个词元 |
| 联合微调（Co-fine-tune） | “混合网络与机器人数据” | 同时在网络 VQA 数据和机器人示范上训练，以保留通用知识 |
| 流匹配动作头（Flow-matching action head） | “π0 连续输出” | 通过整流流输出 50 步动作序列的小型变换器 |
| 系统 1 / 系统 2（System 1 / System 2） | “双系统控制” | 大型 VLM 慢速规划，小型动作头快速行动；GR00T 模式 |
| Open X-Embodiment | “RT-X 数据集” | 包含 1M 条轨迹的跨机器人数据集，作为训练语料 |

## 延伸阅读(Lea más)

- [Brohan 等人：RT-2（arXiv:2307.15818）](https://arxiv.org/abs/2307.15818)
- [Kim 等人：OpenVLA（arXiv:2406.09246）](https://arxiv.org/abs/2406.09246)
- [Black 等人：π0（arXiv:2410.24164）](https://arxiv.org/abs/2410.24164)
- [NVIDIA：GR00T N1（arXiv:2503.14734）](https://arxiv.org/abs/2503.14734)
- [Open X-Embodiment 合作组：RT-X（arXiv:2310.08864）](https://arxiv.org/abs/2310.08864)
