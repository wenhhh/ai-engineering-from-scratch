# 词袋、TF-IDF 与文本表示(Thùng từ, TF-IDF, và đại diện văn bản)

> Trước tiên tính toán, suy nghĩ lại. Đến năm 2026, trên nhiệm vụ rõ ràng, TF-IDF vẫn có thể vượt qua việc tích hợp.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 01（文本处理，Text Processing），阶段 2 · 02（从零实现线性回归，Linear Regression from Scratch）
**Time:** ~75 分钟

## 问题(Vấn đề)

Mô hình cần số, còn bạn trong tay là chữ.

Mỗi 条自然语言处理 (NLP)流水线 phải trả lời cùng một câu hỏi: làm thế nào để chuyển đổi độ dài biến thể từ từ từ từ thành định chiều dài có thể sử dụng trong phân loại?

Phương pháp sản xuất NLP có nhiều ứng dụng hơn bất kỳ mô hình nhúng nào: phân loại thư rác, phân loại tạp chí khác thường, phân tích cảm xúc trước BM25 và phân tích cảm xúc sớm, cũng như phân tích cơ sở học thuật của NLP trong thập kỷ đầu tiên. Đến năm 2026, các nhà thực hành vẫn chọn nó trước trong các nhiệm vụ phân loại rõ ràng. Nó sẽ nhanh chóng giải thích; khi nhiệm vụ chỉ quan tâm đến việc một từ có xuất hiện hay không, hiệu quả thường là 400M.

本课先从零实现词袋 (Bāg of Words, BoW), tái实现 TF-IDF; tiếp theo trình bày một chút-làm thế nào để làm việc tương tự bằng 3行代码, cuối cùng giải thích những tình huống thất bại sẽ thúc đẩy bạn thay đổi cài đặt.

## 概念(The Concept)

**词袋（Bag of Words，BoW）**舍弃顺序――对每篇文档,统计词表中每词出现的次数――向量长度就是词表大小,位置`i`存放词 `i`Số lượng:

**词频–逆文档频率（Term Frequency–Inverse Document Frequency，TF-IDF）**重新加权词袋── trong mỗi tài liệu có chứa lượng thông tin từ thấp nên giảm trọng lượng; trong toàn bộ bộ bộ thư viện ngôn ngữ hiếm có, nhưng trong một tài liệu có chứa các tín hiệu từ thường xuyên xuất hiện nên tăng trọng lượng──

```math
\begin{aligned}
\text{TF-IDF}(w, d) &= \text{TF}(w, d) \cdot \text{IDF}(w) \\
&= \frac{\mathop{\mathrm{count}}(w \text{ in } d)}{|d|} \cdot \log\frac{N}{\mathop{\mathrm{df}}(w)}
\end{aligned}
```

Trong số đó `TF`是文档内词频(Từ tần số),`df`là văn bản频率(Tần số tài liệu, tức là bao nhiêu篇文档包含该词),`N`Đó là tổng số tài liệu.`log`Quyền hạn của từ phổ biến vẫn còn trong phạm vi giới hạn.

关键性质:两者都会生成坐标轴可解释的稀疏向量 (稀疏向量) . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . .

```figure
bow-tfidf
```

## 动手实现(Construit It)

### 步骤 1:构建词表(Xây dựng từ vựng)

```python
def build_vocab(docs):
    vocab = {}
    for doc in docs:
        for token in doc:
            if token not in vocab:
                vocab[token] = len(vocab)
    return vocab
```

输入: đã分词文档的列表,任意词级分词器均可;本课 `code/main.py`Sử dụng một phiên bản viết nhỏ đơn giản hơn.`{word: index}`字典──稳定的插入顺序 nghĩa là chỉ số 0 đối với các từ gặp nhất trong các tài liệu.

### 步骤 2:词袋(Bộ túi từ)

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

行对应文档,列对应词表索引──元素 `[i][j]`表示词 `j`Trong tài liệu`i`Trong số lần xuất hiện ──文档 1 的 `cat`计数 là hai lần, vì nó thực sự xuất hiện hai lần;`ran`计数为零, vì nó không xuất hiện.

### 步骤 3:词频与文档频率(Từ và tài liệu thường xuyên)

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

Có hai kỹ thuật làm trơn:`(n+1)/(d+1)`避免 `log(x/0)`; cuối cùng của `+1`Bảo đảm trong tất cả các tài liệu có từ vẫn có IDF 1, thay vì 0, phù hợp với các học tập 默认行为──其他实现原始使用的`log(N/df)`                                                                                                                                                                                                                                                              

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

三篇文档,词表含五个词(`the``cat``sat``dog``ran`(■)`the`Trong 3 bài báo xuất hiện, do đó IDF 低;`dog`Chỉ xuất hiện trong một bài viết, do đó IDF cao. Trong bảng thực của hàng ngàn từ, các khối lượng này là hiếm.

### 步骤 5:逐行 L2 归一化(L2 bình thường hóa hàng)

```python
def l2_normalize(matrix):
    out = []
    for row in matrix:
        norm = math.sqrt(sum(x * x for x in row))
        out.append([x / norm if norm else 0 for x in row])
    return out
```

Không làm tròn kết hợp (normalisation) khi, hơn dài các tập tin có khối lượng lớn hơn, sẽ chủ đạo tương đồng độ phân số. L2 归结将每篇文档放到单元超球面上,此时行之间的余弦相似度.

## 实际应用( Sử dụng nó)

Làm việc nhỏ học 提供生产级实现.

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

`CountVectorizer`Một lần调用完成分词、词表构建和词袋表示──`TfidfVectorizer`额外加入 IDF 加权和 L2 归结──两者都回归稀疏矩阵── đối với 100k 篇文档,密版本无法装进内存; 在分类器明确要求密数据前,一直保留稀疏表示──

Các tham số có ảnh hưởng đáng kể đến kết quả:

| 参数 | 作用 |
|-----|--------|
| `ngram_range=(1, 2)` | 包含二元词组（Bigram），通常能改善分类效果。 |
| `min_df=2` | 丢弃出现在少于 2 篇文档中的词，在噪声数据上缩减词表。 |
| `max_df=0.95` | 丢弃出现在超过 95% 文档中的词，无须硬编码列表即可近似移除停用词。 |
| `stop_words="english"` | 使用 scikit-learn 内置停用词列表。是否使用取决于任务，情感分析*不应*移除否定词。 |
| `sublinear_tf=True` | 用 `1 + log(tf)` 代替原始 `tf`，适合某个词在单篇文档中反复出现的情况。 |

### TF-IDF  vẫn thắng trường,截至 2026 年 ((Khi TF-IDF vẫn thắng)

- 垃圾邮件检测、主题标注和日志异常标注── quan trọng là liệu từ có xuất hiện hay không, chứ không phải là sự khác biệt nhỏ trong ngôn ngữ──
- 小数据场景(几百个标注样本) ――TF-IDF 加逻辑回归(Logistic regression) không có chi phí đào tạo trước――
- 任何重视延迟的场景──TF-IDF 加线性模型可在微秒内回答,通过变压器为文档生成嵌入则需要10-100ms──
- 必须解释预测结果的系统──查看分类器系数,正向重量最高的词就是预测原因──

### TF-IDF 何时失效 ((Khi TF-IDF thất bại)

Một loại thất bại là đối với ngữ nghĩa nhìn không thấy.

-  Bộ phim không tốt cả.(这部电影一点也不好。)
-  Bộ phim rất tuyệt vời.

Một bài là bình luận tiêu cực, một bài là bình luận chính xác.`{the, movie, was}`词袋分类器 phải nhớ:`good` gần xuất hiện `not`会翻转标签──数据足够时它能学到这一点, nhưng luôn luôn không như hiểu được mô hình của quy tắc xử lý tự nhiên──

Một khác là khi có một từ xuất hiện trong quá trình diễn tả ngoài từ.`Zoomer-approved`,就不知道如何处理──子词嵌入 (第4 课) có thể đối phó,TF-IDF 不行──

### 混合方案:TF-IDF 加权嵌入(TF-IDF được tích hợp trọng lượng)

2026 面向中等数据规模分类的实用默认方案:将 TF-IDF 权重用作词嵌入上的注意力 (注)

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

嵌入提供语义能力,TF-IDF 突出稀有词──分类器在池化(Pooling) 后的向量上训练──对于标签样本少于约50k情感、主题和意图分类,这比单独使用其中的任何一种方法效果更好──

## 交付成果(Ship It)

保存为 `outputs/prompt-vectorization-picker.md`- Có thể là:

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

## 练习(Các bài tập)

1. **简单。**Trong L2  thu nhập sau khi kết hợp TF-IDF  thực hiện trên xuất khẩu `cosine_similarity(doc_vec_a, doc_vec_b)`▽验证 cùng tài liệu điểm số là 1.0, từ表 hoàn toàn không tương quan
2. **中等。**Vì vậy`bag_of_words`添加 `n-gram`支持──参数 `n`生成 `n`元词组的计数──测试对 `["the", "cat", "sat"]`Sử dụng `n=2`时,能得到 `["the cat", "cat sat"]`                                                                                                                                                                                                                                                              
3. **困难。**Sử dụng GloVe 100d 向量(download一次并缓存) thực hiện các chương trình hỗn hợp TF-IDF 加权嵌入混合方案── trên 20 Newsgroups dữ liệu tập hợp, sẽ phân loại tỷ lệ chính xác với các đơn thuần TF-IDF、 đơn thuần trung bình giá trị tích hợp嵌入比较, báo cáo các phương pháp trong những trường hợp nào thắng out──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 词袋（BoW） | 词频向量 | 一篇文档中词表各词的计数，舍弃顺序。 |
| 词频（TF） | 词出现频率 | 词在文档中的计数，可选择按文档长度归一化。 |
| 文档频率（DF） | 文档出现频率 | 至少包含该词一次的文档数量。 |
| 逆文档频率（IDF） | 文档频率的逆向度量 | 平滑后的 `log(N / df)`，降低到处都出现的词的权重。 |
| 稀疏向量（Sparse vector） | 大多为零 | 词表通常含 10k-100k 个词；其中大多数不会出现在任意一篇给定文档中。 |
| 余弦相似度（Cosine similarity） | 向量夹角 | L2 归一化向量的点积，1 表示相同，0 表示正交。 |

## 延伸阅读(Vì tiếp tục đọc)

- [scikit-learn：文本特征提取（Feature extraction from text）](https://scikit-learn.org/stable/modules/feature_extraction.html#text-feature-extraction): quyền API 参考,附各参数说明。
- [Salton, G. 与 Buckley, C.（1988）：自动文本检索中的词项加权方法（Term-weighting approaches in automatic text retrieval）](https://www.sciencedirect.com/science/article/pii/0306457388900210): để TF-IDF trong thập kỷ tiếp theo trở thành một bài luận được chọn lựa
- [为什么 TF-IDF 仍能胜过嵌入（Why TF-IDF Still Beats Embeddings），Ashfaque Thonikkadavan，Medium](https://medium.com/@cmtwskb/why-tf-idf-still-beats-embeddings-ad85c123e1b2)Từ năm 2026: 视角解释 Old method何时胜出及其原因──
