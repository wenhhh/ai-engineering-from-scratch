# 集成方法(Métodes d'assemblage)

> Un groupe de faibles apprenants (en anglais seulement) peuvent devenir des apprenants forts (en anglais seulement).

**Type:** Build
**Language:**Python
**Prerequisites:** 第 2 阶段，第 10 课：偏差–方差权衡（Bias-Variance Tradeoff）
**Time:** 约 120 分钟

## Objectifs d'apprentissage)

- De la réalisation de AdaBoost et de la gradience de promotion (Gradient Boosting), expliquer comment améliorer la différence progressivement
- 构建装袋集成(Bagging Ensemble), démonstration de la façon dont la moyenne des modèles de recherche réduit la différence de taille en cas de différence de taille
- Comparer les sacs de bagages, les sacs de bagages, les sacs de bagages, les sacs de bagages, les sacs de bagages, les sacs de bagages, les sacs de bagages, les sacs de bagages, les sacs de bagages, les sacs de bagages, les sacs de bagages, les sacs de bagages, les sacs de bagages, les sacs de bagages, les sacs de bagages, les sacs de bagages, les sacs de bagages, les sacs de bagages, les sacs de bagages, les sacs de bagages, les sacs de bagages, les sacs de bagages, les sacs de bagages, les sacs de bagages, les sacs de bagages, les sacs de bagages, les sacs de bagages, les sacs de bagages, etc.
- 评估集成多样性(Ensemble Diversity), expliquer augmenter l'indépendance faible apprentissage pour pourquoi peut améliorer la précision du vote majoritaire

## 问题(Le problème)

单棵决策树 (单棵决策树) 训练快、易解释,但过合――单个线性模型在复杂边界上又过合――你可以花几天设计完美的模型架构,也可以组合一组不完美的模型,得到比其中任何单个模型都更好的结果――

La méthode d'intégration fait exactement cela. Elles ont gagné la compétition de données de format Kaggle, la technique la plus fiable, soutenant le système d'apprentissage automatique de la plupart des environnements de production, et ont également montré l'effet réel de la balance des différences.

## 核心概念 (Le concept)

### 集成为何有效(Pourquoi les ensembles travaillent)

Il y a une hypothèse .$N$个独立分类器(Classifiateurs), pour chaque catégorie$p > 0.5$◊La majorité des voix:

```math
P(\text{majority correct}) = \sum_{k > N/2} \binom{N}{k} p^k (1-p)^{N-k}
```

Si 21 taux d'exactitude sont de 60% en moyenne, le taux d'exactitude de la majorité des voix est d'environ 74%; augmenté à 101%, le taux d'exactitude monte à 84%[6].

关键要求是:**多样性（Diversity）**Si tous les modèles commettent les mêmes erreurs, les assembler n'a pas aidé.

- Utilisez différents entraînements
- Utilisez différents traits de caractère
- Il faut le faire.
- Utilise différents modèles familiaux

### 装袋:自助聚合(Bacagement / Bootstrap Aggregation)

L'emballage permet à chaque modèle de créer une variété de données de formation en utilisant différents modèles de formation.

```mermaid
flowchart TD
    D[训练数据] --> B1[自助样本 1]
    D --> B2[自助样本 2]
    D --> B3[自助样本 3]
    D --> BN[自助样本 N]

    B1 --> M1[模型 1]
    B2 --> M2[模型 2]
    B3 --> M3[模型 3]
    BN --> MN[模型 N]

    M1 --> V[平均或多数投票]
    M2 --> V
    M3 --> V
    MN --> V

    V --> P[最终预测]
```

Les échantillons de l'autodéfense sont effectués à partir des données originales, de la même taille que les données originales.

Les sacs de chargement sont réduits en cas de différence de taille non évidente. Chaque arbre est adapté à son propre modèle de support, mais chaque arbre est adapté différemment, de sorte qu'il est nécessaire d'obtenir une capacité moyenne de résistance au bruit.

**随机森林（Random Forests）**Une étape est ajoutée sur la base du sachet: chaque division ne prend en compte que le nombre de caractéristiques choisies au hasard.`sqrt(n_features)`, dans le retour`n_features / 3`Il y a une autre.

### 提升:顺序纠错(Boosting / Correction d'erreur séquentielle)

提升按顺序训练模型,每个新模型都重点处理之前模型预测错误的样本──

```mermaid
flowchart LR
    D[带权重的数据] --> M1[模型 1]
    M1 --> E1[找出错误]
    E1 --> W1[增加错误样本的权重]
    W1 --> M2[模型 2]
    M2 --> E2[找出错误]
    E2 --> W2[增加错误样本的权重]
    W2 --> M3[模型 3]
    M3 --> F[所有模型的加权和]
```

提升降偏差──每一个新模型纠正正正正正前集成的系统性错误──最终预测是所有模型的加权和,表现更好的模型获得更高权──

Le prix est: lorsque le nombre de tours est trop élevé, l'élévation peut être trop adaptée, car elle continue à s'adapter à des échantillons plus difficiles, et certains d'entre eux peuvent être simplement du bruit.

### Autodétermination et amélioration

L'adaptation est le premier algorithme de mise à niveau pratique. Il est utilisé pour les bases de formation de base.

算法 comme ci-dessous:

```
1. 初始化样本权重：对所有 i，w_i = 1/N

2. 对 t = 1 到 T：
   a. 在加权数据上训练弱学习器 h_t
   b. 计算加权误差：
      err_t = sum(w_i * I(h_t(x_i) != y_i)) / sum(w_i)
   c. 计算模型权重：
      alpha_t = 0.5 * ln((1 - err_t) / err_t)
   d. 更新样本权重：
      w_i = w_i * exp(-alpha_t * y_i * h_t(x_i))
   e. 归一化权重，使其总和为 1

3. 最终预测：H(x) = sign(sum(alpha_t * h_t(x)))
```

Les modèles à faible déficit obtiennent un plus grand alpha. Les modèles à faible déficit obtiennent un plus grand poids.

### 梯度提升 (augmentation du degré)

梯度提升将提升方法推广到任意损失函数──它不对样本重加权,而是让每个新模型适应当前集成的残差 (Résidu),即损失的负梯度──

```
1. 初始化：F_0(x) = argmin_c sum(L(y_i, c))

2. 对 t = 1 到 T：
   a. 计算伪残差（Pseudo-Residuals）：
      r_i = -dL(y_i, F_{t-1}(x_i)) / dF_{t-1}(x_i)
   b. 用树 h_t 拟合残差 r_i
   c. 寻找最优步长：
      gamma_t = argmin_gamma sum(L(y_i, F_{t-1}(x_i) + gamma * h_t(x_i)))
   d. 更新：
      F_t(x) = F_{t-1}(x) + learning_rate * gamma_t * h_t(x)

3. 最终预测：F_T(x)
```

Pour les pertes de la différence carrée, la différence est la différence réelle:$r_i = y_i - F_{t-1}(x_i)$                                                                                                                                                                                                                                                              

Le taux d'apprentissage (Learning Rate), également appelé taux de contraction (Shrinkage), contrôle de la contribution de chaque arbre.

### XGBoost: pourquoi il domine les données tabulaires)

XGBoost (extreme Gradient Boosting) par l'amélioration de l'ingénierie, rendant le gradient de la mise en œuvre plus rapide, prévoir plus près, et résister à la mise en œuvre:

- **正则化目标（Regularized Objective）：**L'augmentation du pouvoir de la L1 et de la L2 sur les feuilles, empêchant le trop-confiance d'un seul arbre
- **二阶近似（Second-Order Approximation）：**En même temps, en utilisant les pertes de première et deuxième phase, prendre une meilleure décision de division
- **稀疏感知分裂（Sparsity-Aware Splits）：**Chaque division est apprise pour la meilleure direction de la défaillance des données, traitement de la défaillance de la valeur de la vie
- **列子采样（Column Subsampling）：**Comme la forêt, chaque division est caractérisée par une augmentation de la diversité.
- **加权分位数摘要（Weighted Quantile Sketch）：**High efficiency pour la recherche de points de division dans les données distribuées
- **缓存感知块结构（Cache-Aware Block Structure）：** pour le CPU 缓存行优化内存布局

Pour les données de type XGBoost et les LightGBM qui sont toujours supérieures aux réseaux neuraux, cette situation ne changera pas à court terme. Si vos données peuvent être organisées en un type de type, commencez à augmenter de la échelle.

### 堆叠:元学习(Stacking / Meta-Learning)

Le modèle de prédiction de plusieurs bases est un modèle de prédiction de méta-apprenant.

```mermaid
flowchart TD
    D[训练数据] --> M1[模型 1：随机森林]
    D --> M2[模型 2：支持向量机]
    D --> M3[模型 3：逻辑回归]

    M1 --> P1[预测 1]
    M2 --> P2[预测 2]
    M3 --> P3[预测 3]

    P1 --> META[元学习器]
    P2 --> META
    P3 --> META

    META --> F[最终预测]
```

Si le développement de la formation en formation est plus important dans certaines régions, alors que le développement de la formation en formation en formation est plus important dans d'autres régions, alors la formation en formation en formation est plus efficace.

Pour éviter la fuite de données, il faut passer par le trainage en train de faire des tests de génération de données.

### 投票(Voting)

C'est la plus simple des combinaisons, la prédiction directe.

- **硬投票（Hard Voting）：**Pour les étiquettes de catégorie, le vote est majoritaire.
- **软投票（Soft Voting）：**Pour une prévision de la probabilité de rechercher la moyenne, choisissez la catégorie la plus élevée de la probabilité moyenne.

```figure
f3-ensemble-average
```

## 动手实现(Cachez-le)

### 第 1 步: décision tree,基学习器(Décision Stump / Base Learner)

`code/ensembles.py`Le code central commence par le code de la réalisation de tout le contenu.

```python
class DecisionStump:
    def __init__(self):
        self.feature_idx = None
        self.threshold = None
        self.polarity = 1
        self.alpha = None

    def fit(self, X, y, weights):
        n_samples, n_features = X.shape
        best_error = float("inf")

        for f in range(n_features):
            thresholds = np.unique(X[:, f])
            for thresh in thresholds:
                for polarity in [1, -1]:
                    pred = np.ones(n_samples)
                    pred[polarity * X[:, f] < polarity * thresh] = -1
                    error = np.sum(weights[pred != y])
                    if error < best_error:
                        best_error = error
                        self.feature_idx = f
                        self.threshold = thresh
                        self.polarity = polarity

    def predict(self, X):
        n = X.shape[0]
        pred = np.ones(n)
        idx = self.polarity * X[:, self.feature_idx] < self.polarity * self.threshold
        pred[idx] = -1
        return pred
```

### 第 2 步: de zéro réaliser AdaBoost(AdaBoost de zéro)

```python
class AdaBoostScratch:
    def __init__(self, n_estimators=50):
        self.n_estimators = n_estimators
        self.stumps = []
        self.alphas = []

    def fit(self, X, y):
        n = X.shape[0]
        weights = np.full(n, 1 / n)

        for _ in range(self.n_estimators):
            stump = DecisionStump()
            stump.fit(X, y, weights)
            pred = stump.predict(X)

            err = np.sum(weights[pred != y])
            err = np.clip(err, 1e-10, 1 - 1e-10)

            alpha = 0.5 * np.log((1 - err) / err)
            weights *= np.exp(-alpha * y * pred)
            weights /= weights.sum()

            stump.alpha = alpha
            self.stumps.append(stump)
            self.alphas.append(alpha)

    def predict(self, X):
        total = sum(a * s.predict(X) for a, s in zip(self.alphas, self.stumps))
        return np.sign(total)
```

### 第 3 步: de zéro réalisation 梯度提升 (augmentation du degré de croissance à partir de zéro)

```python
class GradientBoostingScratch:
    def __init__(self, n_estimators=100, learning_rate=0.1, max_depth=3):
        self.n_estimators = n_estimators
        self.lr = learning_rate
        self.max_depth = max_depth
        self.trees = []
        self.initial_pred = None

    def fit(self, X, y):
        self.initial_pred = np.mean(y)
        current_pred = np.full(len(y), self.initial_pred)

        for _ in range(self.n_estimators):
            residuals = y - current_pred
            tree = SimpleRegressionTree(max_depth=self.max_depth)
            tree.fit(X, residuals)
            update = tree.predict(X)
            current_pred += self.lr * update
            self.trees.append(tree)

    def predict(self, X):
        pred = np.full(X.shape[0], self.initial_pred)
        for tree in self.trees:
            pred += self.lr * tree.predict(X)
        return pred
```

### 第 4 步: comparer avec les produits de la consommation

Codes de vérification de notre réalisation de zéro avec les produits de l'entreprise `AdaBoostClassifier`et `GradientBoostingClassifier`̇ avec un taux de précision relativement proche, et des comparaisons complémentaires de toutes les méthodes.

## 实际应用(Utilisez-le)

### Chaque méthode est utilisée à quel moment ?

| 方法 | 降低的误差 | 最适合 | 注意事项 |
|--------|---------|----------|---------------|
| 装袋 / 随机森林（Bagging / Random Forest） | 方差 | 噪声数据、特征较多 | 无法改善偏差 |
| AdaBoost | 偏差 | 干净数据、简单基学习器 | 对离群点和噪声敏感 |
| 梯度提升（Gradient Boosting） | 偏差 | 表格数据、竞赛 | 训练慢，不调参容易过拟合 |
| XGBoost / LightGBM | 两者 | 生产环境中的表格机器学习 | 超参数较多 |
| 堆叠（Stacking） | 两者 | 争取最后 1–2% 的准确率提升 | 复杂，元学习器可能过拟合 |
| 投票（Voting） | 方差 | 快速组合多样化模型 | 只有模型具有多样性时才有效 |

### 表格数据的生产技术组合(La pile de production pour les données de tableau)

Pour la plupart des questions de prédiction, suivez les séries suivantes:

1. Utilisation de paramètres**LightGBM 或 XGBoost**
2. 调整 n_estimators、apprentissage_rate、max_depth、min_child_weight
3. Si vous avez besoin de recourir à la hausse de 0,5% finale, utilisez 35 modèles diversifiés pour construire des ensembles de
4. Tout le monde utilise le lien

Malgré les efforts de recherche, les réseaux neuraux sont presque toujours en phase avec l'amélioration des données de la structure. TabNet, Node et autres structures similaires peuvent parfois être égalés, mais très peu dépassent les XGBoost entièrement modifiés.

## 交付成果(Envoyez-le)

本课产 出 `outputs/prompt-ensemble-selector.md`, dont les conseils vous aideront à choisir la méthode d'intégration appropriée pour un ensemble de données donné. Décrire vos données (taille, type de caractéristiques, niveau de bruit, équilibre de catégories) ainsi que les problèmes à résoudre.`outputs/skill-ensemble-builder.md`Il y a une autre.

## 练习(Les exercices)

1. Modifier AdaBoost  Implementation, enregistrer le taux de précision de formation après chaque tour  Traiter le taux de précision avec la variation de la courbe du nombre d'estimatrices 

2. Pour revenir à la forêt, rejoindre le monde des forêts.`max_features=sqrt(n_features)`                                                                                                                                                                                                                                                              

3. Dans le cadre de la mise en œuvre de la mise en place de la mise en place de la mise en place de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en

4. Utilise trois modèles de base: un modèle de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de base de

5. Dans le même ensemble de données, en utilisant des paramètres par défaut pour exécuter XGBoost, comparer le taux de précision avec votre augmentation de la gradience de réalisation à partir de zéro.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 装袋（Bagging） | “在随机子集上训练” | 自助聚合：在自助样本上训练模型，通过预测平均降低方差 |
| 提升（Boosting） | “关注难样本” | 顺序训练模型，让每个模型纠正当前集成的错误，以降低偏差 |
| 自适应提升（AdaBoost） | “重新加权数据” | 通过更新样本权重进行提升；给误分类点更高权重，供下一个学习器使用 |
| 梯度提升（Gradient Boosting） | “拟合残差” | 让每个新模型拟合损失函数的负梯度，实现提升 |
| XGBoost | “Kaggle 利器” | 结合正则化、二阶优化和系统级加速技巧的梯度提升 |
| 堆叠（Stacking） | “模型之上再放模型” | 将基模型的预测作为元学习器的输入特征 |
| 随机森林（Random Forest） | “许多随机化的树” | 对决策树进行装袋，并在每次分裂时随机采样特征，以增加多样性 |
| 集成多样性（Ensemble Diversity） | “犯不同的错误” | 模型错误之间必须不相关，集成才有可能优于单个模型 |
| 袋外误差（Out-of-Bag Error） | “免费的验证” | 将未被自助采样抽中的样本（约 36.8%）作为验证集，无须另留数据 |

## 延伸阅读(Profondir la lecture)

- [Schapire 与 Freund：提升方法：基础与算法（Boosting: Foundations and Algorithms）](https://mitpress.mit.edu/9780262526036/)AdaBoost 创始人编写的书: AdaBoost 创始人编写的书
- [Friedman：贪心函数逼近：梯度提升机（Greedy Function Approximation: A Gradient Boosting Machine，2001）](https://doi.org/10.1214/aos/1013203451): Étude originale de la réforme
- [Chen 与 Guestrin：XGBoost（2016）](https://arxiv.org/abs/1603.02754):XGBoost 论文
- [Wolpert：堆叠泛化（Stacked Generalization，1992）](https://www.sciencedirect.com/science/article/abs/pii/S0893608005800231): complément de l'article original
- [scikit-learn 集成方法（Ensemble Methods）](https://scikit-learn.org/stable/modules/ensemble.html): pratique référence
