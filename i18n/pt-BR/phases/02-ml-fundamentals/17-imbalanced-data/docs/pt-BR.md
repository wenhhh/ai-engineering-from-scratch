# 处理不平衡数据(Trabajar com dados desequilibrados)

> Quando 99% dos dados são normais, a precisão é mentira.

**Type:** Build
**Language:**Python
**Prerequisites:** 第 2 阶段，第 01–09 课，尤其是评估指标（Evaluation Metrics）
**Time:** 约 90 分钟

## Objectivos de aprendizagem)

- Desde zero realizando SMOTE, explicar a diferença entre sintetizado e tomado
- Utilize F1、AUPRC 和马修斯相关系数(Matthews Correlação Coefficient) substituir a taxa de precisão avaliação
- Comparar classes de peso (Class Weighting)  Value adjustment (True)  Threshold Tuning (True)  Heavy sampling (Ressampling)  Strategies, for given uncertain ratio (Class Weighting)  Value adjustment (True)  Threshold Tuning (True) 
- Construir combinação SMOTE、 classe de peso e valor de otimização completa desequilíbrio de dados fluxo de água

## 问题(O problema)

Você construiu um modelo de teste de fraude, a taxa de precisão atingiu 99,9%... e depois descobriu que ele prevê a transação sem fraude.

Não é um erro de programação. Quando apenas 0,1% das transações são fraudulentas, é muito razoável fazê-lo.

A taxa de diagnóstico positivo de doenças é de 1%, a taxa de invasão de redes é de 0,01%, a taxa de falhas de fabricação é de 0,5%, o lixo é de 20%, o número de clientes é de 5%:

 Precisão rate falha, é porque ele é igual a todos os previsões corretas                                                                                                                                                                                                                                                    

## 核心概念 (O conceito)

### 准确率为何失效 (por que a precisão falha)

考虑 1000 个样本的数据集:990 个负类,10 个正类――一个始终预测负类的模型:

|  | 预测为正 | 预测为负 |
|--|---|---|
| 实际为正 | 0 (TP) | 10 (FN) |
| 实际为负 | 0 (FP) | 990 (TN) |

```math
\text{Accuracy} = (0 + 990) / 1000 = 99.0\%
```

O modelo não detectou qualquer fraude, doença ou falha, mas a taxa de precisão diz 99%.

### 更好的指标(Métricas melhores)

**精确率（Precision）**- Não .$\text{TP} / (\text{TP} + \text{FP})$ Em todas as amostras marcadas como corretas, há quantas que realmente são corretas?

**召回率（Recall）**- Não .$\text{TP} / (\text{TP} + \text{FN})$ Em todos os tipos reais, a taxa de recomposição é alta, o que significa que os tipos reais são menos.

**F1 得分（F1 Score）**- Não .$2 \cdot \text{precision} \cdot \text{recall} / (\text{precision} + \text{recall})$É um número de correções e de mediação, extremamente desequilibrado em relação à precisão e à taxa de recomposição, mais pesado do que a pena média aritmética.

**F-beta 得分（F-beta Score）**- Não .$(1 + \beta^2) \cdot \text{precision} \cdot \text{recall} / (\beta^2 \cdot \text{precision} + \text{recall})$- Não.$\beta > 1$时更重视 recall rate,$\beta < 1$时更重视精确率──欺诈检查常用F2,因为漏掉欺诈比误报更糟──

**精确率–召回率曲线下面积（Area Under Precision-Recall Curve，AUPRC）** semelhante a AUC-ROC, mas com relação a dados desequilibrados, há mais informação.

**马修斯相关系数（Matthews Correlation Coefficient）**- Não .$(\text{TP} \cdot \text{TN} - \text{FP} \cdot \text{FN}) / \sqrt{(\text{TP}+\text{FP})(\text{TP}+\text{FN})(\text{TN}+\text{FP})(\text{TN}+\text{FN})}$ A gama é de -1 a +1, apenas os modelos para as duas categorias apresentam bons resultados e são capazes de dar alta nota.

Para o modelo acima:$\text{precision} = 0/0$, não definido, normalmente definido como 0;$\text{recall} = 0/10 = 0$O artigo 2.o$\text{F1} = 0$O artigo 2.o$\text{MCC} = 0$ Estes indicadores indicam que o modelo não tem valor

### Não equilibrado (Data stream)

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

### 合成少数类过采样技术 (SMOTE: Técnica de sobre-amplificação da minoria sintética)

随机过采样复制现有少数类型样本―― é válido, mas o modelo reaparece no mesmo ponto, existe um risco de adaptação――

SMOTE  criar razoável mas não duplicado de nova síntese de menor classe de amostras.

1. Para cada pequena quantidade de amostras$x$, entre outros poucos tipos de amostras$k$个近邻
2. 随机选择一个邻居
3. Em$x$Criar um novo padrão na linha entre o vizinho e o vizinho

公式为:`new_sample = x + random(0, 1) * (neighbor - x)`

Ele gera amostras em uma verdadeira minoria de classes de pontos entre valores, em áreas espaciais de características idênticas, e não dados simplesmente duplicados.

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

### 采样策略比较(Estratégias de amostragem Comparadas)

**随机过采样（Random Oversampling）**Reproduzir um pequeno número de amostras, tornando o número igual à maioria dos tipos.
- 优点:简单, não há perda de informação
- 缺点: total重复的点导致过适合, aumento do tempo de treinamento

**随机欠采样（Random Undersampling）**A maioria das espécies de espécies é eliminada, fazendo com que o número seja igual à minoria.
- 优点: training快,简单
- 缺点: Desistir da maioria dos tipos de dados úteis, com maior diferença

**SMOTE**Por meio do inserimento, produzido sintetizado um pequeno número de amostras.
- 优点: gerar novos dados, em comparação com a tomada de dados reduzida
- 缺点:可能在决策边界附近产生噪音样本,不考虑多数类分布

| 策略 | 数据变化 | 风险 | 适用情况 |
|----------|-------------|------|-------------|
| 过采样（Oversample） | 复制少数类 | 过拟合 | 小数据集、中度不平衡 |
| 欠采样（Undersample） | 删除多数类 | 信息损失 | 大数据集、希望训练快 |
| SMOTE | 添加合成少数类 | 边界噪声 | 中度不平衡，少数类样本足够用于 k 近邻 |

### 类别权重(Peso de classe)

Não alterar dados, mas alterar a forma como o modelo trata os erros.

Para questões de 950 classes negativas e 50 classes positivas:
- 负类权重 = $n_{\text{samples}} / (2 \cdot n_{\text{negative}}) = 1000 / (2 \cdot 950) = 0.526$
- O que é o peso?$n_{\text{samples}} / (2 \cdot n_{\text{positive}}) = 1000 / (2 \cdot 50) = 10.0$

O peso do tipo normal é 19 vezes o peso do tipo negativo. O preço de um modelo normal é equivalente ao peso do tipo negativo, o modelo é, portanto, forçado a se preocupar com a minoria.

Em regresso lógico, isso modifica a função de perda:

```math
\text{weighted\_loss} = -\sum \bigl( w_i \cdot [y_i \log(p_i) + (1-y_i) \log(1-p_i)] \bigr)
```

Entre eles $w_i$取決于样本 $i$É uma das mais importantes.

A partir da expectativa, o peso da classe e o peso da amostra são equivalentes em matemática, mas não é necessário criar novos dados, portanto, mais rapidamente, também evitar o risco de duplicação da amostra.

### 值调优(Tuning de limiar)

Masmost分类器输出概率,默认值为0.5:若 $P(\text{positive}) \ge 0.5$, , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , ,

过程如下:
1. 訓練模型
2. 获取验证集预测概率
3.                                                                                                                                                                                                                                                               
4. Em cada valor calculado F1 ou indicador escolhido
5. 选择使指标最大的值 (em inglês)

```mermaid
flowchart LR
    A[模型] --> B[预测概率]
    B --> C[遍历 0.0 到 1.0 的阈值]
    C --> D[计算各阈值的 F1]
    D --> E[选择最佳阈值]
    E --> F[用于生产]
```

O modelo pode ser usado para uma transação fraudulenta .$P(\text{fraud}) = 0.15$                                                                                                                                                                                                                                                              

### 成本敏感学习(Aprendizagem com custo sensível)

Não é a promoção de categorias de peso, mas a especificação de custos específicos de categorias de peso:

| | 预测为正 | 预测为负 |
|--|---|---|
| 实际为正 | 0（正确） | $C_{\text{FN}} = 100$ |
| 实际为负 | $C_{\text{FP}} = 1$ | 0（正确） |

O custo de "faltação de transações fraudulentas" (FN) é de 100 vezes o custo de "falta de informação" (FP)

O método mais prático é estimar os custos reais. O custo de exames extra-vivos é muito diferente do custo de diagnóstico de câncer e dos erros de comunicação.

### 决策流程图(Carta de fluxo de decisão)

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

## 动手实现(Construir)

### 第 1 步:生成不平衡数据集 (Generar um conjunto de dados desequilibrado)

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

### 第 2 步: desde zero realizar SMOTE (SMOTE a partir do zero)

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

### 第 3 步:随机过采样与缺采样 (Random Over-sampling and Under-sampling)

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

### 第 4 步:带类别权重的逻辑归归(Regressão logística com Peso de Classe)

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

### 第 5 步:值调优 (Tuning do limiar)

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

### 第 6 步: avaliação função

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

### 第 7 步: Compare todas as abordagens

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

O código-fonte é executado em um único script.

## 实际应用(Use It)

Utilize scikit-learn 和 desequilibrado-learn, estas técnicas são todas capazes de ser usadas:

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

Desde o zero, a realização mostra claramente o papel de cada tipo de tecnologia: SMOTE  apenas para uma minoria de classes fazer o valor de inserção próxima, classe de direitos sobre o peso em perda, value adjustment 优是遍历截断点的 for 循环──没有魔法──

## 交付成果(Enviá-lo)

本课产出:
- `outputs/skill-imbalanced-data.md`: tratamento de problemas de desequilíbrio

## 练习(Exercícios)

1. **边界 SMOTE（Borderline-SMOTE）：**Modificar SMOTE, apenas para gerar amostras sintéticas de um pequeno número de pontos próximos da fronteira de decisão, ou seja, em pontos de maioria de tipos de amostras de proximidade.

2. **成本矩阵优化：** Realizar uma matriz de custo sensível ao custo para o parâmetro.  Criação de funções, matriz de custo de entrada, retorno de melhor previsão do custo de espera de minimização.  Teste 1:10:100、1:1000 e comparação de custos, desenho de taxa de precisão  Pesos de taxa de recomposição como mudar.

3. **阈值校准：**实现 Platt 缩放(Platt Scaling), em modelo original output 拟合逻辑归归,生成校准概率──比较校准前后的精确率召回率曲线──展示校准不改变排序,AUC 保持相同,但让概率更有意义──

4. **平衡装袋集成（Balanced Bagging）：** treinar vários modelos, cada um usando um equilíbrio de padrão de auto-ajuda, ou seja, todos os grupos de menor número de classes adicionados à maioria dos grupos de classes.

5. **不平衡比例实验：**取一个平衡数据集,逐步增加不平衡比例:50/50、70/30、90/10、95/5、99/1── cada porcentagem é diferenciada entre usar e não usar SMOTE 时训练, desenhar duas formas de F1 随比例变化的曲线──SMOTE De que proporção começa a ter um impacto evidente?

## 关键术语(Condimentos-chave)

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

## 延伸阅读(Ler mais)

- [SMOTE：合成少数类过采样技术（Synthetic Minority Over-sampling Technique，Chawla 等，2002）](https://arxiv.org/abs/1106.1813)O estudo de aprendizagem em desenvolvimento é um dos mais citados em termos de aprendizagem.
- [从不平衡数据中学习（Learning from Imbalanced Data，He 与 Garcia，2009）](https://ieeexplore.ieee.org/document/5128907)O processo de análise da análise de custos e dos métodos de algoritmo é abrangido por:
- [imbalanced-learn 文档](https://imbalanced-learn.org/stable/): fornecer SMOTE 变体、欠采样策略和流水线集成的Python库
- [精确率–召回率图比 ROC 图更有信息量（The Precision-Recall Plot Is More Informative than the ROC Plot，Saito 与 Rehmsmeier，2015）](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0118432): desequilíbrio problemas中何时及为何应优先使用PR 曲线
