---
id: read-the-rrf-function
title: 解读倒数排名融合（RRF）函数
card: rag
kind: code-reading
level: 2
roles: [applied-ai-engineer, ai-data-engineer]
rounds: [coding, screen]
tags: [rrf, code-reading, hybrid-search]
minutes: 8
lessons: [phases/11-llm-engineering/07-advanced-rag, phases/19-capstone-projects/65-hybrid-retrieval-bm25-dense]
manuals: []
practice: [reciprocal-rank-fusion]
cheatsheet: [rag-production]
related: [rag/rrf-beats-score-sum]
updated: 2026-11-03
---

阅读高级 RAG 课程中的这段融合函数。解释分母中 `+ 1` 的含义，说明函数刻意忽略了什么信息，并描述只出现在其中一个列表里的文档会如何计算得分。

```python
def reciprocal_rank_fusion(ranked_lists, k=60):
    scores = {}
    for ranked_list in ranked_lists:
        for rank, (doc_id, _) in enumerate(ranked_list):
            if doc_id not in scores:
                scores[doc_id] = 0.0
            scores[doc_id] += 1.0 / (k + rank + 1)
    fused = sorted(scores.items(), key=lambda x: x[1], reverse=True)
    return fused
```

## Short answer

由于 `enumerate` 从 0 开始计数，分母中的 `+ 1` 把数组下标转换成了从 1 开始的排名，从而让榜首文档按公开公式得到 1/61。函数刻意丢弃了每个文档原本携带的相似度或相关性分数，因为不同检索器之间只有排名具备可比性。只出现在某一个列表里的文档仅获得来自该列表的那一份加分，不会因缺席另一列表而受到惩罚，只要在所属列表中排名前列仍能获得不错的总分。

## Full answer

### 逐行剖析循环

1. 外层循环遍历每一路排序结果，例如稠密向量检索列表与 BM25 检索列表。
2. 内层循环读取每条二元组，并用下划线丢弃第二个元素，即检索器自身的原始打分。
3. 下标从 0 计数的文档 `rank`，其贡献值为 `1.0 / (k + rank + 1)`，即 1 除以常数 k 加上从 1 开始的位次。
4. 按文档 ID 对来自所有列表的贡献值进行累加。
5. 最终按累加得分从高到低排序返回。

### 调用方的配合做法

同一节课的混合搜索代码会向每路检索器请求最终目标数量 3 倍的候选集，对两路列表融合后再截取前 top k 条。拉深候选池可以让那些在两路检索中都表现良好、但在单路中都未排到第一的文档进入最终结果。

### 综合项目中的增强版

混合检索综合课程在此基础上增加了 `weights` 列表，为每路排序列表配置一个乘数以加权各自的排名贡献，并在权重数量与列表数量不一致时抛出错误。同时还维护了一张从文档 ID 到文档对象的映射表，以便直接返回文档而不只是 ID。

### 关键细节

融合是以文档 ID 作为键来累加的。同一篇文档的两个不同分块会被视为两个独立的键。综合课程建议按文档粒度做去重，因为当某个术语不在 BM25 词表中时 BM25 得分为 0 而向量检索可能返回噪声，按文档聚合能有效吸收这类波动。

## Follow-ups

- **Level 2:** 如果删掉公式里的 `+ 1` 会怎样？ Expected: 榜首文档的得分会从 1/61 变成 1/60，整条衰减曲线略微偏移，且常数定义不再符合公开论文规范。
- **Level 2:** 为什么调用方要向每路检索器索取 3 倍于最终 k 的候选数？ Expected: 更深的候选池能让两路排名都靠前但均非榜首的文档有机会冲进融合后的前 top k。
- **Level 3:** 综合项目版本是如何允许偏好其中某一路检索器的？ Expected: 传入一个与列表等长的权重数组分别乘以对应列表的排名贡献，并在长度不匹配时报错。
- **Level 3:** 融合的聚合键是什么？这对分块场景有什么影响？ Expected: 键是文档 ID；如果不做文档级去重，同一篇文档的不同分块会被当成不同键分别记分，因此课程建议按文档去重。

## Wrong answers

- "这个函数把两路得分取了平均值。" 代码从头到尾没有读取原始分数，它累加的是排名的倒数函数。
- "在某一路列表里缺失的文档会被扣分。" 它只是少了一次加分贡献，并没有负向惩罚，只要在另一路排在首位依然可能夺得总榜第一。
- "k 表示最终保留的结果条数。" k 是分母里的平滑衰减常数，真正控制截取条数的是调用方在融合后的切片操作。

## Taught in

课程 [高级 RAG](../../../phases/11-llm-engineering/07-advanced-rag/) 给出了该函数及其调用逻辑，课程 [混合检索](../../../phases/19-capstone-projects/65-hybrid-retrieval-bm25-dense/) 补充了权重参数与文档去重建议。
