# 词嵌入: desde零实现 Word2Vec(Word Embeddings  Word2Vec desde Scratch)

> Conocer una palabra, ver con quién se asocia. Con esta idea entrenar red de nivel bajo, la estructura de la geometría surge.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 5 · 02（词袋与 TF-IDF，BoW + TF-IDF），阶段 3 · 03（从零实现反向传播，Backpropagation from Scratch）
**Time:** ~75 分钟

## 问题(El problema)

TF-IDF                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          `dog`Y `puppy`Es un término diferente, pero no sé cuál es su significado.`dog`Las clases de entrenamiento no pueden ampliarse a la`puppy`Los comentarios. Los semanticos pueden ser remediados temporalmente, pero en el caso de los raros, los lenguajes no previstos, este método no funciona.

Necesitas un modo de decir, hacer.`dog`Con`puppy`En el espacio, se acercan, para que`king - man + woman`¿ Qué pasa ?`queen`附近, hacer en `dog`El modelo de entrenamiento superior no puede gastar más en el precio.`puppy`迁移部分信号──

Word2Vec nos ha dado un espacio como este: un entrenamiento de dos niveles de redes neuronales, a escala de millones de palabras, publicado en 2013. La estructura es simplemente sorprendente, pero sus resultados han reforzado la NLP de la década siguiente.

## 概念(El concepto)

**分布假说（Distributional hypothesis）**(Primero, 1957):  conocer un término, para verlo con quien está asociado. Si dos palabras aparecen similares en la siguiente, su significado también es muy probable que sean similares.

Word2Vec tiene dos formas, todos utilizan esta idea.

- **跳字模型（Skip-gram）。**给定中心词,预测周围的词──窗口大小为2 时,`cat -> (the, sat, on)`¿Qué es eso?
- **连续词袋（Continuous bag of words，CBOW）。**给定周围的词,预测中心词──`(the, sat, on) -> cat`¿Qué es eso?

跳字模型训练较慢, pero tratar rar有词更好, por lo tanto se convirtió en una opción默认.

网络只有一个隐藏层(Hidden layer),没有非线性──输入是词表上的独热向量(One-hot vector),输出是词表上的软max──训练后丢弃输出层,隐藏层权重就是嵌入(Embedding)──

```
one-hot(center) ── W ──▶ 隐藏层 hidden (d-dim) ── W' ──▶ softmax(vocab)
                          ^
                          这里就是嵌入（embedding）
```

                                                                                                                                                                                                                                                              **负采样（Negative sampling）**Para traducirlo a tareas de segunda clase, se prevé si el siguiente término se encuentra en el centro de la tarea.

```figure
word-vector-arithmetic
```

## 动手实现(Construirlo)

### 步骤 1: From语料库生成训练词对(Los pares de entrenamiento de un corpus)

```python
def skipgram_pairs(docs, window=2):
    pairs = []
    for doc in docs:
        for i, center in enumerate(doc):
            for j in range(max(0, i - window), min(len(doc), i + window + 1)):
                if i == j:
                    continue
                pairs.append((center, doc[j]))
    return pairs
```

```python
>>> skipgram_pairs([["the", "cat", "sat", "on", "mat"]], window=2)
[('the', 'cat'), ('the', 'sat'),
 ('cat', 'the'), ('cat', 'sat'), ('cat', 'on'),
 ('sat', 'the'), ('sat', 'cat'), ('sat', 'on'), ('sat', 'mat'),
 ...]
```

窗口内每个(中心词,上下文词)词对都是一个正正训练样本──

### 步骤 2:嵌入表(Mejores de embedidos)

Utiliza dos matrices:`W`Es el término central de la tabla de inserción, es decir, la tabla de conservación final.`W'`Es un lenguaje de la lengua, por lo general abandonado, a veces con`W`取平均── en el medio

```python
import numpy as np


def init_embeddings(vocab_size, dim, seed=0):
    rng = np.random.default_rng(seed)
    W = rng.normal(0, 0.1, size=(vocab_size, dim))
    W_prime = rng.normal(0, 0.1, size=(vocab_size, dim))
    return W, W_prime
```

Usar un pequeño tamaño de 10k de palabras, 100 dimensiones es la escala de uso real; en la enseñanza, 50 palabras × 16 dimensiones es suficiente para observar la estructura.

### 步骤 3:负采样目标 (Objetivo negativo de muestreo)

Para cada caso de palabras`(center, context)`, de la palabra "como"`k`个词作为负例──训练模型,使点积 `W[center] · W'[context]`En el caso positivo, más alto, en el caso negativo, más bajo.

```python
def sigmoid(x):
    return 1.0 / (1.0 + np.exp(-np.clip(x, -20, 20)))


def train_pair(W, W_prime, center_idx, context_idx, negative_indices, lr):
    v_c = W[center_idx]
    u_pos = W_prime[context_idx]
    u_negs = W_prime[negative_indices]

    pos_score = sigmoid(v_c @ u_pos)
    neg_scores = sigmoid(u_negs @ v_c)

    grad_center = (pos_score - 1) * u_pos
    for i, u in enumerate(u_negs):
        grad_center += neg_scores[i] * u

    W[context_idx] = W[context_idx]
    W_prime[context_idx] -= lr * (pos_score - 1) * v_c
    for i, neg_idx in enumerate(negative_indices):
        W_prime[neg_idx] -= lr * neg_scores[i] * v_c
    W[center_idx] -= lr * grad_center
```

关键公式是:正例词对的逻辑损失; 想念的逻辑损失; 想念的逻辑损失; 想念的逻辑损失; 想念的逻辑损失; 想念的逻辑损失; 想念的逻辑损失; 想念的逻辑损失; 想念的逻辑损失; 想念的逻辑损失; 想念的逻辑损失; 想念的逻辑损失; 想念的逻辑损失; 想念的逻辑损失; 想念的逻辑损失; 想念的逻辑损失; 想念的逻辑损失; 想念的逻辑损失; 想念的逻辑损失; 想念的逻辑损失; 想念的逻辑损失; 想念的逻辑损失; 想念的逻辑损失; 想念的逻辑损失; 想念的逻辑损失; 想念的逻辑损失; 想念的逻辑损失; 想念的逻辑损失; 想的逻辑损失; 想的逻辑损失; 想的逻辑损失; 想的逻辑损失; 想的逻辑损失; 想的逻辑损失; 负例的逻辑损失; 负的逻辑损失; 负的损失; 负的损失; 负负负负负负负的逻辑损失; 负的损失;

### Paso 4: Entrenamiento en el cuerpo de un juguete)

```python
def train(docs, dim=16, window=2, k_neg=5, epochs=100, lr=0.05, seed=0):
    vocab = build_vocab(docs)
    vocab_size = len(vocab)
    rng = np.random.default_rng(seed)
    W, W_prime = init_embeddings(vocab_size, dim, seed=seed)
    pairs = skipgram_pairs(docs, window=window)

    for epoch in range(epochs):
        rng.shuffle(pairs)
        for center, context in pairs:
            c_idx = vocab[center]
            ctx_idx = vocab[context]
            negs = rng.integers(0, vocab_size, size=k_neg)
            negs = [n for n in negs if n != ctx_idx and n != c_idx]
            train_pair(W, W_prime, c_idx, ctx_idx, negs, lr)
    return vocab, W
```

En el lenguaje de los juguetes, este efecto es poco evidente; en miles de millones de palabras, es muy evidente.

### 步骤 5:类比技巧 (El truco de la analogía)

```python
def nearest(vocab, W, target_vec, topk=5, exclude=None):
    exclude = exclude or set()
    inv_vocab = {i: w for w, i in vocab.items()}
    norms = np.linalg.norm(W, axis=1, keepdims=True) + 1e-9
    W_norm = W / norms
    target = target_vec / (np.linalg.norm(target_vec) + 1e-9)
    sims = W_norm @ target
    order = np.argsort(-sims)
    out = []
    for i in order:
        if i in exclude:
            continue
        out.append((inv_vocab[i], float(sims[i])))
        if len(out) == topk:
            break
    return out


def analogy(vocab, W, a, b, c, topk=5):
    v = W[vocab[b]] - W[vocab[a]] + W[vocab[c]]
    return nearest(vocab, W, v, topk=topk, exclude={vocab[a], vocab[b], vocab[c]})
```

En el pre-entrenamiento de 300d Noticias de Google hacia la cantidad:

```python
>>> analogy(vocab, W, "man", "king", "woman")
[('queen', 0.71), ('monarch', 0.62), ('princess', 0.59), ...]
```

`king - man + woman = queen`No es porque el modelo sepa lo que es la casa, sino porque el volumen.`(king - man)`Captura las propiedades similares a la casa real, además.`woman`Por lo tanto, no hay ninguna posibilidad de que la mujer de la casa de los reyes se vea afectada por el problema.

## 实际应用(Use It)

Desde el principio de la redacción Word2Vec es para enseñar; producir PNL utiliza`gensim`¿Qué es eso?

```python
from gensim.models import Word2Vec

sentences = [
    ["the", "cat", "sat", "on", "the", "mat"],
    ["the", "dog", "ran", "across", "the", "room"],
]

model = Word2Vec(
    sentences,
    vector_size=100,
    window=5,
    min_count=1,
    sg=1,
    negative=5,
    workers=4,
    epochs=30,
)

print(model.wv["cat"])
print(model.wv.most_similar("cat", topn=3))
```

En el trabajo real, usted casi no se entrenará Word2Vec, sino que descargará el pre-training向量──

- **GloVe**El método de factorization de la matriz de co-ocurrencia, ofreciendo un punto de control de 50d,100d,200d300d, es un método de análisis de la matriz de co-ocurrencia.
- **fastText**Facebook para la expansión de Word2Vec, en la que se genera un enmembramento, a través de un enmembramento de palabras.
- **Google News 上的预训练 Word2Vec**La versión original de la versión original de la versión original de la versión original de la versión original de la versión original de la versión original de la versión original de la versión original de la versión original de la versión original de la versión original de la versión original de la versión original de la versión original de la versión original de la versión original de la versión original de la versión original de la versión original de la versión original de la versión original de la versión original de la versión original de la versión original de la versión original de la versión original de la versión original de la versión original de la versión original de la versión original de la versión original de la versión original de la versión original de la versión original de la versión original de la versión original de la versión original de la versión original de la versión original de la versión original de la versión original de la versión original de la versión original de la versión original de la versión original de la versión original de la versión original de la versión de la versión original de la versión de la versión original de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de 2013 fue.

### 2026 años Word2Vec  todavía vence salir de escena(Cuando Word2Vec todavía gana en 2026)

- En el área de la luz, el análisis especial se realiza en un ordenador de ordenador con una hora de entrenamiento de resumen médico, y se obtiene un modelo general de un volumen especial que no puede ser capturado.
- 类比式特征工程 (Ingeniería de características de estilo analógico)`gender_vector = mean(man - woman pairs)`                                                                                                                                                                                                                                                              
- 可解释性(Interpretabilidad)──100d 足足小, puede utilizarse el análisis de componentes principales (PCA) o t-SNE 绘图, de hecho ver的形成──
- 任何必须在无GPU的设备端运行推理的场景──Word2Vec 搜索只需读一行──

### En el caso de Word2Vec, el error de ejecución de Word2Vec es el resultado de un error.

Un palabra de muchos significados (polysemia) es un obstáculo.`bank`Sólo un solo impulso,`river bank`Y `financial bank`Lo usamos juntos.`table`El formato electrónico y el significado de los muebles también comparten un mismo arco.

La incorporación contextual, incluida ELMo、BERT y las diversas transformaciones posteriores, resuelve este problema a través de diferentes direcciones de generación de cada aparición de palabras en torno a la palabra. Desde Word2Vec hasta la transición de BERT, se trata de la transición de la cultura estática a la cultura superior.

Otro punto de falta de eficacia es el problema de la falta de datos de entrenamiento.`Zoomer-approved`,Word2Vec 就从未见过它,也没有回归方法──快速文字 用子词组合解决这个问题 (第4 课) ‖

## 交付成果(Envío)

保存为                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `outputs/skill-embedding-probe.md`¿Qué es esto ?

```markdown
---
name: embedding-probe
description: 检查 word2vec 模型，执行类比（Analogy）、查找邻居并诊断质量。
version: 1.0.0
phase: 5
lesson: 03
tags: [nlp, embeddings, debugging]
---

你探查训练好的词嵌入，验证它们能否正常工作。给定 `gensim.models.KeyedVectors` 对象和词表，执行：

1. 三项经典类比测试：`king : man :: queen : woman`、`paris : france :: tokyo : japan`、`walking : walked :: swimming : ?`。报告排名第 1 的结果及其余弦值。
2. 对用户提供的领域专用词执行五项最近邻（Nearest-neighbor）测试，打印前 5 个邻居及其余弦值。
3. 一项对称性检查：在浮点精度范围内满足 `similarity(a, b) == similarity(b, a)`。
4. 一项退化检查：若任意嵌入的范数（Norm）低于 0.01 或高于 100，说明模型有训练缺陷，应标记出来。

拒绝仅凭类比准确率就判定模型良好。类比基准可以被针对性优化，且不能迁移到下游任务。建议结合内在评估（Intrinsic evaluation）与下游评估（Downstream evaluation）。
```

## 练习(Ejercicios)

1. **简单。**En la biblioteca de lenguaje de tipo pequeño ((20 frases sobre gatos y perros)`nearest(vocab, W, W[vocab["cat"]])`返回的前 3 名中包含 `dog`• si no aumentan el número de turnos de entrenamiento o la cantidad de palabras que se expresan en el programa de entrenamiento.
2. **中等。**添加高频词下采样(Submuestreo): frecuencia alta en`10^-5`La probabilidad de que el término se desprenda de la palabra en relación con su frecuencia es la medida de su efecto en la similitud de las palabras raras.
3. **困难。**En 20 grupos de noticias 语料库上训练模型, calcular dos parámetros:`he - she`Y `doctor - nurse`La investigación de este tipo es un método utilizado por investigadores de equidad

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 词嵌入（Word embedding） | 用向量表示词 | 从上下文学习的稠密低维表示，通常为 100-300 维。 |
| 跳字模型（Skip-gram） | Word2Vec 技巧 | 根据中心词预测上下文词，比 CBOW 慢，但更适合稀有词。 |
| 负采样（Negative sampling） | 训练捷径 | 用针对 `k` 个随机词的二分类替代整个词表上的 softmax。 |
| 静态嵌入（Static embedding） | 每个词一个向量 | 无论上下文如何都使用同一个向量，无法处理一词多义。 |
| 上下文嵌入（Contextual embedding） | 对上下文敏感的向量 | 根据周围的词，为每次出现生成不同向量；Transformer 生成的就是这种表示。 |
| 词表外（OOV） | 不在词表中 | 训练中未见过的词，Word2Vec 无法为其生成向量。 |

## 延伸阅读(Lea más)

- [Mikolov 等（2013）：词与短语的分布式表示及其组合性（Distributed Representations of Words and Phrases and their Compositionality）](https://arxiv.org/abs/1310.4546):负采样论文,篇幅短, fácil de leer.
- [Rong, X.（2014）：word2vec 参数学习详解（word2vec Parameter Learning Explained）](https://arxiv.org/abs/1411.2738)Si el contenido matemático del original es difícil de leer, aquí se ofrece la mejor orientación de grado.
- [gensim Word2Vec 教程](https://radimrehurek.com/gensim/models/word2vec.html)El proyecto de formación de la empresa de la industria de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la cuya.
