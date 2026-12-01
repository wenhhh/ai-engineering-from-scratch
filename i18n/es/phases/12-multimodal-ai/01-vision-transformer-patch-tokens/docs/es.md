# 视觉变换器与图像块词元原语(Transformadores de visión y el primitivo de parches-tokens)

> Antes de realizar cualquier procesamiento multimodal, todos deben primero convertir la imagen en un transformador (Transformer) en la secuencia de palabras que puede recibir. El proyecto de 2020 de ViT dio un esquema de 16x16 像素的图像块、线性投影和位置嵌入.

**Type:** Learn
**Languages:** Python, TypeScript（标准库，图像块分词器 + 几何计算器）
**Prerequisites:** 阶段 7（变换器，Transformers）、阶段 4（计算机视觉，Computer Vision）
**Time:** ~120 分钟

## 学习目标 (Objetivos de aprendizaje)

- HxWx3 图像转换为具有正确位置编码(Positional encoding) de la secuencia de imágenes de los bloques de palabras.
- 根据给定的图像块大小、分辨率、隐藏维度和深度,计算 ViT的序列长度、参数和浮点运算量 (FLOPs) ⋅
- Explicar que el proyecto de investigación de ViT se desarrolla desde el año 2020 hacia el año 2026 en tres niveles:
- 针对下游任务,在 CLS 池化 (CLS pooling) ∼平均值池化 (Median pooling) 和寄存器词元之间做出选择──

## 问题(El problema)

变换器处理是向量序列──文本本身就是序列──字节或词元)──图像则是具有三色通道的二维像素网格,而不是序列──如果把每个像素都展平,一张224x224的 RGB图像就会变成150,528个词元; en una longitud así, la autoatención(Autatención) es esencialmente imposible, ya que su despliegue con la longitud de la secuencia presenta un segundo aumento──

El método anterior a 2020 fue utilizado en la red de la CNN para la transmisión de datos de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de datos de la red de datos de datos de la red de datos de datos de la red de datos de datos de la red de datos de datos de la red de datos de datos de la red de datos de datos de la red de datos de datos de la red de datos de datos de datos de la red de datos de datos de datos de la red de datos de datos de datos de datos de la red de datos de datos de datos de la red de datos de datos de la red de datos de datos de datos de la red de datos de datos de datos de la red de datos de datos de datos de datos de la red de datos de datos de datos de la red de datos de datos de datos de datos de la red de datos de datos de la red de datos de datos de datos de datos de datos de la red de datos de datos de la red de datos de datos de la red de datos de datos de datos de datos de datos de la red de datos de datos de datos de datos de datos de la red de datos de datos de datos de datos de datos de datos de datos de datos de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet

Dosovitskiy 等人(2020) planteó un problema directo: saltando CNN 会怎么样? dividir imágenes en grandes bloques de imágenes fijas (((por ejemplo 16x16 像素), proyectar cada bloques lineales en un vector, agregarse a la posición de inserción, volver a enviar el secuencia en un cambiador ordinario;; en ese momento, no se utiliza el volúmenes para hacer la visión se ve como extremo;; tenía suficiente datos(primero JFT-300M, luego LAION), que en ImageNet derrotó a ResNet, y continuó progresando;;

Para 2026, el ViT original idioma se ha convertido en una base de conocimiento. Cada una de las redes de la Torre de Visión de VLM es una versión posterior de la misma. La cuestión ya no es si se debe utilizar un bloque de imágenes, sino si se debe utilizar un gran número de bloques de imágenes.

## 概念(El concepto)

### 将图像块作为词元(Parches como tokens)

给定形为 `(H, W, 3)`De imágenes `x`Y la imagen de un gran tamaño`P`, se cortará la imagen de los bloques de imagen que se componen de los demás`(H/P) x (W/P)`网格. Cada pieza es una.`P x P x 3`de cuadros cuadrados.`3 P^2`Para la aplicación de la forma`(3 P^2, D)`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `W_E`, Representa cada pieza en la dimensión oculta del modelo .`D`¿Qué es eso?

对于ViT-B/16的典型配置:
- Resolución 224, imagen de un bloque de tamaño 16 → 网格 14x14 → 196 个图像块词元──
- Cada uno contiene`16 x 16 x 3 = 768`个像素值, proyección hasta `D = 768`¿Qué es eso?
- Además de un aprendizaje .`[CLS]`词元 → 序列长度为 197。

图像块投影在数学上等于卷积核大小为 图像块投影在数学上等于卷积核大小为 图像块投影在数学上等于卷积核大小为 图像块投影在数学上等于卷积核大小为 图像块投影在数学上等于卷积核大小为 图像块投影在数学上等于卷积核大小为`P`、步幅为 `P`、Exportación y transporte`D`La producción de códigos de producción es realmente así:`nn.Conv2d(3, D, kernel_size=P, stride=P)`线性投影便于理解概念,卷积核形式则便于高效实现

### 位置嵌入(Inmigraciones posicionales)

图像块没有内在顺序,变换器把它们看作无序集合──早期 ViT 加入可学习的一维位置嵌入式((每位置一个768维向量,共 197 个) ⋅ Esta práctica es efectiva, pero把模型绑定到训练分辨率:

现代视觉骨干网络(Backbone) Adoptación de la posición de rotación en dos dimensiones (编码) ((2D-RoPE, Qwen2-VL de M-RoPE、SigLIP 2 de acuerdo con el estándar) o desglosado en dos dimensiones.

### CLS 词元、池化输出与寄存器词元(CLS token, salida combinada y tokens de registro)

¿Cómo obtener la imagen de la clase de expresión?

1. `[CLS]`词元──在图像块序列前添加可学习向量──经过全部变换器块后, CLS 词元的隐藏状态就是图像表示──这种方法继承了BERT,由原始ViT和CLIP使用──
2. 均值池化──对图像块词元的输出隐藏状态取平均值──SigLIP、DINOv2以及大多数现代VLM使用这种方法──
3. 寄存器词元──Darcet 等人(2023) observado, no hay una clara汇聚词元(Sink token) de ViT en el entrenamiento generará un alto número de 伪影图像块, secuestrarse de atención.

Esta opción afectará a las tareas de entrada. CLS                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 

### 预训练:监督、对比、掩码与自蒸(Preténamiento: supervisado, contrastivo, enmascarado, auto destilado)

El año 2020 ViT en JFT-300M 上通过监督分类进行预训练, fue rápidamente sustituido por el siguiente método:

- CLIP(2021): en 400M para la ilustración realizar comparación de aprendizaje (en comparación con el aprendizaje contrastivo) 👇见第 12.02 课──
- MAE(2021,He 等人): cubre el 75% de los bloques de imágenes, reconstruye imágenes.
- DINO(2021)/ DINOv2(2023): uso de estudiantes instructor estructura para realizar autodistillación), no necesita etiquetado o descripción.
- SigLIP / SigLIP 2(2023、2025): adopción de sigmoid 损失的 CLIP,并通过 NaFlex 支持原生宽高比──它是2026年开放 VLM(Qwen、Idefics2、LLaVA-OneVision) en el que ocupa el lugar dominante de la torre de visión──

预训练的选择决定骨干网络擅长什么:CLIP/SigLIP 适合与文本进行语义匹配,DINOv2 适合密集视觉特征,MAE 适合作为下游微调(Fine-tuning) de la iniciación.

### 缩放定律 (las leyes de escalación)

ViT 缩放研究(Zhai 等人,2022) prueba, que la calidad de ViT se basa en la escala del modelo, la escala de datos y la cantidad de cálculo siguiendo las reglas de la predicción.
- Más grandes modelos + más datos → mejor calidad.
- El tamaño de un bloque de imágenes es un medio de regulación para medir la longitud y la seguridad de la secuencia. El tamaño de un bloque de imágenes de 14 m (DINOv2/SigLIP SO400m) genera más palabras por cada imagen que el tamaño de un bloque de imágenes de 16 m (DINOv2/SigLIP SO400m).
- La resolución es otro medio de regulación principal. Desde 224 se eleva a 384 y de nuevo a 512, casi siempre ayuda, el precio es un segundo aumento en el volumen de operaciones de puntos.

ViT-g/14(1B 参数, imageblocks 14, resolución 224 → 256 个词元) y SigLIP SO400m/14(400M 参数, imageblocks 14) son dos de los principales codificadores de VLM abiertos en 2026:

### ViT 参数量(Conte de parámetros para un ViT)

完整计算见 `code/main.py`❖ Para una resolución de 224 de ViT-B/16:

```
patch_embed = 3 * 16 * 16 * 768 + 768  =  591k
cls + pos    = 768 + 197 * 768          =  152k
block        = 4 * 768^2 (QKVO) + 2 * 4 * 768^2 (MLP) + 2 * 2*768 (LN)
             = 12 * 768^2 + 3k          =  7.1M
12 blocks    = 85M
final LN    = 1.5k
total       ≈ 86M
```

Antes de que el sistema de control de datos se realice, el método se utiliza para calcular cada VT.

### 2026 años de producción

La mayoría de los editores de VLM 配备, en 2026 años, se ejecutaron en SigLIP 2 SO400m/14 con resolución NaFlex original. Su configuración incluye:
- 400M 参数:
- 图像块大小 14,默认分辨率 384 → Cada imagen 729 个图像块词元──
- 图像级任务采用平均值池化;视觉问答(VQA) 时,全部729 图像块流入 LLM──
- 4 个寄存器词元, en el curso de LLM
-  Adopción de 2D-RoPE con imagen de grado reducido, para apoyar el tamaño original.

Cada decisión de la configuración se remonta a los artículos disponibles para lectura.

```figure
image-patch-tokens
```

## 实际应用(Use It)

`code/main.py`Es un módulo de cálculo de la imagen de un módulo de cálculo de la imagen de un módulo de cálculo de la imagen de un módulo de cálculo de la imagen de un módulo de cálculo de la imagen de un módulo de cálculo de la imagen de un módulo de cálculo de la imagen de un módulo de cálculo de la imagen de un módulo de cálculo de una imagen de un módulo de cálculo de la imagen de un módulo de cálculo de la imagen de una imagen de un módulo de cálculo de la imagen de una imagen de una imagen de un módulo de cálculo de una imagen de una imagen de una imagen de una imagen de una imagen de una imagen de una imagen de una imagen de una imagen de una imagen de una imagen de una imagen de una imagen de una imagen de una imagen de una imagen de una imagen de una imagen de una imagen de una imagen de una imagen de una imagen de una imagen de una imagen de una imagen de una imagen de una imagen de una imagen de una imagen de una imagen de una imagen de una imagen de una imagen de una imagen de una imagen de la que se encuentra en una imagen.

- Forma y longitud de la secuencia de los segmentos posteriores.
- 合成的8x8 像素玩具图像的词元序列(逐步走过展平 + 投影路径) ⋅
- 按图像块嵌入,位置嵌入,变换器块和输出头分分的参数──
- 目標分辨率下 por segundo de la transmisión de los puntos de carga
- ViT-B/16 @ 224、ViT-L/14 @ 336、DINOv2 ViT-g/14 @ 224、SigLIP SO400m/14 @ 384 的对比表──

运行它,将参数与公布的数据对照;;调整图片块大小和分辨率,体会词元数量带来的开销;;

## 交付成果(Envío)

本课交付                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          `outputs/skill-patch-geometry-reader.md` Dado la configuración de viT (imagen de tamaño de bloques, resolución, dimensión oculta, profundidad), que genera el número de palabras, la cantidad de parámetros y la estimación de la memoria, y explica según.

## 练习(Ejercicios)

1.  calcular Qwen2.5 VL en nativo 1280x720 输入、图像块大小为 14 时的图像块词元序列长度──¿Cómo se compara con el uso de CLS?

2. ¿Cuántos términos se producen en un bloque de imágenes de tamaño 14? ¿Cuántos términos se producen en un bloque de imágenes de tamaño 14? ¿Cuál es el mayor gasto de los videos de 30 FPS?

3. Utiliza Python para implementar el valor medio de los bloques de imágenes.`forward`返回结果一致──

4. 阅读视觉变换器需要寄存器(Vision Transformers Need Registers) (arXiv:2309.16588) 第 3 节──用两句说明寄存器吸收了什么伪影,以及为什么这会影响下游密集预测──

5. 修改                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py`Es decir, el sistema de control de los bloques de los bloques de los bloques de los bloques de los bloques de los bloques de los bloques de los bloques de los bloques de los bloques de los bloques de los bloques de los bloques de los bloques de los bloques de los bloques de los bloques de los bloques de los bloques de los bloques de los bloques de los bloques de los bloques de los bloques de los bloques de los bloques de los bloques de los bloques de los bloques de los bloques de los bloques de los bloques de los bloques de los bloques de los bloques de los bloques de los bloques de los bloques de los bloques de los bloques de los bloques de los bloques de los bloques de los bloques de los bloques de los bloques de los bloques de los bloques de los bloques de los bloques de los bloques de los bloques de los bloques de los bloques de los bloques de los bloques de bloques de bloques de bloques de bloques de bloques de bloques de bloques de bloques de bloques de bloques de bloques de bloques de bloques de bloques de bloques de bloques de bloques de bloques de bloques de bloques de bloques de bloques de bloques de bloques de bloques de bloques de bloques de bloques de bloques de bloques de bloques de bloques de bloques de bloques de bloques de bloques de bloques de bloques de bloques de bloques de bloques de bloques de bloques de bloques de bloques de bloques de bloques de bloques de bloques de bloques de bloques de bloques de bloques de bloques de bloques de bloques de bloques de bloques de bloques de bloques de bloques de bloques de bloques de bloques de bloques de bloques de bloques de bloques de bloques de bloques de bloques de bloques de bloques de bloques de bloques de bloques de bloques de bloques de bloques de bloques de bloques de bloques de bloques de bloques de bloques de bloques de bloques de bloques de bloques de bloques de bloques de bloques de bloques

## 关键术语(Términos clave)

| 术语（Term） | 常见说法 | 准确含义 |
|------|----------------|------------------------|
| 图像块（Patch） | “16x16 像素的正方形” | 输入图像中固定大小、互不重叠的区域，转换为一个词元 |
| 图像块嵌入（Patch embedding） | “线性投影” | 将展平后的图像块像素映射到 D 维向量的共享可学习矩阵（或 stride=P 的 Conv2d） |
| CLS 词元（CLS token） | “分类词元” | 前置的可学习向量，其最终隐藏状态表示整张图像；2026 年已非必选 |
| 寄存器词元（Register token） | “汇聚词元” | 额外的可学习词元，吸收 ViT 在预训练中产生的高范数注意力伪影 |
| 位置嵌入（Position embedding） | “位置信息” | 通过逐位置向量或旋转让模型感知序列顺序；2D-RoPE 是现代默认方案 |
| 网格（Grid） | “图像块网格” | 给定分辨率和图像块大小时，图像块构成的 (H/P) x (W/P) 二维数组 |
| NaFlex | “原生灵活分辨率” | SigLIP 2 的特性：单个模型无需重新训练，就能服务多种宽高比和分辨率 |
| 骨干网络（Backbone） | “视觉塔” | 预训练图像编码器，其图像块词元输出会送入 VLM 中的 LLM |
| 池化（Pooling） | “图像级摘要” | 将图像块词元转换为一个向量的策略：CLS、均值、注意力池化或基于寄存器的方式 |
| 图像块 14 与 16（Patch 14 vs 16） | “更细与更粗的网格” | 图像块 14 为每张图像生成更多词元，OCR 保真度更好但更慢；图像块 16 是经典默认值 |

## 延伸阅读(Lea más)

- [Dosovitskiy 等人：《一张图像值 16x16 个词（An Image is Worth 16x16 Words）》（arXiv:2010.11929）](https://arxiv.org/abs/2010.11929)原始 ViT──
- [He 等人：《掩码自编码器是可扩展的视觉学习器（Masked Autoencoders Are Scalable Vision Learners）》（arXiv:2111.06377）](https://arxiv.org/abs/2111.06377)MAE、自监督预训练──
- [Oquab 等人：DINOv2（arXiv:2304.07193）](https://arxiv.org/abs/2304.07193) Massal sin etiquetas
- [Darcet 等人：《视觉变换器需要寄存器（Vision Transformers Need Registers）》（arXiv:2309.16588）](https://arxiv.org/abs/2309.16588)寄存器词元和伪影分析──
- [Tschannen 等人：SigLIP 2（arXiv:2502.14786）](https://arxiv.org/abs/2502.14786)2026 años de la serie 
- [Zhai 等人：《扩展视觉变换器（Scaling Vision Transformers）》（arXiv:2106.04560）](https://arxiv.org/abs/2106.04560)experiencia en la que se puede establecer la ley.
