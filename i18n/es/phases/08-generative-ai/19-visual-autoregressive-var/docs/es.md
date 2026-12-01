# 视觉自回归建模:下一尺度预测(Modelaje autoregresista visual (VAR): Predección a próxima escala)

> 扩散模型沿时间代采样 (~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

**Type:** Build
**Languages:** Python (with PyTorch)
**Prerequisites:** 阶段 7 第 03 课（多头注意力），阶段 8 第 06 课（DDPM）
**Time:** ~90 分钟

## 问题(El problema)

Auto-regreso (autoregresividad, AR) generar lenguaje dominado construido, ya que su expansión se puede predecir: más calcular, más parámetros, más baja confusión, mejor salida.

两者都受生成顺序困扰──像素和词元排列成二维网格,AR 模型却必须按一维光顺序访问──早期角落像素不知道图像最终会成什么样──生成质量随着规模升级的表现不如文本上的GPT,相同计算量下从未达到扩散质量──

视觉自归归(Visual Autoregressive,VAR) mediante el cambio de generación de objetos resolver orden de problemas。 no es cada vez más espacial predicción de la posición de imágenes, sino que aumenta la resolución de la predicción de la imagen.

Cada medida se concentra en todas las anteriores medidas, y la medida interna se corre.

## 概念(El concepto)

### VQ-VAE 多尺度分词器(VQ-VAE Tokenizer de múltiples escalas)

VAR 需要**多尺度离散分词器（Multi-scale Discrete Tokenizer）**◊ para las imágenes $x$, produce una resolución progresivamente mejorada de la secuencia de palabras:

```text
x -> 编码器（encoder） -> 潜变量 f
f -> 在此分辨率分词： 1x1: 词元网格 z_1 形状为 (1, 1)
f -> 在此分辨率分词： 2x2: 词元网格 z_2 形状为 (2, 2)
...
f -> 在此分辨率分词： (H/p)x(W/p): 词元网格 z_K 形状为 (H/p, W/p)
```

Cada uno$z_k$Utiliza el mismo código de instrucción ([[tip:Legislación de instrucción]])$f$¿Qué es esto ?

```math
f \approx \mathop{\mathrm{upsample}}(\mathop{\mathrm{embed}}(z_1), \text{target\_size}) + \cdots + \mathop{\mathrm{upsample}}(\mathop{\mathrm{embed}}(z_K), \text{target\_size})
```

Esto es**残差向量量化（Residual Vector Quantization，Residual VQ）**变体――tamaño $k$ Captura de la medida $1 \ldots k-1$遗漏的内容──解码器接收所有尺寸嵌入之并产生图像──

Más VQ de tamaño 分词器只训练一次 (类似于 VQGAN),然后结――全部生成工作由上层自归模型完成――

### Siguiente Previsión de escala)

El modelo de producción es el Transformer, que ve todas las palabras de la medida anterior, predice las palabras de la medida inferior.

输入序列结构:
```text
[START, z_1 tokens, z_2 tokens, z_3 tokens, ..., z_K tokens]
```

位置嵌入同时编码尺度索引和尺度内空间位置──注意量按量顺序因果,在尺度内部则分块交互:尺度 $k$、 ubicación $(i, j)$Ya se puede ver la medida.$1 \ldots k$Todos los términos, incluyendo la medida$k$△ Cada posición de la misma. Aquí no hay orden en la medida, ni causa en la medida, por lo que todas las posiciones de la medida son predicciones.

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $k$, dado que todos los valores de la medida, prevé $z_k$◊ para la separación VQ 编码使用交叉损失──结构与GPT相似,只是序列现在具有尺寸结构──

### 生成 (generación)

推理时:
```text
生成 z_1 = 从以下分布采样： p(z_1)                    # 1 个词元
生成 z_2 = 从以下分布采样： p(z_2 | z_1)              # 并行生成 4 个词元
生成 z_3 = 从以下分布采样： p(z_3 | z_1, z_2)         # 并行生成 16 个词元
...
解码：f = 对尺度 1..K 嵌入并上采样后求和
image = VAE_decoder(f)
```

$K = 10$个尺时,生成需要10次变压器 前向传播──每次并行产生整个尺度,没有尺度内逐词元自归归──256x256 图像需要10次传播,而DiT需要28至50次──

### 下一尺度为何优于下一词元(Por qué la siguiente escala gana sobre la siguiente token)

Tres estructuras:
1. **由粗到细符合自然图像统计。**La percepción visual de las personas y el conjunto de datos de imágenes tienen reglas relacionadas con las medidas: estructura estable estable y predecible de baja frecuencia, detalles de alta frecuencia dependen de contenido de baja frecuencia.
2. **尺度内并行生成。**Diferente de GPT, el término término se vuelve a producir en una medida.
3. **没有生成顺序偏差。**La medida k 词元能看到全部尺度 k-1; no hay 左侧或上方偏差迫使早期词元在后续上下文出现前做出决定──

### 缩放定律 (Ley de la escalación)

Tian等 prueba VAR en ImageNet FID sigue una curva de aceleración de la ley, similar a la confusión de GPT. Los parámetros o la cantidad de cálculo se duplican, los errores se reducen de forma fiable a la mitad. Es el primer modelo de imagen de generación de imágenes de este tipo de aceleración, como el modelo de lenguaje. Por lo tanto, la magnitud de VAR se puede mostrar según la predicción de la cantidad de cálculo, y no se necesita una conjetura de experiencia de la estructura.

### Relación con la difusión)

VAR tiene el mismo método de compresión de datos que la difusión: todos los generadores se desglosan en secuencias de problemas más fáciles.

- 扩散: paso a paso aumentar el ruido, aprender a retirar paso a paso.
- VAR: incrementar gradualmente la resolución, aprender a predecir la siguiente medida.

它们 se desarrollan en diferentes campos de la cuestión, producen condiciones calculables de distribución.

```figure
gx-var-next-scale
```

## 动手实现(Construirlo)

En el`code/main.py`En el centro:
1. En la composición de imágenes en datos**多尺度 VQ 分词器**¿Qué es eso?
2.  entrenamiento **VAR 式 Transformer**, ejecutar palabras de la siguiente medida de pronóstico:.
3. 调用 Transformer 四次(四个尺度)并解码完成采样──
4. 验证尺度顺序训练使生成在尺度内部并行──

Es la realización de los juguetes. El objetivo es ver la estructura de la medida.

## 交付成果(Envío)

本课产生 `outputs/skill-var-tokenizer-designer.md`, para diseñar multi-dimensiones: número de medidas, proporción de medidas, tamaño de la base, tamaño de la base, diferencia de compartición, estructura de descifrador.

## 练习(Ejercicios)

1. **尺度数消融（Scale Count Ablation）。**Usando 4 ̊6 ̊8 ̊10 medidas de entrenamiento VAR, se mide la relación entre la calidad de reconstrucción y el número de veces de transmisión de auto-regreso.

2. **码本大小（Codebook Size）。**訓練码本大小为 512、4096、16384 的分词器──更大码本重建更好,但更难预测──找出收益转折点──

3. **尺度内并行检查（Parallel-within-scale Check）。**Para el entrenamiento de VAR 显式测量注意模式──尺度 k内, ¿se centra el modelo en la posición transcendental y no en la posición dentro de la medida?

4. **VAR 与 DiT 缩放（VAR vs DiT Scaling）。**En la misma misión de condiciones de clase de ImageNet, para adaptar el presupuesto de los parámetros (como 33M,130M、458M) entrenar VAR con DiT, dibujar FID con relaciones de cálculo.

5. **文本条件（Text Conditioning）。**扩展 VAR,通过自适应层归归一化(Adaptive Layer Normalization,adaLN)接收文本嵌入(CLIP 池化) como condiciones extra.

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| VAR | “视觉自回归” | 在 VQ 词元网格金字塔上通过下一尺度预测生成图像 |
| 下一尺度预测（Next-scale Prediction） | “先粗后细” | 模型以此前所有尺度为条件，在递增分辨率尺度上预测词元 |
| 多尺度 VQ 分词器（Multi-scale VQ Tokenizer） | “残差 VQ” | 产生 K 个递增分辨率词元网格的 VQ-VAE，解码器对所有尺度求和 |
| 尺度 k（Scale k） | “金字塔第 k 层” | K 个分辨率层之一，从 k=1 的 1x1 到 k=K 的 (H/p)x(W/p) |
| 尺度内并行（Parallel-within-scale） | “每尺度一次前向传播” | 尺度 k 全部词元在一次 Transformer 传播中预测，而非自回归 |
| 跨尺度因果（Causal-across-scales） | “尺度顺序注意力” | 尺度 $k$ 词元可关注尺度 $1 \ldots k$ 的全部内容，不能关注 $k+1 \ldots K$ |
| 残差 VQ（Residual VQ） | “相加式分词” | 每尺度词元编码低尺度遗留残差，解码器对所有尺度嵌入求和 |
| VAR 缩放定律（VAR Scaling Law） | “图像 GPT 缩放” | FID 随计算量遵循可预测幂律，类似语言模型困惑度 |
| HART | “混合 VAR 与文本” | 文本条件 VAR 变体，将 MaskGIT 式迭代解码与 VAR 尺度结构结合 |
| 尺度位置嵌入（Scale Position Embedding） | “(scale, row, col) 三元组” | 位置编码同时携带尺度索引与尺度内空间坐标 |

## 延伸阅读(Lea más)

- [Tian 等，2024：视觉自回归建模：通过下一尺度预测实现可扩展图像生成（Visual Autoregressive Modeling: Scalable Image Generation via Next-Scale Prediction）](https://arxiv.org/abs/2404.02905):VAR 论文,权威参考
- [Peebles 与 Xie，2022：使用 Transformer 的可扩展扩散模型（Scalable Diffusion Models with Transformers）](https://arxiv.org/abs/2212.09748)DiT, dilatado en la línea de base
- [Esser 等，2021：驯服 Transformer 以合成高分辨率图像（Taming Transformers for High-Resolution Image Synthesis）](https://arxiv.org/abs/2012.09841):VQGAN,VAR Multi-dimensiones分词器扩展的分词器家族
- [van den Oord 等，2017：神经离散表示学习（Neural Discrete Representation Learning）](https://arxiv.org/abs/1711.00937):VQ-VAE, separado
- [Tang 等，2024：HART：使用混合自回归 Transformer 高效生成视觉内容（HART: Efficient Visual Generation with Hybrid Autoregressive Transformer）](https://arxiv.org/abs/2410.10812):文本条件 VAR
