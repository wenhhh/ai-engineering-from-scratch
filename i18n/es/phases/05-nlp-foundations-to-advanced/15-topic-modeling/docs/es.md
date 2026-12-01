#                                                                                                                                                                                                                                                               

> LDA:文档是主题的混合,主题是词上的分布──BERTópico:文档在嵌入空间聚类,就是主题──目标相同,分解方式不同──

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 02（词袋 BoW + TF-IDF）、阶段 5 · 03（Word2Vec）
**Time:** 约 45 分钟

## 问题(El problema)

Tienes 10.000 artículos de clientes en el trabajo, 50.000 artículos de noticias, o 200.000 artículos de noticias. Necesitas saber qué se está hablando en el caso de que no lo leas. No tienes categorías bien marcadas, ni siquiera sabes cuántas categorías hay.

El tema de la investigación es el tema de la investigación y la investigación de la investigación.

两类算法占据主流──LDA(2003) Considerar cada documento como una mezcla de temas potenciales, distribuir cada tema como una distribución en palabras, a través del método de Bayes.

BERTopic(2020) con el documento de codificación BERT, con UMAP 降维, con HDBSCAN 聚类, reaprobando basado en categorías TF-IDF 提取主题词── para el texto corto, los medios sociales, así como la similaridad entre los términos en un escenario más importante, tiene más ventajas── un documento sólo distribuye un tema, esto es un límite para el contenido de la historia.

Esta clase se basa en la comprensión directa de ambos, y explica en qué material de lenguaje debe elegirse.

## 概念(El concepto)

![LDA 混合模型与 BERTopic 聚类对比](../assets/topic-modeling.svg)

**LDA 的生成过程（Generative Story）。**Cada tema es una distribución en la palabra, cada documento es una mezcla de temas. Cuando se genera una palabra en el archivo, primero se toma un tema de la distribución de los archivos, luego se toma un palabra de la distribución de ese tema.

El LDA de la clave de salida:

- `doc_topic`: forma `(n_docs, n_topics)`de la matriz, cada línea y para 1, indican el tema de la documentación
- `topic_word`: forma `(n_topics, vocab_size)`de la matriz, cada línea y para 1, representa la distribución de los términos del tema.

**BERTopic 流水线（Pipeline）。**

1. Usó la frase de Transformer, por ejemplo.`all-MiniLM-L6-v2`) codificar cada artículo, obtener 384 dimensiones.
2. Utiliza UMAP 降至约5维度.BERT 嵌入维度过高,不适合直接聚类.
3. Usar HDBSCAN 聚类── es un método basado en la densidad, generará un gran número de puntos y un grupo de puntos.
4. Para cada archivo calculado en base a la categoría TF-IDF, 提取排名靠前的词──

输出为每篇文档的一个主题,另有 -1 离群点标签──也可以通过 HDBSCAN的概率向量获得软附属关系(Soft Membership)──

```figure
topic-drift
```

## 动手实现(Construirlo)

### Paso 1: a través de la pequeña-aprender usando LDA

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

Nota: Aquí se ha eliminado el stop-use word, min_df 和 max_df 过稀有词和无处不在的词; utilizar CountVectorizer y no TfidfVectorizer, ya que LDA 需要原始计量──

### 步骤 2:Tópico de la producción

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

选条件                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          `Topic != -1`Se eliminará el cubo de puntos de separación de BERTopic, es decir, HDBSCAN 无法聚类的文档.`min_topic_size` control HDBSCAN                                                                                                                                                                                                                                                            

### 步骤 3: evaluación

两种方法都输出主题词――问题是这些词是否连贯―― ¿Qué es lo que se dice en el texto?

- **主题一致性（Topic Coherence，c_v）。**En el siguiente, en el siguiente, se incluye el número de puntos de referencia de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información.`gensim.models.CoherenceModel`Y la configuración `coherence="c_v"`¿Qué es eso?
- **主题多样性（Topic Diversity）。**Proporción ocupada de los temas en el dominio interno.
- **定性检查（Qualitative Inspection）。**¿Pueden señalarse hacia la realidad? ¿El juicio artificial es todavía la última línea de defensa?

## ¿Cómo seleccionar cuándo elegir cuál)

| 场景 | 选择 |
|-----------|------|
| 短文本（推文、评论、标题） | BERTopic |
| 包含混合主题的长文档 | LDA |
| 没有 GPU / 算力有限 | LDA 或 NMF |
| 需要文档级多主题分布 | LDA |
| 通过 LLM 集成实现主题命名 | BERTopic（直接支持） |
| 资源受限的边缘部署 | LDA |
| 追求最高语义一致性 | BERTopic |

 El factor de consideración más importante es la longitud del archivo.  El cálculo de la LDA se aplica a cualquier longitud.  El archivo supera la longitud de la siguiente longitud en el modelo de inserción, ya sea en la acumulación posterior de bloques, o en el uso de LDA.

## 实际应用(Use It)

Tecnología de 2026:

- **BERTopic。**短文本及重视语义的场景的默认选择──
- **`gensim.models.LdaModel`。**Utilizado en el clásico LDA de medio ambiente de producción, maduro y experimentado.
- **`sklearn.decomposition.LatentDirichletAllocation`。**便于实验的 LDA 实现──
- **NMF。**La matriz no negativa de la factorización (non-negative matrix factorization) ⋅ velocidad rápida, es el reemplazo de LDA, en el texto corto en el texto.
- **Top2Vec。**设计与BERTopic 类似──社区较小,但在部分基准上表现不错──
- **FASTopic。**较新方法,在超大规模语料库上比BERTopic更快──
- **基于 LLM 的命名（LLM-Based Labeling）。**Antes de ejecutar cualquier algoritmo de clasificación, después de hacer un modelo para cada uno.

## 交付成果(Envío)

保存为                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `outputs/skill-topic-picker.md`¿Qué es esto ?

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

## 练习(Ejercicios)

1. **简单。**En 20 grupos de noticias, los datos de los grupos se adaptaron con 5 temas LDA. ¿Imprimir las primeras 10 palabras de cada tema, manual para el tema denominado? ¿Algorithm encontrar verdadera clase?
2. **中等。**En el mismo 20 Newsgroups 子集上拟合BERTopic── comparar con LDA encontrar temas de número, alta clasificación y consonancia de determinación── ¿Qué método puede presentar más claramente la clase real?
3. **困难。**En su base de palabras, calcular la LDA y BERTopic de la c_v una coherencia. Se utiliza 5、10、20、50 de ejecuciones de temas, dibujar la coherencia con la curva de los cambios de número de temas.

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 主题（Topic） | 语料库所讨论的事物 | 词上的概率分布（LDA），或相似文档的簇（BERTopic）。 |
| 混合隶属（Mixed Membership） | 文档有多个主题 | LDA 为每篇文档分配一个覆盖所有主题的分布。 |
| UMAP | 降维 | 保留局部结构的流形学习（Manifold Learning），用于 BERTopic。 |
| HDBSCAN | 密度聚类 | 寻找大小不一的簇；为离群点生成“噪声”标签（-1）。 |
| c_v 一致性（c_v Coherence） | 主题质量指标 | 滑动窗口内主题高排名词的归一化点互信息（NPMI），转为上下文向量并用余弦相似度比较。 |

## 延伸阅读(Lea más)

- [Blei、Ng、Jordan（2003）：潜在狄利克雷分配（Latent Dirichlet Allocation）](https://www.jmlr.org/papers/volume3/blei03a/blei03a.pdf)El artículo de la LDA
- [Grootendorst（2022）：BERTopic：基于类别 TF-IDF 的神经主题建模（BERTopic: Neural topic modeling with a class-based TF-IDF procedure）](https://arxiv.org/abs/2203.05794)El tema es el tema de la investigación.
- [Röder、Both、Hinneburg（2015）：探索主题一致性度量的空间（Exploring the Space of Topic Coherence Measures）](https://svn.aksw.org/papers/2015/WSDM_Topic_Evaluation/public.pdf)El artículo de la Comisión de Asuntos Exteriores y de Derechos Humanos (CEDEAO)
- [BERTopic 文档](https://maartengr.github.io/BERTopic/): producción medioambiental referente, contenidos ejemplos de la calidad de vida.
