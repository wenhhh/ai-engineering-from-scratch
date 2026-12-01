---
id: causal-mask-minus-infinity
title: 解码器注意力矩阵上三角负无穷从何而来
card: transformers
kind: concept
level: 2
roles: [inference-engineer, applied-ai-engineer, ai-data-engineer]
rounds: [ml-depth, coding]
tags: [causal-mask, softmax, decoder, prefix-average]
minutes: 8
lessons: [phases/07-transformers-deep-dive/07-gpt-causal-language-modeling, phases/19-capstone-projects/33-multihead-self-attention, phases/19-capstone-projects/34-transformer-block]
manuals: []
practice: []
cheatsheet: [transformers-attention, gpt-from-scratch-training]
related: []
updated: 2026-11-03
---

解码器绝不能看到当前位置之后的未来词元。一名队友提议先算完 Softmax，再把未来位置的注意力权重强行置零。为什么这个做法是错的？那片常见的上三角负无穷矩阵究竟源自什么数学直觉？

## Short answer

在 Softmax 之后才置零会让整行权重之和不再等于 1，而且未来词元早就在分母归一化里参与并扭曲了前面词元的权重分配。正确做法是在进入 Softmax 之前把负无穷加到未来位置的分数上，使指数运算后严格等于零，每一行天然构成仅覆盖过去位置的合法概率分布。这个上三角并非生硬贴上去的补丁：因果滑动平均本身就是一个下三角行归一化矩阵，掩码只是把同样那块零区域改写到了 Softmax 的输入域里。

## Full answer

### 三个阶段，一条不变量

从最朴素的因果汇总出发，位置 i 等于位置 0 到 i 的平均值，写成矩阵形式就是：

```python
A = np.tril(np.ones((n, n)))
A = A / A.sum(axis=1, keepdims=True)
out = A @ X
```

对角线上方的零就是因果性。这里什么都没“遮挡”，未来词元从一开始就不在求和范围里。

接下来把全 1 换成模型学出的打分 S。此时各行之和不再是 1，需要逐行过一次 Softmax 归一化。由于 Softmax 对任何有限实数都永远输出正数，必须把未来项在输入端设为负无穷，利用 `exp(-inf) = 0`：

```python
S = S + np.triu(np.full((n, n), -np.inf), k=1)
A = softmax(S, axis=1)
```

最后再让分数依赖词元本身，即 `S = Q @ K.T / sqrt(d_k)`。加掩码、做 Softmax、乘以 V，这套掩码是从前缀平均一路继承下来的结构，绝非后来硬打的补丁。

### 为什么必须是负无穷而不是零

分数为 0 在经过指数运算后依然获得 `exp(0) = 1` 的权重，在归一化后照样分走可观比例。唯有负无穷才能得出严格的零权重。

### 它在训练期买到了什么

加上因果掩码后，对一条 N 个词元的序列跑一次前向传播，就能同时拿到 N 个下一词元预测，且每一个位置都严格只看到了自己的上文。这正是序列并行训练得以成立的原因；没有这道掩码，模型直接偷看答案，损失瞬间跌零却什么都没学到。

### 生产级模块如何存放掩码

在构造模块时按最大上下文长度注册为一个持久化的缓冲区（Buffer），前向传播时直接切片左上角的 `(T, T)` 子块。这样它不仅天然和权重待在同一块计算设备上且不进入梯度图，也避免了在长上下文下每次调用反复分配内存造成热点开销。

## Follow-ups

- **Level 2:** 为什么不能直接把未来位置的打分乘以零？ Expected: 零分经过指数运算依然得到 `exp(0)` 即 1，未来位置依然在分母和分子里占据权重。
- **Level 2:** 在真实模型块里因果掩码通常存在哪里？为什么？ Expected: 按最大上下文长度注册为模块的缓冲区并在前向时切片，这样既无需每次前向重新分配显存，又能自动跟随模型迁移设备。
- **Level 3:** 编码器也需要这个上三角负无穷掩码吗？ Expected: 不需要；编码器是双向的，它只需要跟随批次中补齐位置（Padding）变化的填充掩码（同样用负无穷，但形状跟填充位走而非跟对角线走）。
- **Level 3:** 因果掩码和并行训练有什么直接关系？ Expected: 它让单次前向就能同时产出所有位置的下一词元预测且各自严格只见过去，使 N 个损失项能够并行同时计算梯度。

## Wrong answers

- "把未来位置的分数设为零就屏蔽掉了。" 0 是合法打分，取指数后照样拿权重；只有负无穷才能压成零权重。
- "掩码只是训练期技巧，推理部署时可以去掉。" 推理的预填充阶段同样一次性处理整段提示词，去掉掩码会导致提示词前缀偷看后面词元。
- "编码器模块也需要加上这个上三角。" 编码器设计上就要同时看左右两侧，上三角掩码正是区分解码器与编码器的特征。

## Taught in

课程 [因果语言建模](../../../phases/07-transformers-deep-dive/07-gpt-causal-language-modeling/) 从前缀平均推导出该三角掩码，综合项目 [多头自注意力](../../../phases/19-capstone-projects/33-multihead-self-attention/) 与 [Transformer 块](../../../phases/19-capstone-projects/34-transformer-block/) 将其注册为缓冲区。
