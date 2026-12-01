# Nota: Variaciones de atención (Variaciones de atención)

> 完整注意力像一圆, cada palabra ve todas las palabras,内存为此付费;;

**Type:** Build
**Languages:** Python, Rust
**Prerequisites:** 阶段 7 · 02（自注意力），阶段 7 · 03（多头注意力），阶段 7 · 12（KV 缓存 / Flash Attention）
**Time:** ~60 分钟

## 问题(El problema)

 plena atención en relación con el coste de memoria de la longitud de la secuencia $O(N^2)$, calcular el coste por$O(N^2)$◊128K 上下文的Llama 3 70B Cada capa tiene 160 mil millones de notas de atención, vuelve a multiplicarse por 80 ❖Flash Attention(第 12 课)$O(N^2)$激活内存, pero no cambia el costo de cálculo, cada palabra sigue preocupada por todas las demás palabras.

Tres tipos de variables que alteran la matriz de atención en sí misma:

1. **滑动窗口注意力（Sliding Window Attention，SWA）。**Cada palabra se centra únicamente en el dominio de vecinos fijos, y no en el conjunto de los primeros.$O(N \cdot W)$, entre ellos $W$Es una ventana. Se usa para Gemma 2/3 Mistral 7B
2. **稀疏/分块注意力（Sparse / block attention）。**Sólo para elegir.`(i, j)`Para el juego, el resto de fuerza es un peso de 0:
3. **差分注意力（Differential attention）。**Usar Q/K 投影计算两张注意力图,再相减―― eliminar el peso de la fusión de los primeros pocos términos de la palabra 注意力汇聚点──Microsoft's DIFF Transformer2024)──

Estos métodos pueden coexistir. En el modelo de 2026 años de vanguardia, el uso común es: mayoría de niveles SWA-1024, cada cinco niveles es el enfoque completo de la totalidad, minoría de diferencias en el proceso de limpieza.

## 概念(El concepto)

### 滑动窗口注意力(Attención a las ventanas deslizantes (SWA))

 posición $i$Las consultas sólo se centran en$[i - W, i]$(因果 SWA) o $[i - W/2, i + W/2]$(双向) ∼ ventana fuera de la palabra$-\infty$¿Qué es eso?

```
完整因果：             滑动窗口（W=4）：
位置 0-7               位置 0-7，W=4
    0 1 2 3 4 5 6 7        0 1 2 3 4 5 6 7
0 | x                0 |  x
1 | x x              1 |  x x
2 | x x x            2 |  x x x
3 | x x x x          3 |  x x x x
4 | x x x x x        4 |    x x x x
5 | x x x x x x      5 |      x x x x
6 | x x x x x x x    6 |        x x x x
7 | x x x x x x x x  7 |          x x x x
```

Cuando$N = 8192$¿Qué es esto?$W = 1024$时,分数矩阵期望有1024 × 8192 个非零行,缩减8倍──

**SWA 缩小 KV 缓存。**Cada nivel sólo tiene que mantenerse en el último.$W$个词元的 K、V──对于类 Gemma-3 配置(1024 窗口、128K 上下文),KV 缓存缩小 128 倍──

**质量代价。**纯SWA Transformer 难以处理长距离检索――解决办法是交错 SWA与完整注意力层――Gemma 3 用 5:1 的 SWA:全局比例――Mistral 7B 使用因果 SWA 堆叠,信息经重叠窗向前流动: cada capa será eficazmente sensible野扩展$W$, pasando por`L`层后可关注之前 `L × W`¿Qué es eso?

### 稀疏/分块注意力(Sparse / Bloqueo de atención)

预先选择   en el que se encuentra el`N × N`稀疏模式──三种典型形态:

- **局部与跨步（OpenAI 稀疏 Transformer）。**关注最后 $W$个词元, re关注更早部分每隔 `stride`个的词元,以 $O(N \cdot \sqrt{N})$计算同时捕捉局部与长距离关系──
- **Longformer / BigBird。**局部窗口、小组全局词元(如 `[CLS]`, se puede ver en la siguiente página con 2 veces más con la misma calidad.
- **原生稀疏注意力（Native Sparse Attention，DeepSeek，2025）。**El aprendizaje`(Q, K)`¿Qué bloques importantes, en el nivel nuclear saltaron por encima de los bloques, que se pueden hacer con FlashAttention?

稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意 稀疏注意力 稀疏注意 稀疏注意 稀疏注意 稀疏 稀疏 稀疏 稀疏 稀疏 稀疏 稀疏 稀疏 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀

### 差分注意力(Attención diferencial (Transformador DIFF, 2024))

Normal atención tiene  atención汇聚点(Attention Sink) problema:softmax 强制每行和为1, no quiere especialmente centrarse en cualquier palabra de contenido va a poner el peso sobre la primera o las primeras palabras, tomar este debe distribuirse a la capacidad del contenido real。

差分注意力 差分注意力 差分注意力 差分注意力 差分注意力 差分注意力 差分注意力 差分注意力 差分注意力 差分注意力 差分注意力 差分注意力 差分注意力 差分注意力 差分注意力 差分注意力 差分注意力 差分 差分 差分 差分 差分 差分 差分 差分 差分 差分 差分 差分 差分 差分 差分 差分 差分 差分 差分 差分 差分 差分 差分 差分 差分 差分 差分 差分 差分 差分 差分 差分 差分 差分 差分 差分 差分 差分 差分 差分 差分 差分 差分 差分 差分 差分 差分 差分 差分 差分 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 差 **两张**Nota: ¿Cómo se puede resolver esto?

```math
\begin{aligned}
A_1 &= \mathop{\mathrm{softmax}}(Q_1 K_1^T / \sqrt{d}) \\
A_2 &= \mathop{\mathrm{softmax}}(Q_2 K_2^T / \sqrt{d}) \\
\text{DiffAttn} &= (A_1 - \lambda \cdot A_2) V
\end{aligned}
```

Entre ellos $\lambda$Es posible aprender la cantidad de datos, normalmente 0.50.8──A1  capturar el peso del contenido real,A2  capturar el punto de concentración,A2  eliminar el punto de concentración, dará el peso a los elementos relacionados.

Microsoft 2024 Report: la confusión disminuye 510%, la misma duración de entrenamiento bajo válida sobre la siguiente duración 1.52 veces, el análisis de la aguja de pesca más preciso.

### 变体比较(Variante Comparación)

| 变体 | 计算量 | KV 缓存 | 相较完整注意力的质量 | 生产用途 |
|---------|---------|----------|-----------------|----------------|
| 完整注意力 | $O(N^2)$ | 每层 $O(N)$ | 基线 | 各模型默认层 |
| SWA（窗口 1024） | $O(N \cdot W)$ | 每层 $O(W)$ | 困惑度 -0.1，配合全局层效果好 | Gemma 2/3, Phi-3-Long |
| 局部与跨步稀疏 | $O(N \cdot \sqrt{N})$ | 混合 | 类似 SWA | OpenAI 稀疏 Transformer、Longformer |
| BigBird（局部、全局、随机） | 近似 $O(N)$ | 混合 | 2× 上下文时匹敌完整注意力 | 早期长上下文 BERT |
| 原生稀疏（DeepSeek-V3.2） | $O(N \cdot \text{active fraction})$ | $O(N)$ | 困惑度差距在 0.05 以内 | DeepSeek-V3.2，2025 |
| 差分 | $O(2 \cdot N^2)$ | $O(2N)$ | 困惑度 -5% 至 -10% | DIFF Transformer、2026 年早期模型 |

```figure
gqa-kv-sharing
```

## 动手实现(Construirlo)

参见 `code/main.py`O su versión Rust 移植 `code/main.rs`△运行 Rust 版本:`rustc --edition 2021 -O code/main.rs -o /tmp/lesson && /tmp/lesson` Realizar un comparador de ocultación de factores, mostrando la integralidad, la SWA, la localización y el paso a paso, la diferenciación de la atención en la secuencia de los juguetes.

### 第 1 步:完整因果掩码基线(Pase 1: máscara causal completa (línea de base))

```python
def causal_mask(n):
    return [[0.0 if j <= i else float("-inf") for j in range(n)] for i in range(n)]
```

Sección 07 课基线,下三角,对角线上权重为零──

### Paso 2: máscara causal de la ventana deslizante)

```python
def swa_mask(n, window):
    M = [[float("-inf")] * n for _ in range(n)]
    for i in range(n):
        lo = max(0, i - window + 1)
        for j in range(lo, i + 1):
            M[i][j] = 0.0
    return M
```

Sólo un parámetro.`window`¿Qué es eso?`window >= n`时恢复完整因果注意力;`window = 1`时每词元只关注自己──

### Paso 3: local + paso de máscara escasa)

```python
def strided_mask(n, window, stride):
    M = [[float("-inf")] * n for _ in range(n)]
    for i in range(n):
        lo = max(0, i - window + 1)
        for j in range(lo, i + 1):
            M[i][j] = 0.0
        for j in range(0, i + 1, stride):
            M[i][j] = 0.0
    return M
```

Franca seccional, más hacia adelante hasta que la secuencia se inicia cada separada `stride`La cantidad de niveles aumenta, y la sensación aumenta en función de los pasos.

### Se trata de un proceso de control de la información.

```python
def diff_attention(Q1, K1, Q2, K2, V, lam):
    A1 = softmax_causal(Q1 @ K1.T / sqrt_d)
    A2 = softmax_causal(Q2 @ K2.T / sqrt_d)
    return (A1 - lam * A2) @ V
```

双注意力计算, según el coeficiente mixto que se puede aprender en fase de reducción.

### 第 5 步:KV 缓存大小(Pase 5: Tamaños de caché de KV)

En el$N = 131072$时印各变体每层缓存――SWA y稀疏变体减少10100倍,差分则翻倍――要清楚自己支付的内存成本――

## 实际应用(Use It)

Modelo de producción de 2026:

```python
from transformers import AutoModelForCausalLM
# Gemma 3 mixes SWA (window=1024) and global layers at 5:1.
model = AutoModelForCausalLM.from_pretrained("google/gemma-3-27b-it")
# print(model.config.sliding_window, model.config.layer_types)
```

PyTorch 2.5+ de FlexAttention 接收掩码 función:

```python
from torch.nn.attention.flex_attention import flex_attention, create_block_mask

def swa_pattern(b, h, q_idx, kv_idx):
    return (q_idx - kv_idx < 1024) & (q_idx >= kv_idx)

mask = create_block_mask(swa_pattern, B=batch, H=heads, Q_LEN=n, KV_LEN=n)
out = flex_attention(q, k, v, block_mask=mask)
```

Se compone para auto-definición Triton 内核──常见模式速度距离 FlashAttention-3 不超过 10%,掩码函数则是Python可调用对象──

**各方案的选择时机：**

- **纯完整注意力：**En el caso de los niveles de la calidad de la investigación, el nivel de calidad es muy importante.
- **SWA 与全局混合：**长上下文(>32K), entrenamiento y recomendación de la limitación de memoria.
- **稀疏分块注意力：**Autodeterminado, de modo autodeterminado, para la búsqueda, de audio, etc.
- **差分注意力：**Atención: la contaminación provocada por la carga de daños, por ejemplo,

## 交付成果(Envío)

参见 `outputs/skill-attention-variant-picker.md` Esta habilidad se basa en la longitud del objetivo, la demanda y la formación, para seleccionar un nuevo modelo.

## 练习(Ejercicios)

1. **简单。**运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py` Prueba`window=4`El SWA pondrá todos los 4 últimos términos en el valor de la letra.`window=n`La atención a cada factor es igual a la de la causa completa.
2. **中等。**En la 7a clase se realiza en base a la práctica integral`window=1024`¿Cuánto tiempo de tiempo de trabajo, de tiempo de trabajo, de tiempo de trabajo, de tiempo de trabajo, de tiempo de trabajo, de tiempo de trabajo, de tiempo de trabajo, de tiempo de trabajo, de tiempo de trabajo, de tiempo de trabajo, de tiempo de trabajo, de tiempo de trabajo, de tiempo de trabajo, de tiempo de trabajo, de tiempo de trabajo, de tiempo de trabajo, de tiempo de trabajo, de tiempo de trabajo, de tiempo de trabajo, de tiempo de trabajo, de tiempo de trabajo, de tiempo de trabajo, de tiempo de trabajo, de tiempo de trabajo, de tiempo de trabajo, de tiempo de trabajo, de tiempo de trabajo, de tiempo de trabajo, de tiempo de trabajo, de tiempo de trabajo, de tiempo de trabajo, de tiempo de trabajo, de tiempo de trabajo, de tiempo de trabajo, de tiempo de trabajo, de tiempo de trabajo, de tiempo de trabajo, de tiempo de trabajo, de tiempo de trabajo, de tiempo de trabajo, de tiempo de trabajo, de trabajo, de tiempo de trabajo, de trabajo, de trabajo, de trabajo, de trabajo, de trabajo, de trabajo, de trabajo, de trabajo, de trabajo, de trabajo, de trabajo, de trabajo, de trabajo, de trabajo, de trabajo, de trabajo, de trabajo, de trabajo, de trabajo, de trabajo, de trabajo, de trabajo, etc.
3. **困难。**En el modelo de práctica integral se realiza Gemma-3 式 5:1 层混合, es decir, 5 niveles SWA、1 层全局── bajo el mismo parámetro, con la base de SWA pura y pura y completa en comparación con pérdida、memoria y calidad de generación──
4. **困难。**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $\lambda$En el proceso de búsqueda de datos, se puede medir la precisión de búsqueda en la base de datos de datos.

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 滑动窗口注意力（SWA） | “局部注意力” | 每查询关注最近 $W$ 个词元，KV 缓存缩为 $O(W)$。 |
| 有效感受野（Effective receptive field） | “模型能回看多远” | 窗口 $W$、$L$ 层的 SWA 堆叠最多覆盖 $L \times W$ 个词元。 |
| Longformer / BigBird | “局部、全局、随机” | 带少量始终参与注意力的全局词元的稀疏模式，是早期长上下文方案。 |
| 原生稀疏注意力（Native Sparse Attention） | “DeepSeek 的内核技巧” | 学习块级稀疏性，在内核层跳过零块并保持质量。 |
| 差分注意力（Differential attention） | “两张图，一张用来相减” | DIFF Transformer 从第一张图减去可学习 $\lambda$ 乘第二张图，消除注意力汇聚点。 |
| 注意力汇聚点（Attention sink） | “权重流到词元 0” | Softmax 归一化强制行和为 1，无信息查询将权重倒向位置 0。 |
| FlexAttention | “用 Python 写掩码” | PyTorch 2.5+ API，将任意掩码函数编译为 FlashAttention 式内核。 |
| 层类型混合（Layer type mix） | “SWA 与全局 5:1” | 堆叠中交错稀疏与完整注意力，以更低内存保持质量。 |

## 延伸阅读(Lea más)

- [Beltagy、Peters、Cohan（2020）：Longformer：长文档 Transformer（Longformer: The Long-Document Transformer）](https://arxiv.org/abs/2004.05150)El tema es el siguiente:
- [Zaheer 等（2020）：Big Bird：面向更长序列的 Transformer（Big Bird: Transformers for Longer Sequences）](https://arxiv.org/abs/2007.14062)La situación es muy diferente.
- [Child 等（2019）：用稀疏 Transformer 生成长序列（Generating Long Sequences with Sparse Transformers）](https://arxiv.org/abs/1904.10509)La situación de OpenAI se relaciona con el patrón de transición.
- [Gemma Team（2024）：Gemma 2：在实用规模改进开放语言模型（Gemma 2: Improving Open Language Models at a Practical Size）](https://arxiv.org/abs/2408.00118)¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡
- [Gemma Team（2025）：Gemma 3 技术报告（Gemma 3 technical report）](https://arxiv.org/abs/2503.19786)El programa de educación de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la
- [Ye 等（2024）：差分 Transformer（Differential Transformer）](https://arxiv.org/abs/2410.05258)El transformer de la DIFF
- [Yuan 等（2025）：原生稀疏注意力（Native Sparse Attention）](https://arxiv.org/abs/2502.11089)La investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la ciencia de la ciencia de la ciencia de la ciencia de la ciencia de los Estados Unidos de los Estados Unidos de la ciencia de los Estados Unidos de la ciencia de los Estados Unidos de la ciencia de los Estados Unidos de la ciencia de los Estados Unidos de la ciencia de los Estados Unidos de los Estados Unidos de América es la ciencia de los Estados Unidos de América es la ciencia de América.
- [PyTorch：FlexAttention 博客与文档](https://pytorch.org/blog/flexattention/)En la práctica, se puede utilizar la API de un modelo de ocultamiento.
