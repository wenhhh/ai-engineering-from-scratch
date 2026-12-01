---
id: cosine-is-the-default
title: 为什么向量检索默认使用余弦相似度排序
card: rag
kind: concept
level: 1
roles: [applied-ai-engineer, ai-data-engineer]
rounds: [screen, ml-breadth]
tags: [embeddings, cosine, vector-search]
minutes: 5
lessons: [phases/11-llm-engineering/06-rag, phases/05-nlp-foundations-to-advanced/13-question-answering]
manuals: []
practice: [cosine-top-k]
cheatsheet: [embeddings-vector-search]
related: []
updated: 2026-11-03
---

你在编写检索流水线的搜索步骤。一位同事想直接用查询向量和每个切片向量的原始点积来排序。你会改用哪种度量，以及在什么情况下点积才是正确的选择？

## Short answer

应使用余弦相似度，也就是将点积除以两个向量的模长之积。它只衡量向量之间的夹角，因此长切片和短切片是在语义方向上公平竞争，而不会受向量长度干扰。只有当向量模长本身携带了你想奖励的特定含义时，才适合直接使用原始点积。

## Full answer

### 三种常见度量对比

| 度量方式 | 计算含义 | 排序行为特征 |
|---|---|---|
| 余弦相似度 | 两向量夹角的余弦值，范围 -1 到 1 | 忽略向量模长，是检索场景默认选择 |
| 点积 | 对应维度乘积之和 | 模长更大的向量天然得分更高 |
| L2 距离 | 空间两点的直线欧氏距离 | 越小越近，同样受模长影响 |

余弦通过除以模长完成归一化，让不同长度切片只按方向比较。工程上讨论向量检索时，默认指的几乎都是余弦相似度。

### 代码实现

```python
def cosine_similarity(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    norm_a = math.sqrt(sum(x * x for x in a))
    norm_b = math.sqrt(sum(x * x for x in b))
    if norm_a == 0 or norm_b == 0:
        return 0.0
    return dot / (norm_a * norm_b)
```

其中零向量守卫分支在任意向量长度为零时直接返回零，避免空切片触发除零异常。

### 何时两者结果一致

许多嵌入模型直接输出单位长度向量，或者调用接口时要求返回归一化向量。问答系统课程正是先开启归一化编码，随后直接用普通矩阵乘法排序。对于单位向量，点积在数学上严格等于余弦，因此计算更便宜的矩阵点积能给出完全相同的排序。

## Follow-ups

- **Level 1:** 余弦相似度取值 1、0 和 -1 分别代表什么几何关系？ Expected: 分别代表方向完全相同、正交无关以及方向完全相反。
- **Level 2:** 如果嵌入模型已经返回单位向量，选余弦还是点积还重要吗？ Expected: 排序结果不再有区别，因为单位向量的点积严格等于余弦；这正是课程先归一化再用矩阵乘法的原因。
- **Level 2:** 为什么 L2 距离对待长切片和短切片的方式不同？ Expected: 它测量两点间的直线距离，因此即使方向完全一致，模长较大的向量在空间中离目标点也更远。
- **Level 3:** 什么时候会刻意保留原始点积排序？ Expected: 当模型在训练时特意把向量模长编码为有效信号（例如长文档包含更丰富的信息量）且排序时希望奖励这种信号时。

## Wrong answers

- "点积和余弦给出的排序结果永远一样。" 只有当所有向量模长相等（如单位归一化后）时才成立；否则点积会偏袒模长更大的向量。
- "余弦值越小表示越匹配。" 余弦越大代表夹角越小越相似；只有 L2 这类距离指标才是越小越近。
- "向量库默认用什么度量就用什么。" 相似度度量必须与向量的训练方式及是否归一化匹配，使用前先核对嵌入模型特性。

## Taught in

[RAG 基础课程](../../../phases/11-llm-engineering/06-rag/) 定义了三种度量与零向量守卫，[问答系统课程](../../../phases/05-nlp-foundations-to-advanced/13-question-answering/) 则演示了归一化后用矩阵乘法排序的做法。
