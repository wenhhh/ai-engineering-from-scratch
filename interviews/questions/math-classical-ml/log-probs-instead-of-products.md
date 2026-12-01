---
id: log-probs-instead-of-products
title: 为什么长句子的联合概率得分会直接变成零
card: math-classical-ml
kind: concept
level: 1
roles: [applied-ai-engineer, ai-data-engineer, ai-evaluation-reliability-engineer]
rounds: [screen, ml-breadth]
tags: [probability, log-probability, underflow, cross-entropy]
minutes: 5
lessons: [phases/01-math-foundations/06-probability-and-distributions]
manuals: []
practice: []
cheatsheet: [probability-statistics]
related: [math-classical-ml/softmax-inf-at-large-logits]
updated: 2026-11-03
---

一个语言模型将句子的得分定义为其中每个词概率的连乘积。对于较长的句子，算出的得分精确等于零，导致两个长句子之间再也无法比较优劣。哪里出了问题，应当改算什么？

## Short answer

大量小概率相乘会在浮点数中下溢为零。改为把对数概率相加，累加和会始终保持为有限的负数。和越负说明句子越不可能出现，而各句子之间的大小排序完全保持不变。

## Full answer

### 为什么连乘会彻底归零

每个词的概率都小于 1，而且往往小得多。课程演示表明，连乘大约 30 项之后结果就会跌落成 0.0。一旦乘积变成零，所有更长的句子都会得到完全相同的分数，彼此间的比较也就失去了意义。

### 对数起到了什么作用

对数把乘法变成了加法：log(a 乘 b) 等于 log(a) 加 log(b)。由于每个概率都不大于 1，每一项对数概率都不大于 0，因此求和结果是一个随着句子变长而绝对值增大、但绝不会下溢归零的负数。课程给出了一个极端例子：50 个概率各为 0.01 的词，原始联合概率只有 10 的负 100 次方，而对应的对数概率则平稳地停在约负 230.26。

### 你其实已经在用对数空间了

交叉熵损失正是正确类别的对数概率的相反数。训练分类器或语言模型本来就工作在对数空间里。Log-softmax 直接从 logits 计算对数概率，从头到尾都不会去生成那些极小的原始概率值。

### 如何比较不同长度的句子

即使每个词都很合理，更长的句子也会拥有更负的对数和。要公平比较短句与长句，应当除以词元数量（求平均对数概率），或者汇报困惑度（Perplexity），即平均负对数概率的指数。

## Follow-ups

- **Level 1:** 为什么每一个对数概率都是零或负数？ Expected: 概率取值在 0 到 1 之间，而该区间内任何数的对数最多为 0。
- **Level 2:** 如何比较两个长度不同的句子？ Expected: 比较每个词元的平均对数概率，或者比较困惑度，而不能直接比原始连加和。
- **Level 2:** 这一思路在损失函数中体现于何处？ Expected: 交叉熵就是正确类别的负对数概率，因此训练过程本来就已经运行在对数空间中。
- **Level 3:** 如何在不先算出原始概率的情况下直接从 logits 得到对数概率？ Expected: 使用 log-softmax，即从每个 logit 中减去所有 logits 的 log-sum-exp。

## Wrong answers

- "换用位宽更大的浮点类型，连乘就不会出问题。" 更宽的格式只是把下溢点往后推了一点；50 个概率 0.01 的词就已经是 10 的负 100 次方，更长的句子迟早还是会跌破底线。
- "先把概率乘起来，最后再取对数。" 在取对数之前乘积就已经下溢成零了，而零的对数是负无穷大。
- "给每个概率设置一个最小截断下限。" 这会扭曲所有低频词的分数，而且只要句子足够长照样会下溢。

## Taught in

[概率与分布课](../../../phases/01-math-foundations/06-probability-and-distributions/)展示了下溢现象、对数运算法则以及 log-softmax 函数。
