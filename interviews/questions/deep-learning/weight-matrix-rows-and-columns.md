---
id: weight-matrix-rows-and-columns
title: 从 Layer 类读出 2-3-1 网络的权重形状
card: deep-learning
kind: code-reading
level: 2
roles: [applied-ai-engineer, ai-data-engineer, inference-engineer]
rounds: [coding, screen]
tags: [forward-pass, shapes, weight-matrix, debugging]
minutes: 8
lessons: [phases/03-deep-learning-core/02-multi-layer-networks]
manuals: []
practice: []
cheatsheet: [neural-net-basics]
related: [deep-learning/xor-needs-a-hidden-layer, deep-learning/missing-zero-grad]
updated: 2026-11-03
---

下面这个 Layer 类来自一个纯 Python 实现的前向传播。

```python
class Layer:
    def __init__(self, n_inputs, n_neurons, weights=None, biases=None):
        if weights is not None:
            self.weights = weights
        else:
            self.weights = [
                [random.uniform(-1, 1) for _ in range(n_inputs)]
                for _ in range(n_neurons)
            ]
        self.biases = biases if biases is not None else [0.0] * n_neurons

    def forward(self, inputs):
        self.last_output = []
        for neuron_idx in range(len(self.weights)):
            z = sum(w * x for w, x in zip(self.weights[neuron_idx], inputs))
            z += self.biases[neuron_idx]
            self.last_output.append(sigmoid(z))
        return self.last_output
```

对于一个 2-3-1 网络，请给出每个权重矩阵和偏置向量的形状。然后说明如果有人误把隐藏层建成了 `Layer(n_inputs=3, n_neurons=2)` 会发生什么。

## Short answer

隐藏层权重是一个 3 行 2 列的矩阵（每个神经元一行、每个输入一列），配长度为 3 的偏置；输出层权重是一个 1 行 3 列的矩阵，配长度为 1 的偏置。参数写反后会构造出一个 2 行 3 列的矩阵：zip 会把每行的三个权重与两个输入配对并在较短序列处截断，导致隐藏层只返回两个值而非三个，接着输出层的 zip 也会再次截断。程序不会抛出任何异常，却会静默算出错误的函数。

## Full answer

### 规则与形状表

每一层的权重矩阵形状为（本层神经元数，上一层神经元数）：行数对应当前层神经元数，列数对应上一层输出维度。

| 步骤 | 运算 | 形状 | 结果 |
|---|---|---|---|
| 输入 | x | | (2,) |
| 隐藏层线性 | W1 x + b1 | W1 (3, 2), b1 (3,) | (3,) |
| 隐藏层激活 | sigmoid | | (3,) |
| 输出层线性 | W2 h + b2 | W2 (1, 3), b2 (1,) | (1,) |
| 输出层激活 | sigmoid | | (1,) |

在这个类中，`len(self.weights)` 是神经元数量，每一行包含 `n_inputs` 个元素。前向循环对每一行计算一次点积、加上对应偏置并应用 sigmoid。上一层的输出列表直接作为下一层的输入列表。

### 参数写反后会发生什么

`Layer(n_inputs=3, n_neurons=2)` 会分配两行、每行三个权重。当前向传播收到两个元素的输入时，Python 的 zip 会在较短的序列末尾停止，因此每行只使用了前两个权重而忽略了第三个，该层最终也只返回两个输出。而输出层是按三个输入构建的，于是它的 zip 也会丢掉一个权重。整个过程既没有异常也没有警告，却让模型部分参数处于闲置死亡状态。矩阵库会在内维不匹配时直接报错，而这种循环不会，这也正是课程把形状追踪称为深度学习中最重要调试技能的原因。

### 让它尽早报错

在 forward 中添加断言检查输入长度是否等于列数，或者在构建 Network 类时检查每一层的输入维度是否等于上一层的神经元数。

## Follow-ups

- **Level 2:** 这个 2-3-1 网络一共有多少个参数？ Expected: 隐藏层有九个（六个权重和三个偏置），输出层有四个（三个权重和一个偏置）。
- **Level 2:** 为什么形状写反后这个循环没有报错？ Expected: zip 会在较短序列处停止并忽略多余权重而不会抛出异常；矩阵计算库则会因维度不匹配而报错。
- **Level 3:** 应该把检查加在哪里才能让缺陷立刻暴露？ Expected: 在 forward 中断言输入长度等于权重列数，或在构造 Network 时校验相邻层之间的维度衔接。
- **Level 3:** 文本模型的隐藏状态宽 768，输入是一个词元编号，这条规则还成立吗？ Expected: 成立；嵌入层把词元映射成 768 维向量，之后每个权重矩阵的行数仍等于本层宽度、列数等于上一层宽度。

## Wrong answers

- "权重矩阵是输入数乘神经元数，所以隐藏层是 2 行 3 列。" 在这个类里每一行保存一个神经元对应所有输入的权重，因此矩阵是神经元数乘输入数。
- "形状错了程序一定会报错。" 矩阵乘法库会报错，但这里基于 zip 的循环不会，而且现代框架中的广播机制也可能静默吞掉错误形状。
- "每个输入对应一个偏置。" 偏置属于神经元而非输入，因此数量等于本层输出神经元个数。

## Taught in

[多层网络课程](../../../phases/03-deep-learning-core/02-multi-layer-networks/)构建了这个 Layer 类，并追踪了 2-3-1 网络每一层的张量维度。
