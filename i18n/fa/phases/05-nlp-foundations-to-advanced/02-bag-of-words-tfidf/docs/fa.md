# 词袋、TF-IDF 与文本表示(کيس کلمات، TF-IDF و تمثیل متن)

> پیششمیر، دوباره فکر کنید. تا سال 2026، در ماموریت های مشخص،TF-IDF هنوز می تواند از طریق ایمبدن (درگیری) غلبه کند.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 01（文本处理，Text Processing），阶段 2 · 02（从零实现线性回归，Linear Regression from Scratch）
**Time:** ~75 分钟

## 问题(مشکل)

مدل به اعداد نیاز داره و تو حرفی هست

هر条自然语言处理 (NLP)流水线 باید به یک سوال پاسخ دهد: چگونه طول قابل تغییر را به طول قابل استفاده در دسته بندی ها تبدیل کنیم؟ اولین راه حل مورد استفاده در این زمینه، ساده ترین روش قابل استفاده است:

این نوع تولید NLP در طول دهه های اولیه از تولید NLP استفاده می شود که از هر مدل ورودی استفاده می شود: ردیف پست های کثیف، دسته بندی موضوعات، بررسی نامعلوم، بررسی احساسات اولیه قبل از BM25 و همچنین آزمایشات اولیه NLP. تا سال 2026، متخصصان در زمینه وظایف طبقه بندی مشخصی، هنوز هم آن را انتخاب می کنند.

本课先从零实现词袋 (Bog of Words,BoW) ،再实现 TF-IDF; سپس نشان دهید چگونه با سه کد کار را انجام دهید.

## مفهوم

**词袋（Bag of Words，BoW）**舍弃顺序──对每篇文档,统计词表中每词出现的次数──向量长度就是词表大小,位置 `i`存放词 `i`تعداد...

**词频–逆文档频率（Term Frequency–Inverse Document Frequency，TF-IDF）**重新加权词袋── در هر سندی که در آن ها وجود دارد، مقدار اطلاعات کلمات کم، باید وزن را کاهش دهد؛ در کل سندی که در یک سندی به طور مکرر وجود دارد، باید وزن را افزایش دهد.

```math
\begin{aligned}
\text{TF-IDF}(w, d) &= \text{TF}(w, d) \cdot \text{IDF}(w) \\
&= \frac{\mathop{\mathrm{count}}(w \text{ in } d)}{|d|} \cdot \log\frac{N}{\mathop{\mathrm{df}}(w)}
\end{aligned}
```

در میان آنها`TF`是文档内词频(تردد اصطلاحی)`df`در این مقاله، در مورد "درست های مختلف" در مورد "درست های مختلف" توضیح داده شده است.`N`. . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . .`log`تا قدرت کلمه ی رایج در محدودیتی محدود باشد.

关键性质:两者都会产生坐标轴可解释的稀疏向量 (稀疏向量)                                                                                                                                                                                                                                                  

```figure
bow-tfidf
```

## 动手实现(بنیادش کنید)

### 步骤 1:构建词表(بنیاد ذخایر لغات)

```python
def build_vocab(docs):
    vocab = {}
    for doc in docs:
        for token in doc:
            if token not in vocab:
                vocab[token] = len(vocab)
    return vocab
```

输入:已分词文档的列表,任意词级分词器均可;本课 `code/main.py`استفاده از یک ترجمه ساده شده`{word: index}`字典──稳定的插入顺序意味着索引 0 对应第一篇文档中最先遇到的词──不同实现约定不同,scikit-learn 按字母顺序排序──

### 步骤 2:词袋(کيس کلمات)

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

行对应文档,列对应词表索引──元素 `[i][j]`表示词 `j`در پرونده`i`تعداد موارد ظاهر شده در میان`cat`计数是两次,因为它确实出现了两次;文档 0 的 `ran`计数为零, چون ظاهر نشد.

### 步骤 3:词频与文档频率(در طول زمان و در طول اسناد)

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

دو تا از روش های ساده و ساده ای که باید توضیح داده شود وجود دارد:`(n+1)/(d+1)`避免 `log(x/0)`؛ آخرين`+1`تضمین که در تمام اسناد موجود کلمه ای هنوز هم IDF 1 است، نه 0، با استفاده از یادگیری کوچک 默认 مطابق است.`log(N/df)` دو نوع قابل استفاده، نسخه ساده تر استفاده می شود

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

三篇文档,词表含五个词(`the``cat``sat``dog``ran`)`the`در سه مورد هم وجود دارد، بنابراین ارتش اسرائیلی پایین است.`dog`در میان کلمات واقعی که شامل هزاران کلمه هستند، این قطعات نادر هستند. حتی در این مثال از اسباب بازی، کلمات دارای تفاوت نیز برجسته می شوند.

### 步骤 5:逐行 L2 归一化(L2- عادی سازی ردیف)

```python
def l2_normalize(matrix):
    out = []
    for row in matrix:
        norm = math.sqrt(sum(x * x for x in row))
        out.append([x / norm if norm else 0 for x in row])
    return out
```

                                                                                                                                                                                                                                                              

## 实际应用(استفاده کنید)

آموزش و پرورش  ارائه مرحله تولید تحقق 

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

`CountVectorizer`یک دفعه استفاده از تکمیل分词、词表构建和词袋表示。`TfidfVectorizer`额外加入 IDF 加权和 L2 归归化──都返回稀疏矩阵──对100k篇文档,密版本无法装进内存;在分类器明确要求密数据前,一直保留稀疏表示──

برای نتایج تاثیرات قابل توجهی:

| 参数 | 作用 |
|-----|--------|
| `ngram_range=(1, 2)` | 包含二元词组（Bigram），通常能改善分类效果。 |
| `min_df=2` | 丢弃出现在少于 2 篇文档中的词，在噪声数据上缩减词表。 |
| `max_df=0.95` | 丢弃出现在超过 95% 文档中的词，无须硬编码列表即可近似移除停用词。 |
| `stop_words="english"` | 使用 scikit-learn 内置停用词列表。是否使用取决于任务，情感分析*不应*移除否定词。 |
| `sublinear_tf=True` | 用 `1 + log(tf)` 代替原始 `tf`，适合某个词在单篇文档中反复出现的情况。 |

### TF-IDF  هنوز هم برنده است، تا سال 2026

- 垃垃邮检测、主题标注和日志异常标注── مهم این است که آیا کلمات ظاهر می شوند، نه تفاوت های جزئی در زبان──
- ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓
- 任何重视延迟的场景──TF-IDF 加线性模型可在微秒内回答,通过变压器为文档生成嵌入则需要10-100ms──
- 必须解释预测结果的系统──查看分类器系数,正向重量最高的词就是预测原因──

### TF-IDF 何时失效 ((وقتی TF-IDF شکست می خورد)

یک نوع ناکامی در نظر گرفتن و ندیدن است.

- فیلم اصلاً خوب نبود.(
- فلم عالی بود.(

یک条是负面评论, یک条是正面评论.`{the, movie, was}`词袋分类器 باید به یاد داشته باشد:`good` نزدیک ظهور `not`به اندازه کافی داده می تواند به این نکته برسد، اما همیشه نمی توان از طریق درک مدل قانون جملات به طور طبیعی پردازش کرد.

另一种失效是推理时出现词表外词 ()                                                                                                                                                                                                                                                       `Zoomer-approved`،就不知道如何处理──子词嵌入 (第4 课) می تونم با این موضوع مقابله کنم،TF-IDF 不行──

### 混合方案:TF-IDF 加权嵌入(TF-IDF گنجانده شده وزن)

در سال 2026 به سمت متوسط و متوسط حجم داده ها در بخش های مختلف از برنامه های کاربردی:将 TF-IDF 权重用作词嵌入上的注意力 (注意)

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

嵌入提供语义能力,TF-IDF 突出稀有词──分类器在池化中 ([[سبزیدن]]) 后的向量上训练──对于标签样本少于约50k 情感、主题和意图分类, this is better than single use of any of these methods △

## 交付成果(باده اش)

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

## تمرینات

1. **简单。**در L2                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `cosine_similarity(doc_vec_a, doc_vec_b)` تجربیات مشابهی در سند 1.0, کلمات کامل با هم تفاوت ندارد در سند 0.0♦
2. **中等。**برای`bag_of_words`添加 `n-gram`支持。参数 `n`生成 `n`元词组的计数――测试对 `["the", "cat", "sat"]`استفاده کنید`n=2`时,能得到 `["the cat", "cat sat"]`                                                                                                                                                                                                                                                              
3. **困难。**استفاده از GloVe 100d 向量(下载一次并缓存) برای تحقق این طرح های مخلوط TF-IDF 加权嵌入混合方案.

## 关键术语(شهرهای کلیدی)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 词袋（BoW） | 词频向量 | 一篇文档中词表各词的计数，舍弃顺序。 |
| 词频（TF） | 词出现频率 | 词在文档中的计数，可选择按文档长度归一化。 |
| 文档频率（DF） | 文档出现频率 | 至少包含该词一次的文档数量。 |
| 逆文档频率（IDF） | 文档频率的逆向度量 | 平滑后的 `log(N / df)`，降低到处都出现的词的权重。 |
| 稀疏向量（Sparse vector） | 大多为零 | 词表通常含 10k-100k 个词；其中大多数不会出现在任意一篇给定文档中。 |
| 余弦相似度（Cosine similarity） | 向量夹角 | L2 归一化向量的点积，1 表示相同，0 表示正交。 |

## 延伸阅读( ادامه مطلب)

- [scikit-learn：文本特征提取（Feature extraction from text）](https://scikit-learn.org/stable/modules/feature_extraction.html#text-feature-extraction): اختیار API 参考,附各参数说明。
- [Salton, G. 与 Buckley, C.（1988）：自动文本检索中的词项加权方法（Term-weighting approaches in automatic text retrieval）](https://www.sciencedirect.com/science/article/pii/0306457388900210): اجازه دهید TF-IDF در دهه بعد به عنوان یک مقالۀ انتخاب شده تبدیل شود
- [为什么 TF-IDF 仍能胜过嵌入（Why TF-IDF Still Beats Embeddings），Ashfaque Thonikkadavan，Medium](https://medium.com/@cmtwskb/why-tf-idf-still-beats-embeddings-ad85c123e1b2): از سال 2026 视角解释 Old method何时胜出及其原因──
