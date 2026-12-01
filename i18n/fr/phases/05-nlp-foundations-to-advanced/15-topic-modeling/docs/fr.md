# Sujet: Modélisation de thème: LDA et BERTopic

> LDA: document est une combinaison de sujets, le sujet est une distribution sur les mots.

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 02（词袋 BoW + TF-IDF）、阶段 5 · 03（Word2Vec）
**Time:** 约 45 分钟

## 问题(Le problème)

Vous avez 10 000 articles de clientèle, 50 000 articles de presse ou 200 000 articles de publicité. Vous devez comprendre ce que ces articles sont en train de parler. Vous n'avez pas de catégories bien marquées, vous ne savez même pas combien de catégories il y a.

Il est possible de trouver des réponses à ces questions.

两类算法占据主流──LDA(2003) considère chaque document comme une combinaison de sujets potentiels, considère chaque sujet comme une distribution sur les mots, via la méthode de Bayes.

BERTopic (en anglais) est un document de référence de la langue française, qui est un document de référence de la langue française.

Ce cours élabore une compréhension directe des deux, et explique quel type de matériel de communication doit être choisi.

## 概念(Le concept)

![LDA 混合模型与 BERTopic 聚类对比](../assets/topic-modeling.svg)

**LDA 的生成过程（Generative Story）。**Chaque sujet est une distribution sur le mot, chaque document est une combinaison de sujets. Générer un mot dans le document.

LDA's Key Output:

- `doc_topic`: forme `(n_docs, n_topics)`de la réaction, chaque ligne et pour 1, indique le thème du dossier
- `topic_word`: forme `(n_topics, vocab_size)`de la matrice, chaque ligne et pour 1, indique la répartition des mots du sujet.

**BERTopic 流水线（Pipeline）。**

1. Uż句子 Transformer(Transformer de la phrase, par exemple `all-MiniLM-L6-v2`) codifier chaque article de document, obtenir 384 dimensions.
2. Utilisez UMAP 降至约5维度.BERT 嵌入维度过高,不适合直接聚类.
3. Utilisez HDBSCAN 聚类── c'est une méthode basée sur la densité, produira un gros débit de  et un seul 离群点标签──
4. Pour chaque document calculé sur la base de la catégorie TF-IDF, 提取排名靠前的词──

输出为每篇文档的一个主题,另有 -1 离群点标签──也可以通过 HDBSCAN的概率向量获得软附属关系(Soft Membership)──

```figure
topic-drift
```

## 动手实现(Cachez-le)

### étape 1: par scikit-apprendre Utiliser LDA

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

Remarque: ici déménagé le stop usage word, min_df 和 max_df 过稀有词和无处不在的词; utiliser CountVectorizer et non TfidfVectorizer, parce que LDA 需要原始计量──

### 步骤 2:BETTOMIQUE (en anglais seulement)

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

选条件 `Topic != -1`L'émission de télévision de la série de télévision de la région de la région de la Côte d'Ivoire a été publiée en juin.`min_topic_size`控制 HDBSCAN's minimum大小;BERTopic 库的默认值为10──本例根据课程规模显然设置为15──对于超过10,000篇文档语料库,将其提高到50或100──

### 步骤 3: évaluation

Les deux méthodes sont de sortie de la question de savoir si ces mots sont réunis.

- **主题一致性（Topic Coherence，c_v）。**Dans le tableau ci-dessous, le nombre de points de référence est le nombre de points de référence de la valeur de l'objet, le nombre de points de référence est le nombre de points de référence de l'objet.`gensim.models.CoherenceModel`Il est mis en place`coherence="c_v"`Il y a une autre.
- **主题多样性（Topic Diversity）。**Propriété du sujet en haut de la liste de mots en bas de page
- **定性检查（Qualitative Inspection）。**Les questions de la vie sont-elles réelles ?

## 如何选择(Quand choisir lequel)

| 场景 | 选择 |
|-----------|------|
| 短文本（推文、评论、标题） | BERTopic |
| 包含混合主题的长文档 | LDA |
| 没有 GPU / 算力有限 | LDA 或 NMF |
| 需要文档级多主题分布 | LDA |
| 通过 LLM 集成实现主题命名 | BERTopic（直接支持） |
| 资源受限的边缘部署 | LDA |
| 追求最高语义一致性 | BERTopic |

Le facteur de considération le plus important est la longueur du document. L'importance de l'ADL est de l'intégration de l'intégration de l'intégration de l'intégration de l'intégration de l'intégration.

## 实际应用(Utilisez-le)

2026:

- **BERTopic。**短文本及重视语义的场景的默认选择──
- **`gensim.models.LdaModel`。**Il est utilisé dans le cadre de la production de l'environnement classique LDA, mature et expérimenté.
- **`sklearn.decomposition.LatentDirichletAllocation`。**便于实验的 LDA 实现──
- **NMF。**Non négatif de la matrice Factorisation) ⋅ velocity, est un substitut de LDA, en shorten文本上质量相当──
- **Top2Vec。**设计与BERTopic 类似──社区较小,但在部分基准上表现不错──
- **FASTopic。**较新方法,在超大规模语料库上比BERTopic更快──
- **基于 LLM 的命名（LLM-Based Labeling）。**Avant de commencer à utiliser un algorithme de calcul, il faut le faire à chaque fois.

## 交付成果(Envoyez-le)

保存为 `outputs/skill-topic-picker.md`- Le numéro de la liste:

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

## 练习(Les exercices)

1. **简单。**En 20 groupes de nouvelles, les données sont adaptées à 5 thèmes LDA.
2. **中等。**En même temps, 20 Newsgroups 子集上拟合BERTopic── comparer avec LDA trouver le nombre de sujets, les mots haut de gamme et la cohérence de définition── quelles méthodes peuvent mieux présenter les vrais catégories ?
3. **困难。**Dans votre base de données de langage, calculer la cohérence de l'ADL et du BERTopic.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 主题（Topic） | 语料库所讨论的事物 | 词上的概率分布（LDA），或相似文档的簇（BERTopic）。 |
| 混合隶属（Mixed Membership） | 文档有多个主题 | LDA 为每篇文档分配一个覆盖所有主题的分布。 |
| UMAP | 降维 | 保留局部结构的流形学习（Manifold Learning），用于 BERTopic。 |
| HDBSCAN | 密度聚类 | 寻找大小不一的簇；为离群点生成“噪声”标签（-1）。 |
| c_v 一致性（c_v Coherence） | 主题质量指标 | 滑动窗口内主题高排名词的归一化点互信息（NPMI），转为上下文向量并用余弦相似度比较。 |

## 延伸阅读(Profondir la lecture)

- [Blei、Ng、Jordan（2003）：潜在狄利克雷分配（Latent Dirichlet Allocation）](https://www.jmlr.org/papers/volume3/blei03a/blei03a.pdf)Le projet de loi de l'Agence de l'emploi (LDA)
- [Grootendorst（2022）：BERTopic：基于类别 TF-IDF 的神经主题建模（BERTopic: Neural topic modeling with a class-based TF-IDF procedure）](https://arxiv.org/abs/2203.05794)Le sujet de l'article
- [Röder、Both、Hinneburg（2015）：探索主题一致性度量的空间（Exploring the Space of Topic Coherence Measures）](https://svn.aksw.org/papers/2015/WSDM_Topic_Evaluation/public.pdf): proposé c_v 等指标的论文──
- [BERTopic 文档](https://maartengr.github.io/BERTopic/): production environnement de référence, contenant des exemples de qualité.
