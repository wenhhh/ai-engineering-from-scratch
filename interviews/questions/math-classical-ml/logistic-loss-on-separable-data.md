---
id: logistic-loss-on-separable-data
title: 为什么线性可分数据会让逻辑回归权重无限增长
card: math-classical-ml
kind: concept
level: 3
roles: [applied-ai-engineer, ai-data-engineer, ai-evaluation-reliability-engineer]
rounds: [ml-depth, debugging]
tags: [logistic-regression, cross-entropy, convexity, regularization]
minutes: 12
lessons: [phases/02-ml-fundamentals/03-logistic-regression, phases/02-ml-fundamentals/02-linear-regression]
manuals: []
practice: [logistic-regression]
cheatsheet: [classical-ml]
related: [math-classical-ml/threshold-precision-or-recall, math-classical-ml/cross-entropy-is-kl-plus-entropy]
updated: 2026-11-03
---

你在一个小型数据集上用梯度下降拟合逻辑回归，而一条直线就能零误差地分开两个类别。训练过程中每轮损失都在下降、权重每轮都在变大，整个训练永远无法收敛稳定。同事提议改用平方误差损失，因为它有明确的极小值底谷。究竟发生了什么，你应该怎么做？

## Short answer

在线性可分数据上，对数损失没有有限的最小值点：不断放大权重会把每个预测概率推得更接近其标签、把损失推得更接近零，因此梯度下降会永远向外走下去。但把 sigmoid 输出接平方误差是更糟糕的选择，因为它的损失曲面非凸且存在平坦区域，梯度会在那里彻底消失。应当保留对数损失并加入 L2 正则化惩罚项，它能给出唯一且有限的全局最小值。

## Full answer

### 为什么对数损失才是正确的损失函数

该模型先计算线性得分 z = w x + b，再通过 sigmoid 函数输出概率，二元交叉熵则等于负的 y log p 加 (1 - y) log (1 - p) 的均值。对于这个模型，损失函数是凸的，因此每个局部极小值都是全局极小值，梯度下降不会陷进糟糕的局部谷底。它的梯度形式也像线性回归一样简洁，等于 (p - y) 乘以 x 的均值，只不过这里的 p 是经过 sigmoid 的输出而非原始得分。

### 线性可分数据会如何影响它

当一条直线能把所有样本都分对时，将 w 和 b 同乘一个大于 1 的常数并不会改变分界线的位置，却会把所有样本的概率进一步推向 0 或 1。每一次放大都会降低损失，因此没有任何有限的 w 能成为最小值点。训练过程中你会看到损失不断下降、权重持续膨胀、输出概率饱和，以至于代码里对 sigmoid 的数值截断保护开始生效，而决策边界本身其实早已不再变化。

### 为什么平方误差帮不上忙

接在 sigmoid 输出上的平方误差损失不是凸函数。它存在多个局部极小值，而且在 sigmoid 饱和的区域梯度几乎为零，这意味着一个高度自信却判断错误的样本几乎得不到任何梯度修正。课程之所以在分类任务中避免使用它，正是因为这种损失形态。

### 解决方案

在损失中加入 L2 惩罚项，即 lambda 乘以权重平方和。它的梯度是两倍 lambda 乘以 w，每一步都会把所有权重拉向零。向零回拉的力随权重增大而增强，而数据损失向外推的力随着概率饱和而减弱，两者最终会在一个有限点达到平衡，且这个最小值是唯一的。课程中的库实现默认就带有正则化，原因正在于此。

## Follow-ups

- **Level 3:** 为什么交叉熵对该模型是凸函数而平方误差不是？ Expected: sigmoid 的对数与线性得分结合后会化简为一个凸函数；而直接把 sigmoid 与标签的差值平方会产生平坦高原和多个局部极小值。
- **Level 3:** 当权重不断变大时，决策边界发生了什么变化？ Expected: w x + b = 0 这条分界线几乎不动，改变的只是跨越边界时 sigmoid 曲线的陡峭程度，从而让预测变得越来越过度自信。
- **Level 4:** 加入 L2 惩罚项后，每一步梯度更新会发生什么改变？ Expected: 它会在梯度中增加一个正比于 w 的项，使每一步同时收缩权重，这种收缩力会在有限点处与数据损失的膨胀力达成平衡。
- **Level 4:** 如果数据只是接近线性可分（并非完全可分），这个问题会消失吗？ Expected: 此时虽然存在有限最小值，但权重依然会偏大、概率依然容易过度自信；正则化惩罚同样有助于概率校准，这能在验证集损失上体现出来。

## Wrong answers

- "损失还在下降说明模型还在变好，让它继续训就行。" 决策边界早就停止改善了，真正增长的只是预测置信度，直到权重上溢或所有概率全部饱和。
- "换成平方误差损失，就能拥有明确的最小值点。" 配合 sigmoid 输出时平方误差非凸，梯度下降会停在糟糕的局部极小值，而且在 sigmoid 饱和区梯度会直接消失。
- "加上早停就算解决了。" 早停只是硬卡运行时间，把权重停在计时器恰好结束的位置；加入惩罚项才能给出不依赖训练轮数的明确数学解。

## Taught in

[逻辑回归课](../../../phases/02-ml-fundamentals/03-logistic-regression/)解释了为什么对数损失是凸函数以及可分数据为何没有有限最小值点，[线性回归课](../../../phases/02-ml-fundamentals/02-linear-regression/)引入了 L2 正则化惩罚。
