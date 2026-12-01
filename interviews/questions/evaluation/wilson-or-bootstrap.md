---
id: wilson-or-bootstrap
title: 通过率与均值各自该用哪种误差线
card: evaluation
kind: concept
level: 3
roles: [ai-evaluation-reliability-engineer, ai-data-engineer, applied-ai-engineer]
rounds: [ml-depth, design-review]
tags: [confidence-interval, wilson, bootstrap, statistics]
minutes: 8
lessons: [phases/11-llm-engineering/10-evaluation]
manuals: []
practice: []
cheatsheet: [llm-evaluation]
related: [evaluation/fifty-cases-is-not-enough]
updated: 2026-11-03
---

你的评估报告包含两类数字：一类是通过率，即得分达到 4 分及以上的用例占比；另一类是 1 到 5 分量表上的评判器平均分。评审者要求给两者都加上误差线。你分别会选用哪种置信区间，为什么不能共用同一种？

## Short answer

通过率使用 Wilson 区间，平均分使用自助法（Bootstrap）区间。通过率本质上是比例指标，在样本量较小或比例接近零和一时正态近似会失效，而 Wilson 区间在边界附近依然准确。序数评判分数的均值没有简洁的闭式解，而自助法通过对分数做有放回重采样，能够适用于任意分布形状。

## Full answer

### Wilson 区间

```text
center = (p + z^2 / (2n)) / (1 + z^2 / n)
spread = z * sqrt( (p (1 - p) + z^2 / (4n)) / n ) / (1 + z^2 / n)
```

在 95% 置信水平下，z 取 1.96。当 n 较小时，中心点会向二分之一收缩，且上下界严格被限制在零和一之间。在 50 条用例且正确率为 90% 时，它给出的区间为 78% 到 97%。正态近似区间在极端比例下不仅宽度失真，还可能给出超出单位区间的越界边界。

### 自助法区间

对 n 个分数进行有放回重采样并计算均值，重复一千次后将均值排序，再从两端分别读取 alpha 除以二分位数。它仅假设当前样本能够代表总体分布。它无法修复有偏或过小的样本，且是以计算时间换取无需代数推导的灵活性。

### 对比两次运行

这两个单组区间都不能直接用来裁决两套系统的优劣。对于在同一批用例上运行的两版提示词，应当直接针对逐用例差值构建置信区间，方式是对用例做配对自助法或配对检验。两个独立区间重叠并不代表没有差异，反过来也不需要两个区间完全分离才能证明存在差异。

## Follow-ups

- **Level 3:** 用加减一个标准误来计算比例置信区间会出什么问题？ Expected: 在样本量小或比例接近零和一时，区间边界可能越出单位区间且宽度错误；Wilson 区间同时修正了这两个问题。
- **Level 3:** 自助法依赖什么前提假设？ Expected: 假设现有样本能够代表总体；它不对分布形状作假设，但无法挽救有偏或过小的样本。
- **Level 4:** 两版提示词在相同的 200 条用例上运行，由哪个区间来做决策？ Expected: 由逐用例配对差值的置信区间决定；两个单独区间重叠并不能证明两版打平。

## Wrong answers

- "直接加减标准误就够了。" 正态近似区间恰恰会在小样本和极端比例处失效，而这正是决定能否发布的关键区间。
- "自助法也能算通过率，所以全部统一用它。" 确实可以算，但 Wilson 区间有闭式解、计算零开销且专为比例设计，代码也更易审计。
- "区间重叠就说明没有差异。" 两个独立置信区间即使存在重叠，配对差值区间仍可能严格排除零；必须直接对比差值。

## Taught in

[评估与测试课程](../../../phases/11-llm-engineering/10-evaluation/)构建了 Wilson 区间与自助法区间，并说明了各自的适用边界。
