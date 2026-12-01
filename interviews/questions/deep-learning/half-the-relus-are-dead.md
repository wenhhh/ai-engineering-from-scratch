---
id: half-the-relus-are-dead
title: 两层网络中大部分 ReLU 输出恰好为零
card: deep-learning
kind: debug
level: 3
roles: [applied-ai-engineer, inference-engineer, ai-evaluation-reliability-engineer]
rounds: [debugging, ml-depth]
tags: [dead-relu, activation-functions, learning-rate, debugging]
minutes: 12
lessons: [phases/03-deep-learning-core/04-activation-functions, phases/03-deep-learning-core/13-debugging-neural-networks]
manuals: []
practice: []
cheatsheet: [nn-debugging]
related: [deep-learning/sigmoid-gradient-after-ten-layers, deep-learning/zero-init-symmetry]
updated: 2026-11-03
---

在使用较高学习率训练几百步后，一个 ReLU 网络的损失停止下降。你记录了每个 ReLU 之后的激活值，发现有两层在每个批次上都有超过一半的输出恰好为零。请解释这些单元发生了什么、为什么它们无法自行恢复，以及你会做出哪些修改。

## Short answer

首先要确认这些单元是真的死亡而不只是稀疏激活：在大样本统计下，死亡单元对所有输入都输出零。一个前激活值对所有输入都为负的 ReLU 单元只会输出零且导数为零，因此它收不到任何梯度，其权重也再也不会更新。由高学习率驱动的大幅更新把这些单元的权重和偏置推到了足够负的区域，使任何输入都无法把它们拉回来。解决办法是降低学习率、对死亡单元或对应层重新初始化，并改用负半轴也有梯度的激活函数，例如 Leaky ReLU 变体或 GELU。

## Full answer

### 什么是死亡单元

ReLU 定义为 max(0, x)，正输入时导数为 1，其余情况为 0。如果某个单元在每个样本上的输入都是负数，它就始终输出 0，传给自身权重的梯度也是 0，而损失函数里没有其他路径会触及这些权重，于是在接下来的整个训练过程中它都处于死亡状态。激活函数课程指出，实践中 ReLU 网络里可能有 10% 到 40% 的单元死亡。调试课程设定的告警阈值是某个 ReLU 层之后零值超过一半：达到该水平就应该更换激活函数或降低学习率。

### 高学习率是如何导致死亡的

一次过大的参数更新会把某个单元的偏置或权重推向很负的值，此后每条输入落点都在零以下。调试课程的演示代码直接把权重填成 -1.0、偏置填成 -5.0 来复现这一状态，结果损失完全走平且大多数激活值为零。高学习率正是意外把网络推入了同样的境地。

### 区分死亡单元与稀疏激活

出现一定比例的零值是正常的，因为 ReLU 本身就具有稀疏性。应当在大样本上统计每个单元输出为正的输入比例，只有对全部输入都输出零才算死亡。激活函数课程中的检测器正是依据这一比例把单元划分为死亡、濒危和健康三类。

### 需要修改的内容

1. 降低学习率并加上梯度裁剪，避免单个异常批次再次触发超大步长。
2. 使用 Kaiming 分布重新初始化死亡单元的输入权重后继续训练，网络其余部分可以保留已有进度，这正是调试课程中的死亡神经元复活练习。
3. 更换激活函数。Leaky ReLU 在负半轴保留较小的斜率，单元仍有机会恢复；GELU 光滑且能彻底避免这一失效模式，除非有特殊理由，否则激活函数课程更推荐用 GELU 替代 Leaky 变体。
4. 检查初始化方式。Kaiming 初始化能让初始前激活值保持在零附近居中，从而减少一开始就落入负区的单元数量。

## Follow-ups

- **Level 3:** 为什么死亡单元会一直保持死亡，而不会慢慢漂移回来？ Expected: 输出为零导致传给权重的梯度为零，并且损失函数中没有其他路径会修改这些权重。
- **Level 3:** 如何区分死亡单元和稀疏激活单元？ Expected: 在大样本上统计单元输出为正的输入占比；死亡单元在所有样本上都为零，稀疏单元则会在一小部分样本上为正。
- **Level 4:** 高学习率与神经元死亡之间是什么关系？ Expected: 一次大步长更新会把偏置或权重推到很负的位置，使所有输入都落在零以下；通过梯度裁剪和更小的学习率可以限制单步幅度。
- **Level 4:** 能否不从头重训而救活死亡单元？ Expected: 用 Kaiming 分布重新初始化它们的输入权重后继续训练即可，网络其余部分会保留既有训练成果。

## Wrong answers

- "一半输出为零是 ReLU 正常的稀疏表现。" 存在一些零值确实正常，但对所有输入都为零的单元已经死亡且毫无贡献，课程明确将零值过半的层标记为异常。
- "提高学习率让这些单元跳回来。" 无论学习率多大，乘上零梯度后结果依然是零，任何步长都无法更新它们。
- "换成 sigmoid 来避免出现零值。" sigmoid 会把神经元死亡的问题换成深层梯度消失；改用 Leaky 变体或 GELU 才能同时保留 ReLU 的优势。

## Taught in

[激活函数课程](../../../phases/03-deep-learning-core/04-activation-functions/)解释了死亡单元并编写了检测器，[神经网络调试课程](../../../phases/03-deep-learning-core/13-debugging-neural-networks/)则复现了这一故障并给出了阈值标准。
