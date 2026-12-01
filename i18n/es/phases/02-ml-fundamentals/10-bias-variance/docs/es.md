# 偏差与方差的权衡 (Pieces de diferenciación y diferenciación de variación)

> 模型差差来自三种来源:偏差,方差,噪音.

**Type:** Learn
**Language:**Python
**Prerequisites:** 阶段 2 第 01–09 课（机器学习基础、回归、分类、评估）
**Time:** ~75 分钟

## 学习目标 (Objetivos de aprendizaje)

- 推导期望预测 error de descomposición de los parámetros, explicación del efecto del ruido incontrolável
- Según el modelo de error de entrenamiento y prueba, el modelo de diagnóstico es de alto prejuicio o de alto cuadro.
- 解释正则化技术(L1、L2、随机失活、早停) Cómo usar el diferencial de cambio de diferencial de reducción
- Ejecución de la experimentación, la complejidad visiblemente incrementada de los modelos de parámetro 

## 问题(El problema)

¿Has entrenado un modelo, que tiene un error en los datos de prueba... ¿de dónde viene el error?

Cuando el modelo es demasiado simple, por ejemplo, para el uso de datos de curvatura, el regreso lineal, se mantiene errores sobre el modelo real, esto es el desvio. Cuando el modelo es demasiado complejo, por ejemplo, para 15 puntos, se adapta a 20 veces más, se adapta perfectamente a los datos de entrenamiento, pero los nuevos datos dan una previsión de cambios dramáticos, esto es el desvio.

 Cuando la capacidad del modelo está fija, no se puede minimizar simultáneamente  Reducir la diferencia, la diferencia aumentará  Reducir la diferencia, la diferencia aumentará  Entender este peso es la habilidad de diagnóstico más útil en el aprendizaje automático: le dice que debe aumentar o reducir la complejidad del modelo, que debe aumentar los datos o mejorar las características, que debe aumentar o disminuir la normalización 

## 概念(El concepto)

### 偏差:系统性误差 (Bias: Error sistemático)

偏差(Bias) mide el modelo de mediación de la predicción con la diferencia entre el valor real y el valor real.

El alto parámetro significa que el modelo es demasiado duro, no puede captar el modelo real.

```
高偏差（欠拟合）：
  模型总是给出大致相同的错误预测。
  训练误差：高
  测试误差：高
  两者差距：小
```

### 方差: sensibilidad a los datos de entrenamiento

方差(variance) Medir en diferentes grupos de datos durante el entrenamiento, la previsión de cambios en el conjunto de entrenamiento, si los cambios menores del grupo de entrenamiento provocan cambios significativos en el modelo, la diferencia es alta.

El alto diferencial significa que el modelo se adapta al ruido del dato de entrenamiento, y no al señal de nivel inferior.

```
高方差（过拟合）：
  模型完美拟合训练数据，却无法适用于新数据。
  训练误差：低
  测试误差：高
  两者差距：大
```

### La descomposición)

Para cualquier punto$x$, el esperado error de previsión por pérdida cuadrada puede ser dividido en:

```math
\begin{aligned}
& \text{Expected Error} = \text{Bias}^2 + \text{Variance} + \text{Irreducible Noise} \\[6pt]
& \text{where:} \\
& \quad \text{Bias}^2 = (\mathbb{E}[\hat{f}(x)] - f(x))^2 \\
& \quad \text{Variance} = \mathbb{E}[(\hat{f}(x) - \mathbb{E}[\hat{f}(x)])^2] \\
& \quad \text{Noise} = \mathbb{E}[(y - f(x))^2] \quad (\sigma^2)
\end{aligned}
```

- $f(x)$Es una función real
- $\hat{f}(x)$Es un modelo
- $\mathbb{E}[\ldots]$Es un reto para diferentes entrenamientos
- $y$Es decir, la función real es el aumento del ruido.

En los datos de contenido de ruido, ningún modelo puede ser mejor que el$\sigma^2$Tu misión es$\text{bias}^2$Entre la diferencia se encuentra el equilibrio adecuado.

### 模型复杂度与误差 (complejidad del modelo frente a error)

```mermaid
graph LR
    A[简单模型] -->|增加复杂度| B[最佳平衡点]
    B -->|增加复杂度| C[复杂模型]

    style A fill:#f9f,stroke:#333
    style B fill:#9f9,stroke:#333
    style C fill:#f99,stroke:#333
```

经典的 U 形曲线:

| 复杂度 | 偏差 | 方差 | 总误差 |
|-----------|------|----------|-------------|
| 过低 | 高 | 低 | 高，欠拟合 |
| 合适 | 中等 | 中等 | 最低 |
| 过高 | 低 | 高 | 高，过拟合 |

### Usar el control de la variación y la diferencia de la variación (regularización como control de variación de la variación)

Normal (regularidad) tiene intención de aumentar la diferencia para reducir la diferencia, de modo que no puede perseguir el ruido.

- **L2（岭回归，Ridge）：**La propiedad se volverá a reducir a cero, conservando todas las características pero reduciendo su impacto.
- **L1（Lasso）：**Se puede hacer una selección de características.
- **随机失活（Dropout）：**                                                                                                                                                                                                                                                              
- **早停（Early Stopping）：**En modelo totalmente adaptado entrenamiento datos antes de detener el entrenamiento.

La normalización de la intensidad (la frecuencia de la velocidad de la velocidad de la velocidad) es la forma de control directo del modelo.

### 双下降:现代视角 (Doble descenso: La perspectiva moderna)

经典理论认为:越过最佳平衡点后,增加复杂度总会有害──但自2019年以来的研究发现意外现象:如果继续增加模型容量,远超插值值(Interpolación Umbral, es decir, los parámetros ya han sido suficientes para una posición perfecta para el entrenamiento de datos), prueba de errores puede disminuir nuevamente──

```mermaid
graph LR
    A[欠拟合区域] --> B[经典最佳平衡点]
    B --> C[插值阈值]
    C --> D[双下降：误差再次下降]

    style A fill:#fdd,stroke:#333
    style B fill:#dfd,stroke:#333
    style C fill:#fdd,stroke:#333
    style D fill:#dfd,stroke:#333
```

Este fenómeno explica por qué la red neuronal, es decir, la cantidad de parámetros que se superan los de los ejemplos de entrenamiento, todavía puede generalizarse bien.

关于双下降的关键观察:
- En línea, los modelos, los árboles de decisión y las redes neuronales ocurren en todo el mundo.
- 插值区域中,更多数据反而可能有害,即样本维度双下降(Muestra-wise Double Descent)
- 更多训练轮次也可能引发,即轮次维度双下降(Epoca-wise Double Descent)
- Normalmente puede ser un nivel de nivel, pero no puede eliminarlo.

En el caso de los modelos de valores de inserción, la capacidad del modelo es tan buena como para adaptarse a todos los puntos de entrenamiento, que se ve obligada a elegir una solución específica a través de cada punto. La pequeña perturbación de los datos provoca cambios significativos en el tamaño de los datos, la diferencia entre ellos alcanza un valor máximo.

| 区域 | 参数数与样本数 | 行为 |
|--------|----------------------|----------|
| 欠参数化（Underparameterized） | $p \ll n$ | 经典权衡适用 |
| 插值阈值 | $p \sim n$ | 方差达峰，测试误差突增 |
| 过参数化（Overparameterized） | $p \gg n$ | 隐式正则化起作用，测试误差下降 |

En la práctica, cuando se utilizan redes neuronales o grandes árboles, no se detenga en el valor de inserción. O se aprovecha para obtener una normalización evidente de valor por debajo de su valor, o por encima de su valor.

### 诊断模型(Diagnosticando su modelo)

```mermaid
flowchart TD
    A[比较训练误差与测试误差] --> B{差距大？}
    B -->|是| C[高方差：过拟合]
    B -->|否| D{两个误差都高？}
    D -->|是| E[高偏差：欠拟合]
    D -->|否| F[拟合良好]

    C --> G[更多数据 / 正则化 / 更简单模型]
    E --> H[更多特征 / 复杂模型 / 减弱正则化]
    F --> I[部署]
```

| 症状 | 诊断 | 修复 |
|---------|-----------|-----|
| 训练误差高，测试误差高 | 偏差 | 更多特征、复杂模型、减弱正则化 |
| 训练误差低，测试误差高 | 方差 | 更多数据、正则化、更简单模型、随机失活 |
| 训练误差低，测试误差低 | 拟合良好 | 交付 |
| 训练误差下降，测试误差上升 | 正在过拟合 | 早停 |

### 实用策略(Estrategias prácticas)

**问题是偏差时：**
- 添多项式或交互特征 添多项式或交互特征 添多项式或交互特征
- Utiliza modelos más flexibles, como el modelo lineal de árboles integrados
-  Reducir la intensidad de la normalización
- 尚未收时延长训练

**问题是方差时：**
-  obtener más datos de entrenamiento
- Uso de la ayuda propia de la agrupación de bolsas, como el bosque
- 增强正则化, mejorar lambda 增加随机失活
- Características de selección, eliminación de ruido
- Us交叉验证及早发现问题

### 集成方法与方差降低 (Métodos de ensamblaje y reducción de variaciones)

Los métodos de ensamblaje son los instrumentos más prácticos para combatir la diferencia.

**自助聚合（Bootstrap Aggregating，Bagging）**En el entrenamiento de datos, en diferentes muestras de autoayuda, se entrenan varios modelos, se reanudan las previsiones de media.

La razón matemática es:$N$个方差均为 $\sigma^2$de la previsión independiente de la media, la media del valor de la diferencia de la$\sigma^2 / N$ Los modelos no son realmente independientes, ya que se ven en datos similares, por lo que la reducción no alcanza a la situación independiente $1/N$水平, pero todavía es notable.

**提升（Boosting）**通过顺序构建模型降低偏差, cada nuevo modelo se enfoca en el error de la integración actual. 梯度提升 (gradiente aumento) y AdaBoost son ejemplos principales.

| 方法 | 主要效果 | 偏差变化 | 方差变化 |
|--------|---------------|-------------|-----------------|
| 自助聚合（Bagging） | 降低方差 | 不变 | 降低 |
| 提升（Boosting） | 降低偏差 | 降低 | 可能增加 |
| 堆叠（Stacking） | 二者都降低 | 取决于元学习器 | 取决于基模型 |
| 随机失活（Dropout） | 隐式自助聚合 | 略增 | 降低 |

**实用规则：**基模型差高时,如深树、高次多项式,使用自助聚合;基模型差高时,如浅树、简单线性模型,使用提升──

### 学习曲线(Curvas de aprendizaje)

El aprendizaje de curvas de dibujo de entrenamiento, la verificación de errores con cambios en el conjunto de entrenamientos, es el instrumento de diagnóstico más práctico.

```mermaid
flowchart TD
    subgraph HB["高偏差学习曲线"]
        direction LR
        HB1["N 小：两个误差都高"]
        HB2["N 大：两个误差都收敛到高值"]
        HB1 --> HB2
    end

    subgraph HV["高方差学习曲线"]
        direction LR
        HV1["N 小：训练低、测试高，差距大"]
        HV2["N 大：差距缩小，但缓慢"]
        HV1 --> HV2
    end

    subgraph GF["良好拟合学习曲线"]
        direction LR
        GF1["N 小：有一定差距"]
        GF2["N 大：两个误差都收敛到低值"]
        GF1 --> GF2
    end
```

¿Cómo se puede leer?

| 场景 | 训练误差 | 验证误差 | 差距 | 含义 | 行动 |
|----------|---------------|-----------------|-----|---------------|------------|
| 高偏差 | 高 | 高 | 小 | 模型无法捕捉模式 | 更多特征、复杂模型、减弱正则化 |
| 高方差 | 低 | 高 | 大 | 模型记住训练数据 | 更多数据、正则化、更简单模型 |
| 拟合良好 | 中等 | 中等 | 小 | 泛化良好 | 交付 |
| 高方差，正在改善 | 低 | 随数据增加而降低 | 缩小 | 数据能解决的方差问题 | 收集更多数据 |
| 高偏差，曲线平坦 | 高 | 高且平坦 | 小且不变 | 更多数据无助 | 改变模型架构 |

Cleves es: las dos curvas ya están en plataforma  La diferencia es pequeña pero los errores son altos, más datos no son necesarios, se necesita un mejor modelo Si la diferencia es grande y todavía se reduce, más datos sirven

### 如何生成学习曲线(Cómo generar curvas de aprendizaje)

Hay dos métodos:

**方法 1：固定模型，改变训练集大小。**保持模型和超参数不变, entrenar en el conjunto de entrenamientos cada vez más grandes, medir los errores de entrenamiento y prueba de cada tamaño.

**方法 2：固定数据，改变模型复杂度。**保持数据不变,遍历复杂度参数,如多项式次数、树深、层数,测量各复杂度下训练和验证差差──这是验证曲线(Validation Curve), directamente mostrar el parámetro 方差权衡──

两种方法互补―― la primera te dice si más datos son útiles, la segunda te dice si cambiar el modelo es útil― decidir el siguiente paso antes de que se haga, se debe ejecutar una y otra vez―

```mermaid
flowchart TD
    A[模型表现不佳] --> B[生成学习曲线]
    B --> C{训练与验证的差距？}
    C -->|差距大，验证误差仍下降| D[更多数据有帮助]
    C -->|差距小，两者都高| E[更多数据无助]
    C -->|差距大，验证曲线平坦| F[正则化或简化]
    E --> G[生成验证曲线]
    G --> H[尝试更复杂模型]
```

```figure
bias-variance
```

## 动手实现(Construirlo)

`code/bias_variance.py`运行完整的偏差方差分解实验──下面逐步说明方法──

### 第 1 步: de una función conocida generar datos sintéticos (Generar datos sintéticos de una función conocida)

Uso `f(x) = sin(1.5x) + 0.5x`Más alto ruido. Después de la función real conocida, se puede calcular con precisión la diferencia y la diferencia.

```python
def true_function(x):
    return np.sin(1.5 * x) + 0.5 * x

def generate_data(n_samples=30, noise_std=0.5, x_range=(-3, 3), seed=None):
    rng = np.random.RandomState(seed)
    x = rng.uniform(x_range[0], x_range[1], n_samples)
    y = true_function(x) + rng.normal(0, noise_std, n_samples)
    return x, y
```

### Sección 2: Autogestión y combinación de múltiples elementos (Botstrap Sampling and Polynomial Fitting)

Para cada número de pruebas, extraer muchos conjuntos de entrenamiento de autoayuda, adaptarse a las pruebas, y registrar las predicciones en la red de pruebas fijas, para obtener la distribución de las predicciones de cada prueba.

```python
def fit_polynomial(x_train, y_train, degree, lam=0.0):
    X = np.column_stack([x_train ** d for d in range(degree + 1)])
    if lam > 0:
        penalty = lam * np.eye(X.shape[1])
        penalty[0, 0] = 0
        w = np.linalg.solve(X.T @ X + penalty, X.T @ y_train)
    else:
        w = np.linalg.lstsq(X, y_train, rcond=None)[0]
    return w
```

Se pueden encontrar 200 muestras de autoayuda diferentes. Cada muestra proviene de la misma distribución de nivel inferior, pero contiene puntos diferentes.

### 第 3 步: calcular偏差平方与方差分解 (Computar el Bias^2, la Descomposición de la Varianza)

Cada test tiene 200 grupos de predicción, que se pueden calcular directamente según la definición:

```python
mean_pred = predictions.mean(axis=0)
bias_sq = np.mean((mean_pred - y_true) ** 2)
variance = np.mean(predictions.var(axis=0))
total_error = np.mean(np.mean((predictions - y_true) ** 2, axis=1))
```

- `mean_pred`Es de la estimación de la autoayuda.$\mathbb{E}[\hat{f}(x)]$
- `bias_sq`Es el cuadrado de la diferencia entre el promedio de pronóstico y el valor real
- `variance`Es el valor medio de la medida de dispersión
- `total_error`应近似等于 $\text{bias}^2 + \text{variance} + \text{noise}$

### 第 4 步:学习曲线 (Curvas de aprendizaje)

El aprendizaje de la curva fija de la complejidad del modelo, la extensión del conjunto de entrenamientos, la demostración de los modelos bajo limitación de datos o bajo limitación de capacidad.

```python
def demo_learning_curves():
    sizes = [10, 15, 20, 30, 50, 75, 100, 150, 200, 300]
    degree = 5

    for n in sizes:
        train_errors = []
        test_errors = []
        for seed in range(50):
            x_train, y_train = generate_data(n_samples=n, seed=seed * 100)
            w = fit_polynomial(x_train, y_train, degree)
            train_pred = predict_polynomial(x_train, w)
            train_mse = np.mean((train_pred - y_train) ** 2)
            test_pred = predict_polynomial(x_test, w)
            test_mse = np.mean((test_pred - y_test) ** 2)
            train_errors.append(train_mse)
            test_errors.append(test_mse)
        # Average over runs gives the learning curve point
```

Para el modelo de alto cuadro, por ejemplo, en la pequeña data, se puede ver:
-  Error de entrenamiento inicialmente bajo, con el aumento de datos  dificultad de memoria aumenta y aumenta
- 测试差起初高, con el modelo obtener más señales y bajar
- Los datos aumentan y la diferencia se reduce

对于高偏差模型 (), dos tipos de diferencias rápidamente reciben el mismo valor alto, más datos sin ayuda.

### Sección 5: Recurso de regularización

代码 también contiene `demo_regularization_sweep()`, fijación usando alta次多项式 (高次多项式) (~15 次),将 Ridge 正则化强度从0.001 遍历到100── esto muestra el parámetro de la diferencia de peso desde otro ángulo: cambiar la fuerza de la fuerza, en lugar de la complejidad del modelo──

```python
def demo_regularization_sweep():
    alphas = [0.001, 0.005, 0.01, 0.05, 0.1, 0.5, 1.0, 5.0, 10.0, 50.0, 100.0]
    for alpha in alphas:
        results = bias_variance_decomposition([15], lam=alpha)
        r = results[15]
        print(f"alpha={alpha:.3f}  bias={r['bias_sq']:.4f}  var={r['variance']:.4f}")
```

Alfa 小時,15 次多項式 casi no está restringido. El modelo persegue el ruido de cada uno de sus ejemplos, el tamaño de la diferencia es dominante.

El número de veces de variación multi-iones es el mismo de la curva U, pero el control cambia de separación a continuidad. En la práctica, el control de peso se utiliza como prioridad, ya que no necesita cambiar el conjunto de características, para poder realizar ajustes de dimensión.

## 实际应用(Use It)

sklearn  proporcionar `learning_curve`Y `validation_curve`, sin necesidad de elaborar un ciclo de muestra de autoayuda, puede realizarse automáticamente estos diagnósticos.

### 验证曲线:遍历模型复杂度(Curva de validación: Complejidad del modelo de barrido)

```python
from sklearn.model_selection import validation_curve
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import PolynomialFeatures
from sklearn.linear_model import Ridge

degrees = list(range(1, 16))
train_scores_all = []
val_scores_all = []

for d in degrees:
    pipe = make_pipeline(PolynomialFeatures(d), Ridge(alpha=0.01))
    train_scores, val_scores = validation_curve(
        pipe, X, y, param_name="polynomialfeatures__degree",
        param_range=[d], cv=5, scoring="neg_mean_squared_error"
    )
    train_scores_all.append(-train_scores.mean())
    val_scores_all.append(-val_scores.mean())
```

Esto da directamente la diferencia en la línea de balance de la diferencia.

### 学习曲线:遍历训练集大小(Curva de aprendizaje: Tamaño del conjunto de entrenamiento)

```python
from sklearn.model_selection import learning_curve

pipe = make_pipeline(PolynomialFeatures(5), Ridge(alpha=0.01))
train_sizes, train_scores, val_scores = learning_curve(
    pipe, X, y, train_sizes=np.linspace(0.1, 1.0, 10),
    cv=5, scoring="neg_mean_squared_error"
)
train_mse = -train_scores.mean(axis=1)
val_mse = -val_scores.mean(axis=1)
```

 dibujo `train_mse`¿Qué es esto?`val_mse` con `train_sizes`                                                                                                                                                                                                                                                              

### 结合正则化遍历的交叉验证(Cruzavalidación con regularización)

```python
from sklearn.model_selection import cross_val_score

alphas = [0.001, 0.01, 0.1, 1.0, 10.0, 100.0]
for alpha in alphas:
    pipe = make_pipeline(PolynomialFeatures(10), Ridge(alpha=alpha))
    scores = cross_val_score(pipe, X, y, cv=5, scoring="neg_mean_squared_error")
    print(f"alpha={alpha:>7.3f}  MSE={-scores.mean():.4f} +/- {scores.std():.4f}")
```

Esta es la complejidad del modelo fijo, la intensidad de la normalización. Verás el mismo parámetro de parámetro de parámetro: alfa 低 significa parámetro de alto, alfa 高 significa parámetro de alto.

### 综合应用:完整诊断工作流(Ponerlo todo juntos: un flujo de trabajo diagnóstico completo)

实践中,按顺序运行这些诊断:

1. 訓練模型,计算訓練誤差和测试誤差──
2. 两者都高: existe un problema de diferencia, salta hasta el cuarto paso.
3. 训练低、测试高: existen diferencias de diferencia.
4. 穿越主要复杂度参数生成验证曲线, encontrar el mejor equilibrio
5. En este punto de generación de curvas de aprendizaje. Si la diferencia sigue siendo grande, se necesita más datos o regularización.
6. Uso `cross_val_score`尝试不同 alpha 的 Ridge/Lasso,选择交叉验证误差最低的 alpha──

Para la mayoría de los conjuntos de datos, esto requiere 10 a 15 minutos de cálculo, pero puede ser invertido en algunas horas de adivinación.

## 交付成果(Envío)

本课产 出:`outputs/prompt-model-diagnostics.md`

## 练习(Ejercicios)

1. ¿ Qué ?`noise_std=0`¿Cómo se va a cambiar la mejor complejidad?

2. ¿Qué efecto tendrá el entrenamiento de 30 a 300? ¿Se ha movido el número de veces de mejor número?

3. En el experimento, se incluye L2 正则化 (→ regreso) ∼ fijo高次多项式 (→ 15 veces), se va a desenrar desde 0 遍历 hasta 100, dibujar $\text{bias}^2$和 variación 随着 lambda 变化的曲线──

4. Cambiar la función real de varios elementos a `sin(x)`¿Cómo se puede cambiar la diferencia? ¿Existe todavía un número claro de veces?

5. Implementar un simple envasador de aglutinantes de autoayuda: entrenar 10 modelos y hacer una previsión media en un ejemplar de autoayuda, mostrando cómo reducir la diferencia de parámetro y no aumentar la diferencia en gran medida.

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 偏差（Bias） | “模型太简单” | 错误假设产生的系统性误差，即模型平均预测与真值之差。 |
| 方差（Variance） | “模型过拟合” | 对训练数据敏感而产生的误差，即不同训练集之间预测的变化程度。 |
| 不可约误差（Irreducible Error） | “数据中的噪声” | 真实数据生成过程的随机性所带来的误差，任何模型都无法消除。 |
| 欠拟合（Underfitting） | “学得不够” | 模型偏差高，甚至在训练数据上也错过真实模式。 |
| 过拟合（Overfitting） | “记住数据” | 模型方差高，拟合训练数据中不能泛化的噪声。 |
| 正则化（Regularization） | “约束模型” | 加入惩罚降低模型复杂度，用增加偏差换取降低方差。 |
| 双下降（Double Descent） | “更多参数可能有用” | 模型容量远超插值阈值后，测试误差再次下降。 |
| 模型复杂度（Model Complexity） | “模型有多灵活” | 模型拟合任意模式的容量，由架构、特征或正则化控制。 |

## 延伸阅读(Lea más)

- [Hastie、Tibshirani、Friedman：统计学习基础（Elements of Statistical Learning）第 7 章](https://hastie.su.domains/ElemStatLearn/): Diferencias entre las partes
- [Belkin 等：调和现代机器学习实践与偏差–方差权衡（Reconciling modern machine learning practice and the bias-variance trade-off，2019）](https://arxiv.org/abs/1812.11118):双下降论文: el que es el que es el que es el que es el que es el que es el que es el que es el que es el que es el que es el que es el que es el que es el que es el que es el que es el que es el que es el que es el que es el que es el que es el que es el que es el que es el que es el que es el que es el que es
- [Nakkiran 等：深度双下降（Deep Double Descent，2019）](https://arxiv.org/abs/1912.02292): redondeo y muestreo de la dimensión doble descendencia
- [Scott Fortmann-Roe：理解偏差–方差权衡（Understanding the Bias-Variance Tradeoff）](http://scott.fortmann-roe.com/docs/BiasVariance.html): claridad de visibilidad explicación
