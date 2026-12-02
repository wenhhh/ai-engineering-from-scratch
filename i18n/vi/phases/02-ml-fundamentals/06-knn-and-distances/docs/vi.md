# K gần邻与距离(K gần nhất hàng xóm và khoảng cách)

> 存储 toàn bộ dữ liệu, qua việc kiểm tra hàng xóm để dự đoán. Đây là thuật toán đơn giản nhất và thực sự hiệu quả.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 1（第 14 课范数与距离）
**Time:** ~90 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Từ zero thực hiện có thể cấu hình K 支持距离加权投票的 KNN 分类和归归
- So sánh L1、L2、yếu dây với khoảng cách 可夫基, để chọn một loại dữ liệu nhất định phù hợp với quy mô
- 解释维度灾难,并展示 KNN tại sao trong không gian cao
- Xây dựng cho tìm kiếm gần hàng xóm hiệu quả cao KD 树, phân tích nó tốt hơn tìm kiếm bạo lực

## 问题(Vấn đề)

Bạn có một tập dữ liệu. Khi một điểm dữ liệu mới đến, bạn cần phân loại hoặc dự đoán số lượng của nó. Bạn không cần như quay lại tuyến tính hoặc SVM như vậy để học các tham số từ dữ liệu, chỉ khi bạn tìm thấy khoảng cách từ điểm mới gần K điểm đào tạo, để chúng bỏ phiếu.

Đây là K gần邻 (K-cô cận nhất, KNN) ⋅ không có giai đoạn đào tạo, không cần phải học các tham số, cũng không cần phải tối thiểu hóa hàm mất tích.

Nó nghe có vẻ đơn giản và dường như không thể hiệu quả, nhưng trên nhiều vấn đề, đặc biệt là trong tập dữ liệu nhỏ, sức cạnh tranh của KNN vượt ra ngoài trực giác.

KNN cũng có tên khác nhau hiện tại trong các góc độ của AI hiện đại. Bộ dữ liệu khối lượng đối với các cài đặt (Embedding) thực hiện KNN  tìm kiếm;检索增强生成 (Retrieval-Augmented Generation, RAG) tìm kiếm các khối tài liệu K 个 gần đây nhất;

## 概念(The Concept)

### KNN 如何工作(Làm thế nào KNN hoạt động)

đặt một điểm dữ liệu và một điểm truy vấn mới:

1. 计算 truy vấn điểm đến tập trung dữ liệu khoảng cách của mỗi điểm
2. 按距离排序
3. 取最近的 K 个点
4. 分类时: đối với K 个邻居 bỏ phiếu đa số
5. Trở lại: trung bình hoặc tăng giá trị trung bình đối với K 个邻居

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

Đó là toàn bộ thuật toán. Không cần phải chuẩn bị, giảm độ hoặc tập luyện.

### 选择 K(Sử K)

K là siêu số duy nhất, kiểm soát trọng lượng của sự khác biệt so với sự khác biệt so với sự khác biệt:

| K | 行为 |
|---|----------|
| $K = 1$ | 决策边界跟随每个点。训练误差为零，方差高，会过拟合 |
| 小 K（3–5） | 对局部结构敏感，可以捕捉复杂边界 |
| 大 K | 边界更平滑，对噪声更稳健，可能欠拟合 |
| $K = N$ | 对每个点都预测多数类，偏差最大 |

 Đối với $N$个点的数据集, thường từ $K = \sqrt{N}$开始──二分类 使用奇数 K,避免平票──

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

### 距离度量(Tường đo khoảng cách)

距离函数定义什么是近──不同度量得到不同邻居,进而得到不同的预测──

默认使用 **L2 欧氏距离（Euclidean Distance）**, tức là đường thẳng.

```math
d(a, b) = \sqrt{\sum_i (a_i - b_i)^2}
```

Nó nhạy cảm với các đặc điểm.

**L1 曼哈顿距离（Manhattan Distance）**Đối với sự khác biệt tuyệt đối và. Nó không đối với sự khác biệt của phương diện, do đó, so với L2 hơn có thể chống lại các giá trị bất thường.

```math
d(a, b) = \sum_i \lvert a_i - b_i \rvert
```

**余弦距离（Cosine Distance）**角, 忽略模长, đối với văn bản và nhúng dữ liệu rất quan trọng.

```math
d(a, b) = 1 - \frac{a \cdot b}{\lVert a \rVert \, \lVert b \rVert}
```

**闵可夫斯基距离（Minkowski Distance）**用参数 $p$将 L1 和 L2 推广──

```math
\begin{aligned}
& d(a, b) = \left( \sum_i \lvert a_i - b_i \rvert^p \right)^{1/p} \\[6pt]
& p=1\text{: Manhattan} \\
& p=2\text{: Euclidean} \\
& p \to \infty\text{: Chebyshev (max absolute difference)}
\end{aligned}
```

选择哪种度量 phụ thuộc vào dữ liệu:

| 数据类型 | 最佳度量 | 原因 |
|-----------|------------|-----|
| 数值特征，尺度相近 | L2（欧氏距离） | 默认选择，适用于空间数据 |
| 数值特征，存在异常值 | L1（曼哈顿距离） | 稳健，不放大大差值 |
| 文本嵌入 | 余弦距离 | 模长是噪声，方向表达含义 |
| 高维稀疏数据 | 余弦距离或 L1 | L2 受维度灾难影响 |
| 混合类型 | 自定义距离 | 按特征类型组合度量 |

### 加权 KNN(Tánh KNN)

标准 KNN cho tất cả các hàng xóm K  trọng lượng tương tự, nhưng khoảng cách của hàng xóm 0.1 nên quan trọng hơn so với khoảng cách của hàng xóm 5.0 

**距离加权 KNN（Distance-weighted KNN）**Theo số lượng các đối tác:

```math
\begin{aligned}
& \text{weight}_i = \frac{1}{\text{distance}_i + \epsilon} \\[6pt]
& \text{For classification: weighted vote} \\
& \text{For regression: weighted average} = \frac{\sum_i w_i y_i}{\sum_i w_i}
\end{aligned}
```

$\epsilon$Sử dụng để ngăn chặn các điểm truy vấn và các điểm tập luyện hoàn toàn tái hợp thời gian trừ trừ.

KNN không nhạy cảm hơn với sự lựa chọn của K, vì dù sao, đóng góp của hàng xóm xa đều rất nhỏ.

### 维度灾难 (Đại ân của chiều kích)

KNN trong không gian cao độ hiệu suất giảm đi. Đây không phải là một mối quan tâm mơ hồ, mà là một thực tế toán học.

**问题 1：距离趋同。**Khi kích thước tăng lên, khoảng cách tối đa và khoảng cách tối thiểu so với gần 1 ⋅ tất cả các điểm đến các điểm truy vấn đều trở nên giống nhau ⋅

```
在 d 维空间中，对于均匀随机点：

d=2:    max_dist / min_dist = 变化范围很大
d=100:  max_dist / min_dist ~ 1.01
d=1000: max_dist / min_dist ~ 1.001

所有距离几乎相同时，“最近”就失去了意义。
```

**问题 2：体积爆炸。**Để tìm thấy K 个邻居 trong phạm vi chiếm tỷ lệ dữ liệu cố định, cần phải mở rộng bán kính tìm kiếm, bao gồm tỷ lệ lớn hơn trong không gian đặc trưng.

**问题 3：角落占主导。**Trong d 维单位 siêu hình, phần lớn khối lượng tập trung ở gần góc, chứ không phải trung tâm.

Kết quả thực tế là: số đặc điểm trong khoảng 2050 个以内时,KNN hiệu quả tốt.

### KD 树:快速近邻搜索(KD-tree: nhanh chóng tìm kiếm hàng xóm gần nhất)

暴力 KNN  tính toán khoảng cách từ mỗi điểm đào tạo, mỗi lần hỏi$O(n \cdot d)$, quá chậm đối với tập dữ liệu lớn.

KD 树 (KD-tree) dọc theo đặc điểm của轴递归划分空间, mỗi tầng dọc theo một chiều trong số trung gian được phân chia.

```mermaid
graph TD
    R["在 x1 的 5.0 处划分"] -->|"x1 <= 5.0"| L["在 x2 的 3.0 处划分"]
    R -->|"x1 > 5.0"| RR["在 x2 的 7.0 处划分"]
    L -->|"x2 <= 3.0"| LL["叶节点：3 个点"]
    L -->|"x2 > 3.0"| LR["叶节点：4 个点"]
    RR -->|"x2 <= 7.0"| RL["叶节点：2 个点"]
    RR -->|"x2 > 7.0"| RRR["叶节点：5 个点"]
```

Tìm những điểm gần nhất, đi qua cây để kiểm tra các điểm có điểm truy vấn, sau đó quay lại, chỉ có thể kiểm tra các điểm gần nhất trong khu vực gần đó.

低维时平均查询时间为 $O(\log n)$Nhưng ở cao cấp$d > 20$)时,KD 树退化为$O(n)$, vì các phân nhánh có thể loại bỏ trở lại ngày càng ít hơn.

### 球树:更适合中等维度(Ball trees: tốt hơn cho kích thước vừa phải)

球树 (Ball Tree) sẽ chia dữ liệu thành các bộ tròn siêu cầu, chứ không phải các hộp có tròn. Mỗi节点 xác định một quả cầu chứa tất cả các điểm của cây, tức là tâm cầu tăng bán kính.

相对KD 树的优势:
- Trong trung bình, mức độ cao nhất là 50 维.
- 能处理 không có trục đối với cấu trúc
- Bây quanh chặt hơn, tìm kiếm có thể cắt nhiều phân tử hơn

KD 树和球树都是精确算法──真正的大规模搜索 ((数百万点、数百维)则使用近似近邻 (近邻) 方法,如HNSW、IVF、乘积量化 (乘积量化) 产品量化 (产品量化) ⋅阶段 1 第 14 课介绍了这些方法──

### 惰性学习与急切学习(làm việc học lười biếng vs học đam mê)

KNN là máy học không năng động (inert learning machine) (Lent learner): tập luyện không làm việc, tất cả các công việc đều được hoàn thành trong dự đoán.

| 维度 | 惰性学习（KNN） | 急切学习（SVM、神经网络） |
|--------|------------|------------------------|
| 训练时间 | $O(1)$，只存储数据 | $O(n \cdot \text{epochs})$ |
| 预测时间 | 每次查询 $O(n \cdot d)$ | $O(d)$ 或 $O(\text{parameters})$ |
| 预测时内存 | 存储整个训练集 | 只存储模型参数 |
| 适应新数据 | 立即添加点 | 重新训练模型 |
| 决策边界 | 隐式，实时计算 | 显式，训练后固定 |

惰性学习适应以下情况:
- Số liệu tập hợp thường xuyên thay đổi, không cần phải đào tạo lại
- Chỉ cần dự đoán rất ít truy vấn
- 希望训练时间为零
- Số liệu đủ nhỏ, bạo lực tìm kiếm cũng nhanh

### 用于归归的KNN (KNN cho sự lùi lại)

KNN quay lại không làm đa số bỏ phiếu, mà đối với K 个邻居的目标值取平均──

```math
\begin{aligned}
& \text{prediction} = \frac{1}{K} \sum_{i \in K \text{ nearest neighbors}} y_i \\[6pt]
& \text{Or with distance weighting:} \\
& \text{prediction} = \frac{\sum_i w_i y_i}{\sum_i w_i} \quad \text{where } w_i = \frac{1}{\text{distance}_i + \epsilon}
\end{aligned}
```

KNN trở lại tạo ra phân đoạn số lượng thường xuyên dự đoán, tăng quyền sau có thể nhận được phân đoạn平滑 dự đoán. Nó không thể được đưa ra ngoài phạm vi dữ liệu đào tạo. Nếu mục tiêu đào tạo là giữa 0 đến 100, KNN sẽ không bao giờ dự đoán 200.

```figure
knn-smoothness
```

## 动手实现(Construit It)

### 第 1 步: hàm khoảng cách

实现 L1、L2、余弦和可夫斯基距离,与阶段 1 第14 课直接接──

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

### 第 2 步:KNN 分类器与归归器(KNN phân loại và lùi lại)

Xây dựng KNN hoàn chỉnh, hỗ trợ việc cấu hình K ≠ độ từ và các quyền tăng từ.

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

### 第 3 步:用于高效搜索的 KD 树(KD-tree để tìm kiếm hiệu quả)

Từ zero xây dựng KD 树, ở các chiều kích trung tâm số lượng là chuyển tiếp phân chia.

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

包含 toàn bộ các phương pháp hỗ trợ và trình bày`code/knn.py``code/knn.ts`Có chứa cùng một hàm với mô tả của TypeScript 移植 phiên bản, có thể sử dụng `npx tsx code/knn.ts`运行――

### 第 4 步: 特征缩放 (trong tính năng quy mô)

KNN cần tính năng thu hẹp, vì khoảng cách đối với tính năng có độ nhạy cảm.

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

## 实际应用( Sử dụng nó)

Sử dụng scikit-learn:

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

Số liệu tập hợp đủ lớn và kích thước đủ thấp, Scikit-làm tự động sử dụng KD 树或球树──高维数据则返回暴力搜索──可以通过`algorithm`参数控制 hành vi này.

对于大规模近邻搜索 ((数百万向量), sử dụng FAISS、Annoy hoặc向量数据库:

```python
import faiss

index = faiss.IndexFlatL2(dimension)
index.add(embeddings)
distances, indices = index.search(query_vectors, k=5)
```

## 练习(Các bài tập)

1. Trong bộ dữ liệu 3D 2D thực hiện KNN phân loại $K=1$$K=5$$K=15$和 $K=N$Biên giới quyết định, quan sát sự thay đổi từ quá thích hợp đến không thích hợp.

2. phân biệt trong 2、5、10、50、100、500 维空间 tạo ra 1000 个随机点── tính toán hai khoảng cách tối đa và hai khoảng cách tối thiểu cho từng chiều, vẽ đường cong của giá trị so với thay đổi chiều, hiển thị sự cố về chiều.

3. Trong việc sử dụng TF-IDF đối với số lượng văn bản phân loại các câu hỏi so sánh KNN của L1、L2 和余弦距离──.

4. Thực hiện KD 树, bao gồm 1k,10k,100k điểm trong không gian 2D,10D 50D, đo lường và so sánh nó với thời gian tìm kiếm bạo lực.

5. Vì vậy$y = \sin(x) + \text{noise}$构建加权 KNN 回归器──在 $K=3, 10, 30$Khi so sánh với không tăng quyền KNN, cho thấy quyền tăng quyền làm thế nào để tạo ra dự đoán dễ dàng hơn, đặc biệt là trong K 较大时

## 关键术语(Key Terms)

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

## 延伸阅读(Vì tiếp tục đọc)

- [Cover 与 Hart：最近邻模式分类（Nearest Neighbor Pattern Classification，1967）](https://ieeexplore.ieee.org/document/1053964)KNN  cơ bản bài báo, chứng minh tỷ lệ sai lầm của nó lên đến gấp đôi tỷ lệ sai lầm tốt nhất của Bayes
- [Friedman、Bentley、Finkel：在对数期望时间内寻找最佳匹配的算法（An Algorithm for Finding Best Matches in Logarithmic Expected Time，1977）](https://dl.acm.org/doi/10.1145/355744.355745):KD 树原始论文
- [Beyer 等：“最近邻”何时有意义？（When Is "Nearest Neighbor" Meaningful?，1999）](https://link.springer.com/chapter/10.1007/3-540-49257-7_15): Phân tích hình thức về thảm họa gần đây
- [scikit-learn 最近邻文档（Nearest Neighbors documentation）](https://scikit-learn.org/stable/modules/neighbors.html):包含算法选择的实用指南
- [FAISS：高效相似度搜索库（A Library for Efficient Similarity Search）](https://github.com/facebookresearch/faiss)Meta sử dụng hàng tỷ cấp gần như gần đây của các thư viện tìm kiếm
