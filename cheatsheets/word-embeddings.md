---
id: word-embeddings
title: Word2Vec、GloVe 与 FastText
code: WG
subtitle: 词频统计、TF-IDF 加权、稠密词向量训练以及稀有词的子词切分；附课程原生 Python 实现。
hue: 25
sources: phases/05-nlp-foundations-to-advanced/02-bag-of-words-tfidf, phases/05-nlp-foundations-to-advanced/03-word-embeddings-word2vec, phases/05-nlp-foundations-to-advanced/04-glove-fasttext-subword
source_hash: 0383ae27ed824c5a
---

## 负采样跳字模型（Skip-gram）
type: architecture
from: phases/05-nlp-foundations-to-advanced/03-word-embeddings-word2vec/docs/en.md

```arch
node | in | 1,1 | one-hot(center) | 词表长度维度 | client
node | w | 2,1 | W | 中心词表，训练后保留 | store
node | h | 3,1 | hidden | d 维向量，无非线性 | process
node | wp | 2,2 | W' | 上下文词表 | store
node | out | 4,1 | sigmoid 分数 | 1 个正样本与 k 个负样本 | model
edge | in | w |
edge | w | h | 查表
edge | h | out | 点积
edge | wp | out | u_pos, u_negs
```

## 单步训练：train_pair
type: flow
from: phases/05-nlp-foundations-to-advanced/03-word-embeddings-word2vec/code/main.py, phases/05-nlp-foundations-to-advanced/03-word-embeddings-word2vec/docs/en.md

1. **样本对**: `skipgram_pairs` 枚举窗口 `window` 内的全部 `(center, context)` 词对。
2. **负采样**: 随机抽取 `k_neg` 个词编号，排除中心词与正上下文词。
3. **打分**: `sigmoid(v_c @ u_pos)` 应接近 1，而 `sigmoid(u_negs @ v_c)` 应接近 0。
4. **误差**: `pos_err` 为正样本预测减去 1.0，`neg_errs` 直接等于负样本预测值。
5. **更新 W'**: 每个上下文行向量减去 `lr` 乘以误差再乘以 `v_c`。
6. **更新 W**: 中心词对应行向量减去 `lr * grad_center`。

## 代码中的核心任务
type: task-table
span: 2
from: phases/05-nlp-foundations-to-advanced/02-bag-of-words-tfidf/code/main.py, phases/05-nlp-foundations-to-advanced/03-word-embeddings-word2vec/docs/en.md, phases/05-nlp-foundations-to-advanced/04-glove-fasttext-subword/docs/en.md

| 任务 | 代码 |
|---|---|
| 构建词频计数矩阵 | `bag_of_words(docs, vocab)` |
| 单位长度 L2 归一化 TF-IDF | `l2_normalize(tfidf(bow))` |
| 从零训练 Skip-gram | `train(docs, dim=16, window=2, k_neg=5, epochs=100, lr=0.05, seed=0)` |
| 词向量类比查询 | `analogy(vocab, W, "man", "king", "woman")` |
| 统计共现矩阵 | `build_cooccurrence(docs, window=5)` |
| 从零训练 GloVe | `glove_train(vocab, pair_counts, dim=16, epochs=100, lr=0.05, x_max=100, alpha=0.75, seed=0)` |
| 提取 FastText 字符 n-gram | `char_ngrams(word, n_min=3, n_max=6)` |
| 学习并应用 BPE 合并 | `apply_bpe("lowest", learn_bpe(corpus, k_merges=10))` |

## 生产环境常用库
type: annotated-code
lang: python
from: phases/05-nlp-foundations-to-advanced/02-bag-of-words-tfidf/docs/en.md, phases/05-nlp-foundations-to-advanced/03-word-embeddings-word2vec/docs/en.md, phases/05-nlp-foundations-to-advanced/04-glove-fasttext-subword/docs/en.md

```python
tfidf = TfidfVectorizer().fit_transform(docs)  # 计算 IDF 权重并自动做 L2 归一化
model = Word2Vec(sentences, vector_size=100, window=5,
                 min_count=1, sg=1, negative=5, workers=4, epochs=30)
model.wv.most_similar("cat", topn=3)           # 查询最相近的近邻词
fasttext.util.download_model("en", if_exists="ignore")
ft = fasttext.load_model("cc.en.300.bin")
ft.get_word_vector("zoomerapproved")           # 词表外新词（OOV）依然能生成向量
tok = AutoTokenizer.from_pretrained("gpt2")
tok.tokenize("unbelievably tokenized")         # 字符 Ġ 标记单词前导边界
```

## 核心公式
type: concepts
from: phases/05-nlp-foundations-to-advanced/02-bag-of-words-tfidf/docs/en.md, phases/05-nlp-foundations-to-advanced/04-glove-fasttext-subword/docs/en.md

- **TF-IDF**: $\frac{\mathrm{count}(w \text{ in } d)}{|d|} \cdot \log\frac{N}{\mathrm{df}(w)}$。
- **平滑 IDF**: $\log\frac{n+1}{d+1} + 1$；在每篇文档都出现的词其 IDF 保持为 1。
- **余弦相似度**: L2 归一化向量的点积；1 表示同向，0 表示正交。
- **GloVe 拟合目标**: $v_i \cdot v_j + b_i + b_j \approx \log X_{ij}$。
- **GloVe 权重函数**: 当共现小于 `x_max` 时取 $f(x) = (x / x_{max})^{\alpha}$，否则封顶为 1.0。
- **GloVe 最终输出**: `W + W_tilde`，双表相加效果优于单表。
- **FastText 词向量**: 等于该词所有字符 n-gram 向量之和。
- **BPE 词表规模**: 经过 `k` 次合并后共有 `k + 256` 个基础及合并词元。

## 向量化器关键旋钮
type: command-table
from: phases/05-nlp-foundations-to-advanced/02-bag-of-words-tfidf/docs/en.md

| 参数 | 作用 |
|---|---|
| `ngram_range=(1, 2)` | 引入二元词组（bigrams），通常能提升分类效果 |
| `min_df=2` | 丢弃在少于 2 篇文档中出现的罕见词 |
| `max_df=0.95` | 丢弃出现在超过 95% 文档中的高频泛词 |
| `stop_words="english"` | 内置英文停用词表，情感分析任务慎用 |
| `sublinear_tf=True` | 对重复词频改用 `1 + log(tf)` 抑制暴涨 |
| `get_feature_names_out` | 列出稀疏矩阵各列对应的词表特征名 |

## 默认值与常见数值
type: defaults
from: phases/05-nlp-foundations-to-advanced/03-word-embeddings-word2vec/docs/en.md, phases/05-nlp-foundations-to-advanced/04-glove-fasttext-subword/docs/en.md

| 设置项 | 默认值 | 说明 |
|---|---|---|
| gensim `vector_size` | 100 | 稠密词向量常用 100-300 维 |
| gensim `window` | 5 | 课程手写实现默认设为 2 |
| `negative` / `k_neg` | 5 | 每个正样本配对的负样本数量 |
| `sg` | 1 | 启用 Skip-gram，对低频词表现更佳 |
| 初始化标准差 | 0.1 | `rng.normal(0, 0.1, size=(vocab_size, dim))` |
| GloVe `x_max` | 100 | 共现次数达到或超过后权重固定为 1.0 |
| GloVe `alpha` | 0.75 | 压低超高频词对的权重占比 |
| FastText n-gram 长度 | 3 to 6 | 按字符切分，词首尾带 `<` 与 `>` 标记 |

## 故障排查
type: troubleshooting
from: phases/05-nlp-foundations-to-advanced/02-bag-of-words-tfidf/docs/en.md, phases/05-nlp-foundations-to-advanced/03-word-embeddings-word2vec/docs/en.md, phases/05-nlp-foundations-to-advanced/04-glove-fasttext-subword/docs/en.md

| 现象 | 原因 | 解决方法 |
|---|---|---|
| “not good” 与 “excellent” 特征相似 | 词袋模型丢失了词序与否定搭配 | 加入二元词组或改用词嵌入 |
| `Zoomer-approved` 查不到任何向量 | BoW 与 Word2Vec 无法处理未登录词 OOV | 改用 FastText 或 BPE 子词模型 |
| `bank` 的多个语义混成同一个向量 | 静态词向量无法区分多义词 | 升级为上下文动态词嵌入 |
| 长文档总是在相似度排行中霸榜 | 向量行未执行长度归一化 | 应用 `l2_normalize` 做单位长度归一化 |
| 情感判断丢失了否定词信号 | 误用了停用词过滤把否定词删掉 | 情感任务中关闭或保留否定停用词 |
| 词向量范数小于 0.01 或大于 100 | 训练梯度发散或更新公式有 Bug | 标记该模型检查点无效并排查训练 |
| 线上推理静默输出胡言乱语 | 分词器与模型权重词表不匹配 | 严格使用随模型一同发布的原装分词器 |
| 10 万篇文档转稠密矩阵直接内存溢出 | 过早调用 `.toarray()` 转为稠密 | 全程保持稀疏矩阵运算 |

## 缩写词表
type: glossary
from: phases/05-nlp-foundations-to-advanced/02-bag-of-words-tfidf/docs/en.md, phases/05-nlp-foundations-to-advanced/03-word-embeddings-word2vec/docs/en.md, phases/05-nlp-foundations-to-advanced/04-glove-fasttext-subword/docs/en.md

- **BoW**: 词袋模型，仅统计词表词频，完全抛弃词序。
- **TF / DF**: 词项在单篇文档中的出现频率，以及包含该词的文档总数。
- **IDF**: 逆文档频率，用来压低在几乎所有文档中泛滥的常见词权重。
- **CBOW**: 连续词袋模型，由周围上下文词预测中心词。
- **Skip-gram**: 跳字模型，由中心词预测周围上下文词，实战中默认常用。
- **GloVe**: 全局词向量，对全语料词共现统计矩阵做对数分解。
- **OOV**: 词表外未登录词，Word2Vec 与 GloVe 对其无能为力。
- **BPE**: 字节对编码，反复合并最高频的相邻符号对。

## 常见问题
type: qa
from: phases/05-nlp-foundations-to-advanced/02-bag-of-words-tfidf/docs/en.md, phases/05-nlp-foundations-to-advanced/03-word-embeddings-word2vec/docs/en.md, phases/05-nlp-foundations-to-advanced/04-glove-fasttext-subword/docs/en.md

- **什么场景下 TF-IDF 依然占优？** 垃圾邮件过滤、主题识别、日志分析、小样本、超低延迟及可解释性要求高的场景。
- **为什么需要负采样？** 对 10 万词表做完整 Softmax 太慢，负采样将其简化为几个二分类任务。
- **为什么词向量类比能成立？** `king - man` 提取出了“皇室”语义方向，再加到 `woman` 上就指向 `queen`。
- **选 GloVe 还是 FastText？** 存在拼写错误、新造词或构词丰富的语言选 FastText。
- **微调大模型时需要自己重训分词器吗？** 不需要，必须沿用预训练模型自带的分词器。

## 实用提示
type: tips
from: phases/05-nlp-foundations-to-advanced/02-bag-of-words-tfidf/docs/en.md, phases/05-nlp-foundations-to-advanced/03-word-embeddings-word2vec/docs/en.md, phases/05-nlp-foundations-to-advanced/04-glove-fasttext-subword/docs/en.md

- 标注样本不足 500 条时，先搭建一条 TF-IDF 基线。
- 标注数据低于约 5 万条时，可尝试用 TF-IDF 加权聚合词向量。
- 不要只凭词类比准确率评判词向量优劣，务必加上下游任务评测。
- 实际工程中直接下载开源预训练向量，几乎不必自己从头训 Word2Vec。
- GPT、BERT 与 T5 等主流分词器通常学习 3 万至 10 万次合并规则。
