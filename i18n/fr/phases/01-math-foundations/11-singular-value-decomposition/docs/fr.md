# 奇异值分解(Décomposition de la valeur singulière)

> La décomposition de valeur étrange est un outil de calcul de la ligne. Chaque matrice peut faire SVD, chaque scientifique de données doit le maîtriser.

**Type:** Build
**Languages:** Python, Julia
**Prerequisites:** 阶段 1，第 01 课（线性代数直觉）、第 02 课（向量与矩阵运算）、第 03 课（矩阵变换）
**Time:** ~120 分钟

## Objectifs d'apprentissage)

- 通過代(Iteration de puissance) réaliser une décomposition de valeur unique, SVD), expliquer $U$- Je suis là.$\Sigma$et $V^T$La signification
- application de la coupe SVD image de compression,并 mesure la relation entre la compression par rapport à l'erreur de reconstruction
- 通过 SVD 计算 Moore-Penrose 伪逆(Pseudoinverse),求解超定最小二乘系统
- Pour les analyses de la composante principale, il est nécessaire de mettre en place des analyses de la composante principale, de la composante principale, de la composante principale, de la composante principale, de la composante principale, de la composante principale, de la composante principale, de la composante principale, de la composante principale, de la composante principale, de la composante principale, de la composante principale, de la composante principale, de la composante principale, de la composante principale, de la composante principale, de la composante principale, de la composante principale, de la composante principale, de la composante principale, de la composante principale, de la composante principale, de la composante principale, de la composante principale, de la composante principale, de la composante principale, de la composante principale, de la composante principale, de la composante principale, de la composante principale et de la composante principale.

## 问题(Le problème)

Vous avez un 1000x2000 矩阵── il peut être un tableau de fréquence de l'image, ou peut être un tableau de la taille de l'image. Vous devez compresser, défaire le bruit, trouver une structure cachée, ou l'utiliser pour résoudre le système de double double.

SVD est applicable à une matrice arbitraire, à une forme arbitraire, à une rangée arbitraire, sans conditions supplémentaires. Il décompose la matrice en trois facteurs, révélant comment la matrice agit sur l'espace.

## 概念(Le concept)

### Quel est le rôle géométrique du SVD ?

Quoi qu'il en soit, chaque matrice est en train d'exécuter trois opérations: rotation, resserrement, rotation.

```math
\underset{\substack{m \times n \\ \text{(any)}}}{A} = \underset{\substack{m \times m \\ \text{(rotate)}}}{U} \cdot \underset{\substack{m \times n \\ \text{(scale)}}}{\Sigma} \cdot \underset{\substack{n \times n \\ \text{(rotate)}}}{V^T}
```

给定任意矩阵 $A$,SVD le décompose en:
- $V^T$Dans l'espace$n$维) Volume de rotation
- $\Sigma$沿各轴缩放 (拉伸或压缩)
- $U$Le résultat tournera vers l'espace de sortie$m$维)

```mermaid
graph LR
    A["输入空间（n 维）\n数据点云\n（任意朝向）"] -->|"V^T\n（旋转）"| B["缩放后的空间\n对齐坐标轴\n再由 Sigma 缩放"]
    B -->|"U\n（旋转）"| C["输出空间（m 维）\n旋转至输出\n朝向"]
```

On peut comprendre: donner la matrice à la SVD, ça vous dit:$V^T$旋转, réutiliser $\Sigma$Il est le dernier.$U$La longueur de chaque axe de la balle est la même.

### La décomposition complète)

Pour la forme$m \times n$De la même façon.$A$- Le numéro de la liste:

```math
\begin{aligned}
& A = U \cdot \Sigma \cdot V^T \\[6pt]
& \text{where:} \\
& \quad U \text{ is } m \times m, \text{ orthogonal } (U^T U = I) \\
& \quad \Sigma \text{ is } m \times n, \text{ diagonal (singular values on the diagonal)} \\
& \quad V \text{ is } n \times n, \text{ orthogonal } (V^T V = I) \\[6pt]
& \text{The singular values } \sigma_1 \ge \sigma_2 \ge \cdots \ge \sigma_r > 0 \\
& \text{where } r = \mathop{\mathrm{rank}}(A)
\end{aligned}
```

$U$La ligne est appelée le vecteur unique gauche.$V$La ligne est appelée le vecteur unique droit.$\Sigma$Les éléments de l'angle sont appelés valeurs étranges (Value singular) ⋅ valeurs étranges (Value singular) ⋅ valeurs étranges (Value singular) ⋅ valeurs étranges (Value singular) ⋅ valeurs étranges (Value singular) ⋅ valeurs étranges (Value singular) ⋅ valeurs étranges (Value singular) ⋅ valeurs (Value singular) ⋅ valeurs (Value singular) ⋅ valeurs (Value singular) ⋅ valeurs (Value singular) ⋅ valeurs (Value singular) ⋅ valeurs (Value singular) ⋅ valeurs (Value singular) ⋅ valeurs (Value singular) ⋅ vale (Value singular) ⋅ vale (Value singular) ⋅ vale (Value singular) ⋅ vale (Value singular) ⋅ vale (Value singular) ⋅ vale (Value singular) ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅    

### Left strange向量、奇异值与右 strange向量 ((à gauche vecteurs singuliers, valeurs singulières, à droite vecteurs singuliers)

Chaque composante du SVD a une signification géométrique claire.

**右奇异向量（$V$ 的列）：**构成输入空间$\mathbb{R}^n$Les directions d'entrée sont les mêmes que celles de l'espace de sortie.

**奇异值（$\Sigma$ 的对角线）：**它们是缩小因子──第1个奇异值告诉你,矩阵沿第1个右奇异向量方向将向量拉伸多少──奇异值为零, signifie que la矩阵将该方向完全压──

**左奇异向量（$U$ 的列）：**构成输出空间$\mathbb{R}^m$Le niveau de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de la échelle de la échelle

¦ Les relations entre elles:

```
A * v_i = sigma_i * u_i

矩阵 A 将第 i 个右奇异向量 v_i
按 sigma_i 缩放，并映射到第 i 个左奇异向量 u_i 的方向。
```

Cela vous permet de comprendre le rôle de chaque matrice.

### 外积形式(Forme de produit extérieur)

SVD peut être écrit en règle 1 de la règle:

```
A = sigma_1 * u_1 * v_1^T + sigma_2 * u_2 * v_2^T + ... + sigma_r * u_r * v_r^T

每一项 sigma_i * u_i * v_i^T 都是秩为 1 的矩阵（外积）。
完整矩阵是 r 个这样的矩阵之和，其中 r 为秩。
```

Cette forme est la base de l'approximation de bas rang. Chaque élément augmente une structure: la première capture le modèle le plus important, la seconde capture le modèle le plus important, en ce genre de suggestion.

```math
\begin{aligned}
\text{Rank-1 approx:} \quad & A_1 = \sigma_1 u_1 v_1^T \\
& \text{(captures the dominant pattern)} \\[6pt]
\text{Rank-2 approx:} \quad & A_2 = \sigma_1 u_1 v_1^T + \sigma_2 u_2 v_2^T \\
& \text{(captures the two most important patterns)} \\[6pt]
\text{Rank-}k\text{ approx:} \quad & A_k = \text{sum of top } k \text{ terms} \\
& \text{(optimal by the Eckart-Young theorem)}
\end{aligned}
```

### Avec les caractéristiques de la relation de la composition propre)

Le SVD est profondément lié aux caractéristiques de la décomposition.$A$De la valeur et de la valeur étranges, directement provenant de$A^T A$et $A A^T$La valeur et la valeur des caractéristiques

```
A^T A = V * Sigma^T * U^T * U * Sigma * V^T
      = V * Sigma^T * Sigma * V^T
      = V * D * V^T

其中 D = Sigma^T * Sigma 是对角矩阵，对角元素为 sigma_i^2。

因此：
- 右奇异向量（V）是 A^T A 的特征向量
- 奇异值的平方（sigma_i^2）是 A^T A 的特征值

类似地：
A A^T = U * Sigma * V^T * V * Sigma^T * U^T
      = U * Sigma * Sigma^T * U^T

因此：
- 左奇异向量（U）是 A A^T 的特征向量
- A A^T 的特征值也是 sigma_i^2
```

Ceci est une explication de contact:
1. 奇异值始终为非负实数 (elles sont la racine carrée de la valeur de la caractéristique de la matrice de la position) 
2. Ça peut passer.$A^T A$Les caractéristiques de décomposition calculent SVD, mais cela rendra les conditions de nombre carré, la perte de valeur numérique de précision.
3. - Je suis là .$A$Pour le terme de demi-faction, la SVD et la caractéristique de la décomposition sont la même chose.

### 截断 SVD:低秩近似(SVD tronqué: approximation de rang inférieur)

Eckart-Young-Mirsky a décidé de ne pas le faire.$k$                                                                                                                                                                                                                                                              $A$Le meilleur$\text{rank-}k$Rapport sur la situation actuelle:

```math
\begin{aligned}
& A_k = U_k \cdot \Sigma_k \cdot V_k^T \\[6pt]
& \text{where:} \\
& \quad U_k \text{ is } m \times k \quad \text{(first } k \text{ columns of } U\text{)} \\
& \quad \Sigma_k \text{ is } k \times k \quad \text{(top-left } k \times k \text{ block of } \Sigma\text{)} \\
& \quad V_k \text{ is } n \times k \quad \text{(first } k \text{ columns of } V\text{)} \\[6pt]
& \text{Approximation error} = \sigma_{k+1} \quad \text{(in spectral norm)} \\
& \text{Approximation error} = \sqrt{\sigma_{k+1}^2 + \cdots + \sigma_r^2} \quad \text{(in Frobenius norm)}
\end{aligned}
```

Ce n'est pas seulement une approche fausse, mais une meilleure approche.$k$Il n'y a pas d'autre.$\text{rank-}k$- Je suis plus proche de lui.$A$Il y a une autre.

| 分量 | 相对大小 | 秩 3 近似中保留？ |
|-----------|-------------------|------------------------|
| $\sigma_1$ | 最大 | 是 |
| $\sigma_2$ | 大 | 是 |
| $\sigma_3$ | 中等偏大 | 是 |
| $\sigma_4$ | 中等 | 否（误差） |
| $\sigma_5$ | 中等偏小 | 否（误差） |
| $\sigma_6$ | 小 | 否（误差） |
| $\sigma_7$ | 很小 | 否（误差） |
| $\sigma_8$ | 极小 | 否（误差） |

Je suis en train de vous dire:$A_3$捕捉三个最大的奇异值──误差 = 剩余值($\sigma_4$À la$\sigma_8$)。

Si les valeurs étranges diminuent rapidement, plus petit.$k$On peut saisir la majeure partie de la matrice. Si la détérioration est lente, la matrice n'a pas de structure de faible rang.

### Utilisation de l'image avec le SVD

L'image de gris est une matrice de force de la image. L'image contient 480.000 valeurs numériques.

```
原始图像：800 x 600 = 480,000 个数值

秩为 k 的 SVD：
  U_k:      800 x k 个数值
  Sigma_k:  k 个数值
  V_k:      600 x k 个数值
  总计：    k * (800 + 600 + 1) = k * 1401 个数值

  k=10:   14,010 个数值（原始的 2.9%）
  k=50:   70,050 个数值（原始的 14.6%）
  k=100: 140,100 个数值（原始的 29.2%）

  k 越小，压缩效果越好，
  但视觉质量会下降。
```

La clé est que les anomalies de l'image naturelle diminuent généralement rapidement. Les premières anomalies capturent l'ensemble de la structure, la forme et le degré de progression, les détails et le bruit de la retouche.

### SVD utilisée pour le système de recommandation)

Netflix Prize 让这种方法广为人知──你有一个用户电影评分矩阵, dont la plupart des articles sont manquants──

```
             电影1   电影2   电影3   电影4   电影5
  用户1      [  5      ?       3       ?       1  ]
  用户2      [  ?      4       ?       2       ?  ]
  用户3      [  3      ?       5       ?       ?  ]
  用户4      [  ?      ?       ?       4       3  ]

  ? = 未知评分
```

Le facteur latent, tel que les films et les films, les nouveaux et les vieux films, la réflexion et les sentiments, peut expliquer la majorité des préférences.

Pour le REM de la REM de remplissage, il est décomposé en:
- $U$: potentiel 因子空间中的用户画像
- $\Sigma$: importance de chaque facteur potentiel
- $V^T$: potentiel de l'espace

Les utilisateurs ont obtenu des notes de prévision pour les films, qui sont les images utilisateur et les images de films.

实践中会使用Simon Funk's increment SVD或交替最小二乘 (Alternating Minimum Squares,ALS)等能直接处理缺失数据的变体──但核心思想相同:通过SVD 分解潜在因子──

### SVD en PNL: analyse sémantique latente)

L'analyse sémantique latente, LSA, également appelée indice sémantique latente, LSI, sera utilisé dans les termes de la SVD.

```
             文档1  文档2  文档3  文档4
  "cat"      [  3      0      1      0  ]
  "dog"      [  2      0      0      1  ]
  "fish"     [  0      4      1      0  ]
  "pet"      [  1      1      1      1  ]
  "ocean"    [  0      3      0      0  ]

进行秩 k=2 的 SVD 后：

  每篇文档成为二维“概念空间”中的一个点。
  每个词项成为同一二维空间中的一个点。
  主题相似的文档聚在一起。
  含义相似的词项聚在一起。

  "cat" 与 "dog" 最终相邻（陆生宠物）。
  "fish" 与 "ocean" 最终相邻（水相关概念）。
  文档1 和文档3 若主题相似，就会聚在一起。
```

LSA est l'une des méthodes les plus réussies de la capture du langage similaire dans le texte original. Elle est donc efficace, car les langages similaires apparaissent souvent dans les documents similaires, de sorte que les SVD les classent dans la même dimension.

### SVD pour réduire le bruit)

Les signaux contenant des données sonores sont concentrés sur les plus grandes variations, le bruit est réparti entre toutes les variations.

**纯净信号的奇异值：**

| 分量 | 大小 | 类型 |
|-----------|-----------|------|
| $\sigma_1$ | 很大 | 信号 |
| $\sigma_2$ | 大 | 信号 |
| $\sigma_3$ | 中等 | 信号 |
| $\sigma_4$ | 接近零 | 可忽略 |
| $\sigma_5$ | 接近零 | 可忽略 |

**含噪信号的奇异值（噪声影响所有分量）：**

| 分量 | 大小 | 类型 |
|-----------|-----------|------|
| $\sigma_1$ | 很大 | 信号 |
| $\sigma_2$ | 大 | 信号 |
| $\sigma_3$ | 中等 | 信号 |
| $\sigma_4$ | 小 | 噪声 |
| $\sigma_5$ | 小 | 噪声 |
| $\sigma_6$ | 小 | 噪声 |
| $\sigma_7$ | 小 | 噪声 |

```mermaid
graph TD
    A["所有奇异值"] --> B{"是否存在明显间隙？"}
    B -->|"间隙上方"| C["信号：保留这些（前 k 个）"]
    B -->|"间隙下方"| D["噪声：丢弃这些"]
    C --> E["用 A_k 重建，得到去噪版本"]
```

Cette méthode est utilisée pour le traitement des signaux, la mesure scientifique et le nettoyage des données. Si la matrice est perturbée par un bruit additionnel, la coupure de SVD est une méthode théorique de séparation des signaux du bruit.

### 通过 SVD 计算伪逆 (à travers le pseudo-inverse)

Moore-Penrose 伪逆 $A^+$Pour les références de la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à la réaction à

```
如果 A = U * Sigma * V^T，则：

A+ = V * Sigma+ * U^T

其中 Sigma+ 通过以下步骤构造：
  1. 转置 Sigma（交换行列）
  2. 将每个非零对角元素 sigma_i 替换为 1/sigma_i
  3. 零保持为零

对于 A (m x n)：     A+ 为 (n x m)
对于 Sigma (m x n)： Sigma+ 为 (n x m)
```

伪逆可求解最小二乘 (Minimum Squares) 问题──如果$Ax = b$Il n'y a pas de détail.$x = A^+ b$C'est le plus petit de tous les deux.$\lVert Ax - b \rVert$)。

```
超定系统（方程数多于未知数）：

  [1  1]         [3]
  [2  1] x   =   [5]       不存在精确解。
  [3  1]         [6]

  x_ls = A+ b = V * Sigma+ * U^T * b

  得到使残差平方和最小的 x。
  结果与正规方程 (A^T A)^(-1) A^T b 相同，
  但数值上更稳定。
```

### Numéro de valeur de stabilité

计算 $A^T A$Les caractéristiques décomposées rendent la valeur de la pièce unique.$A^T A$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $\sigma_i^2$Il est possible de calculer les différences de valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur.

```
示例：
  A 的奇异值为 [1000, 1, 0.001]
  A 的条件数：1000 / 0.001 = 10^6

  A^T A 的特征值为 [10^6, 1, 10^{-6}]
  A^T A 的条件数：10^6 / 10^{-6} = 10^{12}

  直接计算 SVD：面对的条件数为 10^6
  通过 A^T A 计算：面对的条件数为 10^{12}
                    （额外损失 6 位精度）
```

现代 SVD 算法 Golub-Kahan 双对角化) directement traitement $A$, de la construction$A^T A$                                                                                                                                                                                                                                                              `np.linalg.svd(A)`, au lieu de `np.linalg.eig(A.T @ A)`Il y a une autre.

### Contact avec PCA (connexion à PCA)

La PCA est la SVD pour les données centralisées. Ce n'est pas une comparaison, mais une calculation entièrement similaire.

```
给定已中心化（减去均值）的数据矩阵 X (n_samples x n_features)：

协方差矩阵：C = (1/(n-1)) * X^T X

PCA 寻找 C 的特征向量。但：

  X = U * Sigma * V^T    （X 的 SVD）

  X^T X = V * Sigma^2 * V^T

  C = (1/(n-1)) * V * Sigma^2 * V^T

因此主成分恰好就是右奇异向量 V。
每个主成分的解释方差为 sigma_i^2 / (n-1)。

sklearn 使用 SVD 实现 PCA，而不是特征分解。
这样更快，数值上也更稳定。
```

Cela signifie que la 10e classe de la formation est basée sur le SVD.

```figure
svd-rank-reconstruction
```

## 动手实现(Cachez-le)

### 第 1 步:用代从零实现 SVD(Étapes 1: SVD à partir de zéro en utilisant l'itération de puissance)

Je pense que c' est ça.$A^T A$(ou $A A^T$) à l'aide de l'option 代求最大奇异值及其向量── puis de la矩阵中消消这个分量,再重复求下一个奇异值──

```python
import numpy as np

def power_iteration(M, num_iters=100):
    n = M.shape[1]
    v = np.random.randn(n)
    v = v / np.linalg.norm(v)

    for _ in range(num_iters):
        Mv = M @ v
        v = Mv / np.linalg.norm(Mv)

    eigenvalue = v @ M @ v
    return eigenvalue, v

def svd_from_scratch(A, k=None):
    m, n = A.shape
    if k is None:
        k = min(m, n)

    sigmas = []
    us = []
    vs = []

    A_residual = A.copy().astype(float)

    for _ in range(k):
        AtA = A_residual.T @ A_residual
        eigenvalue, v = power_iteration(AtA, num_iters=200)

        if eigenvalue < 1e-10:
            break

        sigma = np.sqrt(eigenvalue)
        u = A_residual @ v / sigma

        sigmas.append(sigma)
        us.append(u)
        vs.append(v)

        A_residual = A_residual - sigma * np.outer(u, v)

    U = np.column_stack(us) if us else np.empty((m, 0))
    S = np.array(sigmas)
    V = np.column_stack(vs) if vs else np.empty((n, 0))

    return U, S, V
```

### 第 2 步:测试并与 NumPy比较(Étapes 2: Testez et comparez avec NumPy)

```python
np.random.seed(42)
A = np.random.randn(5, 4)

U_ours, S_ours, V_ours = svd_from_scratch(A)
U_np, S_np, Vt_np = np.linalg.svd(A, full_matrices=False)

print("Our singular values:", np.round(S_ours, 4))
print("NumPy singular values:", np.round(S_np, 4))

A_reconstructed = U_ours @ np.diag(S_ours) @ V_ours.T
print(f"Reconstruction error: {np.linalg.norm(A - A_reconstructed):.8f}")
```

### 第 3 步: image comprimée démonstration

```python
def compress_image_svd(image_matrix, k):
    U, S, Vt = np.linalg.svd(image_matrix, full_matrices=False)
    compressed = U[:, :k] @ np.diag(S[:k]) @ Vt[:k, :]
    return compressed

image = np.random.seed(42)
rows, cols = 200, 300
image = np.random.randn(rows, cols)

for k in [1, 5, 10, 20, 50]:
    compressed = compress_image_svd(image, k)
    error = np.linalg.norm(image - compressed) / np.linalg.norm(image)
    original_size = rows * cols
    compressed_size = k * (rows + cols + 1)
    ratio = compressed_size / original_size
    print(f"k={k:>3d}  error={error:.4f}  storage={ratio:.1%}")
```

### 第 4 步:去噪音(Étapes 4: Réduction du bruit)

```python
np.random.seed(42)
clean = np.outer(np.sin(np.linspace(0, 4*np.pi, 100)),
                 np.cos(np.linspace(0, 2*np.pi, 80)))
noise = 0.3 * np.random.randn(100, 80)
noisy = clean + noise

U, S, Vt = np.linalg.svd(noisy, full_matrices=False)
denoised = U[:, :5] @ np.diag(S[:5]) @ Vt[:5, :]

print(f"Noisy error:    {np.linalg.norm(noisy - clean):.4f}")
print(f"Denoised error: {np.linalg.norm(denoised - clean):.4f}")
print(f"Improvement:    {(1 - np.linalg.norm(denoised - clean) / np.linalg.norm(noisy - clean)):.1%}")
```

### 第 5 步: pseudo逆 (étape 5: pseudoinverse)

```python
A = np.array([[1, 1], [2, 1], [3, 1]], dtype=float)
b = np.array([3, 5, 6], dtype=float)

U, S, Vt = np.linalg.svd(A, full_matrices=False)
S_inv = np.diag(1.0 / S)
A_pinv = Vt.T @ S_inv @ U.T

x_svd = A_pinv @ b
x_lstsq = np.linalg.lstsq(A, b, rcond=None)[0]
x_pinv = np.linalg.pinv(A) @ b

print(f"SVD pseudoinverse solution:  {x_svd}")
print(f"np.linalg.lstsq solution:   {x_lstsq}")
print(f"np.linalg.pinv solution:    {x_pinv}")
```

## 实际应用(Utilisez-le)

完整可运行演示 Location `code/svd.py` L'utilisation de la technologie de compression d'image  système de recommandation  analyse et dépistage du bruit

```bash
python svd.py
```

`code/svd.jl`中的Julia 版本使用Julia 原生 `svd()`函数和 `LinearAlgebra`包演示相同概念──

```bash
julia svd.jl
```

## 交付成果(Envoyez-le)

Le livre de la vie
- `outputs/skill-svd.md`- aider à déterminer les compétences de SVD dans les projets réels

## 练习(Les exercices)

1. Il n'est pas possible de réaliser une SVD complète à partir de zéro.$A^T A$Faites des caractéristiques, vous obtenez.$V$Avec une valeur différente, recalcul$U = A V \Sigma^{-1}$与代版本及 NumPy比较数值精度

2. L'image est en réalité grise. Elle est compressée à partir de 1 5 10 25 50 100 et est compressée à partir de 1 5 10 25 50 50 100 et est compressée à partir de 1 5 10 10 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50 50

3. 构建一个微型推系统――创建一个部分条目已知的 10x8 用户电影评分矩阵,使用行平均值填补缺失条目――计算 SVD,重建排 3 近似――使用重建矩阵预测缺失评分,并验证预测是否合理――

4. Créer une matrice de mots 100x50 avec 3 thèmes synthétiques, chaque thème ayant 5 mots associés.

5. 生成一个纯净低排矩阵(排 3,大小 50x40),加入不同强度的高斯噪音($\sigma$= 0,1, 0,5, 1,0, 2,0) ⋅ pour chaque niveau de bruit,$k$De 1 à 40, mesurer les erreurs de reconstruction par rapport à la pure matrice, trouver le meilleur résultat.$k$ avec la variation du niveau de bruit

### 提示(Des conseils)

**练习 1。**计算 $A^T A$, utiliser `np.linalg.eigh` recherche sa valeur et son effet de la valeur,并按降序排序──奇异值就是特征值的平方根;检查 $U \Sigma V^T$Si oui , on peut la reconstruire .$A$,并与 `svd_from_scratch`et `np.linalg.svd`Comparé à l'erreur.

**练习 2。**Pour chaque rangement`truncated_svd`, utiliser `reconstruct`Réalisation de l'image,并用 `compression_ratio(m, n, k)`計算存儲大小── Avec la croissance du rang, les écarts relatifs doivent diminuer, le premier ne plus avoir de blocage évident.

**练习 3。**标记缺失单元格, utiliser la valeur moyenne de remplissage, puis utiliser `truncated_svd`et `reconstruct`重建秩 3 近似── Suivant les résultats de l'évaluation: la statistique dépasse la portée de l'évaluation du nombre de prévisions, et imprime le plus grand nombre de variations connues dans le même élément.

**练习 4。**Pour chaque sujet, on répartit un ensemble de 5 mots, on leur donne un grand nombre dans le dossier de ce sujet, puis on ajoute un petit bruit.

**练习 5。**Construire une matrice pure en 50x3 avec la multiplicité de la matrice 3x40, puis pour chaque matrice.$\sigma$加入噪声──对每个 $k$, le directeur$k$Résultat de reconstruction par rapport à la pure et nette matrice; faible bruit$k$应接近3,高噪时则应更小──

## 关键术语(Conditions clés)

| 术语 | 通俗说法 | 实际含义 |
|------|----------------|----------------------|
| 奇异值分解（SVD） | “分解任意矩阵” | 将 $A$ 分解为 $U \Sigma V^T$，其中 $U$、$V$ 正交，$\Sigma$ 为非负对角矩阵。适用于任意形状的矩阵。 |
| 奇异值（Singular Value） | “这个分量有多重要” | $\Sigma$ 的第 $i$ 个对角元素，衡量矩阵沿第 i 个主方向拉伸多少。始终非负，按降序排列。 |
| 左奇异向量（Left Singular Vector） | “输出方向” | $U$ 的一列，即第 $i$ 个右奇异向量按 $\sigma_i$ 缩放后映射到的输出方向。 |
| 右奇异向量（Right Singular Vector） | “输入方向” | $V$ 的一列，即矩阵按 $\sigma_i$ 缩放后映射到第 $i$ 个左奇异向量的输入方向。 |
| 截断 SVD（Truncated SVD） | “低秩近似” | 只保留前 $k$ 个奇异值及向量，产生可以证明的原矩阵最佳 $\text{rank-}k$ 近似（Eckart-Young 定理）。 |
| 秩（Rank） | “真实维度” | 非零奇异值的数量，表示矩阵实际使用多少个独立方向。 |
| 伪逆（Pseudoinverse） | “广义逆” | $V \Sigma^+ U^T$。将非零奇异值取倒数，零保持不变。求解非方阵或奇异矩阵的最小二乘问题。 |
| 条件数（Condition Number） | “对误差有多敏感” | $\sigma_{\max} / \sigma_{\min}$。条件数大意味着微小输入变化会导致大幅输出变化，SVD 直接揭示这一点。 |
| 潜在因子（Latent Factor） | “隐藏变量” | SVD 发现的低秩空间中的一个维度。在推荐中可能对应类型偏好，在 NLP 中可能对应主题。 |
| 弗罗贝尼乌斯范数（Frobenius Norm） | “矩阵整体大小” | 所有元素平方和的平方根，也等于奇异值平方和的平方根，用于衡量近似误差。 |
| Eckart-Young 定理（Eckart-Young Theorem） | “SVD 给出最佳压缩” | 对任意目标秩 $k$，截断 SVD 在所有可能的 $\text{rank-}k$ 矩阵中使近似误差最小。 |
| 幂迭代（Power Iteration） | “寻找最大特征向量” | 反复将随机向量乘以矩阵并归一化，收敛到最大特征值对应的特征向量，是许多 SVD 算法的基础。 |

## 延伸阅读(Profondir la lecture)

- [Gilbert Strang：《线性代数及其应用》第 7 章](https://math.mit.edu/~gs/linearalgebra/)- 系统讲解 SVD  et ses applications
- [3Blue1Brown：SVD 究竟是什么？](https://www.youtube.com/watch?v=vSczTbgc8Rc)- La réaction de la SVD
- [我们推荐奇异值分解](https://www.ams.org/publicoutreach/feature-column/fcarc-svd)- 美国数学学会 (AMSA) fournit une description facile à comprendre
- [Netflix Prize 与矩阵分解](https://sifter.org/~simon/journal/20061211.html)- Simon Funk  sur le SVD  recommander des algorithmes
- [潜在语义分析](https://en.wikipedia.org/wiki/Latent_semantic_analysis)- SVD d'abord appliqué dans la PNL
- [Trefethen 与 Bau 的《数值线性代数》](https://people.maths.ox.ac.uk/trefethen/text.html)- Comprendre les algorithmes de SVD et leur nature numérique
