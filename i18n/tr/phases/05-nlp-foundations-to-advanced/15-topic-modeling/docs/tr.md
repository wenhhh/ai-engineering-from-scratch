# 主题建模(Topik Modelleme):LDA ve BERTopic

> LDA:文档是主题的混合,主题是词上的分布──BERTopic:文档在嵌入空间中的聚类,就是主题──目标相同,分解方式不同──

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 02（词袋 BoW + TF-IDF）、阶段 5 · 03（Word2Vec）
**Time:** 约 45 分钟

## 问题(Problem)

10,000 adet müşteri işlemi var, 50.000 adet haber var, 200.000 adet de yayın var. Bu konuyu öğrenmek için bir kez daha okumak gerekir.

Konular: Ürün Modelleştirme (Ürün Modelleştirme)

两类算法占据主流──LDA(2003) her dosyayı potansiyel konuların karışımı olarak görerek, her konuyu kelimenin üzerinde dağılım olarak görerek, Bayes yöntemi ile sonuçlandırmak için, karışık bağlı konuların dağılımında ve açıklanabilir kelime sınıfı olasılığı dağılımında, üretim ortamında hala kullanılır.

BERTopic(2020) bir önceki makaleyi oluşturmak için, bir önceki makaleyi oluşturmak için, bir önceki makaleyi oluşturmak için, bir önceki makaleyi oluşturmak için, bir önceki makaleyi oluşturmak için, bir önceki makaleyi oluşturmak için, bir önceki makaleyi oluşturmak için, bir sonraki makaleyi oluşturmak için, bir sonraki makaleyi oluşturmak için, bir sonraki makaleyi oluşturmak için, bir sonraki makaleyi oluşturmak için, bir sonraki makaleyi oluşturmak için, bir sonraki makaleyi oluşturmak için, bir sonraki makaleyi oluşturmak için, bir sonraki makaleyi oluşturmak için, bir sonraki makaleyi oluşturmak için, bir sonraki makaleyi oluşturmak için, bir sonraki makaleyi oluşturmak için, bir sonraki makaleyi oluşturmak için, bir sonraki makaleyi oluşturmak için, bir sonraki makaleyi oluşturmak için, bir sonraki makaleyi oluşturmak için, bir sonraki makaleyi oluşturmak için, bir sonraki makaleyi oluşturmak için, bir makale oluşturmak için, bir makale oluşturmak için, bir makale oluşturmak için, bir makale oluşturmak için, bir makale oluşturmak için, bir makale oluşturmak için, bir makale oluşturmak için, bir makale oluşturmak için, bir makale oluşturmak için, bir makale oluşturmak için, bir makale oluşturmak için, bir makale oluşturmak için, bir makale oluşturmak için, bir makale oluşturmak için, bir makale oluşturmak için, bir makale oluşturmak için, bir makale oluşturmak için, bir makale oluşturmak için, bir makale, bir makale oluşturmak için, bir makale oluşturmak için, bir makale oluşturmak için, bir makale oluşturmak için, bir makale, bir makale, bir makale, bir makale oluşturmak için, bir makale oluşturmak için, bir makale, bir makale, bir makale, bir makale, bir makale, bir makale, bir makale, bir makale, bir makale, bir makale, bir makale, bir makale, bir makale, bir makale, bir makale, bir makale, bir makale, bir makale, bir makale, bir makale, bir makale, bir makale, bir makale, bir makale, bir makale, bir makale,

Bu ders, iki kişinin de içten anlayışını oluşturur ve belirli bir dil kütlesinin hangi dil seçilmesi gerektiğini açıklar.

## 概念(Konsep)

![LDA 混合模型与 BERTopic 聚类对比](../assets/topic-modeling.svg)

**LDA 的生成过程（Generative Story）。**Her konu sözcükte dağılımıdır, her makale konuyu bir karıştırmacıdır. Arşivde bir kelime oluşturur. Önce bir konuyu dosyanın karıştırmacı dağılımından, sonra bir kelimeyi bu konuyu bir karıştırmacıdan alır.

LDA'nın anahtar çıkışı:

- `doc_topic`Şekil:`(n_docs, n_topics)`Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri
- `topic_word`Şekil:`(n_topics, vocab_size)`Çevre, her satırın ve 1'in, konuların dağılımını gösterir.

**BERTopic 流水线（Pipeline）。**

1. Sözcük Transformer, örneğin`all-MiniLM-L6-v2`) kodı her makale, 384 维向量
2. UMP'yi kullanın. 5'e düşün.
3. HDBSCAN 聚类──bu yoğunluk tabanlı bir yöntemdir.
4. Her bir dosya için TF-IDF sınıfına dayalı hesaplama yapılır.

输出为每篇文档的一个主题,另有 -1 离群点标签──也可以通过 HDBSCAN 的概率向量获得软附属关系(软会员)──

```figure
topic-drift
```

## 动手实现(Build It)

### 步骤1: LDA kullanmak için küçük bir öğrenme yoluyla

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

Not: Burada ayrılmış, kullanımı kesilmiş, min_df 和 max_df 过稀有词和无处不在的词; CountVectorizer kullanmak yerine TfidfVectorizer kullanmak, çünkü LDA 需要原始计量──

### 步骤 2:BERTopic (İşleme alanı)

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

选条件 `Topic != -1`BERTopic'in ayrım noktaları, yani HDBSCAN 无法聚类档案.`min_topic_size`控制 HDBSCAN'ın en az 大小;BERTopic Kütüphanenin öntanımlı değeri 10 ⋅ bu örnekte ders boyutuna göre açıkça 15 ⋅ olarak belirlenir. 10,000'den fazla makale için 50 veya 100 ⋅'e yükseltilmelidir.

### 步骤 3: evaluazione)

两种方法都输出主题词――问题是这些词是否连贯――

- **主题一致性（Topic Coherence，c_v）。**Çekim penceresinde aşağıdaki, 结结列排名靠前的词对之间的归一化点互信息 (NPMI), 分数聚合成主题向量,再通过余弦相似度比较向量──越高越好──使用`gensim.models.CoherenceModel`Ve ayarlama`coherence="c_v"`- Evet.
- **主题多样性（Topic Diversity）。**Ürünlerin üzerinde bir yükleme olmaması, özetlenir.
- **定性检查（Qualitative Inspection）。**阅读每个主题的高排名词──它们能指向真实事物吗?

## 如何选择(Ne zaman hangi seçimi seçmek)

| 场景 | 选择 |
|-----------|------|
| 短文本（推文、评论、标题） | BERTopic |
| 包含混合主题的长文档 | LDA |
| 没有 GPU / 算力有限 | LDA 或 NMF |
| 需要文档级多主题分布 | LDA |
| 通过 LLM 集成实现主题命名 | BERTopic（直接支持） |
| 资源受限的边缘部署 | LDA |
| 追求最高语义一致性 | BERTopic |

Gerçekte en önemli düşünce faktörü, dosya uzunluğudır. BERT 嵌入会截断输入; LDA'nın hesaplaması herhangi bir uzunluk için uygundur. Dosya, yerleşim modelindeki aşağıdaki uzunluktan daha fazla olduğunda, ya da bölünmüş bir blok sonrası birleştirilmesinde ya da LDA kullanır.

## 实际应用(Use It)

2026 yılının teknolojisi:

- **BERTopic。**短文本及重视语义的场景的默认选择──
- **`gensim.models.LdaModel`。**Yaratıcılık ortamının klasik LDA'sından, olgun ve uzun süreli deneyimle kullanılmıştır.
- **`sklearn.decomposition.LatentDirichletAllocation`。**便于实验的 LDA 实现──
- **NMF。**非负矩阵分解 (非负矩阵分解) ⋅速度快,是 LDA'nın alternatif方案,在短文本上质量相当──
- **Top2Vec。**デザイン与BERTopic 类似──社区较小,但部分基准上表现不错──
- **FASTopic。**Yeni bir yöntem, çok büyük bir dil kütlesinde BERTopic'ten daha hızlı.
- **基于 LLM 的命名（LLM-Based Labeling）。**Önceden her türlü bir araya getirme algoritması yapın, sonra her bir model için bir tane daha yapın.

## 交付成果(Gemiş Yap)

保存为 `outputs/skill-topic-picker.md`- ...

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

## 练习(Eğitimler)

1. **简单。**20 Haber Grubunda, 5 tema LDA'sı ile birlikte hazırlanmıştır.
2. **中等。**Aynı 20 Haber Grubunda, BERTopic'e uygun bir dizi yayımlanmıştır.
3. **困难。**LDA ve BERTopic'in birliği, 5、10、20、50 konu çalışmasını kullanarak, konu sayısının değişmesi ile uyumlu bir çizgi oluşturmak için bir araya gelerek LDA ve BERTopic'in birliği hesaplanır.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 主题（Topic） | 语料库所讨论的事物 | 词上的概率分布（LDA），或相似文档的簇（BERTopic）。 |
| 混合隶属（Mixed Membership） | 文档有多个主题 | LDA 为每篇文档分配一个覆盖所有主题的分布。 |
| UMAP | 降维 | 保留局部结构的流形学习（Manifold Learning），用于 BERTopic。 |
| HDBSCAN | 密度聚类 | 寻找大小不一的簇；为离群点生成“噪声”标签（-1）。 |
| c_v 一致性（c_v Coherence） | 主题质量指标 | 滑动窗口内主题高排名词的归一化点互信息（NPMI），转为上下文向量并用余弦相似度比较。 |

## 延伸阅读(Daha Fazla Okumak)

- [Blei、Ng、Jordan（2003）：潜在狄利克雷分配（Latent Dirichlet Allocation）](https://www.jmlr.org/papers/volume3/blei03a/blei03a.pdf):LDA 论文。
- [Grootendorst（2022）：BERTopic：基于类别 TF-IDF 的神经主题建模（BERTopic: Neural topic modeling with a class-based TF-IDF procedure）](https://arxiv.org/abs/2203.05794):BERTopic 论文。
- [Röder、Both、Hinneburg（2015）：探索主题一致性度量的空间（Exploring the Space of Topic Coherence Measures）](https://svn.aksw.org/papers/2015/WSDM_Topic_Evaluation/public.pdf): C_v 等指标的论文提出──
- [BERTopic 文档](https://maartengr.github.io/BERTopic/): üretim ortamı referansları, içeren iyi gösteri örnekleri
