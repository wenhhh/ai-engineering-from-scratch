# 降维(Réduction de la dimensionnalité)

> La structure de haute dimension de données est reconnue sous un angle approprié.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 1，第 01 课（线性代数直觉）、第 02 课（向量、矩阵与运算）、第 03 课（特征值与特征向量）、第 06 课（概率与分布）
**Time:** ~90 分钟

## Objectifs d'apprentissage)

- À partir de zéro réalisation de l'analyse des composants principaux: analyse des composants principaux, PCA: centralisation des données, calcul des différences de répartition des matières, caractéristiques, décomposition et projection
- 使用解释方差比(Ratio de variance expliqué) vs. Elbow法(Métode du coude) Choisir la quantité de composants principaux
- Comparer les effets de la visualisation en deux dimensions des nombres MNIST avec PCA, t-SNE et UMAP, et leur équilibre
- 应用带径向基函数核(Radial Base Function,RBF) du PCA nucléaire, séparée du PCA standard 无法处理的非线性数据结构

## 问题(Le problème)

Dans votre centre de données, chaque échantillon a 784 caractéristiques. Elles peuvent être des valeurs de la image numérique écrites à la main, des niveaux d'expression des gènes ou des signaux de comportement des utilisateurs. Vous ne pouvez pas visualiser 784 dimensions, ne pouvez pas les dessiner, même pas imaginer dans votre cerveau.

Mais ces 784 caractéristiques sont très redoutables. La vraie information se trouve sur une petite surface de courbe.

La réduction est la recherche de cette plus petite surface de données. Elle réduit les 784 dimensions à 2 10 ou 50 dimensions, tout en conservant une structure importante.

## 概念(Le concept)

### La malédiction de la dimensionnalité

À mesure que la dimension augmente, trois facettes apparaissent.

**距离失去意义。**Dans l'espace haute, la distance entre deux points aléatoires est la même. Si chaque point est différent de l'autre, la recherche de voisinage ne fonctionnera pas.

```
维度         平均距离比（随机点之间的最大值/最小值）
2            ~5.0
10           ~1.8
100          ~1.2
1000         ~1.02
```

**体积集中在角落。** $d$维单位超立方体有 $2^d$个角──En 100 dimensions, presque tous les objets sont situés dans un coin éloigné du centre── les points de données sont dispersés à la périphérie, le modèle dans la région interne n'a pas assez de données──

**数据需求呈指数增长。**Pour maintenir la même densité de l'échantillon, de 2 dimensions à 20 dimensions signifie besoin.$10^{18}$倍的数据──数据永远不够──降低维度能使数据密度回到可用水平──

### PCA: chercher des directions importantes

L'analyse principale de l'analyse de la composition de l'ACP est de rechercher le plus grand axe de changement de données. Elle tourne en rotation, ce qui permet au premier axe de capturer le plus grand décalage, au second axe de capturer le plus grand décalage, en ce genre de propositions.

算法 comme ci-dessous:

```
1. 中心化数据             （每个特征减去其均值）
2. 计算协方差             （特征如何共同变化）
3. 特征分解               （寻找主要方向）
4. 按特征值排序           （方差最大的在前）
5. 投影                   （保留前 k 个特征向量，丢弃其余）
```

Pourquoi utiliser des caractéristiques de décomposition ? La matrice de covariance) est une matrice de couverture et de demi-équation.

```mermaid
graph LR
    A["原始数据（二维）\n数据同时沿\nx 和 y 方向分散"] -->|"PCA 旋转"| B["PCA 之后\nPC1 捕捉伸展方向的分布\nPC2 捕捉狭窄方向的分布\n丢弃 PC2 只损失少量信息"]
```

- **PCA 之前：**Les points de données sont répartis en direction de l'angle, à travers les axes x y y
- **PCA 之后：**坐标系旋转, faire PC1 à la plus grande direction de la différence de couche (extérieur), PC2 à la plus petite direction de la différence de couche (extrémité)
- **降维：** Perdre PC2  équivaut à projeter des données sur PC1, à perdre seulement une petite quantité d'informations

### 解释方差比(Référence de variance expliquée)

Chaque composant principal (composant principal) capture une partie de la différence totale, une différence d'explication vous dit que cette partie a beaucoup de différence.

```
主成分       特征值        解释方差比         累积值
PC1          4.73          0.473              0.473
PC2          2.51          0.251              0.724
PC3          1.12          0.112              0.836
PC4          0.89          0.089              0.925
...
```

Lorsque la différence d'explication cumulée atteint 0,95, les éléments principaux de l'information sont captés à 95%.

### 选择主成分数量 (Choisir le nombre de composants)

Trois stratégies:

1. **阈值。**Gardez suffisamment d'ingrédients principaux, expliquez 9095% de la différence.
2. **肘部法。** tracer les différences d'explication de chaque composant principal, chercher des positions de déclin rapide
3. **下游性能。**Utilisation de l'ACE pour le traitement, le traitement et l'analyse$k$Il est également possible de mesurer le taux de précision du modèle.$k$Il y a une autre.

### t-SNE: conserver les quartiers)

t-SNE) est spécialisé dans la conception visuelle. Il va être très large.

直觉是: dans l'espace initial, selon la répartition de probabilité de la distance calculée par rapport aux points. La probabilité de proximité est élevée, la probabilité de la distance est faible.

Le t-SNE est de la même nature que le t-SNE.
- Il peut se développer en PCA  intangibles de traitement de la complexité de flux (Multiple) ⋅
- Les différentes activités se déroulent de manière différente.
- 困惑度(perplexité) Paramètres contrôlent de considérer combien de voisins(
- La distance entre les sorties et les sorties n'a pas d'importance, seulement les sorties en elles-mêmes ont d'importance.
- Les données de grande taille sont plus lentes, plus complexes par défaut.$O(n^2)$Il y a une autre.

### UMAP:更快且更好地保留全局结构(UMAP: plus rapide, meilleure structure mondiale)

统一流形近似与投影 (Uniform Manifold Approximation and Projection, UMAP) est similaire à t-SNE, mais présente deux avantages:
- Il utilise des cartes proches approximatives, sans compter la distance.
- La structure globale est meilleure. Les positions relatives des sorties sont généralement plus significatives que les sorties.

UMAP dans le haut de l'espace construire le pouvoir de diagramme, Rechercher autant que possible de conserver le bas de l'échantillon.

关键参数:
- `n_neighbors`Le nombre de voisins définies est de plus en plus élevé.
- `min_dist`Le point de sortie est plus étroit.

### 如何选择方法(Quand utiliser lequel)

| 方法 | 使用场景 | 保留内容 | 速度 |
|--------|----------|-----------|-------|
| PCA | 训练前预处理 | 全局方差 | 快（精确），可处理数百万样本 |
| PCA | 快速探索性可视化 | 线性结构 | 快 |
| t-SNE | 可用于发表的二维图 | 局部邻域 | 慢（理想情况为 < 10k 样本） |
| UMAP | 大规模二维可视化 | 局部及部分全局结构 | 中等（可处理数百万样本） |
| PCA | 模型特征降维 | 按方差排序的特征 | 快 |
| t-SNE / UMAP | 理解簇结构 | 簇的分离情况 | 中等到慢 |

經驗法则: pré-traitement et compression de données à l'aide de PCA, nécessite une structure visible en utilisant t-SNE ou UMAP.

### 核主成分分析 (PCA du noyau)

標準PCA 尋找线性子空間,旋轉坐标系并丢棄坐标轴──但如果数据位于非线性流形上呢?

Le PCA nucléaire est utilisé dans l'espace de haute densité induit par la fonction nucléaire.

算法 comme ci-dessous:
1. 计算核矩阵 $K$, parmi lesquels $K_{ij} = k(x_i, x_j)$
2. Dans les caractéristiques de l'espace
3. La décomposition des matrices nucléaires après centralisation
4. Il y a quelques années,$1/\sqrt{\text{eigenvalue}}$缩放) est une projection

常见核函数:

| 核 | 公式 | 适用情况 |
|--------|---------|----------|
| 径向基函数（RBF，高斯） | $\exp(-\gamma \lVert x - y \rVert^2)$ | 多数非线性数据、光滑流形 |
| 多项式（Polynomial） | $(x \cdot y + c)^d$ | 多项式关系 |
| Sigmoid | $\tanh(\alpha x \cdot y + c)$ | 类似神经网络的映射 |

核 PCA et standards PCA

| 标准 | 标准 PCA | 核 PCA |
|-----------|-------------|------------|
| 数据结构 | 线性子空间 | 非线性流形 |
| 速度 | $O(\min(n^2 d, d^2 n))$ | $O(n^2 d + n^3)$ |
| 可解释性 | 主成分是特征的线性组合 | 主成分无法直接从特征角度解释 |
| 可扩展性 | 可处理数百万样本 | 核矩阵为 $n \times n$，受内存限制 |
| 重建 | 直接逆变换 | 需要原像近似（Pre-image Approximation） |

Le PCA standard les projette sur la même ligne, à l'exclusion de la classe. L'utilisation du PCA nucléaire RBF permet de cartographier le cercle intérieur et le cercle extérieur dans différentes régions, ce qui les rend linéaires.

### 重建误差 (erreur de reconstruction)

Comment ça fonctionne ? Pour réduire le 784 à 50 dimensions, qu'est-ce que tu as perdu ?

衡量重建差:
1. Pour projeter les données$k$维:$X_{\text{reduced}} = X W_k$
2. Je suis en train de faire une petite histoire.$\hat{X} = X_{\text{reduced}} W_k^T$
3. 计算均方误差 (Média erreur carré, MSE):$\text{mean}((X - \hat{X})^2)$

 Pour le PCA, il existe une relation simple entre les erreurs de reconstruction et les différences d'explication:

```math
\begin{aligned}
\text{Reconstruction error} &= \text{sum of eigenvalues NOT included} \\
\text{Total variance} &= \text{sum of ALL eigenvalues} \\
\text{Fraction lost} &= \frac{\text{sum of dropped eigenvalues}}{\text{sum of all eigenvalues}}
\end{aligned}
```

Chaque composant principal est expliqué en:

```math
\text{explained\_ratio}_k = \frac{\text{eigenvalue}_k}{\sum \text{all eigenvalues}}
```

Pour le nombre de composants principaux pour le long de l'axe, le nombre de composants principaux pour l'axe accumulé est le suivant:
- 曲线趋平处(收益递减)
- 累积方差越过值处(habituellement de 0,90 ou 0,95)
- Les performances des missions entrent dans la phase de la plateforme

Le poids de l'erreur ne peut être utilisé que pour sélectionner$k$, peut également être utilisé pour l'analyse des anomalies: l'échantillon de réconstruction de la différence élevée ne correspond pas à la valeur de l'écart de l'espace de formation.

```figure
pca-axes
```

## 动手实现(Cachez-le)

TypeScript 移植版 est disponible en ligne`code/dim_reduction.ts`◊MNIST 演示 nécessite un peu d'apprentissage, donc il fonctionne uniquement dans Python ◊

```bash
python3 code/dim_reduction.py
npx tsx code/dim_reduction.ts
```

### 第 1 步: de zéro réaliser PCA(Étapes 1: PCA à partir de zéro)

```python
import numpy as np

class PCA:
    def __init__(self, n_components):
        self.n_components = n_components
        self.components = None
        self.mean = None
        self.eigenvalues = None
        self.explained_variance_ratio_ = None

    def fit(self, X):
        self.mean = np.mean(X, axis=0)
        X_centered = X - self.mean

        cov_matrix = np.cov(X_centered, rowvar=False)

        eigenvalues, eigenvectors = np.linalg.eigh(cov_matrix)

        sorted_idx = np.argsort(eigenvalues)[::-1]
        eigenvalues = eigenvalues[sorted_idx]
        eigenvectors = eigenvectors[:, sorted_idx]

        self.components = eigenvectors[:, :self.n_components].T
        self.eigenvalues = eigenvalues[:self.n_components]
        total_var = np.sum(eigenvalues)
        self.explained_variance_ratio_ = self.eigenvalues / total_var

        return self

    def transform(self, X):
        X_centered = X - self.mean
        return X_centered @ self.components.T

    def fit_transform(self, X):
        self.fit(X)
        return self.transform(X)
```

### 第 2 步: dans le synthèse données sur test (étape 2: test sur les données synthétiques)

```python
np.random.seed(42)
n_samples = 500

t = np.random.uniform(0, 2 * np.pi, n_samples)
x1 = 3 * np.cos(t) + np.random.normal(0, 0.2, n_samples)
x2 = 3 * np.sin(t) + np.random.normal(0, 0.2, n_samples)
x3 = 0.5 * x1 + 0.3 * x2 + np.random.normal(0, 0.1, n_samples)

X_synthetic = np.column_stack([x1, x2, x3])

pca = PCA(n_components=2)
X_reduced = pca.fit_transform(X_synthetic)

print(f"Original shape: {X_synthetic.shape}")
print(f"Reduced shape:  {X_reduced.shape}")
print(f"Explained variance ratios: {pca.explained_variance_ratio_}")
print(f"Total variance captured: {sum(pca.explained_variance_ratio_):.4f}")
```

### 第 3 步:二维 MNIST 数字(Étape 3: Les chiffres MNIST en 2D)

```python
from sklearn.datasets import fetch_openml

mnist = fetch_openml("mnist_784", version=1, as_frame=False, parser="auto")
X_mnist = mnist.data[:5000].astype(float)
y_mnist = mnist.target[:5000].astype(int)

pca_mnist = PCA(n_components=50)
X_pca50 = pca_mnist.fit_transform(X_mnist)
print(f"50 components capture {sum(pca_mnist.explained_variance_ratio_):.2%} of variance")

pca_2d = PCA(n_components=2)
X_pca2d = pca_2d.fit_transform(X_mnist)
print(f"2 components capture {sum(pca_2d.explained_variance_ratio_):.2%} of variance")
```

### 第 4 步:与 sklearn比较(Étapes 4: Comparer avec sklearn)

```python
from sklearn.decomposition import PCA as SklearnPCA
from sklearn.manifold import TSNE

sklearn_pca = SklearnPCA(n_components=2)
X_sklearn_pca = sklearn_pca.fit_transform(X_mnist)

print(f"\nOur PCA explained variance:     {pca_2d.explained_variance_ratio_}")
print(f"Sklearn PCA explained variance: {sklearn_pca.explained_variance_ratio_}")

diff = np.abs(np.abs(X_pca2d) - np.abs(X_sklearn_pca))
print(f"Max absolute difference: {diff.max():.10f}")

tsne = TSNE(n_components=2, perplexity=30, random_state=42)
X_tsne = tsne.fit_transform(X_mnist)
print(f"\nt-SNE output shape: {X_tsne.shape}")
```

### 第 5 步:Umap比较(Étape 5: Comparation de l'Umap)

```python
try:
    from umap import UMAP

    reducer = UMAP(n_components=2, n_neighbors=15, min_dist=0.1, random_state=42)
    X_umap = reducer.fit_transform(X_mnist)
    print(f"UMAP output shape: {X_umap.shape}")
except ImportError:
    print("Install umap-learn: pip install umap-learn")
```

## 实际应用(Utilisez-le)

Utilisez le PCA comme pré-processage:

```python
from sklearn.decomposition import PCA as SklearnPCA
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score

X_train, X_test, y_train, y_test = train_test_split(
    X_mnist, y_mnist, test_size=0.2, random_state=42
)

results = {}
for k in [10, 30, 50, 100, 200]:
    pca_k = SklearnPCA(n_components=k)
    X_tr = pca_k.fit_transform(X_train)
    X_te = pca_k.transform(X_test)

    clf = LogisticRegression(max_iter=1000, random_state=42)
    clf.fit(X_tr, y_train)
    acc = accuracy_score(y_test, clf.predict(X_te))
    var_captured = sum(pca_k.explained_variance_ratio_)
    results[k] = (acc, var_captured)
    print(f"k={k:>3d}  accuracy={acc:.4f}  variance={var_captured:.4f}")
```

远未达到784维时, la performance est entrée dans la période de mise en place.

## 交付成果(Envoyez-le)

Le livre de la vie
- `outputs/skill-dimensionality-reduction.md`- pour une tâche déterminée, choisir les compétences adaptées à la technologie

## 练习(Les exercices)

1. 修改 PCA 类,使其支持 `inverse_transform` utiliser 10、50 和 200 composants principaux pour reconstruire le MNIST numéros, imprimer leurs propres erreurs de reconstruction avec la moyenne de la valeur de la différence de données d'origine)

2. Dans le même MNIST, séparément avec la confusion 5、30 和 100 运行 t-SNE── décrire comment la sortie change── Pourquoi la confusion affecte-t-elle la densité?

3. Prenez une qui contient 50 caractéristiques dont seulement 5 fournissent des données de données.`sklearn.datasets.make_classification`Il est également possible de vérifier si la différence de courbe de l'application PCA est correctement identifié.

### 提示(Des conseils)

**练习 1。**阅读 `PCA`类中的 `inverse_transform`, et pour chaque composant principal, il convient de concevoir un modèle.`reconstruction_error`• avec l'augmentation du nombre de composants principaux, l'erreur doit diminuer.

**练习 2。**Dans le même ensemble, il ne change que`perplexity`Pour le`sklearn.manifold.TSNE`拟合三次,并使用相同 `random_state`                                                                                                                                                                                                                                                              

**练习 3。**调用 `make_classification(n_features=50, n_informative=5, n_redundant=45)`, pour être`PCA`Il est donc possible de trouver des informations sur les différentes composantes de la même structure.`n_redundant=0`Les 45 autres caractéristiques sont modifiées en un bruit indépendant, la courbe ne se flatte plus.

## 关键术语(Conditions clés)

| 术语 | 通俗说法 | 实际含义 |
|------|----------------|----------------------|
| 维度灾难（Curse of Dimensionality） | “特征太多” | 随维度增加，距离、体积和数据密度都表现得违背直觉，模型需要指数增长的数据来弥补。 |
| 主成分分析（PCA） | “减少维度” | 旋转坐标系，使轴对齐最大方差方向，然后丢弃低方差轴。 |
| 主成分（Principal Component） | “重要方向” | 协方差矩阵的特征向量，即特征空间中数据变化最多的方向。 |
| 解释方差比（Explained Variance Ratio） | “这个成分有多少信息” | 一个主成分捕捉的总方差比例。将前 $k$ 个比例求和，可知 $k$ 个成分保留了多少信息。 |
| 协方差矩阵（Covariance Matrix） | “特征如何相关” | 对称矩阵，其中 $(i,j)$ 项衡量特征 $i$ 和 $j$ 如何共同变化，对角项为各特征的方差。 |
| t 分布随机邻域嵌入（t-SNE） | “那个聚类图” | 通过保留点对邻域概率将高维数据映射到二维的非线性方法，适合可视化，不适合预处理。 |
| 统一流形近似与投影（UMAP） | “更快的 t-SNE” | 基于拓扑数据分析的非线性方法，保留局部和部分全局结构，比 t-SNE 更易扩展。 |
| 困惑度（Perplexity） | “t-SNE 的调节旋钮” | 控制每个点考虑的有效邻居数量。低困惑度关注很局部的结构，高困惑度捕捉更广泛的模式。 |
| 流形（Manifold） | “数据所在的曲面” | 嵌入高维空间的低维曲面。一张在三维空间中揉皱的纸就是二维流形。 |

## 延伸阅读(Profondir la lecture)

- [主成分分析教程](https://arxiv.org/abs/1404.1100)(Shlens) - De base commencé à clairement faire avancer PCA
- [如何有效使用 t-SNE](https://distill.pub/2016/misread-tsne/)(Wattenberg et autres) -                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      
- [UMAP 文档](https://umap-learn.readthedocs.io/)- Guidance théorique et pratique fournie par les auteurs de l'UMAP
