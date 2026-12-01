---
id: residual-scaling-deep-transformer
title: 为什么深层残差堆叠仅靠 Kaiming 还不够
card: deep-learning
kind: concept
level: 3
roles: [inference-engineer, applied-ai-engineer, ai-data-engineer]
rounds: [ml-depth, design-review]
tags: [weight-initialization, residual-connections, transformers, variance]
minutes: 12
lessons: [phases/03-deep-learning-core/08-weight-initialization]
manuals: []
practice: []
cheatsheet: [deep-learning-training]
related: [deep-learning/kaiming-factor-of-two, deep-learning/layernorm-not-batchnorm]
updated: 2026-11-03
---

一个采用 Kaiming 初始化权重的 Transformer 在 20 层时训练毫无问题，但用完全相同的配方扩展到 126 层时却发散了，期间没有改动任何其他设置。请解释为什么即使采用了保持方差的初始化，深度增加依然会破坏训练，以及 GPT-2 风格的缩放修正究竟做了什么。

## Short answer

Kaiming 初始化保证的是单个子层内部的方差恒定，但残差块会把子层的输出重新加回输入上，而相互独立项之和的方差等于各方差相加。经过 N 次残差加法后，主干流的方差会随 N 成比例增长，因此层数越深，残差信号越大，由此算出的注意力 logits 和前馈激活值也会随之膨胀。GPT-2 的修正做法是将所有写入残差流的投影层权重乘以 1 除以根号 2N，从而让累积方差在任意深度下都保持恒定。

## Full answer

### 两种层面的方差保持

Kaiming 只解决了一个问题：如何抽取权重，使得一次矩阵乘法接上 ReLU 后输出的信号与输入拥有相同的方差。它完全不知道接下来还会发生什么。在残差块中，紧接着发生的就是加法：

```text
x = x + sublayer(x)
```

如果子层输出的方差与 x 大致相同且彼此近似独立，那么两者之和的方差就会翻倍。每一个残差块都会再叠加一次。经过 N 次相加后，残差流的方差已经按比例增长为 N 倍。课程直接指出了这一点：每次加法都会增加方差，经过 N 个残差层后方差与 N 成正比增长。

### 为什么问题会在深层爆发

在 20 层时，这种增长只是一个温和的倍数，优化器还能应付。到了 126 层（课程引用了 405B 参数模型的层数），初始化时残差流的幅值就已经大到足以让注意力内部的 softmax 和前馈块中的激活值远远偏离设计区间，使最初的几次参数更新过大。课程指出，如果不加修正，残差流会在堆叠过程中无界增长。

### 修复方案

GPT-2 将残差投影层的权重（即负责把结果写回残差流的层）乘以 1 除以根号 2N，其中 N 是网络层数。系数中的 2 来自每一层的两次写入：一次来自注意力模块，另一次来自前馈网络模块。将这 2N 个各自按该因子缩小的贡献相加后，总方差恰好等于一份初始方差，于是残差流在任意深度下都能保持在合理区间。课程提到 405B 模型采用了类似的方案，并提醒从零搭建 Transformer 时必须自己加上这层缩放。

### 改动前的验证方法

将随机词元输入未训练的模型，记录每一层残差流的幅值。如果幅值随深度不断上升，就证实了诊断；加上缩放因子再跑一次，曲线应当变成一条水平线。课程中的练习正是针对 50 层网络做了这个实验。

## Follow-ups

- **Level 3:** 为什么 Kaiming 初始化没有把这一点考虑进去？ Expected: 它只负责在矩阵乘法加 ReLU 之后保持方差不变，对紧随其后的残差加法一无所知。
- **Level 3:** 为什么缩放因子里是 2N 而不是 N？ Expected: 每个 Transformer 层会向残差流写入两次，分别来自注意力模块和前馈网络模块，因此 N 层共有 2N 次相加。
- **Level 4:** 改动初始化之前如何先确认这个诊断？ Expected: 把随机输入送入未训练的模型并记录各层残差流的幅值；若随深度增长则确认诊断，施加缩放后曲线应趋于平坦。
- **Level 4:** Pre-LN 布局是否能省掉这层缩放？ Expected: Pre-LN 只对进入子层的输入做归一化从而提升稳定性，但向残差流相加的操作位于归一化之外，因此课程依然会对写入投影层施加该缩放。

## Wrong answers

- "更深的模型只需要把学习率调小就行。" 调小学习率只能减缓权重变化的速度，无法消除前向传播在初始化阶段就已经累积起来的方差。
- "Kaiming 已经保持方差了，所以深度不可能是原因。" 它只保持单个子层内部的方差，不保持子层输出与输入相加后的方差。
- "在最终输出处把残差流除以 N 就好了。" 修正必须发生在方差累积的位置；缩放写入层可以让每一个中间层都处于正常区间，而不只是最后一层。

## Taught in

[权重初始化课程](../../../phases/03-deep-learning-core/08-weight-initialization/)解释了残差方差的增长机制以及 GPT-2 的缩放方案。
