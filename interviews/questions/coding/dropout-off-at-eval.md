---
id: dropout-off-at-eval
title: 评估阶段仍在起作用的随机失活
card: coding
kind: code-reading
level: 2
roles: [applied-ai-engineer, ai-evaluation-reliability-engineer, ai-data-engineer]
rounds: [coding, debugging]
tags: [dropout, evaluation, training-loop]
minutes: 8
lessons: [phases/19-capstone-projects/36-training-loop-eval, phases/19-capstone-projects/35-gpt-model-assembly]
manuals: []
practice: [inverted-dropout]
cheatsheet: [deep-learning-training]
related: [coding/loss-shift-flatten]
updated: 2026-11-03
---

在同一个检查点和同一批固定验证批次上做两次评估运行，却报出了不同的损失值。随机失活（Dropout）层代码如下：

```python
def dropout_forward(x, p, rng, training):
    mask = rng.random(x.shape) >= p
    if training:
        return x * mask / (1 - p), mask
    return x * (1 - p), mask
```

请找出推理路径上的所有问题，并说明评估函数对它的期望是什么。

## Short answer

反向随机失活（Inverted Dropout）会在训练阶段放大保留下来的单元，好让推理阶段成为恒等映射，但这版推理路径却把输入乘以一减 p，这属于非反向形式的做法，会缩小所有激活值。此外，它还在推理模式下从随机数生成器中抽取样本，改变了本次运行后续的每一个随机数，例如下一次训练掩码和下一次探针采样。推理路径必须原样返回输入，并且绝不能触碰随机数生成器。

## Full answer

### 两个缺陷

1. 在推理时缩放。采用反向随机失活时，除以一减 p 的缩放已经在训练阶段完成，因此激活值的期望已经与不使用随机失活时一致。推理时再次缩放会以一半的比例削弱信号，破坏后续每一层的计算。
2. 在推理时抽取随机数。掩码在条件分支之前就被采样了。评估阶段会消耗随机数，导致探针采样之后的生成结果以及后续任何训练步看到的随机序列，都与未执行探针的运行完全不同。

### 修复方法

```python
def dropout_forward(x, p, rng, training):
    if not training:
        return x.copy(), np.ones(x.shape, dtype=bool)
    mask = rng.random(x.shape) >= p
    return x * mask / (1 - p), mask
```

推理时该层直接返回输入的副本以及全为真的掩码，并且不执行任何随机抽取。当随机数大于或等于 p 时保留对应元素，这样补集概率关系才正确，再将保留的元素除以一减 p。反向传播时将传入梯度乘以同一掩码，并除以同一缩放因子。

### 评估函数的期望

训练循环中的评估函数会在无梯度、无随机失活的模式下运行固定数量的验证批次，且只要种子与数据划分相同，结果在多次运行间必须完全可复现。这一过程中模型内部若存在任何随机性，都会破坏两次运行之间的对比，因为差异测出来的是随机流的变化而不是模型本身的变化。模型组装课程中的嵌入层随机失活比率为 0.1，因此该层正处于每次评估必经的路径上。

## Follow-ups

- **Level 2:** 为什么要在训练阶段就除以一减 p？ Expected: 为了让每个激活值在启用和关闭掩码时保持相同的数学期望，从而使推理路径可以直接成为恒等映射。
- **Level 2:** 为什么反向传播必须复用同一个掩码？ Expected: 梯度只能沿着前向传播中被保留的单元回传，且必须使用相同缩放系数，否则梯度就与前向计算不匹配。
- **Level 3:** 评估结果本身可复现，但与跳过探针的运行相比仍有差异，还有哪里在消耗随机数？ Expected: 探针步骤中的采样生成也会从共享随机数生成器中抽取数值，应为探针单独分配独立的生成器。

## Wrong answers

- "像最初的随机失活论文那样在推理阶段做缩减。" 原始形式在训练阶段不做放大，把两种形式混用会缩小激活值。
- "每次评估前重新设定随机数生成器种子。" 这只是掩盖了额外抽取的事实，之后仍会改变训练随机流；推理路径根本不应消耗随机数。
- "随机数小于 p 时保留该元素。" 这样保留的是比例 p 而丢弃其余部分，正好与预期掩码相反。

## Taught in

[训练循环课程](../../../phases/19-capstone-projects/36-training-loop-eval/)要求评估阶段跳过梯度与随机失活，[GPT 组装课程](../../../phases/19-capstone-projects/35-gpt-model-assembly/)配置了嵌入层随机失活，而[反向随机失活练习](../../../practice/inverted-dropout/)则专门检验推理阶段的恒等行为。
