# 超参数调优(Tuning des hyperparamètres)

> Les superparamètres sont les éléments de la rotation de l'entraînement.

**Type:** Build
**Language:**Python
**Prerequisites:** 第 2 阶段，第 11 课：集成方法（Ensemble Methods）
**Time:** 约 90 分钟

## Objectifs d'apprentissage)

- De la recherche de réseau à la recherche de réseau à la recherche aléatoire à la recherche aléatoire à la recherche aléatoire à la recherche aléatoire à la recherche aléatoire à la recherche aléatoire à la recherche aléatoire à la recherche aléatoire à la recherche aléatoire à la recherche aléatoire à la recherche aléatoire à la recherche aléatoire à la recherche aléatoire à la recherche aléatoire à la recherche aléatoire à la recherche aléatoire à la recherche aléatoire à la recherche aléatoire à la recherche aléatoire à la recherche aléatoire à la recherche aléatoire à la recherche aléatoire à la recherche aléatoire à la recherche aléatoire à la recherche aléatoire à la recherche aléatoire à la recherche aléatoire à la recherche aléatoire à l'échantillonnage.
- Expliquer pourquoi la recherche de l'élément est meilleure que la recherche de la grille
- Utilisation de l'option de recherche de base et de recherche de base
- design superparamètres modification stratégies, en utilisant des tests de croisement appropriés pour éviter de trop convenir à des tests de collection

## 问题(Le problème)

Votre modèle de degré d'amélioration contient le taux d'apprentissage, le nombre d'arbres, la profondeur maximale, le nombre d'échantillons minimum de chaque point de feuille, le taux de prélèvement et le taux de prélèvement, il y a six superparamètres.$5^6 = 15{,}625$Chaque entraînement prend 10 secondes, toutes les tentatives nécessitent 43 heures de calcul.

La recherche en ligne est la méthode la plus intuitive, mais aussi la plus mauvaise après l'expansion de la taille. À mesure que la recherche obtient de meilleurs résultats avec moins de calcul, l'optimisation de Bayes s'améliore en apprenant les résultats de l'évaluation passée.

## 核心概念 (Le concept)

### 参数与超参数(Paramètres contre hyperparamètres)

参数(paramètres) sont apprises pendant l'entraînement, par exemple le poids, la position et la division  valeur──超参数(Hyperparamètres) sont définis au début de l'entraînement, contrôlent la façon dont l'apprentissage se déroule──

| 超参数 | 控制什么 | 典型范围 |
|---------------|-----------------|---------------|
| 学习率（Learning Rate） | 每次更新的步长 | 0.001 到 1.0 |
| 树的数量 / 训练轮数（Epochs） | 训练多久 | 10 到 10,000 |
| 最大深度（Max Depth） | 模型复杂度 | 1 到 30 |
| 正则化（Regularization，$\lambda$） | 防止过拟合 | 0.0001 到 100 |
| 批大小（Batch Size） | 梯度估计噪声 | 16 到 512 |
| 丢弃率（Dropout Rate） | 丢弃的神经元比例 | 0.0 到 0.5 |

### 网格搜索(Réseau de recherche)

网格搜索评估指定取值的每种组合──它穷尽一切情况,易懂,但开销随着超参数数数量呈指数增长──

```
两个超参数的网格：

  learning_rate: [0.01, 0.1, 1.0]
  max_depth:     [3, 5, 7]

  评估次数：3 x 3 = 9 种组合

  (0.01, 3)  (0.01, 5)  (0.01, 7)
  (0.1,  3)  (0.1,  5)  (0.1,  7)
  (1.0,  3)  (1.0,  5)  (1.0,  7)
```

网格搜索: une défaillance fondamentale: si un paramètre est important, un autre n'est pas important, la plupart des évaluations sont gaspillées.

### 随机搜索(Résultats aléatoires)

随时搜索从分布中采采样超参数,而不是使用网格――在同样的9次评估预算下, chaque superparamètre peut obtenir 9 valeurs différentes――

```mermaid
flowchart LR
    subgraph "Grid Search" ["网格搜索"]
        G1[3 个不同学习率]
        G2[3 个不同最大深度]
        G3[共 9 次评估]
    end

    subgraph "Random Search" ["随机搜索"]
        R1[9 个不同学习率]
        R2[9 个不同最大深度]
        R3[共 9 次评估]
    end
```

随机搜索胜过网格搜索的原因(Bergstra 与 Bengio,2012):

- Les superparamètres ont généralement une dimension de validité inférieure. Pour un problème donné, 6 superparamètres ne sont généralement que 1 à 2 réellement importants.
- 网格搜索在不重要维度上浪费评估──
- Dans le même budget, le temps de recherche peut couvrir plus densément les dimensions importantes.
-  En effectuant 60 essais aléatoires, il y a 95% de chances de trouver des points qui ne dépassent pas 5% du taux optimal, à condition qu'un tel point existe dans le espace de recherche 

### 贝叶斯优化(Optimisation bayésienne)

随机搜索忽略结果──它不会学到高学习率导致发散,也不会学到深度 3 持续优于深度 10──贝叶斯优化利用过去的评估决定下一步在哪里搜索──

```mermaid
flowchart TD
    A[定义搜索空间] --> B[评估初始随机点]
    B --> C[用结果拟合代理模型]
    C --> D[使用采集函数选择下一个点]
    D --> E[在该点评估模型]
    E --> F{预算耗尽？}
    F -->|否| C
    F -->|是| G[返回已找到的最佳超参数]
```

Deux éléments clés:

**代理模型（Surrogate Model）：**评估低成本模型, habituellement高斯过程 (Gaussian Process), est utilisé pour approcher la fonction cible coûteuse.

**采集函数（Acquisition Function）：**L'exploitation, dans un bon endroit connu (à proximité) et l'exploration (à proximité)

- **期望改进（Expected Improvement，EI）：** prévoir combien ce point par rapport aux meilleurs résultats actuels peut améliorer ?
- **置信上界（Upper Confidence Bound，UCB）：**预测加上某倍数不确定性──较高的UCB表示该点有希望,或尚未充分探索──
- **改进概率（Probability of Improvement，PI）：**Quelle est la probabilité que ce point soit supérieur au meilleur résultat actuel ?

L'optimisation de la base ne nécessite généralement que la recherche au hasard de 1/2 à 1/5 des évaluations, pour trouver de meilleurs superparamètres.

### Retour rapide

Si une configuration ne fonctionne pas correctement après 10 tours, arrêtez-la et continuez à essayer d'autres configurations.

策略 comprennent:
- **基于耐心值（Patience-Based）：**L'évaluation des pertes continuelles n'a pas été améliorée
- **中位数剪枝（Median Pruning）：**Le résultat intermédiaire d'un essai est différent de celui qui a été terminé lorsque l'essai s'arrête au même niveau.
- **Hyperband：**détablir un budget pour les nombreuses affectations, augmenter progressivement le budget des meilleures affectations

L'hyperband est particulièrement efficace. Il permet à 81 types de configurations de faire des exercices à 1 tour, de conserver le meilleur tiers, de leur donner 3 roues de budget, de conserver le meilleur tiers, selon ce type de recommandations.

### Apprendre à suivre les cours de formation

Le taux d'apprentissage est presque toujours le plus important superparamètre.

| 调度器 | 公式 | 适用场景 |
|-----------|---------|-------------|
| 阶梯衰减（Step Decay） | 每 N 轮乘以 0.1 | 经典卷积神经网络（CNN）训练 |
| 余弦退火（Cosine Annealing） | $\text{lr} \cdot 0.5 \cdot (1 + \cos(\pi t / T))$ | 现代默认方案 |
| 预热加衰减（Warmup + Decay） | 线性增大后进行余弦衰减 | Transformer |
| 单周期（One-Cycle） | 在一个周期内先增大后减小 | 快速收敛 |
| 平台期降率（Reduce on Plateau） | 指标停滞时按系数降低 | 稳妥的默认方案 |

### 超参数重要性 (importance du paramètre hyper)

Toutes les superparamètres ne sont pas aussi importantes. Les études de l'augmentation des niveaux de forêt et de la forêt ont montré des règles conformes:

**高重要性：**
- Le taux d'apprentissage (始终首先调整)
- 估计器数量 / 训练轮数(使用早停代替调参)
- Réglementation de la force

**中等重要性：**
- Nombre de profondeurs / niveaux maximaux
- Chaque année, le nombre de personnes qui ont perdu leur poids est de plus en plus élevé.
- Pourcentage de

**低重要性：**
- Le plus grand nombre de caractéristiques (pour les forêts)
- 具体激活函数的选择
- 批大小(在合理范围内)

Les paramètres de première modification restent à la valeur de la mise en valeur.

### 实践策略 (stratégie pratique)

```mermaid
flowchart TD
    A[从默认值开始] --> B[粗粒度随机搜索：20–50 次试验]
    B --> C[识别重要超参数]
    C --> D[精细随机或贝叶斯搜索：在缩小的空间内试验 50–100 次]
    D --> E[采用最佳超参数的最终模型]
    E --> F[在完整训练数据上重新训练]
```

具体流程:

1. **从库的默认值开始。**Elles sont choisies par des praticiens expérimentés, qui ont généralement atteint 80% de leur objectif.
2. **粗粒度随机搜索。**Utilisation rapide de l'entraînement
3. **分析结果。**Quels sont les superparametres liés à la performance ?
4. **精细搜索。**Dans un espace réduit, effectuer une recherche aléatoire de l'optimisation de la base ou de la recherche au hasard, expérimenter 50 à 100 fois.
5. Utilisez le meilleur paramètre de l'échelle,**在全部训练数据上重新训练**Il y a une autre.

### 整合交叉验证(Integration de la validation croisée)

Dans le cas d'une seule expérience, il existe un risque de sur-paramètres, le meilleur surparamètres possible pour cette expérience est de sur-adaptation.

- **外层循环**(évaluation): les données seront divisées en partie de formation et de test, le rapport ne présentera pas de performances préférentielles.
- **内层循环**(调参): la section de formation et de vérification sera encore divisée en entraînement et vérification, en recherchant le meilleur superparamètres.

```mermaid
flowchart TD
    D[完整数据集] --> O1[外层第 1 折：测试]
    D --> O2[外层第 2 折：测试]
    D --> O3[外层第 3 折：测试]
    D --> O4[外层第 4 折：测试]
    D --> O5[外层第 5 折：测试]

    O1 --> I1[在其余数据上进行内层 5 折交叉验证]
    I1 --> T1[第 1 折的最佳超参数]
    T1 --> E1[在外层测试第 1 折上评估]

    O2 --> I2[在其余数据上进行内层 5 折交叉验证]
    I2 --> T2[第 2 折的最佳超参数]
    T2 --> E2[在外层测试第 2 折上评估]
```

Chaque élément extérieur se décompose indépendamment à la recherche de son meilleur superparamètre.

Utilisation de la boîte de vitesses:

```python
from sklearn.model_selection import cross_val_score, GridSearchCV
from sklearn.ensemble import GradientBoostingRegressor

inner_cv = GridSearchCV(
    GradientBoostingRegressor(),
    param_grid={
        "learning_rate": [0.01, 0.05, 0.1],
        "max_depth": [2, 3, 5],
        "n_estimators": [50, 100, 200],
    },
    cv=5,
    scoring="neg_mean_squared_error",
)

outer_scores = cross_val_score(
    inner_cv, X, y, cv=5, scoring="neg_mean_squared_error"
)

print(f"Nested CV MSE: {-outer_scores.mean():.4f} +/- {outer_scores.std():.4f}")
```

Ainsi, le coût est élevé: 5 个外层折折 x 5 个内层折 x 27 个网格点 = 675 个模型适合, mais peut obtenir une estimation de performances fiable.

### 实践建议 (conseils pratiques)

**从学习率开始。**Pour une approche basée sur la échelle, il est toujours le superparamètre le plus important. Un mauvais taux d'apprentissage fera perdre de son sens à tous les autres facteurs.

**学习率和正则化使用对数均匀分布（Log-Uniform Distributions）。**La différence entre 0,001 et 0,01 et entre 0,1 et 1,0 est tout aussi importante.

**使用早停代替调整 n_estimators。**Pour les réseaux de promotion et de neurologie, les n_estimators ou le nombre de cycles d'entraînement seront plus grands, et il sera préférable de déterminer à l'avance quand arrêter.

**预算分配。**60% du budget de modification est utilisé pour les deux superparamètres les plus importants, les 40% restants sont utilisés pour les autres paramètres.

**尺度很重要。**Ne cherchez pas à la mesure de la quantité de données à la mesure de la quantité de données à la recherche.

| 模型类型 | 最重要的超参数 | 推荐搜索方法 | 预算 |
|-----------|--------------------|--------------------|--------|
| 随机森林（Random Forest） | n_estimators, max_depth, min_samples_leaf | 随机搜索，50 次试验 | 低（训练快） |
| 梯度提升（Gradient Boosting） | learning_rate, n_estimators, max_depth | 贝叶斯优化，100 次试验加早停 | 中等 |
| 神经网络（Neural Network） | learning_rate, weight_decay, batch_size | 贝叶斯或随机搜索，100 次以上 | 高（训练慢） |
| 支持向量机（SVM） | C, gamma（径向基函数核，RBF Kernel） | 对数尺度网格搜索，25–50 次 | 低（2 个参数） |
| Lasso / 岭回归（Ridge） | alpha | 对数尺度一维搜索，20 次 | 很低 |
| XGBoost | learning_rate, max_depth, subsample, colsample | 贝叶斯优化，100–200 次试验加早停 | 中等 |

**不确定时：**Utilisez une recherche au hasard, le nombre de fois de test est au moins 2 fois le nombre de superparamètres, par exemple 6 superparamètres au moins 12 fois.

```figure
k-fold-cv
```

## 动手实现(Cachez-le)

### 第 1 步: de la recherche de réseau à partir de zéro)

`code/tuning.py`Le code central a réalisé la recherche en ligne à partir de zéro, la recherche au hasard et un simple optimisateur de base.

```python
def grid_search(model_fn, param_grid, X_train, y_train, X_val, y_val):
    keys = list(param_grid.keys())
    values = list(param_grid.values())
    best_score = -float("inf")
    best_params = None
    n_evals = 0

    for combo in itertools.product(*values):
        params = dict(zip(keys, combo))
        model = model_fn(**params)
        model.fit(X_train, y_train)
        score = evaluate(model, X_val, y_val)
        n_evals += 1

        if score > best_score:
            best_score = score
            best_params = params

    return best_params, best_score, n_evals
```

### 第 2 步: de zéro réaliser avec la recherche aléatoire

```python
def random_search(model_fn, param_distributions, X_train, y_train,
                  X_val, y_val, n_iter=50, seed=42):
    rng = np.random.RandomState(seed)
    best_score = -float("inf")
    best_params = None

    for _ in range(n_iter):
        params = {k: sample(v, rng) for k, v in param_distributions.items()}
        model = model_fn(**params)
        model.fit(X_train, y_train)
        score = evaluate(model, X_val, y_val)

        if score > best_score:
            best_score = score
            best_params = params

    return best_params, best_score, n_iter
```

### 第 3 步:简化版贝叶斯优化(Optimisation bayésienne, simplifiée)

Le concept central est: pour les superparamètres de l'observation, les données sont données par le processus de recherche, puis la fonction d'extraction décide de l'étape suivante de la recherche.

```python
class SimpleBayesianOptimizer:
    def __init__(self, search_space, n_initial=5):
        self.search_space = search_space
        self.n_initial = n_initial
        self.X_observed = []
        self.y_observed = []

    def _kernel(self, x1, x2, length_scale=1.0):
        dists = np.sum((x1[:, None, :] - x2[None, :, :]) ** 2, axis=2)
        return np.exp(-0.5 * dists / length_scale ** 2)

    def _fit_gp(self, X_new):
        X_obs = np.array(self.X_observed)
        y_obs = np.array(self.y_observed)
        y_mean = y_obs.mean()
        y_centered = y_obs - y_mean

        K = self._kernel(X_obs, X_obs) + 1e-4 * np.eye(len(X_obs))
        K_star = self._kernel(X_new, X_obs)

        L = np.linalg.cholesky(K)
        alpha = np.linalg.solve(L.T, np.linalg.solve(L, y_centered))
        mu = K_star @ alpha + y_mean

        v = np.linalg.solve(L, K_star.T)
        var = 1.0 - np.sum(v ** 2, axis=0)
        var = np.maximum(var, 1e-6)

        return mu, var

    def _expected_improvement(self, mu, var, best_y):
        sigma = np.sqrt(var)
        z = (mu - best_y) / (sigma + 1e-10)
        ei = sigma * (z * norm_cdf(z) + norm_pdf(z))
        return ei

    def suggest(self):
        if len(self.X_observed) < self.n_initial:
            return sample_random(self.search_space)

        candidates = [sample_random(self.search_space) for _ in range(500)]
        X_cand = np.array([to_vector(c) for c in candidates])
        mu, var = self._fit_gp(X_cand)
        ei = self._expected_improvement(mu, var, max(self.y_observed))
        return candidates[np.argmax(ei)]

    def observe(self, params, score):
        self.X_observed.append(to_vector(params))
        self.y_observed.append(score)
```

Le modèle de prédiction de la prédiction de la prédiction de la prédiction de la prédiction de la prédiction de la prédiction de la prédiction de la prédiction de la prédiction de la prédiction de la prédiction de la prédiction de la prédiction de la prédiction de la prédiction de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de la prévention de

### 第 4 步: Comparer toutes les méthodes

Dans le même objectif de synthèse, trois méthodes sont utilisées et comparées. Ici, l'API diffère de l'application basée sur le modèle:

```python
def synthetic_objective(params):
    lr = params["learning_rate"]
    depth = params["max_depth"]
    return -(np.log10(lr) + 2) ** 2 - (depth - 4) ** 2 + 10

param_grid = {
    "learning_rate": [0.001, 0.01, 0.1, 1.0],
    "max_depth": [2, 3, 4, 5, 6, 7, 8],
}

grid_best = None
grid_score = -float("inf")
grid_history = []
for combo in itertools.product(*param_grid.values()):
    params = dict(zip(param_grid.keys(), combo))
    score = synthetic_objective(params)
    grid_history.append((params, score))
    if score > grid_score:
        grid_score = score
        grid_best = params

param_dist = {
    "learning_rate": ("log_float", 0.001, 1.0),
    "max_depth": ("int", 2, 8),
}

rand_best = None
rand_score = -float("inf")
rand_history = []
rng = np.random.RandomState(42)
for _ in range(28):
    params = {k: sample(v, rng) for k, v in param_dist.items()}
    score = synthetic_objective(params)
    rand_history.append((params, score))
    if score > rand_score:
        rand_score = score
        rand_best = params

optimizer = SimpleBayesianOptimizer(param_dist, n_initial=5)
bayes_history = []
for _ in range(28):
    params = optimizer.suggest()
    score = synthetic_objective(params)
    optimizer.observe(params, score)
    bayes_history.append((params, score))
bayes_score = max(s for _, s in bayes_history)

print(f"{'Method':<20} {'Best Score':>12} {'Evaluations':>12}")
print("-" * 50)
print(f"{'Grid Search':<20} {grid_score:>12.4f} {len(grid_history):>12}")
print(f"{'Random Search':<20} {rand_score:>12.4f} {len(rand_history):>12}")
print(f"{'Bayesian Opt':<20} {bayes_score:>12.4f} {len(bayes_history):>12}")
```

Dans le même budget, l'optimisation de base trouve généralement le meilleur score, car elle n'évaluera pas les pertes régionales nettement différentes.

## 实际应用(Utilisez-le)

### Optuna 实践(Optuna dans la pratique)

                                                                                                                                                                                                                                                              

```python
import optuna

def objective(trial):
    lr = trial.suggest_float("learning_rate", 1e-4, 1e-1, log=True)
    n_est = trial.suggest_int("n_estimators", 50, 500)
    max_depth = trial.suggest_int("max_depth", 2, 10)

    model = GradientBoostingRegressor(
        learning_rate=lr,
        n_estimators=n_est,
        max_depth=max_depth,
    )
    model.fit(X_train, y_train)
    return mean_squared_error(y_val, model.predict(X_val))

study = optuna.create_study(direction="minimize")
study.optimize(objective, n_trials=100)

print(f"Best params: {study.best_params}")
print(f"Best MSE: {study.best_value:.4f}")
```

Les principales fonctions de Optuna:
- `suggest_float(..., log=True)`Utilisé pour s'adapter aux paramètres de recherche à plusieurs échelles, tels que le taux d'apprentissage et la normalisation
- `suggest_int`Utilisé pour les paramètres entiers
- `suggest_categorical`Utilisé pour la sélection
- Introduction à l'essai de mise à jour
- `study.trials_dataframe()`Utilisé pour l'analyse

### Utilisation de l'option avec la taille

剪枝提前停止希望不大试验,节省大量计算──:

```python
import optuna
from sklearn.model_selection import cross_val_score

def objective(trial):
    params = {
        "learning_rate": trial.suggest_float("lr", 1e-4, 0.5, log=True),
        "max_depth": trial.suggest_int("max_depth", 2, 10),
        "n_estimators": trial.suggest_int("n_estimators", 50, 500),
        "subsample": trial.suggest_float("subsample", 0.5, 1.0),
    }

    model = GradientBoostingRegressor(**params)
    scores = cross_val_score(model, X_train, y_train, cv=3,
                             scoring="neg_mean_squared_error")
    mean_score = -scores.mean()

    trial.report(mean_score, step=0)
    if trial.should_prune():
        raise optuna.TrialPruned()

    return mean_score

pruner = optuna.pruners.MedianPruner(n_startup_trials=10, n_warmup_steps=5)
study = optuna.create_study(direction="minimize", pruner=pruner)
study.optimize(objective, n_trials=200)
```

Si la valeur moyenne d'un essai est différente de la moyenne de tous les essais terminés sur la même étape,`MedianPruner`Je vais arrêter de le faire.`trial.report()` rapporter le milieu de l'indice, re调用 `trial.should_prune()`检查是否应该停止试验──`n_startup_trials=10` s'assurer qu'au moins 10 fois le test est terminé et que vous commencez à couper les branches; il est généralement possible de réduire le total de 4060%.

### Je suis en train de faire une mise en place de la même façon.

Pour une expérience rapide, apprendre à fournir.`GridSearchCV`- Je suis là.`RandomizedSearchCV`et `HalvingRandomSearchCV`- Le numéro de la liste:

```python
from sklearn.model_selection import RandomizedSearchCV
from scipy.stats import loguniform, randint

param_dist = {
    "learning_rate": loguniform(1e-4, 0.5),
    "max_depth": randint(2, 10),
    "n_estimators": randint(50, 500),
}

search = RandomizedSearchCV(
    GradientBoostingRegressor(),
    param_dist,
    n_iter=100,
    cv=5,
    scoring="neg_mean_squared_error",
    random_state=42,
    n_jobs=-1,
)
search.fit(X_train, y_train)
print(f"Best params: {search.best_params_}")
print(f"Best CV MSE: {-search.best_score_:.4f}")
```

Le taux d'apprentissage et la normalisation de l'utilisation des compétences `loguniform`,整数超参数使用 `randint`Il y a une autre.`n_jobs=-1`标志会在所有CPU 核心上并行运行──

### 超参数调优的常见错误(Échecs courants dans le réglage des hyperparamètres)

**预处理造成数据泄漏。**Si, au cours de l'expérience de transfert, un ensemble de données complet est utilisé pour l'expansion, l'information de l'expérience de transfert est alors divulguée dans l'entraînement.`Pipeline`Il faut s'assurer que ce n'est qu'à l'entraînement.

**对验证集过拟合。** effectuer des milliers d'essais est en fait équivalent à un entraînement sur un ensemble de tests .

**搜索范围太窄。**Si la meilleure valeur est située dans la limite de l'espace de recherche, indiquez que la recherche n'est pas assez large, la meilleure valeur peut être située à l'extérieur de la portée.

**忽略交互效应。**En augmentation, le taux d'apprentissage et le nombre d'estimatrices sont fortement liés.

**迭代模型不使用早停。**Pour les niveaux de croissance et de réseaux neuronaux, les n_estimators ou les nombres de roues d'entraînement sont plus importants, mais ils sont plus efficaces que les superparamètres.

## 练习(Les exercices)

1. Dans le même budget total, par exemple 50 fois d'évaluation, de recherche en ligne et de recherche au hasard, comparer les meilleurs résultats de chacun.

2. De zéro à zéro, les équipements de 81 équipements commencent à être utilisés à 1 tour, les équipements restent les meilleurs 1/3, et le budget augmente jusqu'à trois fois.

3. Pour la 11ème classe, est-ce que l'augmentation du niveau d'apprentissage est utile par rapport au taux d'apprentissage fixe ?

4. Utiliser Optuna dans le réel Réglage du RandomForestClassifier, par exemple le stockage du cancer du sein.`optuna.visualization.plot_param_importances(study)`查看哪些超参数最重要──与本课程的重要性排列一致吗?

5.  réaliser une simple fonction d'acquisition  améliorer l'expérience, démontrer l'exploration et l'utilisation  tracer la valeur moyenne et l'incertitude du modèle de l'intermédiaire, et afficher la position d'évaluation de la prochaine fois de la sélection 

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 超参数（Hyperparameter） | “你选择的设置” | 训练前设定、控制学习过程的值，不从数据中学习 |
| 网格搜索（Grid Search） | “尝试所有组合” | 穷尽指定参数网格，成本呈指数增长 |
| 随机搜索（Random Search） | “随机采样就行” | 从分布采样超参数，比网格搜索更好地覆盖重要维度 |
| 贝叶斯优化（Bayesian Optimization） | “智能搜索” | 用目标函数的代理模型决定下一次评估位置，平衡探索与利用 |
| 代理模型（Surrogate Model） | “低成本近似” | 根据已有评估近似昂贵目标函数的模型，通常是高斯过程 |
| 采集函数（Acquisition Function） | “下一步看哪里” | 平衡期望改进与不确定性，为候选点评分；常用 EI 和 UCB |
| 早停（Early Stopping） | “别再浪费时间” | 验证性能停止改善时提前终止训练 |
| Hyperband | “配置的淘汰赛” | 自适应资源分配：让许多配置以小预算开始，保留最佳配置并增加预算 |
| 学习率调度器（Learning Rate Scheduler） | “训练中改变 lr” | 在训练期间调整学习率以改善收敛的函数 |

## 延伸阅读(Profondir la lecture)

- [Bergstra 与 Bengio：超参数优化的随机搜索（Random Search for Hyper-Parameter Optimization，2012）](https://jmlr.org/papers/v13/bergstra12a.html): preuve avec le temps de recherche
- [Snoek 等：机器学习算法的实用贝叶斯优化（Practical Bayesian Optimization of Machine Learning Algorithms，2012）](https://arxiv.org/abs/1206.2944): Optimisation des capacités de l'apprentissage par machine
- [Li 等：Hyperband：一种新型多臂老虎机方法（Hyperband: A Novel Bandit-Based Approach，2018）](https://jmlr.org/papers/v18/16-558.html):hyperband 论文
- [Optuna：下一代超参数优化框架（A Next-generation Hyperparameter Optimization Framework）](https://arxiv.org/abs/1907.10902):Optuna 论文
- [Probst 等：可调性：超参数的重要性（Tunability: Importance of Hyperparameters，2019）](https://jmlr.org/papers/v20/18-444.html): quelles sont les super-paramètres importantes
