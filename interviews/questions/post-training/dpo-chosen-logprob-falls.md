---
id: dpo-chosen-logprob-falls
title: DPO 训练中边界扩大但优选回答概率下降
card: post-training
kind: debug
level: 3
roles: [applied-ai-engineer, ai-evaluation-reliability-engineer]
rounds: [debugging, ml-depth]
tags: [dpo, degraded-chosen, over-optimization, length-bias]
minutes: 12
lessons: [phases/18-ethics-safety-alignment/03-direct-preference-optimization-family, phases/19-capstone-projects/40-dpo-from-scratch, phases/10-llms-from-scratch/08-dpo]
manuals: []
practice: [dpo-loss]
cheatsheet: [alignment-training, rlhf-dpo]
related: [post-training/dpo-implicit-reward]
updated: 2026-11-03
---

在一次 DPO 训练过程中，损失值不断下降，训练器记录的奖励边界（reward margin）每个 epoch 都在增长。然而模型生成的样本却越来越短、流畅度越来越差，策略赋予训练集中优选回答的概率甚至低于参考模型给出的初始概率。请解释这一机制并说明需要修改什么。

## Short answer

DPO 损失只关心两个对数概率比之间的差值。只要拒选回答的概率下降得更快，它完全可以同时压低优选回答的概率，并且让边界继续扩大。这就是优选回答退化失效（degraded chosen response）：策略把概率质量同时从优选和拒选两个训练回答上移走，往往涌向简短退化的输出。解决方法是：记录优选回答的绝对对数概率，像行为保留（behavior-preserving）变体那样对优选项的下降施加惩罚，或改用带有界边界的损失函数，同时在边界指标旁保留生成评估。

## Full answer

### 为什么边界会说谎

DPO 梯度会推高优选对数比、压低拒选对数比，但进入损失函数的只有两者的差值。如果拒选回答很容易被压制，扩大边界最省力的路径就是猛烈压低拒选回答，同时任由优选回答也一起下滑。隐式奖励差值也是无界的：哪怕是很微弱的偏好，也能产生任意大的差距。损失函数中没有任何项要求策略保持生成优选回答的能力。

### 需要记录的指标

- 策略模型在每个 epoch 下对优选回答的绝对对数概率，与边界并列记录。综合实践中的边界函数只报告差值，应把优选项单独加上。
- 样本长度与小型生成评估。边界持续增长而生成样本质量退化就是典型信号。
- 相对于参考模型的 KL 散度。策略同时远离优选和拒选两类回答，会表现为分布距离不断扩大。

### 修复方法

1. 对优选对数概率的下降施加惩罚。该系列中的行为保留变体（BPO）正是加入了这一项修正，并在推理任务上取得了优于原生 DPO 的表现。
2. 使用有界边界。恒等映射变体（IPO）将对数 sigmoid 替换为针对二分之一倍 beta 倒数目标的均方误差，使差距与偏好强度保持成比例。
3. 选用保守的 beta 并配合早停，依据生成评估而非训练边界来决定停止时机。
4. 提升偏好对质量。若两个回答在参考模型下都很罕见，就会产生任意漂移的隐式奖励，应过滤掉这类样本。

### 为什么这依然属于过度优化

直接对齐方法去掉的是显式奖励模型，而不是代理指标。它们优化的是相对于参考模型的概率比，而该比值可以被推向偏好数据从未覆盖的区域。奖励模型流水线在不同 KL 预算下呈现的先见顶再崩溃曲线，在这里同样会出现。

## Follow-ups

- **Level 3:** 为什么长度在这个失效模式中起重要作用？ Expected: 较长的拒选回答在求和后的总对数概率天然更负，因此压低它代价很低，边界会因错误原因扩大；采用长度归一化可以消除这一激励。
- **Level 3:** 无参考模型且带长度归一化的损失如何改变这一局面？ Expected: 它用每词元的平均对数概率配合边界来打分，消除了长度偏差也省去了参考模型，但同时也失去了锚点，因此需要单独监控分布漂移。
- **Level 4:** 当不同偏好对的偏好强度差异很大时，你会选用哪种变体？ Expected: 有界边界变体（IPO）；它让差距与偏好强度成正比，强偏好不会使损失饱和，弱偏好也不会无限放大。
- **Level 4:** 调小 beta 在这里有帮助吗？ Expected: 没有帮助；较小的 beta 允许策略在同等边界下偏离参考模型更远，反而会加剧退化。

## Wrong answers

- "边界在增长，说明训练有效，样本变差是解码问题。" 边界可以在优选和拒选回答概率同时下降时继续扩大；生成评估才是最终目标，而不是边界本身。
- "调高 beta 直到样本恢复正常。" 提高 beta 只能减缓漂移速度，无法改变优选项上的梯度方向；只有针对该项的惩罚才能改变方向。
- "多训练几个 epoch，优选概率自己会涨回来。" 损失里没有单独奖励提高优选概率的项，所以多训练几个 epoch 只会沿着同一错误方向越走越远。

## Taught in

[DPO 系列方法课程](../../../phases/18-ethics-safety-alignment/03-direct-preference-optimization-family/)指出了这一优选回答失效模式及修复变体，[DPO 综合实践课程](../../../phases/19-capstone-projects/40-dpo-from-scratch/)推导了推高优选、压低拒选的梯度方向。
