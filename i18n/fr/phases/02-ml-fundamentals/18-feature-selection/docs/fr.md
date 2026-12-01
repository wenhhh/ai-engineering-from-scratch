# C'est une option de choix.

> Le caractère n'est pas plus beau, mais plutôt le choix du talent.

**Type:** Build
**Language:**Python
**Prerequisites:** 第 2 阶段，第 01–09 课、08 课：特征工程（Feature Engineering）
**Time:** 约 75 分钟

## Objectifs d'apprentissage)

- De la réalisation de la méthode de filtration, de la différence de valeur, de l'information entre les deux, de la méthode d'emballage, de la méthode de l'emballage, de la méthode de l'emballage, de la méthode de l'emballage, de la méthode de l'emballage, de la méthode de l'emballage, de la méthode de l'emballage, de la méthode de l'emballage, de la méthode de l'emballage, de la méthode de l'emballage, de la méthode de l'emballage, de la méthode de l'emballage, de la méthode de l'emballage, de la méthode de l'emballage, de la méthode de l'emballage, de la méthode de l'emballage, de la méthode de l'emballage, de la méthode de l'emballage, de la méthode de l'emballage, et de la méthode de la mise en place.
- Expliquer les caractéristiques non-lineaires de la relation relative à l'abandon de l'information
- Comparer L1 avec RFE, évaluer le coût calculé
- construire des composants de plusieurs méthodes caractéristiques de sélection de flux d'eau, démontrant une amélioration générale des données laissées

## 问题(Le problème)

Vous avez 500 caractéristiques. Le modèle s'entraîne lentement, s'adapte sans arrêt, personne ne peut expliquer ce qu'il a appris. Vous souhaitez améliorer les performances en augmentant les caractéristiques, et les résultats sont encore pires.

C'est la dimension de la catastrophe (Curs de Dimensionalité)  Avec la croissance des caractéristiques, la croissance des caractéristiques de l'espace, la disparition des données, la disparition des points, la disparition des points.

Traits de sélection sont les solutions: dépouiller le bruit, éliminer le redoutable, conserver les caractéristiques qui portent réellement l'information cible.

L'objectif n'est pas d'utiliser toutes les informations disponibles, mais d'utiliser les informations exactes.

## 核心概念 (Le concept)

### Trèves catégories de sélection de fonctionnalités)

Chaque méthode de sélection des caractéristiques appartient à l'une des trois catégories suivantes:

```mermaid
flowchart TD
    A[特征选择方法] --> B[过滤法]
    A --> C[包装法]
    A --> D[嵌入法]

    B --> B1["方差阈值"]
    B --> B2["互信息"]
    B --> B3["卡方检验"]
    B --> B4["相关性过滤"]

    C --> C1["递归特征消除"]
    C --> C2["前向选择"]
    C --> C3["后向消除"]

    D --> D1["L1 / Lasso 正则化"]
    D --> D2["基于树的重要性"]
    D --> D3["弹性网络"]
```

**过滤法（Filter Methods）**Utilisez des statistiques indépendantes pour évaluer chaque caractéristique, pas de modèle.

**包装法（Wrapper Methods）**通过训练模型评估特征子集,以模型性能作为得分──结果更好,但需要多次重训,成本高──

**嵌入法（Embedded Methods）**Dans le processus de formation du modèle, le choix des caractéristiques est effectué en fonction des caractéristiques les plus utiles.

### 方差值 (Précédent de variation)

La méthode la plus simple est de savoir si une caractéristique est pratiquement inchangée dans un échantillon différent.

⋅ considérer une caractéristique, dans les 1000 échantillons, 999 sont de 0,0, dont la différence approche de zéro.

```math
\text{variance}(x) = \text{mean}\bigl((x - \text{mean}(x))^2\bigr)
```

settingvalue, par exemple 0.01, supprimer diffère de cette valeur par rapport aux caractéristiques de cette valeur.

适用时机: Avant d'utiliser d'autres méthodes, comme pré-traitement, il est presque impossible de trouver des caractéristiques évidemment inutiles à tout prix.

 Limite: la qualité du bruit est encore possible.

### 互信息(Information mutuelle)

互信息衡知道特征 $X$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $Y$L'incertitude a diminué de beaucoup.

```math
I(X; Y) = \sum_x \sum_y p(x, y) \cdot \log \frac{p(x, y)}{p(x) \cdot p(y)}
```

Si $X$Avec $Y$独立,$p(x, y) = p(x) \cdot p(y)$, pour le nombre de points à zéro,$I(X; Y) = 0$Il y a une autre.$X$ fournis $Y$信息越多,互信息越高──

Par rapport à la corrélation, le principal avantage est de pouvoir saisir des relations non-linéaires. La corrélation des caractéristiques et des objectifs peut être nulle, mais si la relation est secondaire ou périodique, l'information mutuelle est encore très élevée.

连续特征先分箱离散化, c'est-à-dire basé sur une estimation du graphique direct.$\sqrt{n}$La règle de Sturges,$1 + \log_2 n$)。

```mermaid
flowchart LR
    A[特征 X] --> B[离散化分箱]
    B --> C["计算联合分布 p(x,y)"]
    C --> D["计算 MI = sum p(x,y) * log(p(x,y) / p(x)p(y))"]
    D --> E["按互信息得分排序特征"]
    E --> F[选择前 K 个]
```

### 递归特征消除 (élimination de la caractéristique récursive, RFE)

RFE est un procédé d'emballage, qui utilise les caractéristiques du modèle lui-même.

1. Utilisez tous les traits de la formation
2. 按重要性排序,线性模型使用系数,树使用不纯度下降
3. Éliminer une ou plusieurs caractéristiques les plus insignifiantes
4. 重复, jusqu'à ce que le nombre de caractères de l'objectif restant

```mermaid
flowchart TD
    A["开始：全部 N 个特征"] --> B["训练模型"]
    B --> C["按特征重要性排序"]
    C --> D["移除最不重要的特征"]
    D --> E{"特征数 == 目标数量？"}
    E -->|否| B
    E -->|是| F["返回选中特征"]
```

Le modèle voit simultanément tous les traits restants, de sorte que la RFE peut considérer les traits de l'autre.

Le prix est un modèle d'entraînement.$N - \text{target}$Si vous avez 500 caractéristiques, vous devez les conserver 10 fois, vous devez vous entraîner 490 fois. Pour un modèle coûteux, c'est très lent.

### L1 / Lasso 正则化(L1 / Lasso régulation)

L1 L'équilibrage va être le poids de la fonction de valeur absolue et de la fonction de perte de valeur:

```math
\text{loss} = \text{prediction\_error} + \alpha \cdot \sum \lvert w_i \rvert
```

alpha 控制特征剪除强度──alpha 越高,越多权重会精确变为零──

Pourquoi ça se passe pour zéro ?L1 惩罚 dans l'espace de poids forme un bloc de poids, le plus avantageux est de tomber sur le sommet de l'espace de poids, ici un ou plusieurs poids sont pour zéro;.L2 正则化, c'est-à-dire pour revenir à la crête), forme un bloc de poids, le poids se réduit très rarement pour zéro;.

C'est le choix des caractéristiques intégrées: les caractéristiques que le modèle ignore dans l'entraînement, les caractéristiques zéro poids sont en fait éliminées.

优点: seulement entraîner une fois, pouvoir traiter les caractéristiques associées, choisir un et placer les autres charges à zéro, la plupart des modèles de ligne réalisent déjà un support intégré.

Limites: uniquement adaptées aux modèles de ligne, incapable de saisir l'importance des caractéristiques non-lineaires.

### 基于树的特征重要性 (Importance de la caractéristique basée sur l'arbre)

Les différents types de décideurs et leurs intégrations, tels que la progression des forêts, la progression des degrés, l'accroissement des caractéristiques naturelles et la réduction de la pollution, la réduction de la pollution, la réduction de la pollution, la réduction de la pollution, la réduction de la pollution, la réduction de la pollution, la réduction de la pollution, la réduction de la pollution, la réduction de la pollution, la réduction de la pollution, la réduction de la pollution, la réduction de la pollution, la réduction de la pollution, la réduction de la pollution, la réduction de la pollution, la réduction de la pollution, la réduction de la pollution, la réduction de la pollution, la réduction de la pollution, la réduction de la pollution, la réduction de la pollution, la réduction de la pollution, la réduction de la pollution et la réduction de la pollution, sont plus importants.

Pour contenir$T$樹樹的随机森林:

```math
\text{importance}(\text{feature}_j) = \frac{1}{T} \sum_{\text{all trees}} \; \sum_{\text{all nodes splitting on } \text{feature}_j} (\text{n\_samples} \cdot \text{impurity\_decrease})
```

Il fournit des points d'importance de l'intégration pour chaque caractéristique, traitant automatiquement les relations non-linéaires avec les interactions caractéristiques.

Remarque: la préférence de l'arbre à des caractéristiques de valeur très différente, à savoir le nombre de bases élevées, la caractéristique de la cardinalité élevée, est également importante car il peut être décomposé parfaitement par chaque échantillon.

### 置换重要性 (importance de la permute)

Une méthode sans rapport avec le modèle:

1. 训练模型, enregistrement des performances de base sur les données de vérification
2. Pour chaque caractéristique, la valeur de la mesure diminue
3. La baisse est plus importante.

打乱特征不影响性能,说明模型不依赖它; performance crash,则说明它至关重要.

 importance de remplacement  éviter les écarts de base de l'importance, mais à un rythme lent: chaque caractéristique doit être évaluée complètement une fois, et doit être répétée plusieurs fois pour obtenir un résultat stable

### 方法对照表(tableau de comparaison)

| 方法 | 类型 | 速度 | 非线性 | 特征交互 |
|--------|------|-------|-----------|---------------------|
| 方差阈值（Variance Threshold） | 过滤法 | 很快 | 否 | 否 |
| 互信息（Mutual Information） | 过滤法 | 快 | 是 | 否 |
| 相关性过滤（Correlation Filter） | 过滤法 | 快 | 否 | 否 |
| 递归特征消除（RFE） | 包装法 | 慢 | 取决于模型 | 是 |
| L1 / Lasso | 嵌入法 | 快 | 否，仅线性 | 否 |
| 树重要性（Tree Importance） | 嵌入法 | 中等 | 是 | 是 |
| 置换重要性（Permutation Importance） | 与模型无关 | 慢 | 是 | 是 |

### 决策流程图(Caffeur de débit de décision)

```mermaid
flowchart TD
    A[开始：特征选择] --> B{有多少特征？}
    B -->|"< 50"| C["从方差阈值 + 互信息开始"]
    B -->|"50-500"| D["先方差阈值，再 L1 或树重要性"]
    B -->|"> 500"| E["先方差阈值，再互信息过滤，对剩余特征运行 RFE"]

    C --> F{使用线性模型？}
    D --> F
    E --> F

    F -->|是| G["用 L1 正则化完成最终选择"]
    F -->|否：树模型| H["树重要性 + 置换重要性"]
    F -->|否：其他模型| I["用你的模型执行 RFE"]

    G --> J[验证：比较选中特征与全部特征]
    H --> J
    I --> J

    J --> K{性能改善了吗？}
    K -->|是| L["使用选中特征交付"]
    K -->|否| M["尝试其他方法或保留全部特征"]
```

```figure
f3-feature-prune
```

## 动手实现(Cachez-le)

### 第 1 步: générer des caractéristiques structurelles déjà connues synthétiques données (Generation de données synthétiques avec structure de caractéristiques connues)

```python
import numpy as np


def make_feature_selection_data(n_samples=500, seed=42):
    rng = np.random.RandomState(seed)

    x1 = rng.randn(n_samples)
    x2 = rng.randn(n_samples)
    x3 = rng.randn(n_samples)
    x4 = x1 + 0.1 * rng.randn(n_samples)
    x5 = x2 + 0.1 * rng.randn(n_samples)

    informative = np.column_stack([x1, x2, x3, x4, x5])

    correlated = np.column_stack([
        x1 * 0.9 + 0.1 * rng.randn(n_samples),
        x2 * 0.8 + 0.2 * rng.randn(n_samples),
        x3 * 0.7 + 0.3 * rng.randn(n_samples),
        x1 * 0.5 + x2 * 0.5 + 0.1 * rng.randn(n_samples),
        x2 * 0.6 + x3 * 0.4 + 0.1 * rng.randn(n_samples),
    ])

    noise = rng.randn(n_samples, 10) * 0.5

    X = np.hstack([informative, correlated, noise])
    y = (2 * x1 - 1.5 * x2 + x3 + 0.5 * rng.randn(n_samples) > 0).astype(int)

    feature_names = (
        [f"info_{i}" for i in range(5)]
        + [f"corr_{i}" for i in range(5)]
        + [f"noise_{i}" for i in range(10)]
    )

    return X, y, feature_names
```

Nous savons que la vraie structure: caractéristique 04  contient des informations, dont 3 和 4 sont également des copies de 0 和 1                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              

### 第 2 步: 方差值 (Précédent de variance)

```python
def variance_threshold(X, threshold=0.01):
    variances = np.var(X, axis=0)
    mask = variances > threshold
    return mask, variances
```

### Section 3 步: séparation entre les informations

```python
def discretize(x, n_bins=10):
    min_val, max_val = x.min(), x.max()
    if max_val == min_val:
        return np.zeros_like(x, dtype=int)
    bin_edges = np.linspace(min_val, max_val, n_bins + 1)
    binned = np.digitize(x, bin_edges[1:-1])
    return binned


def mutual_information(X, y, n_bins=10):
    n_samples, n_features = X.shape
    mi_scores = np.zeros(n_features)

    y_vals, y_counts = np.unique(y, return_counts=True)
    p_y = y_counts / n_samples

    for f in range(n_features):
        x_binned = discretize(X[:, f], n_bins)
        x_vals, x_counts = np.unique(x_binned, return_counts=True)
        p_x = dict(zip(x_vals, x_counts / n_samples))

        mi = 0.0
        for xv in x_vals:
            for yi, yv in enumerate(y_vals):
                joint_mask = (x_binned == xv) & (y == yv)
                p_xy = np.sum(joint_mask) / n_samples
                if p_xy > 0:
                    mi += p_xy * np.log(p_xy / (p_x[xv] * p_y[yi]))
        mi_scores[f] = mi

    return mi_scores
```

### 第 4 步:递归特征消除 (élimination de la caractéristique récursive)

```python
def simple_logistic_importance(X, y, lr=0.1, epochs=100):
    n_samples, n_features = X.shape
    w = np.zeros(n_features)
    b = 0.0

    for _ in range(epochs):
        z = X @ w + b
        pred = 1.0 / (1.0 + np.exp(-np.clip(z, -500, 500)))
        error = pred - y
        w -= lr * (X.T @ error) / n_samples
        b -= lr * np.mean(error)

    return w, b


def rfe(X, y, n_features_to_select=5, lr=0.1, epochs=100):
    n_total = X.shape[1]
    remaining = list(range(n_total))
    rankings = np.ones(n_total, dtype=int)
    rank = n_total

    while len(remaining) > n_features_to_select:
        X_subset = X[:, remaining]
        w, _ = simple_logistic_importance(X_subset, y, lr, epochs)
        importances = np.abs(w)

        least_idx = np.argmin(importances)
        original_idx = remaining[least_idx]
        rankings[original_idx] = rank
        rank -= 1
        remaining.pop(least_idx)

    for idx in remaining:
        rankings[idx] = 1

    selected_mask = rankings == 1
    return selected_mask, rankings
```

### 第 5 步:L1 特征选择(L1 Sélection de fonctionnalités)

```python
def soft_threshold(w, alpha):
    return np.sign(w) * np.maximum(np.abs(w) - alpha, 0)


def l1_feature_selection(X, y, alpha=0.1, lr=0.01, epochs=500):
    n_samples, n_features = X.shape
    w = np.zeros(n_features)
    b = 0.0

    for _ in range(epochs):
        z = X @ w + b
        pred = 1.0 / (1.0 + np.exp(-np.clip(z, -500, 500)))
        error = pred - y

        gradient_w = (X.T @ error) / n_samples
        gradient_b = np.mean(error)

        w -= lr * gradient_w
        w = soft_threshold(w, lr * alpha)
        b -= lr * gradient_b

    selected_mask = np.abs(w) > 1e-6
    return selected_mask, w
```

### 第6 步: Basé sur l'importance du simple arbre de décision

```python
def gini_impurity(y):
    if len(y) == 0:
        return 0.0
    classes, counts = np.unique(y, return_counts=True)
    probs = counts / len(y)
    return 1.0 - np.sum(probs ** 2)


def best_split(X, y, feature_idx):
    values = np.unique(X[:, feature_idx])
    if len(values) <= 1:
        return None, -1.0

    best_threshold = None
    best_gain = -1.0
    parent_gini = gini_impurity(y)
    n = len(y)

    for i in range(len(values) - 1):
        threshold = (values[i] + values[i + 1]) / 2.0
        left_mask = X[:, feature_idx] <= threshold
        right_mask = ~left_mask

        n_left = np.sum(left_mask)
        n_right = np.sum(right_mask)

        if n_left == 0 or n_right == 0:
            continue

        gain = parent_gini - (n_left / n) * gini_impurity(y[left_mask]) - (n_right / n) * gini_impurity(y[right_mask])

        if gain > best_gain:
            best_gain = gain
            best_threshold = threshold

    return best_threshold, best_gain


def tree_importance(X, y, n_trees=50, max_depth=5, seed=42):
    rng = np.random.RandomState(seed)
    n_samples, n_features = X.shape
    importances = np.zeros(n_features)

    for _ in range(n_trees):
        sample_idx = rng.choice(n_samples, size=n_samples, replace=True)
        feature_subset = rng.choice(n_features, size=max(1, int(np.sqrt(n_features))), replace=False)

        X_boot = X[sample_idx]
        y_boot = y[sample_idx]

        tree_imp = _build_tree_importance(X_boot, y_boot, feature_subset, max_depth)
        importances += tree_imp

    total = importances.sum()
    if total > 0:
        importances /= total

    return importances


def _build_tree_importance(X, y, feature_subset, max_depth, depth=0):
    n_features = X.shape[1]
    importances = np.zeros(n_features)

    if depth >= max_depth or len(np.unique(y)) <= 1 or len(y) < 4:
        return importances

    best_feature = None
    best_threshold = None
    best_gain = -1.0

    for f in feature_subset:
        threshold, gain = best_split(X, y, f)
        if gain > best_gain:
            best_gain = gain
            best_feature = f
            best_threshold = threshold

    if best_feature is None or best_gain <= 0:
        return importances

    importances[best_feature] += best_gain * len(y)

    left_mask = X[:, best_feature] <= best_threshold
    right_mask = ~left_mask

    importances += _build_tree_importance(X[left_mask], y[left_mask], feature_subset, max_depth, depth + 1)
    importances += _build_tree_importance(X[right_mask], y[right_mask], feature_subset, max_depth, depth + 1)

    return importances
```

### 第7 步:运行并比较所有方法(Run All Methods and Compare)

Le code-fichier fonctionne sur le même ensemble de données composé sur toutes les cinq méthodes, imprimez-le sur une feuille de calcul, montrant les caractéristiques de chaque méthode sélectionnée.

## 实际应用(Utilisez-le)

Utilisez le petit-apprendre, vous pouvez choisir les caractéristiques qui sont insérées dans le flux de l'eau:

```python
from sklearn.feature_selection import (
    VarianceThreshold,
    mutual_info_classif,
    RFE,
    SelectFromModel,
)
from sklearn.linear_model import Lasso, LogisticRegression
from sklearn.ensemble import RandomForestClassifier

vt = VarianceThreshold(threshold=0.01)
X_filtered = vt.fit_transform(X)

mi_scores = mutual_info_classif(X, y)
top_k = np.argsort(mi_scores)[-10:]

rfe_selector = RFE(LogisticRegression(), n_features_to_select=10)
rfe_selector.fit(X, y)
X_rfe = rfe_selector.transform(X)

lasso_selector = SelectFromModel(Lasso(alpha=0.01))
lasso_selector.fit(X, y)
X_lasso = lasso_selector.transform(X)

rf = RandomForestClassifier(n_estimators=100)
rf.fit(X, y)
importances = rf.feature_importances_
```

De zéro à zéro, le processus de réalisation de chaque méthode est démontré:`var(X, axis=0)`Il est également utilisé pour masquer; l'information est combinée avec la fréquence de bordure dans le tableau de contingences; la RFE est un cycle d'entraînement, de classement et de coupe; L1 est une diminution du degré des étapes avec une valeur de la douceur.

Les éditions de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la version de la

## 交付成果(Envoyez-le)

Le programme de formation
- `outputs/skill-feature-selector.md`: choisir correctement caractéristiques de la méthode de choisir

## 练习(Les exercices)

1. **前向选择（Forward Selection）：** réaliser le processus de réaction de la RFE. À partir de 0 caractéristiques, chaque étape se joint aux caractéristiques qui améliorent le mieux la performance du modèle, jusqu'à ce que les caractéristiques augmentées ne soient plus utiles.

2. **稳定性选择（Stability Selection）：**运行 L1 Traits sélectionnés 50 fois, chaque fois utilisés à 80% avec des échantillons de données et un petit alpha différent.

3. **多重共线性检测（Multicollinearity Detection）：**計算所有特征的相关矩阵──实现函数, donné 值, par exemple 0,9, de chaque caractéristique relative à la hauteur en supprimer une, conserver avec l'objectif de l'information mutuelle plus élevé── dans un ensemble de données synthétiques, tester, vérifier qu'il peut supprimer les caractéristiques redundantes──

4. **特征选择流水线：**La différence de couche est de 50%, la différence de couche est de 50%, la différence de couche est de 50%, la différence de couche est de 50%, la différence de couche est de 50%, la différence de couche est de 50%, la différence de couche est de 50%, la différence de couche est de 50%, la différence de couche est de 50%, la différence de couche est de 50%, la différence de couche est de 50%, la différence de couche est de 50%, la différence de couche est de 50%, la différence de couche est de 50%, la différence de couche est de 50%, la différence de couche est de 50%, la différence de couche est de 50%, la différence de couche est de 50%.

5. **从零实现置换重要性：**Pour chaque caractéristique, la valeur est de 10 fois, la mesure de la moyenne de la F1 est de moins en moins.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 过滤法（Filter Method） | “独立评价特征” | 不训练模型，使用统计量分别评估和排序每个特征的选择方法 |
| 包装法（Wrapper Method） | “让模型挑特征” | 训练模型评估特征子集，以性能为选择标准的方法 |
| 嵌入法（Embedded Method） | “模型训练时选择特征” | 在拟合过程中进行特征选择，例如 L1 正则化将权重压到零 |
| 互信息（Mutual Information） | “一个变量告诉你多少另一个变量的信息” | 衡量已知 $X$ 后 $Y$ 的不确定性降低多少，同时捕捉线性和非线性依赖 |
| 递归特征消除（Recursive Feature Elimination） | “训练、排序、剪除、重复” | 训练模型、移除最不重要特征、重复直到目标数量的迭代包装法 |
| L1 / Lasso 正则化（L1 / Lasso Regularization） | “杀掉特征的惩罚” | 将权重绝对值之和加入损失，把不重要特征的权重精确压到零 |
| 方差阈值（Variance Threshold） | “移除常量特征” | 删除跨样本方差低于指定阈值的特征，过滤无信息特征 |
| 特征重要性（Feature Importance） | “哪些特征最重要” | 表示各特征对预测贡献的得分，来自树分裂增益或线性模型系数大小 |
| 置换重要性（Permutation Importance） | “打乱并测量损害” | 随机打乱各特征值，测量模型性能下降，以评估重要性 |
| 维度灾难（Curse of Dimensionality） | “特征太多，数据不够” | 增加特征使特征空间体积指数增长，数据变稀疏、距离失去意义的现象 |

## 延伸阅读(Profondir la lecture)

- [变量与特征选择导论（An Introduction to Variable and Feature Selection，Guyon 与 Elisseeff，2003）](https://jmlr.org/papers/v3/guyon03a.html): Caractéristiques de la sélection des méthodes, jusqu'à présent largement cités
- [scikit-learn 特征选择指南（Feature Selection Guide）](https://scikit-learn.org/stable/modules/feature_selection.html): avec des exemples de code de transition, de packaging et de l'implantation
- [稳定性选择（Stability Selection，Meinshausen 与 Buhlmann，2010）](https://arxiv.org/abs/0809.2932)Les résultats obtenus sont réalisables.
- [警惕默认随机森林重要性（Beware Default Random Forest Importances，Strobl 等，2007）](https://bmcbioinformatics.biomedcentral.com/articles/10.1186/1471-2105-8-25): montrer la différence de base de l'importance des arbres, et proposer l'importance des conditions comme substitut
