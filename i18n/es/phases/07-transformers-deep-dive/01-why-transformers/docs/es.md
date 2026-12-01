# ¿Por qué elegir Transformer:RNN 的问题(Por qué Transformers  Los problemas con RNN)

> RNN 逐个处理词元(Token),Transformer 同时处理所有词元──This one architecture选择改变了 2017年后深度学习(Deep Learning,DL)的所有扩展曲线──

**Type:** Learn
**Languages:** Python
**Prerequisites:** 阶段 3（深度学习核心），阶段 5 · 09（序列到序列），阶段 5 · 10（注意力机制）
**Time:** ~45 分钟

## 问题(El problema)

Antes de 2017, los modelos de lenguaje, traducción y secuencia de voz más avanzados del mundo eran red de memoria de corto plazo (LSTM) y unidad de control de memoria de corto plazo (Gated Recurrent Unit, GRU) de cinco años de duración.

它们 tienen tres puntos débiles. 串行计算 significa que no puede seguir el tiempo. 词元`t+1`需要词元   necesita palabras `t`El estado oculto. La longitud de 1.024 palabras significa que se debe completar 1.024 pasos en la secuencia de GPU de 1,000,000 veces de cálculo de puntos de movimiento en cada ciclo. El hardware está diseñado para la secuencia, el tiempo de entrenamiento real se incrementa con el aumento de la longitud lineal de la secuencia.

梯度消失 (消失 gradients) significa que 50 个词元 antes de la información ya había pasado 50 veces de cambios no lineales en la compresión.

El estado oculto de la amplitud fija significa que antes de que el decodificador vea cualquier contenido, el codificador debe comprimir todo el secuencia de origen en un mismo volumen.

El artículo de 2017  Atención es todo lo que necesitas (Attención es todo lo que necesitas) propuso un esquema de impulso: eliminar completamente el ciclo── hacer que cada posición y la línea de atención de todas las demás posiciones── con un entrenamiento de la matriz de multiplicidad de una gran cantidad, en lugar de 1,024 veces de la línea de operaciones──

Hasta 2026 años, este programa ya ha dominado todo tipo de modelos: lenguaje: GPT-5 ̊Claude 4 ̊ Llama 4) ̊视觉 ̊ ViT ̊ DINOv2 ̊ SAM 3) ̊音频 ̊ Whisper) ̊ Biología ̊ AlphaFold 3) ̊机器人 ̊ RT-2 ̊.

## 概念(El concepto)

![RNN 串行计算与 Transformer 并行注意力对比](../assets/rnn-vs-transformer.svg)

**循环构成瓶颈。**RNN 计算 $h_t = f(h_{t-1}, x_t)$❖ Cada paso depende del paso anterior, no puede estar en $h_4$Antes de la fecha$h_5$ La GPU moderna  posee más de 10.000                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   

**注意力相当于广播。**Auto-atención) simultáneamente por cada uno de los$(i, j)$计算 `output_i = sum_j(a_ij * v_j)`◊ Todo el N×N Cuadro de atención pasa por una misma cantidad de cuadrados llenados.

**加速并非固定倍数。**区别在于    diferencia en el$O(N)$Con$O(1)$En realidad, el mismo hardware ∞ N=512 时,Transformer Cada turno de entrenamiento ∞ 510 倍; el diferencial con la longitud de la secuencia aumenta hasta que se choca la atención ∞$O(N^2)$Después Flash Attention resolvió este problema, vea la sección 12.)

**Transformer 的代价。**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $O(N^2)$扩展──2K 上下文没有问题;128K 上下文则需要滑窗旋转位置嵌入(Rotary Position Embedding,RoPE) 外推、Flash Attention 分块或线性注意力变体──循环结构的时间和内存均为$O(N)$Transformador 权衡时间与内存,再通过并行收回时间成本──

**归纳偏置的变化。**RNN 假设局部性和近期信息更重要──Transformer no hace este tipo de hipótesis, cada par de posición puede participar en la atención── Por lo tanto, Transformer 需要更多数据才能训练好, pero datos充足后能扩展得更远──Chinchilla(2022) Se formalizó a esto: dado suficiente palabra, Transformer 总能胜过参数相同的RNN──

```figure
rnn-vs-parallel
```

## 动手实现(Construirlo)

Esto no es una red neuronal, sino un núcleo de valores numéricos, que te hace sentir la diferencia en el ordenador.

### Paso 1: medir la profundidad de serie)

参见 `code/main.py` Construimos dos funciones: una se codifica como cadena de añadidos, como RNN; otra se codifica como línea de cuentas, como la atención se genera.

```python
def rnn_style(xs):
    h = 0.0
    for x in xs:
        h = 0.9 * h + x   # can't parallelize: h depends on previous h
    return h

def attention_style(xs):
    return sum(xs) / len(xs)  # every x is independent
```

Hemos medido la secuencia de los más de 100.000 elementos y ambos se consumen tiempo.$O(N)$, usando un solo rango de CPU 流水线── incluso en puro Python, la longitud ≥ 1,000 时注意式归约也更快, ya que Python `sum()`Usado para lograr, 代时没有每步的解释器开销.

### 第 2 步:计算理论操作数(Pase 2: contar las operaciones teóricas)

两个 algoritmos se ejecutan N 次加法。区别是* depende de la profundidad*: next step starts前必须串行执行多少次操作。RNN 深度 = N。 atención: adopción de forma de árbol en torno a la profundidad = log(N), adopción de并行扫描时为1。 decidir GPU 时间是深度,而不是操作数。

### 第 3 步:实测长序列扩展情况(Pase 3: escalación empírica en secuencias largas)

Nosotros imprimiendo el calendario, directos presentando$O(N)$差距── En el Mac 笔记本 2026 , menos de 1,000 elementos de la secuencia son rápidos y difíciles de medir; 100.000 elementos presentan una clara exploración lineal── ampliándose a 16,384 词元 de Transformer, y comparado con 12 niveles LSTM de equivalencia, se puede entender por qué el tiempo de entrenamiento real se convirtió en un obstáculo en 2016──

## 实际应用(Use It)

2026 años todavía adaptado a la elección RNN

| 情形 | 选择 |
|-----------|------|
| 流式推理，每次一个词元，恒定内存 | RNN 或状态空间模型（State-Space Model，SSM），如 Mamba、RWKV |
| 极长序列（>1M 个词元），注意力内存爆炸 | 线性注意力、Mamba 2、Hyena |
| 没有矩阵乘法加速器的边缘设备 | 深度可分离 RNN 的每瓦浮点运算性能仍占优 |
| 其他情形（训练、批量推理、最大 128K 上下文） | Transformer |

Mamba等 estado modelo espacial (SSM) es en esencia un RNN estructurado en parametros, y tiene dos ventajas:$O(N)$扫描内存, así como a través de la selección de la realización de la formación de la formación de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la técnica de la

## 交付成果(Envío)

参见 `outputs/skill-architecture-picker.md` Esta habilidad, según la longitud, la capacidad de producción y el presupuesto de entrenamiento, se basa en la estructura de selección de problemas de la nueva serie.

## 练习(Ejercicios)

1. **简单。**取 `code/main.py`En el centro`rnn_style`, sustituir la medida del estado oculto por la longitud 64 de la medida del estado oculto, volver a medir, ¿cuánto ha aumentado la medida del estado oculto?
2. **中等。**Usar Python puro 实现并行前和(Hillis-Steele 扫描) ⋅验证长度为 1024 时它与串行扫描得到相同数值结果,并计算深度──
3. **困难。**La longitud del secuencia se transfiere desde 64 hasta 65.536, y se mide el tiempo que se consumen, se dibujan y se explican las curvas.

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 循环（Recurrence） | “RNN 是串行的” | 步骤 `t` 依赖步骤 `t-1` 的计算，迫使时间轴上的执行串行化。 |
| 串行深度（Serial depth） | “计算图有多深” | 相互依赖操作的最长链；即使硬件无限，它也约束实际耗时。 |
| 注意力（Attention） | “让词元相互观察” | 加权和 $\sum_j a_{ij} v_j$，其中 $a_{ij}$ 来自位置 $i$ 与 $j$ 的相似度分数。 |
| 上下文窗口（Context window） | “模型能看到多少” | 注意力层可接收的输入位置数；二次内存成本随此值扩展。 |
| 归纳偏置（Inductive bias） | “架构内置的假设” | 对数据形态的先验；卷积神经网络（Convolutional Neural Network，CNN）假设平移不变性，RNN 假设近期信息更重要。 |
| 状态空间模型（State-space model） | “有代数支撑的 RNN” | 通过结构化状态空间矩阵参数化循环，以支持并行训练。 |
| 二次瓶颈（Quadratic bottleneck） | “上下文为何昂贵” | 注意力内存相对于序列长度为 $O(N^2)$；Flash Attention 隐藏的是常数，而非扩展规律。 |

## 延伸阅读(Lea más)

- [Vaswani 等（2017）：注意力就是你所需要的一切（Attention Is All You Need）](https://arxiv.org/abs/1706.03762)El proceso de procesamiento de lenguaje natural (NLP) es un proceso de elaboración de lenguaje natural.
- [Bahdanau、Cho、Bengio（2014）：联合学习对齐与翻译的神经机器翻译（Neural MT by Jointly Learning to Align and Translate）](https://arxiv.org/abs/1409.0473)El punto de atención, entonces, se añadió a RNN.
- [Hochreiter、Schmidhuber（1997）：长短期记忆（Long Short-Term Memory）](https://www.bioinf.jku.at/publications/older/2604.pdf)El proyecto de investigación de la Universidad de San Francisco (U.S.A.)
- [Gu、Dao（2023）：Mamba：选择性状态空间的线性时间序列建模（Mamba: Linear-Time Sequence Modeling with Selective State Spaces）](https://arxiv.org/abs/2312.00752)El modelo de ciclo para transformador de la respuesta moderna.
