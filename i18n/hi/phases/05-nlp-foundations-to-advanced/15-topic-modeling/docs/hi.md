# 主题建模(विषयगत मॉडलिंग):LDA vs BERTopic

> LDA:文档是主题的混合,主题是词上的分布──BERTopic:文档在嵌入空间中聚类,就是主题──目标相同,分解方式不同──

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 02（词袋 BoW + TF-IDF）、阶段 5 · 03（Word2Vec）
**Time:** 约 45 分钟

## 问题(प्रश्न)

आपके पास 10,000 ग्राहक लेख हैं, 50,000 समाचार लेख हैं, या 200,000 टि्वेंटिंग लेख हैं। आपको यह जानने की आवश्यकता है कि यह सामग्री किस बारे में है।

विषय निर्माण (Thematic Modeling) 无需监督就能回答这个问题──输入语料库,得到一小组连贯的主题,以及每篇文档在这些主题上的分布──

两类算法占据主流──LDA(2003) प्रत्येक लेख को संभावित विषय के मिश्रण के रूप में देखें, प्रत्येक विषय को शब्द पर वितरण के रूप में देखें, बेयिस विधि के माध्यम से निष्कर्ष निकालें── जब मिश्रित संबंधित विषयों के वितरण और व्याख्या योग्य शब्द श्रेणी संभावना वितरण की आवश्यकता होती है, तो यह अभी भी उत्पादन वातावरण में उपयोग किया जाता है──

BERTopic(2020) के साथ BERT 编码文档, UMAP 降维, HDBSCAN 聚类, पुनः पारित आधार पर वर्ग TF-IDF 提取主题词── लघु文本、社交媒体,以及语义相似性比词重叠更重要的场景 के लिए, यह अधिक फायदेमंद है── एक文档 केवल एक विषय को वितरित करता है, यह लंबे लेख की सामग्री के लिए एक व्यक्तिगत प्रतिबंध है──

इस विषय में दोनों के बीच की सीधा-सादा समझ का निर्माण किया गया है और यह स्पष्ट किया गया है कि किसी भी विशिष्ट भाषा के लिए कौन से विषयों का चयन करना चाहिए।

## 概念(कन्सेप्ट)

![LDA 混合模型与 BERTopic 聚类对比](../assets/topic-modeling.svg)

**LDA 的生成过程（Generative Story）。**प्रत्येक विषय शब्द पर वितरण है, प्रत्येक दस्तावेज़ विषय के मिश्रण है। दस्तावेज़ में एक शब्द उत्पन्न होता है, पहले दस्तावेज़ के मिश्रित वितरण में एक विषय का नमूना लेता है, फिर उस विषय के वितरण में एक शब्द का नमूना लेता है।

LDA का प्रमुख आउटपुटः

- `doc_topic`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `(n_docs, n_topics)`के रक्शंस, प्रति行之和为 1, इंगित करता है
- `topic_word`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `(n_topics, vocab_size)`के矩阵, प्रति行之和为 1, से विषय के शब्द वितरण को दर्शाया जाता है।

**BERTopic 流水线（Pipeline）。**

1. उपयोग शब्द Transformer(संज्ञा Transformer, उदाहरण के लिए `all-MiniLM-L6-v2`) कोड प्रति लेख दस्तावेज, प्राप्त 384 维向量──
2. यूएमएपी  घटकर लगभग 5 维度 嵌入维度过高,不适合直接聚类
3. HDBSCAN 聚类── यह घनत्व आधारित विधि है, जो एक बड़े से एक के  और एक 离群点标签 उत्पन्न करेगी।
4. प्रत्येक दस्तावेज़ के लिए TF-IDF श्रेणी के आधार पर गणना,提取排名靠前的词──

输出为每篇文档的一个主题,另有 -1 离群点标签──也可以通过 HDBSCAN的概率向量获得软附属关系(软会员)──

```figure
topic-drift
```

## 动手实现(यह निर्माण)

### 步骤1: स्किट-लर्न के माध्यम से LDA का उपयोग करें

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

ध्यान देंः यहाँ से हटा दिया गया है बंद इस्तेमाल शब्द, min_df 和 max_df 过稀有词和无处不在的词; CountVectorizer का उपयोग करें और TfidfVectorizer नहीं, क्योंकि LDA 需要原始计量──

### 步骤 2:BERTopic (उत्पादन वातावरण)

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

选条件 `Topic != -1`                                                                                                                                                                                                                                                              `min_topic_size`控制 HDBSCAN का न्यूनतम大小;BERTopic 库 का डिफ़ॉल्ट मान 10── इस मामले में पाठ्यक्रम के आकार के आधार पर स्पष्ट रूप से 15── 10,000 से अधिक 篇文档 के लिए, इसे 50 या 100── तक बढ़ाया जाएगा।

### 步骤 3: मूल्यांकन

两种方法都输出主题词――问题是这些词是否连贯――

- **主题一致性（Topic Coherence，c_v）。**                                                                                                                                                                                                                                                              `gensim.models.CoherenceModel`और सेट `coherence="c_v"`
- **主题多样性（Topic Diversity）。**所有主题的高排名词中不重复词所占的比例──越高越好,表示主题不重叠──
- **定性检查（Qualitative Inspection）。**阅读每题的高排名词──它们能指向真实事物吗?

## 如何选择(कब कौन सा चुनना है)

| 场景 | 选择 |
|-----------|------|
| 短文本（推文、评论、标题） | BERTopic |
| 包含混合主题的长文档 | LDA |
| 没有 GPU / 算力有限 | LDA 或 NMF |
| 需要文档级多主题分布 | LDA |
| 通过 LLM 集成实现主题命名 | BERTopic（直接支持） |
| 资源受限的边缘部署 | LDA |
| 追求最高语义一致性 | BERTopic |

实际 में सबसे महत्वपूर्ण विचार कारक है दस्तावेज़ लंबाई BERT 嵌入会截断输入; LDA का गणना किसी भी लंबाई के लिए लागू होती है文档超过嵌入模型上下文长度, या तो खंड के बाद जमा, या LDA का उपयोग करते समय

## 实际应用(इसे उपयोग करें)

2026 साल की तकनीक:

- **BERTopic。**短文本及重视语义的场景的默认选择──
- **`gensim.models.LdaModel`。**उत्पादन पर्यावरण के क्लासिक एलडीए, परिपक्व और लंबे समय से अनुभव से प्रमाणित है।
- **`sklearn.decomposition.LatentDirichletAllocation`。**便于实验的LDA实现──
- **NMF。**गैर-ऋणात्मक矩阵分解 (Non-negative Matrix Factorization) ⋅速度快, ⋅ LDA का प्रतिस्थापन है, ⋅
- **Top2Vec。**设计与BERTopic 类似──社区较小,但部分基准上表现不错──
- **FASTopic。**नया विधि, उपर बड़े पैमाने पर भाष्य संग्रह पर BERTopic से अधिक तेजी से
- **基于 LLM 的命名（LLM-Based Labeling）。**पहले किसी भी प्रकार के संश्लेषण के लिए एक मॉडल का प्रयोग करें।

## 交付成果(जहाज यह)

保存为 `outputs/skill-topic-picker.md`:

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

## 练习(अनुশীলन)

1. **简单。**20 न्यूजग्रुप में आँकड़ों के संग्रह पर तैयार किया गया है जिसमें 5 विषयों का LDA है।
2. **中等。**एक ही 20 न्यूजग्रुप में एक ही विषयों की संख्या, उच्च श्रेणी के शब्द और निश्चितता की संगति को LDA से तुलना में देखा जा सकता है।
3. **困难。**अपने भाषी भंडार पर LDA एवं BERTopic के c_v एक致性 की गणना करें। अलग-अलग 5、10、20、50 विषयों के संचालन का उपयोग करके, विषयों की संख्या में परिवर्तन के साथ एकजुटता की वक्रता को रेखांकित करें।

## 关键术语(की शर्तें)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 主题（Topic） | 语料库所讨论的事物 | 词上的概率分布（LDA），或相似文档的簇（BERTopic）。 |
| 混合隶属（Mixed Membership） | 文档有多个主题 | LDA 为每篇文档分配一个覆盖所有主题的分布。 |
| UMAP | 降维 | 保留局部结构的流形学习（Manifold Learning），用于 BERTopic。 |
| HDBSCAN | 密度聚类 | 寻找大小不一的簇；为离群点生成“噪声”标签（-1）。 |
| c_v 一致性（c_v Coherence） | 主题质量指标 | 滑动窗口内主题高排名词的归一化点互信息（NPMI），转为上下文向量并用余弦相似度比较。 |

## 延伸阅读( आगे पढ़ना)

- [Blei、Ng、Jordan（2003）：潜在狄利克雷分配（Latent Dirichlet Allocation）](https://www.jmlr.org/papers/volume3/blei03a/blei03a.pdf):LDA 论文──
- [Grootendorst（2022）：BERTopic：基于类别 TF-IDF 的神经主题建模（BERTopic: Neural topic modeling with a class-based TF-IDF procedure）](https://arxiv.org/abs/2203.05794):BERTopic 论文──
- [Röder、Both、Hinneburg（2015）：探索主题一致性度量的空间（Exploring the Space of Topic Coherence Measures）](https://svn.aksw.org/papers/2015/WSDM_Topic_Evaluation/public.pdf): प्रस्तावित सी_वी 等指标的论文──
- [BERTopic 文档](https://maartengr.github.io/BERTopic/): उत्पादन पर्यावरण संदर्भ, उत्कृष्ट प्रदर्शन उदाहरणों को शामिल किया गया है
