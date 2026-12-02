# 向量、矩阵与运算 ((Vêctơ, Matrix & Operations)

> Trọng tâm của mạng thần kinh là mô hình nhân, thêm vào một số bước khác.

**Type:** Build
**Languages:** Python, Julia
**Prerequisites:** 阶段 1，第 01 课（线性代数直觉）
**Time:** ~60 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 构建 Matrix 类, hỗ trợ từng yếu tố运算 (Element-wise operation) 矩阵乘法、转置、行列式和逆矩阵
- 区分 từng yếu tố乘法 và矩阵乘法, và giải thích các trường hợp ứng dụng của riêng mình
- Chỉ sử dụng từ zero thực hiện của Matrix 类, xây dựng một toàn kết nối tầng mạng thần kinh (Dens layer), tức là`relu(W @ x + b)`
- 解释广播(Broadcasting) quy tắc, cũng như hệ thống mạng lưới thần kinh làm thế nào để hoàn thành định vị加法

## 问题(Vấn đề)

Bạn muốn xây dựng một mạng lưới thần kinh, đọc code và thấy đoạn này:

```text
output = activation(weights @ input + bias)
```

Trong số đó `@`表示矩阵乘法,`weights`Đúng là một cái cột,`input`Nếu không hiểu những vận hành này, thì mã này giống như ma thuật; hiểu sau đó sẽ thấy, nó sử dụng ba bước vận hành để hoàn thành toàn bộ chuyển tiếp của mạng lưới.

Mỗi hình ảnh trong mô hình xử lý là một mô hình mô hình, mỗi từ được nhúng vào (word embedding) là một mô hình, mỗi lớp mạng thần kinh đều liên quan đến một mô hình thay đổi. Không quen thuộc với mô hình vận hành là không thể xây dựng AI  hệ thống, giống như không hiểu biến số là không thể lập trình.

Bài học này sẽ được thực hiện từ không, giúp bạn có kỹ năng nắm bắt những hoạt động này.

## 核心概念 (Phái niệm)

### 向量:有序数字列表(Vêctor: danh sách số được sắp xếp)

向量 (向量) là một chuỗi có thứ tự, có chiều hướng và mô hình.

```text
v = [3, 4]        -- 二维向量
w = [1, 0, -2]    -- 三维向量
```

2 chiều`[3, 4]`Đường dài của nó, cũng là hình dài, là 5, đối với chiều dài 3-4-5 直角三角形.

### 矩阵:二维数字网格 (đường số)

矩阵(Matrix) được tạo thành bởi các行和列.$m \times n$矩阵 có $m$Đi,$n$列──

```math
A = \begin{bmatrix} 1 & 2 & 3 \\ 4 & 5 & 6 \end{bmatrix} \quad \text{2x3 matrix (2 rows, 3 columns)}
```

Trong mạng thần kinh, khối trọng lượng sẽ chuyển đổi khối lượng nhập thành khối lượng ra. Một có 784 khối lượng nhập 128 khối lượng ra.

### Tại sao hình dạng rất quan trọng (Why shapes matter)

Có những quy tắc nghiêm ngặt:`(m x n) @ (n x p) = (m x p)`, nội bộ kích thước phải phù hợp.

```text
(128 x 784) @ (784 x 1) = (128 x 1)
  权重          输入        输出

内侧维度： 784 = 784  -- 合法
```

PyTorch báo cáo hình dạng không phù hợp khi sai lầm, thường là liên quan đến quy tắc này.

### 运算速览(Khét hoạt động)

| 运算 | 作用 | 神经网络中的用途 |
|-----------|-------------|-------------------|
| 加法（Addition） | 逐元素相加 | 为输出添加偏置（Bias） |
| 标量乘法（Scalar multiply） | 缩放每个元素 | 学习率乘以梯度 |
| 矩阵乘法（Matrix multiply） | 变换向量 | 网络层前向传播 |
| 转置（Transpose） | 交换行与列 | 反向传播（Backpropagation） |
| 行列式（Determinant） | 用一个数概括矩阵的性质 | 检查可逆性（Invertibility） |
| 逆矩阵（Inverse） | 撤销变换 | 求解线性方程组 |
| 单位矩阵（Identity） | 不改变输入的矩阵 | 初始化、残差连接（Residual connection） |

### 逐元素乘法与矩阵乘法 (trong số tử số)

Người học đầu tiên thường xuyên đụng độ hai phương pháp này.

逐元素乘法: sẽ đối với các nguyên tố ở vị trí của mình, hai矩阵 phải có hình dạng giống nhau.

```math
\begin{bmatrix} 1 & 2 \\ 3 & 4 \end{bmatrix} * \begin{bmatrix} 5 & 6 \\ 7 & 8 \end{bmatrix} = \begin{bmatrix} 5 & 12 \\ 21 & 32 \end{bmatrix}
```

矩阵乘法:计算行与列的点积 (năm), bên trong dimension phải phù hợp.

```math
\begin{bmatrix} 1 & 2 \\ 3 & 4 \end{bmatrix} @ \begin{bmatrix} 5 & 6 \\ 7 & 8 \end{bmatrix} = \begin{bmatrix} 1 \cdot 5 + 2 \cdot 7 & 1 \cdot 6 + 2 \cdot 8 \\ 3 \cdot 5 + 4 \cdot 7 & 3 \cdot 6 + 4 \cdot 8 \end{bmatrix} = \begin{bmatrix} 19 & 22 \\ 43 & 50 \end{bmatrix}
```

两者是不同的运算,结果不同,规则也不同.

### 广播(Tác phẩm phát sóng)

Khi đưa các biến số chuyển hướng lên các mô hình đầu ra, hai hình dạng không giống nhau.

```text
| 1  2  3 |   +   [10, 20, 30]
| 4  5  6 |

广播将该向量扩展到各行：

| 1  2  3 |   | 10  20  30 |   | 11  22  33 |
| 4  5  6 | + | 10  20  30 | = | 14  25  36 |
```

现代框架都会自动完成这个操作――理解广播后,面对形状看似不匹配,代码却能运行情况,就不会困惑――

```figure
vector-projection
```

## 动手实现(Construit It)

### 步骤 1:向量类(Vêctor class)

```python
class Vector:
    def __init__(self, data):
        self.data = list(data)
        self.size = len(self.data)

    def __repr__(self):
        return f"Vector({self.data})"

    def __add__(self, other):
        return Vector([a + b for a, b in zip(self.data, other.data)])

    def __sub__(self, other):
        return Vector([a - b for a, b in zip(self.data, other.data)])

    def __mul__(self, scalar):
        return Vector([x * scalar for x in self.data])

    def dot(self, other):
        return sum(a * b for a, b in zip(self.data, other.data))

    def magnitude(self):
        return sum(x ** 2 for x in self.data) ** 0.5
```

### 步骤 2: hỗ trợ các mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô mô mô mô hình mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô

```python
class Matrix:
    def __init__(self, data):
        self.data = [list(row) for row in data]
        self.rows = len(self.data)
        self.cols = len(self.data[0])
        self.shape = (self.rows, self.cols)

    def __repr__(self):
        rows_str = "\n  ".join(str(row) for row in self.data)
        return f"Matrix({self.shape}):\n  {rows_str}"

    def __add__(self, other):
        return Matrix([
            [self.data[i][j] + other.data[i][j] for j in range(self.cols)]
            for i in range(self.rows)
        ])

    def __sub__(self, other):
        return Matrix([
            [self.data[i][j] - other.data[i][j] for j in range(self.cols)]
            for i in range(self.rows)
        ])

    def scalar_multiply(self, scalar):
        return Matrix([
            [self.data[i][j] * scalar for j in range(self.cols)]
            for i in range(self.rows)
        ])

    def element_wise_multiply(self, other):
        return Matrix([
            [self.data[i][j] * other.data[i][j] for j in range(self.cols)]
            for i in range(self.rows)
        ])

    def matmul(self, other):
        return Matrix([
            [
                sum(self.data[i][k] * other.data[k][j] for k in range(self.cols))
                for j in range(other.cols)
            ]
            for i in range(self.rows)
        ])

    def transpose(self):
        return Matrix([
            [self.data[j][i] for j in range(self.rows)]
            for i in range(self.cols)
        ])

    def determinant(self):
        if self.shape == (1, 1):
            return self.data[0][0]
        if self.shape == (2, 2):
            return self.data[0][0] * self.data[1][1] - self.data[0][1] * self.data[1][0]
        det = 0
        for j in range(self.cols):
            minor = Matrix([
                [self.data[i][k] for k in range(self.cols) if k != j]
                for i in range(1, self.rows)
            ])
            det += ((-1) ** j) * self.data[0][j] * minor.determinant()
        return det

    def inverse_2x2(self):
        det = self.determinant()
        if det == 0:
            raise ValueError("Matrix is singular, no inverse exists")
        return Matrix([
            [self.data[1][1] / det, -self.data[0][1] / det],
            [-self.data[1][0] / det, self.data[0][0] / det]
        ])

    @staticmethod
    def identity(n):
        return Matrix([
            [1 if i == j else 0 for j in range(n)]
            for i in range(n)
        ])
```

### 步骤 3:运行验证(Xem nó hoạt động)

```python
A = Matrix([[1, 2], [3, 4]])
B = Matrix([[5, 6], [7, 8]])

print("A + B =", (A + B).data)
print("A @ B =", A.matmul(B).data)
print("A^T =", A.transpose().data)
print("det(A) =", A.determinant())
print("A^-1 =", A.inverse_2x2().data)

I = Matrix.identity(2)
print("A @ A^-1 =", A.matmul(A.inverse_2x2()).data)
```

### 步骤 4: kết nối với mạng thần kinh (connect to neural networks)

```python
import random

inputs = Matrix([[0.5], [0.8], [0.2]])
weights = Matrix([
    [random.uniform(-1, 1) for _ in range(3)]
    for _ in range(2)
])
bias = Matrix([[0.1], [0.1]])

def relu_matrix(m):
    return Matrix([[max(0, val) for val in row] for row in m.data])

pre_activation = weights.matmul(inputs) + bias
output = relu_matrix(pre_activation)

print(f"Input shape: {inputs.shape}")
print(f"Weight shape: {weights.shape}")
print(f"Output shape: {output.shape}")
print(f"Output: {output.data}")
```

Đây là một tầng kết nối toàn diện:`output = relu(W @ x + b)`❖ Mỗi tầng kết nối trong mạng thần kinh đều thực hiện loại tính toán này.

## 实际应用( Sử dụng nó)

NumPy sử dụng ít mã hơn để hoàn thành tất cả các hoạt động trên, tốc độ cũng có thể nâng cao nhiều cấp số.

```python
import numpy as np

A = np.array([[1, 2], [3, 4]])
B = np.array([[5, 6], [7, 8]])

print("A + B =\n", A + B)
print("A * B (element-wise) =\n", A * B)
print("A @ B (matrix multiply) =\n", A @ B)
print("A^T =\n", A.T)
print("det(A) =", np.linalg.det(A))
print("A^-1 =\n", np.linalg.inv(A))
print("I =\n", np.eye(2))

inputs = np.random.randn(3, 1)
weights = np.random.randn(2, 3)
bias = np.array([[0.1], [0.1]])
output = np.maximum(0, weights @ inputs + bias)

print(f"\nNeural network layer: {weights.shape} @ {inputs.shape} = {output.shape}")
print(f"Output:\n{output}")
```

Python của `@`运算符调用 `__matmul__`◊NumPy  thông qua C và Fortran 编写、经过优化的基础线性代数子程序(BLAS) thực hiện nó。 toán học tính toán giống nhau, tốc độ có thể nhanh hơn 100 lần。

NumPy 中的广播:

```python
matrix = np.array([[1, 2, 3], [4, 5, 6]])
bias = np.array([10, 20, 30])
print(matrix + bias)
```

NumPy tự động sẽ có một chiều lệch định vị phát sóng đến hai đường.

## 交付成果(Ship It)

本课产出一个提示词,通过几何直觉讲授矩阵运算,见`outputs/prompt-matrix-operations.md`

Các lớp Matrix được xây dựng trong đó sẽ trở thành cơ sở của khung mạng thần kinh nhỏ trong giai đoạn 3 thứ 10 của lớp.

## 练习(Các bài tập)

1. **验证逆矩阵。**计算 `A @ A.inverse_2x2()`, xác nhận được đơn vị矩阵. Sử dụng ba thử 2x2矩阵.

2. **实现 3x3 逆矩阵。**扩展 Matrix 类, sử dụng kèm theo矩阵法(Adjugate method) tính toán 3x3 矩阵的逆,并与NumPy 的 `np.linalg.inv`Đối với các bài kiểm tra.

3. **构建两层网络。**Chỉ sử dụng Matrix riêng của mình, không sử dụng NumPy, tạo hai tầng mạng thần kinh:输入 (3) -> 隐藏层 (4) -> 输出 (2)。随机初始化权重,执行一次前向传播,并验证所有形状。

### 提示(Công cớ)

**练习 1。**Đối với ba khối phân biệt tính toán`A @ A.inverse_2x2()`, và `1e-9`Trong phạm vi dung lượng khác nhau sẽ so sánh mỗi yếu tố với đơn vị矩阵. Đối với các đường thẳng là 0 của矩阵, ví dụ như [[1, 2], [2, 4]]`inverse_2x2`会抛出`ValueError`, đây là kết quả mong đợi.

**练习 2。**Trước tiên tính toán 3x3 余子式矩阵, chuyển đặt được kèm theo矩阵, tái định từng yếu tố trừ thành `determinant()`❖ kiểm tra`A @ A_inv`Có phải có một đơn vị mô hình, và mỗi yếu tố trong `1e-9`Trong`np.linalg.inv(A)`Một chiều.

**练习 3。**相乘前先写出每个矩阵的形状:`W1`là 4x3,`W2`là 2x4, với`demo_neural_network_layer`Một致──3x1 của các đầu vào phải được 4x1 của các khối lượng ẩn và 2x1 của các đầu ra──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 准确含义 |
|------|----------------|----------------------|
| 向量（Vector） | “一支箭头” | 一列有序数字；在 AI 中表示高维空间中的一个点。 |
| 矩阵（Matrix） | “一张数字表” | 一种线性变换，将向量从一个空间映射到另一个空间。 |
| 矩阵乘法（Matrix multiply） | “把数字乘起来” | 第一个矩阵的每一行与第二个矩阵的每一列分别求点积，顺序不能随意交换。 |
| 转置（Transpose） | “翻过来” | 交换行和列，将 $m \times n$ 矩阵变为 $n \times m$，在反向传播中不可或缺。 |
| 行列式（Determinant） | “从矩阵算出的某个数” | 衡量矩阵对二维面积或三维体积的缩放程度。为零意味着变换压缩掉了一个维度。 |
| 逆矩阵（Inverse） | “撤销矩阵操作” | 逆转原变换的矩阵，只在行列式非零时存在。 |
| 单位矩阵（Identity matrix） | “没什么作用的矩阵” | 相当于数字运算中的乘以 1，用于残差网络（ResNet）的残差连接。 |
| 广播（Broadcasting） | “自动修复形状的魔法” | 沿缺失维度重复较小数组，使其形状能够匹配较大数组。 |
| 逐元素（Element-wise） | “普通乘法” | 对应位置相乘，两个数组必须形状相同或可以广播。 |

## 延伸阅读(Vì tiếp tục đọc)

- [3Blue1Brown：线性代数的本质（Essence of Linear Algebra）](https://www.3blue1brown.com/topics/linear-algebra): 本课程各种运算的视觉直觉
- [NumPy 广播文档（Broadcasting）](https://numpy.org/doc/stable/user/basics.broadcasting.html)Số người theo dõi:
- [斯坦福 CS229 线性代数复习资料（Linear Algebra Review）](http://cs229.stanford.edu/section/cs229-linalg.pdf): Façãng đến máy học 线性代数
