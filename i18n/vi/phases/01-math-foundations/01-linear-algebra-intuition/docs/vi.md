# 线性代数直觉(Linear Algebra Intuition)

> AI 模型看似复杂, tầng dưới của nó không mở

**Type:** Learn
**Languages:** Python, Julia
**Prerequisites:** 阶段 0
**Time:** ~60 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Sử dụng Python từ 0 thực hiện khối lượng và khối lượng vận hành, bao gồm thêm √
- Từ quan điểm quan điểm giải thích điểm积 (Dot product) 投影 (投影) 投影 (投影) 及格拉姆施密特过程 (Gram-Schmidt process)
- 通过行化简 (Row Reduction) 判断一组向量的线性无关性 (Linear independence) 秩 (Rank) 和基 (Basis)
- 将线性代数概念与嵌入 (嵌入) 、注意力分数 (注意力分数) 及低排适配 (LoRA) 等 AI 应用联系起来

## 问题(Vấn đề)

Khi mở một bài viết về máy học, trang đầu tiên thường xuất hiện là khối lượng,矩阵, điểm tích và biến đổi. Khi thiếu trực giác các số tử tuyến tính, chúng chỉ là biểu tượng; với trực giác này, chúng ta có thể thấy được mạng thần kinh thực sự đang làm gì: để các điểm di chuyển trong không gian.

Bạn không cần phải là một nhà toán học, nhưng cần phải hiểu ý nghĩa hình học của các phép tính này, viết lại bản thực hiện.

## 核心概念 (Phái niệm)

### 向量表示点,也表示方向(Các vector là điểm (và hướng))

向量(Vector) trên bản chất là một chuỗi số.

**二维向量 [3, 2]：**

| x | y | 点 |
|---|---|-------|
| 3 | 2 | 向量从原点 (0,0) 指向平面上的 (3, 2) |

Các phương pháp$\sqrt{3^2 + 2^2} = \sqrt{13}$, hướng朝右上方──

Hầu như mọi thứ trong AI đều có thể được sử dụng để biểu thị khối lượng:
- Một từ → bởi 768 个数构成的向量,表示它在嵌入空间 (Embed Space) 中的含义
- Một张图像 → khối lượng được tạo thành bởi hàng triệu giá trị của các hình ảnh
- Một người dùng → biểu hiện Ưu tiên của mình

### 矩阵表示变换(Matrix là chuyển đổi)

矩阵(Matrix) sẽ biến một khối lượng thành một khối lượng khác, có thể xoay, thu nhỏ, kéo dài hoặc chiếu.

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

Trong AI,矩阵就是模型的核心表示:
- Nguồn tải sẽ chuyển đổi thành khối lượng đầu ra
- 注意力分数 → quyết định quan tâm đến các mô hình nội dung
- 嵌入 → 将词映射到向量的矩阵

### 点积衡量相似程度 ((The Dot Product Measurements Sự tương đồng)

 điểm tích của hai phương pháp có thể phản ánh mức độ tương đồng của chúng.

```math
\begin{aligned}
a \cdot b &= a_1 \times b_1 + a_2 \times b_2 + \cdots + a_n \times b_n \\[4pt]
\text{Same direction:} \quad a \cdot b &> 0 \quad \text{(similar)} \\
\text{Perpendicular:} \quad a \cdot b &= 0 \quad \text{(unrelated)} \\
\text{Opposite direction:} \quad a \cdot b &< 0 \quad \text{(dissimilar)}
\end{aligned}
```

搜索引擎、推系统和检索增强生成(RAG) đang thực sự thông qua loại hoạt động này: tìm kiếm các điểm tích tụ khối lượng lớn hơn.

### 线性无关(Tự do tuyến tính)

Nếu trong một tập hợp các đối tượng, không có một đối tượng nào có thể được biểu thị thành một tập hợp tuyến tính của các đối tượng khác, nhóm này không liên quan đến tính tuyến tính.$v_1, v_2, v_3$线性无关, chúng được chuyển thành 3维空间; nếu một trong số đó được kết hợp bởi các khối lượng khác, chúng chỉ có thể chuyển thành một平面.

Điều này có nghĩa với AI là: các chuỗi của các mô hình đặc điểm phải không liên quan đến tuyến tính. Nếu hai mô hình hoàn toàn liên quan, đó là liên quan đến tuyến tính, mô hình sẽ không thể phân biệt được tác động của chúng.

**具体示例：**

```text
v1 = [1, 0, 0]
v2 = [0, 1, 0]
v3 = [2, 1, 0]   # v3 = 2*v1 + v2
```

$v_1$和 $v_2$Không liên quan, bất kỳ một trong chúng không phải là số nhân hoặc kết hợp tuyến tính của một số khác.$v_3 = 2 v_1 + v_2$, vì vậy $\lbrace v_1, v_2, v_3 \rbrace$Các mô hình liên quan đến đường dây. Tất cả ba mô hình này đều nằm trong xy, bất kể kết hợp như thế nào, đều không thể đạt được [0, 0, 1].

Trong tập dữ liệu, nếu feature_3 = 2*feature_1 + feature_2, hãy tham gia feature_3 sẽ không cho mô hình thêm bất kỳ thông tin mới nào.

### 基与秩(Bản và cấp)

基(Basis) là kích thước của không gian.

三维空间的标准基为 {[1,0,0], [0,1,0], [0,0,1]}──不过,三维空间中任意三个线性无关向量都能构成一组有效的基──选择基,就是选择坐标系──

矩阵的秩 = 线性无关列的数量 = 线性无关列的数量──若$\text{rank} < \min(\text{rows}, \text{cols})$,矩阵就是排亏 (rango-deficient) .
- 方程组 có vô hạn nhiều giải pháp, hoặc vô giải pháp
- 变换会丢失信息
- 矩阵不可逆

| 情况 | 秩 | 对机器学习的意义 |
|-----------|------|---------------------|
| 满秩 $(\text{rank} = \min(m, n))$ | 达到最大可能值 | 当行数不少于列数（列满秩）时，最小二乘解唯一；当行数少于列数时，存在无穷多个精确拟合的解。 |
| 秩亏 $(\text{rank} < \min(m, n))$ | 小于最大值 | 特征冗余，权重解有无穷多个，需要正则化（Regularization）。 |
| 秩为 1 | 1 | 每一列都是同一个向量的缩放副本，所有数据都位于一条直线上。 |
| 接近秩亏，奇异值很小 | 数值意义上的秩较低 | 矩阵病态（Ill-conditioned），微小输入噪声会引起很大的输出变化，应使用奇异值分解（SVD）截断或岭回归（Ridge regression）。 |

### 投影(Tình chiếu)

sẽ chuyển động**a**投影到向量 **b**上, nhận được **a**Trong **b**方向上的分量:

```math
\mathop{\mathrm{proj}}_b(a) = \frac{a \cdot b}{b \cdot b} \, b
```

残差(Tất dư)$(a - \mathop{\mathrm{proj}}_b(a))$Với$b$垂直──这种正交分解 (正交分解)  (正交分解)  (正交分解)  (正交分解)  (正交分解)  (正交分解)  (正交分解)  (正交分解)  (正交分解)  (正交分解)  (正交分解)  (正交分解)  (正交分解)  (正交分解)  (正交分解)  (正交分解)  (正交分解)  (正交分解)  (正交分解)  (正交分解)  (正交分解)  (正交分解)  (正交分解) )  (正交分解)  (正交分解)  (正交分解) )  (正交分解)  (正交分解) )  (正交分解) )  (正交分解) )  (正正分解) )  (正分解) )  (正分解) )  ()  () )  ()  () )  () )

投影在机器学习中随处可见:
- 线性归归最小化观测值到列空间 (không gian cột)
- Các phân tích chính của PCA sẽ đưa dữ liệu vào hướng lớn nhất
- Transformer 中的注意力计算查询(Query) 在键键上的投影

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

**示例：** $a = [3, 4]$- Tôi không biết.$b = [1, 0]$

计算可得:$\mathop{\mathrm{proj}}_b(a) = (3 \cdot 1 + 4 \cdot 0) / (1 \cdot 1 + 0 \cdot 0) \cdot [1, 0] = 3 \cdot [1, 0] = [3, 0]$

投影舍弃了 y 方向的分量──这是最简单的降维(Dimensionality reduction): 投影舍弃了 y 方向的分量──这是最简单的降维(Dimensionality reduction): 投影舍弃不关心的方向──

### 格拉姆施密特过程 (Phase của Gram-Schmidt)

Quá trình này sẽ chuyển đổi bất kỳ một nhóm các khối lượng không liên quan thành các chuẩn chính xác (Orthonormal basis) ⋅ chuẩn chính xác có nghĩa là chiều dài của mỗi khối lượng đều là 1, và bất kỳ hai khối lượng nào nằm thẳng đứng với nhau.

算法步骤:
1. 取第一个向量, tiến hành归一化(Tình thường hóa)
2. lấy một khối lượng thứ hai, giảm nó trên đầu tiên khối lượng, tái hợp
3. lấy một khối lượng thứ ba, giảm nó trên tất cả các khối lượng trước đây, tái hợp
4. Đối với số lượng dư重复 các bước trên

```text
输入：  v1, v2, v3, ... （线性无关）

u1 = v1 / |v1|

w2 = v2 - (v2 dot u1) * u1
u2 = w2 / |w2|

w3 = v3 - (v3 dot u1) * u1 - (v3 dot u2) * u2
u3 = w3 / |w3|

输出： u1, u2, u3, ... （标准正交基）
```

Đây cũng là nguyên tắc bên trong của phân hủy QR.
- 求解线性方程组,比高斯消元(Gaussian loại bỏ) ổn định hơn
- 计算特征值(Eigenvalue), tức QR 算法
- Lần thứ hai là cách thức số lượng tiêu chuẩn của nó.

```figure
eigen-directions
```

## 动手实现(Construit It)

### 步骤 1: Từ zero实现向量(Vêctơ từ đầu,Python)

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

### 步骤 2: Từ zero实现矩阵 (Matrix từ đầu, Python)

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

### 步骤 3: Những vận chuyển này là gì với AI có liên quan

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

### 步骤 4:Julia 版本(Julia phiên bản)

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

### 步骤 5: Từ zero实现线性无关判断与投影(Tự độc lập tuyến tính và chiếu từ đầu,Python)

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

## 实际应用( Sử dụng nó)

Sau đây sử dụng NumPy  hoàn thành cùng một hoạt động, đây là cách thường được sử dụng trong thực tế:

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

### Sử dụng NumPy 计算秩、投影和 QR 分解(Rank, Projection, và QR với NumPy)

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

### PyTorch:张量支持自动微分(Tensor là vector với Autodiff)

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

Điểm tích đối với x là y, PyTorch tự tính kết quả này. Tất cả các hoạt động trong mạng lưới thần kinh đều dựa trên các hoạt động này, bao gồm các mô hình cộng điểm và dự đoán.

Bạn chỉ mới thực hiện được từ không một dòng mã số đã có thể hoàn thành công việc, bây giờ bạn cũng hiểu được cơ chế đằng sau dòng mã này.

## 交付成果(Ship It)

本课产 出:
- `outputs/prompt-linear-algebra-tutor.md`: để AI  trợ giúp sử dụng lời khuyên từ, thông qua几何直觉讲授线性代数

## 概念关联(Công kết)

Mỗi khái niệm trong bài học này đều có thể đối phó với các yếu tố cụ thể của AI hiện đại:

| 概念 | 应用位置 |
|---------|------------------|
| 点积（Dot product） | Transformer 中的注意力分数、RAG 中的余弦相似度（Cosine similarity） |
| 矩阵乘法（Matrix multiply） | 每一层神经网络、每一次线性变换 |
| 线性无关（Linear independence） | 特征选择、避免多重共线性 |
| 秩（Rank） | 判断系统是否可解、低秩适配（Low-Rank Adaptation，LoRA） |
| 投影（Projection） | 线性回归中向列空间投影、PCA |
| 格拉姆–施密特 / QR（Gram-Schmidt / QR） | 数值求解器、特征值计算 |
| 标准正交基（Orthonormal basis） | 稳定的数值计算、白化变换（Whitening transform） |

LoRA  đặc biệt đáng nhớ một chút. Nó sẽ chia lại trọng lượng để phân chia thành các mô hình thấp, do đó làm giảm thiểu mô hình ngôn ngữ. LoRA không trực tiếp cập nhật một mô hình trọng lượng 4096x4096 của một mô hình 16M, mà là cải tiến một số nhỏ nhỏ khác nhau là 4096x16 và 16x4096 của hai mô hình, tổng cộng 131K 个参数.

## 练习(Các bài tập)

1. 实现 `Vector.angle_between(other)`, quay lại giữa hai khối lượng, đơn vị
2. Tạo một mô hình 2 chiều làm giảm mô hình, làm cho x 坐标 biến đổi thành 2 lần, y 坐标 biến đổi thành 3 lần, tái tạo tác động của nó đến khối lượng [1, 1]
3. Đặt 5 ∞ sao giống nhau, chiều kích là 50, sử dụng độ tương tự của các string để tìm ra hai giống nhau nhất
4. 验证格拉姆施密特过程的输出确实标准正交:任意两个向量的积分为 0,每个向量的模长为 1
5. 创建一个排为 2 的 3x3 矩阵,并用 `rank()`方法验证, sau đó giải thích các khối lượng của nó
6. Để định lượng [1, 2, 3] 投投到 [1, 1, 1] 上, kết quả trong几何代表什么?

### 提示(Công cớ)

**练习 1。**Từ `cosine_similarity`入手, sẽ giới hạn số giá trị giữa -1 đến 1, rồi lấy trái弦并将弧度 chuyển đổi thành góc.`Vector([1, 0])`Với`Vector([0, 1])`Kết quả nên là 90, khối lượng và kết quả của nó nên là 0.

**练习 2。**Để đặt hai yếu tố thu nhỏ lên đường đối góc của 2x2矩阵, hai vị trí khác sẽ được lấp đầy bằng 0:

**练习 3。**計算 5 个向量两两之间 (共 10 对) của 余弦相似度并保留最大值── trước tiên sử dụng向量 với vòng lặp thử nghiệm của nó, kết quả phải là 1──

**练习 4。**Đối với 3 tính năng không liên quan đến quy mô`gram_schmidt`, sau đó phân biệt tính toán cho mỗi đối với khối lượng .`dot`和 mỗi phương pháp`magnitude`                                                                                                                                                                                                                                                              `1e-9`Sự khác biệt dung lượng được so sánh, vì các hoạt động của các điểm không cung cấp một cái gì đó chính xác.

**练习 5。**让第三行或第三列等于前两行或前两列之和,使其中一个方向重复──`rank()`必须返回 2,此时各列张成一个过原点的平面.

**练习 6。**计算缩放因子 $\frac{a \cdot b}{b \cdot b}$Và sẽ được nhân$b$, hoặc trực tiếp调用 `project_onto`❖ kiểm tra$a$减去投影后与 [1, 1, 1] 的点积是否为 0──

## 关键术语(Key Terms)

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

## 总结(Tóm tắt)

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
