---
id: xor-needs-a-hidden-layer
title: 为什么单个感知机永远学不会 XOR
card: deep-learning
kind: concept
level: 1
roles: [applied-ai-engineer, ai-data-engineer, ai-evaluation-reliability-engineer]
rounds: [screen, ml-breadth]
tags: [perceptron, xor, linear-separability, hidden-layer]
minutes: 5
lessons: [phases/03-deep-learning-core/01-the-perceptron, phases/03-deep-learning-core/02-multi-layer-networks]
manuals: []
practice: [train-xor-mlp]
cheatsheet: [neural-net-basics]
related: [deep-learning/stacked-linear-layers-collapse, deep-learning/weight-matrix-rows-and-columns]
updated: 2026-11-03
---

单个感知机只需几轮就能学会 AND 和 OR 逻辑门，但在 XOR 门上即使训练 1000 轮也永远无法收敛。这是为什么？使 XOR 变得可学习的最小模型改动是什么？

## Short answer

感知机计算加权和并加上偏置后再过阈值函数，因此它的决策边界永远只是一条直线。AND 和 OR 的取值为 1 的点都在某条直线同一侧。而 XOR 将 1 放在 (0, 1) 和 (1, 0)、将 0 放在 (0, 0) 和 (1, 1)，没有任何一条直线能把这两对点分开。解决办法是加入一个隐藏层：用两个分别计算 OR 和 NAND 的神经元，再接一个计算 AND 的输出神经元，就能精确实现 XOR。

## Full answer

### 单个感知机能画出的边界

当 w1 x1 + w2 x2 + b 大于等于 0 时输出 1，否则输出 0。满足该和式等于 0 的点构成一条直线，训练过程就是在移动这条直线。学习规则很简单：当预测出错时，把学习率乘以误差再乘以输入加到对应权重上，并把误差加到偏置上；当预测正确时误差为 0，参数不动。在线性可分数据集上，这总能找到一条分离直线；但在 XOR 上根本不存在这样的直线，权重只会永无止境地来回更新。课程中运行 1000 轮的结果也报告未能收敛。

### 修复方法

XOR 等价于 (x1 OR x2) AND NOT (x1 AND x2)，用两层共三个感知机就能计算：

```text
OR neuron:    weights [1.0, 1.0],   bias -0.5
NAND neuron:  weights [-1.0, -1.0], bias 1.5
AND neuron:   weights [1.0, 1.0],   bias -1.5   on the two hidden outputs
```

第一层把四个输入点映射成新的特征表示。在这个新特征空间里两个类别是线性可分的，输出神经元只需在那里画一条直线即可。

### 从手工连线到自动学习

阶跃函数没有可用的梯度，因此无法用反向传播来学习隐藏层权重。把阶跃函数换成光滑的 sigmoid 后，同样的 2-2-1 结构就能从随机权重出发学会 XOR。多层网络课程展示了手工构造的 sigmoid 版本：使用 20 与 -20 作为权重以及 -10、30 与 -30 作为偏置，较大的权重让 sigmoid 的行为逼近阶跃函数。这正是感知机迈向神经网络的转折点。

## Follow-ups

- **Level 1:** 当感知机预测正确时，学习规则会做什么？ Expected: 误差为 0，因此所有权重都不做修改。
- **Level 2:** 为什么阶跃函数会阻碍两层网络通过训练学习？ Expected: 阶跃函数没有有效梯度，反向传播无法把责任分配给隐藏层权重；而 sigmoid 光滑且处处有导数。
- **Level 2:** 在 sigmoid 版本中，为什么取 20 和 -20 这样的权重就能奏效？ Expected: 较大的权重使 sigmoid 接近阶跃函数，从而让每个隐藏神经元充当清晰的 OR 或 NAND 门。
- **Level 3:** 三输入多数表决函数是线性可分的吗？ Expected: 是的；至少有两个输入为 1 时输出 1 对应一个半空间，因此单个感知机就能学会。

## Wrong answers

- "多训几轮或者调大学习率就行。" 不存在任何直线能分隔 XOR 的四个点，因此再多轮数也找不到解。
- "在同一个单层里增加输入或增加神经元。" 更宽的单层依然只能在同一输入平面里各自画直线，最终输出还是线性划分。
- "加一个不带激活函数的隐藏层就能解决。" 两个线性层复合后仍是单层线性映射，本质上还是一条直线；隐藏层必须有非线性激活。

## Taught in

[感知机课程](../../../phases/03-deep-learning-core/01-the-perceptron/)展示了 XOR 的失败与三门解法，[多层网络课程](../../../phases/03-deep-learning-core/02-multi-layer-networks/)则实现了可学习的 sigmoid 版本。
