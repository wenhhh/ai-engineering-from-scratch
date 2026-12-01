# 凸优化(曲优化)

> 凸问题只有一个谷底,神经网络却有数百万个.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 第 1 阶段，第 04 课（机器学习微积分，Calculus for ML）、第 08 课（优化，Optimization）
**Time:** ~90 分钟

## 学习目标 (学习目标)

- 使用定义、二阶导数及海森矩阵判断根据检验函数是否为凸函数
- 实现牛顿法,并将其二次收益速度与梯度下降比较
- 使用拉格朗日乘子求解约束优化问题,并解释KKT 条件
- 解释神经网络损失地形为什么不凸,以及 SGD为什么仍然能找到更好的解决方案

## 问题背景问题

第8课介绍梯度下降 (梯度下降) 动量 (动量) 和亚当. 这些优化器可以沿任何曲线向下移动,但没有保证. 在非凸形地形上,梯度下降可能落入很差的局部最小值,困在点,或永远振荡.

但是机器学习 (ML) 中的许多问题是凸的,例如线性归归归、逻辑归归、支持向量机 ((Support Vector Machine,SVM) 、最小绝对缩缩与选择算子 ((最小绝对缩小和选择运算器,LASSO) 和归――对这些问题,存在更强大的工具:具有数学保证的优化方法――凸的问题没有虚假的值谷底:每个局部最小是全局最小的最小――对于存在最小的光凸函数,采用适应步长的梯度下都收到了它――无需重启,无需学习调调气,也无需碰撞――

了解凸性有三个方面作用. 第一,它告诉你问题何时容易 (??) 什么时困难 (??) 什么时候不凸. 第二,它为凸问题提供牛顿法等更快的工具. 第三,它解释了穿越机器学习的概念:把正规化视为束,SVM中的偶数性以及深度学习在没有凸性带来的各种优质性时为什么仍然有效.

## 核心概念 (概念)

### 凸集(曲集)

若集合$S$中任意两点之间的线段也完全位于$S$,则$S$为了凸集.

| 凸集 | 非凸集 |
|---|---|
| **矩形**：内部任意两点的连线都留在内部 | **星形/月牙形**：内部两点之间的连线可能穿出集合 |
| **三角形**：所有内部点也满足同样性质 | **甜甜圈形/圆环**：孔洞使一些线段离开集合 |
| 任意两点间的线段都在集合内 | 某些点对之间的线段会离开集合 |

形式化检验:对于$S$中任意点 $x, y$和任意$t \in [0, 1]$点$tx + (1-t)y$也属于$S$,我知道.

凸集示例:
- 整条线,平面,整条线$\mathbb{R}^n$
- 球(圆盘、球体、超球体)
- 半空间:$\lbrace x : a^T x \le b \rbrace$
- 任意多个凸集的交交

非凸集示例:
- 甜甜圈形 (圆圈)
- 两个不相交的并集
- 任何有陷或洞穴的集合

### 凸函数(曲函数)

若函数$f$定义域是凸集,并且对于定义域内任意两点.$x, y$和任意$t \in [0, 1]$满足:

```math
f(tx + (1-t)y) \le t f(x) + (1-t) f(y)
```

几何意义:函数图像上任意两点之间的线段都位于图像上方,或与图像重合.

| 性质 | 凸函数 | 非凸函数 |
|---|---|---|
| **线段检验** | 图像上任意两点间的连线都在曲线**上方或与之重合** | 图像上某些点之间的连线会落到曲线**下方** |
| **形状** | 单个向上弯曲的碗形/谷地 | 多个峰谷，曲率正负混合 |
| **局部最小值** | 每个局部最小值都是全局最小值 | 可能存在高度不同的多个局部最小值 |

常见凸函数:
- $f(x) = x^2$子,子,子,子,子,子
- $f(x) = \lvert x \rvert$没有任何其他方法.
- $f(x) = e^x$它们是指数函数
- $f(x) = \max(0, x)$(修正线性单元,修改线性单元,ReLU,虽然是分段线性)
- $f(x) = -\log(x)$没有任何$x > 0$负对数
- 任意线性函数$f(x) = a^T x + b$,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,.

### 凸性检验 (曲性测试)

下面给出了三种实用检查,从最简单到最严格的.

**检验 1：二阶导数检验（一维）。**对于所有$x$城市有$f''(x) \ge 0$则$f$为凸函数――

- $f(x) = x^2$其他:$f''(x) = 2 \ge 0$,
- $f(x) = x^3$其他:$f''(x) = 6x$在$x < 0$时为负,非凸──
- $f(x) = e^x$其他:$f''(x) = e^x > 0$,

**检验 2：海森矩阵检验（多变量）。**对于所有$x$,海森矩阵 (Hessian Matrix)$H(x)$总是正确的,所以$f$为凸函数──海森矩阵是二阶偏导数构成的矩阵──

**检验 3：定义检验。**直接检查不等式$f(tx + (1-t)y) \le t f(x) + (1-t) f(y)$△适用于导数难以计算的函数──

### 凸性为何重要 (为什么曲性很重要)

凸优化的核心定理:

**对于凸函数，每个局部最小值都是全局最小值。**

这意味着梯度下降不会陷入不良的局部最小值中――它能够达到每一个最小值都有相同的损失值――对于存在的最小值的光滑凸函数,采用合适的步骤长度梯度下降保证收获至最佳值――

```mermaid
graph LR
    subgraph "凸：一个答案"
        direction TB
        C1["损失曲面没有虚假谷底"] --> C2["采用合适步长的梯度下降收敛到全局最小值"]
    end
    subgraph "非凸：许多陷阱"
        direction TB
        N1["损失曲面有多个峰谷"] --> N2["梯度下降可能困在局部最小值"]
        N2 --> N3["可能错过全局最小值"]
    end
```

得到了:
- 不需要随时重启
- 不需要复杂的学习率调度
- 可以证明收性,速度取决于函数性质
- 解是唯一的,除了平坦区域

### 机器学习中的凸与非凸 (ML中凸与非凸)

| 问题 | 是否凸？ | 原因 |
|---------|---------|-----|
| 线性回归（均方误差，Mean Squared Error，MSE） | 是 | 损失是权重的二次函数 |
| 逻辑回归 | 是 | 对数损失关于权重是凸的 |
| SVM（合页损失，Hinge Loss） | 是 | 线性函数的最大值 |
| LASSO（L1 回归） | 是 | 凸函数之和仍然凸 |
| 岭回归（L2） | 是 | 二次函数 + 二次函数 = 凸 |
| 神经网络（任意损失） | 否 | 非线性激活产生非凸地形 |
| k 均值聚类（k-means Clustering） | 否 | 存在离散分配步骤 |
| 矩阵分解（Matrix Factorization） | 否 | 存在未知量的乘积 |

使用凸损的线性模型是凸的. 一旦加入了带非线性激活的隐藏层,凸性就被破坏.

### 海森矩阵 (Hessian矩阵)

函数$f: \mathbb{R}^n \to \mathbb{R}$海洋矩阵$H$是由二阶偏导数组成的$n \times n$矩阵.

```math
H_{ij} = \frac{\partial^2 f}{\partial x_i \, \partial x_j}
```

对于$f(x, y) = x^2 + 3xy + y^2$其他:

```math
\begin{gathered}
\begin{aligned}
\frac{\partial f}{\partial x} &= 2x + 3y & \frac{\partial^2 f}{\partial x^2} &= 2 & \frac{\partial^2 f}{\partial x \, \partial y} &= 3 \\
\frac{\partial f}{\partial y} &= 3x + 2y & \frac{\partial^2 f}{\partial y \, \partial x} &= 3 & \frac{\partial^2 f}{\partial y^2} &= 2
\end{aligned} \\[8pt]
H = \begin{bmatrix} 2 & 3 \\ 3 & 2 \end{bmatrix}
\end{gathered}
```

海森矩阵揭示曲率信息:
- 函数在每个方向都向上曲,在这个点为凸
- 面向下曲,面向下曲,面向局部最大值
- 符号混合:点(点),某些方向向上曲,其他方向向下曲
- 值为零:对应方向平坦,即退化

为了满足凸性,海森矩阵必须处于正确的状态.$\ge 0$),不仅仅在某一点成立.

### 牛顿法 (牛顿法)

梯度下降使用一阶段信息,即梯度;牛顿法 (Newton's Method) 使用二阶段信息,即海森矩阵――它在当前点拟合二次近似,直接跳到该二次函数的最小值点――

```math
\begin{aligned}
\text{Update rule:} \quad & x_{\text{new}} = x - H^{-1} \cdot \text{gradient} \\
\text{Compare to gradient descent:} \quad & x_{\text{new}} = x - \text{lr} \cdot \text{gradient}
\end{aligned}
```

牛顿法使用海森矩阵的逆替标量学习率,根据局部曲率自动调整步长和方向.

```mermaid
graph TD
    subgraph "梯度下降"
        GD1["起点"] --> GD2["第 1 步"]
        GD2 --> GD3["第 2 步"]
        GD3 --> GD4["..."]
        GD4 --> GD5["约第 500 步：收敛"]
        GD_note["盲目沿梯度前进，需要许多小步"]
    end
    subgraph "牛顿法"
        NM1["起点"] --> NM2["第 1 步"]
        NM2 --> NM3["..."]
        NM3 --> NM4["约第 5 步：收敛"]
        NM_note["利用曲率选择最优步长"]
    end
```

优点:
- 在最小值附近的二次收,每步差异变为平方量级
- 不需要调学习率
- 尺度不变,无论如何参数化问题都适用

缺点:
- 计算海森矩阵需要$O(n^2)$存储,求逆成本为$O(n^3)$
- 对于拥有100万重的神经网络,这意味着$10^{12}$个元素与$10^{18}$下一个运算
- 对深度学习不实用

### 约束优化(限制优化)

无约束优化:在所有$x$上最小化$f(x)$,我知道.
约束优化:在满足约束的前提下最小化$f(x)$,我知道.

实际问题有限制. 你想最小化成本,但预算有限. 你想最小化错误,但模型复杂性有上限.

```mermaid
graph LR
    subgraph "无约束"
        U1["损失函数"] --> U2["无约束最小值：损失曲面的最低点"]
    end
    subgraph "有约束"
        C1["损失函数"] --> C2["约束最小值：可行域中的最低点"]
        C3["约束边界限制搜索空间"]
    end
```

### 拉格朗日乘子 (拉格朗日乘子)

拉格朗日乘子法 (拉格朗日乘子法) 将有约束问题转化为无约束问题.

问题:在$g(x) = 0$限制下最小化$f(x)$,我知道.

解法:引入新变量,即拉格朗日乘子 $\lambda$求解无约束问题:

```math
L(x, \lambda) = f(x) + \lambda g(x)
```

在解开处,$L$的梯度为零:

```math
\begin{aligned}
\frac{\partial L}{\partial x} &= \frac{\partial f}{\partial x} + \lambda \frac{\partial g}{\partial x} = 0 \\
\frac{\partial L}{\partial \lambda} &= g(x) = 0
\end{aligned}
```

几何直觉:在约束最小值处,$f$梯度必须与约束$g$如果不平行,可以沿着约束曲面移动,进一步减小.$f$,我知道.

```mermaid
graph LR
    A["f(x,y) 的等高线：同心椭圆"] --- S["解所在的点"]
    B["约束曲线 g(x,y) = 0"] --- S
    S --- C["在解处，f 的梯度与 g 的梯度平行"]
```

示例:在$x + y = 1$限制下,最小化$f(x,y) = x^2 + y^2$,我知道.

```math
\begin{aligned}
L &= x^2 + y^2 + \lambda(x + y - 1) \\[4pt]
\frac{\partial L}{\partial x} &= 2x + \lambda = 0 \implies x = -\lambda/2 \\
\frac{\partial L}{\partial y} &= 2y + \lambda = 0 \implies y = -\lambda/2 \\
\frac{\partial L}{\partial \lambda} &= x + y - 1 = 0 \\[4pt]
&\text{From first two: } x = y \\
&\text{Substituting: } 2x = 1, \text{ so } x = y = 0.5, \ \lambda = -1
\end{aligned}
```

直线 $x + y = 1$距离原点的最近点是$(0.5, 0.5)$,我知道.

### 条件 (KKT条件)

卡鲁什库恩塔克条件(卡鲁什-库恩-图克尔条件,KKT) 将拉格朗日乘子推广到不等式约束.

问题:在$g_i(x) \le 0$,我知道.$i = 1, \ldots, m$限制下最小化$f(x)$,我知道.

条件: 条件: 条件:

```math
\begin{aligned}
&\text{1. Stationarity:} && \frac{\partial f}{\partial x} + \sum_i \lambda_i \frac{\partial g_i}{\partial x} = 0 \\
&\text{2. Primal feasibility:} && g_i(x) \le 0 \quad \text{for all } i \\
&\text{3. Dual feasibility:} && \lambda_i \ge 0 \quad \text{for all } i \\
&\text{4. Complementary slackness:} && \lambda_i \, g_i(x) = 0 \quad \text{for all } i
\end{aligned}
```

关键是互补松(补充性:要么约束处于激活状态$g_i = 0$没有影响解解的约束对应$\lambda = 0$,我知道.

支持向量就是约束被激活的.$\lambda > 0$其他数据点$\lambda = 0$没有影响决策界限.

### 将正则化视为约束优化 (将正则化视为约束优化)

L1和L2正则化不是任意的小技巧,它们是改变形式的束优化问题.

**L2 正则化（岭回归，Ridge）：**

```math
\begin{aligned}
&\text{minimize } \text{Loss}(w) \text{ subject to } \lVert w \rVert^2 \le t \\[4pt]
&\text{Equivalent unconstrained form:} \\
&\text{minimize } \text{Loss}(w) + \lambda \lVert w \rVert^2
\end{aligned}
```

约束 $\lVert w \rVert^2 \le t$定义一个球,二维为圆,三维为球体――解在损失等高线第一次接触球的位置――

**L1 正则化（LASSO）：**

```math
\begin{aligned}
&\text{minimize } \text{Loss}(w) \text{ subject to } \lVert w \rVert_1 \le t \\[4pt]
&\text{Equivalent unconstrained form:} \\
&\text{minimize } \text{Loss}(w) + \lambda \lVert w \rVert_1
\end{aligned}
```

约束 $\lVert w \rVert_1 \le t$定义一个形,即二维中旋转后的正方形.

| 性质 | L2 约束（圆） | L1 约束（菱形） |
|---|---|---|
| **约束形状** | 圆，高维为球 | 菱形，二维中旋转后的正方形 |
| **损失等高线接触位置** | 光滑边界，圆上的任意一点 | 与坐标轴对齐的顶角 |
| **解的行为** | 权重较小但不为零 | 部分权重恰好为零，即稀疏 |
| **结果** | 权重收缩 | 特征选择 |

这解释了为什么L1产生稀疏模型,即进行特征选择,而L2只缩小权重.

### 对偶性 (双性)

每个约束优化问题 (原始问题,初级) 有一个对应问题 (对偶问题,双重问题) 对于凸问题,原始问题和偶问题具有相同的最佳优势,这就是强对偶性 (强对偶问题) 强的二元性 (强对偶问题) △

拉格朗日对偶函数:

```math
\begin{aligned}
&\text{Primal:} && \text{minimize } f(x) \text{ subject to } g(x) \le 0 \\
&\text{Lagrangian:} && L(x, \lambda) = f(x) + \lambda g(x) \\
&\text{Dual function:} && d(\lambda) = \min_x L(x, \lambda) \\
&\text{Dual problem:} && \text{maximize } d(\lambda) \text{ subject to } \lambda \ge 0
\end{aligned}
```

对偶尔性的重要性:
- 偶尔的问题有时比原始问题更容易解决
- 通过对偶尔形式求解,其中问题依赖于数据点之间的点积,从而支持核技巧 (Kernel Trick)
- 偶数问题给出原始最佳值的下界限,有助于检查解质量

具体到SVM:

```
原始问题： 寻找 w, b，使其 最大化 间隔 2/||w|| 满足约束
        y_i(w^T x_i + b) >= 1 对所有 i

对偶问题：   最大化 sum(alpha_i) - 0.5 * sum_ij(alpha_i * alpha_j * y_i * y_j * x_i^T x_j)
        满足约束 alpha_i >= 0 且 sum(alpha_i * y_i) = 0

对偶问题只涉及点积 x_i^T x_j。
将 x_i^T x_j 替换为 K(x_i, x_j)，便得到核技巧。
```

### 深度学习为何在非凸条件下仍然有效 ((为什么深度学习不过不合性都能有效)

根据各种经典衡量标准,优化它们应失败.

**大多数局部最小值已经足够好。**在高维空间中,随机临界点 (梯度为零的点) 绝大多数是点,而不是局部最小值.少数存在的局部最小值,其损失通常接近全局最小值.

**真正的障碍是鞍点，而不是局部最小值。**在有$n$在个参数函数中,点同时具有正曲率和负曲率方向.$n$个特征值全部为正 (局部最小值) 的概率大约是$2^{-n}$几乎所有的临界点都是点,SGD的噪音有助于逃离它们.

**过参数化使地形更平滑。**参数更多于训练样本网络,损失曲面更平滑,连接性更好. 较宽的网络具有较少的不良局部最小值.

**损失地形结构：**

| 性质 | 低维空间 | 高维空间 |
|---|---|---|
| **地形** | 许多孤立的峰谷 | 平滑相连的谷地 |
| **最小值** | 许多孤立的局部最小值 | 很少有不良局部最小值，大多接近最优 |
| **搜索** | 难以找到全局最小值 | 许多路径通向较好的解 |
| **临界点** | 局部最小值与鞍点混合 | 绝大多数是鞍点，而非局部最小值 |

**随机噪声起到隐式正则化作用。**小批量 SGD 增加噪音会阻止优化停留在尖最小值――尖最小值容易过适应,平坦最小值则有助于泛化――噪音使优化偏向损失地形中的平坦区域――

### 实践中的二阶方法 (二级方法)

纯牛顿法不适用于大型模型,但一些近似方法可以使二阶段信息变得可用.

**有限内存 BFGS（Limited-memory BFGS，L-BFGS）：**使用最近 $m$根据海域矩阵的不同程度,$O(n^2)$降为$O(mn)$△适合参数规模不超过大约10,000的问题,用于经典机器学习,如逻辑归归、条件随机场,而不是深度学习.

**自然梯度（Natural Gradient）：**使用费舍尔信息矩阵 (Fisher Information Matrix,对数似的期望海森矩阵) 替代标准海森矩阵,以考虑概率分布的几何结构.

**无海森矩阵优化（Hessian-free Optimization）：**使用共梯度求解 $Hx = g$始终不显然构成$H$需要海森矩阵和向量乘法,它可以通过自动微分在$O(n)$时间内计算.

**对角近似（Diagonal Approximations）：**亚当的二阶段矩阵对海森矩阵对角线的对角近似性.

| 方法 | 内存 | 每步成本 | 适用场景 |
|--------|--------|--------------|-------------|
| 梯度下降 | $O(n)$ | $O(n)$ | 基线方法、大型模型 |
| 牛顿法 | $O(n^2)$ | $O(n^3)$ | 小型凸问题 |
| L-BFGS | $O(mn)$ | $O(mn)$ | 中型凸问题 |
| Adam | $O(n)$ | $O(n)$ | 深度学习默认选择 |
| K-FAC | $O(n)$ | 每层 $O(n)$ | 研究、大批量训练 |

```figure
convex-vs-nonconvex
```

## 动手实现(建立它)

### 第1步:凸性检查器 (步骤1:曲度检查器)

编写函数,通过采样点并检查凸性定义,对凸性进行经验检查.

```python
import random
import math

def check_convexity(f, dim, bounds=(-5, 5), samples=1000):
    violations = 0
    for _ in range(samples):
        x = [random.uniform(*bounds) for _ in range(dim)]
        y = [random.uniform(*bounds) for _ in range(dim)]
        t = random.uniform(0, 1)
        mid = [t * xi + (1 - t) * yi for xi, yi in zip(x, y)]
        lhs = f(mid)
        rhs = t * f(x) + (1 - t) * f(y)
        if lhs > rhs + 1e-10:
            violations += 1
    return violations == 0, violations
```

### 第2步:二维牛顿法 (步骤2:牛顿的方法为2D)

使用显式海森矩阵实现牛顿法,并与梯度下降相比收速度.

```python
def newtons_method(f, grad_f, hessian_f, x0, steps=50, tol=1e-12):
    x = list(x0)
    history = [x[:]]
    for _ in range(steps):
        g = grad_f(x)
        H = hessian_f(x)
        det = H[0][0] * H[1][1] - H[0][1] * H[1][0]
        if abs(det) < 1e-15:
            break
        H_inv = [
            [H[1][1] / det, -H[0][1] / det],
            [-H[1][0] / det, H[0][0] / det],
        ]
        dx = [
            H_inv[0][0] * g[0] + H_inv[0][1] * g[1],
            H_inv[1][0] * g[0] + H_inv[1][1] * g[1],
        ]
        x = [x[0] - dx[0], x[1] - dx[1]]
        history.append(x[:])
        if sum(gi ** 2 for gi in g) < tol:
            break
    return history
```

### 第3步:拉格朗日乘子求解器(步骤3:拉格兰奇乘法解决器)

对于拉格朗日函数使用梯度下降,求解约束优化问题.

```python
def lagrange_solve(f_grad, g_val, g_grad, x0, lr=0.01,
                   lr_lambda=0.01, steps=5000):
    x = list(x0)
    lam = 0.0
    history = []
    for _ in range(steps):
        fg = f_grad(x)
        gv = g_val(x)
        gg = g_grad(x)
        x = [
            xi - lr * (fgi + lam * ggi)
            for xi, fgi, ggi in zip(x, fg, gg)
        ]
        lam = lam + lr_lambda * gv
        history.append((x[:], lam, gv))
    return history
```

### 第4步:比较一阶段与二阶段方法 (第4步:比较一级与二级)

在同一二次函数上运行梯度下降和牛顿法,统计收步数.

```python
def quadratic(x):
    return 5 * x[0] ** 2 + x[1] ** 2

def quadratic_grad(x):
    return [10 * x[0], 2 * x[1]]

def quadratic_hessian(x):
    return [[10, 0], [0, 2]]
```

牛顿法将在1步内收,因为它对二次函数是精确的.

## 实际应用 (使用它)

选择机器学习模型和求解器时,可以直接应用凸性分析.

对于凸问题:
- 使用专门的求解器,如 liblinear、CVXPY、采用方法='L-BFGS-B'的cipy.optimize.minimize
- 预期得到唯一的全局解
- 二阶段方法实用且快速

对于非凸问题:
- 使用一阶方法,如SGD、亚当
- 接受依赖初始化和随机性这一事实
- 使用过参数化,噪音和学习率调度作为隐式正规化
- 不要浪费时间寻找全局最小值,更好的局部最小值已经足够

```python
from scipy.optimize import minimize

result = minimize(
    fun=lambda w: sum((y - X @ w) ** 2) + 0.1 * sum(w ** 2),
    x0=np.zeros(d),
    method='L-BFGS-B',
    jac=lambda w: -2 * X.T @ (y - X @ w) + 0.2 * w,
)
```

对于SVM,对偶尔形式使你能够使用核技巧:

```python
from sklearn.svm import SVC

svm = SVC(kernel='rbf', C=1.0)
svm.fit(X_train, y_train)
print(f"Support vectors: {svm.n_support_}")
```

## 练习(练习)

1. **凸性示例集。**使用检查器测试以下函数的凸性:$f(x) = x^4$,我知道.$f(x) = \sin(x)$,我知道.$f(x,y) = x^2 + y^2$,我知道.$f(x,y) = xy$,我知道.$f(x) = \max(x, 0)$解释每个结果为何合理

2. **牛顿法与梯度下降竞速。**从起点$(10, 10)$发出,在$f(x,y) = 50x^2 + y^2$上运行两种方法. 它们需要多少步骤才能达到损失<1e-10?条件数量 ((海矩阵最大和最小特征值的比率)

3. **拉格朗日乘子的几何意义。**在$x + 2y = 4$限制下最小化$f(x,y) = (x-3)^2 + (y-3)^2$查解处$f$的梯度是否与$g$梯度平行,以验证结果.

4. **正则化约束。**实现L1 约束优化:在$\lvert x \rvert + \lvert y \rvert \le 1$下最小化$(x-3)^2 + (y-2)^2$△展示解一个坐标等于零,即形约束带来的稀疏性.

5. **海森矩阵特征值分析。**计算罗森布洛克函数在 (1,1) 和 (-1,1) 处的海森矩阵,并计算两处的特征值.特征值揭示了最小值附近和最小值远处时曲率的区别?

### 提示(提示)

**练习 1。**在运行中`check_convexity`前先预测 每个结果: 一维情形看 $f''(x)$对于 对于 对于 对于 对于 对于 对于 对于 对于 对于 对于 对于 对于 对于 对于 对于 对于 对于 对于 对于 对于 对于 对于 对于 对于 对于 对于 对于 对于 对于 对于 对于 对于 对于 对于 对于 对于 对于 对于 对于 对于 对于 对于 对于 对于 对于 对于 对于 对于 对于 对于 对于 对于 对于 对于 对于 对于 对于 对于 对于 对于 对于 对于 对于 对于 对于 对于 对于 对于 对于                                                                                                                                                                                                                                                                                                                                                                                  $f(x,y) = xy$森矩阵的特征值为1和 -1,因此检查器必须报告它不是凸函数.

**练习 2。**使用 $f$梯度和海森矩阵调节`optimize_gd`和 `newtons_method`牛顿法对二次函数只需要一个步骤即可求解.$50x^2$存在,学习率必须小于$2/100$为了$y$方向移动缓慢――改用$100x^2$再次一次并统计步数.

**练习 3。**取 $g(x,y) = x + 2y - 4$调用`lagrange_solve`在解处检查$x + 2y = 4$并检查$\nabla f = (2(x-3), 2(y-3))$是否是$\nabla g = (1, 2)$它们的数量.

**练习 4。**无约束最小值 (3, 2) 位于形外,因此答案在它的边界上.$\lvert x \rvert + \lvert y \rvert \le 1$△检查结果是否在等号意义下满足约束,并与`demo_regularization_geometry`对于比较.

**练习 5。**在每个调节点`rosenbrock_hessian`结果将传递给我们`hessian_eigenvalues_2d`△在 (1, 1) 处的两个特征值都是正值和比值很大,说明山谷在一个方向上长得狭窄而在另一个方向上平坦.

## 关键术语(关键条款)

| 术语 | 含义 |
|------|---------------|
| 凸集（Convex Set） | 集合内任意两点间的线段都留在集合内 |
| 凸函数（Convex Function） | 图像上任意两点的连线位于图像上方或与之重合；等价地，海森矩阵处处半正定 |
| 局部最小值（Local Minimum） | 比所有邻近点更低的点。对于凸函数，每个局部最小值都是全局最小值 |
| 全局最小值（Global Minimum） | 函数在整个定义域上的最低点 |
| 海森矩阵（Hessian Matrix） | 所有二阶偏导数组成的矩阵，编码曲率信息 |
| 半正定（Positive Semidefinite） | 矩阵的所有特征值均非负，是“二阶导数 >= 0”的多维对应概念 |
| 条件数（Condition Number） | 海森矩阵最大与最小特征值之比。条件数大意味着谷地狭长、梯度下降缓慢 |
| 牛顿法（Newton's Method） | 使用海森矩阵的逆确定步长和方向的二阶优化器，在最小值附近二次收敛 |
| 拉格朗日乘子（Lagrange Multiplier） | 为将约束优化转化为无约束优化而引入的变量 |
| KKT 条件（KKT Conditions） | 不等式约束下最优性的必要条件，是拉格朗日乘子的推广 |
| 互补松弛（Complementary Slackness） | 在解处，要么约束激活，要么其乘子为零；两者绝不同时非零 |
| 对偶性（Duality） | 每个约束问题都有对应的对偶问题。对于凸问题，两者最优值相同 |
| 强对偶性（Strong Duality） | 原始与对偶最优值相等，对满足 Slater 条件的凸问题成立 |
| L-BFGS | 近似二阶方法，存储最近 $m$ 次梯度差，而非完整海森矩阵 |
| 鞍点（Saddle Point） | 梯度为零，但在某些方向为最小值、其他方向为最大值的点 |
| 过参数化（Overparameterization） | 参数数量多于训练样本，使损失地形平滑并减少不良局部最小值 |

## 延伸阅读(进一步阅读)

- [Boyd 与 Vandenberghe：凸优化（Convex Optimization）](https://web.stanford.edu/~boyd/cvxbook/)标准教材,可在线免费获取
- [Bottou、Curtis、Nocedal：大规模机器学习的优化方法（Optimization Methods for Large-Scale Machine Learning，2018）](https://arxiv.org/abs/1606.04838)连接凸优化理论与深度学习实践
- [Choromanska 等：多层网络的损失曲面（The Loss Surfaces of Multilayer Networks，2015）](https://arxiv.org/abs/1412.0233)解释:非凸神经网络地形为什么看不到那么糟糕
- [Nocedal 与 Wright：数值优化（Numerical Optimization）](https://link.springer.com/book/10.1007/978-0-387-40065-5)牛顿法、L-BFGS 和约束优化全面参考书
