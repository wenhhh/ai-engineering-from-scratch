---
id: kl-penalty-purpose
title: RLHF 中 KL 惩罚项的保护作用
card: post-training
kind: concept
level: 2
roles: [applied-ai-engineer, ai-evaluation-reliability-engineer]
rounds: [ml-depth]
tags: [rlhf, kl-penalty, reward-hacking, ppo, alignment-tax]
minutes: 10
lessons: [phases/09-reinforcement-learning/09-reward-modeling-rlhf, phases/10-llms-from-scratch/07-rlhf, phases/18-ethics-safety-alignment/01-instruction-following-alignment-signal]
manuals: []
practice: [ppo-clip-loss]
cheatsheet: [rlhf-dpo, alignment-training]
related: [post-training/reward-model-pairwise]
updated: 2026-11-03
---

在 RLHF 的 PPO 阶段，目标函数会减去当前策略与冻结 SFT 模型副本之间的 KL 散度项。一位新同事问为什么流水线要为了这一项而在显存里多放一份模型副本。请解释它所防止的失效模式，以及如何调节它的系数。

## Short answer

奖励模型是在类似 SFT 输出的回答上训练出来的。如果没有这个惩罚项，PPO 会把策略推入奖励模型从未见过的分布区域，找出奖励打分极高但人类并不喜欢的文本。该惩罚项对偏离 SFT 分布的行为收取代价，因此它是一种正则化项，而非硬性约束。调节 beta 需要依据实测 KL：过低会导致奖励和 KL 同步飙升，过高则会使策略几乎原地不动。

## Full answer

### 目标函数

```text
maximize  E[ R(x, y) ]  -  beta * KL( policy(. | x) || reference(. | x) )
```

参考模型是冻结的 SFT 检查点。奖励模型对整条回答打分，KL 散度则对每条回答的所有词元求和，再从奖励中扣除。

### 没有 KL 项时会发生什么

奖励模型只是对人类偏好的有限拟合，存在诸多盲区。反复堆砌显得很有帮助的套话、空洞却故作正式的长篇大论、满屏项目符号列表，这些在真实流水线中都曾骗得高分。没有锚点约束时，策略会坍缩到少数几个高奖励模式上。InstructGPT 课程中的简化三阶段实验表明，当 beta 为 0 时，50 个更新步之内就会出现这种坍缩。

### 判读 KL 散度

每次更新都需追踪每条回答的平均 KL。奖励建模课程将按词元求和达到 5 到 10 奈特（nats）作为警戒线，说明策略已严重偏离 SFT 分布：要么 beta 过低，要么奖励劫持已经开始。

### 调节 beta

参考数值：奖励建模课程给出 0.01 到 0.05 的范围，RLHF 课程描述的流水线使用 0.02。常见技巧是采用带目标 KL 的自适应 beta。当观测到的 KL 超过目标值时，beta 翻倍；低于目标值的一半时，beta 减半。课程展示的库在开启自适应控制器时使用的目标值为 6.0。

### 第二个锚点

KL 散度保护的是语言风格与分布形态，但无法保护那些奖励模型从未考察过的基准测试能力。这种能力下滑被称为对齐税（alignment tax），解决办法是在 RL 目标中混入预训练语言建模梯度。

## Follow-ups

- **Level 2:** 为什么说这一项是正则化器而不是信赖域（trust region）？ Expected: 它只是加上了一个随距离增大的惩罚代价，并没有硬性阻止策略支付这个代价，因此足够高的奖励依然能换取大幅度的分布移动。
- **Level 2:** 在代码实现中，参考模型必须满足哪两个条件？ Expected: 它的权重绝对不接收梯度，且绝对不与策略模型共享参数；共享模块会悄悄让这个锚点失效。
- **Level 3:** 奖励在上升，KL 在上升，但人工评分却停滞不前。先调哪个旋钮？ Expected: 提高 beta 或提前停止训练；随后扩充奖励模型的训练数据，把策略利用到的盲区覆盖进去。
- **Level 3:** RLHF 之后模型在阅读理解基准上的分数下降了。这是 KL 项负责解决的问题吗？ Expected: 不是；那是所谓的对齐税，需要像 PPO-ptx 变体那样在目标函数中加入预训练对数似然项来缓解。

## Wrong answers

- "为了省显存可以去掉参考模型，把 PPO 裁剪范围收紧一点就行。" 裁剪只能限制单次更新的幅度，无法限制多轮累积的漂移，而后者正是 KL 项的作用。
- "为了保险起见把 beta 设得很高。" 过高的 beta 会把策略死死钉在 SFT 模型上，整个强化学习阶段算力白白浪费。
- "KL 是过滤有害文本的安全过滤器。" 它衡量的只是与 SFT 分布之间的距离，对内容本身一无所知；正因为参考模型本身安全可靠，这一距离约束才有用。

## Taught in

[奖励建模课程](../../../phases/09-reinforcement-learning/09-reward-modeling-rlhf/)阐明了 KL 作为防奖励劫持旋钮的作用，[RLHF 课程](../../../phases/10-llms-from-scratch/07-rlhf/)构建了带惩罚的目标函数，[对齐信号课程](../../../phases/18-ethics-safety-alignment/01-instruction-following-alignment-signal/)剖析了对齐税问题。
