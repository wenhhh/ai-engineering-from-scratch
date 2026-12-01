# 线性方程组(Systèmes linéaires)

>                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              $Ax = b$C'est l'un des plus anciens problèmes de mathématiques, qui est encore en cours de fonctionnement.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 第 1 阶段，第 01 课（线性代数直觉，Linear Algebra Intuition）、第 02 课（向量与矩阵，Vectors & Matrices）、第 03 课（矩阵变换，Matrix Transformations）
**Time:** ~120 分钟

## Objectifs d'apprentissage)

- Utilisation avec une partie de la méthode de substitution de l'élimination gaussite$Ax = b$
- Utilisez LU、QR 和 Cholesky pour décomposer les matrices et expliquer leurs scénarios d'utilisation
- 推导最小二乘法 (Minimum Squares) de la règle normale (Normals Equations),并将其与线性归归和归联系起来
- Utilisation des conditions (condictions) Numéro de maladie (condictions) Diagnostication des conditions (condictions)

## 问题背景 (le problème)

Chaque formation de l'équation de retour est une formation de l'équation de résolution de la ligne.`y = Wx + b`, tout est à l'un des côtés du calcul de l'équation linéaire.

Le chemin$Ax = b$Il n'y a pas de place.$A$est une matrice composée de nombres connus,$b$est connu le volume de la composition de l'extrait,$x$Il est prévu que les données relatives à la quantité de volumes de volumes inattendus soient disponibles.$A$C'est une série de données.$b$est la taille de l'objectif,$x$Il s'agit d'un modèle qui peut être résumé en:$x$,使 $Ax$- Je suis près de toi .$b$Il y a une autre.

Ce cours va vous expliquer pourquoi certaines méthodes sont rapides, d'autres sont stables, pourquoi certaines méthodes ne peuvent traiter que les équations de la phase, d'autres peuvent traiter les équations de la phase, et pourquoi le nombre de conditions de la phase détermine si le résultat est significatif.

## 核心概念 (Le concept)

### Ax = b's几何意义(Ce que Ax = b signifie géométriquement)

线性方程组有对应的几何解释──每方程定义一个超平面 (超平面)  (Hyperplane),解就是所有超平面相交的点或点集──)

```
2x + y = 5          二维空间中的两条直线。
x - y  = 1          它们相交于 x=2, y=1。
```

```mermaid
graph LR
    A["2x + y = 5"] --- S["解：(2, 1)"]
    B["x - y = 1"] --- S
```

Il peut survenir trois situations:

```mermaid
graph TD
    subgraph "唯一解"
        A1["直线相交于一点"]
    end
    subgraph "无解"
        A2["直线平行，没有交点"]
    end
    subgraph "无穷多解"
        A3["直线重合，线上每个点都是解"]
    end
```

Avec le temps, la seule solution signifie$A$可逆;无解 signifie équilibre;无穷多解 signifie $A$Il existe un espace zéro (Zero Space) La plupart des machines apprennent à utiliser des machines.

### 列视角与行视角(image de colonne contre image de rangée)

On peut le comprendre sous deux angles.$Ax = b$Il y a une autre.

**行视角（Row Picture）。** $A$Chaque ligne définit un équation, chaque équation correspond à un super-plan, et le résultat est la position où elles se rencontrent.

**列视角（Column Picture）。** $A$Chaque rangée est un émetteur.$A$Les différents types de composés peuvent être obtenus.$b$- Je suis désolé .

```
A = | 2  1 |    b = | 5 |
    | 1 -1 |        | 1 |

行视角：联立求解 2x + y = 5 和 x - y = 1。

列视角：寻找 x1, x2，使得：
  x1 * [2, 1] + x2 * [1, -1] = [5, 1]
  2 * [2, 1] + 1 * [1, -1] = [4+1, 2-1] = [5, 1]   验证成立。
```

Il est plus que possible de le faire.$b$      $A$Dans l'espace de colonne, le quadrangle est disponible; sinon, il faut rechercher la distance dans l'espace de colonne.$b$Le dernier point. Le dernier point est le dernier.

### 高斯消元法 (élimination gaussienne)

Il y a des gens qui ont des problèmes.$Ax = b$转换为上三角方程组 $Ux = c$C'est la méthode la plus directe.

算法 comme ci-dessous:

```
1. 对每一列 k（主元列）：
   a. 在第 k 列中，从第 k 行起向下寻找最大的元素（部分选主元）。
   b. 将该行与第 k 行交换。
   c. 对第 k 行下方的每一行 i：
      - 计算乘数 m = A[i][k] / A[k][k]
      - 从第 i 行减去第 k 行的 m 倍。
2. 回代：从最后一个方程开始向上求解。
```

Pour le cas:

```
原始方程组：
| 2  1  1 | 8 |       R2 = R2 - (2)R1     | 2  1   1 |  8 |
| 4  3  3 |20 |  -->  R3 = R3 - (1)R1 --> | 0  1   1 |  4 |
| 2  3  1 |12 |                            | 0  2   0 |  4 |

                       R3 = R3 - (2)R2     | 2  1   1 |  8 |
                                       --> | 0  1   1 |  4 |
                                           | 0  0  -2 | -4 |

回代：
  -2 * x3 = -4    -->  x3 = 2
  x2 + 2  = 4     -->  x2 = 2
  2*x1 + 2 + 2 = 8 --> x1 = 2
```

Il faut des moyens.$O(n^3)$Pour le calcul suivant.$1000 \times 1000$Il faut environ un milliard de fois pour le calcul des points de débit.$A$Il y a aussi de meilleures façons de résoudre les multiples équations.

### 部分选主元的重要性(Pivotage partiel: pourquoi cela importe)

Lorsque le principal n'est pas choisi, le coût peut échouer ou produire des résultats sans signification.

```
不合适的主元：                   使用部分选主元：
| 0.001  1 | 1.001 |            先交换行：
| 1      1 | 2     |            | 1      1 | 2     |
                                 | 0.001  1 | 1.001 |
m = 1/0.001 = 1000              m = 0.001/1 = 0.001
R2 = R2 - 1000*R1               R2 = R2 - 0.001*R1
| 0.001  1     | 1.001   |      | 1      1     | 2     |
| 0     -999   | -999.0  |      | 0      0.999 | 0.999 |

x2 = 1.000（正确）              x2 = 1.000（正确）
x1 = (1.001 - 1)/0.001          x1 = (2 - 1)/1 = 1.000（正确）
   = 0.001/0.001 = 1.000        乘数较小，因此稳定。
```

Dans un calcul de flotage de points limité, la version du principal non sélectionné peut perdre un nombre valide.

### LU 分解(LU décomposition)

Il est parti.$A$Je suis en train de faire une petite histoire.$L$Et le troisième côté de la ligne$U$- Le numéro de la liste:$A = LU$Il y a une autre.$L$Le nombre de fois dans le processus de stockage$U$则是消元后的结果──

```
A = L @ U

| 2  1  1 |   | 1  0  0 |   | 2  1   1 |
| 4  3  3 | = | 2  1  0 | @ | 0  1   1 |
| 2  3  1 |   | 1  2  1 |   | 0  0  -2 |
```

Pourquoi se décomposer, et pas simplement se décomposer ?$L$et $U$后, pour les nouveaux $b$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $Ax = b$Je n' ai besoin que de toi.$O(n^2)$- Le numéro de la liste:

```math
\begin{aligned}
Ax &= b \\
LUx &= b \\
&\text{Let } y = Ux\text{:} \\
Ly &= b \quad \text{(forward substitution, } O(n^2)\text{)} \\
Ux &= y \quad \text{(back substitution, } O(n^2)\text{)}
\end{aligned}
```

$O(n^3)$Les dépenses ne doivent être payées qu'une seule fois au moment de la décomposition, et chaque demande est résolue par la suite.$O(n^2)$Si vous avez besoin de la même chose.$A$、 différent $b$求解 1000 个方程组,LU 可将总工作量降低1000/3 倍

En utilisant la partie sélective, vous obtenez$PA = LU$, parmi lesquels $P$Il est écrit que le mot "matrice de permutation" est un mot qui signifie "matrice de permutation".

### Résolution du problème

QR 分解将 $A$分解为正交矩阵 (Matrice orthogonale)$Q$Et le troisième côté de la ligne$R$- Le numéro de la liste:$A = QR$Il y a une autre.

Il est en train de se faire plaisir.$Q^T Q = I$, les différentes rangées sont des normes de la valeur de l'équation.$Q$La longueur et l'angle sont inchangés.

```
A = Q @ R

Q 的各列标准正交：Q^T Q = I
R 为上三角矩阵

求解 Ax = b：
  QRx = b
  Rx = Q^T b    （只需乘以 Q^T，无需求逆）
  回代求得 x。
```

Résoudre le problème de la plus petite multiplication R R R R R R R R R R R R R R R R R R R R R R R R R R R R R R R R R R R R R R R R R R R R R R R R R R R RRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRR$Q$- Le numéro de la liste:

```
给定 A 的各列 a1, a2, ...：

q1 = a1 / ||a1||

q2 = a2 - (a2 . q1) * q1        （减去在 q1 上的投影）
q2 = q2 / ||q2||                （归一化）

q3 = a3 - (a3 . q1) * q1 - (a3 . q2) * q2
q3 = q3 / ||q3||

R[i][j] = qi . aj    for i <= j
```

Chaque étape est passée avant tout.$q$Pour les directions de la dimension, laissez-moi un nouveau sens.

### Cholesky, décomposition de Cholesky

- Je suis là .$A$Pour la première fois$A = A^T$) et correctement (), toutes les caractéristiques sont en valeur normale)$A = L L^T$, parmi lesquels $L$C'est le seul à avoir été déçu.

```
A = L @ L^T

| 4  2 |   | 2  0 |   | 2  1 |
| 2  5 | = | 1  2 | @ | 0  2 |

L[i][i] = sqrt(A[i][i] - sum(L[i][k]^2 for k < i))
L[i][j] = (A[i][j] - sum(L[i][k]*L[j][k] for k < j)) / L[j][j]    for i > j
```

La vitesse de Cholesky est deux fois supérieure à celle de LU, il suffit de la moitié de l'espace de stockage. Elle ne s'applique qu'à la "régularité", mais ce type de matrice apparaît fréquemment:

- La réaction de la réaction est de se référer à la réaction de la réaction de la réaction de la réaction.
- La matrice nucléaire du processus de haute précision est appelée la matrice d'équation.
- 凸函数在最小值处的海森矩阵 (Hessian) est le terme de la vraie矩阵.
- $A^T A$Il est toujours en train de se faire dire.

Au cours du processus de construction, Cholesky a d'abord décomposé la matrice nucléaire.$K$, une nouvelle demande de règlement$K \alpha = y$, obtenir une valeur moyenne prévue. Cholesky Factor peut également fournir des paramètres de la ligne de ligne:$\log \det(K) = 2 \sum \log(\mathop{\mathrm{diag}}(L))$Il y a une autre.

### 最小二乘:Ax = b 没有精确解时(Les carrés les plus faibles: lorsque Ax = b n'a pas de solution exacte)

Si $A$Pour$m \times n$且 $m > n$(qu'un nombre d'équations est plus grand que l'inconnu), cet équation est superégale, il n'y a pas de solution précise.

```
最小化 ||Ax - b||^2

这是残差的平方和：
  sum((A[i,:] @ x - b[i])^2 for i in range(m))
```

Le plus petit point de satisfaction de la règle:

```math
A^T A x = A^T b
```

推导:展开 $\lVert Ax - b \rVert^2 = (Ax - b)^T (Ax - b) = x^T A^T A x - 2 x^T A^T b + b^T b$Pour moi.$x$求梯度并令其为零:$2 A^T A x - 2 A^T b = 0$Il y a une autre.

```
原始方程组（超定，4 个方程、2 个未知量）：
| 1  1 |         | 3 |
| 1  2 | x     = | 5 |       不存在同时满足全部 4 个方程的精确 x。
| 1  3 |         | 6 |
| 1  4 |         | 8 |

正规方程：
A^T A = | 4  10 |    A^T b = | 22 |
        | 10 30 |            | 63 |

求解：x = [1.5, 1.7]

这就是线性回归。x[0] 是截距，x[1] 是斜率。
```

### 正规方程就是线性回归 (équations normales = régression linéaire)

La relation entre les deux est précise.$X$Chaque ligne de traitement est une échantillon, chaque ligne est une caractéristique.$y$Chaque élément est en train de faire face à un échantillon.$w$满足:

```math
\begin{aligned}
X^T X w &= X^T y \\
w &= (X^T X)^{-1} X^T y
\end{aligned}
```

C'est la solution de la forme fermée.`sklearn.linear_model.LinearRegression.fit()`Ils sont calculés par QR, ou par QR, à travers la décomposition de la valeur unique, SVD.

给矩阵加上正则项 $\lambda I$, on est de retour à Ridge:

```math
\begin{aligned}
(X^T X + \lambda I) w &= X^T y \\
w &= (X^T X + \lambda I)^{-1} X^T y
\end{aligned}
```

La normalisation améliore la conditionnalité de la matrice, rendant plus facile l'inversion pour atteindre une précision plus élevée, tout en réduisant le poids à zéro pour éviter les surcoûts.$\lambda > 0$时,矩阵 $X^T X + \lambda I$Il est donc possible d'utiliser Cholesky pour trouver une solution.

### Il est le même que le premier.

伪逆 $A^+$Pour chaque matrice, il est possible de faire une inversion de la fréquence à la fréquence et à la fréquence étrangère.$A$- Le numéro de la liste:

```math
\begin{aligned}
x &= A^+ b \\[4pt]
\text{where } A^+ &= V \Sigma^+ U^T \quad \text{(computed via SVD)}
\end{aligned}
```

Pour chaque valeur non étrange, on obtient un résultat.$\Sigma^+$ $A = U \Sigma V^T$, $A^+ = V \Sigma^+ U^T$Il y a une autre.

```
A = U Sigma V^T        (SVD)

Sigma = | 5  0 |       Sigma+ = | 1/5  0  0 |
        | 0  2 |                | 0  1/2  0 |
        | 0  0 |

A+ = V Sigma+ U^T
```

伪逆给出最小范数的最小二乘解── Pour différents équations:
- 唯一解:$A^+ b$Je vais vous le dire.
- 无解:$A^+ b$Donnez le plus petit nombre possible de solutions.
- 无穷多解:$A^+ b$- Je vous en donne .$\lVert x \rVert$La dernière solution.

NumPy `np.linalg.lstsq`et `np.linalg.pinv`Dans le même temps, il utilise des SVD.

### 条件数(Nombre de condition)

条件数 量解对输入微小变化的 sensibilité 矩阵$A$Les conditions sont:

```math
\kappa(A) = \lVert A \rVert \cdot \lVert A^{-1} \rVert = \frac{\sigma_{\max}}{\sigma_{\min}}
```

Parmi eux $\sigma_{\max}$et $\sigma_{\min}$La différence entre la plus grande et la plus petite est la plus grande.

```
良态（kappa ~ 1）：                  病态（kappa ~ 10^15）：
b 的微小变化 -->                     b 的微小变化 -->
x 的微小变化                         x 的巨大变化

| 2  0 |   kappa = 2/1 = 2          | 1   1          |   kappa ~ 10^15
| 0  1 |   可以可靠求解             | 1   1+10^(-15) |   解毫无意义
```

经验法则:
- $\kappa < 100$Il est possible de trouver une solution, le résultat est exact.
- $\kappa \approx 10^k$: flotage de la charge$k$- Je suis un homme.
- $\kappa \approx 10^{16}$(pour float64):解無意义, la matrice est en fait déjà proche de la merveilleuse.

Dans l'apprentissage automatique, les caractéristiques sont presque communes lorsqu'elles se développent.$\lambda I$) les conditions de la$\sigma_{\max} / \sigma_{\min}$ amélioration $(\sigma_{\max} + \lambda) / (\sigma_{\min} + \lambda)$Il y a une autre.

### 代方法:共梯度法 (méthodes itératives: gradient conjugué)

Pour un groupe de supergrandes rares écarts de données, le coût du droit direct est trop élevé.

共梯度法(Conjugate Gradient,CG) pour la recherche de solutions $A$Pour le temps$Ax = b$Dans le calcul précis, il a été très bien passé.$n$Next代便能找到精确解;若 $A$Les caractéristiques de la valeur de l'accumulation sont généralement plus rapides.

```
算法概要：
  x0 = 初始猜测（通常为零）
  r0 = b - A x0           （残差）
  p0 = r0                 （搜索方向）

  对 k = 0, 1, 2, ...：
    alpha = (rk . rk) / (pk . A pk)
    x_{k+1} = xk + alpha * pk
    r_{k+1} = rk - alpha * A pk
    beta = (r_{k+1} . r_{k+1}) / (rk . rk)
    p_{k+1} = r_{k+1} + beta * pk
    若 ||r_{k+1}|| < tolerance：停止
```

Les applications de CG comprennent:
- La méthode de Newton-CG est la méthode de Newton-CG.
-                                                                                                                                                                                                                                                               
- La réaction nucléaire est trop grande
- 其他代求解器的预条件处理(Préconditionnement)

La vitesse de réception dépend du nombre de conditions.

### 总览:何时选择哪种方法(La photo complète: quelle méthode quand)

| 方法 | 要求 | 成本 | 使用场景 |
|--------|-------------|------|----------|
| 高斯消元法 | 非奇异方阵 $A$ | $O(n^3)$ | 一次性求解方阵方程组 |
| LU 分解 | 非奇异方阵 $A$ | $O(n^3)$ 分解 + $O(n^2)$ 求解 | 对同一个 $A$ 多次求解 |
| QR 分解 | 任意 $A$（$m \ge n$） | $O(mn^2)$ | 最小二乘，数值稳定 |
| Cholesky | 对称正定 $A$ | $O(n^3/3)$ | 协方差矩阵、高斯过程、岭回归 |
| 正规方程 | 超定（$m > n$） | $O(mn^2 + n^3)$ | 线性回归（$n$ 较小） |
| SVD / 伪逆 | 任意 $A$ | $O(mn^2)$ | 秩亏方程组、最小范数解 |
| 共轭梯度法 | 对称正定且稀疏 $A$ | $O(n \cdot k \cdot \text{nnz})$ | 大型稀疏方程组，$k$ = 迭代次数 |

### Avec le lien avec ML)

Chaque méthode de ce cours se trouve dans l'apprentissage automatique de l'environnement de production:

**线性回归（Linear Regression）。**闭式解通过求解正规方程 $X^T X w = X^T y$Je peux utiliser Cholesky.$n$较小时)、QR(关注数值稳定性时) ou SVD(矩阵可能排亏时)

**岭回归。**À$X^T X$À la suite$\lambda I$◊ Le référencement$(X^T X + \lambda I) w = X^T y$Je peux toujours trouver une solution à Cholesky.$\lambda > 0$时,$X^T X + \lambda I$Pour être vrai.

**高斯过程。**计算预测 moyenne besoin de rechercher une solution $K \alpha = y$, parmi lesquels $K$Pour la réaction nucléaire, la pratique standard est la suivante:$K$ faire Cholesky 分解──对数边际似然然使用到 $\log \det(K) = 2 \sum \log(\mathop{\mathrm{diag}}(L))$Il y a une autre.

**神经网络初始化。**Réinitialisation de l'utilisation de QR pour créer des matrices de poids de chaque norme réelle, empêchant le signal de se resserrer dans le réseau profond.

**预条件处理。**L'utilisation de l'optimisateur à grande échelle n'est pas entièrement Cholesky ou pas entièrement LU en tant que préconditionateur du solliciteur à la même échelle.

**特征工程（Feature Engineering）。** $X^T X$Le nombre de conditions peut refléter la caractéristique de la co-line.$\kappa$Il faut supprimer ou ajouter des règles.

```figure
linear-system-conditioning
```

## 动手实现(Cachez-le)

### 第 1 步:带部分选主元的高斯消元法(Étapes 1: Élimination gaussienne avec pivots partiels)

```python
import numpy as np

def gaussian_elimination(A, b):
    n = len(b)
    Ab = np.hstack([A.astype(float), b.reshape(-1, 1).astype(float)])

    for k in range(n):
        max_row = k + np.argmax(np.abs(Ab[k:, k]))
        Ab[[k, max_row]] = Ab[[max_row, k]]

        if abs(Ab[k, k]) < 1e-12:
            raise ValueError(f"Matrix is singular or nearly singular at pivot {k}")

        for i in range(k + 1, n):
            m = Ab[i, k] / Ab[k, k]
            Ab[i, k:] -= m * Ab[k, k:]

    x = np.zeros(n)
    for i in range(n - 1, -1, -1):
        x[i] = (Ab[i, -1] - Ab[i, i+1:n] @ x[i+1:n]) / Ab[i, i]

    return x
```

### La décomposition de l' LU

```python
def lu_decompose(A):
    n = A.shape[0]
    L = np.eye(n)
    U = A.astype(float).copy()
    P = np.eye(n)

    for k in range(n):
        max_row = k + np.argmax(np.abs(U[k:, k]))
        if max_row != k:
            U[[k, max_row]] = U[[max_row, k]]
            P[[k, max_row]] = P[[max_row, k]]
            if k > 0:
                L[[k, max_row], :k] = L[[max_row, k], :k]

        for i in range(k + 1, n):
            L[i, k] = U[i, k] / U[k, k]
            U[i, k:] -= L[i, k] * U[k, k:]

    return P, L, U

def lu_solve(P, L, U, b):
    n = len(b)
    Pb = P @ b.astype(float)

    y = np.zeros(n)
    for i in range(n):
        y[i] = Pb[i] - L[i, :i] @ y[:i]

    x = np.zeros(n)
    for i in range(n - 1, -1, -1):
        x[i] = (y[i] - U[i, i+1:] @ x[i+1:]) / U[i, i]

    return x
```

### Section 3 步: Cholesky 分解(Étapes 3: Décomposition de Cholesky)

```python
def cholesky(A):
    n = A.shape[0]
    L = np.zeros_like(A, dtype=float)

    for i in range(n):
        for j in range(i + 1):
            s = A[i, j] - L[i, :j] @ L[j, :j]
            if i == j:
                if s <= 0:
                    raise ValueError("Matrix is not positive definite")
                L[i, j] = np.sqrt(s)
            else:
                L[i, j] = s / L[j, j]

    return L
```

### 第 4 步: à travers la règle de la méthode de recherche du minimum de 2 fois la solution (étape 4: les carrés minimaux par les équations normales)

```python
def least_squares_normal(A, b):
    AtA = A.T @ A
    Atb = A.T @ b
    return gaussian_elimination(AtA, Atb)

def ridge_regression(A, b, lam):
    n = A.shape[1]
    AtA = A.T @ A + lam * np.eye(n)
    Atb = A.T @ b
    L = cholesky(AtA)
    y = np.zeros(n)
    for i in range(n):
        y[i] = (Atb[i] - L[i, :i] @ y[:i]) / L[i, i]
    x = np.zeros(n)
    for i in range(n - 1, -1, -1):
        x[i] = (y[i] - L.T[i, i+1:] @ x[i+1:]) / L.T[i, i]
    return x
```

### 第 5 步: condition number (étape 5: numéro de condition)

```python
def condition_number(A):
    U, S, Vt = np.linalg.svd(A)
    return S[0] / S[-1]
```

## 实际应用(Utilisez-le)

Rassembler ces composants, effectuer des retours et des retours en ligne sur des données réelles:

```python
np.random.seed(42)
X_raw = np.random.randn(100, 3)
w_true = np.array([2.0, -1.0, 0.5])
y = X_raw @ w_true + np.random.randn(100) * 0.1

X = np.column_stack([np.ones(100), X_raw])

w_ols = least_squares_normal(X, y)
print(f"OLS weights (ours):    {w_ols}")

w_np = np.linalg.lstsq(X, y, rcond=None)[0]
print(f"OLS weights (numpy):   {w_np}")
print(f"Max difference: {np.max(np.abs(w_ols - w_np)):.2e}")

w_ridge = ridge_regression(X, y, lam=1.0)
print(f"Ridge weights (ours):  {w_ridge}")

from sklearn.linear_model import Ridge
ridge_sk = Ridge(alpha=1.0, fit_intercept=False)
ridge_sk.fit(X, y)
print(f"Ridge weights (sklearn): {ridge_sk.coef_}")
```

## 交付成果(Envoyez-le)

Le programme de formation
- `code/linear_systems.py`, contenant des lois de haute consommation réalisées à partir de zéro ∞ LU 分解、Cholesky 分解、最小二乘法和归
- `code/linear_systems.ts`, la même version portée de typeScript du même fichier. Comme TypeScript n'a pas de NumPy, il est modifié par rapport aux petits requérants de référence réalisés à zéro
- Exposition, validation, équation et régression linéaire de la ligne

## 练习(Les exercices)

1. Utilisez le code de calcul que vous avez réalisé, les logiciels de recherche et de résolution.`np.linalg.solve`, pour résoudre le problème`[[1,2,3],[4,5,6],[7,8,10]] x = [6, 15, 27]`                                                                                                                                                                                                                                                              

2. 生成一个50x5的随机矩阵 X 和目标 y = X @ w_true + noise──分别使用正规方程、QR(通过 `np.linalg.qr`)、SVD(par le biais `np.linalg.svd`) et `np.linalg.lstsq`求解 w──比较四种解,测量 $X^T X$Il est également possible de trouver des solutions à des problèmes de confiance.

3. 让两列几乎相同, construire une approximation étrange de la réaction, par exemple 2 列 = 1 列 + 1e-10 * noise──计算条件数,分别在不使用正则化和使用正则化(加上$0.01 I$) 时求解 $Ax = b$◊ Comparer les solutions et les résidus, expliquer pourquoi la normalisation est efficace

4.  Pour une résolution de 100 x 100 à la même fréquence, il faut une résolution de la fréquence de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de la moyenne de la moyenne de la moyenne de la moyenne de la moyenne de la moyenne de la moyenne de la moyenne de la moyenne de la moyenne de la moyenne de la moyenne de la moyenne de la moyenne de la moyenne de la moyenne de la moyenne de la moyenne de la moyenne de la moyenne de la moyenne de la moyenne de la moyenne de la moyenne de la moyenne de la moyenne de la moyenne de la moyenne de la moyenne de la moyenne de la moyenne de la moyenne de la moyenne de la moyenne de la moyenne de la moyenne de la moyenne de la moyenne de la moyenne de la moyenne de la moyenne de la moyenne de la moyenne de la moyenne de la moyenne de la moyenne de la moyenne de la moyenne de la moyenne de la moyenne de la moyenne de la moyenne de la moyenne de la moyenne de la moyenne de la moyenne de la moyenne de la moyenne de la moyenne de la moyenne de la moyenne de la moyenne de la moyenne de la moyenne de la moyenne de la moyenne de la moyenne de la moyenne de la moyenne de la moyenne de la moyenne de la moyenne.$n$Je suis en train de faire une comparaison.

5. Sur une échelle de 10 ̊50 ̊200 ̊500, mesurez votre recherche Cholesky réalisée avec`np.linalg.solve`Le temps de dessin, le test Cholesky, est de 2 fois plus rapide que LU.

### 提示(Des conseils)

**练习 1。**调用 `gaussian_elimination(A, b)`, puis调用 `lu_decompose(A)`et `lu_solve(P, L, U, b)`, réutiliser`np.linalg.solve(A, b)` utilisation `np.allclose(A @ x, b)`检查每个结果,并用 `np.allclose`Comparer trois réponses:

**练习 2。**Utilisation `least_squares_normal`求解正规方程,并使用三个 NumPy 函数完成其余方法──四个结果都应接近 `w_true` Comparer `condition_number(X.T @ X)`Avec `condition_number(X)`Le premier est le carré du second, donc la perte de l'équation normale est la plus précise.

**练习 3。**预期条件数会超过 $10^{9}$△分別使用 `np.linalg.solve`et `ridge_regression(A, b, 0.01)` recherche de solution, puis comparer leurs solutions `np.linalg.norm(x)`Les différences entre les deux sont très faibles, mais les solutions non normalisées sont généralement très importantes.

**练习 4。**Utilisation `B @ B.T + n * np.eye(n)`Construire une relation avec le droit, et faire en sorte que chaque caractéristique soit juste.`conjugate_gradient`副本循环加入计数器, puis vérifier si le nombre final de déficit est inférieur à 1e-8 且计数至100──

**练习 5。**Pour les trois types de sollicitation utilisant la même`B @ B.T + n * np.eye(n)`矩阵,并用 `time.perf_counter`计时每次求解,取多次运行最佳结果――Cholesky a besoin de calculs de calculs de calculs qui représentent environ la moitié de LU, de sorte que la taille est plus grande et plus évidente――

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 线性方程组（Linear System） | “求 x” | 一组线性方程 $Ax = b$。求 $x$ 就是寻找经过变换 $A$ 后产生输出 $b$ 的输入。 |
| 高斯消元法（Gaussian Elimination） | “行化简” | 使用行运算系统地消去对角线下方的元素，得到可通过回代求解的上三角方程组。$O(n^3)$。 |
| 部分选主元（Partial Pivoting） | “交换行以保持稳定” | 对第 $k$ 列消元前，将该列绝对值最大的元素所在行交换到主元位置，避免除以很小的数。 |
| LU 分解（LU Decomposition） | “分解为三角矩阵” | 写成 $A = LU$，其中 $L$ 为下三角矩阵（存储乘数），$U$ 为上三角矩阵（消元后的矩阵）。将 $O(n^3)$ 的成本分摊到多次求解。 |
| QR 分解（QR Decomposition） | “正交分解” | 写成 $A = QR$，其中 $Q$ 的列标准正交，$R$ 为上三角矩阵。求解最小二乘时比 LU 更稳定。 |
| Cholesky 分解（Cholesky Decomposition） | “矩阵的平方根” | 对于对称正定的 $A$，写成 $A = LL^T$。成本为 LU 的一半，用于协方差矩阵、核矩阵和岭回归。 |
| 最小二乘法（Least Squares） | “无法精确求解时的最佳拟合” | 方程组超定（方程数多于未知量数）时，最小化残差平方和 $\lVert Ax - b \rVert^2$。 |
| 正规方程（Normal Equations） | “微积分捷径” | $A^T A x = A^T b$。令 $\lVert Ax - b \rVert^2$ 的梯度为零，这正是线性回归的闭式解。 |
| 伪逆（Pseudoinverse） | “非方阵的求逆” | 通过 SVD 得到 $A^+ = V \Sigma^+ U^T$。为任意矩阵提供最小范数的最小二乘解，无论方阵或矩形矩阵、奇异与否。 |
| 条件数（Condition Number） | “答案有多可信” | $\kappa = \sigma_{\max} / \sigma_{\min}$。衡量对输入扰动的敏感度，大约损失 $\log_{10}(\kappa)$ 位精度。 |
| 岭回归（Ridge Regression） | “正则化最小二乘” | 求解 $(X^T X + \lambda I) w = X^T y$。加上 $\lambda I$ 改善条件性并使权重向零收缩，防止过拟合。 |
| 共轭梯度法（Conjugate Gradient） | “大矩阵的迭代 Ax=b” | 对称正定方程组的迭代求解器，至多 $n$ 步收敛。适用于因式分解成本过高的大型稀疏方程组。 |
| 超定方程组（Overdetermined System） | “数据比参数多” | $m\text{-by-}n$ 方程组中 $m > n$，不存在精确解。最小二乘法寻找最佳近似，每个回归问题都是这种情况。 |
| 回代法（Back Substitution） | “从下往上求解” | 对上三角方程组，先求解最后一个方程，再向前代入。$O(n^2)$。 |
| 前代法（Forward Substitution） | “从上往下求解” | 对下三角方程组，先求解第一个方程，再向后代入。$O(n^2)$。用于 LU 求解的 L 步骤。 |

## 延伸阅读(Profondir la lecture)

- [MIT 18.06：线性代数（Linear Algebra）](https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/)(Gilbert Strang): le cours de l'équivoque de l'équation et de la répartition de la puissance
- [数值线性代数（Numerical Linear Algebra）](https://people.maths.ox.ac.uk/trefethen/text.html)(Trefethen & Bau): compréhension de la valeur numérique stabilité, condition et cause de défaillance de l'algorithme
- [矩阵计算（Matrix Computations）](https://www.press.jhu.edu/books/title/10678/matrix-computations)(Golub & Van Loan): couvrant tous les types de mathématiques
- [3Blue1Brown：逆矩阵（Inverse Matrices）](https://www.3blue1brown.com/lessons/inverse-matrices): direct vue de la présentation$Ax = b$De la signification
