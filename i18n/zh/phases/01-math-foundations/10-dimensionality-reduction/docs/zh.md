# 降维(维度减少)

> 高维数据含有结构,从合适的角度来看就能发现它.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 1，第 01 课（线性代数直觉）、第 02 课（向量、矩阵与运算）、第 03 课（特征值与特征向量）、第 06 课（概率与分布）
**Time:** ~90 分钟

## 学习目标 (学习目标)

- 从零实现主成分分析 (PCA):中心化数据,计算与差矩阵,特征分解和投影
- 使用解释方差比(解释变量比例) 与肘部法(肘部方法) 选择主要成分数量
- 比较PCA、t-SNE和UMAP对MNIST 数字进行二维可视化效果,并说明它们的权重
- 应用带径向基函数核 (RBF) 的核PCA,分离标准PCA 无法处理的非线性数据结构

## 问题问题问题

你的数据集中,每个样本都有784个特征.它们可能是手写数字的像素值,基因表达水平,或用户行为信号.

但这784个特征是多多的冗余的.真正的信息位于一个小的曲面上.

降维就是寻找这个更小的曲面――它把784维数据压缩到2、10或50维,同时保留重要结构――

## 概念:概念

### 维度灾难 (维度灾难)

高维空间违背直觉.随着维度的增加,三方面出现问题.

**距离失去意义。**在高维空间中,任意两个随机点之间的距离趋于相同.

```
维度         平均距离比（随机点之间的最大值/最小值）
2            ~5.0
10           ~1.8
100          ~1.2
1000         ~1.02
```

**体积集中在角落。** $d$维单位超立方体有$2^d$个角. 在100维中,几乎所有的体积都位于远离中心的角落. 数据点散布到边缘,模型在内部区域没有足够的数据.

**数据需求呈指数增长。**保持相同的样本密度,从2维扩展到20维意味着需要$10^{18}$倍的数据――数据永远不够――降低维度可以使数据密度恢复可用水平――

### 查找重要方向 (PCA:找到重要方向)

主成分分析 (PCA) 寻找数据变化最大的轴. 它旋转坐标系,使第一轴捕获最多方差,第二轴捕获次多方差,以此类推.

算法如下:

```
1. 中心化数据             （每个特征减去其均值）
2. 计算协方差             （特征如何共同变化）
3. 特征分解               （寻找主要方向）
4. 按特征值排序           （方差最大的在前）
5. 投影                   （保留前 k 个特征向量，丢弃其余）
```

为什么使用特征分解?协方差矩阵 (共差矩阵) 对称且半正定.

```mermaid
graph LR
    A["原始数据（二维）\n数据同时沿\nx 和 y 方向分散"] -->|"PCA 旋转"| B["PCA 之后\nPC1 捕捉伸展方向的分布\nPC2 捕捉狭窄方向的分布\n丢弃 PC2 只损失少量信息"]
```

- **PCA 之前：**数据点云沿对角方向分布,跨越x、y 两轴
- **PCA 之后：**坐标系旋转,使PC1对齐最大方差方向 (伸展方向),PC2对齐最小方差方向 (狭窄方向)
- **降维：**丢弃PC2 相当于将数据投影到PC1 仅损失少量的信息

### 解释方差比 (解释变量比)

每个主要成分 (主要成分) 捕捉总方差的部分,解释方差比告诉你这个部分有多大.

```
主成分       特征值        解释方差比         累积值
PC1          4.73          0.473              0.473
PC2          2.51          0.251              0.724
PC3          1.12          0.112              0.836
PC4          0.89          0.089              0.925
...
```

当积分解释差达到0.95时,说明这些主要成分捕获了95%的信息.

### 选择主成分数量 (选择组件数量)

三种策略:

1. **阈值。**保持足够多的主成分,解释90%的方差.
2. **肘部法。**绘制各主要成分的解释方差,寻找急剧下降的位置.
3. **下游性能。**用PCA做预处理,扫描$k$并衡量模型准确率.$k$,我知道.

### 保护邻域 (t-SNE:保护邻区)

分布式的邻居嵌入 (t-SNE) 专为可视化设计. 它将高维数据映射到二维.

直觉是:在原始空间中,根据距离计算点对比的概率分布――近点概率高,远点概率低――然后寻找保持相同的概率分布的二维布局――原本在784维中相邻的点,在二维中仍然相邻――

子的关键性质:
- 没有线性. 它可以展开PCA 无法处理的复杂流形.
- 随机性――不同运行会产生不同的布局――
- 困惑度 (困惑度) 参数控制考虑多少邻居 (典型范围:550)
- 输出中和之间的距离是无意义的,只有本身有意义的.
- 较慢,默认复杂的大数据集$O(n^2)$,我知道.

### 更多快且更好地保留全局结构

统一流形近似与投影 (统一流形近似与投影) 的工作方式与t-SNE类似,但有两个优势:
- 更快――它使用近似近邻图,而不计算对距离的所有点――
- 总体结构更好.输出中各的相对位置通常比t-SNE更有意义.

模糊拓表示,Fuzzy Topological Representation),再寻找尽可能保留该图的低维布局.

关键参数:
- `n_neighbors`由于邻居的数量,它可以定义局部结构.
- `min_dist`输出中点聚集有多密集.

### 如何选择方法(何时使用哪种)

| 方法 | 使用场景 | 保留内容 | 速度 |
|--------|----------|-----------|-------|
| PCA | 训练前预处理 | 全局方差 | 快（精确），可处理数百万样本 |
| PCA | 快速探索性可视化 | 线性结构 | 快 |
| t-SNE | 可用于发表的二维图 | 局部邻域 | 慢（理想情况为 < 10k 样本） |
| UMAP | 大规模二维可视化 | 局部及部分全局结构 | 中等（可处理数百万样本） |
| PCA | 模型特征降维 | 按方差排序的特征 | 快 |
| t-SNE / UMAP | 理解簇结构 | 簇的分离情况 | 中等到慢 |

经验法则:预处理与数据压缩使用PCA,需要二维结构可视化时使用t-SNE或UMAP──

### 核主成分分析 (PCA核核)

标准PCA 寻找线性子空间,旋转坐标系并丢弃坐标轴――但如果数据位于非线性流形上,二维中的圆不能直接分离,标准PCA 无法提供帮助――

核PCA在核函数诱导的高维特征空间中应用PCA,不显然计算该空间的坐标――这就是核技巧 (Kernel Trick),与支持向量机 (Support Vector Machine,SVM) 背后的思想相同――

算法如下:
1. 计算核矩阵$K$在其中$K_{ij} = k(x_i, x_j)$
2. 在特征空间中中心化核矩阵
3. 对于中心化后的核矩阵进行特征分解
4. 前几个特征向量$1/\sqrt{\text{eigenvalue}}$缩放)就是投影

常见核函数:

| 核 | 公式 | 适用情况 |
|--------|---------|----------|
| 径向基函数（RBF，高斯） | $\exp(-\gamma \lVert x - y \rVert^2)$ | 多数非线性数据、光滑流形 |
| 多项式（Polynomial） | $(x \cdot y + c)^d$ | 多项式关系 |
| Sigmoid | $\tanh(\alpha x \cdot y + c)$ | 类似神经网络的映射 |

核PCA与标准PCA的选择:

| 标准 | 标准 PCA | 核 PCA |
|-----------|-------------|------------|
| 数据结构 | 线性子空间 | 非线性流形 |
| 速度 | $O(\min(n^2 d, d^2 n))$ | $O(n^2 d + n^3)$ |
| 可解释性 | 主成分是特征的线性组合 | 主成分无法直接从特征角度解释 |
| 可扩展性 | 可处理数百万样本 | 核矩阵为 $n \times n$，受内存限制 |
| 重建 | 直接逆变换 | 需要原像近似（Pre-image Approximation） |

经典例子是二维同心圆:两圈点,一圈位于另一圈内.标准PCA将它们投影到同一条线上,对分类无用.使用RBF核PCA将内圈和外圈映射到不同区域,使它们线性可分.

### 重建误差 (重建错误)

降低维效怎么样?把784压缩到50维,丢了什么?

衡量重建差:
1. 将数据投影到$k$维:$X_{\text{reduced}} = X W_k$
2. 重建:$\hat{X} = X_{\text{reduced}} W_k^T$
3. 计算均方误差 (MSE):$\text{mean}((X - \hat{X})^2)$

对于PCA,重建误差与解释差之间存在简洁关系:

```math
\begin{aligned}
\text{Reconstruction error} &= \text{sum of eigenvalues NOT included} \\
\text{Total variance} &= \text{sum of ALL eigenvalues} \\
\text{Fraction lost} &= \frac{\text{sum of dropped eigenvalues}}{\text{sum of all eigenvalues}}
\end{aligned}
```

每个主要成分的解释方差比为:

```math
\text{explained\_ratio}_k = \frac{\text{eigenvalue}_k}{\sum \text{all eigenvalues}}
```

根据主要成分数为横轴、累积解释方差为纵轴图,得到肘部曲线──合适的主成分数位于:
- 曲线趋平处(收益递减)
- 累积方差越过值处(通常为0.90或0.95)
- 下游任务性能进入平台期处

重建差不多只能被选用$k$异检测也可用于:重建差异高的样本不符合学得子空间的离群值.

```figure
pca-axes
```

## 动手实现(建立它)

字体字体移植版位于`code/dim_reduction.ts`简单的演示需要学习,所以只运行在Python中.

```bash
python3 code/dim_reduction.py
npx tsx code/dim_reduction.ts
```

### 第1步:从零实现PCA(第一步:PCA从零开始)

```python
import numpy as np

class PCA:
    def __init__(self, n_components):
        self.n_components = n_components
        self.components = None
        self.mean = None
        self.eigenvalues = None
        self.explained_variance_ratio_ = None

    def fit(self, X):
        self.mean = np.mean(X, axis=0)
        X_centered = X - self.mean

        cov_matrix = np.cov(X_centered, rowvar=False)

        eigenvalues, eigenvectors = np.linalg.eigh(cov_matrix)

        sorted_idx = np.argsort(eigenvalues)[::-1]
        eigenvalues = eigenvalues[sorted_idx]
        eigenvectors = eigenvectors[:, sorted_idx]

        self.components = eigenvectors[:, :self.n_components].T
        self.eigenvalues = eigenvalues[:self.n_components]
        total_var = np.sum(eigenvalues)
        self.explained_variance_ratio_ = self.eigenvalues / total_var

        return self

    def transform(self, X):
        X_centered = X - self.mean
        return X_centered @ self.components.T

    def fit_transform(self, X):
        self.fit(X)
        return self.transform(X)
```

### 第2步:在合成数据上测试 (第2步:合成数据测试)

```python
np.random.seed(42)
n_samples = 500

t = np.random.uniform(0, 2 * np.pi, n_samples)
x1 = 3 * np.cos(t) + np.random.normal(0, 0.2, n_samples)
x2 = 3 * np.sin(t) + np.random.normal(0, 0.2, n_samples)
x3 = 0.5 * x1 + 0.3 * x2 + np.random.normal(0, 0.1, n_samples)

X_synthetic = np.column_stack([x1, x2, x3])

pca = PCA(n_components=2)
X_reduced = pca.fit_transform(X_synthetic)

print(f"Original shape: {X_synthetic.shape}")
print(f"Reduced shape:  {X_reduced.shape}")
print(f"Explained variance ratios: {pca.explained_variance_ratio_}")
print(f"Total variance captured: {sum(pca.explained_variance_ratio_):.4f}")
```

### 第3步:二维MNIST 数字(步3:MNIST数字在2D中)

```python
from sklearn.datasets import fetch_openml

mnist = fetch_openml("mnist_784", version=1, as_frame=False, parser="auto")
X_mnist = mnist.data[:5000].astype(float)
y_mnist = mnist.target[:5000].astype(int)

pca_mnist = PCA(n_components=50)
X_pca50 = pca_mnist.fit_transform(X_mnist)
print(f"50 components capture {sum(pca_mnist.explained_variance_ratio_):.2%} of variance")

pca_2d = PCA(n_components=2)
X_pca2d = pca_2d.fit_transform(X_mnist)
print(f"2 components capture {sum(pca_2d.explained_variance_ratio_):.2%} of variance")
```

### 第4步:与 sklearn比较(第4步:与 sklearn比较)

```python
from sklearn.decomposition import PCA as SklearnPCA
from sklearn.manifold import TSNE

sklearn_pca = SklearnPCA(n_components=2)
X_sklearn_pca = sklearn_pca.fit_transform(X_mnist)

print(f"\nOur PCA explained variance:     {pca_2d.explained_variance_ratio_}")
print(f"Sklearn PCA explained variance: {sklearn_pca.explained_variance_ratio_}")

diff = np.abs(np.abs(X_pca2d) - np.abs(X_sklearn_pca))
print(f"Max absolute difference: {diff.max():.10f}")

tsne = TSNE(n_components=2, perplexity=30, random_state=42)
X_tsne = tsne.fit_transform(X_mnist)
print(f"\nt-SNE output shape: {X_tsne.shape}")
```

### 第5步:UMAP比较(第5步:UMAP比较)

```python
try:
    from umap import UMAP

    reducer = UMAP(n_components=2, n_neighbors=15, min_dist=0.1, random_state=42)
    X_umap = reducer.fit_transform(X_mnist)
    print(f"UMAP output shape: {X_umap.shape}")
except ImportError:
    print("Install umap-learn: pip install umap-learn")
```

## 实际应用 (使用它)

用PCA作为分类器前的预处理:

```python
from sklearn.decomposition import PCA as SklearnPCA
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score

X_train, X_test, y_train, y_test = train_test_split(
    X_mnist, y_mnist, test_size=0.2, random_state=42
)

results = {}
for k in [10, 30, 50, 100, 200]:
    pca_k = SklearnPCA(n_components=k)
    X_tr = pca_k.fit_transform(X_train)
    X_te = pca_k.transform(X_test)

    clf = LogisticRegression(max_iter=1000, random_state=42)
    clf.fit(X_tr, y_train)
    acc = accuracy_score(y_test, clf.predict(X_te))
    var_captured = sum(pca_k.explained_variance_ratio_)
    results[k] = (acc, var_captured)
    print(f"k={k:>3d}  accuracy={acc:.4f}  variance={var_captured:.4f}")
```

远未达到784维时,性能就进入平台期――该平台期就是适合使用的配置点――

## 交付成果(发送它)

本课交付:
- `outputs/skill-dimensionality-reduction.md`- 为了确定任务选择适合降维技术的技能

## 练习(练习)

1. 修改PCA类,使其支持`inverse_transform`△分别使用10、50 和200个主要成分重建MNIST 数字,打印各自的重建差距 (与原始数据差值的平均方程)

2. 在同一MNIST子集中,分别使用困惑度5、30和100运行 t-SNE──描述输出如何变化──为什么困惑度会影响的紧密度?

3. 取一个包含50个特征,其中只有5个提供信息的数据集.`sklearn.datasets.make_classification`生成) ・应用PCA,检查解释方差曲线是否正确识别出数据实质上是5维的.

### 提示(提示)

**练习 1。**阅读 `PCA`类中`inverse_transform`计算10、50和200个主要成分时的`reconstruction_error`随着主要成分数量增加,误差必须降低.

**练习 2。**在同一小组里,只会发生变化.`perplexity`对于`sklearn.manifold.TSNE`拟合三次,并使用相同的`random_state`较低的困惑只关注少数邻居,因此预期形成紧的小;较高的困惑关注更多的邻居,因此预期形成更大,更平滑的群.

**练习 3。**调用`make_classification(n_features=50, n_informative=5, n_redundant=45)`拟合`PCA`并且印制累积解释方差. 冗余特征是信息特征的线性组合,因此在5个主要成分中曲线几乎达到1.0.`n_redundant=0`其他45个特征变为独立的噪音,曲线不会再趋向平缓.

## 关键术语(关键条款)

| 术语 | 通俗说法 | 实际含义 |
|------|----------------|----------------------|
| 维度灾难（Curse of Dimensionality） | “特征太多” | 随维度增加，距离、体积和数据密度都表现得违背直觉，模型需要指数增长的数据来弥补。 |
| 主成分分析（PCA） | “减少维度” | 旋转坐标系，使轴对齐最大方差方向，然后丢弃低方差轴。 |
| 主成分（Principal Component） | “重要方向” | 协方差矩阵的特征向量，即特征空间中数据变化最多的方向。 |
| 解释方差比（Explained Variance Ratio） | “这个成分有多少信息” | 一个主成分捕捉的总方差比例。将前 $k$ 个比例求和，可知 $k$ 个成分保留了多少信息。 |
| 协方差矩阵（Covariance Matrix） | “特征如何相关” | 对称矩阵，其中 $(i,j)$ 项衡量特征 $i$ 和 $j$ 如何共同变化，对角项为各特征的方差。 |
| t 分布随机邻域嵌入（t-SNE） | “那个聚类图” | 通过保留点对邻域概率将高维数据映射到二维的非线性方法，适合可视化，不适合预处理。 |
| 统一流形近似与投影（UMAP） | “更快的 t-SNE” | 基于拓扑数据分析的非线性方法，保留局部和部分全局结构，比 t-SNE 更易扩展。 |
| 困惑度（Perplexity） | “t-SNE 的调节旋钮” | 控制每个点考虑的有效邻居数量。低困惑度关注很局部的结构，高困惑度捕捉更广泛的模式。 |
| 流形（Manifold） | “数据所在的曲面” | 嵌入高维空间的低维曲面。一张在三维空间中揉皱的纸就是二维流形。 |

## 延伸阅读(进一步阅读)

- [主成分分析教程](https://arxiv.org/abs/1404.1100)开始清晰推导PCA
- [如何有效使用 t-SNE](https://distill.pub/2016/misread-tsne/)关于t-SNE 陷与参数选择的交互指南
- [UMAP 文档](https://umap-learn.readthedocs.io/)- UMAP 作者提供的理论与实践指导
