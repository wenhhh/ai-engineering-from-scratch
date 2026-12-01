# 邻近与距离 (K-近邻和距离)

> 通过查看邻居来预测.这是最简单且有效的算法.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 1（第 14 课范数与距离）
**Time:** ~90 分钟

## 学习目标 (学习目标)

- 从零实现可配置 K 支持加权投票距离的 KNN 分类和回归
- 与可夫基距离相比,选择适合给定的数据类型的尺度
- 解释维度灾难,并展示KN为什么在高维空间中退化
- 构建用于高效近邻搜索的KD树,分析它何时优于暴力搜索

## 问题问题问题

你有一个数据集. 新数据点到来时,需要对其分类或预测数值进行分析. 你不必像线性回归或SVM那样从数据中学习参数,只要找到距离新点最近的 K 训练点,让它们投票即可.

这就是K近邻,K近邻,KNN) 没有训练阶段,没有学习参数,也没有最小化损失函数.

它听起来很简单,似乎不可能有效,但在许多问题上,特别是中小数据集上,KNN的竞争力超出直觉.

KNN 也以不同的名称出现现代AI的各个角落――向量数据库对嵌入式嵌 (Embedding) 执行 KNN 搜索;检索增强生成 (Retrieval-Augmented Generation,RAG) 寻找最近的 K 个文档块;推系统寻找相似的用户或物品――算法相同,规模和数据结构差异――

## 概念:概念

### KNN 如何工作(KNN的运作方式)

给定标签数据集和一个新的查询点:

1. 计算查询点到数据中心的每个点距离
2. 按距离排序
3. 取最近的K 个点
4. 分类时:对K个邻居进行多数投票
5. 回归时:对K个邻居的价值取平均或加权平均

```mermaid
graph TD
    Q["查询点 ?"] --> D["计算到所有<br>训练点的距离"]
    D --> S["按距离排序"]
    S --> K["选择最近的 K 个"]
    K --> C{"分类<br>还是回归？"}
    C -->|分类| V["多数投票"]
    C -->|回归| A["取平均值"]
    V --> P["预测"]
    A --> P
```

这就是整个算法. 没有必要适应,降级或训练轮次.

### 选择 K(选择 K)

控制偏差与方差的权衡:

| K | 行为 |
|---|----------|
| $K = 1$ | 决策边界跟随每个点。训练误差为零，方差高，会过拟合 |
| 小 K（3–5） | 对局部结构敏感，可以捕捉复杂边界 |
| 大 K | 边界更平滑，对噪声更稳健，可能欠拟合 |
| $K = N$ | 对每个点都预测多数类，偏差最大 |

对于$N$个点的数据集,常见$K = \sqrt{N}$开始──二分类使用奇数K,避免平票──

```mermaid
graph LR
    subgraph "K=1 (overfitting)" ["K=1（过拟合）"]
        A["锯齿状边界<br>跟随每个点"]
    end
    subgraph "K=15 (good)" ["K=15（良好）"]
        B["平滑边界<br>捕捉真实模式"]
    end
    subgraph "K=N (underfitting)" ["K=N（欠拟合）"]
        C["平坦边界<br>预测多数类"]
    end
    A -->|"增大 K"| B -->|"增大 K"| C
```

### 距离度量 (距离指标)

距离函数定义什么是近──不同度量得到不同的邻居,进而得到不同的预测──

默认使用**L2 欧氏距离（Euclidean Distance）**直接线距离

```math
d(a, b) = \sqrt{\sum_i (a_i - b_i)^2}
```

它对特征尺度敏感.

**L1 曼哈顿距离（Manhattan Distance）**对于绝对差异求和和. 它不对差值平方,因此比L2更能抵抗异常值.

```math
d(a, b) = \sum_i \lvert a_i - b_i \rvert
```

**余弦距离（Cosine Distance）**量向量角,忽略模长,对文本和嵌入数据至关重要.

```math
d(a, b) = 1 - \frac{a \cdot b}{\lVert a \rVert \, \lVert b \rVert}
```

**闵可夫斯基距离（Minkowski Distance）**用参数$p$将L1 和L2 推广.

```math
\begin{aligned}
& d(a, b) = \left( \sum_i \lvert a_i - b_i \rvert^p \right)^{1/p} \\[6pt]
& p=1\text{: Manhattan} \\
& p=2\text{: Euclidean} \\
& p \to \infty\text{: Chebyshev (max absolute difference)}
\end{aligned}
```

选择哪种度量取决于数据:

| 数据类型 | 最佳度量 | 原因 |
|-----------|------------|-----|
| 数值特征，尺度相近 | L2（欧氏距离） | 默认选择，适用于空间数据 |
| 数值特征，存在异常值 | L1（曼哈顿距离） | 稳健，不放大大差值 |
| 文本嵌入 | 余弦距离 | 模长是噪声，方向表达含义 |
| 高维稀疏数据 | 余弦距离或 L1 | L2 受维度灾难影响 |
| 混合类型 | 自定义距离 | 按特征类型组合度量 |

### 加权 KNN(重量 KNN)

标准KN对所有K邻居给予相同权力,但距离0.1邻居应比距离5.0邻居更重要.

**距离加权 KNN（Distance-weighted KNN）**根据距离的倒数,各邻居赋权:

```math
\begin{aligned}
& \text{weight}_i = \frac{1}{\text{distance}_i + \epsilon} \\[6pt]
& \text{For classification: weighted vote} \\
& \text{For regression: weighted average} = \frac{\sum_i w_i y_i}{\sum_i w_i}
\end{aligned}
```

$\epsilon$用于防止查询点与训练点完全重合时分为零.

对于K的选择,KN的权力更不敏感,因为无论如何,远处邻居的贡献都很小.

### 维度灾难 (维度灾难)

现在,我们在高维空间中表现退化.

**问题 1：距离趋同。**维度增加时,最大距离与最小距离比较接近1. 所有点到查询点都变得相同.

```
在 d 维空间中，对于均匀随机点：

d=2:    max_dist / min_dist = 变化范围很大
d=100:  max_dist / min_dist ~ 1.01
d=1000: max_dist / min_dist ~ 1.001

所有距离几乎相同时，“最近”就失去了意义。
```

**问题 2：体积爆炸。**要在占据数据的固定比例范围内找到K个邻居,必须扩大搜索半径,覆盖特征空间的比率更大.

**问题 3：角落占主导。**在d 维单位超立方体中,大部分体积集中在角落附近,而不是中心.随着d 增长,内切球的体积占比趋近零.

实际后果是:特征数量在约2050个时内,KNN 效果良好.超过这一范围,应先降维) 维度减少),如PCA、UMAP、t-SNE,再使用KNN;或采用能利用数据在低维结构中的树式搜索结构.

### 树:快速近邻搜索(KD树:快速近邻搜索)

暴力 KNN 计算查询点到每一个训练点的距离,每一次查询为$O(n \cdot d)$对于大数据集而言,

树 (木) 沿特征轴递归划分空间,每个层沿一个维度在中位数处划分.

```mermaid
graph TD
    R["在 x1 的 5.0 处划分"] -->|"x1 <= 5.0"| L["在 x2 的 3.0 处划分"]
    R -->|"x1 > 5.0"| RR["在 x2 的 7.0 处划分"]
    L -->|"x2 <= 3.0"| LL["叶节点：3 个点"]
    L -->|"x2 > 3.0"| LR["叶节点：4 个点"]
    RR -->|"x2 <= 7.0"| RL["叶节点：2 个点"]
    RR -->|"x2 > 7.0"| RRR["叶节点：5 个点"]
```

寻找最近的邻居,沿着树穿过到包含查询点的叶节点,然后回来,只有在附近的分区可能包含更接近的点时才检查它们.

低维时平均查询时间为$O(\log n)$,但在高维$d > 20$时,KD 树退化为$O(n)$由于可追溯的分支越来越少.

### 球树:更适合中等维度 (球树:适合中等尺寸)

球树 (Ball Tree) 将数据分为嵌套超球体,而不是轴对齐的盒子.

相对于KD树的优势:
- 在中等维度 (最高50维) 中表现更好
- 能处理非轴对齐结构
- 包围更紧,搜索时可以剪掉更多分支

树和球树都是精确算法. 实际的大规模搜索数百万点,数百维)则使用近似近邻的方法,如HNSW,IVF,乘积量化.

### 惰性学习与急切学习 (惰学习与热情学习)

简称KN是惰性学习器 (惰学习器):训练时不工作,所有工作都在预测时完成.

| 维度 | 惰性学习（KNN） | 急切学习（SVM、神经网络） |
|--------|------------|------------------------|
| 训练时间 | $O(1)$，只存储数据 | $O(n \cdot \text{epochs})$ |
| 预测时间 | 每次查询 $O(n \cdot d)$ | $O(d)$ 或 $O(\text{parameters})$ |
| 预测时内存 | 存储整个训练集 | 只存储模型参数 |
| 适应新数据 | 立即添加点 | 重新训练模型 |
| 决策边界 | 隐式，实时计算 | 显式，训练后固定 |

惰性学习适应以下情况:
- 数据集频繁变化,不需要重训地增减点
- 只有预测极少量查询
- 希望训练时间为零
- 数据集足够小,暴力搜索也很快

### 用于归归的KNN (KNN为回归)

对于K个邻居的目标值取平均.

```math
\begin{aligned}
& \text{prediction} = \frac{1}{K} \sum_{i \in K \text{ nearest neighbors}} y_i \\[6pt]
& \text{Or with distance weighting:} \\
& \text{prediction} = \frac{\sum_i w_i y_i}{\sum_i w_i} \quad \text{where } w_i = \frac{1}{\text{distance}_i + \epsilon}
\end{aligned}
```

由于KNN回归产生分段常数预测,加权后可得到分段平滑预测――它无法外推出 (Extrapolate) 到训练数据范围之外――如果训练目标在0到100之间,KNN永远不会预测200――

```figure
knn-smoothness
```

## 动手实现(建立它)

### 第1步:距离函数 (距离函数)

实现L1、L2、余弦和可夫斯基距离,与阶段1 第14课直接接

```python
import math

def l2_distance(a, b):
    return math.sqrt(sum((ai - bi) ** 2 for ai, bi in zip(a, b)))

def l1_distance(a, b):
    return sum(abs(ai - bi) for ai, bi in zip(a, b))

def cosine_distance(a, b):
    dot_val = sum(ai * bi for ai, bi in zip(a, b))
    norm_a = math.sqrt(sum(ai ** 2 for ai in a))
    norm_b = math.sqrt(sum(bi ** 2 for bi in b))
    if norm_a == 0 or norm_b == 0:
        return 1.0
    return 1.0 - dot_val / (norm_a * norm_b)

def minkowski_distance(a, b, p=2):
    if p == float('inf'):
        return max(abs(ai - bi) for ai, bi in zip(a, b))
    return sum(abs(ai - bi) ** p for ai, bi in zip(a, b)) ** (1 / p)
```

### 第2步:KNN 分类器与归归器(KNN分类器和归归器)

构建完整的KNN,支持配置K、距离度量以及可选的距离加权.

```python
class KNN:
    def __init__(self, k=5, distance_fn=l2_distance, weighted=False,
                 task="classification"):
        self.k = k
        self.distance_fn = distance_fn
        self.weighted = weighted
        self.task = task
        self.X_train = None
        self.y_train = None

    def fit(self, X, y):
        self.X_train = X
        self.y_train = y

    def predict(self, X):
        return [self._predict_one(x) for x in X]
```

### 第3步:用于高效搜索的KD树 (KD树)

从零构建到KD树,在各维度中位数处递归划分.

```python
class KDTree:
    def __init__(self, X, indices=None, depth=0):
        # Recursively partition the data
        self.axis = depth % len(X[0])
        # Split on median of the current axis
        ...

    def query(self, point, k=1):
        # Traverse to leaf, then backtrack
        ...
```

包含所有辅助方法及演示的完整实现`code/knn.py`,我知道.`code/knn.ts`是包含同一个函数和演示的TypeScript移植版,可使用`npx tsx code/knn.ts`运行.

### 第4步:特征缩放 (特征缩放)

由于距离对特征量级敏感,KN需要特征缩小.

```python
def standardize(X):
    n = len(X)
    d = len(X[0])
    means = [sum(X[i][j] for i in range(n)) / n for j in range(d)]
    stds = [
        max(1e-10, (sum((X[i][j] - means[j]) ** 2 for i in range(n)) / n) ** 0.5)
        for j in range(d)
    ]
    return [[((X[i][j] - means[j]) / stds[j]) for j in range(d)] for i in range(n)], means, stds
```

## 实际应用 (使用它)

使用小说学习:

```python
from sklearn.neighbors import KNeighborsClassifier
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import Pipeline

clf = Pipeline([
    ("scaler", StandardScaler()),
    ("knn", KNeighborsClassifier(n_neighbors=5, metric="euclidean")),
])
clf.fit(X_train, y_train)
print(f"Accuracy: {clf.score(X_test, y_test):.4f}")
```

很高的数据量则返回暴力搜索.`algorithm`参数控制这一行为.

对于大规模近邻搜索 (数百万向量),使用 FAISS、Annoy 或向量数据库:

```python
import faiss

index = faiss.IndexFlatL2(dimension)
index.add(embeddings)
distances, indices = index.search(query_vectors, k=5)
```

## 练习(练习)

1. 在三分类二维数据集实现KN 分类――绘制$K=1$,我知道.$K=5$,我知道.$K=15$和 $K=N$观察从适合到不适合的变化.

2. 分别在2、5、10、50、100、500维空间生成1000个随机点――对各维度计算最大两距离与最小两距离的比较,绘制比值与维度变化的曲线,展示维度灾难――

3. 在使用TF-IDF向量文本分类问题上比较KN的L1、L2 和余弦距离.

4. 实现KD树,对2D,10D、50D空间包含1k,10k,100k个点的数据集,测量并与暴力搜索的查询时间进行比较. 从多少维度起,KD树不再比暴力搜索快?

5. 为$y = \sin(x) + \text{noise}$构建加权 KNN 回归器──在$K=3, 10, 30$时与未加权 KNN比较,展示加权如何产生更平滑的预测,特别是在K较大时.

## 关键术语(关键条款)

| 术语 | 实际含义 |
|------|----------------------|
| K 近邻（K-nearest Neighbors） | 找到距离查询最近的 K 个训练点来预测的非参数算法 |
| 惰性学习（Lazy Learning） | 训练时不计算，所有工作在预测时完成。KNN 是典型例子 |
| 急切学习（Eager Learning） | 训练时大量计算，构建紧凑模型。大多数机器学习算法属于此类 |
| 维度灾难（Curse of Dimensionality） | 高维中距离趋同，邻域扩大到覆盖大部分空间，使 KNN 失效 |
| KD 树（KD-tree） | 沿特征轴递归划分空间的二叉树，低维查询为 $O(\log n)$ |
| 球树（Ball Tree） | 嵌套超球体构成的树，在中等维度（最高约 50 维）中优于 KD 树 |
| 加权 KNN（Weighted KNN） | 按距离倒数赋予邻居权重，越近的邻居对预测影响越大 |
| 特征缩放（Feature Scaling） | 将特征归一到可比较的范围，KNN 等基于距离的方法需要这一步 |
| 多数投票（Majority Vote） | 统计 K 个邻居中哪个类别最常见，以此分类 |
| 暴力搜索（Brute Force Search） | 计算到每个训练点的距离，每次查询 $O(n \cdot d)$。精确，但 $n$ 大时很慢 |
| 近似最近邻（Approximate Nearest Neighbor） | 比精确搜索快得多地寻找近似最近点的算法，如 HNSW、LSH、IVF |
| 沃罗诺伊图（Voronoi Diagram） | 一种空间划分，每个区域包含距离某个训练点比其他训练点更近的所有点。$K=1$ 的 KNN 产生这种边界 |

## 延伸阅读(进一步阅读)

- [Cover 与 Hart：最近邻模式分类（Nearest Neighbor Pattern Classification，1967）](https://ieeexplore.ieee.org/document/1053964)根据KNN的论文,证明其错误率高于贝叶斯最优的错误率的两倍
- [Friedman、Bentley、Finkel：在对数期望时间内寻找最佳匹配的算法（An Algorithm for Finding Best Matches in Logarithmic Expected Time，1977）](https://dl.acm.org/doi/10.1145/355744.355745)开奖结果:
- [Beyer 等：“最近邻”何时有意义？（When Is "Nearest Neighbor" Meaningful?，1999）](https://link.springer.com/chapter/10.1007/3-540-49257-7_15)关于近邻灾害的形式分析
- [scikit-learn 最近邻文档（Nearest Neighbors documentation）](https://scikit-learn.org/stable/modules/neighbors.html)包含算法选择的实用指南
- [FAISS：高效相似度搜索库（A Library for Efficient Similarity Search）](https://github.com/facebookresearch/faiss)测量了近近近近的搜索库
