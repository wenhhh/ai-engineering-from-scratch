# 信息检索与搜索 (Recuperar y buscar información)

> BM25 精确但脆弱,密检索覆盖广却会漏关键词──混合检索是2026年默认选择,剩余工作是调优──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 02（词袋与 TF-IDF，BoW + TF-IDF），阶段 5 · 04（GloVe、FastText 与子词，Subword）
**Time:** ~75 分钟

## 问题(El problema)

Usador输入qué pasa si alguien miente para obtener dinero(有人骗钱会怎样), espero encontrar el código práctico aplicableSección 420 IPC──关键词搜索完全漏掉它,因为没有共同词汇;若嵌没在法律文本上训练,语义搜索也会漏掉──true搜索必须同时处理两者──

信息检索(Information retrieval,IR) es cada RAG 系统、搜索框、文档站模糊查找背后的流水线──2026年可用于生产的架构不是单一方法, sino una serie de métodos complementarios, cada环节弥补前面的失效──

Este curso construye cada una de las secciones y señala que cada una de ellas resuelve los errores.

## 概念(El concepto)

![混合检索：BM25 + 稠密检索 + RRF + 交叉编码器重排](../assets/retrieval.svg)

共四层, según la necesidad de seleccionar.

1. **稀疏检索（Sparse retrieval，BM25）。**速度快,精确匹配准,语义能力差,运行于倒排索引(Invertido índice) ⋅ En millones de artículos en archivos cada consulta es inferior a 10ms,擅长法条引用、产品代码、错误消息、命名实体──
2. **稠密检索（Dense retrieval）。**Se puede utilizar la búsqueda de datos de datos de velocidad, realizar búsquedas de proximidad, captar la similitud de significado y de significado, pero se puede perder sólo un caracteres de la misma clave.
3. **融合（Fusion）。**合并稀疏与密排序列表──倒数排名融合 (RRF) es una opción simple y confusa, ya que ignora la cantidad de elementos originales diferentes, sólo con la posición de la clasificación── cuando se dirige una señal dentro de un área conocida, también se puede utilizar la combinación de poderes.
4. **交叉编码器重排（Cross-encoder rerank）。**取融合后前30项,将查询和文档联合输入交叉编码器,对对评,保留前5项――交叉编码器每对处理比双编码器慢,但确实多;只处理前30项可摊薄成本――

三路检索 (BM25 + 密 + SPLADE等学习式稀疏检索) en 2026 años.

```figure
gx-hybrid-retrieval
```

## 动手实现(Construirlo)

### 步骤 1: desde zero lograr BM25(BM25 desde cero)

```python
import math
import re
from collections import Counter

TOKEN_RE = re.compile(r"[a-z0-9]+")


def tokenize(text):
    return TOKEN_RE.findall(text.lower())


class BM25:
    def __init__(self, corpus, k1=1.5, b=0.75):
        if not corpus:
            raise ValueError("corpus must not be empty")
        self.corpus = [tokenize(d) for d in corpus]
        self.k1 = k1
        self.b = b
        self.n_docs = len(self.corpus)
        self.avg_dl = sum(len(d) for d in self.corpus) / self.n_docs
        self.df = Counter()
        for doc in self.corpus:
            for term in set(doc):
                self.df[term] += 1

    def idf(self, term):
        n = self.df.get(term, 0)
        return math.log(1 + (self.n_docs - n + 0.5) / (n + 0.5))

    def score(self, query, doc_idx):
        q_tokens = tokenize(query)
        doc = self.corpus[doc_idx]
        dl = len(doc)
        freq = Counter(doc)
        score = 0.0
        for term in q_tokens:
            f = freq.get(term, 0)
            if f == 0:
                continue
            numerator = f * (self.k1 + 1)
            denominator = f + self.k1 * (1 - self.b + self.b * dl / self.avg_dl)
            score += self.idf(term) * numerator / denominator
        return score

    def rank(self, query, top_k=10):
        scored = [(self.score(query, i), i) for i in range(self.n_docs)]
        scored.sort(reverse=True)
        return scored[:top_k]
```

∆ Dos elementos que hay que conocer:`k1=1.5`控制词频和(saturation de frecuencia térmica),越高越重视重复;`b=0.75`控制长度归一化,0 忽略文档长度,1 完全归一化──默认值来自Robertson 原论文建议,通常无需调整──

### 步骤 2: 双编码器密检索(Densación de la recuperación con un bi-encoder)

```python
from sentence_transformers import SentenceTransformer
import numpy as np


def build_dense_index(corpus, model_id="sentence-transformers/all-MiniLM-L6-v2"):
    encoder = SentenceTransformer(model_id)
    embeddings = encoder.encode(corpus, normalize_embeddings=True)
    return encoder, embeddings


def dense_search(encoder, embeddings, query, top_k=10):
    q_emb = encoder.encode([query], normalize_embeddings=True)
    sims = (embeddings @ q_emb.T).flatten()
    order = np.argsort(-sims)[:top_k]
    return [(float(sims[i]), int(i)) for i in order]
```

Para integrar L2 归结, hacer que el punto acumulado sea igual a la similaridad de los demás cuerpos.`all-MiniLM-L6-v2`Por 384 维, velocidad rápida, suficiente para ganar la mayoría`paraphrase-multilingual-MiniLM-L12-v2`• Buscar la máxima precisión`bge-large-en-v1.5`O `e5-large-v2`¿Qué es eso?

### 步骤 3:倒数排名融合(Fusión de rango recíproco)

```python
def reciprocal_rank_fusion(rankings, k=60):
    scores = {}
    for ranking in rankings:
        for rank, (_, doc_idx) in enumerate(ranking):
            scores[doc_idx] = scores.get(doc_idx, 0.0) + 1.0 / (k + rank + 1)
    fused = sorted(scores.items(), key=lambda x: x[1], reverse=True)
    return [(score, doc_idx) for doc_idx, score in fused]
```

常量                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `k=60`De RRF original`k`越高,排名差异的贡献越平缓;`k`越低,靠前排名越占主导──60 es el valor predeterminado de la publicación, normalmente sin necesidad de regular──60

### 步骤 4: Mixed search con重排 (buscar híbrido + re-ranquear)

```python
from sentence_transformers import CrossEncoder

reranker = CrossEncoder("cross-encoder/ms-marco-MiniLM-L-6-v2")


def hybrid_search(query, bm25, encoder, dense_embeddings, corpus, top_k=5, pool_size=30, reranker=reranker):
    sparse_ranking = bm25.rank(query, top_k=pool_size)
    dense_ranking = dense_search(encoder, dense_embeddings, query, top_k=pool_size)
    fused = reciprocal_rank_fusion([sparse_ranking, dense_ranking])[:pool_size]

    pairs = [(query, corpus[doc_idx]) for _, doc_idx in fused]
    scores = reranker.predict(pairs)
    reranked = sorted(zip(scores, [doc_idx for _, doc_idx in fused]), reverse=True)
    return reranked[:top_k]
```

Se reunirán tres fases: BM25 找词汇匹配, 密检索找语义匹配, RRF 无分数校准便便可融合两排名──交叉编码器 se reunirá con el archivo, se volverá a evaluar los primeros 30 artículos, se captará la relación de detalle de los dos editores, se conservará los primeros 5 artículos──

### 步骤 5: evaluación

| 指标 | 含义 |
|--------|---------|
| 前 k 项召回率（Recall@k） | 对存在正确文档的查询，正确文档有多大比例进入前 k 项？ |
| 平均倒数排名（Mean Reciprocal Rank，MRR） | 第一个相关文档的 1/rank 的平均值。 |
| 前 k 项归一化折损累计增益（nDCG@k） | 考虑相关性等级，而不只是相关或不相关的二元判断。 |

Para el RAG, el buscador.**Recall@k**Es el número más importante.

调试提示: Se puede encontrar una búsqueda de palabras que no coincidan, que puede ser completada, que no se encuentre; también puede ser una búsqueda de palabras que se encuentran en el mismo lugar.

## 实际应用(Use It)

2026 años de tecnología:

| 规模 | 技术栈 |
|-------|-------|
| 1k-100k 篇文档 | 内存 BM25 + `all-MiniLM-L6-v2` 嵌入 + RRF，无须独立数据库。 |
| 100k-10M 篇文档 | FAISS 或 pgvector 负责稠密检索，Elasticsearch / OpenSearch 负责 BM25，两者并行运行。 |
| 10M+ 篇文档 | 使用支持混合检索的 Qdrant / Weaviate / Vespa / Milvus，对前 30 项交叉编码器重排。 |
| 追求前沿最高质量 | 三路（BM25 + 稠密 + SPLADE）加 ColBERT 后期交互（Late-interaction）重排 |

ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ ˇ

### 2026 年生产 RAG 的实践教训(Las lecciones duramente ganadas)

- **80% 的 RAG 失效可追溯到数据摄取（Ingestion）和分块（Chunking），而不是模型。**团队花数周换LLM、调提示词,检索却每三查询就然回复一次错误上下文──先修分块──
- **分块策略比分块大小更重要。**定长切分会破坏表格、代码和嵌套标题──默认采用感知句子边界的切分;技术文档和产品手册值得使用语义或LLM 分块──
- **父文档模式（Parent-doc pattern）。**检索较小子块提高精确率; cuando aparecen varios bloques del mismo capítulo, cambiar por bloques del mismo se mantiene en el siguiente, no se necesita volver a entrenar para mejorar el calidad de la respuesta.
- **k_rerank=3 通常最优。**超出后每多块都会增加词元成本和生成延迟,但没有改善答案质量──如果 k=8 仍然优于 k=3,说明重排器表现不足──
- **假设文档嵌入（HyDE）或查询扩展（Query expansion）。**Según la consulta generar falsas respuestas, enmembrar en ella recensión, superar la diferencia entre el problema y el lenguaje del archivo largo, no se necesita entrenamiento para mejorar la precisión.
- **上下文预算小于 8K 词元。**Continuamente tocar este límite, significa que el peso del equipo es demasiado grande.
- **一切纳入版本管理。**提示词、分块规则、嵌入模型、重排器, cualquier desplazamiento se va a destruir de verdad la calidad de la respuesta──对忠诚性、上下文精确率、未回答问题率设置CI 门禁,在用户看到前阻止回归──
- **三路检索（BM25 + 稠密 + SPLADE 等学习式稀疏）在 2026 年基准中胜过两路**, especialmente en la búsqueda de palabras y palabras. Infraestructura de apoyo SPLADE  índice en el momento de entregarlo.

Según las mediciones del sector de 2026, el diseño razonable de la inspección puede reducir el 70-90% de las imágenes. La mayoría de las RAG mejoran el rendimiento de la inspección mejor, y no de los modelos más pequeños.

## 交付成果(Envío)

保存为                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `outputs/skill-retrieval-picker.md`¿Qué es esto ?

```markdown
---
name: retrieval-picker
description: 为给定语料库和查询模式选择检索（Retrieval）技术栈。
version: 1.0.0
phase: 5
lesson: 14
tags: [nlp, retrieval, rag, search]
---

根据需求（语料库规模、查询模式、延迟预算、质量要求、基础设施约束），输出：

1. 技术栈：仅 BM25、仅稠密检索、混合（BM25 + 稠密 + RRF）、混合加交叉编码器重排，或三路（BM25 + 稠密 + 学习式稀疏）。
2. 稠密编码器：给出具体模型名称，与语言、领域和上下文长度匹配。
3. 重排器：若使用，给出具体交叉编码器模型。指出对前 30 项重排会增加 30-100ms 延迟。
4. 评估计划：Recall@10 是检索器主要指标，多答案用 MRR。先建基线，再相对它测量增量改进。

语料含命名实体、错误代码或产品 SKU 时，拒绝推荐纯稠密检索，除非用户证明它能处理精确匹配。在法律、医学等高风险检索中，若最终前 5 项决定用户答案，拒绝跳过重排。
```

## 练习(Ejercicios)

1. **简单。**En 500 篇文档的语料实现上述 `hybrid_search`, test 20 consultas, comparar con la pure BM25、 pure密、 mixta tres métodos de los primeros 5                                                                                                                                                                                                                                                  
2. **中等。**加入 MRR 计算── para cada consulta de prueba de documentos correctos conocidos, encontrar los documentos correctos en la BM25、密与混合排名,分别报告 MRR──
3. **困难。**Usar la frase Transformers de MultipleNegativesRankingLoss en su área de la información, desde 500 consultas  archivos para la construcción de entrenamiento, comparar la información de la información previa y posterior llamada de vuelta.

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| BM25 | 关键词搜索 | Okapi BM25，根据词频、IDF 和长度为文档评分。 |
| 稠密检索（Dense retrieval） | 向量搜索 | 将查询与文档编码为向量，查找最近邻。 |
| 双编码器（Bi-encoder） | 嵌入模型 | 独立编码查询与文档，查询时快。 |
| 交叉编码器（Cross-encoder） | 重排模型 | 联合编码查询与文档，慢但准确。 |
| 倒数排名融合（RRF） | 排名融合 | 将 `1/(k + rank)` 求和以组合两份排名。 |
| 前 k 项召回率（Recall@k） | 检索指标 | 相关文档进入前 k 项的查询比例。 |

## 延伸阅读(Lea más)

- [Robertson 与 Zaragoza（2009）：概率相关性框架，BM25 及其扩展（The Probabilistic Relevance Framework: BM25 and Beyond）](https://www.staff.city.ac.uk/~sbrp622/papers/foundations_bm25_review.pdf):权威 BM25 讲解。
- [Karpukhin 等（2020）：开放域问答的稠密段落检索（Dense Passage Retrieval for Open-Domain QA）](https://arxiv.org/abs/2004.04906):DPR, clásico doble codificador
- [Formal 等（2021）：SPLADE，稀疏词汇与扩展模型（Sparse Lexical and Expansion Model）](https://arxiv.org/abs/2107.05720): reducción y reducción de la diferencia entre la investigación y la investigación
- [Cormack、Clarke、Büttcher（2009）：倒数排名融合优于 Condorcet 与单独排名学习方法（Reciprocal Rank Fusion outperforms Condorcet and individual Rank Learning Methods）](https://plg.uwaterloo.ca/~gvcormac/cormacksigir09-rrf.pdf):RRF 论文──
- [Khattab 与 Zaharia（2020）：ColBERT，高效有效的段落搜索（Efficient and Effective Passage Search）](https://arxiv.org/abs/2004.12832): 后期交互检索──
