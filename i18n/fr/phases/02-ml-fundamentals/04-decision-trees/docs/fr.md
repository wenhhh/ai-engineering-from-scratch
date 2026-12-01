# 决策树与随机森林 (Arbes de décision et forêts aléatoires)

> Le "arbre de décision" est un schéma de processus, mais il est composé de forêts, l'un des plus puissants outils d'apprentissage automatique.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 1（第 09 课信息论，第 06 课概率）
**Time:** ~90 分钟

## Objectifs d'apprentissage)

- 实现基尼不纯度 ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()                                                                                                                                            
- De la conception à la conception à la conception de la conception à la conception de la conception à la conception de la conception à la conception de la conception à la conception de la conception à la conception de la conception à la conception de la conception à la conception de la conception de la conception à la conception de la conception de la conception à la conception de la conception de la conception à la conception de la conception de la conception de la conception à la conception de la conception de la conception de la conception à la conception de la conception de la conception de la conception de la conception de la conception à la conception de la conception de la conception de la conception de la conception de la conception de la conception de la conception de la conception de la conception de la conception de la conception de la conception de la conception de la conception de la conception de la conception de la conception de la conception de la conception de la conception de la conception de la conception de la conception.
- Utilisation de l'échantillonnage de la bande de démarrage) et caractéristiques de l'échantillonnage de la bande de démarrage)
- Comparé à la moyenne de la pureté, la diminution moyenne de l'impureté, la MDI)

## 问题(Le problème)

Vous avez une partie de données de schéma: la ligne est un échantillon, la ligne est une caractéristique, l'une d'entre elles est l'objectif que vous voulez prévoir. Vous pouvez utiliser directement le réseau neuronal. Mais pour les performances de schéma, le modèle de bois, le modèle de décision, le modèle de forêt, le modèle de degré, le schéma de degré, le schéma de formation, le schéma de formation, le schéma de formation, le schéma de formation, le schéma de formation, le schéma de formation, le schéma de formation, le schéma de formation, le schéma de formation, le schéma de formation, le schéma de formation, le schéma de formation, le schéma de formation, le schéma de formation, le schéma de formation, le schéma de formation, le schéma de formation, le schéma de formation, le schéma de formation, le schéma de formation, le schéma de formation, le schéma de formation, le schéma de formation, le schéma de formation, le schéma de formation, le schéma de formation, le schéma de formation, le schéma de formation, le schéma de formation, etc.

Les arbres ne nécessitent pas de prédisposition pour traiter les caractéristiques mixtes de type, génie des caractéristiques, génie des caractéristiques, génie des caractéristiques, génie des caractéristiques, génie des caractéristiques, génie des caractéristiques, génie des caractéristiques, génie des caractéristiques, génie des caractéristiques, génie des caractéristiques, génie des caractéristiques, génie des caractéristiques, génie des caractéristiques, génie des caractéristiques, génie des caractéristiques, génie des caractéristiques, génie des caractéristiques, génie des caractéristiques, génie des caractéristiques, génie des caractéristiques, génie des caractéristiques, génie des caractéristiques, génie des caractéristiques, génie des caractéristiques, génie des caractéristiques, génie des caractéristiques, génie des caractéristiques, génie des caractéristiques, génie des caractéristiques, génie des caractéristiques, génie des caractéristiques, génie des caractéristiques, génie des caractéristiques, génie des caractéristiques, génie et génie des caractéristiques.

Ce cours utilise la répartition de la formation à partir de zéro, la répartition de la formation à partir de la formation à partir de la formation à partir de la formation à partir de la formation à partir de la formation à partir de la formation à partir de la formation à partir de la formation à partir de la formation à partir de la formation à partir de la formation à partir de la formation à partir de la formation à partir de la formation à partir de la formation à partir de la formation à partir de la formation à partir de la formation à partir de la formation à partir de la formation à partir de la formation à partir de la formation à partir de la formation à partir de la formation à partir de la formation à partir de la formation à partir de la formation à partir de la formation à partir de la formation à partir de la formation à partir de la formation à partir de la formation à partir de la formation à partir de la formation à partir de la formation à partir de la formation à partir de la formation à partir de la formation à partir de la formation à partir de la formation à la formation à partir de la formation à la formation à la formation à la formation à la formation à la formation à la formation à la formation à la formation à la formation à la formation à la formation à la formation à la formation à la formation à la formation à la formation à la formation à la formation à la formation à la formation à la formation à la formation à la formation à la formation à la formation à la formation à la formation à la formation à la formation à la formation à la formation à la formation à la formation à la formation à la formation à la formation à la formation à la formation à la formation à la formation à la formation à la formation à la formation à la formation à la formation à la formation à la formation à la formation à la formation à la formation à la formation à la formation à la formation à la formation à la formation à la formation à la formation à la formation à la formation à la formation à la formation à la formation à la formation à la formation à la formation à la formation à la formation à la formation à la formation à la formation à la formation à la formation à la formation à la formation à la formation à la formation à la formation à la formation à la formation à la formation à la formation à la formation à la formation à la formation à la formation à la formation à la formation à la formation à la formation à la formation à la formation à la formation à la

## 概念(Le concept)

### 决策树做什么 (ce qu'un arbre de décision fait)

决策树通过提出一连串非问题,把特征空间 (Espace de fonctionnalités)

```mermaid
graph TD
    A["年龄 < 30？"] -->|是| B["收入 > 50k？"]
    A -->|否| C["信用评分 > 700？"]
    B -->|是| D["批准"]
    B -->|否| E["拒绝"]
    C -->|是| F["批准"]
    C -->|否| G["拒绝"]
```

Chaque nœud interne présentera une caractéristique et une comparaison de valeur, chaque nœud de feuille présentant une prédiction.

树自顶向下构建,在每个节点选择最能区分数据的特征和值──最好由划分准则 (分标准) 定义──

### 划分准则:衡量不纯度 (critères séparés: mesure de l'impureté)

Chaque nœud a un ensemble de modèles. Nous voulons les diviser, obtenir les nœuds aussi pures que possible, c'est-à-dire que chaque nœud contient principalement la même catégorie.

**基尼不纯度（Gini Impurity）**Œuvre de mesure: si la distribution des catégories de ce point est attribuée à un échantillon choisi au hasard, le échantillon est mal classé en probabilité.

```math
\text{Gini}(S) = 1 - \sum_k p_k^2 \quad \text{where } p_k \text{ is the proportion of class } k \text{ in set } S.
```

Pour les classes qui occupent 50/50 de la division de la classe, les génis sont 0,5♦, plus bas que les génis.

```
示例：6 只猫，4 只狗

Gini = 1 - (0.6^2 + 0.4^2) = 1 - (0.36 + 0.16) = 0.48
```

**熵（Entropy）**衡量节点中的信息量 (message) 

```math
\text{Entropy}(S) = -\sum_k p_k \log_2(p_k)
```

Pour les catégories qui occupent 50/50 de la catégorie de la division, l'entropie est de 1,0

```
示例：6 只猫，4 只狗

Entropy = -(0.6 * log2(0.6) + 0.4 * log2(0.4))
        = -(0.6 * -0.737 + 0.4 * -1.322)
        = 0.442 + 0.529
        = 0.971 bits
```

**信息增益（Information Gain）**Il est de taille moyenne, de taille moyenne, de taille moyenne, de taille moyenne, de taille moyenne.

```math
\begin{aligned}
& IG(S, \text{feature}, \text{threshold}) = \text{Impurity}(S) - \text{weighted\_avg}(\text{Impurity}(S_{\text{left}}), \text{Impurity}(S_{\text{right}})) \\[4pt]
& \text{where the weights are the proportions of samples in each child.}
\end{aligned}
```

Chaque élément utilise un algorithme de cupidité: essayez chaque caractéristique et chaque valeur possible, choisissez pour augmenter le plus possible les informations.

### 划分如何进行(Comment fonctionne la séparation)

对于当前节点中具有 $n$- Je suis un homme.$m$个样本的数据集:

1. Pour chaque caractéristique$j$(le secteur de l'énergie)$j = 1$À la$n$):
   - 按特征 $j$Pour le modèle
   - Chaque point entre les différentes valeurs adjacentes sera considéré comme un candidat
   - 计算每值的信息增益
2. 选择信息增益 增益 增益 增益 增益 增益 增益 增益 增益 增益 增益 增益 增益 增益 增益 增益 增益 增益 增益 增益 增益 增益 增益 增益 增益 增益 增益 增益 增益 增益 增益 增益 增益 增益 增益 增益 增益 增益 增益 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增
3. 将数据分为左侧(feature <= seuil)
4. Pour chaque élément de la réécration

Cette méthode de cupidité ne garantit pas d'obtenir le meilleur arbre de la région.

### 停止条件(conditions de mise à l'arrêt)

 sans conditions de cessation, l'arbre ne cesse de croître, jusqu'à ce que chaque tronc soit pur, ou qu'aucune division ne soit capable de séparer l'échantillon, et s'étend généralement à chaque tronc à un échantillon.

**预剪枝（Pre-pruning）**Dans le jardin, il y a une petite petite fille qui a une petite fille.
- La profondeur maximale: les arbres atteignent une profondeur déterminée lorsqu'ils cessent de se diviser
- Le nombre d'échantillons minimum de chaque élément de feuille:$k$个时停止
- Les résultats de la recherche ont été obtenus en 2011 et ont été publiés en 2015.
- Nombre maximal de points: limite de points

**后剪枝（Post-pruning）**Avant de faire pousser le bois, il faut le faire à nouveau.
- 代价复杂度剪枝;;Cost-complexity Pruning,slitt-learn Usage method): ajouter avec le nombre de feuilles de la partie en proportion de la punition;;
- 误差率降低剪枝(Reduced Error Pruning): si le retrait d'un certain arbre ne augmente pas l'essai de l'erreur, on le retranche

预剪枝更简单、更快──后剪枝通常 peut obtenir un meilleur arbre, car il ne s'arrête pas trop tôt ceux qui pourraient entraîner une division efficace ultérieure──

### Utilisé pour le retour du décideur arbres de décideur arbres pour la régression)

Pour le retour à la régression, la prédiction du point de départ est la valeur moyenne de la valeur de l'objectif de la phase de départ.

Avec**方差减少量（Variance Reduction）**替代信息增益:

```math
VR(S, \text{feature}, \text{threshold}) = \text{Var}(S) - \text{weighted\_avg}(\text{Var}(S_{\text{left}}), \text{Var}(S_{\text{right}}))
```

选择使方差降低最多的划分――树将输入空间划分多个区域,并预测每个区域一个常数(平均值) ――

### 随机森林:集成的力量(Les forêts aléatoires: le pouvoir des ensembles)

Les petites variations de données peuvent produire des arbres complètement différents.

```mermaid
graph TD
    D["训练数据"] --> B1["自助样本 1"]
    D --> B2["自助样本 2"]
    D --> B3["自助样本 3"]
    D --> BN["自助样本 N"]
    B1 --> T1["树 1<br>（随机特征子集）"]
    B2 --> T2["树 2<br>（随机特征子集）"]
    B3 --> T3["树 3<br>（随机特征子集）"]
    BN --> TN["树 N<br>（随机特征子集）"]
    T1 --> V["汇总预测<br>（多数投票或平均）"]
    T2 --> V
    T3 --> V
    TN --> V
```

Les deux sources aléatoires rendent les arbres très variés:

**自助聚合（Bootstrap Aggregating，Bagging）：**Chaque arbre est formé sur un échantillon autonome, c'est-à-dire un échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échon de l'échon de l'échon de l'échon de l'échon de l'échon de l'échon de l'échon de l'échon de l'échon de l'échon de l'échon de l'échon de l'échon de l'échon de l'échon de l'échon de l'échon de l'échon de l'échon de l'échon de l'échon de l'échon de l'échon de l'éch

**特征随机化（Feature Randomization）：**Chaque division ne prend en compte que le nombre de caractéristiques choisies.$\sqrt{n_{\text{features}}}$, retour à la maison$n_{\text{features}}/3$ Cela empêche la division de tous les arbres en utilisant le même trait dominant

Le principal élément de la connaissance est: pour les arbres qui se rapportent à eux, on peut réduire la différence de couche sans augmenter la différence.

### "Téléchargement de la fonctionnalité"

Les méthodes les plus courantes sont:

**平均不纯度下降（Mean Decrease in Impurity，MDI）：**Pour chaque caractéristique, il est plus important de produire des caractéristiques de plus grande impureurité dans les premières répartitions.

```math
\text{importance}(\text{feature}_j) = \sum_{\text{nodes where feature}_j \text{ is used}} \frac{n_{\text{samples at node}}}{n_{\text{total samples}}} \cdot \text{impurity\_decrease}
```

Cette méthode est très rapide, mais elle est orientée vers un nombre élevé de points de répartition.

La méthode de remplacement est**排列重要性（Permutation Importance）**Le taux de détail de la valeur d'un trait est plus faible.

### 树何时胜过神经网络 (Quand les arbres battent les réseaux neuronaux)

En termes de données, les arbres et les forêts sont meilleurs que les réseaux neuraux, pour plusieurs raisons:

| 因素 | 树 | 神经网络 |
|--------|-------|----------------|
| 混合类型（数值型 + 类别型） | 原生支持 | 需要编码 |
| 小数据集（< 10k 行） | 效果好 | 过拟合 |
| 特征交互 | 通过划分发现 | 需要架构设计 |
| 可解释性 | 完全透明 | 黑箱 |
| 训练时间 | 分钟级 | 小时级 |
| 超参数（Hyperparameter）敏感性 | 低 | 高 |

Lorsque les données ont une structure spatiale ou séquentielle (image, texte, son) le réseau neural prend le dessus.

```figure
decision-tree-depth
```

## 动手实现(Cachez-le)

### 第 1 步: Gini不纯度与(Étapes 1: Impuretés et entropie de Gini)

En réalisant ces deux principes de division, il est possible de vérifier qu'ils conviennent pour le meilleur choix de la division.

```python
import math

def gini_impurity(labels):
    n = len(labels)
    if n == 0:
        return 0.0
    counts = {}
    for label in labels:
        counts[label] = counts.get(label, 0) + 1
    return 1.0 - sum((c / n) ** 2 for c in counts.values())

def entropy(labels):
    n = len(labels)
    if n == 0:
        return 0.0
    counts = {}
    for label in labels:
        counts[label] = counts.get(label, 0) + 1
    return -sum(
        (c / n) * math.log2(c / n) for c in counts.values() if c > 0
    )
```

### 第 2 步: chercher le meilleur划分(Étapes 2: Trouver la meilleure fraction)

尝试每个特征和每个值, retourner l'information augmenter le plus de composition.

```python
def information_gain(parent_labels, left_labels, right_labels, criterion="gini"):
    measure = gini_impurity if criterion == "gini" else entropy
    n = len(parent_labels)
    n_left = len(left_labels)
    n_right = len(right_labels)
    if n_left == 0 or n_right == 0:
        return 0.0
    parent_impurity = measure(parent_labels)
    child_impurity = (
        (n_left / n) * measure(left_labels) +
        (n_right / n) * measure(right_labels)
    )
    return parent_impurity - child_impurity
```

### 第 3 步: construire la classe DecisionTree 类(Étapes 3: Construire la classe DecisionTree)

 réaliser la répartition de la répartition, la prédiction et la trace de l'importance des caractéristiques.`_build`Le cœur du tronc est le suivant: lorsque le tronc est pur ou atteint le limite de la branche préalable, il s'arrête; sinon, choisissez le meilleur tronc, et retournez à la traite des deux troncs.

```python
import random

class DecisionTree:
    def __init__(self, max_depth=None, min_samples_split=2,
                 min_samples_leaf=1, criterion="gini",
                 max_features=None):
        self.max_depth = max_depth
        self.min_samples_split = min_samples_split
        self.min_samples_leaf = min_samples_leaf
        self.criterion = criterion
        self.max_features = max_features
        self.tree = None
        self.feature_importances_ = None

    def fit(self, X, y):
        self.n_features = len(X[0])
        self.feature_importances_ = [0.0] * self.n_features
        self.n_samples = len(X)
        self.tree = self._build(X, y, depth=0)
        total = sum(self.feature_importances_)
        if total > 0:
            self.feature_importances_ = [
                fi / total for fi in self.feature_importances_
            ]

    def predict(self, X):
        return [self._predict_one(x, self.tree) for x in X]

    def _build(self, X, y, depth):
        if len(set(y)) == 1:
            return {"leaf": True, "value": y[0]}

        if self.max_depth is not None and depth >= self.max_depth:
            return self._make_leaf(y)

        if len(y) < self.min_samples_split:
            return self._make_leaf(y)

        best_feature, best_threshold, best_gain = self._best_split(X, y)

        if best_feature is None or best_gain <= 0:
            return self._make_leaf(y)

        left_X, left_y, right_X, right_y = self._split_data(
            X, y, best_feature, best_threshold
        )

        if len(left_y) < self.min_samples_leaf or len(right_y) < self.min_samples_leaf:
            return self._make_leaf(y)

        weight = len(y) / self.n_samples
        self.feature_importances_[best_feature] += weight * best_gain

        return {
            "leaf": False,
            "feature": best_feature,
            "threshold": best_threshold,
            "left": self._build(left_X, left_y, depth + 1),
            "right": self._build(right_X, right_y, depth + 1),
        }

    def _make_leaf(self, y):
        counts = {}
        for label in y:
            counts[label] = counts.get(label, 0) + 1
        return {"leaf": True, "value": max(counts, key=counts.get)}

    def _best_split(self, X, y):
        best_feature = None
        best_threshold = None
        best_gain = -1.0

        if self.max_features == "sqrt":
            k = max(1, int(math.sqrt(self.n_features)))
            feature_indices = random.sample(range(self.n_features), k)
        elif isinstance(self.max_features, int):
            if self.max_features < 1:
                raise ValueError("max_features must be at least 1 when given as an integer")
            k = min(self.max_features, self.n_features)
            feature_indices = random.sample(range(self.n_features), k)
        else:
            feature_indices = list(range(self.n_features))

        for feature_idx in feature_indices:
            values = sorted(set(X[i][feature_idx] for i in range(len(X))))
            if len(values) <= 1:
                continue

            for i in range(len(values) - 1):
                threshold = (values[i] + values[i + 1]) / 2.0
                left_y = [y[j] for j in range(len(X)) if X[j][feature_idx] <= threshold]
                right_y = [y[j] for j in range(len(X)) if X[j][feature_idx] > threshold]

                if len(left_y) < self.min_samples_leaf or len(right_y) < self.min_samples_leaf:
                    continue

                gain = information_gain(y, left_y, right_y, self.criterion)
                if gain > best_gain:
                    best_gain = gain
                    best_feature = feature_idx
                    best_threshold = threshold

        return best_feature, best_threshold, best_gain

    def _split_data(self, X, y, feature, threshold):
        left_X, left_y, right_X, right_y = [], [], [], []
        for i in range(len(X)):
            if X[i][feature] <= threshold:
                left_X.append(X[i])
                left_y.append(y[i])
            else:
                right_X.append(X[i])
                right_y.append(y[i])
        return left_X, left_y, right_X, right_y

    def _predict_one(self, x, node):
        if node["leaf"]:
            return node["value"]
        if x[node["feature"]] <= node["threshold"]:
            return self._predict_one(x, node["left"])
        return self._predict_one(x, node["right"])
```

### 第 4 步: Construire la classe Forêt aléatoire 类(Étapes 4: Construire la classe Forêt aléatoire)

实现自助采样、特征随机化和多数投票(La majorité vote)

```python
class RandomForest:
    def __init__(self, n_trees=100, max_depth=None,
                 min_samples_split=2, max_features="sqrt",
                 criterion="gini"):
        self.n_trees = n_trees
        self.max_depth = max_depth
        self.min_samples_split = min_samples_split
        self.max_features = max_features
        self.criterion = criterion
        self.trees = []

    def fit(self, X, y):
        n = len(X)
        for _ in range(self.n_trees):
            indices = [random.randint(0, n - 1) for _ in range(n)]
            X_boot = [X[i] for i in indices]
            y_boot = [y[i] for i in indices]
            tree = DecisionTree(
                max_depth=self.max_depth,
                min_samples_split=self.min_samples_split,
                max_features=self.max_features,
                criterion=self.criterion,
            )
            tree.fit(X_boot, y_boot)
            self.trees.append(tree)

    def predict(self, X):
        all_preds = [tree.predict(X) for tree in self.trees]
        predictions = []
        for i in range(len(X)):
            votes = {}
            for preds in all_preds:
                v = preds[i]
                votes[v] = votes.get(v, 0) + 1
            predictions.append(max(votes, key=votes.get))
        return predictions
```

incluant l'ensemble des méthodes de soutien`code/trees.py`Il y a une autre.`code/trees.ts`est contenant la même fonction et l'expression de TypeScript 移植 version, utilisable `npx tsx code/trees.ts`Je suis en train de le faire.

## 实际应用(Utilisez-le)

Utilisez un petit apprentissage, entraînement avec la forêt seulement besoin de trois pages:

```python
from sklearn.ensemble import RandomForestClassifier
from sklearn.datasets import load_iris
from sklearn.model_selection import train_test_split

X, y = load_iris(return_X_y=True)
X_train, X_test, y_train, y_test = train_test_split(X, y, random_state=42)

rf = RandomForestClassifier(n_estimators=100, random_state=42)
rf.fit(X_train, y_train)
print(f"Accuracy: {rf.score(X_test, y_test):.4f}")
print(f"Feature importances: {rf.feature_importances_}")
```

En pratique, les arbres augmentés de degré (exemple XGBoost, LightGBM, CatBoost) sont généralement plus forts que les arbres, car ils sont construits en ordre de manière à corriger les erreurs de chaque arbre.

## 交付成果(Envoyez-le)

本课产 出 `outputs/prompt-tree-interpreter.md`, ce passage de la phrase "Prompt" face à l'entreprise explique la structure de l'arbre à la hauteur de la profondeur, des caractéristiques, des valeurs de répartition et de la précision), il transforme le modèle en règles générales, marque l'importance des caractéristiques, indique la pertinence des pièces ou des fuites, et suggère une action suivante.

## 练习(Les exercices)

1. Dans un ensemble de données en deux dimensions de trois catégories, le processus de traçabilité manuelle est de tracer et de tracer les limites de la décision.

2. Pour le retour à la réalité, la répartition des quantités de différence est basée sur la réduction des différences.$y = \sin(x) + \text{noise}$Le point,并拟合你的归归树──绘画树的分段常数预测,与真曲线对比──

3. Les différents types de construction comprennent 1,5,1050,200 arbres de forêt aléatoire.

4. Dans cinq ensembles de données différents, on compare la pureté et l'impureté de la base aux effets des règles de division.

5.  réaliser l'importance du classement. Dans un ensemble de données pour un nombre de caractéristiques élevées de bruit, comparer avec l'importance du MDI.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 决策树（Decision Tree） | “用于预测的流程图” | 通过学习一系列 if/else 划分，将特征空间分成矩形区域的模型 |
| 基尼不纯度（Gini Impurity） | “节点有多混杂” | 在节点处将随机样本误分类的概率。0 = 纯净，0.5 = 二分类的最大不纯度 |
| 熵（Entropy） | “节点中的混乱程度” | 节点的信息量。0 = 纯净，1.0 = 二分类的最大不确定性。源自信息论 |
| 信息增益（Information Gain） | “划分有多好” | 划分后不纯度的下降量，是选择划分的贪心准则 |
| 预剪枝（Pre-pruning） | “提前停止树生长” | 设置最大深度、最小样本数或最小增益阈值，让树提前停止生长 |
| 后剪枝（Post-pruning） | “长完再修剪” | 先让树完全长成，再移除不能改善验证表现的子树 |
| 自助聚合（Bootstrap Aggregating，Bagging） | “在随机子集上训练” | 每个模型在不同的有放回随机样本上训练 |
| 随机森林（Random Forest） | “一堆树” | 决策树的集成，每棵树在自助样本上训练，每次划分使用随机特征子集 |
| 特征重要性（Mean Decrease in Impurity，MDI） | “哪些特征重要” | 每个特征贡献的不纯度下降总量，在所有树和节点上求和 |
| 排列重要性（Permutation Importance） | “打乱后检查” | 随机打乱特征值后准确率的下降量。对于噪声特征，比 MDI 更可靠 |
| 方差减少量（Variance Reduction） | “回归版信息增益” | 回归树中与信息增益对应的量。选择使目标方差下降最多的划分 |
| 自助样本（Bootstrap Sample） | “有重复的随机样本” | 从原始数据集中有放回抽取的随机样本。大小相同，但包含重复项 |

## 延伸阅读(Profondir la lecture)

- [Breiman：随机森林（Random Forests，2001）](https://link.springer.com/article/10.1023/A:1010933404324)- 随机森林的原始论文
- [Grinsztajn 等：为什么树模型在表格数据上仍然优于深度学习？（2022）](https://arxiv.org/abs/2207.08815)- une comparaison rigoureuse entre les arbres et les réseaux neuraux dans le cadre de leur tâche
- [scikit-learn 决策树文档](https://scikit-learn.org/stable/modules/tree.html)- contenant des outils de visualisation
- [XGBoost：可扩展的树提升系统（Chen 与 Guestrin，2016）](https://arxiv.org/abs/1603.02754)- Le thème de la formation de la classe moyenne
