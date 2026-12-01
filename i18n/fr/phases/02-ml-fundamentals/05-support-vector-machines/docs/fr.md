# 支持向量机(Machines de support pour les vecteurs)

> C'est la plus large rue entre les deux catégories.

**Type:** Build
**Language:**Python
**Prerequisites:** 阶段 1（第 08 课优化、第 14 课范数与距离、第 18 课凸优化）
**Time:** ~90 分钟

## Objectifs d'apprentissage)

- Utilisation de la perte de couche, à la baisse de la température dans la forme originale, à partir de zéro réalisation de la ligne de support de la température
- 解释最大间隔原则,并从训练好的模型中识别支持向量
- Comparer nucléaire linéaire, nucléaire multi-étoiles et nucléaire RBF, expliquer comment éviter une projection de haute dimension apparente
-  évaluer le poids entre la largeur d'intervalle et la classe d'erreur contrôlée par les paramètres C

## 问题(Le problème)

Vous avez deux types de points de données, vous devez dessiner une ligne droite (ou un superplane, un hyperplane) pour les séparer.

选择间隔 (marge) le plus grand de la ligne de démarche.

Cette intuition a donné lieu à la machine à vecteurs de support (SVM), l'un des algorithmes les plus élégants de la forme mathématique de l'apprentissage automatique. Avant l'émergence de l'apprentissage profond, la SVM était une méthode de catégorie dominante.

SVM et étape 1  direct相连: son optimisation est de la conquête  (第 18 课),间隔通过范数  (Norme) 量  (第 14 课), nuclear techniques  (Kernel Trick) 利用点积处理非线性边界,无需实际在高维空间中计算

## 概念(Le concept)

### Le classifiateur de marge maximale)

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $y_i \in \lbrace -1, +1 \rbrace$, caractéristique$x_i$◊ Nous espérons trouver des super-planes séparées$w^T x + b = 0$Il y a une autre.

 $x_i$À une distance de:

```math
\text{distance} = \frac{\lvert w^T x_i + b \rvert}{\lVert w \rVert}
```

Pour le vrai, il y a.$y_i (w^T x_i + b) > 0$ La largeur de l'intervalle est égale à deux fois la distance entre le super-plan et le point le plus proche de chaque côté.

```mermaid
graph LR
    subgraph Margin["间隔（Margin）"]
        direction TB
        A["w^T x + b = +1"] ~~~ B["w^T x + b = 0"] ~~~ C["w^T x + b = -1"]
    end
    D["+ 类数据点"] --> A
    E["- 类数据点"] --> C
    B --- F["决策边界"]
```

优化问题为:

```math
\begin{aligned}
\text{maximize} \quad & \frac{2}{\lVert w \rVert} \quad \text{(the margin width)} \\
\text{subject to} \quad & y_i (w^T x_i + b) \ge 1 \quad \text{for all } i
\end{aligned}
```

Également, à la moindre valeur.$\lVert w \rVert^2$Pour le mieux:

```math
\begin{aligned}
\text{minimize} \quad & \frac{1}{2} \lVert w \rVert^2 \\
\text{subject to} \quad & y_i (w^T x_i + b) \ge 1 \quad \text{for all } i
\end{aligned}
```

C'est un programme quadratique convexe avec un seul détail.$y_i (w^T x_i + b) = 1$Les points de support ne changent pas, si seulement ils décident de la décision.

### 支持向量:关键的少数(Vécteurs de soutien: les quelques critiques)

```mermaid
graph TD
    subgraph Classification["分类（Classification）"]
        SV1["支持向量（+ 类）<br>y(w'x+b) = 1"] --- DB["决策边界<br>w'x+b = 0"]
        DB --- SV2["支持向量（- 类）<br>y(w'x+b) = 1"]
    end
    O1["其他 + 类点<br>（不影响边界）"] -.-> SV1
    O2["其他 - 类点<br>（不影响边界）"] -.-> SV2
```

La plupart des points de formation ne sont pas importants, seulement le support du groupe est important.

Le nombre de volumes de support donne également une limite d'erreur de généralisation.

### 软间隔:用 C 参数处理噪声(Marge doux: traitement du bruit avec le paramètre C)

Les données réelles sont très peu entièrement disponibles. Certains points peuvent se situer sur le côté de la frontière, ou se situer à l'intérieur de l'intervalle.

```math
\begin{aligned}
\text{minimize} \quad & \frac{1}{2} \lVert w \rVert^2 + C \sum_i \xi_i \\
\text{subject to} \quad & y_i (w^T x_i + b) \ge 1 - \xi_i \\
& \xi_i \ge 0 \quad \text{for all } i
\end{aligned}
```

松变量 $\xi_i$衡量点 $i$违反间隔约束的程度──$C$ contrôler ce pouvoir:

| $C$ 值 | 行为 |
|---------|----------|
| 大 $C$ | 重罚违约。间隔窄，误分类少。过拟合 |
| 小 $C$ | 允许更多违约。间隔宽，误分类多。欠拟合 |

$C$Avec une force normale à la contre-comparation.$C$= 弱正则化──小 $C$= 强正则化。

### 合页损失:SVM 的损失函数(perte de l'escargot: la fonction de perte de l'SVM)

软间隔 SVM peut être modifié pour l'optimisation sans restriction:

```math
\text{minimize} \quad \frac{1}{2} \lVert w \rVert^2 + C \sum_i \max(0, 1 - y_i (w^T x_i + b))
```

Parmi eux $\max(0, 1 - y_i f(x_i))$C'est le cas de la perte de l'encombrement.

```
单个点的合页损失：

loss
  |
  | \
  |  \
  |   \
  |    \
  |     \_______________
  |
  +-----|-----|-------->  y * f(x)
       0     1

y*f(x) >= 1 时损失为零（分类正确，位于间隔之外）。
y*f(x) < 1 时施加线性惩罚。
```

Comparaison avec la perte logique

```math
\begin{aligned}
\text{Hinge:} \quad & \max(0, 1 - y f(x)) && \text{Hard cutoff at margin} \\
\text{Logistic:} \quad & \log(1 + \exp(-y f(x))) && \text{Smooth, never exactly zero}
\end{aligned}
```

合页损失产生稀疏解(Sparse Solution), seulement contributions de soutien à la quantité non-zero;;

### Utilisation de la formation de la SVM (trainage de la SVM linéaire avec descente de la gradience)

Les résultats de la formation sont les suivants:

```math
\begin{aligned}
& L(w, b) = \frac{\lambda}{2} \lVert w \rVert^2 + \frac{1}{n} \sum_i \max(0, 1 - y_i (w^T x_i + b)) \\[6pt]
& \text{Gradient with respect to } w\text{:} \\
& \quad \text{If } y_i (w^T x_i + b) \ge 1\text{:} \quad \frac{\partial L}{\partial w} = \lambda w \\
& \quad \text{If } y_i (w^T x_i + b) < 1\text{:} \quad \frac{\partial L}{\partial w} = \lambda w - y_i x_i \\[6pt]
& \text{Gradient with respect to } b\text{:} \\
& \quad \text{If } y_i (w^T x_i + b) \ge 1\text{:} \quad \frac{\partial L}{\partial b} = 0 \\
& \quad \text{If } y_i (w^T x_i + b) < 1\text{:} \quad \frac{\partial L}{\partial b} = -y_i
\end{aligned}
```

Ceci est appelé forme originale (Fomulation primale) ⋅$O(n \cdot d)$, parmi lesquels $n$C'est le nombre de personnes,$d$Il est très facile de trouver des données de grande taille.

### À偶形式与核技巧 (la double formulation et le truc du noyau)

La réponse à la question de la LCM est:

```math
\begin{aligned}
\text{maximize} \quad & \sum_i \alpha_i - \frac{1}{2} \sum_{i,j} \alpha_i \alpha_j y_i y_j (x_i \cdot x_j) \\
\text{subject to} \quad & 0 \le \alpha_i \le C \\
& \sum_i \alpha_i y_i = 0
\end{aligned}
```

Les questions par défaut ne concernent que les points entre les points de données.$x_i \cdot x_j$这是关键:把每个点积替换为核函数 (Fonction du noyau)$K(x_i, x_j)$,SVM est capable d'apprendre les frontières non-linéaires sans avoir à changer de calcul.

```math
\begin{aligned}
\text{Linear kernel:} \quad & K(x, z) = x \cdot z \\
\text{Polynomial kernel:} \quad & K(x, z) = (x \cdot z + c)^d \\
\text{RBF (Gaussian):} \quad & K(x, z) = \exp(-\gamma \lVert x - z \rVert^2)
\end{aligned}
```

径向基函数核 (RBF) va cartographier les données jusqu'à un espace de dimension illimitée.

```mermaid
graph LR
    subgraph "Input Space (not separable)" ["输入空间（不可分）"]
        A["二维数据点<br>圆形边界"]
    end
    subgraph "Feature Space (separable)" ["特征空间（可分）"]
        B["更高维的数据点<br>线性边界"]
    end
    A -->|"核技巧<br>K(x,z) = phi(x).phi(z)"| B
```

Le nucléaire n'a pas besoin d'entrer dans l'espace, il peut calculer les points de cet espace.$D$维输入上 $d$La première est la conception de la structure nucléaire.$O(D^d)$维,而计算 $K(x, z)$Il suffit de le faire.$O(D)$Le temps.

### Utilisé pour le SVM du retour

支持向量回归(Support Vector Regression,SVR) autour des données qui s'adaptent à une largeur$\epsilon$Les points de perte de l'intérieur du tube sont à zéro, les points extérieurs sont punis par la ligne.

```math
\begin{aligned}
\text{minimize} \quad & \frac{1}{2} \lVert w \rVert^2 + C \sum_i (\xi_i + \xi_i^*) \\
\text{subject to} \quad & y_i - (w^T x_i + b) \le \epsilon + \xi_i \\
& (w^T x_i + b) - y_i \le \epsilon + \xi_i^* \\
& \xi_i, \xi_i^* \ge 0
\end{aligned}
```

$\epsilon$参数 contrôler la largeur du tuyau, plus large du tuyau, plus petit du support, plus étroit du tuyau, plus étroit du support, plus étroit du support.

### Pourquoi les SVM sont-ils encore en profondeur et quand ils gagnent-ils encore ?

De la fin des années 1990 au début des années 2010, la SVM a dépassé la moyenne de ses capacités de profondeur en raison des raisons suivantes:

| 因素 | SVM | 深度学习（Deep Learning） |
|--------|------|---------------|
| 特征工程 | 需要 | 学习特征 |
| 可扩展性 | 核方法为 $O(n^2)$ 到 $O(n^3)$ | SGD 每轮为 $O(n)$ |
| 图像/文本/音频 | 需要手工特征 | 从原始数据学习 |
| 大数据集（>100k） | 慢 | 扩展性好 |
| GPU 加速 | 收益有限 | 大幅提速 |

La situation suivante est encore favorable:
- Petit ensemble de données, plusieurs centaines à plusieurs milliers d'échantillons
- High-level rare data, comme l'utilisation du texte des caractéristiques du TF-IDF
- 需要数学保证,如间隔界(Limités de marge)
- Il faut tout faire pour réduire le temps d'entraînement.
- 间隔结构清楚的二分类
- 异常检测(Détection de l'anomalie), utiliser un seul type de SVM(Un seul type de SVM)

```figure
svm-margin
```

## 动手实现(Cachez-le)

### 第 1 步:合页损失与梯度 (perte de la coulée et la dégradation)

Précédent: calculer la perte de couche d'un lot et sa dégradation.

```python
def hinge_loss(X, y, w, b):
    n = len(X)
    total_loss = 0.0
    for i in range(n):
        margin = y[i] * (dot(w, X[i]) + b)
        total_loss += max(0.0, 1.0 - margin)
    return total_loss / n
```

### Par exemple, le niveau de la vitesse de débit est de 0,7 °C.

Le plus petit des problèmes de formation est le manque de formation.

```python
class LinearSVM:
    def __init__(self, lr=0.001, lambda_param=0.01, n_epochs=1000):
        self.lr = lr
        self.lambda_param = lambda_param
        self.n_epochs = n_epochs
        self.w = None
        self.b = 0.0

    def fit(self, X, y):
        n_features = len(X[0])
        self.w = [0.0] * n_features
        self.b = 0.0

        for epoch in range(self.n_epochs):
            for i in range(len(X)):
                margin = y[i] * (dot(self.w, X[i]) + self.b)
                if margin >= 1:
                    self.w = [wj - self.lr * self.lambda_param * wj
                              for wj in self.w]
                else:
                    self.w = [wj - self.lr * (self.lambda_param * wj - y[i] * X[i][j])
                              for j, wj in enumerate(self.w)]
                    self.b -= self.lr * (-y[i])

    def predict(self, X):
        return [1 if dot(self.w, x) + self.b >= 0 else -1 for x in X]
```

### 第 3 步: fonctions nucléaires

实现线性核、多项式核和 RBF 核──

```python
def linear_kernel(x, z):
    return dot(x, z)

def polynomial_kernel(x, z, degree=3, c=1.0):
    return (dot(x, z) + c) ** degree

def rbf_kernel(x, z, gamma=0.5):
    diff = [xi - zi for xi, zi in zip(x, z)]
    return math.exp(-gamma * dot(diff, diff))
```

### Section 4 步:间隔与支持向量识别 (identification des vecteurs de marge et de support)

                                                                                                                                                                                                                                                              

```python
def find_support_vectors(X, y, w, b, tol=1e-3):
    support_vectors = []
    for i in range(len(X)):
        margin = y[i] * (dot(w, X[i]) + b)
        if abs(margin - 1.0) < tol:
            support_vectors.append(i)
    return support_vectors
```

包含全部演示的完整实现见 `code/svm.py`Il y a une autre.

## 实际应用(Utilisez-le)

Utilisez le scikit-learn:

```python
from sklearn.svm import SVC, LinearSVC, SVR
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import Pipeline

clf = Pipeline([
    ("scaler", StandardScaler()),
    ("svm", SVC(kernel="rbf", C=1.0, gamma="scale")),
])
clf.fit(X_train, y_train)
print(f"Accuracy: {clf.score(X_test, y_test):.4f}")
print(f"Support vectors: {clf['svm'].n_support_}")
```

important: entraînement SVM                                                                                                                                                                                                                                                           $\lVert w \rVert$Les caractéristiques non agrandieuses seront déformées.

对于大数据集,使用 `LinearSVC`(original, chaque tour $O(n \cdot d)$, à propos de $n$Pour la ligne), plutôt que `SVC`(à titre figurant,$O(n^2)$À la$O(n^3){}$):

```python
from sklearn.svm import LinearSVC

clf = Pipeline([
    ("scaler", StandardScaler()),
    ("svm", LinearSVC(C=1.0, max_iter=10000)),
])
```

## 练习(Les exercices)

1. Il est également possible de faire une analyse de la valeur de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image.

2. Dans le contenu de données$C$De 0,001 à 1000.$C$值绘制决策边界,观察宽间隔 (缺拟合) 转变 (过拟合) 转变 (缺拟合) 转变 (缺拟合) 转变) 转变 (过拟合) 转变 (过拟合) 转变) 转变 (过拟合) 转变 (过拟合) 转变) 转变 (过拟合) 转变 (过拟合) 转变) 转变 (过拟合) 转变 (过拟合) 转变) 转变 (过拟合) 转变 (过拟合) 转变) 转变 (过拟合) 转变 (过拟分) 转变) 转变 (过拟合) 转变 (过拟合) 转变) 转变 (过拟合) 转变) 转变 (过拟合) 转变) 转变 (过拟合) 转变) 转变 (过拟合) 转变)

3. Créer des classes frontalières en un ensemble de données en forme ronde et non linéaire, démontrer les défaillances de la SVM linéaire.

4. Dans le même ensemble de données, comparé par rapport à la perte de page et à la perte logique, le train de SVM et de retour logique, plusieurs des modèles statistiques contribuent à la limite de décision, à savoir la comparaison entre le courant et le point de propriété.

5. ¢ réaliser la RSE, utiliser l'epsilon ¢ non sensible$y = \sin(x) + \text{noise}$, autour du plan de prévision des tuyaux d'épsilon,并突出标记支持向量,即管道外的点──

## 关键术语(Conditions clés)

| 术语 | 实际含义 |
|------|----------------------|
| 支持向量（Support Vectors） | 距决策边界最近的训练点，只有它们决定超平面 |
| 间隔（Margin） | 决策边界与最近支持向量之间的距离，SVM 将其最大化 |
| 合页损失（Hinge Loss） | $\max(0, 1 - y f(x))$。分类正确且在间隔外时为零，否则线性惩罚 |
| C 参数（C Parameter） | 权衡间隔宽度与分类错误。大 $C$ = 窄间隔，小 $C$ = 宽间隔 |
| 软间隔（Soft Margin） | 通过松弛变量允许违反间隔约束的 SVM 形式，用于不可分数据 |
| 核技巧（Kernel Trick） | 无须显式映射到高维特征空间，即可计算该空间中的点积 |
| 线性核（Linear Kernel） | $K(x, z) = x \cdot z$。等价于标准点积，用于线性可分数据 |
| RBF 核（RBF Kernel） | $K(x, z) = \exp(-\gamma \Vert x-z \Vert^2)$。映射到无限维，学习任意平滑边界 |
| 多项式核（Polynomial Kernel） | $K(x, z) = (x \cdot z + c)^d$。映射到由多项式组合构成的特征空间 |
| 对偶形式（Dual Formulation） | 将 SVM 问题改写为仅依赖数据点间点积的形式，使核方法成为可能 |
| 支持向量回归（Support Vector Regression，SVR） | 围绕数据拟合 epsilon 管道，内部点的损失为零 |
| 松弛变量（Slack Variables） | $\xi_i$：衡量某点违反间隔约束的程度。分类正确且位于间隔外时为零 |
| 最大间隔（Maximum Margin） | 选择使到每个类别最近点的距离最大的超平面的原则 |

## 延伸阅读(Profondir la lecture)

- [Vapnik：统计学习理论的本质（The Nature of Statistical Learning Theory，1995）](https://link.springer.com/book/10.1007/978-1-4757-3264-1)Les résultats de l'étude de la base de la SVM et de la statistique
- [Cortes 与 Vapnik：支持向量网络（Support-vector networks，1995）](https://link.springer.com/article/10.1007/BF00994018):SVM 的原始论文
- [Platt：序列最小优化（Sequential Minimal Optimization，1998）](https://www.microsoft.com/en-us/research/publication/sequential-minimal-optimization-a-fast-algorithm-for-training-support-vector-machines/): rendre l'entraînement SVM utilisable dans la pratique de l'algorithme SMO
- [scikit-learn SVM 文档（documentation）](https://scikit-learn.org/stable/modules/svm.html): contenant des directives pratiques pour réaliser les détails
- [LIBSVM：支持向量机库（A Library for Support Vector Machines）](https://www.csie.ntu.edu.tw/~cjlin/libsvm/): La plupart des SVM 实现背后的C++ 库
