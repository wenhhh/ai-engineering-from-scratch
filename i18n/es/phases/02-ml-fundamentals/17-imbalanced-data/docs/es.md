# 处理不平衡数据(Tratar datos desequilibrados)

> Cuando el 99% de los datos son normales, la precisión es mentira.

**Type:** Build
**Language:**Python
**Prerequisites:** 第 2 阶段，第 01–09 课，尤其是评估指标（Evaluation Metrics）
**Time:** 约 90 分钟

## 学习目标 (Objetivos de aprendizaje)

- Desde el zero realizar SMOTE, explicar la diferencia entre sintetizado y tomado
- Utiliza F1、AUPRC 和马修斯相关系数(Matthews Correlación Coefficient) en lugar de la tasa de precisión evaluación desequilibrio分类器
- Compare las medidas de evaluación de los resultados de las pruebas de evaluación de los resultados de las pruebas de evaluación de los resultados de las pruebas de evaluación de los resultados de las pruebas de evaluación de los resultados de las pruebas de evaluación de los resultados de las pruebas de evaluación de los resultados de las pruebas de evaluación de los resultados de las pruebas de evaluación de los resultados de las pruebas de evaluación de los resultados de las pruebas de evaluación de los resultados de las pruebas de evaluación de los resultados de las pruebas de evaluación de los resultados de las pruebas de evaluación de los resultados de las pruebas de evaluación de los resultados de la evaluación de los resultados de la evaluación de la evaluación de los resultados de la evaluación de la evaluación de los resultados de la evaluación de la evaluación de los resultados de la evaluación de la evaluación de los resultados de la evaluación de la evaluación de la evaluación de los resultados de la evaluación de la evaluación de la evaluación de los resultados de la evaluación de la evaluación de la evaluación de los resultados de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de los resultados de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de los resultados de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la cuento de la evaluación de la cuento de la cuento de la cuento de la cuento de la cuento de la cuento de la cuento de la cuento de la cuento de la cuento de la cuento de la cuento de la cuento de la cuento de la cuento de la cuento
- Construir un conjunto de SMOTE 类权重和值优化完整不平衡数据流水线

## 问题(El problema)

Construiste un modelo de análisis de fraude, la precisión alcanzó el 99.9%... y luego descubriste que no es un fraude.

Esto no es un error de procedimiento. Cuando solo el 0,1% de las transacciones son engañosas, es razonable hacerlo.

La verdadera importancia de las categorías de escenarios es la siguiente: porcentaje de diagnóstico positivo de enfermedades 1%, porcentaje de ataque de intrusión en redes 0.01%, tasa de fallas de fabricación 0.5%, porcentaje de correo basura 20%, porcentaje de pérdida de clientes 5%:

 Precisión de la tasa de fracaso, es porque se considera igual a todos los pronósticos correctos                                                                                                                                                                                                                                                  

## 核心概念 (El concepto)

### 准确率为何失效 (por qué falla la precisión)

考虑 1000 个样本的数据集:990 个负类,10 个正类――一个始终预测负类的模型:

|  | 预测为正 | 预测为负 |
|--|---|---|
| 实际为正 | 0 (TP) | 10 (FN) |
| 实际为负 | 0 (FP) | 990 (TN) |

```math
\text{Accuracy} = (0 + 990) / 1000 = 99.0\%
```

El modelo no capta ningún fraude, enfermedad o deficiencia, pero la tasa de precisión dice el 99%― esto es el riesgo de usar la tasa de precisión en problemas de desequilibrio―.

### Más buenas indicadoras (Métricas mejores)

**精确率（Precision）**¿ Qué es esto ?$\text{TP} / (\text{TP} + \text{FP})$ En todas las muestras etiquetadas como correctas, ¿cuánto realmente es correcto?

**召回率（Recall）**¿ Qué es esto ?$\text{TP} / (\text{TP} + \text{FN})$◊ En todos los tipos reales, ¿cuánto capturar?

**F1 得分（F1 Score）**¿ Qué es esto ?$2 \cdot \text{precision} \cdot \text{recall} / (\text{precision} + \text{recall})$Es un número de ajustes y de media, un extremo de desequilibrio entre la precisión y la tasa de retorno, más pesado que el cálculo de la media de pena.

**F-beta 得分（F-beta Score）**¿ Qué es esto ?$(1 + \beta^2) \cdot \text{precision} \cdot \text{recall} / (\beta^2 \cdot \text{precision} + \text{recall})$¿Qué es eso?$\beta > 1$时更重视 la tasa de recuperación,$\beta < 1$时更重视精确率──欺诈检测常用F2,因为漏掉欺诈比误报更糟──

**精确率–召回率曲线下面积（Area Under Precision-Recall Curve，AUPRC）** Similar a AUC-ROC, pero con datos desequilibrados hay más información.  AUPRC de los ordenadores es similar a la proporción de tipo correcto, no como la línea de base de ROC es de 0,5, por lo que es más fácil ver mejoras.

**马修斯相关系数（Matthews Correlation Coefficient）**¿ Qué es esto ?$(\text{TP} \cdot \text{TN} - \text{FP} \cdot \text{FN}) / \sqrt{(\text{TP}+\text{FP})(\text{TP}+\text{FN})(\text{TN}+\text{FP})(\text{TN}+\text{FN})}$ El rango es de -1 a +1, solo el modelo de ambos tipos se ha mantenido bien cuando se ha dado un gran porcentaje.

Para el modelo de los anteriores:$\text{precision} = 0/0$, sin definición, normalmente se establece para 0;$\text{recall} = 0/10 = 0$El artículo 1$\text{F1} = 0$El artículo 1$\text{MCC} = 0$ Estos indicadores señalan correctamente que el modelo no tiene valor

### Imparcialidad de los datos (Independencia de los datos)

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

### 合成少数类过采样技术 (SMOTE: Técnica de sobresamplificación de la minoría sintética)

随机过采样复制现有少数类型样本―― es válido, pero el modelo reaparece en el mismo punto, existe el riesgo de que se adapte.

SMOTE  crear razonable pero no copia de la nueva sintética de la minoría de muestras.

1. Para cada pequeña cantidad de muestras$x$, entre otros pocos ejemplos$k$个近邻
2. 随机选择一个邻居
3. En el$x$Crear un nuevo modelo en la línea entre el vecino y el vecino

公式为:`new_sample = x + random(0, 1) * (neighbor - x)`

Se genera en una verdadera minoría de tipos de puntos entre valores, en la misma característica de la región espacial, y no en un simple dato de copia.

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

### 采样策略比较(Estrategias de muestreo Comparado)

**随机过采样（Random Oversampling）**: Replicar las muestras de la minoría, haciendo que el número sea igual a la mayoría de las muestras.
- 优点:简单, no hay pérdida de información
- 缺点: punto completo重复的导致过适合, entrenamiento tiempo aumentado

**随机欠采样（Random Undersampling）**: elimina la mayoría de las clases, haciendo que el número sea igual al de las clases minoritarias.
- 优点: entrenamiento rápido,简单
- 缺点: Perder la mayoría de los tipos de datos útiles, cuyo tamaño es superior

**SMOTE**Por medio de la inserción se genera una pequeña cantidad de muestras.
- 优点: generar nuevos datos puntos, comparado con la adopción y reducción de los datos adaptados
- 缺点: posiblemente generar ruido cerca de la frontera de la decisión muestreo, no tiene en cuenta la mayoría de las clases de distribución

| 策略 | 数据变化 | 风险 | 适用情况 |
|----------|-------------|------|-------------|
| 过采样（Oversample） | 复制少数类 | 过拟合 | 小数据集、中度不平衡 |
| 欠采样（Undersample） | 删除多数类 | 信息损失 | 大数据集、希望训练快 |
| SMOTE | 添加合成少数类 | 边界噪声 | 中度不平衡，少数类样本足够用于 k 近邻 |

### 类别权重(Peso de clase)

No cambia los datos, sino que cambia la forma en que el modelo trata los errores.

Para los problemas de dos clases positivas que contienen 950 clases negativas:
- 负类权重 = $n_{\text{samples}} / (2 \cdot n_{\text{negative}}) = 1000 / (2 \cdot 950) = 0.526$
- Número de peso$n_{\text{samples}} / (2 \cdot n_{\text{positive}}) = 1000 / (2 \cdot 50) = 10.0$

El peso de la clase correcta es 19 veces el peso de la clase negativa. El precio de una muestra de la clase correcta es equivalente a 19 muestras de la clase negativa.

En el regreso lógico, esto modificará la función de pérdida:

```math
\text{weighted\_loss} = -\sum \bigl( w_i \cdot [y_i \log(p_i) + (1-y_i) \log(1-p_i)] \bigr)
```

Entre ellos $w_i$取決于样本                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        $i$de la categoría:

Desde la perspectiva, el peso de la categoría y el peso de la muestra son equivalentes en matemáticas, pero no se necesita crear nuevos datos, por lo tanto, más rápido, también evitar el riesgo de repetición de la muestra.

### 值调优(Tuning de umbral)

La mayoría de las categorías de datos de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información.$P(\text{positive}) \ge 0.5$, , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , y , , , , , , , , , , , , y , , , , , , , , , , , y , , , , , , , , , , , , y , , , , , , , , , y , , , , , , , , , y , , , , , , , , , , , , , , y , , , , , y , , , , , , , , y , , , , , , y , , , , , , y , , y , , , , , , , , , y , y , , , , , , y , , , , , , y , , y , , , , y , , , , , y , y , , , , y , , , , , , , y , , , y , y , y , , , , y , y , , , , , ,

过程如下:
1. 训练模型
2. 获取验证集预测概率 获取验证集预测概率 获取验证集预测概率 获取验证集预测概率 获取验证集预测概率 获取验证集预测概率
3. 遍历 0.0 hasta 1.0 值
4. En cada valor calculado F1 o indicador seleccionado
5. 选择使指标最大的值

```mermaid
flowchart LR
    A[模型] --> B[预测概率]
    B --> C[遍历 0.0 到 1.0 的阈值]
    C --> D[计算各阈值的 F1]
    D --> E[选择最佳阈值]
    E --> F[用于生产]
```

模型可能为一个欺诈交易输出 $P(\text{fraud}) = 0.15$                                                                                                                                                                                                                                                              

### 成本敏感学习(Aprendizaje sensible a los costes)

Es la promoción de la categoría de peso. No se utiliza el costo de la clasificación, sino que se especifica el costo de la clasificación específica:

| | 预测为正 | 预测为负 |
|--|---|---|
| 实际为正 | 0（正确） | $C_{\text{FN}} = 100$ |
| 实际为负 | $C_{\text{FP}} = 1$ | 0（正确） |

漏掉欺诈交易 (FN) 费用是错报 (FP) 的100倍――模型优化总成本,而不是总错误数――

 Estimar el coste real, es el método más eficaz.  El diagnóstico de cáncer y los errores de informe conducen a un coste de exámenes de vida extra muy diferente.

### 决策流程图(Cáplos de flujo de decisiones)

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

## 动手实现(Construirlo)

### Se trata de un proyecto de investigación que se desarrolla en el ámbito de la información y de la información.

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

### Sección 2: desde el cero para realizar SMOTE (SMOTE desde cero)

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

### Sección 3: Asimismo, se han realizado pruebas de la existencia de un grupo de personas que no han podido participar en el proceso de evaluación.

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

### 第 4 步:带类别权重的逻辑回归(Regressión logística con pesos de clase)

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

### Se trata de un sistema de control de la calidad de la energía.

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

### 第 6 步: evaluación función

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

### Sección 7 步: Compare todos los métodos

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

代码文件在单一脚本中运行以上全部内容并印结果──

## 实际应用(Use It)

Utiliza poco-aprendizaje y desequilibrio-aprendizaje, estas técnicas todo-podrían una línea de调用:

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

Desde la realización de cero se muestra claramente el papel de cada tipo de tecnología: SMOTE                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          

## 交付成果(Envío)

本课产 出:
- `outputs/skill-imbalanced-data.md`: Tratar problemas de desequilibrio

## 练习(Ejercicios)

1. **边界 SMOTE（Borderline-SMOTE）：**Modificar SMOTE, sólo para generar muestras sintéticas de un pequeño número de puntos cercanos a la frontera de la decisión, es decir, en los puntos cercanos que contienen la mayoría de muestras de tipo.

2. **成本矩阵优化：** Implementar la matriz de costos sensible a los parámetros.  Crear funciones, matrices de costos de entrada, regresar a la minimizar la expectativa de costos.  Prueba 1:10:100、1:1000 etc.

3. **阈值校准：**实现 Platt 缩放(Platt Scaling), en el modelo original de salida, se genera la probabilidad de clasificación, en la que se genera la probabilidad de clasificación.

4. **平衡装袋集成（Balanced Bagging）：** entrenar varios modelos, cada uno usando un ejemplar de equilibrio, es decir, todos los grupos de clases minoritaria adicionados a la mayoría de los grupos de clases.

5. **不平衡比例实验：**取一个平衡数据集,逐步增加不平衡比例:50/50、70/30、90/10、95/5、99/1── cada porcentaje es diferente en el uso y no uso de SMOTE 时训练, trazar dos métodos de F1 随比例变化的曲线──SMOTE ¿De qué proporción comienza a tener un efecto evidente?

## 关键术语(Términos clave)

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

## 延伸阅读(Lea más)

- [SMOTE：合成少数类过采样技术（Synthetic Minority Over-sampling Technique，Chawla 等，2002）](https://arxiv.org/abs/1106.1813)El trabajo más citado en el campo del aprendizaje desequilibrado sigue siendo el de la SMOTE.
- [从不平衡数据中学习（Learning from Imbalanced Data，He 与 Garcia，2009）](https://ieeexplore.ieee.org/document/5128907)En el caso de los sistemas de gestión de los costes, el sistema de gestión de los costes y el método de algoritmo se puede considerar que el sistema de gestión de los costes es un sistema de gestión de los costes.
- [imbalanced-learn 文档](https://imbalanced-learn.org/stable/): proporcionar SMOTE 变体、欠采样策略和流水线集成的python库
- [精确率–召回率图比 ROC 图更有信息量（The Precision-Recall Plot Is More Informative than the ROC Plot，Saito 与 Rehmsmeier，2015）](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0118432): problema de desequilibrio en el tiempo y por qué debería ser prioritario utilizar la curva de relaciones públicas
