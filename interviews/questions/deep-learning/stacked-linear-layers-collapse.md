---
id: stacked-linear-layers-collapse
title: 去掉激活函数的十层网络等价于单层
card: deep-learning
kind: concept
level: 1
roles: [applied-ai-engineer, ai-data-engineer, inference-engineer]
rounds: [screen, ml-breadth]
tags: [activation-functions, nonlinearity, linear-layers, depth]
minutes: 5
lessons: [phases/03-deep-learning-core/04-activation-functions]
manuals: []
practice: []
cheatsheet: [neural-net-basics]
related: [deep-learning/xor-needs-a-hidden-layer, deep-learning/sigmoid-gradient-after-ten-layers]
updated: 2026-11-03
---

一名初级工程师为了提速，把一个 10 层网络里的所有激活函数都删掉了，随后汇报说训练仍然能跑通而且损失也在下降。他实际构建出的是什么模型，为什么这个模型在 XOR 或螺旋数据集上一定会失败？

## Short answer

两个线性层复合后等价于一个线性层：W2 (W1 x + b1) + b2 等于 (W2 W1) x + (W2 b1 + b2)，也就是单个权重矩阵和单个偏置向量。十个线性层叠加起来依然只是一个带有多余参数的单层线性模型，决策边界同样只是一个超平面。XOR 和螺旋数据集都需要弯曲的非线性边界，因此无论网络加宽还是加深都无法拟合它们。

## Full answer

### 代入化简

```text
h = W1 x + b1
y = W2 h + b2 = W2 W1 x + W2 b1 + b2 = A x + c
```

矩阵乘法满足结合律，因此多个线性映射的复合依然是一个线性映射。反复代入即可将十层折叠成单个矩阵 A 和单个向量 c。没有非线性的深度只是一种假象：模型实际只有单层线性模型的表达能力，只是运行开销更大。

### 激活函数改变了什么

在层与层之间插入非线性函数 g，使 h = g(W1 x + b1)。此时化简就会失效，因为 W2 g(W1 x + b1) + b2 无法归约成 A x + c。每多一层带激活函数的结构，就增加一层表达能力，正是这一点让网络得以弯曲边界以拟合螺旋或分离 XOR 数据点。

### 应当加回哪些激活函数

课程给出的默认选型为：普通 MLP 或 CNN 用 ReLU，Transformer 用 GELU，循环单元内部用 tanh。唯一允许不加激活函数的地方是输出层：回归头需要输出任意实数，二分类头接 sigmoid，多分类头接 softmax。

### 为什么损失看起来还在下降

堆叠的线性层仍然在寻找数据的最佳线性拟合。在 XOR 或螺旋数据上，这个线性拟合虽接近随机猜测，但仍略好于未训练的随机权重，所以损失会下降一点。损失下降并不代表模型有能力表达目标函数。

## Follow-ups

- **Level 1:** 哪一层是允许没有激活函数的？ Expected: 回归模型的输出层，因为它必须能够输出任意实数。
- **Level 2:** 深层线性网络会比单层网络训练得更快吗？ Expected: 不会；它计算的是同一个函数，却需要更多参数和更多次矩阵乘法。
- **Level 2:** 对普通 MLP 和 Transformer，你分别会加回哪种激活函数？ Expected: MLP 用 ReLU，Transformer 用 GELU。
- **Level 3:** 为什么这种坍缩不能证明深度本身没有用？ Expected: 在层间加入非线性后代入化简就失效，每层都会增加表达能力；相比又宽又浅的网络，深层网络能用更少的参数拟合相同函数。

## Wrong answers

- "十层更深，所以表达能力更强。" 没有非线性时，矩阵连乘仍然是一个矩阵，深度不会带来任何额外表达力。
- "偏置项会引入非线性。" 偏置只是平移超平面，并不能使它弯曲。
- "损失在下降，说明模型学得不错。" 它学到的只是最佳线性拟合，在 XOR 或螺旋数据上依然接近随机猜测。

## Taught in

[激活函数课程](../../../phases/03-deep-learning-core/04-activation-functions/)证明了线性层堆叠的坍缩性质，并给出了各类架构的默认激活函数。
