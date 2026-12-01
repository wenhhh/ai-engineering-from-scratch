---
id: cross-encoder-passes-per-query
title: 估算交叉编码器扫描全量索引的计算开销
card: rag
kind: estimate
level: 2
roles: [applied-ai-engineer, ai-data-engineer, forward-deployed-ai-engineer]
rounds: [screen, system-design]
tags: [reranking, cross-encoder, estimate, latency]
minutes: 8
lessons: [phases/19-capstone-projects/66-reranker-cross-encoder, phases/11-llm-engineering/07-advanced-rag]
manuals: []
practice: []
cheatsheet: [rag-production]
related: [rag/bi-encoder-vs-cross-encoder, rag/rerank-pool-size]
updated: 2026-11-03
---

有方案提议取消向量初筛检索，改用交叉编码器对 10 百万切片索引中的每一块直接打分，以确保零遗漏。请估算单次提问所需的计算量，并给出你的替代架构建议。

## Short answer

每个切片跑一次前向传播意味着单次提问就要执行 10 百万次前向推理，任何在线请求延迟预算都无法承受。第一阶段应保留双编码器，因为文档向量在建索引时只需预先算一次，再把交叉编码器限制在 50 到 200 个候选组成的筛选池上。高级 RAG 课程给出的单对打分耗时差距是双编码器比较的 100 到 1000 倍。

## Full answer

### 计算量核算

| 阶段 | 建索引时开销 | 单次查询开销 |
|---|---|---|
| 双编码器 | 每个切片算一次嵌入并存储 | 查询算一次嵌入，随后与各切片向量做对比 |
| 交叉编码器 | 无法预存，分数完全依赖查询文本 | 候选池里每个切片各跑一次完整前向推理 |

如果直接用交叉编码器覆盖全量索引，候选池就等于整个索引。10 百万个切片直接对应每次提问 10 百万次模型前向计算。

### 两阶段漏斗形态

先用廉价第一阶段召回较大候选集（例如混合检索的前 50 条），再由交叉编码器重排筛选出最终前 5 条。昂贵模型只需运行 50 次而非 10 百万次，而且精度提升全部集中体现在最终展示顺序上。

### 另外两个必须规划的工程数字

- 生产级约 2200 万参数交叉编码器在 float32 精度下占用 88 MB 显存或内存，应预加载并常驻服务进程。
- 将 N 个候选打包成一个批次并行推理；如果逐条串行打分，延迟会直接放大 N 倍。

## Follow-ups

- **Level 2:** 双编码器的哪一部分开销只需要支付一次？ Expected: 文档侧的嵌入向量计算，在建索引时离线完成；线上查询只需支付一次查询编码和轻量向量比对。
- **Level 2:** 为什么昂贵的重排模型只跑前 50 条就物有所值？ Expected: 50 次推理能够放进单次请求延迟预算，而且质量增益几乎全部集中在最终头部排序的纠偏上。
- **Level 3:** 索引规模翻倍后，哪一阶段的单次查询成本会上升？ Expected: 第一阶段上升，因为它需要面向全库切片检索；只要候选池大小 N 固定，重排阶段始终只跑 N 次前向。
- **Level 3:** 在千万级规模下第一阶段也不会做暴力全扫，它依赖什么技术，代价是什么？ Expected: 近似最近邻索引，用轻微的召回率损失换取查询速度；高级 RAG 课程提示在 2 百万切片规模时近似误差就可能把相关切片挤出前 k 名。

## Wrong answers

- "GPU 算力很快，全量打分没问题。" 单次请求跑 10 百万次前向推理的延迟绝非在线用户能等待的，而且仅 88 MB 模型权重在批处理前就会遇到巨大的吞吐瓶颈。
- "提前把每个切片的交叉编码器分数算好存起来。" 相关性分数取决于查询与切片的联合交互，脱离具体提问无从预计算。
- "换一个极小的交叉编码器扫描全库就行了。" 小型重排器质量掉得比省下的延迟更快，且需要执行的前向总次数依然没变。

## Taught in

[交叉编码器重排实战课](../../../phases/19-capstone-projects/66-reranker-cross-encoder/) 核算了前向次数与模型体积，[高级 RAG 课程](../../../phases/11-llm-engineering/07-advanced-rag/) 给出了计算代价差距以及前 50 筛至前 5 的漏斗配比。
