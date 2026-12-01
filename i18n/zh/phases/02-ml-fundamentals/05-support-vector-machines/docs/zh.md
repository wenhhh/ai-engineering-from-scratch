# 支持向量机 (支持向量机)

> 在两个类别之间找到最宽的街道.

**Type:** Build
**Language:**字符串
**Prerequisites:** 阶段 1（第 08 课优化、第 14 课范数与距离、第 18 课凸优化）
**Time:** ~90 分钟

## 学习目标 (学习目标)

- 使用合页损失,在原始形式进行梯度下降,从零实现线性支持向量机
- 解释最大间隔原则,并从训练好的模型中识别支持向量
- 与RBF核相比,解释核技巧如何避免显而易见的高维映射
- 评估C参数控制的间隔宽度与分类错误之间的权衡

## 问题问题问题

你有两个类型的数据点,需要画一个直线 (或超平面,超平面,超平面) 将它们分开.可行的直线有无限的条条,选择哪条?

选择间隔 (选择间隔) 边缘最大的那条──间隔是决策边界与两侧最近数据点之间的距离──间隔越宽,分类器越有把握,对未见的数据的泛化也越好──

这种直觉引发了支持量机 (Support Vector Machine,SVM),是机器学习中最优雅的算法之一.

化是凸的 (第18课),间隔通过范数 (第14课),核技巧 (Kernel Trick) 利用点积处理非线性边界,无需实际在高维空间中计算――

## 概念:概念

### 最大间隔分类器 (最大分区分分类器)

给定线性可分数据,标签$y_i \in \lbrace -1, +1 \rbrace$标志向量为$x_i$我们希望找到将分类的超平面$w^T x + b = 0$,我知道.

点 $x_i$到超平面的距离为:

```math
\text{distance} = \frac{\lvert w^T x_i + b \rvert}{\lVert w \rVert}
```

对于正确分类的点,有$y_i (w^T x_i + b) > 0$间隔宽度等于超平面到任意一边的近点距离的两倍.

```mermaid
graph LR
    subgraph Margin["间隔（Margin）"]
        direction TB
        A["w^T x + b = +1"] ~~~ B["w^T x + b = 0"] ~~~ C["w^T x + b = -1"]
    end
    D["+ 类数据点"] --> A
    E["- 类数据点"] --> C
    B --- F["决策边界"]
```

优化问题为:

```math
\begin{aligned}
\text{maximize} \quad & \frac{2}{\lVert w \rVert} \quad \text{(the margin width)} \\
\text{subject to} \quad & y_i (w^T x_i + b) \ge 1 \quad \text{for all } i
\end{aligned}
```

等价地,最小化$\lVert w \rVert^2$更容易优化:

```math
\begin{aligned}
\text{minimize} \quad & \frac{1}{2} \lVert w \rVert^2 \\
\text{subject to} \quad & y_i (w^T x_i + b) \ge 1 \quad \text{for all } i
\end{aligned}
```

这是凸二规划 (Convex Quadratic Program),具有唯一的全局解――恰好落在间隔边界上的数据点,即$y_i (w^T x_i + b) = 1$只有它们决定决策边界――移动或移除任何非支持向量点,边界不会改变――

### 支持向量:关键的少数

```mermaid
graph TD
    subgraph Classification["分类（Classification）"]
        SV1["支持向量（+ 类）<br>y(w'x+b) = 1"] --- DB["决策边界<br>w'x+b = 0"]
        DB --- SV2["支持向量（- 类）<br>y(w'x+b) = 1"]
    end
    O1["其他 + 类点<br>（不影响边界）"] -.-> SV1
    O2["其他 - 类点<br>（不影响边界）"] -.-> SV2
```

大多数训练点无关紧要,只有支持向量重要.因此,SVM预测时内存效率高:只需要存储支持向量,不需要存储整个训练集.

支持向量数量也给出了泛化差异的界限.

### 软间隔:用C 参数处理噪声(软边缘:处理噪音与C参数)

真实数据很少完全可分. 有些点可能位于边界错误的一侧,或落在间隔内部.

```math
\begin{aligned}
\text{minimize} \quad & \frac{1}{2} \lVert w \rVert^2 + C \sum_i \xi_i \\
\text{subject to} \quad & y_i (w^T x_i + b) \ge 1 - \xi_i \\
& \xi_i \ge 0 \quad \text{for all } i
\end{aligned}
```

松变量$\xi_i$衡量点$i$违反间隔约束的程度.$C$控制这一权衡:

| $C$ 值 | 行为 |
|---------|----------|
| 大 $C$ | 重罚违约。间隔窄，误分类少。过拟合 |
| 小 $C$ | 允许更多违约。间隔宽，误分类多。欠拟合 |

$C$与正规化强度成反比.大.$C$弱正则化──小$C$强正则化.

### 合页损失:SVM 的损失函数(损失:SVM损失函数)

软间隔 SVM 可以改写为无约束优化:

```math
\text{minimize} \quad \frac{1}{2} \lVert w \rVert^2 + C \sum_i \max(0, 1 - y_i (w^T x_i + b))
```

其中$\max(0, 1 - y_i f(x_i))$当分点正确且位于间隔之外时,它为零;当分点位于间隔内或被误分类时,它呈线性增长.

```
单个点的合页损失：

loss
  |
  | \
  |  \
  |   \
  |    \
  |     \_______________
  |
  +-----|-----|-------->  y * f(x)
       0     1

y*f(x) >= 1 时损失为零（分类正确，位于间隔之外）。
y*f(x) < 1 时施加线性惩罚。
```

与逻辑损失 (逻辑回归使用) 相比:

```math
\begin{aligned}
\text{Hinge:} \quad & \max(0, 1 - y f(x)) && \text{Hard cutoff at margin} \\
\text{Logistic:} \quad & \log(1 + \exp(-y f(x))) && \text{Smooth, never exactly zero}
\end{aligned}
```

合页损失产生稀疏解 ((Sparse Solution),只有支持向量的贡献非零;;逻辑损失使用所有数据点,因此SVM 在预测时更省内存――

### 用梯度下降训练线性SVM (训练直线性SVM)

升降率 (升降率),训练线性SVM,无需求解约束二次规划

```math
\begin{aligned}
& L(w, b) = \frac{\lambda}{2} \lVert w \rVert^2 + \frac{1}{n} \sum_i \max(0, 1 - y_i (w^T x_i + b)) \\[6pt]
& \text{Gradient with respect to } w\text{:} \\
& \quad \text{If } y_i (w^T x_i + b) \ge 1\text{:} \quad \frac{\partial L}{\partial w} = \lambda w \\
& \quad \text{If } y_i (w^T x_i + b) < 1\text{:} \quad \frac{\partial L}{\partial w} = \lambda w - y_i x_i \\[6pt]
& \text{Gradient with respect to } b\text{:} \\
& \quad \text{If } y_i (w^T x_i + b) \ge 1\text{:} \quad \frac{\partial L}{\partial b} = 0 \\
& \quad \text{If } y_i (w^T x_i + b) < 1\text{:} \quad \frac{\partial L}{\partial b} = -y_i
\end{aligned}
```

这被称为原始形式 (原始形式) .$O(n \cdot d)$在其中$n$是样本数,$d$对于大型,稀疏,高维数据 (如文本分类) 这种方法很快.

### 对偶形式与核技巧 (双重配方和核技巧)

拉格朗日对偶尔的SVM问题 (拉格朗日对偶尔的Lagrangian Dual,见阶段 1 第 18 课 KKT 条件) 为:

```math
\begin{aligned}
\text{maximize} \quad & \sum_i \alpha_i - \frac{1}{2} \sum_{i,j} \alpha_i \alpha_j y_i y_j (x_i \cdot x_j) \\
\text{subject to} \quad & 0 \le \alpha_i \le C \\
& \sum_i \alpha_i y_i = 0
\end{aligned}
```

偶数问题只涉及数据点之间的点积分.$x_i \cdot x_j$△这是关键:把每个点积替换为核函数 (核函数)$K(x_i, x_j)$没有显著计算变化.

```math
\begin{aligned}
\text{Linear kernel:} \quad & K(x, z) = x \cdot z \\
\text{Polynomial kernel:} \quad & K(x, z) = (x \cdot z + c)^d \\
\text{RBF (Gaussian):} \quad & K(x, z) = \exp(-\gamma \lVert x - z \rVert^2)
\end{aligned}
```

径向基函数核 (RBF) 将数据映射到无限维空间――输入空间中相近点的核值接近1,远离点的核值接近0――它可以学习任意平滑决策边界――

```mermaid
graph LR
    subgraph "Input Space (not separable)" ["输入空间（不可分）"]
        A["二维数据点<br>圆形边界"]
    end
    subgraph "Feature Space (separable)" ["特征空间（可分）"]
        B["更高维的数据点<br>线性边界"]
    end
    A -->|"核技巧<br>K(x,z) = phi(x).phi(z)"| B
```

核技术不需要进入高维空间,就能计算这个空间中的点积.$D$维输入上$d$核的多项,显然具有空间特征.$O(D^d)$维,而计算$K(x, z)$只有需要$O(D)$时间.

### 用于回归的SVM,回归的SVM,SVR)

支持向量回归 (SVR) 围绕数据拟合一个宽度为$\epsilon$管道内点损失为零,外部点受到线性惩罚.

```math
\begin{aligned}
\text{minimize} \quad & \frac{1}{2} \lVert w \rVert^2 + C \sum_i (\xi_i + \xi_i^*) \\
\text{subject to} \quad & y_i - (w^T x_i + b) \le \epsilon + \xi_i \\
& (w^T x_i + b) - y_i \le \epsilon + \xi_i^* \\
& \xi_i, \xi_i^* \ge 0
\end{aligned}
```

$\epsilon$参数控制管道宽度──管道越宽,支持向量越少,适合越平滑;管道越窄,支持向量越多,适合越紧──

### 如何使SVM被深度学习超越越,以及何时仍占优优

从1990年代末到2010年代初,SVM 主导机器学习――深度学习因以下原因超越了它:

| 因素 | SVM | 深度学习（Deep Learning） |
|--------|------|---------------|
| 特征工程 | 需要 | 学习特征 |
| 可扩展性 | 核方法为 $O(n^2)$ 到 $O(n^3)$ | SGD 每轮为 $O(n)$ |
| 图像/文本/音频 | 需要手工特征 | 从原始数据学习 |
| 大数据集（>100k） | 慢 | 扩展性好 |
| GPU 加速 | 收益有限 | 大幅提速 |

现状仍在优势:
- 小数据集,几百到几千个样本
- 高维稀疏数据,如采用TF-IDF特征文本
- 需要数学保证,如间隔界(边际限制)
- 必须尽可能缩短训练时间,线性SVM 快速
- 间隔结构清楚的二分类
- 异常检测(异常检测),使用单类SVM(一类SVM)

```figure
svm-margin
```

## 动手实现(建立它)

### 第1步:合页损失与梯度 (损和梯度)

实现基础:计算一批次的合页损失及其梯度.

```python
def hinge_loss(X, y, w, b):
    n = len(X)
    total_loss = 0.0
    for i in range(n):
        margin = y[i] * (dot(w, X[i]) + b)
        total_loss += max(0.0, 1.0 - margin)
    return total_loss / n
```

### 第2步:通过梯度下降实现线性SVM (直线SVM通过梯度下降)

最小化正则化合物损失进行训练,无需QP求解器.

```python
class LinearSVM:
    def __init__(self, lr=0.001, lambda_param=0.01, n_epochs=1000):
        self.lr = lr
        self.lambda_param = lambda_param
        self.n_epochs = n_epochs
        self.w = None
        self.b = 0.0

    def fit(self, X, y):
        n_features = len(X[0])
        self.w = [0.0] * n_features
        self.b = 0.0

        for epoch in range(self.n_epochs):
            for i in range(len(X)):
                margin = y[i] * (dot(self.w, X[i]) + self.b)
                if margin >= 1:
                    self.w = [wj - self.lr * self.lambda_param * wj
                              for wj in self.w]
                else:
                    self.w = [wj - self.lr * (self.lambda_param * wj - y[i] * X[i][j])
                              for j, wj in enumerate(self.w)]
                    self.b -= self.lr * (-y[i])

    def predict(self, X):
        return [1 if dot(self.w, x) + self.b >= 0 else -1 for x in X]
```

### 第3步:核函数 (核函数)

实现线性核、多项式核和RBF核──

```python
def linear_kernel(x, z):
    return dot(x, z)

def polynomial_kernel(x, z, degree=3, c=1.0):
    return (dot(x, z) + c) ** degree

def rbf_kernel(x, z, gamma=0.5):
    diff = [xi - zi for xi, zi in zip(x, z)]
    return math.exp(-gamma * dot(diff, diff))
```

### 第4步:间隔与支持向量识别 (利和支持向量识别)

训练后识别哪些点是支持向量,并计算间隔宽度.

```python
def find_support_vectors(X, y, w, b, tol=1e-3):
    support_vectors = []
    for i in range(len(X)):
        margin = y[i] * (dot(w, X[i]) + b)
        if abs(margin - 1.0) < tol:
            support_vectors.append(i)
    return support_vectors
```

包含全部演示的完整实现见`code/svm.py`,我知道.

## 实际应用 (使用它)

使用小说学习:

```python
from sklearn.svm import SVC, LinearSVC, SVR
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import Pipeline

clf = Pipeline([
    ("scaler", StandardScaler()),
    ("svm", SVC(kernel="rbf", C=1.0, gamma="scale")),
])
clf.fit(X_train, y_train)
print(f"Accuracy: {clf.score(X_test, y_test):.4f}")
print(f"Support vectors: {clf['svm'].n_support_}")
```

重要:训练SVM 前始终先缩小特征――SVM对特征量级敏感,因为间隔依赖于$\lVert w \rVert$没有缩小的特征会扭曲几何结构.

对于大数据集,使用 `LinearSVC`(原始形式,每轮 $O(n \cdot d)$关于$n$为了线性),而不是`SVC`(对偶尔形式,$O(n^2)$到了$O(n^3){}$):

```python
from sklearn.svm import LinearSVC

clf = Pipeline([
    ("scaler", StandardScaler()),
    ("svm", LinearSVC(C=1.0, max_iter=10000)),
])
```

## 练习(练习)

1. 训练你的线性SVM 并识别支持向量,验证支持向量就是离决策边界的最近点.

2. 在含噪音数据集上将$C$从0.001调到1000.$C$值绘制决策边界,观察宽间隔的转变

3. 创建类别边界为圆形而非线性的数据集,展示线性SVM的失败――计算RBF核矩阵,展示类别在核诱导的特征空间中变得可分――

4. 在同一数据集中,与合页损失和逻辑损失相比.

5. 实现SVR,采用Epsilon 不敏感损失$y = \sin(x) + \text{noise}$道外的点,并突出标记支持向量,即管道外的点.

## 关键术语(关键条款)

| 术语 | 实际含义 |
|------|----------------------|
| 支持向量（Support Vectors） | 距决策边界最近的训练点，只有它们决定超平面 |
| 间隔（Margin） | 决策边界与最近支持向量之间的距离，SVM 将其最大化 |
| 合页损失（Hinge Loss） | $\max(0, 1 - y f(x))$。分类正确且在间隔外时为零，否则线性惩罚 |
| C 参数（C Parameter） | 权衡间隔宽度与分类错误。大 $C$ = 窄间隔，小 $C$ = 宽间隔 |
| 软间隔（Soft Margin） | 通过松弛变量允许违反间隔约束的 SVM 形式，用于不可分数据 |
| 核技巧（Kernel Trick） | 无须显式映射到高维特征空间，即可计算该空间中的点积 |
| 线性核（Linear Kernel） | $K(x, z) = x \cdot z$。等价于标准点积，用于线性可分数据 |
| RBF 核（RBF Kernel） | $K(x, z) = \exp(-\gamma \Vert x-z \Vert^2)$。映射到无限维，学习任意平滑边界 |
| 多项式核（Polynomial Kernel） | $K(x, z) = (x \cdot z + c)^d$。映射到由多项式组合构成的特征空间 |
| 对偶形式（Dual Formulation） | 将 SVM 问题改写为仅依赖数据点间点积的形式，使核方法成为可能 |
| 支持向量回归（Support Vector Regression，SVR） | 围绕数据拟合 epsilon 管道，内部点的损失为零 |
| 松弛变量（Slack Variables） | $\xi_i$：衡量某点违反间隔约束的程度。分类正确且位于间隔外时为零 |
| 最大间隔（Maximum Margin） | 选择使到每个类别最近点的距离最大的超平面的原则 |

## 延伸阅读(进一步阅读)

- [Vapnik：统计学习理论的本质（The Nature of Statistical Learning Theory，1995）](https://link.springer.com/book/10.1007/978-1-4757-3264-1)统计学与SVM的基础著作
- [Cortes 与 Vapnik：支持向量网络（Support-vector networks，1995）](https://link.springer.com/article/10.1007/BF00994018)标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签
- [Platt：序列最小优化（Sequential Minimal Optimization，1998）](https://www.microsoft.com/en-us/research/publication/sequential-minimal-optimization-a-fast-algorithm-for-training-support-vector-machines/)让SVM 训练可用于实践的SMO 算法
- [scikit-learn SVM 文档（documentation）](https://scikit-learn.org/stable/modules/svm.html)包含实现细节的实用指南
- [LIBSVM：支持向量机库（A Library for Support Vector Machines）](https://www.csie.ntu.edu.tw/~cjlin/libsvm/):大多数SVM实现后背的C++库
