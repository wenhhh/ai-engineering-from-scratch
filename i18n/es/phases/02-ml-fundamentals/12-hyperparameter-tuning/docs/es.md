# 超参数调优(Hyperparameter Tuning)

> Los superparámetros son los que se usan para empezar a entrenar.

**Type:** Build
**Language:**Python
**Prerequisites:** 第 2 阶段，第 11 课：集成方法（Ensemble Methods）
**Time:** 约 90 分钟

## 学习目标 (Objetivos de aprendizaje)

- Desde la búsqueda de la red de la creación de la red de búsqueda de la red de búsqueda de la red de búsqueda de la red de búsqueda de la red de búsqueda de la red de búsqueda de la red de búsqueda de la red de búsqueda de la red de búsqueda de la red de búsqueda de la red de búsqueda de la red de búsqueda de la red de búsqueda de la red de búsqueda de la red de búsqueda de la red de búsqueda de la red de búsqueda de la red de búsqueda de la red de búsqueda de búsqueda de la red de búsqueda de búsqueda de la red de búsqueda de búsqueda de búsqueda de la red de búsqueda de búsqueda de búsqueda de búsqueda de búsqueda de búsqueda de búsqueda de búsqueda de búsqueda de búsqueda de búsqueda de búsqueda de búsqueda de búsqueda de búsqueda de búsqueda de búsqueda de búsqueda de búsqueda de búsqueda de búsqueda de búsqueda de búsqueda de búsqueda de búsqueda de búsqueda de búsqueda de búsqueda de búsqueda de búsqueda de búsqueda de búsqueda de búsqueda de búsqueda de búsqueda de búsqueda de búsqueda de búsqueda de búsqueda de búsqueda de búsqueda de búsqueda de búsqueda de búsqueda de búsqueda de búsqueda de búsqueda de búsqueda de búsqueda de búsqueda de búsqueda de búsqueda de búsqueda de búsqueda de búsqueda de búsqueda de búsqueda de búsqueda de búsqueda de búsqueda de búsqueda de búsqueda de búsqueda de búsqueda de búsqueda de búsqueda de búsqueda de búsqueda de búsqueda de búsqueda de búsqueda de búsqueda de búsqueda de búsqueda de búsqueda de búsqueda de búsqueda de búsqueda de búsqueda de búsqueda de búsqueda de búsqueda de búsqueda de
-  Explicación Cuando la dimensión efectiva de los superparámetros es menor, búsqueda de tiempo por qué es mejor que la búsqueda de red
- Utiliza ejemplar modelo (en inglés) y la función de adquisición (en inglés)
- Design superparámetro de la regulación de estrategia, mediante la correcta intersección de pruebas evitar que el conjunto de pruebas se adapta demasiado

## 问题(El problema)

El modelo de elevación de la escala contiene la tasa de aprendizaje, el número de árboles, la mayor profundidad, el número de muestras mínimas de cada punto de la hoja, la proporción de muestras y la proporción de muestras de la fila, hay seis superparámetros.$5^6 = 15{,}625$种组合── Cada entrenamiento dura 10 segundos, todo el intento necesita 43 horas de tiempo de cálculo──

La búsqueda en red es el método más intuitivo, pero también el peor después de la expansión de la escala. A medida que la búsqueda con menos cálculos obtiene mejores resultados, la optimización de Bayes se mejora aún más a través del aprendizaje de los resultados de evaluación pasados.

## 核心概念 (El concepto)

### 参数与超参数(Parámetros frente a hiperparámetros)

参数(parámetros) se obtienen en el entrenamiento, por ejemplo, el peso, la posición y la división valor──超参数(Hyperparámetros) se fijan en el entrenamiento para comenzar, controlan el aprendizaje para realizar──

| 超参数 | 控制什么 | 典型范围 |
|---------------|-----------------|---------------|
| 学习率（Learning Rate） | 每次更新的步长 | 0.001 到 1.0 |
| 树的数量 / 训练轮数（Epochs） | 训练多久 | 10 到 10,000 |
| 最大深度（Max Depth） | 模型复杂度 | 1 到 30 |
| 正则化（Regularization，$\lambda$） | 防止过拟合 | 0.0001 到 100 |
| 批大小（Batch Size） | 梯度估计噪声 | 16 到 512 |
| 丢弃率（Dropout Rate） | 丢弃的神经元比例 | 0.0 到 0.5 |

### 网格搜索(Buscar en la red)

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

网格搜索 tiene una deficiencia fundamental: si un superparámetro es importante, el otro no es importante, la mayoría de las evaluaciones se pierden.

### 随机搜索(Búsqueda aleatoria)

随便搜索从分布中采采样超参数,而不是使用网格――En el mismo presupuesto de 9 veces de evaluación, cada superparámetro puede obtener 9 valores diferentes―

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

- Los superparámetros suelen tener una dimensión efectiva más baja. Para un determinado problema, solo 1  2  de los superparámetros suelen ser realmente importantes.
- 网格搜索在不重要维度上浪费评估──
- En el mismo presupuesto, la búsqueda puede cubrir más intensamente las dimensiones importantes.
-  En 60 pruebas de probabilidad, el 95% de probabilidades de encontrar puntos con un valor óptimo de entre el 5% y el 5% se supone que existen en el espacio de búsqueda.

### 贝叶斯优化(Optimización bayesiana)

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

Dos componentes clave:

**代理模型（Surrogate Model）：**评估低成本模型, normalmente高斯过程 (Proceso de Gauss), se utiliza para evaluar una función de objetivo cara. Puede proporcionar cualquier punto de estimación de pronóstico e incertidumbre en el espacio de búsqueda.

**采集函数（Acquisition Function）：**平衡利用(Exploitation,在已知好点附近搜索) 和探索(Exploración,在高不确定性区域搜索), decide the next time evaluation position──常见选择包括:

- **期望改进（Expected Improvement，EI）：**¿Qué mejoras se pueden lograr en este punto en comparación con los resultados actuales?
- **置信上界（Upper Confidence Bound，UCB）：**预测加上某倍数不确定性──较高的UCB表示该点有希望,或尚未充分探索──
- **改进概率（Probability of Improvement，PI）：**¿Cuál es la probabilidad de que este punto supere el resultado óptimo actual?

La optimización de Bayes normalmente sólo requiere de búsquedas de evaluación de 1/2 a 1/5 de forma que se pueda encontrar un superparámetro mejor.

### 早停 (Permanizar temprano)

No es necesario completar todos los entrenamientos. Si una configuración tiene un rendimiento obvio en 10 radas, deja de hacerlo y sigue intentando otra configuración.

策略 incluyen:
- **基于耐心值（Patience-Based）：**验证损失连续 N 轮未改善就停止
- **中位数剪枝（Median Pruning）：** El resultado medio de un experimento es diferente al resultado terminado cuando el experimento se detiene en el mismo paso.
- **Hyperband：**Dado que muchas asignaciones se asignan presupuestos pequeños, incrementar gradualmente el presupuesto de la mejor asignación

La hipervínculo especialmente eficaz. Permite a 81 tipos de configuración de cada entrenamiento 1 rúa, conservar la mejor tercera parte, darles 3 rutas de presupuesto, volver a conservar la mejor tercera parte, según este tipo de recomendaciones.

### 学习率调度器 (programadores de tasas de aprendizaje)

El índice de aprendizaje es casi siempre el superparámetro más importante.

| 调度器 | 公式 | 适用场景 |
|-----------|---------|-------------|
| 阶梯衰减（Step Decay） | 每 N 轮乘以 0.1 | 经典卷积神经网络（CNN）训练 |
| 余弦退火（Cosine Annealing） | $\text{lr} \cdot 0.5 \cdot (1 + \cos(\pi t / T))$ | 现代默认方案 |
| 预热加衰减（Warmup + Decay） | 线性增大后进行余弦衰减 | Transformer |
| 单周期（One-Cycle） | 在一个周期内先增大后减小 | 快速收敛 |
| 平台期降率（Reduce on Plateau） | 指标停滞时按系数降低 | 稳妥的默认方案 |

### 超参数重要性 (Importancia de los hiperparámetros)

No todos los superparámetros son igualmente importantes. Los estudios sobre el aumento de la magnitud y el aumento de la magnitud de los fenómenos de los bosques de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de los árboles de la tierra.

**高重要性：**
- El precio de aprendizaje (始终首先调整)
- 估计器数量 / 训练轮数(使用早停代替调参) 预计器数量 / 训练轮数 (se puede utilizar en el momento de la evaluación)
- La fuerza de la normalización

**中等重要性：**
- Número máximo de profundidad / nivel
- Cada uno de los números mínimos de muestras / 权重衰减 (Peso disminución)
- Porcentaje de

**低重要性：**
- La mayor parte de los ejemplos de la naturaleza se encuentran en el bosque.
- 具体激活函数的选择
- 批大小(在合理范围内)

Primero se modifican los elementos importantes, el resto se mantiene en el valor de la memoria.

### 实践策略 (Estrategia práctica)

```mermaid
flowchart TD
    A[从默认值开始] --> B[粗粒度随机搜索：20–50 次试验]
    B --> C[识别重要超参数]
    C --> D[精细随机或贝叶斯搜索：在缩小的空间内试验 50–100 次]
    D --> E[采用最佳超参数的最终模型]
    E --> F[在完整训练数据上重新训练]
```

具体流程:

1. **从库的默认值开始。**Se seleccionan por practicantes experimentados, que normalmente han cumplido el 80% de sus objetivos.
2. **粗粒度随机搜索。**Uso largo, prueba 2050 veces.
3. **分析结果。**¿Qué superparámetros están relacionados con el rendimiento?
4. **精细搜索。**En el espacio posterior reducido para realizar la optimización de la base o la búsqueda al azar específica, experimentación 50100 veces.
5. Usando los mejores superparámetros encontrados,**在全部训练数据上重新训练**¿Qué es eso?

### 整合交叉验证(Integración de validación cruzada)

En la única prueba de clasificación de los superparámetros existe el riesgo de que los mejores superparámetros puedan ser utilizados para esta prueba de validación (Nested Cross-Validation) a través de dos ciclos:

- **外层循环**(evaluación): los datos se dividirán en la parte de la formación y la parte de la prueba, el informe no tiene rendimiento parcial.
- **内层循环**(调参):将训练加验证部分进一步划分为训练与验证,寻找最佳超参数──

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

Cada nivel externo se divide independientemente en la búsqueda de su propio mejor superparámetro.

Uso de la máquina:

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

Así, el costo es alto: 5 个外层折 x 5 个内层折 x 27 网格点 = 675 个模型适合, pero puede obtener una estimación de rendimiento confiable.

### 实践建议 (consejos prácticos)

**从学习率开始。**Para el método basado en la escala, siempre es el superparámetro más importante. La mala tasa de aprendizaje deja que otros factores pierdan sentido.

**学习率和正则化使用对数均匀分布（Log-Uniform Distributions）。**La diferencia entre 0.001 y 0.01 y entre 0.1 y 1.0 es igualmente importante.

**使用早停代替调整 n_estimators。**Para la elevación y la red neuronal, se establecerán n_estimatores o números de ciclos de entrenamiento más grandes, por lo que se puede decidir temprano cuándo parar.

**预算分配。**El 60% del presupuesto de ajuste se utiliza para los dos superparámetros más importantes, el 40% restante se utiliza para otros parámetros.

**尺度很重要。**No busque en la medida de la cantidad de grandes cantidades de datos (en inglés, "search" en inglés) (en inglés, "search" en inglés) (en inglés, "search" en inglés, "search" en inglés, "search" en inglés, "search" en inglés, "search" en inglés, "search" en inglés, "search" en inglés, "search" en inglés, "search" en inglés, "search" en inglés, "search" en inglés, "search" en inglés, "search" en inglés, "search" en inglés, "search" en inglés, "search" en inglés, "search" en inglés, "search" en inglés, "search" en inglés, "search" en inglés, "search" en inglés, "search" en inglés, "search" en inglés, "search" en inglés, "search" en inglés, "search" en inglés, "search" en inglés, "search" en inglés, "search" en inglés, "search" en inglés, "search" en inglés, "search" en inglés, "en inglés, "en inglés, "en inglés, "en inglés, "en inglés, "en inglés, "en inglés, en inglés, en inglés, en inglés, en inglés, en inglés, en inglés, en inglés, en inglés, en inglés, en inglés, en inglés, en inglés, en inglés, en inglés, en inglés, en inglés, en inglés, en inglés, en inglés, en inglés, en inglés, en inglés, en inglés, en inglés, en inglés, en inglés, en inglés, en inglés, en inglés, en inglés, en inglés, en inglés, en inglés, en inglés, en inglés, en inglés, en inglés).

| 模型类型 | 最重要的超参数 | 推荐搜索方法 | 预算 |
|-----------|--------------------|--------------------|--------|
| 随机森林（Random Forest） | n_estimators, max_depth, min_samples_leaf | 随机搜索，50 次试验 | 低（训练快） |
| 梯度提升（Gradient Boosting） | learning_rate, n_estimators, max_depth | 贝叶斯优化，100 次试验加早停 | 中等 |
| 神经网络（Neural Network） | learning_rate, weight_decay, batch_size | 贝叶斯或随机搜索，100 次以上 | 高（训练慢） |
| 支持向量机（SVM） | C, gamma（径向基函数核，RBF Kernel） | 对数尺度网格搜索，25–50 次 | 低（2 个参数） |
| Lasso / 岭回归（Ridge） | alpha | 对数尺度一维搜索，20 次 | 很低 |
| XGBoost | learning_rate, max_depth, subsample, colsample | 贝叶斯优化，100–200 次试验加早停 | 中等 |

**不确定时：**Usar búsqueda al azar, el número de pruebas es al menos 2 veces superior al número de superparámetros, por ejemplo, 6 superparámetros al menos al azar 12 veces.

```figure
k-fold-cv
```

## 动手实现(Construirlo)

### 第 1 步: desde零实现网格搜索(Reacción de red desde cero)

`code/tuning.py`El código medio ha logrado la búsqueda de red desde cero, así como la búsqueda automática y un simple optimizador de Bayes.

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

### Sección 2: Desde el cero realizar búsquedas aleatorias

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

### Paso 3: simplificación (Beije)

El pensamiento central es: para el proceso de superparámetro de observación, los datos obtenidos para el proceso de alta capacidad, reincorporando la función de captación para determinar el siguiente paso de búsqueda de la posición.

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

高斯过程(GP) Modelo de agente en cada candidato proporciona dos información: predicción de puntajes(mu) y incertidumbre(var) ─espero mejorar el equilibrio entre ambos, prefiero predicción de puntajes altos o de incertidumbre alta de puntos─principales mayoría de puntos de incertidumbre alta, optimizador por lo tanto se explora; posterior período se centra en la región más esperada─

### Se trata de un método de comparación de todos los métodos.

En el mismo objetivo de composición se ejecutan tres métodos y se comparan. Aquí se utiliza un empaquetador simplificado, directamente en función del objetivo, se utiliza un optimizador, no se entrena el modelo, por lo que la API es diferente de la implementación basada en el modelo anterior:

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

En el mismo presupuesto, la optimización de Bayes suele encontrar el mejor resultado más rápido, ya que no evalúa el desperdicio regional de diferencias evidentes.

## 实际应用(Use It)

### Optuna 实践(Optuna en la práctica)

                                                                                                                                                                                                                                                              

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

Optuna's funciones clave:
- `suggest_float(..., log=True)`Se utiliza para adaptarse a los parámetros de búsqueda en la escala numerical, como la tasa de aprendizaje y la normalización
- `suggest_int`Usar para los parámetros enteros
- `suggest_categorical`Usado para separar
- Introducción MedianPruner,提前停止表现差的试验
- `study.trials_dataframe()`Usado para analizar

### Uso de Optuna 剪枝(Optuna con poda)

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

Si el valor medio de un ensayo es inferior a todos los medios de los ensayos completados en el mismo paso,`MedianPruner`Sólo quiero parar.`trial.report()`报告中间指标, volver a utilizar `trial.should_prune()`检查是否应该停止试验──`n_startup_trials=10` asegurarse de que al menos hay 10 veces que el ensayo completo termina y sólo comienza a cortar ramas. Esto generalmente puede ahorrarse el 4060% del total de cálculo.

### sklearn 内置调优器(sklearn de los Tuners incorporados)

Para experimentar rápido, aprender y ofrecer.`GridSearchCV`¿Qué es esto?`RandomizedSearchCV`Y `HalvingRandomSearchCV`¿Qué es esto ?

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

Taxa de aprendizaje y normalización del uso de la tecnología `loguniform`,整数超参数使用 `randint`¿Qué es eso?`n_jobs=-1`标志会在所有CPU 核心上并行运行──

### 超参数调优的常见错误(Erroros comunes en el ajuste de hiperparámetros)

**预处理造成数据泄漏。**Si en el proceso de verificación previo se utiliza un conjunto completo de datos adaptado a un acrecentador, la información de la verificación se va a filtrar en el entrenamiento.`Pipeline`, asegúrese de que sólo se adapte en el entrenamiento.

**对验证集过拟合。** realizar miles de pruebas es en realidad equivalente a entrenar en un conjunto de pruebas                                                                                                                                                                                                                                                       

**搜索范围太窄。**Si el mejor valor cae en el límite del espacio de búsqueda, indique que la búsqueda no es suficientemente amplia, el mejor valor puede estar fuera del alcance.

**忽略交互效应。**En la actualidad, la tasa de aprendizaje y el número de estimadores están en fuerte interacción.

**迭代模型不使用早停。**Para la escalación y la red neuronal, los n_estimatores o el número de ciclos de entrenamiento se establecen para un mayor valor, reutilizarse temprano. Esto es estrictamente superior a considerar el número de veces como un superparámetro para ajustar.

## 练习(Ejercicios)

1. En el mismo presupuesto total, por ejemplo, 50 evaluaciones, búsquedas en red y búsquedas al azar, comparación de los mejores resultados encontrados por cada uno. ¿Cuál es la frecuencia de las búsquedas al azar?

2. Desde cero se realiza la hipervíntese. Desde 81 tipos de configuración, cada tipo de configuración se inicia con 1 rúa, cada rúa se conserva el 1/3 de mejor, y aumenta su presupuesto hasta tres veces.

3. ¿Es útil aumentar el nivel de la clase 11 en comparación con el nivel de aprendizaje fijo?

4. Usar Optuna en el verdadero conjunto de datos para ajustar el Clasificador de ForestajeRandom, por ejemplo, el conjunto de datos sobre cáncer de mama de los niños.`optuna.visualization.plot_param_importances(study)`¿Vea cuáles son los superparámetros más importantes? ¿Está en consonancia con la orden de importancia de esta clase?

5.  realizar una función simple de captación ((expectativa de mejora), mostrar exploración y utilización, dibujar el valor promedio e incertidumbre del modelo de agente y mostrar la posición de evaluación de la EI  selección en la próxima ocasión.

## 关键术语(Términos clave)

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

## 延伸阅读(Lea más)

- [Bergstra 与 Bengio：超参数优化的随机搜索（Random Search for Hyper-Parameter Optimization，2012）](https://jmlr.org/papers/v13/bergstra12a.html)Prueba de que las búsquedas en Internet han ganado
- [Snoek 等：机器学习算法的实用贝叶斯优化（Practical Bayesian Optimization of Machine Learning Algorithms，2012）](https://arxiv.org/abs/1206.2944)El desarrollo de la tecnología de la información en la industria del transporte
- [Li 等：Hyperband：一种新型多臂老虎机方法（Hyperband: A Novel Bandit-Based Approach，2018）](https://jmlr.org/papers/v18/16-558.html): Hiperbanda 论文
- [Optuna：下一代超参数优化框架（A Next-generation Hyperparameter Optimization Framework）](https://arxiv.org/abs/1907.10902)Optuna 论文:
- [Probst 等：可调性：超参数的重要性（Tunability: Importance of Hyperparameters，2019）](https://jmlr.org/papers/v20/18-444.html)¿Qué superparámetros son importantes?
