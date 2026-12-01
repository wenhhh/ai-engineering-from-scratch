# 线性代数直觉(Intuition de l'algèbre linéaire)

> L'IA est complexe, mais son niveau de base est différent.

**Type:** Learn
**Languages:** Python, Julia
**Prerequisites:** 阶段 0
**Time:** ~60 分钟

## Objectifs d'apprentissage)

- Utilisation de Python à partir de zéro réalisation de la masse et du calcul de la matrice, y compris la multiplication de la masse et du point
- D'un point de vue géographique, l'interprétation du point de calcul du produit (PROJECT) du projet (PROJECT) et du processus de grammaire (PROJECT) du processus de grammaire (PROJECT)
- 通過行化简 (Reduction basse) Juge un groupe de mouvements (线性无关性)
- L'application de l'IA est liée à la mise en place de l'AI.

## 问题(Le problème)

Lorsque l'on ouvre un article de ML, la première page apparaît généralement comme un émetteur, une matrice, un point de concentration et un changement.

Vous n'avez pas besoin de devenir mathématicien, mais vous devez comprendre la signification géométrique de ces calculs, et réécrire à la main la réalisation.

## 核心概念 (Le concept)

### 向量表示点,也表示方向(Les vecteurs sont des points (et des directions))

À la nature, le vecteur est une série de nombres.

**二维向量 [3, 2]：**

| x | y | 点 |
|---|---|-------|
| 3 | 2 | 向量从原点 (0,0) 指向平面上的 (3, 2) |

Le volume de l'échantillon est$\sqrt{3^2 + 2^2} = \sqrt{13}$, direction à droite, en haut.

La plupart des données de l'IA sont utilisées pour indiquer:
- Un mot → par 768 个数构成的向量, indiquant qu'il est dans l'espace emplacé (Emplacement Space)
- Une image → Le volume de plusieurs millions de images
- Un utilisateur → indiquer son taux de préférence

### 矩阵表示变换(Matrices sont des transformations)

La matrice) transformera un émetteur en un autre émetteur, peut être tournée, élargie, étendue ou projetée.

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

Dans l'IA, la matrice est le cœur du modèle:
- Neural réseau de poids → va entrer en changeant en matrice de sortie
- Attention → décider de quelle matrice de contenu se concentrer
- 嵌入 → 将词映射到向量的矩阵

### 点积衡量相似程度 (la mesure du produit de la dot)

Les points de deux vecteurs peuvent refléter leur similitude.

```math
\begin{aligned}
a \cdot b &= a_1 \times b_1 + a_2 \times b_2 + \cdots + a_n \times b_n \\[4pt]
\text{Same direction:} \quad a \cdot b &> 0 \quad \text{(similar)} \\
\text{Perpendicular:} \quad a \cdot b &= 0 \quad \text{(unrelated)} \\
\text{Opposite direction:} \quad a \cdot b &< 0 \quad \text{(dissimilar)}
\end{aligned}
```

Le système de recherche et de recherche augmentent la production de résultats.

### Indépendance linéaire

Si dans un groupe de vecteurs, aucun vecteur ne peut être représenté comme un ensemble de vecteurs de ligne, ce groupe de vecteurs est inline.$v_1, v_2, v_3$线性无关, elles se forment en trois dimensions; si l'une d'elles peut être combinée par d'autres vecteurs, elles ne peuvent être forment qu'en un plan.

Ceci est dû à l'IA: si deux caractéristiques sont complètement liées, c'est-à-dire liées à la ligne, le modèle ne peut pas distinguer leur impact respectif. Cela entraînera une combinaison de poids multiples dans le retour: la gravité du matrix devient instable, les petites variations de l'entrée peuvent également entraîner une forte volatilité de l'entrée.

**具体示例：**

```text
v1 = [1, 0, 0]
v2 = [0, 1, 0]
v3 = [2, 1, 0]   # v3 = 2*v1 + v2
```

$v_1$et $v_2$线性无关, aucun n'est le nombre de fois ou la composition de la ligne de l'autre.$v_3 = 2 v_1 + v_2$, donc $\lbrace v_1, v_2, v_3 \rbrace$Il existe un ensemble de vecteurs liés à la ligne. Ces trois vecteurs sont situés dans le plan xy, mais ils ne peuvent pas être assemblés [0, 0, 1].

Dans le centre de données, si feature_3 = 2*feature_1 + feature_2, ajouter feature_3 ne donnera pas à le modèle d'ajouter de nouvelles informations.

### 基与秩(Base et rang)

基(Base) est la dimension minimale de l'espace nécessaire à l'ensemble de l'espace.

Les critères de base de 三维空间为 {[1,0,0], [0,1,0], [0,0,1]}──en revanche, dans le 三维空间, tout trois lignes sont sans rapport avec la quantité de données qui peuvent être utilisées pour former un groupe de bases valides──选择基,就是选择坐标系──

矩阵的秩 = 线性无关列的数量 = 线性无关列的数量──若$\text{rank} < \min(\text{rows}, \text{cols})$,矩阵就是排亏 (deficient en rang) ⋅
- Le groupe a un nombre infinis de solutions, ou un nombre infinis
- 变换会丢失信息 变换会丢失信息 变换会丢失信息 变换会丢失信息 变换会丢失信息 变换会丢失信息 变换会丢失信息 变换会丢失信息 变换会丢失信息 变换会丢失信息 变换会丢失信息 变换会丢失信息 变换会丢失信息 变换会丢失信息 变换会丢失信息 变换会丢失信息 变换会丢失信息 变换会丢失信息 变换会丢失信息 变换会丢失信息 变换会丢失信息 变换会丢失信息 变换会丢失信息 变换会丢失信息 变变换会丢失信息 变变变变变变变会丢失信息 变变变变变变变变会丢失信息 变变变变变变变变变变会丢失信息 变变变变变变变变变变变变会丢失信息 变变变变变变变变变变变变变变信息 变变变变变变变变变变变变变变会 变变变变变变变变变变变变变变变变变变变变信息 变变变变变变变变变变变变变变变变变变变变变 变变变变变变变变变变变变变 变变变变变变变变   变变变变变变变变变变变变变变变变变变         变变变变变变变变变变变变变变变变变                    变变变变变变变                        变     变            变                                                            
- 矩阵 indéfectible

| 情况 | 秩 | 对机器学习的意义 |
|-----------|------|---------------------|
| 满秩 $(\text{rank} = \min(m, n))$ | 达到最大可能值 | 当行数不少于列数（列满秩）时，最小二乘解唯一；当行数少于列数时，存在无穷多个精确拟合的解。 |
| 秩亏 $(\text{rank} < \min(m, n))$ | 小于最大值 | 特征冗余，权重解有无穷多个，需要正则化（Regularization）。 |
| 秩为 1 | 1 | 每一列都是同一个向量的缩放副本，所有数据都位于一条直线上。 |
| 接近秩亏，奇异值很小 | 数值意义上的秩较低 | 矩阵病态（Ill-conditioned），微小输入噪声会引起很大的输出变化，应使用奇异值分解（SVD）截断或岭回归（Ridge regression）。 |

### 投影(Projection)

La taille**a**投影到向量 **b**À toi, tu le fais.**a**Dans le**b**方向上的分量:

```math
\mathop{\mathrm{proj}}_b(a) = \frac{a \cdot b}{b \cdot b} \, b
```

Résiduel$(a - \mathop{\mathrm{proj}}_b(a))$Avec $b$垂直──这种正交分解 (正交分解) 正交分解 (正交分解) 正交分解 (正交分解) 正交分解 (正交分解) 正交分解 (正交分解) 垂直──正交分解 (正交分解) 垂直──正交分解 (正交分解) 垂直──正交分解 (正交分解) 垂直──正交分解 (正交分解) 垂直──正交分解 (正交分解) 垂直分解 (正交分解) 垂直分解 (正交分解) 垂直分解) 垂直分解 (正交分解) 垂直分解 (正交分解) 垂直分解) 垂直分解 (正交分解) 垂直分解) 垂直分解 (正交分解) 垂直分解) 垂直分解 (正交分解) 垂直分解) 垂直分解 (正分解) 垂直分解) 正分解 (正分解) 垂直分解) 正分解 (正分解) 正分解) 正分解 (正分解) 正分解) 正分解 (正分解) 正分解) 正分解 (正分解) 正分解) 正分解 (正分解) 正分解 (正分解) 正分解) 正分解 (正分解) 正分解) 

投影在机器学习中随处可见:
- 线性归归最小化观测值到列空间 (en anglais seulement)
- L'analyse principale de la composante (PCA) va permettre de projeter les données dans la direction la plus large possible.
- Transformer Centre de l'attention calcul de la requête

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

**示例：** $a = [3, 4]$- Je suis désolé .$b = [1, 0]$

计算可得:$\mathop{\mathrm{proj}}_b(a) = (3 \cdot 1 + 4 \cdot 0) / (1 \cdot 1 + 0 \cdot 0) \cdot [1, 0] = 3 \cdot [1, 0] = [3, 0]$

投影舍弃了 y 方向的分量──这是最简单的降维(Réduction de dimensionnalité): 投影舍弃了 y 方向的分量──

### Le processus de Gram-Schmidt)

Le processus sera transformé en un ensemble de vecteurs de ligne libre et de ligne libre en une base standard (en anglais) et une base ortho-normale (en anglais).

算法步骤:
1. 取第一个向量, effectuer une régénération
2. Prenez une deuxième dimension, en la déduisant de la projection sur la première dimension, en la réintégrant
3. Prenez un troisième vecteur, en déduisant les projections sur tous les vecteurs précédents, recouvrant
4. Pour le reste du volume de répéter les étapes ci-dessus

```text
输入：  v1, v2, v3, ... （线性无关）

u1 = v1 / |v1|

w2 = v2 - (v2 dot u1) * u1
u2 = w2 / |w2|

w3 = v3 - (v3 dot u1) * u1 - (v3 dot u2) * u2
u3 = w3 / |w3|

输出： u1, u2, u3, ... （标准正交基）
```

C'est aussi le principe interne de la décomposition de la QR.
- 求解线性方程组,比高斯消元(élimination gaussienne) plus stable
- 计算特征值(Eigenvalue), c'est-à-dire QR 算法
- Le dernier second est le moyen de calcul.

```figure
eigen-directions
```

## 动手实现(Cachez-le)

### 步骤 1: de zéro réaliser le volume ((Vécteurs à partir de zéro, Python)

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

### 步骤 2: de zéro à réaliser la matrice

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

### 步骤 3: ces opérations sont liées à l'IA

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

### 步骤 4:Julia 版本(Julia version)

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

### 步骤 5: de zéro réalisation de la ligne (Python)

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

## 实际应用(Utilisez-le)

En utilisant NumPy, vous pouvez effectuer la même opération, c'est la méthode habituellement utilisée dans la pratique:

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

### Utilise NumPy 计算秩、投影和 QR 分解(Rank, Projection et QR avec NumPy)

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

### PyTorch:张量支持自动微分(Les tenseurs sont des vecteurs avec dégagement automatique)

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

Le gradient du point de calcul de x est y, PyTorch a automatiquement calculé ce résultat. Toutes les opérations du réseau neural sont basées sur ce type de calcul, y compris le gradient de multiplication, le gradient de point de calcul et le projection.

Vous avez tout juste réalisé le travail de NumPy, une ligne de code, maintenant vous comprenez le mécanisme derrière cette ligne de code.

## 交付成果(Envoyez-le)

Le programme de formation
- `outputs/prompt-linear-algebra-tutor.md`: pour l'aide à l'IA utilisation de la parole de suggestion, par le biais de la géographie

## 概念关联(Connections)

Chaque concept de ce cours peut répondre aux éléments spécifiques de l'IA moderne:

| 概念 | 应用位置 |
|---------|------------------|
| 点积（Dot product） | Transformer 中的注意力分数、RAG 中的余弦相似度（Cosine similarity） |
| 矩阵乘法（Matrix multiply） | 每一层神经网络、每一次线性变换 |
| 线性无关（Linear independence） | 特征选择、避免多重共线性 |
| 秩（Rank） | 判断系统是否可解、低秩适配（Low-Rank Adaptation，LoRA） |
| 投影（Projection） | 线性回归中向列空间投影、PCA |
| 格拉姆–施密特 / QR（Gram-Schmidt / QR） | 数值求解器、特征值计算 |
| 标准正交基（Orthonormal basis） | 稳定的数值计算、白化变换（Whitening transform） |

LoRA 尤其值得一提──它将权重更新分解为低秩矩阵,从而微调大语言模型── LoRA ne renouvelle pas directement une矩阵 de 4096x4096 de la taille d'un 4096x4096 de l'espace, c'est-à-dire 16M de la taille d'un 16x4096 de la taille d'un 4096x16 et de la taille d'un 16x4096 de la taille d'un 4096x16 et de la taille d'un 16x4096 de la taille d'un 4096x16 et de la taille d'un 16x4096 de la taille d'un 4096x16 et de la taille d'un 16x16 de la taille d'un 4096x4096 de l'espace.

## 练习(Les exercices)

1.  réaliser `Vector.angle_between(other)`, retour entre deux étoiles, unité
2.  créer une réaction à la fréquence de l'équation, faire x 坐标变为两倍、y 坐标变为三倍,
3.  donné 5                                                                                                                                                                                                                                                              
4. 验证格拉姆施密特过程的输出确实标准正交: point accumulation de n'importe quel deux vecteurs est 0, chaque vecteur est de 1
5.  Créer une matrice 3x3 de 2`rank()`方法验证, puis expliquer sa séquence de volumes 张成何几何对象
6. Pour le projet de la quantité [1, 2, 3] vers [1, 1, 1], le résultat dans la géographie représente quoi ?

### 提示(Des conseils)

**练习 1。**De `cosine_similarity`入手, va limiter la valeur numérique entre -1 à 1, puis prendre l'anticorps et convertir l'arcité en angle.`Vector([1, 0])`Avec `Vector([0, 1])`Le résultat devrait être de 90, le flux et son propre résultat devraient être de 0.

**练习 2。**Pour placer deux facteurs d'agrandissement sur la ligne de contre-angle de la matrice 2x2, les deux autres positions doivent être remplies en 0:

**练习 3。**計算 5 个向量两两之间 (共 10 对) 余弦相似度并保留最大值──: Le premier向量 utilisé avec son propre cycle de test, le résultat doit être de 1.

**练习 4。**Pour les trois lignes, il n'y a pas de changement de volume.`gram_schmidt`, puis calculer par rapport à la quantité de`dot`et chaque émetteur `magnitude`                                                                                                                                                                                                                                                              `1e-9`La différence de capacité est comparée, car le calcul des opérations de débit ne donne pas de zéro précis.

**练习 5。**让第三行或第三行等于前两行或前两行之和, faire une direction de répétition.`rank()`Il faut revenir à 2, alors chaque rangée se forme en un plan de point d'origine.

**练习 6。**计算缩放因子 $\frac{a \cdot b}{b \cdot b}$Il est en train de se multiplier.$b$, ou directement调用 `project_onto` Examen des projets$a$减去投影后与 [1, 1, 1] 的点积是否为 0──

## 关键术语(Conditions clés)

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

## 总结(Résumé)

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
