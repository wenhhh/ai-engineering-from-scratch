---
id: chunk-size-by-query-type
title: 首次建索引前如何评审文本分块方案
card: rag
kind: tradeoff
level: 2
roles: [applied-ai-engineer, ai-data-engineer, forward-deployed-ai-engineer]
rounds: [design-review, ml-depth]
tags: [chunking, chunk-size, overlap, recall]
minutes: 10
lessons: [phases/05-nlp-foundations-to-advanced/23-chunking-strategies-rag, phases/11-llm-engineering/06-rag, phases/19-capstone-projects/64-chunking-strategies-advanced]
manuals: []
practice: []
cheatsheet: [rag]
related: [rag/overlap-measure-first, rag/take-home-stratified-eval]
updated: 2026-11-03
---

某团队即将为新文档语料库建索引，请你评审他们的分块器选型。他们照着博客文章选了语义分块、每块 1000 个 token 并设置 20% 重叠。你会给他们什么建议？

## Short answer

分块大小应从查询类型出发，而不是盲从博客建议。事实类问题适合 256 到 512 个 token，分析或跨步推理问题适合 512 到 1024 个 token，整节理解类问题适合 1024 到 2048 个 token。建议先以 512 token、零重叠的递归分块作为基线，在 50 条查询集上实测前 5 召回率之后再调整任何旋钮。

## Full answer

### 为什么分块大小要跟问题类型走

切片必须足够大以装下答案及其局部上下文，同时又足够小以保证前 k 个召回块命中答案而非稀释成噪声。切得太小（64 到 128 个 token）会出现“上季度增长了 15%”却找不到主语的情况；切得太大（2048 个 token 及以上）则会导致单个切片 10% 谈营收、90% 谈人员规模，整块嵌入向量失去焦点。

| 查询类型 | 建议分块大小 |
|---|---|
| 事实类检索 | 256 至 512 token |
| 分析或多跳推理 | 512 至 1024 token |
| 整节综合理解 | 1024 至 2048 token |

### 实测数据表明了什么

- 分块对比研究中，512 token 的递归分块以 69% 对 54% 击败了语义分块。
- 稀疏检索研究中，切片重叠没有带来任何可测量的收益，而每一个重叠 token 都会被重复嵌入和存储，按比例推高索引成本。
- 上下文达到约 2,500 token 左右时回答质量会出现陡崖式下滑，因此盲目做大切片会撞上悬崖。
- 不设最小长度下限的语义分块会产生 40 个 token 的零碎片段，严重拖累检索表现。

### 没有基准测试时如何选默认值

三个文档特征决定了首版基线：文档体裁、段落长度以及格式本身是否携带结构。无固定结构的纯散文用递归分块；Markdown 和 API 文档用标题层级切分器；代码用语法树感知切分器。不确定时，递归分块是最稳健的单基线选择。

### 先建评测再调参

按查询类型分层构建一套 50 条查询的评测集，对比各候选方案的前 5 召回率。任何分块器都必须设置最小和最大长度上下限，并严禁单个切片跨越两篇不同文档。

## Follow-ups

- **Level 2:** 为什么理想的分块大小取决于用户问什么类型的问题？ Expected: 切片既要包含完整答案及其必要语境，又要足够紧凑以确保前 k 名结果聚焦答案本身而不被无关噪声淹没。
- **Level 2:** 语料库是 Markdown 格式的 API 文档，你第一选择试什么切分器？ Expected: 基于标题结构的切分器，因为格式自带显式层级边界；同时需要丢弃或向下合并仅含标题的空块。
- **Level 3:** 无论采用哪种切分策略，分块器都必须加哪两道护栏？ Expected: 最小长度下限和最大长度上限，因为 5 个 token 的碎片和 5000 个 token 的巨块都会破坏检索效果。
- **Level 3:** 后续更换了嵌入模型，哪项验证必须重跑？ Expected: 必须重跑分块评测，因为最佳策略同时取决于语料和模型，尤其是语义分块会随着嵌入模型切换而改变切分边界。

## Wrong answers

- "语义分块按含义切分，效果一定最好。" 实测研究中它输给了 512 token 递归分块，而且如果不设下限还会切出大量微小碎片。
- "重叠是安全余量，留着总没错。" 实验显示重叠往往零收益，却成比例增加嵌入计算与存储成本；除非消融证明有效，否则默认不用。
- "切片越大给模型的上下文越足，回答越好。" 上下文逼近 2,500 token 时质量明显下跌，而且混杂多主题的大块会稀释向量表征。

## Taught in

[RAG 分块策略课程](../../../phases/05-nlp-foundations-to-advanced/23-chunking-strategies-rag/) 给出了尺寸表与实测数据，[RAG 基础课程](../../../phases/11-llm-engineering/06-rag/) 分析了过小与过大切片的失效机理，[高级分块对比实战课](../../../phases/19-capstone-projects/64-chunking-strategies-advanced/) 则总结了基于三项属性的默认选型法。
