# 主题建模(مؤثرة الموضوع:LDA و BERTopic

> LDA:文档是主题的混合,主题是词上的分布.BERTopic:文档在嵌入空间中的聚类,就是主题.

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 02（词袋 BoW + TF-IDF）、阶段 5 · 03（Word2Vec）
**Time:** 约 45 分钟

## مشكلة (المشكلة)

لديك 10 آلاف مقالة عملاً، 50 آلاف مقالة أخبار، أو 200 ألف مقالة تعليق. تحتاج إلى معرفة كل ما يتحدث عنه في حالة عدم قراءته.

موضوع بناء النموذج (مؤشر نموذج) بدون رصد قادر على الإجابة على هذا السؤال.

两类算法占据主流──LDA(2003) النظر في كل مستند كمزيج من الموضوعات المحتملة، النظر في كل موضوع كمزيج على الكلمات، من خلال طريقة بيليس الاستنتاج.

بروتوبيك (بالإنجليزية: BERTopic) 2020) باستخدام بروت 编码文档، باستخدام UMAP 降维، باستخدام HDBSCAN 聚类، وإعادة تمرير على أساس الفئات TF-IDF 提取主题词── بالنسبة للمقالة القصيرة、 الوسائط الاجتماعية، فضلا عن المشهد المتناسبة بين الكلمات التي تتثبّت على نفسها، فإنه لديه مزايا أكبر──

هذا الدروس يستند إلى فهم مباشر للثنين، ويشرح على وجه الخصوص ما يجب أن تختار منه.

## مفهوم (المفهوم)

![LDA 混合模型与 BERTopic 聚类对比](../assets/topic-modeling.svg)

**LDA 的生成过程（Generative Story）。**كل موضوع هو التوزيع على الكلمات، كل مستند هو مزيج من الموضوع.

LDA's Key Output:

- `doc_topic`: شكل`(n_docs, n_topics)`يمثل المقالة المختلطة.
- `topic_word`: شكل`(n_topics, vocab_size)`يمثل الموجة، في كل صف و = 1, توزيع الكلمات للموضوع.

**BERTopic 流水线（Pipeline）。**

1. 用句子 محول الحكم، على سبيل المثال`all-MiniLM-L6-v2`)编码每篇文档,得到 384 维向量──
2. استخدام UMAP 降至大约5维度.BERT 嵌入维度过高,不适合直接聚类.
3. استخدام HDBSCAN 聚类── هي طريقة مبنية على الدرجة الكثافة، سوف تنتج مقياسات كبيرة جداً.
4. لـ كل ملف يُحسب على أساس فئة TF-IDF،提取排名靠前的词──

输出为每篇文档的一个主题,另有 -1 离群点标签──也可以通过 HDBSCAN的概率向量获得软附属关系(软会员)──

```figure
topic-drift
```

## 动手实现(بنيها)

### الخطوة الأولى: من خلال التعلم القليل استخدام LDA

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

ملاحظة: هنا نقلت توقف استخدام الكلمات، min_df 和 max_df 过稀有词和无处不在的词; استخدام CountVectorizer وليس TfidfVectorizer، لأن LDA 需要原始计量──

### 步骤 2:برالموضوع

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

选条件 `Topic != -1`سوف يزيل بروتوكول بروتوكولات المعلومات، أي HDBSCAN 无法聚类文档.`min_topic_size`控制 HDBSCAN 最小大小;BERTopic 库的默认值为10──本例根据课程规模显然设置为15──对于超过10,000篇文档的语料库,将提高到50或100──

### 步骤 3: تقييم

两种方法都输出主题词――问题是这些词是否连贯――

- **主题一致性（Topic Coherence，c_v）。**في النص التالي على النافذة المتحركة، سيتم جمع عدد المواضيع المتعددة، وإعادة تمرير الصفوف المماثلة بالمقارنة بالمقارنة بالمقارنة بالمقارنة بالمقارنة بالمقارنة بالمقارنة بالمقارنة.`gensim.models.CoherenceModel`ووضع`coherence="c_v"`.
- **主题多样性（Topic Diversity）。**يملك جميع المواضيع تعديل على النسبة المئوية للشخصية.
- **定性检查（Qualitative Inspection）。**阅读每一个主题的高排名词──它们能指向真实事物吗?

## كيف تختار متى تختار أي)

| 场景 | 选择 |
|-----------|------|
| 短文本（推文、评论、标题） | BERTopic |
| 包含混合主题的长文档 | LDA |
| 没有 GPU / 算力有限 | LDA 或 NMF |
| 需要文档级多主题分布 | LDA |
| 通过 LLM 集成实现主题命名 | BERTopic（直接支持） |
| 资源受限的边缘部署 | LDA |
| 追求最高语义一致性 | BERTopic |

 العوامل الأكثر أهمية في الواقع هي طول المستندات. BERT 嵌入会截断输入.  حسابات LDA تطبق على أي طول.  المستندات تتجاوز طول المستندات على النموذج المضمن.

## 实际应用(استعمل ذلك)

2026 سنة التقنية:

- **BERTopic。**短文本及重视语义的场景的默认选择──
- **`gensim.models.LdaModel`。**تستخدم في بيئة الإنتاج الكلاسيكية LDA، والموقدة والمتجربة طويلة الأمد.
- **`sklearn.decomposition.LatentDirichletAllocation`。**便于实验的 LDA 实现──
- **NMF。**غير负矩阵分解 ((غير السلبي معاملة عاملة) ⋅速度快,是 LDA بديل方案,在短文本上质量相当──
- **Top2Vec。**设计与BERTopic 类似──社区较小,但在部分基准上表现不错──
- **FASTopic。**طريقة جديدة، في مخزن المواد الكبيرة على نطاق أكبر من BERTopic
- **基于 LLM 的命名（LLM-Based Labeling）。**قبل أن يتم عمل أي حزمة، وإعادة عرض نموذج للجميع.

## 交付成果(شحن ذلك)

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

## 练习(تمارين)

1. **简单。**في 20 مجموعة أخبار على مجموعة بيانات معتمدة على 5 موضوعات LDA.
2. **中等。**في نفس 20 مجموعة الأخبار  مجموعة مناسبة بروتوبيك  مقارنة LDA العثور على عدد المواضيع  تعريفات عالية والاتفاقية  أي طريقة يمكن أن تقدم بشكل أكثر وضوحا الفئة الحقيقية؟
3. **困难。**في قاعدة المواد الخاصة بك الحساب LDA و BERTopic من c_v واحد الصلة.

## 关键术语(شروط مفتاح)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 主题（Topic） | 语料库所讨论的事物 | 词上的概率分布（LDA），或相似文档的簇（BERTopic）。 |
| 混合隶属（Mixed Membership） | 文档有多个主题 | LDA 为每篇文档分配一个覆盖所有主题的分布。 |
| UMAP | 降维 | 保留局部结构的流形学习（Manifold Learning），用于 BERTopic。 |
| HDBSCAN | 密度聚类 | 寻找大小不一的簇；为离群点生成“噪声”标签（-1）。 |
| c_v 一致性（c_v Coherence） | 主题质量指标 | 滑动窗口内主题高排名词的归一化点互信息（NPMI），转为上下文向量并用余弦相似度比较。 |

## 延伸阅读(تعالي القراءة)

- [Blei、Ng、Jordan（2003）：潜在狄利克雷分配（Latent Dirichlet Allocation）](https://www.jmlr.org/papers/volume3/blei03a/blei03a.pdf): LDA 论文。
- [Grootendorst（2022）：BERTopic：基于类别 TF-IDF 的神经主题建模（BERTopic: Neural topic modeling with a class-based TF-IDF procedure）](https://arxiv.org/abs/2203.05794):BERTopic 论文──
- [Röder、Both、Hinneburg（2015）：探索主题一致性度量的空间（Exploring the Space of Topic Coherence Measures）](https://svn.aksw.org/papers/2015/WSDM_Topic_Evaluation/public.pdf): طرحت على الـ c_v 等指标的论文
- [BERTopic 文档](https://maartengr.github.io/BERTopic/): المعلومات المرجعية للإنتاج، تحتوي على مثالات
