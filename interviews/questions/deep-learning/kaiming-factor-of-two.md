---
id: kaiming-factor-of-two
title: Kaiming 初始化中的系数 2 从何而来
card: deep-learning
kind: concept
level: 2
roles: [applied-ai-engineer, inference-engineer, ai-data-engineer]
rounds: [ml-depth, screen]
tags: [weight-initialization, kaiming, xavier, variance]
minutes: 8
lessons: [phases/03-deep-learning-core/08-weight-initialization]
manuals: []
practice: []
cheatsheet: [deep-learning-training]
related: [deep-learning/zero-init-symmetry, deep-learning/residual-scaling-deep-transformer]
updated: 2026-11-03
---

Xavier 初始化将权重方差设为 2 除以输入维度与输出维度之和，Kaiming 初始化则将其设为 2 除以输入维度。两者都被称为保持方差的初始化。请解释各自保持的是什么，Kaiming 中的 2 从何而来，以及一个 50 层 ReLU 网络如果直接用普通标准正态分布初始化会发生什么。

## Short answer

一层的前激活方差等于输入维度乘以权重方差再乘以输入方差，因此权重方差取 1 除以输入维度即可在线性层中维持信号尺度不变。Xavier 在前向与反向传播之间折中了这一条件，得到 2 除以两个维度之和，适合在零附近近似线性的 sigmoid 与 tanh。ReLU 会把一半输入置零从而在每层将方差减半，因此 Kaiming 把权重方差翻倍到 2 除以输入维度来抵消这一损失。如果输入维度为 512 并采用标准正态初始化，每一层都会把方差放大 512 倍，信号在几层之内就会爆炸。

## Full answer

### 单层的方差传递

对于相互独立的权重与输入，前激活值 z 等于跨输入维度各项 w_i x_i 之和：

```text
Var(z) = fan_in * Var(w) * Var(x)
```

课程给出的两种失效情况由此一目了然。当 Var(w) 等于 1 且输入维度为 512 时，每层将方差乘以 512，经过 10 层后放大系数达到 512 的十次方，约为 1.2 乘以 10 的 27 次方。当 Var(w) 等于 0.001 时，每层的系数只有 0.512，经过 10 层后信号只剩下原来的 0.00013。我们的目标是让 Var(z) 等于 Var(x)。

### Xavier 初始化

Glorot 和 Bengio 希望信号在两个方向上都保持方差不变：前向传播看输入维度，反向传播看输出维度。折中后的解是 Var(w) 等于 2 除以输入维度与输出维度之和，既可以按该方差从正态分布采样，也可以从上下界为根号下 6 除以该和值的均匀分布采样。这适用于 sigmoid 和 tanh，因为在尺度良好的初始化下，它们的输入都落在零点附近的近似线性区域。

### Kaiming 初始化

ReLU 会把所有负的前激活值置为零。平均而言有一半单元处于关闭状态，因此传递到下一层的方差只有线性分析预测值的一半。He 等人将权重方差翻倍来抵消这一衰减：Var(w) 等于 2 除以输入维度。如果没有这个 2，信号每层都会缩小约 0.5 倍，经过 50 层就是 0.5 的 50 次方，大约只剩 8.8 乘以 10 的负 16 次方。GELU 和 Swish 同样适用这一规则。主流框架的线性层默认采用 Kaiming 均匀初始化，这也是浅层网络不加留意就能训练的原因。

### 验证方法

把随机输入送入尚未训练的网络，并记录每一层的平均激活幅值。课程实验打印了第 1、5、10、25 和 50 层的数据：标准正态分布会爆炸，标准差为 0.01 的正态分布会消失，而配合 sigmoid 的 Xavier 和配合 ReLU 的 Kaiming 到第 50 层仍能稳定保持在 1.0 附近。

## Follow-ups

- **Level 2:** 为什么零初始化虽然保持方差恒定却依然失败？ Expected: 每个神经元都计算相同的函数并收到相同的梯度，整层等效于只有一个神经元；需要随机权重来打破对称性。
- **Level 3:** GELU 应该搭配哪种初始化？ Expected: 和 ReLU 一样，使用 Kaiming 初始化。
- **Level 3:** 如何在不训练的情况下验证初始化是否合适？ Expected: 将随机数据送入网络并记录每层的平均激活幅值，它在所有深度都应落在诸如 0.5 到 2.0 这样的合理区间内。
- **Level 4:** 为什么残差网络在 Kaiming 之外还需要额外的缩放？ Expected: 每次残差相加都会累加方差，使主干信号随层数增长；GPT-2 方案会把残差分支的输出权重再乘以 1 除以根号 2N。

## Wrong answers

- "只要是随机且数值小，尺度并不重要。" 太小会梯度与信号消失，太大会爆炸；课程展示了这两种结果，在 50 层深度下有效窗口非常窄。
- "Xavier 对 ReLU 也同样好用，差别微乎其微。" Xavier 把 ReLU 所需的方差低估了 2 倍，经过 50 层后信号会衰减到约 8.8 乘以 10 的负 16 次方。
- "Kaiming 里的 2 代表前向和反向两个方向。" 这个 2 是为了补偿 ReLU 将一半激活值置零的影响；平衡前后向的 2 来自 Xavier。

## Taught in

[权重初始化课程](../../../phases/03-deep-learning-core/08-weight-initialization/)推导了这两种公式，并运行了 50 层网络验证实验。
