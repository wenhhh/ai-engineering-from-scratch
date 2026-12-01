---
id: dpo-implicit-reward
title: DPO 中的奖励模型去哪了
card: post-training
kind: concept
level: 2
roles: [applied-ai-engineer, ai-evaluation-reliability-engineer]
rounds: [ml-depth]
tags: [dpo, implicit-reward, preference-tuning, beta]
minutes: 12
lessons: [phases/10-llms-from-scratch/08-dpo, phases/19-capstone-projects/40-dpo-from-scratch, phases/18-ethics-safety-alignment/03-direct-preference-optimization-family]
manuals: []
practice: [dpo-loss]
cheatsheet: [rlhf-dpo, alignment-training]
related: [post-training/kl-penalty-purpose]
updated: 2026-11-03
---

DPO 常被描述为“没有奖励模型的 RLHF”。请带我梳理奖励究竟去哪了。从带有 KL 惩罚项的 RLHF 目标出发，一步步推导出你最终会实现的损失函数。

## Short answer

带有惩罚项的目标函数存在闭式最优解：最优策略等于参考策略乘以奖励除以 beta 的指数，并按提示词做归一化。反解该式后，奖励就等于 beta 乘以策略与参考模型的对数比，再加上一个仅依赖提示词的项。将该奖励代入 Bradley-Terry 偏好概率模型后，仅依赖提示词的项因两个回答共享同一提示词而相互抵消。最终剩下的便是一个仅含策略自身对数概率的损失函数：对 beta 乘以两个对数比之差取 sigmoid 后的负对数。

## Full answer

### 四行推导过程

```text
optimum:  pi*(y|x) = pi_ref(y|x) * exp( r(x,y) / beta ) / Z(x)
invert:   r(x,y) = beta * log( pi*(y|x) / pi_ref(y|x) ) + beta * log Z(x)
BT:       P(y_w > y_l | x) = sigmoid( r(x,y_w) - r(x,y_l) )
loss:     -log sigmoid( beta * [ log pi(y_w|x)/pi_ref(y_w|x) - log pi(y_l|x)/pi_ref(y_l|x) ] )
```

log Z 项仅取决于提示词本身，因此对优选回答和拒选回答完全相同，做差时直接消去。

### 每对样本需要计算什么

计算四个序列对数概率：策略模型和参考模型分别在优选回答上的对数概率，以及两者分别在拒选回答上的对数概率。每个值都是仅对回答部分词元求得的下一词元对数概率之和，提示词位置需被掩蔽。参考模型在前向传播时不计算梯度。

### 隐式奖励

`beta * (log pi(y|x) - log pi_ref(y|x))` 就是 DPO 赋予某条回答的隐式奖励。训练时应记录优选与拒选隐式奖励之间的边界，正常情况下它应随训练增长。优选回答对数概率上的梯度为 `-beta * (1 - sigmoid(z))`，对任意 z 均严格为负，因此训练会推高优选回答、压低拒选回答。

### KL 约束去哪了

损失函数中不再显式出现 KL 项。约束是结构性的：当策略大幅偏离参考模型时，对数比变大，sigmoid 趋于饱和，梯度随之衰减。beta 决定了策略可以偏离多远。DPO 课程给出的参考范围是 0.1 到 0.5，常用甜点区间为 0.1 到 0.3。过小的 beta 允许大幅偏移并容易产生退化输出；接近 1.0 的取值则把策略牢牢钉在参考模型附近。

### 节省了什么资源

显存中只需存放两个模型而非三到四个，训练过程也简化为单个监督学习循环而非 PPO。对于 70B 模型，每份模型副本在 FP16 下占用 140GB，因此省去无需加载的奖励模型能带来巨大的资源节约。

## Follow-ups

- **Level 2:** 为什么策略模型必须从参考模型的副本开始初始化？ Expected: 推导过程将最优策略视为参考策略加上学到的偏移量，从副本出发能使每条回答的初始隐式奖励恰好为零。
- **Level 2:** 正的对数概率比意味着什么？ Expected: 意味着当前策略赋予该回答的概率高于参考模型。
- **Level 3:** 为什么该推导要求两个回答共享同一个提示词？ Expected: 配分函数项仅依赖于提示词；若提示词不同则无法消去，两者的隐式奖励也就无法直接比较。
- **Level 4:** 推导中的哪些假设在实践中会失效？ Expected: 最优解可达、偏好对处于参考模型的分布内，以及参考模型是可靠锚点；后续同系列方法分别针对其中某一条失效做了修补。

## Wrong answers

- "DPO 的重点就是没有参考模型。" 它去掉的是奖励模型和 PPO；冻结的参考模型仍然留在损失函数里，去掉参考模型的是后续的变体方法。
- "DPO 直接最大化优选回答的概率。" 它最大化的是两个对数比之间的差值；只要拒选回答下降得更快，优选回答的绝对概率完全可能下降。
- "Beta 就是学习率。" Beta 用于缩放隐式奖励并控制策略相对参考模型的偏离幅度；优化器步长是另一个独立超参数。

## Taught in

[DPO 课程](../../../phases/10-llms-from-scratch/08-dpo/)推导了损失函数并做了 beta 扫描实验，[DPO 综合实践课程](../../../phases/19-capstone-projects/40-dpo-from-scratch/)验证了梯度符号与参考模型不变性，[DPO 系列方法课程](../../../phases/18-ethics-safety-alignment/03-direct-preference-optimization-family/)梳理了各项前置假设。
