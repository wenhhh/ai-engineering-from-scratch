---
id: aggregate-hides-tradeoffs
title: 排行榜总分第一的模型在代码上最差
card: evaluation
kind: tradeoff
level: 4
roles: [ai-evaluation-reliability-engineer, applied-ai-engineer, forward-deployed-ai-engineer]
rounds: [design-review, system-design]
tags: [aggregation, weights, per-category, leaderboard]
minutes: 10
lessons: [phases/19-capstone-projects/41-eval-pipeline, phases/19-capstone-projects/74-leaderboard-aggregation, phases/05-nlp-foundations-to-advanced/28-long-context-evaluation]
manuals: []
practice: []
cheatsheet: [llm-evaluation]
related: [evaluation/paired-difference-interval, evaluation/eval-pipeline-take-home]
updated: 2026-11-03
---

一份排行榜用单一汇总分数给候选模型排出了名次，第一名以微弱优势胜出。但代码团队的一位同事指出，这个第一名在他们关心的代码任务上反而是三个模型里表现最差的。你们看的是同一份报告。这种情况怎么可能发生，汇总分数掩盖了什么，以及你该如何发布榜单以同时服务这两类读者？

## Short answer

汇总分数本质上是加权均值，因此模型完全可能总分领先却在单一类别垫底，而且微弱的领先幅度也可能落在均值的置信区间之内。发布榜单时应在汇总分旁边同时公布附带置信区间的分类别均值，并公开印出各项权重。此外，如果榜单混用了不同量纲，取值范围更宽的任务会在无人察觉的情况下主导最终均值。

## Full answer

### 汇总分数是如何算出来的

评估流水线会把每项评估归一化到单位区间再求加权均值；该处的默认权重组合是困惑度 0.2、精确匹配 0.3、词元 F1 0.3 与裁判模型 0.2。排行榜聚合课程中的聚合器则对各任务取简单算术平均。无论哪种方式，总榜成绩都只是若干数值在某一特定权重下的结果，换一套权重就可能换出另一位第一名。

### 它掩盖了哪些关键事实

- **特定类别的短板。** 按类别拆分的分列（例如数学、推理、代码与安全），是唯一能暴露「总分高但代码弱」模型的地方。
- **任务分布失衡与离群值。** 算术均值对两者都很敏感；胜率虽然没那么敏感，却会丢失差距幅度信息。
- **量纲泄漏。** 如果一个取值为 0 到 100 的任务和单位区间内的任务混在一起，前者会彻底主导均值，因此聚合器必须拒收超出单位区间的分数。
- **微弱领先幅度。** 排名前两位的模型之间那点微小差距，在每任务的配对差异自助法置信区间排除零之前没有任何统计意义。

长上下文评估课程从另一个角度重申了同一条原则：必须报告分类别准确率，因为汇总分数会掩盖任务类型之间的巨大差异。

### 应该如何发布评估报告

在同一页采用三层结构。最上方展示汇总总分并明确印出所用权重；中层列出每项评估或每个类别的分数、置信区间与胜率；最底层附上审阅者追查退化所需的逐样本记录。同时为前两名模型补上配对差异区间，如果某个类别对业务至关重要，还要为该类别设置拦截规则。

## Follow-ups

- **Level 3:** 代码团队希望把代码类别的权重翻倍。你会直接修改总榜头条吗？ Expected: 不会；保留无偏或默认权重的基准总表，若团队达成共识，可以另增一列加权视图并显式印出其权重，正如综合项目把权重设计为显式扩展钩子。
- **Level 3:** 前两名均值的差距小于各自置信区间宽度时，榜单应展示什么？ Expected: 展示逐任务差值的配对自助法区间；若区间包含零，说明两者实质打平，名次顺序不过是抛硬币。
- **Level 4:** 对报告做哪一项单独改动，原本就能直接避免这场争论？ Expected: 在总榜下方紧接着列出附带置信区间的分类别均值，让代码短板在同一页面上一目了然。

## Wrong answers

- "汇总总分就是唯一客观的答案。" 它只是在特定权重设定下的答案；只要改一套权重，冠军就可能易主。
- "干脆取消总榜，只展示分类别分数。" 汇总头条的作用是辅助高层快速决策；应当保留它、标明权重，并把分类明细列在下方。
- "改用胜率来排名就行。" 胜率会掩盖输赢幅度；应当把胜率、均值以及配对差异区间一并公布。

## Taught in

综合项目 [评估流水线](../../../phases/19-capstone-projects/41-eval-pipeline/) 展示了三层报告结构与加权汇总，综合项目 [排行榜聚合](../../../phases/19-capstone-projects/74-leaderboard-aggregation/) 补充了分类别与置信区间展示，课程 [长上下文评估](../../../phases/05-nlp-foundations-to-advanced/28-long-context-evaluation/) 则警示汇总分往往会掩盖各任务类型的真实表现。
