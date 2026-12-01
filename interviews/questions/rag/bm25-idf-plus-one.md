---
id: bm25-idf-plus-one
title: 解读 BM25 词项打分的核心四行代码
card: rag
kind: code-reading
level: 3
roles: [applied-ai-engineer, ai-data-engineer]
rounds: [coding, ml-depth]
tags: [bm25, code-reading, idf, lexical]
minutes: 10
lessons: [phases/11-llm-engineering/07-advanced-rag, phases/19-capstone-projects/65-hybrid-retrieval-bm25-dense]
manuals: []
practice: [bm25]
cheatsheet: [rag-production]
related: [rag/error-code-query-misses, rag/rrf-beats-score-sum]
updated: 2026-11-03
---

请阅读高级检索课程中 BM25 打分器的这四行代码。解释对数函数内部 `+ 1` 的作用、说明 `k1` 和 `b` 各自控制什么行为，并描述当一个词出现在超过半数文档中时会发生什么。

```python
idf = math.log((self.n_docs - df + 0.5) / (df + 0.5) + 1)
numerator = tf * (self.k1 + 1)
denominator = tf + self.k1 * (1 - self.b + self.b * doc_len / self.avg_dl)
score += idf * numerator / denominator
```

## Short answer

在计算逆文档频率时，在对数项里面额外附加的偏移常数 `+ 1` 用于计算平滑逆文档频率：如果没有它，出现在大多数文档里的词会得到负权重，加上它之后权重始终保持非负。`k1` 控制词频重复出现时边际增益饱和的速度，`b` 控制对长文档的惩罚力度。出现在绝大多数文档中的高频词权重会趋近于零，这正是对待停用词应有的处理方式。

## Full answer

### 逆文档频率与平滑项

对数内部的比值近似于“不含该词的文档数加上二分之一”除以“包含该词的文档数加上二分之一”。当包含该词的文档少于一半时，比值大于一，对数为正。一旦该词出现在超过半数文档中，比值跌破一，不加平滑的对数就会变成负数。加入 `+ 1` 保证整体输入恒大于一，从而使权重维持正值。实战课程指出，这对于广泛出现在各文档中的停用词以及容易越过半数文档线的小型语料库尤为重要。

### 词频饱和控制

词频因子为 `tf * (k1 + 1)` 除以 `tf + k1 * (...)`。随着 `tf` 增大，该比值渐近趋近于 `k1 + 1`，因此把一个词重复 50 次的文档并不会获得仅出现一次文档的 50 倍分数。高级 RAG 课程将 `k1` 默认设为 1.2，实战课程则采用公开文献推荐值 1.5，并建议在没有基准测试支撑前不要轻易改动。

### 文档长度归一化

`b` 用于缩放文档长度惩罚项。当 `b` 为零时完全忽略文档长度；当 `b` 为一时施加完整的长度惩罚。两门课程都将默认 `b` 设为 0.75，即适度惩罚较长文档，但并非按长度线性惩罚。

### 字段加权

实战课程在建索引阶段通过重复标题或符号名称词频的方式实现字段加权（例如在正文前多重复几次符号名），而上述打分代码本身保持完全不变。

## Follow-ups

- **Level 3:** 如果某个词出现在语料库的每一篇文档中，它的权重是多少？ Expected: 此时 df 等于总文档数，对数里的比值趋近于零，加一后对数接近零，因此该词几乎不贡献任何分数。
- **Level 3:** 某篇文档把查询词重复写了 50 遍，它的得分会比只出现一遍高多少？ Expected: 远低于 50 倍；词频饱和机制会让该因子随词频增长而收敛到 k1 加 1 附近。
- **Level 4:** 什么情况下需要调整参数 `b`？ Expected: 当长文档明显只是堆砌无关废话时调大 `b`；当文档长度与主题相关性无关（例如多主题长手册）时向零调小 `b`。
- **Level 4:** 两门课程给出的 `k1` 默认值不同，工程中该如何选？ Expected: 除非针对自家语料库的评测证明需要调整，否则沿用文献默认推荐值；调优 k1 和 b 时必须通过重跑评测框架来验证，绝不能凭直觉修改。

## Wrong answers

- "加上 +1 是为了防止对零取对数。" 由于分子分母都加了二分之一，比值永远不会为零；+1 的真正目的是防止词频跨过半数文档时权重变为负数。
- "k1 控制最终保留多少条检索结果。" k1 是控制词频边际收益衰减速度的饱和常数，与返回数量无关。
- "b 越大越偏好长文档。" 恰好相反，b 越大对长文档的长度惩罚越重；只有 b 等于零时才不惩罚长度。

## Taught in

[高级 RAG 课程](../../../phases/11-llm-engineering/07-advanced-rag/) 给出了这段打分代码，[混合检索实战课](../../../phases/19-capstone-projects/65-hybrid-retrieval-bm25-dense/) 则解释了平滑 IDF、默认参数与字段加权。
