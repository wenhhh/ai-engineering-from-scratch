# Desde零 realizar auto-atención (Auto-atención desde cero)

> Atención) Tal como una hoja de búsqueda, cada palabra está en la pregunta ¿quién es importante para mí?

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 3（深度学习核心），阶段 5 第 10 课（序列到序列）
**Time:** ~90 分钟

## 学习目标 (Objetivos de aprendizaje)

-  sólo con NumPy desde el zero lograr reducción de puntos 积自注意力(Scaled Dot-Product Self-Attention), incluyendo consulta 键、值投影和 softmax 加权求和
- 构建多头注意力(Multi-Head Attention) Layer, descomposición de atención cabeza、并行计算注意力并拼接结果
-                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              $\sqrt{d_k}$能避免 softmax 和
- 应用因果掩码(Causal Masking),将双向注意力转变为自归归(解码器式) atención

## 问题(El problema)

循环神经网络 (RNN) (en inglés: Recurrent Neural Network, RNN) es un proceso de procesamiento de palabras por palabra. Hasta la 50a palabra, la información de la 1a palabra se ha comprimido 50 veces.

El artículo de atención de Bahdanau de 2014 propuso una solución: hacer que el descifrador vea de nuevo la posición de cada codificador, y decidir qué posiciones son importantes para los pasos actuales. Pero la atención sigue siendo añadida en RNN.

La atención se hace para que cada posición en la secuencia se centre en un paso simultáneo en todos los demás lugares. Esto hace que el transformador tenga velocidad, expansión y dominio.

## 概念(El concepto)

### Número de datos de búsqueda de datos

Encuentra la información en la base de datos de la aplicación.

```text
传统数据库：
  查询："capital of France"  -->  精确匹配  -->  "Paris"

注意力：
  查询："capital of France"  -->  与所有键的相似度  -->  所有值的加权混合
```

Cada palabra genera tres átomos:
- **查询（Query，Q）**¿Qué estoy buscando?
- **键（Key，K）**¿Qué es lo que contiene?
- **值（Value，V）**Cuando fué elegido, ¿qué información te daría?

查询与所有键的点积产生注意分数──分数高表示这个键匹配我的查询──这些分数给值分配权重,输出是值的加权和──

### Q、K、V 计算(Q, K, V Computación)

Cada palabra se incrusta en un conjunto de tres palabras que se pueden proyectar:

```text
输入嵌入（n 个词元的序列，每个词元为 d 维）：

  X = [x1, x2, x3, ..., xn]       形状： (n, d)

三个权重矩阵：

  Wq  形状： (d, dk)
  Wk  形状： (d, dk)
  Wv  形状： (d, dv)

投影：

  Q = X @ Wq    形状： (n, dk)      每个词元的查询
  K = X @ Wk    形状： (n, dk)      每个词元的键
  V = X @ Wv    形状： (n, dv)      每个词元的值
```

单个词元的示意如下:

```text
             Wq
  x_i ------[*]------> q_i    "我在找什么？"
       |
       |     Wk
       +----[*]------> k_i    "我包含什么？"
       |
       |     Wv
       +----[*]------> v_i    "我提供什么？"
```

### La Matriz de Atención)

得到所有词元的Q、K、V 后, atención分数 formar una matriz:

```text
Scores = Q @ K^T    形状： (n, n)

              k1    k2    k3    k4    k5
        +-----+-----+-----+-----+-----+
   q1   | 2.1 | 0.3 | 0.1 | 0.8 | 0.2 |   <- q1 对各个键的关注程度
        +-----+-----+-----+-----+-----+
   q2   | 0.4 | 1.9 | 0.7 | 0.1 | 0.3 |
        +-----+-----+-----+-----+-----+
   q3   | 0.2 | 0.6 | 2.3 | 0.5 | 0.1 |
        +-----+-----+-----+-----+-----+
   q4   | 0.9 | 0.1 | 0.4 | 1.7 | 0.6 |
        +-----+-----+-----+-----+-----+
   q5   | 0.1 | 0.3 | 0.2 | 0.5 | 2.0 |
        +-----+-----+-----+-----+-----+

每一行：一个词元对整个序列的注意力
```

 observar consulta por línea de análisis de todas las claves: cada línea da a todas las palabras un par de partes, la máxima suave se convertirá en peso, el valor de la carga se agrega en la siguiente línea de movimiento.

```figure
attention-matrix
```

### ¿Por qué se debe reducir? ¿Por qué escalar?)

¡ ¡ ¡ Cuánto tiempo !$d_k$增长──若 $d_k = 64$, puntos pueden alcanzar varios, empujar la suavidad max en la región de la escala desaparecida.$\sqrt{d_k}$¿Qué es eso?

```math
\text{Scaled scores} = \frac{Q K^T}{\sqrt{d_k}}
```

Esto permite que el valor se mantenga en el límite de la suavidad máxima para producir una escala efectiva.

### Softmax 将分数转为权重(Softmax convierte las puntuaciones en pesas)

Softmax convertirá el número de puntos originales en distribución de probabilidades por línea:

```text
q1 的原始分数：   [2.1, 0.3, 0.1, 0.8, 0.2]
                            |
                         softmax
                            |
注意力权重：   [0.52, 0.09, 0.07, 0.14, 0.08]   （总和约为 1.0）
```

Ahora cada palabra tiene un grupo de peso, que significa que debe dedicar mucha atención a cada palabra.

### 值的加权和(Suma ponderada de los valores)

El resultado final de cada palabra es el valor de todos los vectores y el valor de cada uno de ellos.

```text
output_i = sum( attention_weight[i][j] * v_j  for all j )

对于词元 1：
  output_1 = 0.52 * v1 + 0.09 * v2 + 0.07 * v3 + 0.14 * v4 + 0.08 * v5
```

### 完整流程(Pipeline completo)

```mermaid
flowchart LR
  X["X（输入）"] --> Q["Q = X · Wq"]
  X --> K["K = X · Wk"]
  X --> V["V = X · Wv"]
  Q --> S["Q · Kᵀ / √dk"]
  K --> S
  S --> SM["softmax"]
  SM --> WS["加权和"]
  V --> WS
  WS --> O["输出"]
```

Used una línea de la fórmula:

```math
\text{Attention}(Q, K, V) = \mathop{\mathrm{softmax}}\left( \frac{Q K^T}{\sqrt{d_k}} \right) V
```

```figure
softmax-attention-scaling
```

## 动手实现(Construirlo)

```figure
iso-machine {"machine":"self-attention"}
```

### 第 1 步: desde el punto de vista de la Softmax (Etapón 1: Softmax desde cero)

Softmax se convertirá en la probabilidad.

```python
import numpy as np

def softmax(x):
    shifted = x - np.max(x, axis=-1, keepdims=True)
    exp_x = np.exp(shifted)
    return exp_x / np.sum(exp_x, axis=-1, keepdims=True)

logits = np.array([2.0, 1.0, 0.1])
print(f"logits:  {logits}")
print(f"softmax: {softmax(logits)}")
print(f"sum:     {softmax(logits).sum():.4f}")
```

### Paso 2: Atención a los productos en escala de puntos)

核心函数接收 Q、K、V 矩阵, regresar a la atención de salida y la carga de la矩阵。

```python
def scaled_dot_product_attention(Q, K, V):
    dk = Q.shape[-1]
    scores = Q @ K.T / np.sqrt(dk)
    weights = softmax(scores)
    output = weights @ V
    return output, weights
```

### 第 3 步:带学习投影的自注意力类(Pase 3: Clase de autoatención con proyecciones aprendidas)

Construir un módulo de auto-atención completo, con una reducción inicial similar a Xavier Wq、Wk、Wv 权重矩阵──

```python
class SelfAttention:
    def __init__(self, d_model, dk, dv, seed=42):
        rng = np.random.default_rng(seed)
        scale = np.sqrt(2.0 / (d_model + dk))
        self.Wq = rng.normal(0, scale, (d_model, dk))
        self.Wk = rng.normal(0, scale, (d_model, dk))
        scale_v = np.sqrt(2.0 / (d_model + dv))
        self.Wv = rng.normal(0, scale_v, (d_model, dv))
        self.dk = dk

    def forward(self, X):
        Q = X @ self.Wq
        K = X @ self.Wk
        V = X @ self.Wv
        output, weights = scaled_dot_product_attention(Q, K, V)
        return output, weights
```

### Paso 4: ejecutarlo en una oración)

Para una frase, creaciones, observaciones, observaciones, observaciones, observaciones, observaciones, observaciones, observaciones, observaciones, observaciones, etc.

```python
sentence = ["The", "cat", "sat", "on", "the", "mat"]
n_tokens = len(sentence)
d_model = 8
dk = 4
dv = 4

rng = np.random.default_rng(42)
X = rng.normal(0, 1, (n_tokens, d_model))

attn = SelfAttention(d_model, dk, dv, seed=42)
output, weights = attn.forward(X)

print("Attention weights (each row: where that token looks):\n")
print(f"{'':>6}", end="")
for token in sentence:
    print(f"{token:>6}", end="")
print()

for i, token in enumerate(sentence):
    print(f"{token:>6}", end="")
    for j in range(n_tokens):
        w = weights[i][j]
        print(f"{w:6.3f}", end="")
    print()
```

### 第 5 步: con ASCII 热力图可视化注意力(Pase 5: Visualizar la atención con una mapa de calor ASCII)

Se puede ver en la pantalla de la pantalla.

```python
def ascii_heatmap(weights, tokens, chars=" ░▒▓█"):
    n = len(tokens)
    print(f"\n{'':>6}", end="")
    for t in tokens:
        print(f"{t:>6}", end="")
    print()

    for i in range(n):
        print(f"{tokens[i]:>6}", end="")
        for j in range(n):
            level = int(weights[i][j] * (len(chars) - 1) / weights.max())
            level = min(level, len(chars) - 1)
            print(f"{'  ' + chars[level] + '   '}", end="")
        print()

ascii_heatmap(weights, sentence)
```

## 实际应用(Use It)

PyTorch de `nn.MultiheadAttention` completar la función que construimos, también aumentó la división y la proyección de salida:

```python
import torch
import torch.nn as nn

d_model = 8
n_heads = 2
seq_len = 6

mha = nn.MultiheadAttention(embed_dim=d_model, num_heads=n_heads, batch_first=True)

X_torch = torch.randn(1, seq_len, d_model)

output, attn_weights = mha(X_torch, X_torch, X_torch)

print(f"Input shape:            {X_torch.shape}")
print(f"Output shape:           {output.shape}")
print(f"Attention weight shape: {attn_weights.shape}")
print(f"\nAttn weights (averaged over heads):")
print(attn_weights[0].detach().numpy().round(3))
```

                                                                                                                                                                                                                                                              $d_k = d_{\text{model}} / n_{\text{heads}}$El modelo se centra en diferentes tipos de relaciones.

## 交付成果(Envío)

本课产 出:
- `outputs/prompt-attention-explainer.md`: a través de la base de datos buscar clases de explicación de la atención

## 练习(Ejercicios)

1. 修改                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `scaled_dot_product_attention`, reciben la matriz de ocultamiento opcional, en softmax pre-será especificado la posición de establecer para negativo infinito (((ese es el modo de trabajo de la incubo del factor/descodificador)
2. Desde el punto de vista de la realización de múltiples actividades:`n_heads`块,分别计算注意力,拼接后通过最终权重矩阵 Wo 投影
3. Introducir dos oraciones de la misma longitud en el mismo Autoatención  ejemplos, comparar el modelo de atención  ¿Qué ocurre? ¿Qué no ocurre?

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 查询（Query，Q） | “问题向量” | 输入的学习投影，表示该词元正在寻找什么信息 |
| 键（Key，K） | “标签向量” | 表示该词元包含什么信息的学习投影，用于与查询匹配 |
| 值（Value，V） | “内容向量” | 携带实际信息的学习投影，依据注意力分数聚合 |
| 缩放点积注意力（Scaled dot-product attention） | “注意力公式” | $\mathop{\mathrm{softmax}}(QK^T / \sqrt{d_k}) V$；缩放防止高维下 softmax 饱和 |
| 自注意力（Self-attention） | “词元观察自己和其他词元” | Q、K、V 来自同一序列的注意力，让每个位置关注其他所有位置 |
| 注意力权重（Attention weights） | “关注程度” | 对缩放点积应用 softmax 得到的位置概率分布 |
| 多头注意力（Multi-head attention） | “并行注意力” | 以不同投影运行多个注意力函数，再拼接结果，形成更丰富的表示 |

## 延伸阅读(Lea más)

- [注意力就是你所需要的一切（Attention Is All You Need，Vaswani 等，2017）](https://arxiv.org/abs/1706.03762):原始 Transformer 论文
- [图解 Transformer（The Illustrated Transformer，Jay Alammar）](https://jalammar.github.io/illustrated-transformer/): completa estructura de la obra
- [带注释的 Transformer（The Annotated Transformer，Harvard NLP）](https://nlp.seas.harvard.edu/annotated-transformer/):Please explain of Performance PyTorch 
