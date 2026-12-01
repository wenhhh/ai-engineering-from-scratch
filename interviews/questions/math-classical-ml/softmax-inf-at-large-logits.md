---
id: softmax-inf-at-large-logits
title: 真实批次上返回 inf 的交叉熵损失
card: math-classical-ml
kind: debug
level: 2
roles: [applied-ai-engineer, inference-engineer, ai-evaluation-reliability-engineer]
rounds: [debugging, ml-depth]
tags: [numerical-stability, softmax, log-sum-exp, overflow]
minutes: 8
lessons: [phases/01-math-foundations/13-numerical-stability, phases/01-math-foundations/06-probability-and-distributions]
manuals: []
practice: [softmax-cross-entropy]
cheatsheet: [information-numerics]
related: [math-classical-ml/log-probs-instead-of-products, math-classical-ml/variance-of-large-numbers]
updated: 2026-11-03
---

一个从零实现的交叉熵损失在小 logits 的单元测试中全部通过，但在真实批次上却返回了 inf。你打印出该批次，发现其中一个 logit 向量为 [100, 101, 102]。请分析导致错误的原因与修复方法，并说明为什么该修复方法不是近似值。

## Short answer

100 的指数约等于 2.69 乘以 10 的 43 次方，远超 float32 的最大值（约 3.4 乘以 10 的 38 次方），因此 softmax 分母中的每一项都发生上溢，最终比值变成 inf 或 nan。在取指数之前先从每个 logit 中减去该向量的最大 logit 即可。在精确算术下，得到的概率分布与原式完全一致，而平移后最大指数项变成了 exp(0) 即 1。

## Full answer

### inf 从何而来

softmax 将单个 logit 的指数除以所有 logits 的指数之和。exp 函数是机器学习代码中发生上溢的主要源头：exp(88.7) 就已逼近 float32 上限，而 exp(89.0) 已经直接成为 inf。对于题中向量，每一项都发生上溢，于是总和为 inf，比值为 nan，再取对数就得到 nan 或 inf。

### 平移恒等变换

设 c 为最大的 logit。将分子和分母同时乘以 exp(-c)：

```text
softmax(x_i) = exp(x_i - c) / sum_j exp(x_j - c)
```

因子 exp(c) 在分子分母中完全约掉，因此它是同一个数学函数。平移之后，最大的指数变为 exp(0) = 1，不可能再发生上溢；又因为求和项中至少有一项等于 1，总和必定不小于 1，所以总和的对数也绝不可能跌成负无穷。对于题中的 [100, 101, 102]，平移后的 logits 为 -2、-1 和 0，指数分别为 0.135、0.368 和 1.000，最终概率为 0.090、0.245 和 0.665。

### 直接计算对数概率

不要先算出概率再取对数，而应当直接从 logits 算出对数概率：

```text
log_softmax(x_i) = (x_i - c) - log(sum_j exp(x_j - c))
loss = -log_softmax(x_true)
```

这就是 log-sum-exp 技巧。框架中直接接收 logits 的交叉熵损失函数正是出于同样原因将这两步融合在了一起。同一个技巧还能一并解决所有 logits 都是很大负数的情况：若不平移，所有 exp 都会下溢为 0，随后对求和取对数就会得到负无穷。

## Follow-ups

- **Level 2:** 为什么减去最大值后得到的概率完全不变？ Expected: 因为公因子 exp(c) 同时出现在分子和分母中，彼此精确约消。
- **Level 2:** 当所有 logit 都是很大的负数时会发生什么问题？ Expected: 每一项指数都会下溢成 0，导致总和的对数变成负无穷；同样的平移能够解决它，因为最大那一项会变成 exp(0) = 1。
- **Level 3:** 为什么用 log-softmax 来算损失，而不是先算 softmax 再取 log？ Expected: 若某个概率在 softmax 中下溢成了 0，再取对数就会得到负无穷；而 log-softmax 直接减去 log-sum-exp，从不显式生成那个极小的概率值。
- **Level 3:** 为什么框架里的损失函数大多直接接收 logits 而不是概率？ Expected: 因为它把 log-softmax 和负对数似然融合成了一个数值稳定的步骤，防止调用方在传入过程中就发生上溢或下溢。

## Wrong answers

- "把所有超过 80 的 logit 截断到 80 就行了。" 截断会改变任何越界 logit 对应的概率分布；而平移能在不对 logits 设上限的情况下给出完全精确的相同概率。
- "换用 float64。" 更宽的指数位只是把上溢阈值稍微往后挪了一点；logits 在训练中会持续增长，终究还是会越过上限。
- "在 log 里面加上一个极小的 epsilon。" inf 是在算 log 之前的指数阶段就已经产生的；加 epsilon 对无穷大分母毫无作用。

## Taught in

[数值稳定性课](../../../phases/01-math-foundations/13-numerical-stability/)推导了 log-sum-exp 技巧，[概率与分布课](../../../phases/01-math-foundations/06-probability-and-distributions/)实现了数值稳定的 softmax 与 log-softmax。
