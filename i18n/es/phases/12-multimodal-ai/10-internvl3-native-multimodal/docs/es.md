# InternVL3:原生多模态预训练(InternVL3: Pretraining Multimodal Nativo)

> Antes de InternVL3, cada VLM abierto seguía el mismo esquema de tres pasos: tomar un LLM de texto entrenado en millones de palabras de texto, conectar un codificador de vídeo, redimir la conexión de la parte. Esta práctica es efectiva, pero generará una deuda de alineamiento: el LLM de texto ya ha utilizado todo el presupuesto de la preparación en texto puro, no entiende el valor de la palabra de visión.

**Type:** Learn
**Languages:** Python, TypeScript（标准库，训练语料混合器）
**Prerequisites:** 阶段 12 · 05、阶段 12 · 07（方案）
**Time:** ~120 分钟

## 学习目标 (Objetivos de aprendizaje)

- 解释事后 VLM 训练为何积累对齐债务,引用三种可测症状: catastrophe性遗忘、回答漂移、视觉文本不一致──
- 描述 InternVL3 原生预训语料混合,以及文本: 交错: 描述比例的重要性──
- Comparación de la posición visual de la serie V2PE con la de la serie M-RoPE de la serie Qwen2-VL.
- Explicado en el programa de trabajo de la Universidad de San Francisco, el programa de trabajo de la Universidad de San Francisco, el programa de trabajo de la Universidad de San Francisco, el programa de trabajo de la Universidad de San Francisco, el programa de trabajo de la Universidad de San Francisco, el programa de trabajo de la Universidad de San Francisco, el programa de trabajo de la Universidad de San Francisco, el programa de trabajo de la Universidad de San Francisco, el programa de la Universidad de San Francisco, el programa de la Universidad de San Francisco, el programa de la Universidad de San Francisco, el programa de la Universidad de San Francisco, el programa de la Universidad de San Francisco, el programa de la Universidad de San Francisco, el programa de la Universidad de San Francisco, el programa de la Universidad de San Francisco, el programa de la Universidad de San Francisco, el programa de San Francisco, el programa de la Universidad de San Francisco, el programa de San Francisco, el programa de la Universidad de San Francisco, el programa de San Francisco, el cual se desarrolla en el año pasado.

## 问题(El problema)

Después de la formación de VLM, los estudiantes reciben una formación de LLM (Llama, Vicuna, Qwen, Mistral), reañadir la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la que se hace:

1. 结 LLM + 结视觉编码器 + 可训练投影机, en la descripción de la formación para la integración en conjunto.
2. 解 LLM,在指令数据(LLaVA-Instruct、ShareGPT4V) 上训练──
3. Las tareas seleccionadas son específicas.

Se presentarán tres síntomas de la deuda:

- 灾难性遗忘 (catastrófico olvido) 事后 VLM 遗忘纯文体技能──GSM8K 分数下降 5-10 个百分点,Hellaswag 分数下降,纯文本智能体退化──
- 回答漂移(Respuesta deriva) ―― El mismo problema visual cambia un poco la frase, se obtiene una respuesta diferente―
- 视觉文本不一致 (Visual-text inconsistency)  VLM 能正确描述图像,随后回答问题却与自己的描述矛盾──视觉词元不像文本那样参与LLM 内部一致性检查──

Los síntomas se registran en el registro completo.

## 概念(El concepto)

### Original生多模态预训练(préentrenamiento multimodal nativo)

InternVL3 Desde el principio de entrenamiento, el lenguaje desde el primer paso es el modo original.

- 40% 纯文本数据(FineWeb、Proof-Pile-2 etc)
- El 35% 交错图文数据(OBELICS、MMC4 风格)
- 20% 配对图像描述数据
- 5% 视频文本数据

视觉词元、文本词元和跨模态交互 从第一梯度步骤起就参与同损失―― no hay entrenamiento preparado, no hay proyector结阶段, tampoco hay necesidad de recuperación de desastres 遗忘――

El modelo básico adopta un entrenamiento de una sola etapa, después realiza instrucciones de modificación, pero el modelo básico ya ha visto los términos de la visión como una entrada de primer nivel y no puede entender.

### V2PE:可变视觉位置编码(V2PE (codificación de posición visual variable))

M-RoPE de Qwen2-VL utiliza el eje fijo de distribución.

- 文本词元使用一维位置 (文本索引)
- 图像块使用二维位置(行、列) 』
- 视频使用三维位置(时间、行、列)

Los tres comparten el mismo número básico de frecuencia de RoPE, pero la distribución de dimensiones ocultas de cada segmento es un parámetro de aprendizaje, y no una división fija.

La declaración de desaparición de V2PE es: bajo la misma cantidad de cálculo, el video está en el punto de partida de M-RoPE.

### 视觉分辨率路由器(Rutador de resolución visual, ViR)

Esta es una optimización de implementación. No todas las imágenes necesitan codificación de resolución completa. Una de las fotos de un solo objeto, detalles pocos, según el código original de 1280px, perderá palabras. ViR es una pequeña clasificación, que prevé responder a la pregunta con la resolución mínima necesaria en la codificación.

路由分三档:低分辨率(256 词元) 中等(576) 、高分辨率(2048+) ・・・ El 60% de la producción de tráfico de consultas de uso bajo o medio档 ya es suficiente。 el efecto neto es bajo la misma calidad, el volumen de producción alcanza 2-3 veces。

### 视觉语言解部署(Deployment Disconnected Vision-Language,DvD)

服务大型VLM 时,视觉编码器每张图像运行一次,LLM 则为每输出词元自归运行.

Para el modelo de 8B + 400M, la capacidad de un solo nodo de DVD es aproximadamente el doble de la de la misma implementación.

### 单阶段与多阶段质量(Calidad de una sola etapa frente a la calidad de varias etapas)

InternVL3   principales bases de datos: 78B 参数当达到Gemini 2.5 Pro 的MMMU-Pro 水平; 38B 时达到GPT-4o; 8B 时领跑开放 8B 榜单──全部使用单阶段预训+指令微调方案──

Para la hipótesis de la deuda puede medirse: por cada unidad obtenida de la visión, el nivel de la base de cálculo de la pérdida de la información (MMLU, GSM8K) es menor que el nivel de Qwen2.5-VL-7B. El modelo es más común, ya que el entrenamiento es un solo, y no dividido en dos partes.

### InternVL3.5 y InternVL-U

InternVL3.5(2025 年 8 月) ampliar este programa.

InternVL-U(2026)加入统一生成:在同一骨干网络之上通过MMDiT 输出头生成图像──U代表理解 + 生成(U代表理解 + 生成) ,追求转移式统一模型(第 12.13 课)──同一原生预训骨干网络支持理解头与生成头──

### Originarios de la formación previa)

El entrenamiento previo de la vida no es gratuito:

- 計算── desde zero entrenamiento de nuevos VLM el costo y el texto de entrenamiento LLM es similar, necesita millones de GPU 小時──事后适配重复使用既有LLM 权重,节省大部分成本──
- Número de datos: Número de datos: Número de datos: Número de datos: Número de datos: Número de datos: Número de datos: Número de datos: Número de datos: Número de datos: Número de datos: Número de datos: Número de datos: Número de datos: Número de datos: Número de datos: Número de datos: Número de datos: Número de datos: Número de datos: Número de datos: Número de datos: Número de datos: Número de datos: Número de datos: Número de datos: Número de datos: Número de datos: Número de datos: Número de datos: Número de datos: Número de datos: Número de datos: Número de datos: Número de datos: Número de datos: Número de datos: Número de datos: Número de datos: Número de datos: Número de datos: Número de datos: Número de datos: Número de datos: Número de datos: Número de datos: Número de datos: Número de datos: Número de datos: Número de datos: Número de datos: Número de datos: Número de datos: Número de datos: Número de datos: Número de datos: Número de datos: Número de datos: Número de datos: Número de datos: Número de datos: Número de datos: Número de datos: Número de datos: Número de datos: Número de datos: Número de datos: Número de datos: Número de datos: Número de datos: Número de datos: Número de datos: Número de datos: Número de datos: Número de datos: Número de datos: Número de datos: Número de datos: Número de Número de datos: Número de Número de datos: Número de Número de Número de Número de Número de Número de Número de Número de Número de Número de Número de Número de Número de Número de Número de Número de Número de Número de Número de Número de Número de Número de Número de Número de Número de Número de Número de Número de Número de Número de Número de Número de Número de Número de Número
- 基础 LLM 复用──原生预训练放弃后直接替换新 LLM的选项──事后方式只需重新训练适配器,就能将 Llama-3.1 换成 Llama-4──

El juicio de InternVL3 es: la deuda en la empresa es más costosa que la pérdida de la repetición.

```figure
l5-native-pretrain
```

## 实际应用(Use It)

`code/main.py`Es un entrenamiento de lenguaje y de la lengua de la lengua.

- 接收目标语料比例 ((文本%、交错%、描述%、视频%), calcular el número de pasos anticipados de cada tipo de modelo.
- Para un grupo de consultas, el número de palabras en el grupo de datos de la información (en inglés, "VIR") se calcula en un 50% de la cantidad de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de
-  Según el codificador y el informe de la MLL 浮点运算量 DvD 吞吐量估算──
- Y la comparación de los resultados con los parámetros, cálculos, datos y pronóstico de los síntomas de la deuda en la vida previa.

## 交付成果(Envío)

本课交付                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          `outputs/skill-native-vs-posthoc-auditor.md` Proponer un plan de formación de VLM, que evalúe la forma de vida o de suceso, marque el riesgo de deuda, y proporcione el contenido de la información.

## 练习(Ejercicios)

1. Estimación de la diferencia de la cantidad de cálculo de InternVL3-8B (en inglés) con LLaVA-OneVision-7B (en inglés) 事件后适配) GPU 小时比大约是多少?

2. InternVL3  informes 40%  texto / 35% 交错 / 20% 描述 / 5% 视频──若目标任务以视频为主,提出新比例,并论证为何基础模型仍需要大量文本和描述数据──

3. 阅读MM1.5 第4节关于遗忘的内容――说出后训练退化最大的具体基准,退化幅度是多少?

4. ViR va a encoder el 60% del tráfico en una resolución baja. ¿Qué consultas se dirigen mal, es decir, que necesitan una resolución alta para ser enviadas a una resolución baja?

5. ¿En qué modo se reduce la capacidad de transmisión de DVD en lugar de aumentar la capacidad de transmisión?

## 关键术语(Términos clave)

| 术语（Term） | 常见说法 | 准确含义 |
|------|-----------------|------------------------|
| 原生多模态预训练（Native multimodal pretraining） | “一起从零训练” | 文本 + 图像 + 视频词元从第 1 步起参与损失，而非事后添加 |
| 对齐债务（Alignment debt） | “事后代价” | 向冻结 LLM 添加视觉导致的、可测量的文本技能与回答一致性退化 |
| V2PE | “可变视觉位置编码” | 按模态学习位置编码分配，是 InternVL3 对 M-RoPE 的后继方案 |
| ViR | “分辨率路由器” | 编码前逐查询选择最低所需分辨率的小分类器，节省推理词元 |
| DvD | “解耦部署” | 视觉编码器在一个 GPU，LLM 在另一个，通过流交接；大型 VLM 吞吐量翻倍 |
| InternVL-U | “统一理解 + 生成” | 2026 年后续模型，为原生预训练骨干网络增加图像生成头 |
| 交错语料（Interleaved corpus） | “OBELICS / MMC4” | 按自然阅读顺序包含文本和图像的文档，是原生预训练原料 |

## 延伸阅读(Lea más)

- [Chen 等人：InternVL 1（arXiv:2312.14238）](https://arxiv.org/abs/2312.14238)
- [Zhu 等人：InternVL3（arXiv:2504.10479）](https://arxiv.org/abs/2504.10479)
- [InternVL3.5（arXiv:2508.18265）](https://arxiv.org/abs/2508.18265)
- [InternVL-U（arXiv:2603.09877）](https://arxiv.org/abs/2603.09877)
- [Zhang 等人：MM1.5（arXiv:2409.20566）](https://arxiv.org/abs/2409.20566)
