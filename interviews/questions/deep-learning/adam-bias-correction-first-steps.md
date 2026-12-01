---
id: adam-bias-correction-first-steps
title: Adam 偏差校正在训练最初几步的作用
card: deep-learning
kind: concept
level: 2
roles: [applied-ai-engineer, inference-engineer, ai-data-engineer]
rounds: [ml-depth, screen]
tags: [optimizers, adam, bias-correction, learning-rate]
minutes: 8
lessons: [phases/03-deep-learning-core/06-optimizers]
manuals: []
practice: [adam-step]
cheatsheet: [optimizers-schedules]
related: [deep-learning/adamw-not-adam-plus-l2, deep-learning/warmup-before-the-peak-rate]
updated: 2026-11-03
---

Adam 优化器会维护梯度的滑动平均以及梯度平方的滑动平均，并在更新参数前将两者分别除以 1 减去 beta 的 t 次方。一位同事为了简化代码删除了这两处除法。训练最初几步会发生什么变化，这种影响又在什么时候不再重要？

## Short answer

两个滑动平均都从零开始，因此在第一步时，一阶矩只是梯度的 (1 - beta1) 倍（当 beta1 为 0.9 时仅有十分之一），而二阶矩在 beta2 为 0.999 时只有梯度平方的千分之一，这两处除法会把它们重新缩放为无偏估计。如果去掉除法，二阶矩平方根的缩小程度会大于一阶矩，导致比值和更新步长在平均项预热期间变得过大。一阶矩的校正因子在约 50 步之后就接近 1，但二阶矩的因子（1 减去 0.999 的 t 次方）在数千步内仍远低于 1，因此缺少除法会使步长在这么长的时间内一直偏大。

## Full answer

### 两个滑动平均

```text
m = beta1 * m + (1 - beta1) * g        first moment, the mean gradient
v = beta2 * v + (1 - beta2) * g^2      second moment, the mean squared gradient
m_hat = m / (1 - beta1^t)
v_hat = v / (1 - beta2^t)
w = w - lr * m_hat / (sqrt(v_hat) + eps)
```

一阶矩即动量：当 beta1 为 0.9 时，根据 1 除以 (1 - 0.9)，它大约对最近十个梯度求平均。二阶矩用于设定逐参数步长：梯度较大的权重会除以一个更大的数值从而移动更少，梯度较小的权重则移动更多。

### 为什么均值一开始有偏

在第一步时，m 只有梯度的 0.1 倍。此时滑动平均尚未预热，课程称其偏小了十倍。对于 v 也同样如此，其系数仅为 0.001。在第一步将 m 除以 (1 - 0.9) 就能还原出真实的梯度。到第 100 步时，因子 (1 - 0.9 的 100 次方) 已经接近 1.0，因此校正作用基本消失。课程针对一阶矩给出的经验法则是：它主要在前 10 步左右起作用，在 50 步之后就无关紧要了。二阶矩收敛得慢得多，当 beta2 为 0.999 时，其因子要经过数千步才接近 1，因此它的校正持续时间长得多。

### 删除除法会产生什么影响

两个矩估计被不同比例的系数缩小，而参数更新会在开平方根之后取两者的比值。一阶矩缩小为原来的 0.1，二阶矩缩小为原来的 0.001，其平方根也远小于 0.1，结果分母过小、更新步长过大。早期的参数更新会基于仅一两个梯度统计出的均值迈出过大的步子。表现出的症状就是最初几步损失剧烈跳动，有时训练甚至在稳定下来之前就发散了。

### 还有什么机制保护最初几步

预热（即在最初几步将学习率从较小值逐步升高）出于不同原因保护同一个阶段：偏差校正修正的是滑动平均的尺度，而不是它们的噪声。课程给出的调参建议是：先调整学习率，再调整 beta2，几乎不要改动 beta1 或 epsilon。

## Follow-ups

- **Level 2:** 一阶矩和二阶矩分别估计什么？ Expected: 一阶矩估计梯度的滑动均值，即动量；二阶矩估计梯度平方的滑动均值，用于设定逐参数步长。
- **Level 2:** 当 beta1 为 0.9 时，一阶矩大约平均了多少个历史梯度？ Expected: 大约十个，由 1 除以 (1 - 0.9) 得出。
- **Level 3:** 既然已经有了偏差校正，为什么 Adam 仍然需要学习率预热？ Expected: 校正只修正均值尺度而不消除噪声；仅凭几步统计出的估计值质量很差，因此早期较小的学习率能限制由此带来的破坏。
- **Level 3:** 训练不稳定时，你首先调整哪个 Adam 超参数？ Expected: 先调学习率，然后调 beta2，几乎不要改 beta1 或 epsilon。

## Wrong answers

- "这个除法是类似 epsilon 的数值保护项。" epsilon 用来防止分母为零；除以 1 减去 beta 的 t 次方则是为了修正滑动平均的零初始化偏差。
- "去掉后最初几步会太小，因此训练只是变慢而已。" 二阶矩平方根的缩小程度超过一阶矩，所以两者的比值和实际步长反而会过大。
- "两个校正在大约 50 步后都不再重要。" 这只适用于一阶矩；当 beta2 为 0.999 时，二阶矩的因子在数千步内都会明显低于 1。

## Taught in

[优化器课程](../../../phases/03-deep-learning-core/06-optimizers/)从零实现了 Adam，并逐步推导了第一步的计算示例。
