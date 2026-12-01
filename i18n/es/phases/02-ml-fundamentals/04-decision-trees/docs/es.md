# 决策树与随机森林 (árboles de decisión y bosques aleatorios)

> El árbol de decisión es un bosque de procesos, pero está formado por ellos, es uno de los instrumentos más fuertes del aprendizaje automático.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 1（第 09 课信息论，第 06 课概率）
**Time:** ~90 分钟

## 学习目标 (Objetivos de aprendizaje)

- 实现基尼不纯度 (Gini Impurity) 、(Entropy) y información aumentada (Information Gain) de cálculo, encontrar el mejor árbol de decisión.
- Desde la construcción de z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z z
- Utilización de ejemplos de muestras de botes) y características de la forma en que se construye el bosque,并解释为何能降低方差──
- Por ejemplo, el índice de contaminación de la carne en el estado de California (MDI) es el índice de contaminación de la carne en el estado de California (MDI).

## 问题(El problema)

Usted tiene un tablero de datos: el tipo de aprendizaje, el tipo de características, el tipo de características, el cual es el objetivo que usted quiere predecir. Usted puede usar directamente la red neuronal. Pero para el modelo de datos, el modelo de árbol.

¿Por qué? Los árboles no necesitan de pre-procesamiento en el que pueden procesar características mixtas de tipo, en el que pueden procesarse relaciones no lineales.

Este curso utiliza la división de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la de la forma de la forma de la forma de la de la de la forma de la de la de la forma de la de la de la forma de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de

## 概念(El concepto)

### 决策树做什么(Qué hace un árbol de decisión)

决策树通过提出一连串非问题,把特征空间 (espacio de características)

```mermaid
graph TD
    A["年龄 < 30？"] -->|是| B["收入 > 50k？"]
    A -->|否| C["信用评分 > 700？"]
    B -->|是| D["批准"]
    B -->|否| E["拒绝"]
    C -->|是| F["批准"]
    C -->|否| G["拒绝"]
```

Cada nodo interno dará una característica y un valor comparados, cada nodo de hoja dará una predicción.

树自顶向下构建,在每个节点选择最能区分数据的特征和值──最好由划分准则 (分标准) define──

### 划分准则:衡量不纯度 (Criterio de división: medición de la impureza)

Cada nodo tiene un grupo de muestras. Después de dividirlos, queremos obtener el subnodo lo más puro posible, es decir, cada nodo contiene principalmente la misma categoría.

**基尼不纯度（Gini Impurity）**Mejura: Si se distribuye la clasificación de este punto para etiquetar la muestra seleccionada al azar, la probabilidad de que la muestra sea erróneamente clasificada 

```math
\text{Gini}(S) = 1 - \sum_k p_k^2 \quad \text{where } p_k \text{ is the proportion of class } k \text{ in set } S.
```

Para los puros puntos, todos pertenecen a una clase, Gini = 0. Para los tipos, cada uno ocupa 50/50 de la división de la clase, Gini = 0,5.

```
示例：6 只猫，4 只狗

Gini = 1 - (0.6^2 + 0.4^2) = 1 - (0.36 + 0.16) = 0.48
```

**熵（Entropy）**衡量节点中的信息量 (message)                                                                                                                                                                                                                                                         

```math
\text{Entropy}(S) = -\sum_k p_k \log_2(p_k)
```

Para los puntos puros, la entropía = 0♦ para los tipos que ocupan 50/50 de la división de los tipos, la entropía = 1.0♦ para los tipos más bajos y mejores♦

```
示例：6 只猫，4 只狗

Entropy = -(0.6 * log2(0.6) + 0.4 * log2(0.4))
        = -(0.6 * -0.737 + 0.4 * -1.322)
        = 0.442 + 0.529
        = 0.971 bits
```

**信息增益（Information Gain）**Es la menor cantidad de agua que se desprende de la contaminación.

```math
\begin{aligned}
& IG(S, \text{feature}, \text{threshold}) = \text{Impurity}(S) - \text{weighted\_avg}(\text{Impurity}(S_{\text{left}}), \text{Impurity}(S_{\text{right}})) \\[4pt]
& \text{where the weights are the proportions of samples in each child.}
\end{aligned}
```

Cada uno de los puntos utiliza algoritmos codiciosos: intenta cada característica y cada posible valor, seleccione hacer que el información incremente el máximo de las características y valores de la combinación.

### 划分如何进行(Cómo funciona la división)

对于当前节点中具有 $n$个特征,$m$个样本的数据集:

1. Para cada característica$j$(El artículo$j = 1$¿ Qué ?$n$):
   - 按特征    según las características $j$Para el ejemplar
   - Cada punto entre los diferentes valores de los vecinos será el valor de la candidatura
   - 计算每值的信息增益
2. 选择信息增益 增益 增益 增益 增益 增益 增益 增益 增益 增益 增益 增益 增益 增益 增益 增益 增益 增益 增益 增益 增益 增益 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增长 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增
3. 将数据分为左侧(feature <= umbral) y derecho lado(feature > umbral)
4. Para cada punto de entrega ejecutado

Este método de la ganancia no garantiza obtener el mejor árbol de la región.

### 停止条件(Condiciones de detención)

 sin condiciones de parada, el árbol crecerá hasta que cada uno de los nodos de la hoja sea puro, o sin división pueda separar entre ellos una muestra, a menudo se acondicionará a cada uno de los nodos de la hoja a un ejemplo.

**预剪枝（Pre-pruning）**En el árbol completamente crece antes de parar de crecer:
- La profundidad máxima: el árbol alcanza la profundidad fijada cuando se detiene la división
- Número mínimo de muestras de cada punto de hoja:$k$个时停止
- Último incremento de información: mejoría de la impureza que trae la mejoría de la menor valor cuando se detiene
- Número máximo de puntos: limitación de puntos

**后剪枝（Post-pruning）**Antes de hacer que el árbol crezca completamente, después de hacer la recorta:
- 代价复杂度剪枝;;Cost-complexity Pruning,slitt-learn Usage of methods): añadir con el número de puntos de la hoja en la corrección de la pena;; aumentar la pena puede obtener más pequeño árbol
-  error rate reduce cips  Reduced Error Pruning: si el movimiento de un árbol no aumenta el error de prueba, se lo eliminará

预剪枝更简单、更快──后剪枝通常能得到更好的树,因为它不会停止过早那些可能引发后有效分分的分分分──

### Usó para regresar árboles de decisión para regresión)

对于回归 (回归),叶节点的预测是该叶节点内目标值的平均值.

¿Qué es eso?**方差减少量（Variance Reduction）**替代信息增益:

```math
VR(S, \text{feature}, \text{threshold}) = \text{Var}(S) - \text{weighted\_avg}(\text{Var}(S_{\text{left}}), \text{Var}(S_{\text{right}}))
```

选择使方差降低最多的划分――树将输入空间划分多个区域, y en cada región predicir una constante (平均值) 

### 随机森林:集成的力量(bosques aleatorios: el poder de los conjuntos)

Los árboles de decisión tienen una gran diferencia. Las pequeñas variaciones en los datos pueden producir árboles completamente diferentes.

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

 Dos tipos de origen aleatorio hacen que los árboles tengan una variedad:

**自助聚合（Bootstrap Aggregating，Bagging）：**Cada árbol está en una muestra de autoayuda en el entrenamiento, es decir, muestra de extracción de la muestra de autoayuda en los datos del entrenamiento. En cada muestra de autoayuda, el 63% de las muestras originales aparecen.

**特征随机化（Feature Randomization）：**Cada división sólo tiene en cuenta el conjunto de características seleccionadas.$\sqrt{n_{\text{features}}}$, regreso a la ciudad$n_{\text{features}}/3$ Esto puede evitar que todos los árboles utilicen la misma característica dominante para la división

关键认识是: a muchos árboles que se relacionan se puede reducir la diferencia de parámetro sin aumentar la diferencia de parámetro.

### 特征重要性 (la importancia de las características)

随机森林天然可以提供特征重要性分数.

**平均不纯度下降（Mean Decrease in Impurity，MDI）：** Para cada característica, se utilizará en todos los árboles todos los elementos de la característica en función de la cantidad de inpuridad de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de la reducción de

```math
\text{importance}(\text{feature}_j) = \sum_{\text{nodes where feature}_j \text{ is used}} \frac{n_{\text{samples at node}}}{n_{\text{total samples}}} \cdot \text{impurity\_decrease}
```

Este método es muy rápido, pero tiene características de alta cardinalidad y de gran cantidad de puntos de clasificación.

替代方法 es**排列重要性（Permutation Importance）**Por ejemplo, el valor de un rasgo se reduce mucho más, pero la velocidad es más lenta.

### 树何时胜过神经网络 (Cuando los árboles golpean las redes neuronales)

En la actualidad, el árbol y el bosque son mejores que la red neuronal, por las siguientes razones:

| 因素 | 树 | 神经网络 |
|--------|-------|----------------|
| 混合类型（数值型 + 类别型） | 原生支持 | 需要编码 |
| 小数据集（< 10k 行） | 效果好 | 过拟合 |
| 特征交互 | 通过划分发现 | 需要架构设计 |
| 可解释性 | 完全透明 | 黑箱 |
| 训练时间 | 分钟级 | 小时级 |
| 超参数（Hyperparameter）敏感性 | 低 | 高 |

Cuando los datos tienen una estructura espacial o de secuencias (imagen, texto, audio) la red neuronal ocupa un lugar favorable.

```figure
decision-tree-depth
```

## 动手实现(Construirlo)

### Paso 1: Inpuridad y entropía de Gini)

Desde la realización de estos dos principios de división, y comprobar que coinciden en el mejor juicio de la división.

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

### 第 2 步: buscar el mejor划分(Pase 2: encontrar la mejor división)

尝试每特征和每值,回报信息增益最高的组合──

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

### 第 3 步: Construir la clase DecisionTree 类(Pasado 3: Construir la clase DecisionTree)

实现 recursividad, pronóstico y importancia de los rasgos `_build`Es el núcleo del árbol: cuando el nodo es puro o alcanza la limitación de la rama previa, se detiene; si no, elige la mejor división, y regresa al tratamiento de los dos nodos.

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

### 第 4 步: construir RandomForest 类(Pase 4: Construir la clase RandomForest)

实现自助采样、特征随机化和多数投票 (Voto de la mayoría) 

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

incluye la realización completa de todos los métodos de ayuda `code/trees.py`¿Qué es eso?`code/trees.ts`Es una versión portada de TypeScript que contiene la misma función y la misma demostración, disponible para uso.`npx tsx code/trees.ts`¿Qué pasa?

## 实际应用(Use It)

Usando el lenguaje de aprendizaje, entrenamiento como bosque sólo necesita tres líneas:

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

En la práctica, los árboles aumentados de grado, por ejemplo XGBoost, LightGBM, CatBoost) suelen ser más fuertes que los árboles de forma gradual, ya que se construyen en orden, cada árbol se correcta con el error de cada árbol.

## 交付成果(Envío)

本课产 出  `outputs/prompt-tree-interpreter.md`, esta parte de la palabra (en inglés) se dirige a la empresa para explicar la estructura de árbol de la forma más rápida, y se le ofrece una buena formación sobre la estructura de árbol de la forma más rápida, que se traduce en reglas comunes, la importancia de las características de la clasificación, el marcado de la adaptación o la fuga, y se le sugiere el siguiente paso de acción.

## 练习(Ejercicios)

1. En el conjunto de datos de tres categorías, el proceso de seguimiento manual, el proceso de segmentación, el proceso de trazado, el proceso de trazado, el proceso de trazado, el proceso de trazado, el proceso de trazado, el proceso de trazado, el proceso de trazado, el proceso de trazado, el proceso de trazado, el proceso de trazado, el proceso de trazado, el proceso de trazado, el proceso de trazado, el proceso de trazado, el proceso de trazado, el proceso de trazado, el proceso de trazado, el proceso de trazado, el proceso de trazado, el proceso de trazado, el proceso de trazado, el proceso de trazado, el proceso de trazado, el proceso de trazado, el proceso de trazado, el proceso de trazado, el proceso de trazado, el proceso de trazado, el proceso de trazado, el proceso de trazado, el proceso de trazado, el proceso de trazado, el proceso de trazado, el proceso de trazado, el proceso de trazado, el proceso de trazado, el proceso de trazado, el proceso de trazado, el proceso de trazado, el proceso de trazado, el proceso de trazado, el proceso de trazado, el proceso de trazado, y el proceso de trazado, el cual se puede ser utilizado en el proceso de trazado, el cual se puede ser utilizado en el máximo de la medida.

2. Para regresar a la región, se logra una división de la cantidad de diferencias en base a la reducción de las diferencias.$y = \sin(x) + \text{noise}$de puntos,并拟合你的归归树──绘画树的分段常数预测, con la curva real en comparación──

3. Se trata de un conjunto de estructuras que contienen 1⁄5,10⁄50⁄200 árboles.

4. En 5 conjuntos de datos diferentes, se compara la inpuridad de la base con los efectos de los principios de distribución.

5.  Realizar la importancia de la clasificación. En un conjunto de datos de un dato de un alto número de bases de datos, compararlo con la importancia de la MDI.

## 关键术语(Términos clave)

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

## 延伸阅读(Lea más)

- [Breiman：随机森林（Random Forests，2001）](https://link.springer.com/article/10.1023/A:1010933404324)- 随机森林的原始论文
- [Grinsztajn 等：为什么树模型在表格数据上仍然优于深度学习？（2022）](https://arxiv.org/abs/2207.08815)- En el trabajo de la presentación de tareas, se compara con rigurosa precisión el árbol con la red neuronal
- [scikit-learn 决策树文档](https://scikit-learn.org/stable/modules/tree.html)- incluyendo guía práctica de herramientas de visualización
- [XGBoost：可扩展的树提升系统（Chen 与 Guestrin，2016）](https://arxiv.org/abs/1603.02754)- 主导 Kaggle's gradiente提升论文
