---
id: rrf-beats-score-sum
title: 为什么混合检索融合的是排名而不是原始分数
card: rag
kind: concept
level: 2
roles: [applied-ai-engineer, ai-data-engineer, ai-developer-relations-engineer]
rounds: [screen, ml-depth]
tags: [rrf, hybrid-search, rank-fusion, bm25]
minutes: 8
lessons: [phases/19-capstone-projects/65-hybrid-retrieval-bm25-dense, phases/11-llm-engineering/07-advanced-rag]
manuals: []
practice: [reciprocal-rank-fusion]
cheatsheet: [rag-production]
related: [rag/read-the-rrf-function, rag/error-code-query-misses]
updated: 2026-11-03
---

针对同一个查询，你同时拿到了 BM25 排序列表和向量相似度排序列表。一名工程师提议按 `alpha * BM25_score + (1 - alpha) * cosine` 来加权合并。这种做法有什么问题？应当改用什么方法？

## Short answer

BM25 分数没有固定上界且会随语料库统计量变化而漂移，而余弦相似度始终落在 -1 到 1 之间，因此每次重新建库后加权和的 `alpha` 都要重新标定。倒数排名融合（RRF）改为基于排名合并：每个文档在各列表中获得 `1 / (k + rank)` 之和，其中常数 k 取 60。排名在不同检索器之间天然量纲一致，因此完全不需要人工校准。

## Full answer

### 公式与计算示例

设某文档在向量列表排第 1、在 BM25 列表排第 5，则总分为 `1/(60+1) + 1/(60+5) = 0.0164 + 0.0154 = 0.0318`。另一篇文档分别排第 3 和第 2，得分为 `1/(60+3) + 1/(60+2) = 0.0159 + 0.0161 = 0.0320`。第二篇文档以微弱优势胜出：在两路列表中都表现靠前的文档，会击败仅在单路夺魁但在另一路排名垫底的文档。

### 常数 k 的作用

当 k 取 60 时，第 1 名贡献 1/61，第 10 名贡献 1/70。得分随排名衰减得较为平缓，因此排名稍靠后的候选依然拥有投票权。调小 k 会让头部几名主导排序，调大 k 则会让曲线更加平坦。

### 为什么选排名而不选分数

线性加权必须针对特定语料微调 `alpha`，且只要重新索引文档导致词频分布变化，BM25 的分值跨度就会改变，旧系数随即失效。排名本身没有量纲尺度。混合检索综合课程指出，自 2010 年以来的每一届公开 TREC 评测中，基于排名的融合基线都击败了分数插值法，主流生产级搜索引擎在文档中也得出了同样结论。

### 保留偏好调节的合理旋钮

如果你有明确实验证据表明某一路检索器在自有数据上更准，可以将该路算出的排名贡献乘以一个权重系数。这样既保留了平滑的排名衰减曲线，也维持了尺度无关的稳健性。

## Follow-ups

- **Level 2:** 常数 k 控制什么行为？ Expected: 它控制排名贡献随位次的衰减速度；当 k 为 60 时，第 1 名得 1/61、第 10 名得 1/70，靠后候选仍能参与竞争。
- **Level 2:** 什么时候会考虑把 k 调小？ Expected: 当希望每路列表的榜首结果对最终融合排序拥有压倒性主导权时。
- **Level 3:** 你确信在自家语料上 BM25 更可靠，如何在 RRF 中体现？ Expected: 给 BM25 列表的排名贡献乘上一个更大的列表级权重，同时保留其衰减形状和尺度无关特性。
- **Level 3:** 为什么重新建库后排名融合依然有效，而加权和却会失效？ Expected: 语料变化后排名的语义依然稳定，但 BM25 原始分数的均值与方差都会发生漂移，导致先前标定的 `alpha` 失去意义。

## Wrong answers

- "把两路分数都归一化到 0 到 1 区间再相加。" 两路分数在不同查询和不同语料上的分布形态依然迥异，每次重新索引后平衡点都会漂移。
- "直接按两路里最高的那次得分排序。" 由于 BM25 没有上界，一个极高的 BM25 得分会直接碾压所有查询，唯有排名才是跨引擎可比的单位。
- "融合只在两路打平时起决胜作用。" 在实测示例中，融合在各类查询上都在直接决定榜首归属，双路稳健的文档正是借此反超单路第一的文档。

## Taught in

课程 [混合检索](../../../phases/19-capstone-projects/65-hybrid-retrieval-bm25-dense/) 给出了公开公式、k 的作用以及反对分数插值的依据，课程 [高级 RAG](../../../phases/11-llm-engineering/07-advanced-rag/) 演算了两篇文档的对比实例。
