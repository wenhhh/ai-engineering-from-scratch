# 时间序列基础 (bases de la série du temps)

> Les résultats du passé peuvent vraiment prévoir les résultats futurs, en supposant qu'ils soient vérifiés à l'avance.

**Type:** Build
**Language:**Python
**Prerequisites:** 第 2 阶段，第 01–09 课
**Time:** 约 90 分钟

## Objectifs d'apprentissage)

- Pour analyser la séquence de temps, la séquence de temps se décompose en tendances, saisons et décalage, et pour vérifier la stabilité, la stationarité.
- 实现滞后特征 (Làg) et Rolling Statistics (Rolling Statistics),将时间序列转换为监督学习问题
- 构建前向验证(Walk-Forward Validation) cadre, prévenir les fuites de données futures dans la formation
- Expliquer pourquoi l'entraînement/test de division ne convient pas à la séquence de temps, et montrer la différence de performance entre celle-ci et la division de temps réelle

## 问题(Le problème)

Vous avez des données en temps réel: volume de vente par jour, température par heure, CPU par minute, prix par semaine. Vous voulez prédire la prochaine valeur, la prochaine semaine, la prochaine période.

Vous obtenez des outils d'apprentissage standard: avec le temps de répartir les séries d'entraînement et de test, de vérification de la liaison, d'entrée de la matrice, de sortie de la prédiction, de chaque étape, de toute erreur.

La séquence de temps a brisé l'hypothèse de dépendance de l'apprentissage standard de la machine. Les échantillons ne sont pas indépendants, la température d'aujourd'hui dépend de la nuit; le temps de répartition permet au futur de faire fuir l'information dans le passé; les caractéristiques apparemment excellentes dans le référencement ne fonctionnent pas dans la production, car elles dépendent du mode de changement du temps.

Le taux d'exactitude de la vérification de la livraison est de 95%, la différence n'est pas technique mais elle est efficace sur le papier, elle est également vraiment efficace dans la production.

Ce cours présente les bases de connaissances: quels sont les différents types de données de temps, comment évaluer honnêtement le modèle, et comment transformer le système de temps en un modèle d'apprentissage automatique standard.

## 核心概念 (Le concept)

### 时间序列有何不同(Qu'est-ce qui rend la série du temps différente)

标准机器学习假设独立同分布: chaque modèle est indépendant de l'autre, du même type de distribution tiré.

- **不独立。**Le prix des actions d'aujourd'hui dépend de la semaine précédente.
- **不同分布。**Répartition au fil du temps, la situation des ventes en 12 mois diffère de celle de 3 mois.

Ces déviations ne sont pas petites, elles modifient les caractéristiques de la construction, la façon d'évaluer les modèles et les algorithmes qui fonctionnent.

```mermaid
flowchart LR
    subgraph IID["标准机器学习（独立同分布）"]
        direction TB
        S1[样本 1] ~~~ S2[样本 2]
        S2 ~~~ S3[样本 3]
    end
    subgraph TS["时间序列（非独立同分布）"]
        direction LR
        T1[t=1] --> T2[t=2]
        T2 --> T3[t=3]
        T3 --> T4[t=4]
    end

    style S1 fill:#dfd
    style S2 fill:#dfd
    style S3 fill:#dfd
    style T1 fill:#ffd
    style T2 fill:#ffd
    style T3 fill:#ffd
    style T4 fill:#ffd
```

Dans le système d'apprentissage à la machine standard, le modèle peut être échangé, le dérèglement ne change rien.

### 时间序列的组成(Les composants d'une série temporelle)

Chaque séquence de temps est composée des éléments suivants:

```mermaid
flowchart TD
    A[观测时间序列] --> B[趋势]
    A --> C[季节性]
    A --> D[残差 / 噪声]

    B --> E[长期方向：上升、下降、持平]
    C --> F[重复模式：每天、每周、每年]
    D --> G[去除趋势和季节性后的随机变化]
```

- **趋势（Trend）：**长期方向, par exemple, le chiffre d'affaires augmente de 10% par an, la température mondiale augmente.
- **季节性（Seasonality）：**En fonction du modèle de récapitulation fixe, par exemple, la vente au détail a augmenté en décembre, le volume de l'air utilisé a atteint son sommet en juillet.
- **残差（Residual）：**Si le résidu ressemble à un bruit blanc, expliquez la décomposition du signal.

### Plan de la stationnalité

Si la nature statistique de la séquence de temps, y compris la valeur moyenne, la différence et la coïncidence, ne change pas avec le temps, on l'appelle la planétablité. La plupart des méthodes de prédiction supposent la planétablité.

**为何重要：**Dans le modèle de formation sur les données de janvier, la moyenne apprise diffère de la moyenne réelle présentée de janvier, de sorte qu'elle est systématique.

**如何检查：**按窗口计算滚动平均值和滚动标准差──如果它们漂移,序列就不平稳──

**如何修复：**差分(Différence) ・・・不建模原始值,而是建模相邻值的变化:

```math
\text{diff}[t] = \text{value}[t] - \text{value}[t-1]
```

Si une fois la différence ne peut pas stabiliser la séquence, on la fait une fois de plus, c'est-à-dire la seconde différence. La plupart des séquences réelles ont besoin de deux fois.

**示例：**

Première séquence: [100, 102, 106, 112, 120]
一阶差分: [2, 4, 6, 8](Il y a encore une tendance à la hausse)
Deuxièmement, il est nécessaire de se préparer à la rédaction de la lettre.

La première série a une tendance secondaire, la première tendance secondaire la transforme en tendance linéaire, la seconde tendance la rend plate.

**正式检验：**L'ADF est une méthode statistique standard de l'examen de la stabilité de Dickey-Fuller. La valeur de p est inférieure à 0,05 . On peut rejeter l'hypothèse originale et juger de la stabilité.

### Autorelation (autocorrélation)

Autoséquilibre du temps$t$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $t-k$, est passé$k$步的值,相关程度有多大──自相关函数(Fonction d'autocorrélation,ACF) dessiner chaque retard $k$La relation entre les deux

**ACF 告诉你：**
- Si l'ACF est resté en retard 5 后降至零,5 步前的值就不再相关了──
- Si le taux de croissance annuel de l'ACF est en hausse en 12 points, il est évident qu'il y a une période saisonnière annuelle.
- L'utilisation de l'ACF peut être négligée.

**偏自相关函数（Partial Autocorrelation Function，PACF）**Si aujourd'hui est lié à 3 天前, si seulement les deux sont liés à hier, alors le PACF de 3 est en retard à zéro, tandis que l'ACF n'est pas en retard à zéro.

### 滞后特征:将时间序列转为监督学习(Lag Caractéristiques: Transformer la série Temps en apprentissage supervisé)

L'apprentissage standard nécessite des caractéristiques de la matrice X et de l'objectif y, tandis que la séquence de temps ne fournit qu'une seule série de valeurs numériques.

以序列 [10, 12, 14, 13, 15] 创建滞后 1 和滞后 2 Caractéristiques:

| lag_2 | lag_1 | target |
|-------|-------|--------|
| 10    | 12    | 14     |
| 12    | 14    | 13     |
| 14    | 13    | 15     |

Maintenant, vous avez un problème de retour standard. Tout modèle d'apprentissage automatique, comme le retour de ligne, le développement de la forêt ou de la température, peut être utilisé pour la prévision de la valeur de retard.

Il peut également être construit les caractéristiques suivantes:
- **滚动统计量：**Récemment, la valeur moyenne de k 个值, la valeur minimale, la valeur maximale
- **日历特征（Calendar Features）：**C'est le week-end.
- **差分值：**Par rapport à l'étape précédente
- **扩展统计量（Expanding Statistics）：** moyenne cumulée 
- **比率特征（Ratio Features）：**La valeur moyenne actuelle / moyenne roulée, mesure du degré de déviation de la moyenne à court terme
- **交互特征（Interaction Features）：**1 * jour de semaine, indiquant l'impact du week sur la variabilité des volumes

**用多少个滞后？**Si le taux de retard de 10 est important, il faut utiliser au moins 10 retardes. Si le taux de retard de 7 est important, il peut également contenir 14 retardes.

**目标对齐陷阱。**La création de la marque de retard, l'objectif doit être$t$La valeur du moment, tous les traits peuvent être utilisés.$t-1$Ou plus tôt. Si ça ne se passe pas.$t$时刻的值作为特征, vous obtenez un prédicteur parfait, ainsi qu'un modèle totalement inutilisable. C'est l'erreur la plus courante dans l'ingénierie des caractéristiques de la séquence du temps.

### Précédent:

C'est le concept le plus important de la classe. Les échantillons seront distribués au cours des séries de formation et de test, et les informations futures seront divulguées.

```mermaid
flowchart TD
    subgraph WRONG["随机划分（错误）"]
        direction LR
        W1[1 月] --> W2[3 月]
        W2 --> W3[2 月]
        W3 --> W4[5 月]
        W4 --> W5[4 月]
        style W1 fill:#fdd
        style W3 fill:#fdd
        style W5 fill:#fdd
        style W2 fill:#dfd
        style W4 fill:#dfd
    end

    subgraph RIGHT["前向验证（正确）"]
        direction LR
        R1["训练：1–3 月"] --> R2["测试：4 月"]
        R3["训练：1–4 月"] --> R4["测试：5 月"]
        R5["训练：1–5 月"] --> R6["测试：6 月"]
        style R1 fill:#dfd
        style R2 fill:#fdd
        style R3 fill:#dfd
        style R4 fill:#fdd
        style R5 fill:#dfd
        style R6 fill:#fdd
    end
```

Le processus de vérification:
1. À partir de maintenant$t$Les données de formation
2. 预测时间 $t+1$,多步预测 $t+1$À la$t+k$
3. La fenêtre se déplace vers l' avant
4. Récapitulatif

Chaque période de test ne contient que les données de l'entraînement après, sans fuite future, donc des performances après le déploiement du modèle d'estimation honnête.

**扩展窗口（Expanding Window）**Utilisez tous les exercices de formation de données historiques, les fenêtres continuent de croître;**滑动窗口（Sliding Window）**Utilisez une fenêtre d'entraînement à longueur fixe, une fenêtre se déplace vers l'avant.

### L'intuition de l'ARIMA est très simple.

ARIMA est un modèle classique de séquences de temps, qui comprend trois parties:

- **自回归（Autoregressive，AR）：**Selon le passé, la valeur de prédiction.$p$La valeur de la carte
- **单整（Integrated，I）：**通过差分实现平稳――I(d)  effectuer $d$Je suis là.
- **移动平均（Moving Average，MA）：**根据过去预测误差预测──MA(q) 使用最近 $q$Une erreur.

ARIMA(p, d, q) 组合三者── selon l'ACF/PACF 分析或自动搜索(auto-ARIMA) 选择$p$- Je suis là.$d$- Je suis là.$q$Il y a une autre.

Nous ne réalisons pas ARIMA depuis le zéro, car il nécessite une optimisation numérique au-delà de la portée de la classe.

### C'est un peu comme ça.

| 方法 | 最适合 | 处理季节性 | 处理外部特征 |
|----------|---------|-------------------|------------------------|
| 滞后特征 + 机器学习 | 外部特征很多的表格数据 | 配合日历特征 | 是 |
| ARIMA | 单条单变量序列、短期预测 | SARIMA 变体 | 否，ARIMAX 有限支持 |
| 指数平滑（Exponential Smoothing） | 简单趋势加季节性 | 是，Holt-Winters | 否 |
| Prophet | 业务预测、节假日 | 是，傅里叶项（Fourier Terms） | 有限 |
| 神经网络（LSTM、Transformer） | 长序列、多条序列 | 学习得到 | 是 |

Pour la plupart des problèmes réels, le retard est le point de départ le plus fort. Il soutient naturellement les caractéristiques extérieures, ne nécessite pas de stabilité, mais est aussi facile à modifier.

### 预测跨度与策略(Prévision des horizons et des stratégies)

单步预测预测未来一步,多步预测未来多步预测多步―― il existe trois stratégies:

**递归式（Recursive / Iterated）：**预测 Next step, re将预测作为下一步输入──简单,但错误会积累,因为每次预测都使用上一次预测,错误逐步叠加──

**直接式（Direct）：**Pour chaque prédiction, un modèle de formation unique.$t+1$,Model-5 预测 $t+5$ pas d'erreur accumulée, mais chaque modèle a moins de modèles de formation, les modèles ne partagent pas d'informations

**多输出（Multi-Output）：**entraîner un modèle de toutes les transitions à la fois de sortie ∙ partage des informations entre les transitions, mais le modèle doit supporter plusieurs sorties, ou nécessiter une fonction de perte auto-définie ∙

Pour la plupart des problèmes réels, la courte transition est une transition directe.

### 时间序列的常见错误(Échecs courants dans la série temporelle)

| 错误 | 原因 | 修复方法 |
|---------|---------------|-----------|
| 随机训练/测试划分 | 沿用标准机器学习习惯 | 使用前向验证或时间划分 |
| 使用未来特征 | 误将 $t$ 时刻的特征纳入 | 审查每个特征的时间对齐 |
| 对季节性过拟合 | 模型记住日历模式 | 在测试集中留出完整季节周期 |
| 忽略尺度变化 | 营收翻倍但模式不变 | 建模百分比变化而非绝对值 |
| 滞后特征过多 | “历史越多越好” | 使用 ACF 确定相关滞后 |
| 不做差分 | “模型会自己学会” | 树模型处理趋势，线性模型需要平稳性 |

```figure
f3-series-decompose
```

## 动手实现(Cachez-le)

`code/time_series.py`Le code central est à partir de zéro pour réaliser les composants de base.

### 滞后特征生成器 (réalisateur de fonctionnalités de retard)

```python
def make_lag_features(series, n_lags):
    n = len(series)
    X = np.full((n, n_lags), np.nan)
    for lag in range(1, n_lags + 1):
        X[lag:, lag - 1] = series[:-lag]
    valid = ~np.isnan(X).any(axis=1)
    return X[valid], series[valid]
```

Il va se transformer en un ordre de caractères, chaque ligne à la dernière.`n_lags`个值为特征, 个值为目标, 个值为特征, 个值为目标, 个值为特征, 个值为特征, 个值为目标, 个值为目标

### Précédent:

```python
def walk_forward_split(n_samples, n_splits=5, min_train=50):
    assert min_train < n_samples, "min_train must be less than n_samples"
    step = max(1, (n_samples - min_train) // n_splits)
    for i in range(n_splits):
        train_end = min_train + i * step
        test_end = min(train_end + step, n_samples)
        if train_end >= n_samples:
            break
        yield slice(0, train_end), slice(train_end, test_end)
```

Chaque division assure que les données de formation sont strictes plus tôt que les données de test, la fenêtre de formation s'agrandit progressivement.

### 简单自归模型(Modèle autorégressif simple)

Le modèle pur AR est le retour linéaire à la trace de retard:

```python
class SimpleAR:
    def __init__(self, n_lags=5):
        self.n_lags = n_lags
        self.weights = None
        self.bias = None

    def fit(self, series):
        X, y = make_lag_features(series, self.n_lags)
        # Solve via normal equations
        X_b = np.column_stack([np.ones(len(X)), X])
        theta = np.linalg.lstsq(X_b, y, rcond=None)[0]
        self.bias = theta[0]
        self.weights = theta[1:]
        return self
```

Le concept de retour de la ligne de la classe 2 est tout à fait le même, il est seulement appliqué à la même variante dans le temps retardée.

### Régime de contrôle de la stationnalité

代码计算滚动统计, évaluer l'équilibre visuel et numérique des deux aspects:

```python
def check_stationarity(series, window=50):
    rolling_mean = np.array([
        series[max(0, i - window):i].mean()
        for i in range(1, len(series) + 1)
    ])
    rolling_std = np.array([
        series[max(0, i - window):i].std()
        for i in range(1, len(series) + 1)
    ])
    return rolling_mean, rolling_std
```

Si la valeur moyenne de roulement déplace ou que les normes de roulement varient, le processus est déstabilisé.

Le code passe également par la comparaison des séquences de la première moitié et de la seconde moitié pour vérifier la stabilité. Si la différence moyenne dépasse la moitié des différences de la norme, ou la différence de la forme dépasse le double, la séquence est marquée comme non-stable.

### Autorelation (autocorrélation)

```python
def autocorrelation(series, max_lag=20):
    n = len(series)
    mean = series.mean()
    var = series.var()
    acf = np.zeros(max_lag + 1)
    for k in range(max_lag + 1):
        cov = np.mean((series[:n-k] - mean) * (series[k:] - mean))
        acf[k] = cov / var if var > 0 else 0
    return acf
```

## 实际应用(Utilisez-le)

En utilisant le système de récupération, les caractéristiques de retard peuvent être directement transmises à l'intermédiaire de l'intermédiaire de l'intermédiaire de l'intermédiaire de l'intermédiaire de l'intermédiaire de l'intermédiaire de l'intermédiaire de l'intermédiaire de l'intermédiaire de l'intermédiaire de l'intermédiaire de l'intermédiaire de l'intermédiaire.

```python
from sklearn.linear_model import Ridge
from sklearn.ensemble import GradientBoostingRegressor

X, y = make_lag_features(series, n_lags=10)

for train_idx, test_idx in walk_forward_split(len(X)):
    model = Ridge(alpha=1.0)
    model.fit(X[train_idx], y[train_idx])
    predictions = model.predict(X[test_idx])
```

ARIMA Utilise les modèles statistiques:

```python
from statsmodels.tsa.arima.model import ARIMA

model = ARIMA(train_series, order=(5, 1, 2))
fitted = model.fit()
forecast = fitted.forecast(steps=30)
```

`time_series.py`Le code central montre deux méthodes, et passe par la comparaison de test de référence.

### Je suis en train de faire une série de séries de temps.

Les entreprises doivent fournir des informations sur la réalisation de ces objectifs.`TimeSeriesSplit`- Le numéro de la liste:

```python
from sklearn.model_selection import TimeSeriesSplit

tscv = TimeSeriesSplit(n_splits=5)
for train_index, test_index in tscv.split(X):
    X_train, X_test = X[train_index], X[test_index]
    y_train, y_test = y[train_index], y[test_index]
    model.fit(X_train, y_train)
    score = model.score(X_test, y_test)
```

C' est à l' égal de ce que nous réalisons à partir de zéro.`walk_forward_split`, mais intégré dans le cadre de l'évaluation de l'apprentissage, peut être`cross_val_score`配合:

```python
from sklearn.model_selection import cross_val_score

scores = cross_val_score(model, X, y, cv=TimeSeriesSplit(n_splits=5))
print(f"Mean score: {scores.mean():.4f} +/- {scores.std():.4f}")
```

### 评估指标(Métriques d'évaluation)

时间序列预测 utiliser l'indicateur de retour, mais doit se combiner avec le contexte du temps:

- **平均绝对误差（Mean Absolute Error，MAE）：**$\lvert y_{\text{true}} - y_{\text{pred}} \rvert$La moyenne de la valeur est facile à expliquer, par exemple, la moyenne de la différence de phase de 3,2 degrés.
- **均方根误差（Root Mean Squared Error，RMSE）：**平均差差的平方根,比MAE更重地惩罚大差.
- **平均绝对百分比误差（Mean Absolute Percentage Error，MAPE）：**√ erreur / vraie valeur de l'échelle * 100 √ moyenne √ n'est pas lié à la mesure, il convient à des séquences différentes, mais la valeur réelle est définie à zéro.
- **朴素基线比较（Naive Baseline Comparison）：**始终与简单基线比较──季节性朴素基线预测 一周期前的值,例如昨天或上周──如果模型无法胜过它,就有问题──

### 滚动特征(Rolling Features)

Les données de code présentent des statistiques en roulement en dehors des caractéristiques de retard: 7 天 et 14 天 fenêtres de moyenne, de standard difference, de valeur minimale, de valeur maximale. Elles fournissent des informations sur les tendances et les mouvements à court terme, mais les caractéristiques de retard ne peuvent pas les capturer.

Par exemple, la moyenne de roulement augmente la tendance à la hausse; la différence de roulement augmente la tendance à la hausse de la force de mouvement.

## 交付成果(Envoyez-le)

Le programme de formation
- `outputs/prompt-time-series-advisor.md`: pour définir le temps de séquence de questions
- `code/time_series.py`: traits de retard, pré-orientation, vérification, modèle de réaction et inspection de la stabilité

### Il faut surpasser les bases de la ligne

构建任何模型之前, d'abord établir基线:

1. **最后值，持续性预测（Last Value / Persistence）。**预测 demain est le même que aujourd'hui. Pour de nombreuses séries, il est étonnamment difficile de surmonter.
2. **季节性朴素预测（Seasonal Naive）。**预测 Aujourd'hui est le même jour que la semaine précédente ou l'année dernière. Si le modèle ne peut pas le surmonter, il n'a pas appris de mode utile en dehors de la saison.
3. **移动平均（Moving Average）。**预测 La moyenne de la valeur récente de k 个值──能平滑噪音, mais pas capture de mutation──

Si votre modèle d'apprentissage de machine complexe est transmis à une ligne de base simple, il y a une erreur. Les causes les plus courantes sont des fuites futures dans les caractéristiques, des erreurs de méthode d'évaluation ou des séquences qui sont vraiment aléatoires et imprévisibles.

### 实践建议 (conseils pratiques)

1. **从画图开始。**建模前先绘制原始序列, chercher des tendances, des saisons, des détachements et des mutations structurelles, des comportements soudains) ∙30 secondes

2. **先差分，再建模。**Si la séquence a une tendance évidente, elle peut traiter la tendance, mais sans tendance évidente, elle ne peut pas. Une fois la séquence atteinte à l'équilibre, la différence s'arrête: chaque fois que la différence est effectuée, le bruit augmente et la position horizontale est abandonnée.

3. **至少留出一个完整季节周期。**Si il existe une semaine de saisons, le test couvre au moins une semaine complète; si c'est une semaine de mois, au moins une mois complète.

4. **在生产环境中监控。**Avec le changement du monde, le modèle de séquence de temps s'écroule progressivement.

5. **警惕状态变化（Regime Changes）。**Les modèles formés sur les données antérieures à l'épidémie ne peuvent prédire le comportement post-épidémie. Les variables indiquant les changements d'état connus seront utilisées comme caractéristiques, ou utiliser des fenêtres de glissement des données qui peuvent être oubliées.

6. **对偏斜序列进行对数变换。**Le taux de change est généralement de la droite. Le taux de change est de la droite.

## 练习(Les exercices)

1. **平稳性实验。**La séquence des tendances de la ligne, avec des statistiques de contrôle de la stabilité, effectue une première étape de la différence après une deuxième vérification.

2. **滞后选择。**Pour les séquences saisonnières ((période = 7) calculer ACF. Quels sont les retardés les plus importants?

3. **前向验证与随机划分。**En particulier, les performances de la régression de la Ridge sont évaluées à l'aide de l'évaluation de la régression de la Ridge.

4. **特征工程。**En dehors des caractéristiques retardées, il y a une différence de niveau de rotation entre les caractéristiques de la fenêtre et les caractéristiques du week-end.

5. **多步预测。**Modifier le modèle AR, en le rendant prévisible à 5 étapes plutôt qu'à 1 étape.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 平稳性（Stationarity） | “统计量不随时间变化” | 序列的均值、方差和自相关结构随时间保持恒定 |
| 差分（Differencing） | “相邻值相减” | 计算 $y[t] - y[t-1]$，去除趋势并实现平稳 |
| 自相关（Autocorrelation，ACF） | “序列与自身的相关性” | 时间序列与其滞后副本的相关性，是滞后的函数 |
| 偏自相关（Partial Autocorrelation，PACF） | “只看直接相关” | 去掉所有更短滞后影响后，滞后 $k$ 处的自相关 |
| 滞后特征（Lag Features） | “过去值作为输入” | 使用 $y[t-1], y[t-2], \ldots, y[t-k]$ 作为特征预测 $y[t]$ |
| 前向验证（Walk-Forward Validation） | “尊重时间的交叉验证” | 训练数据在时间上始终先于测试数据的评估 |
| ARIMA | “经典时间序列模型” | 自回归单整移动平均（AutoRegressive Integrated Moving Average）：结合过去值 AR、差分 I 和过去误差 MA |
| 季节性（Seasonality） | “重复的日历模式” | 与每日、每周、每年等日历周期关联的规则、可预测循环 |
| 趋势（Trend） | “长期方向” | 序列水平随时间持续增加或降低 |
| 扩展窗口（Expanding Window） | “使用全部历史” | 训练集随每折增长的前向验证 |
| 滑动窗口（Sliding Window） | “固定长度历史” | 训练集是向前滑动的固定长度窗口的前向验证 |

## 延伸阅读(Profondir la lecture)

- [Hyndman 与 Athanasopoulos：预测：原理与实践（Forecasting: Principles and Practice，第 3 版）](https://otexts.com/fpp3/): le meilleur cours de prédiction
- [scikit-learn 时间序列划分（Time Series Split）](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.TimeSeriesSplit.html):sklearn's pré-directionneur
- [statsmodels ARIMA 文档](https://www.statsmodels.org/stable/generated/statsmodels.tsa.arima.model.ARIMA.html):带诊断的ARIMA 实现
- [Makridakis 等：M5 竞赛（The M5 Competition，2022）](https://www.sciencedirect.com/science/article/pii/S0169207021001874): Confrontage de la machine à apprendre et des méthodes statistiques
