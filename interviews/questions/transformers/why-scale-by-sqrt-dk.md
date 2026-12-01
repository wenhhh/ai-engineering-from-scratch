---
id: why-scale-by-sqrt-dk
title: 为什么注意力分数在 softmax 前要做除法缩放？
card: transformers
kind: concept
level: 1
roles: [inference-engineer, applied-ai-engineer, ai-data-engineer]
rounds: [screen, ml-depth]
tags: [attention, softmax, scaling, gradients]
minutes: 6
lessons: [phases/07-transformers-deep-dive/02-self-attention-from-scratch, phases/07-transformers-deep-dive/03-multi-head-attention, phases/19-capstone-projects/33-multihead-self-attention]
manuals: []
practice: [scaled-dot-product-attention]
cheatsheet: [transformers-attention]
related: []
updated: 2026-11-03
---

注意力公式里的原始分数在送入 softmax 之前会先做一次除法。一位新来的工程师觉得这只是历史习惯，把它删掉想省一次乘法。训练会发生什么变化？你如何在十分钟内演示这个现象？

## Short answer

两个向量的点积规模会随着向量长度增长，因此不除的话，注意力分数就会随着键维度一起变大。过大的分数会把 softmax 推进极度饱和区，让某一个键拿走几乎全部权重而其余所有键的梯度趋近于零，于是训练陷入停滞。除以 `sqrt(d_k)` 可以让分数方差在任意单头尺寸下保持大致恒定。只需在 `d_k = 64` 时生成随机 Q 和 K，分别打印做除法和不做除法时的分数范围及 softmax 权重即可当场演示。

## Full answer

### 分数的量级

一个分数是 `d_k` 个乘积之和。当 Q 和 K 的各个分量具有单位方差时，该求和结果的方差就是 `d_k`，因此典型分数的绝对值大约落在 `sqrt(d_k)` 量级。当 `d_k = 64` 时，原始分数会分布在几十的量级上。对几十量级的分数做 softmax，几乎全部概率质量都会压到最大值那一项上。

### 为什么模型会停止学习

当某个权重接近一而其他权重都接近零时，softmax 对各个分数的梯度会变得极其微小。注意力层此时退化成近似硬查找，损失曲线原地横盘，而且没有任何报错。课程把这种状态形容为某一项拿走了几乎全部质量而其余项小到几乎消失。

### 修复方案及其适用范围

在 softmax 之前先把分数除以 `sqrt(d_k)`：

```text
weights = softmax(Q @ K.T / sqrt(d_k))
output  = weights @ V
```

在多头注意力中，根号里的维度是单头宽度 `d_head = d_model / n_heads`，而不是整个模型宽度。生产模型几乎都把 `d_head` 设在 64 或 128。缩放能在任何宽度下维持分数方差恒定。课程经验法则建议单头保持在 32 及以上，因为更窄的头感知维度过少；同时保持在 256 以下，因为过宽的头会失去多个小专家协同分工的好处。

### 十分钟快速演示

1. 在 `d_k = 64` 下从标准正态分布采样 Q 和 K。
2. 分别打印除以和不除以缩放因子时的 `(Q @ K.T).max()`。
3. 打印同一行里的最大 softmax 权重，不做除法时它会紧贴着一。

## Follow-ups

- **Level 1:** 对于长度为 n 的词元序列，分数矩阵的形状是什么？ Expected: `(n, n)`，每个查询占一行，每个键占一列。
- **Level 2:** 为什么漏掉这个除法会导致静默失败而不是直接抛异常？ Expected: softmax 陷入饱和后梯度变得微乎其微，损失直接停滞不前却不会触发任何运行时报错。
- **Level 2:** 这个除法会改变注意力层所能表达的函数集合吗？ Expected: 不会，投影矩阵本就可以吸收常数因子；它改变的是初始化阶段的分数尺度，而这直接决定了训练能否起步。
- **Level 3:** 模型总宽度为 512，共有八个头，每个头宽 64，根号下应当填哪个数字？ Expected: 填单头宽度 64，因为每个头是在自己的分数上独立计算 softmax。

## Wrong answers

- "这个除法是为了让注意力权重之和等于一。" 无论分数多大 softmax 都会把权重归一化为一；除法控制的是分数离散程度而非总和。
- "调大学习率就能找回丢失的梯度。" 一旦 softmax 饱和，梯度里几乎已经没有关于其他键的相对方向信息，放大步长也无中生有不出有效梯度。
- "把缩放改到值向量上效果一样。" 值向量是在权重固定之后才做加权求和的，缩放它们根本改变不了 softmax 分布。

## Taught in

[从零实现自注意力课程](../../../phases/07-transformers-deep-dive/02-self-attention-from-scratch/)解释了饱和现象，[多头注意力课程](../../../phases/07-transformers-deep-dive/03-multi-head-attention/)给出了单头宽度经验区间，[注意力机制实战项目](../../../phases/19-capstone-projects/33-multihead-self-attention/)则在批量模块中应用了这一缩放。
