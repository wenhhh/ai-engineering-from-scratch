---
id: adamw-decoupled-decay
title: 误写进梯度里的权重衰减
card: coding
kind: code-reading
level: 2
roles: [applied-ai-engineer, inference-engineer, ai-data-engineer]
rounds: [coding, ml-depth]
tags: [adamw, weight-decay, optimizer]
minutes: 10
lessons: [phases/19-capstone-projects/36-training-loop-eval, phases/19-capstone-projects/44-cosine-lr-warmup]
manuals: []
practice: [adam-step]
cheatsheet: [optimizers-schedules]
related: [coding/decay-split-param-groups, coding/lr-peak-sweep]
updated: 2026-11-03
---

下面是一段标为 AdamW 的手写优化器单步更新代码，请审阅：

```python
def adam_step(params, grad, m, v, t, lr, beta1, beta2, eps, weight_decay):
    grad = grad + weight_decay * params
    m = beta1 * m + (1 - beta1) * grad
    v = beta2 * v + (1 - beta2) * grad * grad
    m_hat = m / (1 - beta1 ** t)
    v_hat = v / (1 - beta2 ** t)
    return params - lr * m_hat / (np.sqrt(v_hat) + eps), m, v
```

这真的是 AdamW 吗？哪里需要改动，这对语言模型又为什么重要？

## Short answer

不是，这是把 L2 惩罚项直接混入梯度中的 Adam。AdamW 会在自适应步长更新之外，按学习率缩放后直接对参数施加权重衰减。当惩罚项经过梯度路径时，它会被二阶矩估计相除，导致梯度较大的参数几乎得不到衰减，整个模型的正则化强度因此变得不均匀。

## Full answer

### 修正后的单步更新

```python
def adam_step(params, grad, m, v, t, lr, beta1, beta2, eps, weight_decay):
    m = beta1 * m + (1 - beta1) * grad
    v = beta2 * v + (1 - beta2) * grad * grad
    m_hat = m / (1 - beta1 ** t)
    v_hat = v / (1 - beta2 ** t)
    new = params - lr * (m_hat / (np.sqrt(v_hat) + eps) + weight_decay * params)
    return new, m, v
```

衰减项直接加在参数更新量上，而不是加进梯度里。它自始至终不会经过一阶或二阶矩估计。

### 这一差异带来的改变

Adam 会按每个坐标的历史梯度幅值进行归一化。如果把惩罚项作为梯度的一部分输入，惩罚项同样会被归一化，于是拥有大而嘈杂梯度的权重几乎不会被衰减，而梯度极小的权重反而会被大幅衰减。解耦权重衰减每一步都按相同比例收缩所有权重，这才是正则化本应起到的作用。语言模型训练配方普遍采用解耦形式，训练循环课程也正是围绕它来划分参数组的。

### 练习中还固定了另外三个细节

- 步数计数器从一开始。当 `t = 0` 时偏差校正会发生除以零错误，而用 `t + 1` 则会让第一步表现得像第二步。
- 数值稳定项 epsilon 位于平方根之外。如果放在根号里面，微小梯度会产生比预期小得多的更新步长。
- 函数返回新的状态数组。原地更新 `m` 和 `v` 会修改调用方的状态并破坏检查点恢复。

### 哪些参数不应施加衰减

即使公式写法正确，权重衰减也只应施加在矩阵形状的权重上。归一化的缩放参数和偏置项不应施加衰减，这正是参数组拆分要处理的问题。

## Follow-ups

- **Level 2:** 偏差校正在训练最初几步修正了什么问题？ Expected: 矩估计初始为零，早期存在向零偏低的问题，除以 `1 - beta**t` 可以把它们重新缩放回无偏尺度。
- **Level 2:** 为什么要返回新数组而不是原地更新状态？ Expected: 纯函数能保持调用方的状态完整，这样单步更新可以安全重试或对比，检查点也能保持一致。
- **Level 3:** 学习率调度如何与解耦权重衰减相互作用？ Expected: 衰减项会乘以当前学习率，因此预热与余弦衰减也会在训练过程中按比例缩放正则化强度。

## Wrong answers

- "L2 正则化和权重衰减是一回事。" 两者仅在普通梯度下降中等价，在会对梯度做归一化的自适应优化器中并不等价。
- "为了数值稳定把 epsilon 放进平方根里面。" 这样做会改变小梯度下的步长大小，参考实现是在开方之后再加上它。
- "像数组索引一样从零开始步数计数。" 这样在第一步做偏差校正时就会触发除以零。

## Taught in

[训练循环课程](../../../phases/19-capstone-projects/36-training-loop-eval/)配置了带参数组拆分的 AdamW，[余弦学习率调度课程](../../../phases/19-capstone-projects/44-cosine-lr-warmup/)将其与预热和衰减配对，而 [Adam 练习](../../../practice/adam-step/)则专门检验这一解耦形式。
