# 主题建模(Thematic Modeling):LDA e BERTopic

> LDA:文档是主题的混合,主题是词上的分布──BERTOPIC:文档在嵌入空间中的聚类,就是主题──目标相同,分解方式不同──

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 02（词袋 BoW + TF-IDF）、阶段 5 · 03（Word2Vec）
**Time:** 约 45 分钟

## 问题(O problema)

Você tem 10.000 artigos de clientes, 50.000 artigos de notícias ou 200.000 artigos de publicações. Você precisa entender o que está sendo lido. Você não tem uma categoria bem marcada, nem sequer sabe quantas categorias.

Não é necessário supervisionar o modo como o material é utilizado para responder a esse problema.

两类算法占据主流──LDA(2003) Considerar cada artigo como uma mistura de tópicos potenciais, distribuir cada tópico como uma distribuição em palavras, através do método de Bayes.

BERTopic(2020) com o documento de codificação BERT, com UMAP 降维, com HDBSCAN 聚类, reapós baseada em categorias TF-IDF 提取主题词──

Esta aula estabelece uma compreensão intuitiva dos dois, e explica qual é o material de linguagem que deve ser escolhido.

## 概念(O conceito)

![LDA 混合模型与 BERTopic 聚类对比](../assets/topic-modeling.svg)

**LDA 的生成过程（Generative Story）。**Cada tema é uma distribuição em palavras, cada documento é uma mistura de tópicos. Quando um texto é gerado, primeiro, uma palavra é tomada da distribuição mistura de tópicos, depois, uma palavra é tomada da distribuição de tópicos.

LDA's Key Output:

- `doc_topic`: forma `(n_docs, n_topics)`de matrizes, cada linha de e para 1, indicando o tema do arquivo
- `topic_word`: forma `(n_topics, vocab_size)`de matrizes, cada linha e para 1, indicam a distribuição de palavras do tema.

**BERTopic 流水线（Pipeline）。**

1. Us句子 Transformer(Sentence Transformer, por exemplo `all-MiniLM-L6-v2`(Code para cada artigo, obtém 384 dimensões).
2. Utilize UMAP 降至约5维度.BERT 嵌入维度过高,不适合直接聚类.
3. Usar HDBSCAN 聚类── é um método baseado na densidade, produzindo uma grande diferença entre  e um 离群点标签──
4. Para cada arquivo calculado com base em categorias TF-IDF, 提取排名靠前的词──

输出为每篇文档一个主题,另有 -1 离群点标签──也可以通过 HDBSCAN的概率向量获得软附属关系(Soft Membership)──

```figure
topic-drift
```

## 动手实现(Construir)

### 步骤 1: através de um pequeno aprendizado usando LDA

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

Nota: Aqui se removeu o termo "suspendido", min_df 和 max_df 过稀有词和无处不在的词; use CountVectorizer e não TfidfVectorizer, pois LDA 需要原始计量──

### 步骤 2:BERTópico (produzir ambiente)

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

选条件 `Topic != -1`O programa de televisão de TVB não pode ser editado em qualquer formato.`min_topic_size` controlar a mínima  grandeza do HDBSCAN; o valor padrão da biblioteca BERTopic é de 10 ⋅ em caso de, de acordo com a escala do curso, é de 15 ⋅ para mais de 10.000 篇 dos documentos, elevará para 50 ⋅ 100 ⋅

### 步骤 3: avaliação

两种方法都输出主题词――问题是这些词是否连贯――

- **主题一致性（Topic Coherence，c_v）。**Em seguida, o número de pontos de referência é definido como "pontos de referência" (NPMI).`gensim.models.CoherenceModel`Não está configurado`coherence="c_v"`- Não.
- **主题多样性（Topic Diversity）。**Proporção de ocupado de todos os temas.
- **定性检查（Qualitative Inspection）。**阅读每个主题的高排名词──它们能指向真实事物吗?

## 如何选择(Quando escolher qual)

| 场景 | 选择 |
|-----------|------|
| 短文本（推文、评论、标题） | BERTopic |
| 包含混合主题的长文档 | LDA |
| 没有 GPU / 算力有限 | LDA 或 NMF |
| 需要文档级多主题分布 | LDA |
| 通过 LLM 集成实现主题命名 | BERTopic（直接支持） |
| 资源受限的边缘部署 | LDA |
| 追求最高语义一致性 | BERTopic |

O fator de consideração mais importante é a comprimento do arquivo. O cálculo do LDA é aplicável a qualquer comprimento.

## 实际应用(Use It)

Tecnologia de 2026:

- **BERTopic。**短文本及重视语义的场景的默认选择──
- **`gensim.models.LdaModel`。**Utilizado no ambiente de produção LDA clássico, maduro e experiência longa.
- **`sklearn.decomposition.LatentDirichletAllocation`。**便于实验的 LDA 实现──
- **NMF。**Não-negativo Matrix Factorization) ⋅ velocidade rápida, é um substituto de LDA, em breve texto
- **Top2Vec。**デザイン与BERTopic 类似──社区较小,但部分基准上表现不错──
- **FASTopic。**较新方法,在超大规模语料库上比BERTopic更快──
- **基于 LLM 的命名（LLM-Based Labeling）。**Antes de executar qualquer algoritmo de aglomeração, reprovar o modelo para cada um.

## 交付成果(Enviá-lo)

保存为 `outputs/skill-topic-picker.md`- Não .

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

## 练习(Exercícios)

1. **简单。**Em 20 Newsgroups dados conjuntos em formato com 5 temas LDA;. imprimir as primeiras 10 palavras de cada tema, manual nomeado por tema;.
2. **中等。**Em um mesmo 20 Newsgroups 子集上拟合BERTopic──LDA Comparar encontrar temas número, alta classificação e consonância de determinação──Qual é o método que pode apresentar mais claramente a verdadeira categoria?
3. **困难。**Em sua base de linguagem, calcular a LDA e BERTopic de c_v                                                                                                                                                                                                                                                      

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 主题（Topic） | 语料库所讨论的事物 | 词上的概率分布（LDA），或相似文档的簇（BERTopic）。 |
| 混合隶属（Mixed Membership） | 文档有多个主题 | LDA 为每篇文档分配一个覆盖所有主题的分布。 |
| UMAP | 降维 | 保留局部结构的流形学习（Manifold Learning），用于 BERTopic。 |
| HDBSCAN | 密度聚类 | 寻找大小不一的簇；为离群点生成“噪声”标签（-1）。 |
| c_v 一致性（c_v Coherence） | 主题质量指标 | 滑动窗口内主题高排名词的归一化点互信息（NPMI），转为上下文向量并用余弦相似度比较。 |

## 延伸阅读(Ler mais)

- [Blei、Ng、Jordan（2003）：潜在狄利克雷分配（Latent Dirichlet Allocation）](https://www.jmlr.org/papers/volume3/blei03a/blei03a.pdf)O que é que é o problema?
- [Grootendorst（2022）：BERTopic：基于类别 TF-IDF 的神经主题建模（BERTopic: Neural topic modeling with a class-based TF-IDF procedure）](https://arxiv.org/abs/2203.05794)O que é que é o assunto?
- [Röder、Both、Hinneburg（2015）：探索主题一致性度量的空间（Exploring the Space of Topic Coherence Measures）](https://svn.aksw.org/papers/2015/WSDM_Topic_Evaluation/public.pdf)O artigo 1.° do Tratado de Maastricht, de 17 de Dezembro de 1991, foi publicado em
- [BERTopic 文档](https://maartengr.github.io/BERTopic/)O estudo foi realizado em um laboratório de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórios de laboratórias em laboratórios de laborató
