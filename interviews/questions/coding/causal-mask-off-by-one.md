---
id: causal-mask-off-by-one
title: 屏蔽掉词元自身的因果掩码
card: coding
kind: code-reading
level: 2
roles: [applied-ai-engineer, inference-engineer, ai-data-engineer]
rounds: [coding, debugging]
tags: [attention, causal-mask, decoder]
minutes: 8
lessons: [phases/07-transformers-deep-dive/02-self-attention-from-scratch]
manuals: []
practice: [scaled-dot-product-attention]
cheatsheet: [transformers-attention]
related: [coding/scale-by-sqrt-dk, coding/loss-shift-flatten]
updated: 2026-11-03
---

某个解码器的注意力机制在每个序列的第一行都返回了零向量。其掩码代码如下：

```python
def causal_mask(T):
    return np.triu(np.ones((T, T), dtype=bool), k=0)

weights = softmax(scores)
weights[mask] = 0
out = weights @ V
```

其中有两处错误。请找出这两处错误，并说明每一处分别会对输出造成什么影响。

## Short answer

掩码使用了零对角线偏移，导致每个词元都屏蔽了自己，第一个词元没有任何可选的键，从而留下全零的一行。此外，掩码是在 softmax 之后才应用的，使得每一行的权重之和不再等于一。构造掩码时应将偏移设为正一，并在执行 softmax 之前将被屏蔽位置的分数设为极小的负数。

## Full answer

### 缺陷一：对角线偏移

因果掩码应当允许位置 `i` 看到位置零到 `i`（包含自身）。使用 `k=0` 调用 `np.triu` 会把主对角线也放进被屏蔽的集合中。对于第一个查询位置，所有键都被屏蔽了，因此这段代码会把权重矩阵的第一整行清零，导致第一个输出向量全为零。如果只把掩码挪到 softmax 之前并填入负无穷，那一行在没有任何可选项时做归一化就会产生 NaN。正确做法是使用 `k=1`，让主对角线保持可见。

### 缺陷二：在 softmax 之后掩码

在归一化之后把部分权重置零，会使每一行的权重和小于一，少掉的恰好是未来位置原本分到的概率质量。输出向量因此整体收缩，模型也会在不断变化的尺度下训练。掩码必须作用于 softmax 之前的分数矩阵：把被屏蔽位置设为极小的负数，使它们的指数趋近于零，从而让其余位置正确地重新归一化。

### 修正后的代码

```python
def causal_mask(T):
    return np.triu(np.ones((T, T), dtype=bool), k=1)

scores = np.where(mask, -1e9, scores)
weights = softmax(scores)
out = weights @ V
```

### 为什么两处缺陷都能通过形状测试

这两个缺陷都不会改变张量形状。只有直接检查权重数值，或者校验第一行输出是否非零，才能把它们暴露出来。对应练习测试会对照参考实现检查因果权重，并且明确覆盖第一行。

## Follow-ups

- **Level 2:** 为什么要用极小的负数，而不用负无穷？ Expected: 大多数框架支持负无穷，但如果某一行全部被屏蔽就会算出 NaN，而有限的负数可以保证算术运算始终有定义。
- **Level 2:** 因果掩码如何与批次维度交互？ Expected: 掩码的形状是词元数乘以词元数，会自动跨批次和注意力头维度广播，每个序列长度只需构造一次。
- **Level 3:** 同一个模型先做预填充，再逐词元解码，掩码会变化吗？ Expected: 在解码阶段，单个查询词元可以看到此前缓存的所有键，因此这一步无需因果掩码；因为那些键在生成时已经受过因果约束。
- **Level 3:** 当填充掩码和因果掩码必须同时生效时，该如何组合它们？ Expected: 在屏蔽注意力分数之前，用逻辑或合并两个布尔掩码，从而确保被填充的键对所有查询都不可见。

## Wrong answers

- "先把被屏蔽的权重置零，再对每一行重新归一化。" 这在数值上可行但会多做一遍工作；在 softmax 之前掩码分数能免费完成归一化。
- "第一个词元本来就不应该关注任何内容。" 第一个词元必须关注自身；全零行构不成合法的概率分布。
- "用下三角全一矩阵作为掩码。" 全一矩阵标出的是允许访问的位置，用作屏蔽矩阵前必须先取反。

## Taught in

[自注意力课程](../../../phases/07-transformers-deep-dive/02-self-attention-from-scratch/)把构建该掩码设为第一项练习，而[注意力练习](../../../practice/scaled-dot-product-attention/)则专门测试掩码权重的第一行。
