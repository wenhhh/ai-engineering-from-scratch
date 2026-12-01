# √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √

> तंत्रिका नेटवर्क का मूल है, कुछ अन्य चरणों को जोड़ने के लिए, रैंक गुणा।

**Type:** Build
**Languages:** Python, Julia
**Prerequisites:** 阶段 1，第 01 课（线性代数直觉）
**Time:** ~60 分钟

## 学习目标 (शिक्षा उद्देश्य)

- 构建矩阵 类,支持逐元素运算) √ तत्व-बुद्धिमान संचालन) √矩阵乘法、转置、行列式和逆矩阵
- 区分分分元素乘法和矩阵乘法,并解释各自的适用场景
-  केवल शून्य से प्राप्त मैट्रिक्स 类 का उपयोग करके, एक पूर्ण कनेक्ट न्यूरियल नेटवर्क परत (Density layer) का निर्माण करें, अर्थात् `relu(W @ x + b)`
- 解释广播( प्रसारण) नियम, तथा तंत्रिका नेटवर्क ढांचे को कैसे पूरा किया जाए

## 问题(प्रश्न)

आप एक तंत्रिका नेटवर्क बनाने के लिए चाहते हैं, कोड पढ़ने के दौरान देखा यह पंक्तिः

```text
output = activation(weights @ input + bias)
```

उनमें से `@`दिखाएँ`weights`है रैंक,`input`यदि यह इन संक्रमों को नहीं समझता है, तो यह कोड जादू की तरह है; समझने के बाद, यह तीन चरणों में संक्रमों को पूरा करने के लिए उपयोग करता है।

模型处理的每张图像都是像素值矩阵,每词嵌入 (word embedding) 是向量, प्रत्येक स्तरीय तंत्रिका नेटवर्क में矩阵变化 शामिल है── अपरिचित矩阵运算就无法构建AI 系统,就像不理解变量就无法编程一样──

इस कोर्स को शून्य से प्राप्त करने में मदद मिलेगी, जिससे आप इन कार्यों को कुशलता से प्राप्त कर सकें।

## 核心概念 (कन्सेप्ट)

### 向量:有序数字列表(वेक्टरः संख्याओं की क्रमबद्ध सूची)

向量 (वेक्टर) एक क्रमबद्ध संख्या है, जिसका दिशा और आकार है।

```text
v = [3, 4]        -- 二维向量
w = [1, 0, -2]    -- 三维向量
```

दो आयाम `[3, 4]`इसका लम्बाई, यानि आकार, ५ के लिए, ३-४-५ सीधा त्रिभुज के लिए है।

### 矩阵:二维数字网格(मैट्रिक्स: संख्याओं के ग्रिड)

矩阵 (矩阵) 矩阵) 列 से बना है$m \times n$矩阵有 $m$行,$n$列──

```math
A = \begin{bmatrix} 1 & 2 & 3 \\ 4 & 5 & 6 \end{bmatrix} \quad \text{2x3 matrix (2 rows, 3 columns)}
```

तंत्रिका नेटवर्क में, भार भार矩阵 में इनपुट वेट्यूम परिवर्तन के लिए आउटपुट वेट्यूम में परिवर्तन होगा। एक में 784 输入,128  आउटपुट नेटवर्क परतें हैं, जो 128x784 के भार भार矩阵 का उपयोग करती हैं।

### क्यों आकार बहुत महत्वपूर्ण है (क्यों आकार महत्वपूर्ण हैं)

矩阵乘法 के सख्त नियम हैंः`(m x n) @ (n x p) = (m x p)`, आंतरिक आयामों को मेल खाना चाहिए

```text
(128 x 784) @ (784 x 1) = (128 x 1)
  权重          输入        输出

内侧维度： 784 = 784  -- 合法
```

PyTorch  रिपोर्टिंग आकार असंगत त्रुटि, आमतौर पर इस नियम से संबंधित है

### 运算速览(कार्यान्वयन का नक्शा)

| 运算 | 作用 | 神经网络中的用途 |
|-----------|-------------|-------------------|
| 加法（Addition） | 逐元素相加 | 为输出添加偏置（Bias） |
| 标量乘法（Scalar multiply） | 缩放每个元素 | 学习率乘以梯度 |
| 矩阵乘法（Matrix multiply） | 变换向量 | 网络层前向传播 |
| 转置（Transpose） | 交换行与列 | 反向传播（Backpropagation） |
| 行列式（Determinant） | 用一个数概括矩阵的性质 | 检查可逆性（Invertibility） |
| 逆矩阵（Inverse） | 撤销变换 | 求解线性方程组 |
| 单位矩阵（Identity） | 不改变输入的矩阵 | 初始化、残差连接（Residual connection） |

### 逐元素乘法与矩阵乘法 (element-wise vs matrix multiplication)

शुरुआती अक्सर इन दोनों प्रकार के कामों को मिलाते हैं।

逐元素乘法: 应位置 के तत्व के 乘, दो矩阵 को समान आकार का होना चाहिए

```math
\begin{bmatrix} 1 & 2 \\ 3 & 4 \end{bmatrix} * \begin{bmatrix} 5 & 6 \\ 7 & 8 \end{bmatrix} = \begin{bmatrix} 5 & 12 \\ 21 & 32 \end{bmatrix}
```

矩阵乘法: गणना行与列的点积 (),内侧维度必须匹配──

```math
\begin{bmatrix} 1 & 2 \\ 3 & 4 \end{bmatrix} @ \begin{bmatrix} 5 & 6 \\ 7 & 8 \end{bmatrix} = \begin{bmatrix} 1 \cdot 5 + 2 \cdot 7 & 1 \cdot 6 + 2 \cdot 8 \\ 3 \cdot 5 + 4 \cdot 7 & 3 \cdot 6 + 4 \cdot 8 \end{bmatrix} = \begin{bmatrix} 19 & 22 \\ 43 & 50 \end{bmatrix}
```

两者是不同的运算,结果不同,规则也不同.

### 广播(प्रसारण)

यदि विकिरण आयाम को आउटपुट रक्शंस पर जोड़ा जाए तो दोनों का आकार एक ही नहीं होता है।

```text
| 1  2  3 |   +   [10, 20, 30]
| 4  5  6 |

广播将该向量扩展到各行：

| 1  2  3 |   | 10  20  30 |   | 11  22  33 |
| 4  5  6 | + | 10  20  30 | = | 14  25  36 |
```

现代框架都会自动完成这一操作――理解广播后,面对形状看起来不匹配,代码却能运行的情况,就不会困惑――

```figure
vector-projection
```

## 动手实现(यह निर्माण)

### 步骤 1:向量类(वेक्टर वर्ग)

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

### 步骤 2: समर्थन कोर运算的矩阵类 (केंद्र संचालन के साथ मैट्रिक्स वर्ग)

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

### 步骤 3:运行验证(देखो यह काम करता है)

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

### 步骤 4: 神经网络 से कनेक्ट करना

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

यह एक पूर्ण कनेक्शन परत हैः`output = relu(W @ x + b)`निरोगिक नेटवर्क में प्रत्येक पूर्ण कनेक्शन स्तर इस प्रकार के गणना को निष्पादित करता है

## 实际应用(इसे उपयोग करें)

संख्यात्मक स्तरों को बढ़ाने के लिए, कम कोड के साथ सभी ऑपरेशन पूरा करें।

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

पायथन की `@`运算符调用 `__matmul__`◊NumPy 通过C 和 Fortran 编写、经过优化基础线性代数子程序(BLAS) इसे प्राप्त करना ◊数学计算相同,速度可以快100倍──

NumPy 中的广播:

```python
matrix = np.array([[1, 2, 3], [4, 5, 6]])
bias = np.array([10, 20, 30])
print(matrix + bias)
```

NumPy स्वतः एक आयाम विकृति प्रसारण को दो पंक्तियों में विभाजित करेगा।

## 交付成果(जहाज यह)

इस वर्ग में एक सुझाव शब्द, के माध्यम से कुछ सीधे व्याख्या करने के लिए है`outputs/prompt-matrix-operations.md`

इस में निर्मित मैट्रिक्स वर्ग, चरण 3 के 10 वें वर्ग में迷你神经网络框架 का आधार बन जाएगा।

## 练习(अनुশীলन)

1. **验证逆矩阵。**计算 `A @ A.inverse_2x2()`, इकाई रक्छा प्राप्त करें. तीन अलग 2x2 रक्छा प्रयोग करें.

2. **实现 3x3 逆矩阵。**扩展矩阵 类,使用伴随矩阵法(अनुयोजित विधि) गणना 3x3 矩阵的逆,并与NumPy 的 `np.linalg.inv`परीक्षण के लिए

3. **构建两层网络。**केवल अपने स्वयं के मैट्रिक्स 类 के साथ, NumPy का उपयोग न करें, दो स्तरीय तंत्रिका नेटवर्क बनाएंः输入 (3) -> 隐藏层 (4) -> 输出 (2)──随机初始化权重,执行一次前向传播,并验证所有形状──

### 提示(सूझाव)

**练习 1。**तीनों रक्शन्स के लिए अलग-अलग गणना`A @ A.inverse_2x2()`, और `1e-9`के容差 सीमा में प्रत्येक तत्व को इकाई रक्छाँ से तुलना किया जायेगा।`inverse_2x2` 会抛出 `ValueError`, यह वास्तव में अपेक्षित परिणाम है.

**练习 2。**पहले गणना 3x3 余子式矩阵, ट्रांसप्लेसमेंट प्राप्त करने के साथ矩阵, फिर प्रत्येक तत्व को अलग करने के लिए `determinant()` जाँच `A @ A_inv`यदि एक इकाई रक्छा प्राप्त करें, तो प्रत्येक तत्व में `1e-9` `np.linalg.inv(A)`एक एक

**练习 3。**प्रत्येक रक्छा के आकार को पहले से लिखेंः`W1`4x3 है,`W2`है 2x4, के साथ `demo_neural_network_layer`एक致──3x1 के इनपुट को 4x1 के छिपे हुए वेटमेंट और 2x1 के आउटपुट को प्राप्त करना होगा──

## 关键术语(की शर्तें)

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

## 延伸阅读( आगे पढ़ना)

- [3Blue1Brown：线性代数的本质（Essence of Linear Algebra）](https://www.3blue1brown.com/topics/linear-algebra): 本课程各种运算的视觉直觉
- [NumPy 广播文档（Broadcasting）](https://numpy.org/doc/stable/user/basics.broadcasting.html): संख्या  अनुपालन के लिए विशिष्ट नियम
- [斯坦福 CS229 线性代数复习资料（Linear Algebra Review）](http://cs229.stanford.edu/section/cs229-linalg.pdf):आवेदन के लिए सरल संदर्भ
