---
id: permutation-blind-attention
title: 打乱词序后注意力为何毫无察觉？
card: transformers
kind: concept
level: 1
roles: [applied-ai-engineer, inference-engineer, ai-data-engineer]
rounds: [screen, ml-depth]
tags: [positional-encoding, permutation, sinusoidal, rope, alibi]
minutes: 6
lessons: [phases/07-transformers-deep-dive/04-positional-encoding, phases/19-capstone-projects/32-token-positional-embeddings]
manuals: []
practice: [sinusoidal-positional-encoding]
cheatsheet: [positional-encoding]
related: []
updated: 2026-11-03
---

把一句话里的词顺序打乱，将原句和乱序版分别送入一个没有任何位置信号的自注意力层。两者的输出之间有什么关系？你会列举哪三大类修复方案？

## Short answer

输出矩阵的行会按完全相同的方式被打乱，除此之外没有任何数值变化，因为注意力只计算词元之间的两两相似度。但在自然语言和代码中，词序直接决定语义，所以模型必须引入第二种信号。三大类修复方案分别是：向嵌入向量叠加位置向量，采用可学习查找表或固定正弦波形、按随位置增长的角度旋转查询和键向量，以及向注意力分数加入与距离相关的惩罚偏置。

## Full answer

### 为什么注意力层对词序视而不见

注意力分数矩阵 `softmax(Q K^T / sqrt(d)) V` 是由词元对之间的点积构建而成的。置换输入矩阵 X 的行之后，每一对点积的值都原封不动，变化的只是它们在矩阵中的行列位置。这种结构在数学上天然具有置换等变性。

### 修复方案一：向输入叠加位置向量

可学习位置表为每个位置维护一行向量，因此会增加 `max_context_length` 乘以 D 个参数，而且无法索引超出训练长度的位置。固定正弦位置编码则完全没有参数，使用如下公式计算

```text
angle = p / (10000 ** (2 * k / D))
emb[p, 2k]     = sin(angle)
emb[p, 2k + 1] = cos(angle)
```

其波长跨维度呈几何级数变化。低维度上每个位置对应的角度变化最大、波长最短，用来编码精细位置；高维度波长最长，用来编码粗粒度位置。由于位置 p 加 k 处的向量可以表示为位置 p 处向量的线性函数，注意力就能轻松学到相对偏移量。位置向量是与词元向量相加而非拼接，从而让模型宽度 D 保持恒定，并让模型按特征维度自主权衡位置信息的重要性。

### 修复方案二：旋转查询和键向量

旋转位置编码会按 `pos * theta_i` 旋转 Q 和 K 中的每一对坐标分量，其中 `theta_i = base ** (-2i / d_head)`，默认基数为 10000。经过旋转后，查询向量与键向量的点积就只取决于两者的相对距离。这是 2026 年绝对主流的方案。

### 修复方案三：对分数施加距离偏置

线性偏置注意力会在查询 i 和键 j 的分数上直接加上 `-m_h * |i - j|`，每个头各有一个斜率。它既不需要位置查找表也不做旋转，而且对更长输入有着很强的外推能力。

### 各类方案的作用位置

第一类方案改的是送入第一层的输入嵌入。后两类则直接作用于注意力内部，修改投影向量或分数矩阵，因此能在不触碰嵌入阶段的前提下严格保持相同的形状契约。

## Follow-ups

- **Level 1:** 为什么把位置向量和词元向量相加而不是拼接？ Expected: 相加能让宽度 D 在整个网络中保持恒定，并让模型针对每个特征独立权衡词元语义与位置权重。
- **Level 2:** 可学习位置表有哪些正弦编码不存在的代价？ Expected: 会额外消耗 `max_context_length` 乘以 D 个参数，而且无法索引超过训练长度之外的位置。
- **Level 2:** 为什么正弦编码的高维度负责编码粗粒度位置？ Expected: 高维度上的波长最长，因此随位置推进变化缓慢。
- **Level 3:** 旋转位置编码具体作用在模块中的哪个环节？ Expected: 作用于注意力内部的 Q 和 K 上，位置在投影之后、分数矩阵乘法之前，绝不作用在 V 上。

## Wrong answers

- "softmax 本身会让注意力感知词序。" softmax 只是对一行相似度分数做归一化，它根本不知道哪一列排在最前面。
- "在嵌入向量后面多拼一个数字表示位置就行。" 单个标量无法在点积里提供有效区分信号，主流方案必须把位置分散到多个维度中或直接注入注意力分数。
- "只有长序列才需要关心位置。" 哪怕只有两个词的短句，互换词序后意思也已经彻底改变了。

## Taught in

[位置编码课程](../../../phases/07-transformers-deep-dive/04-positional-encoding/)横向对比了这三大方案家族，[嵌入实战项目](../../../phases/19-capstone-projects/32-token-positional-embeddings/)则动手实现了可学习位置表与正弦位置表。
