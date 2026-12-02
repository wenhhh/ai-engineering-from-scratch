# 线性代数直觉(Intuição de álgebra linear)

> A IA parece complexa, mas a sua base está separada da matriz de operações.

**Type:** Learn
**Languages:** Python, Julia
**Prerequisites:** 阶段 0
**Time:** ~60 分钟

## Objectivos de aprendizagem)

- Usar Python de zero para realizar o cálculo de massa e matrizes, incluindo adição de pontos e matrizes multiplicadas
- Desde um ponto de vista de explicação ponto de acumulação (produto do ponto) 投影 (projeto) 投影 (projeto) 及格拉姆施密特过程 (processo de Gram-Schmidt) 作用
- 通過行化简 (Reduzir baixo) 判断一组向量的线性无关性 (Juzar independência) 秩 (Rank) 和基 (Base)
- 将线性代数概念与嵌入 (嵌入) 、注意力分数 (注意力分数) 及低秩适配 (LoRA) 等 AI 应用联系起来

## 问题(O problema)

Quando abrimos um artigo, a primeira página geralmente aparece um volume, uma matriz, um ponto de acumulação e uma mudança. Quando há uma falta de números lineares, eles são apenas símbolos.

Não é preciso ser matemático, mas é preciso entender o significado geométrico destes cálculos, re-editar manualmente a implementação.

## 核心概念 (O conceito)

### 向量表示点,也表示方向(Vectores são pontos (e direções))

Para a quantidade, os vetores são, em sua essência, uma série de números.

**二维向量 [3, 2]：**

| x | y | 点 |
|---|---|-------|
| 3 | 2 | 向量从原点 (0,0) 指向平面上的 (3, 2) |

O volume é de$\sqrt{3^2 + 2^2} = \sqrt{13}$, direcção朝右上方──

A IA quase tudo pode ser usado para expressar:
- Um termo é usado para expressar um termo que significa "qualquer um de nós pode ser usado para expressar um termo".
- Uma imagem → Um volume formado por milhões de imagens
- 一名用户 → indicar seu preferência

### 矩阵表示变换(Matrices são transformações)

A matriz) transformará um veículo em outro veículo, pode ser rotada, acalorada, esticada ou projetada.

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

Na IA, a matrição é o núcleo do modelo:
- O peso da rede de dados → vai mudar de matrizes para matrizes de dados
- Nota: O que é que você precisa fazer?
- 嵌入 → 将词映射到向量的矩阵

### 点积衡量相似程度 (A semelhança dos pontos de medida do produto)

O ponto de dois vectores pode refletir a sua similaridade.

```math
\begin{aligned}
a \cdot b &= a_1 \times b_1 + a_2 \times b_2 + \cdots + a_n \times b_n \\[4pt]
\text{Same direction:} \quad a \cdot b &> 0 \quad \text{(similar)} \\
\text{Perpendicular:} \quad a \cdot b &= 0 \quad \text{(unrelated)} \\
\text{Opposite direction:} \quad a \cdot b &< 0 \quad \text{(dissimilar)}
\end{aligned}
```

搜索引擎、推系统和检索增强生成(RAG) está a passar por este tipo de operação: encontrar pontos acumulados em maior volume.

### 线性无关(Independência linear)

Se num conjunto de vectores, nenhum de eles pode ser representado como um conjunto linear de outros vectores, este grupo de vectores não tem relação linear.$v_1, v_2, v_3$线性无关, elas se transformam em três dimensões espaciais; se uma delas for obtida por outro conjunto de vectores, elas só podem ser transformadas em um plano.

Isto significa que a AI deve ser ligada à linha. Se dois traços estiverem completamente relacionados, ou seja, ligados à linha, o modelo não pode distinguir os seus efeitos. Isso gerará uma co-linearidade múltipla no regresso.

**具体示例：**

```text
v1 = [1, 0, 0]
v2 = [0, 1, 0]
v3 = [2, 1, 0]   # v3 = 2*v1 + v2
```

$v_1$和 $v_2$Não há relação entre um e outro, nem entre um e outro.$v_3 = 2 v_1 + v_2$, portanto $\lbrace v_1, v_2, v_3 \rbrace$É um conjunto de vectores ligados à linha. Estes três vectores estão localizados no plano xy, e não se consegue obter [0, 0, 1].

Em um datacenter, se feature_3 = 2*feature_1 + feature_2, adere feature_3 não vai dar ao modelo qualquer nova informação.

### 基与秩(Base e Classe)

Base é a menor quantidade de tensão de um espaço inteiro.

Os padrões de três dimensões do espaço são: {1,0,0], [0,1,0], [0,0,1].

矩阵的秩 = 线性无关列的数量 = 线性无关列的数量──若$\text{rank} < \min(\text{rows}, \text{cols})$,矩阵就是排亏 (Rank-deficient) 的.
- O grupo tem infinitos soluções, ou não
- 变换会丢失信息 变换会丢失信息 变换会丢失信息 变换会丢失信息 变换会丢失信息 变换会丢失信息 变换会丢失信息 变换会丢失信息 变换会丢失信息 变换会丢失信息 变换会丢失信息 变换会丢失信息 变换会丢失信息 变换会丢失信息 变换会丢失信息 变换会丢失信息 变换会丢失信息 变换会丢失信息 变换会丢失信息 变换会丢失信息 变换会丢失信息 变换会丢失信息 变换会丢失信息 变换会丢失信息 变换会丢失信息 变变变变变变变会丢失信息 变变变变变变变变会丢失信息 变变变变变变变变变会丢失信息 变变变变变变变变变变变会丢失信息 变变变变变变变变变变变变会丢失信息 变变变变变变变变变变变会 变变变变变变变变变变会 变变变变变变变变变变变会  变变变变变变变变变变变变变变变变变变变变变会           变变变变变变变变变变变变变变变变变变变                                                                                                                                                                           
- 矩阵不可逆

| 情况 | 秩 | 对机器学习的意义 |
|-----------|------|---------------------|
| 满秩 $(\text{rank} = \min(m, n))$ | 达到最大可能值 | 当行数不少于列数（列满秩）时，最小二乘解唯一；当行数少于列数时，存在无穷多个精确拟合的解。 |
| 秩亏 $(\text{rank} < \min(m, n))$ | 小于最大值 | 特征冗余，权重解有无穷多个，需要正则化（Regularization）。 |
| 秩为 1 | 1 | 每一列都是同一个向量的缩放副本，所有数据都位于一条直线上。 |
| 接近秩亏，奇异值很小 | 数值意义上的秩较低 | 矩阵病态（Ill-conditioned），微小输入噪声会引起很大的输出变化，应使用奇异值分解（SVD）截断或岭回归（Ridge regression）。 |

### 投影(Projeção)

                  **a**投影到向量  projeção até à dimensão**b**É isso que eu quero.**a**Em**b**方向上的分量:

```math
\mathop{\mathrm{proj}}_b(a) = \frac{a \cdot b}{b \cdot b} \, b
```

Restante$(a - \mathop{\mathrm{proj}}_b(a))$Com$b$垂直──这种正交分解 (正交分解) 正交分解 (正交分解) 正交分解 (正交分解) 正交分解 (正交分解) 正交分解 (正交分解) 垂直──正交分解 (正交分解) 垂直──正交分解 (正交分解) 垂直──正交分解 (正交分解) 垂直──正交分解 (正交分解) 垂直──正交分解 (正交分解) 垂直──正交分解 (正交分解) 垂直分解 (正交分解) 垂直分解 (正交分解) 垂直分解) 垂直分解 (正交分解) 垂直分解 (正交分解) 垂直分解) 垂直分解 (正交分解) 垂直分解) 垂直分解 (正交分解) 垂直分解) 垂直分解 (正交分解) 垂直分解) 垂直分解 (正交分解) 垂直分解) 垂直分解 (正交分解) 垂直分解) 垂直分解 (正交分解) 垂直分解) 垂直分解 (正分解) 垂直分解 (正分解) 垂直分解) 垂直分解 (正分解) 垂直分解) 垂直分解 (正分解) 垂直分解) 垂直分解 (正分解) 垂直分解) 垂直分解 (正分解) 垂直分解 (正分解) 

投影在机器学习中随处可见:
- 线性归归最小化观测值到列空间 (Respansão de colunas) da distância, a solução de busca em si é uma projeção
- Análise de componentes principais (PCA) irá projetar dados na direção mais variada
- Transformador 中的注意力计算查询(query) on key(Key) sobre a projeção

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

**示例：** $a = [3, 4]$- Não .$b = [1, 0]$

計算可得:$\mathop{\mathrm{proj}}_b(a) = (3 \cdot 1 + 4 \cdot 0) / (1 \cdot 1 + 0 \cdot 0) \cdot [1, 0] = 3 \cdot [1, 0] = [3, 0]$

投影舍弃了 y 方向的分量──这是最简单的降维(Dimensionality reduction): 投影舍弃了 y 方向的分量── é a mais simples redução de dimensões: 投影舍弃不关心的方向── é a redução de dimensões: 投影舍弃了 y 方向的分量── é a redução de dimensões: 投影舍弃不关心的方向── é a redução de dimensões: 投影舍弃不关心的方向── é a redução de dimensões: 投影舍弃不关心的方向── é a redução de dimensões.

### Processo de Gram-Schmidt)

O processo será um conjunto de linhas de um determinado volume transformado em um normal normal (orthonormal base) e significa que cada volume tem uma extensão de 1, e qualquer dos dois volumes estão em vertical.

算法步骤:
1. 取第一个向量, realizar regeneração
2. Tome um segundo veículo, diminua-o em projeção no primeiro veículo, reintegração
3. Tome um terceiro veículo, diminui-o de todas as projeções anteriores sobre o veículo, reintegrar
4. Para restante de volumes

```text
输入：  v1, v2, v3, ... （线性无关）

u1 = v1 / |v1|

w2 = v2 - (v2 dot u1) * u1
u2 = w2 / |w2|

w3 = v3 - (v3 dot u1) * u1 - (v3 dot u2) * u2
u3 = w3 / |w3|

输出： u1, u2, u3, ... （标准正交基）
```

Este é o princípio interno do QR 分解(QR decomposição)
- 求解线性方程组,比高斯消元(eliminação gaussiana) mais estável
- 计算特征值(Eigenvalue), isto é, QR 算法
- O último segundo regresso é o método de valores normais.

```figure
eigen-directions
```

## 动手实现(Construir)

### 步骤 1: desde zero realizar向量(Vectores a partir do zero,Python)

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

### 步骤 2: desde zero implementar matrizes de zero, Python)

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

### 步骤 3: estes cálculos são relacionados com a IA (por que isso importa para a IA)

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

### 步骤 4:Julia 版本(Julia versão)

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

### 步骤 5: desde zero realizar线性无关判断与投影(Independência linear e projeção a partir do zero,Python)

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

A seguir, com NumPy, é possível realizar a mesma operação, que é a forma de utilização habitual na prática:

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

### Utilize NumPy 计算秩、投影和 QR 分解(Rank, Projeção e QR com NumPy)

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

### PyTorch:张量支持自动微分(Tensores são vetores com auto-difusão)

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

O gradiente de ponto de x é y, o PyTorch calcula automaticamente esse resultado. Todas as operações na rede neuronal são baseadas neste tipo de cálculo, incluindo a matrizes multiplicadas e projetadas.

Você acabou de implementar o NumPy desde o zero, agora também entende o mecanismo por trás deste código.

## 交付成果(Enviá-lo)

本课产出:
- `outputs/prompt-linear-algebra-tutor.md`: para AI assistente uso de palavras de sugestão, através de几何直觉讲授线性代数

## 概念关联(Conexões)

Cada conceito desta aula pode lidar com os aspectos específicos da IA moderna:

| 概念 | 应用位置 |
|---------|------------------|
| 点积（Dot product） | Transformer 中的注意力分数、RAG 中的余弦相似度（Cosine similarity） |
| 矩阵乘法（Matrix multiply） | 每一层神经网络、每一次线性变换 |
| 线性无关（Linear independence） | 特征选择、避免多重共线性 |
| 秩（Rank） | 判断系统是否可解、低秩适配（Low-Rank Adaptation，LoRA） |
| 投影（Projection） | 线性回归中向列空间投影、PCA |
| 格拉姆–施密特 / QR（Gram-Schmidt / QR） | 数值求解器、特征值计算 |
| 标准正交基（Orthonormal basis） | 稳定的数值计算、白化变换（Whitening transform） |

LoRA  especialmente vale a pena lembrar. Ele irá fazer o peso-novamento se dividir em uma matriz de baixo nível, para que possa ser reduzido. LoRA não irá atualizar diretamente uma matriz de peso de 4096x4096, ou seja, 16M, mas irá atualizar as duas matriz de 4096x16 e 16x4096, com 131K de parâmetros.

## 练习(Exercícios)

1.  realização `Vector.angle_between(other)`, retorno entre os dois ângulos de veículos, unidade
2.  criar uma rectangular de 2 dimensões, fazendo x 坐标变为两倍、y 坐标变为三倍, re将其作用于向量 [1, 1]
3.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              
4. 验证格拉姆施密特过程的输出确实标准正交: qualquer dois vetores de ponto acumulação é 0, cada vetor de formação é 1
5. 创建一个秩为 2 的 3x3 矩阵,并用 `rank()`方法验证, então explicar sua linha de tensão
6. Para projeção de [1, 2, 3] para [1, 1, 1] acima, o resultado em geometria representa o que?

### 提示(Pensas)

**练习 1。**De`cosine_similarity`入手, 将数值限制在 -1 到 1 之间,然后取反余弦并将弧度转换为角──检查 `Vector([1, 0])`Com`Vector([0, 1])`O resultado deve ser de 90, o volume e o resultado de si mesmos devem ser de 0.

**练习 2。**Colocar dois fatores de enraizamento em 2x2 矩阵对角线, outras duas posições preencher 0──对 [1, 1]

**练习 3。**計算 5 个向量两两之间 (共 10 对) 余弦相似度并保留最大值── primeiro utilizar o向量 e seu próprio ciclo de teste, o resultado deve ser 1──

**练习 4。**Para três linhas não têm relação ao volume de`gram_schmidt`, e depois calcular por volume de`dot`和 cada um dos valores `magnitude`使用诸如 `1e-9`A diferença de capacidade é comparada, pois os números de flows não fornecem um zero preciso.

**练习 5。**让第三行或第三列等于前两行或前两列之和, fazendo uma das direções repetir-se.`rank()`必須返回 2,此時各列张成原点的平面──

**练习 6。**计算缩放因子 $\frac{a \cdot b}{b \cdot b}$E a multiplicá-lo.$b$Ou mesmo, diretamente.`project_onto` Exemplos de inspecção$a$减去投影后与 [1, 1, 1] 的点积是否为 0──

## 关键术语(Condimentos-chave)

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

## 总结(Sumário)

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
