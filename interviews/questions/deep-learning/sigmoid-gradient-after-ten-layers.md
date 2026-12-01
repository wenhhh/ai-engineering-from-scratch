---
id: sigmoid-gradient-after-ten-layers
title: 十层 Sigmoid 网络后还剩多少梯度
card: deep-learning
kind: estimate
level: 2
roles: [applied-ai-engineer, ai-data-engineer, inference-engineer]
rounds: [ml-depth, screen]
tags: [vanishing-gradient, sigmoid, backpropagation, activation-functions]
minutes: 8
lessons: [phases/03-deep-learning-core/03-backpropagation, phases/03-deep-learning-core/04-activation-functions]
manuals: []
practice: [mlp-backprop]
cheatsheet: [neural-net-basics]
related: [deep-learning/stacked-linear-layers-collapse, deep-learning/half-the-relus-are-dead]
updated: 2026-11-03
---

一个网络有十个隐藏层，每层都使用 sigmoid 激活函数。请估算仅仅由于 sigmoid 导数，梯度从损失函数传回第一层时最多还能保留多大的比例，并说明这个数字对训练意味着什么。

## Short answer

sigmoid 的导数为 s 乘以 (1 - s)，它在输出为 0.5 时取得最大值 0.25。反向传播每经过一层都要乘以该导数，因此穿过十层之后，激活函数部分的连乘因子最多只有 0.25 的十次方，大约为百万分之一。每一层还会乘以权重矩阵的转置，若权重范数大于 1 则可能放大梯度，因此该数值仅限定激活函数本身的影响上界。在课程使用的较小初始权重下，浅层几乎收不到有效信号而停留在初始值附近，只有最后几层在学习，这就是梯度消失问题。

## Full answer

### 逐层链式传播

在每一层中，反向传播将损失对前激活值的梯度算作传入梯度乘以该位置激活函数的导数。对于输出为 a 的 sigmoid，其导数是 a(1 - a)，在 a 等于 0.5 时达到最大值 0.25。穿透三层后的连乘积最多是 0.25 的立方，即 0.0156。穿透十层后则是 0.25 的十次方，课程中将其写作 0.000001 以及 0.000000953674。

### 为什么这个上界偏乐观

0.25 仅在单元输出恰好等于 0.5 时成立。接近 0 或 1 的单元已经饱和，导数几乎为 0。真实网络中有大量单元处于饱和区，因此激活函数带来的衰减比百万分之一还要严重。此外该上界忽略了权重矩阵：反向传播还要乘以各层权重矩阵的转置，范数大于 1 的权重会放大梯度，而小权重则会进一步缩小梯度。另一个代价在于 sigmoid 的输出恒为正，导致同一层权重的梯度共享相同符号，梯度下降会走出之字形路径。

### 改变这一算术的因素

- tanh 的导数最大值为 1.0，是 sigmoid 的四倍，但对于较大幅值的输入仍会趋近于 0，因此深层 tanh 堆叠同样会梯度消失，只是速度慢一些。
- ReLU 对正输入的导数恰好为 1，梯度可以无损穿过且连乘不会缩小，正是这一改变让深层网络变得可以训练。
- GELU 保持平滑梯度并避免了 ReLU 的死亡单元问题，因此成为 Transformer 的主流选择。
- 课程自身示例网络会将初始权重按输入维度的平方根倒数乘以根号 2 来缩放，以尽量避免早期 sigmoid 单元进入饱和区。

### 如何在训练中观察到它

记录每一层的平均绝对梯度。在健康的网络中，各层的梯度量级处于相近的较小倍数范围内；而在梯度消失的网络中，第一层的梯度会比最后一层低好几个数量级。

## Follow-ups

- **Level 2:** 为什么 0.25 只是上界而不是典型值？ Expected: 只有当输出恰好为 0.5 时导数才是 0.25；接近 0 或 1 的饱和单元导数趋近于 0，实际衰减会更严重。
- **Level 2:** tanh 与之相比表现如何？ Expected: 它的导数峰值可达 1.0，强出四倍，但输入较大时导数仍会降向 0，因此极深的 tanh 网络同样会消失。
- **Level 3:** ReLU 在这个连乘计算中改变了什么？ Expected: 正输入的导数恒等于 1，梯度得以原封不动地穿过，连乘不再缩小。
- **Level 3:** 不靠公式计算，如何在运行中观测这个问题？ Expected: 按层记录平均绝对梯度，会看到前几层的数值比最后一层小好几个数量级。

## Wrong answers

- "梯度消失是因为学习率太小。" 调大学习率会等比例放大所有层，第一层与最后一层之间大约百万分之一的比值依然不变。
- "sigmoid 输出在 0 到 1 之间，所以梯度也在 0 到 1 之间，这样没问题。" 逐层相乘的是导数而不是输出本身，而导数的最大值只有 0.25。
- "反向传播对深层网络失效了。" 反向传播算出的是精确数学梯度，梯度本身极小是由它穿过的函数特性决定的。

## Taught in

[反向传播课程](../../../phases/03-deep-learning-core/03-backpropagation/)逐层计算了这一连乘结果，[激活函数课程](../../../phases/03-deep-learning-core/04-activation-functions/)则对比了 sigmoid、tanh、ReLU 和 GELU 的导数特性。
