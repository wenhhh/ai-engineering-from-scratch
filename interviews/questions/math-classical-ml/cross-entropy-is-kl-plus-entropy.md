---
id: cross-entropy-is-kl-plus-entropy
title: 为什么最小化交叉熵同时也在最小化 KL 散度
card: math-classical-ml
kind: concept
level: 2
roles: [applied-ai-engineer, ai-evaluation-reliability-engineer, ai-data-engineer]
rounds: [ml-depth, screen]
tags: [information-theory, cross-entropy, kl-divergence, entropy]
minutes: 8
lessons: [phases/01-math-foundations/09-information-theory]
manuals: []
practice: [softmax-cross-entropy]
cheatsheet: [information-numerics]
related: [math-classical-ml/perplexity-from-cross-entropy, math-classical-ml/softmax-inf-at-large-logits]
updated: 2026-11-03
---

你的分类器使用交叉熵损失进行训练。审阅者问为什么不直接用标签与预测分布之间的 KL 散度作为训练目标。请解释这两个量之间的关系，以及换成 KL 散度后训练会发生什么变化（如果有的话）。

## Short answer

分布 P 与 Q 的交叉熵等于 P 的信息熵加上从 P 到 Q 的 KL 散度。训练标签固定了 P，因此 P 的熵在训练过程中是一个常数，使得两个优化目标对模型参数的梯度完全相同。当使用独热（One-hot）标签时，P 的熵为零，两个数值甚至完全相等，都等于真实类别预测概率的负对数。

## Full answer

### 三个核心信息论指标

```text
H(P)     = - sum_x p(x) log p(x)             entropy of the true distribution
H(P, Q)  = - sum_x p(x) log q(x)             cross-entropy, P true, Q predicted
KL(P||Q) =   sum_x p(x) log (p(x) / q(x))    = H(P, Q) - H(P)
```

熵衡量的是分布 P 在其自身最优编码下的平均惊奇度。交叉熵是用预测分布 Q 的编码去编码来自真实分布 P 的事件时的平均惊奇度。KL 散度则是多出来的那部分惊奇度，即用 Q 替代 P 编码所浪费的比特数。

### 为什么优化器分辨不出两者的区别

模型只能控制预测分布 Q。标签决定了真实分布 P，因此对于每个样本而言 H(P) 都是常数。常数的梯度为零，所以 H(P, Q) 与 KL(P||Q) 对模型参数的梯度完全一致。当采用独热标签时，求和式中只有真实类别那一项非零，H(P) 等于 0，损失就简化为真实类别预测概率的负对数。

### 什么时候两者的数值会不同

当目标分布本身具有正熵时，两个数值会出现差值。例如标签平滑会把硬标签变成软分布，知识蒸馏中教师模型的 softmax 输出也天生是软分布。此时交叉熵无法降到 H(P) 以下，而 KL 散度在完全匹配时能降到 0。但梯度依然完全一致，因此两者的选择只影响你记录到日志里的数字，而不影响最终训出来的模型。

### 需要补充说明的两个事实

- KL 散度不具有对称性。KL(P||Q) 与 KL(Q||P) 分别用不同的分布去加权对数比，因此它不是严格意义上的距离度量。
- 交叉熵对 logits 的梯度恰好等于预测概率减去目标值。这一极其简洁的形式正是它常与 softmax 配对使用的原因。

## Follow-ups

- **Level 2:** 为什么 KL 散度不能被称为距离？ Expected: 因为它不对称；两个方向分别用不同的分布去加权对数比值。
- **Level 3:** 启用标签平滑后，训练损失永远降不到零，为什么？ Expected: 软标签本身拥有正的熵，而交叉熵下界就是目标分布的熵；若改记 KL 散度则在完美匹配时会降到零。
- **Level 3:** 将交叉熵损失对每个 logit 求导会得到什么形式？ Expected: 对每个类别而言，梯度都等于预测概率减去目标标签值。
- **Level 4:** 在知识蒸馏中，目标分布是教师模型的 softmax 输出，日志里记哪一个数值更好？ Expected: 记录 KL 散度，因为教师分布本身的熵是每个样本上的固定偏移量，会掩盖学生模型究竟贴近了多少；不过两者的梯度完全一样。

## Wrong answers

- "这是两个不同的优化目标，会训出不同的模型。" 两者只差一个标签分布的熵，而该项不依赖模型参数，因此梯度完全相同。
- "交叉熵是两个分布之间的距离。" 它既不对称，在两个分布完全一致时也不为零，此时它等于 P 的信息熵。
- "KL 散度数值更小，所以是更好的损失函数。" KL 散度只是交叉熵减去一个常数，优化器看到的梯度斜率没有任何区别。

## Taught in

[信息论课](../../../phases/01-math-foundations/09-information-theory/)从零推导了熵、交叉熵与 KL 散度，并展示了分类损失的三种等价视角。
