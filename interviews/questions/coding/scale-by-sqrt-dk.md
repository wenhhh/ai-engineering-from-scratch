---
id: scale-by-sqrt-dk
title: 点积注意力中的缩放因子
card: coding
kind: code-reading
level: 1
roles: [applied-ai-engineer, inference-engineer, ai-data-engineer]
rounds: [coding, screen, ml-depth]
tags: [attention, scaling, softmax-saturation]
minutes: 6
lessons: [phases/07-transformers-deep-dive/02-self-attention-from-scratch]
manuals: []
practice: [scaled-dot-product-attention]
cheatsheet: [transformers-attention]
related: [coding/softmax-shift-max, coding/causal-mask-off-by-one]
updated: 2026-11-03
---

下面是一位面试候选人在居家编程作业中提交的缩放点积注意力函数代码：

```python
def attention(Q, K, V):
    scores = Q @ K.T / Q.shape[-1]
    return softmax(scores) @ V
```

形状测试全都通过，而注意力权重测试却失败了。请找出其中的缺陷，并说明正确的缩放因子能防止什么问题。

## Short answer

分数除以的是键的维度本身，而不是它的平方根。随机向量的点积方差会随维度增长，若不除以平方根，softmax 的输入要么过大而饱和并杀死梯度，要么过小而使每一行趋于均匀分布。正确写法是除以键向量最后一维大小的平方根。

## Full answer

### 修复方法

```python
def attention(Q, K, V):
    d_k = Q.shape[-1]
    scores = Q @ K.T / np.sqrt(d_k)
    return softmax(scores) @ V
```

### 为什么除以平方根

当查询向量和键向量的各个分量具有单位方差时，它们点积的方差恰好等于向量维度。因此点积的典型量级是维度的平方根。除以该平方根可以把分数拉回单位尺度，使 softmax 处于梯度清晰有效的区间。如果直接除以维度本身，就会过度缩小分数，使每一行的权重接近均匀分布，最终输出几乎退化成与查询无关的所有值向量的平均值。

### 与此缺陷相邻的两个常见问题

- 完全不做缩放：当单头维度为 64 时，原始点积分数就会达到数十，导致 softmax 饱和成近似独热的行。
- 对批处理张量使用 `K.T`：`.T` 会反转所有维度轴，于是形状为批次、词元、特征的张量会被转置成特征、词元、批次。当各轴长度不同时矩阵乘法会直接报错，而长度恰好相同时则会在不报错的情况下把不同批次混在一起。正确的做法是只交换最后两个轴。

### 练习如何检验它

练习任务不仅检查输出形状，还会直接比对注意力权重。错误的缩放比例会改变每一个权重值，因此对照参考权重矩阵就能立刻捕获这一缺陷。

## Follow-ups

- **Level 1:** 对于单个序列，注意力分数矩阵的形状是什么？ Expected: 词元数乘词元数，每个查询占一行，对应所有键。
- **Level 2:** 为什么缩放因子写错了，形状测试却能通过？ Expected: 标量缩放不会改变张量形状，只会改变其中的数值。
- **Level 2:** 对于带批次维度的输入，应当如何转置键张量？ Expected: 只交换最后两个轴，例如使用 `swapaxes(-1, -2)`。

## Wrong answers

- "随便用什么常数都行，模型在训练时会自己适应。" 可学习投影在训练中确实能部分补偿，但练习对照的是固定参考实现，而且在已训练模型上用错因子会改变每个注意力头的行为。
- "应当除以序列长度。" 数值膨胀来自特征维度，而不是词元数量。
- "缩放只是为了防止数值溢出。" 数值溢出由 softmax 内部减去最大值来处理；缩放的作用是让 softmax 远离饱和区和平坦区。

## Taught in

[自注意力课程](../../../phases/07-transformers-deep-dive/02-self-attention-from-scratch/)推导了平方根缩放因子，而[注意力练习](../../../practice/scaled-dot-product-attention/)则对照参考实现检验注意力权重。
