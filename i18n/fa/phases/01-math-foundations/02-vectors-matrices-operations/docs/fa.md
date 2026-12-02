# به اندازه٬矩阵 و运算 ((وکتورها، ماتریس ها و عملیات)

> هسته شبکه عصبی، مدربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربربرب

**Type:** Build
**Languages:** Python, Julia
**Prerequisites:** 阶段 1，第 01 课（线性代数直觉）
**Time:** ~60 分钟

## 学习目标 (هدف های یادگیری)

- 构建 ماتریس 类,支持逐元素运算) √矩阵乘法、转置、行列式和逆矩阵
- تفاوت عنصر و عنصر و矩阵 ضرب و تفسیر موقعیت های کاربردی خود را
-  فقط با استفاده از 类 ماتریکس از صفر تحقق، ساخت یک لایه شبکه عصبی متصل (Dens layer) ، یعنی `relu(W @ x + b)`
- 解释广播(بخشبرداری) قوانین، و همچنین چگونگی تکمیل چارچوب شبکه های عصبی

## 问题(مشکل)

اگه ميخواي يه شبکه عصبی بسازي، وقتي که کده رو مي دئين اين خط رو ديد:

```text
output = activation(weights @ input + bias)
```

در میان آنها`@`نشان دادن راه`weights`همچين روقت`input`در واقع، اگر این کد ها را درک نکنیم، این کد مانند جادو است؛ پس از درک، می بینیم که با استفاده از سه مرحله کار می کند تا یک لایه از شبکه را به طور کامل گسترش دهد.

هر تصویر در مدل پردازش شده یک矩阵 است، هر کلمه در آن قرار گرفته است. هر لایه از شبکه عصبی در آن تغییر می کند.

این درس از صفر به صفر خواهد رسید، به شما کمک می کند که مهارت خود را در این عملیات بدست آورید.

## 核心概念 (تصوری)

### 向量:有序数字列表(وکتورها: لیست های ترتیب شده از اعداد)

به سمت حجم (Vector) یک عدد با ترتیب است که دارای جهت و شکل است.

```text
v = [3, 4]        -- 二维向量
w = [1, 0, -2]    -- 三维向量
```

دو بعدی`[3, 4]`به سمت یک مسطح، طول آن، به عنوان شکل، برای 5، به طور مستقیم به شکل 3 تا 4 است.

### 矩阵:二维数字网格 (مدرسه ها: شبکه های اعداد)

矩阵 (矩阵) توسط行和列 تشکیل شده است.$m \times n$矩阵 دارم $m$.$n$列──

```math
A = \begin{bmatrix} 1 & 2 & 3 \\ 4 & 5 & 6 \end{bmatrix} \quad \text{2x3 matrix (2 rows, 3 columns)}
```

در شبکه های عصبی، رژکتور وزن واردات به صورت رژکتور خروجی تغییر می کند. یک لایه از 128×784 رژکتور وزن استفاده می شود.

### چرا شکل مهمه؟

قانون محکمی سختگیرانه ای دارد:`(m x n) @ (n x p) = (m x p)`,درونی باید متناسب باشد

```text
(128 x 784) @ (784 x 1) = (128 x 1)
  权重          输入        输出

内侧维度： 784 = 784  -- 合法
```

پیتورچ گزارش شکلی که با اشتباهات مشابهی مطابقت ندارد، معمولاً با این قاعده مرتبط است.

### 运算速览(نقشه عملیات)

| 运算 | 作用 | 神经网络中的用途 |
|-----------|-------------|-------------------|
| 加法（Addition） | 逐元素相加 | 为输出添加偏置（Bias） |
| 标量乘法（Scalar multiply） | 缩放每个元素 | 学习率乘以梯度 |
| 矩阵乘法（Matrix multiply） | 变换向量 | 网络层前向传播 |
| 转置（Transpose） | 交换行与列 | 反向传播（Backpropagation） |
| 行列式（Determinant） | 用一个数概括矩阵的性质 | 检查可逆性（Invertibility） |
| 逆矩阵（Inverse） | 撤销变换 | 求解线性方程组 |
| 单位矩阵（Identity） | 不改变输入的矩阵 | 初始化、残差连接（Residual connection） |

### 逐元素乘法与矩阵乘法 (عددی از عناصر با ماتریکس)

مبتدیان اغلب این دو نوع کار را با هم می آمیزند.

逐元素乘法: به صورت عنصر در موقعیت مورد نیاز، دو矩阵 باید شکل مشابه داشته باشند.

```math
\begin{bmatrix} 1 & 2 \\ 3 & 4 \end{bmatrix} * \begin{bmatrix} 5 & 6 \\ 7 & 8 \end{bmatrix} = \begin{bmatrix} 5 & 12 \\ 21 & 32 \end{bmatrix}
```

矩阵乘法: محاسبه行与列的点积 (Dot product) ، درونی باید متناسب باشد.

```math
\begin{bmatrix} 1 & 2 \\ 3 & 4 \end{bmatrix} @ \begin{bmatrix} 5 & 6 \\ 7 & 8 \end{bmatrix} = \begin{bmatrix} 1 \cdot 5 + 2 \cdot 7 & 1 \cdot 6 + 2 \cdot 8 \\ 3 \cdot 5 + 4 \cdot 7 & 3 \cdot 6 + 4 \cdot 8 \end{bmatrix} = \begin{bmatrix} 19 & 22 \\ 43 & 50 \end{bmatrix}
```

دو حالت مختلف است، نتیجه متفاوت، قواعد نیز متفاوت است.

### 广播(بخشاندن)

وقتی که محور محور را به ماتور خروجی اضافه کنید، شکل آن دو یکسان نیست.

```text
| 1  2  3 |   +   [10, 20, 30]
| 4  5  6 |

广播将该向量扩展到各行：

| 1  2  3 |   | 10  20  30 |   | 11  22  33 |
| 4  5  6 | + | 10  20  30 | = | 14  25  36 |
```

现代框架都会自动完成这一操作――理解广播后,面对形状看起来不匹配,代码却能运行情况,就不会困惑――

```figure
vector-projection
```

## 动手实现(بنیادش کنید)

### 步骤 1:向量类(کلاس ویکتور)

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

### 步骤 2: حمایت از هسته运算的矩阵类(مدرسه کلاس با عملیات هسته)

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

### 步骤 3:运行验证(ببینید کار می کند)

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

### 步骤 4: اتصال به شبکه عصبی (→ اتصال به شبکه های عصبی)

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

این یک لایه کامل است:`output = relu(W @ x + b)`٫ هر سطح اتصال در شبکه عصبی این نوع محاسبه را انجام می دهد٬٬

## 实际应用(استفاده کنید)

NumPy با استفاده از کد کمتر تمام عملیات را انجام می دهد، سرعت می تواند چندین درجه عددی را افزایش دهد.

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

پایتون`@`运算符调用 `__matmul__`◊NumPy 通过C 和 Fortran 编写、经过优化基础线性代数子程序(BLAS)实现它──数学计算相同,速度可以快100倍──

NumPy 中的广播:

```python
matrix = np.array([[1, 2, 3], [4, 5, 6]])
bias = np.array([10, 20, 30])
print(matrix + bias)
```

NumPy خودآگاه یک بعدی تعویض نشری را به دو خط تقسیم می کند. این روش ساخت یک چارچوب شبکه عصبی برای تحقق تعویض اضافی است.

## 交付成果(باده اش)

本课产出一个提示词,通过几何直觉讲授矩阵运算,见 `outputs/prompt-matrix-operations.md`

کلاس ماتریکس که در این بخش ساخته شده است، به پایه ی چارچوب شبکه های عصبی کوچک در مرحله سوم، کلاس 10 تبدیل می شود.

## تمرینات

1. **验证逆矩阵。**计算 `A @ A.inverse_2x2()`، تایید کنید که یک ماتور بدست آورده اید. با استفاده از سه ماتور 2x2 مختلف.

2. **实现 3x3 逆矩阵。**扩展 ماتریکس 类,使用伴随矩阵法(ادجوجت روش) محاسبه 3x3 矩阵的逆,并与NumPy 的 `np.linalg.inv`در مقابل آزمون

3. **构建两层网络。**فقط با استفاده از خود را ماتریکس 类, استفاده نمی کند NumPy, ایجاد دو طبقه عصبی شبکه:输入 (3) -> 隐藏层 (4) -> 输出 (2)。随机初始化权重,执行一次前向传播,并验证所有形状。

### 提示(مسلحات)

**练习 1。**برای سه ستون جدا کردن حساب`A @ A.inverse_2x2()`و در`1e-9`در محدوده ی گنجایش تفاوت هر عنصر با یک عنصر را مقایسه می کند. برای یک عنصر به شکل 0،`inverse_2x2`میذارم بیرون`ValueError`، اين نتيجه ي انتظار شده بود

**练习 2。**پیش محاسبه 3x3 余子式矩阵, تغییر قرار گرفتن همراه با矩阵, دوباره هر عنصر را جدا کردن به `determinant()`❖ چک`A @ A_inv`آیا یک واحد را بدست می آوریم و هر عنصر در`1e-9` `np.linalg.inv(A)`یکجه

**练习 3。**به صورت هر رقیب نوشته شده:`W1`4x3 هست`W2`هم 2x4، هم`demo_neural_network_layer`یکجهـــــیـــــیـــــیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـیـی

## 关键术语(شهرهای کلیدی)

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

## 延伸阅读( ادامه مطلب)

- [3Blue1Brown：线性代数的本质（Essence of Linear Algebra）](https://www.3blue1brown.com/topics/linear-algebra): 本课程 运算的视觉直觉
- [NumPy 广播文档（Broadcasting）](https://numpy.org/doc/stable/user/basics.broadcasting.html): تعداد افراد که پیروی می کنند
- [斯坦福 CS229 线性代数复习资料（Linear Algebra Review）](http://cs229.stanford.edu/section/cs229-linalg.pdf): به صورت ماشین یادگیری 线性代数
