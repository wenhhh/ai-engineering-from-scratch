# 位置编码:正弦、RoPE、ALiBi(Encriptación de posición  Sinusoidal, RoPE, ALiBi)

> Atención tiene un cambio de posición. No hay señal de posición. Cuando el gato se sienta en el tapicero, el gato se sienta en el tapicero y el gato se sienta en el tapicero.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 7 · 02（自注意力），阶段 7 · 03（多头注意力）
**Time:** ~45 分钟

## 问题(El problema)

缩放点积注意力无法感知顺序──注意力矩阵 `softmax(Q K^T / √d) V`Por dos similitudes calculadas.`X`La línea de salida y la línea de salida también se desordenan de la misma manera.

Para el modelo de palabras, no es una falta, pero para el contenido de la lengua, código, audio, vídeo, etc.

La solución es de alguna manera enmarcarse en la posición de inyección.

1. **绝对正弦编码（Absolute sinusoidal）**(Vaswani,2017):`sin/cos`Añadido a la instalación.
2. **旋转位置嵌入（Rotary Position Embeddings，RoPE）**(Su,2021) ・ en función del ángulo de rotación Q、K 向量, directamente en el punto de la cantidad de código* en relación con* la posición―2026
3. **线性偏置注意力（Attention with Linear Biases，ALiBi）**(Presiones, 2022) ◊ completamente saltó la operación de inserción, según la distancia hacia cada uno de los puntos de atención ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞   ∞ ∞ ∞ 

截至2026年, casi todos los modelos abiertos de la primera línea utilizan RoPE:Llama 2/3/4、Qwen 2/3、Mistral、Mixtral、DeepSeek-V3、Kimi。

## 概念(El concepto)

![正弦绝对位置、RoPE 旋转与 ALiBi 距离偏置对比](../assets/positional-encoding.svg)

### 绝对正弦编码(Absoluo sinusoidal)

预计算形为                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         `(max_len, d_model)`de la rectangular fija`PE`¿Qué es esto ?

```math
\begin{aligned}
PE_{(pos, 2i)} &= \sin\left(pos / 10000^{2i / d_{\text{model}}}\right) \\
PE_{(pos, 2i+1)} &= \cos\left(pos / 10000^{2i / d_{\text{model}}}\right)
\end{aligned}
```

Entonces en la atención antes de calcular`X' = X + PE[:N]`◊ Cada dimensión es una onda de cuerda de diferentes frecuencias, el modelo de fase de modo de aprender a leer posición ◊ más `max_len`En cuanto a la falta de eficacia: el modelo sólo ha visto la posición de 02047, no hay información que diga la posición 2048 ¿cómo será?.

### 旋转位置嵌入 (RoPE)

旋转 Q、K向量, y no enmembrado.$(2i, 2i+1)$¿Qué es esto ?

```math
\begin{bmatrix} q'_{2i} \\ q'_{2i+1} \end{bmatrix} = \begin{bmatrix} \cos(pos \cdot \theta_i) & -\sin(pos \cdot \theta_i) \\ \sin(pos \cdot \theta_i) & \cos(pos \cdot \theta_i) \end{bmatrix} \begin{bmatrix} q_{2i} \\ q_{2i+1} \end{bmatrix}
\qquad \theta_i = \text{base}^{-2i / d_{\text{head}}}, \quad \text{base} = 10000 \text{ by default}
```

Para la posición`pos_k`La aplicación clave es la misma rotación.$q'_m \cdot k'_n$ convirtiéndose sólo en acerca $(m - n)$La función... incluso si el giro es decidido por la posición absoluta,**注意力分数也只取决于相对距离**Es un poco raro.

扩展 RoPE: se puede acortar `base`(NTK 感知方法、YaRN、LongRoPE), no necesita volver a entrenarse para obtener una mejor comprensión de la información.

### 线性偏置注意力 (ALiBi)

 Salto a través de la técnica de inserción, directamente a la concentración

```math
\text{attn\_score}[i, j] = \frac{q_i \cdot k_j}{\sqrt{d}} - m_h \cdot |i - j|
```

Entre ellos $m_h$Es una inclinación única, por ejemplo.$1 / 2^{8h/H}$△近词元得到提升,远词元受到惩罚──没有训练时间成本──论文显示, su longitud externa de推优于正弦编码, en la longitud original de entrenamiento es equivalente a RoPE △

### 2026 年如何选择(Qué elegir en 2026)

| 变体 | 外推 | 训练成本 | 使用模型 |
|---------|---------------|---------------|---------|
| 绝对正弦编码 | 差 | 无额外成本 | 原始 Transformer、早期 BERT |
| 可学习绝对位置 | 无 | 极小 | GPT-2, GPT-3 |
| RoPE | 配合缩放时良好 | 无额外成本 | Llama 2/3/4, Qwen 2/3, Mistral, DeepSeek-V3, Kimi |
| RoPE + YaRN | 出色 | 微调阶段 | Qwen2-1M, Llama 3.1 128K |
| ALiBi | 出色 | 无额外成本 | BLOOM, MPT, Baichuan |

RoPE 胜出 es porque no necesita cambiar la estructura es que se puede incrustar la atención, puede codificar en relación a la posición, y`base`超参数长上下文微调 proporciona un medio de regulación claro.

```figure
rope-explorer
```

## 动手实现(Construirlo)

### 第 1 步:正弦编码(Pase 1: codificación sinusoidal)

参见 `code/main.py`△ Núcleo es 4 行计算:

```python
def sinusoidal(N, d):
    pe = [[0.0] * d for _ in range(N)]
    for pos in range(N):
        for i in range(d // 2):
            theta = pos / (10000 ** (2 * i / d))
            pe[pos][2 * i]     = math.sin(theta)
            pe[pos][2 * i + 1] = math.cos(theta)
    return pe
```

Antes de la primera capa de atención, se añadirá a la matriz de emplazamiento.

### Se aplica a Q, K)

RoPE en Q、K 上就地操作── por cada dimensión:

```python
def apply_rope(x, pos, base=10000):
    d = len(x)
    out = list(x)
    for i in range(d // 2):
        theta = pos / (base ** (2 * i / d))
        c, s = math.cos(theta), math.sin(theta)
        a, b = x[2 * i], x[2 * i + 1]
        out[2 * i]     = a * c - b * s
        out[2 * i + 1] = a * s + b * c
    return out
```

El clave es la posición.$m$de Q y posición $n$de K  aplicación de la misma función.$\cos((m-n) \cdot \theta_i)$Por ello, la atención no requiere costes adicionales, es decir, puede aprender en relación con la posición.

### 第 3 步:ALiBi 斜率与偏置(Pase 3: AlíBi pendientes y sesgos)

```python
def alibi_bias(n_heads, seq_len):
    # slope_h = 2 ** (-8 * h / n_heads) for h = 1..n_heads
    slopes = [2 ** (-8 * (h + 1) / n_heads) for h in range(n_heads)]
    bias = []
    for m in slopes:
        row = [[-m * abs(i - j) for j in range(seq_len)] for i in range(seq_len)]
        bias.append(row)
    return bias  # add to attention scores before softmax
```

¿ Qué ?`bias[h]`¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡`h`de la `(seq_len, seq_len)`Nota de la fuerza en la matriz, reaplicar la suavidad máxima.

### 第 4 步:验证 RoPE 的相对距质(Pase 4: verificar la propiedad relativa a la distancia de RoPE)

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `a, b`, primero por`(pos_a, pos_b)`旋转,再按 `(pos_a + k, pos_b + k)`旋转──两次点积在浮点差内必须一致──这是RoPE's signification: es importante para el desplazamiento absoluto, sólo para el espacio relativo──

## 实际应用(Use It)

PyTorch 2.5+ en`torch.nn.functional`中提供 RoPE 工具──多数生产代码使用 `flash_attn`O `xformers`, en la aplicación de RoPE en el núcleo de atención.

```python
from transformers import AutoModel
model = AutoModel.from_pretrained("meta-llama/Llama-3.2-3B")
# model.config.rope_scaling → {"type": "yarn", "factor": 32.0, "original_max_position_embeddings": 8192}
```

**2026 年的长上下文技巧：**

- **神经正切核感知插值（NTK-aware interpolation）。**Desde 4K  expandirse a 16K + 时,将 `base`重新缩放为 `base * (scale_factor)^(d/(d-2))`¿Qué es eso?
- **YaRN。**Más inteligencia, mantener el tiempo en el que se escribe.
- **LongRoPE。**Microsoft propuso en 2024 que el uso de búsqueda evolutiva para seleccionar los factores de reducción de cada dimensión.
- **位置插值与微调（Position interpolation + fine-tuning）。**按扩展因子缩小位置, reutilizar 15B 个词元微调, efecto es casi inesperado.

## 交付成果(Envío)

参见 `outputs/skill-positional-encoding-picker.md` Esta habilidad se basa en la longitud de la siguiente descripción de los objetivos, la necesidad de desarrollo y el presupuesto de entrenamiento, para seleccionar estrategias de codificación de nuevos modelos.

## 练习(Ejercicios)

1. **简单。**En el`max_len=512, d=128`¿ Qué es eso ?`PE`矩阵绘制为热力图;;确认维度索引越大,条纹越宽的模式;;
2. **中等。**实现 NTK 感知 RoPE 缩放── utilizar la longitud 256 de la secuencia de entrenamiento de modelos de lenguaje pequeño, en la longitud 1024 下分别启用与禁用缩放进行测试,测量困惑度──
3. **困难。**En el mismo módulo de atención se realiza ALiBi y RoPE.

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 位置编码（Positional encoding） | “告诉注意力顺序” | 添加到嵌入或注意力中、用于编码位置的任何信号。 |
| 正弦编码（Sinusoidal） | “最初的方案” | 将几何频率上的 `sin/cos` 加入嵌入；不能外推。 |
| 旋转位置嵌入（RoPE） | “旋转嵌入” | 按位置相关角度旋转 Q、K；点积编码相对距离。 |
| 线性偏置注意力（ALiBi） | “线性偏置技巧” | 向注意力分数添加 $-m \cdot \lvert i-j \rvert$；无需嵌入，外推出色。 |
| base | “RoPE 的调节参数” | RoPE 中的频率缩放量；增大它可在推理时扩展上下文。 |
| NTK 感知（NTK-aware） | “RoPE 缩放技巧” | 重缩放 `base`，避免上下文扩展时高频维度被挤压。 |
| YaRN | “更精巧的方案” | 逐维度插值与外推，保留注意力熵。 |
| 外推（Extrapolation） | “超出训练长度仍有效” | 位置方案能否在超出训练所见 `max_len` 后继续提供正确输出？ |

## 延伸阅读(Lea más)

- [Vaswani 等（2017）：注意力就是你所需要的一切（Attention Is All You Need）§3.5](https://arxiv.org/abs/1706.03762):原始正弦编码──
- [Su 等（2021）：RoFormer：利用旋转位置嵌入增强 Transformer（RoFormer: Enhanced Transformer with Rotary Position Embedding）](https://arxiv.org/abs/2104.09864): RoPE 论文。
- [Press、Smith、Lewis（2021）：短训练、长测试：线性偏置注意力支持输入长度外推（Train Short, Test Long: Attention with Linear Biases Enables Input Length Extrapolation）](https://arxiv.org/abs/2108.12409)¿Qué es eso?
- [Peng 等（2023）：YaRN：高效扩展大语言模型上下文窗口（YaRN: Efficient Context Window Extension of Large Language Models）](https://arxiv.org/abs/2309.00071): Pronto RoPE 缩放方法──
- [Chen 等（2023）：通过位置插值扩展大语言模型上下文窗口（Extending Context Window of Large Language Models via Positional Interpolation）](https://arxiv.org/abs/2306.15595)El tema es: "El amor de la vida".
- [Ding 等（2024）：LongRoPE：将大语言模型上下文窗口扩展至超过 200 万词元（LongRoPE: Extending LLM Context Window Beyond 2 Million Tokens）](https://arxiv.org/abs/2402.13753)El uso de Microsoft 方法, también en la aplicación real.
- [HuggingFace Transformers：`modeling_rope_utils.py`](https://github.com/huggingface/transformers/blob/main/src/transformers/modeling_rope_utils.py)• la producción de los diferentes tipos de RoPE  reducción de los programas                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              
