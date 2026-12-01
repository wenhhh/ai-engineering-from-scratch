# 面向机器学习的微积分(Calculus pour l'apprentissage automatique)

> Le nombre de points de vue indique la direction vers laquelle le réseau neural peut être utilisé.

**Type:** Learn
**Language:**Python
**Prerequisites:** 阶段 1，第 01–03 课
**Time:** ~60 分钟

## Objectifs d'apprentissage)

- 计算常见机器学习函数的数值导数(Dérivées numériques)$x^2$、Sigmoïde 和交叉
- De la 0 réalisation de la gradience descendante (de la descente gradiente), la réduction de la fonction de perte de dimension
- 推导线性回归模型的梯度, par le biais de manuellement mettre à jour le modèle de formation de poids
- 解释海森矩阵(matrice hessienne)、泰勒级数近似(Taylor series approximation) et son lien avec la méthode d'optimisation

## 问题(Le problème)

Un réseau neural peut avoir plusieurs millions de poids, chacun comme un réglage de rotation. Vous devez juger dans quelle direction chaque rotation doit se déplacer, pour que le modèle soit moins mal orienté.

 sans calcul, entraînement du réseau neural  ne peut que tenter de modifier et d'espérer de bons résultats                                                                                                                                                                                                                                               

## 核心概念 (Le concept)

### Qu'est-ce qu'un dérivé ?

导数(Dérivateur) Mesure le taux de variation―pour la fonction $y = f(x)$,导数 $f'(x)$Je vais te dire$x$Je suis un peu différent.$y$Ça change combien ?

D'un point de vue géographique, le nombre de guides est l'inclinaison de la courbe à un certain point de la ligne de coupe (la ligne tangente).

**$f(x) = x^2$：**

| $x$ | $f(x)$ | $f'(x)$，斜率 |
|---|------|---------------|
| 0 | 0 | 0，切线水平，位于底部 |
| 1 | 1 | 2 |
| 2 | 4 | 4，该点的切线斜率 |
| 3 | 9 | 6 |

$x=2$时, inclination pour 4... si$x$À droite, un point,$y$Environ 4 fois plus de déplacements.$x=0$Le temps d'inclinaison est de 0, le temps se trouve au bas de la courbe de la cuve.

 формально определение:

```math
f'(x) = \lim_{h \to 0} \frac{f(x + h) - f(x)}{h}
```

Dans le code, pas directement calculer les limites, mais utiliser très petit.$h$, c'est le nombre de valeurs.

### 偏导数: chaque fois seulement changer une variable

Les fonctions réelles ont souvent plusieurs entrées, les pertes du réseau neural dépendent de milliers de poids.

```math
\begin{aligned}
f(x, y) &= x^2 + 3xy + y^2 \\[4pt]
\frac{\partial f}{\partial x} &= 2x + 3y \quad \text{(treat } y \text{ as a constant)} \\
\frac{\partial f}{\partial y} &= 3x + 2y \quad \text{(treat } x \text{ as a constant)}
\end{aligned}
```

Chaque particule répond: "Quand on change le poids, comment la perte change-t-elle?"

### 梯度:所有偏导数组成的向量 (Le gradient: vecteur de toutes les dérivées partielles)

梯度(Gradient) va tous les paramètres de direction composé d'un seul émetteur.$f(x, y, z)$,梯度为:

```math
\nabla f = \left[ \frac{\partial f}{\partial x}, \frac{\partial f}{\partial y}, \frac{\partial f}{\partial z} \right]
```

梯度指向函数上升最快的方向──要最小化函数,就朝相反方向走──

**$f(x,y) = x^2 + y^2$ 的等高线图（Contour plot）：**

La fonction forme un bowl shape, égal à la ligne haute est un ensemble de boulons, la valeur minimale se trouve (0, 0) ⋅

| 点 | $\nabla f$ | $-\nabla f$，下降方向 |
|-------|--------|----------------------------|
| (1, 1) | [2, 2]，指向上坡，远离最小值 | [-2, -2]，指向下坡，靠近最小值 |
| (0, 0) | [0, 0]，梯度为零，位于最小值 | [0, 0] |

C'est le point de vue direct du degré de baisse: calculer le degré, prendre le contraste, reprendre le pas.

### Avec la connexion avec l'optimisation)

训练神经网络就是一个优化 (optimisation) 问题──损失函数 (perte de fonction)$L(w_1, w_2, \ldots, w_n)$L'objectif est de minimiser le problème.

```text
梯度下降更新规则：

  w_new = w_old - learning_rate * dL/dw

对每个权重：
  1. 计算损失对该权重的偏导数
  2. 从权重中减去偏导数乘以一个较小系数的值
  3. 重复
```

Le taux d'apprentissage est très lent.

**损失地形（Loss landscape）的一维切片：**

Avec le poids$w$ fonction de changement, de perte $L(w)$La formation d'une courbe de sommet de vallée.

| 特征 | 说明 |
|---------|-------------|
| 全局最小值（Global minimum） | 整条曲线的最低点，即最佳解 |
| 局部最小值（Local minimum） | 比周围低，但不是全局最低的谷底 |
| 斜率（Slope） | 梯度下降从初始点沿斜率指示的下坡方向前进 |

Le degré de déclin de la température de déclin, peut rester en valeur minimale locale. Cependant, dans les grands espaces de construction de millions de poids, ce n'est généralement pas le principal problème du travail réel.

### Numéro de valeur et résolution des dérivés numériques et analytiques)

Il y a deux façons de calculer le nombre.

解析求导: 手动应用微积分规则──exemple $f(x) = x^2$Le nombre de conducteurs est $f'(x) = 2x$, résultat précis, calcul rapide.

Numéro de valeur de recherche: Utilisation de la définition de nombre de recherche de proximité$h$, calcul $f(x+h)$et $f(x-h)$, à nouveau à la demande de valeur différente.

```text
数值方法（中心差分）：

f'(x) ~= f(x + h) - f(x - h)
          -----------------------
                  2h

实践中 h = 0.0001 通常效果不错
```

Le nombre de valeurs de la structure est plus lent, mais il est adapté à toute fonction; le nombre de valeurs de la structure doit être calculé rapidement.

### 手算简单函数的导数(Dérivés à la main pour des fonctions simples)

Les suivants sont les suivants:

```text
函数            导数             应用位置
--------        ----------       -------
f(x) = x^2     f'(x) = 2x      损失函数（MSE）
f(x) = wx + b  f'(w) = x        线性层，对权重的梯度
                f'(b) = 1        线性层，对偏置的梯度
                f'(x) = w        线性层，对输入的梯度
f(x) = e^x     f'(x) = e^x     Softmax、注意力
f(x) = ln(x)   f'(x) = 1/x     交叉熵损失（Cross-entropy loss）
f(x) = 1/(1+e^-x)  f'(x) = f(x)(1-f(x))   Sigmoid 激活函数
```

Pour le$f(x) = x^2$- Le numéro de la liste:

```text
f(x) = x^2    f'(x) = 2x

  x    f(x)   f'(x)   含义
  -2    4      -4      斜率为负，函数递减
  -1    1      -2      斜率为负，函数递减
   0    0       0      斜率为零，处于最小值
   1    1       2      斜率为正，函数递增
   2    4       4      斜率为正，函数递增
```

Pour le$f(w) = wx + b$,令 $x=3$- Je suis là.$b=1$- Le numéro de la liste:

```text
f(w) = 3w + 1    f'(w) = 3

对 w 的导数就是 x。
x 较大时，w 的小幅变化会引起输出的较大变化。
```

### La règle de la chaîne

La règle de la chaîne nous dit comment demander le guide.

```text
若 y = f(g(x))，则 dy/dx = f'(g(x)) * g'(x)

示例： y = (3x + 1)^2
  外层： f(u) = u^2       f'(u) = 2u
  内层： g(x) = 3x + 1    g'(x) = 3
  dy/dx = 2(3x + 1) * 3 = 6(3x + 1)
```

Le réseau de réaction est une série de fonctions: la ligne de réaction est la ligne de réaction.

### La Matrice hessienne)

La gradience vous dit le rebond, la ligne de l'océan vous dit le rebond.

La structure de la structure est composée de deux phases.$f(x_1, x_2, \ldots, x_n)$, la deuxième$(i, j)$个元素为:

```math
H_{ij} = \frac{\partial^2 f}{\partial x_i \, \partial x_j}
```

 Pour la fonction de 2$f(x, y)$- Le numéro de la liste:

```math
H = \begin{bmatrix} \dfrac{\partial^2 f}{\partial x^2} & \dfrac{\partial^2 f}{\partial x \, \partial y} \\[8pt] \dfrac{\partial^2 f}{\partial y \, \partial x} & \dfrac{\partial^2 f}{\partial y^2} \end{bmatrix}
```

**在驻点（Critical point），即梯度为 0 的位置，海森矩阵可以告诉你：**

| 海森矩阵性质 | 含义 | 曲面示例 |
|-----------------|---------|-----------------|
| 正定（Positive definite），所有特征值 > 0 | 局部最小值 | 开口向上的碗 |
| 负定（Negative definite），所有特征值 < 0 | 局部最大值 | 开口向下的碗 |
| 不定（Indefinite），特征值有正有负 | 鞍点（Saddle point） | 马鞍形曲面 |

**示例：** $f(x, y) = x^2 - y^2$, est une fonction en forme de

```text
df/dx = 2x       df/dy = -2y
d^2f/dx^2 = 2    d^2f/dy^2 = -2    d^2f/dxdy = 0

H = | 2   0 |
    | 0  -2 |

特征值：2 和 -2，一正一负
--> (0, 0) 是鞍点
```

À la fonction de bowl shape$f(x, y) = x^2 + y^2$- Le numéro de la liste:

```text
H = | 2  0 |
    | 0  2 |

特征值：2 和 2，均为正
--> (0, 0) 是局部最小值点
```

**海森矩阵为何对机器学习重要：**

La méthode de Newton utilise la fréquence de sélection de la mer à la baisse de la température pour améliorer la longueur de chemin.

```math
\begin{aligned}
\text{Newton's update:} \quad & w_{\text{new}} = w_{\text{old}} - H^{-1} \cdot \text{gradient} \\
\text{Gradient descent:} \quad & w_{\text{new}} = w_{\text{old}} - \text{lr} \cdot \text{gradient}
\end{aligned}
```

La méthode de Newton est plus rapide, car la température est plus petite que la température, et la température est plus grande que la température.

代价在于: pour contenu$N$个参数 网络 神经网络, 海森矩阵大小为 $N \times N$ Le modèle de 100 millions d'éléments nécessite une matrice contenant 1 milliard d'éléments, il faut donc utiliser une approximation.

| 方法 | 使用的信息 | 成本 | 收敛速度 |
|--------|-------------|------|-------------|
| 梯度下降（Gradient descent） | 仅一阶导数 | 每步 $O(N)$ | 慢，线性收敛 |
| 牛顿法（Newton's method） | 完整海森矩阵 | 每步 $O(N^3)$ | 快，二次收敛 |
| L-BFGS | 利用梯度历史近似海森矩阵 | 每步 $O(N)$ | 中等，超线性收敛 |
| Adam | 逐参数自适应学习率，近似对角海森矩阵 | 每步 $O(N)$ | 中等 |
| 自然梯度（Natural gradient） | 费舍尔信息矩阵（Fisher information matrix），统计意义上的海森矩阵 | 每步 $O(N^2)$ | 快 |

En pratique, Adam est un optimisateur par défaut de l'apprentissage profond. Il suit la moyenne et la différence de mouvement des échelles de chaque paramètre, en réduisant le coût approximatif de l'information secondaire.

### 泰勒级数近似(Approximation de la série Taylor)

Les fonctions de l'option de l'option de l'option de l'option de l'option de l'option de l'option de l'option de l'option de l'option de l'option de l'option de l'option de l'option de l'option de l'option de l'option de l'option de l'option d'option de l'option de l'option d'option de l'option de l'option d'option de l'option de l'option de l'option de l'option de l'option de l'option de l'option de l'option de l'option de l'option de l'option de l'option de l'option de l'option de l'option de l'option de l'option de l'option de l'option de l'option de l'option de l'option de l'option de l'option de l'option de l'option de l'option de l'option de l'option de l'option de l'option de l'option de l'option de l'option de l'option de l'option de l'option de l'option de l'option de l'option de l'option de l'option de l'option de l'option de l'option de l'option de l'option de l'option de l'option de l'option de l'option de l'option de l'option de l'option de l'option de l'option de l'option de l'option de l'option de l'option de l'option de l'option de l'option de l'option de l'option de l'option de l'option de l'option de l'option de l'option de l'option de l'option

```math
f(x + h) = f(x) + f'(x)\,h + \frac{1}{2} f''(x)\,h^2 + \frac{1}{6} f'''(x)\,h^3 + \cdots
```

Plus il y a de points, plus il y a de points, plus il y a de points.$x$À proximité.

**泰勒级数为何对机器学习重要：**

- **一阶泰勒近似对应梯度下降。**Utilisation $f(x + h) \approx f(x) + f'(x) h$时, en faisant une approximation de ligne.$h = -\text{lr} \cdot f'(x)$Il y a une autre.

- **二阶泰勒近似对应牛顿法。**Utilisation $f(x + h) \approx f(x) + f'(x) h + \frac{1}{2} f''(x) h^2$On peut obtenir un deuxième modèle.$h = -f'(x)/f''(x)$,即牛顿步 (l'étape de Newton)

- **损失函数设计。**均方差 (MSE) 和交叉 (Cross-entropy) est glissique, de sorte que le développement est de bonne nature.

```text
近似阶数               描述的信息          优化方法
-------------------    -----------------   -------------------
零阶（常数）           只有函数值          随机搜索
一阶（线性）           斜率                梯度下降
二阶（二次）           曲率                牛顿法
更高阶                 更细致的结构        机器学习中很少使用
```

La clé est de savoir: toutes les optimisations basées sur la gradience, en fait, sont dans la fonction de perte de proximité locale, revenir vers la valeur minimale de proximité.

### 机器学习中的积分(Integrés en ML)

导数给出变化率,积分(Integral) 则计算累积量,也就是曲线下面积──

Il y a peu de calculs manuels dans l'apprentissage automatique, mais les concepts connexes sont partout:

**概率（Probability）。**Pour la densité de probabilité$p(x)$La réaction de la société

```math
P(a < X < b) = \int_a^b p(x) \, dx
```

概率 densité de courbe dans $a$Avec $b$间面积, est la probabilité de la variation dans cette zone.

**期望值（Expected value）。**按概率加权的平均结果:

```math
\mathbb{E}[f(X)] = \int f(x) \, p(x) \, dx
```

L'expérience est la même que la formation.

**KL 散度（KL divergence）。**Mesurer les différences de deux distributions:

```math
\mathrm{KL}(p \,\|\, q) = \int p(x) \log \frac{p(x)}{q(x)} \, dx
```

Il est également utilisé pour la déformation des données et la déformation des données.

**归一化常数（Normalization constants）。**Le président de la République a déclaré:

```math
p(w \mid \text{data}) = \frac{p(\text{data} \mid w) \, p(w)}{\int p(\text{data} \mid w) \, p(w) \, dw}
```
La fraction est le calcul de toutes les valeurs des paramètres possibles. Il est souvent difficile de trouver une solution directe, et utilise donc des méthodes similaires comme la méthode de calcul de la variation et de l'inférence de la variation.

| 积分概念 | 机器学习中的应用 |
|-----------------|----------------------|
| 曲线下面积 | 根据密度函数计算概率 |
| 期望值 | 损失函数、风险最小化（Risk minimization） |
| KL 散度 | VAE、策略优化（Policy optimization）、蒸馏 |
| 归一化 | 贝叶斯后验（Posterior）、Softmax 分母 |
| 边际似然（Marginal likelihood） | 模型比较、证据下界（ELBO） |

### 计算图中的多元链式法则 (Règle de chaîne multivariée dans un graphique de calcul)

La loi de la chaîne ne s'applique pas seulement aux fonctions de la quantité de chaîne liées.

```mermaid
graph LR
    x["x（输入）"] -->|"*w"| z1["z1 = w*x"]
    z1 -->|"+b"| z2["z2 = w*x + b"]
    z2 -->|"sigmoid"| a["a = sigmoid(z2)"]
    a -->|"损失函数"| L["L = -(y*log(a) + (1-y)*log(1-a))"]
```

Réaction à la propagation de la droite à la gauche

```mermaid
graph RL
    dL["dL/dL = 1"] -->|"dL/da"| da["dL/da = -y/a + (1-y)/(1-a)"]
    da -->|"da/dz2 = a(1-a)"| dz2["dL/dz2 = dL/da * a(1-a)"]
    dz2 -->|"dz2/dw = x"| dw["dL/dw = dL/dz2 * x"]
    dz2 -->|"dz2/db = 1"| db["dL/db = dL/dz2 * 1"]
```

Chaque arrow doit être multiplié par un dérivé local. La gradience de chaque paramètre est la multiplication de tous les dérivés locaux sur le chemin de la perte à ce paramètre.

Le cœur de la propagation est le suivant: along calcul diagramme (graphe de calcul) de la sortie à l'entrée, système appliquée à la chaîne de la loi.

### La matrice jacobie)

La fonction va être cartographiée à travers le flux, par exemple une couche de réseau de neurones, dont le nombre de directions est une matrice.

Pour le$f: \mathbb{R}^n \to \mathbb{R}^m$Je suis un homme de la rue.$J$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $m \times n$- Le numéro de la liste:

| 分量 | $x_1$ | $x_2$ | ... | $x_n$ |
|---|---|---|---|---|
| $f_1$ | $\partial f_1/\partial x_1$ | $\partial f_1/\partial x_2$ | ... | $\partial f_1/\partial x_n$ |
| $f_2$ | $\partial f_2/\partial x_1$ | $\partial f_2/\partial x_2$ | ... | $\partial f_2/\partial x_n$ |
| ... | ... | ... | ... | ... |
| $f_m$ | $\partial f_m/\partial x_1$ | $\partial f_m/\partial x_2$ | ... | $\partial f_m/\partial x_n$ |

Vous n'avez pas besoin de calculer la matrice de la réseau neural, PyTorch le traitera. Mais sachant son existence, il est utile de comprendre la forme dans la propagation inverse.$\mathbb{R}^n$映射到 $\mathbb{R}^m$Il est en train de se faire remarquer.$m \times n$, la transmission de la transposition vers l'arrière de cette matrice.

### Pourquoi c'est important pour les réseaux neuraux ?

Chaque poids du réseau nerveux obtient un degré, indiquant comment ajuster le poids pour réduire les pertes.

```mermaid
graph LR
    subgraph Forward["前向传播（Forward Pass）"]
        I["输入"] --> W1["W1"] --> R["relu"] --> W2["W2"] --> S["softmax"] --> L["损失"]
    end
```

```mermaid
graph RL
    subgraph Backward["反向传播（Backward Pass）"]
        dL["dL/dloss"] --> dW2["dL/dW2"] --> d2["..."] --> dW1["dL/dW1"]
    end
```

Chaque mise à jour de pouvoir:
- `W1 = W1 - lr * dL/dW1`
- `W2 = W2 - lr * dL/dW2`

Avant de faire des calculs de prévision et de perte, contre de faire des calculs de perte de poids sur chaque échelle de poids, puis de faire revenir le pouvoir vers le bas en un petit pas.

```figure
derivative-tangent
```

## 动手实现(Cachez-le)

### 步骤 1: de zéro réaliser la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de

```python
def numerical_derivative(f, x, h=1e-7):
    return (f(x + h) - f(x - h)) / (2 * h)

def f(x):
    return x ** 2

for x in [-2, -1, 0, 1, 2]:
    numerical = numerical_derivative(f, x)
    analytical = 2 * x
    print(f"x={x:2d}  f'(x) numerical={numerical:.6f}  analytical={analytical:.1f}")
```

Le nombre de valeurs et le nombre de résolutions correspondent à plusieurs positions.

### 步骤 2: dérivés et dégradés partiels)

```python
def numerical_gradient(f, point, h=1e-7):
    gradient = []
    for i in range(len(point)):
        point_plus = list(point)
        point_minus = list(point)
        point_plus[i] += h
        point_minus[i] -= h
        partial = (f(point_plus) - f(point_minus)) / (2 * h)
        gradient.append(partial)
    return gradient

def f_multi(point):
    x, y = point
    return x**2 + 3*x*y + y**2

grad = numerical_gradient(f_multi, [1.0, 2.0])
print(f"Numerical gradient at (1,2): {[f'{g:.4f}' for g in grad]}")
print(f"Analytical gradient at (1,2): [2*1+3*2, 3*1+2*2] = [{2*1+3*2}, {3*1+2*2}]")
```

### 步骤 3: Avec la gradience descendante, vous pouvez trouver f ((x) = la valeur minimale de x^2 ((descendance gradiente))

```python
x = 5.0
lr = 0.1
for step in range(20):
    grad = 2 * x
    x = x - lr * grad
    print(f"step {step:2d}  x={x:8.4f}  f(x)={x**2:10.6f}")
```

De $x=5$Chaque étape approche le point de valeur minimale.$x=0$Il y a une autre.

### 步骤 4: gradient descendant sur une fonction 2D)

```python
def f_2d(point):
    x, y = point
    return x**2 + y**2

point = [4.0, 3.0]
lr = 0.1
for step in range(30):
    grad = numerical_gradient(f_2d, point)
    point = [p - lr * g for p, g in zip(point, grad)]
    loss = f_2d(point)
    if step % 5 == 0 or step == 29:
        print(f"step {step:2d}  point=({point[0]:7.4f}, {point[1]:7.4f})  f={loss:.6f}")
```

### 步骤 5: Contraste entre les dérivés numériques et analytiques)

```python
import math

test_functions = [
    ("x^2",      lambda x: x**2,          lambda x: 2*x),
    ("x^3",      lambda x: x**3,          lambda x: 3*x**2),
    ("sin(x)",   lambda x: math.sin(x),   lambda x: math.cos(x)),
    ("e^x",      lambda x: math.exp(x),   lambda x: math.exp(x)),
    ("1/x",      lambda x: 1/x,           lambda x: -1/x**2),
]

x = 2.0
print(f"{'Function':<12} {'Numerical':>12} {'Analytical':>12} {'Error':>12}")
print("-" * 50)
for name, f, df in test_functions:
    num = numerical_derivative(f, x)
    ana = df(x)
    err = abs(num - ana)
    print(f"{name:<12} {num:12.6f} {ana:12.6f} {err:12.2e}")
```

### 步骤 6: Using数值方法计算海森矩阵(Computer le hessien numériquement)

```python
def hessian_2d(f, x, y, h=1e-5):
    fxx = (f(x + h, y) - 2 * f(x, y) + f(x - h, y)) / (h ** 2)
    fyy = (f(x, y + h) - 2 * f(x, y) + f(x, y - h)) / (h ** 2)
    fxy = (f(x + h, y + h) - f(x + h, y - h) - f(x - h, y + h) + f(x - h, y - h)) / (4 * h ** 2)
    return [[fxx, fxy], [fxy, fyy]]

def saddle(x, y):
    return x ** 2 - y ** 2

def bowl(x, y):
    return x ** 2 + y ** 2

H_saddle = hessian_2d(saddle, 0.0, 0.0)
H_bowl = hessian_2d(bowl, 0.0, 0.0)
print(f"Saddle Hessian: {H_saddle}")  # [[2, 0], [0, -2]] -- mixed signs
print(f"Bowl Hessian:   {H_bowl}")    # [[2, 0], [0, 2]]  -- both positive
```

La réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de réaction de la réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction

### 步骤 7: Application réelle Tayler近似(Approximation de Taylor en action)

```python
import math

def taylor_approx(f, f_prime, f_double_prime, x0, h, order=2):
    result = f(x0)
    if order >= 1:
        result += f_prime(x0) * h
    if order >= 2:
        result += 0.5 * f_double_prime(x0) * h ** 2
    return result

x0 = 0.0
for h in [0.1, 0.5, 1.0, 2.0]:
    true_val = math.sin(h)
    t1 = taylor_approx(math.sin, math.cos, lambda x: -math.sin(x), x0, h, order=1)
    t2 = taylor_approx(math.sin, math.cos, lambda x: -math.sin(x), x0, h, order=2)
    print(f"h={h:.1f}  sin(h)={true_val:.4f}  order1={t1:.4f}  order2={t2:.4f}")
```

$x_0=0$ près,$\sin(x) \approx x$C'est une approche de la classe.$h$C'est très bien.$h$L'erreur de temps est évidente. Cela explique pourquoi la baisse du degré de formation est adaptée à un taux d'apprentissage plus faible: chaque étape est supposée assez précise.

### étape 8: utiliser ces connaissances pour le réseau neuronal

```python
import random

random.seed(42)

w = random.gauss(0, 1)
b = random.gauss(0, 1)
lr = 0.01

xs = [1.0, 2.0, 3.0, 4.0, 5.0]
ys = [3.0, 5.0, 7.0, 9.0, 11.0]

for epoch in range(200):
    total_loss = 0
    dw = 0
    db = 0
    for x, y in zip(xs, ys):
        pred = w * x + b
        error = pred - y
        total_loss += error ** 2
        dw += 2 * error * x
        db += 2 * error
    dw /= len(xs)
    db /= len(xs)
    total_loss /= len(xs)
    w -= lr * dw
    b -= lr * db
    if epoch % 40 == 0 or epoch == 199:
        print(f"epoch {epoch:3d}  w={w:.4f}  b={b:.4f}  loss={total_loss:.6f}")

print(f"\nLearned: y = {w:.2f}x + {b:.2f}")
print(f"Actual:  y = 2x + 1")
```

Chaque cycle d'entraînement basé sur des échelles suit ce processus: prédiction, perte de calcul, échelle de calcul, mise à jour de poids.

## 实际应用(Utilisez-le)

Utilisez NumPy pour réaliser la même opération, code plus simple, vitesse aussi plus rapide:

```python
import numpy as np

x = np.array([1, 2, 3, 4, 5], dtype=float)
y = np.array([3, 5, 7, 9, 11], dtype=float)

w, b = np.random.randn(), np.random.randn()
lr = 0.01

for epoch in range(200):
    pred = w * x + b
    error = pred - y
    loss = np.mean(error ** 2)
    dw = np.mean(2 * error * x)
    db = np.mean(2 * error)
    w -= lr * dw
    b -= lr * db

print(f"Learned: y = {w:.2f}x + {b:.2f}")
```

Vous avez déjà réalisé la baisse de la échelle depuis zéro. PyTorch calculera automatiquement la échelle, mais le cycle actualisé est complètement le même.

## 练习(Les exercices)

1. 通过两次调用 `numerical_derivative` réaliser `numerical_second_derivative(f, x)`, la vérification $x^3$Dans le$x=2$Le nombre de la seconde phase est de 12
2. Avec des degrés de descente à la recherche$f(x, y) = (x - 3)^2 + (y + 1)^2$La valeur minimale, à partir de$(0, 0)$开始, les résultats devraient être reçus $(3, -1)$Il y a une autre.
3. Pour le cycle de dégradation du degré de dégradation du degré de dégradation du degré de dégradation du degré de dégradation du degré de dégradation du degré de dégradation du degré de dégradation du degré de dégradation du degré de dégradation du degré de dégradation du degré de dégradation du degré de dégradation du degré de dégradation du degré de dégradation du degré de dégradation du degré de dégradation du degré de dégradation du degré de dégradation du degré de dégradation du degré de dégradation du degré de dégradation du degré de dégradation du degré de dégradation du degré de dégradation du degré de dégradation du degré de dégradation du degré de dégradation du degré de dégradation du degré de dégradation du degré de dégradation du degré de dégradation du degré de dégradation du degré de dégradation du degré de dégradation du degré de dégradation du degré de dégradation du degré de dégradation du degré de dégradation du degré de dégradation du degré de dégradation du degré.$f(x) = x^4 - 3x^2$, par rapport à la vitesse de réception de l'immobilité.

### 提示(Des conseils)

**练习 1。** définir un retour `numerical_derivative(f, x)`de la fonction d'aide, puis de nouveau transmettre cette fonction d'aide`numerical_derivative`Si le résultat est bruyant, les deux modifications sont utilisées avec un plus grand rythme.`h=1e-4`); dans $x=2$La valeur doit être proche de 12

**练习 2。**- Je suis en train de faire une petite histoire.$(2(x - 3), 2(y + 1))$ou utiliser `numerical_gradient`, et de$(0, 0)$开始调用 `gradient_descent_nd`◊ chaque 10 étapes imprimées une fois sur la position du point; il doit être orienté vers $(3, -1)$Movement, et les pertes doivent diminuer à près de 0 

**练习 3。**维护一个速度变量 `v`, selon `v = momentum * v - lr * grad`更新, puis sera `v`À plus`x`上── chaque méthode statistique rend la gradience proche de 0 des étapes nécessaires; la valeur minimale se trouve dans $x = \pm\sqrt{1.5} \approx \pm 1.225$Il y a une autre.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 准确含义 |
|------|----------------|----------------------|
| 导数（Derivative） | “斜率” | 函数在某点的变化率，表示输入每变化一个单位，输出会变化多少。 |
| 偏导数（Partial derivative） | “对一个变量求导” | 固定其他变量，对其中一个变量求得的导数。 |
| 梯度（Gradient） | “上升最快的方向” | 所有偏导数组成的向量，指向函数增长最快的方向。 |
| 梯度下降（Gradient descent） | “下坡” | 从参数中减去梯度乘以学习率，以降低损失，是神经网络训练的核心。 |
| 学习率（Learning rate） | “步长” | 控制每次梯度下降步幅的标量，太大易发散，太小则收敛慢。 |
| 链式法则（Chain rule） | “导数相乘” | 复合函数的求导规则：$\frac{df}{dx} = \frac{df}{dg} \cdot \frac{dg}{dx}$，是反向传播的数学基础。 |
| 雅可比矩阵（Jacobian） | “导数矩阵” | 向量到向量函数中，所有输出对所有输入的偏导数组成的矩阵。 |
| 数值导数（Numerical derivative） | “有限差分（Finite differences）” | 计算两个相邻点的函数值，再通过两点间斜率近似导数。 |
| 反向传播（Backpropagation） | “反向模式自动微分（Reverse-mode autodiff）” | 利用链式法则，从输出到输入逐层计算梯度，是神经网络学习的机制。 |
| 海森矩阵（Hessian） | “二阶导数矩阵” | 所有二阶偏导数组成的矩阵，描述函数曲率；驻点处海森矩阵正定，表示局部最小值。 |
| 泰勒级数（Taylor series） | “多项式近似” | 利用导数近似某点附近的函数：$f(x+h) \approx f(x) + f'(x)h + \frac{1}{2}f''(x)h^2 + \cdots$ 有助于理解梯度下降和牛顿法。 |
| 积分（Integral） | “曲线下面积” | 某个量在区间上的累积；机器学习中用积分定义概率、期望值和 KL 散度。 |

## 延伸阅读(Profondir la lecture)

- [3Blue1Brown：微积分的本质（Essence of Calculus）](https://www.3blue1brown.com/topics/calculus): établir la loi du nombre de directions, du calcul et de la chaîne
- [斯坦福 CS231n：反向传播（Backpropagation）](https://cs231n.github.io/optimization-2/): gradience comment se déplace le réseau neurologique à chaque niveau
