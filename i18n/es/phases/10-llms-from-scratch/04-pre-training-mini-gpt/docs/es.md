# 预训迷你 GPT:124M 参数(Pre-entrenamiento de un Mini GPT (124M Parámetros))

> GPT-2 Small tiene 1.24 mil millones de parámetros, incluyendo 12 niveles de Transformer, 12 cabezas de atención y 768 dimensiones de inserción. Puedes usarlo en un GPU en un solo cuadro durante unas horas de entrenamiento desde cero. La mayoría de la gente nunca lo hace, sino con puntos de control de entrenamiento previo. Pero si no se ha entrenado personalmente, no entiendes realmente lo que sucede dentro del modelo en el que dependes.

**Type:** Build
**Languages:** Python (with numpy)
**Prerequisites:** 阶段 10，第 01-03 课（分词器、构建分词器、数据流水线）
**Time:** ~120 分钟

## 学习目标 (Objetivos de aprendizaje)

- Desde zero implementar la arquitectura completa GPT-2, conteniendo 124M 参数:词元嵌入、位置嵌入、Transformer 块和语言模型头
- Uso de palabras anteriores (en inglés) y de otras palabras (en inglés)
- 实现带温度采样 (temperatura de muestreo)及 top-k/top-p 过的自归 (auto-regresivismo)
- monitorear entrenamiento de la pérdida de curvatura, verificar el modelo ¿Acaso el aprendizaje de un lenguaje coherente

## 问题(El problema)

Sabes lo que es el Transformer, lo has visto en sus dibujos, puedes darte todo lo que necesitas, también puedes dibujar en una placa blanca un cuadro de múltiples cabezas de atención.

Esto no significa que entiendas lo que ocurrió cuando el modelo generó el texto.

采用权重绑定(Teaing Weight) de GPT-2 Small tiene 124,438,272 参数── cada参数 es determinado a través de un ciclo de entrenamiento:前向传播、计算损失、反向传播、更新权重──12 块 Transformer 块, cada bloque 12 个注意力头,768 维嵌入空间,50,257 个词元的词表── cada modelo genera una palabra, todos los 1.24 亿参数都会参与一条矩阵乘链,将词元 ID 序列转换成下一个词元的概率分布──

Si nunca ha construido a mano, lo que enfrenta es una caja negra. Puede modificar la API, puede modificarla, pero una vez que el modelo se presenta con una ilusión, una alucinación, repite su propio proceso o rechaza seguir las instrucciones, no tiene ninguna explicación de su causa.

Este curso es de la construcción de GPT-2 pequeño, no con PyTorch, sino con numpy.

## 概念(El concepto)

### GPT 架构(La arquitectura de GPT)

GPT es un modelo de lenguaje auto-regreso. Se trata de un conjunto de palabras que se componen en forma de un conjunto de bloques de decodificación.

Desde el ID de un valor hasta el siguiente:

1. 输入词元 ID,形状为 (grado de lote, secuencia de préstamo)
2. 查找词元嵌入(Token embedding), cada ID 映射为 768 维向量,形状为 (batch_size, seq_len, 768)。
3. 查找位置嵌入, cada posición (0, 1, 2, ...) 映射为 768 维向量,形状相同──
4. Se puede ver en el texto de la página web.
5. He pasado por 12 bloques de transformador.
6. 执行最终层归一化 (la normalización de las capas) ⋅
7. 线性投影至词表大小,形状为 (grado de lote, secuencia, vocab)
8. Utiliza Softmax  obtener la probabilidad

Es todo el modelo. No hay envoltura, no hay ciclo, sólo la inserción, la atención, la integración de la red y la capa, acumulado 12 veces.

```mermaid
graph TD
    A["词元 ID\n(batch, seq_len)"] --> B["词元嵌入\n(batch, seq_len, 768)"]
    A --> C["位置嵌入\n(batch, seq_len, 768)"]
    B --> D["相加"]
    C --> D
    D --> E["Transformer 块 1"]
    E --> F["Transformer 块 2"]
    F --> G["..."]
    G --> H["Transformer 块 12"]
    H --> I["层归一化"]
    I --> J["线性输出头\n(768 -> 50257)"]
    J --> K["Softmax\n下一词元概率"]

    style A fill:#1a1a2e,stroke:#e94560,color:#fff
    style B fill:#1a1a2e,stroke:#0f3460,color:#fff
    style C fill:#1a1a2e,stroke:#0f3460,color:#fff
    style D fill:#1a1a2e,stroke:#16213e,color:#fff
    style E fill:#1a1a2e,stroke:#e94560,color:#fff
    style F fill:#1a1a2e,stroke:#e94560,color:#fff
    style H fill:#1a1a2e,stroke:#e94560,color:#fff
    style I fill:#1a1a2e,stroke:#16213e,color:#fff
    style J fill:#1a1a2e,stroke:#0f3460,color:#fff
    style K fill:#1a1a2e,stroke:#51cf66,color:#fff
```

### El bloque de transformador

12 bloques siguen el mismo modelo, adoptando la prepuesta de regeneración pre-normalidad.

1. 层归一化 (LayerNorm)
2. 多头自注意力 (Múlti-Capa de la autoatención)
3. Restos de conexión), hacer entrada y vuelta
4. 层归一化 (LayerNorm)
5. Antes de la creación de la red de transmisión, la red de transmisión de datos (FFN) se utiliza para la transmisión de datos.
6. El resto de conexión, hacer la entrada y volver

El residuo de conexión es importante. Si no lo hay, la gradiencia de la propaganza de la espalda se desvanece cuando se alcanza el primer bloque; si lo tiene, la gradiencia puede pasar  saltar  camino desde la pérdida directamente fluye a cualquier nivel.

### Atención: El Mecanismo Corazón)

Hace tiempo que el nombre de la palabra se ha convertido en el nombre de la palabra.

Para cada palabra de posición, desde la entrada se calcula tres átomos:
- **查询（Query，Q）**¿Qué estoy buscando?
- **键（Key，K）**¿Qué es lo que contiene?
- **值（Value，V）**¿Qué información llevo consigo?

```
Q = input @ W_q    (768 -> 768)
K = input @ W_k    (768 -> 768)
V = input @ W_v    (768 -> 768)

attention_scores = Q @ K^T / sqrt(d_k)
attention_scores = mask(attention_scores)   # causal mask: -inf for future positions
attention_weights = softmax(attention_scores)
output = attention_weights @ V
```

因果掩码(Causal mask) hacer que GPT 具備自归性质──位置 5 Puede observar la posición 0-5, pero no puede observar la posición 6、7、8等未来位置, evitar que el modelo en el entrenamiento llegue a la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición de la posición

**多头注意力（Multi-head attention）**Se puede dividir en 12 cabezas, cada una de las cuales tiene 64 dimensiones. Cada una de ellas tiene un modelo de atención diferente: una cabeza puede rastrear el principal denominado consonancia, etc.

```mermaid
graph LR
    subgraph MultiHead["多头注意力（12 个头）"]
        direction TB
        I["输入（768）"] --> S1["拆为 12 个头"]
        S1 --> H1["头 1\n(64 维)"]
        S1 --> H2["头 2\n(64 维)"]
        S1 --> H3["..."]
        S1 --> H12["头 12\n(64 维)"]
        H1 --> C["拼接（768）"]
        H2 --> C
        H3 --> C
        H12 --> C
        C --> O["输出投影\n(768 -> 768)"]
    end

    subgraph SingleHead["每个头的计算"]
        direction TB
        Q["Q = X @ W_q"] --> A["scores = Q @ K^T / 8"]
        K["K = X @ W_k"] --> A
        A --> M["应用因果掩码"]
        M --> SM["Softmax"]
        SM --> MUL["weights @ V"]
        V["V = X @ W_v"] --> MUL
    end

    style I fill:#1a1a2e,stroke:#e94560,color:#fff
    style O fill:#1a1a2e,stroke:#e94560,color:#fff
    style Q fill:#1a1a2e,stroke:#0f3460,color:#fff
    style K fill:#1a1a2e,stroke:#0f3460,color:#fff
    style V fill:#1a1a2e,stroke:#0f3460,color:#fff
```

Además de$\sqrt{d_k}$, es decir$\sqrt{64} = 8$, es una operación reducida. Sin ella, el punto de concentración de alta densidad de los vectores se vuelve grande, y la suavidad se desplaza hacia la tendencia de la región de cero.

### 键值缓存:推理为何更快(KV Cache: Por qué la inferencia es rápida)

訓練時一次處理整序列,推理(Inferencia) 时每次生成一个词元──若不优化,生成第 $N$个词元                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          $N-1$个词元的注意, cada generar la complejidad de los términos es $O(N^2)$,长度 $N$La secuencia de la complejidad es$O(N^3)$¿Qué es eso?

键值缓存(Key-Value Cache,KV Cache) resuelto este problema.$N+1$个词元时, sólo necesita calcular el costo de cada palabra de la nueva palabra Q,并查找前所有词元缓存的 K、V、K、V 计算的每词元成本从 $O(N)$降至 $O(1)$ Atención por el número de personas$O(N)$, ya que todavía hay que centrarse en todas las posiciones anteriores, pero evitar la reproducción de la matriz multiplicada en la entrada.

GPT-2 tiene 12 niveles、12 cabezas,KV 缓存每词元保存 2 (K + V) x 12 capas x 12 cabezas x 64 dims = 18,432 个值。1024 词元序列使用 32位浮点数(32-bit Floating Point,FP32)时约占占75MB──具有 128层的Llama 3 405B,单序列 KV 缓存可超过10GB──这是长上下文推理受内存限制的原因──

### 预填充与解码:推理的两个阶段(Prefiles vs. Decodificación: Dos fases de inferencia)

Cuando se hace una pregunta, la pregunta se divide en dos fases diferentes.

**预填充（Prefill）**Y line de procesar toda la palabra de la palabra. Todos los términos están conocidos, por lo que el modelo puede calcular simultáneamente la atención de todas las posiciones.

**解码（Decode）**个别生成词元,每个新词元都依赖于此前所有词元. En esta etapa, el bloqueo de memoria es el peso del modelo de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de memoria de

Esta diferencia es importante para el sistema de producción. El volumen de carga de la memoria se incrementa con la GPU, el volumen de carga de la memoria se incrementa con la GPU, el volumen de carga se incrementa con la GPU, el volumen de carga se incrementa con la GPU, el volumen de carga se incrementa con la GPU, el volumen de carga se incrementa con la GPU, el volumen de carga se incrementa con la GPU, el volumen de carga se incrementa con la GPU, el volumen de carga se incrementa con la GPU, el volumen de carga se incrementa con la GPU, el volumen de carga se incrementa con la GPU, el volumen de carga se incrementa con la GPU, el volumen de carga se incrementa con la CPU, el volumen de carga se incrementa con la CPU, el volumen de carga se incrementa con la CPU, el volumen de carga se incrementa con la CPU, el volumen de carga se incrementa con la CPU, el volumen de carga se incrementa con la CPU, el volumen de carga se incrementa con el tiempo de carga se incrementa con el tiempo de carga.

```mermaid
graph LR
    subgraph Prefill["阶段 1：预填充"]
        direction TB
        P1["完整提示词\n（所有词元已知）"]
        P2["并行计算\n（计算受限）"]
        P3["建立 KV 缓存"]
        P1 --> P2 --> P3
    end

    subgraph Decode["阶段 2：解码"]
        direction TB
        D1["生成词元 N"]
        D2["读取 KV 缓存\n（内存受限）"]
        D3["追加到 KV 缓存"]
        D4["生成词元 N+1"]
        D1 --> D2 --> D3 --> D4
        D4 -.->|重复| D1
    end

    Prefill --> Decode

    style P1 fill:#1a1a2e,stroke:#51cf66,color:#fff
    style P2 fill:#1a1a2e,stroke:#51cf66,color:#fff
    style P3 fill:#1a1a2e,stroke:#51cf66,color:#fff
    style D1 fill:#1a1a2e,stroke:#e94560,color:#fff
    style D2 fill:#1a1a2e,stroke:#e94560,color:#fff
    style D3 fill:#1a1a2e,stroke:#e94560,color:#fff
    style D4 fill:#1a1a2e,stroke:#e94560,color:#fff
```

### 训练循环 (la trayectoria de entrenamiento)

La función de pérdida de un modelo es la distribución de probabilidades de un modelo de predicción entre un determinado valor [0, 1, 2, ..., N-1], un determinado valor [1, 2, 3, ..., N][6].

Un entrenamiento incluye:

1. **前向传播（Forward pass）**: hacer que el lote pase por todos los 12 bloques, obtener el valor lógico de cada posición (logits), es decir, el máximo de la cantidad de bloques.
2. **计算损失**El objetivo es la entrada hacia el traslado.
3. **反向传播（Backward pass）**Por medio de la inversa de la difusión de la información, todos los 124M de la gradiente de los parámetros se han calculado.
4. **优化器步骤（Optimizer step）**El cambio de peso de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la

La modulación de la tasa de aprendizaje es más importante de lo que se imagina. GPT-2 en los primeros 2.000 pasos de 0 预热到峰值学习率, luego disminuye en la línea de curvatura de los cuerpos.

### GPT-2 Pequeño de números (GPT-2 Pequeño: Los números)

| 组件 | 形状 | 参数量 |
|-----------|-------|------------|
| 词元嵌入 | (50257, 768) | 38,597,376 |
| 位置嵌入 | (1024, 768) | 786,432 |
| 每块注意力（$W_q, W_k, W_v, W_{\text{out}}$） | 4 x (768, 768) | 2,359,296 |
| 每块前馈网络（升维 + 降维） | (768, 3072) + (3072, 768) | 4,718,592 |
| 每块层归一化（2 次） | 2 x 768 x 2 | 3,072 |
| 最终层归一化 | 768 x 2 | 1,536 |
| **每块总计** | | **7,080,960** |
| **总计（12 个块）** | | **85,054,464 + 39,383,808 = 124,438,272** |

输出投影, es decir, la cabeza lógica, con palabras en la matriz de distribución de peso. Esto se llama gravedad ligada, puede reducirse 38M 参数, también puede mejorar el rendimiento, ya que obliga a los modelos de entrada y salida a usar el mismo espacio de expresión.

## 动手实现(Construirlo)

```figure
iso-machine {"machine":"mini-gpt"}
```

### 步骤 1:嵌入层(Pase 1: Incorporación de capa)

词元嵌入将 50,257 个可能词元 su respective映射为 768 维向量──位置嵌入加入词元在序列中处位置位置的信息,两者相加──

```python
import numpy as np

class Embedding:
    def __init__(self, vocab_size, embed_dim, max_seq_len):
        self.token_embed = np.random.randn(vocab_size, embed_dim) * 0.02
        self.pos_embed = np.random.randn(max_seq_len, embed_dim) * 0.02

    def forward(self, token_ids):
        seq_len = token_ids.shape[-1]
        tok_emb = self.token_embed[token_ids]
        pos_emb = self.pos_embed[:seq_len]
        return tok_emb + pos_emb
```

Primero, el primer paso hacia la difusión generará un extremo de valor, haciendo que el entrenamiento no esté estable; demasiado pequeño, casi como el resultado inicial de todas las entradas, el primer paso de las señales no es necesario.

### Paso 2: Autoatención con máscara causal)

Antes de lograr una sola atención, en el futuro, se debe concentrar en su posición y en la de antes.

```python
def attention(Q, K, V, mask=None):
    d_k = Q.shape[-1]
    scores = Q @ K.transpose(0, -1, -2 if Q.ndim == 4 else 1) / np.sqrt(d_k)
    if mask is not None:
        scores = scores + mask
    weights = np.exp(scores - scores.max(axis=-1, keepdims=True))
    weights = weights / weights.sum(axis=-1, keepdims=True)
    return weights @ V
```

softmax 实现在取指数前先减最大值,否则 exp(large_number) 会溢出为无穷──$c$, tiene .$\mathop{\mathrm{softmax}}(x - c) = \mathop{\mathrm{softmax}}(x)$¿Qué es eso?

### 步骤 3:多头注意力(Pase 3: Atención de múltiples cabezas)

Se puede ver el número de puntos de cálculo de los números de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la página de la de la página de la de la página de la página de la de la página de la página de la de la página de la de la de la de la página de la de la de la página de la página de la de la de la de la de

```python
class MultiHeadAttention:
    def __init__(self, embed_dim, num_heads):
        self.num_heads = num_heads
        self.head_dim = embed_dim // num_heads
        self.W_q = np.random.randn(embed_dim, embed_dim) * 0.02
        self.W_k = np.random.randn(embed_dim, embed_dim) * 0.02
        self.W_v = np.random.randn(embed_dim, embed_dim) * 0.02
        self.W_out = np.random.randn(embed_dim, embed_dim) * 0.02

    def forward(self, x, mask=None):
        batch, seq_len, d = x.shape
        Q = (x @ self.W_q).reshape(batch, seq_len, self.num_heads, self.head_dim).transpose(0, 2, 1, 3)
        K = (x @ self.W_k).reshape(batch, seq_len, self.num_heads, self.head_dim).transpose(0, 2, 1, 3)
        V = (x @ self.W_v).reshape(batch, seq_len, self.num_heads, self.head_dim).transpose(0, 2, 1, 3)

        scores = Q @ K.transpose(0, 1, 3, 2) / np.sqrt(self.head_dim)
        if mask is not None:
            scores = scores + mask
        weights = np.exp(scores - scores.max(axis=-1, keepdims=True))
        weights = weights / weights.sum(axis=-1, keepdims=True)
        attn_out = weights @ V

        attn_out = attn_out.transpose(0, 2, 1, 3).reshape(batch, seq_len, d)
        return attn_out @ self.W_out
```

重塑、转置、再重塑是多头注意力最困惑的部分──具体过程是:(batch, seq_len, 768) 张量变成 (batch, seq_len, 12, 64),再变成 (batch, 12, seq_len, 64)── así 12 个头各有自己的 (seq_len, 64) 矩阵来计算注意力──计算后反向操作:(batch, 12, seq_len, 64) 变成 (batch, seq_len, 12, 64),最后变成 (batch, seq_len, 768)──

### 步骤 4:bloqueo de transformador (Paseo 4:bloqueo de transformador)

完整Transformer 块包含: Layer归归归化、带残差的多头注意力、层归归化、带残差的前网络──

```python
class LayerNorm:
    def __init__(self, dim, eps=1e-5):
        self.gamma = np.ones(dim)
        self.beta = np.zeros(dim)
        self.eps = eps

    def forward(self, x):
        mean = x.mean(axis=-1, keepdims=True)
        var = x.var(axis=-1, keepdims=True)
        return self.gamma * (x - mean) / np.sqrt(var + self.eps) + self.beta


class FeedForward:
    def __init__(self, embed_dim, ff_dim):
        self.W1 = np.random.randn(embed_dim, ff_dim) * 0.02
        self.b1 = np.zeros(ff_dim)
        self.W2 = np.random.randn(ff_dim, embed_dim) * 0.02
        self.b2 = np.zeros(embed_dim)

    def forward(self, x):
        h = x @ self.W1 + self.b1
        h = np.maximum(0, h)  # GELU approximation: ReLU for simplicity
        return h @ self.W2 + self.b2


class TransformerBlock:
    def __init__(self, embed_dim, num_heads, ff_dim):
        self.ln1 = LayerNorm(embed_dim)
        self.attn = MultiHeadAttention(embed_dim, num_heads)
        self.ln2 = LayerNorm(embed_dim)
        self.ffn = FeedForward(embed_dim, ff_dim)

    def forward(self, x, mask=None):
        x = x + self.attn.forward(self.ln1.forward(x), mask)
        x = x + self.ffn.forward(self.ln2.forward(x))
        return x
```

Este modelo de contracción posterior a la expansión anterior, para cada posición proporciona una expresión interna más amplia. GPT-2 utiliza unidad lineal de alto diferencial (Gaussian Error Linear Unit, GELU) activada; aquí se simplifica la adopción de unidad lineal rectificada (Rectified Linear Unit, ReLU), que diferencia en la comprensión de la estructura.

### 步骤 5: modelo completo de GPT 模型(Pase 5: Modelo completo de GPT)

堆叠 12 个 变压器块,前面加入嵌入层,后面加入输出投影──

```python
class MiniGPT:
    def __init__(self, vocab_size=50257, embed_dim=768, num_heads=12,
                 num_layers=12, max_seq_len=1024, ff_dim=3072):
        self.embedding = Embedding(vocab_size, embed_dim, max_seq_len)
        self.blocks = [
            TransformerBlock(embed_dim, num_heads, ff_dim)
            for _ in range(num_layers)
        ]
        self.ln_f = LayerNorm(embed_dim)
        self.vocab_size = vocab_size
        self.embed_dim = embed_dim

    def forward(self, token_ids):
        seq_len = token_ids.shape[-1]
        mask = np.triu(np.full((seq_len, seq_len), -1e9), k=1)

        x = self.embedding.forward(token_ids)
        for block in self.blocks:
            x = block.forward(x, mask)
        x = self.ln_f.forward(x)

        logits = x @ self.embedding.token_embed.T
        return logits

    def count_parameters(self):
        total = 0
        total += self.embedding.token_embed.size
        total += self.embedding.pos_embed.size
        for block in self.blocks:
            total += block.attn.W_q.size + block.attn.W_k.size
            total += block.attn.W_v.size + block.attn.W_out.size
            total += block.ffn.W1.size + block.ffn.b1.size
            total += block.ffn.W2.size + block.ffn.b2.size
            total += block.ln1.gamma.size + block.ln1.beta.size
            total += block.ln2.gamma.size + block.ln2.beta.size
        total += self.ln_f.gamma.size + self.ln_f.beta.size
        return total
```

Nota de la autoridad:`logits = x @ self.embedding.token_embed.T`◊输出投影复用转置后的词元嵌入矩阵―― esto no sólo guarda los parámetros, sino que también significa que el modelo entera los términos de la comprensión, es decir, la inserción, y el pronóstico, es decir, la salida, cuando se utiliza el mismo espacio de la dimensión――

### 步骤 6: training loop (país de entrenamiento)

El entrenamiento real 124M 参数 necesita GPU y PyTorch── aquí el ciclo de entrenamiento utiliza un mecanismo de demostración de modelos pequeños y numpy puramente numpy── para hacer el cálculo, la adopción de 4 niveles、4 个头、128 维的微型模型──

```python
def cross_entropy_loss(logits, targets):
    batch, seq_len, vocab_size = logits.shape
    logits_flat = logits.reshape(-1, vocab_size)
    targets_flat = targets.reshape(-1)

    max_logits = logits_flat.max(axis=-1, keepdims=True)
    log_softmax = logits_flat - max_logits - np.log(
        np.exp(logits_flat - max_logits).sum(axis=-1, keepdims=True)
    )

    loss = -log_softmax[np.arange(len(targets_flat)), targets_flat].mean()
    return loss


def train_mini_gpt(text, vocab_size=256, embed_dim=128, num_heads=4,
                   num_layers=4, seq_len=64, num_steps=200, lr=3e-4):
    tokens = np.array(list(text.encode("utf-8")[:2048]))
    model = MiniGPT(
        vocab_size=vocab_size, embed_dim=embed_dim, num_heads=num_heads,
        num_layers=num_layers, max_seq_len=seq_len, ff_dim=embed_dim * 4
    )

    print(f"Model parameters: {model.count_parameters():,}")
    print(f"Training tokens: {len(tokens):,}")
    print(f"Config: {num_layers} layers, {num_heads} heads, {embed_dim} dims")
    print()

    for step in range(num_steps):
        start_idx = np.random.randint(0, max(1, len(tokens) - seq_len - 1))
        batch_tokens = tokens[start_idx:start_idx + seq_len + 1]

        input_ids = batch_tokens[:-1].reshape(1, -1)
        target_ids = batch_tokens[1:].reshape(1, -1)

        logits = model.forward(input_ids)
        loss = cross_entropy_loss(logits, target_ids)

        if step % 20 == 0:
            print(f"Step {step:4d} | Loss: {loss:.4f}")

    return model
```

损失初始值接近 ln(vocab_size) ―― para 256 词元的字节级词表,就是 ln(256) = 5.55。随机模型给每个词元分配相同概率──随着训练推进,模型学会预测常见模式,例如 "t" 后的 "th"、句号后的空格,损失便会下降──

El proceso de producción debe utilizarse en el proceso de producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción

### 步骤 7:文本生成(Pase 7: Generación de texto)

El modelo de uso de la formación posterior, de cada predicción una palabra, de la distribución de salida de la toma de cada predicción, también puede ser codiciado para elegir argmax.

```python
def generate(model, prompt_tokens, max_new_tokens=100, temperature=0.8):
    tokens = list(prompt_tokens)
    seq_len = model.embedding.pos_embed.shape[0]

    for _ in range(max_new_tokens):
        context = np.array(tokens[-seq_len:]).reshape(1, -1)
        logits = model.forward(context)
        next_logits = logits[0, -1, :]

        next_logits = next_logits / temperature
        probs = np.exp(next_logits - next_logits.max())
        probs = probs / probs.sum()

        next_token = np.random.choice(len(probs), p=probs)
        tokens.append(next_token)

    return tokens
```

温度(temperatura) control随机性── 1.0 使用原始分布,0.5 使分布更尖、输出更确定,模型更常选择最高分项;1.5 使分布更平坦、更随机,低概率词元机会更大── 0.0 表示贪心解码(Greedy decoding),始终选择概率最高的词元──

`tokens[-seq_len:]`窗口是必需的, pues el modelo tiene la máxima longitud de la siguiente, GPT-2 为 1024── una vez superada, debemos abandonar los primeros términos── esto es lo que todos dicen sobre la siguiente ventana.

```figure
sampling-decoder
```

## 实际应用(Use It)

### 完整训练与生成演示(Trabajo completo y demostración de generación)

```python
corpus = """The transformer architecture has revolutionized natural language processing.
Attention mechanisms allow the model to focus on relevant parts of the input.
Self-attention computes relationships between all pairs of positions in a sequence.
Multi-head attention splits the representation into multiple subspaces.
Each attention head can learn different types of relationships.
The feedforward network provides nonlinear transformations at each position.
Residual connections enable gradient flow through deep networks.
Layer normalization stabilizes training by normalizing activations.
Position embeddings give the model information about token ordering.
The causal mask ensures autoregressive generation during training.
Pre-training on large text corpora teaches the model general language understanding.
Fine-tuning adapts the pre-trained model to specific downstream tasks."""

model = train_mini_gpt(corpus, num_steps=200)

prompt = list("The transformer".encode("utf-8"))
output_tokens = generate(model, prompt, max_new_tokens=100, temperature=0.8)
generated_text = bytes(output_tokens).decode("utf-8", errors="replace")
print(f"\nGenerated: {generated_text}")
```

El pequeño lenguaje de texto se puede generar en un pequeño modelo, generando texto más que sólo puede calcular la parte de la secuencia. Se puede aprender de la formación de texto a algunos tipos de caracteres, pero no puede tener 40 GB de datos de entrenamiento y la estructura completa de 124M de parámetros GPT-2 que se generaliza. El objetivo no es la calidad de salida, sino que puede rastrear cada paso: inserción búsqueda, atención de cálculo, previo cambio, proyección lógica, máxima suave, valor de adopción.

## 交付成果(Envío)

本课产 出  `outputs/prompt-gpt-architecture-analyzer.md`, este consejo puede analizar cualquier GPT 风格模型的架构选择――输入模型卡 (Modelo de tarjeta) o de un informe técnico, que desciende la distribución de los parámetros、 el diseño de atención y la reducción de la decisión―.

## 练习(Ejercicios)

1. ¿Qué diferencia hay entre el modelo de 12 niveles, 12 títulos, y 24 niveles, 16 títulos, estadística de parámetros?

2. 实现 GELU 激活函数 $(\mathop{\mathrm{GELU}}(x) = x \cdot 0.5 \cdot (1 + \mathop{\mathrm{erf}}(x / \sqrt{2})))$, sustitución de la red anterior ∞ ReLU∞ separado entrenamiento 500 步, comparar pérdida final ∞

3. En la función de generación se incluye KV 缓存── primera primera de transmisión 张量, posterior palabra元复用──分别在有缓存、无缓存时生成200 词元,比实际耗时,测量加速比──

4. 实现 top-k 采样, sólo considerar la probabilidad máxima de k 个词元; así como top-p 采样,即核采样,核采样), considerar la probabilidad acumulada superior a p de la colección de mínimos词元── en temperatura 0.8 下比较 top-k=50与 top-p=0.95 的输出质量──

5. 构建训练损失曲线绘图器──训练1000步,绘画损失随步数变化的曲线──识别三个阶段:初速下降,学习常见字节;中期减慢,学习字节模式;最后平台期,在小语料上过拟合──不论训练128维模型还是GPT-4,曲线形状都相同──

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 自回归（Autoregressive） | “一次生成一个词” | 每个输出词元都以此前所有词元为条件，模型预测 P(token_n \| token_0, ..., token_{n-1}) |
| 因果掩码（Causal mask） | “看不到未来” | 上三角位置为负无穷的矩阵，防止训练时关注未来位置 |
| 多头注意力（Multi-head attention） | “多种注意力模式” | 将 Q、K、V 拆成并行头，例如 GPT-2 的 12 个 64 维头，各头学习不同关系类型 |
| 键值缓存（KV Cache） | “缓存提速” | 保存此前词元已计算的键和值张量，避免自回归生成中的重复计算 |
| 预填充（Prefill） | “处理提示词” | 第一推理阶段，并行处理全部提示词词元，受 GPU FLOPS 算力限制 |
| 解码（Decode） | “生成词元” | 第二推理阶段，逐个生成词元，受 GPU 内存带宽限制 |
| 权重绑定（Weight tying） | “共享嵌入” | 输入词元嵌入与输出投影头使用同一矩阵，在 GPT-2 中节省 38M 参数 |
| 残差连接（Residual connection） | “跳跃连接” | 将输入直接加到子层输出，x + sublayer(x)，使梯度能流经深层网络 |
| 层归一化（Layer normalization） | “归一化激活” | 沿特征维度归一化至均值 0、方差 1，并带可学习的缩放和偏置参数 |
| 交叉熵损失（Cross-entropy loss） | “预测错得有多厉害” | $-\log(\text{probability assigned to the correct next token})$，即正确下一词元概率的负对数，在所有位置上取平均，是标准大语言模型训练目标 |

## 延伸阅读(Lea más)

- [Radford 等，2019：《语言模型是无监督多任务学习器》（GPT-2）](https://cdn.openai.com/better-language-models/language_models_are_unsupervised_multitask_learners.pdf)-- 介绍 124M hasta 1.5B 参数系列的 GPT-2 论文
- [Vaswani 等，2017：《注意力就是你所需要的一切》](https://arxiv.org/abs/1706.03762)--  propuso el original Transformer 论文 de la concentración de puntos y la concentración de muchos puntos
- [Llama 3 技术报告](https://arxiv.org/abs/2407.21783)-- Meta  cómo utilizar 16K 张 GPU para ampliar la arquitectura GPT a 405B 参数
- [Pope 等，2022：《高效扩展 Transformer 推理》](https://arxiv.org/abs/2211.05102)-- para el preempleo, descalificación y KV  análisis de caché formalizado de los trabajos
