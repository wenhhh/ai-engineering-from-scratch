---
id: parent-child-dedupe
title: 解读父子文档检索函数
card: rag
kind: code-reading
level: 2
roles: [applied-ai-engineer, ai-data-engineer]
rounds: [coding, ml-depth]
tags: [chunking, parent-child, code-reading, context-budget]
minutes: 8
lessons: [phases/05-nlp-foundations-to-advanced/23-chunking-strategies-rag, phases/11-llm-engineering/07-advanced-rag]
manuals: []
practice: []
cheatsheet: [rag]
related: [rag/chunk-size-by-query-type, rag/cosine-is-the-default]
updated: 2026-11-03
---

阅读分块策略课程中的这段检索函数。说明两层结构解决了什么矛盾，`seen` 集合起了什么作用，以及该函数最多、最少会返回多少个父分块？

```python
def retrieve_parent(child_query, mapping, encoder, top_k=3):
    child_embs = encoder.encode([m["child"] for m in mapping], normalize_embeddings=True)
    q_emb = encoder.encode([child_query], normalize_embeddings=True)[0]
    scores = child_embs @ q_emb
    top = np.argsort(-scores)[:top_k]
    seen, parents = set(), []
    for i in top:
        if mapping[i]["parent_idx"] not in seen:
            parents.append(mapping[i]["parent"])
            seen.add(mapping[i]["parent_idx"])
    return parents
```

## Short answer

小粒度的子分块用于建立索引以实现精准匹配，而返回给模型的是大粒度的父分块以提供充足上下文，从而化解了匹配精度与上下文完整度之间的矛盾。`seen` 集合用来去重，避免多个命中的子分块指向同一个父分块时把相同文本重复塞进提示词。当 `mapping` 非空且 `top_k` 为正数时，函数返回 1 到 `top_k` 个父分块（多个子块同属一个父块时会少于 `top_k`），若 `mapping` 为空或 `top_k` 为 0 则返回空列表。

## Full answer

### 两层结构设计

传统单层分块面临两难：分块太小虽然匹配精准但缺乏语境，分块太大虽然携带上下文但混杂多个主题。两层布局对小粒度子块做向量索引，同时记录每个子块所属的父块。分块策略课程默认将父块设为 2048、子块设为 256，而高级 RAG 课程则采用 512 词元的父块切分为 4 个 128 词元的子块。针对细节的查询可以精确命中某一个子块，而最终进入提示词的是包含周边上下文的完整父块。

### 逐行解读函数

1. 开启向量归一化并对所有子块与查询进行编码，使矩阵点积直接等价于余弦相似度。
2. 按得分降序排列子块，取前 k 个索引。
3. 遍历命中的子块，查询其 `parent_idx`；若该父块尚未被收录，则加入结果列表并记入集合。
4. 按照最佳子块得分的顺序返回去重后的父块列表。

### 为什么必须去重

属于同一章节的多个子块往往会同时命中同一个查询。如果没有 `seen` 集合去重，同一份父文档会被重复放进提示词两三次，白白浪费宝贵的上下文预算。课程将其称为该模式最核心的设计洞察。

### 生产环境需要改动的地方

示例代码在每次调用时都重新编码所有子块。生产级索引应在离线入库时一次性存储子块向量，在线查询时只对问题本身做嵌入编码。此外，这种两层结构还具备良好的降级能力：即使子块匹配略有偏差，其对应的完整父块依然大概率覆盖正确答案。

## Follow-ups

- **Level 2:** 为什么要对子块而不是父块建索引？ Expected: 小子块能精准对齐具体问题，而大父块主题杂糅，其平均嵌入向量在语义空间中缺乏指向性。
- **Level 2:** 为什么直接用矩阵点积而没有显式计算余弦？ Expected: 编码阶段已经开启了 `normalize_embeddings=True`，单位向量的点积就等于余弦相似度。
- **Level 3:** 这段函数在每次调用时做了什么生产代码绝对不能做的事？ Expected: 每次请求都重新编码所有子块；生产环境必须在建库时预先存好子块向量，在线只编码查询文本。
- **Level 3:** 若两个父块各有一个高分子块命中，而第三个父块有三个中等得分的子块落在了截断线外，函数会漏掉什么？ Expected: 该函数只按单个最高分子块排序，无法对同一父块下的多个命中子块做分数聚合加权。

## Wrong answers

- "直接返回每个命中子块的父块，重复也无所谓。" 同一个父块下的多个子块常一起命中，重复文本会严重挤占上下文窗口。
- "把子块设得和父块一样大。" 这样就失去了细粒度匹配带来的精度优势，该模式的要点正是小单元匹配与大单元提供语境。
- "函数每次都严格返回 top_k 个父块。" 当多个命中子块共享同一父块时，去重后返回数量会少于 `top_k`。

## Taught in

课程 [分块策略](../../../phases/05-nlp-foundations-to-advanced/23-chunking-strategies-rag/) 提供了这段代码及去重思路，课程 [高级 RAG](../../../phases/11-llm-engineering/07-advanced-rag/) 阐明了父子文档的层级结构。
