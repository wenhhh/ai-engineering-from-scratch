---
id: rerank-pool-size
title: 确定重排序器每次评分的候选数量 N
card: rag
kind: tradeoff
level: 3
roles: [applied-ai-engineer, ai-evaluation-reliability-engineer]
rounds: [system-design, ml-depth]
tags: [reranking, cross-encoder, latency, recall]
minutes: 10
lessons: [phases/19-capstone-projects/66-reranker-cross-encoder]
manuals: []
practice: []
cheatsheet: [rag-production]
related: [rag/bi-encoder-vs-cross-encoder, rag/cross-encoder-passes-per-query]
updated: 2026-11-03
---

你在混合检索器后面接入了一个交叉编码器（Cross-Encoder）。最终提示词会接收 K 个分块。团队需要为重排序器评分的候选池大小 N 制定选取规则，有工程师提议把 N 设小以保护延迟预算。你会如何选择 N，又会否决什么做法？

## Short answer

结合重排序后的召回率曲线与系统延迟预算共同决定 N。在留出查询集上扫描 N；召回提升通常在 20 到 50 个候选附近遇到拐点而趋于饱和，超过拐点后每多一个候选都在白白消耗前向推理耗时。同时确保 N 至少为 K 的 3 倍，因为重排序器只能提拔检索器放进候选池里的分块。

## Full answer

### 唯一的核心可调旋钮

两阶段检索流水线有一个关键旋钮：双编码器（Bi-Encoder）先返回 N 个候选，交叉编码器逐对打分后保留前 K 个。课程用示意数值描绘了曲线形态：Recall@1 在 N 从 5 升至 20 时明显抬升，到 50 时增幅放缓，到 100 时几乎不再变化。具体数值只是示例，但拐点饱和规律真实存在。

### 召回上限约束

交叉编码器永远无法把最终召回率抬高到超越双编码器在 N 处的召回水平。把 N 设得过小不仅压低了延迟，也直接锁死了质量上限。若 N 等于 K，重排序器只能对现有 K 个候选重排顺序而无法引入任何新分块，Recall@K 必然纹丝不动，看起来就像重排序毫无收益。

### 算力与延迟优化

- 将 N 组对批量打包成一次前向传播；若逐条循环打分，延迟会直接乘以 N。
- 做好显存规划：一个 2200 万参数的交叉编码器在 float32 精度下仅权重就占 88 MB，批处理还需额外显存。
- 按“查询 + 文档 ID”的哈希缓存重排序得分；在语料稳定的情况下，缓存命中能零成本削减延迟。

### 三者必须绑定评估

双编码器、交叉编码器和 N 构成一组耦合决策。只要更换其中任何一个模型，原有的评估曲线就作废，必须在发布前重新扫描确定 N。

## Follow-ups

- **Level 3:** 为什么召回曲线会在拐点后趋于平缓？ Expected: 越过拐点后新增的候选本身几乎都不相关，重排序器无从提拔，但每个候选仍要耗费一次前向计算。
- **Level 3:** 你把 N 从 50 降到 5 来节省延迟，还有什么指标会跟着变？ Expected: 召回率上限会随之下降，因为重排序器看不到池外的分块；必须重跑评估确认影响，不能凭空假设。
- **Level 4:** 团队升级了嵌入模型，之前选定的 N 还能直接沿用吗？ Expected: 不能；新的双编码器改变了在 N 处的召回表现，发布前必须重新做参数扫描。
- **Level 4:** 不缩小 N 的前提下，如何把重排序延迟降下来？ Expected: 把 N 个配对合并为单次批量前向传播，并针对查询与文档 ID 的哈希建立结果缓存。

## Wrong answers

- "为了省时间，直接把 N 设成等于 K。" 这样重排序器只能重排已有 K 个分块的内部顺序，无法引入新候选，Recall@K 不会有任何提升。
- "N 越大越好。" 超过饱和拐点后收益趋零，多余的候选只会线性增加算力与延迟开销。
- "N 只要选定一次就能一直用下去。" N 与双编码器、交叉编码器强绑定，任一模型改动都会令原设定失效。

## Taught in

课程 [交叉编码器](../../../phases/19-capstone-projects/66-reranker-cross-encoder/) 给出了延迟与质量权衡曲线、3 倍于 K 的经验法则以及批处理和显存说明。
