---
id: heads-are-nearly-free
title: 8 个注意力头与单头相比有何额外开销？
card: transformers
kind: concept
level: 2
roles: [inference-engineer, applied-ai-engineer]
rounds: [ml-depth, screen]
tags: [multi-head-attention, head-dimension, output-projection, fused-qkv]
minutes: 8
lessons: [phases/07-transformers-deep-dive/03-multi-head-attention, phases/19-capstone-projects/33-multihead-self-attention]
manuals: []
practice: [multi-head-split-merge]
cheatsheet: [transformers-attention, attention-variants]
related: [transformers/why-scale-by-sqrt-dk]
updated: 2026-11-03
---

在保持模型宽度不变的前提下，将注意力层从 1 个头改为 8 个头。参数量、计算量以及该层的表达能力会发生什么变化？为什么工程实践通常不愿把单头宽度做得比 32 更窄？

## Short answer

多头机制下的总参数量保持不变：四个投影矩阵依然是 `d_model` 乘以 `d_model`，多头只是把同一批矩阵重塑成宽度为 `d_model / n_heads` 的切片。计算量也大致不变，因为各头的注意力计算在头维度上以单次批量矩阵乘法完成。每个头可以各自专攻不同的关系模式，而输出投影矩阵正是各头信息混合的地方。课程经验法则是将单头宽度保持在 32 及以上，因为更窄的头可见维度过少，而超过 256 又会失去多个小专家分工的优势，同时平方根缩放会在任意宽度下保持分数方差恒定。

## Full answer

### 拆分、注意力计算与合并

```python
def split_heads(X, n_heads):
    n, d = X.shape
    d_head = d // n_heads
    return X.reshape(n, n_heads, d_head).transpose(1, 0, 2)

def combine_heads(H):
    h, n, d_head = H.shape
    return H.transpose(1, 0, 2).reshape(n, h * d_head)
```

先把 X 投影为 Q、K 和 V，各自拆分成多个头，在每个头内独立执行缩放点积注意力，再把各头堆叠还原并乘以输出矩阵 `W_o`。在 GPU 看来，各个头的分数矩阵只是一次形状为 `(heads, N, d_head)` 乘以 `(heads, d_head, N)` 的批量矩阵乘法。增加头数增加的是批维度条目，而不是权重数量。

### 为什么输出投影矩阵至关重要

各头在注意力计算步骤本身互不通信，各自工作在不同的子空间中。形状为 `(d_model, d_model)` 的 `W_o` 才是它们输出混合的位置。若没有它，各头只能依赖后续层间接重组信息，整个模块会被人为限制表达力。

### 注意力头能学到什么

2019 至 2024 年间的探测研究发现了多种明确分工：关注前一个词元的头、负责复制的头、追踪命名实体的头，以及感应头，即一对协同检测当前词元早先出现位置并复制其后续词元的头，它们是上下文学习的底层机制。如果只有单个头，就不得不把所有这些角色揉进同一个 softmax 分布里。

### 选择合适的单头宽度

| 模型规模 | d_model | n_heads | d_head |
|---|---|---|---|
| Small（约 125M） | 768 | 12 | 64 |
| Base（约 350M） | 1024 | 16 | 64 |
| Large（约 1B） | 2048 | 16 | 128 |
| Frontier（约 70B） | 8192 | 64 | 128 |

单头宽度几乎总是落在 64 或 128。它决定了单个注意力头一次能够感知的特征容量单位。

### 生产级实现

用一层线性层把维度从 D 映射到 3D，再切片成 Q、K 和 V。用三个独立线性层算出的数学结果完全等价，因为三次乘以 `(D, D)` 权重等于一次乘以拼接后的 `(3D, D)` 权重，但融合线性层只需启动一次核函数而非三次。

## Follow-ups

- **Level 2:** 既然数学上完全等价，为什么融合 QKV 投影会更快？ Expected: 只需一次核函数启动和一次矩阵乘法而非三次，拼接后的权重能算出相同结果。
- **Level 3:** 如果去掉输出投影矩阵会出什么问题？ Expected: 各头只能通过后续层混合信息，因此即使张量形状依然合法，模块也会损失表达能力。
- **Level 3:** 什么是感应头？ Expected: 一对协同工作的注意力头，先定位当前词元此前出现的位置，再复制其后紧跟的词元，是上下文学习背后的关键回路。
- **Level 4:** 分组查询注意力保留了查询头，缩减了另一部分，缩减了什么以及为什么？ Expected: 缩减了键头和值头，因为解码阶段只有键值需要驻留缓存，减少它们能大幅削减缓存显存，同时保留全部查询头以维持质量。

## Wrong answers

- "头数越多意味着参数量越多。" 各个投影矩阵尺寸不变，多头只是对同一组矩阵做了重塑切片。
- "各头在执行注意力计算时会彼此交换信息。" 它们各自在独立子空间中计算，信息混合只发生在输出投影矩阵和后续网络层。
- "宽度允许多少个头就该拆多少个头。" 低于课程经验下限 32 的头感知维度不足，常见单头宽度为 64 和 128。

## Taught in

[多头注意力课程](../../../phases/07-transformers-deep-dive/03-multi-head-attention/)构建了头拆分逻辑与宽度对照表，[注意力机制实战项目](../../../phases/19-capstone-projects/33-multihead-self-attention/)则实现了融合投影并解析了输出矩阵的作用。
