# Mecanismo de atención (The Breakthrough)

> El descifrador no se basa más en la suposición de resúmenes comprimidos, sino en la observación de toda la secuencia de origen.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 09（序列到序列模型，Sequence-to-Sequence Models）
**Time:** ~45 分钟

## 问题(El problema)

Sección 09  Clasificación concluye con un caso de fallo de prueba: GRU 编码器解码器, entrenado en tareas de copia de juguetes, la precisión del grado de 5 时的89%, baja a la longitud de 80 时的接近随机水平── la razón es estructural, no la falta de entrenamiento: cada punto de información obtenida por el codificador debe ser instalado en un estado oculto permanente, el descifrador no ve a otro contenido──

Bahdanau、Cho 和 Bengio en 2014 propuso tres líneas de la modificación de "El poder expresar: no sólo dar al decodificador el estado del codificador final, sino mantener cada estado del codificador.`i`¿ Este aumento de la media es en el siguiente, cada paso de la resolución cambiará?

核心思想仅此而已──Transformer 扩展它,自注意力(Self-attention) Aplicarlo a una secuencia única, multitas头注意力(Multi-head attention)并行运行它──但2014版已经打破瓶; después de entenderlo, se dirigió hacia Transformer principalmente es un cambio de diseño, no un salto conceptual──

## 概念(El concepto)

![Bahdanau 注意力：解码器查询全部编码器状态](../assets/attention.svg)

En cada paso de la solución`t`¿Qué es esto ?

1. 将前一解码器 estado oculto `s_{t-1}`Usado**查询（Query）**¿Qué es eso?
2. Lo hace con cada codificador.`h_1, ..., h_T`评分, cada posición del codificador obtiene una etiqueta.
3. Para hacer el porcentaje de la máxima, obtener el total y el peso de la atención de 1.`α_{t,1}, ..., α_{t,T}`¿Qué es eso?
4. 上下文向量   en el que se encuentra el`c_t = Σ α_{t,i} * h_i`, es decir, el aumento de la media del estado del codificador.
5. 解码器接收 `c_t`和前一输出词元,生成下一个词元──

El tiempo de trabajo de los editores es más alto que el tiempo de trabajo de los editores.

## 张量形状: todo el mundo va a pisar en la cratera (Formas)

Casi toda la atención para lograr la primera vez que todos saldrán aquí, por favor, espere.

| 对象 | 形状 | 说明 |
|-------|-------|-------|
| 编码器隐藏状态 `H` | `(T_enc, d_h)` | 若为 BiLSTM，`d_h = 2 * d_hidden` |
| 解码器隐藏状态 `s_{t-1}` | `(d_s,)` | 一个向量 |
| 注意力分数 `e_{t,i}` | 标量 | 每个编码器位置一个 |
| 注意力权重 `α_{t,i}` | 标量 | 对全部 `i` 做 softmax 后得到 |
| 上下文向量 `c_t` | `(d_h,)` | 与编码器状态形状相同 |

**Bahdanau 加性评分（Additive score）。** `e_{t,i} = v_α^T * tanh(W_a * s_{t-1} + U_a * h_i)`¿Qué es eso?

- `s_{t-1}`La forma es`(d_s,)`¿ Qué ?`h_i`La forma es`(d_h,)`¿Qué es eso?
- `W_a`La forma es`(d_attn, d_s)`¿ Qué ?`U_a`La forma es`(d_attn, d_h)`¿Qué es eso?
- tanh 内两者之和的形状为 `(d_attn,)`¿Qué es eso?
- `v_α`La forma es`(d_attn,)`, con `v_α`Hacerse un poco más pequeño para el tamaño.**这就是 `v_α` 的作用。**No es un misterio, sólo se proyecta la dimensión de la atención y la masa de la energía como un símbolo de la cantidad de elementos.

**Luong 乘性评分（Multiplicative score）。**Hay tres variantes:

- `dot`¿Qué es esto ?`e_{t,i} = s_t^T * h_i`, requisito `d_s == d_h`, es un duro juego.
- `general`¿Qué es esto ?`e_{t,i} = s_t^T * W * h_i`, entre ellos `W`形状为            `(d_s, d_h)`, excluyendo la dimensión y los límites.
- `concat`La forma Bahdanau es más barato, por lo que se utiliza poco.

**一个值得说明的 Bahdanau / Luong 陷阱。**Bahdanau                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `s_{t-1}`,即生成当前词*之前*的解码器状态;Luong 使用 `s_t`, es decir, después de la situación, la confusión se produce difícil de percibir, muy difícil de regular, de la escala de error.

```figure
attention-heatmap
```

## 动手实现(Construirlo)

### 步骤 1:加性 Bahdanau 注意力(Attención adicional)

```python
import numpy as np


def additive_attention(decoder_state, encoder_states, W_a, U_a, v_a):
    projected_dec = W_a @ decoder_state
    projected_enc = encoder_states @ U_a.T
    combined = np.tanh(projected_enc + projected_dec)
    scores = combined @ v_a
    weights = softmax(scores)
    context = weights @ encoder_states
    return context, weights


def softmax(x):
    x = x - np.max(x)
    e = np.exp(x)
    return e / e.sum()
```

Para la forma de la inspección de la tabla:`encoder_states`Por lo tanto ,`(T_enc, d_h)`¿ Qué ?`projected_enc`Por lo tanto ,`(T_enc, d_attn)`¿ Qué ?`projected_dec`Por lo tanto ,`(d_attn,)`, participan en la difusión.`combined`Por lo tanto ,`(T_enc, d_attn)`¿ Qué ?`scores`Por lo tanto ,`(T_enc,)`¿ Qué ?`weights`Por lo tanto ,`(T_enc,)`¿ Qué ?`context`Por lo tanto ,`(d_h,)`◊ nuclear对后即可交付──

### Paso 2: Longe punto积与通用形式 (Punto y general)

```python
def dot_attention(decoder_state, encoder_states):
    scores = encoder_states @ decoder_state
    weights = softmax(scores)
    return weights @ encoder_states, weights


def general_attention(decoder_state, encoder_states, W):
    projected = W.T @ decoder_state
    scores = encoder_states @ projected
    weights = softmax(scores)
    return weights @ encoder_states, weights
```

Cada tipo de código de tres líneas. Es la razón por la que el trabajo de Luong es tan popular: la precisión en la mayoría de las tareas es igual, pero el código es mucho menor.

### 步骤 3: número de valores ejemplos (un ejemplo numérico trabajado)

 dado tres estados del codificador, aproximadamente a la respuesta catsatmat, así como a la posición del codificador más alineado con el primer estado, la distribución de la atención se centrará en la posición 0― si el estado del codificador se transfiere hacia el último estado alineado, la atención se desplazará a la posición 2, el volumen de arriba abajo con su cambio―

```python
H = np.array([
    [1.0, 0.0, 0.2],
    [0.5, 0.5, 0.1],
    [0.1, 0.9, 0.3],
])

s_close_to_cat = np.array([0.9, 0.1, 0.2])
ctx, w = dot_attention(s_close_to_cat, H)
print("weights:", w.round(3))
```

```
weights: [0.464 0.305 0.231]
```

Primera línea victoria. Otro paso del estado del codificador al tercer estado del codificador.

### Paso 4: ¿Por qué está conectado a Transformer?

Añade lo anterior a Q/K/V:

- **查询（Query）**= 解码器 estado `s_{t-1}`
- **键（Key）**= Estado del codificador, es decir, el objeto que se ajusta al tiempo de evaluación
- **值（Value）**= Estado del codificador, es decir, el objeto de la solicitud

En la atención tradicional, el valor y la clave son los mismos. La atención propia se dividirá: el proceso puede iniciar una consulta por sí mismo, K y V utilizar diferentes proyecciones de aprendizaje.

Matemáticas idénticas, forma idéntica. De Bahdanau 注意力到缩放点积注意力 (en inglés: Attention), el aprendizaje se desarrolla principalmente en el lenguaje.

## 实际应用(Use It)

PyTorch y TensorFlow  directamente proporcionar atención.

```python
import torch
import torch.nn as nn

mha = nn.MultiheadAttention(embed_dim=128, num_heads=8, batch_first=True)
query = torch.randn(2, 5, 128)
key = torch.randn(2, 10, 128)
value = torch.randn(2, 10, 128)

output, weights = mha(query, key, value)
print(output.shape, weights.shape)
```

```
torch.Size([2, 5, 128]) torch.Size([2, 5, 10])
```

Éste es el nivel de atención del transformador. Encuesta de la serie tiene 5 posiciones, clave y valor de la serie tiene 10 posiciones, cada 128 dimensiones, usando 8 cabezas.`output`Es una nueva consulta,`weights`Es la matriz de alineación de 5x10 a la matriz de alineación.

### 传统注意力 sigue siendo importante场景(Cuando la atención clásica sigue siendo importante)

- Teaching: unidad, unidad, unidad, una versión basada en RNN puede hacer que cada concepto sea directamente visible.
- Transformer 放不下设备端序列任务──
- 阅读 2014-2017年的论文──不知道Bahdanau 约定就会读错──
- La pequeña parte de la máquina de traducción de MT se encuentra en el análisis.

### 将注意力权重当作解释的陷 (La trampa de la atención-peso-como explicación)

El peso de la atención se puede explicar: se pueden dibujar en todas las posiciones, el peso de la atención se puede explicar.

Pero su explicabilidad no tiene una superficie tan fuerte. Jain y Wallace[1][1][1][1] indican que en ciertas tareas, se puede sustituir la distribución de la atención, incluso sustituirla en cualquier otra distribución, sin cambiar el modelo de predicción.

## 交付成果(Envío)

保存为                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `outputs/prompt-attention-shapes.md`¿Qué es esto ?

```markdown
---
name: attention-shapes
description: 调试注意力（Attention）实现中的张量形状错误。
phase: 5
lesson: 10
---

给定有问题的注意力实现，找出形状不匹配，输出：

1. 哪个矩阵形状错误，给出张量名称。
2. 根据 (d_s, d_h, d_attn, T_enc, T_dec, batch_size) 推导它应有的形状。
3. 一行修复：转置、重塑或投影。
4. 捕捉回归的测试，通常断言 `output.shape == (batch, T_dec, d_h)`、`weights.shape == (batch, T_dec, T_enc)` 和 `weights.sum(dim=-1) close to 1`。

拒绝推荐依赖静默广播的修复。被广播掩盖的错误之后会以静默准确率下降出现，这是最糟糕的注意力缺陷。

若混淆 Bahdanau，要求解码器输入必须是 `s_{t-1}`（步骤前状态）；Luong 则是 `s_t`（步骤后状态）。点积注意力首次实现最常见的错误是查询与键维度不匹配，应指出它。
```

## 练习(Ejercicios)

1. **简单。**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `softmax`掩码(Masking), para que el codificador llene el peso de atención de la palabra en el tiempo de la serie de cambios.
2. **中等。**Por lo largo`general`形式加入多头注意力,将 `d_h` Desmantelar `n_heads`组, cada uno ejecuta atención después 拼接──验证单头情况与之前实现一致──
3. **困难。**En la 9a clase de juguete de la tarea de reproducción de entrenamiento con Bahdanau Atención GRU 编码器解码器, dibujar la tasa de precisión de la curva de la longitud de la secuencia de cambios, con comparación con la base de la línea de no atención. Usted debe ver la diferencia a medida que aumenta la longitud, demostrar que la atención alivia el botellón──

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 注意力（Attention） | 看向某处 | 值序列的加权平均，权重由查询与键的相似度计算。 |
| 查询、键、值（Query, Key, Value） | QKV | 三种投影：Q 提问，K 用于匹配，V 用于返回。 |
| 加性注意力（Additive attention） | Bahdanau | 前馈评分：`v^T tanh(W q + U k)`。 |
| 乘性注意力（Multiplicative attention） | Luong dot / general | 分数为 `q^T k` 或 `q^T W k`，更便宜，多数任务上准确率相同。 |
| 对齐矩阵（Alignment matrix） | 好看的图 | 以 `(T_dec, T_enc)` 网格表示注意力权重，可读出模型关注了哪里。 |

## 延伸阅读(Lea más)

- [Bahdanau、Cho、Bengio（2014）：联合学习对齐与翻译的神经机器翻译（Neural Machine Translation by Jointly Learning to Align and Translate）](https://arxiv.org/abs/1409.0473):原始论文──
- [Luong、Pham、Manning（2015）：基于注意力的神经机器翻译有效方法（Effective Approaches to Attention-based Neural Machine Translation）](https://arxiv.org/abs/1508.04025):三种评分变体 y su comparación
- [Jain 与 Wallace（2019）：注意力并非解释（Attention is not Explanation）](https://arxiv.org/abs/1902.10186)Sobre las restricciones sexuales explicables.
- [《动手学深度学习》（Dive into Deep Learning）：Bahdanau 注意力](https://d2l.ai/chapter_attention-mechanisms-and-transformers/bahdanau-attention.html)Por ejemplo, el programa de trabajo de la empresa de la industria de la información (PYTORCH) se ha desarrollado en el sector de la información.
