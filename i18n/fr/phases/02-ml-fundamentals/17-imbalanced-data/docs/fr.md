# 处理不平衡数据(Maniflage des données déséquilibrées)

> Lorsque 99% des données sont normales, le taux d'exactitude est un mensonge.

**Type:** Build
**Language:**Python
**Prerequisites:** 第 2 阶段，第 01–09 课，尤其是评估指标（Evaluation Metrics）
**Time:** 约 90 分钟

## Objectifs d'apprentissage)

- De la réalisation de SMOTE, expliquer la différence entre la synthèse sur la prise de sample synthétique et la copie automatique
- Utilisation de la F1 、AUPRC 和马修斯相关系数 (Matthews Correlation Coefficient) au lieu de la précision pour évaluer l'équilibre
- Comparer les classes de poids (Pesours de classe)  Value de réglage (Pesours de seuil) et échantillonnage (Résemplais)
- construire un ensemble de SMOTE 类权重和值优化完整不平衡数据流水线

## 问题(Le problème)

Vous avez construit un modèle de test de fraude, le taux d'exactitude atteint 99,9%... vous avez célébré le premier, puis découvert qu'il prédisait tous les transactions sans fraude.

Ceci n'est pas un échec de procédure. Lorsque 0,1% des transactions sont frauduleuses, cela est raisonnable.

Les cas de répartition de cas réels sont les suivants: taux de positivité de diagnostic de maladie 1%, taux d'attaque d'invasions sur le réseau 0,01%, taux de défaut de fabrication 0,5%, taux de déchets de 20%, taux de déchets de clients 5%:

 Le taux de précision est inefficace, car il est égal à tous les prévisions correctes. Le taux de précision est identique à celui du taux de précision, mais le taux de précision est la seule raison pour laquelle le modèle existe.

## 核心概念 (Le concept)

### 准确率为何失效 (pourquoi l' exactitude échoue)

考虑 1000 个样本的数据集:990 个负类,10 个正类――一个始终预测负类的模型:

|  | 预测为正 | 预测为负 |
|--|---|---|
| 实际为正 | 0 (TP) | 10 (FN) |
| 实际为负 | 0 (FP) | 990 (TN) |

```math
\text{Accuracy} = (0 + 990) / 1000 = 99.0\%
```

Le modèle ne détecte aucune fraude, maladie ou défaut, mais le taux de précision est de 99%.

### Mieux vaut une meilleure métrique.

**精确率（Precision）**- Je suis là.$\text{TP} / (\text{TP} + \text{FP})$ Dans tous les échantillons qui ont été identifiés comme corrects, il y a-t-il vraiment beaucoup de corrects ?

**召回率（Recall）**- Je suis là.$\text{TP} / (\text{TP} + \text{FN})$Dans tous les vrais vrais vrais, le taux de recul est élevé.

**F1 得分（F1 Score）**- Je suis là.$2 \cdot \text{precision} \cdot \text{recall} / (\text{precision} + \text{recall})$Il s'agit d'un nombre de réglages et de moyennes, extrêmement déséquilibré par rapport au taux d'exactitude et au taux de réaction, plus lourd que le calcul.

**F-beta 得分（F-beta Score）**- Je suis là.$(1 + \beta^2) \cdot \text{precision} \cdot \text{recall} / (\beta^2 \cdot \text{precision} + \text{recall})$Il y a une autre.$\beta > 1$时更重视 le taux de recul,$\beta < 1$时更重视精确率──欺诈检测常用F2,因为漏掉欺诈比误报更糟──

**精确率–召回率曲线下面积（Area Under Precision-Recall Curve，AUPRC）** similaire à AUC-ROC, mais avec des données déséquilibrées, il y a plus d'informations.

**马修斯相关系数（Matthews Correlation Coefficient）**- Je suis là.$(\text{TP} \cdot \text{TN} - \text{FP} \cdot \text{FN}) / \sqrt{(\text{TP}+\text{FP})(\text{TP}+\text{FN})(\text{TN}+\text{FP})(\text{TN}+\text{FN})}$ La gamme est de -1 à +1, seulement le modèle des deux catégories est performant et donne des notes élevées.

Pour le modèle de prédiction négative de l'étape suivante:$\text{precision} = 0/0$, sans définition, habituellement définie comme 0;$\text{recall} = 0/10 = 0$Le dépôt de la commission$\text{F1} = 0$Le dépôt de la commission$\text{MCC} = 0$Ces indicateurs indiquent bien que le modèle n'a pas de valeur.

### Il s'agit d'un projet de recherche qui vise à améliorer la qualité des données.

```mermaid
flowchart TD
    A[不平衡数据集] --> B{不平衡比例？}
    B -->|轻度：80/20| C[类别权重]
    B -->|中度：95/5| D[SMOTE + 阈值调优]
    B -->|重度：99/1| E[SMOTE + 类别权重 + 阈值]
    C --> F[训练模型]
    D --> F
    E --> F
    F --> G[使用 F1 / AUPRC / MCC 评估]
    G --> H{足够好吗？}
    H -->|否| I[尝试其他策略]
    H -->|是| J[部署并监控]
    I --> B
```

### 合成少数类过采样技术 (SMOTE: technique de prélèvement des échantillons de minorités synthétiques)

Il existe une minorité de modèles existants. Il est efficace, mais le modèle voit à nouveau le même point, il existe un risque de suradaptation.

SMOTE  créer des échantillons de petite taille mais sans équivalent  SMOTE  créer des échantillons de petite taille mais sans équivalent  SMOTE  créer des échantillons de petite taille  SMOTE  SMOTE  créer des échantillons de petite taille  SMOTE  SMOTE  SMOTE  créer des échantillons de petite taille  SMOTE  SMOTE  SMOTE  SMOTE  SMOTE  SMOTE  SMOTE  SMOTE  SMOTE  SMOTE  SMOTE  SMOTE  SMOTE  SMOTE  SMOTE  SMOTE  SMOTE  SMOTE  SMOTE  SMOTE  SMOTE  SMOTE  SMOTE  SMOTE  SMOTE  SMOTE  SMOTE  SMOTE  SMOTE  SMOTE  SMOTE  SMOTE  SMOTE  SMOTE  SMOTE  SMOTE  SMOT  SMOT  SMOT  SMOT  SMOT  SMOT  SMOT  SMOT  SMOT  SMOT  SMOT  SMOT  SMOT  SMOT  SMOT  SMOT  SMOT  SMOT  SMOT  SMOT  SMOT  SMOT  SMOT  SMOT  SMOT  S

1. Pour chaque petit échantillon$x$, parmi les autres petits échantillons$k$个近邻
2. Choisissez un voisin
3. Dans le$x$Créer un nouveau modèle sur la ligne entre le voisinage

公式为:`new_sample = x + random(0, 1) * (neighbor - x)`

Il est généré dans une vraie minorité de classes de points entre valeurs, dans la même zone spatiale caractéristique, et non pas simplement des données de copie.

```mermaid
flowchart LR
    subgraph Original["原始少数类点"]
        P1["x1 (1.0, 2.0)"]
        P2["x2 (1.5, 2.5)"]
        P3["x3 (2.0, 1.5)"]
    end
    subgraph SMOTE["SMOTE 生成"]
        direction TB
        S1["选择 x1，邻居 x2"]
        S2["随机取 t = 0.4"]
        S3["new = x1 + 0.4*(x2-x1)"]
        S4["new = (1.2, 2.2)"]
        S1 --> S2 --> S3 --> S4
    end
    Original --> SMOTE
    subgraph Result["增广后的集合"]
        R1["x1 (1.0, 2.0)"]
        R2["x2 (1.5, 2.5)"]
        R3["x3 (2.0, 1.5)"]
        R4["合成点 (1.2, 2.2)"]
    end
    SMOTE --> Result
```

### 采样策略比较(Comparé des stratégies d'échantillonnage)

**随机过采样（Random Oversampling）**: Répondre à une minorité de types, en faisant le même nombre que la majorité de types.
- 优点: simple, pas de perte d'information
- 缺点: complètement重复的点导致过适合, entraînement temps augmenté

**随机欠采样（Random Undersampling）**: supprimer la majorité des échantillons, en faisant le nombre identique à celui de la minorité de classes.
- 优点: entraînement rapide,简单
- 缺点: abandonner la plupart des données utiles, plus élevé

**SMOTE**: par le biais de la valeur de production synthétisé de quelques types de échantillons.
- 优点: générer de nouveaux points de données, par rapport au temps passé, réduit au temps passé
- 缺点: pourrait générer du bruit près de la frontière de la décision, ne pas tenir compte de la majorité des catégories de distribution

| 策略 | 数据变化 | 风险 | 适用情况 |
|----------|-------------|------|-------------|
| 过采样（Oversample） | 复制少数类 | 过拟合 | 小数据集、中度不平衡 |
| 欠采样（Undersample） | 删除多数类 | 信息损失 | 大数据集、希望训练快 |
| SMOTE | 添加合成少数类 | 边界噪声 | 中度不平衡，少数类样本足够用于 k 近邻 |

### 类别权重(Pouleurs de classe)

Il ne change pas les données, mais modifie la façon dont le modèle traite les erreurs.

Pour les questions de catégories 2 contenant 950 catégories négatives, 50 catégories positives:
- 负类权重 = $n_{\text{samples}} / (2 \cdot n_{\text{negative}}) = 1000 / (2 \cdot 950) = 0.526$
- Il est le premier à avoir été tué.$n_{\text{samples}} / (2 \cdot n_{\text{positive}}) = 1000 / (2 \cdot 50) = 10.0$

Le poids de la classe normale est 19 fois le poids de la classe normale. Le prix d'un échantillon de classe normale est équivalent à celui de la classe normale.

Dans le retour logique, cela modifie la fonction de perte:

```math
\text{weighted\_loss} = -\sum \bigl( w_i \cdot [y_i \log(p_i) + (1-y_i) \log(1-p_i)] \bigr)
```

Parmi eux $w_i$取决于样本 $i$Les classes de la classe

D'après l'espérance, le poids de catégorie et le poids de échantillonnage sont équivalents en mathématiques, mais ne nécessitent pas de créer de nouveaux points de données, de sorte que plus rapidement, il faut éviter le risque de suradaptation de la répétition de l'échantillon.

### 值调优(Tuning du seuil)

La plupart des catégories de sorties sont de 0,5:$P(\text{positive}) \ge 0.5$, selon la prédiction de la classe correcte, mais 0.5 est un choix arbitraire, la valeur optimale est généralement bien inférieure.

Le processus est le suivant:
1. 训练模型
2. 获取验证集预测概率
3. Value de 0,0 à 1,0
4. Dans chaque valeur calculée F1 ou l'indicateur choisi
5. 选择使指标最大的值

```mermaid
flowchart LR
    A[模型] --> B[预测概率]
    B --> C[遍历 0.0 到 1.0 的阈值]
    C --> D[计算各阈值的 F1]
    D --> E[选择最佳阈值]
    E --> F[用于生产]
```

模型可能为一笔欺诈交易输出 $P(\text{fraud}) = 0.15$ La probabilité de la classification est importante: tant que la probabilité de la fraude est supérieure à celle du non-fraud, il existe une capacité de la séparer ♦

### 成本敏感学习(Apprentissage à faible coût)

Il s'agit de la promotion du droit de catégorie.

| | 预测为正 | 预测为负 |
|--|---|---|
| 实际为正 | 0（正确） | $C_{\text{FN}} = 100$ |
| 实际为负 | $C_{\text{FP}} = 1$ | 0（正确） |

Le coût de la fraude est 100 fois supérieur à celui de la fraude.

Il est possible d'estimer le coût réel, c'est la méthode la plus efficace.

### 决策流程图(Caffeur de débit de décision)

```mermaid
flowchart TD
    A[开始：不平衡数据集] --> B{不平衡程度？}
    B -->|"< 70/30"| C["轻度：先尝试类别权重"]
    B -->|"70/30 to 95/5"| D["中度：SMOTE + 类别权重"]
    B -->|"> 95/5"| E["重度：组合多种策略"]
    C --> F{数据足够吗？}
    D --> F
    E --> F
    F -->|"< 1000 个样本"| G["过采样或 SMOTE，避免欠采样"]
    F -->|"1000-10000"| H["SMOTE + 阈值调优"]
    F -->|"> 10000"| I["可欠采样，或使用类别权重"]
    G --> J[训练，并用 F1/AUPRC 评估]
    H --> J
    I --> J
    J --> K{召回率足够高吗？}
    K -->|否| L[降低阈值]
    K -->|是| M{精确率可接受吗？}
    M -->|否| N[提高阈值或增加特征]
    M -->|是| O[交付]
```

```figure
class-imbalance
```

## 动手实现(Cachez-le)

### 第 1 步:生成不平衡数据集 (Générer un ensemble de données déséquilibré)

```python
import numpy as np


def make_imbalanced_data(n_majority=950, n_minority=50, seed=42):
    rng = np.random.RandomState(seed)

    X_maj = rng.randn(n_majority, 2) * 1.0 + np.array([0.0, 0.0])
    X_min = rng.randn(n_minority, 2) * 0.8 + np.array([2.5, 2.5])

    X = np.vstack([X_maj, X_min])
    y = np.concatenate([np.zeros(n_majority), np.ones(n_minority)])

    shuffle_idx = rng.permutation(len(y))
    return X[shuffle_idx], y[shuffle_idx]
```

### 第 2 步: de zéro réaliser SMOTE(SMOTE de zéro)

```python
def euclidean_distance(a, b):
    return np.sqrt(np.sum((a - b) ** 2))


def find_k_neighbors(X, idx, k):
    distances = []
    for i in range(len(X)):
        if i == idx:
            continue
        d = euclidean_distance(X[idx], X[i])
        distances.append((i, d))
    distances.sort(key=lambda x: x[1])
    return [d[0] for d in distances[:k]]


def smote(X_minority, k=5, n_synthetic=100, seed=42):
    rng = np.random.RandomState(seed)
    n_samples = len(X_minority)
    k = min(k, n_samples - 1)
    synthetic = []

    for _ in range(n_synthetic):
        idx = rng.randint(0, n_samples)
        neighbors = find_k_neighbors(X_minority, idx, k)
        neighbor_idx = neighbors[rng.randint(0, len(neighbors))]
        t = rng.random()
        new_point = X_minority[idx] + t * (X_minority[neighbor_idx] - X_minority[idx])
        synthetic.append(new_point)

    return np.array(synthetic)
```

### 第3 步:随机过采样与缺采样 (suréchantillonnage aléatoire et souséchantillonnage aléatoire)

```python
def random_oversample(X, y, seed=42):
    rng = np.random.RandomState(seed)
    classes, counts = np.unique(y, return_counts=True)
    max_count = counts.max()

    X_resampled = list(X)
    y_resampled = list(y)

    for cls, count in zip(classes, counts):
        if count < max_count:
            cls_indices = np.where(y == cls)[0]
            n_needed = max_count - count
            chosen = rng.choice(cls_indices, size=n_needed, replace=True)
            X_resampled.extend(X[chosen])
            y_resampled.extend(y[chosen])

    X_out = np.array(X_resampled)
    y_out = np.array(y_resampled)
    shuffle = rng.permutation(len(y_out))
    return X_out[shuffle], y_out[shuffle]


def random_undersample(X, y, seed=42):
    rng = np.random.RandomState(seed)
    classes, counts = np.unique(y, return_counts=True)
    min_count = counts.min()

    X_resampled = []
    y_resampled = []

    for cls in classes:
        cls_indices = np.where(y == cls)[0]
        chosen = rng.choice(cls_indices, size=min_count, replace=False)
        X_resampled.extend(X[chosen])
        y_resampled.extend(y[chosen])

    X_out = np.array(X_resampled)
    y_out = np.array(y_resampled)
    shuffle = rng.permutation(len(y_out))
    return X_out[shuffle], y_out[shuffle]
```

### 第 4 步:带类别权重的逻辑归归(Régression logistique avec les poids de classe)

```python
def sigmoid(z):
    return 1.0 / (1.0 + np.exp(-np.clip(z, -500, 500)))


def logistic_regression_weighted(X, y, weights, lr=0.01, epochs=200):
    n_samples, n_features = X.shape
    w = np.zeros(n_features)
    b = 0.0

    for _ in range(epochs):
        z = X @ w + b
        pred = sigmoid(z)
        error = pred - y
        weighted_error = error * weights

        gradient_w = (X.T @ weighted_error) / n_samples
        gradient_b = np.mean(weighted_error)

        w -= lr * gradient_w
        b -= lr * gradient_b

    return w, b


def compute_class_weights(y):
    classes, counts = np.unique(y, return_counts=True)
    n_samples = len(y)
    n_classes = len(classes)
    weight_map = {}
    for cls, count in zip(classes, counts):
        weight_map[cls] = n_samples / (n_classes * count)
    return np.array([weight_map[yi] for yi in y])
```

### 第 5 步: 值调优 (Tuning du seuil)

```python
def find_optimal_threshold(y_true, y_probs, metric="f1"):
    best_threshold = 0.5
    best_score = -1.0

    for threshold in np.arange(0.05, 0.96, 0.01):
        y_pred = (y_probs >= threshold).astype(int)
        tp = np.sum((y_pred == 1) & (y_true == 1))
        fp = np.sum((y_pred == 1) & (y_true == 0))
        fn = np.sum((y_pred == 0) & (y_true == 1))

        if metric == "f1":
            precision = tp / (tp + fp) if (tp + fp) > 0 else 0.0
            recall = tp / (tp + fn) if (tp + fn) > 0 else 0.0
            score = 2 * precision * recall / (precision + recall) if (precision + recall) > 0 else 0.0
        elif metric == "recall":
            score = tp / (tp + fn) if (tp + fn) > 0 else 0.0
        elif metric == "precision":
            score = tp / (tp + fp) if (tp + fp) > 0 else 0.0

        if score > best_score:
            best_score = score
            best_threshold = threshold

    return best_threshold, best_score
```

### 第 6 步: évaluation des fonctions

```python
def confusion_matrix_values(y_true, y_pred):
    tp = np.sum((y_pred == 1) & (y_true == 1))
    tn = np.sum((y_pred == 0) & (y_true == 0))
    fp = np.sum((y_pred == 1) & (y_true == 0))
    fn = np.sum((y_pred == 0) & (y_true == 1))
    return tp, tn, fp, fn


def compute_metrics(y_true, y_pred):
    tp, tn, fp, fn = confusion_matrix_values(y_true, y_pred)
    accuracy = (tp + tn) / (tp + tn + fp + fn)
    precision = tp / (tp + fp) if (tp + fp) > 0 else 0.0
    recall = tp / (tp + fn) if (tp + fn) > 0 else 0.0
    f1 = 2 * precision * recall / (precision + recall) if (precision + recall) > 0 else 0.0

    denom = np.sqrt(float((tp + fp) * (tp + fn) * (tn + fp) * (tn + fn)))
    mcc = (tp * tn - fp * fn) / denom if denom > 0 else 0.0

    return {
        "accuracy": accuracy,
        "precision": precision,
        "recall": recall,
        "f1": f1,
        "mcc": mcc,
    }
```

### 第7 步: Comparer toutes les méthodes

```python
X, y = make_imbalanced_data(950, 50, seed=42)
split = int(0.8 * len(y))
X_train, X_test = X[:split], X[split:]
y_train, y_test = y[:split], y[split:]

# Baseline: no treatment
w_base, b_base = logistic_regression_weighted(
    X_train, y_train, np.ones(len(y_train)), lr=0.1, epochs=300
)
probs_base = sigmoid(X_test @ w_base + b_base)
preds_base = (probs_base >= 0.5).astype(int)

# Oversampled
X_over, y_over = random_oversample(X_train, y_train)
w_over, b_over = logistic_regression_weighted(
    X_over, y_over, np.ones(len(y_over)), lr=0.1, epochs=300
)
preds_over = (sigmoid(X_test @ w_over + b_over) >= 0.5).astype(int)

# SMOTE
minority_mask = y_train == 1
X_minority = X_train[minority_mask]
synthetic = smote(X_minority, k=5, n_synthetic=len(y_train) - 2 * int(minority_mask.sum()))
X_smote = np.vstack([X_train, synthetic])
y_smote = np.concatenate([y_train, np.ones(len(synthetic))])
w_sm, b_sm = logistic_regression_weighted(
    X_smote, y_smote, np.ones(len(y_smote)), lr=0.1, epochs=300
)
preds_smote = (sigmoid(X_test @ w_sm + b_sm) >= 0.5).astype(int)

# Class weights
sample_weights = compute_class_weights(y_train)
w_cw, b_cw = logistic_regression_weighted(
    X_train, y_train, sample_weights, lr=0.1, epochs=300
)
probs_cw = sigmoid(X_test @ w_cw + b_cw)
preds_cw = (probs_cw >= 0.5).astype(int)

# Threshold tuning (tune on a validation slice of the training set, not the test set)
val_split = int(0.75 * len(y_train))
X_tr, X_val = X_train[:val_split], X_train[val_split:]
y_tr, y_val = y_train[:val_split], y_train[val_split:]
w_val, b_val = logistic_regression_weighted(
    X_tr, y_tr, compute_class_weights(y_tr), lr=0.1, epochs=300
)
probs_val = sigmoid(X_val @ w_val + b_val)
best_thresh, best_f1 = find_optimal_threshold(y_val, probs_val, metric="f1")
preds_thresh = (probs_cw >= best_thresh).astype(int)
```

Le code-fichier est utilisé dans un seul script.

## 实际应用(Utilisez-le)

Utilisez un peu d'apprentissage et un peu d'apprentissage déséquilibré, ces techniques sont toutes utilisées:

```python
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import classification_report, f1_score
from sklearn.model_selection import train_test_split
from imblearn.over_sampling import SMOTE
from imblearn.under_sampling import RandomUnderSampler
from imblearn.pipeline import Pipeline

X_train, X_test, y_train, y_test = train_test_split(X, y, stratify=y)

model_weighted = LogisticRegression(class_weight="balanced")
model_weighted.fit(X_train, y_train)
print(classification_report(y_test, model_weighted.predict(X_test)))

smote = SMOTE(random_state=42)
X_resampled, y_resampled = smote.fit_resample(X_train, y_train)
model_smote = LogisticRegression()
model_smote.fit(X_resampled, y_resampled)
print(classification_report(y_test, model_smote.predict(X_test)))

pipeline = Pipeline([
    ("smote", SMOTE()),
    ("model", LogisticRegression(class_weight="balanced")),
])
pipeline.fit(X_train, y_train)
print(classification_report(y_test, pipeline.predict(X_test)))
```

De zéro à zéro, la réalisation montre clairement le rôle de chaque technique: SMOTE                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         

## 交付成果(Envoyez-le)

Le programme de formation
- `outputs/skill-imbalanced-data.md`: traitement des problèmes de déséquilibre

## 练习(Les exercices)

1. **边界 SMOTE（Borderline-SMOTE）：**Modifier SMOTE, uniquement pour la production de l'échantillon synthétique à une minorité de points proches de la frontière de la décision, c'est-à-dire à la plupart des points de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de la région la plus proche.

2. **成本矩阵优化：** réaliser des coûts sensibles à la matrice de coûts en paramètres, créer des fonctions, introduire une matrice de coûts, retourner la prédiction optimale du coût attendu de minimisation, tester 1:10:100、1:1000 et autres coûts, tracer des taux de précision  références de poids de changement 

3. **阈值校准：**实现 Platt 缩放(Platt Scaling), dans le modèle original output 拟合逻辑归归, générer la probabilité de校准前后的精确率召回率曲线──展示校准不改变排序,AUC 保持相同, mais faire la probabilité plus significative──

4. **平衡装袋集成（Balanced Bagging）：** entraîner plusieurs modèles, chacun utilisant des échantillons d'auto-assistance de l'équilibre, soit l'ensemble des petits groupes de classes plus la majorité des groupes de classes.

5. **不平衡比例实验：**Prenez un ensemble de données équilibrées, augmenter progressivement le ratio de déséquilibre: 50/50、70/30、90/10、95/5、99/1── chaque proportion est différente en utilisant et en utilisant SMOTE  lors de l'entraînement, dessiner deux méthodes de F1  la courbe de changement de proportion SMOTE De quel ratio commence-t-on à avoir un effet évident?

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 类别不平衡（Class Imbalance） | “一个类别样本多得多” | 数据集类别分布显著偏斜，使模型偏向多数类 |
| SMOTE | “合成过采样” | 在现有少数类样本与其 k 个最近少数类邻居间插值，创建新少数类样本 |
| 类别权重（Class Weights） | “稀有类犯错代价更高” | 用类别特定权重乘损失函数，让模型更重地惩罚少数类误分类 |
| 阈值调优（Threshold Tuning） | “移动决策边界” | 将分类概率截断点从默认 0.5 改为优化目标指标的值 |
| 精确率–召回率权衡（Precision-Recall Tradeoff） | “不能两全” | 降低阈值捕捉更多正类、提高召回率，但也标记更多假阳性、降低精确率；反之亦然 |
| 精确率–召回率曲线下面积（AUPRC） | “PR 曲线下的面积” | 将 PR 曲线汇总为一个数字，类别严重不平衡时比 AUC-ROC 更有信息量 |
| 马修斯相关系数（Matthews Correlation Coefficient） | “平衡的指标” | 预测与实际标签之间的相关性，只有模型对两类均表现良好时才得到高分 |
| 成本敏感学习（Cost-Sensitive Learning） | “不同错误代价不同” | 将真实误分类成本纳入训练目标，使模型优化总成本而非错误数量 |
| 随机过采样（Random Oversampling） | “复制少数类” | 重复少数类样本以平衡数量，简单但可能对重复点过拟合 |

## 延伸阅读(Profondir la lecture)

- [SMOTE：合成少数类过采样技术（Synthetic Minority Over-sampling Technique，Chawla 等，2002）](https://arxiv.org/abs/1106.1813)Le travail le plus cité dans le domaine de l'apprentissage déséquilibré est encore le plus souvent cité dans le monde.
- [从不平衡数据中学习（Learning from Imbalanced Data，He 与 Garcia，2009）](https://ieeexplore.ieee.org/document/5128907): couvrant le modèle, la sensibilité au coût et la méthode algorithmique
- [imbalanced-learn 文档](https://imbalanced-learn.org/stable/): fournir des stratégies et des flux d'eau intégrées de Python
- [精确率–召回率图比 ROC 图更有信息量（The Precision-Recall Plot Is More Informative than the ROC Plot，Saito 与 Rehmsmeier，2015）](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0118432): déséquilibre problème中何时及为何应优先使用PR 曲线
