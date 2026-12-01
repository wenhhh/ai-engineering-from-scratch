---
id: output-projection-missing
title: 彼此从未混合的注意力头
card: coding
kind: debug
level: 3
roles: [applied-ai-engineer, inference-engineer, ai-data-engineer]
rounds: [coding, debugging, ml-depth]
tags: [multi-head-attention, output-projection, softmax-axis]
minutes: 10
lessons: [phases/07-transformers-deep-dive/03-multi-head-attention]
manuals: []
practice: [multi-head-split-merge]
cheatsheet: [transformers-attention]
related: [coding/split-heads-reshape, coding/gqa-repeat-not-tile]
updated: 2026-11-03
---

某多头注意力前向实现通过了拆分和合并测试，却在端到端对照参考实现测试中失败，而且加载已训练检查点后只能生成无意义内容：

```python
def multi_head_attention(x, w_q, w_k, w_v, w_o, n_heads):
    Q, K, V = split_heads(x @ w_q, n_heads), split_heads(x @ w_k, n_heads), split_heads(x @ w_v, n_heads)
    d_head = Q.shape[-1]
    scores = Q @ K.swapaxes(-1, -2) / np.sqrt(d_head)
    weights = softmax(scores, axis=-2)
    return merge_heads(weights @ V), weights
```

请找出两处缺陷，并说明每一处分别会对模型造成什么影响。

## Short answer

该注意力实现里的归一化和投影均存在缺陷：一方面沿着查询轴而非键轴做 softmax 归一化，导致每一列之和为一，单个查询的权重不再构成对键的概率分布。此外还漏掉了输出投影，合并后的各头结果没有乘以 `w_o`，而这正是各注意力头之间交换信息的唯一通道。应当沿着最后一维做归一化，并将合并后的结果乘以输出矩阵。

## Full answer

### 缺陷一：softmax 轴选择错误

分数的形状为批次、注意力头、查询、键。每个查询行都必须变成对所有键的概率分布，因此 softmax 应当沿最后一个维度运行。若改在倒数第二个维度上归一化，则变成每个键列跨查询求和为一，对值向量的加权和也就不再表示「该词元关注了什么」。

### 缺陷二：缺失输出投影

每个注意力头都是在各自独立的子空间里计算注意力，在注意力计算本身的过程中各头互不交互。把各头拼接起来后再乘以输出矩阵，才是各头信息混合的地方。少了这一步，模型输出的只是一堆彼此独立的单头结果拼接，下一层看到的函数完全不同于权重训练时的函数，加载检查点后自然只会输出噪声。

### 修正后的函数

```python
def multi_head_attention(x, w_q, w_k, w_v, w_o, n_heads):
    Q = split_heads(x @ w_q, n_heads)
    K = split_heads(x @ w_k, n_heads)
    V = split_heads(x @ w_v, n_heads)
    d_head = Q.shape[-1]
    scores = Q @ K.swapaxes(-1, -2) / np.sqrt(d_head)
    weights = softmax(scores, axis=-1)
    return merge_heads(weights @ V) @ w_o, weights
```

### 为什么重塑形状测试能通过

两处缺陷都发生在拆分之后、合并之前或合并之后。负责重塑形状的辅助函数本身是正确的，而且因为 `w_o` 是方阵，最终输出的形状也恰好与参考实现一致。只有对照参考实现比较数值，或者加载真实检查点运行，才能把它们暴露出来。

### 为什么这里的缩放因子仍然正确

分数除法使用的是单头维度，而不是模型的完整宽度。提交代码中的这一部分是正确的；误除以完整宽度的平方根是对应练习同时检验的第三种常见错误。

## Follow-ups

- **Level 3:** 为什么输出投影矩阵的形状是完整宽度乘完整宽度？ Expected: 它负责把所有头拼接后具有完整宽度的张量映射回模型维度，也是唯一能同时读取每个头结果的矩阵。
- **Level 3:** 你会补充哪项测试来尽早发现缺失输出投影的问题？ Expected: 构造一个 `w_o` 不是单位矩阵的测试用例，使经过投影与未经投影的输出产生明显差异。
- **Level 4:** 一项探针研究发现某个头专门关注前一个词元，该头的结果在这段代码中经由何处进入残差流？ Expected: 它只能通过拼接结果中属于自己的那一列块以及读取该列块的 `w_o` 对应行进入残差流，`w_o` 决定了下一层能看到该头多少信息。

## Wrong answers

- "注意力分数是对称的，所以 softmax 选哪个轴无所谓。" 分数矩阵是查询乘以键，并不对称，两种归一化方式对任何真实输入都会给出不同结果。
- "为了节省参数可以跳过输出投影，合并操作已经把各头重新组合在一起了。" 合并只是单纯拼接，没有输出投影，各头之间永远不会产生交互。
- "如果检查点缺少输出投影权重，就用单位矩阵代替。" 训练好的检查点一定包含输出投影，找不到该张量只说明权重名称映射写错了。

## Taught in

[多头注意力课程](../../../phases/07-transformers-deep-dive/03-multi-head-attention/)阐明了各头只能通过输出投影相互混合，而[拆分与合并练习](../../../practice/multi-head-split-merge/)则直接校验 softmax 轴与输出投影。
