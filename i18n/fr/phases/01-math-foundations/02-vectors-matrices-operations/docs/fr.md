# Pour les vecteurs, matrices et opérations)

> Le cœur du réseau neural est le matrix multiplication, en plus de quelques autres étapes.

**Type:** Build
**Languages:** Python, Julia
**Prerequisites:** 阶段 1，第 01 课（线性代数直觉）
**Time:** ~60 分钟

## Objectifs d'apprentissage)

- 构建 类,支持逐元素运算 (opération par élément) 矩阵乘法、转置、行列式和逆矩阵
- 区分分分别元素乘法与矩阵乘法,并解释各自的适用场景
-  utiliser uniquement des classes de matrice réalisées à partir de zéro, construire une couche de réseau de neurones entièrement connectée (Dens layer), à savoir `relu(W @ x + b)`
- 解释广播(Broadcasting) règles, ainsi que comment le cadre du réseau de détection de données se complète

## 问题(Le problème)

Vous voulez construire un réseau neuronal, lire le code, voir cette ligne:

```text
output = activation(weights @ input + bias)
```

Parmi eux `@`Précise de la réaction`weights`C'est une réaction.`input`Si vous ne comprenez pas ces opérations, ce code est comme une magie; après avoir compris, vous constaterez qu'il utilise trois étapes pour effectuer une opération de propagation de la couche de réseau.

Chaque image du modèle traité est une matrice de valeurs de images, chaque mot est un emplacement, chaque couche de réseau neural est une matrice de changements.

Ce cours sera réalisé à partir de zéro, vous aidera à maîtriser ces opérations.

## 核心概念 (Le concept)

### 向量:有序数字列表(Vecteurs: listes de nombres dans l'ordre)

À la taille, le vecteur est une colonne de nombres, avec direction et modèle.

```text
v = [3, 4]        -- 二维向量
w = [1, 0, -2]    -- 三维向量
```

Deuxième dimension`[3, 4]`Il est de taille moyenne, pour 5, contre 3-4-5 diagonale.

### 矩阵:二维数字网格  Matrices: grilles de nombres)

La matrice est constituée de lignes et de lignes.$m \times n$Il y a une ligne$m$Je vais...$n$Il y a une autre.

```math
A = \begin{bmatrix} 1 & 2 & 3 \\ 4 & 5 & 6 \end{bmatrix} \quad \text{2x3 matrix (2 rows, 3 columns)}
```

Dans le réseau neuronal, la charge de charge est transformée en charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de charge de 128x784.

### Pourquoi la forme est importante

La loi de la régularité est stricte:`(m x n) @ (n x p) = (m x p)`, les dimensions internes doivent être correspondantes.

```text
(128 x 784) @ (784 x 1) = (128 x 1)
  权重          输入        输出

内侧维度： 784 = 784  -- 合法
```

PyTorch 报出形状不匹配错误时, généralement en relation avec cette règle.

### 运算速览(La carte des opérations)

| 运算 | 作用 | 神经网络中的用途 |
|-----------|-------------|-------------------|
| 加法（Addition） | 逐元素相加 | 为输出添加偏置（Bias） |
| 标量乘法（Scalar multiply） | 缩放每个元素 | 学习率乘以梯度 |
| 矩阵乘法（Matrix multiply） | 变换向量 | 网络层前向传播 |
| 转置（Transpose） | 交换行与列 | 反向传播（Backpropagation） |
| 行列式（Determinant） | 用一个数概括矩阵的性质 | 检查可逆性（Invertibility） |
| 逆矩阵（Inverse） | 撤销变换 | 求解线性方程组 |
| 单位矩阵（Identity） | 不改变输入的矩阵 | 初始化、残差连接（Residual connection） |

### 逐元素乘法与矩阵乘法 (multiplication par élément et matrice)

Les débutants se mêlent souvent à ces deux méthodes.

逐元素乘法: seront à la position des éléments, deux matrices doivent avoir la même forme.

```math
\begin{bmatrix} 1 & 2 \\ 3 & 4 \end{bmatrix} * \begin{bmatrix} 5 & 6 \\ 7 & 8 \end{bmatrix} = \begin{bmatrix} 5 & 12 \\ 21 & 32 \end{bmatrix}
```

矩阵乘法: calcul行与列的点积 (PRODUCT), intérieur dimension doit être correspondue

```math
\begin{bmatrix} 1 & 2 \\ 3 & 4 \end{bmatrix} @ \begin{bmatrix} 5 & 6 \\ 7 & 8 \end{bmatrix} = \begin{bmatrix} 1 \cdot 5 + 2 \cdot 7 & 1 \cdot 6 + 2 \cdot 8 \\ 3 \cdot 5 + 4 \cdot 7 & 3 \cdot 6 + 4 \cdot 8 \end{bmatrix} = \begin{bmatrix} 19 & 22 \\ 43 & 50 \end{bmatrix}
```

Les deux sont des calculs différents, les résultats différents, les règles différentes.

### 广播(Télédiffusion)

Lorsque l'on ajoute le décalage à la matrice de sortie, les deux ne sont pas de même forme.

```text
| 1  2  3 |   +   [10, 20, 30]
| 4  5  6 |

广播将该向量扩展到各行：

| 1  2  3 |   | 10  20  30 |   | 11  22  33 |
| 4  5  6 | + | 10  20  30 | = | 14  25  36 |
```

Le cadre moderne se complète automatiquement. Après avoir compris la diffusion, face à face, la forme semble ne pas correspondre, le code peut fonctionner, il ne sera pas confondu.

```figure
vector-projection
```

## 动手实现(Cachez-le)

### 步骤 1:向量类(Classe vectorielle)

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

### 步骤 2: support de la classe de matrices avec les opérations de base)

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

### 步骤 3: voir si ça marche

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

### étape 4: Connexion au réseau neuronal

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

C'est une couche de connexion.`output = relu(W @ x + b)` Chaque couche de connexion du réseau neural effectue ce type de calcul.

## 实际应用(Utilisez-le)

NumPy utilise moins de code pour effectuer toutes les opérations ci-dessus, la vitesse peut également augmenter plusieurs niveaux de quantité.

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

Python `@`运算符调用 `__matmul__`◊ NumPy 通过使用C 和 Fortran 编写、经过优化的基础线性代数子程序(BLAS) réaliser la même mathématique, la vitesse peut être rapide 100 fois ⋅

NumPy 中的广播:

```python
matrix = np.array([[1, 2, 3], [4, 5, 6]])
bias = np.array([10, 20, 30])
print(matrix + bias)
```

NumPy automatiquement un dimension de décalage diffusé à deux lignes. C'est la façon dont le cadre du réseau neural peut réaliser un décalage supplémentaire.

## 交付成果(Envoyez-le)

Le cours de formation est un cours de formation en psychologie.`outputs/prompt-matrix-operations.md`Il y a une autre.

La classe Matrix qui y est construite, deviendra la base du cadre du réseau de micro-névres de la phase 3 de la 10e classe.

## 练习(Les exercices)

1. **验证逆矩阵。**计算 `A @ A.inverse_2x2()`On peut donc essayer de trouver une unité de matrice.

2. **实现 3x3 逆矩阵。**扩展 Matrix 类, using伴随矩阵法(Adjugate method) calculer 3x3 矩阵的逆,并与NumPy 的 `np.linalg.inv`Pour les tests.

3. **构建两层网络。**Il ne peut y avoir que des éléments de la matrice à utiliser, sans utiliser NumPy, créer deux niveaux de réseau:

### 提示(Des conseils)

**练习 1。**Pour trois réactions de calcul`A @ A.inverse_2x2()`, et et `1e-9`Pour les références de la structure de la structure, par exemple [1, 2], [2, 4]`inverse_2x2`Je vais sortir .`ValueError`C'est le résultat attendu.

**练习 2。**Pour calculer la matrice de 3x3 restes, le transfert est accompagné de la matrice, et chaque élément est déduit.`determinant()` Inspection`A @ A_inv`Si vous obtenez une unité de matrice, et chaque élément est en `1e-9`En effet,`np.linalg.inv(A)`Une seule.

**练习 3。**S'il vous plaît, écrivez la forme de chaque matrice:`W1`C'est 4x3,`W2`Il est 2x4, avec`demo_neural_network_layer`Une approche. Les entrées de 3x1 doivent être obtenues par 4x1 et 2x1 par sortie.

## 关键术语(Conditions clés)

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

## 延伸阅读(Profondir la lecture)

- [3Blue1Brown：线性代数的本质（Essence of Linear Algebra）](https://www.3blue1brown.com/topics/linear-algebra): cours de calcul des opérations
- [NumPy 广播文档（Broadcasting）](https://numpy.org/doc/stable/user/basics.broadcasting.html):Nombre de règles précises à suivre
- [斯坦福 CS229 线性代数复习资料（Linear Algebra Review）](http://cs229.stanford.edu/section/cs229-linalg.pdf): face vers machine learning
