# LLaVA-OneVision: una modelo de tratamiento单图、多图与视频(LLaVA-OneVision: Una imagen, una imagen múltiple, un video en un modelo)

> LLaVA-OneVision (Li 等人,2024 8 月) antes de abrirse VLM, el mundo tiene una gama independiente de modelos: procesar modelos de gráficos únicos LLaVA-1.5, Mantis、VILA, etc., así como modelos de vídeo Video-LLaVA、Video-LLaMA etc. Cada modelo se gana en su propio escenario, pero no puede superar otros escenarios. LLaVA-OneVision 主张,通过统一课程训练(Curriculum), permite que un modelo lidere entre tres escenarios; el efecto de la migración de tareas emergentes, incluida la migración de gráficos únicos a video, incluso la migración de gráficos únicos a gráficos únicos, incluso es superior al resumen de modelos especializados. El programa es simple: en cada escenario mantener un balance entre los elementos de visión y presupuesto, así como el presupuesto de una sola película a la película de VVD, y el presupuesto de la formación de múltiples películas, etc.

**Type:** Build
**Languages:** Python, TypeScript（标准库，词元预算求解器 + 课程规划器）
**Prerequisites:** 阶段 12 · 05（LLaVA）、阶段 12 · 06（任意分辨率）
**Time:** ~180 分钟

## 学习目标 (Objetivos de aprendizaje)

- 设计在单图,多图和视频输入之间保持平衡的视觉词元预算──
- An排 从单图向视频迁移技能的训练课程, evitar el olvido catastrófico (Catastrophic forgetting)
- Explicar en el programa de clases correctamente, por qué el modelo unificado de los mismos parámetros es mejor que el modelo especial.
- Explicar LLaVA-OneVision  informes de tres factores:

## 问题(El problema)

单图、多图和视频分别提出不同要求对模型的不同要求.

单图需要高分辨率词元 (en inglés: single image needs high resolution words元) 单图需要高分辨率词元 (en inglés: single image needs high resolution words元) 单图需要高分辨率词元 (en inglés: single image needs high resolution words元) 单图需要高分辨率词元 (en inglés: single image, anyRes, about 2880 个视觉词元), 单图需要高分辨率词元 (en inglés: AnyRes, about 2880 个视觉词元), 单图需要高分辨率词元 (en inglés: AnyRes, about 2880 个视觉词元), 单图需要高分辨率词元 (en inglés: AnyRes, about 2880 个视觉词元), 单图片需要高分辨率词元, 单图片的每样本预算: 一张图片, 2880 词元――

El proyecto de diseño tiene un tamaño de 560 cm2 y una resolución de 570 cm2.

视频 necesita muchos bajo resolución(池化后每约196 词元), para capturar el tiempo en movimiento──每样本预算:8-32 ,每 196 词元,总计 1600-6200 词元──

Cuando se entrena un modelo independiente, se puede elegir un presupuesto.

OneVision 之前,默认答案是训练一个场景,忽略其他场景──视频-LLaVA 通过额外训练阶段为图像模型补充视频能力──LLaVA- NEXT 通过分块加入多图支持──没有任何能妥善处理全部三种场景──

## 概念(El concepto)

### OneVision 词元预算(El presupuesto de tokens de OneVision)

La LaVA-OneVision no fija un número de palabras precisas, sino que equilibra el número de palabras visuales más grande de cada muestra, haciendo que tres escenarios se encuentren en la misma zona entre aproximadamente 6.000 a 9.000 palabras y se distribuyan de acuerdo a la escena:

- 单图:AnyRes-Max-9(máximo 9 个图块加 1 个基础视图), cada 384x384 视图经 SigLIP SO400M 产生 729 个词元──上限:729 * (1 + 9) = 7290 个词元──
- 多图:每张图像分辨率为 384(不分块),不池化,729 词元──最多 12 张图像 → 8748 词元──
- 视频: máximo 32 , resolución 384, adopción de 2x2 双线性池化 → 每 196 词元──总计:32 * 196 = 6272 词元──

Esta distribución mantendrá el máximo volumen total en el mismo nivel de cantidad, evitando una situación dominada por un contexto o un gradiente.`code/main.py`规划器 utiliza un presupuesto de enseñanza más pequeño de 4096 para presentar la misma lógica de equilibrio.

### 三阶段课程 (el plan de estudios de tres etapas)

LLaVA-OneVision 分三阶段训练:

1. 单图监督微调(SFT,SI 阶段) ⋅Todos los datos son un único texto, en alta resolución AnyRes 输入上训练,教授感知、OCR 和细粒度理解──使用LLaVA-NeXT 数据及 OneVision 专用单图数据──
2. OneVision SFT(OV 阶段) ――混合单图 + 多图 + 视频(均采样), según统一词元预算训练,教会模型处理异构批次形状──不重置权重,从SI 阶段继续──
3. 任务迁移 (Task transfer,TT 阶段) ;; sigue utilizando el conjunto de tareas objetivo, normalmente dependiendo del producto y su peso en la imagen o en el vídeo.

关键是课程顺序──即便数据相同,先训练视频或多图,图像表现也不如先单图──论文明确实对此进行消融──

### ¿Por qué el plan de estudios funciona?

单图训练建立感觉基础――图像块词元携带细粒度视觉特征,LLM 学习将其与文本整合――多图和视频引入结构挑战,例如哪张图是哪张、什么先发生;没有扎实感觉基础,这些很难学会――

Si todos los escenarios se entrenan juntos desde cero, el modelo se adaptará en la percepción, pero la comprensión visual es escasa.

 orden del curso: permite que el modelo obtenga la capacidad de percepción primero desde la fase SI, y luego la capacidad de combinación con el tiempo desde la fase OV, mientras que se conservan ambos.

### 跨场景涌现技能(Habilidades emergentes para escenarios cruzados)

El informe de la LLaVA-OneVision 论文报告三项涌现能力:

1. La teoría de la fotografía en el entrenamiento utiliza diferentes imágenes y vídeos; la teoría de la fotografía requiere comprender las escenas de conducción de varias cámaras.
2. 标记集提示──用户使用编号标记图中对象,模型推理标记3 相对标记7 正在做什么──训练中既没有标记也没有标记,而是通过空间依据关联与多图引用的组合学会──
3. iPhone 截图智能体── usuario proporciona iPhone 屏幕截图, requerir planificar la próxima vez clicar── modelo entrenado por UI 截图、 usuario trabajo flujo video y más imágenes anteriores, por lo tanto generalizado a uso de cuerpos inteligentes──

Estos no son tareas entrenadas directamente, sino que surgen de la estructura de la combinación del programa.

### 视觉词元池化(Junta de tokens visuales)

词元预算要求池化. OneVision 在二维图像块网格上使用双线性插值. Interpolación bilinaria.

Cada uno de los factores de la acumulación de un escenario es un hiperparámetro.

### LLaVA-OneVision-1.5

La versión posterior de 2025 LLaVA-OneVision-1.5 ((arXiv 2509.23661) está completamente abierta en el entrenamiento de datos, el peso del modelo y el código .

### Con Qwen2.5-VL 对照(Contraste con Qwen2.5-VL)

Qwen2.5-VL(第 12.09 课)选择不同──它使用M-RoPE 和动态 FPS,取代固定池化──预算随输入扩展:1 分钟视频比 5 秒视频使用更多词元──LLaVA-OneVision 固定预算,调整池化──两者都有效,在可配置性和可预测性之间做出不同权衡──

```figure
l5-onevision-budget
```

## 实际应用(Use It)

`code/main.py`Para un programa y presupuesto de VLM  OneVision     Plan de programa y presupuesto                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         

- Para cada escenario se distribuye la resolución, los factores y el número de
- Chequear cada escenario puede ponerse en el presupuesto compartido 
- 报告预期词元数、LLM 浮点运算量(FLOPs), así como qué casos de falta de palabras.
- 打印逐阶段训练调度──

Usarla para planificar OneVision 微调, o comprobar si el costo de cada solicitud de la VLM 部署 es razonable.

## 交付成果(Envío)

本课交付                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          `outputs/skill-onevision-budget-planner.md` Dado el objetivo de la distribución de tareas y el presupuesto de cada muestra, se produce cualquier elemento, de forma gradual, el número de vídeos y el peso de los pasos de la clase.

## 练习(Ejercicios)

1. 产品支持 80% 单图、10% 多图(2-4 张图像) 、10% 视频(8-16 ) 。 diseño词元预算──不做重度多图处理节省出的额外预算,应放在哪里?

2. 阅读 LLaVA-OneVision 第 4.3 节(涌现能力) ⋅ propone un curso que puede provocar cambios en el desarrollo de la formación, pero el trabajo no ha informado sobre el cuarto tipo de habilidades que surgen ⋅

3. 交换课程顺序:先多图,再单图,最后视频──预测哪些基准会下降,以及原因──

4. ¿Puede esto ampliarse a 30 segundos de tiempo de la evaluación? ¿La primera cuestión es el presupuesto o el tiempo de evaluación?

5. Para que el tamaño de cada imagen de 24x24 bloques binarios se ponga a 12x12, cada dimensión se reduce 2 veces, por lo que el número de palabras se reduce a un cuarto.

## 关键术语(Términos clave)

| 术语（Term） | 常见说法 | 准确含义 |
|------|-----------------|------------------------|
| OneVision 场景（OneVision scenario） | “单图、多图或视频” | 统一 VLM 处理的三种输入形状之一；跨场景保持预算平衡 |
| 词元预算（Token budget） | “每样本多少词元” | LLM 在每个训练/推理样本中看到的视觉词元总数，LLaVA-OneVision 中上限约为 6k 到 9k |
| 课程（Curriculum） | “训练顺序” | 为涌现迁移而选择的阶段顺序：单图 → 多图 → 视频 |
| 双线性池化（Bilinear pooling） | “缩减词元” | 对二维图像块网格应用双线性插值，在保留局部性的同时减少词元数 |
| 涌现技能（Emergent skill） | “没训练过，仍能做到” | 由于课程组合而在推理时出现、没有匹配训练数据的能力 |
| AnyRes-k | “k 图块设置” | k 个固定分辨率子图块加一张缩略图，典型 $k \in \lbrace 4, 9 \rbrace$ |
| 任务迁移（Task transfer） | “跨场景泛化” | 通过共享骨干网络，将单图学到的技能应用于视频，反之亦然 |

## 延伸阅读(Lea más)

- [Li 等人：LLaVA-OneVision（arXiv:2408.03326）](https://arxiv.org/abs/2408.03326)
- [LLaVA-OneVision-1.5：完全开放框架（Fully Open Framework）（arXiv:2509.23661）](https://arxiv.org/abs/2509.23661)
- [Lin 等人：Video-LLaVA（arXiv:2311.10122）](https://arxiv.org/abs/2311.10122)
- [Lin 等人：VILA（arXiv:2312.07533）](https://arxiv.org/abs/2312.07533)
- [Wang 等人：Qwen2-VL（arXiv:2409.12191）](https://arxiv.org/abs/2409.12191)
