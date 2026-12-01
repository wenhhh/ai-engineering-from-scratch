---
id: softmax-shift-max
title: 为什么 softmax 要先减去每行的最大值
card: coding
kind: code-reading
level: 1
roles: [applied-ai-engineer, inference-engineer, ai-data-engineer, ai-evaluation-reliability-engineer]
rounds: [coding, screen]
tags: [softmax, numerical-stability, numpy]
minutes: 6
lessons: [phases/07-transformers-deep-dive/02-self-attention-from-scratch]
manuals: []
practice: [softmax-cross-entropy]
cheatsheet: [transformers-attention]
related: [coding/loss-shift-flatten, coding/scale-by-sqrt-dk]
updated: 2026-11-03
---

一位候选人为批次 logits 编写了如下 softmax 函数，小输入测试都能通过，但在真实的注意力行上却返回 NaN：

```python
def softmax(x):
    e = np.exp(x)
    return e / e.sum(axis=-1, keepdims=True)
```

这里哪里错了，如何修复，以及为什么修复后不会改变输出结果？

## Short answer

较大的 logit 会导致指数运算溢出成无穷大，而无穷大除以无穷大就会得到 NaN。应当在取指数之前先减去每一行的最大值。给同一行中的每个元素减去相同常数不会改变 softmax 的结果，因为这个常数因子会在分子和分母之间相互约去。

## Full answer

### 失效原因

注意力分数和语言模型 logits 经常会达到数十甚至数百。这么大的数值求指数后超出了浮点数的表示上限，整行会变成无穷大，随后相除就得到 NaN。小数值的单元测试永远不会触发这一情况。

### 修复方法

```python
def softmax(x):
    shifted = x - np.max(x, axis=-1, keepdims=True)
    e = np.exp(shifted)
    return e / e.sum(axis=-1, keepdims=True)
```

平移之后，每一行的最大元素都变成零，最大的指数值为一，再也不会发生上溢。远低于最大值的元素会下溢为零，这正是正确的数学极限。

### 为什么结果完全相同

softmax 对某一行的每个元素求指数，再除以该行所有指数之和。从每个元素中减去同一个常数，等价于把分子和分母中的每一个指数都乘以同一个正因子，而这个因子会在比值中完全抵消。平移必须按行（即沿最后一个维度）单独进行。在整个批次上取单一全局最大值虽然数学上依然等价，却会让某个高分行的极值把其他所有行都压到下溢。

### 另外两个容易踩坑的细节

- 必须保留 `keepdims=True` 以维持维度，使减法沿行广播而不是沿批次广播。
- 如果调用方后面还需要使用原始 logits，切勿原地减去最大值。

## Follow-ups

- **Level 1:** 在注意力机制的哪个位置会出现同样的平移操作？ Expected: 在对缩放后的分数计算 softmax 时，正因如此自注意力课程才会先实现带平移的 softmax。
- **Level 2:** 为什么在整个批次上取全局最大值是个缺陷？ Expected: 某一行中只要出现一个极大的 logit，就会把其他所有行拉到远低于零的区间，使那些行全部下溢为零并触发除以零错误。
- **Level 2:** 对应练习还要求实现平均交叉熵的梯度，它的表达式是什么？ Expected: 等于 softmax 概率减去独热（one-hot）目标向量，再除以批次大小。

## Wrong answers

- "把 logits 裁剪到安全数值范围内。" 裁剪会直接改变概率分布，而平移最大值不会。
- "改用 float64 问题就消失了。" 那只是推高了溢出阈值，在长序列或极端注意力分数下依然会溢出。
- "改用减去均值而不是最大值。" 均值无法约束最大元素上界，行内元素仍然可能上溢。

## Taught in

[自注意力课程](../../../phases/07-transformers-deep-dive/02-self-attention-from-scratch/)把实现平移后的 softmax 作为第一步，而[归一化指数函数与交叉熵练习](../../../practice/softmax-cross-entropy/)则用大数值 logits 对其进行校验。
