# 特征选择(Selección de características)

> El carácter no es más mejor, sino que se opta por el talento.

**Type:** Build
**Language:**Python
**Prerequisites:** 第 2 阶段，第 01–09 课、08 课：特征工程（Feature Engineering）
**Time:** 约 75 分钟

## 学习目标 (Objetivos de aprendizaje)

- Desde零实现过法 (Métodos de filtro, cuadro de diferencia value, información entre sí) 包装法 (Método de envoltura, RFE) y emplacement法 (Métodos integrados, L1 树重要性), y en el ejercicio se completa
-  Explicar información entre sí por qué puede captar las características no lineales de la relación de relación  relación objetivo
- Comparar L1 正则化 (嵌入式选择) con RFE (包装式选择), evaluar el cálculo de los costes
- Construcción de un conjunto de múltiples métodos de características de la selección de flujo de agua, mostrando una mejora generalizada en los datos de salida

## 问题(El problema)

Tienes 500 características. El modelo se ha adaptado lentamente, no hay nadie que pueda explicar lo que ha aprendido.

Éste es el avance de la dimensión (la maldición de la dimensionalidad)  Con el aumento de la cantidad de datos, la explosión de la cantidad de datos, los puntos de datos se vuelven raros, los puntos de distancia se vuelven raros, los modelos necesitan un aumento de la cantidad de datos para encontrar el modelo real                                                                                                                                                                                                                         

El resultado es entrenar más rápido, generalizar mejor, el modelo también puede explicar claramente.

El objetivo no es utilizar toda la información disponible, sino utilizar la información correcta.

## 核心概念 (El concepto)

### 特征选择的三类方法 (Tres categorías de selección de características)

Cada método de selección de características pertenece a una de las tres categorías siguientes:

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

**过滤法（Filter Methods）**Usando estadísticas independent evaluar cada característica, no utilizar el modelo.

**包装法（Wrapper Methods）**通过训练模型评估特征子集,以模型性能作为得分──结果更好,但需要多次重训,成本高──

**嵌入法（Embedded Methods）**En el proceso de entrenamiento del modelo, la selección de características. La regularización regularmente se pondrá en peso a cero, el árbol de decisión se divide por las características más útiles. La selección ocurre durante la preparación, y no en un solo paso.

### 方差值 (Párrafo de variación)

El método más simple es: si una característica en diferentes ejemplos casi no cambia, casi no hay información.

⋅ Considerar una característica, en 1000 muestras, 999 de ellas son de 0,0, cuya diferencia es casi nula.

```math
\text{variance}(x) = \text{mean}\bigl((x - \text{mean}(x))^2\bigr)
```

valor de configuración, por ejemplo 0.01, eliminación de diferencia inferior a los rasgos de ese valor. Esto elimina la cantidad de valores constantes o de valores cercanos, completamente sin necesidad de ver la cantidad de valores objetivo.

适用时机: En otros métodos, como preprocesamiento, casi a ningún costo se encuentran características obvias inútiles.

Limitación: la característica de alta distancia todavía puede ser pura ruido, pero no es suficiente

### 互信息(Información mutua)

互信息衡知道特征                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       $X$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $Y$La incertidumbre se redujo mucho.

```math
I(X; Y) = \sum_x \sum_y p(x, y) \cdot \log \frac{p(x, y)}{p(x) \cdot p(y)}
```

Si es que$X$Con$Y$ independencia,$p(x, y) = p(x) \cdot p(y)$, para el número de elementos para cero,$I(X; Y) = 0$¿Qué es eso?$X$ proporcionado $Y$信息越多,互信息越高── más información entre sí.

En comparación con la correlación, la ventaja clave es poder captar relaciones no lineales. La correlación entre los rasgos y los objetivos puede ser cero, pero si la relación es secundaria o periódica, la información entre sí sigue siendo muy alta.

连续特征先分箱离散化, es decir, basándose en la estimación de la cuadro de la caja.$\sqrt{n}$La regla de Sturges,$1 + \log_2 n$)。

```mermaid
flowchart LR
    A[特征 X] --> B[离散化分箱]
    B --> C["计算联合分布 p(x,y)"]
    C --> D["计算 MI = sum p(x,y) * log(p(x,y) / p(x)p(y))"]
    D --> E["按互信息得分排序特征"]
    E --> F[选择前 K 个]
```

### 递归特征消除 (Eliminando la característica recurrente, RFE)

RFE es el método de empaquetado, utilizando las características del modelo en su propio proceso de corte.

1. Con todas las características del modelo de entrenamiento
2. 按重要性排序,线性模型使用系数,树使用不纯度下降
3. Movimiento de una o más características más no importantes
4. 重复, hasta que quede el número de características de la meta

```mermaid
flowchart TD
    A["开始：全部 N 个特征"] --> B["训练模型"]
    B --> C["按特征重要性排序"]
    C --> D["移除最不重要的特征"]
    D --> E{"特征数 == 目标数量？"}
    E -->|否| B
    E -->|是| F["返回选中特征"]
```

El modelo también ve todas las características restantes, por lo que RFE puede considerar las características de la interacción.

代价是训练模型 $N - \text{target}$Si hay 500 características, el objetivo es mantener 10 características, deberíamos entrenar 490 veces. Para un modelo caro, es muy lento.

### L1 / Lasso 正则化(L1 / Lasso Regularization)

L1 La normalización se pondrá en peso de la función de valor absoluto y de pérdida de adjunto:

```math
\text{loss} = \text{prediction\_error} + \alpha \cdot \sum \lvert w_i \rvert
```

alfa  control características cortar intensidad―alfa 越高,越多权重会精确变为零──

¿Por qué ocurre que el peso se limite a cero? ¿Por qué ocurre que el peso se limite a cero? ¿Por qué ocurre que el peso se limite a cero? ¿Por qué ocurre que el peso se limite a cero? ¿Por qué ocurre que el peso se limite a cero? ¿Por qué ocurre que el peso se limite a cero? ¿Por qué ocurre que el peso se limite a cero? ¿Por qué ocurre que el peso se limite a cero? ¿Por qué ocurre que el peso se limite a cero? ¿Por qué ocurre que el peso se limite a cero? ¿Por qué ocurre que el peso se limite a cero? ¿Por qué ocurre que el peso se limite a cero? ¿Por qué ocurre que el peso se limite a cero? ¿Por qué ocurre que el peso se limite a cero? ¿Por qué ocurre que el peso se limite a cero?

Esto es la selección de características de los modelos: los modelos que se aprenden en el entrenamiento ignoran las características, y las características de peso cero se eliminan en realidad.

优点: sólo entrenar una vez, puede tratar las características relacionadas, elegir una y colocar otros derechos en cero, la mayoría de los modelos lineales logran el apoyo ya en juego.

Limites: sólo se aplica a modelos lineales, no se puede captar la importancia de las características no lineales.

### 基于树的特征重要性 (Importancia de la característica basada en el árbol)

El árbol de decisión y su integración, como el aumento de la temperatura, la energía natural y la clasificación de las características, la división de la naturaleza y la reducción de la impureza, la reducción de la naturaleza y la reducción de la naturaleza, la reducción de la naturaleza y la reducción de la naturaleza, la reducción de la naturaleza y la reducción de la naturaleza, la reducción de la naturaleza y la reducción de la naturaleza, la reducción de la naturaleza y la reducción de la naturaleza, la reducción de la naturaleza y la reducción de la naturaleza, la reducción de la naturaleza y la reducción de la naturaleza, la reducción de la naturaleza y la reducción de la naturaleza, la reducción de la naturaleza y la reducción de la naturaleza, la reducción de la naturaleza y la reducción de la naturaleza, la reducción de la naturaleza y la naturaleza, la reducción de la naturaleza y la naturaleza, la reducción de la naturaleza, la reducción de la naturaleza y la naturaleza, la reducción de la naturaleza, la naturaleza, la reducción de la naturaleza, la naturaleza y la naturaleza, la reducción de la naturaleza, la naturaleza, la naturaleza, la naturaleza, la naturaleza, la naturaleza, la naturaleza, la naturaleza, la naturaleza, la naturaleza, la naturaleza, la naturaleza, la naturaleza, la naturaleza, la naturaleza, la naturaleza, la naturaleza, la naturaleza, la naturaleza, la naturaleza, la naturaleza, la naturaleza, la naturaleza, la naturaleza, la naturaleza, la naturaleza, la naturaleza, la naturaleza, la naturaleza, la naturaleza, la naturaleza, la naturaleza, la naturaleza y la naturaleza, la naturaleza, la naturaleza, la naturaleza, la naturaleza, la naturaleza, la naturaleza, la naturaleza, la naturaleza, la naturaleza, la naturaleza, la naturaleza, la naturaleza, la naturaleza y la naturaleza, la naturaleza, la naturaleza, la naturaleza, la naturaleza, la naturaleza, la naturaleza, la naturaleza, la naturaleza, la naturaleza, la naturaleza, la naturaleza, la naturaleza, la naturaleza, la naturaleza y la naturaleza, la naturaleza, la naturaleza, la naturaleza del uso de la naturaleza, la naturaleza, la naturaleza, la naturaleza, la naturaleza, la naturaleza, la naturaleza, la naturaleza, la naturaleza, la naturaleza del uso de la naturaleza, la naturaleza, la naturaleza, la naturaleza, la naturaleza y la naturaleza, la naturaleza, la naturaleza, la naturaleza, la naturaleza, la naturaleza

Para contener$T$樹樹的随机森林:

```math
\text{importance}(\text{feature}_j) = \frac{1}{T} \sum_{\text{all trees}} \; \sum_{\text{all nodes splitting on } \text{feature}_j} (\text{n\_samples} \cdot \text{impurity\_decrease})
```

Esto proporciona un punto de importancia de integración para cada característica, procesando automáticamente las relaciones no lineales con la interacción de características.

Nota: la importancia del árbol tiende a tener muchas características diferentes, es decir, un alto número de bases, una alta cardinalidad, una característica.

### 置换重要性 (Importancia de la permutación)

Un tipo de método sin relación con el modelo:

1. entrenamiento de modelos, registros de datos de verificación de la base de datos
2. Para cada característica, el rendimiento de la medición disminuye
3. La baja es más grande, la característica es más importante.

打乱特征不影响性能,说明模型不依赖它;性能崩,则说明它至关重要.

La importancia de sustituir para evitar la diferencia en el número de base de la importancia del árbol, pero la velocidad lenta: cada característica debe evaluarse completamente una vez, también debe repetirse varias veces para obtener resultados estables

### 方法对照表 (Tabla de comparación)

| 方法 | 类型 | 速度 | 非线性 | 特征交互 |
|--------|------|-------|-----------|---------------------|
| 方差阈值（Variance Threshold） | 过滤法 | 很快 | 否 | 否 |
| 互信息（Mutual Information） | 过滤法 | 快 | 是 | 否 |
| 相关性过滤（Correlation Filter） | 过滤法 | 快 | 否 | 否 |
| 递归特征消除（RFE） | 包装法 | 慢 | 取决于模型 | 是 |
| L1 / Lasso | 嵌入法 | 快 | 否，仅线性 | 否 |
| 树重要性（Tree Importance） | 嵌入法 | 中等 | 是 | 是 |
| 置换重要性（Permutation Importance） | 与模型无关 | 慢 | 是 | 是 |

### 决策流程图(Cáplos de flujo de decisiones)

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

## 动手实现(Construirlo)

### 第 1 步: generar características estructuras ya conocidos sintetizados datos (Generar Datos sintéticos con estructura de características conocidas)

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

Sabemos que la verdadera estructura: características 04  contiene información, de las cuales 3 和 4 son también copias relacionadas de 0 和 1                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              

### Sector de la información (sector de información)

```python
def variance_threshold(X, threshold=0.01):
    variances = np.var(X, axis=0)
    mask = variances > threshold
    return mask, variances
```

### Sección 3: Información recíproca, discretos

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

### Sección 4 步:递归特征消除 (eliminación de la característica recurrente)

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

### 第 5 步:L1 特征选择(L1 Selección de características)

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

### Sección 6: Based on simple decision tree (Importancia del árbol, árbol de decisión simple)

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

### Sección 7 步:运行并比较所有方法(Run All Methods y Compare)

Los ficheros de código se ejecutan en el mismo conjunto de datos de composición de todos los cinco métodos, se imprimen en la tabla de imágenes, se muestran las características de cada método seleccionado.

## 实际应用(Use It)

Usando el método de aprendizaje, puede seleccionar los rasgos que se encuentran en el flujo de agua:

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

Desde la realización de cero se muestra el proceso concreto dentro de cada método: el diferencial es sólo el cálculo.`var(X, axis=0)`Y aplica ocultar; la información se encuentra en la tabla de contingencias de la lista de la unidad estadística y la frecuencia de la frontera; RFE es el ciclo de entrenamiento, ordenamiento, corte; L1 es el ciclo de la reducción de la escala de los pasos de la reducción de la reducción de la reducción de la reducción de la importancia de la reducción acumulada de la impureza de las divisiones.

La versión de la tienda aumentó la robustez, por ejemplo, mutual_info_classif utiliza k proximidad densidad estimación y no la caja de distribución, también a través de C 实现 aceleración,并支持流水线集成──

## 交付成果(Envío)

本课产 出:
- `outputs/skill-feature-selector.md`: seleccionar el método de selección de rasgos

## 练习(Ejercicios)

1. **前向选择（Forward Selection）：** Realizar el proceso de reversación de la RFE. Comenzando con 0 características, cada paso se incorpora a las características que mejoran la calidad del modelo, hasta que el aumento de las características deja de ser útil.

2. **稳定性选择（Stability Selection）：**运行 L1 特征选择 50 次, cada vez se utiliza con el 80% de datos de muestras y un poco diferentes alfa. 统计每一个特征被选的频率,超过80%的数量被选的特征称为稳定──与单次L1 选择比较, ¿cuál es más fiable?

3. **多重共线性检测（Multicollinearity Detection）：**计算所有特征的相关矩阵―― ejecutar una función, dado un valor relacionado, por ejemplo 0.9, de cada característica relacionada con la altura, eliminar una, conservar con el objetivo de información mutuo más alto. En un conjunto de datos de ensayo, verificar que puede eliminar características redundantes―

4. **特征选择流水线：**Para la aplicación de la RFE, el flujo de agua es más rápido que el flujo de agua, ¿es el mismo tipo de precisión?

5. **从零实现置换重要性：**Para cada característica, se calcula el valor de la F1 en un promedio de 10 veces, se mide la baja de la F1 en un promedio de 10 veces.

## 关键术语(Términos clave)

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

## 延伸阅读(Lea más)

- [变量与特征选择导论（An Introduction to Variable and Feature Selection，Guyon 与 Elisseeff，2003）](https://jmlr.org/papers/v3/guyon03a.html): características de la selección de métodos de la base de la descripción, hasta ahora ampliamente citado
- [scikit-learn 特征选择指南（Feature Selection Guide）](https://scikit-learn.org/stable/modules/feature_selection.html)Con el ejemplo de la transcripción, el embalaje y la práctica de la incorporación
- [稳定性选择（Stability Selection，Meinshausen 与 Buhlmann，2010）](https://arxiv.org/abs/0809.2932)El resultado de la evaluación de los resultados de la evaluación de los resultados de la evaluación de los resultados de la evaluación de los resultados de la evaluación de los resultados de la evaluación de los resultados de la evaluación de los resultados de la evaluación de los resultados de la evaluación de los resultados de la evaluación de los resultados de la evaluación de la evaluación de los resultados de la evaluación de la evaluación de los resultados de la evaluación de la evaluación de los resultados de la evaluación de la evaluación de los resultados de la evaluación de la evaluación de la evaluación de los resultados de la evaluación de la evaluación de la evaluación de los resultados de la evaluación de la evaluación de la evaluación de los resultados de la evaluación de la evaluación de la evaluación de la evaluación de los resultados de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de los resultados de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la cuadro de la evaluación de la evaluación de la evaluación de la cuadro de la cuadro de la cuadro de la cuadro de la cuadro de la cuadro de la cuadro de la cuadro de la cuadro de la cuadro de la cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuadro de cuento de cuento de cuento de cuento de cuento de cuento de cuento de cuento de cuento de cuento de cuento de cuento de cuento de cuento de cuento de cuento de cuento de cuento de cuento de cuento de cuento de cuento de cuento de cuento de cuento de cuento de
- [警惕默认随机森林重要性（Beware Default Random Forest Importances，Strobl 等，2007）](https://bmcbioinformatics.biomedcentral.com/articles/10.1186/1471-2105-8-25): mostrar la importancia de los árboles, y presentar la importancia de las condiciones como sustituto
