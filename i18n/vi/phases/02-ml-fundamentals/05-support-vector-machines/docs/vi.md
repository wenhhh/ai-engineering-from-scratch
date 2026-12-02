# 支持向量机(Tình hỗ trợ vector)

> Trong hai loại tìm thấy đường phố rộng nhất. Đó là toàn bộ ý tưởng.

**Type:** Build
**Language:**Python
**Prerequisites:** 阶段 1（第 08 课优化、第 14 课范数与距离、第 18 课凸优化）
**Time:** ~90 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Sử dụng kết nối mất, tiến hành giảm thang trên hình thức ban đầu, từ không thực hiện hỗ trợ đường dẫn
- 解释最大间隔原则,并从训练好的模型中识别支持向量
- So sánh hạt nhân có nhiều hạt nhân với hạt nhân RBF, giải thích kỹ thuật hạt nhân làm thế nào để tránh hiển nhiên của các mô hình hiển nhiên
-  đánh giá cân bằng giữa độ phân biệt giữa độ phân biệt và độ phân biệt giữa các yếu tố kiểm soát

## 问题(Vấn đề)

Bạn có hai loại điểm dữ liệu, cần vẽ một đường thẳng (hoặc siêu phẳng, siêu phẳng) sẽ phân chia chúng.

选择间隔 (margin) 最大的那条──间隔是决策边界与两侧近数据点之间的距离──间隔越宽,分类器越有把握,对未见数据的泛化也越好──

Sự trực tiếp này đã đưa ra hỗ trợ mô hình máy (Support Vector Machine, SVM), một trong những thuật toán đẹp nhất trong hình thức toán học máy học. Trước khi sự xuất hiện của deep learning, SVM từng là phương pháp phân loại chính. Đối với các tập hợp dữ liệu nhỏ, dữ liệu cao, cũng như các vấn đề về các mô hình cần rõ ràng, có lý thuyết đảm bảo, nó vẫn là lựa chọn tốt nhất.

SVM với giai đoạn 1 直接相连:其优化是凸的 (?? ),间隔通过范数 (?? ),间隔通过范数 (?? ), Norm (?? 量) (?? ),核技巧 (??  Kernel Trick) (??  Kernel Trick) (??  Kernel Trick) (??  Kernel Trick) (??  Kernel Trick) (??  Kernel Trick) (??  Kernel Trick) (??  Kernel Trick) (??  Kernel Trick) (??  Kernel Trick) (??  Kernel Trick) (??  Kernel Trick) (??  Kernel Trick) (??  Kernel Trick) (??) (??  Kernel Trick) (??) (??  Kernel Trick) (??) (??  Kernel Trick) (??) (??) (??) (??  ) (?? ) (?? ) (?? ) (?? ) (?? ) (?? ) (?? ) (?? ) (?? ) (?? ) (?? ) (?? ) (?? ) (?? ) (?? ) () () () () () () () () () () () () () () () () () () () () () () () () () () () () () () () () () () () () () () () () () () () () () () () () () () () () () () () () () () () () () () () () () () () () () () () () () ()

## 概念(The Concept)

### 最大间隔分类器 (Định dạng phân loại biên giới tối đa)

给定线性可分数据,标签 $y_i \in \lbrace -1, +1 \rbrace$, đặc tính$x_i$Chúng tôi muốn tìm ra các loại phân chia siêu phẳng $w^T x + b = 0$

Điểm$x_i$Hành vi của siêu平面 là:

```math
\text{distance} = \frac{\lvert w^T x_i + b \rvert}{\lVert w \rVert}
```

Đối với các điểm chính xác, có$y_i (w^T x_i + b) > 0$❖ Độ rộng khoảng cách bằng với siêu phẳng đến bất kỳ bên nào gần điểm khoảng cách hai lần.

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

等价地, tối thiểu hóa $\lVert w \rVert^2$Tự dụng:

```math
\begin{aligned}
\text{minimize} \quad & \frac{1}{2} \lVert w \rVert^2 \\
\text{subject to} \quad & y_i (w^T x_i + b) \ge 1 \quad \text{for all } i
\end{aligned}
```

Đây là một chương trình hình chữ số có một giải pháp toàn diện duy nhất.$y_i (w^T x_i + b) = 1$Các điểm, là hỗ trợ các khối lượng (Support Vector) ⋅ chỉ khi chúng quyết định quyết định biên giới ⋅ di chuyển hoặc di chuyển bất kỳ điểm không hỗ trợ nào, biên giới sẽ không thay đổi ⋅

### 支持向量:关键的少数(Các vector hỗ trợ: số ít quan trọng)

```mermaid
graph TD
    subgraph Classification["分类（Classification）"]
        SV1["支持向量（+ 类）<br>y(w'x+b) = 1"] --- DB["决策边界<br>w'x+b = 0"]
        DB --- SV2["支持向量（- 类）<br>y(w'x+b) = 1"]
    end
    O1["其他 + 类点<br>（不影响边界）"] -.-> SV1
    O2["其他 - 类点<br>（不影响边界）"] -.-> SV2
```

Phần lớn các điểm tập luyện không liên quan quan, chỉ có hỗ trợ tập thể quan trọng.

Số lượng khối lượng cũng cho ra một giới hạn về sự khác biệt phổ biến.

### 软间隔:用 C 参数处理噪声(Màn nhạt: xử lý tiếng ồn với tham số C)

Thực tế dữ liệu rất ít có thể phân tích hoàn toàn. Có một số điểm có thể nằm ở một bên biên giới sai lầm, hoặc nằm trong khoảng cách bên trong.

```math
\begin{aligned}
\text{minimize} \quad & \frac{1}{2} \lVert w \rVert^2 + C \sum_i \xi_i \\
\text{subject to} \quad & y_i (w^T x_i + b) \ge 1 - \xi_i \\
& \xi_i \ge 0 \quad \text{for all } i
\end{aligned}
```

松变量 $\xi_i$Đường điểm$i$违反间隔约束的程度──$C$ kiểm soát quyền kiểm soát:

| $C$ 值 | 行为 |
|---------|----------|
| 大 $C$ | 重罚违约。间隔窄，误分类少。过拟合 |
| 小 $C$ | 允许更多违约。间隔宽，误分类多。欠拟合 |

$C$Với cường độ hợp lý thành phản比.$C$= 弱正则化──小$C$= 强正则化。

### 合页损失:SVM 的损失函数(Hinge loss: SVM loss function)

软间隔 SVM có thể được chuyển đổi thành tối ưu hóa không giới hạn:

```math
\text{minimize} \quad \frac{1}{2} \lVert w \rVert^2 + C \sum_i \max(0, 1 - y_i (w^T x_i + b))
```

Trong số đó $\max(0, 1 - y_i f(x_i))$Khi điểm phân loại đúng và nằm bên ngoài khoảng cách, nó là 0, khi điểm nằm trong khoảng cách hoặc bị phân loại sai, nó呈线性增长.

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

与逻辑损失(Logistic Loss,逻辑归归使用)

```math
\begin{aligned}
\text{Hinge:} \quad & \max(0, 1 - y f(x)) && \text{Hard cutoff at margin} \\
\text{Logistic:} \quad & \log(1 + \exp(-y f(x))) && \text{Smooth, never exactly zero}
\end{aligned}
```

合页损失产生稀疏解(Sparse Solution), chỉ có sự hỗ trợ của lượng đóng góp không bằng 0.

### 用梯度下降训练线性 SVM (Trình luyện một SVM tuyến tính với độ giảm gradient)

Có thể đối phó với L2 chính thức thực hiện thang xuống (Gradient Descent), Training Linear SVM, No need to seek resolution (Quadratic Program, QP):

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

Đây được gọi là hình thức nguyên thủy (Primal Formulation) ⋅ mỗi vòng phức tạp là$O(n \cdot d)$, trong số đó $n$là số hình,$d$Đối với dữ liệu lớn, hiếm, lớn, và có thể được phân loại bằng các loại dữ liệu khác nhau.

### Đối với đôi hình thức với kỹ thuật hạt nhân (The dual formulation and the kernel trick)

Lâm Đọc: Lâm Đọc: Lâm Đọc: Lâm Đọc: Lâm Đọc: Lâm Đọc: Lâm Đọc: Lâm Đọc: Lâm Đọc: Lâm Đọc: Lâm Đọc: Lâm Đọc: Lâm Đọc: Lâm Đọc: Lâm Đọc: Lâm Đọc: Lâm Đọc: Lâm Đọc: Lâm Đọc: Lâm Đọc: Lâm Đọc: Lâm Đọc: Lâm Đọc: Lâm Đọc: Lâm Đọc: Lâm Đọc: Lâm Đọc: Lâm Đọc: Lâm Đọc: Lâm Đọc: Lâm Đọc: Lâm Đọc: Lâm Đọc: Lâm Đọc: Lâm Đọc: Lâm Đọc: Lâm Đọc: Lâm Đọc: Lâm Đọc: Lâm Đọc: Lâm Đọc: Lâm Đọc: Lâm Đọc: Lâm Đọc: Lâm Đọc: Lâm Đọc: Lâm Đọc: Lâm Đọc: Lâm Đọc: Lâm Đọc: Lâm Đọc: Lâm Đọc: Lâm Đọc: Lâm Đọc: Lâm Đọc: Lâm Đọc: Lâm Đọc

```math
\begin{aligned}
\text{maximize} \quad & \sum_i \alpha_i - \frac{1}{2} \sum_{i,j} \alpha_i \alpha_j y_i y_j (x_i \cdot x_j) \\
\text{subject to} \quad & 0 \le \alpha_i \le C \\
& \sum_i \alpha_i y_i = 0
\end{aligned}
```

Đối với các vấn đề đôi chỉ liên quan đến điểm giữa các điểm dữ liệu.$x_i \cdot x_j$这是关键:把每个点积替换为核函数 (Kernel Function)$K(x_i, x_j)$,SVM có thể học được các giới hạn không tuyến tính, mà không cần phải có sự thay đổi toán học rõ ràng.

```math
\begin{aligned}
\text{Linear kernel:} \quad & K(x, z) = x \cdot z \\
\text{Polynomial kernel:} \quad & K(x, z) = (x \cdot z + c)^d \\
\text{RBF (Gaussian):} \quad & K(x, z) = \exp(-\gamma \lVert x - z \rVert^2)
\end{aligned}
```

径向基函数核 (RBF) sẽ hiển thị dữ liệu đến không gian không giới hạn.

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

Ứng dụng hạt nhân không cần phải vào không gian cao, để có thể tính toán các điểm trong không gian này.$D$维输入 trên $d$Các hạt nhân, có nhiều đặc điểm rõ ràng trong không gian.$O(D^d)$维,而计算 $K(x, z)$Chỉ cần$O(D)$Thời gian.

### 用于归归的SVM(SVM cho sự hồi quy,SVR)

支持向量回归(Support Vector Regression,SVR) xung quanh dữ liệu phù hợp với một độ rộng为 $\epsilon$Các điểm trong ống bị mất là 0, các điểm bên ngoài bị trừng phạt.

```math
\begin{aligned}
\text{minimize} \quad & \frac{1}{2} \lVert w \rVert^2 + C \sum_i (\xi_i + \xi_i^*) \\
\text{subject to} \quad & y_i - (w^T x_i + b) \le \epsilon + \xi_i \\
& (w^T x_i + b) - y_i \le \epsilon + \xi_i^* \\
& \xi_i, \xi_i^* \ge 0
\end{aligned}
```

$\epsilon$参数控制管道宽度──管道越宽,支持向量越少,适合越平滑;管道越窄,支持向量越多,适合越紧──

### SVM 为何被深度学习超越,以及何时仍占优 (Làm sao SVM bị mất bởi deep learning và khi nào họ vẫn thắng)

Từ cuối thập niên 1990 đến đầu thập niên 2010, SVM đã vượt qua nó vì những lý do sau:

| 因素 | SVM | 深度学习（Deep Learning） |
|--------|------|---------------|
| 特征工程 | 需要 | 学习特征 |
| 可扩展性 | 核方法为 $O(n^2)$ 到 $O(n^3)$ | SGD 每轮为 $O(n)$ |
| 图像/文本/音频 | 需要手工特征 | 从原始数据学习 |
| 大数据集（>100k） | 慢 | 扩展性好 |
| GPU 加速 | 收益有限 | 大幅提速 |

SVM trong tình huống sau đây vẫn chiếm ưu thế:
- Bộ dữ liệu nhỏ, vài trăm đến vài ngàn mẫu
- Cao维稀疏数据, ví dụ: sử dụng TF-IDF đặc điểm văn bản
- 需要数学保证,如间隔界(Margin Bounds)
- 必须尽可能缩短训练时间,线性SVM 快速
- 间隔结构清楚的二分类
- 异常检测(Anomaly Detection), sử dụng đơn类 SVM(Một lớp SVM)

```figure
svm-margin
```

## 动手实现(Construit It)

### 第 1 步: 合页损失与梯度 (tạm dịch: 损失与梯度)

Đầu tiên thực hiện cơ sở: tính toán một loạt các tổn thất của các trang và mức độ của nó.

```python
def hinge_loss(X, y, w, b):
    n = len(X)
    total_loss = 0.0
    for i in range(n):
        margin = y[i] * (dot(w, X[i]) + b)
        total_loss += max(0.0, 1.0 - margin)
    return total_loss / n
```

### 第 2 步: thông qua gradience downdown để thực hiện 线性 SVM

Ưu điểm của các kết hợp để thực hiện đào tạo, không cần QP 求解器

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

### 第 3 步: hàm hạt nhân

实现线性核、多项式核和 RBF核──

```python
def linear_kernel(x, z):
    return dot(x, z)

def polynomial_kernel(x, z, degree=3, c=1.0):
    return (dot(x, z) + c) ** degree

def rbf_kernel(x, z, gamma=0.5):
    diff = [xi - zi for xi, zi in zip(x, z)]
    return math.exp(-gamma * dot(diff, diff))
```

### 第4 步:间隔与支持向量识别 (tự xác định đường biên và đường hỗ trợ)

                                                                                                                                                                                                                                                              

```python
def find_support_vectors(X, y, w, b, tol=1e-3):
    support_vectors = []
    for i in range(len(X)):
        margin = y[i] * (dot(w, X[i]) + b)
        if abs(margin - 1.0) < tol:
            support_vectors.append(i)
    return support_vectors
```

包含全部演示的完整实现见`code/svm.py`

## 实际应用( Sử dụng nó)

Sử dụng scikit-learn:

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

重要: training SVM 前始终先缩缩特征──SVM đối với các đặc điểm và lượng, vì khoảng cách phụ thuộc vào$\lVert w \rVert$, các đặc điểm chưa được thu nhỏ sẽ biến dạng cấu trúc hình học.

对于大数据集,使用 `LinearSVC`(原始形式, mỗi vòng $O(n \cdot d)$, về $n$为线性), thay vì `SVC`( đối với đôi khi,$O(n^2)$Đến$O(n^3){}$):

```python
from sklearn.svm import LinearSVC

clf = Pipeline([
    ("scaler", StandardScaler()),
    ("svm", LinearSVC(C=1.0, max_iter=10000)),
])
```

## 练习(Các bài tập)

1. Sinh ra 2 chiều có thể phân chia dữ liệu. Căn luyện LinearSVM của bạn và nhận ra các khối hỗ trợ, xác nhận khối hỗ trợ là điểm gần nhất của ranh giới quyết định.

2. Trong tập dữ liệu có tiếng ồn$C$Từ 0,001 调 đến 1000 ∙$C$值绘制决策边界,观察宽间隔 (không phù hợp) 转变 (short) 转变 (short) 转变 (short) 转变 (short) 转变 (short) 转变 (short) 转变 (short) 转变 (short) 转变 (short) 转变 (short) 转变 (short) 转变 (short) 转变 (short) 转变 (short) 转变 (short) 转变 (short) 转变 (short) 转变 (short) 转变 (short) 转变 (short) 转变 (short) 转变 (short) 转变 (short) 转变 (short) 转变) 转变 (short) 转变 (short) 转变 (short) 转变) 转变 (short) 转变 (short) 转变) 转变 (short) 转变 (short) 转变) 转变 (short) 转变)

3. Tạo ranh giới phân loại cho tập dữ liệu hình tròn và không tuyến tính, hiển thị thất bại của SVM tuyến tính.

4. Trong cùng một tập dữ liệu so sánh với tổn thất logic. Training linear SVM và logic regression, trong số nhiều điểm đào tạo trong các mô hình thống kê đóng góp vào ranh giới quyết định, tức là hỗ trợ khối lượng và so sánh của các điểm thuộc về.

5. 实现 SVR,采用epsilon 不敏感损失(Epsilon-不敏感损失)$y = \sin(x) + \text{noise}$, xung quanh dự đoán vẽ epsilon ống,并突出标记支持向量,即管道外的点──

## 关键术语(Key Terms)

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

## 延伸阅读(Vì tiếp tục đọc)

- [Vapnik：统计学习理论的本质（The Nature of Statistical Learning Theory，1995）](https://link.springer.com/book/10.1007/978-1-4757-3264-1)SVM và các sách cơ bản của học
- [Cortes 与 Vapnik：支持向量网络（Support-vector networks，1995）](https://link.springer.com/article/10.1007/BF00994018):SVM 的原始论文
- [Platt：序列最小优化（Sequential Minimal Optimization，1998）](https://www.microsoft.com/en-us/research/publication/sequential-minimal-optimization-a-fast-algorithm-for-training-support-vector-machines/): làm cho SVM  đào tạo có thể được sử dụng thực tế SMO  thuật toán
- [scikit-learn SVM 文档（documentation）](https://scikit-learn.org/stable/modules/svm.html):包含实现细节的实用指南
- [LIBSVM：支持向量机库（A Library for Support Vector Machines）](https://www.csie.ntu.edu.tw/~cjlin/libsvm/): Hầu hết SVM 实现背后 của C ++ 库
