---
id: text-processing-classic
title: 经典文本处理与 TF-IDF
code: CT
subtitle: 分词、词干提取、词形还原、词频统计、TF-IDF 加权、情感分类，以及使用 LDA 或 BERTopic 提取主题。
hue: 30
sources: phases/05-nlp-foundations-to-advanced/01-text-processing, phases/05-nlp-foundations-to-advanced/02-bag-of-words-tfidf, phases/05-nlp-foundations-to-advanced/05-sentiment-analysis, phases/05-nlp-foundations-to-advanced/15-topic-modeling
source_hash: 8993666a55a0debd
---

## 经典文本处理流水线
type: flow
from: phases/05-nlp-foundations-to-advanced/01-text-processing/docs/en.md, phases/05-nlp-foundations-to-advanced/02-bag-of-words-tfidf/docs/en.md, phases/05-nlp-foundations-to-advanced/05-sentiment-analysis/docs/en.md

1. **Tokenize**: 将字符串切分为词元，并将标点保留为独立词元。
2. **Stem or lemmatize**: 追求速度用词干提取（Stemming）；语义关键时带词性标签做词形还原。
3. **Negation scope**: 将否定词后直至标点为止的词元加上 `NOT_` 前缀。
4. **Count**: 构造词袋（BoW）矩阵：每行一篇文档，每列一个词表词。
5. **Weight**: TF-IDF 压低高频常见词权重；对行做 L2 归一化使余弦等价于点积。
6. **Classify**: 朴素贝叶斯作基线，逻辑回归用于生产。
7. **Evaluate**: 报告各类别精确率与召回率、宏平均 F1 与混淆矩阵。

## 代码中的任务函数
type: task-table
span: 2
from: phases/05-nlp-foundations-to-advanced/01-text-processing/code/main.py, phases/05-nlp-foundations-to-advanced/02-bag-of-words-tfidf/code/main.py, phases/05-nlp-foundations-to-advanced/05-sentiment-analysis/docs/en.md, phases/05-nlp-foundations-to-advanced/15-topic-modeling/code/main.py

| 任务 | 代码 |
|---|---|
| 分词、词干与词形还原 | `preprocess(text, pos_tagger=demo_pos_tagger)` |
| Porter 第 1a 步词干提取 | `stem_step_1a(word)` |
| 带回退的查表词形还原 | `lemmatize(word, pos)` |
| 构建词频计数矩阵 | `bag_of_words(docs, build_vocab(docs))` |
| 单位球面上的 TF-IDF 行向量 | `l2_normalize(tfidf(bow))` |
| 标记否定作用域 | `apply_negation(tokens)` |
| 朴素贝叶斯分类基线 | `train_nb(docs_by_class, vocab, alpha=1.0)` |
| 折叠吉布斯采样 LDA | `collapsed_gibbs_lda(docs, n_topics=3, n_iters=300, seed=42)` |

## NLTK：分词、词干与词形还原
type: annotated-code
lang: python
from: phases/05-nlp-foundations-to-advanced/01-text-processing/docs/en.md

```python
nltk.download("punkt_tab")
nltk.download("wordnet")
nltk.download("averaged_perceptron_tagger_eng")
tokens = word_tokenize(text)                      # 处理缩写与 Unicode 文本
stems = [PorterStemmer().stem(t) for t in tokens] # 完整运行五阶段规则
tagged = pos_tag(tokens)                          # Penn Treebank 词性标注
lemmatizer = WordNetLemmatizer()
lemmas = [lemmatizer.lemmatize(t, nltk_pos_to_wordnet(tag)) for t, tag in tagged]  # V>v J>a R>r 其余取 n
```

## scikit-learn 情感分析基线
type: annotated-code
lang: python
from: phases/05-nlp-foundations-to-advanced/05-sentiment-analysis/docs/en.md

```python
pipe = Pipeline([
    ("tfidf", TfidfVectorizer(
        ngram_range=(1, 2),       # 二元词组，使 not_good 成为独立特征
        min_df=2,
        sublinear_tf=True,        # 抑制重复词频的线性膨胀
        stop_words=None)),        # 保留否定词不剔除
    ("clf", LogisticRegression(C=1.0, max_iter=1000)),
])
pipe.fit(X_train, y_train)
print(pipe.score(X_test, y_test))  # 开启这三项参数在 SST-2 上可达 75%–85%
```

## 向量化器关键旋钮
type: command-table
from: phases/05-nlp-foundations-to-advanced/02-bag-of-words-tfidf/docs/en.md

| 参数或调用 | 作用 |
|---|---|
| `CountVectorizer()` | 一次完成分词、建词表与词袋计数 |
| `TfidfVectorizer()` | 附加 IDF 加权与 L2 行归一化 |
| `ngram_range=(1, 2)` | 引入二元词组，通常可提升分类效果 |
| `min_df=2` | 过滤出现少于 2 篇文档的低频词 |
| `max_df=0.95` | 过滤出现在超过 95% 文档中的高频词 |
| `stop_words="english"` | 内置英文停用词表，情感分析慎用 |
| `sublinear_tf=True` | 使用 `1 + log(tf)` 替代原始 `tf` |
| `get_feature_names_out()` | 按列顺序返回完整词表列表 |

## 主题模型实现
type: annotated-code
lang: python
from: phases/05-nlp-foundations-to-advanced/15-topic-modeling/docs/en.md

```python
cv = CountVectorizer(max_features=max_features, stop_words="english",
                     min_df=2, max_df=0.9)   # LDA 必须输入原始词频计数
X = cv.fit_transform(documents)
lda = LatentDirichletAllocation(n_components=n_topics, random_state=42,
                                max_iter=50, learning_method="online")
doc_topic = lda.fit_transform(X)           # (n_docs, n_topics)，每行之和为 1
topic_model = BERTopic(
    embedding_model="sentence-transformers/all-MiniLM-L6-v2",
    min_topic_size=15)                     # 库默认值为 10
topics, probs = topic_model.fit_transform(documents)
info = topic_model.get_topic_info()       # 主题 -1 为离群噪声桶
```

## 核心公式
type: concepts
from: phases/05-nlp-foundations-to-advanced/02-bag-of-words-tfidf/docs/en.md, phases/05-nlp-foundations-to-advanced/05-sentiment-analysis/docs/en.md, phases/05-nlp-foundations-to-advanced/15-topic-modeling/docs/en.md

- **TF-IDF**: $\frac{\mathrm{count}(w \text{ in } d)}{|d|} \cdot \log\frac{N}{\mathrm{df}(w)}$。
- **平滑 IDF**: $\log\frac{n + 1}{d + 1} + 1$，出现在每篇文档中的词 IDF 仍保留为 1。
- **L2 行归一化**: 每行除以自身范数，防止长文档在相似度中占主导。
- **朴素贝叶斯**: 对数先验加 $\log P(\text{word} \mid \text{class})$ 之和，取最大值类别。
- **拉普拉斯平滑**: $(\mathrm{count} + \alpha) / (\mathrm{total} + \alpha |V|)$，消除零概率。
- **逻辑回归**: 对 $Xw + b$ 取 sigmoid，大于等于 0.5 判为正类 1。
- **宏平均 F1（Macro-F1）**: 各类别 F1 的等权算术平均。
- **c_v 一致性**: 高频词对的 NPMI 余弦相似度，越高越好。

## 默认参数
type: defaults
from: phases/05-nlp-foundations-to-advanced/05-sentiment-analysis/docs/en.md, phases/05-nlp-foundations-to-advanced/15-topic-modeling/docs/en.md, phases/05-nlp-foundations-to-advanced/15-topic-modeling/code/main.py

| 设置项 | 默认值 | 说明 |
|---|---|---|
| 朴素贝叶斯 `alpha` | 1.0 | 教学默认值；工程实践常取 0.01 |
| 逻辑回归 `l2` | 0.01 | 由此起步调参；稀疏特征极易过拟合 |
| 逻辑回归 `epochs`, `lr` | 500 | 学习率为 0.05 |
| 逻辑回归 `C` | 1.0 | scikit-learn 中配合 `max_iter=1000` |
| BERTopic `min_topic_size` | 10 | 超过 10,000 篇文档建议设为 50 或 100 |
| 吉布斯采样 `alpha`, `beta` | 0.1 | `beta` 为 0.01，二者皆须大于零 |
| 吉布斯采样 `n_iters` | 200 | 课程演示脚本运行 300 轮 |
| 主题数量启发式 | `max(5, round(sqrt(n_docs)))` | 40,000 篇以内封顶 200 |

## 故障排查
type: troubleshooting
from: phases/05-nlp-foundations-to-advanced/01-text-processing/docs/en.md, phases/05-nlp-foundations-to-advanced/02-bag-of-words-tfidf/docs/en.md, phases/05-nlp-foundations-to-advanced/05-sentiment-analysis/docs/en.md, phases/05-nlp-foundations-to-advanced/15-topic-modeling/docs/en.md

| 现象 | 原因 | 修复方法 |
|---|---|---|
| 上线后准确率大幅下降 | 训练与推理的预处理逻辑不一致 | 将唯一预处理函数打包进模型产物 |
| 升级依赖后分词结果变化 | 库版本规则漂移 | 锁定依赖版本并冻结 20 条回归测试句 |
| `ponies` 被提取成 `poni` | 仅实现了第 1a 步 `ies` 规则 | 改用包含第 1b 步的完整 Porter 算法 |
| `watched` 还原后仍是 `watched` | 查表词形还原缺乏 `ed` 规则 | 改用 WordNet 或 spaCy 词形还原器 |
| `"not good"` 被判为正面情感 | 停用词表误删了否定词 | 设置 `stop_words=None` 并开启二元词组 |
| 总体得分很高但少数类极差 | 类别不平衡下误看准确率或微平均 F1 | 95-5 不平衡分布改报宏平均 F1 与 AUPRC |
| LDA 抽出一堆无意义垃圾主题 | 停用词与过高频词未过滤 | 配置 `min_df` 与 `max_df` 过滤阈值 |
| 大量文档落入主题 -1 | HDBSCAN 离群噪声桶 | 调小 `min_topic_size` 并抽查 -1 桶文档 |

## 技术选型问答
type: qa
from: phases/05-nlp-foundations-to-advanced/01-text-processing/docs/en.md, phases/05-nlp-foundations-to-advanced/02-bag-of-words-tfidf/docs/en.md, phases/05-nlp-foundations-to-advanced/05-sentiment-analysis/docs/en.md, phases/05-nlp-foundations-to-advanced/15-topic-modeling/docs/en.md

- **用词干提取还是词形还原？** 搜索倒排索引选词干提取；直接展示给用户的文本选词形还原。
- **选 NLTK 还是 spaCy？** 教学与快速替换组件选 NLTK；追求生产吞吐选 spaCy。
- **用 TF-IDF 还是向量嵌入？** 垃圾识别、日志分类、小样本与可解释场景优先选 TF-IDF。
- **什么时候必须上 Transformer？** 反讽、细粒度方面情感、情感转折以及低资源语言。
- **选 LDA 还是 BERTopic？** 长文档多主题混合选 LDA；短文本聚类选 BERTopic。
- **没有 GPU 怎么办？** 直接选用 LDA 或 NMF。

## 实践提示
type: tips
from: phases/05-nlp-foundations-to-advanced/02-bag-of-words-tfidf/docs/en.md, phases/05-nlp-foundations-to-advanced/05-sentiment-analysis/docs/en.md, phases/05-nlp-foundations-to-advanced/15-topic-modeling/docs/en.md

- 务必保持稀疏矩阵存储；10 万篇文档的稠密 TF-IDF 矩阵放不进内存。
- 信任评估指标前，先为每个类别人工翻看 5 条错误预测样本。
- 基线分数必须在自己的流水线上重新跑出，切勿直接照搬论文数字。
