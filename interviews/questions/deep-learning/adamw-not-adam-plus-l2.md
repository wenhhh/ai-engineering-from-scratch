---
id: adamw-not-adam-plus-l2
title: 权重衰减应放在损失中还是优化器中
card: deep-learning
kind: tradeoff
level: 2
roles: [applied-ai-engineer, inference-engineer, ai-data-engineer]
rounds: [ml-depth, design-review]
tags: [optimizers, adamw, weight-decay, regularization]
minutes: 8
lessons: [phases/03-deep-learning-core/06-optimizers, phases/03-deep-learning-core/07-regularization]
manuals: []
practice: [adam-step]
cheatsheet: [optimizers-schedules]
related: [deep-learning/adam-bias-correction-first-steps, deep-learning/train-mode-and-eval-mode]
updated: 2026-11-03
---

你希望在使用 Adam 训练 Transformer 时加入权重衰减。一位工程师在损失函数中对权重添加了 L2 惩罚项，另一位则使用带权重衰减参数的 AdamW 优化器，并认为两者是一回事。它们真的等价吗？你会选择哪一种？

## Short answer

只有在普通 SGD 下两者才等价。在 Adam 中，损失函数里的惩罚项会进入梯度，像其他梯度项一样除以滑动梯度幅度，导致梯度方差大的权重衰减更少、方差小的权重衰减更多。而 AdamW 在自适应更新之后直接减去 lr 乘以 lambda 乘以 w，使每个权重按相同比例收缩。应当选择 AdamW，课程也因此将其作为 Transformer 的默认选项。

## Full answer

### 两者等价的情况

L2 惩罚项 lambda 除以 2 再乘以权重 w 的平方和，其梯度为 lambda 乘以 w。在 SGD 下，更新步骤会从每个权重中减去 lr 乘以 lambda 乘以 w，这正是权重衰减的定义。此时两种说法描述的是同一种操作。

### Adam 如何打破这种等价性

Adam 并不直接应用梯度，而是把梯度平均进一阶矩、平方后计入二阶矩，再除以二阶矩的平方根。随梯度一同传入的惩罚项会按逐参数方式被这次除法重新缩放。梯度噪声大、幅值高的权重拥有较大的二阶矩，因此分得的衰减比例很小；梯度平缓的权重则会分得很大的衰减比例。这种正则化是不均匀的，课程指出，在几乎所有任务上，它收敛到的解都比解耦形式更差。

### AdamW 的做法

```text
w = w - lr * m_hat / (sqrt(v_hat) + eps) - lr * lambda * w
```

衰减项位于自适应缩放因子之外。每一步更新中，每个权重都会按相同的比例 lr 乘以 lambda 收缩。在课程从零实现的优化器类中，这只是在 Adam 更新之后多出的一行代码：从参数中减去学习率乘以权重衰减系数再乘以参数本身。

### 课程给出的经验数值

- Transformer 上使用 AdamW 时为 0.01，微调时的默认值同样是 0.01。
- CNN 上使用 SGD 时为 1e-4，此时两种形式等价。
- 对于严重过拟合的模型，最高可设到 0.1。

### 验证差异的实验

课程中的练习方法是：用较大初始幅值初始化权重，在相同衰减系数下分别训练带 L2 的 Adam 与 AdamW，并绘制训练过程中的权重范数曲线，可以看到 AdamW 让权重范数下降得更快且更均匀。

## Follow-ups

- **Level 2:** 为什么 AdamW 中的衰减是均匀的？ Expected: 因为它直接作用于权重本身，位于自适应除法之外，所以每个权重每步被扣除的比例都是 lr 乘以 lambda。
- **Level 3:** L2 惩罚项在 Adam 内部究竟在哪个环节出了问题？ Expected: 它混入了梯度，因而被平均进一阶矩、平方进二阶矩，随后除以二阶矩平方根的操作会按每个参数重新缩放它。
- **Level 3:** 课程给出了哪些权重衰减典型值？ Expected: Transformer 用 AdamW 时为 0.01，CNN 用 SGD 时为 1e-4，严重过拟合的模型最高可用到 0.1。
- **Level 4:** 怎样用几行代码设计实验展示两者的区别？ Expected: 从较大幅值的权重开始，用相同的衰减系数分别训练两种方案并绘制权重范数曲线；AdamW 会使范数收缩得更快更均匀。

## Wrong answers

- "权重衰减和 L2 正则化按定义就是同一回事。" 两者仅在 SGD 下等价；在自适应优化器中，L2 惩罚会被逐参数重新缩放。
- "用带 L2 的 Adam 并调大 lambda 就能补偿。" 更大的 lambda 解决不了不均匀的问题，部分权重依然几乎得不到衰减。
- "Adam 会自适应调整步长，因此不需要权重衰减。" 自适应只决定步长大小而不会收缩权重，过拟合的 Transformer 仍然需要权重衰减。

## Taught in

[优化器课程](../../../phases/03-deep-learning-core/06-optimizers/)构建了 Adam 与 AdamW 并解释了解耦机制，[正则化课程](../../../phases/03-deep-learning-core/07-regularization/)则给出了具体的衰减参考值。
