---
id: grad-accumulate-plus-equals
title: 为什么自动求导要累加梯度而不是直接赋值
card: math-classical-ml
kind: code-reading
level: 2
roles: [applied-ai-engineer, ai-data-engineer, inference-engineer]
rounds: [coding, ml-depth]
tags: [autodiff, chain-rule, gradient-accumulation, gradient-checking]
minutes: 8
lessons: [phases/01-math-foundations/05-chain-rule-and-autodiff]
manuals: []
practice: [mlp-backprop]
cheatsheet: [calculus-optimization]
related: [math-classical-ml/reverse-mode-one-pass, math-classical-ml/gradient-check-step-size]
updated: 2026-11-03
---

下面是一套从零编写的小型自动求导引擎中负责实现乘法运算的代码片段。

```python
def __mul__(self, other):
    other = other if isinstance(other, Value) else Value(other)
    out = Value(self.data * other.data, (self, other), '*')
    def _backward():
        self.grad += other.data * out.grad
        other.grad += self.data * out.grad
    out._backward = _backward
    return out
```

一位贡献者把两处 `+=` 都改成了 `=`，并在注释中说明梯度应当是设置而非累加。改动后异或（XOR）训练循环依然能跑，损失也依然在下降。这次改动破坏了什么，你如何用一个小测试直接证明？

## Short answer

一个被两个或更多运算同时使用的值会从每个下游使用方接收梯度，多元链式法则规定这些贡献必须相加。如果改成直接赋值，最后执行的那个使用方会覆盖掉前面所有使用方的梯度，导致每个共享节点都得到错误梯度，这甚至包括总损失中在每个样本上都被用到一次的每个模型权重。一次数值梯度检验就能在一个调用里暴露出这个错误。

## Full answer

### 链式法则对共享节点的处理

当 y 通过两条不同路径依赖于 x 时，y 对 x 的导数等于沿着每条路径的导数之和。在自动求导引擎里，被使用两次的节点会有两个闭包去写它的 `grad`。拓扑排序保证一个节点会把梯度传给自己的子节点之前，先执行完所有下游使用方的反向传播，因此这两个闭包都会执行，后执行的必须累加到先执行的结果上。

### 为什么训练循环看起来还能跑

在异或训练循环中，总损失是四个样本平方误差之和，每个权重在前向传播中都会参与全部四个样本的计算。改成赋值后，每个权重最终只保留了最后一个样本贡献的梯度。那个方向往往依然指向大致下坡的方向，所以损失还会下降，尽管如此，每一个参数的梯度全都是错的。

### 一行级别的验证测试

```python
x = Value(3.0)
y = x * x
y.backward()
```

这里 `self` 与 `other` 指向同一个对象。x 平方在 3 处的正确梯度是 6.0。两个闭包各自加上 3.0，最终得到 6.0；而改成赋值后结果会变成 3.0。课程中的 `gradient_check` 对任意表达式都做同样的验证：它将引擎算出的梯度与中心有限差分作比较，要求误差远小于 1e-5。

### 同一条规则的另一面

正因为梯度是累加的，训练循环在每次调用 backward 之前都必须把所有 `grad` 重新清零。课程里通过遍历参数手动清零，主流框架则通过调用 zero_grad 完成同样的事。这两个习惯源自同一个事实：梯度存储本身是一个累加器。

## Follow-ups

- **Level 2:** 为什么训练循环在反向传播前必须把所有梯度清零？ Expected: 因为梯度是累加的，不归零的话第二次反向传播会直接叠加到第一次上面；循环必须把每个参数的 grad 设为 0.0。
- **Level 3:** 写出一个用直接赋值就会出错的最简表达式。 Expected: 一个值乘以它自己；在 3 处正确梯度应为 6.0，而直接赋值会得出 3.0。
- **Level 3:** 为什么拓扑排序在这个缺陷中至关重要？ Expected: 必须等一个节点的所有下游使用方都把梯度传回来之后，它才能继续往前传递；如果改成直接赋值，结果还会取决于究竟哪个使用方最后执行。
- **Level 4:** 这条累加规则在你常用的深度学习框架中体现在哪里？ Expected: 张量的 grad 会在同一计算图内的多次复用以及跨次反向传播调用中持续累加，所以优化器的 zero_grad 必须在每一步前执行。

## Wrong answers

- "直接赋值没问题，因为每个节点只有一个父节点。" 只要一个节点向两个运算提供输入，它在计算图里就有两个下游使用方；求和损失里的权重更是在每个样本上都有一个使用方。
- "损失还在下降，说明梯度是对的。" 错误的梯度同样可能部分指向下坡方向，只有做数值梯度检验才能证明梯度是否正确。
- "用滑动平均代替直接求和就行了。" 链式法则要求把各条路径的贡献直接相加，取平均会把真实梯度除以使用方数量。

## Taught in

[链式法则与自动微分课](../../../phases/01-math-foundations/05-chain-rule-and-autodiff/)从零构建了 Value 类以及用来捕获这类缺陷的梯度检验工具。
