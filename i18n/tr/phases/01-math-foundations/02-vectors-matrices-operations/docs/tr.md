# Göreç, Matris ve İşlemler)

> Nöral ağın merkezi, diğer adımları ekleyen metron çarpma yöntemidir.

**Type:** Build
**Languages:** Python, Julia
**Prerequisites:** 阶段 1，第 01 课（线性代数直觉）
**Time:** ~60 分钟

## 学习目标(Eğitim hedefleri)

- 构建 Matrix 类,支持逐元素运算 (Element-wise operation) √矩阵乘法、转置、行列式和逆矩阵
- 区分个元素乘法与矩阵乘法,并解释各自的适用场景
- Sadece sıfırdan gerçekleşen Matrix sınıfını kullanarak, tüm bağlantılı bir sinir ağ katmanı (Dense katmanı) oluşturun.`relu(W @ x + b)`
- 解释广播(Broadcasting) kuralları, ve nasıl ne­nerel ağ çerçevesini tamamlamak için

## 问题(Problem)

Bir sinir ağı inşa etmek istiyorsan, kod okuduğunda bu satırı görüyorsun:

```text
output = activation(weights @ input + bias)
```

İçlerinden `@`Göstermek için:`weights`- Evet, evet.`input`Eğer bu işlemleri anlamıyorsan, bu kod sanki sihir gibi; anladıktan sonra, üç adımlı işlemlerle bir ağın tüm ön yönü yayılmasını tamamlıyor.

Model işleme yapıldığı her görüntü bir biçimsel değer matçtır, her kelime yerleştirilmiştir.

Bu ders, bu işlemleri becermenize yardımcı olacak.

## 核心概念(Köncept)

### 向量:有序数字列表(Vektorlar: sıralamalı sayılar listesi)

Vektör, yön ve boyutlu bir dizi sayıdır.

```text
v = [3, 4]        -- 二维向量
w = [1, 0, -2]    -- 三维向量
```

İki boyut`[3, 4]`Görevi üzerinde bir koordinat (3, 4) ・・・ Uzunluğu, yani modang, 5'e göre 3-4-5 直角三角形 ・・・

### 矩阵:二维数字网格 (Matrisler: sayılar ağı)

Matrix) bir dizi metin tarafından oluşturulur.$m \times n$- Evet .$m$Git, git.$n$- Evet.

```math
A = \begin{bmatrix} 1 & 2 & 3 \\ 4 & 5 & 6 \end{bmatrix} \quad \text{2x3 matrix (2 rows, 3 columns)}
```

Sinir ağlarında, ağırlıklı metronlar, giriş ve çıkış vezleri için değişir. Birinde 784 giriş ve 128 çıkışlı ağ katmanı vardır.

### Neden şekil önemli?

矩阵乘法'da sıkı kurallar vardır:`(m x n) @ (n x p) = (m x p)`İç boyutlar uyumlu olmalıdır.

```text
(128 x 784) @ (784 x 1) = (128 x 1)
  权重          输入        输出

内侧维度： 784 = 784  -- 合法
```

PyTorch  rapor biçim eşleşmez hatası, genellikle bu kural ile ilgili olarak.

### Operasyon haritası)

| 运算 | 作用 | 神经网络中的用途 |
|-----------|-------------|-------------------|
| 加法（Addition） | 逐元素相加 | 为输出添加偏置（Bias） |
| 标量乘法（Scalar multiply） | 缩放每个元素 | 学习率乘以梯度 |
| 矩阵乘法（Matrix multiply） | 变换向量 | 网络层前向传播 |
| 转置（Transpose） | 交换行与列 | 反向传播（Backpropagation） |
| 行列式（Determinant） | 用一个数概括矩阵的性质 | 检查可逆性（Invertibility） |
| 逆矩阵（Inverse） | 撤销变换 | 求解线性方程组 |
| 单位矩阵（Identity） | 不改变输入的矩阵 | 初始化、残差连接（Residual connection） |

### 逐元素乘法与矩阵乘法 (Element-wise vs. matrix çarpımı)

İlk öğrenciler sık sık bu iki tür işlemleri karıştırırlar.

逐元素乘法: 应位置的元素相乘, iki矩阵 aynı şekilinde olmalıdır.

```math
\begin{bmatrix} 1 & 2 \\ 3 & 4 \end{bmatrix} * \begin{bmatrix} 5 & 6 \\ 7 & 8 \end{bmatrix} = \begin{bmatrix} 5 & 12 \\ 21 & 32 \end{bmatrix}
```

矩阵乘法:计算行与列的点积 (Böyük)

```math
\begin{bmatrix} 1 & 2 \\ 3 & 4 \end{bmatrix} @ \begin{bmatrix} 5 & 6 \\ 7 & 8 \end{bmatrix} = \begin{bmatrix} 1 \cdot 5 + 2 \cdot 7 & 1 \cdot 6 + 2 \cdot 8 \\ 3 \cdot 5 + 4 \cdot 7 & 3 \cdot 6 + 4 \cdot 8 \end{bmatrix} = \begin{bmatrix} 19 & 22 \\ 43 & 50 \end{bmatrix}
```

两者是不同的运算,结果不同,规则也不同.

### 广播(Yapışım)

Bu nedenle, bir çiftin farklı şekillerini belirlerken, bir çiftin farklı şekillerini belirler.

```text
| 1  2  3 |   +   [10, 20, 30]
| 4  5  6 |

广播将该向量扩展到各行：

| 1  2  3 |   | 10  20  30 |   | 11  22  33 |
| 4  5  6 | + | 10  20  30 | = | 14  25  36 |
```

Modern framework tümü otomatik olarak bu işlem tamamlar. Anlamak için,  şekil karşı karşıya görünmüyor, kod ancak çalışabilmektedir  durumu, çelişmez.

```figure
vector-projection
```

## 动手实现(Build It)

### 步骤 1:向量类(Vektor sınıfı)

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

### 步骤 2:支持核心运算的矩阵类(Küçük işlemleri olan matris sınıfı)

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

### 步骤 3:运行验证(Biliyorum işe yarıyor)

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

### 步骤 4: 神经网络 (nervonal ağlara bağlanmak)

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

Bu tam bir bağlantı aşaması.`output = relu(W @ x + b)`❖ Neural ağdaki her bağlantı aşaması bu tür hesaplamaları gerçekleştirir.

## 实际应用(Use It)

NumPy daha az kod kullanarak tüm işlemleri tamamlar, hız da çok sayıda sayı seviyesini yükseltebilir.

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

Python'un `@`运算符调用 `__matmul__`◊ NumPy  C ve Fortran 编写、经过优化基础线性代数子程序(BLAS) tarafından gerçekleştirilmektedir.

NumPy 中的广播:

```python
matrix = np.array([[1, 2, 3], [4, 5, 6]])
bias = np.array([10, 20, 30])
print(matrix + bias)
```

NumPy otomatik olarak bir boyutlu birleştirme yayımlanır iki satırlara.

## 交付成果(Gemiş Yap)

Bu ders bir ipucu sözcükten çıktı, gör`outputs/prompt-matrix-operations.md`- Evet.

Bu yapılandırılmış Matrix sınıfı, 3. aşamada 10. sınıfın küçük sinir ağ çerçevesinin temeli haline gelecektir.

## 练习(Eğitimler)

1. **验证逆矩阵。**计算 `A @ A.inverse_2x2()`, birim matronunu bulmayı onaylayın. Üç farklı 2x2 matron deneyimi kullanın.

2. **实现 3x3 逆矩阵。**扩展 Matrix 类,使用伴随矩阵法(Adjugate method)计算 3x3 矩阵的逆,并与NumPy 的 `np.linalg.inv`- Test karşılaştırması.

3. **构建两层网络。**Sadece kendi Matrix 类 ile, NumPy kullanmayın, iki katlı sinir ağı oluşturun:输入 (3) -> 隐藏层 (4) -> 输出 (2)。随机初始化权重,执行一次前向传播,并验证所有形状。

### 提示(İşaretler)

**练习 1。**Üç direk için hesaplama`A @ A.inverse_2x2()`ve `1e-9`Bu nedenle, bu değerler, bir dizi olarak değerlendirilmiş ve değerlendirilmiş bir metrekanın değerini belirler.`inverse_2x2`Çıkarım .`ValueError`Bu beklenen sonuç.

**练习 2。**Önce hesaplayın 3x3 余子式矩阵, dönüştürülür, birlikte birlikte matron edilir, her elementin ayrılması için tekrar hesaplanır.`determinant()`❖ Kontrol`A @ A_inv`Birlik birliği elde etmemek ve her elementin içinde olması.`1e-9`İçeride`np.linalg.inv(A)`Birlikte.

**练习 3。**Bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki bir önceki`W1`4x3'dür.`W2`Evet, 2x4,`demo_neural_network_layer`Birliği: 3x1'in girişleri 4x1'in gizli yönü ve 2x1'in çıkışını elde etmek gerekir.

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

## 延伸阅读(Daha Fazla Okumak)

- [3Blue1Brown：线性代数的本质（Essence of Linear Algebra）](https://www.3blue1brown.com/topics/linear-algebra)Bu ders:
- [NumPy 广播文档（Broadcasting）](https://numpy.org/doc/stable/user/basics.broadcasting.html): NumPy 遵循的精确规则
- [斯坦福 CS229 线性代数复习资料（Linear Algebra Review）](http://cs229.stanford.edu/section/cs229-linalg.pdf): Face towards machine learning linear alımların basit referansı
