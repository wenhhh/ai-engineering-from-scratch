# 降维(Từ kích thước)

> Dữ liệu có cấu trúc cao, từ góc độ thích hợp để quan sát, bạn có thể tìm thấy nó.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 1，第 01 课（线性代数直觉）、第 02 课（向量、矩阵与运算）、第 03 课（特征值与特征向量）、第 06 课（概率与分布）
**Time:** ~90 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Từ zero thực hiện phân tích thành phần chính (PCA): tập trung dữ liệu, tính toán, phân tích và đưa ra các mô hình.
- 使用解释方差比(Tương lệ biến thể được giải thích) với肘部法(Elbow Method) chọn số lượng thành phần chính
- So sánh PCA, t-SNE và UMAP đối với số MNIST thực hiện hiệu quả hình ảnh hóa hai chiều, và mô tả cân nặng của chúng
- 应用带径向基函数核(Radial Base Function,RBF) của hạt nhân PCA, tách biệt với tiêu chuẩn PCA 无法处理的非线性数据结构

## 问题(Vấn đề)

Trong tập dữ liệu của bạn, mỗi mẫu có 784 đặc điểm. Chúng có thể là giá trị hình ảnh của một số chữ viết tay, mức độ biểu hiện gen, hoặc tín hiệu hành vi của người dùng. Bạn không thể hình dung được 784 chiều kích, không thể vẽ ra, thậm chí không thể tưởng tượng trong não.

Nhưng 784 tính năng này rất nhiều lỏng lẻo. Thông tin thực sự nằm trên một hình dạng cong nhỏ hơn.

降维就是寻找这个更小的曲面――它把784 维数据压缩到2、10或50 维,同时保留重要结构――

## 概念(The Concept)

### 维度灾难 (Đại ân của chiều kích)

Cao维空间 trái ngược trực giác.

**距离失去意义。**Trong không gian cao, khoảng cách giữa hai điểm tự nhiên có xu hướng giống nhau. Nếu mỗi điểm đến điểm khác không giống nhau, tìm kiếm gần nhất sẽ không hiệu quả.

```
维度         平均距离比（随机点之间的最大值/最小值）
2            ~5.0
10           ~1.8
100          ~1.2
1000         ~1.02
```

**体积集中在角落。** $d$维单位超立方体有 $2^d$Trong 100 chiều, hầu hết các khối lượng đều nằm ở góc xa trung tâm.

**数据需求呈指数增长。**Để giữ cùng mật độ mẫu, từ 2 维 mở rộng đến 20 维 có nghĩa là cần thiết.$10^{18}$倍的数据――数据永远不够―― giảm chiều kích có thể khiến mật độ dữ liệu trở lại mức có thể sử dụng――

### PCA: tìm kiếm những hướng quan trọng

Các phân tích chính của PCA tìm kiếm các biến đổi dữ liệu lớn nhất. Nó xoay trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục trục tr tr tr trục trục trục tr trục trục trục tr trục trục trục tr tr tr tr trục tr tr tr trục trục trục trục tr tr tr tr tr trục tr tr tr tr tr tr tr tr tr trục trục trục tr tr tr tr tr tr tr tr tr tr tr tr trục tr tr tr tr tr tr tr tr tr tr tr tr tr tr tr tr tr tr tr tr tr tr tr trục tr tr tr tr tr tr tr tr tr tr tr tr tr trục tr tr tr tr tr tr tr tr tr tr tr tr tr tr tr tr tr tr tr tr

算法如下:

```
1. 中心化数据             （每个特征减去其均值）
2. 计算协方差             （特征如何共同变化）
3. 特征分解               （寻找主要方向）
4. 按特征值排序           （方差最大的在前）
5. 投影                   （保留前 k 个特征向量，丢弃其余）
```

Tại sao sử dụng các đặc điểm phân chia? √ Eigendecomposition? √ Cự tỷ lệ đối xứng (Covariance Matrix) đối称且半正定──其特征向量是特征空间中的正交方向,特征值说明每个方向捕捉了多少方差──最大特征值对应的特征向量指向最大方差方向──

```mermaid
graph LR
    A["原始数据（二维）\n数据同时沿\nx 和 y 方向分散"] -->|"PCA 旋转"| B["PCA 之后\nPC1 捕捉伸展方向的分布\nPC2 捕捉狭窄方向的分布\n丢弃 PC2 只损失少量信息"]
```

- **PCA 之前：**Số liệu về các điểm trên các góc, trên các x y y
- **PCA 之后：**坐标系旋转, làm cho PC1 đối với 齐最大方差方向 () 伸展方向 (), PC2 đối với 齐最小方差方向 () 狭方向 ()
- **降维：**Thả PC2  tương đương với việc đưa dữ liệu vào PC1, chỉ mất ít thông tin

### 解释方差比(Tình tỷ lệ biến động giải thích)

Mỗi thành phần chính (Phụ thể chính) nắm bắt một phần của sự khác biệt tổng quát, giải thích sự khác biệt cho bạn biết phần này có nhiều hơn.

```
主成分       特征值        解释方差比         累积值
PC1          4.73          0.473              0.473
PC2          2.51          0.251              0.724
PC3          1.12          0.112              0.836
PC4          0.89          0.089              0.925
...
```

Khi tích lũy phân tích đạt 0,95, các thành phần chính này nắm bắt 95% thông tin.

### 选择主成分数量 (Chọn số thành phần)

三种策略:

1. **阈值。**Bảo tồn đủ nhiều thành phần chủ yếu, giải thích 9095% của sự khác biệt.
2. **肘部法。**绘制 các phân tích về các thành phần chính, tìm vị trí giảm mạnh.
3. **下游性能。**Sử dụng PCA làm dự án xử lý, quét $k$Và đo lường tỷ lệ chính xác mô hình.$k$

### t-SNE:保留邻域(t-SNE: bảo tồn các khu phố)

t 分布随机邻域嵌入 (t-Distributed Stochastic Neighbor Embedding,t-SNE) chuyên về hình ảnh hình ảnh. Nó sẽ có một lượng lớn dữ liệu được hiển thị đến hai cấp độ.

直觉是: Trong không gian nguyên thủy, phân bố xác suất trên khoảng cách tính toán điểm đối với.

T-SNE's Key Nature:
- Không dây. Nó có thể phát triển PCA không thể xử lý.
- 随机性──不同运行会产生不同布局──
- 困惑度(Khác động)参数控制考虑多少邻居(典型范围:550)。
- 输出中与之间的距离没有意义,只有本身有意义──
- Lập dữ liệu lớn trên bộ dữ liệu chậm hơn, phức tạp theo định nghĩa$O(n^2)$

### UMAP:更快且更好地保留全局结构(UMAP: nhanh hơn, cấu trúc toàn cầu tốt hơn)

统一流形近似与投影 (Uniform Manifold Approximation and Projection, UMAP) là một phương pháp làm việc tương tự như t-SNE, nhưng có hai ưu điểm:
- Hơn nữa, nó sử dụng gần như gần nhau, không tính toán tất cả các điểm đối với khoảng cách.
- Cơ cấu toàn diện tốt hơn.

UMAP trong cao tầng không gian xây dựng thêm quyền biểu tượng, tìm lại càng tốt để giữ lại cấu trúc thấp của biểu tượng.

关键参数:
- `n_neighbors`Với số lượng hàng xóm xác định cấu trúc địa phương (tương tự như bối rối) ◊ giá trị càng lớn, toàn bộ cấu trúc được giữ lại càng nhiều.
- `min_dist`: Output trung điểm tập hợp có nhiều hơn mật độ.

### 如何选择方法(Khi nào sử dụng)

| 方法 | 使用场景 | 保留内容 | 速度 |
|--------|----------|-----------|-------|
| PCA | 训练前预处理 | 全局方差 | 快（精确），可处理数百万样本 |
| PCA | 快速探索性可视化 | 线性结构 | 快 |
| t-SNE | 可用于发表的二维图 | 局部邻域 | 慢（理想情况为 < 10k 样本） |
| UMAP | 大规模二维可视化 | 局部及部分全局结构 | 中等（可处理数百万样本） |
| PCA | 模型特征降维 | 按方差排序的特征 | 快 |
| t-SNE / UMAP | 理解簇结构 | 簇的分离情况 | 中等到慢 |

经验法则: dự án xử lý và nén dữ liệu sử dụng PCA, cần có cấu trúc hình dạng khi sử dụng t-SNE hoặc UMAP.

### 核主成分分析 (PCA hạt nhân)

标准PCA 寻找线性子空间,旋转坐标系并丢弃坐标轴―― nhưng nếu dữ liệu nằm trên một dòng không线性, không thể sử dụng đường thẳng tách biệt,标准PCA không thể cung cấp sự giúp đỡ――

核PCA được áp dụng trong không gian có tính năng cao do hàm hạt nhân dẫn dắt.

算法如下:
1. 计算核矩阵 $K$, trong số đó $K_{ij} = k(x_i, x_j)$
2. Trong đặc điểm không gian trung tâm
3. Các mô hình phân tích hạt nhân của mô hình trung tâm hóa
4. 前几个特征向量$1/\sqrt{\text{eigenvalue}}$缩放) là投影

常见核函数:

| 核 | 公式 | 适用情况 |
|--------|---------|----------|
| 径向基函数（RBF，高斯） | $\exp(-\gamma \lVert x - y \rVert^2)$ | 多数非线性数据、光滑流形 |
| 多项式（Polynomial） | $(x \cdot y + c)^d$ | 多项式关系 |
| Sigmoid | $\tanh(\alpha x \cdot y + c)$ | 类似神经网络的映射 |

核 PCA 与标准 PCA 的选择:

| 标准 | 标准 PCA | 核 PCA |
|-----------|-------------|------------|
| 数据结构 | 线性子空间 | 非线性流形 |
| 速度 | $O(\min(n^2 d, d^2 n))$ | $O(n^2 d + n^3)$ |
| 可解释性 | 主成分是特征的线性组合 | 主成分无法直接从特征角度解释 |
| 可扩展性 | 可处理数百万样本 | 核矩阵为 $n \times n$，受内存限制 |
| 重建 | 直接逆变换 | 需要原像近似（Pre-image Approximation） |

Ví dụ điển hình là hai chiều cùng vòng tròn: hai vòng tròn nằm bên trong vòng tròn khác. PCA tiêu chuẩn Đặt chúng chiếu lên cùng một đường tròn, không sử dụng phân loại.

### 重建误差(Lỗi tái thiết)

Làm thế nào để giảm hiệu quả? Làm 784 dimension giảm xuống 50 dimension, mất gì?

衡量重建差:
1. 将数据投影到$k$维:$X_{\text{reduced}} = X W_k$
2. Đặt:$\hat{X} = X_{\text{reduced}} W_k^T$
3. 计算均方误差 (Mức độ sai lầm bình phương trung bình,MSE):$\text{mean}((X - \hat{X})^2)$

Đối với PCA, có một mối quan hệ đơn giản giữa sự khác biệt xây dựng lại và sự khác biệt giải thích:

```math
\begin{aligned}
\text{Reconstruction error} &= \text{sum of eigenvalues NOT included} \\
\text{Total variance} &= \text{sum of ALL eigenvalues} \\
\text{Fraction lost} &= \frac{\text{sum of dropped eigenvalues}}{\text{sum of all eigenvalues}}
\end{aligned}
```

Mỗi thành phần chính của giải thích khác nhau:

```math
\text{explained\_ratio}_k = \frac{\text{eigenvalue}_k}{\sum \text{all eigenvalues}}
```

Với số lượng thành phần chính là một trục dài, tích hợp giải thích cách khác nhau là một trục dài, có được 肘部曲线.
- 曲线趋平处(收益递减)
- 累积方差越过值处( thường là 0,90 hoặc 0,95)
- 下游 nhiệm vụ hiệu suất vào nền tảng

重建差不仅可用于选择 $k$, cũng có thể được sử dụng để kiểm tra bất thường: mẫu tái tạo lỗi cao là không phù hợp với giá trị phân nhóm của không gian học. Đây là cơ sở của kiểm tra bất thường dựa trên PCA trong hệ thống sản xuất.

```figure
pca-axes
```

## 动手实现(Construit It)

TypeScript 移植版 nằm ở`code/dim_reduction.ts`❖MNIST 演示 cần học hỏi một chút, vì vậy chỉ hoạt động trong Python ❖

```bash
python3 code/dim_reduction.py
npx tsx code/dim_reduction.ts
```

### 第 1 步: Từ零 thực hiện PCA(Bước 1: PCA từ đầu)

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

### 第 2 步:在合成数据上测试(Bước 2: Kiểm tra dữ liệu tổng hợp)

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

### 第 3 步:二维 MNIST 数字(Step 3: MNIST số trong 2D)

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

### 第 4 步:与 sklearn比较(Bước 4: So sánh với sklearn)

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

### 第 5 步:Umap比较(Step 5: Umap so sánh)

```python
try:
    from umap import UMAP

    reducer = UMAP(n_components=2, n_neighbors=15, min_dist=0.1, random_state=42)
    X_umap = reducer.fit_transform(X_mnist)
    print(f"UMAP output shape: {X_umap.shape}")
except ImportError:
    print("Install umap-learn: pip install umap-learn")
```

## 实际应用( Sử dụng nó)

Sử dụng PCA như phân loại trước của dự xử lý:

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

远未达到784维时, hiệu suất đã vào trong thời gian nền tảng.

## 交付成果(Ship It)

本课交付:
- `outputs/skill-dimensionality-reduction.md`- Để cho các nhiệm vụ lựa chọn thích hợp để nâng cao kỹ năng

## 练习(Các bài tập)

1. 修改 PCA 类,使其支持 `inverse_transform`△ phân biệt sử dụng 10、50 和 200 thành phần chính tái tạo MNIST số, in các sai lầm tái tạo riêng của mình ((với giá trị khác biệt dữ liệu ban đầu) 

2. Trong cùng một tập hợp MNIST, phân biệt sử dụng sự bối rối 5、30 và 100 运行 t-SNE── mô tả cách sản xuất thay đổi── Tại sao sự bối rối sẽ ảnh hưởng đến độ mật độ?

3.  lấy một chứa 50 đặc điểm, trong đó chỉ có 5 cung cấp dữ liệu tập hợp thông tin `sklearn.datasets.make_classification`生成) ・ ứng dụng PCA, kiểm tra giải thích đường cong khác nhau có chính xác nhận ra dữ liệu trên thực chất là 5 维的──

### 提示(Công cớ)

**练习 1。**阅读 `PCA`类中 `inverse_transform`,并 cho mỗi số thành phần chính riêng biệt phù hợp với một mô hình.`reconstruction_error`; Khi số lượng thành phần chính tăng lên, sai lệch phải giảm đi.

**练习 2。**Trong cùng một tập hợp chỉ thay đổi `perplexity`Đối với`sklearn.manifold.TSNE`拟合三次,并使用相同的 `random_state`                                                                                                                                                                                                                                                              

**练习 3。**调用 `make_classification(n_features=50, n_informative=5, n_redundant=45)`,拟合 `PCA`Và in các phân biệt tích hợp. Các đặc điểm dư là các kết hợp tuyến tính của các đặc điểm thông tin, do đó đường cong ở 5 thành phần chính gần như đạt 1.0 .`n_redundant=0`: 45 đặc điểm còn lại biến thành tiếng ồn độc lập, đường cong sẽ không quay lại xu hướng bình tĩnh.

## 关键术语(Key Terms)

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

## 延伸阅读(Vì tiếp tục đọc)

- [主成分分析教程](https://arxiv.org/abs/1404.1100)(Shlens) - Từ cơ sở bắt đầu rõ ràng推导 PCA
- [如何有效使用 t-SNE](https://distill.pub/2016/misread-tsne/)(Wattenberg và khác) -  关于 t-SNE 陷与参数选择的交互指南
- [UMAP 文档](https://umap-learn.readthedocs.io/)- UMAP Giới thiệu về lý thuyết và thực hành
