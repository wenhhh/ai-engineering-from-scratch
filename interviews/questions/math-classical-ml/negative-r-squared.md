---
id: negative-r-squared
title: 测试集上出现负的决定系数 R-squared
card: math-classical-ml
kind: concept
level: 1
roles: [ai-data-engineer, ai-evaluation-reliability-engineer]
rounds: [screen, ml-breadth]
tags: [regression, r-squared, metrics, baseline]
minutes: 5
lessons: [phases/02-ml-fundamentals/02-linear-regression, phases/02-ml-fundamentals/09-model-evaluation]
manuals: []
practice: [gradient-descent-linear-regression]
cheatsheet: [classical-ml]
related: [math-classical-ml/scaler-fit-before-split]
updated: 2026-11-03
---

一份回归评估报告显示测试集上的 R-squared 为负数。同事认为指标计算代码一定写错了，因为 R-squared 的取值应该在 0 到 1 之间。你该如何回应？

## Short answer

R-squared 等于 1 减去残差平方和与围绕均值的总平方和之比。完全拟合时为 1，只会预测均值的模型得分为 0，而当模型表现比这个常数均值基线更差时就会低于零。负数是一个完全合法的计算结果，它表明拟合出的模型在这份数据上起了反作用。

## Full answer

### 计算公式

```text
R-squared = 1 - SS_res / SS_tot
SS_res = sum of (y_true - y_pred)^2
SS_tot = sum of (y_true - y_mean)^2
```

总平方和衡量的正是极简基线模型的误差：每次都直接预测测试目标的均值。当模型的预测残差平方和比这个基线还要大时，比值就会大于 1，决定系数也就变成了负数。它没有下界。

### 测试集上为什么会出现负数

模型是在训练集上拟合出来的。在测试集上，过拟合训练集的模型，或者遇到分布漂移的数据，都可能给出比测试集均值偏离真实目标更远的预测。评估课为此特意在模型旁边打印了一个均值基线得分，任何实用模型都必须跑赢它。该基线直接预测训练目标的均值：只有当测试集均值接近训练集均值时它才接近 0，当两个均值存在明显差异时，基线自身也会低于 0。

### 看到负数后的排查步骤

1. 与训练集 R-squared 对比。训练得分很高而测试得分为负，往往指向过拟合或两个数据集之间的分布偏移。
2. 检查数据集划分。如果在划分前打乱了时间序列，或者在全量数据上拟合了标准化器，都会导致训练与测试得分出现巨大反差。
3. 在旁边同时汇报 RMSE 和 MAE。RMSE 与目标变量单位一致，而 R-squared 是无量纲的方差解释比例，两者回答的是不同的问题。

## Follow-ups

- **Level 1:** 一个始终预测训练集均值的模型在测试集上的 R-squared 是多少？ Expected: 当测试集均值接近训练集均值时接近 0，因为残差平方和与总平方和几乎相等；当两个均值相差较大时则会小于 0。
- **Level 2:** 训练集 R-squared 很高而测试集为负，这个落差说明什么？ Expected: 模型只记住了训练数据而无法泛化到新数据；应怀疑过拟合或数据集之间存在分布漂移。
- **Level 2:** 为什么要在汇报 R-squared 的同时附上 RMSE？ Expected: RMSE 使用目标变量的原始单位，直观反映典型误差有多大；而 R-squared 只是方差的无量纲比例。
- **Level 3:** 如果目标变量呈重尾分布，还应该检查什么指标？ Expected: 在均方误差之外同时看 MAE，因为平方误差会让少数极端离群值主导 MSE 和 R-squared。

## Wrong answers

- "R-squared 不可能是负数，肯定是代码有 bug。" 公式没有任何下界；只要预测比均值基线更差，就会得到负值。
- "负号说明回归直线的斜率是负的。" R-squared 比较的是预测残差与围绕均值的方差，完全不反映斜率的正负。
- "在报告里把它截断成零就行了。" 这会掩盖一个关键事实：此时哪怕直接预测均值都比你的模型更准。

## Taught in

[线性回归课](../../../phases/02-ml-fundamentals/02-linear-regression/)定义了 R-squared，而[模型评估课](../../../phases/02-ml-fundamentals/09-model-evaluation/)将模型与均值基线进行了直接对比。
