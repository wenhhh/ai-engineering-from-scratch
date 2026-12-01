---
id: bi-encoder-vs-cross-encoder
title: 检索模型双编码器与重排模型交叉编码器的区别
card: rag
kind: concept
level: 1
roles: [applied-ai-engineer, ai-evaluation-reliability-engineer, ai-developer-relations-engineer]
rounds: [screen, ml-depth]
tags: [reranking, cross-encoder, bi-encoder, latency]
minutes: 6
lessons: [phases/19-capstone-projects/66-reranker-cross-encoder, phases/11-llm-engineering/07-advanced-rag]
manuals: []
practice: []
cheatsheet: [rag-production]
related: [rag/rerank-pool-size, rag/cross-encoder-passes-per-query]
updated: 2026-11-03
---

一个检索流水线先用一个模型筛选候选切片，再用第二个模型重排顺序。请解释两个模型各自的输入形式，以及为什么第二个模型不能在全量语料库上直接运行。

## Short answer

双编码器分别独立编码查询与每篇文档再比较向量，因此所有文档向量只需在建索引时计算一次。交叉编码器则把查询和单篇文档拼成同一序列共同读取并输出一个相关性分数，从而能够捕捉两段文本之间的细粒度交互。由于每个查询文档对都需要一次完整前向传播，交叉编码器只能运行在规模较小的候选列表上。

## Full answer

### 输入形态差异

双编码器将单段文本映射为单个向量。查询向量与文档向量处于同一语义空间，排序依据两者的余弦相似度。由于两段文本的编码过程互不见面，模型必须在不知道用户问题的前提下，把文档中所有潜在有用信息压缩进一个向量里。

交叉编码器以 `[CLS] query_tokens [SEP] document_tokens [SEP]` 的形式把两者拼成单个输入序列。自注意力会跨越拼接边界计算，让文档中的每个 token 都能关注查询中的每个 token。首位置的输出经过一个线性层，直接给出相关性标量分数。

### 计算开销

双编码器只需在建库时编码一次文档即可服务后续所有查询。交叉编码器则必须针对每个候选对运行一次前向推理。面对 10 百万文档的语料库，单次查询就要执行 10 百万次前向传播，任何在线请求预算都无法承受。高级 RAG 课程给出的速度差距是比双编码器慢 100 到 1000 倍。

### 分阶段流水线

先用低成本的双编码器召回前 N 个候选，再用高成本模型将 N 重排精简到前 K 个。N 的取值通常不大，在 50 到 200 之间。最终质量上限由交叉编码器决定，但受制于第一阶段在 N 处的召回率；N 选得过小不仅影响延迟预算，更会直接卡死整体质量上限。

生产环境中的常用甜点是约 2200 万参数的交叉编码器。更大的重排模型通常留给离线任务，或仅用于 K 极小的场景。

## Follow-ups

- **Level 1:** 两种模型的输出中哪一种可以在用户提问前预先算好？ Expected: 双编码器的文档向量可以预计算；交叉编码器的相关性分数强依赖具体查询，无法提前算好。
- **Level 2:** 什么决定了解耦两阶段流水线的质量天花板？ Expected: 第一阶段在前 N 个候选上的召回率，因为重排器只能调整初筛返回结果的顺序，无法找回漏掉的文档。
- **Level 2:** 查询和文档在输入对中的前后顺序有影响吗？ Expected: 有影响，交叉编码器并非对称结构；必须按训练顺序将查询放在前面，否则召回表现会大幅崩塌。
- **Level 3:** 团队承诺使用 2200 万参数重排器并将 p95 延迟压在 100 ms 以内，最先规划什么？ Expected: 首先规划显存常驻与批处理：float32 权重占 88 MB，且将 N 个候选逐一串行打分会把延迟放大 N 倍，必须打包成一次批次推理。

## Wrong answers

- "交叉编码器是一种效果更好的嵌入模型。" 它根本不产出嵌入向量，而是针对单一查询与单一文档的配对输出一个相关性标量分。
- "为了追求最高质量，直接用交叉编码器扫描全部切片。" 在 10 百万文档的索引上，每次查询都要跑 10 百万次前向计算，完全不可行。
- "重排模型参数越大效果就越好。" 2200 万参数级别才是生产甜点；更大模型增加的延迟远大于质量收益，一般只用于离线重排或极小的 K。

## Taught in

[交叉编码器重排实战课](../../../phases/19-capstone-projects/66-reranker-cross-encoder/) 构建了两阶段重排流水线，[高级 RAG 课程](../../../phases/11-llm-engineering/07-advanced-rag/) 则给出了两者的推理开销差距。
