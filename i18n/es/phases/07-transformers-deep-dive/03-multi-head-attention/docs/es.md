# Más de una cabeza de atención

> Una atención en una vez aprender una relación, ocho en una relación, ocho en una relación.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 7 · 02（从零实现自注意力）
**Time:** ~75 分钟

## 问题(El problema)

单个自注意头计算一个注意矩阵―― esta矩阵 captura una relación, generalmente en la que se reduce más la pérdida de relaciones bajo el actual entrenamiento de señales―. Si el principal denominador de la relación                                                                                                                                                                                                                                      

La solución del artículo Vaswani de 2017 es:并行运行多个注意函数, cada función utiliza Q、K、V 投影,再拼接输出──每个头在维度为$d_{\text{model}} / n_{\text{heads}}$La cantidad de participantes en el trabajo en el espacio menor no cambia, la capacidad de expresión aumenta.

El debate se centra en el uso de muchas cabezas, así como en el hecho de que el valor y la clave sean de uso compartido, por ejemplo, la atención de preguntas grupadas, la atención de preguntas multitudinarias, la atención de preguntas multitudinarias, la atención de preguntas multitudinarias, la atención de preguntas multitudinarias, la atención latente multitudinaria, la atención latente multitudinaria, la atención latente multitudinaria, la atención latente multitudinaria, la atención latente, la atención latente, la atención latente, la atención latente, la atención latente, la atención latente, la atención latente, la atención latente, la atención latente, la atención latente, la atención latente, la atención latente, la atención latente, la atención latente, la atención latente, la atención latente, la atención latente, la atención latente, la atención latente, la atención latente, la atención latente, la atención latente, la atención latente, la atención latente, la atención latente, la atención latente, etc.

## 概念(El concepto)

![多头注意力的拆分、注意力计算与拼接](../assets/multi-head-attention.svg)

**拆分。**取形为 `(N, d_model)`de la `X`, proyección en forma media `(N, d_model)`de Q、K、V──重塑为 `(N, n_heads, d_head)`, entre ellos $d_{\text{head}} = d_{\text{model}} / n_{\text{heads}}$, re-transferido para`(n_heads, N, d_head)`¿Qué es eso?

**并行计算注意力。**En cada cabeza se ejecuta un reducido punto de concentración.`(N, d_head)` Estos temas se tratan en diferentes espacios, no se comunican entre sí durante el cálculo de la atención

**拼接并投影。**Se reorganizarán las cabezas.`(N, d_model)`, multiplicados por forma`(d_model, d_model)`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `W_o` Cada uno de ellos`W_o`混合──

**为什么有效。**Los estudios de investigación de 2019-2024 han descubierto diferentes roles: posicionamiento, atención, cabeza de un prefijo, copia de cabeza, nombre de cuerpo, así como la inclusión de cabezas de la enseñanza de la literatura (In-Context Learning).

**截至 2026 年的变体谱系：**

| 变体 | Q 头数 | K/V 头数 | 使用模型 |
|---------|---------|-----------|---------|
| 多头注意力（MHA） | N | N | GPT-2, BERT, T5 |
| 多查询注意力（MQA） | N | 1 | PaLM, Falcon |
| 分组查询注意力（GQA） | N | G（如 N/8） | Llama 2 70B, Llama 3+, Qwen 2+, Mistral |
| 多头潜在注意力（MLA） | N | 压缩为低秩 | DeepSeek-V2, V3 |

GQA es un programa moderno, ya que se reduce el valor de almacenamiento.$N/G$Más adelante, se comprimirá K/V a un espacio potencial, calculará el tiempo de proyección de nuevo, a cambio de un volumen de carga de puntos de trabajo para obtener más ahorros de memoria.

```figure
multihead-split
```

## 动手实现(Construirlo)

### Paso 1: separar las cabezas de la atención de una sola cabeza que ya tenemos)

取第 02 课的                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       `SelfAttention`, en el exterior envasado un par de despartir /拼接操作──NumPy 实现见 `code/main.py`; lóg辑如下:

```python
def split_heads(X, n_heads):
    n, d = X.shape
    d_head = d // n_heads
    return X.reshape(n, n_heads, d_head).transpose(1, 0, 2)  # (heads, n, d_head)

def combine_heads(H):
    h, n, d_head = H.shape
    return H.transpose(1, 0, 2).reshape(n, h * d_head)
```

Una vez se vuelve a hacer, una vez se vuelve a hacer, no hay ciclo.`nn.MultiheadAttention`En el interior es así.

### Paso 2: ejecutar escalado punto-producto atención por cabeza)

Cada uno de ellos obtiene su propio Q 、K 、V 切片── atención a convertirse en la matriz de masa multiplicada:

```python
def mha_forward(X, W_q, W_k, W_v, W_o, n_heads):
    Q = X @ W_q
    K = X @ W_k
    V = X @ W_v
    Qh = split_heads(Q, n_heads)         # (heads, n, d_head)
    Kh = split_heads(K, n_heads)
    Vh = split_heads(V, n_heads)
    scores = Qh @ Kh.transpose(0, 2, 1) / np.sqrt(Qh.shape[-1])
    weights = softmax(scores, axis=-1)
    out = weights @ Vh                    # (heads, n, d_head)
    concat = combine_heads(out)
    return concat @ W_o, weights
```

En el hardware real,`Qh @ Kh.transpose(...)`Es una vez.`bmm`◊GPU 看到的是形状为 `(heads, N, d_head) × (heads, d_head, N) -> (heads, N, N)`La cantidad de productos en el mercado de la Unión Europea se incrementa en un volumen de productos en el mercado de la Unión Europea.

### Paso 3: Variación de atención de preguntas agrupadas)

Sólo cambia la clave y el valor de la proyección.`n_heads`¿Qué es eso?`n_kv_heads < n_heads`组,再重复以匹配:

```python
def gqa_project(X, W, n_kv_heads, n_heads):
    kv = split_heads(X @ W, n_kv_heads)       # (kv_heads, n, d_head)
    repeat = n_heads // n_kv_heads
    return np.repeat(kv, repeat, axis=0)      # (n_heads, n, d_head)
```

推理时, esto puede ahorrarse la memoria, porque KV 缓存 sólo se guarda `n_kv_heads`份,而非 `n_heads`份──Llama 3 70B Utiliza 64 cabezas de consulta y 8 cabezas de KV, cuantificación reducida 8 veces──

### 第 4 步:探测各头学到的内容(Pase 4: sondear lo que cada cabeza aprendió)

Para una breve frase, imprime cada uno de ellos.`(N, N)`La estructura de la mente se puede ver en el espacio, pero la estructura de la mente se puede ver en el espacio.

## 实际应用(Use It)

PyTorch 中的一行版本:

```python
import torch.nn as nn

mha = nn.MultiheadAttention(embed_dim=512, num_heads=8, batch_first=True)
```

GQA de PyTorch 2.5+

```python
from torch.nn.functional import scaled_dot_product_attention

# scaled_dot_product_attention auto-dispatches Flash Attention on CUDA.
# For GQA, pass Q of shape (B, n_heads, N, d_head) and K,V of shape
# (B, n_kv_heads, N, d_head). PyTorch handles the repeat.
out = scaled_dot_product_attention(q, k, v, is_causal=True, enable_gqa=True)
```

**用多少个头？**Reglas de experiencia de producción modelo 2026:

| 模型规模 | d_model | n_heads | d_head |
|------------|---------|---------|--------|
| 小型（~125M） | 768 | 12 | 64 |
| 基础型（~350M） | 1024 | 16 | 64 |
| 大型（~1B） | 2048 | 16 | 128 |
| 前沿型（~70B） | 8192 | 64 | 128 |

`d_head` Almost always 64 or 128, it measures a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a a$\sqrt{d_{\text{head}}}$El impacto de la investigación en el sector de la salud y la salud de los niños y niñas en el mundo del trabajo, más de 256, por lo que se pierde la ventaja de muchos pequeños especialistas.

## 交付成果(Envío)

参见 `outputs/skill-mha-configurator.md` Esta habilidad se basa en el presupuesto de parámetros, la longitud de la secuencia y el objetivo de implementación, para el nuevo Transformer                                                                                                                                                                                                                                              

## 练习(Ejercicios)

1. **简单。**取 `code/main.py`Medio de MHA, fijo `d_model=64`,将 `n_heads`¿Desde 1 hasta 16? ¿Descrebir un modelo de un solo nivel en la tarea de copia de la composición? ¿Más cabezas mejorarán el efecto? ¿Entra en la plataforma o traerá daños?
2. **中等。**实现 MQA(todos los puntos de consulta comparten un KV 头) ;; mide la cantidad de componentes en comparación con el MHA completo 减少多少,并计算 N=2048 时推理 KV 缓存缩小多少;;
3. **困难。**实现微型多头潜在注意力:将 K、V 压缩为为为`r`La diferencia entre la cantidad de variaciones, la capacidad de almacenamiento y la capacidad de cálculo, la capacidad de cálculo y la capacidad de cálculo, la capacidad de cálculo y la capacidad de cálculo, la capacidad de cálculo y la capacidad de cálculo, la capacidad de cálculo y la capacidad de cálculo, la capacidad de cálculo y la capacidad de cálculo, la capacidad de cálculo y la capacidad de cálculo, la capacidad de cálculo y la capacidad de cálculo, la capacidad de cálculo y la capacidad de cálculo, la capacidad de cálculo y la capacidad de cálculo, la capacidad de cálculo y la capacidad de cálculo, la capacidad de cálculo y la capacidad de cálculo, la capacidad de cálculo y la capacidad de cálculo, la capacidad de cálculo y la capacidad de cálculo, la capacidad de cálculo y la capacidad de cálculo, la capacidad de cálculo y la capacidad de cálculo, la capacidad de cálculo y la capacidad de cálculo, la capacidad de cálculo y la capacidad de cálculo, la capacidad de cálculo y la capacidad de cálculo, la capacidad de cálculo y la capacidad de cálculo, la capacidad de cálculo y la capacidad de cálculo, la capacidad de cálculo y la capacidad de cálculo, la capacidad de cálculo y la capacidad de cálculo, la capacidad de cálculo y la capacidad de cálculo, la capacidad de cálculo y la capacidad de cálculo, la capacidad de cálculo y la capacidad de cálculo, la capacidad de cálculo y la capacidad de cálculo, la capacidad de cálculo y la capacidad de cálculo, la capacidad de cálculo y la capacidad de cálculo, la capacidad de cálculo, la capacidad de cálculo y la capacidad de cálculo, la capacidad de cálculo y la capacidad de cálculo, la capacidad de cálculo, la capacidad de cálculo y la capacidad de cálculo, la capacidad de cálculo, la capacidad de cálculo, la capacidad de cálculo, la capacidad de cálculo y la capacidad de cálculo, la capacidad de cálculo, la capacidad de cálculo, la capacidad de cálculo, la capacidad de cálculo, la capacidad de cálculo, de cálculo, de cálculo, de cálculo, de cálculo, de cálculo, de cálculo, de cálculo, de cálculo, de cálculo, de cálculo, de cálculo, de cálculo, de cálculo, de cálculo, de cálculo, de cálculo, de cálculo, de cálculo, de cálculo, de cálculo, de cálculo de cálculo, de cálculo, de cálculo, de cálculo, de cálculo de cálculo, de cálculo de cálculo, de cálculo de cálculo de cálculo, de cálculo de cálculo, de cálculo de cálculo de cálculo de cálculo, de cálculo de cálculo de cálculo de cálculo, de cálculo de cálculo de cálculo`r`¿Cuánto para hacer que la memoria de caché sea inferior a 1/8 de la MHA completa?

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 头（Head） | “单个注意力回路” | 维度为 $d_{\text{head}} = d_{\text{model}} / n_{\text{heads}}$ 的一组 Q/K/V 投影，拥有独立注意力矩阵。 |
| d_head | “头维度” | 每头隐藏宽度；生产环境中几乎总是 64 或 128。 |
| 拆分/合并（Split / combine） | “重塑技巧” | 注意力前后的 `(N, d_model) ↔ (n_heads, N, d_head)` 重塑与转置。 |
| W_o | “输出投影” | 拼接各头后应用的 `(d_model, d_model)` 矩阵，各头在此混合。 |
| 多查询注意力（MQA） | “一个 KV 头” | 单个共享 K/V 投影，KV 缓存最小，但有一定质量损失。 |
| 分组查询注意力（GQA） | “Llama 2 以来的默认方案” | 使用 `n_kv_heads < n_heads`，通过重复来匹配 Q。 |
| 多头潜在注意力（MLA） | “DeepSeek 的技巧” | K、V 压缩为低秩潜变量，在计算注意力时解压。 |
| 归纳头（Induction head） | “上下文学习背后的回路” | 检测先前出现的内容并复制其后续内容的一对头。 |

## 延伸阅读(Lea más)

- [Vaswani 等（2017）：注意力就是你所需要的一切（Attention Is All You Need）§3.2.2](https://arxiv.org/abs/1706.03762)El principio de la normalidad es:
- [Shazeer（2019）：快速 Transformer 解码：一个写入头就够了（Fast Transformer Decoding: One Write-Head is All You Need）](https://arxiv.org/abs/1911.02150):MQA 论文。
- [Ainslie 等（2023）：GQA：从多头检查点训练广义多查询 Transformer 模型（GQA: Training Generalized Multi-Query Transformer Models from Multi-Head Checkpoints）](https://arxiv.org/abs/2305.13245): entrenamiento después ¿cómo convertir MHA                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     
- [DeepSeek-AI（2024）：DeepSeek-V2 技术报告（DeepSeek-V2 Technical Report）](https://arxiv.org/abs/2405.04434)El MLA, así como su caché de archivos, es superior al MHA/GQA.
- [Olsson 等（2022）：上下文学习与归纳头（In-context Learning and Induction Heads）](https://transformer-circuits.pub/2022/in-context-learning-and-induction-heads/index.html)Desde el punto de vista del mecanismo, observar la atención sobre lo que realmente ha hecho.
