# 线性方程组 (线性方程组)

> 求解$Ax = b$现在还在运行神经网络.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 第 1 阶段，第 01 课（线性代数直觉，Linear Algebra Intuition）、第 02 课（向量与矩阵，Vectors & Matrices）、第 03 课（矩阵变换，Matrix Transformations）
**Time:** ~120 分钟

## 学习目标 (学习目标)

- 使用带部分选主元的高斯消元法(高斯消元法) 与回代法(反替法)求解$Ax = b$
- 使用 LU、QR 和 Cholesky 分解矩阵进行因式分解,并解释各自的适用场景
- 推导最小二乘法 (最小二乘法) 的正规方程 (正规方程) 常规方程 (正规方程),并将其与线性回归和回归联系起来
- 使用条件数(条件数) 诊断病态方程组,并应用正则化(规范化) 提高稳定性

## 问题背景问题

每次训练线性回归模型,都在求解线性方程组. 每次计算最小二乘法,也在求解线性方程组. 神经网络层每次计算.`y = Wx + b`随着高斯过程的使用,需要分解矩阵. 为了马氏距离 (Mahalanobis 距离) 求协方差矩阵的逆时,也需要解线程组.

方程 $Ax = b$无处不在.$A$是已知数组构成矩阵,$b$是已知输出构成的向量,$x$在线性回归中,$A$是数据矩阵,$b$是目标向量,$x$是权重向量――整个模型可以归结为:寻找$x$让$Ax$尽可能接近$b$,我知道.

本课程将从零实现求解方程的各类主要方法. 你将了解为什么某些方法快速,其他方法稳定,为什么有些方法只能处理方程组,其他方法却能处理超定程组,以及为什么矩阵的条件决定求解结果是否有意义.

## 核心概念 (概念)

### x = b 的几何意义(x = b 几何意味着什么)

线性方程组有对应的几何解释. 每方程定义一个超平面 (超平面),解就是所有超平面相交的点或点集.

```
2x + y = 5          二维空间中的两条直线。
x - y  = 1          它们相交于 x=2, y=1。
```

```mermaid
graph LR
    A["2x + y = 5"] --- S["解：(2, 1)"]
    B["x - y = 1"] --- S
```

可能出现三个情况:

```mermaid
graph TD
    subgraph "唯一解"
        A1["直线相交于一点"]
    end
    subgraph "无解"
        A2["直线平行，没有交点"]
    end
    subgraph "无穷多解"
        A3["直线重合，线上每个点都是解"]
    end
```

只有一个解答,意味着$A$可逆;无解意味着方程组不相容;无穷多解意味着$A$存在零空间 (零空间) ◊大多数机器学习 (机器学习,ML) 问题属于没有精确解答的情况,因为方程数 (数据点数) 超过未知数量 (参数数数) ⋅此时就需要最小二乘法――

### 列视角与行视角(列图与行图)

两种角度可以理解$Ax = b$,我知道.

**行视角（Row Picture）。** $A$每一行定义一个方程,每个方程对应一个超平面,解是它们相处的位置.

**列视角（Column Picture）。** $A$问题变为:$A$通过各种线性组合才能得到$b$现在,我们要去.

```
A = | 2  1 |    b = | 5 |
    | 1 -1 |        | 1 |

行视角：联立求解 2x + y = 5 和 x - y = 1。

列视角：寻找 x1, x2，使得：
  x1 * [2, 1] + x2 * [1, -1] = [5, 1]
  2 * [2, 1] + 1 * [1, -1] = [4+1, 2-1] = [5, 1]   验证成立。
```

列视角更为根本.$b$位于$A$在列空间中,方程组就有解;否则,在列空间中要寻找距离.$b$最新点. 最新点应应最小二乘解.

### 高斯消元法 (高斯消元法)

消消法把$Ax = b$转换为上三角方程组$Ux = c$通过回复求解.这是最直接的方法.

算法如下:

```
1. 对每一列 k（主元列）：
   a. 在第 k 列中，从第 k 行起向下寻找最大的元素（部分选主元）。
   b. 将该行与第 k 行交换。
   c. 对第 k 行下方的每一行 i：
      - 计算乘数 m = A[i][k] / A[k][k]
      - 从第 i 行减去第 k 行的 m 倍。
2. 回代：从最后一个方程开始向上求解。
```

示例:

```
原始方程组：
| 2  1  1 | 8 |       R2 = R2 - (2)R1     | 2  1   1 |  8 |
| 4  3  3 |20 |  -->  R3 = R3 - (1)R1 --> | 0  1   1 |  4 |
| 2  3  1 |12 |                            | 0  2   0 |  4 |

                       R3 = R3 - (2)R2     | 2  1   1 |  8 |
                                       --> | 0  1   1 |  4 |
                                           | 0  0  -2 | -4 |

回代：
  -2 * x3 = -4    -->  x3 = 2
  x2 + 2  = 4     -->  x2 = 2
  2*x1 + 2 + 2 = 8 --> x1 = 2
```

需要高消消$O(n^3)$对于$1000 \times 1000$速度很快,但如果要对抗同一个$A$求解多个方程组,还有更好的方法.

### 部分选主元的重要性:为什么重要)

没有选择主元时,高消元可能失败或产生无意义的结果.

```
不合适的主元：                   使用部分选主元：
| 0.001  1 | 1.001 |            先交换行：
| 1      1 | 2     |            | 1      1 | 2     |
                                 | 0.001  1 | 1.001 |
m = 1/0.001 = 1000              m = 0.001/1 = 0.001
R2 = R2 - 1000*R1               R2 = R2 - 0.001*R1
| 0.001  1     | 1.001   |      | 1      1     | 2     |
| 0     -999   | -999.0  |      | 0      0.999 | 0.999 |

x2 = 1.000（正确）              x2 = 1.000（正确）
x1 = (1.001 - 1)/0.001          x1 = (2 - 1)/1 = 1.000（正确）
   = 0.001/0.001 = 1.000        乘数较小，因此稳定。
```

在有限精度的浮点运算中,不选主元的版本可能会丢失有效数字.部分选主元总是选择可用的最大主元,使误差尽可能大小.

### 分解分解分解分解分解分解分解分解分解分解分解分解分解分解分解分解分解分解分解分解分解分解分解分解分解分解分解分解分解分解分解分解分解分解分解分解分解分解分解分解分解分解分解分解分解分解分解分解分解

分解将$A$分解为下三角矩阵$L$和上三角矩阵$U$其他:$A = LU$,我知道.$L$存储高斯消元过程中的乘数,$U$则是消元后的结果.

```
A = L @ U

| 2  1  1 |   | 1  0  0 |   | 2  1   1 |
| 4  3  3 | = | 2  1  0 | @ | 0  1   1 |
| 2  3  1 |   | 1  2  1 |   | 0  0  -2 |
```

为什么要分解,而不是消耗?$L$和 $U$后,针对任何新$b$求解$Ax = b$只有需要$O(n^2)$其他:

```math
\begin{aligned}
Ax &= b \\
LUx &= b \\
&\text{Let } y = Ux\text{:} \\
Ly &= b \quad \text{(forward substitution, } O(n^2)\text{)} \\
Ux &= y \quad \text{(back substitution, } O(n^2)\text{)}
\end{aligned}
```

$O(n^3)$销售只需在分化时支付一次,后续每次的求解都是$O(n^2)$如果需要同一个$A$、不同$b$求解 1000 个方程组,LU 可将总工作量降低 1000/3 倍

采用部分选主元时,得到$PA = LU$在其中$P$是记录行交换的置换矩阵 (换矩阵)

### 分解分解分解分解分解分解分解分解分解分解分分分解分分分分解分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分

如何解决问题$A$分解为正交矩阵 (正方形矩阵)$Q$和上三角矩阵$R$其他:$A = QR$,我知道.

正交矩阵满足$Q^T Q = I$它们的各个列是正交向量量.$Q$会保持长度和角度不变.

```
A = Q @ R

Q 的各列标准正交：Q^T Q = I
R 为上三角矩阵

求解 Ax = b：
  QRx = b
  Rx = Q^T b    （只需乘以 Q^T，无需求逆）
  回代求得 x。
```

求解最小二乘法问题时,QR 在数值上比LU更稳定.$Q$其他:

```
给定 A 的各列 a1, a2, ...：

q1 = a1 / ||a1||

q2 = a2 - (a2 . q1) * q1        （减去在 q1 上的投影）
q2 = q2 / ||q2||                （归一化）

q3 = a3 - (a3 . q1) * q1 - (a3 . q2) * q2
q3 = q3 / ||q3||

R[i][j] = qi . aj    for i <= j
```

每一步都在前面的一切.$q$只有留下新的正交方向.

### 乔莱斯基 分解

当 当$A$对称$A = A^T$) 且正确 () 所有特征值均为正) 时,可以分解为$A = L L^T$在其中$L$这就是乔莱斯基的解答.

```
A = L @ L^T

| 4  2 |   | 2  0 |   | 2  1 |
| 2  5 | = | 1  2 | @ | 0  2 |

L[i][i] = sqrt(A[i][i] - sum(L[i][k]^2 for k < i))
L[i][j] = (A[i][j] - sum(L[i][k]*L[j][k] for k < j)) / L[j][j]    for i > j
```

乔莱斯基的速度是LU的两倍,只需要半个存储空间.

- 方差矩阵是对称的正正矩阵,正则化后为正正矩阵.
- 高斯过程中的核矩阵是对称正定矩阵的.
- 凸函数在最小值处的海森矩阵 (Hessian) 是对称正定矩阵的.
- $A^T A$始终对称半正定──

在高斯过程中,首先用Cholesky 分解核矩阵.$K$求解$K \alpha = y$查尔斯基因子也可以提供边际似然所需的对数列式:$\log \det(K) = 2 \sum \log(\mathop{\mathrm{diag}}(L))$,我知道.

### 最小二乘:Ax = b 没有精确解时(最小方体:当Ax = b 没有确切的解决方案)

如果$A$为$m \times n$且$m > n$(方程数多于未知数量),这个方程组就是超定数,没有精确解.

```
最小化 ||Ax - b||^2

这是残差的平方和：
  sum((A[i,:] @ x - b[i])^2 for i in range(m))
```

最小值点满足正规方程:

```math
A^T A x = A^T b
```

推导:展开$\lVert Ax - b \rVert^2 = (Ax - b)^T (Ax - b) = x^T A^T A x - 2 x^T A^T b + b^T b$对对$x$求梯度并令其为零:$2 A^T A x - 2 A^T b = 0$,我知道.

```
原始方程组（超定，4 个方程、2 个未知量）：
| 1  1 |         | 3 |
| 1  2 | x     = | 5 |       不存在同时满足全部 4 个方程的精确 x。
| 1  3 |         | 6 |
| 1  4 |         | 8 |

正规方程：
A^T A = | 4  10 |    A^T b = | 22 |
        | 10 30 |            | 63 |

求解：x = [1.5, 1.7]

这就是线性回归。x[0] 是截距，x[1] 是斜率。
```

### 正规方程就是线性归归 (正则方程 =线性回归)

两者之间的应对关系是精确的.$X$对于每一行应对一个样本,每一列应对一个特征.$y$对于每个元素应对一个样本.$w$满足:

```math
\begin{aligned}
X^T X w &= X^T y \\
w &= (X^T X)^{-1} X^T y
\end{aligned}
```

这就是线性回归的闭式解 闭式解 解`sklearn.linear_model.LinearRegression.fit()`通过QR,或通过奇异值分解 (SVD) 计算等价结果.

给矩阵加上正则项$\lambda I$现在,我们已经回归了.

```math
\begin{aligned}
(X^T X + \lambda I) w &= X^T y \\
w &= (X^T X + \lambda I)^{-1} X^T y
\end{aligned}
```

正规化改善矩阵的条件性,使求逆更容易达到更高精度,同时将重量缩小到零以防止过于合适.$\lambda > 0$时,矩阵$X^T X + \lambda I$始终对称正定,因此可以用Cholesky求解.

### 伪逆,摩尔-罗斯)

伪逆$A^+$将矩阵求逆推广到非方阵和奇异矩阵.$A$其他:

```math
\begin{aligned}
x &= A^+ b \\[4pt]
\text{where } A^+ &= V \Sigma^+ U^T \quad \text{(computed via SVD)}
\end{aligned}
```

给每一个不零的异值取倒数,再对结果转移,就得到了$\Sigma^+$若$A = U \Sigma V^T$则$A^+ = V \Sigma^+ U^T$,我知道.

```
A = U Sigma V^T        (SVD)

Sigma = | 5  0 |       Sigma+ = | 1/5  0  0 |
        | 0  2 |                | 0  1/2  0 |
        | 0  0 |

A+ = V Sigma+ U^T
```

伪逆给出最小范数的最小二乘解.
- 唯一解:$A^+ b$给出这个解答.
- 无解:$A^+ b$给出最小的二乘解.
- 无穷多解:$A^+ b$给出$\lVert x \rVert$最小的解答.

许多人`np.linalg.lstsq`和 `np.linalg.pinv`在内部都使用SVD──

### 条件数(条件号码)

条件数量衡量对输入微小变化的敏感度.$A$的条件为:

```math
\kappa(A) = \lVert A \rVert \cdot \lVert A^{-1} \rVert = \frac{\sigma_{\max}}{\sigma_{\min}}
```

其中$\sigma_{\max}$和 $\sigma_{\min}$分别是最大和最小的奇异值.

```
良态（kappa ~ 1）：                  病态（kappa ~ 10^15）：
b 的微小变化 -->                     b 的微小变化 -->
x 的微小变化                         x 的巨大变化

| 2  0 |   kappa = 2/1 = 2          | 1   1          |   kappa ~ 10^15
| 0  1 |   可以可靠求解             | 1   1+10^(-15) |   解毫无意义
```

经验法则:
- $\kappa < 100$结果确切.
- $\kappa \approx 10^k$浮点运算大约损失$k$位精度──
- $\kappa \approx 10^{16}$对于 float64:解无意义,矩阵实际上已经近似奇异.

在机器学习中,特征几乎共线时会产生病态性.$\lambda I$) 将条件数从$\sigma_{\max} / \sigma_{\min}$改善为$(\sigma_{\max} + \lambda) / (\sigma_{\min} + \lambda)$,我知道.

### 代方法:共梯度法 (Iterative methods: 结合梯度)

对于超大型稀疏方程组 (数百万未知量),LU或Cholesky等直接法律成本过高.

共梯度法 (Conjugate Gradient,CG) 用于求解$A$对于正确的时间$Ax = b$在精确算术下,它已经经历过了.$n$下一代便能找到精确解;若 $A$标志的值聚集,通常收获得更快.

```
算法概要：
  x0 = 初始猜测（通常为零）
  r0 = b - A x0           （残差）
  p0 = r0                 （搜索方向）

  对 k = 0, 1, 2, ...：
    alpha = (rk . rk) / (pk . A pk)
    x_{k+1} = xk + alpha * pk
    r_{k+1} = rk - alpha * A pk
    beta = (r_{k+1} . r_{k+1}) / (rk . rk)
    p_{k+1} = r_{k+1} + beta * pk
    若 ||r_{k+1}|| < tolerance：停止
```

 CG 的应用包括:
- 大规模优化 (Newton-CG方法)
- 求解偏微分方程 (PDE) 分散得到的方程组
- 核矩阵太大,无法分解的核方法
- 其他代求解器的预条件处理(预条件处理)

收获速度取决于条件数量.

### 总览:何时选择哪种方法(完整的图片:什么方法什么时候)

| 方法 | 要求 | 成本 | 使用场景 |
|--------|-------------|------|----------|
| 高斯消元法 | 非奇异方阵 $A$ | $O(n^3)$ | 一次性求解方阵方程组 |
| LU 分解 | 非奇异方阵 $A$ | $O(n^3)$ 分解 + $O(n^2)$ 求解 | 对同一个 $A$ 多次求解 |
| QR 分解 | 任意 $A$（$m \ge n$） | $O(mn^2)$ | 最小二乘，数值稳定 |
| Cholesky | 对称正定 $A$ | $O(n^3/3)$ | 协方差矩阵、高斯过程、岭回归 |
| 正规方程 | 超定（$m > n$） | $O(mn^2 + n^3)$ | 线性回归（$n$ 较小） |
| SVD / 伪逆 | 任意 $A$ | $O(mn^2)$ | 秩亏方程组、最小范数解 |
| 共轭梯度法 | 对称正定且稀疏 $A$ | $O(n \cdot k \cdot \text{nnz})$ | 大型稀疏方程组，$k$ = 迭代次数 |

### 与机器学习的联系(与ML连接)

在生产环境的机器学习中,

**线性回归（Linear Regression）。**通过求解正规方程$X^T X w = X^T y$得到. 可以使用Cholesky.$n$较小时) 、QR(关注数值稳定性时) 或SVD(矩阵可能在亏损时) ⋅

**岭回归。**向$X^T X$加上$\lambda I$△正则化后的方程组$(X^T X + \lambda I) w = X^T y$总是可以通过Cholesky 求解,因为当$\lambda > 0$时,$X^T X + \lambda I$对于称正确的.

**高斯过程。**计算预测平均值需要求解$K \alpha = y$在其中$K$为核矩阵.$K$进行Cholesky 分解.$\log \det(K) = 2 \sum \log(\mathop{\mathrm{diag}}(L))$,我知道.

**神经网络初始化。**正交初始化使用QR 分解创建各标准正交权重矩阵,防止深层网络中的信号缩.

**预条件处理。**大规模优化器使用不完全的Cholesky或不完全的 LU 作为共梯度求解器的预条件器──

**特征工程（Feature Engineering）。** $X^T X$条件数可以反映是否共线的特征.$\kappa$很大,就删除特征或添加正则化.

```figure
linear-system-conditioning
```

## 动手实现(建立它)

### 第1步:带部分选主元的高斯消元法(第一步:加斯的消除部分旋转)

```python
import numpy as np

def gaussian_elimination(A, b):
    n = len(b)
    Ab = np.hstack([A.astype(float), b.reshape(-1, 1).astype(float)])

    for k in range(n):
        max_row = k + np.argmax(np.abs(Ab[k:, k]))
        Ab[[k, max_row]] = Ab[[max_row, k]]

        if abs(Ab[k, k]) < 1e-12:
            raise ValueError(f"Matrix is singular or nearly singular at pivot {k}")

        for i in range(k + 1, n):
            m = Ab[i, k] / Ab[k, k]
            Ab[i, k:] -= m * Ab[k, k:]

    x = np.zeros(n)
    for i in range(n - 1, -1, -1):
        x[i] = (Ab[i, -1] - Ab[i, i+1:n] @ x[i+1:n]) / Ab[i, i]

    return x
```

### 第2步:LU 分解(步骤2:LU分解)

```python
def lu_decompose(A):
    n = A.shape[0]
    L = np.eye(n)
    U = A.astype(float).copy()
    P = np.eye(n)

    for k in range(n):
        max_row = k + np.argmax(np.abs(U[k:, k]))
        if max_row != k:
            U[[k, max_row]] = U[[max_row, k]]
            P[[k, max_row]] = P[[max_row, k]]
            if k > 0:
                L[[k, max_row], :k] = L[[max_row, k], :k]

        for i in range(k + 1, n):
            L[i, k] = U[i, k] / U[k, k]
            U[i, k:] -= L[i, k] * U[k, k:]

    return P, L, U

def lu_solve(P, L, U, b):
    n = len(b)
    Pb = P @ b.astype(float)

    y = np.zeros(n)
    for i in range(n):
        y[i] = Pb[i] - L[i, :i] @ y[:i]

    x = np.zeros(n)
    for i in range(n - 1, -1, -1):
        x[i] = (y[i] - U[i, i+1:] @ x[i+1:]) / U[i, i]

    return x
```

### 第3步:乔莱斯基 分解(步骤3:乔莱斯基分解)

```python
def cholesky(A):
    n = A.shape[0]
    L = np.zeros_like(A, dtype=float)

    for i in range(n):
        for j in range(i + 1):
            s = A[i, j] - L[i, :j] @ L[j, :j]
            if i == j:
                if s <= 0:
                    raise ValueError("Matrix is not positive definite")
                L[i, j] = np.sqrt(s)
            else:
                L[i, j] = s / L[j, j]

    return L
```

### 第4步:通过正规方程求最小二乘解 (步骤4:通过正常方程的最小方程)

```python
def least_squares_normal(A, b):
    AtA = A.T @ A
    Atb = A.T @ b
    return gaussian_elimination(AtA, Atb)

def ridge_regression(A, b, lam):
    n = A.shape[1]
    AtA = A.T @ A + lam * np.eye(n)
    Atb = A.T @ b
    L = cholesky(AtA)
    y = np.zeros(n)
    for i in range(n):
        y[i] = (Atb[i] - L[i, :i] @ y[:i]) / L[i, i]
    x = np.zeros(n)
    for i in range(n - 1, -1, -1):
        x[i] = (y[i] - L.T[i, i+1:] @ x[i+1:]) / L.T[i, i]
    return x
```

### 第5步:条件数(第5步:条件号码)

```python
def condition_number(A):
    U, S, Vt = np.linalg.svd(A)
    return S[0] / S[-1]
```

## 实际应用 (使用它)

组合这些组件,在真实数据上进行线性回归和回归:

```python
np.random.seed(42)
X_raw = np.random.randn(100, 3)
w_true = np.array([2.0, -1.0, 0.5])
y = X_raw @ w_true + np.random.randn(100) * 0.1

X = np.column_stack([np.ones(100), X_raw])

w_ols = least_squares_normal(X, y)
print(f"OLS weights (ours):    {w_ols}")

w_np = np.linalg.lstsq(X, y, rcond=None)[0]
print(f"OLS weights (numpy):   {w_np}")
print(f"Max difference: {np.max(np.abs(w_ols - w_np)):.2e}")

w_ridge = ridge_regression(X, y, lam=1.0)
print(f"Ridge weights (ours):  {w_ridge}")

from sklearn.linear_model import Ridge
ridge_sk = Ridge(alpha=1.0, fit_intercept=False)
ridge_sk.fit(X, y)
print(f"Ridge weights (sklearn): {ridge_sk.coef_}")
```

## 交付成果(发送它)

本课产出:
- `code/linear_systems.py`包含从零实现的高斯消元法、LU 分解、Cholesky 分解、最小二乘法和归
- `code/linear_systems.ts`由于TypeScript没有NumPy,它与小型零实现的参考求解器进行了比较.
- 可运行的演示,验证正规方程与 sklearn 的线性回归 产生相同权力

## 练习(练习)

1. 您实现的高斯消元法,LU 求解器以及`np.linalg.solve`求解方程组`[[1,2,3],[4,5,6],[7,8,10]] x = [6, 15, 27]`△验证三者在浮点容量差范围内给出相同的答案.

2. 生成一个50x5的随机矩阵 X 和目标 y = X @ w_true + noise──分别使用正规方程、QR(通过 `np.linalg.qr`通过SVD`np.linalg.svd`)及`np.linalg.lstsq`求解 w──比较四种解,测量 $X^T X$如何影响你对不同方法的信任程度

3. 让两列几乎相同,构建近似奇异矩阵,例如第二列 = 第1列 + 1e-10 *噪音――计算条件数,分别在不使用正则化和使用正则化(加上$0.01 I$) 时求解$Ax = b$△ 解与残差相比,解释正则化为何有效

4. 针对一个100×100的随机对称正定矩阵实现共梯度算法.$n$现在,我们要做什么?

5. 在10、50、200、500的正定矩阵上,测量你实现的乔尔斯基求解器、LU求解器与`np.linalg.solve`图纸的时间, 验证了乔莱斯基的速度是LU的2倍.

### 提示(提示)

**练习 1。**调用`gaussian_elimination(A, b)`然后调用`lu_decompose(A)`和 `lu_solve(P, L, U, b)`调用`np.linalg.solve(A, b)`△使用`np.allclose(A @ x, b)`检查每个结果,并使用`np.allclose`现在,我们需要一个答案.

**练习 2。**使用 `least_squares_normal`求解正规方程,并使用三个数Py 函数完成其余方法──四个结果都应接近`w_true`比较`condition_number(X.T @ X)`与`condition_number(X)`后者是后者的平方,因此正规方程损失的精度最高.

**练习 3。**预期条件数将超过$10^{9}$△分别使用`np.linalg.solve`和 `ridge_regression(A, b, 0.01)`求解,然后比较各自的解答`np.linalg.norm(x)`与残差范数相比,两者之间的残差可能很小,但未正规化的解通常会出现极大的分量.

**练习 4。**使用 `B @ B.T + n * np.eye(n)`构建对称正定矩阵,使每个特征的价值都为正.`conjugate_gradient`副本循环中加入计数器,然后检查最终残差范数是否低于1e-8 且计数至100──

**练习 5。**对于三种求解器使用相同`B @ B.T + n * np.eye(n)`矩阵,并用`time.perf_counter`计时每次求解,取多次运行的最佳结果――Cholesky所需的算术运算量约为LU的一半,因此规模越大比例越明显――

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 线性方程组（Linear System） | “求 x” | 一组线性方程 $Ax = b$。求 $x$ 就是寻找经过变换 $A$ 后产生输出 $b$ 的输入。 |
| 高斯消元法（Gaussian Elimination） | “行化简” | 使用行运算系统地消去对角线下方的元素，得到可通过回代求解的上三角方程组。$O(n^3)$。 |
| 部分选主元（Partial Pivoting） | “交换行以保持稳定” | 对第 $k$ 列消元前，将该列绝对值最大的元素所在行交换到主元位置，避免除以很小的数。 |
| LU 分解（LU Decomposition） | “分解为三角矩阵” | 写成 $A = LU$，其中 $L$ 为下三角矩阵（存储乘数），$U$ 为上三角矩阵（消元后的矩阵）。将 $O(n^3)$ 的成本分摊到多次求解。 |
| QR 分解（QR Decomposition） | “正交分解” | 写成 $A = QR$，其中 $Q$ 的列标准正交，$R$ 为上三角矩阵。求解最小二乘时比 LU 更稳定。 |
| Cholesky 分解（Cholesky Decomposition） | “矩阵的平方根” | 对于对称正定的 $A$，写成 $A = LL^T$。成本为 LU 的一半，用于协方差矩阵、核矩阵和岭回归。 |
| 最小二乘法（Least Squares） | “无法精确求解时的最佳拟合” | 方程组超定（方程数多于未知量数）时，最小化残差平方和 $\lVert Ax - b \rVert^2$。 |
| 正规方程（Normal Equations） | “微积分捷径” | $A^T A x = A^T b$。令 $\lVert Ax - b \rVert^2$ 的梯度为零，这正是线性回归的闭式解。 |
| 伪逆（Pseudoinverse） | “非方阵的求逆” | 通过 SVD 得到 $A^+ = V \Sigma^+ U^T$。为任意矩阵提供最小范数的最小二乘解，无论方阵或矩形矩阵、奇异与否。 |
| 条件数（Condition Number） | “答案有多可信” | $\kappa = \sigma_{\max} / \sigma_{\min}$。衡量对输入扰动的敏感度，大约损失 $\log_{10}(\kappa)$ 位精度。 |
| 岭回归（Ridge Regression） | “正则化最小二乘” | 求解 $(X^T X + \lambda I) w = X^T y$。加上 $\lambda I$ 改善条件性并使权重向零收缩，防止过拟合。 |
| 共轭梯度法（Conjugate Gradient） | “大矩阵的迭代 Ax=b” | 对称正定方程组的迭代求解器，至多 $n$ 步收敛。适用于因式分解成本过高的大型稀疏方程组。 |
| 超定方程组（Overdetermined System） | “数据比参数多” | $m\text{-by-}n$ 方程组中 $m > n$，不存在精确解。最小二乘法寻找最佳近似，每个回归问题都是这种情况。 |
| 回代法（Back Substitution） | “从下往上求解” | 对上三角方程组，先求解最后一个方程，再向前代入。$O(n^2)$。 |
| 前代法（Forward Substitution） | “从上往下求解” | 对下三角方程组，先求解第一个方程，再向后代入。$O(n^2)$。用于 LU 求解的 L 步骤。 |

## 延伸阅读(进一步阅读)

- [MIT 18.06：线性代数（Linear Algebra）](https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/)解线性方程组与矩阵分解的权力课程
- [数值线性代数（Numerical Linear Algebra）](https://people.maths.ox.ac.uk/trefethen/text.html)了解数值稳定性、条件性与算法失效原因的标准参考书
- [矩阵计算（Matrix Computations）](https://www.press.jhu.edu/books/title/10678/matrix-computations)专业的专业知识:
- [3Blue1Brown：逆矩阵（Inverse Matrices）](https://www.3blue1brown.com/lessons/inverse-matrices)直接观看展示求解$Ax = b$的几何意义
