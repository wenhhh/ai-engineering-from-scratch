# 线性代数直觉(线性代数直觉)

> 模型看起来复杂,其底层离不开矩阵运算.

**Type:** Learn
**Languages:** Python, Julia
**Prerequisites:** 阶段 0
**Time:** ~60 分钟

## 学习目标 (学习目标)

- 使用Python从零实现向量和矩阵运算,包括加法、点积和矩阵乘法
- 从几何角度解释点积 (Dot product) 投影 (投影) 投影 (投影) 和格拉姆施密特过程 (Gram-Schmidt process) 的作用
- 通过行化简 () 判断一组向量的线性无关性 (无关性) 连线独立性 (连线独立性) 秩 (排名) 和基 (基) 基础)
- 将线性代数概念与嵌入式的AI应用联系起来

## 问题问题问题

随着打开一个机器学习文章,第一页通常会出现向量,矩阵,点积和变化.

你不必成为数学家,但需要理解这些运算的几何含义,再亲手编写实现.

## 核心概念 (概念)

### 向量表示点,也表示方向(向量是点 (和方向))

向量 (向量) 质上是列数字.

**二维向量 [3, 2]：**

| x | y | 点 |
|---|---|-------|
| 3 | 2 | 向量从原点 (0,0) 指向平面上的 (3, 2) |

长度为$\sqrt{3^2 + 2^2} = \sqrt{13}$方向朝右上方.

几乎所有 AI 中都能使用向量表示:
- 一个词 → 由 768 个数构成的向量,表示它在嵌入空间 (嵌入空间) 中的含义
- 一张图像 → 由数百万个图像构成的向量
- 一名用户 → 表示其偏好的向量

### 矩阵表示变换 (矩阵是变化)

矩阵 (矩阵) 将一个向量变成另一个向量,可以进行旋转,缩放,拉伸或投影.

```mermaid
graph LR
    subgraph Before["变换前（Before）"]
        A["点 A"]
        B["点 B"]
    end
    subgraph Matrix["矩阵乘法（Matrix Multiplication）"]
        M["M（变换）"]
    end
    subgraph After["变换后（After）"]
        A2["点 A'"]
        B2["点 B'"]
    end
    A --> M
    B --> M
    M --> A2
    M --> B2
```

在AI中,矩阵就是模型的核心表示:
- 神经网络权重 → 将输入变换为输出矩阵
- 注意力分数 →决定关注哪些内容的矩阵
- 嵌入 → 将词映射到向量矩阵

### 点积衡量相似程度 (点产品量度相似性)

两个向量的点积可以反映它们的相似程度.

```math
\begin{aligned}
a \cdot b &= a_1 \times b_1 + a_2 \times b_2 + \cdots + a_n \times b_n \\[4pt]
\text{Same direction:} \quad a \cdot b &> 0 \quad \text{(similar)} \\
\text{Perpendicular:} \quad a \cdot b &= 0 \quad \text{(unrelated)} \\
\text{Opposite direction:} \quad a \cdot b &< 0 \quad \text{(dissimilar)}
\end{aligned}
```

搜索引擎、推系统和检索增强生成(RAG) 正通过这种操作工作:找到点积较大的向量──

### 线性无关(线性独立)

如果在一组向量中没有任何向量可以表示为其他向量的线性组合,则该组向量就无线性.$v_1, v_2, v_3$线性无关,它们张成三维空间;如果其中一个由其他向量组合得到,它们只能张成一个平面.

这对AI的意义在于:特征矩阵的列应是线性无关的.如果两个特征完全相关,即线性相关,模型就无法区分它们的各自影响.

**具体示例：**

```text
v1 = [1, 0, 0]
v2 = [0, 1, 0]
v3 = [2, 1, 0]   # v3 = 2*v1 + v2
```

$v_1$和 $v_2$线性无关,任何一个都不是另一个标量倍数或线性组合.$v_3 = 2 v_1 + v_2$为了$\lbrace v_1, v_2, v_3 \rbrace$是线性相关的向量组. 这些三个向量都位于xy平面内,无论如何组合,都无法得到[0, 0, 1].虽然有三个向量,但只有两个维度的自由度.

在数据集中中,如果 feature_3 = 2*feature_1 + feature_2,加入 feature_3 不会给模型增加任何新信息.更糟糕的是,它会使正规方程 (通常方程) 对应的矩阵不同,从而无法获得唯一权重解.

### 基与秩(基础和等级)

基 (基) 是整个空间所需的最小线性无关向量组.

三维空间的标准基为 {[1,0,0], [0,1,0], [0,0,1]}──不过,三维空间中任意三个线性无关向量都能构成一组有效基──选择基,就是选择坐标系──

矩阵的排列 = 线性无关列的数量 = 线性无关列的数量──若$\text{rank} < \min(\text{rows}, \text{cols})$矩阵就是排名亏损的.
- 方程组有无穷多个解,或无解
- 变换会丢失信息
- 矩阵不可逆

| 情况 | 秩 | 对机器学习的意义 |
|-----------|------|---------------------|
| 满秩 $(\text{rank} = \min(m, n))$ | 达到最大可能值 | 当行数不少于列数（列满秩）时，最小二乘解唯一；当行数少于列数时，存在无穷多个精确拟合的解。 |
| 秩亏 $(\text{rank} < \min(m, n))$ | 小于最大值 | 特征冗余，权重解有无穷多个，需要正则化（Regularization）。 |
| 秩为 1 | 1 | 每一列都是同一个向量的缩放副本，所有数据都位于一条直线上。 |
| 接近秩亏，奇异值很小 | 数值意义上的秩较低 | 矩阵病态（Ill-conditioned），微小输入噪声会引起很大的输出变化，应使用奇异值分解（SVD）截断或岭回归（Ridge regression）。 |

### 投影(投影)

将向量**a**投影到向量**b**上,得到**a**在**b**方向上的分量:

```math
\mathop{\mathrm{proj}}_b(a) = \frac{a \cdot b}{b \cdot b} \, b
```

残差 (残留)$(a - \mathop{\mathrm{proj}}_b(a))$与$b$垂直――这种正交分解 (正方形分解) 是最小二乘拟合 (最小平方合适) 的基础――

投影在机器学习中随处可见:
- 线性回归最小化观测值到列空间 (列空间) 的距离,求出的解本身就是一次投影
- 主成分分析 (PCA) 将数据投影到最大差距方向
- 变压器 中的注意力计算查询

```mermaid
graph LR
    subgraph Projection["a 在 b 上的投影（Projection）"]
        direction TB
        O["原点（Origin）"] --> |"b（方向）"| B["b"]
        O --> |"a（原向量）"| A["a"]
        O --> |"proj_b(a)"| P["投影"]
        A -.-> |"残差（垂直）"| P
    end
```

**示例：** $a = [3, 4]$没有任何$b = [1, 0]$

计算可得:$\mathop{\mathrm{proj}}_b(a) = (3 \cdot 1 + 4 \cdot 0) / (1 \cdot 1 + 0 \cdot 0) \cdot [1, 0] = 3 \cdot [1, 0] = [3, 0]$

投影舍弃了 y 方向的分量――这是最简单的降维:

### 格拉姆施密特过程 (格拉姆-施密特过程)

这个过程将任意一组线性无关向量转换为标准正交基 (正交基) 标准正交意味着每个向量的长度都是 1,任意两个向量相互垂直.

算法步骤:
1. 取第一个向量,进行归一化(正常化)
2. 取第二向量,减去它在第一向量投影,再归纳
3. 取第三个向量,减去它在此前所有的向量投影,再归纳
4. 对于剩余向量重复上述步骤

```text
输入：  v1, v2, v3, ... （线性无关）

u1 = v1 / |v1|

w2 = v2 - (v2 dot u1) * u1
u2 = w2 / |w2|

w3 = v3 - (v3 dot u1) * u1 - (v3 dot u2) * u2
u3 = w3 / |w3|

输出： u1, u2, u3, ... （标准正交基）
```

这也是QR 分解(QR分解) 的内部原理.
- 求解线性方程组,比高斯消元(高斯消元的消除) 更稳定
- 计算特征值 (Eigenvalue),即QR算法
- 最小二乘回归,这是其标准数值方法

```figure
eigen-directions
```

## 动手实现(建立它)

### 步骤1:从零实现向量 (从零实现向量)

```python
class Vector:
    def __init__(self, components):
        self.components = list(components)
        self.dim = len(self.components)

    def __add__(self, other):
        return Vector([a + b for a, b in zip(self.components, other.components)])

    def __sub__(self, other):
        return Vector([a - b for a, b in zip(self.components, other.components)])

    def dot(self, other):
        return sum(a * b for a, b in zip(self.components, other.components))

    def magnitude(self):
        return sum(x**2 for x in self.components) ** 0.5

    def normalize(self):
        mag = self.magnitude()
        return Vector([x / mag for x in self.components])

    def cosine_similarity(self, other):
        return self.dot(other) / (self.magnitude() * other.magnitude())

    def __repr__(self):
        return f"Vector({self.components})"


a = Vector([1, 2, 3])
b = Vector([4, 5, 6])

print(f"a + b = {a + b}")
print(f"a · b = {a.dot(b)}")
print(f"|a| = {a.magnitude():.4f}")
print(f"cosine similarity = {a.cosine_similarity(b):.4f}")
```

### 步骤2:从零实现矩阵 (从零实现矩阵)

```python
class Matrix:
    def __init__(self, rows):
        self.rows = [list(row) for row in rows]
        self.shape = (len(self.rows), len(self.rows[0]))

    def __matmul__(self, other):
        if isinstance(other, Vector):
            return Vector([
                sum(self.rows[i][j] * other.components[j] for j in range(self.shape[1]))
                for i in range(self.shape[0])
            ])
        rows = []
        for i in range(self.shape[0]):
            row = []
            for j in range(other.shape[1]):
                row.append(sum(
                    self.rows[i][k] * other.rows[k][j]
                    for k in range(self.shape[1])
                ))
            rows.append(row)
        return Matrix(rows)

    def transpose(self):
        return Matrix([
            [self.rows[j][i] for j in range(self.shape[0])]
            for i in range(self.shape[1])
        ])

    def __repr__(self):
        return f"Matrix({self.rows})"


rotation_90 = Matrix([[0, -1], [1, 0]])
point = Vector([3, 1])

rotated = rotation_90 @ point
print(f"Original: {point}")
print(f"Rotated 90°: {rotated}")
```

### 步骤3:这些运算为何与AI 有关 (为什么这对AI重要)

```python
import random

random.seed(42)
weights = Matrix([[random.gauss(0, 0.1) for _ in range(3)] for _ in range(2)])
input_vector = Vector([1.0, 0.5, -0.3])

output = weights @ input_vector
print(f"Input (3D): {input_vector}")
print(f"Output (2D): {output}")
print("This is what a neural network layer does -- matrix multiplication.")
```

### 步骤 4:朱莉亚 版本

```julia
a = [1.0, 2.0, 3.0]
b = [4.0, 5.0, 6.0]

println("a + b = ", a + b)
println("a · b = ", a ⋅ b)       # Julia supports unicode operators
println("|a| = ", √(a ⋅ a))
println("cosine = ", (a ⋅ b) / (√(a ⋅ a) * √(b ⋅ b)))

# Matrix-vector multiplication
W = [0.1 -0.2 0.3; 0.4 0.5 -0.1]
x = [1.0, 0.5, -0.3]
println("Wx = ", W * x)
println("This is a neural network layer.")
```

### 步骤5:从零实现线性无关判断与投影(线性独立和从零开始投影,Python)

```python
def is_linearly_independent(vectors):
    n = len(vectors)
    dim = len(vectors[0].components)
    mat = Matrix([v.components[:] for v in vectors])
    rows = [row[:] for row in mat.rows]
    rank = 0
    for col in range(dim):
        pivot = None
        for row in range(rank, len(rows)):
            if abs(rows[row][col]) > 1e-10:
                pivot = row
                break
        if pivot is None:
            continue
        rows[rank], rows[pivot] = rows[pivot], rows[rank]
        scale = rows[rank][col]
        rows[rank] = [x / scale for x in rows[rank]]
        for row in range(len(rows)):
            if row != rank and abs(rows[row][col]) > 1e-10:
                factor = rows[row][col]
                rows[row] = [rows[row][j] - factor * rows[rank][j] for j in range(dim)]
        rank += 1
    return rank == n


def project(a, b):
    scalar = a.dot(b) / b.dot(b)
    return Vector([scalar * x for x in b.components])


def gram_schmidt(vectors):
    orthonormal = []
    for v in vectors:
        w = v
        for u in orthonormal:
            proj = project(w, u)
            w = w - proj
        if w.magnitude() < 1e-10:
            continue
        orthonormal.append(w.normalize())
    return orthonormal


v1 = Vector([1, 0, 0])
v2 = Vector([1, 1, 0])
v3 = Vector([1, 1, 1])
basis = gram_schmidt([v1, v2, v3])
for i, u in enumerate(basis):
    print(f"u{i+1} = {u}")
    print(f"  |u{i+1}| = {u.magnitude():.6f}")

print(f"u1 · u2 = {basis[0].dot(basis[1]):.6f}")
print(f"u1 · u3 = {basis[0].dot(basis[2]):.6f}")
print(f"u2 · u3 = {basis[1].dot(basis[2]):.6f}")
```

## 实际应用 (使用它)

下面使用NumPy 完成相同操作,这才是实践中通常采用的方式:

```python
import numpy as np

a = np.array([1, 2, 3], dtype=float)
b = np.array([4, 5, 6], dtype=float)

print(f"a + b = {a + b}")
print(f"a · b = {np.dot(a, b)}")
print(f"|a| = {np.linalg.norm(a):.4f}")
print(f"cosine = {np.dot(a, b) / (np.linalg.norm(a) * np.linalg.norm(b)):.4f}")

W = np.random.randn(2, 3) * 0.1
x = np.array([1.0, 0.5, -0.3])
print(f"Wx = {W @ x}")
```

### 使用NumPy 计算秩、投影和QR 分解(排名,投影和QR与NumPy)

```python
import numpy as np

A = np.array([[1, 2], [2, 4]])
print(f"Rank: {np.linalg.matrix_rank(A)}")

a = np.array([3, 4])
b = np.array([1, 0])
proj = (np.dot(a, b) / np.dot(b, b)) * b
print(f"Projection of {a} onto {b}: {proj}")

Q, R = np.linalg.qr(np.random.randn(3, 3))
print(f"Q is orthogonal: {np.allclose(Q @ Q.T, np.eye(3))}")
print(f"R is upper triangular: {np.allclose(R, np.triu(R))}")
```

### 电是自动微分的向量)

```python
import torch

x = torch.randn(3, requires_grad=True)
y = torch.tensor([1.0, 0.0, 0.0])

similarity = torch.dot(x, y)
similarity.backward()

print(f"x = {x.data}")
print(f"y = {y.data}")
print(f"dot product = {similarity.item():.4f}")
print(f"d(dot)/dx = {x.grad}")
```

点积对 x 的梯度就是 y,PyTorch 自动计算了这个结果. 神经网络中的所有操作都是基于此类运算,包括矩阵乘法、点积和投影;自动微分(Autodiff) 将沿着这些运算跟踪梯度.

你刚刚从零开始实现了NumPy 一行代码就能完成工作,现在也明白了这行代码背后的机制.

## 交付成果(发送它)

本课产出:
- `outputs/prompt-linear-algebra-tutor.md`通过几何直觉讲授线性代数

## 概念关联(连接)

本课程的每个概念都能应对现代人工智能的具体环节:

| 概念 | 应用位置 |
|---------|------------------|
| 点积（Dot product） | Transformer 中的注意力分数、RAG 中的余弦相似度（Cosine similarity） |
| 矩阵乘法（Matrix multiply） | 每一层神经网络、每一次线性变换 |
| 线性无关（Linear independence） | 特征选择、避免多重共线性 |
| 秩（Rank） | 判断系统是否可解、低秩适配（Low-Rank Adaptation，LoRA） |
| 投影（Projection） | 线性回归中向列空间投影、PCA |
| 格拉姆–施密特 / QR（Gram-Schmidt / QR） | 数值求解器、特征值计算 |
| 标准正交基（Orthonormal basis） | 稳定的数值计算、白化变换（Whitening transform） |

洛拉 尤其值得一提.它将权重更新分解为低排矩阵,从而微调大语言模型.洛拉 不直接更新一个4096x4096的权重矩阵,即16M个参数,而是更新大小分别为4096x16和16x4096的两个矩阵,共 131K个参数.

## 练习(练习)

1. 实现`Vector.angle_between(other)`返回两个向量之间的角,单位为度
2. 创建二维缩矩阵,使 x 坐标变为两倍、y 坐标变为三倍,再将其作用向量 [1, 1]
3. 给定5个类似词向量的随机向量,维度为 50,使用余弦相似度找到最相似的两个
4. 验证格拉姆施密特过程的输出确实标准正交:任意两个向量的积分为 0,每个向量的模长为 1
5. 创建一个为2的3x3矩阵,并使用`rank()`方法验证,然后解释其列向量张成何几何对象
6. 将向量 [1,2,3] 投影到 [1,1,1] 上,结果在几何上代表什么?

### 提示(提示)

**练习 1。**从`cosine_similarity`开始,将数值限制在 -1 到 1 之间,然后取反余弦并将弧度转换为角.`Vector([1, 0])`与`Vector([0, 1])`结果应为90,向量与其自身的结果应为0──

**练习 2。**将两个缩小因子放在矩阵的对角线上,另外两个位置填满0――对 [1, 1] 的计算结果必须为 [2, 3]――

**练习 3。**计算5个向量之间的余弦相似度并保留最大值.

**练习 4。**对于三线性无关向量调调`gram_schmidt`然后分别计算每对向量`dot`和每一个向量`magnitude`使用诸如`1e-9`容量差异进行比较,因为浮点数运算不会提供精确的零.

**练习 5。**让第三行或第三行等于前两行或前两行之和,使其中一个方向重复.`rank()`必须返回2,此时各列张成一个过原点平面.

**练习 6。**计算缩放因子$\frac{a \cdot b}{b \cdot b}$并且将其乘以$b$直接调用`project_onto`△检查余项 $a$减去投影后与 [1, 1, 1] 的点积是否为 0──

## 关键术语(关键条款)

| 术语 | 常见说法 | 准确含义 |
|------|----------------|----------------------|
| 向量（Vector） | “一支箭头” | 表示 n 维空间中的点或方向的一列数字 |
| 矩阵（Matrix） | “一张数字表” | 将向量从一个空间映射到另一个空间的变换 |
| 点积（Dot product） | “相乘再相加” | 衡量两个向量方向一致程度的量，是相似性搜索的核心 |
| 嵌入（Embedding） | “某种 AI 魔法” | 表示词、图像或用户等对象含义的向量 |
| 线性无关（Linear independence） | “它们不重叠” | 向量组中没有任何一个向量可由其他向量线性组合得到 |
| 秩（Rank） | “有多少个维度” | 矩阵中线性无关列或行的数量 |
| 投影（Projection） | “影子” | 一个向量在另一个向量方向上的分量 |
| 基（Basis） | “坐标轴” | 张成空间所需的最小线性无关向量组 |
| 标准正交（Orthonormal） | “相互垂直的单位向量” | 向量两两垂直，且每个向量的长度均为 1 |

## 总结(总结)

| 公式 | 含义 |
|------|------|
| $a \cdot b = \sum_i a_i b_i$ | 点积。衡量向量对齐程度，是注意力分数和余弦相似度的核心 |
| $\cos\theta = \frac{a \cdot b}{\lvert a\rvert \lvert b\rvert}$ | 向量间夹角。1 表示同向，0 表示正交 |
| $\lvert a\rvert = \sqrt{a \cdot a}$ | 向量的模长（长度） |
| $y = Ax, y_i = \sum_j A_{ij} x_j$ | 矩阵与向量乘积。神经网络每一层都会对每个输入执行此运算 |
| $\text{proj}_b a = \frac{a \cdot b}{b \cdot b} b$ | $a$ 在 $b$ 上的投影，即 $a$ 沿 $b$ 方向的分量 |
| $b^\perp = a - \text{proj}_b a$ | $a$ 垂直于 $b$ 的分量，用于格拉姆–施密特过程 |
| $\text{rank}(A) \leq \min(m,n)$ | 秩，线性无关列的数量，决定 $Ax = b$ 是否有解 |
| $\Delta W = BA$, $B$ 是 4096×16，$A$ 是 16×4096 | 低秩更新。LoRA 用两个秩为 16 的因子（131K 参数）替代 4096×4096 的更新（16M 参数） |
| 标准正交基：$\lvert v_i\rvert = 1, v_i \cdot v_j = 0$ | 稳定、可逆的变换，例如白化和 QR 分解 |
