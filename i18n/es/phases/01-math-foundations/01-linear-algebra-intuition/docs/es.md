# 线性代数直觉(Intucción de álgebra lineal)

> El modelo de IA parece complejo, su nivel inferior está separado de la matriz de funcionamiento.

**Type:** Learn
**Languages:** Python, Julia
**Prerequisites:** 阶段 0
**Time:** ~60 分钟

## 学习目标 (Objetivos de aprendizaje)

- Usar Python desde el 0 para realizar el cálculo de la masa y la matriz, incluyendo la multiplicación de la masa y la masa
- Desde un punto de vista de la explicación de puntos de cálculo (producto), proyección (proyección) y proceso de gra­m­s­milt (proceso de Gram­schmidt)
- 通过行化简 (Reducción baja) juzgar un grupo de la cantidad de 线性无关性 (Independencia lineal) 秩 (Rango) y基 (Base)
- 将线性代数概念与嵌入 (嵌入) 、注意力分数 (注意力分数) 及低排适配 (LoRA) 等 AI 应用联系起来

## 问题(El problema)

Cuando se abre un artículo de aprendizaje de máquina, la primera página suele aparecer en el sentido de la velocidad, la matriz, el punto de acumulación y el cambio. Cuando hay una falta de la línea de números de intuición, son sólo símbolos; con esta intuición, se puede ver lo que la red neuronal realmente está haciendo: hacer que los puntos se muevan en el espacio.

No tienes que ser matemático, pero necesitas entender el significado geográfico de estos cálculos, volver a escribir a mano la realización.

## 核心概念 (El concepto)

### 向量表示点,也表示方向(Véctores son puntos (y direcciones))

Para la dimensión de los vectores, es una serie de números.

**二维向量 [3, 2]：**

| x | y | 点 |
|---|---|-------|
| 3 | 2 | 向量从原点 (0,0) 指向平面上的 (3, 2) |

El volumen de la muestra$\sqrt{3^2 + 2^2} = \sqrt{13}$, dirección hacia la derecha arriba.

Casi todo en AI se puede usar para expresar:
- Un palabra → por 768 个数构成的向量, significa que está en un espacio embedded (en el espacio de embedimiento)
- Una imagen → Volumen de imágenes que forman un millón de imágenes
- Un usuario → muestra su preferencia

### 矩阵表示变换(Matrices son transformaciones)

La matriz) transformará un eje en otro eje, puede realizar una rotación, acrecentamiento, expansión o proyección.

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

En la IA, la matriz es el núcleo del modelo:
- Cuadro de carga de la red de datos →
- Nota de la cantidad de contenido → decidir cuál es la matriz de contenido
- 嵌入 → 将词映射到向量的矩阵

### 点积衡量相似程度 (la medida del producto de punto similaridad)

 Los puntos de dos vectores pueden reflejar su similitud

```math
\begin{aligned}
a \cdot b &= a_1 \times b_1 + a_2 \times b_2 + \cdots + a_n \times b_n \\[4pt]
\text{Same direction:} \quad a \cdot b &> 0 \quad \text{(similar)} \\
\text{Perpendicular:} \quad a \cdot b &= 0 \quad \text{(unrelated)} \\
\text{Opposite direction:} \quad a \cdot b &< 0 \quad \text{(dissimilar)}
\end{aligned}
```

搜索引擎、推系统和检索增强生成(RAG) está pasando por este tipo de operaciones: encontrar puntos acumulados de mayor volumen.

### 线性无关(Independencia lineal)

Si en un grupo de vectores no hay un solo vector que pueda ser representado como un conjunto de vectores lineales de otros, este grupo de vectores está ligado a la línea.$v_1, v_2, v_3$线性无关, se conforman en tres dimensiones espaciales; si uno de ellos puede ser combinado por otros vectores, sólo puede ser convertido en una plana.

Esto significa que la AI tiene que ver con: la línea de la matriz de rasgos debe ser inlineal. Si dos rasgos están completamente relacionados, es decir, linealmente dependientes, el modelo no puede distinguir sus respectivos efectos. Esto generará una combinación de múltiples rasgos en el regreso.

**具体示例：**

```text
v1 = [1, 0, 0]
v2 = [0, 1, 0]
v3 = [2, 1, 0]   # v3 = 2*v1 + v2
```

$v_1$Y $v_2$线性无关, ninguno de ellos es el multiplicador de la cantidad o la combinación de la línea de otro.$v_3 = 2 v_1 + v_2$, por lo tanto $\lbrace v_1, v_2, v_3 \rbrace$Es un grupo de vectores relacionados con la línea. Estos tres vectores se encuentran en la plana xy, sin importar cómo se componen, no se pueden obtener [0, 0, 1].

En el centro de datos, si feature_3 = 2*feature_1 + feature_2, añadir feature_3 no le dará a la modelo ningún nuevo información.

### 基与秩(Basis y rango)

基(Basis) es el número mínimo de la cantidad de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de átomos de át

Los tres dimensiones del espacio pueden constituir un conjunto de bases válidas.

矩阵的秩 = 线性无关列的数量 = 线性无关列的数量──若 $\text{rank} < \min(\text{rows}, \text{cols})$,矩阵就是排亏 (Rank-deficient) ⋅
- Cuadro de trabajo tiene infinidad de soluciones, o no
- 变换会丢失信息 变换会丢失信息 变换会丢失信息 变换会丢失信息 变换会丢失信息 变换会丢失信息 变换会丢失信息 变换会丢失信息 变换会丢失信息 变换会丢失信息 变换会丢失信息 变换会丢失信息 变换会丢失信息
- 矩阵不可逆

| 情况 | 秩 | 对机器学习的意义 |
|-----------|------|---------------------|
| 满秩 $(\text{rank} = \min(m, n))$ | 达到最大可能值 | 当行数不少于列数（列满秩）时，最小二乘解唯一；当行数少于列数时，存在无穷多个精确拟合的解。 |
| 秩亏 $(\text{rank} < \min(m, n))$ | 小于最大值 | 特征冗余，权重解有无穷多个，需要正则化（Regularization）。 |
| 秩为 1 | 1 | 每一列都是同一个向量的缩放副本，所有数据都位于一条直线上。 |
| 接近秩亏，奇异值很小 | 数值意义上的秩较低 | 矩阵病态（Ill-conditioned），微小输入噪声会引起很大的输出变化，应使用奇异值分解（SVD）截断或岭回归（Ridge regression）。 |

### 投影(Projección)

Sector de la información**a**投影到向量   proyección hacia el volumen**b**arriba, conseguir**a**En el**b**方向上的分量:

```math
\mathop{\mathrm{proj}}_b(a) = \frac{a \cdot b}{b \cdot b} \, b
```

残差 (residual)$(a - \mathop{\mathrm{proj}}_b(a))$Con$b$垂直──这种正交分解 (decomosición ortogonal) es la base de la segunda menor cantidad de cuadros.

投影在机器学习中随处可见:
- 线性回归最小化观测值到列空间 (en inglés) de la distancia del espacio de columna, la solución de la búsqueda en sí misma es una proyección
- El análisis de componentes principales de la PCA (PCA) proyectará los datos en la dirección más amplia posible.
- Transformer 中的注意力计算查询(Query) en la clave(Chive)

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

**示例：** $a = [3, 4]$¿ Qué ?$b = [1, 0]$

计算可得:$\mathop{\mathrm{proj}}_b(a) = (3 \cdot 1 + 4 \cdot 0) / (1 \cdot 1 + 0 \cdot 0) \cdot [1, 0] = 3 \cdot [1, 0] = [3, 0]$

投影舍弃了 y 方向的分量──这是最简单的降维(Reducción de dimensionalidad): 投影舍弃不关心的方向──

### Proceso de Gram-Schmidt)

El proceso se transformará en un grupo de valores lineales sin relación entre ellos.

算法步骤:
1. 取第一个向量, realizar la regeneración
2. Toma una segunda velocidad, disminuye su proyección en la primera velocidad, reintegración
3. Toma un tercer eje, deduce su proyección en todos los eje anteriores, reintegración
4. Para el residuo de la energía

```text
输入：  v1, v2, v3, ... （线性无关）

u1 = v1 / |v1|

w2 = v2 - (v2 dot u1) * u1
u2 = w2 / |w2|

w3 = v3 - (v3 dot u1) * u1 - (v3 dot u2) * u2
u3 = w3 / |w3|

输出： u1, u2, u3, ... （标准正交基）
```

Este es el principio interno de la QR 分解(QR decomposition)
- 求解线性方程组,比高斯消元(eliminación gaussiana) más estable
- 计算特征值(Eigenvalue), es decir, QR 算法
- La última segunda vuelta es el método de valores estándar.

```figure
eigen-directions
```

## 动手实现(Construirlo)

### 步骤 1: desde zero realizar向量 ((vectores desde cero,Python)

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

### Paso 2: desde el punto de vista de la matriz de cero, Python)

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

### Paso 3: Estos datos están relacionados con la IA.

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

### 步骤 4:Julia 版本(Julia versión)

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

### Paso 5: desde el zero realizar lineal no tiene relación con la proyección y la evaluación de la independencia lineal desde cero, Python)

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

## 实际应用(Use It)

En la práctica, esto es lo que se usa normalmente:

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

### Utiliza NumPy 计算秩、投影和 QR 分解(Rank, proyección y QR con NumPy)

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

### PyTorch:张量支持自动微分(Los tensores son vectores con autodiff)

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

El gradiente de punto de x es y, PyTorch calcula automáticamente este resultado. Todas las operaciones en la red neuronal se basan en este tipo de operaciones, incluyendo la matriz multiplicada, el punto de acumulación y la proyección.

Usted acaba de realizar el trabajo de NumPy desde cero, ahora también entiende el mecanismo detrás de este código.

## 交付成果(Envío)

本课产 出:
- `outputs/prompt-linear-algebra-tutor.md`: para AI assistente uso de la palabra de la sugerencia, a través de la geometría

## 概念关联(conexiones)

Cada concepto de este curso puede adaptarse a los aspectos concretos de la IA moderna:

| 概念 | 应用位置 |
|---------|------------------|
| 点积（Dot product） | Transformer 中的注意力分数、RAG 中的余弦相似度（Cosine similarity） |
| 矩阵乘法（Matrix multiply） | 每一层神经网络、每一次线性变换 |
| 线性无关（Linear independence） | 特征选择、避免多重共线性 |
| 秩（Rank） | 判断系统是否可解、低秩适配（Low-Rank Adaptation，LoRA） |
| 投影（Projection） | 线性回归中向列空间投影、PCA |
| 格拉姆–施密特 / QR（Gram-Schmidt / QR） | 数值求解器、特征值计算 |
| 标准正交基（Orthonormal basis） | 稳定的数值计算、白化变换（Whitening transform） |

LoRA  especialmente vale la pena recordar. Se dividirá el peso de la nueva versión en una matriz de bajo rango, para así modificar el modelo de lenguaje. LoRA no actualiza directamente una matriz de peso de 4096x4096, es decir, 16M, sino que actualiza una gran cantidad de divisores de 4096x16 y 16x4096, con 131K de parámetros.

## 练习(Ejercicios)

1.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              `Vector.angle_between(other)`, regresa a la esquina entre dos volúmenes, unidad
2. 创建二维缩矩阵, hacer x 坐标变为两倍、y 坐标变为三倍,再将其作用于向量 [1, 1]
3.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              
4. 验证格拉姆施密特过程的输出确实标准正交: cualquier punto de dos vectores es 0, cada vector es de 1
5. 创建一个秩为 2 的 3x3 矩阵,并用 `rank()`方法验证, y luego explicar su rango de velocidad 张成什么几何对象
6. ¿Qué representa el resultado en geometría?

### 提示(Intigo)

**练习 1。**Desde`cosine_similarity`入手,将数值限制在 -1 到 1 之间,然后取反余弦并将弧度转换为角──检查 `Vector([1, 0])`Con`Vector([0, 1])`El resultado debe ser de 90, el volumen y el resultado propio deben ser de 0.

**练习 2。**Si se colocan dos factores de aceleración en la línea de la matriz de 2x2, los otros dos lugares se llenan en 0: 1, el resultado del cálculo de [1, 1] debe ser [2, 3]:

**练习 3。**計算 5 个向量两两之间 (共 10 对) de la similaridad de los cuerpos restantes并保留最大值── el primer向量 y su propio ciclo de prueba, el resultado debe ser 1──

**练习 4。**En el caso de las tres líneas no se aplica la`gram_schmidt`, y luego calcular por cada contra-sector .`dot`Y cada uno de los valores `magnitude`△ Uso como `1e-9`La diferencia de capacidad se compara, ya que el cálculo de los números de puntos no da un cero preciso.

**练习 5。**让第三行或第三列等于前两行或前两列之和, hacer que una de las direcciones repete。`rank()`必须返回 2,此时各列张成一个过原点的平面――

**练习 6。**计算缩放因子 $\frac{a \cdot b}{b \cdot b}$Y lo multiplicará.$b$, o directamente调用 `project_onto` Existen otros requisitos$a$减去投影后与 [1, 1, 1] 的点积是否为 0──

## 关键术语(Términos clave)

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

## 总结(Resumen)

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
