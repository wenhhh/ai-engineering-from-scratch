---
id: softmax-cross-entropy-gradient
title: 三行代码就能写出交叉熵损失的梯度
card: deep-learning
kind: code-reading
level: 2
roles: [applied-ai-engineer, inference-engineer, ai-data-engineer]
rounds: [coding, ml-depth]
tags: [cross-entropy, softmax, gradient, loss-functions]
minutes: 8
lessons: [phases/03-deep-learning-core/05-loss-functions]
manuals: []
practice: [softmax-cross-entropy]
cheatsheet: [deep-learning-training]
related: [deep-learning/mse-predicts-half-for-everything, deep-learning/loss-stuck-at-log-classes]
updated: 2026-11-03
---

下面这个函数声称能针对每个 logit 返回交叉熵损失的导数。

```python
def cce_gradient(logits, target_index):
    probs = softmax(logits)
    grads = list(probs)
    grads[target_index] -= 1.0
    return grads
```

请解释为什么三行代码就足够了，再分别说明模型既自信又判断正确时，以及既自信又判断错误时，梯度向量呈现什么形态。

## Short answer

对于独热编码目标下的 softmax 接交叉熵，损失对第 i 个 logit 的导数就等于第 i 类的预测概率减去第 i 类的目标值。该函数复制概率向量并在真实类别位置减去 1，得到的正是这个梯度向量。当模型既自信又正确时，向量每一项都接近零；当模型既自信又错误时，真实类别位置接近负 1，而它错误选中的类别位置接近正 1。

## Full answer

### 为什么形式如此简洁

损失等于真实类别预测概率的负对数，而该概率等于真实 logit 的指数除以所有 logit 指数之和。对第 i 个 logit 求导时，分母的对数项会对每个 i 贡献正 p_i，分子的对数项只对真实类别贡献负 1。单独来看，softmax 的导数是一个完整雅可比矩阵；但与对数结合后，它就化简坍缩成概率 p 减去独热目标。课程将其概括为：softmax 与交叉熵是有意配对在一起的。

### 解读梯度向量

- 自信且正确：真实类别处的 p 接近 1，减去 1 后接近 0，其余所有类别的 p 也都接近 0，因此几乎不产生更新。
- 自信且错误：真实类别处的 p 接近 0，该位置梯度接近负 1；错误选中的类别 p 接近 1，该位置梯度接近正 1，于是产生一次大步更新，压低错选 logit 并抬高真实 logit。
- 向量所有分量之和等于零，因为概率之和为 1 且独热目标之和也为 1，这可以作为手写实现时的快速校验。

### 这三行代码依赖的前提

内部的 softmax 必须采用数值稳定版本，即先减去最大 logit 再取指数，否则大 logit 会直接溢出成 inf。主流框架出于同样原因将 log-softmax 与负对数似然融合成一个直接接收 logits 的损失函数；课程给出的规则是直接调用该融合损失，不要先算 softmax 再单独取对数。

### 加入标签平滑之后

将独热目标替换为平滑后的目标向量：例如在十分类任务中取 alpha 为 0.1 时，真实类别得到 0.91，其余类别各得 0.01。梯度依然是 p 减去该目标向量，因此梯度在 0.91 而不是 1.0 处归零，从而防止 logits 无限制地奔向无穷大。

## Follow-ups

- **Level 2:** 梯度向量的所有分量加起来等于多少？ Expected: 零，因为预测概率之和为 1，独热目标之和也为 1。
- **Level 2:** 为什么把 softmax 和交叉熵配对，而不配对均方误差？ Expected: 对数抵消了指数运算，使梯度与误差呈线性关系而不会在饱和区变平。
- **Level 3:** 在十分类上使用 0.1 的标签平滑时，梯度会怎样变化？ Expected: 目标向量变为真实类 0.91、其余类各 0.01，因此梯度为 p 减去该向量，并在 0.91 而非 1.0 处达到零。
- **Level 3:** 框架同时提供接收 logits 的损失和接收对数概率的损失，你调哪一个？ Expected: 调接收 logits 的那一个，它在内部以数值稳定的单步融合了 log-softmax 和负对数似然。

## Wrong answers

- "真实类别处的梯度应该像二元交叉熵那样是负 1 除以 p。" 那是对概率 p 求导的结果；穿过 softmax 对 logit 求导后，梯度直接是 p 减去目标值。
- "只有真实类别有梯度，因为损失里只出现了它。" 每个 logit 都出现在 softmax 的分母中，因此每个 logit 都会收到对应的概率 p 作为梯度。
- "还要除以类别总数。" 单样本的梯度就是 p 减去目标值；跨批次求平均时除以的是批大小，而不是类别数。

## Taught in

[损失函数课程](../../../phases/03-deep-learning-core/05-loss-functions/)编写了这个函数，并解释了这种配对化简的原因。
