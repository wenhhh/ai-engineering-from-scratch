# Transformer 之前的文本生成:N 元语法语言模型(Generación de texto antes de los transformadores  N-gram Language Models)

> Una palabra hacer que el modelo sea inesperado, explicar que el modelo no es lo suficientemente bueno.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 01（文本处理 Text Processing）、阶段 2 · 14（朴素贝叶斯 Naive Bayes）
**Time:** 约 45 分钟

## 问题(El problema)

En el transformer, RNN y palabras que se han introducido, el lenguaje modelo pasa por el cálculo de un lenguaje que se ha introducido en el lenguaje.`n-1`个词后面的频率来预测 下一个词――统计发现,the cat → sat 出现 47 次,the cat → 跳 出现 12 次,the cat → frigerator 出现 0 次──归结后便得到概率分布──

Este es el modelo de lenguaje N 元语法 (N-gram Language Model) ⋅ Desde 1980 hasta 2015, apoyó todos los identificadores de idiomas ⋅ composición y sistemas de traducción basados en el lenguaje corto ⋅ en el extremo de la necesidad de un bajo costo de la construcción de idiomas, que todavía se utiliza ⋅

El problema interesante es cómo tratar el N 元语法. El modelo primitivo de cálculo distribuye la probabilidad de cero a cualquier secuencia no vista, lo que causa consecuencias catastróficas: las oraciones son largas, casi todas las oraciones contienen al menos una secuencia no vista.

## 概念(El concepto)

![N 元语法模型：计数、平滑、生成](../assets/ngram.svg)

### 预测游戏(El juego de predicción)

Antes de que aparecieran estos mecanismos, un experimento ya definió lo que es un modelo de lenguaje.

Guess times are not irrelevant details──las son un código de texto sin pérdida: entregue la secuencia de números a otro con el mismo tipo de cálculo, y el otro puede reconstruir cada letra, porque en cada posición todos saben con certeza la orden de cálculo──puede usar menos símbolos para recodificar mensajes, cada símbolo lleva menos información, por lo que la estadística de números de cálculo da límites superiores al inglés.

Shannon realizó este experimento en 1951, obteniendo un valor numérico que todavía afecta a este campo.`log2(27) ≈ 4.75`En inglés, aproximadamente cuatro cuartas partes de la selección se limitan por la siguiente. Antes de que cualquier modelo tuviera la capacidad de aprender la estructura del lenguaje, esta estructura ya se había medido.

Cada modelo de idioma posterior es el jugador del juego, cada valor de evaluación en esta clase es el resultado del juego:

- **交叉熵损失（Cross-Entropy Loss）**Es el modelo codificador de cada símbolo el número de bits medios necesarios.
- **困惑度（Perplexity）**Sí `2^bits`(o `e^nats`), muestra que el modelo termina con la conjetura y sigue enfrentándose a los factores de la conjetura.
- **上下文长度就是玩家的记忆。**El modelo de memoria de tres idiomas de la lengua de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idiomas de los idi

Nota de unidad: este juego por letras en bit`log2`) cuota, y abajo de N 元语法公式按词级词元以奈特(Nats,自然对数) cuota.`e^H`Es como en el cálculo de bits.`2^H`, dos puntos de vista son la misma medida, sólo unidades diferentes.

```figure
prediction-game
```

**N 元语法概率（N-gram Probability）：**`P(w_i | w_{i-n+1}, ..., w_{i-1})`❖ Fija`n`, normalmente 3 , 4 , 4 , según el cálculo:

```math
P(w \mid \text{context}) = \frac{\mathop{\mathrm{count}}(\text{context}, w)}{\mathop{\mathrm{count}}(\text{context})}
```

**零计数问题（Zero-Count Problem）。**Un estudio de 2007 sobre la biblioteca de lenguaje de Brown encontró que, incluso usando un modelo de lenguaje de cuatro idiomas, el 30% de los cuatro idiomas de cuatro idiomas que se han dejado fuera de los datos no aparecen en el entrenamiento.

**按复杂程度递增的平滑方法（Smoothing）：**

1. **拉普拉斯平滑（Laplace，加一）。**Demos a cada cuenta más 1― sencillo, pero el efecto de los eventos raros es muy malo―
2. **Good-Turing。**De acuerdo con la frecuencia de la frecuencia, redistribuir la calidad de la probabilidad de los eventos de alta frecuencia a los eventos no vistos.
3. **插值（Interpolation）。**Utilizable con el valor de cálculo de la base de datos.
4. **回退（Backoff）。**Si N 元语法计数为零,就退回 (N-1) 元语法──Katz 回退会对此进行归归化──
5. **绝对折扣（Absolute Discounting）。**De todos los contactos deducción de descuentos fijos`D`, reafirmar la probabilidad de la liberación de la calidad de los eventos no vistos.
6. **Kneser-Ney。**绝对折扣,加上对低阶模型的巧妙选择:使用*续接概率(Continuation Probability)*, es decir, una palabra aparece en muchas clases de la siguiente, en lugar de la frecuencia original―

Kneser-Ney's洞见很深刻──San Francisco是常见的二元语法──单词 Francisco 主要出现了San 之后──朴素绝对折扣会给Francisco 很高的概率,因为其计数很高──Kneser-Ney notó Francisco只出现了上下文中,因此降低了续续概率──结果是:

**评估：困惑度（Perplexity）。**En los ensayos de ensayos de abandono, el cálculo de la media negativa de cada palabra a un número similar, el índice de recolección, el índice de recolección, el índice de recolección, el índice de recolección, el índice de recolección, el índice de recolección, el índice de recolección, el índice de recolección, el índice de recolección, el índice de recolección, el índice de recolección, el índice de recolección, el índice de recolección, el índice de recolección, el índice de recolección, el índice de recolección, el índice de recolección, el índice de recolección, el índice de recolección, el índice de recolección, el índice de recolección, el índice de recolección, el índice de recolección, el índice de recolección, el índice de recolección, el índice de recolección, el índice de recolección, el índice de recolección, el índice de recolección, el índice de recolección, el índice de recolección, el índice de recolección, el índice de recolección, el índice de recolección, el índice de recolección, el índice de recolección, el índice de recolección, el índice de recolección, el índice de recolección, el índice de recolección, el índice de recolección, el índice de recolección, el índice de recolección, el índice de recolección, el índice de recolección, el índice de recolección, el índice de recolección, el índice de recolección, el índice de recolección, el índice de recolección, el cual es el índice de recolección, el índice de recolección, el cual es el índice de recole, el cual es el índice de la cual es el índice de recolección de 100 de la cual es el índice de recole, el índice de recole, el índice de recole, el cual es el cual es el índice de la cual

```math
\text{perplexity} = \exp\left(-\frac{1}{N} \sum_i \log P(w_i \mid \text{context}_i)\right)
```

```figure
ngram-backoff
```

## 动手实现(Construirlo)

### 步骤 1: 三元语法计数(Trigrama Cuentas)

```python
from collections import Counter, defaultdict


def train_ngram(corpus_tokens, n=3):
    ngrams = Counter()
    contexts = Counter()
    for sentence in corpus_tokens:
        padded = ["<s>"] * (n - 1) + sentence + ["</s>"]
        for i in range(len(padded) - n + 1):
            ctx = tuple(padded[i:i + n - 1])
            word = padded[i + n - 1]
            ngrams[ctx + (word,)] += 1
            contexts[ctx] += 1
    return ngrams, contexts


def raw_probability(ngrams, contexts, context, word):
    ctx = tuple(context)
    if contexts.get(ctx, 0) == 0:
        return 0.0
    return ngrams.get(ctx + (word,), 0) / contexts[ctx]
```

输入是分词后的句子列表,输出是 N 元语法计数和上下文计数──`<s>`Y `</s>`Es el límite de la frase.

### Paso 2: Limpiar el lugar

```python
def laplace_probability(ngrams, contexts, vocab_size, context, word):
    ctx = tuple(context)
    numerator = ngrams.get(ctx + (word,), 0) + 1
    denominator = contexts.get(ctx, 0) + vocab_size
    return numerator / denominator
```

Damos a cada cuenta más 1. Aunque se logre la tasación, pero se distribuye a la probabilidad de los eventos no vistos la calidad demasiado grande, también dañará los eventos conocidos pero raros.

### 步骤 3:Kneser-Ney(二元语法、插值形式)

```python
def kneser_ney_bigram_model(corpus_tokens, discount=0.75):
    unigrams = Counter()
    bigrams = Counter()
    unigram_contexts = defaultdict(set)

    for sentence in corpus_tokens:
        padded = ["<s>"] + sentence + ["</s>"]
        for i, w in enumerate(padded):
            unigrams[w] += 1
            if i > 0:
                prev = padded[i - 1]
                bigrams[(prev, w)] += 1
                unigram_contexts[w].add(prev)

    total_unique_bigrams = sum(len(ctx_set) for ctx_set in unigram_contexts.values())
    continuation_prob = {
        w: len(ctx_set) / total_unique_bigrams for w, ctx_set in unigram_contexts.items()
    }

    context_totals = Counter()
    for (prev, w), count in bigrams.items():
        context_totals[prev] += count

    unique_follow = defaultdict(set)
    for (prev, w) in bigrams:
        unique_follow[prev].add(w)

    def prob(prev, w):
        count = bigrams.get((prev, w), 0)
        denom = context_totals.get(prev, 0)
        if denom == 0:
            return continuation_prob.get(w, 1e-9)
        first_term = max(count - discount, 0) / denom
        lambda_prev = discount * len(unique_follow[prev]) / denom
        return first_term + lambda_prev * continuation_prob.get(w, 1e-9)

    return prob
```

Hay tres partes que componen esto.`continuation_prob`捕获这个词出现在多少种不同上下文中, es la innovación de Kneser-Ney.`lambda_prev`Es la calidad de la probabilidad de la liberación de descuento, utilizada para aumentar el derecho de devolución.

### Paso 4: a través de la toma de ejemplos

```python
import random


def generate(prob_fn, vocab, prefix, max_len=30, seed=0):
    rng = random.Random(seed)
    tokens = list(prefix)
    for _ in range(max_len):
        candidates = [(w, prob_fn(tokens[-1], w)) for w in vocab]
        total = sum(p for _, p in candidates)
        r = rng.random() * total
        acc = 0.0
        for w, p in candidates:
            acc += p
            if r <= acc:
                tokens.append(w)
                break
        if tokens[-1] == "</s>":
            break
    return tokens
```

根据概率比例采样,不同种子总会得到不同输出──为了获得类似束搜索(Beam Search) 的输出,可以每步选择 argmax(贪心),再加入一个小的随机调节参数,即温度(温度)──

### 步骤 5:困惑度 (perplejidad)

```python
import math


def perplexity(prob_fn, sentences):
    total_log_prob = 0.0
    total_tokens = 0
    for sentence in sentences:
        padded = ["<s>"] + sentence + ["</s>"]
        for i in range(1, len(padded)):
            p = prob_fn(padded[i - 1], padded[i])
            total_log_prob += math.log(max(p, 1e-12))
            total_tokens += 1
    return math.exp(-total_log_prob / total_tokens)
```

越低越好── en la biblioteca de lenguaje de Brown, la confusión de los modelos de cuatro idiomas KN es de aproximadamente 140−40 años.

## 实际应用(Use It)

- **经典 NLP 教学。**Es el camino más claro para entender la situación de la confusión.
- **KenLM。**Clasificación de producción N 元语法库, en重视低延迟的语音和机器翻译系统中充当重评分器 (Rescorer) ⋅
- **端侧自动补全（On-Device Autocomplete）。**Modelo de tres idiomas en el teclado, hasta ahora.
- **基线（Baselines）。**Antes de que el modelo de lenguaje neural se desempeñe bien, siempre hay que calcular primero la confusión del modelo de lenguaje de N 元语法. Si el Transformer no es mucho mejor que el KN, se explica el problema.

## 交付成果(Envío)

保存为                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `outputs/prompt-lm-baseline.md`¿Qué es esto ?

```markdown
---
name: lm-baseline
description: 在训练神经语言模型之前，构建可复现的 N 元语法语言模型基线。
phase: 5
lesson: 16
---

给定语料库和目标用途（预测下一个词、重评分、困惑度基线），输出：

1. N 元语法阶数（N-gram Order）。普通英语使用三元语法，语料库很大时使用四元语法，语音重评分使用五元语法。
2. 平滑（Smoothing）。默认使用改进 Kneser-Ney；拉普拉斯平滑仅用于教学。
3. 库（Library）。生产环境使用 `kenlm`，教学使用 `nltk.lm`，只有为了学习才自己实现。
4. 评估（Evaluation）。报告留出集困惑度，训练集与测试集保持一致的分词方式。

拒绝报告所比较系统使用不同分词方式计算出的困惑度：只有在分词完全相同时，困惑度数值才可比较。标注测试集的词表外词（OOV）比例；除非训练时预留特殊的 <UNK> 词元，否则 KN 对 OOV 的处理效果很差。
```

## 练习(Ejercicios)

1. **简单。**En el curso de la formación de la biblioteca de Shakespeare de 1000 frases, se generan 20 frases.
2. **中等。**En la clasificación de los datos de Shakespeare, para el modelo KN                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 
3. **困难。**构建三元语法拼写纠错器:给定拼错的词及其上下文,生成修正候选,按语言模型中的上下文概率排序──在公开的Birkbeck 拼写语料库上评估──

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| N 元语法（N-gram） | 词序列 | 连续 `n` 个词元组成的序列。 |
| 平滑（Smoothing） | 避免零概率 | 重新分配概率质量，使未见事件获得非零概率。 |
| 困惑度（Perplexity） | 语言模型质量指标 | 在留出数据上计算 `exp(-average log-prob)`，越低越好。 |
| 回退（Backoff） | 退回较短上下文 | 三元语法计数为零时，使用二元语法。Katz 回退将其形式化。 |
| Kneser-Ney | 最好的 N 元语法平滑方法 | 绝对折扣加上用于低阶模型的续接概率。 |
| 续接概率（Continuation Probability） | KN 特有 | `P(w)` 按 `w` 出现的上下文数量加权，而不是按原始计数加权。 |
| 文本熵（Entropy of Text） | 每个符号的信息量 | 给定上下文，编码下一个符号所需的平均比特数。Shannon 在 1951 年对印刷英语的估计，使用最多 100 个字母的上下文，得到每字母 0.6–1.3 比特；这一测量早于任何模型。 |

## 延伸阅读(Lea más)

- [Shannon（1951）：印刷英语的预测与熵（Prediction and Entropy of Printed English）](https://www.princeton.edu/~wbialek/rome/refs/shannon_51.pdf)Es decir, el juego de la lengua es un juego de la lengua.
- [Jurafsky 与 Martin：《语音与语言处理》（Speech and Language Processing）第 3 章，2026 年草稿](https://web.stanford.edu/~jurafsky/slp3/3.pdf)El texto de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de la obra de
- [Chen 与 Goodman（1998）：语言建模平滑技术的实证研究（An Empirical Study of Smoothing Techniques for Language Modeling）](https://dash.harvard.edu/handle/1/25104739): 确立 Kneser-Ney 为最佳 N 元语法平滑方法的论文──
- [Kneser 与 Ney（1995）：M 元语法语言建模的改进回退方法（Improved Backing-off for M-gram Language Modeling）](https://ieeexplore.ieee.org/document/479394):原始 KN 论文── también conocido como:
- [KenLM](https://kheafield.com/code/kenlm/): Rapididad de producción N 元语法语言模型,2026 años todavía se utiliza en aplicaciones sensibles a la demora。
