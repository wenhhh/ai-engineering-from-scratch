# Para la medida de la cantidad de datos y de la cantidad de datos y de datos, las operaciones de cálculo y de cálculo de datos y de datos son de una manera muy diferente.

> El núcleo de la red neuronal es la matriz multiplicada, además de algunos otros pasos.

**Type:** Build
**Languages:** Python, Julia
**Prerequisites:** 阶段 1，第 01 课（线性代数直觉）
**Time:** ~60 分钟

## 学习目标 (Objetivos de aprendizaje)

- 构建矩阵 类,支持逐元素运算 (Element-wise operation) 矩阵乘法、转置、行列式和逆矩阵
- 区分分分元素乘法和矩阵乘法, y explicar sus respectivos escenarios de aplicación
-  sólo utilizando desde el 0                                                                                                                                                                                                                                                            `relu(W @ x + b)`
- 解释广播(Broadcasting) Reglas, así como cómo completar el esquema de la red

## 问题(El problema)

¿Quieres construir una red neuronal, leer código y ver esta línea:

```text
output = activation(weights @ input + bias)
```

Entre ellos `@`Se dice que el sistema de control de la velocidad es un sistema de control de velocidad.`weights`Es una línea,`input`Si no entiende estos cálculos, este código es como magia; después de entenderlo, descubrirá que utiliza tres pasos para completar una capa de cálculo de toda la red.

Cada imagen del modelo procesado es una matriz de valores de imagen, cada palabra está incrustada en la misma.

Este curso se desarrollará desde el cero, ayudándote a aprender a hacer estos cálculos.

## 核心概念 (El concepto)

### 向量:有序数字列表(Véctores: listas ordenadas de números)

En AI, el tamaño representa datos puntos, rasgos o parámetros.

```text
v = [3, 4]        -- 二维向量
w = [1, 0, -2]    -- 三维向量
```

2 dimensiones`[3, 4]`Indicaciones de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud de la longitud

### 矩阵:二维数字网格 Matrices: redes de números)

La matriz está formada por la línea y la línea.$m \times n$¿ Qué es eso ?$m$¡Y ahora!$n$¿Qué es esto?

```math
A = \begin{bmatrix} 1 & 2 & 3 \\ 4 & 5 & 6 \end{bmatrix} \quad \text{2x3 matrix (2 rows, 3 columns)}
```

En la red neuronal, la matriz de peso se transformará en la entrada de velocidad de entrada y salida de velocidad de salida. Una de ellas tiene 784 entradas y 128 salidas de red, utilizando una matriz de peso de 128x784.

### ¿Por qué la forma es importante?

La regla de la matriz es estricta:`(m x n) @ (n x p) = (m x p)`, interior dimensiones deben coincidir:.

```text
(128 x 784) @ (784 x 1) = (128 x 1)
  权重          输入        输出

内侧维度： 784 = 784  -- 合法
```

PyTorch 报出形状不匹配错误时, normalmente se relaciona con esta regla.

### 运算速览(El mapa de operaciones)

| 运算 | 作用 | 神经网络中的用途 |
|-----------|-------------|-------------------|
| 加法（Addition） | 逐元素相加 | 为输出添加偏置（Bias） |
| 标量乘法（Scalar multiply） | 缩放每个元素 | 学习率乘以梯度 |
| 矩阵乘法（Matrix multiply） | 变换向量 | 网络层前向传播 |
| 转置（Transpose） | 交换行与列 | 反向传播（Backpropagation） |
| 行列式（Determinant） | 用一个数概括矩阵的性质 | 检查可逆性（Invertibility） |
| 逆矩阵（Inverse） | 撤销变换 | 求解线性方程组 |
| 单位矩阵（Identity） | 不改变输入的矩阵 | 初始化、残差连接（Residual connection） |

### 逐元素乘法与矩阵乘法 (multiplicación de elementos con matriz)

Los principiantes a menudo se mezclan estos dos tipos de cálculo.

逐元素乘法: Se multiplicará el elemento en su posición, las dos matrices deben tener la misma forma.

```math
\begin{bmatrix} 1 & 2 \\ 3 & 4 \end{bmatrix} * \begin{bmatrix} 5 & 6 \\ 7 & 8 \end{bmatrix} = \begin{bmatrix} 5 & 12 \\ 21 & 32 \end{bmatrix}
```

矩阵乘法: calcular行与列的点积 (en inglés: 矩阵乘法):

```math
\begin{bmatrix} 1 & 2 \\ 3 & 4 \end{bmatrix} @ \begin{bmatrix} 5 & 6 \\ 7 & 8 \end{bmatrix} = \begin{bmatrix} 1 \cdot 5 + 2 \cdot 7 & 1 \cdot 6 + 2 \cdot 8 \\ 3 \cdot 5 + 4 \cdot 7 & 3 \cdot 6 + 4 \cdot 8 \end{bmatrix} = \begin{bmatrix} 19 & 22 \\ 43 & 50 \end{bmatrix}
```

两者是不同的运算,结果不同,规则也不同.

### 广播(Entradación)

Cuando se añade un parámetro de parámetro a la matriz de salida, las dos formas no son iguales.

```text
| 1  2  3 |   +   [10, 20, 30]
| 4  5  6 |

广播将该向量扩展到各行：

| 1  2  3 |   | 10  20  30 |   | 11  22  33 |
| 4  5  6 | + | 10  20  30 | = | 14  25  36 |
```

现代框架都会自动完成这个操作――理解广播后,面对形状看起来不匹配,代码却能运行的情况,就不会困惑――

```figure
vector-projection
```

## 动手实现(Construirlo)

### 步骤 1: 向量类(clase de vectores)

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

### 步骤 2: apoyo de la matriz de operaciones centrales (matrix class with core operations)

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

### 步骤 3:运行验证(Vea cómo funciona)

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

### Paso 4: Conectar a la red neuronal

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

Esto es una capa de conexión completa:`output = relu(W @ x + b)` Cada nivel de conexión de la red neuronal realiza este tipo de cálculos.

## 实际应用(Use It)

NumPy con menos código para completar todas las operaciones anteriores, velocidad también puede aumentar varios grados de cantidad.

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

Python de `@`运算符调用                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        `__matmul__`◊NumPy 通过使用C 和 Fortran 编写、经过优化的基础线性代数子程序(BLAS) realizarlo―数学计算相同,速度可以快100倍──

NumPy 中的广播:

```python
matrix = np.array([[1, 2, 3], [4, 5, 6]])
bias = np.array([10, 20, 30])
print(matrix + bias)
```

NumPy automáticamente se transmite a dos líneas.

## 交付成果(Envío)

Este curso se produce en una palabra de instrucción, a través de la geometría.`outputs/prompt-matrix-operations.md`¿Qué es eso?

Esta matriz se construirá en la clase, que se convertirá en la base del marco de la red neuronal en la etapa 3 del curso 10.

## 练习(Ejercicios)

1. **验证逆矩阵。**计算 `A @ A.inverse_2x2()`, confirman obtener la unidad de la matriz. ¿Usar tres diferentes 2x2 de la matriz de la prueba. ¿Qué ocurre en el tiempo de la marcha para cero?

2. **实现 3x3 逆矩阵。**扩展 Matrix 类, usando acompañamiento de la matriz                                                                                                                                                                                                                                                        `np.linalg.inv`En comparación con los ensayos.

3. **构建两层网络。**Sólo con su propia matriz 类, no usando NumPy, crear dos niveles de red:输入 (3) -> 隐藏层 (4) -> 输出 (2)──随机初始化权重,执行一次前向传播,并验证所有形状──

### 提示(Intigo)

**练习 1。**Para tres rectangulares`A @ A.inverse_2x2()`, y en`1e-9`En el rango de la capacidad de diferencia se comparará cada elemento con la matriz de unidad.`inverse_2x2`¡ Me voy a dejar !`ValueError`, esto es el resultado esperado.

**练习 2。**Antes de calcular 3x3 余子式矩阵, se transforma en la matriz, se vuelve a separar cada elemento`determinant()` Inspección`A @ A_inv`Si se obtiene una unidad de la matriz, y cada elemento está en `1e-9`En el interior`np.linalg.inv(A)`Un poco.

**练习 3。**相乘前先写出每个矩阵的形状:`W1`Es 4x3,`W2`Es 2x4, con`demo_neural_network_layer`Una línea de 3x1 debe obtenerse de 4x1 de la velocidad oculta y de 2x1 de la salida.

## 关键术语(Términos clave)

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

## 延伸阅读(Lea más)

- [3Blue1Brown：线性代数的本质（Essence of Linear Algebra）](https://www.3blue1brown.com/topics/linear-algebra): 本课程各种运算的视觉直觉
- [NumPy 广播文档（Broadcasting）](https://numpy.org/doc/stable/user/basics.broadcasting.html): Número de normas de precisión que se siguen
- [斯坦福 CS229 线性代数复习资料（Linear Algebra Review）](http://cs229.stanford.edu/section/cs229-linalg.pdf): Façã versus machine learning 线性代数 的简明参考
