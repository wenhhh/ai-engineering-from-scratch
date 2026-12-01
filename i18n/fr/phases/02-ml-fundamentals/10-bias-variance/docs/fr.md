# 偏差与方差的权衡 (Pécifications de différences de différence)

> Les erreurs de modèle proviennent de trois sources: préférence, différence de couche ou bruit.

**Type:** Learn
**Language:**Python
**Prerequisites:** 阶段 2 第 01–09 课（机器学习基础、回归、分类、评估）
**Time:** ~75 分钟

## Objectifs d'apprentissage)

- 推导期望预测 différence de différence de différence de différence de différence de différence de différence de différence, expliquer l'effet du bruit incontournable
- Selon le modèle d'erreur de formation et de test, le modèle de diagnostic est de grande ou grande différence.
- 解释正则化技术(L1、L2、随机失活、早停) Comment utiliser le décalage de décalage
- ¢ réaliser des expériences, une complexité visuelle progressivement accrue ¢ équilibre des différences entre les modèles

## 问题(Le problème)

Vous avez entraîné un modèle, il y a une erreur dans les données de test.

Lorsque le modèle est trop simple, par exemple, pour une utilisation de données de courbe, il faut continuer à s'y tromper, c'est le décalage. Le modèle est trop complexe, par exemple, pour 15 points adaptés à 20 multiples types de données, il est parfaitement adapté à la formation, mais les nouvelles données donnent une prédiction de changements importants, c'est le décalage.

 La capacité du modèle est fixe, on ne peut pas minimiser simultanément les deux.  Réduire les déviations, les déviations augmentent; Réduire les déviations, les déviations augmentent.  Comprendre ce poids est la compétence de diagnostic la plus utile dans l'apprentissage automatique: il vous dit qu'il faut augmenter ou diminuer la complexité du modèle, augmenter les données ou améliorer les caractéristiques, renforcer ou diminuer la normalité.

## 概念(Le concept)

### 偏差: système de erreur (Bias: erreur systématique)

偏差(Bias) Mesure le modèle moyen prédiction et la valeur réelle 差多远── de la même distribution tirer de nombreux ensembles d'entraînement différents, entraîner le même modèle, recontrer la moyenne prédiction, le偏差 est la différence entre la valeur moyenne et la valeur réelle──

Le décalage élevé signifie que le modèle est trop dur, incapable de capturer le vrai modèle.

```
高偏差（欠拟合）：
  模型总是给出大致相同的错误预测。
  训练误差：高
  测试误差：高
  两者差距：小
```

### 方差: sensibilité aux données de formation

方差(variance) Mesurer la différence de taille des données dans différents ensembles de formation, la différence de taille des données est élevée.

Le différence de haute fréquence signifie que le modèle est adapté au bruit des données de formation, et non au signal de base.

```
高方差（过拟合）：
  模型完美拟合训练数据，却无法适用于新数据。
  训练误差：低
  测试误差：高
  两者差距：大
```

### La décomposition

Pour tout point$x$, l'attente de prévision de l'erreur sous perte carrée peut être décomposée en:

```math
\begin{aligned}
& \text{Expected Error} = \text{Bias}^2 + \text{Variance} + \text{Irreducible Noise} \\[6pt]
& \text{where:} \\
& \quad \text{Bias}^2 = (\mathbb{E}[\hat{f}(x)] - f(x))^2 \\
& \quad \text{Variance} = \mathbb{E}[(\hat{f}(x) - \mathbb{E}[\hat{f}(x)])^2] \\
& \quad \text{Noise} = \mathbb{E}[(y - f(x))^2] \quad (\sigma^2)
\end{aligned}
```

- $f(x)$est une vraie fonction
- $\hat{f}(x)$est un modèle pré测
- $\mathbb{E}[\ldots]$Il est à la recherche de différentes formations
- $y$Oui, c'est vrai, c'est vrai.

Le bruit est impossible à régler.$\sigma^2$Ta mission est de$\text{bias}^2$Avec la variance  trouvé un équilibre adapté 

### 模型复杂度与误差 (complexité du modèle par rapport à l'erreur)

```mermaid
graph LR
    A[简单模型] -->|增加复杂度| B[最佳平衡点]
    B -->|增加复杂度| C[复杂模型]

    style A fill:#f9f,stroke:#333
    style B fill:#9f9,stroke:#333
    style C fill:#f99,stroke:#333
```

经典的 U 形曲线:

| 复杂度 | 偏差 | 方差 | 总误差 |
|-----------|------|----------|-------------|
| 过低 | 高 | 低 | 高，欠拟合 |
| 合适 | 中等 | 中等 | 最低 |
| 过高 | 低 | 高 | 高，过拟合 |

### Utilisation de la régulation comme contrôle des variations biaisées)

Il est prévu d'augmenter les préjugés pour réduire les préjugés, de façon à ce qu'il soit impossible de poursuivre le bruit.

- **L2（岭回归，Ridge）：**Récupérer la propriété, conserver toutes ses caractéristiques mais diminuer son impact.
- **L1（Lasso）：**Pour ce qui est de la sélection des caractéristiques, il faut mettre en place une sélection des caractéristiques.
- **随机失活（Dropout）：**                                                                                                                                                                                                                                                              
- **早停（Early Stopping）：**Dans le modèle pleinement adapté entraînement données

L'équilibre est de plus en plus élevé, plus élevé, plus bas.

### 双下降:现代视角 (double descente: la perspective moderne)

La théorie classique pense que: après avoir dépassé le meilleur équilibre, la complexité augmente généralement nocive. Mais des études réalisées depuis 2019 ont constaté un phénomène inattendu: si la capacité du modèle continue d'augmenter, le seuil d'interpolation, c'est-à-dire que le paramètre est suffisant pour une position parfaitement adaptée aux données de formation), peut à nouveau diminuer.

```mermaid
graph LR
    A[欠拟合区域] --> B[经典最佳平衡点]
    B --> C[插值阈值]
    C --> D[双下降：误差再次下降]

    style A fill:#fdd,stroke:#333
    style B fill:#dfd,stroke:#333
    style C fill:#fdd,stroke:#333
    style D fill:#dfd,stroke:#333
```

Ce phénomène explique pourquoi le réseau neural, qui est surparametrisé, est encore bien généralisé.

关于双下降的关键观察:
- Les modèles en ligne, les arbres de décision et les réseaux neuronaux se produisent tous
- 插值区域中,更多数据反而可能有害,即样本维度双下降(Sample-wise Double Descent)
- 更多训练轮次也可能引发,即轮次维度双下降(Département double selon l'époque)
- Il est normal de l'éliminer.

Pourquoi ? En cas de valeur de plongée, la capacité du modèle est suffisamment bonne pour s'adapter à tous les points de formation, on est obligé de choisir une solution spécifique à chaque point. Les petits troubles de données provoquent une modification significative de l'adaptation, la différence entre les deux atteignant la valeur maximale. Après la survalorisation, le modèle a de nombreuses solutions adaptées à la perfection.

| 区域 | 参数数与样本数 | 行为 |
|--------|----------------------|----------|
| 欠参数化（Underparameterized） | $p \ll n$ | 经典权衡适用 |
| 插值阈值 | $p \sim n$ | 方差达峰，测试误差突增 |
| 过参数化（Overparameterized） | $p \gg n$ | 隐式正则化起作用，测试误差下降 |

En pratique, en utilisant des réseaux de neurones ou des grands arbres, ne vous arrêtez pas à insérer des valeurs ¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬

### 诊断模型(Diagnosticant votre modèle)

```mermaid
flowchart TD
    A[比较训练误差与测试误差] --> B{差距大？}
    B -->|是| C[高方差：过拟合]
    B -->|否| D{两个误差都高？}
    D -->|是| E[高偏差：欠拟合]
    D -->|否| F[拟合良好]

    C --> G[更多数据 / 正则化 / 更简单模型]
    E --> H[更多特征 / 复杂模型 / 减弱正则化]
    F --> I[部署]
```

| 症状 | 诊断 | 修复 |
|---------|-----------|-----|
| 训练误差高，测试误差高 | 偏差 | 更多特征、复杂模型、减弱正则化 |
| 训练误差低，测试误差高 | 方差 | 更多数据、正则化、更简单模型、随机失活 |
| 训练误差低，测试误差低 | 拟合良好 | 交付 |
| 训练误差下降，测试误差上升 | 正在过拟合 | 早停 |

### 实用策略(Strategie pratique)

**问题是偏差时：**
- 添加多项式或交互特征
- Utiliser des modèles plus flexibles, tels que des modèles de ligne alternatifs avec des arbres intégrés
-  Réduction de la force normale
- 尚未收时延长训练

**问题是方差时：**
- obtenir plus de données de formation
- Utilisation de la collecte de sacs, comme le "随机森林"
- 增强正则化, améliorer lambda 增加随时失活
- Caractéristiques de sélection, déménagement de la fréquence de bruit
- Utiliser le test de détection rapide

### 集成方法与方差降低 (Métodes d'assemblage et réduction des variantes)

Les méthodes d'assemblage sont les outils les plus pratiques pour lutter contre les différences.

**自助聚合（Bootstrap Aggregating，Bagging）**Dans les différents modèles de formation, les modèles sont formés à plusieurs échantillons, les prévisions sont faites en moyenne.

La raison de la mathématique est:$N$个方差均为 $\sigma^2$La moyenne des prévisions est de la valeur moyenne.$\sigma^2 / N$ Les modèles ne sont pas vraiment indépendants, car ils sont vus par des données similaires, de sorte que la diminution ne se situe pas dans des conditions indépendantes $1/N$C'est un peu trop petit, mais c'est encore très important.

**提升（Boosting）**通过顺序构建模型降低偏差, chaque nouveau modèle se préoccupe des erreurs de l'intégration actuelle. 梯度提升 (gradient boosting) et AdaBoost sont les principaux exemples.

| 方法 | 主要效果 | 偏差变化 | 方差变化 |
|--------|---------------|-------------|-----------------|
| 自助聚合（Bagging） | 降低方差 | 不变 | 降低 |
| 提升（Boosting） | 降低偏差 | 降低 | 可能增加 |
| 堆叠（Stacking） | 二者都降低 | 取决于元学习器 | 取决于基模型 |
| 随机失活（Dropout） | 隐式自助聚合 | 略增 | 降低 |

**实用规则：**基模型差高时,如深树、高次多项式,用自助聚合;基模型差高时,如浅树、简单线性模型,用提升──

### 學习曲线(Curves d'apprentissage)

Apprendre à dessiner des courbes de formation, à vérifier les erreurs avec les changements de taille du groupe de formation, est l'outil de diagnostic le plus pratique.

```mermaid
flowchart TD
    subgraph HB["高偏差学习曲线"]
        direction LR
        HB1["N 小：两个误差都高"]
        HB2["N 大：两个误差都收敛到高值"]
        HB1 --> HB2
    end

    subgraph HV["高方差学习曲线"]
        direction LR
        HV1["N 小：训练低、测试高，差距大"]
        HV2["N 大：差距缩小，但缓慢"]
        HV1 --> HV2
    end

    subgraph GF["良好拟合学习曲线"]
        direction LR
        GF1["N 小：有一定差距"]
        GF2["N 大：两个误差都收敛到低值"]
        GF1 --> GF2
    end
```

Comment expliquer:

| 场景 | 训练误差 | 验证误差 | 差距 | 含义 | 行动 |
|----------|---------------|-----------------|-----|---------------|------------|
| 高偏差 | 高 | 高 | 小 | 模型无法捕捉模式 | 更多特征、复杂模型、减弱正则化 |
| 高方差 | 低 | 高 | 大 | 模型记住训练数据 | 更多数据、正则化、更简单模型 |
| 拟合良好 | 中等 | 中等 | 小 | 泛化良好 | 交付 |
| 高方差，正在改善 | 低 | 随数据增加而降低 | 缩小 | 数据能解决的方差问题 | 收集更多数据 |
| 高偏差，曲线平坦 | 高 | 高且平坦 | 小且不变 | 更多数据无助 | 改变模型架构 |

Le point clé est que les deux courbes sont déjà platégalisées, les différences sont petites mais les erreurs sont élevées, plus de données inutiles, besoin de meilleurs modèles.

### 如何生成学习曲线(Comment générer des courbes d'apprentissage)

Il y a deux façons:

**方法 1：固定模型，改变训练集大小。**保持模型和超参数不变, entraînement sur un ensemble de formation de plus en plus grand, mesurez les erreurs de formation et d'évaluation de chaque taille.

**方法 2：固定数据，改变模型复杂度。**保持数据不变, travers travers travers complexité paramètres, tels que plusieurs types de fréquences, arbres profondes, niveaux, mesurer les différences de complexité et les différences d'essai.

两种方法互补――第一种告诉你更多数据是否有用,第二种告诉你改变模型是否有用――决定下一步之前,应都运行一遍――

```mermaid
flowchart TD
    A[模型表现不佳] --> B[生成学习曲线]
    B --> C{训练与验证的差距？}
    C -->|差距大，验证误差仍下降| D[更多数据有帮助]
    C -->|差距小，两者都高| E[更多数据无助]
    C -->|差距大，验证曲线平坦| F[正则化或简化]
    E --> G[生成验证曲线]
    G --> H[尝试更复杂模型]
```

```figure
bias-variance
```

## 动手实现(Cachez-le)

`code/bias_variance.py`运行完整的偏差差差差分解实验── 下面逐步说明方法──

### 第 1 步: générer des données synthétiques à partir d'une fonction connue)

Utilisation `f(x) = sin(1.5x) + 0.5x`Après une fonction réelle connue, on peut calculer avec précision les différences de parité et de parité.

```python
def true_function(x):
    return np.sin(1.5 * x) + 0.5 * x

def generate_data(n_samples=30, noise_std=0.5, x_range=(-3, 3), seed=None):
    rng = np.random.RandomState(seed)
    x = rng.uniform(x_range[0], x_range[1], n_samples)
    y = true_function(x) + rng.normal(0, noise_std, n_samples)
    return x, y
```

### 第 2 步: Self-assistance avec plusieurs projets de préparation (échantillonnage et montage polynomial de la bande de démarrage)

Pour chaque séquence de plusieurs tests, on extrait plusieurs ensembles d'entraînement autonomes, on s'adapte à plusieurs tests, on enregistre les prévisions sur le net de tests fixes, et on obtient ainsi la distribution des prévisions de chaque test.

```python
def fit_polynomial(x_train, y_train, degree, lam=0.0):
    X = np.column_stack([x_train ** d for d in range(degree + 1)])
    if lam > 0:
        penalty = lam * np.eye(X.shape[1])
        penalty[0, 0] = 0
        w = np.linalg.solve(X.T @ X + penalty, X.T @ y_train)
    else:
        w = np.linalg.lstsq(X, y_train, rcond=None)[0]
    return w
```

Il est adapté à 200 échantillons différents d'autonomie. Chaque échantillon provient de la même distribution de base, mais contient des points différents.

### 第 3 步: calcul du particule squares et du particule décomposition

Chaque test a 200 groupes de prédictions, qui peuvent être directement définies en calcul:

```python
mean_pred = predictions.mean(axis=0)
bias_sq = np.mean((mean_pred - y_true) ** 2)
variance = np.mean(predictions.var(axis=0))
total_error = np.mean(np.mean((predictions - y_true) ** 2, axis=1))
```

- `mean_pred`Il s'agit d'une estimation de l'autodéfense.$\mathbb{E}[\hat{f}(x)]$
- `bias_sq`est le carré de la différence moyenne prévue par rapport à la valeur réelle
- `variance`est la valeur moyenne du degré de dispersion
- `total_error`应近似等于 $\text{bias}^2 + \text{variance} + \text{noise}$

### 第 4 步: apprendre曲线 (Curves d'apprentissage)

Apprendre à fixer la complexité du modèle, à suivre le train de taille, à démontrer le modèle sous réserve de données ou de capacités limitées.

```python
def demo_learning_curves():
    sizes = [10, 15, 20, 30, 50, 75, 100, 150, 200, 300]
    degree = 5

    for n in sizes:
        train_errors = []
        test_errors = []
        for seed in range(50):
            x_train, y_train = generate_data(n_samples=n, seed=seed * 100)
            w = fit_polynomial(x_train, y_train, degree)
            train_pred = predict_polynomial(x_train, w)
            train_mse = np.mean((train_pred - y_train) ** 2)
            test_pred = predict_polynomial(x_test, w)
            test_mse = np.mean((test_pred - y_test) ** 2)
            train_errors.append(train_mse)
            test_errors.append(test_mse)
        # Average over runs gives the learning curve point
```

Pour un modèle de différence de hauteur, par exemple 5 fois plus de données sur les données, on peut voir:
- L'erreur de formation est faible, mais la mémoire devient difficile à retenir.
- 测试差起初高, avec le modèle obtient plus de signaux et baisse
- Les données augmentent lorsque la différence diminue

Pour le modèle de différence de hauteur (environ 1 fois), les deux types d'erreurs sont rapidement atteints de la même hauteur, plus de données sont disponibles.

### 第5 étape: traversé à la force de la régulation

代码 également contenu `demo_regularization_sweep()`, fixée à l'aide de plusieurs éléments de la taille de la Ridge, la Ridge a une intensité normale de 0,001 à 100°C.

```python
def demo_regularization_sweep():
    alphas = [0.001, 0.005, 0.01, 0.05, 0.1, 0.5, 1.0, 5.0, 10.0, 50.0, 100.0]
    for alpha in alphas:
        results = bias_variance_decomposition([15], lam=alpha)
        r = results[15]
        print(f"alpha={alpha:.3f}  bias={r['bias_sq']:.4f}  var={r['variance']:.4f}")
```

Le modèle suit le bruit de son propre modèle, le volume de son propre modèle, le volume de son propre modèle, le volume de son propre modèle, le volume de son propre modèle, le volume de son propre modèle, le volume de son propre modèle, le volume de son propre modèle, le volume de son propre modèle, le volume de son propre modèle, le volume de son propre modèle, le volume de son propre modèle, le volume de son propre modèle, le volume de son propre modèle, le volume de son propre modèle, le volume de son propre modèle, le volume de son propre modèle, le volume de son propre modèle, le volume de son propre modèle, le volume de son propre modèle, le volume de son propre modèle, le volume de son propre modèle, le volume de son propre modèle, le volume de son propre modèle, le volume de son propre modèle, le volume de son propre modèle, le volume de son propre modèle, le volume de son propre modèle, le volume de son propre modèle, le volume de son propre modèle, le volume de son propre modèle, le volume de son propre modèle, le volume de son propre modèle, le volume de son propre modèle, le volume de son propre modèle, le volume de son propre modèle, le plus grand nombre de son propre modèle, le plus grand nombre de son ensemble, le plus grand nombre de son ensemble, le plus grand nombre de son ensemble, le plus grand nombre de ses composite, le plus grand, le plus grand, le plus grand, le plus grand, le plus grand, le plus grand, le plus grand, le plus grand, le plus grand, le plus grand, le plus grand, le plus grand, le plus grand, le plus grand, le plus grand, le plus grand, le plus grand, le plus grand, le plus grand, le plus grand, le plus grand, le plus grand, le plus grand, le plus grand, le plus grand, le plus grand, le plus grand, le plus.

Le nombre de fois de variation est le même que le nombre de fois de variation, mais la quantité de contrôle varie de la séparation à la continuité.

## 实际应用(Utilisez-le)

magasin  fournir `learning_curve`et `validation_curve`Il n'est pas nécessaire de rédiger un cycle d'autodéfense pour effectuer ces diagnostics automatiquement.

### 验证曲线:遍历模型复杂度(Curve de validation: complexité du modèle de balayage)

```python
from sklearn.model_selection import validation_curve
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import PolynomialFeatures
from sklearn.linear_model import Ridge

degrees = list(range(1, 16))
train_scores_all = []
val_scores_all = []

for d in degrees:
    pipe = make_pipeline(PolynomialFeatures(d), Ridge(alpha=0.01))
    train_scores, val_scores = validation_curve(
        pipe, X, y, param_name="polynomialfeatures__degree",
        param_range=[d], cv=5, scoring="neg_mean_squared_error"
    )
    train_scores_all.append(-train_scores.mean())
    val_scores_all.append(-val_scores.mean())
```

Ceci donne directement une courbe de poids de différence.

### 學习曲线:遍历训练集大小(Curve d'apprentissage: taille de l'ensemble de formation)

```python
from sklearn.model_selection import learning_curve

pipe = make_pipeline(PolynomialFeatures(5), Ridge(alpha=0.01))
train_sizes, train_scores, val_scores = learning_curve(
    pipe, X, y, train_sizes=np.linspace(0.1, 1.0, 10),
    cv=5, scoring="neg_mean_squared_error"
)
train_mse = -train_scores.mean(axis=1)
val_mse = -val_scores.mean(axis=1)
```

 dessin `train_mse`- Je suis là.`val_mse`Avec`train_sizes` la courbe de changement, sa forme révélant la situation du modèle

### 结合正则化遍历的交叉验证(Validation croisée avec régulation de l'analyse)

```python
from sklearn.model_selection import cross_val_score

alphas = [0.001, 0.01, 0.1, 1.0, 10.0, 100.0]
for alpha in alphas:
    pipe = make_pipeline(PolynomialFeatures(10), Ridge(alpha=alpha))
    scores = cross_val_score(pipe, X, y, cv=5, scoring="neg_mean_squared_error")
    print(f"alpha={alpha:>7.3f}  MSE={-scores.mean():.4f} +/- {scores.std():.4f}")
```

Le modèle fixe est la complexité, la force normale et la complexité. Vous verrez le même effet de différence: alpha 低 signifie "high", alpha high signifie "high".

### 综合应用:完整诊断工作流(Mettre tout ensemble: un flux de travail de diagnostic complet)

实践中, selon les modalités suivantes:

1. 訓練模型,計算訓練誤差和測試誤差──
2. Il y a un problème de différence, saute à la 4e étape.
3. 训练低、测试高: il existe des différences de difficulté.
4.  traverser les principales complexités des paramètres générateurs de la courbe de vérification, trouver le meilleur équilibre
5. Dans ce cas, il faut plus de données ou de correction.
6. Utilisation `cross_val_score`尝试不同 alpha 的 Ridge/Lasso,选择交叉验证误差最低的 alpha──

Pour la plupart des données de la table, cela prend 10 à 15 minutes de calcul, mais peut être économisé quelques heures de devinettes.

## 交付成果(Envoyez-le)

Le programme de formation`outputs/prompt-model-diagnostics.md`

## 练习(Les exercices)

1. - Je veux le faire .`noise_std=0`(sans bruit) ¿运行分解──不可约误差项会怎么样?

2. Le nombre de séances d'entraînement augmentera de 30 à 300.

3. Dans l'expérimentation, rejoindre L2 正则化 (→ Retour) ・・・ Fixée (→ 15 fois),$\text{bias}^2$和 variance avec la variation de la ligne de l'image.

4. Pour modifier la vraie fonction de plusieurs éléments en `sin(x)`◊ Le décalage/découplement des différences est-il modifié?

5. Réalisation d'un simple emballage auto-assisté: entraînement sur un échantillon auto-assisté 10 modèles et prévision moyenne, démontrant comment il réduit la différence de façade et ne augmente pas considérablement la différence de façade.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 偏差（Bias） | “模型太简单” | 错误假设产生的系统性误差，即模型平均预测与真值之差。 |
| 方差（Variance） | “模型过拟合” | 对训练数据敏感而产生的误差，即不同训练集之间预测的变化程度。 |
| 不可约误差（Irreducible Error） | “数据中的噪声” | 真实数据生成过程的随机性所带来的误差，任何模型都无法消除。 |
| 欠拟合（Underfitting） | “学得不够” | 模型偏差高，甚至在训练数据上也错过真实模式。 |
| 过拟合（Overfitting） | “记住数据” | 模型方差高，拟合训练数据中不能泛化的噪声。 |
| 正则化（Regularization） | “约束模型” | 加入惩罚降低模型复杂度，用增加偏差换取降低方差。 |
| 双下降（Double Descent） | “更多参数可能有用” | 模型容量远超插值阈值后，测试误差再次下降。 |
| 模型复杂度（Model Complexity） | “模型有多灵活” | 模型拟合任意模式的容量，由架构、特征或正则化控制。 |

## 延伸阅读(Profondir la lecture)

- [Hastie、Tibshirani、Friedman：统计学习基础（Elements of Statistical Learning）第 7 章](https://hastie.su.domains/ElemStatLearn/): différence 方差分解的权威论述
- [Belkin 等：调和现代机器学习实践与偏差–方差权衡（Reconciling modern machine learning practice and the bias-variance trade-off，2019）](https://arxiv.org/abs/1812.11118): Deuxième partie
- [Nakkiran 等：深度双下降（Deep Double Descent，2019）](https://arxiv.org/abs/1912.02292): la taille et le modèle de la taille double baisse
- [Scott Fortmann-Roe：理解偏差–方差权衡（Understanding the Bias-Variance Tradeoff）](http://scott.fortmann-roe.com/docs/BiasVariance.html): explication de la réalité
