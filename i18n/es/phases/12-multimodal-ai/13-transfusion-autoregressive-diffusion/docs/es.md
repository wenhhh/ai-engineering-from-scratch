# Transfusión: un cambio de cambio en un transformer)

> Chameleon y Emu3 Total Bet Bet lozando palabras. Son válidas, pero cuantificadas. Se puede ver: la calidad de imagen está por debajo del nivel del modelo de distribución de espacio continuado.

**Type:** Build
**Languages:** Python, TypeScript（标准库，MNIST 规模玩具问题上的双损失训练器）
**Prerequisites:** 阶段 12 · 11（Chameleon）、阶段 8（生成式 AI，Generative AI）
**Time:** ~180 分钟

## 学习目标 (Objetivos de aprendizaje)

-  Conexión en una red de piezas de pieza: NTP de un texto en un texto y error de distribución de un bloque de imágenes.
- Explicar por qué la atención entre los bloques de imágenes es la elección correcta de ocultar.
- En el cálculo, la calidad, la complejidad del código, la pérdida de imágenes continuas y dispersiones en forma de transfusión, así como la pérdida de imágenes dispersas en forma de camaleón y NTP.
- Cuentan con contribuciones de MMDiT: cada bloque utiliza un modelo de peso específico, para realizar un esfuerzo conjunto en el flujo de diferencia.

## 问题(El problema)

离散与连续图像词元的争论比 LLM 更早──连续表示(原始像素、VAE 潜在表示)保留细节;离散词元(VQ索引) conforme con el cambio de máquina original词表, pero en la quantización pierde detalles。

Cameleón / Emu3 选择离散: una pérdida, una estructura, pero imag imag imag imagenes保真度受分词器质量限制──

扩散模型选择连续:图像质量出色, pero con LLM es un modelo independiente, requiere un complejo ingeniería de ajuste de ruido, también no puede lograr la integración de la producción de texto.

¿Podría mantener la imagen continuada, todavía sólo entrenando un modelo, se darán dos pérdidas juntas hasta el mismo grado de paso?

## 概念(El concepto)

### 双损失架构 (la arquitectura de dos pérdidas)

单单单解码器变换器处理的序列 contiene:

- 文本词元:离散, proviene de BPE 词表──
- 图像块:连续的16x16 像素块, a través de la línea de emplazamiento proyectado hasta la dimensión oculta, con la misma entrada de ViT 编码器.
- `<image>`Y `</image>`标签,标记连续图像块所在位置──

Antes de la difusión ejecutar una vez, pérdida según el término seleccionar dos de las salidas:

- 文本词元:在词表未归归一化分数(Logits)头上计算标准交叉──
- 图像块: en el cálculo de la pérdida de dispersión en los bloques de imágenes continuas, se prevé que cada bloque se haya agregado el ruido.

梯度流过共享变换器主体, dos clases de pérdidas al mismo tiempo mejorando el derecho de compartir el peso.

### Nota: En el texto de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de

文本词元必须保持因果性,不能关注未来文本,否则教师强制 (en inglés: teacher force)) va a fallar.

掩码如下:

```
M[i, j] = 1 if:
  (i is text and j is text and j <= i)   # causal for text
  OR (i is image and j is image and same_image_block(i, j))   # bidirectional within image
  OR (i is text and j is image and j < i)   # text attends to images that closed before it
  OR (i is image and j is text and j < i_image_start)   # image attends to preceding text
```

訓練與推理時实现為块三角掩码 (mascarilla triangular de bloque)

### 变换器内部的扩散损失(Pérdida de difusión dentro del transformador)

扩散损失是标准做法:给图像块加噪音,要求模型预测噪音(或等价地预测干净图像块) ――La versión de la transfusión adopta un flujo de coincidencia, que previene la velocidad de la producción de ruido a la producción de agua (Velocity field) ―

訓練時:
1. Para cada uno de los bloques de imágenes$x_0$, con el tiempo que paso .$t$¿Qué es eso?
2. 采样噪音                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         $\epsilon$, calcular $x_t = (1-t) \cdot x_0 + t \cdot \epsilon$, es decir, el valor de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea.
3. 变换器预测   cambios en el tiempo$v_\theta(x_t, t)$El artículo 1$\text{loss} = \mathop{\mathrm{MSE}}(v_\theta(x_t, t), \epsilon - x_0)$¿Qué es eso?
4. Con el mismo secuencia de texto NTP                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     

推理时生成方式为:
- 文本词元: estándar de la propia recapitalización.
- 图像块: anterior面的文本词元为条件, ejecutar un ciclo de expansión, típicamente de 10 a 30 pasos.

### MMDiT: Diferencia estable 3 的变体(MMDiT: Variante de la Diferencia estable 3)

Estabilidad de difusión 3 (Esser 等人,2024 年 3 月) y Transfusión 前后相近地推出多模态扩散变换器 (Multimodal Diffusion Transformer, MMDiT) ⋅两种架构是近亲──

MMDiT principal diferencia:

- Cada bloque tiene un peso específico. Cada bloque cambia en términos de texto y de imágenes.
- 整流流(Relictado flujo) entrenamiento。一种具体流匹配变体,采样方法明确,数学比DDPM 简单。
- △MMDiT es la red de ADN de SD3, tiene 2B y 8B 参数版本; Transfusión 论文扩展到7B──

 ambos se dirigen hacia el mismo pensamiento central: un cambiador en el texto que se ejecuta NTP, en la imagen continua que se ejecuta en la expansión

### ¿Por qué es mejor que el camaleón?

 Continuous diffusion and dispersed NTP en la generación de imágenes puede medirse la diferencia de masa.

- 7B 参数时,FID comparable al tamaño del camaleón 式模型好 3-5 点──
- 无需训练分词器,图像编码器更简单:线性投影到隐藏维度,与ViT 输入层相同──
- 推理可并行去噪图像块,而自归图像词元不行──

缺点是输血为双损失模型,训练动态更难控制;; pérdida de peso necesita ajuste; NTP no coincide con la regla de la difusión, puede provocar una producción dominante;;

### 后续发展(Lo que se encuentra río abajo)

Janus-Pro (n.o. 12) 课) 通过解理解与生成的视觉编码器来改进转移的想法: uno usando SigLIP, otro usando VQ, compartir cambios en el objeto.

El modelo de producción de origen cerrado de imágenes puede adoptar algún tipo de secuela de la familia, pero su estructura no está abierta, por lo que cualquier dicho es sólo una conjetura.

```figure
cfg-guidance-scale
```

## 实际应用(Use It)

`code/main.py`En el caso de la mini-tipo MNIST, la construcción de juguetes Transfusión:

- 文本描述是描述数字 0-9 的短整数序列──
- La imagen es 4x4 字节网格──
- Una vez que el proyecto de la red de trabajo se ha convertido en un cambio de tiempo, el texto se ha convertido en un NTP                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                
-                                                                                                                                                                                                                                                               
- Una demostración de encubierto se realiza en un texto, imagen, secuencia de texto, gráfico de un bloque de tres esquinas.

变换器 es un juguete, el verdadero objeto de entrega es un doble modo de conexión de pérdida 

## 交付成果(Envío)

本课交付                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          `outputs/skill-two-loss-trainer-designer.md`◊ dado un nuevo modelo de entrenamiento tarea ((文本 + 图像、文本 + 音频、文本 + 视频), diseña dos pérdidas de la regla: pérdida de peso, forma de encubierto, compartición y modelo de un bloque específico, y marca la realización de riesgo。

## 练习(Ejercicios)

1. El 70% de los datos de la formación de modelos de transfusión son para el texto, el 30% para el bloque de imágenes.

2. Por el proceso`[T, T, <image>, P, P, P, P, </image>, T]`实现块三角掩码, será cada uno de los puntos 0 o 1

3. MMDiT 具有模态特定QKV 权重── Comparado con Transfusion 完全共享的变换器, ¿qué incremento de los parámetros? ¿vale en 7B 参数?

4. Se trata de un proyecto de investigación que se desarrolla en el campo de la investigación y la investigación.`<image>`后, para 256 图像块运行 20 音响步骤――总共需要多少次前向传播?

5. 阅读SD3论文第3节──描述整流流,以及为什么它比DDPM使用更少推理步骤收──

## 关键术语(Términos clave)

| 术语（Term） | 常见说法 | 准确含义 |
|------|-----------------|------------------------|
| 双损失训练（Two-loss training） | “NTP + 扩散” | 同一变换器在同一梯度步骤中优化文本词元交叉熵和连续图像块 MSE |
| 流匹配（Flow matching） | “整流流” | 预测从噪声到干净数据速度场的扩散变体，数学比 DDPM 简单 |
| MMDiT | “多模态 DiT” | Stable Diffusion 3 架构：联合注意力、模态特定 MLP 与归一化 |
| 块三角掩码（Block-triangular mask） | “因果文本 + 双向图像” | 文本之间保持因果性、图像区域内部双向的注意力掩码 |
| 连续图像表示（Continuous image representation） | “无 VQ” | 图像块表示为实值向量，而非整数码本索引 |
| 速度预测（Velocity prediction） | “v 参数化” | 网络输出噪声与数据之间的速度场，而非噪声本身 |

## 延伸阅读(Lea más)

- [Zhou 等人：Transfusion（arXiv:2408.11039）](https://arxiv.org/abs/2408.11039)
- [Esser 等人：Stable Diffusion 3 / MMDiT（arXiv:2403.03206）](https://arxiv.org/abs/2403.03206)
- [Peebles 与 Xie：DiT（arXiv:2212.09748）](https://arxiv.org/abs/2212.09748)
- [Zhao 等人：MonoFormer（arXiv:2409.16280）](https://arxiv.org/abs/2409.16280)
- [Xie 等人：Show-o（arXiv:2408.12528）](https://arxiv.org/abs/2408.12528)
