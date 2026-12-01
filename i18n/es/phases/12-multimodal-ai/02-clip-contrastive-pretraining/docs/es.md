# CLIP con el método de preparación del lenguaje visual comparado (CLIP y la preparación del lenguaje visual contrastivo)

> CLIP de OpenAI(2021) demostró una idea suficiente para soportar el desarrollo de los siguientes cinco años: solo utilizar imágenes de páginas web con ruido para describir y comparar pérdidas, pérdida contrastada, en el mismo espacio vectorial para combinar codificadores de imágenes y codificadores de texto.

**Type:** Build
**Languages:** Python, TypeScript（标准库，InfoNCE + sigmoid 损失实现）
**Prerequisites:** 阶段 12 · 01（ViT 图像块）、阶段 7（变换器，Transformers）
**Time:** ~180 分钟

## 学习目标 (Objetivos de aprendizaje)

- Desde información mutuo) 推导 InfoNCE 损失,实现数值稳定的向量化版本──
- 解释为什么sigmoid 成对损失 (SigLIP) puede expandirse a 32768+ de la cantidad de tamaño, sin necesidad de softmax de la recopilación completa de los requisitos de la empresa 
- 通过构造文本模板(`a photo of a {class}`)并对余弦相似度取 argmax, ejecutar ImageNet 零样本分类──
- Explicar los cuatro medios de regulación que ofrece CLIP / SigLIP 预训练:

## 问题(El problema)

Antes de CLIP 视觉采用监督学习──收集带标签的数据集(ImageNet:1.2M 张图像、1000 个类别), entrenar CNN, luego entregar──标签成本高,偏向标签者能够达成一致的内容,而且未经微调就无法迁移到新任务──

 Descripción de datos en línea  Gratis ofrece más de mil millones de muestras para marcas abiertas                                                                                                                                                                                                                                                   

La respuesta de CLIP es que las imágenes se describan en la tarea de la visión de la correspondencia. Dadas las cantidades de imágenes N y N, aprender a hacer que cada imagen se corresponda en la N-1 interrupción.

 El espacio de inserción obtenido puede completar más allá de los objetivos de CLIP  Entrenamiento ImageNet 零样本分类之所以有效, es porque de las imágenes de un gato de las inserciones están cerca de aquellos nunca claramente etiquetados para imágenes de gato.

## 概念(El concepto)

### 双编码器 (el doble codificador)

CLIP tiene dos torres:

-  Imagen codificador `f`:ViT o ResNet, para cada imagen de salida de una D 维向量──
- 文本编码器                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        `g`: pequeño cambiador, para cada descripción de la salida de una D 维向量

两座塔都将输出归结为单位长度──由于 los dos tipos de números son 1, y la similitud es `cos(f(x), g(y)) = f(x)^T g(y)`¿Qué es eso?

 para el contenido $N$个(图像、描述) sobre los lotes, la estructura de la forma es`(N, N)`La comparación de la estructura`S`¿Qué es esto ?

```math
S[i, j] = \cos(f(x_i), g(y_j)) / \tau
```

Entre ellos `tau`Es posible aprender temperatura, temperatura, CLIP inicialmente 0.07, en el espacio de estudio.

### Información 损失(Pérdida de información)

CLIP para la línea y la línea de uso para la línea de intercambio:

```
loss_i2t = CE(S, labels=identity)     # each image's positive is its own caption
loss_t2i = CE(S^T, labels=identity)   # each caption's positive is its own image
loss = (loss_i2t + loss_t2i) / 2
```

Esto es InfoNCE. En el intercambio, la máxima de suavidad de cada imagen es superior a la de todas las demás descripciones del lote. En el intercambio, el mayor número de muestras negativas es más fuerte.

### 温度(temperatura)

`tau`Control de la máxima suavidad$\tau$→ 分布尖,产生难负样本挖掘(Hard negative mining) efectos──高$\tau$→ Se distribuye, todo el mundo contribuye con el mensaje.$\log(1/\tau)$,并进行截断以防崩──SigLIP 2 固定初始 $\tau$, , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , y , , , , , , , , , , , , , y , , , , , , , y , , , , , , , , y , , , , , , , , y , , , , , , y , , , , , y , , , , , y , , , , , y , y , , , , , , y , , , , , y , y , , , , , y , , y , , , , y , , y , , , y , , , y , , , , , y , , y , , , , , y , , , y , , y , , , , y , y , , , , , y , , , , , y , , , y , y , y , , , , y , y , , , , y , y , , , y , y , y , y , y , y , y , y

### ¿Por qué sigmoide  expandido got mejor ((¿Por qué sigmoide escala mejor, SigLIP)

Softmax  necesita un conjunto de matriz de similitud completa. En el entrenamiento distribuido, se debe reunir cada inserción completa en cada copia, y luego calcular softmax.

SigLIP Usado por elemento sigmoide  sustituir por suavemax: para cada par `(i, j)`, pérdida frente a la correspondencia de si se ajustan a las categorías de 2 de la línea de la línea de la línea de la línea es el tipo de etiqueta, todo lo demás es el tipo negativo.

```math
L = -\frac{1}{N} \sum_{(i, j)} \Big[ y_{ij} \log \mathop{\mathrm{sigmoid}}(S[i,j]) + (1-y_{ij}) \log \mathop{\mathrm{sigmoid}}(-S[i,j]) \Big]
```

Si`i == j`, entonces`y_ij = 1`, en caso contrario, para 0── por muestreo de pérdida independiente entre sí── no se necesita la totalidad de la recopilación, cada GPU  calcular el bloco de la misma manera ‒ y ‒. SigLIP 2 puede expandirse a un bajo costo hasta 32k-512k ‒ por volumen, mientras que CLIP ‒ necesita aumentar la comunicación en proporción―.

### 零样本分类(clasificación de tiro cero)

给定 N 个类别名称,为每类构建一个文本模板:

```
"一张{class}的照片"
```

Utiliza un codificador de texto en cada modelo, utiliza un codificador de imágenes en imágenes.

提示词模板很重要──CLIP El primer ensayo utiliza 80 modelos para cada clase, y el medio de la imagen permite que el rendimiento de ImageNet se eleve a 3%.

### 线性探测与微调(Sondes lineales y ajustes finos)

零样本是基线――线性探测(La sonda lineal, es decir, en la conclusión de CLIP características sobre la cual se ejerce un tipo de entrenamiento para el objetivo en una línea de nivel) es superior a zero样本在域内任务中.

### SigLIP 2: NaFlex y características densas)

SigLIP 2(2025) 新增:
- NaFlex: un modelo único de procesamiento de la amplitud y la resolución de la variación.
- Mejor división y profundidad de la estimación de la densidad de características, que se dirigen a la utilización en VLM como la red de la estructura de los huesos.
- 多语言: utilizar 100+ 种语言训练, mientras que CLIP 仅使用英语──
- La escala de los parámetros alcanza 1B, mientras que el CLIP máximo es de 400M.

En 2026 se inauguró el VLM, SigLIP 2 SO400m/14 es una torre de visión por defecto.

### 模型家族: ALIGN、BASIC、OpenCLIP、EVA-CLIP(ALIGN, BASIC, OpenCLIP, EVA-CLIP)

ALIGN(Google,2021): un proyecto similar a CLIP, con una escala de 1.8B para datos, 90% con ruido, prueba de que los datos son ampliables.

### 零样本上限 (el techo de tiro cero)

Para mejorar más, se necesita mucho más datos, se necesita un mayor número de datos, se necesita un mayor número de datos, se necesita un mayor número de datos, se necesita un mayor número de datos, se necesita un mayor número de datos, se necesita un mayor número de datos, se necesita un mayor número de datos, se necesita un mayor número de datos, se necesita un mayor número de datos, se necesita un mayor número de datos, se necesita un mayor número de datos, se necesita un mayor número de datos, se necesita un mayor número de datos, se necesita un mayor número de datos, se necesita un mayor número de datos, se necesita un mayor número de datos, se necesita un mayor número de datos, se necesita un mayor número de datos, se necesita un mayor número de datos, se necesita un mayor número de datos, y se necesita un mayor número de datos, y se necesita un mayor número de datos.

```figure
multimodal-fusion
```

## 实际应用(Use It)

`code/main.py` realización:

1. 玩具双编码器(basado en las imágenes de Hash, las características de los caracteres de texto),让你不用numpy就能观察InfoNCE的形态──
2. 纯Python InfoNCE 损失(通过日记-总数-exp保证数值稳定)
3. Se utiliza para la comparación de sigmoides.
4. 零样本分类流程: calcular con un conjunto de textos de la similitud de los otros cuerpos de los textos, a través de argmax 得到预测──

运行它并观察损失曲线──绝对数值来自玩具示例, pero la forma de la curva coincide con la salida de la verdadera CLIP 训练器──

## 交付成果(Envío)

本课交付                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          `outputs/skill-clip-zero-shot.md` Dado un grupo de imágenes (por vía de ruta) y la lista de categorías de objetivos, utiliza CLIP 模板 construcción de texto de la palabra, con el uso de declaraciones de puntos de control (por ejemplo, `openai/clip-vit-large-patch14`) se incrustó en ambos lados, y regresó con la comparación entre los números de la lista de la lista de los puntos de comparación.

## 练习(Ejercicios)

1. Manual de cálculo de un conjunto de 4 ejemplos de datos de la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la cuyo sobre la información sobre la información sobre la información sobre la información sobre la información sobre la información sobre la cuyo sobre la información sobre la información sobre la información sobre la información sobre la cuyo sobre la información sobre la información sobre la información sobre la cuyo sobre la información sobre la información sobre la información sobre la cuyo sobre la información sobre la información sobre la cuyo sobre la información sobre la información sobre la información sobre la cuyo sobre la información sobre la información sobre la cuyo sobre la información sobre la información sobre la cuyo sobre la información sobre la cuyo sobre la información sobre la información sobre la cuyo sobre la información sobre la cuyo sobre la información sobre la cuyo sobre la información sobre la cuyo sobre la información sobre la cuyo sobre la información sobre la cuyo sobre la información sobre la cuyo sobre la información sobre la

2. SigLIP además de temperatura también utiliza parámetros de desplazamiento `b`¿Qué es esto ?`S'[i,j] = S[i,j]/tau + b`◊ Cuando las clases de los grupos son gravemente desequilibradas (por cada tipo de carga, mucho más que la de los tipos reales),`b`¿Qué hay de nuevo?

3. 构建猫狗零样本分类器──尝试两个提示词模板:`a photo of a {class}`Y `a picture of a {class}`◊ Precisión de la medición en 100 张测试图像. ¿Es la integración de modelos superior a la de un solo modelo?

4. 计算 512 个GPU 批量 32k 时软max InfoNCE y sigmoid 成对损失的通信成本──哪种按 $O(N)$扩展, ¿cómo según $O(N^2)$¿Expandir? citación SigLIP

5. 阅读 OpenCLIP 缩放定律论文(arXiv:2212.07143,Cherti 等人) ◦ Basado en la gráfica Reproduce su datos Conclusión de reducción:

## 关键术语(Términos clave)

| 术语（Term） | 常见说法 | 准确含义 |
|------|----------------|------------------------|
| InfoNCE | “对比损失” | 对批次相似度矩阵计算交叉熵；每项的正样本是其配对项，其余全部是负样本 |
| Sigmoid 损失（Sigmoid loss） | “SigLIP 损失” | 逐对二元交叉熵；无需 softmax 或全收集，在分布式训练中可低成本扩展 |
| 温度（Temperature） | “tau” | 在 softmax/sigmoid 前缩放未归一化分数（Logits）的标量；控制分布的尖锐程度 |
| 零样本（Zero-shot） | “无需微调的分类” | 使用文本提示词构建类别嵌入，按余弦相似度分类；不对目标类别训练 |
| 提示词模板（Prompt template） | “一张……的照片” | 包围类别名称的文本框架；影响零样本准确率 1-5 个百分点 |
| 双编码器（Dual encoder） | “双塔” | 一个图像编码器 + 一个文本编码器，输出位于共享 D 维空间 |
| 难负样本（Hard negative） | “难以区分的干扰项” | 与正样本足够相似、模型必须努力才能分开的负样本 |
| 线性探测（Linear probe） | “冻结 + 一层” | 只在冻结特征之上训练线性分类器；衡量特征质量 |
| NaFlex | “原生灵活分辨率” | SigLIP 2 不经缩放就接收任意宽高比和分辨率图像的能力 |
| 温度缩放（Temperature scaling） | “对数参数化的 tau” | CLIP 将 `log(1/tau)` 参数化以改善梯度行为；通过截断防止坍塌到接近零的 tau |

## 延伸阅读(Lea más)

- [Radford 等人：《从自然语言监督中学习可迁移的视觉模型（Learning Transferable Visual Models From Natural Language Supervision）》（arXiv:2103.00020）](https://arxiv.org/abs/2103.00020)El artículo se refiere a la información que se ofrece en el sitio web.
- [Zhai 等人：《语言图像预训练的 Sigmoid 损失（Sigmoid Loss for Language Image Pre-Training）》（arXiv:2303.15343）](https://arxiv.org/abs/2303.15343)¿Qué es eso?
- [Tschannen 等人：SigLIP 2（arXiv:2502.14786）](https://arxiv.org/abs/2502.14786):多语言 + NaFlex。
- [Jia 等人：ALIGN（arXiv:2102.05918）](https://arxiv.org/abs/2102.05918): Utiliza la extensión de datos de la red de ruido.
- [Cherti 等人：《对比式语言图像学习的可复现缩放定律（Reproducible scaling laws for contrastive language-image learning）》（arXiv:2212.07143）](https://arxiv.org/abs/2212.07143):OpenCLIP 缩放定律──
