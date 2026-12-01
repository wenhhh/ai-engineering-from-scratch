# 词袋、TF-IDF 与文本表示(शब्दों का बैग, TF-IDF, और पाठ प्रतिनिधित्व)

> पहले गणना, फिर से सोचें. 2026 तक, सीमाओं के स्पष्टीकरण के लिए, टीएफ-आईडीएफ अभी भी शामिल होने में सफल होगा।

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 01（文本处理，Text Processing），阶段 2 · 02（从零实现线性回归，Linear Regression from Scratch）
**Time:** ~75 分钟

## 问题(प्रश्न)

मॉडल को संख्याओं की आवश्यकता होती है, और आपके हाथ में एक अक्षर है।

प्रत्येक प्राकृतिक भाषा प्रसंस्करण (NLP) प्रवाह जल लाइन को एक ही प्रश्न का उत्तर देना चाहिएः कैसे लांघता परिवर्तनीय शब्द प्रवाह को वर्गीकृत उपकरणों के लिए उपलब्ध निश्चित लांघता वेटमेंट में परिवर्तित किया जाए? इस क्षेत्र में सबसे पहले अपनाया गया उत्तर, सबसे सरल उपलब्ध विधि हैः

इस प्रकार के वेक्टर-सहन उत्पादन एनएलपी  अनुप्रयोग किसी भी एम्बेडेड मॉडल से अधिक हैंः कचरा मेल                                                                                                                                                                                                                                                  

इस वर्ग में पहले से शून्य से शब्द के बोग्ग को पुनः लागू करना है, फिर TF-IDF को पुनः लागू करना है, फिर से दिखाएं कि कैसे तीन लाइन कोड के साथ एक ही काम पूरा करना है, अंत में बताएं कि कौन से विफलताएं आपको इसे बदलने के लिए प्रेरित करेंगी।

## 概念(कन्सेप्ट)

**词袋（Bag of Words，BoW）**舍弃顺序──对每篇文档,统计词表中每词出现的次数──向量长度就是词表大小,位置 `i`存放词 `i`की गणना

**词频–逆文档频率（Term Frequency–Inverse Document Frequency，TF-IDF）**भारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभारभार

```math
\begin{aligned}
\text{TF-IDF}(w, d) &= \text{TF}(w, d) \cdot \text{IDF}(w) \\
&= \frac{\mathop{\mathrm{count}}(w \text{ in } d)}{|d|} \cdot \log\frac{N}{\mathop{\mathrm{df}}(w)}
\end{aligned}
```

उनमें से `TF`है文档内词频(शर्त आवृत्ति),`df`↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑ ↑`N`                                                                                                                                                                                                                                                              `log`सामान्य रूप से शब्द का भार सीमित है।

关键性质:两者都会产生坐标轴可解释的稀疏向量 (稀疏向量)                                                                                                                                                                                                                                                  

```figure
bow-tfidf
```

## 动手实现(यह निर्माण)

### 步骤 1:构建词表(शब्द संग्रह का निर्माण)

```python
def build_vocab(docs):
    vocab = {}
    for doc in docs:
        for token in doc:
            if token not in vocab:
                vocab[token] = len(vocab)
    return vocab
```

输入:已分词文档的列表,任意词级分词器均可;本课 `code/main.py`एक सरलीकृत अनुवाद संस्करण का उपयोग करेंः`{word: index}`字典──稳定的插入顺序 索引 0 对应第一篇文档中最先遇到的词──不同实现约定不同,skikit-learn 按字母顺序排序──

### 步骤 2:词袋(शब्दों का बैग)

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

行对应文档,列对应词表索引──元素 `[i][j]`表示词 `j`दस्तावेज में `i`मध्यप्रभावित घटनाओं की संख्या ──文档 1 的 `cat`计数是两次,因为它确实出现了两次;文档 0 的 `ran`计数为零, क्योंकि यह नहीं आया है.

### 步骤 3:词频与文档频率(शब्द आवृत्ति और दस्तावेज़ आवृत्ति)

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

यहाँ दो उल्लेखनीय चिकनाई (Smoothing) तकनीकें हैंः`(n+1)/(d+1)`避免 `log(x/0)`;末尾 के `+1`यह सुनिश्चित करें कि सभी दस्तावेजों में जो शब्द दिखाई देते हैं वे अभी भी IDF 1 के बजाय 0 के साथ हैं।`log(N/df)`दो प्रकार के हैं, सरल संस्करण अधिक उपयोग में आसान है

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

三篇文档,词表含五个词(`the``cat``sat``dog``ran`)。`the`में तीनों में से सभी दिखाई दिए, इसलिए आईडीएफ 低;`dog`केवल एक लेख में दिखाई देता है, इसलिए आईडीएफ का उच्च  हजारों शब्दों के वास्तविक शब्दों में, ये मात्रा दुर्लभ हैं अधिकांश तत्व शून्य हैं

### 步骤 5:逐行 L2 归一化(L2 सामान्यीकरण पंक्तियों)

```python
def l2_normalize(matrix):
    out = []
    for row in matrix:
        norm = math.sqrt(sum(x * x for x in row))
        out.append([x / norm if norm else 0 for x in row])
    return out
```

                                                                                                                                                                                                                                                              

## 实际应用(इसे उपयोग करें)

स्किट-लर्निंग 提供生产级实现──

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

`CountVectorizer`एक बार调用完成分词、词表构建和词袋表示──`TfidfVectorizer`额外加入 IDF 加权和 L2 归结──都返回稀疏矩阵── 100k 篇文档,密版本无法装进内存;在分类器明确要求密数据前,一直保留稀疏表示──

परिणामों को प्रभावित करने वाले महत्वपूर्ण पैरामीटरः

| 参数 | 作用 |
|-----|--------|
| `ngram_range=(1, 2)` | 包含二元词组（Bigram），通常能改善分类效果。 |
| `min_df=2` | 丢弃出现在少于 2 篇文档中的词，在噪声数据上缩减词表。 |
| `max_df=0.95` | 丢弃出现在超过 95% 文档中的词，无须硬编码列表即可近似移除停用词。 |
| `stop_words="english"` | 使用 scikit-learn 内置停用词列表。是否使用取决于任务，情感分析*不应*移除否定词。 |
| `sublinear_tf=True` | 用 `1 + log(tf)` 代替原始 `tf`，适合某个词在单篇文档中反复出现的情况。 |

### TF-IDF  अभी भी जीतने का परिदृश्य,截至2026年(जब TF-IDF अभी भी जीतता है)

- 垃垃邮检测、主题标注和日志异常标注── महत्वपूर्ण शब्द का उद्भव होना है, न कि सूक्ष्म भाषाई अंतर──
- 小数据场景(几百个标注样本) ――TF-IDF 加逻辑回归(लॉजिस्टिक रेग्रिशन) कोई पूर्व प्रशिक्षण लागत नहीं。
- 任何重视延迟的场景──TF-IDF 加线性模型可在微秒内回答,通过变压器为文档生成嵌入则需要10-100ms──
- 必须解释预测结果的系统──查看分类器系数,正向重量最高的词就是预测原因──

### TF-IDF 何時失效 (जब TF-IDF विफल हो जाता है)

एक प्रकार का अपयश है, जो कि निम्नलिखित दो दस्तावेजों को ध्यान में रखते हुए किया जाता हैः

- फिल्म बिल्कुल भी अच्छा नहीं था.(
- फिल्म बहुत बढ़िया था.(

एक अनुच्छेद नकारात्मक है, एक अनुच्छेद सकारात्मक है।`{the, movie, was}`词袋分类器 को याद रखना चाहिएः`good` निकटता में `not`                                                                                                                                                                                                                                                              

另一种失效是推理时出现词表外词 (शब्द)                                                                                                                                                                                                                                                       `Zoomer-approved`,就不知道如何处理──子词嵌入 (第4 课)

### 混合方案:TF-IDF 加权嵌入(TF-IDF भारित एम्बेडमेंट)

2026 साल के मध्य स्तर के डेटा के आकार में अंतर: TF-IDF पर ध्यान देना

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

嵌入提供语义能力,TF-IDF 突出稀有词──分类器在池化中 (Pooling) के बाद के वेक्टर पर प्रशिक्षण──

## 交付成果(जहाज यह)

保存为 `outputs/prompt-vectorization-picker.md`:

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

## 练习(अनुশীলन)

1. **简单。**L2 归结后的TF-IDF 输出上实现 `cosine_similarity(doc_vec_a, doc_vec_b)`验证 समान दस्तावेज स्कोर 1.0, शब्द表完全不相交的文档 स्कोर 0.0──
2. **中等。**`bag_of_words`添加 `n-gram`支持──参数 `n`生成 `n`元词组的计数──测试对 `["the", "cat", "sat"]`उपयोग `n=2`时,能得到 `["the cat", "cat sat"]`                                                                                                                                                                                                                                                              
3. **困难。**ग्लोवे 100d 向量 (download once并缓存) का उपयोग करके उपरोक्त TF-IDF के लिए उपयोग किया जाता है।

## 关键术语(की शर्तें)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 词袋（BoW） | 词频向量 | 一篇文档中词表各词的计数，舍弃顺序。 |
| 词频（TF） | 词出现频率 | 词在文档中的计数，可选择按文档长度归一化。 |
| 文档频率（DF） | 文档出现频率 | 至少包含该词一次的文档数量。 |
| 逆文档频率（IDF） | 文档频率的逆向度量 | 平滑后的 `log(N / df)`，降低到处都出现的词的权重。 |
| 稀疏向量（Sparse vector） | 大多为零 | 词表通常含 10k-100k 个词；其中大多数不会出现在任意一篇给定文档中。 |
| 余弦相似度（Cosine similarity） | 向量夹角 | L2 归一化向量的点积，1 表示相同，0 表示正交。 |

## 延伸阅读( आगे पढ़ना)

- [scikit-learn：文本特征提取（Feature extraction from text）](https://scikit-learn.org/stable/modules/feature_extraction.html#text-feature-extraction): अधिकार एपीआई 参考,附各参数说明。
- [Salton, G. 与 Buckley, C.（1988）：自动文本检索中的词项加权方法（Term-weighting approaches in automatic text retrieval）](https://www.sciencedirect.com/science/article/pii/0306457388900210): TF-IDF के बाद के दशक में एक आदर्श विकल्प बने।
- [为什么 TF-IDF 仍能胜过嵌入（Why TF-IDF Still Beats Embeddings），Ashfaque Thonikkadavan，Medium](https://medium.com/@cmtwskb/why-tf-idf-still-beats-embeddings-ad85c123e1b2): 2026 से 视角解释老方法何时胜出及其原因──
