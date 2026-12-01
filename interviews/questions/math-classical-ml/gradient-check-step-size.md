---
id: gradient-check-step-size
title: 梯度检验因为步长不当而误报失败
card: math-classical-ml
kind: debug
level: 3
roles: [applied-ai-engineer, inference-engineer, ai-evaluation-reliability-engineer]
rounds: [debugging, ml-depth]
tags: [gradient-checking, finite-differences, numerical-stability, autodiff]
minutes: 12
lessons: [phases/01-math-foundations/13-numerical-stability, phases/01-math-foundations/05-chain-rule-and-autodiff]
manuals: []
practice: [mlp-backprop]
cheatsheet: [information-numerics]
related: [math-classical-ml/grad-accumulate-plus-equals, math-classical-ml/variance-of-large-numbers]
updated: 2026-11-03
---

你为一个从零实现的网络添加了一个新层，并运行梯度检验。其中一个权重的解析梯度与数值梯度之间的相对误差大约为 1e-3。同事认为反向传播有缺陷。在认同之前，你如何判断问题出在反向传播上，还是出在梯度检验本身？

## Short answer

1e-3 左右的相对误差正处于警戒区间，因此首先要确保检验本身是可信的。改用双侧中心差分公式，将步长设在 1e-5 到 1e-7 之间，在 float64 精度下运行检验，并使用两者绝对值的最大值作为相对误差的分母。如果满足这些条件后误差仍停留在 1e-3 左右甚至变大，说明反向传播确实有错；如果误差降到 1e-5 以下，则是检验脚本自身有问题。

## Full answer

### 梯度检验到底在算什么

单个权重的数值梯度采用中心差分公式计算：用权重加 h 处的损失减去权重减 h 处的损失，再除以 2h。它的截断误差随 h 的平方缩小，而单侧差分只随 h 线性缩小。相对误差则将它与解析梯度对比：

```text
rel_error = |analytical - numerical| / max(|analytical|, |numerical|, 1e-8)
```

课程给出的判定阈值是：低于 1e-7 表示高度吻合，低于 1e-5 可以接受，高于 1e-3 说明存在缺陷，而高于 1 说明梯度完全错误。

### 梯度检验会误导你的五种情形

1. **步长过大。** 此时差分衡量的是割线斜率，而不是切线斜率。应缩小 h。
2. **步长过小。** 两端损失几乎相等，相减时会触发灾难性抵消（Catastrophic cancellation）：真实差值低于浮点舍入噪声，噪声反客为主成为高位有效数字。在 float32 下这会很快发生，因此检验必须跑在 float64 上并把 h 控制在 1e-5 到 1e-7 之间。
3. **测试点恰好落在折点上。** ReLU 或 max 在零点不可导，跨过折点的步长会同时测到两边不同的斜率。应选择远离折点的测试点，或选用明确处于激活区域的输入。
4. **存在随机组件。** 如果两次损失计算之间出现了不同的 Dropout 掩码或数据顺序变化，损失差异就不只是由 h 引起的。应固定随机种子并在评估模式下运行。
5. **分母选错了。** 仅用解析梯度作分母时，一旦解析梯度接近零，比值就会爆炸。必须使用两者绝对值的最大值并加上保底小量。

### 确认检验可靠后再排查反向传播

当可信的检验依然稳定报出 1e-3 时，就确实是实现缺陷。逐个参数组排查以定位到具体层，并将每个算子的局部导数与数学公式对照。自动微分课中的引擎在每添加一个新算子时都会立刻用有限差分校验它，这正是预防此类问题的最佳习惯。

## Follow-ups

- **Level 3:** 为什么双侧差分公式比单侧差分更好？ Expected: 双侧差分的截断误差按 h 的平方衰减而不是按 h 线性衰减，因此适中的 h 就能在不引发灾难性抵消的前提下给出精确估计。
- **Level 3:** 为什么不在正式训练的每一步都运行梯度检验？ Expected: 因为每个参数都需要两次前向传播，计算开销实在太慢；它只属于单元测试和调试环节。
- **Level 4:** 同一层里大部分权重误差极小，只有少数几个权重误差很大，这说明了什么？ Expected: 该层的反向传播整体正确，但某一条特定路径出了问题，比如共享输入的梯度贡献被覆盖而不是累加，或者那几个权重恰好落在激活函数的折点上。
- **Level 4:** 如何对带有随机掩码的层做梯度检验？ Expected: 固定随机种子使两次损失评估使用完全相同的掩码，或者干脆在关闭随机掩码的评估模式下运行检验。

## Wrong answers

- "为了让导数最精确，h 越小越好。" 一旦低于浮点舍入尺度，减法就会完全抵消并只剩噪声；在 float64 下 h 也有下限，大约在 1e-7 左右。
- "1e-3 的相对误差已经够接近了，直接上线吧。" 课程明确把 1e-3 划在缺陷边界上；稳定的 1e-3 误差意味着梯度公式有误，会拖慢甚至破坏训练。
- "直接看绝对差值，别用相对误差。" 大梯度和极小梯度需要的容差尺度完全不同，带保底分母的相对误差才能同时兼顾两者。

## Taught in

[数值稳定性课](../../../phases/01-math-foundations/13-numerical-stability/)给出了中心差分公式、相对误差及判定阈值，[链式法则与自动微分课](../../../phases/01-math-foundations/05-chain-rule-and-autodiff/)将这套检验直接内建进了引擎中。
