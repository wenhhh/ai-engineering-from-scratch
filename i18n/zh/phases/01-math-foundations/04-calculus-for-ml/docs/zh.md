# 面向机器学习的微积分(机器学习计算)

> 导数指出下坡方向,神经网络便能根据此学习.

**Type:** Learn
**Language:**字符串
**Prerequisites:** 阶段 1，第 01–03 课
**Time:** ~60 分钟

## 学习目标 (学习目标)

- 计算常见机器学习函数的数值导数 (数值导数) 和解析导数 (解析导数) 分析导数),包括$x^2$,和交叉
- 从零实现梯度下降 (从零实现梯度下降) 降低一维、二维损失函数
- 推导线性回归模型的梯度,通过手动更新权重训练模型
- 解释海森矩阵(赫西亚矩阵) 泰勒级数近似(泰勒系列近似)及其与优化方法的联系

## 问题问题问题

一个神经网络可能有数百万个权重,每个权重都像调节旋转.你需要判断每个旋转应该转向哪个方向,才能让模型少错一点.微积分给出了这个方向.

没有微积分,训练神经网络就只能随时尝试修改并期望好结果.

## 核心概念 (概念)

### 什么是导数?什么是衍生值?

导数(衍生) 衡量变化率──对于函数$y = f(x)$导数$f'(x)$告诉你:将$x$改变一点点,$y$会变化多少?

从几何上看,导数是曲线在某个点切线的斜率.

**$f(x) = x^2$：**

| $x$ | $f(x)$ | $f'(x)$，斜率 |
|---|------|---------------|
| 0 | 0 | 0，切线水平，位于底部 |
| 1 | 1 | 2 |
| 2 | 4 | 4，该点的切线斜率 |
| 3 | 9 | 6 |

$x=2$时,斜率为4...如果$x$转向右移动一点,$y$增加了4倍左右的移动量.$x=0$时斜率为0,此时位于碗状曲线的底部.

形式化定义:

```math
f'(x) = \lim_{h \to 0} \frac{f(x + h) - f(x)}{h}
```

在代码中,不直接计算极限,而是使用很小的.$h$这就是数值导数.

### 偏导数:每次只改变一个变量

实际函数往往有多个输入,神经网络的损失依赖于数千个权重.偏导数.

```math
\begin{aligned}
f(x, y) &= x^2 + 3xy + y^2 \\[4pt]
\frac{\partial f}{\partial x} &= 2x + 3y \quad \text{(treat } y \text{ as a constant)} \\
\frac{\partial f}{\partial y} &= 3x + 2y \quad \text{(treat } x \text{ as a constant)}
\end{aligned}
```

每个偏向都回答说:只要改变权重,损失会如何变化?

### 梯度:所有偏导数组成的向量

梯度 (梯度) 将所有偏向数组合成一个向量.$f(x, y, z)$度为:

```math
\nabla f = \left[ \frac{\partial f}{\partial x}, \frac{\partial f}{\partial y}, \frac{\partial f}{\partial z} \right]
```

梯度指向函数上升的最快方向――要最小化函数,就朝相反方向走――

**$f(x,y) = x^2 + y^2$ 的等高线图（Contour plot）：**

这个函数形成碗形曲面,等高线是一个组同心圆,最小值位于 (0, 0) ⋅

| 点 | $\nabla f$ | $-\nabla f$，下降方向 |
|-------|--------|----------------------------|
| (1, 1) | [2, 2]，指向上坡，远离最小值 | [-2, -2]，指向下坡，靠近最小值 |
| (0, 0) | [0, 0]，梯度为零，位于最小值 | [0, 0] |

这就是梯度下降的直观图景:计算梯度,取反,再迈一步.

### 与优化的联系 (与优化的联系)

训练神经网络就是一个优化 (优化) 问题――损失函数 (损失函数)$L(w_1, w_2, \ldots, w_n)$测量模型的错误是严重的,目标是将其最小化.

```text
梯度下降更新规则：

  w_new = w_old - learning_rate * dL/dw

对每个权重：
  1. 计算损失对该权重的偏导数
  2. 从权重中减去偏导数乘以一个较小系数的值
  3. 重复
```

学习率 (学习率) 控制步长――太大容易超越目标,太小则进展缓慢――

**损失地形（Loss landscape）的一维切片：**

随着权重$w$变化,损失函数$L(w)$形成有峰有谷的曲线.

| 特征 | 说明 |
|---------|-------------|
| 全局最小值（Global minimum） | 整条曲线的最低点，即最佳解 |
| 局部最小值（Local minimum） | 比周围低，但不是全局最低的谷底 |
| 斜率（Slope） | 梯度下降从初始点沿斜率指示的下坡方向前进 |

梯度下降沿斜率下坡,可能停在局部最小值.

### 数值导数与解析导数 (数值与分析衍生品)

计算导数有两种方法.

解析求导:手动应用微积分规则――例如$f(x) = x^2$的导数是$f'(x) = 2x$结果精确,计算快.

数值求导:利用定义近似导数──取很小的$h$计算$f(x+h)$和 $f(x-h)$求差值

```text
数值方法（中心差分）：

f'(x) ~= f(x + h) - f(x - h)
          -----------------------
                  2h

实践中 h = 0.0001 通常效果不错
```

数值导数较慢,但适用于任意函数;解析导数计算快,但需要推导公式――神经网络框架采用第三种方式:自动微分――自动分分分,根据机械规则计算精确导数――阶段3将介绍它――

### 手算简单函数的导数(简单函数的衍生函数手动使用)

在机器学习中出现的导数如下:

```text
函数            导数             应用位置
--------        ----------       -------
f(x) = x^2     f'(x) = 2x      损失函数（MSE）
f(x) = wx + b  f'(w) = x        线性层，对权重的梯度
                f'(b) = 1        线性层，对偏置的梯度
                f'(x) = w        线性层，对输入的梯度
f(x) = e^x     f'(x) = e^x     Softmax、注意力
f(x) = ln(x)   f'(x) = 1/x     交叉熵损失（Cross-entropy loss）
f(x) = 1/(1+e^-x)  f'(x) = f(x)(1-f(x))   Sigmoid 激活函数
```

对于$f(x) = x^2$其他:

```text
f(x) = x^2    f'(x) = 2x

  x    f(x)   f'(x)   含义
  -2    4      -4      斜率为负，函数递减
  -1    1      -2      斜率为负，函数递减
   0    0       0      斜率为零，处于最小值
   1    1       2      斜率为正，函数递增
   2    4       4      斜率为正，函数递增
```

对于$f(w) = wx + b$令$x=3$,我知道.$b=1$其他:

```text
f(w) = 3w + 1    f'(w) = 3

对 w 的导数就是 x。
x 较大时，w 的小幅变化会引起输出的较大变化。
```

### 链式法则 (链条规则)

函数复合时,链式法则 (链条规则) 告诉我们如何求导.

```text
若 y = f(g(x))，则 dy/dx = f'(g(x)) * g'(x)

示例： y = (3x + 1)^2
  外层： f(u) = u^2       f'(u) = 2u
  内层： g(x) = 3x + 1    g'(x) = 3
  dy/dx = 2(3x + 1) * 3 = 6(3x + 1)
```

神经网络是一个串的函数:输入 -> 线性层 -> 激活函数 -> 线性层 -> 激活函数 -> 损失――反向传播(反向传播) 就是从输出到输入反复应用链式法则,这便是整个算法的核心――

### 海森矩阵 (Hessian Matrix)

梯度告诉你斜率,海森矩阵则告诉你曲率 (曲率) ⋅

海森矩阵由二阶偏导数组成.$f(x_1, x_2, \ldots, x_n)$其他$(i, j)$个元素为:

```math
H_{ij} = \frac{\partial^2 f}{\partial x_i \, \partial x_j}
```

对于二元函数$f(x, y)$其他:

```math
H = \begin{bmatrix} \dfrac{\partial^2 f}{\partial x^2} & \dfrac{\partial^2 f}{\partial x \, \partial y} \\[8pt] \dfrac{\partial^2 f}{\partial y \, \partial x} & \dfrac{\partial^2 f}{\partial y^2} \end{bmatrix}
```

**在驻点（Critical point），即梯度为 0 的位置，海森矩阵可以告诉你：**

| 海森矩阵性质 | 含义 | 曲面示例 |
|-----------------|---------|-----------------|
| 正定（Positive definite），所有特征值 > 0 | 局部最小值 | 开口向上的碗 |
| 负定（Negative definite），所有特征值 < 0 | 局部最大值 | 开口向下的碗 |
| 不定（Indefinite），特征值有正有负 | 鞍点（Saddle point） | 马鞍形曲面 |

**示例：** $f(x, y) = x^2 - y^2$函数是一个形状函数.

```text
df/dx = 2x       df/dy = -2y
d^2f/dx^2 = 2    d^2f/dy^2 = -2    d^2f/dxdy = 0

H = | 2   0 |
    | 0  -2 |

特征值：2 和 -2，一正一负
--> (0, 0) 是鞍点
```

对于碗状函数$f(x, y) = x^2 + y^2$其他:

```text
H = | 2  0 |
    | 0  2 |

特征值：2 和 2，均为正
--> (0, 0) 是局部最小值点
```

**海森矩阵为何对机器学习重要：**

牛顿法 (Newton's method) 利用海森矩阵选择比梯度下降更合适的优化步长.

```math
\begin{aligned}
\text{Newton's update:} \quad & w_{\text{new}} = w_{\text{old}} - H^{-1} \cdot \text{gradient} \\
\text{Gradient descent:} \quad & w_{\text{new}} = w_{\text{old}} - \text{lr} \cdot \text{gradient}
\end{aligned}
```

牛顿法收更快,因为海森矩阵会对梯度重新缩放:方向的步子较小,平缓方向的步子较大.

代价在于:对含量$N$个参数的神经网络,海森矩阵大小为$N \times N$△100万参数模型需要包含100亿元素的矩阵,因此必须使用近似方法.

| 方法 | 使用的信息 | 成本 | 收敛速度 |
|--------|-------------|------|-------------|
| 梯度下降（Gradient descent） | 仅一阶导数 | 每步 $O(N)$ | 慢，线性收敛 |
| 牛顿法（Newton's method） | 完整海森矩阵 | 每步 $O(N^3)$ | 快，二次收敛 |
| L-BFGS | 利用梯度历史近似海森矩阵 | 每步 $O(N)$ | 中等，超线性收敛 |
| Adam | 逐参数自适应学习率，近似对角海森矩阵 | 每步 $O(N)$ | 中等 |
| 自然梯度（Natural gradient） | 费舍尔信息矩阵（Fisher information matrix），统计意义上的海森矩阵 | 每步 $O(N^2)$ | 快 |

在实践中,Adam是深度学习的默认优化器. 它跟踪各参数梯度的移动平均值与方差,以低成本接近二阶信息.

### 泰勒级数近似 (Taylor系列近似)

任意光滑函数可以在局部使用多项式近似:

```math
f(x + h) = f(x) + f'(x)\,h + \frac{1}{2} f''(x)\,h^2 + \frac{1}{6} f'''(x)\,h^3 + \cdots
```

保持的项越多,近似通常越好,但这只适用于点.$x$附近的

**泰勒级数为何对机器学习重要：**

- **一阶泰勒近似对应梯度下降。**使用 $f(x + h) \approx f(x) + f'(x) h$时,在做线性近似中,梯度下降通过最小化这个线性模型,选择$h = -\text{lr} \cdot f'(x)$,我知道.

- **二阶泰勒近似对应牛顿法。**使用 $f(x + h) \approx f(x) + f'(x) h + \frac{1}{2} f''(x) h^2$能得到第二个模型.$h = -f'(x)/f''(x)$牛顿步,即牛顿步.

- **损失函数设计。**均方差距 (MSE) 和交叉 (交叉) 跨性 (Cross-entropy) 是光滑的,因此表现的性质良好.

```text
近似阶数               描述的信息          优化方法
-------------------    -----------------   -------------------
零阶（常数）           只有函数值          随机搜索
一阶（线性）           斜率                梯度下降
二阶（二次）           曲率                牛顿法
更高阶                 更细致的结构        机器学习中很少使用
```

关键认识是:所有基于梯度的优化,实际上都在局部近似损失函数上,再向该近似的最小值进步.

### 机器学习中的积分(ML中的整体)

导数给出变化率,积分(整体) 则计算积分量,也就是曲线下面积──

机器学习中很少有手数积分,但相关概念随处可见:

**概率（Probability）。**对于概率密度为$p(x)$的连续随机变量:

```math
P(a < X < b) = \int_a^b p(x) \, dx
```

概率密度曲线在$a$与$b$之间的面积,就是变量落入该区间的概率.

**期望值（Expected value）。**根据概率加权的平均结果:

```math
\mathbb{E}[f(X)] = \int f(x) \, p(x) \, dx
```

数据分布上的预期损失是一个积分――训练最小化是它的经验近似――

**KL 散度（KL divergence）。**衡量两个分布的差异:

```math
\mathrm{KL}(p \,\|\, q) = \int p(x) \log \frac{p(x)}{q(x)} \, dx
```

根据"论"的定义, 论的含义是:

**归一化常数（Normalization constants）。**贝叶斯推断中:

```math
p(w \mid \text{data}) = \frac{p(\text{data} \mid w) \, p(w)}{\int p(\text{data} \mid w) \, p(w) \, dw}
```
分母是对所有可能参数值的积分. 它往往难以直接求解,因此会使用马尔可夫链蒙特卡洛 (MCMC) 和变分推断 (变分推断) 等近似方法.

| 积分概念 | 机器学习中的应用 |
|-----------------|----------------------|
| 曲线下面积 | 根据密度函数计算概率 |
| 期望值 | 损失函数、风险最小化（Risk minimization） |
| KL 散度 | VAE、策略优化（Policy optimization）、蒸馏 |
| 归一化 | 贝叶斯后验（Posterior）、Softmax 分母 |
| 边际似然（Marginal likelihood） | 模型比较、证据下界（ELBO） |

### 计算图中的多元链式法则 (在计算图中多变量链规则)

链式法则不仅适用于串联的标量函数――神经网络中的变量会分叉,也会汇合――下面展示了一个简单的前向传播中导数对应的计算路径:

```mermaid
graph LR
    x["x（输入）"] -->|"*w"| z1["z1 = w*x"]
    z1 -->|"+b"| z2["z2 = w*x + b"]
    z2 -->|"sigmoid"| a["a = sigmoid(z2)"]
    a -->|"损失函数"| L["L = -(y*log(a) + (1-y)*log(1-a))"]
```

反向传播从右向左计算梯度:

```mermaid
graph RL
    dL["dL/dL = 1"] -->|"dL/da"| da["dL/da = -y/a + (1-y)/(1-a)"]
    da -->|"da/dz2 = a(1-a)"| dz2["dL/dz2 = dL/da * a(1-a)"]
    dz2 -->|"dz2/dw = x"| dw["dL/dw = dL/dz2 * x"]
    dz2 -->|"dz2/db = 1"| db["dL/db = dL/dz2 * 1"]
```

每条箭头应乘以局部导数 (局部衍生) 任意参数的梯度,是从损失到参数的路径上所有局部导数的乘积.

反向传播的全部核心就是:沿计算图 (计算图) 从输出到输入,系统地应用链式法则.

### 雅可比矩阵 (雅可比矩阵)

函数将向量映射到向量时,例如神经网络的一层,其导数是一个矩阵.

对于$f: \mathbb{R}^n \to \mathbb{R}^m$,可比矩阵$J$的形状为$m \times n$其他:

| 分量 | $x_1$ | $x_2$ | ... | $x_n$ |
|---|---|---|---|---|
| $f_1$ | $\partial f_1/\partial x_1$ | $\partial f_1/\partial x_2$ | ... | $\partial f_1/\partial x_n$ |
| $f_2$ | $\partial f_2/\partial x_1$ | $\partial f_2/\partial x_2$ | ... | $\partial f_2/\partial x_n$ |
| ... | ... | ... | ... | ... |
| $f_m$ | $\partial f_m/\partial x_1$ | $\partial f_m/\partial x_2$ | ... | $\partial f_m/\partial x_n$ |

你不必算神经网络的可比矩阵,PyTorch会处理.$\mathbb{R}^n$映射到$\mathbb{R}^m$像一个子一样.$m \times n$通过该矩阵的转移向后传播.

### 为什么对神经网络很重要?

网络中每个重量都得到一个梯度,指出如何调整重量以减少损失.

```mermaid
graph LR
    subgraph Forward["前向传播（Forward Pass）"]
        I["输入"] --> W1["W1"] --> R["relu"] --> W2["W2"] --> S["softmax"] --> L["损失"]
    end
```

```mermaid
graph RL
    subgraph Backward["反向传播（Backward Pass）"]
        dL["dL/dloss"] --> dW2["dL/dW2"] --> d2["..."] --> dW1["dL/dW1"]
    end
```

每个权重更新:
- `W1 = W1 - lr * dL/dW1`
- `W2 = W2 - lr * dL/dW2`

转向传播计算预测和损失,反向传播计算损失对每个权重的梯度,然后让所有权重向下坡方向走一小步.

```figure
derivative-tangent
```

## 动手实现(建立它)

### 步骤1:从零实现数值导数(从零开始的数值衍生)

```python
def numerical_derivative(f, x, h=1e-7):
    return (f(x + h) - f(x - h)) / (2 * h)

def f(x):
    return x ** 2

for x in [-2, -1, 0, 1, 2]:
    numerical = numerical_derivative(f, x)
    analytical = 2 * x
    print(f"x={x:2d}  f'(x) numerical={numerical:.6f}  analytical={analytical:.1f}")
```

数值导数与解析导数在小数点后多位相吻合.

### 步骤 2:偏导数与梯度 (部分衍生和梯度)

```python
def numerical_gradient(f, point, h=1e-7):
    gradient = []
    for i in range(len(point)):
        point_plus = list(point)
        point_minus = list(point)
        point_plus[i] += h
        point_minus[i] -= h
        partial = (f(point_plus) - f(point_minus)) / (2 * h)
        gradient.append(partial)
    return gradient

def f_multi(point):
    x, y = point
    return x**2 + 3*x*y + y**2

grad = numerical_gradient(f_multi, [1.0, 2.0])
print(f"Numerical gradient at (1,2): {[f'{g:.4f}' for g in grad]}")
print(f"Analytical gradient at (1,2): [2*1+3*2, 3*1+2*2] = [{2*1+3*2}, {3*1+2*2}]")
```

### 步骤3:用梯度下降寻找f(x) = x^2的最小值(渐进下降)

```python
x = 5.0
lr = 0.1
for step in range(20):
    grad = 2 * x
    x = x - lr * grad
    print(f"step {step:2d}  x={x:8.4f}  f(x)={x**2:10.6f}")
```

从$x=5$开始,每一步都会接近最小值点.$x=0$,我知道.

### 步骤 4:二维函数的梯度下降 (在2D函数上渐进下降)

```python
def f_2d(point):
    x, y = point
    return x**2 + y**2

point = [4.0, 3.0]
lr = 0.1
for step in range(30):
    grad = numerical_gradient(f_2d, point)
    point = [p - lr * g for p, g in zip(point, grad)]
    loss = f_2d(point)
    if step % 5 == 0 or step == 29:
        print(f"step {step:2d}  point=({point[0]:7.4f}, {point[1]:7.4f})  f={loss:.6f}")
```

### 步骤5:对比数值导数与解析导数 (比较数值导数和分析导数)

```python
import math

test_functions = [
    ("x^2",      lambda x: x**2,          lambda x: 2*x),
    ("x^3",      lambda x: x**3,          lambda x: 3*x**2),
    ("sin(x)",   lambda x: math.sin(x),   lambda x: math.cos(x)),
    ("e^x",      lambda x: math.exp(x),   lambda x: math.exp(x)),
    ("1/x",      lambda x: 1/x,           lambda x: -1/x**2),
]

x = 2.0
print(f"{'Function':<12} {'Numerical':>12} {'Analytical':>12} {'Error':>12}")
print("-" * 50)
for name, f, df in test_functions:
    num = numerical_derivative(f, x)
    ana = df(x)
    err = abs(num - ana)
    print(f"{name:<12} {num:12.6f} {ana:12.6f} {err:12.2e}")
```

### 步骤 6:用数值方法计算海森矩阵 (计算赫西语数值)

```python
def hessian_2d(f, x, y, h=1e-5):
    fxx = (f(x + h, y) - 2 * f(x, y) + f(x - h, y)) / (h ** 2)
    fyy = (f(x, y + h) - 2 * f(x, y) + f(x, y - h)) / (h ** 2)
    fxy = (f(x + h, y + h) - f(x + h, y - h) - f(x - h, y + h) + f(x - h, y - h)) / (4 * h ** 2)
    return [[fxx, fxy], [fxy, fyy]]

def saddle(x, y):
    return x ** 2 - y ** 2

def bowl(x, y):
    return x ** 2 + y ** 2

H_saddle = hessian_2d(saddle, 0.0, 0.0)
H_bowl = hessian_2d(bowl, 0.0, 0.0)
print(f"Saddle Hessian: {H_saddle}")  # [[2, 0], [0, -2]] -- mixed signs
print(f"Bowl Hessian:   {H_bowl}")    # [[2, 0], [0, 2]]  -- both positive
```

形函数的海森矩阵具有特征值2 和 -2,符号不同,确认该点为点──碗状函数的特征值为2 和 2,均为正,确认该点为最小值点──

### 步骤 7:实际应用泰勒近似 (Taylor近似在行动)

```python
import math

def taylor_approx(f, f_prime, f_double_prime, x0, h, order=2):
    result = f(x0)
    if order >= 1:
        result += f_prime(x0) * h
    if order >= 2:
        result += 0.5 * f_double_prime(x0) * h ** 2
    return result

x0 = 0.0
for h in [0.1, 0.5, 1.0, 2.0]:
    true_val = math.sin(h)
    t1 = taylor_approx(math.sin, math.cos, lambda x: -math.sin(x), x0, h, order=1)
    t2 = taylor_approx(math.sin, math.cos, lambda x: -math.sin(x), x0, h, order=2)
    print(f"h={h:.1f}  sin(h)={true_val:.4f}  order1={t1:.4f}  order2={t2:.4f}")
```

$x_0=0$附近,$\sin(x) \approx x$这是一个阶段的近似.$h$较小时近似很好,$h$较大的时间差距明显. 这说明了为什么降级适合较小的学习率:每一步都假设线性近似足够准确.

### 步骤8:将这些知识用于神经网络 (为什么这对神经网络重要)

```python
import random

random.seed(42)

w = random.gauss(0, 1)
b = random.gauss(0, 1)
lr = 0.01

xs = [1.0, 2.0, 3.0, 4.0, 5.0]
ys = [3.0, 5.0, 7.0, 9.0, 11.0]

for epoch in range(200):
    total_loss = 0
    dw = 0
    db = 0
    for x, y in zip(xs, ys):
        pred = w * x + b
        error = pred - y
        total_loss += error ** 2
        dw += 2 * error * x
        db += 2 * error
    dw /= len(xs)
    db /= len(xs)
    total_loss /= len(xs)
    w -= lr * dw
    b -= lr * db
    if epoch % 40 == 0 or epoch == 199:
        print(f"epoch {epoch:3d}  w={w:.4f}  b={b:.4f}  loss={total_loss:.6f}")

print(f"\nLearned: y = {w:.2f}x + {b:.2f}")
print(f"Actual:  y = 2x + 1")
```

每个基于梯度的训练循环都遵循这个流程:预测,计算损失,计算梯度,更新权重.

## 实际应用 (使用它)

用NumPy 实现相同操作,代码更简单,速度也更快:

```python
import numpy as np

x = np.array([1, 2, 3, 4, 5], dtype=float)
y = np.array([3, 5, 7, 9, 11], dtype=float)

w, b = np.random.randn(), np.random.randn()
lr = 0.01

for epoch in range(200):
    pred = w * x + b
    error = pred - y
    loss = np.mean(error ** 2)
    dw = np.mean(2 * error * x)
    db = np.mean(2 * error)
    w -= lr * dw
    b -= lr * db

print(f"Learned: y = {w:.2f}x + {b:.2f}")
```

你已经实现了梯度下降. 皮托尔奇会自动计算梯度,

## 练习(练习)

1. 通过两次调用`numerical_derivative`实现`numerical_second_derivative(f, x)`验证$x^3$在$x=2$处的二阶导数为12──
2. 用梯度下降寻找$f(x, y) = (x - 3)^2 + (y + 1)^2$的最小值,从$(0, 0)$开始,结果应收到$(3, -1)$,我知道.
3. 为梯度下降循环添动量(时刻):维护一个累积历史梯度的速度向量──对$f(x) = x^4 - 3x^2$速度相比无动量时的收速度.

### 提示(提示)

**练习 1。**定义一个返回`numerical_derivative(f, x)`接下来将该辅助函数传递给`numerical_derivative`如果结果有噪音,两次调用都使用更大的步长`h=1e-4`);在$x=2$处的值必须接近12

**练习 2。**写出梯度$(2(x - 3), 2(y + 1))$或使用`numerical_gradient`并从$(0, 0)$开始调用`gradient_descent_nd`△每10步印一次点的位置;它必须向$(3, -1)$移动,损失必须降到接近0点.

**练习 3。**维护一个变化速度`v`按`v = momentum * v - lr * grad`更新,然后将`v`加入到`x`上――统计每种方法使梯度接近0所需的步数;最小值位于$x = \pm\sqrt{1.5} \approx \pm 1.225$,我知道.

## 关键术语(关键条款)

| 术语 | 常见说法 | 准确含义 |
|------|----------------|----------------------|
| 导数（Derivative） | “斜率” | 函数在某点的变化率，表示输入每变化一个单位，输出会变化多少。 |
| 偏导数（Partial derivative） | “对一个变量求导” | 固定其他变量，对其中一个变量求得的导数。 |
| 梯度（Gradient） | “上升最快的方向” | 所有偏导数组成的向量，指向函数增长最快的方向。 |
| 梯度下降（Gradient descent） | “下坡” | 从参数中减去梯度乘以学习率，以降低损失，是神经网络训练的核心。 |
| 学习率（Learning rate） | “步长” | 控制每次梯度下降步幅的标量，太大易发散，太小则收敛慢。 |
| 链式法则（Chain rule） | “导数相乘” | 复合函数的求导规则：$\frac{df}{dx} = \frac{df}{dg} \cdot \frac{dg}{dx}$，是反向传播的数学基础。 |
| 雅可比矩阵（Jacobian） | “导数矩阵” | 向量到向量函数中，所有输出对所有输入的偏导数组成的矩阵。 |
| 数值导数（Numerical derivative） | “有限差分（Finite differences）” | 计算两个相邻点的函数值，再通过两点间斜率近似导数。 |
| 反向传播（Backpropagation） | “反向模式自动微分（Reverse-mode autodiff）” | 利用链式法则，从输出到输入逐层计算梯度，是神经网络学习的机制。 |
| 海森矩阵（Hessian） | “二阶导数矩阵” | 所有二阶偏导数组成的矩阵，描述函数曲率；驻点处海森矩阵正定，表示局部最小值。 |
| 泰勒级数（Taylor series） | “多项式近似” | 利用导数近似某点附近的函数：$f(x+h) \approx f(x) + f'(x)h + \frac{1}{2}f''(x)h^2 + \cdots$ 有助于理解梯度下降和牛顿法。 |
| 积分（Integral） | “曲线下面积” | 某个量在区间上的累积；机器学习中用积分定义概率、期望值和 KL 散度。 |

## 延伸阅读(进一步阅读)

- [3Blue1Brown：微积分的本质（Essence of Calculus）](https://www.3blue1brown.com/topics/calculus)建立导数,积分和链式规则的视觉直觉
- [斯坦福 CS231n：反向传播（Backpropagation）](https://cs231n.github.io/optimization-2/)如何通过神经网络各层
