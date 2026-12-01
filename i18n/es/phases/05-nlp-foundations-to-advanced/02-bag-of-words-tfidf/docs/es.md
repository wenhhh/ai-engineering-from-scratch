# 词袋、TF-IDF 与文本表示(Bolsa de palabras, TF-IDF y representación de texto)

> Antes de contar, volver a pensar. Hasta 2026, en una misión de limpieza de las fronteras, el FDI-TF todavía puede superar la incorporación.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 01（文本处理，Text Processing），阶段 2 · 02（从零实现线性回归，Linear Regression from Scratch）
**Time:** ~75 分钟

## 问题(El problema)

El modelo necesita números, y tu mano está en un símbolo.

Cada uno de los cursos de lenguaje natural debe responder a la misma pregunta: ¿cómo convertir la longitud variable de los términos de la línea de flujo en la longitud determinada disponible para los tipos de instrumentos?

Este tipo de producción de NLP se aplica más que cualquier modelo de emplazamiento: basura de correo electrónico, análisis de temas, análisis de biografía, análisis de emociones previo a la BM25 y análisis de emociones tempranas, así como el análisis de base de NLP académico en la primera década de su trabajo. Hasta 2026, los profesionales siguen escogiéndolo en tareas de categorías definidas.

Este curso se desarrolla desde el principio de la palabra de la bolsa de palabras, BoW), a continuación, se desarrolla el TF-IDF; luego se muestra cómo aprender a hacer el mismo trabajo con tres líneas de código, y finalmente se explica qué fallas te harán cambiar de uso.

## 概念(El concepto)

**词袋（Bag of Words，BoW）**舍弃顺序──对每篇文档,统计词表中每词出现的次数──向量长度就是词表大小,位置 `i`存放词                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          `i`El número de personas.

**词频–逆文档频率（Term Frequency–Inverse Document Frequency，TF-IDF）**La cantidad de palabras que aparecen en cada documento debe ser baja y el peso reducido; las palabras que aparecen frecuentemente en un documento deben ser más bajas y el peso reducido.

```math
\begin{aligned}
\text{TF-IDF}(w, d) &= \text{TF}(w, d) \cdot \text{IDF}(w) \\
&= \frac{\mathop{\mathrm{count}}(w \text{ in } d)}{|d|} \cdot \log\frac{N}{\mathop{\mathrm{df}}(w)}
\end{aligned}
```

Entre ellos `TF`Es la frecuencia de los términos,`df`Es la frecuencia de los documentos, es decir, cuántos documentos contienen este término),`N`Es el número total de archivos.`log`El peso de las palabras generales se mantiene en un alcance limitado.

关键性质:两者都会生成坐标轴可解释的稀疏向量 (稀疏向量)                                                                                                                                                                                                                                                  

```figure
bow-tfidf
```

## 动手实现(Construirlo)

### 步骤 1: construir el vocabulario)

```python
def build_vocab(docs):
    vocab = {}
    for doc in docs:
        for token in doc:
            if token not in vocab:
                vocab[token] = len(vocab)
    return vocab
```

输入: lista de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los escritos de los de los de los escritos de los de los escritos de los escritos de los de los de los de`code/main.py`Utiliza una versión simplificada de la traducción.`{word: index}`字典──稳定的插入顺序 significa índice 0 对应第一篇文档中最先遇到的词──不同实现约定不同,scikit-learn 按字母顺序排序──

### 步骤 2: palabras en la bolsa

```python
def bag_of_words(docs, vocab):
    matrix = [[0] * len(vocab) for _ in docs]
    for i, doc in enumerate(docs):
        for token in doc:
            if token in vocab:
                matrix[i][vocab[token]] += 1
    return matrix
```

```python
>>> docs = [["cat", "sat", "on", "mat"], ["cat", "cat", "ran"]]
>>> vocab = build_vocab(docs)
>>> bag_of_words(docs, vocab)
[[1, 1, 1, 1, 0], [2, 0, 0, 0, 1]]
```

Se trata de un proyecto de investigación que se desarrolla en el ámbito de la salud y de la salud.`[i][j]`Quiero decir`j`En el archivo`i`Número de veces que aparecen en el medio ──文档 1 的 `cat`计数是两次, porque realmente apareció dos veces; 文档 0 的`ran`El número es cero, porque no apareció.

### 步骤 3:词频与文档频率(Frecuencia de los términos y la frecuencia de los documentos)

```python
import math


def term_frequency(doc_bow, doc_length):
    return [c / doc_length if doc_length else 0 for c in doc_bow]


def document_frequency(bow_matrix):
    df = [0] * len(bow_matrix[0])
    for row in bow_matrix:
        for j, count in enumerate(row):
            if count > 0:
                df[j] += 1
    return df


def inverse_document_frequency(df, n_docs):
    return [math.log((n_docs + 1) / (d + 1)) + 1 for d in df]
```

Hay dos técnicas de suavizamiento que vale la pena explicar:`(n+1)/(d+1)` evitar `log(x/0)`El último .`+1`Garantizar que en todos los documentos aparecen palabras todavía IDF 1, en lugar de 0, con el poco-aprender 默认行为一致── otros implementar uso original `log(N/df)`                                                                                                                                                                                                                                                              

### 步骤 4:TF-IDF

```python
def tfidf(bow_matrix):
    n_docs = len(bow_matrix)
    df = document_frequency(bow_matrix)
    idf = inverse_document_frequency(df, n_docs)
    out = []
    for row in bow_matrix:
        length = sum(row)
        tf = term_frequency(row, length)
        out.append([tf_j * idf_j for tf_j, idf_j in zip(tf, idf)])
    return out
```

```python
>>> docs = [
...     ["the", "cat", "sat"],
...     ["the", "dog", "sat"],
...     ["the", "cat", "ran"],
... ]
>>> vocab = build_vocab(docs)
>>> bow = bag_of_words(docs, vocab)
>>> tfidf(bow)
```

Tres artículos, palabras, palabras`the`¿Qué es esto?`cat`¿Qué es esto?`sat`¿Qué es esto?`dog`¿Qué es esto?`ran`)。`the`En tres episodios, aparecen, por lo tanto, las FDI baja;`dog`Sólo aparece en un artículo, por lo que el IDF 高── en el que hay miles de palabras en el texto real, estas volúmenes son raros.

### 步骤 5: cada vez más L2 归一化(L2 normaliza las filas)

```python
def l2_normalize(matrix):
    out = []
    for row in matrix:
        norm = math.sqrt(sum(x * x for x in row))
        out.append([x / norm if norm else 0 for x in row])
    return out
```

Cuando el volumen de los archivos es mayor, se ejecutará la similitud de la cantidad de puntos.

## 实际应用(Use It)

Es un poco de aprendizaje que proporciona un nivel de producción de realización.

```python
from sklearn.feature_extraction.text import CountVectorizer, TfidfVectorizer

docs = ["the cat sat on the mat", "the dog sat on the mat", "the cat ran"]

bow_vectorizer = CountVectorizer()
bow = bow_vectorizer.fit_transform(docs)
print(bow_vectorizer.get_feature_names_out())
print(bow.toarray())

tfidf_vectorizer = TfidfVectorizer()
tfidf = tfidf_vectorizer.fit_transform(docs)
print(tfidf.toarray().round(3))
```

`CountVectorizer`Una vez调用完成分词、词表构建和词袋表示──`TfidfVectorizer`额外加入 IDF 加权和 L2 归归化──都返回稀疏矩阵──对100k篇文档,密版本无法装进内存;在分类器明确要求密数据前,一直保留稀疏表示──

Para los resultados, los parámetros significativos:

| 参数 | 作用 |
|-----|--------|
| `ngram_range=(1, 2)` | 包含二元词组（Bigram），通常能改善分类效果。 |
| `min_df=2` | 丢弃出现在少于 2 篇文档中的词，在噪声数据上缩减词表。 |
| `max_df=0.95` | 丢弃出现在超过 95% 文档中的词，无须硬编码列表即可近似移除停用词。 |
| `stop_words="english"` | 使用 scikit-learn 内置停用词列表。是否使用取决于任务，情感分析*不应*移除否定词。 |
| `sublinear_tf=True` | 用 `1 + log(tf)` 代替原始 `tf`，适合某个词在单篇文档中反复出现的情况。 |

### TF-IDF  todavía venceo escenario, hasta 2026 años

- 垃圾邮件检测、主题标注和日志异常标注── es importante si aparece el término, no las pequeñas diferencias de significado──
- La información de los datos de la empresa se ha convertido en un dato de la información de la empresa.
- 任何重视延迟的场景──TF-IDF 加线性模型可在微秒内回答,通过变压器为文档生成嵌入则需要10-100ms──
- 必須解释预测结果的系统──查看分类器系数,正向重量最高的词就是预测原因──

### TF-IDF 何时失效 (cuando TF-IDF falla)

Una especie de fallo es para el significado de la vista. Considerar los siguientes dos documentos:

- La película no fue buena.
- La película fue excelente.

Una es un comentario negativo, una es un comentario positivo.`{the, movie, was}`词袋分类器 debe recordar:`good` cerca de aparecer `not`Se puede aprender esto con suficiente tiempo, pero siempre no se trata de entender el modelo de la ley de las palabras.

另一种失效是推理时出现词表外词 (en inglés)                                                                                                                                                                                                                                                      `Zoomer-approved`, , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , ,

### 混合方案:TF-IDF 加权嵌入(TF-IDF embebidos ponderados)

2026 面向中等数据规模分类的实用默认方案:将 TF-IDF 权重用作词嵌入上的注意力 (Attención)

```python
def tfidf_weighted_embedding(doc, tfidf_scores, embedding_table, dim):
    vec = [0.0] * dim
    total_weight = 0.0
    for token in doc:
        if token not in embedding_table or token not in tfidf_scores:
            continue
        weight = tfidf_scores[token]
        emb = embedding_table[token]
        for i in range(dim):
            vec[i] += weight * emb[i]
        total_weight += weight
    if total_weight == 0:
        return vec
    return [v / total_weight for v in vec]
```

嵌入提供语义能力,TF-IDF 突出稀有词──分类器在池化中 (池化中) 后的向量上训练──对于标签样本少于约50k的情感、主题和意图分类,这比单独使用其中的任何一种方法效果更好──

## 交付成果(Envío)

保存为                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `outputs/prompt-vectorization-picker.md`¿Qué es esto ?

```markdown
---
name: vectorization-picker
description: 根据文本分类任务，推荐词袋（BoW）、TF-IDF、嵌入（Embedding）或混合方案。
phase: 5
lesson: 02
---

你负责推荐文本向量化（Text vectorization）策略。根据任务描述，输出：

1. 表示方式（词袋、TF-IDF、Transformer 嵌入或混合方案），用一句话解释原因。
2. 具体向量化器配置。给出库名，列出参数（`ngram_range`、`min_df`、`max_df`、`sublinear_tf`、`stop_words`）。
3. 交付前应测试的一种失效情况。

用户标注样本少于 500 个时，拒绝推荐嵌入，除非用户提供了 TF-IDF 基线在语义上失效的证据。拒绝为情感分析移除停用词（否定词携带信号）。指出类别不平衡（Class imbalance）不能仅靠更换向量化器解决。

输入示例：“将 30k 条客户支持工单分成 12 类。大多数工单有 2-3 句话。仅英语。审计日志需要可解释性。”

输出示例：

- 表示方式：TF-IDF。30k 个样本不算少，可解释性要求排除了稠密嵌入。
- 配置：`TfidfVectorizer(ngram_range=(1, 2), min_df=3, max_df=0.95, sublinear_tf=True, stop_words=None)`。保留停用词，因为类别关键词有时正是停用词（“not working”与“working”）。
- 待测失效情况：确认 `min_df=3` 不会丢弃稀有类别的关键词。运行 `get_feature_names_out`，按类别筛选后人工检查。
```

## 练习(Ejercicios)

1. **简单。**En L2                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `cosine_similarity(doc_vec_a, doc_vec_b)` Prueba de que el mismo documento tiene un puntaje de 1.0, palabra表完全不相交的文档的分分为0.0♦
2. **中等。**Por lo tanto ,`bag_of_words`添加                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `n-gram`支持──参数 `n`¿Qué es esto ?`n`元词组的计数──测试对 `["the", "cat", "sat"]`Uso `n=2`时,能得到 `["the cat", "cat sat"]`El número de palabras en el grupo de palabras de la palabra
3. **困难。**Utiliza GloVe 100d 向量(download一次并缓存) para implementar los anteriores programas de TF-IDF加权嵌入混合方案── en 20 grupos de noticias, se comparará la tasa de precisión con la pure TF-IDF、 puro valor medio de la pila de emplazamiento, y se informará de los métodos en los que se hayan desarrollado casos.

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 词袋（BoW） | 词频向量 | 一篇文档中词表各词的计数，舍弃顺序。 |
| 词频（TF） | 词出现频率 | 词在文档中的计数，可选择按文档长度归一化。 |
| 文档频率（DF） | 文档出现频率 | 至少包含该词一次的文档数量。 |
| 逆文档频率（IDF） | 文档频率的逆向度量 | 平滑后的 `log(N / df)`，降低到处都出现的词的权重。 |
| 稀疏向量（Sparse vector） | 大多为零 | 词表通常含 10k-100k 个词；其中大多数不会出现在任意一篇给定文档中。 |
| 余弦相似度（Cosine similarity） | 向量夹角 | L2 归一化向量的点积，1 表示相同，0 表示正交。 |

## 延伸阅读(Lea más)

- [scikit-learn：文本特征提取（Feature extraction from text）](https://scikit-learn.org/stable/modules/feature_extraction.html#text-feature-extraction): Autoridad API 参考,附各参数说明。
- [Salton, G. 与 Buckley, C.（1988）：自动文本检索中的词项加权方法（Term-weighting approaches in automatic text retrieval）](https://www.sciencedirect.com/science/article/pii/0306457388900210): hacer que TF-IDF en la década siguiente se convierta en un tema de elección preferente.
- [为什么 TF-IDF 仍能胜过嵌入（Why TF-IDF Still Beats Embeddings），Ashfaque Thonikkadavan，Medium](https://medium.com/@cmtwskb/why-tf-idf-still-beats-embeddings-ad85c123e1b2)Desde 2026 años de vista explicar el viejo método ¿qué es el éxito y sus causas?
