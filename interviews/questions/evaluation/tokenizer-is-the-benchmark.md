---
id: tokenizer-is-the-benchmark
title: 同一个指标在不同论文中相差百倍或十分
card: evaluation
kind: debug
level: 2
roles: [ai-evaluation-reliability-engineer, ai-data-engineer, applied-ai-engineer]
rounds: [debugging, ml-depth]
tags: [bleu, rouge-l, tokenizer, reproducibility]
minutes: 8
lessons: [phases/19-capstone-projects/71-classical-metrics]
manuals: []
practice: []
cheatsheet: [llm-evaluation]
related: [evaluation/exact-match-vs-token-f1]
updated: 2026-11-03
---

两篇论文在同一测试集上汇报 BLEU，一篇写 28.3，另一篇写 0.283。第三个团队在完全相同的输出上算出的 ROUGE-L 比你低了十分。你的经理问到底哪个数字才是对的。你该如何回答？

## Short answer

在不同的指标配置下，这些数字可能全都是对的。BLEU 本质是一个小数比例，其中一篇论文将其乘以了一百。而只要一个库转小写另一个不转、或者两者分词方式不同，ROUGE-L 就会偏移十分。在对比前务必先看清指标配置，并在你自己的评估框架中固定同一套分词器与平滑规则，再用测试将其锁定。

## Full answer

### 量纲尺度

这两个 BLEU 数值其实是在两种量纲下的同一个分数。这里没有程序漏洞需要排查，只需在发布每个数字时顺手标明量纲即可。

### 分词器契约

该实战项目对所有指标只使用同一个分词器：将文本转为小写，并保留连续的词字符序列。所有指标读取完全相同的词元。一旦替换分词器，相当于跑在另一套基准测试上。那十分的 ROUGE-L 差距，正是因为一方保留大小写而另一方统一转小写所呈现的结果。

### 指标内部还包含什么

- **BLEU-4** 统计 n 从 1 到 4 的修正 n-gram 精确率。每个候选 n-gram 的命中次数会被截断为其任意参考答案中的最大出现次数，防止候选输出靠重复同一个短语刷分。简短惩罚（Brevity penalty）会压低比参考答案更短的候选得分。对计数加一平滑可以避免在没有任何 4-gram 匹配时对零取对数，同时在较长候选上与未平滑值非常接近。
- **ROUGE-L** 计算最长公共子序列（LCS）。召回率是子序列长度除以参考长度，精确率是子序列长度除以候选长度，最终分数取两者的 F1。

### 在评估框架中如何落地

自己编写指标计算逻辑，让同事可以逐行审计。用手工演算的参考向量来锁定实现，而不是照抄某个第三方库的行为。务必覆盖边界用例：空预测、空参考、无共享词元、完全匹配以及重复短语。

## Follow-ups

- **Level 2:** 为什么计数截断（Clipping）在 BLEU 中很重要？ Expected: 否则候选输出只要不断重复同一个命中的短语就能刷高 n-gram 精确率；截断将命中次数限制在参考答案出现次数之内。
- **Level 2:** 简短惩罚（Brevity penalty）起到什么作用？ Expected: 它会拉低比参考答案更短的候选输出得分，防止模型仅靠输出极短文本来博取高精确率。
- **Level 3:** 为什么要在 n-gram 计数上执行加一平滑？ Expected: 当一组对比没有任何匹配的 4-gram 时，几何平均会出现对零取对数导致整项归零；加一平滑既保持几何平均有限，又几乎不改变长文本的分数。
- **Level 3:** 如何确保全年的多轮运行中指标数字始终具备可比性？ Expected: 在代码中固定分词器与平滑规则，在测试里固化参考向量，并在每份排行榜旁记录指标版本号。

## Wrong answers

- "直接用大家都在用的现成库。" 在完全相同的输出上，两个常用库就可能差出十分；你依然必须清楚各自做了什么分词与大小写处理。
- "BLEU 过时了，直接弃用。" 大多数已发表基准仍依赖它；应当先学会正确解读它，再在其上叠加基于模型的评估指标。
- "转小写不可能让分数变动十分。" 实战项目明确报告了不同库在 ROUGE-L 上确实差出十分；大小写直接改变了哪些词元能够匹配。

## Taught in

[经典指标实战项目](../../../phases/19-capstone-projects/71-classical-metrics/)解释了为什么分词器是一份硬性契约以及 BLEU 与 ROUGE-L 的具体计算方式。
