---
id: take-home-stratified-eval
title: 回家作业：构建选型检索配置的评估套件
card: rag
kind: take-home
level: 3
roles: [applied-ai-engineer, ai-evaluation-reliability-engineer, ai-data-engineer]
rounds: [take-home]
tags: [rag-eval, qrels, recall, stratified, take-home]
minutes: 60
lessons: [phases/05-nlp-foundations-to-advanced/23-chunking-strategies-rag, phases/19-capstone-projects/68-rag-eval-precision-recall, phases/19-capstone-projects/64-chunking-strategies-advanced]
manuals: []
practice: []
cheatsheet: [llm-evaluation, rag]
related: [rag/chunk-size-by-query-type, rag/recall-at-k-first]
updated: 2026-11-03
---

回家作业（Take-home）。你拿到了一批约数百份内部文档，以及一套通过开关控制两种分块器和两种检索器的检索流水线。你需要搭建一套评估体系，帮助团队决定上线哪组配置，并撰写报告阐明各项指标的含义。时间预算为一个晚上。

## Short answer

首先构建一份按查询类型分层的标注查询集，每条查询记录标准答案文档 ID 和标准答案文本。在完全相同的数据集上运行全部组合配置，分切片报告 Recall@5、MRR 以及前 5 条分块中包含标准答案文本的查询占比，并分析配置间的差异。标注应尽量落在文档粒度上，使同一套标签能评估所有分块器；若采用分块粒度标注，必须在 qrels 文件头记录所用分块器，并在每次更换分块器后重新标注。

## Full answer

### 核心交付物

1. **一份 qrels 标注文件。** 每条记录包含查询文本、标准文档 ID、分级相关性映射以及标准答案子串。应在文档层级而非分块层级标注，这样分块器变更时标签依然有效。
2. **一份分层测试集。** 分块策略课程采用了由事实型、分析型和多跳推理型问题组成的 50 条查询集。不同类型查询的胜出配置往往不同，单一平均分掩盖不了表现垫底的类别。
3. **完整的运行矩阵。** 2 种分块器乘以 2 种检索器，4 个单元格在相同 qrels 与相同 k 值下全部运行。
4. **多维评估指标。** 以 Recall@5 为核心指标，辅以 Precision@K、衡量首个命中位置的 MRR、支持分级标签的 nDCG，以及计算前 5 条分块是否命中标准答案子串的 Answer Hit@5。当两个分块器都返回了标准文档但只有其中之一把含答案的段落留在同一个分块里时，文档级召回率无法区分优劣，而答案命中率能补足这一视角。不过答案命中率只衡量精确子串覆盖：跨多个分块的多跳答案可能漏检，即便前 5 条实际上足以支撑作答，因此它只能配合召回率阅读，不能单独充当检索总分。
5. **选型报告。** 用一张总表列出各配置在每个切片上的得分，给出明确推荐方案与依据，并列出下一步还需补充的度量项。

### 预期规律

分块对比课程总结了常见分布规律：标题结构切分器在 Markdown 上领先，语义聚类切分在纯文本散文上胜出，递归切分在混合语料上表现稳健；混合检索在召回率上通常优于纯词法基线。最终哪条规律成立由你的真实语料决定。

### 评审重点关注的防护条款

- qrels 文件头明确写明标注粒度，若使用分块级 ID 须注明生成所用的分块器。
- 重排序器的任何训练样本对都与评估查询严格不相交。
- 持久化保存逐条查询的明细结果，而非仅输出汇总均值。
- 报告中坦诚说明本评估无法覆盖的盲区：最终回答质量需要忠实度与相关性评估，必须由异构模型家族或人工裁判另行评测。

## Follow-ups

- **Level 3:** 为什么要按问题类型拆分查询集？ Expected: 事实型与多跳推理型查询适合不同的配置，只看整体均值会掩盖某一类查询的严重失效。
- **Level 3:** 基于分块器 A 产出的标签能直接用于评估分块器 B 吗？ Expected: 只有标注停留在文档级或原文字符跨度级时才能复用；分块边界改变后分块 ID 会随之变动，否则必须在 qrels 中注明分块器并重新标注。
- **Level 4:** 在报告中如何论证测试集样本量的合理性？ Expected: 首批选型采用 50 条分层查询集，随后按层级演进为 CI 中的 20 条冒烟集、每晚 200 条回归集和每周 2000 条深度集，并说明每层能够和无法检出的问题范围。
- **Level 4:** 仅凭一晚上的检索评估，哪些结论是你拒绝下的？ Expected: 拒绝就最终回答质量下任何结论，因为当前评估只度量检索环节；回答忠实度与相关性需要独立裁判，且同家族裁判存在偏见。

## Wrong answers

- "我自己写了十个问题，把四种配置全跑了一遍。" 单一类型的十道题既拉不开四组配置的差距，也发现不了某类问题的系统性漏检。
- "这是每组配置的平均召回率。" 单一平均值会隐藏不同切片上的真实胜出者以及表现最差的失效类别。
- "我换了分块器，但直接复用了原来的分块级标签。" 切分边界变了以后分块 ID 已不再对齐；必须改用文档级标注，或重新标注并在 qrels 头部记录分块器名称。

## Taught in

课程 [分块策略](../../../phases/05-nlp-foundations-to-advanced/23-chunking-strategies-rag/) 制定了 50 条分层测试集，课程 [RAG 评估](../../../phases/19-capstone-projects/68-rag-eval-precision-recall/) 定义了 qrels 与分层评估体系，课程 [分块策略对比](../../../phases/19-capstone-projects/64-chunking-strategies-advanced/) 展示了不同切分器在各类语料上的胜出规律。
