# K-Victoires et distances les plus proches)

> 存储全部数据,通过查看邻居来预测―― c'est le plus simple et le plus efficace des algorithmes――

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 1（第 14 课范数与距离）
**Time:** ~90 分钟

## Objectifs d'apprentissage)

- De la réalisation à zéro configuration K ̊ soutien à la distance de la participation au vote
- Comparer L1、L2、Ystrings à la distance de l'équation, pour choisir la mesure appropriée pour un type de données donné
- Expliquer la dimension catastrophe,并 montrer pourquoi KNN est en train de se dégrader dans l'espace
- Construire pour la recherche de proximité de KD  arbres, analyser ce qui est mieux que la recherche de violence

## 问题(Le problème)

Vous avez un ensemble de données. Lorsque un nouveau point de données arrive, vous devez le classer ou le prévoir. Vous n'avez pas besoin de lire des paramètres de retour de ligne ou SVM, mais si vous trouvez le K le plus proche du nouveau point, laissez-les voter.

C'est le K proche voisin (K-nearest neighbors, KNN) ⋅ pas de phase de formation, pas de paramètres de formation, pas de fonction de perte minimale ⋅ vous stockez tout le train, en prévision de temps de calcul de distance ⋅

Il semble simple et impossible de l'utiliser, mais sur de nombreux problèmes, en particulier sur les petits ensembles de données, la compétitivité de la KNN dépasse l'intuition.

KNN est également connu sous différents noms dans les différents angles de l'IA moderne.

## 概念(Le concept)

### KNN 如何工作(Comment fonctionne le KNN)

 donné avec un point de référence et un nouveau point de recherche:

1.  calculer la distance entre chaque point de recherche et le centre de données
2. 按距离排序
3. 取最近的 K 个点
4. 分类时: pour K 个邻居 faire la majorité du vote
5. Retour en temps: moyenne de valeur de K 个邻居

```mermaid
graph TD
    Q["查询点 ?"] --> D["计算到所有<br>训练点的距离"]
    D --> S["按距离排序"]
    S --> K["选择最近的 K 个"]
    K --> C{"分类<br>还是回归？"}
    C -->|分类| V["多数投票"]
    C -->|回归| A["取平均值"]
    V --> P["预测"]
    A --> P
```

C'est le tout. Il n'y a pas besoin de se préparer.

### 选择 K(Choisir K)

K est le seul superparamètre, contrôlant le poids du parcours et du parcours:

| K | 行为 |
|---|----------|
| $K = 1$ | 决策边界跟随每个点。训练误差为零，方差高，会过拟合 |
| 小 K（3–5） | 对局部结构敏感，可以捕捉复杂边界 |
| 大 K | 边界更平滑，对噪声更稳健，可能欠拟合 |
| $K = N$ | 对每个点都预测多数类，偏差最大 |

Pour le$N$个点的数据集, toujours depuis $K = \sqrt{N}$开始──二分类使用奇数 K,避免平票──

```mermaid
graph LR
    subgraph "K=1 (overfitting)" ["K=1（过拟合）"]
        A["锯齿状边界<br>跟随每个点"]
    end
    subgraph "K=15 (good)" ["K=15（良好）"]
        B["平滑边界<br>捕捉真实模式"]
    end
    subgraph "K=N (underfitting)" ["K=N（欠拟合）"]
        C["平坦边界<br>预测多数类"]
    end
    A -->|"增大 K"| B -->|"增大 K"| C
```

### 距离度量(métres de distance)

La distance définit la fonction de proximité. Les différentes dimensions sont obtenues par des voisins différents, et les résultats sont obtenus par des prévisions différentes.

默认使用 **L2 欧氏距离（Euclidean Distance）**, à une distance directe.

```math
d(a, b) = \sqrt{\sum_i (a_i - b_i)^2}
```

Il est sensible aux caractéristiques de la mesure.

**L1 曼哈顿距离（Manhattan Distance）**Il ne s'oppose pas à la différence de valeur par carré, de sorte qu'il est plus capable de résister à la différence de valeur par rapport à L2.

```math
d(a, b) = \sum_i \lvert a_i - b_i \rvert
```

**余弦距离（Cosine Distance）**La mesure de la taille, l'ignorance de la longueur, est essentielle pour le texte et l'intégration de données.

```math
d(a, b) = 1 - \frac{a \cdot b}{\lVert a \rVert \, \lVert b \rVert}
```

**闵可夫斯基距离（Minkowski Distance）**Utilisez les paramètres $p$L1 et L2 sont publiés.

```math
\begin{aligned}
& d(a, b) = \left( \sum_i \lvert a_i - b_i \rvert^p \right)^{1/p} \\[6pt]
& p=1\text{: Manhattan} \\
& p=2\text{: Euclidean} \\
& p \to \infty\text{: Chebyshev (max absolute difference)}
\end{aligned}
```

选择哪种度取决于数据:

| 数据类型 | 最佳度量 | 原因 |
|-----------|------------|-----|
| 数值特征，尺度相近 | L2（欧氏距离） | 默认选择，适用于空间数据 |
| 数值特征，存在异常值 | L1（曼哈顿距离） | 稳健，不放大大差值 |
| 文本嵌入 | 余弦距离 | 模长是噪声，方向表达含义 |
| 高维稀疏数据 | 余弦距离或 L1 | L2 受维度灾难影响 |
| 混合类型 | 自定义距离 | 按特征类型组合度量 |

### 加权 KNN(Pégié KNN)

La norme KNN donne le même poids à tous les voisins K, mais une distance de 0,1 voisins doit être plus importante que la distance de 5,0 voisins.

**距离加权 KNN（Distance-weighted KNN）** selon le nombre de références attribuées à chaque voisin:

```math
\begin{aligned}
& \text{weight}_i = \frac{1}{\text{distance}_i + \epsilon} \\[6pt]
& \text{For classification: weighted vote} \\
& \text{For regression: weighted average} = \frac{\sum_i w_i y_i}{\sum_i w_i}
\end{aligned}
```

$\epsilon$Utilisé pour éviter la refonte complète des points de recherche et de formation à zéro.

Le K est plus insensé au choix de K, car, de toute façon, la contribution du voisin éloigné est très faible.

### La malédiction de la dimensionnalité

KNN en haute dimension spatiale détérioration des performances. Ce n'est pas une inquiétude équivoque, mais un fait mathématique.

**问题 1：距离趋同。**Lorsque la dimension augmente, la distance maximale et la distance minimale se rapprochent de 1. Tous les points de recherche deviennent les mêmes.

```
在 d 维空间中，对于均匀随机点：

d=2:    max_dist / min_dist = 变化范围很大
d=100:  max_dist / min_dist ~ 1.01
d=1000: max_dist / min_dist ~ 1.001

所有距离几乎相同时，“最近”就失去了意义。
```

**问题 2：体积爆炸。**Pour trouver K dans une zone de données fixe, il faut élargir le demi-domaine de recherche, couvrir une proportion beaucoup plus importante de l'espace de caractéristiques.

**问题 3：角落占主导。**Dans les unités superquadrate, la plupart de l'épaisseur se concentre près du coin, et non au centre.

Le résultat réel est: le nombre de caractéristiques est de 20 à 50 en en interne, KNN est très efficace.

### KD 树: rapide recherche de voisinage le plus proche)

暴力 KNN  calculer la distance entre chaque point d'entraînement et chaque point d'interrogation$O(n \cdot d)$C'est trop lent pour les gros collections de données.

KD 树 (KD-tree) parallèlement à la caractéristique de l'axe de répartition de l'espace, chaque étage parallèlement à une dimension en milieu de la taille de la répartition.

```mermaid
graph TD
    R["在 x1 的 5.0 处划分"] -->|"x1 <= 5.0"| L["在 x2 的 3.0 处划分"]
    R -->|"x1 > 5.0"| RR["在 x2 的 7.0 处划分"]
    L -->|"x2 <= 3.0"| LL["叶节点：3 个点"]
    L -->|"x2 > 3.0"| LR["叶节点：4 个点"]
    RR -->|"x2 <= 7.0"| RL["叶节点：2 个点"]
    RR -->|"x2 > 7.0"| RRR["叶节点：5 个点"]
```

 recherchez le voisin le plus proche, parcourez le tronc jusqu'à ce que les points de recherche soient inclus, puis revenez, ne les examiner que dans les zones voisines qui peuvent contenir des points plus proches 

低维时平均查询时间为 $O(\log n)$Mais dans le haut de la maison.$d > 20$) ,KD 树退化为 $O(n)$Les références à l'élimination des références sont de plus en plus faibles.

### 球树:更适合中等维度(Ball trees: mieux pour les dimensions modérées)

球树 (Ball Tree) divisera les données en un ensemble de super-ballos, et non en un ensemble de boîtes.

Par rapport à KD 树:
- Dans le milieu de la taille (maximum de 50 dimensions)
- 能处理 non axé à structure
- Le corps est plus serré, la recherche peut couper plus de branches.

Les méthodes de recherche de la région de la région de la région de la Réunion (en anglais: KD 树和球树) sont précises.

### L'apprentissage paresseux contre l'apprentissage paresseux)

KNN est un apprenant inerte (Learning Machine): entraînement ne fonctionne pas, tout est effectué en prévision. La plupart des autres algorithmes (Line Return Machine, SVM, Networks) sont un apprenant actif (Learning Machine): entraînement: effectuer des calculs importants, construire un modèle, puis prévoir rapidement.

| 维度 | 惰性学习（KNN） | 急切学习（SVM、神经网络） |
|--------|------------|------------------------|
| 训练时间 | $O(1)$，只存储数据 | $O(n \cdot \text{epochs})$ |
| 预测时间 | 每次查询 $O(n \cdot d)$ | $O(d)$ 或 $O(\text{parameters})$ |
| 预测时内存 | 存储整个训练集 | 只存储模型参数 |
| 适应新数据 | 立即添加点 | 重新训练模型 |
| 决策边界 | 隐式，实时计算 | 显式，训练后固定 |

L'inertesse de l'apprentissage s'adapte aux situations suivantes:
- Les données sont souvent modifiées, il n'y a pas besoin de recyclage
- Il faut seulement prévoir très peu de questions.
- HOPE entraînement temps pour zéro
- Les données sont assez petites, la violence est aussi rapide.

### Utilisé pour la régression)

Le KNN n'a pas fait de vote majoritaire, mais a atteint la moyenne de la valeur cible de K 个邻居.

```math
\begin{aligned}
& \text{prediction} = \frac{1}{K} \sum_{i \in K \text{ nearest neighbors}} y_i \\[6pt]
& \text{Or with distance weighting:} \\
& \text{prediction} = \frac{\sum_i w_i y_i}{\sum_i w_i} \quad \text{where } w_i = \frac{1}{\text{distance}_i + \epsilon}
\end{aligned}
```

Le KNN retour produit une prédiction de fréquence, une prédiction de fréquence, une prédiction de fréquence.

```figure
knn-smoothness
```

## 动手实现(Cachez-le)

### 第 1 步: fonction de distance

∞ réaliser la distance L1、L2、余弦和可夫斯基, avec la phase 1 第14 课直接接──

```python
import math

def l2_distance(a, b):
    return math.sqrt(sum((ai - bi) ** 2 for ai, bi in zip(a, b)))

def l1_distance(a, b):
    return sum(abs(ai - bi) for ai, bi in zip(a, b))

def cosine_distance(a, b):
    dot_val = sum(ai * bi for ai, bi in zip(a, b))
    norm_a = math.sqrt(sum(ai ** 2 for ai in a))
    norm_b = math.sqrt(sum(bi ** 2 for bi in b))
    if norm_a == 0 or norm_b == 0:
        return 1.0
    return 1.0 - dot_val / (norm_a * norm_b)

def minkowski_distance(a, b, p=2):
    if p == float('inf'):
        return max(abs(ai - bi) for ai, bi in zip(a, b))
    return sum(abs(ai - bi) ** p for ai, bi in zip(a, b)) ** (1 / p)
```

### 第 2 步:KNN 分类器与归归器(KNN classifiateur et régresseur)

Construire une KNN complète, soutenir la configuration de K ≠ distance de mesure, ainsi que la capacité de distance de choix ⋅

```python
class KNN:
    def __init__(self, k=5, distance_fn=l2_distance, weighted=False,
                 task="classification"):
        self.k = k
        self.distance_fn = distance_fn
        self.weighted = weighted
        self.task = task
        self.X_train = None
        self.y_train = None

    def fit(self, X, y):
        self.X_train = X
        self.y_train = y

    def predict(self, X):
        return [self._predict_one(x) for x in X]
```

### 第 3 步: pour une recherche efficace de KD 树(KD-arbre pour une recherche efficace)

De la conception à zéro, le nombre de centres de chaque dimension est réparti en

```python
class KDTree:
    def __init__(self, X, indices=None, depth=0):
        # Recursively partition the data
        self.axis = depth % len(X[0])
        # Split on median of the current axis
        ...

    def query(self, point, k=1):
        # Traverse to leaf, then backtrack
        ...
```

incluant toutes les méthodes et démonstrations de l'aide à la réalisation complète `code/knn.py`Il y a une autre.`code/knn.ts`est contenant la même fonction et l'expression de TypeScript 移植 version, utilisable `npx tsx code/knn.ts`Je suis en train de le faire.

### 第 4 步: attributs réduits

La KNN a besoin de caractéristiques réduites, car la distance entre les caractéristiques est sensible aux niveaux de caractéristiques.

```python
def standardize(X):
    n = len(X)
    d = len(X[0])
    means = [sum(X[i][j] for i in range(n)) / n for j in range(d)]
    stds = [
        max(1e-10, (sum((X[i][j] - means[j]) ** 2 for i in range(n)) / n) ** 0.5)
        for j in range(d)
    ]
    return [[((X[i][j] - means[j]) / stds[j]) for j in range(d)] for i in range(n)], means, stds
```

## 实际应用(Utilisez-le)

Utilisez le scikit-learn:

```python
from sklearn.neighbors import KNeighborsClassifier
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import Pipeline

clf = Pipeline([
    ("scaler", StandardScaler()),
    ("knn", KNeighborsClassifier(n_neighbors=5, metric="euclidean")),
])
clf.fit(X_train, y_train)
print(f"Accuracy: {clf.score(X_test, y_test):.4f}")
```

Les données sont assez grandes et les dimensions assez faibles, alors apprenez à utiliser automatiquement KD 树或球树──高维数据则返回暴力搜索──可以通过`algorithm`Le contrôle des paramètres

Pour les recherches de proximité à grande échelle (environ 1 million de km), utilisez la base de données FAISS、Annoy ou km:

```python
import faiss

index = faiss.IndexFlatL2(dimension)
index.add(embeddings)
distances, indices = index.search(query_vectors, k=5)
```

## 练习(Les exercices)

1. Dans le troisième classe 2D, réaliser KNN dans les trois classes.$K=1$- Je suis là.$K=5$- Je suis là.$K=15$et $K=N$Les changements de la prise de décision, observés de l'adaptation à l'inadaptation.

2. Les différences entre les 2,5,1050100500 dimensions de l'espace génèrent 1000 points aléatoires. Pour chaque dimension, calculer la distance maximale et minimale entre les deux dimensions, tracer la courbe de la valeur de la dimension avec la dimension changeante, démontrer la dimension catastrophe.

3. Comparer la distance de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation de l'équation

4. ¢ réaliser KD 树, contenant 1k ¢ 10k ¢ 100k ¢ points dans l'espace 2D ¢ 10D ¢ 50D ¢, mesurer et comparer avec le temps de recherche de recherche violente ¢ depuis combien de temps, KD 树 ne cesse de rechercher violente ¢ ?

5. Pour$y = \sin(x) + \text{noise}$构建加权 KNN 回归器──在 $K=3, 10, 30$Comparer avec les capacités non-augmentées, démontrer comment les capacités augmentées peuvent générer des prévisions plus équitables, en particulier dans les temps plus élevés.

## 关键术语(Conditions clés)

| 术语 | 实际含义 |
|------|----------------------|
| K 近邻（K-nearest Neighbors） | 找到距离查询最近的 K 个训练点来预测的非参数算法 |
| 惰性学习（Lazy Learning） | 训练时不计算，所有工作在预测时完成。KNN 是典型例子 |
| 急切学习（Eager Learning） | 训练时大量计算，构建紧凑模型。大多数机器学习算法属于此类 |
| 维度灾难（Curse of Dimensionality） | 高维中距离趋同，邻域扩大到覆盖大部分空间，使 KNN 失效 |
| KD 树（KD-tree） | 沿特征轴递归划分空间的二叉树，低维查询为 $O(\log n)$ |
| 球树（Ball Tree） | 嵌套超球体构成的树，在中等维度（最高约 50 维）中优于 KD 树 |
| 加权 KNN（Weighted KNN） | 按距离倒数赋予邻居权重，越近的邻居对预测影响越大 |
| 特征缩放（Feature Scaling） | 将特征归一到可比较的范围，KNN 等基于距离的方法需要这一步 |
| 多数投票（Majority Vote） | 统计 K 个邻居中哪个类别最常见，以此分类 |
| 暴力搜索（Brute Force Search） | 计算到每个训练点的距离，每次查询 $O(n \cdot d)$。精确，但 $n$ 大时很慢 |
| 近似最近邻（Approximate Nearest Neighbor） | 比精确搜索快得多地寻找近似最近点的算法，如 HNSW、LSH、IVF |
| 沃罗诺伊图（Voronoi Diagram） | 一种空间划分，每个区域包含距离某个训练点比其他训练点更近的所有点。$K=1$ 的 KNN 产生这种边界 |

## 延伸阅读(Profondir la lecture)

- [Cover 与 Hart：最近邻模式分类（Nearest Neighbor Pattern Classification，1967）](https://ieeexplore.ieee.org/document/1053964):KNN 基础论文, prouvant son taux d'erreur jusqu'à deux fois supérieur à celui de Bayes
- [Friedman、Bentley、Finkel：在对数期望时间内寻找最佳匹配的算法（An Algorithm for Finding Best Matches in Logarithmic Expected Time，1977）](https://dl.acm.org/doi/10.1145/355744.355745):KD 树原始论文
- [Beyer 等：“最近邻”何时有意义？（When Is "Nearest Neighbor" Meaningful?，1999）](https://link.springer.com/chapter/10.1007/3-540-49257-7_15): analyse formelle des catastrophes de proximité
- [scikit-learn 最近邻文档（Nearest Neighbors documentation）](https://scikit-learn.org/stable/modules/neighbors.html): contenant des algorithmes de sélection
- [FAISS：高效相似度搜索库（A Library for Efficient Similarity Search）](https://github.com/facebookresearch/faiss)Meta utilise la classe des milliards de recherches approximatives de la bibliothèque de recherche de la région la plus proche
