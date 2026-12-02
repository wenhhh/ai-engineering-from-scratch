# Para quantidade, rectangular e operação (Vectores, Matrizes e Operações)

> O núcleo da rede neuronal é a matriz multiplicada, mais alguns outros passos.

**Type:** Build
**Languages:** Python, Julia
**Prerequisites:** 阶段 1，第 01 课（线性代数直觉）
**Time:** ~60 分钟

## Objectivos de aprendizagem)

- 构建 Matrix 类,支持逐元素运算 (Element-wise operation) 矩阵乘法、转置、行列式和逆矩阵
- 区分分分元素乘法与矩阵乘法,并解释各自的适用场景
-  Utilizando apenas a partir de zero                                                                                                                                                                                                                                                          `relu(W @ x + b)`
- 解释广播(Broadcasting) regras, bem como como como completar a configuração

## 问题(O problema)

Se você quer construir uma rede neural, ler o código e ver esta linha:

```text
output = activation(weights @ input + bias)
```

Entre eles `@`Expressão de um movimento de movimento`weights`É uma linha,`input`Se não entender estes cálculos, este código é como magia; depois de entender, descobrirá que ele usa três passos para completar uma camada de operação de toda a rede.

Cada imagem processada pelo modelo é uma matriz de valores de imagem, cada palavra é um embuxo, cada nível da rede neuronal é um embuxo, e não é possível construir um sistema artificial, como se não compreendesse uma variância, como se não pudesse programar.

Esta aula vai passar do zero realizando, ajudando-o a aprender a fazer esses cálculos.

## 核心概念 (O conceito)

### 向量:有序数字列表(Vectores: listas ordenadas de números)

Em AI, o vector é uma linha de números com direção e tamanho.

```text
v = [3, 4]        -- 二维向量
w = [1, 0, -2]    -- 三维向量
```

2 dimensões`[3, 4]`Indicação em quadrado (3, 4) ・ Sua longitude, é o modelo, é de 5, em relação ao 3-4-5 直角三角形──

### 矩阵:二维数字网格 (matrices: grades de números)

矩阵(Matrix) é composto por行和列.$m \times n$- Não .$m$- Não.$n$- Não.

```math
A = \begin{bmatrix} 1 & 2 & 3 \\ 4 & 5 & 6 \end{bmatrix} \quad \text{2x3 matrix (2 rows, 3 columns)}
```

Em redes neuronais, a massa de peso será transformada em massa de entrada e saída. Uma é composta por 784 entradas e 128 saídas, usando uma massa de peso de 128×784.

### Por que a forma é importante?

A lei de rectangular é muito rigorosa.`(m x n) @ (n x p) = (m x p)`, interior dimensão deve corresponder.

```text
(128 x 784) @ (784 x 1) = (128 x 1)
  权重          输入        输出

内侧维度： 784 = 784  -- 合法
```

Quando a PyTorch informa de erros de forma incompatível, normalmente é relacionado com esta regra.

### 运算速览(O mapa das operações)

| 运算 | 作用 | 神经网络中的用途 |
|-----------|-------------|-------------------|
| 加法（Addition） | 逐元素相加 | 为输出添加偏置（Bias） |
| 标量乘法（Scalar multiply） | 缩放每个元素 | 学习率乘以梯度 |
| 矩阵乘法（Matrix multiply） | 变换向量 | 网络层前向传播 |
| 转置（Transpose） | 交换行与列 | 反向传播（Backpropagation） |
| 行列式（Determinant） | 用一个数概括矩阵的性质 | 检查可逆性（Invertibility） |
| 逆矩阵（Inverse） | 撤销变换 | 求解线性方程组 |
| 单位矩阵（Identity） | 不改变输入的矩阵 | 初始化、残差连接（Residual connection） |

### 逐元素乘法与矩阵乘法 (multiplicação de elementos versus matriz)

Os iniciantes frequentemente misturam estas duas formas de cálculo.

逐元素乘法: será multiplicado por dois elementos da sua posição, as duas matrizes devem ter a mesma forma.

```math
\begin{bmatrix} 1 & 2 \\ 3 & 4 \end{bmatrix} * \begin{bmatrix} 5 & 6 \\ 7 & 8 \end{bmatrix} = \begin{bmatrix} 5 & 12 \\ 21 & 32 \end{bmatrix}
```

矩阵乘法: calcular行与列的点积 (Ponto de produto), interior dimensiones devem corresponder.

```math
\begin{bmatrix} 1 & 2 \\ 3 & 4 \end{bmatrix} @ \begin{bmatrix} 5 & 6 \\ 7 & 8 \end{bmatrix} = \begin{bmatrix} 1 \cdot 5 + 2 \cdot 7 & 1 \cdot 6 + 2 \cdot 8 \\ 3 \cdot 5 + 4 \cdot 7 & 3 \cdot 6 + 4 \cdot 8 \end{bmatrix} = \begin{bmatrix} 19 & 22 \\ 43 & 50 \end{bmatrix}
```

Os dois são diferentes, resultados diferentes, regras diferentes também.

### 广播(Broadcasting)

Quando se adiciona um vector de desvio à matriz de saída, as duas formas não são as mesmas.

```text
| 1  2  3 |   +   [10, 20, 30]
| 4  5  6 |

广播将该向量扩展到各行：

| 1  2  3 |   | 10  20  30 |   | 11  22  33 |
| 4  5  6 | + | 10  20  30 | = | 14  25  36 |
```

O quadro moderno completará automaticamente esta operação. Depois de compreender a difusão, o código não pode funcionar, mas não será confuso.

```figure
vector-projection
```

## 动手实现(Construir)

### 步骤 1:向量类(Classe de vetores)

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

### 步骤 2: suportar núcleo de operações de matrizes (matrix class with core operations)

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

### 步骤 3:运行验证(Veja como funciona)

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

### 步骤 4: Conectar-se à rede neural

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

É uma ligação completa.`output = relu(W @ x + b)` Todas as ligações da rede neuronal executam esse tipo de cálculo.

## 实际应用(Use It)

NumPy com menos código para completar todas as operações acima, velocidade também pode aumentar vários níveis de quantidade.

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

Python `@`运算符调用                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        `__matmul__`◊ NumPy 通過使用C 和 Fortran 编写、通過优化基础线性代数子程序(BLAS) realizar-se ◊ matemática calcular igual, velocidade pode ser rápida 100 倍──

NumPy 中的广播:

```python
matrix = np.array([[1, 2, 3], [4, 5, 6]])
bias = np.array([10, 20, 30])
print(matrix + bias)
```

NumPy automaticamente irá um-dimensional de partilha de dados em duas linhas.

## 交付成果(Enviá-lo)

Este curso é desenvolvido por um grupo de professores de matemática e matemática.`outputs/prompt-matrix-operations.md`- Não.

Esta matriz de construção, será a base do quadro da rede de minúsculas neurônicas da fase 3 do curso 10.

## 练习(Exercícios)

1. **验证逆矩阵。**计算 `A @ A.inverse_2x2()`, confirmam a unidade de matrizes. Usando três diferentes 2x2 matrizes tentativas.

2. **实现 3x3 逆矩阵。**扩展 Matrix 类, usando acompanhamento de matrizes  Adjugate método) calcular 3x3 矩阵的逆,并与NumPy 的 `np.linalg.inv`Para testes de comparação.

3. **构建两层网络。**Apenas com seu próprio Matrix 类, não usando NumPy, criar duas camadas de rede:输入 (3) -> 隐藏层 (4) -> 输出 (2)。随机初始化权重,执行一次前向传播,并验证所有形状。

### 提示(Pensas)

**练习 1。**Para três matrizes de cálculo`A @ A.inverse_2x2()`, e`1e-9`Para a linha de distribuição em 0 de uma linha de distribuição, por exemplo, [1, 2], [2, 4]`inverse_2x2`- Vou sair .`ValueError`É o resultado esperado.

**练习 2。**Primeiro calcular 3x3 余子式矩阵, transformar em conjunto com a矩阵, re-alizar cada elemento`determinant()` Inspecção`A @ A_inv`Se não obtém uma unidade de matrizes, e cada elemento está em`1e-9`Introdução`np.linalg.inv(A)`Uma vez.

**练习 3。**Como se escrever antes de escrever a forma de cada rectângulo:`W1`É 4x3,`W2`É 2x4, é 2x4.`demo_neural_network_layer`Uma aproximação de 3x1 deve ser obtida por 4x1 de hidemetração e 2x1 de saída.

## 关键术语(Condimentos-chave)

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

## 延伸阅读(Ler mais)

- [3Blue1Brown：线性代数的本质（Essence of Linear Algebra）](https://www.3blue1brown.com/topics/linear-algebra)O que é o "Visual Direct"
- [NumPy 广播文档（Broadcasting）](https://numpy.org/doc/stable/user/basics.broadcasting.html)Numero de regras de precisão
- [斯坦福 CS229 线性代数复习资料（Linear Algebra Review）](http://cs229.stanford.edu/section/cs229-linalg.pdf): face towards machine learning linear factor de referência
