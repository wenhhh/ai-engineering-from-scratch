# 词袋、TF-IDF 与文本表示(Bag of Words, TF-IDF, et représentation du texte)

> Avant de commencer, réfléchissez à nouveau. Jusqu'en 2026, sur une mission de délimitation, le FDI-FF pourra encore surmonter l'implication.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 01（文本处理，Text Processing），阶段 2 · 02（从零实现线性回归，Linear Regression from Scratch）
**Time:** ~75 分钟

## 问题(Le problème)

Le modèle a besoin de chiffres, et tu as des caractères.

Chaque section du traitement de la langue naturelle (NLP) doit répondre à la même question: comment transformer la longueur variable des mots en longueur fixe disponible pour les appareils de catégorie ?

Cette méthode de production de PNL est plus utilisée que n'importe quel modèle intégré: les tests de spam, les tests de thèmes, les tests de génie, les recherches préalables à la BM25 et les tests de base de PNL académiques.

Le cours commence par le fait de réaliser le même travail avec le code de trois lignes, et il expose les défaillances qui vous inciteront à le modifier.

## 概念(Le concept)

**词袋（Bag of Words，BoW）**舍弃顺序──对每篇文档,统计词表中每词出现的次数──向量长度就是词表大小,位置 `i`存放词 `i`Le nombre de personnes.

**词频–逆文档频率（Term Frequency–Inverse Document Frequency，TF-IDF）**La quantité d'information sur les mots apparaissant dans chaque document doit être faible, le poids doit être réduit; les mots qui apparaissent fréquemment dans un document doivent être rares dans l'ensemble du matériel.

```math
\begin{aligned}
\text{TF-IDF}(w, d) &= \text{TF}(w, d) \cdot \text{IDF}(w) \\
&= \frac{\mathop{\mathrm{count}}(w \text{ in } d)}{|d|} \cdot \log\frac{N}{\mathop{\mathrm{df}}(w)}
\end{aligned}
```

Parmi eux `TF`est dans le document dans le terme fréquence`df`est la fréquence du document,`N`C'est le nombre total des archives.`log`Le pouvoir de la parole d'émergence générale reste limité.

关键性质: 两者都会生成坐标轴可解释的稀疏向量 (稀疏向量)                                                                                                                                                                                                                                                 

```figure
bow-tfidf
```

## 动手实现(Cachez-le)

### 步骤 1: construire le vocabulaire

```python
def build_vocab(docs):
    vocab = {}
    for doc in docs:
        for token in doc:
            if token not in vocab:
                vocab[token] = len(vocab)
    return vocab
```

输入: déjà分词文档的列表,任意词级分词器均可;本课 `code/main.py`Utilisez une version simplifiée de la traduction.`{word: index}`字典──稳定的插入顺序 字典──稳定的插入顺序 字典──稳定的插入顺序 字典──稳定的插入顺序 字典──稳定的插入顺序 字典──稳定的插入顺序 字典──稳定的插入顺序 字典──稳定的插入顺序 字典──稳定的插入顺序 字典──稳定的插入顺序 字典──稳定的插入顺序 字典──稳定的插入顺序 字典──稳定的插入顺序 字典──稳定的插入顺序 字符序 字母顺序 字母顺序 字母顺序 字母顺序 字母顺序 字母顺序 字母顺序 字母顺序 字母顺序 字母顺序 字母顺序 字符 字母顺序 字母顺序 字符 字母顺序 字符 字符 字符 字符 字符 字符 字符 字符 字符 字符 字符 字符 字符 字符 字符 字符 字符 字符 字符 字符 字符 字符 字符 字符 字符 字符 字符 字符 字符 字符 字符 字符 字符 字符 字符 字符 字符 字符 字符 字符 字符 字符 字符 字符 字符 字符 字符 字符 字符 字符 字符 字符 字符 字符 字符 字 字符 字 字符 字符 字 字符 字符 字 字符 字 字符 字符 字符 字符 字 字 字 字 字符 字 字 字 字 字 字符 字 字 字 字 字 字 字 字 字 字 字 字 字 字 字 字 字 字 字 字 字 字 字 字 字 字 字 字 字 字 

### 步骤 2: Sacs de mots)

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

Résumé du projet:`[i][j]`Prononcer`j`Dans les archives`i`Le nombre de fois qu'il apparaît ──文档 1 `cat`Le compte est double, car il est apparu deux fois.`ran`Le compte est à zéro, car il n'est pas apparu.

### 步骤 3:词频与文档频率(Fréquence de terme et fréquence de document)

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

Il y a deux techniques de doucement qui méritent d'être mentionnées:`(n+1)/(d+1)`viter `log(x/0)`- Le dernier`+1`Garantir que les mots qui apparaissent dans tous les documents sont toujours IDF 1, et non 0, avec un comportement de démarrage peu apprécié.`log(N/df)`                                                                                                                                                                                                                                                              

### 步骤 4: TF-IDF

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

3 pages de texte, mots et expressions`the`- Je suis là.`cat`- Je suis là.`sat`- Je suis là.`dog`- Je suis là.`ran`)。`the`Dans trois cas, il y a eu des manifestations, donc les FDI ont été réduits.`dog`Il n'y a que dans un seul article, donc dans le cas de la hauteur de l'armée israélienne, dans la liste des mots réels contenant des milliers de mots, ces volumes sont rares.

### 步骤 5: étape par étape L2 归一化(L2 normaliser les lignes)

```python
def l2_normalize(matrix):
    out = []
    for row in matrix:
        norm = math.sqrt(sum(x * x for x in row))
        out.append([x / norm if norm else 0 for x in row])
    return out
```

Il est possible de voir les deux parties de la même page dans le même ordre de texte.

## 实际应用(Utilisez-le)

Le développement de la technologie et de l'information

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

`CountVectorizer`Une fois调用完成分词、词表构建和词袋表示──`TfidfVectorizer`额外加入 IDF 加权和 L2 归结化──都返回稀疏矩阵──对100k篇文档,密版本无法装进内存;在分类器明确要求密数据前,一直保留稀疏表示──

Paramètres qui ont eu un impact significatif sur les résultats:

| 参数 | 作用 |
|-----|--------|
| `ngram_range=(1, 2)` | 包含二元词组（Bigram），通常能改善分类效果。 |
| `min_df=2` | 丢弃出现在少于 2 篇文档中的词，在噪声数据上缩减词表。 |
| `max_df=0.95` | 丢弃出现在超过 95% 文档中的词，无须硬编码列表即可近似移除停用词。 |
| `stop_words="english"` | 使用 scikit-learn 内置停用词列表。是否使用取决于任务，情感分析*不应*移除否定词。 |
| `sublinear_tf=True` | 用 `1 + log(tf)` 代替原始 `tf`，适合某个词在单篇文档中反复出现的情况。 |

### TF-IDF  encore victorieux, jusqu'en 2026

- 垃圾邮件检测、主题标注和日志异常标注──l'important est de savoir si les mots apparaissent, et non pas de petites différences de signification──
- Il y a aussi des données de base sur les données de base.
- 任何重视延迟的场景──TF-IDF 加线性模型可在微秒内回答,通过变压器为文档生成嵌入则需要10-100ms──
- Il faut expliquer le système de prédiction.

### TF-IDF 何时失效 (Quand TF-IDF échoue)

Une sorte de défaillance est le fait de ne pas voir le langage.

- Le film n'était pas du tout bon.
- Le film était excellent.

Une section est négative, une section est positive.`{the, movie, was}`词袋分类器 doit se rappeler:`good` près de l' apparition `not`Il est possible de comprendre ce point, mais il n'est pas toujours facile de comprendre le modèle de la phrase.

Une autre défaillance est de supposer que le mot apparaît en dehors du vocabulaire.`Zoomer-approved`Je ne sais pas comment le faire.

### 混合方案:TF-IDF 加权嵌入(TF-IDF intégrations pondérées)

L'objectif de cette étude est de mettre en place des programmes de recherche et de développement de données de base pour les pays tiers.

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

嵌入提供语义能力,TF-IDF 突出稀有词──分类器在池化 (池化) 后的向量上训练──对于标题样本少于约50k的情感、主题和意图分类,这比单独使用其中的任何一种方法效果更好──

## 交付成果(Envoyez-le)

保存为 `outputs/prompt-vectorization-picker.md`- Le numéro de la liste:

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

## 练习(Les exercices)

1. **简单。**L' intégration de l' TF-IDF dans l' L2 est réalisée sur la sortie`cosine_similarity(doc_vec_a, doc_vec_b)` Évaluation du même document avec un score de 1.0, le texte complet ininterrompue avec un score de 0.0♦
2. **中等。**Pour`bag_of_words`添加 `n-gram`支持──参数 `n`                  `n`Pour les autres, il est nécessaire de faire des tests.`["the", "cat", "sat"]`Utilisation `n=2`Ça va aller.`["the cat", "cat sat"]`Le nombre de mots de la langue
3. **困难。**Utilisation GloVe 100d 向量(download一次并缓存) réalisation des programmes de mise en cache TF-IDF 加权嵌入混合方案.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 词袋（BoW） | 词频向量 | 一篇文档中词表各词的计数，舍弃顺序。 |
| 词频（TF） | 词出现频率 | 词在文档中的计数，可选择按文档长度归一化。 |
| 文档频率（DF） | 文档出现频率 | 至少包含该词一次的文档数量。 |
| 逆文档频率（IDF） | 文档频率的逆向度量 | 平滑后的 `log(N / df)`，降低到处都出现的词的权重。 |
| 稀疏向量（Sparse vector） | 大多为零 | 词表通常含 10k-100k 个词；其中大多数不会出现在任意一篇给定文档中。 |
| 余弦相似度（Cosine similarity） | 向量夹角 | L2 归一化向量的点积，1 表示相同，0 表示正交。 |

## 延伸阅读(Profondir la lecture)

- [scikit-learn：文本特征提取（Feature extraction from text）](https://scikit-learn.org/stable/modules/feature_extraction.html#text-feature-extraction): autorité API  référence, avec chaque paramètre
- [Salton, G. 与 Buckley, C.（1988）：自动文本检索中的词项加权方法（Term-weighting approaches in automatic text retrieval）](https://www.sciencedirect.com/science/article/pii/0306457388900210)Le projet de loi sur les droits de l'homme (TF-IDF) a été adopté par le Conseil de sécurité et a été adopté par le Conseil de sécurité et de sécurité.
- [为什么 TF-IDF 仍能胜过嵌入（Why TF-IDF Still Beats Embeddings），Ashfaque Thonikkadavan，Medium](https://medium.com/@cmtwskb/why-tf-idf-still-beats-embeddings-ad85c123e1b2): à partir de 2026 视角解释老方法何时胜出及其原因──
