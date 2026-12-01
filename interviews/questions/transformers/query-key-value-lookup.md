---
id: query-key-value-lookup
title: 一分钟讲清查询、键与值
card: transformers
kind: concept
level: 1
roles: [applied-ai-engineer, ai-data-engineer, ai-developer-relations-engineer, inference-engineer]
rounds: [screen, ml-breadth]
tags: [attention, query-key-value, encoder-decoder, self-attention]
minutes: 6
lessons: [phases/05-nlp-foundations-to-advanced/10-attention-mechanism, phases/07-transformers-deep-dive/02-self-attention-from-scratch]
manuals: []
practice: [scaled-dot-product-attention]
cheatsheet: [transformers-attention]
related: []
updated: 2026-11-03
---

一位新同事把“注意力”这个词读了上百遍，却依然说不清什么是查询、什么是键、什么是值。请在一分钟内向他讲清这三者，并说明 2014 年的编码器-解码器版本与 Transformer 内部版本相比发生了哪些变化。

## Short answer

注意力本质上是一次软查找。每个词元都会生成一个用来寻找信息的查询、一个声明自身包含何种信息的键，以及一个在被选中时交出的值。用查询去和每个键打分，分数经过 softmax 归一化后，输出就是所有值的加权求和。在 2014 年的版本里，查询来自解码器状态，键和值则是同一组编码器状态；而 Transformer 则通过三个可学习投影矩阵从同一条序列中分别生成这三者。

## Full answer

### 三个投影

对于一条包含 n 个词元、每个词元有 d 维特征的序列 X：

```text
Q = X @ Wq    (n, dk)   每个词元在寻找什么
K = X @ Wk    (n, dk)   每个词元包含什么
V = X @ Wv    (n, dv)   每个词元被选中时返回什么
scores = Q @ K.T        (n, n)
```

分数矩阵的第 i 行代表某一个词元对整条序列的视角。softmax 将这一行变成总和为一的权重。第 i 个词元的输出就是所有值向量的加权和。

### 数据库类比

真正的数据库会把一个查询精确匹配到一个键并返回一个值。注意力则是拿一个查询去和每一个键计算相似度分数，再返回所有值的混合体。正是这种混合机制让模型能够在单步计算中聚合来自多个位置的信息。

### 2014 年版本的做法

2014 年的编码器-解码器注意力把上一个解码器状态当作查询，拿它去和所有编码器隐藏状态打分。上下文向量就是这些相同编码器状态的加权平均。在那套设计里，键和值完全是同一个东西。当时常用的打分函数有两种：一种是把这对状态送入 tanh 和一个可学习向量的加性分数，另一种是直接求点积的乘性分数。就是这样一个三行代码大小的改动，打破了编码器-解码器固定长度瓶颈。

### Transformer 改变了什么

自注意力让序列自己查询自己，并通过不同的可学习投影矩阵将键与值彻底分开。多头注意力则并行运行多组这样的查找。对值做加权求和的核心思想一脉相承，但打分函数变了：加性 tanh 分数和朴素点积让位给了除以键宽度平方根的缩放点积。

## Follow-ups

- **Level 1:** 单个词元的输出张量维度是什么？ Expected: 与值向量的维度一致，因为输出是值向量的加权和。
- **Level 2:** 为什么要为键和值设置各自独立的投影矩阵？ Expected: 这样一个词元就能按某一种特征匹配，却交出另一种特征信息。
- **Level 2:** 为什么朴素点积分数要求查询与键拥有相同维度？ Expected: 点积只对等长向量有定义；更一般的形式会在中间插入矩阵 W 来消除这一限制。
- **Level 3:** 说出两种经典打分函数之间在工程实现上的常见约定陷阱。 Expected: 一种使用当前步之前的解码器状态，另一种使用当前步之后的状态；混用两者会导致梯度出现不易察觉的错误。

## Wrong answers

- "键和值必须是同一个向量。" 经典版本里确实如此，但 Transformer 会为它们分别学习独立的投影矩阵。
- "注意力只会挑出匹配度最高的那个词元。" softmax 会给每个位置都分配权重，输出是所有值的加权混合。
- "查询向量来自编码器。" 在编码器-解码器注意力中，查询来自解码器，键和值才来自编码器。

## Taught in

[注意力机制课程](../../../phases/05-nlp-foundations-to-advanced/10-attention-mechanism/)构建了经典版本，[从零实现自注意力课程](../../../phases/07-transformers-deep-dive/02-self-attention-from-scratch/)则手写了三个投影矩阵。
