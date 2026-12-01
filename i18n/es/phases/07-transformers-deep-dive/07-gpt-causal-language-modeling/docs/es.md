# GPT:因果语言建模(GPT  Modelado de lenguaje causal)

> BERT 看两侧,GPT 只看过去──三角掩码是现代AI中影响最深远的一行代码──

**Type:** Build
**Languages:** Python, Rust
**Prerequisites:** 阶段 7 · 02（自注意力），阶段 7 · 05（完整 Transformer），阶段 7 · 06（BERT）
**Time:** ~75 分钟

## 问题(El problema)

语言模型回答一个问题:给定前 `t-1`个词元,第 `t`¿Cuál es la distribución de probabilidad de un palabra? En este señal, es decir, el modelo de entrenamiento de predicción de un palabra, se puede obtener un modelo de texto generado por un palabra o un texto o un texto o un texto o un texto o un texto o un texto o un texto o un texto o un texto o un texto o un texto o un texto o un texto o un texto o un texto o un texto o un texto o un texto o un texto o un texto o un texto o un texto o una palabra o una palabra o una palabra o una palabra o una palabra o una palabra o una palabra o una palabra o una palabra o una palabra o una palabra o una palabra o una palabra o una palabra o una palabra o una palabra o una palabra o una palabra o una palabra o una palabra o una palabra o una palabra o una palabra o una o dos o dos o dos o dos o dos o dos o dos o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o tres o

Para que la formación se realice de un lado a otro en toda la secuencia, la predicción de cada posición debe depender únicamente de la posición anterior.

Porque esto es lo que se ha hecho.`-inf`La matriz se incrementa a la concentración de la concentración. Después de la máxima, estas posiciones cambian a 0. Cada posición sólo puede centrarse en su propia posición y en la anterior.

GPT-1 (GPT-2) (GPT-2) (GPT-3) (GPT-4) (GPT-4) (GPT-2023) (GPT-5) (GPT-2025) (Claude、Llama、Qwen、Mistral、DeepSeek、Kimi), son todos con un solo ciclo central de transformación de datos. Diferencia en la calidad de datos, tamaño, estructura y mejoras posteriores, incluyendo supervisión de la mejora de la calidad, SFT) (GPT-3) (GPT-4) (GPT-5) (GPT-2023) (GPT-5) (GPT-2025) (Claude、Llama、Qwen、Mistral、DeepSeek、Kimi), Reforcement Learning from Human Feedback,RLHF) (Reforcement Learning from Human Feedback,RLHF) (Reforcement Learning from Human Feedback,RLHF) (Reforcement Learning from Human Feedback,RLHF) (Reforcement Learning from Human Feedback,RLHF) (Reforcement Learning from Human Feedback, RLHF) (Reforcement Learning from Human Feedback) (Reforcement Learning from Human Feedback, RLHF) (Reforcement Learning from Human Feedback) (Reforcement Learning from Human Feedback)) (Reforcement Learning from Human Feedback)) (Reforcement Learning from Human Feedback)) (Reforcement Learning from Human Feedback)) (Reforcement Learning from Human Feedback)) (Reforcement Learning from Human Feedback)) (Reforcement Learning from Human Feedback)) (Reforcement Learning from Human Feedback)) (Reforcement Learning from Human Feedback)) (Reforcement Learning from Human Feedback)) (Reforcement Learning) (Reforcement Learning) (Reforcement Learning from Human Feedback)) (Reforcement) (Reforcement) (reforcement Learning) (reforcement) (reforcement) (reforcement) (reforcement) (reforcement) (reforced)) (reforceding)) (reforceding)) (refor) (reforced)) (reforced)) (reforced)) (reforced)) (refor) (reforced)) (reforced)) (reforced)) (reforced

## 概念(El concepto)

![因果掩码形成三角注意力矩阵](../assets/causal-attention.svg)

### La máscara)

给定长度为 $N$de la serie, la construcción$N \times N$¿Qué es eso?

```math
M_{ij} = \begin{cases} 0 & \text{if } j \le i \\ -\infty & \text{if } j > i \end{cases}
```

En el máximo suave`M`Adición al número de atención inicial.$\exp(-\infty) = 0$, el peso de la posición cubierta es de cero.

实现成本: una vez `torch.tril()`调用──计算耗时:纳秒── sobre el impacto de todo el ámbito:无处不在──

### 三角形从何而来 ((De dónde viene el triángulo)

掩码 se suele hablar de como un complemento en la atención. 反向推导就不神秘: la atención es la tercera mejoría de la media anterior, mientras que el triángulo simplemente escribe el límite del ciclo de la media en una matriz.

**阶段 1：前缀平均。**Última secuencia de resúmenes:$i$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $0 \ldots i$La media de la información es:`out[i] = X[:i+1].mean(0)`△ El mismo cálculo se puede hacer una vez en la matriz multiplicada:

```python
import numpy as np

A = np.tril(np.ones((n, n)))
A = A / A.sum(axis=1, keepdims=True)
out = A @ X
```

$A$De la primera$i$ comportamiento $[1/(i+1), \ldots, 1/(i+1), 0, \ldots, 0]$◊ El cero en la esquina superior es la causalidad.

**阶段 2：学习权重。**均平均认为每个过去词元同样相关──用学习到的分数矩阵 `S`│ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │   │             `-inf`输入, porque `exp(-inf) = 0`¿Qué es esto ?

```python
def softmax(x, axis):
    e = np.exp(x - np.max(x, axis=axis, keepdims=True))
    return e / e.sum(axis=axis, keepdims=True)

S = S + np.triu(np.full((n, n), -np.inf), k=1)
A = softmax(S, axis=1)
out = A @ X
```

Los mismos triángulos, las mismas líneas, las mismas matrices, las mismas matrices multiplicadas.`-inf`掩码 no es un nuevo mecanismo, sólo se convertirá el elemento zero de la fase 1 en softmax 输入域。

**阶段 3：内容相关权重。**阶段 2 中,`S`En el entrenamiento después fijar: no importa el contenido de la palabra, la posición 7 a la posición 3 tienen el mismo peso.`S = Q @ K.T / sqrt(d_k)`◊ otras partes no cambian, mascudar ̊softmax ̊矩阵乘法完全相同──

Tres fases, una invariabilidad: abajo tres esquinas de la matriz multiplicada por la secuencia.

```figure
mask-derivation
```

### Y así lo hace.

Entrenamiento, para todo el mundo.`(N, d_model)`序列做一次前向传播,计算 N 个交叉损失(每位置一个),求和并反向传播──沿序列并行, por lo tanto GPT 训练能够扩展:一次 GPU 计算可处理单批 1M 个词元──

推理时逐词元生成──输入 `[t1, t2, t3]`¿ Qué ?`t4`, entrada`[t1, t2, t3, t4]`¿ Qué ?`t5`, entrada`[t1, t2, t3, t4, t5]`¿ Qué ?`t6`△ Key Value缓存(KV Cache,第 12 课) 保存 `t1…tn`El estado oculto, evitar cada paso de recalculación. Pero la idea de que la profundidad de la línea es igual a la longitud de salida, es el costo de su regreso, y también la razón por la cual el código se ha convertido en el problema de todos los grandes modelos lingüísticos.

### 损失:错位一个词元(La pérdida  cambio-a-uno)

给定词元                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         `[t1, t2, t3, t4]`¿Qué es esto ?

- 输入:`[t1, t2, t3]`
- 目标:`[t2, t3, t4]`

Para cada posición`i`计算 `-log P(target_i | inputs[:i+1])`, requiere y, es decir, obtener el cruce de toda la secuencia.

Cada modelo de Transformer que has escuchado está equipado con este entrenamiento de pérdida.

### 解码策略(Estrategias de decodificación)

Después de entrenar, la elección es más importante que lo que la gente imagina.

| 方法 | 作用 | 使用时机 |
|--------|--------------|-------------|
| 贪心（Greedy） | 每步取最大值位置 | 确定性任务、代码补全 |
| 温度（Temperature） | 逻辑值除以 T 后采样 | 创作任务；T 越高，多样性越强 |
| Top-k | 仅从概率最高的 k 个词元采样 | 去掉低概率尾部 |
| Top-p（核采样，Nucleus Sampling） | 从累计概率 ≥ p 的最小集合采样 | 2020 年后的默认方案，适应分布形状 |
| Min-p | 保留满足 `p > min_p * max_p` 的词元 | 2024 年后使用；比 top-p 更擅长排除长尾 |
| 推测解码（Speculative decoding） | 草稿模型提出 N 个词元，大模型验证 | 相同质量下延迟降低 2–3 倍 |

En el año 2026, la temperatura de combinación de 0.7 mín.p es el valor de la normalización del modelo de peso abierto.

### GPT 配方为何有效(Qué hizo que funcionara la "recepta de GPT")

1. **仅解码器。**无编码器开销, cada uno de los niveles de atención con FFN
2. **扩展。**124M → 1.5B → 175B → 万亿──Chinchilla 扩展定律(第 13 课) te diga cómo花计算预算──
3. **上下文学习（In-Context Learning）。**En aproximadamente 6B13B 时涌现, el modelo no necesita ninguna modificación, es posible seguir pocos ejemplos de ejemplos.
4. **RLHF。**基于 las preferencias humanas, será el modelo original de pre-entrenamiento en el que se convierta en asistente de charla.
5. **前置归一化、RoPE 与 SwiGLU。**让大规模训练保持稳定――

Desde el GPT-2, la estructura central no ha cambiado mucho.

```figure
causal-mask
```

## 动手实现(Construirlo)

### 第 1 步:因果掩码(Pase 1: la máscara causal)

参见 `code/main.py`, sólo necesita una línea:

```python
def causal_mask(n):
    return [[0.0 if j <= i else float("-inf") for j in range(n)] for i in range(n)]
```

En el softmax, antes de añadirlo a la concentración, ese es todo el mecanismo.

### 第 2 步:两层类 GPT 模型(Pase 2: un modelo GPT de 2 capas)

堆叠两个解码器模块(带掩码自注意力与FFN,没有交叉注意力)。添加词元嵌入、位置编码和反嵌入(Unembedding), el último con词元嵌入矩阵共享权重, es el estándar de GPT-2.

### Paso 3: Previsión de la próxima señal, de extremo a extremo)

En 20 palabras, para cada posición se genera un valor lógico. En el cálculo de los errores de un valor, se realiza un análisis de la rationalidad.

### Se trata de un proceso de selección de muestras.

实现贪心、温度、top-k、top-p、min-p──对固定提示词分别运行并比较输出──一个采样函数约10 行──

## 实际应用(Use It)

PyTorch 惯用写法 de 2026 años:

```python
from transformers import AutoModelForCausalLM, AutoTokenizer
model = AutoModelForCausalLM.from_pretrained("meta-llama/Llama-3.2-3B-Instruct")
tok = AutoTokenizer.from_pretrained("meta-llama/Llama-3.2-3B-Instruct")

prompt = "Attention is all you need because"
inputs = tok(prompt, return_tensors="pt")
out = model.generate(
    **inputs,
    max_new_tokens=64,
    temperature=0.7,
    top_p=0.9,
    do_sample=True,
)
print(tok.decode(out[0]))
```

 interno `generate()`执行前向传播,取最终位置逻辑值,采样下一词元并增加,然后重复──所有生产大语言模型推理技术(vLLM、TensorRT-LLM、llama.cpp、Ollama、MLX) todos lograron el mismo ciclo, y realizaron una gran cantidad de optimización: lote preemplode、连续批处理、KV 缓存分页、推测解码──

**GPT 与 BERT，各用一行解释：**GPT 预测 $P(x_t \mid x_{<t})$,BERT 预测 $P(x_{\text{masked}} \mid x_{\text{unmasked}})$                                                                                                                                                                                                                                                              

## 交付成果(Envío)

参见 `outputs/skill-sampling-tuner.md` Esta habilidad para la nueva generación de tareas selecciona los parámetros, y marca cuándo debe determinar la resolución de los mismos.

## 练习(Ejercicios)

1. **简单。**运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py`,verification softmax 后因果注意力矩阵为下三角──抽查第3 行, debe tener peso sólo en la línea 03 列──
2. **中等。**¿Cómo lograr la amplitud de búsqueda de 4 de los rayos? ¿Cómo lograr la amplitud de búsqueda de 4 de los rayos?
3. **困难。**实现推测解码: con un modelo de dos niveles de tipo pequeño, se genera un proyecto de estudio de seis niveles.

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 因果掩码（Causal mask） | “三角形” | 向注意力分数添加上三角 `-inf` 矩阵，使位置 `i` 只看到位置 `≤ i`。 |
| 下一词元预测（Next-token prediction） | “损失” | 每个位置上，模型分布相对于真实下一词元的交叉熵。 |
| 自回归（Autoregressive） | “每次生成一个” | 将输出反馈为输入；只有训练时并行，生成时不并行。 |
| 逻辑值（Logits） | “softmax 前的分数” | 语言模型头在 softmax 前的原始输出，采样基于这些值。 |
| 温度（Temperature） | “创造力旋钮” | 逻辑值除以 $T$；$T \to 0$ 为贪心，$T \to \infty$ 为均匀分布。 |
| Top-p | “核采样” | 将分布截断为概率和 $\ge p$ 的最小集合，再从剩余部分采样。 |
| Min-p | “比 top-p 更好” | 保留满足 `p ≥ min_p × max_p` 的词元；截断阈值随分布尖锐程度适应。 |
| 推测解码（Speculative decoding） | “草稿与验证” | 低成本模型提出 N 个词元，大模型并行验证。 |
| 教师强制（Teacher forcing） | “训练技巧” | 训练时输入真实的前一词元，而非模型预测，是序列到序列语言模型的标准做法。 |

## 延伸阅读(Lea más)

- [Radford 等（2018）：通过生成式预训练改进语言理解（Improving Language Understanding by Generative Pre-Training）](https://cdn.openai.com/research-covers/language-unsupervised/language_understanding_paper.pdf):GPT-1:
- [Radford 等（2019）：语言模型是无监督多任务学习者（Language Models are Unsupervised Multitask Learners）](https://cdn.openai.com/better-language-models/language_models_are_unsupervised_multitask_learners.pdf):GPT-2:
- [Brown 等（2020）：语言模型是少样本学习者（Language Models are Few-Shot Learners）](https://arxiv.org/abs/2005.14165):GPT-3 与上下文学习──
- [Leviathan、Kalman、Matias（2023）：通过推测解码实现 Transformer 快速推理（Fast Inference from Transformers via Speculative Decoding）](https://arxiv.org/abs/2211.17192)El tema es:
- [HuggingFace 的 `modeling_llama.py`](https://github.com/huggingface/transformers/blob/main/src/transformers/models/llama/modeling_llama.py)El código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de
