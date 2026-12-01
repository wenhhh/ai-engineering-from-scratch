# 集成方法(Ensemble métodos)

> Un grupo de aprendices débiles (en inglés) pueden ser aprendices fuertes (en inglés).

**Type:** Build
**Language:**Python
**Prerequisites:** 第 2 阶段，第 10 课：偏差–方差权衡（Bias-Variance Tradeoff）
**Time:** 约 120 分钟

## 学习目标 (Objetivos de aprendizaje)

- Desde la implementación de AdaBoost y gradiente de aumento, explicar cómo incrementar el descenso de la diferencia
- 构建装袋集成(Bagging Ensemble), muestra cómo reducir el diferencial en un modelo relacionado con el modelo
- Comparar los sacos de equipaje, aumento y acumulación de errores
- 评估集成多样性 (Ensemble Diversity), explicar aumentar la capacidad de aprendizaje independiente por qué puede mejorar la precisión de la mayoría de los votos

## 问题(El problema)

单棵决策树 (单棵决策树) 训练快、易解释,但过合――单个线性模型在复杂边界上又过合―― puedes pasar unos días diseñando una arquitectura de modelo perfecta, o puedes juntar un conjunto de modelos imperfectos, obteniendo mejores resultados que cualquiera de ellos−−

El método de integración hace exactamente esto. Ellos ganan la competencia de datos de forma más fiable de Kaggle, apoyándose en la mayoría de los sistemas de aprendizaje automático en el entorno de producción, también muestran el efecto real de la medición de la diferencia de diferencia.

## 核心概念 (El concepto)

### 集成为何有效 (por qué los conjuntos trabajan)

假设有                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          $N$个独立分类器(Clasificadores), cada uno de los cuales tiene un índice de precisión de$p > 0.5$◊La mayoría de los votos en el Parlamento Europeo:

```math
P(\text{majority correct}) = \sum_{k > N/2} \binom{N}{k} p^k (1-p)^{N-k}
```

Si hay 21 tasas de precisión medias al 60% de los clasificadores, la mayoría de los votos tiene una tasa de precisión de aproximadamente 74%; aumentando a 101 tasas, la tasa de precisión aumenta a 84%―cuando los errores del modelo de culpabilidad difieren, los errores se rechazan mutuamente―.

关键要求是:**多样性（Diversity）**Si todos los modelos cometen los mismos errores, no hay ayuda en la combinación.

- Uso diferentes entrenamiento (en inglés)
- Uso diferentes rasgos y rasgos
- Y ahora corregir el error
- Uso diferentes modelos familiares (en inglés)

### 装袋:自助聚合(Saqueo / Bootstrap Aggregating)

装袋通过让每个模型在训练数据的不同自助采样 (Bootstrap Sample) 上训练以创造多样性──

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

Una muestra de autoayuda se realiza a través de muestras de extracción de datos originales, de la misma tamaño que los datos originales.

装袋在不明显增加偏差的情况下降低方差──每棵树都适应自己的自助样本, pero cada árbol se adapta de manera diferente, por lo que se busca un medio de resistir el ruido──

**随机森林（Random Forests）**En base a la bolsa de la capa se aumenta un paso: cada división sólo considera el conjunto de características seleccionadas a su vez. Esto aumenta aún más la diversidad entre los árboles.`sqrt(n_features)`, en el regreso`n_features / 3`¿Qué es eso?

### 提升:顺序纠错(Boosting / Corrección de error secuencial)

提升按顺序训练模型, cada nuevo modelo está en el proceso de procesamiento anterior del modelo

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

提升降偏差──每一个新模型纠正正正正前集成的系统性错误──最终预测是所有模型的加权和,表现更好的模型获得更高权重──

代价是: cuando el número de vueltas es demasiado grande, el aumento puede ser demasiado adecuado, ya que se mantiene en el modelo más difícil, y algunos de ellos pueden ser sólo ruidos.

### Autodidactación y adaptación

El algoritmo de aumento de la capacidad de aprendizaje (AdaBoost / Adaptive Boosting) es el primer algoritmo de aumento práctico.

算法如下:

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

误差较低的模型获得更大的 alpha――误分类样本获得更高权重,让下一个模型重点关注它们――

### 梯度提升 (Incremento de grado)

梯度提升将提升方法推广到任意损失函数──它不对样本重新加权,而是让每个新模型适应当前集成的残差 (Restaurials),即损失的负梯度──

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

对于平方误差损失,伪残差就是实际残差:$r_i = y_i - F_{t-1}(x_i)$ Cada árbol se adapta a la realidad de los errores de la integración anterior

La tasa de aprendizaje (también llamada tasa de contracción, reducción), control de la contribución de cada árbol.

### XGBoost: ¿qué es lo que hace que domine los datos tablales)

XGBoost (extreme Gradient Boosting) a través de la optimización de ingeniería, hace que la gradiencia se eleve más rápido, el pronóstico se eleva más rápido, y puede resistir a la adaptación:

- **正则化目标（Regularized Objective）：**El poder de la planta se incrementa en el L1 y L2  puni, evitando el exceso de confianza en el árbol
- **二阶近似（Second-Order Approximation）：**Al mismo tiempo, utilizar los números de pérdida de una y segunda etapa, tomar una mejor decisión de división
- **稀疏感知分裂（Sparsity-Aware Splits）：**Cada división se aprende a la mejor dirección de la falta de datos, el tratamiento de la falta de valor original
- **列子采样（Column Subsampling）：**Como el bosque natural, en cada división se adoptan características para aumentar la diversidad.
- **加权分位数摘要（Weighted Quantile Sketch）：**High efficiency para la búsqueda de puntos de división en la información distribuida
- **缓存感知块结构（Cache-Aware Block Structure）：** para CPU 缓存行优化内存布局

Para el sistema de datos, XGBoost (y su sucesor LightGBM) que continúa mejor que las redes neuronales, esta situación no cambiará en el corto plazo. Si tus datos pueden organizarse en un sistema de datos, empieza a subir desde la escala.

### 堆叠:元学习(Parejamiento / Meta-aprendizaje)

堆叠将多基模型的预测作为元学习器的特征 (en inglés: prediction of multiple基模型)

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

Si el bosque en ciertas regiones es mejor, y el SVM en otras regiones es mejor, el aprendizaje en el mundo se encuentra en condiciones de distribuir la confianza.

Para evitar la fuga de datos, se debe pasar por el ensamblaje de pruebas en el training set.

### 投票(Voto)

Es la combinación más simple, la combinación directa.

- **硬投票（Hard Voting）：**Se votó en mayoría sobre los etiquetas de las categorías.
- **软投票（Soft Voting）：**Para la probabilidad de pronóstico de obtener la media, se elige la categoría de probabilidad media más alta.

```figure
f3-ensemble-average
```

## 动手实现(Construirlo)

### 第 1 步: decision 树,基学习器 (la base de aprendizaje)

`code/ensembles.py`El código medio se inicia en el árbol de decisión: un árbol que sólo se divide una vez.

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

### Segundo paso: desde zero implementar AdaBoost (AdaBoost desde cero)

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

### Sección 3: Desde el zero lograr la escala de aumento (Gradiente aumento desde cero)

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

### Se trata de un proceso de desarrollo de la tecnología de la información.

代码验证 nuestro desde cero logro con el sklearn `AdaBoostClassifier`Y `GradientBoostingClassifier`具有相近准确率,并对所有方法进行并列比较──

## 实际应用(Use It)

### Diferentes métodos de tiempo de uso (cuándo utilizar cada método)

| 方法 | 降低的误差 | 最适合 | 注意事项 |
|--------|---------|----------|---------------|
| 装袋 / 随机森林（Bagging / Random Forest） | 方差 | 噪声数据、特征较多 | 无法改善偏差 |
| AdaBoost | 偏差 | 干净数据、简单基学习器 | 对离群点和噪声敏感 |
| 梯度提升（Gradient Boosting） | 偏差 | 表格数据、竞赛 | 训练慢，不调参容易过拟合 |
| XGBoost / LightGBM | 两者 | 生产环境中的表格机器学习 | 超参数较多 |
| 堆叠（Stacking） | 两者 | 争取最后 1–2% 的准确率提升 | 复杂，元学习器可能过拟合 |
| 投票（Voting） | 方差 | 快速组合多样化模型 | 只有模型具有多样性时才有效 |

### 表格数据的生产技术组合 (la pila de producción para los datos tablales)

对于大多数表格预测问题,按下列顺序尝试:

1. Uso de los valores de**LightGBM 或 XGBoost**
2. 调整 n_estimators、learning_rate、max_depth、min_child_weight
3. Si se necesita volver a buscar la última subida del 0,5%, utilice 35 modelos de diversificación para construir acumulaciones de acumulaciones
4. Todo el tiempo

A pesar de los continuos intentos de investigación, las redes neuronales en los datos de la estructura son casi siempre inferiores a la escala de mejora.

## 交付成果(Envío)

本课产 出  `outputs/prompt-ensemble-selector.md`, entre los cuales los consejos te ayudarán a elegir un método de integración adecuado para un conjunto de datos determinado. Describir tu datos (tamaño, características, tipos, niveles de ruido, equilibrio de clases) y resolver los problemas.`outputs/skill-ensemble-builder.md`¿Qué es eso?

## 练习(Ejercicios)

1.  modificar AdaBoost                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         

2. Para regresar al bosque, se incluye el uso de los mismos rasgos, desde el punto de vista de la implementación de los mismos.`max_features=sqrt(n_features)`訓練 100 樹,并對预测求平均──與單樹相比差降程度──

3. En la actualidad, el número de árboles que se han detenido en el período de transición de la producción de árboles en el período de transición de la producción de árboles en el período de transición de la producción de árboles en el período de transición de la producción de árboles en el período de transición de la producción de árboles en el período de transición de la producción de árboles en el período de transición de la producción de árboles en el período de transición de la producción de árboles en el período de transición de la producción de árboles en el período de transición de la producción de árboles en el período de transición de la producción de árboles en el período de transición de la producción de árboles en el período de transición de la producción de árboles en el período de transición de la producción de árboles en el período de transición de la producción de árboles en el período de transición de la producción de los árboles en la producción de árboles en el período de transición de la producción de los árboles en la producción de árboles en el período de la producción de la producción de los árboles en la producción de árboles en la producción de árboles en el período de la producción de la producción de los que se han crecido de la producción de los árboles en el año de la producción de la producción de los árboles en el año de la producción de la producción de los árboles en el año de la producción de la producción de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los

4. Utiliza tres modelos básicos: el regreso lógico, el regreso de decisiones y el regreso lógico de un módulo de aprendizaje.

5. En el mismo conjunto de datos, usando los parámetros predeterminados para ejecutar XGBoost, ¿comparará la tasa de precisión con la escala de incremento de la realización desde cero?

## 关键术语(Términos clave)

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

## 延伸阅读(Lea más)

- [Schapire 与 Freund：提升方法：基础与算法（Boosting: Foundations and Algorithms）](https://mitpress.mit.edu/9780262526036/)AdaBoost 创始人编写的书: AdaBoost 创始人编写的书
- [Friedman：贪心函数逼近：梯度提升机（Greedy Function Approximation: A Gradient Boosting Machine，2001）](https://doi.org/10.1214/aos/1013203451)El trabajo original de la Universidad de San Francisco
- [Chen 与 Guestrin：XGBoost（2016）](https://arxiv.org/abs/1603.02754):XGBoost 论文
- [Wolpert：堆叠泛化（Stacked Generalization，1992）](https://www.sciencedirect.com/science/article/abs/pii/S0893608005800231): composición de original
- [scikit-learn 集成方法（Ensemble Methods）](https://scikit-learn.org/stable/modules/ensemble.html): práctica referencia
