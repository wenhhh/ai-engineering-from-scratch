# 主题建模(主题建模):LDA与BERTopic

> 文档是主题的混合,主题是词上的分布.

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 02（词袋 BoW + TF-IDF）、阶段 5 · 03（Word2Vec）
**Time:** 约 45 分钟

## 问题问题问题

你有1万条客户单,5万条新闻,或200万条推文. 你需要在不逐一阅读的情况下了解这些内容.

主题建模 (主题建模) 无需监督就能回答这个问题.

两类算法占主流的地位――LDA,2003) 将每篇文档视为潜在主题的混合,将每一个主题视为词上的分布,通过贝叶斯方法推断――在需要混合属主题的分配和可解释的词级概率分布时,它仍然用于生产环境――

基于类别的TF-IDF提取主题词. 对短文本,社交媒体以及语义相似性比词重叠更重要的场景,它更有优势.

本课程建立了对两者的直观理解,并说明了应选择哪种语言库.

## 概念:概念

![LDA 混合模型与 BERTopic 聚类对比](../assets/topic-modeling.svg)

**LDA 的生成过程（Generative Story）。**每个主题是词上的分布,每一个文档是主题的混合.生成文档中的一个词时,首先从文档的混合分布中采用一个主题,再从该主题的分布中采用一个词.推断则反过来:根据观测到的词,推断每一个文档的主题分布和每个主题的词分布.通过折叠吉布斯采样进行数学计算.

产品的关键输出:

- `doc_topic`形状为`(n_docs, n_topics)`的矩阵,每行之和为 1,表示文档主题混合──
- `topic_word`形状为`(n_topics, vocab_size)`的矩阵,每行之和为 1,表示主题的词分布.

**BERTopic 流水线（Pipeline）。**

1. 用句子变压器(感觉变压器,例如`all-MiniLM-L6-v2`编码每篇文档,得到384维向量.
2. 用UMAP降至大约5维度.BERT 嵌入维度过高,不适合直接聚类.
3. 通过HDBSCAN聚类.这是基于密度的方法,会产生大小不一的和一个离群点标签.
4. 根据类别的TF-IDF,提取排名靠前的词.

输出为每篇文档的一个主题,另有 -1 离群点标签──也可以通过 HDBSCAN的概率向量获得软附属关系(软会员)──

```figure
topic-drift
```

## 动手实现(建立它)

### 步骤1:通过小程序学习使用LDA

```python
from sklearn.feature_extraction.text import CountVectorizer
from sklearn.decomposition import LatentDirichletAllocation
import numpy as np


def fit_lda(documents, n_topics=5, max_features=1000):
    cv = CountVectorizer(
        max_features=max_features,
        stop_words="english",
        min_df=2,
        max_df=0.9,
    )
    X = cv.fit_transform(documents)
    lda = LatentDirichletAllocation(
        n_components=n_topics,
        random_state=42,
        max_iter=50,
        learning_method="online",
    )
    doc_topic = lda.fit_transform(X)
    feature_names = cv.get_feature_names_out()
    return lda, cv, doc_topic, feature_names


def print_top_words(lda, feature_names, n_top=10):
    for idx, topic in enumerate(lda.components_):
        top_idx = np.argsort(-topic)[:n_top]
        words = [feature_names[i] for i in top_idx]
        print(f"topic {idx}: {' '.join(words)}")
```

注意:这里移除了停用词,min_df 和 max_df 过稀有词和无处不在的词;使用 CountVectorizer而不是 TfidfVectorizer,因为LDA 需要原始计量。

### 步骤2:BER主题

```python
from bertopic import BERTopic

topic_model = BERTopic(
    embedding_model="sentence-transformers/all-MiniLM-L6-v2",
    min_topic_size=15,
    verbose=True,
)

topics, probs = topic_model.fit_transform(documents)
info = topic_model.get_topic_info()
print(info.head(20))
valid_topics = info[info["Topic"] != -1]["Topic"].tolist()
for topic_id in valid_topics[:5]:
    print(f"topic {topic_id}: {topic_model.get_topic(topic_id)[:10]}")
```

选条件`Topic != -1`由于这些问题,我们无法找到一个可靠的信息.`min_topic_size`控制HDBSCAN的最小大小;BERTopic库的默认值为10──本例根据课程规模显然设定为15──对于超过10,000篇文档的语料库,将提高到50或100──

### 步骤3:评估

两种方法都输出主题词――问题是这些词是否连贯――

- **主题一致性（Topic Coherence，c_v）。**在滑动窗口上下文中,结合排名靠前的词对之间的归结点互信息(正常点式互通信息,NPMI),将分数聚合成主题向量,再通过余弦相似度比较向量――越高越好――使用`gensim.models.CoherenceModel`并设置`coherence="c_v"`,我知道.
- **主题多样性（Topic Diversity）。**所有主题的高排名词中不重复词占占的比例──越高越好,表示主题不重叠──
- **定性检查（Qualitative Inspection）。**阅读每个主题的高排名词――它们能指向真实事物吗? 人工判断仍然是最后的防线――

## 如何选择(何时选择哪个)

| 场景 | 选择 |
|-----------|------|
| 短文本（推文、评论、标题） | BERTopic |
| 包含混合主题的长文档 | LDA |
| 没有 GPU / 算力有限 | LDA 或 NMF |
| 需要文档级多主题分布 | LDA |
| 通过 LLM 集成实现主题命名 | BERTopic（直接支持） |
| 资源受限的边缘部署 | LDA |
| 追求最高语义一致性 | BERTopic |

实际上最重要的考虑因素是文档长度――BERT 嵌入式截截输;LDA的计量适用于任意长度――文档超过嵌入模型下文长度时,要么分块后聚合,要么使用LDA――

## 实际应用 (使用它)

2026 年技术:

- **BERTopic。**短文本及重视语义的场景的默认选择──
- **`gensim.models.LdaModel`。**经验丰富的生产环境的经典LDA.
- **`sklearn.decomposition.LatentDirichletAllocation`。**实验的LDA实现.
- **NMF。**非负矩阵分解 (非负矩阵分解) 速度快,是LDA的替代方案,在短文本上质量相当.
- **Top2Vec。**设计与BERTopic类似.社区较小,但部分基准上表现不错.
- **FASTopic。**较新的方法,在超大规模语料库上比BERTopic更快.
- **基于 LLM 的命名（LLM-Based Labeling）。**先运行任意聚类算法,再提示模型为每个命名.

## 交付成果(发送它)

保存为`outputs/skill-topic-picker.md`其他:

```markdown
---
name: topic-picker
description: 为语料库选择 LDA 或 BERTopic，指定库、调节参数与评估方式。
version: 1.0.0
phase: 5
lesson: 15
tags: [nlp, topic-modeling]
---

给定语料库描述（文档数量、平均长度、领域、语言、算力预算），输出：

1. 算法（Algorithm）。LDA / NMF / BERTopic / Top2Vec / FASTopic。用一句话说明理由。
2. 配置（Configuration）。主题数：`recommended = max(5, round(sqrt(n_docs)))`；语料库不足 40,000 篇文档时，将上限限定为 200；仅在语料库确实很大（超过 40k）时允许超过 200，并注明增加的计算成本。还应包含 `min_df` / `max_df` 过滤条件，以及神经方法采用的嵌入模型。
3. 评估（Evaluation）。通过 `gensim.models.CoherenceModel` 计算主题一致性（c_v），评估主题多样性，并人工阅读 20 个样本。
4. 要探查的失败模式（Failure Mode）。对于 LDA，是吸收停用词和高频词的“垃圾主题”；对于 BERTopic，是吞入含糊文档的 -1 离群点簇。

文档超过嵌入模型上下文窗口且没有分块策略时，拒绝使用 BERTopic。对于极短文本（推文、少于 10 个词元的评论），拒绝使用 LDA，因为一致性会崩溃。主题数 n_topics 小于 5 时，应提示该选择很可能不正确；在不足 40k 篇文档的语料库上超过 200 时，应提示可能存在过度拆分。
```

## 练习(练习)

1. **简单。**在20个新闻小组 数据集上拟合具有5个主题的LDA──打印每个主题的前10个词,手动为主题命名──算法找到真实类别了吗?
2. **中等。**在同一20个新闻群中, 集编编辑与LDA相比找到主题数量,高排名词和定性一致性.
3. **困难。**在你的语料库计算LDA和BERTopic的c_v 一致性――分别使用5、10、20、50个主题运行,绘制与主题数量的变化曲线相一致性――报告哪种方法在不同主题数量下更稳定――

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 主题（Topic） | 语料库所讨论的事物 | 词上的概率分布（LDA），或相似文档的簇（BERTopic）。 |
| 混合隶属（Mixed Membership） | 文档有多个主题 | LDA 为每篇文档分配一个覆盖所有主题的分布。 |
| UMAP | 降维 | 保留局部结构的流形学习（Manifold Learning），用于 BERTopic。 |
| HDBSCAN | 密度聚类 | 寻找大小不一的簇；为离群点生成“噪声”标签（-1）。 |
| c_v 一致性（c_v Coherence） | 主题质量指标 | 滑动窗口内主题高排名词的归一化点互信息（NPMI），转为上下文向量并用余弦相似度比较。 |

## 延伸阅读(进一步阅读)

- [Blei、Ng、Jordan（2003）：潜在狄利克雷分配（Latent Dirichlet Allocation）](https://www.jmlr.org/papers/volume3/blei03a/blei03a.pdf)们的生活
- [Grootendorst（2022）：BERTopic：基于类别 TF-IDF 的神经主题建模（BERTopic: Neural topic modeling with a class-based TF-IDF procedure）](https://arxiv.org/abs/2203.05794)关于""的论文
- [Röder、Both、Hinneburg（2015）：探索主题一致性度量的空间（Exploring the Space of Topic Coherence Measures）](https://svn.aksw.org/papers/2015/WSDM_Topic_Evaluation/public.pdf)提出了等指标论文.
- [BERTopic 文档](https://maartengr.github.io/BERTopic/)产业环境参考资料,包含优秀示例.
