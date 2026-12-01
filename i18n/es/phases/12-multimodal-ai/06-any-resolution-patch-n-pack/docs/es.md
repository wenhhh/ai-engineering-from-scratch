# 任意分辨率视觉:分块打包与 NaFlex(Cualquier resolución de visión: Parche y NaFlex)

> La respuesta de VLM antes de 2024 era reducir todo a un cuadrado fijo, lo que perdió la comprensión de OCR, archivos y la resolución de escenarios de alta resolución necesarios para resolver los señales. NaViT, Google, 2023) muestra que se puede usar bloques en el bloque en el bloque de diagonal mascarado, se va a empacar los bloques de resolución variable en un solo bloque de cambio de bloques. Qwen2-VL M-RoPE, 2024) elimina completamente la posición absoluta del tablero.

**Type:** Build
**Languages:** Python, TypeScript（标准库，图像块打包器 + 块对角掩码）
**Prerequisites:** 阶段 12 · 01（ViT 图像块）、阶段 12 · 05（LLaVA）
**Time:** ~120 分钟

## 学习目标 (Objetivos de aprendizaje)

- Envasar un grupo de bloques de imágenes de resolución variable en una secuencia y construir bloques para ocultar la atención en los ángulos.
- Según la tarea, en AnyRes 分块(LLaVA-NeXT)、NaFlex(SigLIP 2) y M-RoPE(Qwen2-VL) entre la selección。
- No se reduce la imagen, calcula la OCR, gráficos y presupuesto de palabras de imágenes fotográficas.
- Cuál es el problema de la forma en que se puede hacer una reducción de la forma en que se puede hacer una reducción de la forma en que se puede hacer una reducción de la forma en que se puede hacer una reducción de la forma en que se puede hacer una reducción de la forma en que se puede hacer una reducción de la forma en que se puede hacer una reducción de la forma en que se puede hacer una reducción de la forma en que se puede hacer una reducción de la forma en que se puede hacer una reducción de la forma en que se puede hacer una reducción de la forma en que se puede hacer una reducción de la reducción de la cantidad en la forma en que se puede hacer una reducción de la reducción de la cantidad en la cantidad en la forma en la que se puede hacer una reducción de la reducción de la cantidad en la cantidad en la cantidad en la cantidad en la cantidad en la cantidad en la que se puede hacer una reducción de la reducción de la cantidad en la cantidad en la cantidad en la cantidad en la cantidad en la cantidad en la cantidad en la cantidad en la cantidad en la cantidad en la cantidad en la que se puede utilizar en la cantidad en la cantidad en la cantidad en la cantidad en la cantidad en la cantidad en la que se puede en la cantidad en la cantidad en el que se puede en la cantidad en el que se puede en el proceso de la cantidad en el proceso de la cantidad en el proceso de la reducción en la cantidad en el volumen en el volumen en el volumen en el volumen en el volumen en el volumen en el volumen en el volumen en el volumen en el que se puede en el volumen en el volumen en el volumen en el volumen en el volumen en el que se puede.

## 问题(El problema)

变换器要求序列──批次是相同长度序列的堆积──如果图像为224x224,每次都得到 196图像块词元,无需填充,问题就解决──在224上训练,在224上推理,再也不需要考虑分辨率──

现实不配合──文档是版(8.5x11英寸,约 2:3);图表截图是横版(16:9);收据又高又窄(1:3);医学影像为2048x2048或更大;移动设备截图是1170x2532(0.46:1)。

Las tres selecciones anteriores a 2024 y sus fracasos:

1. 缩放为固定正方形(224x224或 336x336)。挤压会扭曲文字和人脸,下采样会破坏图表标签与OCR 内容──直到LLaVA-1.5, esto sigue siendo la práctica estándar──
2. Corte a un tamaño fijo. La mayoría de las imágenes se desechan, mientras que elegir la posición de corte en sí mismo es un problema visual.
3. 按最长边填充──修复失真, pero 版图片有50%+的词汇浪费在填充, y todas las palabras llenadas se generan en segundo lugar.

La respuesta para 2024-2025 es: hacer que los transformadores de imágenes reciban bloques de imágenes de resolución original, reinvestigar cómo construir diferentes lotes de paquetes en una secuencia, evitando el desperdicio de cálculos.

## 概念(El concepto)

### NaViT 与分块打包(NaViT y parche-n'-pack)

NaViT ((Dehghani  et al. 2023) ha demostrado que este esquema es efectivo a gran escala.

1. Para cada imagen en lote, para seleccionar el tamaño de la imagen de un bloque de imágenes (por ejemplo, 14) calcular la imagen de un bloque de red original.
2. Para el cálculo de la cantidad de imágenes, el número de imágenes se puede calcular en un rango de tiempo.
3. Se unirán todos los bloques de imágenes de la imagen en una larga secuencia de lote entero.
4. Construir bloques en el rincón de la pantalla, para que el bloque de imágenes de la imagen A sólo pueda centrarse en la imagen de la interior.
5. 携带每个图像块的位置信息(二维 RoPE 或分数位置嵌入) 』

包含 336x336(576 词元)、224x224(256 词元) y 448x336(768 词元) 三张图像的批次,变成一个 1600 词元序列,配有 1600x1600块对角掩码──无需填充,没有浪费的计算,变换器可以处理任意宽高比──

NaViT también introdujo el entrenamiento en la proporción de desechar bloques de imágenes: en toda la batida se pierde al azar el 50% de bloques de imágenes, al mismo tiempo que se realiza la normalización y la aceleración del entrenamiento.

### Cualquier Res-L-VA-NEXT)

AnyRes de LLaVA-NeXT es un reemplazo práctico.

1. Desde la definición previa del conjunto, seleccionar el que más se ajuste a la imagen de la estructura de la red, por ejemplo (1x1)  1x2)  2x1)  1x3)  3x1)  2x2)  etc.
2. Se cortará toda la imagen en red, cada pieza se convertirá en una pieza de 336x336
3. 另外生成缩略图:将整张图像缩放为336x336,作为全局上下文词元──
4. Us结的 336 编码器编码每块,拼接各块词元与缩略图词元──

对于采用2x2 网格加缩略图的 672x672 图像:4 * 576 + 576 = 2880 个视觉词元──开销大但有效,LLM 同时看局部细节与全局上下文──

编码器结且只支持单一分辨率时,AnyRes es el primer camino de selección. 图像大图会导致词数暴:1344x1344 图像采用4x4 网格时,产生9216 + 576 ≈ 9800 词元,在任何文本到来前就超过8k LLM 上下文。

### M-RoPE(Qwen2-VL)

Qwen2-VL  introducir múltiples modelos de rotación de posición emplazada (Multimodal Rotary Position Embedding) ⋅ no necesita la posición de la NaViT o la longitud de la cualquiera de los bloques de cualquier tipo, cada uno de los bloques de imágenes lleva tres dimensiones de posición ⋅ tiempo ⋅ altura ⋅ amplitud ⋅ consulta/ clave de rotación para procesar cualquier H、 W y longitud del tiempo ⋅

M-RoPE  no necesita volver a entrenar en la información original                                                                                                                                                                                                                                                        

A diferencia de cualquier otra, el M-RoPE se produce bajo la resolución de la vida original.$O(H \times W / P^2)$个词元,没有乘法式分块开销. No es igual a NaViT, todavía requiere que cada uno de los primeros pasos de la difusión sólo se trate de una sola imagen.

### NaFlex (siglip 2)

NaFlex es el modelo original de un punto de control de SigLIP 2. Un modelo único en la meditación apoya varias secuencias de longitud.

语义任务 (分类、检索) utiliza 256 palabras, OCR o gráfico comprensión utiliza 1024 palabras.

### 打包掩码 (La máscara de empaque)

El bloque en el rincón es el lugar donde la mayoría de las realizaciones son fáciles de hacer.`N_total`、 cubre imágenes `i=0..B-1`、 su longitud por `n_i`De forma que el nombre de la persona que se encuentra en el sitio sea el nombre de la persona que se encuentra en el sitio.`(N_total, N_total)`De la ocultación`M`En dos índices que se colocan en el mismo bloque de imágenes, se puede construir una lista de longitud acumulada:

```
offsets = [0, n_0, n_0+n_1, ..., N_total]
M[i, j] = 1 iff there exists b where offsets[b] <= i < offsets[b+1] and offsets[b] <= j < offsets[b+1]
```

PyTorch 中用 `torch.block_diag`O claramente recoger una línea de esto es posible lograr.`cu_seqlens`) saltó completamente el escondido, directamente con la acumulación de longitud y cantidad de la cantidad en el orden interno de la atención calculada; típicamente, el lote de la cantidad de la información es de aproximadamente 10 veces más rápido.

### 词元预算(Budgets de los tóquicos)

按任务选择策略:

- OCR / 文档:1024-4096 词元──使用 1024 词元的 SigLIP 2 NaFlex, o AnyRes 3x3 + 缩略图──
- 图表和 UI: en el origen 384-448 bajo resolución utiliza 729-1024 词元── adoptar con la máxima resolución de imagen Qwen2.5VL 动态分辨率──
- Naturfoto:256-576 词元足够,下游 LLM 已能看到足够信息──在内容密度高的地方付出词元成本──
- 视频: espacio池化后每 64-128 词元,2-8 FPS──第 12.17 课讨论此项──

Reglas de producción 2026: según la tarea seleccionar la máxima imagen límite, en no exceder la límite superior en el tiempo de acuerdo con el código original,打包批次,并跳过填充;; Qwen2.5-VL 提供 `min_pixels`Y `max_pixels`Es el medio de la regulación.

```figure
mm-patch-n-pack
```

## 实际应用(Use It)

`code/main.py`Para realizar los grupos de imágenes de un conjunto de cuadros de un conjunto de cuadros, se realiza:

- 接收图像尺寸 (H, W) 列表──
- 计算图像块大小为 14 时每张图像的序列长度──
- La dirección de la línea de trabajo`sum(n_i)`De una sola secuencia.
- 构建块对角注意力掩码 (construcción de bloques en la esquina)
- Comparar el paquete con el cuadrado reducido, cuánto cuesta el bloque.
- Para la combinación de los grupos de datos, los datos, los gráficos, los recortes y las fotografías, los datos impresos y los datos de la Comisión de Presupuestos, los datos de la Comisión de Presupuestos y de la Comisión de Presupuestos, los datos de la Comisión de Presupuestos y de la Comisión de Presupuestos y de la Comisión de Presupuestos y de Presupuestos.

Los números que obtienen explican por qué cada VLM abierto en 2026 usa un bloque de paquetes.

## 交付成果(Envío)

本课交付                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          `outputs/skill-resolution-budget-planner.md` dar una combinación de grandes cargas de trabajo (OCR, gráficos, fotos, vídeos) y un presupuesto de palabras, elige estrategias adecuadas (NaFlex, AnyRes, M-RoPE o forma cuadrada fija), y se produce una distribución por solicitud.

## 练习(Ejercicios)

1. 收据尺寸为600x1500(1:2.5)──¿Cuántos términos se producen con una resolución original de 14? ¿Cuánto se reduce a 336? ¿Cuál es la tasa de precisión de OCR?

2. Para cuatro imágenes de construcción de bloques en contra de esquinas, su secuencia de longitud es de 256,576、729、1024──verificación de la matriz de atención es de 2585x2585, y no es de elementos de la forma correcta.`256^2 + 576^2 + 729^2 + 1024^2`¿Qué es eso?

3. Para 1792x896 图像、图像块 14,比较:(a) Cuadrangular reducido a 336 recodificar;(b) Cualquier Res 2x1 + 缩略图;(c) Native M-RoPE──¿cuál es el menor de los términos?¿cuál es el mayor número de detalles reservados?

4. 实现 en proporción desechar bloques de imágenes: dado un determinado orden de paquetes, promedio 随机丢弃 50% 词元,并相应更新块对角掩码──测量掩码稀疏度变化──

5. 阅读 Qwen2-VL 论文(arXiv:2409.12191) 节──用两句话描述 `min_pixels`Y `max_pixels`Control, y por qué el límite es importante.

## 关键术语(Términos clave)

| 术语（Term） | 常见说法 | 准确含义 |
|------|-----------------|------------------------|
| 分块打包（Patch-n'-pack） | “NaViT 式打包” | 将不同图像的变长图像块序列拼接到一个批次维度 |
| 块对角掩码（Block-diagonal mask） | “打包掩码” | 将每张图像的图像块限制为只关注自身，而不关注打包序列中的相邻图像 |
| AnyRes | “LLaVA-NeXT 分块” | 将高分辨率图像切成固定大小的网格块，加上全局缩略图；用固定编码器编码每块 |
| NaFlex | “SigLIP 2 原生灵活模式” | 单个 SigLIP 2 检查点，无需重新训练就能在推理时服务 256/729/1024 词元预算 |
| M-RoPE | “多模态 RoPE” | 三维旋转位置编码（时间、行、列），无需位置表即可处理任意 H、W、T |
| cu_seqlens | “FlashAttention 打包” | FlashAttention 变长路径用于替代稠密块对角掩码的累积长度张量 |
| min_pixels / max_pixels | “分辨率边界” | Qwen2.5-VL 的逐请求调节参数，约束极小或极大输入的词元数量 |
| 视觉词元预算（Visual token budget） | “每张图像有多少词元” | 每图输出图像块词元的粗略数量，决定 LLM 提示词预算和注意力成本 |

## 延伸阅读(Lea más)

- [Dehghani 等人：《分块打包（Patch n' Pack）：NaViT》（arXiv:2307.06304）](https://arxiv.org/abs/2307.06304)
- [Wang 等人：Qwen2-VL（arXiv:2409.12191）](https://arxiv.org/abs/2409.12191)
- [Laurençon 等人：《构建视觉语言模型时，什么最重要？（What matters when building vision-language models?）》（Idefics2，arXiv:2405.02246）](https://arxiv.org/abs/2405.02246)
- [Tschannen 等人：SigLIP 2（arXiv:2502.14786）](https://arxiv.org/abs/2502.14786)
- [Qwen 团队：《Qwen2.5-VL 技术报告（Qwen2.5-VL Technical Report）》（arXiv:2502.13923）](https://arxiv.org/abs/2502.13923)
