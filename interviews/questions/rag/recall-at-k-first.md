---
id: recall-at-k-first
title: 回答出错后第一个该看的评估指标
card: rag
kind: concept
level: 1
roles: [applied-ai-engineer, ai-evaluation-reliability-engineer, ai-data-engineer]
rounds: [screen, ml-breadth]
tags: [rag-eval, recall, precision, qrels]
minutes: 6
lessons: [phases/19-capstone-projects/68-rag-eval-precision-recall, phases/05-nlp-foundations-to-advanced/13-question-answering]
manuals: []
practice: []
cheatsheet: [llm-evaluation, rag-production]
related: [rag/diagnose-from-the-metric-table, rag/rag-or-fine-tune]
updated: 2026-11-03
---

用户反馈文档助手给出了错误回答。整条流水线由分块器、检索器、重排序器和生成器组成。如果只能先看一个指标，你会看哪一个？为什么？

## Short answer

先看检索阶段的 Recall@K（前 K 项召回率）。如果标准答案所在的分块根本不在前 K 条结果中，后续重排序器再强也无法凭空将其找回，生成器通常也就缺乏支撑正确答案的证据（除非恰好另有分块包含相同信息），因此后面的指标也无从谈起。不过 Recall@K 只是排查顺序的第一站，而非一票否决的门禁：只要召回率达标或另有召回分块提供证据，就应继续查看排序位置指标以及生成文本本身，否则下游的故障会被掩盖。

## Full answer

### 两个核心检索指标

Precision@K（精确率）衡量前 K 条返回结果中有多大比例属于标准答案文档。如果标准答案集合有 3 篇文档，而前 3 条命中了其中 2 篇加 1 篇无关文档，则 Precision@3 为 2 / 3。Recall@K（召回率）衡量所有标准答案文档中有多大比例进入了前 K 条。若前 5 条集齐了全部 3 篇标准答案文档，则 Recall@5 为 1.0。

生产团队优先盯紧召回率。生成器可以轻松忽略多塞进来的无关分块，却无法凭空从从未见过的分块中推理出事实。

### 逐层排查顺序

| 现象 | 常见根因 | 修复方向 |
|---|---|---|
| 召回率与精确率双低 | 分块器切碎了答案，或检索器找不到文档 | 调整分块边界或改进检索模态 |
| 召回率尚可，MRR 偏低 | 正确分块在 top k 内但未能排到第 1 位 | 优化重排序器 |
| MRR 很高，忠实度偏低 | 即使拿到了正确上下文，生成器仍在编造 | 改进生成提示词、要求引用或拒答 |
| 忠实度很高，相关性偏低 | 回答有理有据但答非所问 | 调整查询改写器或系统提示词 |
| 四项指标全高，用户依然投诉 | 评估集不能代表真实线上查询分布 | 把真实用户查询补充进 qrels 评估集 |

### 控制评估成本的分层方案

将 qrels 评估集分层管理：20 条查询的冒烟集在 CI 中每次运行，200 条的回归集每晚定时运行，2000 条的深度集每周运行。把召回率回退当作测试失败一样严肃拦截。

## Follow-ups

- **Level 1:** 在召回率达标后，Precision@K 能补充什么信息？ Expected: 它能反映返回结果里掺杂了多少噪声，当无关分块污染回答或浪费词元预算时尤其关键。
- **Level 2:** Recall@5 很好，但标准分块总是排在第 4 或第 5 位。哪个指标能暴露这点，又该修哪个环节？ Expected: MRR（平均倒数排名）会暴露这个问题，应当修复重排序器。
- **Level 3:** 平均召回率高达 90%，但某个业务团队依然每天投诉，这掩盖了什么问题？ Expected: 掩盖了某一类始终失配的查询子集；必须按字面匹配、同义转述、多主题等类别对 qrels 切片统计并分别报告。
- **Level 3:** 如何让这套评估快到能在每次代码改动时运行？ Expected: 对查询集分层，在 CI 中跑 20 条冒烟查询，每晚跑 200 条回归查询，每周跑 2000 条全量查询。

## Wrong answers

- "直接人工读一读生成的回答就能判断。" 只看最终回答无法定位到底是四个阶段里的哪一环出了故障。
- "先看 Precision@K，因为无关噪声导致了错答。" 精确率是在正确分块已经召回的前提下才需要关心的，首先必须排除“根本没召回”的可能。
- "先看忠实度，因为模型产生了幻觉。" 对着错误检索片段忠实作答依然是错的；忠实度只衡量生成器是否忠于它看到的那几段文本。

## Taught in

课程 [RAG 评估](../../../phases/19-capstone-projects/68-rag-eval-precision-recall/) 定义了整套评估指标与诊断排查表，课程 [问答系统](../../../phases/05-nlp-foundations-to-advanced/13-question-answering/) 强调应先于阅读器度量检索器。
