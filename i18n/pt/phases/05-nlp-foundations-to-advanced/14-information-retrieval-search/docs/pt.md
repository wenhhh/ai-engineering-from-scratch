# 信息检索与搜索(Receber e procurar informações)

> BM25 精确但脆弱,密检索覆盖广却会漏关键词──混合检索是2026年默认选择,其余工作是调优──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 02（词袋与 TF-IDF，BoW + TF-IDF），阶段 5 · 04（GloVe、FastText 与子词，Subword）
**Time:** ~75 分钟

## 问题(O problema)

Usador输入se alguém mente para ganhar dinheiro(有人骗钱会怎样), espera encontrar prática prática aplicada 条§ 420 IPC──关键词搜索完全漏掉它,因为没有共同词汇;若嵌没在法律文本上训练,语义搜索也会漏掉──真实搜索必须同时处理两者──

信息检索(Information retrieval,IR) é cada RAG 系统、搜索框、文档站模糊查找背后的流水线──2026年可用于生产的架构不是单一方法,而是一系列互补方法,每个环节弥补前面的失效──

Esta aula constrói as partes, e aponta que cada parte resolve quais são as falhas.

## 概念(O conceito)

![混合检索：BM25 + 稠密检索 + RRF + 交叉编码器重排](../assets/retrieval.svg)

共四层,按需选用──

1. **稀疏检索（Sparse retrieval，BM25）。**速度快,精确匹配准,语义能力差,运行于倒排索引(Invertido índice) ・・・ em milhões de artigos em arquivos por consulta inferior a 10ms,擅长法条引用、产品代码、错误消息、命名实体──
2. **稠密检索（Dense retrieval）。**Em seguida, o usuário pode fazer uma pesquisa com um arquivo, executar uma pesquisa com o vizinho, capturar a semelhança entre o significado e a linguagem.
3. **融合（Fusion）。**合并稀疏与密排序列表──倒数排名融合 (RRF) é uma simples opção, pois ignora diferentes números primitivos, usando apenas uma posição de classificação.
4. **交叉编码器重排（Cross-encoder rerank）。**取融合后前30 项,将查询和文档联合输入交叉编码器,对对评分,保留前5 项──交叉编码器每对处理比双编码器慢,但确实多;只处理前30 项可摊薄成本──

三路检索(BM25 + 密 + SPLADE等学习式稀疏检索) venceu os dois caminhos em 2026, mas precisa de infraestrutura de aprendizagem de índice raro.

```figure
gx-hybrid-retrieval
```

## 动手实现(Construir)

### 步骤 1: desde zero realizar BM25(BM25 a partir do zero)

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

∆os parâmetros que devem ser compreendidos:`k1=1.5`控制词频和(saturação de frequência térmica),越高越重视重复;`b=0.75`控制长度归一化,0 忽略文档长度,1 完全归一化──默认值来自Robertson 原论文建议,通常无需调整──

### 步骤 2: 双编码器密检索(Retrieval de densidade com um bi-encoder)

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

Para inserir L2 归结, fazer ponto积 igual ao restante similaridade.`all-MiniLM-L6-v2`Por 384 维, velocidade rápida, suficiente para vencer a maioria`paraphrase-multilingual-MiniLM-L12-v2`• a procura da maior precisão`bge-large-en-v1.5`Ou `e5-large-v2`- Não.

### 步骤 3:倒数排名融合(Fusão de Câncreas Reciproca)

```python
def reciprocal_rank_fusion(rankings, k=60):
    scores = {}
    for ranking in rankings:
        for rank, (_, doc_idx) in enumerate(ranking):
            scores[doc_idx] = scores.get(doc_idx, 0.0) + 1.0 / (k + rank + 1)
    fused = sorted(scores.items(), key=lambda x: x[1], reverse=True)
    return [(score, doc_idx) for doc_idx, score in fused]
```

常量                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `k=60`A partir de RRF`k`越高,排名差异的贡献越平缓;`k`越低,靠前排名越占主导──60 é o valor de referência do tempo de publicação, normalmente sem necessidade de regulação──60

### 步骤 4: mixed search与重排 (busca híbrida + re-ranqueamento)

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

A partir de agora, o sistema de codificação de dados será combinado em três fases: BM25 找词汇匹配, 密检索找语义匹配, RRF 无分数校准便便可融合两排名――.

### 步骤 5: avaliação

| 指标 | 含义 |
|--------|---------|
| 前 k 项召回率（Recall@k） | 对存在正确文档的查询，正确文档有多大比例进入前 k 项？ |
| 平均倒数排名（Mean Reciprocal Rank，MRR） | 第一个相关文档的 1/rank 的平均值。 |
| 前 k 项归一化折损累计增益（nDCG@k） | 考虑相关性等级，而不只是相关或不相关的二元判断。 |

Para o RAG, o detector.**Recall@k**É o valor mais importante. Não há nenhuma resposta.

调试提示:对失败查询,比对稀疏与密排名──如果一方找到正确文档,另一方没有找到,可能是词汇不匹配,可补齐缺失的另一种检索;也可能是语义歧义,可换更好的嵌入或加重排器──

## 实际应用(Use It)

2026  

| 规模 | 技术栈 |
|-------|-------|
| 1k-100k 篇文档 | 内存 BM25 + `all-MiniLM-L6-v2` 嵌入 + RRF，无须独立数据库。 |
| 100k-10M 篇文档 | FAISS 或 pgvector 负责稠密检索，Elasticsearch / OpenSearch 负责 BM25，两者并行运行。 |
| 10M+ 篇文档 | 使用支持混合检索的 Qdrant / Weaviate / Vespa / Milvus，对前 30 项交叉编码器重排。 |
| 追求前沿最高质量 | 三路（BM25 + 稠密 + SPLADE）加 ColBERT 后期交互（Late-interaction）重排 |

O que quer que seja, deve ser avaliado o orçamento.

### 2026 年生产 RAG 的实践教训(As lições duramente ganhas)

- **80% 的 RAG 失效可追溯到数据摄取（Ingestion）和分块（Chunking），而不是模型。**O grupo passou vários dias trocando LLM, revisando cada três perguntas, e de fato voltou uma vez com o erro de escrever.
- **分块策略比分块大小更重要。**定长切分会破坏表格、代码和嵌套标题──默认采用感知句子边界的切分;技术文档和产品手册值得使用语义或LLM 分块──
- **父文档模式（Parent-doc pattern）。**检索较小子块提高精确率; quando vários blocos do mesmo capítulo aparecem, trocar por blocos do mesmo permanece no seguinte, não há necessidade de re-treinamento para melhorar a qualidade da resposta.
- **k_rerank=3 通常最优。** após a saída, cada bloco aumenta o custo de produção e a demora de produção, mas não melhora a qualidade da resposta
- **假设文档嵌入（HyDE）或查询扩展（Query expansion）。**De acordo com a consulta gerar falsos pensamentos, embuxar-se em ele reexaminar, resolver problemas e diferenças de expressão no arquivo de longa duração, não é necessário treinar para aumentar a precisão.
- **上下文预算小于 8K 词元。**Continuar a tocar esta limite, significa que o peso é muito grande.
- **一切纳入版本管理。**提示词、分块规则、嵌入模型、重排器, qualquer movimento vai realmente destruir a qualidade da resposta──对忠诚性、上下文精确率、未回答问题率 设置CI 门禁,在用户看到前阻止回归──
- **三路检索（BM25 + 稠密 + SPLADE 等学习式稀疏）在 2026 年基准中胜过两路**, especialmente os dados de consulta de palavras e palavras.

De acordo com as medições do setor de 2026, o design racional de inspeção pode reduzir 70-90% das imagens. A maioria dos RAGs aumentam o desempenho de inspeção melhor, e não de modelos de menor modulação.

## 交付成果(Enviá-lo)

保存为 `outputs/skill-retrieval-picker.md`- Não .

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

## 练习(Exercícios)

1. **简单。**Em 500 artigos no arquivo de linguagem`hybrid_search`, test 20 inquéritos, comparado com o BM25 puro, puro, secreto, e os 5 primeiros métodos combinados.
2. **中等。**加入 MRR 计算── para cada consulta de teste de documentos verdadeiros conhecidos, encontrar o documento verdadeiro em BM25、密与混合排名中的位置,分别报告 MRR──
3. **困难。**Usar Transformadores de Sentença MultipleNegativosRankingLoss em seu campo de pesquisa, de 500 consultas  documentos para formação de treinamento, comparar a taxa de convocação de pesquisa anterior e posterior.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| BM25 | 关键词搜索 | Okapi BM25，根据词频、IDF 和长度为文档评分。 |
| 稠密检索（Dense retrieval） | 向量搜索 | 将查询与文档编码为向量，查找最近邻。 |
| 双编码器（Bi-encoder） | 嵌入模型 | 独立编码查询与文档，查询时快。 |
| 交叉编码器（Cross-encoder） | 重排模型 | 联合编码查询与文档，慢但准确。 |
| 倒数排名融合（RRF） | 排名融合 | 将 `1/(k + rank)` 求和以组合两份排名。 |
| 前 k 项召回率（Recall@k） | 检索指标 | 相关文档进入前 k 项的查询比例。 |

## 延伸阅读(Ler mais)

- [Robertson 与 Zaragoza（2009）：概率相关性框架，BM25 及其扩展（The Probabilistic Relevance Framework: BM25 and Beyond）](https://www.staff.city.ac.uk/~sbrp622/papers/foundations_bm25_review.pdf)O que é que eu faço?
- [Karpukhin 等（2020）：开放域问答的稠密段落检索（Dense Passage Retrieval for Open-Domain QA）](https://arxiv.org/abs/2004.04906):DPR, clásico dobê编码器──
- [Formal 等（2021）：SPLADE，稀疏词汇与扩展模型（Sparse Lexical and Expansion Model）](https://arxiv.org/abs/2107.05720)O método de aprendizagem de uma pequena quantidade de dados é o método de aprendizagem de uma pequena quantidade de dados.
- [Cormack、Clarke、Büttcher（2009）：倒数排名融合优于 Condorcet 与单独排名学习方法（Reciprocal Rank Fusion outperforms Condorcet and individual Rank Learning Methods）](https://plg.uwaterloo.ca/~gvcormac/cormacksigir09-rrf.pdf)O artigo 1.o do Tratado de Maastricht é publicado em
- [Khattab 与 Zaharia（2020）：ColBERT，高效有效的段落搜索（Efficient and Effective Passage Search）](https://arxiv.org/abs/2004.12832)O que é que é o que é?
