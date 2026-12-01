# 开放权重 VLM 方案:真正重要的因素(Recetas de VLM de peso abierto: lo que realmente importa)

> 20242026  Open Weight VLM  Literatura lleno de consumismo tablero。 Apple MM1 probó 13 tipos de composición de codificadores de imágenes, conectores y mezclas de datos; Allen AI Molmo prueba detalle descripción artificial mejor que GPT-4V 蒸; Cambrian-1 realiza 20+ tipos de codificadores comparación; Idefics2 明确了五维设计空间; Prismatic VLMs en la base de control comparación 27 tipos de programas de entrenamiento。 Entre los numerosos resultados, una minoría concluye que el codificador de imágenes es más importante que la estructura de los dispositivos de conexión, la mezcla de datos es más importante, detalla descripciones artificiales mejores que los datos de fabricación de vapor;.

**Type:** Learn + lab
**Languages:** Python, TypeScript（标准库，消融表解析器 + 方案选择器）
**Prerequisites:** 阶段 12 · 05（LLaVA 基线）
**Time:** ~180 分钟

## 学习目标 (Objetivos de aprendizaje)

- Explicar VLM 五维设计空间: imagencoderador, conector, LLM, mezcla de datos, resolución de la configuración.
- 阅读 MM1 / Idefics2 / Cambrian-1 消融表,预测哪个调节项影响给定基准──
- 根据计算预算和任务组合,为新VLM 选择方案 (编码器、连接器、数据、分辨率) 
- 解释相同词元数下,为什么详细人工描述优于GPT-4V 蒸──

## 问题(El problema)

 La mayoría de las diferencias entre VLM y VLM de peso abierto ya han creado cientos de VLM.                                                                                                                                                                                                                                                

Este modelo de 2023 años ((LLaVA-1.5、InstructBLIP、MiniGPT-4) uso descripción para el preentrenamiento + LLaVA-Instruct-150k── como la base de la línea no es incorrecta, pero MMMU arriba límite es de aproximadamente 35%──

En el año 2024 se realizó una serie de proyectos de investigación y desarrollo de la tecnología de la información (MM1、Idefics2、Molmo、Cambrian-1、Prismatic VLMs) que han llevado a cabo un proceso de eliminación de la información.

## 概念(El concepto)

### 五维设计空间 (el espacio de diseño de cinco ejes)

Idefics2(Laurençon  et al.2024) enumera estas dimensiones:

1. 图像编码器(Encodificador de imágenes) ――CLIP ViT-L/14、SigLIP SO400m/14、DINOv2 ViT-g/14、InternViT-6B── diferentes bloques de imágenes del codificador de tamaño、 resolución y pre-entrenamiento objetivos diferentes──
2. 连接器(Connector) ――MLP(2-4 层)、Q-Former(32 查询 + 交叉注意力)、Perceptor 重采样器(64 查询)、C-Abstractor(卷积 + 双线性池化)。
3. 语言模型 (Language Model) ⋅ Llama-3 8B / 70B、Mistral 7B、Phi-3、Gemma-2、Qwen2.5──LLM ⋅ Llama-3 8B / 70B、Mistral 7B、Phi-3、Gemma-2、Qwen2.5──LLM ⋅Llama-3 8B / 70B
4. 训练数据 (Training data) ∙描述对(CC3M、LAION) 、交错数据 (OBELICS、MMC4)  instrucción datos (LLaVA-Instruct、ShareGPT4V、PixMo、Cauldron) 
5. La resolución de la resolución es de un nivel de resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de la resolución de

Cada VLM producido se decide en cada dimensión. La mayoría de las diferencias en el número de MMMU se explican por la dimensión 1⁄4,5 ⋅, en lugar de la selección de los dispositivos de conexión.

### 维度 1:编码器优于连接器(Eje 1: codificador > conector)

MM1 第 3.2 节 表明: desde CLIP ViT-L/14 换为 SigLIP SO400m/14,MMMU 提升 3+ 个百分点;连接器 desde MLP 换为 Perceiver 重采样器,提升不到 1 个百分点──Idefics2 复现结果:SigLIP > CLIP;相同词元数下,Q-Former ≈ MLP ≈ Perceiver──

Cambrian-1 Cambrian 视觉编码器对决(Cambrian Vision Encoders Match-Up) (Tong 等人,2024) en el centro de visión基准(CV-Bench) se ejecutó 20+ 个编码器──榜首混合了DINOv2 和 SigLIP,CLIP 位居中游,ImageBind 和 ViT-MAE 较低──CLIP ViT-L 与 DINOv2 ViT-g/14 在 CV-Bench 上相差约 5-7个百分点──

El codificador por defecto de VLM es SigLIP 2 SO400m/14, utilizado para el lenguaje y las características densas, algunas veces con DINOv2 ViT-g/14 características con la misma ortografía.

### 维度 2: el diseño de un conector es un lavado)

MM1、Idefics2、Prismatic 和 MM-Interleaved obtienen la misma conclusión: el número de voces de visión fijas, la arquitectura de los dispositivos de conexión casi no afecta el resultado.

El número de palabras es realmente importante. Más palabras de visión = más LLM 计算 = En cierto rango mejor rendimiento, posteriormente los ingresos se reducen.

La comparación de Q-Former con MLP es un problema de costo, y no de calidad: independientemente de cómo sea la resolución de imágenes, Q-Former limitará el valor a 32-64; MLP 输出全部图像块词元──高分辨率输入下, Q-Former 省 LLM 上下文; bajo resolución, diferencia se puede ver como ruido──

### 维度 3:LLM 规模决定上限(Eje 3: El tamaño del LLM establece el límite)

En cada artículo de VLM, el LLM se duplicará de 7B a 13B, y con todo el tiempo se incrementará el MMMU de 2-4% hasta 70B. La mayoría de los criterios de base se centran en la teoría de VLM.

Es por eso que Qwen2.5-VL-72B y Claude Opus 4.7 en MMMU-Pro y ScreenSpot-Pro aparecen en el mercado.

### 维度 4: datos, detalles de la descripción de trabajo (优于蒸(Axis 4: datos  detallado de los títulos humanos sobre la destilación)

Molmo + PixMo(Deitke 等人,2024) es el resultado de 2024 que todo el mundo debería leer. Allen AI 让人工标注者使用 1-3 分钟的密集语音描述图像,再转换为文本,得到 712K 张带密集描述的图像──训练数据完全不使用GPT-4V 蒸──

Molmo-72B en todos los 11 cimientos derrotó a Llama-3.2-90B-Visión. La diferencia proviene de la calidad de la descripción, no de la estructura.

ShareGPT4V(Chen 等人,2023) y Cauldron(Idefics2) también siguen este pensamiento,

### 维度 5:分辨率及其调度 ((Axis 5: resolución y su horario)

Idefics2 消融结果:384 -> 448 提升 1-2 个百分点; 通过图像分分分 ((AnyRes) desde 448 -> 980, en OCR 基准再提升 3-5 个百分点── entrenamiento de resolución fija en el medio y la tasa de precisión en el período de entrenamiento; gradualmente mejorar la resolución(de 224 开始,以 448 或原生分辨率结束) entrenamiento más rápido, rendimiento final más alto──

Cambrian-1 estudió el peso de la resolución y los términos: bajo la cantidad de cálculo fijo, se puede elegir más términos de resolución más baja, o menos términos de resolución más alta.

Programa de producción 2026: fase 1 en entrenamiento de resolución fija 384; fase 2 en tareas de OCR con una resolución de movimiento máxima de 1280 unidades.

### La comparación controlada prismática)

Los VLMs prismáticos ((Karamcheti 等人,2024) controlan todas las dimensiones.

- Cada gráfico explica la diferencia de aproximadamente el 60% de la cantidad de palabras.
- 编码器选择解释 alrededor del 20%
- 连接器架构解释 alrededor del 5%
- 其他所有因素 (数据混合、调度器、学习率) explica el resto de aproximadamente el 15%

Esto es sólo una descomposición, pero es la respuesta más clara de la literatura sobre lo que debe ser consumido antes de consumirse.

### 2026 años de selección方案 (una selección para 2026)

Según los datos, el programa de VLM de apertura de nuevos proyectos para el año 2026 se basa en:

- 编码器:带 NaFlex 的原生分辨率 SigLIP 2 SO400m/14;若需要分分/依关联(Grounding), con DINOv2 ViT-g/14 拼接以获取密集特征──
- 连接器:作用于图像块词元的两层 MLP──除非词元受限,否则跳过Q-Former──
- LLM: Qwen2.5 / Llama-3.1 / Gemma 2, según el objetivo延迟选择;重成本选 7B,重质量选 70B。
- Número de datos:PixMo + ShareGPT4V + Calderón, reajunto de tareas especificadas instrucciones datos.
- La resolución: 动态 长边最小256、最多1280 像素)
- 调度: fase 1 对齐(仅投影器), fase 2 全量微调, fase 3 任务特定微调──

Cada uno de los métodos de selección de la clase se remonta a la conclusión de este artículo.

```figure
l5-vlm-recipe-knobs
```

## 实际应用(Use It)

`code/main.py`Es un sistema de análisis de datos y de análisis de datos.

-  Dedicado al presupuesto X y a las tareas Y, ¿cuál es el programa que se va a desarrollar?
-  En 7B Llama 上将 SigLIP 换成 CLIP,预期 MMMU 差异是多少?
- ¿Cuál es la dimensión de la confianza para obtener una respuesta del 80%?

                                                                                                                                                                                                                                                              

## 交付成果(Envío)

本课交付                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          `outputs/skill-vlm-recipe-picker.md` Dado un conjunto de tareas de objetivos  presupuesto de cálculo y retraso de objetivos, que produce un programa completo  codificador  conector  LLM  mezcla de datos  resolución de la regulación), y para cada elección de referencia correspondiente  eliminación de datos  evita que los ingenieros cada vez que inician un nuevo proyecto VLM  recabar los ideales  eliminación de datos 

## 练习(Ejercicios)

1. ¿Qué programa ha sido ganado para convertirse en 13B LLM? ¿por qué?

2. Cambrian-1 发现,拼音 DINOv2 + SigLIP 在视觉中心基准上优于单独使用任一,但在MMMU上没有增加信号――预测哪些基准提升,哪些保持不变――

3.  objetivos basados en 2B LLM de UI móvil  inteligentes   seleccionar codificadores  conectadores  resolución y mezcla de datos                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             

4. Molmo  proporcionar 4B 和 72B 模型──4B 能与闭源 7B VLM 竞争,72B en 11/11 个基准上击败Llama-3.2-90B-Vision──¿Qué implica esto para la plataforma de escala del LLM?

5.  diseñar un cuadro de análisis, en 7B VLM, se separará el impacto de la calidad de la mezcla de datos y la calidad del codificador.

## 关键术语(Términos clave)

| 术语（Term） | 常见说法 | 准确含义 |
|------|-----------------|------------------------|
| 消融（Ablation） | “调整一个旋钮” | 多次训练仅在设计空间的一个维度上不同，其他所有因素保持不变 |
| 连接器（Connector） | “桥接器” / “投影器” | 将视觉编码器输出映射到 LLM 词元空间的可训练模块（MLP、Q-Former、Perceiver） |
| 详细人工描述（Detailed human caption） | “密集描述” | 多句人工撰写的描述（通常 80-300 词元），比网页替代文字更丰富 |
| 蒸馏（Distillation） | “GPT-4V 描述” | 由更强专有 VLM 生成的训练数据；方便，但容易继承幻觉 |
| AnyRes / 动态分辨率（dynamic res） | “高分辨率路径” | 通过分块或 M-RoPE 输入大于编码器原生分辨率的图像 |
| 分辨率渐增（Resolution ramp） | “课程式训练” | 从低分辨率开始并逐渐提高的训练调度，加快对齐学习 |
| 视觉中心基准（Vision-centric bench） | “CV-Bench / BLINK” | 强调细粒度视觉感知，而非语言密集推理的评估 |
| PixMo | “Molmo 的数据” | Allen AI 的 712K 张密集描述图像数据集；将人工语音转录为密集描述 |

## 延伸阅读(Lea más)

- [McKinzie 等人：MM1（arXiv:2403.09611）](https://arxiv.org/abs/2403.09611)
- [Laurençon 等人：Idefics2 /《构建 VLM 时的重要因素（What matters building VLMs）》（arXiv:2405.02246）](https://arxiv.org/abs/2405.02246)
- [Deitke 等人：Molmo 与 PixMo（arXiv:2409.17146）](https://arxiv.org/abs/2409.17146)
- [Tong 等人：Cambrian-1（arXiv:2406.16860）](https://arxiv.org/abs/2406.16860)
- [Karamcheti 等人：Prismatic VLMs（arXiv:2402.07865）](https://arxiv.org/abs/2402.07865)
