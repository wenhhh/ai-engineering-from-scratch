---
id: inverted-dropout-scale
title: 为什么 Dropout 掩码中保留的是 1 除以 (1 - p)
card: deep-learning
kind: code-reading
level: 2
roles: [applied-ai-engineer, inference-engineer, ai-data-engineer]
rounds: [coding, ml-depth]
tags: [dropout, regularization, backward-pass, eval-mode]
minutes: 8
lessons: [phases/03-deep-learning-core/07-regularization, phases/03-deep-learning-core/10-mini-framework]
manuals: []
practice: [inverted-dropout]
cheatsheet: [deep-learning-training]
related: [deep-learning/train-mode-and-eval-mode, deep-learning/layernorm-not-batchnorm]
updated: 2026-11-03
---

下面这个 Dropout 随机失活模块代码实现来自一个迷你教学框架。

```python
class Dropout(Module):
    def __init__(self, p=0.5):
        super().__init__()
        self.p = p
        self.mask = None

    def forward(self, x):
        if not self.training:
            return x
        self.mask = [0.0 if random.random() < self.p else 1.0 / (1 - self.p) for _ in x]
        return [v * m for v, m in zip(x, self.mask)]

    def backward(self, grad):
        if self.mask is None:
            return grad
        return [g * m for g, m in zip(grad, self.mask)]
```

为什么掩码中保留的位置存的是 1 除以 (1 - p) 而不是 1，反向传播又为什么要复用同一个掩码？如果前向传播保留 1 而把缩放放到评估阶段来做，会有什么变化？

## Short answer

每个单元都会以概率 p 被置零，因此单元输出的期望值会降到原来的 (1 - p) 倍。在训练时把保留下来的单元除以 (1 - p)，就能在训练阶段恢复该期望值，从而让评估阶段直接运行原网络而无需任何改动。反向传播乘以同一份掩码，是因为前向传播等价于逐单元按比例缩放，而缩放运算的导数就是缩放系数本身。把系数移到评估阶段同样可行，但那样每一条推理路径都必须知道丢弃率 p 的值。

## Full answer

### 期望值论证

掩码中的每一项以概率 p 取 0，其余情况取 1 除以 (1 - p)。其数学期望为 (1 - p) 乘以 1 除以 (1 - p)，恰好等于 1。于是训练时每个单元的期望输出就等于关闭随机失活时的输出。网络在两种模式下看到的数值尺度一致，评估路径里也完全不需要写任何随机失活代码。课程把这种实现称为反向随机失活。早期的原始写法在前向掩码中保留 1，在测试时乘以 (1 - p)，这会迫使所有推理代码都必须知道参数 p。

### 反向传播过程

随机失活是对输入按掩码做逐元素缩放。输入梯度等于输出梯度乘以同一份掩码：被丢弃的单元收到 0，保留的单元收到的梯度被放大 1 除以 (1 - p) 倍。这里必须使用同一次前向传播保存的掩码，因为反向传播是对刚才实际执行的前向函数求导；如果重新生成掩码，就会把梯度传给本来被关掉的单元，并对原本开启的单元错误缩放。代码中对掩码缺失的保护分支只覆盖尚未执行过训练前向就被调用反向的情况。评估分支在修改掩码前就已经直接返回，因此评估前向之后再调用反向传播时，复用的会是上一次训练前向留下的掩码。

### 随机失活带来的收益

随机将部分单元置零可以阻止神经元过度依赖特定其他神经元的出现，课程称之为防止共适应。每次生成的掩码都会选出一个子网络，因此对于 N 个单元，训练相当于在约 2 的 N 次方个子网络中采样，而评估时通过以保持期望尺度的方式运行完整网络，在单次前向中对它们求平均。常见默认丢弃率为：Transformer 用 0.1，MLP 用 0.5，CNN 用 0.2 到 0.3。更高的 p 代表更强的正则化，也带来更高的欠拟合风险。

## Follow-ups

- **Level 2:** 被丢弃的单元收到的梯度是多少？ Expected: 零，因为它在掩码中的对应项为 0。
- **Level 2:** 为什么反向传播必须使用同一次前向传播的掩码？ Expected: 反向传播是对前向实际执行的函数求导；若换用新掩码，就会错误缩放激活单元并把梯度传给未激活的单元。
- **Level 3:** 如何从集成学习的角度理解随机失活？ Expected: 每个掩码都定义了一个子网络，训练相当于在约 2 的 N 次方个子网络上采样，评估时以缩放后的期望尺度运行完整网络即可相当于求平均。
- **Level 3:** 课程为 Transformer 给出的默认丢弃率是多少，为什么比 MLP 低？ Expected: Transformer 为 0.1，MLP 为 0.5；更高的丢弃率正则化更强但也更容易欠拟合，Transformer 默认采用更轻量的设置。

## Wrong answers

- "这个缩放是为了让所有输出之和等于 1。" 它恢复的是单个单元的数学期望，而不是让输出求和为 1。
- "反向传播应该重新抽样掩码以增加探索。" 反向传播必须对前向传播运行的函数求导，换用不同掩码算出来的是另一个函数的梯度。
- "在评估模式下也要再乘以 (1 - p)。" 采用反向随机失活时缩放已经在训练阶段完成，评估阶段再次缩放会把所有激活值缩小。

## Taught in

[正则化课程](../../../phases/03-deep-learning-core/07-regularization/)推导了反向随机失活，[迷你框架课程](../../../phases/03-deep-learning-core/10-mini-framework/)则将它封装成了这个模块。
