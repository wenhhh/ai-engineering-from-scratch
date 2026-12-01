---
id: elementwise-or-matmul
title: NumPy 中打印结果不同的两种乘法
card: math-classical-ml
kind: code-reading
level: 1
roles: [ai-data-engineer, applied-ai-engineer]
rounds: [screen, coding]
tags: [linear-algebra, matrix-multiply, element-wise, numpy]
minutes: 5
lessons: [phases/01-math-foundations/02-vectors-matrices-operations]
manuals: []
practice: []
cheatsheet: [linear-algebra]
related: [math-classical-ml/dense-layer-weight-shape]
updated: 2026-11-03
---

阅读下面这段代码，说出每条 print 语句会输出什么结果，并说明全连接层使用的是哪一种运算，为什么。

```python
import numpy as np

A = np.array([[1, 2], [3, 4]])
B = np.array([[5, 6], [7, 8]])
print(A * B)
print(A @ B)
```

## Short answer

星号执行对应位置逐元素相乘，因此第一条输出打印 5、12、21 和 32。艾特符号执行行与列的点积构成的矩阵乘法，因此第二条输出打印 19、22、43 和 50。全连接层使用的是艾特符号，因为每一个输出神经元都必须对所有输入求和。

## Full answer

### 逐元素乘积

两个数组形状完全相同，星号会将相同坐标位置的元素两两配对相乘：

```text
1*5 = 5    2*6 = 12
3*7 = 21   4*8 = 32
```

这里调换 A 和 B 的顺序不会改变结果。

### 矩阵乘积

艾特符号调用的是矩阵乘法（matmul）。结果矩阵第 (i, j) 个单元格的值，等于 A 的第 i 行与 B 的第 j 列的点积：

```text
1*5 + 2*7 = 19    1*6 + 2*8 = 22
3*5 + 4*7 = 43    3*6 + 4*8 = 50
```

这里顺序至关重要。B 乘 A 会得到截然不同的数值。矩阵乘法要求内侧维度必须一致，结果保留 A 的行数与 B 的列数。

### 全连接层用哪一种

全连接层计算的是对 W 乘以 x 再加 b 施以激活函数。每个输出通过自己对应那一行的权重把所有输入混合求和，这正是矩阵乘法内部所做的点积。逐元素乘法在训练中也有其他用途，例如用学习率去缩放梯度，或者用掩码把某些位置清零。NumPy 底层使用 C 和 Fortran 编写的优化 BLAS 例程执行矩阵乘法，课程实测其速度比同等数值的纯 Python 循环快约 100 倍。

## Follow-ups

- **Level 1:** 在这两种乘法中，调换 A 和 B 的顺序是否会影响结果？ Expected: 逐元素乘法不会受顺序影响，而矩阵乘法会改变结果。
- **Level 2:** 梯度下降中乘以学习率那一步用的是哪种运算？ Expected: 用标量乘以整个梯度张量，属于逐元素缩放。
- **Level 2:** 为什么艾特符号比 Python 循环快这么多？ Expected: 它调用了 C 和 Fortran 实现的底层 BLAS 例程，课程实测约快 100 倍。
- **Level 3:** 有人在全连接层里误写了星号，代码却没有报错跑通了，这怎么可能？ Expected: 恰好当时输入和权重数组的形状相同，于是逐元素乘法顺利执行，在没有任何报错的情况下算出了错误数值。

## Wrong answers

- "两行打印的矩阵相同，星号只是艾特符号的另一种写法。" 两种运算遵循完全不同的数学规则，输出的数字也完全不同。
- "艾特符号是逐元素乘法，星号是矩阵乘法。" 艾特符号调用矩阵乘法对行列做点积，星号才对应相同位置逐元素相乘。
- "全连接层把每个权重乘以对应输入，所以是逐元素乘法。" 每个输出还要对所有输入乘积求和，这一步求和正是矩阵乘法里的点积。

## Taught in

[向量与矩阵运算课](../../../phases/01-math-foundations/02-vectors-matrices-operations/)先手工演算了这两种乘积，随后用 NumPy 加以实现。
