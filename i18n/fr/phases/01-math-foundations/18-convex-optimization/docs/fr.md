# 凸优化(Optimisation convexe)

> Il n'y a qu'un seul problème, mais il y en a des millions.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 第 1 阶段，第 04 课（机器学习微积分，Calculus for ML）、第 08 课（优化，Optimization）
**Time:** ~90 分钟

## Objectifs d'apprentissage)

- Utilisation définition、二阶导数及海森矩阵判定根据检验函数是否为凸函数
- Réaliser la loi de Newton, et comparer sa seconde vitesse de réception à la diminution du gradient
- Utilisation de la capacité de résoudre des problèmes de résistance
- Expliquer pourquoi la perte de réseau neural est pas importante, et pourquoi la SGD peut encore trouver une meilleure solution

## 问题背景 (le problème)

Le niveau de décalage est un niveau de décalage de la surface de l'air. Il est possible de décalager le niveau de décalage de la surface de l'air.

Mais de nombreux problèmes de machine learning (ML) sont connus, comme le regression linéaire, le regression logique, le regression de l'ensemble de la structure. Pour les fonctions de vecteur de support, les calculs de sélection et de contraction sont les plus faibles.

Il explique pourquoi l'apprentissage automatique est toujours valable: il est possible de considérer la normalisation comme un lien, la parité dans la SVM, ainsi que les diverses qualités positives de l'apprentissage profond.

## 核心概念 (Le concept)

### 凸集(convexes)

Si vous êtes ensemble$S$Le niveau entre les deux points est également parfaitement situé.$S$Je suis en train de faire ça.$S$Pour le mettre en valeur.

| 凸集 | 非凸集 |
|---|---|
| **矩形**：内部任意两点的连线都留在内部 | **星形/月牙形**：内部两点之间的连线可能穿出集合 |
| **三角形**：所有内部点也满足同样性质 | **甜甜圈形/圆环**：孔洞使一些线段离开集合 |
| 任意两点间的线段都在集合内 | 某些点对之间的线段会离开集合 |

форма化检验: pour $S$      $x, y$et à volonté $t \in [0, 1]$Je suis là .$tx + (1-t)y$Il appartient aussi à $S$Il y a une autre.

凸集 exemple:
- Tout le monde.$\mathbb{R}^n$
- 球(圆盘、球体、超球体)
- La moitié de l'espace:$\lbrace x : a^T x \le b \rbrace$
- 任意多个凸集的交交集

Exemple non conjugué:
- 甜甜圈形 (s)
- 两个不相交交的并集
- Toutes les pièges ou tous les trous

### 凸函数(fonctions convexes)

 若函数 $f$Le domaine de définition est un ensemble de points, et pour le domaine de définition, il y a deux points.$x, y$et à volonté $t \in [0, 1]$, pour satisfaire:

```math
f(tx + (1-t)y) \le t f(x) + (1-t) f(y)
```

几何意义: les lignes de deux points sur l'image de fonction sont situées au-dessus de l'image ou sont reliées à l'image.

| 性质 | 凸函数 | 非凸函数 |
|---|---|---|
| **线段检验** | 图像上任意两点间的连线都在曲线**上方或与之重合** | 图像上某些点之间的连线会落到曲线**下方** |
| **形状** | 单个向上弯曲的碗形/谷地 | 多个峰谷，曲率正负混合 |
| **局部最小值** | 每个局部最小值都是全局最小值 | 可能存在高度不同的多个局部最小值 |

常见凸函数:
- $f(x) = x^2$(Payeur de choses)
- $f(x) = \lvert x \rvert$(Value absolue)
- $f(x) = e^x$(index de la fonction)
- $f(x) = \max(0, x)$(modification de l'unité linéaire, réctification de l'unité linéaire, réLU, bien que partie de l'unité linéaire)
- $f(x) = -\log(x)$- Je suis désolé .$x > 0$( négatif)
- 任意线性函数 $f(x) = a^T x + b$(à la fois conique et conique)

### 凸性检验 (teste de convexité)

Voici trois types d'examen pratiques, du plus simple au plus strict:

**检验 1：二阶导数检验（一维）。**Si pour tout$x$Il y a des villes .$f''(x) \ge 0$, $f$Pour une fonction de coupe.

- $f(x) = x^2$- Le numéro de la liste:$f''(x) = 2 \ge 0$Je suis désolé.
- $f(x) = x^3$- Le numéro de la liste:$f''(x) = 6x$, dans le$x < 0$时为负,非凸──
- $f(x) = e^x$- Le numéro de la liste:$f''(x) = e^x > 0$Je suis désolé.

**检验 2：海森矩阵检验（多变量）。**Si pour tout$x$,海森矩阵 (Matrice hessienne)$H(x)$C'est une chose à moitié certaine.$f$Pour une fonction de cote, la matrice de la mer est une matrice composée de deux parties.

**检验 3：定义检验。**直接检查不等式 $f(tx + (1-t)y) \le t f(x) + (1-t) f(y)$◊ Appliqué à des fonctions de calcul difficiles à calculer

### Pourquoi la convexité est importante)

Le concept central de l'optimisation:

**对于凸函数，每个局部最小值都是全局最小值。**

Cela signifie que la diminution de la gradience ne sera pas coincée dans la valeur minimale locale de la mauvaise. Elle peut atteindre chaque valeur minimale avec la même valeur de perte. Pour la fonction de glissement de la valeur minimale existante, l'adoption d'une gradience de la diminution de la longueur d'un pas approprié garantit la réception à la valeur optimale.

```mermaid
graph LR
    subgraph "凸：一个答案"
        direction TB
        C1["损失曲面没有虚假谷底"] --> C2["采用合适步长的梯度下降收敛到全局最小值"]
    end
    subgraph "非凸：许多陷阱"
        direction TB
        N1["损失曲面有多个峰谷"] --> N2["梯度下降可能困在局部最小值"]
        N2 --> N3["可能错过全局最小值"]
    end
```

Je suis en train de le faire.
- Pas besoin de refaire
- Ne nécessite pas de régulation complexe du taux d'apprentissage
- La vitesse dépend de la nature de la fonction
- 解是唯一, à l'exclusion de la zone plate

### 机器学习中的凸与非凸(Convexe contre non convexe en ML)

| 问题 | 是否凸？ | 原因 |
|---------|---------|-----|
| 线性回归（均方误差，Mean Squared Error，MSE） | 是 | 损失是权重的二次函数 |
| 逻辑回归 | 是 | 对数损失关于权重是凸的 |
| SVM（合页损失，Hinge Loss） | 是 | 线性函数的最大值 |
| LASSO（L1 回归） | 是 | 凸函数之和仍然凸 |
| 岭回归（L2） | 是 | 二次函数 + 二次函数 = 凸 |
| 神经网络（任意损失） | 否 | 非线性激活产生非凸地形 |
| k 均值聚类（k-means Clustering） | 否 | 存在离散分配步骤 |
| 矩阵分解（Matrix Factorization） | 否 | 存在未知量的乘积 |

Utilisation de la couche de perte de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche.

### La matrice hessienne)

函数 $f: \mathbb{R}^n \to \mathbb{R}$Le monde de la mer$H$est composé de deux niveaux de direction.$n \times n$Je suis en train de vous dire:

```math
H_{ij} = \frac{\partial^2 f}{\partial x_i \, \partial x_j}
```

Pour le$f(x, y) = x^2 + 3xy + y^2$- Le numéro de la liste:

```math
\begin{gathered}
\begin{aligned}
\frac{\partial f}{\partial x} &= 2x + 3y & \frac{\partial^2 f}{\partial x^2} &= 2 & \frac{\partial^2 f}{\partial x \, \partial y} &= 3 \\
\frac{\partial f}{\partial y} &= 3x + 2y & \frac{\partial^2 f}{\partial y \, \partial x} &= 3 & \frac{\partial^2 f}{\partial y^2} &= 2
\end{aligned} \\[8pt]
H = \begin{bmatrix} 2 & 3 \\ 3 & 2 \end{bmatrix}
\end{gathered}
```

La réaction de la société à la réaction de la société à la réaction de la société à la réaction de la société à la réaction de la société à la réaction de la société à la réaction de la société à la réaction de la société à la réaction de la société à la réaction de la société à la réaction de la société à la réaction de la société à la réaction de la société à la réaction de la société à la réaction de la société à la réaction de la réaction de la société à la réaction de la société à la réaction de la réaction de la société à la réaction de la réaction de la société à la réaction de la réaction de la société à la réaction de la réaction de la société à la réaction de la réaction de la société à la réaction de la réaction de la société à la réaction de la réaction de la société à la réaction de la réaction de la société à la réaction de la réaction de la société à la réaction de la société à la réaction de la réaction de la société à la réaction de la société à la réaction de la réaction de la société à la réaction de la société à la réaction de la société à la réaction de la société à la réaction de la société à la réaction de la société à la réaction de la société à la société à la réaction de la société à la société à la réaction de la société à la société à la société à la société à la société à la réaction de la société à la société à la société à la société de la société à la société à la société à la société à la société à la société à la société à la société à la société à la société à la société à la société à la société à la société à la société à la société à la société à la société à la société à la société à la société à la société à la société à la société à la société à la société à la société à la société à la société à la société à la société à la société à la société à la société à la société à la société à la société à la société à la société à la société à la société à la société à la société à la société à la société à la société à la société à la société à la société à la société à la société à la société à la société à la société à
- La fonction est en chaque direction, en haut, en bas.
- La valeur totale de la position est négative: dans chaque direction, la valeur maximale de la position est négative.
- 符号混合:点(Saddle Point), certaines directions à l'envers, d'autres directions à l'envers
- Caractéristiques de la valeur pour zéro:

Pour satisfaire la qualité, la ligne de bord doit être en position semi-régulière.$\ge 0$), et non seulement en quelque chose.

### La méthode de Newton

梯度下降使用一阶信息,即梯度; Newton's Law) utilise la méthode de Newton pour utiliser une seconde phase de la fonction.

```math
\begin{aligned}
\text{Update rule:} \quad & x_{\text{new}} = x - H^{-1} \cdot \text{gradient} \\
\text{Compare to gradient descent:} \quad & x_{\text{new}} = x - \text{lr} \cdot \text{gradient}
\end{aligned}
```

Le Newton utilise le taux d'apprentissage inverse de la matrice de la mer, selon le taux de courbure local, pour ajuster automatiquement le rythme et la direction.

```mermaid
graph TD
    subgraph "梯度下降"
        GD1["起点"] --> GD2["第 1 步"]
        GD2 --> GD3["第 2 步"]
        GD3 --> GD4["..."]
        GD4 --> GD5["约第 500 步：收敛"]
        GD_note["盲目沿梯度前进，需要许多小步"]
    end
    subgraph "牛顿法"
        NM1["起点"] --> NM2["第 1 步"]
        NM2 --> NM3["..."]
        NM3 --> NM4["约第 5 步：收敛"]
        NM_note["利用曲率选择最优步长"]
    end
```

优点:
- Dans la deuxième réception à proximité de la valeur minimale, chaque étape d'erreur devient la dimension carrée
- Il n'y a pas besoin de modifier le taux d'apprentissage
- La taille est constante, quel que soit le problème de paramétrage, il est approprié.

缺点:
- 计算海森矩阵需要 $O(n^2)$En effet, les coûts de production sont en hausse.$O(n^3)$
- Pour avoir un million de pouvoirs en réseau neuronal, cela signifie$10^{12}$个元素与 $10^{18}$Suivant
- Pour l'apprentissage en profondeur

### 约束优化(Optimisation restreinte)

无约束优化: dans tout $x$À la réduction de la quantité$f(x)$Il y a une autre.
Optimisation de la liaison: minimisation dans le cadre de la liaison$f(x)$Il y a une autre.

 Les problèmes réels sont limités. Vous voulez minimiser les coûts, mais le budget est limité.

```mermaid
graph LR
    subgraph "无约束"
        U1["损失函数"] --> U2["无约束最小值：损失曲面的最低点"]
    end
    subgraph "有约束"
        C1["损失函数"] --> C2["约束最小值：可行域中的最低点"]
        C3["约束边界限制搜索空间"]
    end
```

### 拉格朗日乘子 (multiplicateurs de grandeur)

Les multiples de grande taille (Lagrange Multipliers) vont avoir un problème de restriction pour se transformer en problème de restriction.

问题: dans $g(x) = 0$De la limitation à la minimisation$f(x)$Il y a une autre.

解法: introduire une nouvelle variante,即拉格朗日乘子 $\lambda$, pour résoudre le problème:

```math
L(x, \lambda) = f(x) + \lambda g(x)
```

Dans le détail,$L$Le niveau de la formation est de:

```math
\begin{aligned}
\frac{\partial L}{\partial x} &= \frac{\partial f}{\partial x} + \lambda \frac{\partial g}{\partial x} = 0 \\
\frac{\partial L}{\partial \lambda} &= g(x) = 0
\end{aligned}
```

几何直觉: dans le groupe de la valeur minimale,$f$Le degré doit être lié à la restriction.$g$Si le niveau est égal, on peut se déplacer le long du tronc, en diminuant encore.$f$Il y a une autre.

```mermaid
graph LR
    A["f(x,y) 的等高线：同心椭圆"] --- S["解所在的点"]
    B["约束曲线 g(x,y) = 0"] --- S
    S --- C["在解处，f 的梯度与 g 的梯度平行"]
```

Exemple: dans$x + y = 1$De la résistance, de la minimisation.$f(x,y) = x^2 + y^2$Il y a une autre.

```math
\begin{aligned}
L &= x^2 + y^2 + \lambda(x + y - 1) \\[4pt]
\frac{\partial L}{\partial x} &= 2x + \lambda = 0 \implies x = -\lambda/2 \\
\frac{\partial L}{\partial y} &= 2y + \lambda = 0 \implies y = -\lambda/2 \\
\frac{\partial L}{\partial \lambda} &= x + y - 1 = 0 \\[4pt]
&\text{From first two: } x = y \\
&\text{Substituting: } 2x = 1, \text{ so } x = y = 0.5, \ \lambda = -1
\end{aligned}
```

Directement$x + y = 1$Le point le plus proche est le point le plus proche.$(0.5, 0.5)$Il y a une autre.

### conditions de la KKT)

Les conditions de Karush-Kuhn-Tucker,KKT) seront prolongées jusqu'à ce que le nombre de jours soit réduit à un certain nombre de jours.

问题: dans $g_i(x) \le 0$- Je suis là.$i = 1, \ldots, m$De la limitation à la minimisation$f(x)$Il y a une autre.

KKT 条件(最优性的必要条件):

```math
\begin{aligned}
&\text{1. Stationarity:} && \frac{\partial f}{\partial x} + \sum_i \lambda_i \frac{\partial g_i}{\partial x} = 0 \\
&\text{2. Primal feasibility:} && g_i(x) \le 0 \quad \text{for all } i \\
&\text{3. Dual feasibility:} && \lambda_i \ge 0 \quad \text{for all } i \\
&\text{4. Complementary slackness:} && \lambda_i \, g_i(x) = 0 \quad \text{for all } i
\end{aligned}
```

关键是互补松(Complementary Slackness): 要么约束处于激活状态($g_i = 0$, , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , ,$\lambda = 0$Il y a une autre.

KKT 条件是SVM's核心──支持向量就是约束被激活$\lambda > 0$Les points de données de la section$\lambda = 0$, ne pas affecter les limites de décision.

### 将正则化视为约束优化 (Régularization comme optimisation restreinte)

L1 et L2 ne sont pas des petites techniques arbitraires, elles sont une question d'optimisation de la liaison en changement de forme.

**L2 正则化（岭回归，Ridge）：**

```math
\begin{aligned}
&\text{minimize } \text{Loss}(w) \text{ subject to } \lVert w \rVert^2 \le t \\[4pt]
&\text{Equivalent unconstrained form:} \\
&\text{minimize } \text{Loss}(w) + \lambda \lVert w \rVert^2
\end{aligned}
```

Je suis un homme.$\lVert w \rVert^2 \le t$定义一个球,二维为圆,三维为球体――解位于损失等高线第一次接触该球的位置――

**L1 正则化（LASSO）：**

```math
\begin{aligned}
&\text{minimize } \text{Loss}(w) \text{ subject to } \lVert w \rVert_1 \le t \\[4pt]
&\text{Equivalent unconstrained form:} \\
&\text{minimize } \text{Loss}(w) + \lambda \lVert w \rVert_1
\end{aligned}
```

Je suis un homme.$\lVert w \rVert_1 \le t$定义一个形,即二维中旋转后的正方形──

| 性质 | L2 约束（圆） | L1 约束（菱形） |
|---|---|---|
| **约束形状** | 圆，高维为球 | 菱形，二维中旋转后的正方形 |
| **损失等高线接触位置** | 光滑边界，圆上的任意一点 | 与坐标轴对齐的顶角 |
| **解的行为** | 权重较小但不为零 | 部分权重恰好为零，即稀疏 |
| **结果** | 权重收缩 | 特征选择 |

Cela explique pourquoi L1 produit un modèle rare, c'est-à-dire une sélection de caractéristiques, tandis que L2 se réduit seulement au poids.

### Pour une double sexualité

Chaque problème de résolution de problèmes (problème original, problème primaire) a une résolution de problèmes (problème double, problème double) ⋅ Pour les problèmes de résolution, problème original et problème double ont la même valeur maximale, c'est la forte résolution de problèmes (problème double, problème double) ⋅ Force dualité.

拉格朗日对偶函数:

```math
\begin{aligned}
&\text{Primal:} && \text{minimize } f(x) \text{ subject to } g(x) \le 0 \\
&\text{Lagrangian:} && L(x, \lambda) = f(x) + \lambda g(x) \\
&\text{Dual function:} && d(\lambda) = \min_x L(x, \lambda) \\
&\text{Dual problem:} && \text{maximize } d(\lambda) \text{ subject to } \lambda \ge 0
\end{aligned}
```

Les points importants pour le sexe:
- Pour les problèmes occasionnels, il est parfois plus facile de les résoudre que pour les problèmes originaux.
- SVM 通过对偶形式求解, dont le problème dépend des points entre les points de données, afin de soutenir les techniques nucléaires (Kernel Trick)
- Les questions par défaut donnent la limite de la valeur maximale initiale, ce qui contribue à la qualité de la vérification.

具体到 SVM:

```
原始问题： 寻找 w, b，使其 最大化 间隔 2/||w|| 满足约束
        y_i(w^T x_i + b) >= 1 对所有 i

对偶问题：   最大化 sum(alpha_i) - 0.5 * sum_ij(alpha_i * alpha_j * y_i * y_j * x_i^T x_j)
        满足约束 alpha_i >= 0 且 sum(alpha_i * y_i) = 0

对偶问题只涉及点积 x_i^T x_j。
将 x_i^T x_j 替换为 K(x_i, x_j)，便得到核技巧。
```

### Pourquoi l'apprentissage profond fonctionne malgré la non-convexité)

La fonction de perte de la réseau neurale est très faible. Selon les différents critères classiques, l'optimisation de ces paramètres est censée être un échec.

**大多数局部最小值已经足够好。**Dans l'espace élevé, les points critiques sont généralement des points de la majorité, et non des valeurs minimales locales. La probabilité de perte est généralement proche de la valeur minimale globale.

**真正的障碍是鞍点，而不是局部最小值。**Il y a un$n$Dans la fonction de 个参数, 点 possède simultanément une direction de la courbure correcte et de la direction de la courbure négative.$n$La probabilité de la valeur de tous les traits pour la valeur minimale correcte est d'environ$2^{-n}$La plupart des points de détection sont des points de détection, le bruit du SGD les aide à s'échapper.

**过参数化使地形更平滑。**Les paramètres sont plus importants que les réseaux d'échantillons d'entraînement, la perte de surface est plus plate, la connectivité est meilleure.

**损失地形结构：**

| 性质 | 低维空间 | 高维空间 |
|---|---|---|
| **地形** | 许多孤立的峰谷 | 平滑相连的谷地 |
| **最小值** | 许多孤立的局部最小值 | 很少有不良局部最小值，大多接近最优 |
| **搜索** | 难以找到全局最小值 | 许多路径通向较好的解 |
| **临界点** | 局部最小值与鞍点混合 | 绝大多数是鞍点，而非局部最小值 |

**随机噪声起到隐式正则化作用。**Le bruit ajouté par les SGD réduit l'optimisation de la zone plate de la zone de perte de la zone de la zone de l'optimisation.

### 实践中的二阶方法 (méthodes de deuxième ordre dans la pratique)

La méthode pure Newton ne s'applique pas aux modèles de grande taille, mais plusieurs méthodes approximatives peuvent rendre l'information de deuxième étape disponible.

**有限内存 BFGS（Limited-memory BFGS，L-BFGS）：**À propos de la première$m$La différence de dimension approximative est l'inverse de la réaction de la réaction de la réaction.$O(n^2)$降为 $O(mn)$ adapté à des paramètres de taille ne dépassant pas environ 10 000 questions, pour l'apprentissage classique, comme le logistique de retour, conditions avec le lieu de résidence, conditions avec les champs aléatoires conditionnels, CRF), plutôt que de profondeur de l'apprentissage.

**自然梯度（Natural Gradient）：**Utilisation de la matrice d'information du pêcheur, pour le nombre de similitudes d'espérance de la côte de mer) pour remplacer la matrice standard de la côte de mer, en tenant compte de la probabilité de la distribution de la structure géologique.

**无海森矩阵优化（Hessian-free Optimization）：**Utilisation de la répartition$Hx = g$, toujours pas clairement construit$H$ Ne nécessite que la multiplication de la matrice et du vecteur, elle peut être automatiquement divisée en $O(n)$Le temps est compté.

**对角近似（Diagonal Approximations）：**La seconde phase d'Adam est la rapprochement du côté de la ligne de l'océan avec le côté de l'océan.

| 方法 | 内存 | 每步成本 | 适用场景 |
|--------|--------|--------------|-------------|
| 梯度下降 | $O(n)$ | $O(n)$ | 基线方法、大型模型 |
| 牛顿法 | $O(n^2)$ | $O(n^3)$ | 小型凸问题 |
| L-BFGS | $O(mn)$ | $O(mn)$ | 中型凸问题 |
| Adam | $O(n)$ | $O(n)$ | 深度学习默认选择 |
| K-FAC | $O(n)$ | 每层 $O(n)$ | 研究、大批量训练 |

```figure
convex-vs-nonconvex
```

## 动手实现(Cachez-le)

### 第 1 步:凸性检查器(Étapes 1: vérificateur de convexité)

编写函数,通过采样点并检查凸性定义,进行对凸性进行经验检查──

```python
import random
import math

def check_convexity(f, dim, bounds=(-5, 5), samples=1000):
    violations = 0
    for _ in range(samples):
        x = [random.uniform(*bounds) for _ in range(dim)]
        y = [random.uniform(*bounds) for _ in range(dim)]
        t = random.uniform(0, 1)
        mid = [t * xi + (1 - t) * yi for xi, yi in zip(x, y)]
        lhs = f(mid)
        rhs = t * f(x) + (1 - t) * f(y)
        if lhs > rhs + 1e-10:
            violations += 1
    return violations == 0, violations
```

### La méthode de Newton pour la 2D)

Utilisation de la fréquence de la mer évidente pour réaliser la loi de Newton, et avec la réduction de la vitesse de réception par rapport à la vitesse de la température.

```python
def newtons_method(f, grad_f, hessian_f, x0, steps=50, tol=1e-12):
    x = list(x0)
    history = [x[:]]
    for _ in range(steps):
        g = grad_f(x)
        H = hessian_f(x)
        det = H[0][0] * H[1][1] - H[0][1] * H[1][0]
        if abs(det) < 1e-15:
            break
        H_inv = [
            [H[1][1] / det, -H[0][1] / det],
            [-H[1][0] / det, H[0][0] / det],
        ]
        dx = [
            H_inv[0][0] * g[0] + H_inv[0][1] * g[1],
            H_inv[1][0] * g[0] + H_inv[1][1] * g[1],
        ]
        x = [x[0] - dx[0], x[1] - dx[1]]
        history.append(x[:])
        if sum(gi ** 2 for gi in g) < tol:
            break
    return history
```

### 第 3 步:拉格朗日乘子求解器(Étapes 3: Réducteur du multiplicateur de la lagrange)

Pour une diminution du degré d'utilisation des fonctions de la longueur de jour, il faut résoudre le problème de l'optimisation du groupe.

```python
def lagrange_solve(f_grad, g_val, g_grad, x0, lr=0.01,
                   lr_lambda=0.01, steps=5000):
    x = list(x0)
    lam = 0.0
    history = []
    for _ in range(steps):
        fg = f_grad(x)
        gv = g_val(x)
        gg = g_grad(x)
        x = [
            xi - lr * (fgi + lam * ggi)
            for xi, fgi, ggi in zip(x, fg, gg)
        ]
        lam = lam + lr_lambda * gv
        history.append((x[:], lam, gv))
    return history
```

### 第 4 步: Comparer un premier ordre avec un deuxième

Dans la même fonction secondaire, le gradient de décalage et la loi de Newton, le nombre de mesures statistiques sont calculés.

```python
def quadratic(x):
    return 5 * x[0] ** 2 + x[1] ** 2

def quadratic_grad(x):
    return [10 * x[0], 2 * x[1]]

def quadratic_hessian(x):
    return [[10, 0], [0, 2]]
```

La loi de Newton sera reçue en 1 étape, car elle est précise pour la seconde fonction.

## 实际应用(Utilisez-le)

选择机器学习模型和求解器时, peut être directement appliquée à l'analyse de la conjoncture.

Pour les questions de conjonction:
- Utiliser des outils de recherche spécialisés, tels que liblinear, CVXPY, adopter la méthode = 'L-BFGS-B'
-  prévue obtenir la seule solution globale
- Deuxième étape: pratique et rapide

Pour les questions non-conformistes:
- Utilisez une méthode de première étape, comme SGD、Adam
- Accepter le fait de dépendre de l'initialisation et du hasard
- Utilisation de la régulation du bruit et du taux d'apprentissage comme régulation de la régularisation
- Ne perdez pas de temps à chercher la valeur minimale de la pièce, la valeur minimale de la meilleure pièce est suffisante.

```python
from scipy.optimize import minimize

result = minimize(
    fun=lambda w: sum((y - X @ w) ** 2) + 0.1 * sum(w ** 2),
    x0=np.zeros(d),
    method='L-BFGS-B',
    jac=lambda w: -2 * X.T @ (y - X @ w) + 0.2 * w,
)
```

Pour le SVM, pour les occasions, vous pouvez utiliser les techniques nucléaires:

```python
from sklearn.svm import SVC

svm = SVC(kernel='rbf', C=1.0)
svm.fit(X_train, y_train)
print(f"Support vectors: {svm.n_support_}")
```

## 练习(Les exercices)

1. **凸性示例集。**Utilisation de l'épreuve de la fonction suivante:$f(x) = x^4$- Je suis là.$f(x) = \sin(x)$- Je suis là.$f(x,y) = x^2 + y^2$- Je suis là.$f(x,y) = xy$- Je suis là.$f(x) = \max(x, 0)$                                                                                                                                                                                                                                                              

2. **牛顿法与梯度下降竞速。**Depuis le début$(10, 10)$Je suis là.$f(x,y) = 50x^2 + y^2$Il y a deux méthodes de fonctionnement. Chacun de ces étapes nécessite combien de pas pour atteindre la perte < 1e-10?

3. **拉格朗日乘子的几何意义。**Dans le$x + 2y = 4$De la limitation à la minimisation$f(x,y) = (x-3)^2 + (y-3)^2$ Les contrôles$f$La qualité de l'eau$g$Le degré de la plage est vérifié.

4. **正则化约束。**实现 L1 约束优化: dans $\lvert x \rvert + \lvert y \rvert \le 1$La réduction$(x-3)^2 + (y-2)^2$                                                                                                                                                                                                                                                              

5. **海森矩阵特征值分析。**计算 Rosenbrock 函数在 (1,1) 和 (-1,1) 处的海森矩阵,并计算两处的特征值――特征值揭示了最小值附近和远离最小值时曲率的区别?

### 提示(Des conseils)

**练习 1。**Dans le cadre de la mise en œuvre`check_convexity`Précédent Précédent pour chaque résultat:$f''(x)$Les caractéristiques de la matrice de la mer sont les valeurs de la matrice de la mer.$f(x,y) = xy$, la valeur des caractéristiques de la matrice de Haï-Sén est de 1 et -1, donc le testeur doit signaler qu'il n'est pas une fonction de coupe.

**练习 2。**Utilisation $f$La température et la température de l'océan`optimize_gd`et `newtons_method` La loi de Newton ne permet pas de résoudre une fonction secondaire à un seul pas.$50x^2$L'existence de l'apprentissage doit être inférieure à la moyenne.$2/100$, donc $y$方向移动缓慢──改用 $100x^2$Une fois de plus, une fois de plus, une fois de plus, une fois de plus.

**练习 3。**取 $g(x,y) = x + 2y - 4$调用 `lagrange_solve`在解处检查 $x + 2y = 4$,并检查 $\nabla f = (2(x-3), 2(y-3))$Oui ou non ?$\nabla g = (1, 2)$Le nombre de fois.

**练习 4。**无约束最小值 (3, 2) 位于形外, donc la réponse est sur ses limites.$\lvert x \rvert + \lvert y \rvert \le 1$◊ Les résultats de l'examen sont-ils satisfaits au sens du terme, et sont-ils`demo_regularization_geometry`Pour le contraste.

**练习 5。**Dans chaque point de réglage `rosenbrock_hessian`, et transmettra les résultats .`hessian_eigenvalues_2d` Dans (1, 1) les deux caractéristiques sont toutes de valeur correcte et proportionnelle, indiquant que la vallée est étroite dans une direction et plate dans l'autre.

## 关键术语(Conditions clés)

| 术语 | 含义 |
|------|---------------|
| 凸集（Convex Set） | 集合内任意两点间的线段都留在集合内 |
| 凸函数（Convex Function） | 图像上任意两点的连线位于图像上方或与之重合；等价地，海森矩阵处处半正定 |
| 局部最小值（Local Minimum） | 比所有邻近点更低的点。对于凸函数，每个局部最小值都是全局最小值 |
| 全局最小值（Global Minimum） | 函数在整个定义域上的最低点 |
| 海森矩阵（Hessian Matrix） | 所有二阶偏导数组成的矩阵，编码曲率信息 |
| 半正定（Positive Semidefinite） | 矩阵的所有特征值均非负，是“二阶导数 >= 0”的多维对应概念 |
| 条件数（Condition Number） | 海森矩阵最大与最小特征值之比。条件数大意味着谷地狭长、梯度下降缓慢 |
| 牛顿法（Newton's Method） | 使用海森矩阵的逆确定步长和方向的二阶优化器，在最小值附近二次收敛 |
| 拉格朗日乘子（Lagrange Multiplier） | 为将约束优化转化为无约束优化而引入的变量 |
| KKT 条件（KKT Conditions） | 不等式约束下最优性的必要条件，是拉格朗日乘子的推广 |
| 互补松弛（Complementary Slackness） | 在解处，要么约束激活，要么其乘子为零；两者绝不同时非零 |
| 对偶性（Duality） | 每个约束问题都有对应的对偶问题。对于凸问题，两者最优值相同 |
| 强对偶性（Strong Duality） | 原始与对偶最优值相等，对满足 Slater 条件的凸问题成立 |
| L-BFGS | 近似二阶方法，存储最近 $m$ 次梯度差，而非完整海森矩阵 |
| 鞍点（Saddle Point） | 梯度为零，但在某些方向为最小值、其他方向为最大值的点 |
| 过参数化（Overparameterization） | 参数数量多于训练样本，使损失地形平滑并减少不良局部最小值 |

## 延伸阅读(Profondir la lecture)

- [Boyd 与 Vandenberghe：凸优化（Convex Optimization）](https://web.stanford.edu/~boyd/cvxbook/): Éducation standard, disponible en ligne gratuitement
- [Bottou、Curtis、Nocedal：大规模机器学习的优化方法（Optimization Methods for Large-Scale Machine Learning，2018）](https://arxiv.org/abs/1606.04838)Le lien entre la théorie de l'optimisation et la pratique de l'apprentissage profond
- [Choromanska 等：多层网络的损失曲面（The Loss Surfaces of Multilayer Networks，2015）](https://arxiv.org/abs/1412.0233)Expliquer pourquoi le paysage ne semble pas si mauvais
- [Nocedal 与 Wright：数值优化（Numerical Optimization）](https://link.springer.com/book/10.1007/978-0-387-40065-5)Le livre de référence complet sur la lutte contre la drogue et la drogue
