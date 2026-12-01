# 时间序列基础 (Fundamentos de la serie del tiempo)

> El comportamiento del pasado puede predecir los resultados futuros, previo examen de la estabilidad

**Type:** Build
**Language:**Python
**Prerequisites:** 第 2 阶段，第 01–09 课
**Time:** 约 90 分钟

## 学习目标 (Objetivos de aprendizaje)

- Se puede dividir en tendencias, estaciones y diferenciaciones, y se puede examinar la estabilidad.
- 实现滞后特征 (Lágos de tiempo) y rolling统计量 (Rolling Statistics),将时间序列转换为监督学习问题
- 构建前向验证(Walk-Forward Validation) marco, para prevenir futuras fugas de datos entrenamiento
- Explicar por qué no se aplica a la secuencia de tiempo, y mostrar la diferencia de rendimiento entre la formación y la distribución de tiempo exacto

## 问题(El problema)

Tienes datos de acuerdo con el tiempo: ventas diarias, temperatura por hora, CPU por minuto, precio de las acciones por semana, ¿quieres predecir el próximo valor, la próxima semana, la próxima trimestre?

Usted saca el estándar de aprendizaje de máquina herramienta:随机划分训练和测试集、交叉验证、输入特征矩阵、输出预测── cada paso está equivocado──

 La secuencia de tiempo rompe la hipótesis de que el aprendizaje de máquinas estándar depende de la muestra.  La temperatura de hoy depende de ayer;  las características de la secuencia de tiempo parecen ser ineficaces en la producción, ya que dependen de un modelo cambiante con el tiempo.

随机交叉验证准确率为 95%, en el tiempo correcto, la diferencia es de sólo 55%.

Este curso presenta conocimientos básicos: qué es diferente de los datos del tiempo, cómo evaluar honestamente el modelo y cómo convertir la secuencia de tiempo en características usables para el modelo estándar de aprendizaje automático.

## 核心概念 (El concepto)

### 时间序列有何不同 (¿Qué hace que la serie de tiempo sea diferente)

标准机器学习假设独立同分布: cada muestra es independiente de la otra muestra, de la misma distribución extraída.

- **不独立。**El precio de las acciones de hoy depende de ayer, las ventas de esta semana están relacionadas con la semana anterior.
- **不同分布。**Distribución con el tiempo, las ventas de 12 meses son diferentes a las de 3 meses.

Estos cambios no son pequeños, cambiarán las características de la construcción, el modo de evaluación del modelo y los algoritmos eficaces.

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

En el aprendizaje de máquinas estándar, el modelo puede intercambiarse, el orden desordenado no cambia nada. En el orden del tiempo, el orden decide todo, el orden desordenado destruye la señal.

### 时间序列的组成(Componentes de una serie de tiempo)

Cada serie de tiempo está formada por los siguientes componentes:

```mermaid
flowchart TD
    A[观测时间序列] --> B[趋势]
    A --> C[季节性]
    A --> D[残差 / 噪声]

    B --> E[长期方向：上升、下降、持平]
    C --> F[重复模式：每天、每周、每年]
    D --> G[去除趋势和季节性后的随机变化]
```

- **趋势（Trend）：**长期方向, por ejemplo, el aumento anual de los ingresos del 10%, el aumento de la temperatura mundial.
- **季节性（Seasonality）：**按固定间隔重复模式, por ejemplo, las ventas minoristas aumentaron en diciembre, y el volumen de aire utilizado alcanzó su máximo en julio.
- **残差（Residual）：**Se elimina la parte restante de la tendencia y la estabilidad post-seasonal. Si el residuo parece ruido blanco, se puede desglosar y captar la señal.

### 平稳性 (estacionariedad)

Si la naturaleza estadística de la secuencia de tiempo, incluidos los valores promedio, la diferencia y la relación entre sí, no cambia con el tiempo, se llama estabilidad. La mayoría de los métodos de predicción asumen estabilidad.

**为何重要：**En el modelo de entrenamiento en datos de enero, el promedio de lo aprendido es diferente al promedio de lo que se presenta en realidad en los dos meses, por lo que se producen errores sistemáticos.

**如何检查：**按窗口计算滚动平均值和滚动标准差──如果它们漂移,序列就不平稳──

**如何修复：**差分(Diferenciación) ――不建模原始值,而是建模相邻值的变化:

```math
\text{diff}[t] = \text{value}[t] - \text{value}[t-1]
```

Si una diferencia no puede hacer que la secuencia se aplique, vamos a hacerla otra vez, es decir, la segunda diferencia. La mayoría de las secuencias verdaderas necesitan dos veces.

**示例：**

Iniciado por el grupo de los "Primeros"
一阶差分: [2, 4, 6, 8](también hay tendencias de aumento)
二阶差分: [2, 2, 2]

El primer ciclo tiene tendencias secundarias, la primera se convierte en tendencias lineales, la segunda se hace a la par.

**正式检验：**增广迪基富勒检验(Augmented Dickey-Fuller, ADF) es un método estadístico estándar de inspección de la estabilidad. El método de estadística de la hipótesis original para la serie de números es poco estable. El valor de p es inferior a 0.05 时, puede rechazar la hipótesis original y juzgar por estabilidad.

### 自相关(Autocorrelación)

Desde la medida del tiempo$t$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $t-k$, es el pasado$k$步的值,相关程度有多大──自相关函数(Función de autocorrelación, ACF) dibujar cada atraso $k$La relación entre la respuesta y la respuesta.

**ACF 告诉你：**
- 序列记忆有多长时间──如果ACF在滞后5 后降至零,5 步前的值就不再相关──
- Si el ACF de los datos mensuales aparece en los 12 puntos más atrasados, indica que existe una estación anual.
- 应创建多少滞后特征―― utilizar hasta ACF puede ser ignorado hasta el tiempo de la demora―

**偏自相关函数（Partial Autocorrelation Function，PACF）**Si hoy está relacionado con 3 天前, sólo porque ambos están relacionados con ayer, entonces el PACF de 3 está atrasado a cero, mientras que el ACF no es cero.

### 滞后特征:将时间序列转为监督学习(Lag Características: Convertir la serie de tiempo en aprendizaje supervisado)

El aprendizaje estándar de máquinas requiere la característica de la matriz X y el objetivo y, mientras que la secuencia de tiempo sólo proporciona una serie de valores numéricos.

以序列 [10, 12, 14, 13, 15] 创建滞后 1 和滞后 2 características:

| lag_2 | lag_1 | target |
|-------|-------|--------|
| 10    | 12    | 14     |
| 12    | 14    | 13     |
| 14    | 13    | 15     |

Ahora tienes un problema de regreso estándar. Cualquier modelo de aprendizaje de máquina, como regreso lineal, aumento de la temperatura, puede alcanzar el objetivo de predicción de valores atrasados.

También se pueden construir las siguientes características:
- **滚动统计量：**Último k 个值的平均值,标准差, mínimo valor, máximo valor
- **日历特征（Calendar Features）：**Es un día de fiesta, es un fin de semana.
- **差分值：**En comparación con el paso anterior
- **扩展统计量（Expanding Statistics）：**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             
- **比率特征（Ratio Features）：**Valor actual / promedio de rotación, medida del grado de diferenciación del promedio de plazo cercano
- **交互特征（Interaction Features）：**lag_1 * día_de_semana, indicando el impacto de la semana sobre la variación de la movilidad

**用多少个滞后？**Si el ACF llega a 10 años atrás es significativo, se utilizan al menos 10 años atrás. Si hay una temporada de tiempo, se incluye 7 años atrás, también puede contener 14 años atrás.

**目标对齐陷阱。** Crear un estado de atraso $t$时刻的价值, todos los rasgos sólo pueden usarse $t-1$O datos más tempranos... si no se espera.$t$时刻的值作为特征, usted obtiene un predictor perfecto, así como un modelo completamente inútil. Este es el error más común en el diseño de los caracteres de la secuencia de tiempo.

### 前向验证 (Validado de marcha hacia adelante)

Este es el concepto más importante de la clase. El estándar de la prueba de forma flexible distribuirá las muestras en el entrenamiento y la prueba, y en la secuencia de tiempo se va a filtrar información futura.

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

El proceso de verificación:
1. Uso hasta el tiempo $t$El entrenamiento de datos
2. 预测时间 $t+1$,多步预测                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         $t+1$¿ Qué ?$t+k$
3. La ventana se mueve hacia adelante
4. ¿Qué es esto ?

Cada período de prueba sólo contiene todos los datos de la formación posterior, sin filtraciones futuras, por lo que puede ser un modelo de evaluación de la eficacia de la implementación posterior.

**扩展窗口（Expanding Window）**Utiliza todos los datos históricos, las ventanas crecen constantemente;**滑动窗口（Sliding Window）**Usar ventanas de entrenamiento de longitud fija, ventanas hacia adelante. Usar ventanas de expansión cuando los datos viejos siguen siendo relevantes. El mundo ha cambiado. Usar ventanas de borradura cuando los datos viejos son perjudiciales.

### ¡Aríma! ¡Aríma! ¡Aríma! ¡Aríma! ¡Aríma!

ARIMA es un modelo clásico de la serie de tiempos, que contiene tres partes:

- **自回归（Autoregressive，AR）：**根据过去值预测──AR(p) 使用最近 $p$个值──
- **单整（Integrated，I）：**通过差分实现平稳――I(d)  llevar a cabo $d$La siguiente diferencia.
- **移动平均（Moving Average，MA）：**根据过去预测误差预测──MA(q) 使用最近 $q$个误差──

ARIMA(p, d, q) 组合三者──根据ACF/PACF 分析或自动搜索(auto-ARIMA)选择 $p$¿Qué es esto?$d$¿Qué es esto?$q$¿Qué es eso?

Nosotros no estamos desde cero para realizar ARIMA, porque requiere una optimización numérica más allá de la gama de clases. La clave es entender el efecto de cada parte, para poder explicar los resultados de ARIMA y saber cuándo usarlo.

### Diferentes métodos de uso de la escena (cuándo usar qué)

| 方法 | 最适合 | 处理季节性 | 处理外部特征 |
|----------|---------|-------------------|------------------------|
| 滞后特征 + 机器学习 | 外部特征很多的表格数据 | 配合日历特征 | 是 |
| ARIMA | 单条单变量序列、短期预测 | SARIMA 变体 | 否，ARIMAX 有限支持 |
| 指数平滑（Exponential Smoothing） | 简单趋势加季节性 | 是，Holt-Winters | 否 |
| Prophet | 业务预测、节假日 | 是，傅里叶项（Fourier Terms） | 有限 |
| 神经网络（LSTM、Transformer） | 长序列、多条序列 | 学习得到 | 是 |

Para la mayoría de los problemas reales, el aumento de la escalada de los rasgos atrasados es el punto de partida más fuerte.

### 预测跨度与策略(Previsión de Horizontes y Estrategias)

单步预测预测未来一步,多步预测未来多步. Hay tres estrategias:

**递归式（Recursive / Iterated）：**预测 siguiente paso, volver a hacer el pronóstico como siguiente paso de entrada.

**直接式（Direct）：**Para cada pronóstico, un modelo de entrenamiento único.$t+1$,Modelo-5 预测 $t+5$ No hay errores acumulados, pero cada modelo tiene menos ejemplos de entrenamiento, y los modelos no comparten información

**多输出（Multi-Output）：**Entrenamiento de un modelo de todos los extremos de salida simultánea. Compartir información entre los extremos, pero el modelo debe soportar más de una salida, o necesita una función de pérdida autodeterminada.

Para la mayoría de los problemas reales, el transcurso de tiempo es de 1  5 步)

### 时间序列的常见错误(Erroros comunes en la serie de tiempo)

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

## 动手实现(Construirlo)

`code/time_series.py`El código central se ejecuta desde el núcleo de la estructura central.

### 滞后特征生成器 (creador de características de la laguna)

```python
def make_lag_features(series, n_lags):
    n = len(series)
    X = np.full((n, n_lags), np.nan)
    for lag in range(1, n_lags + 1):
        X[lag:, lag - 1] = series[:-lag]
    valid = ~np.isnan(X).any(axis=1)
    return X[valid], series[valid]
```

Se transformará una serie en una matriz de características, cada línea a la última.`n_lags`个值为特征,当前值为目标──

### 前向交叉验证(Validada cruzada de paso hacia adelante)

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

Cada división asegura que los datos de entrenamiento sean estrictamente anteriores a los datos de prueba, la ventana de entrenamiento se expande gradualmente.

### 简单自归模型(Simple Autoregressive Model)

El modelo de RA puro es el regreso lineal a los rasgos de atraso:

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

El concepto de regreso lineal es el mismo que el de la segunda clase, sólo se aplica a la misma variación de tiempo atrasada.

### Plan de control de estabilidad

代码计算滚动统计量, evaluando la estabilidad desde el punto de vista visual y numérico:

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

Si el promedio de desplazamiento se desplaza o el estándar de desplazamiento cambia, el proceso se vuelve a desestabilizar.

El código también pasa por la primera mitad y la segunda mitad de la serie de comparación para comprobar la estabilidad. Si el promedio de diferencia es superior a la mitad de la diferencia estándar, o la diferencia de diferencia es superior a dos veces, se marcará la serie como no estabilidad.

### 自相关(Autocorrelación)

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

## 实际应用(Use It)

Usando el sistema de regreso, se puede entregar directamente a cualquier regresor:

```python
from sklearn.linear_model import Ridge
from sklearn.ensemble import GradientBoostingRegressor

X, y = make_lag_features(series, n_lags=10)

for train_idx, test_idx in walk_forward_split(len(X)):
    model = Ridge(alpha=1.0)
    model.fit(X[train_idx], y[train_idx])
    predictions = model.predict(X[test_idx])
```

ARIMA utiliza modelos de estadísticas:

```python
from statsmodels.tsa.arima.model import ARIMA

model = ARIMA(train_series, order=(5, 1, 2))
fitted = model.fit()
forecast = fitted.forecast(steps=30)
```

`time_series.py`El código medio muestra dos métodos, y pasa por la comparación de pruebas.

### sklearn 时间序列划分(sklearn TimeSeriesSplit)

de la empresa  proporcionar la realización de la experiencia `TimeSeriesSplit`¿Qué es esto ?

```python
from sklearn.model_selection import TimeSeriesSplit

tscv = TimeSeriesSplit(n_splits=5)
for train_index, test_index in tscv.split(X):
    X_train, X_test = X[train_index], X[test_index]
    y_train, y_test = y[train_index], y[test_index]
    model.fit(X_train, y_train)
    score = model.score(X_test, y_test)
```

Es igual a lo que hemos logrado desde cero.`walk_forward_split`, pero integrado en el marco de la verificación de intercambio, puede`cross_val_score`配合:

```python
from sklearn.model_selection import cross_val_score

scores = cross_val_score(model, X, y, cv=TimeSeriesSplit(n_splits=5))
print(f"Mean score: {scores.mean():.4f} +/- {scores.std():.4f}")
```

### 评估指标(Métricas de evaluación)

时间序列预测 utiliza el indicador de regreso, pero debe combinarse con el tiempo contexto:

- **平均绝对误差（Mean Absolute Error，MAE）：**$\lvert y_{\text{true}} - y_{\text{pred}} \rvert$La media de la tasa es fácil de explicar, por ejemplo, la media de la tasa de 3.2o.
- **均方根误差（Root Mean Squared Error，RMSE）：**均方差差的平方根,比MAE更重地惩罚大差.
- **平均绝对百分比误差（Mean Absolute Percentage Error，MAPE）：**◎ error / true_value en * 100 de valor medio― no tiene relación con la medida, se adapta a diferentes secuencias, pero el valor real es de tiempo zero ⋅ no definido―
- **朴素基线比较（Naive Baseline Comparison）：**始终与简单基线相比较──季节性朴素基线预测 一周期前的值,例如昨天或上周──如果模型不能胜过它,就有问题──

### 滚动特征(Rolling Features)

Los datos de la demostración de códigos añaden estadísticas de desplazamiento fuera de las características de atraso: 7 天 y 14 天 ventanas de media, diferencia estándar, mínimo valor, máximo valor.

Por ejemplo, la media de rotación aumenta la tendencia a la evolución; la diferencia de rotación aumenta la tendencia a la evolución.

## 交付成果(Envío)

本课产 出:
- `outputs/prompt-time-series-advisor.md`: para definir el tiempo de la serie de preguntas
- `code/time_series.py`: atrasos, expectaciones, expectaciones y expectaciones de estabilidad

### 必须超越的基线(Baselines que debes superar)

Antes de construir cualquier modelo, primero construir bases:

1. **最后值，持续性预测（Last Value / Persistence）。**预测 mañana es igual que hoy. Para muchos procesos, es sorprendentemente difícil de superar.
2. **季节性朴素预测（Seasonal Naive）。**预测 Hoy es el mismo día que la semana pasada o el mismo día del año pasado. Si el modelo no puede vencerlo, no hemos aprendido a usarlo fuera de la temporada.
3. **移动平均（Moving Average）。**预测 reciente k 个值的平均值──能平滑噪音, pero no puede captar cambios──

Si tu modelo de aprendizaje de máquina complejo se transmite a una línea de base simple, hay errores. Las causas más comunes son las fugas futuras en los rasgos, errores en el método de evaluación, o que el secuencia es real y imprevista.

### 实践建议 (consejos prácticos)

1. **从画图开始。**建模前先绘制原始序列, buscar tendencias, estaciones, puntos de separación y cambios estructurales, comportamiento repentino, cambios de comportamiento, cambios de comportamiento, cambios de comportamiento, cambios de comportamiento, cambios de comportamiento, cambios de comportamiento, cambios de comportamiento, cambios de comportamiento, cambios de comportamiento, cambios de comportamiento, cambios de comportamiento, cambios de comportamiento, cambios de comportamiento, cambios de comportamiento, cambios de comportamiento, cambios de comportamiento, cambios de comportamiento, cambios de comportamiento, cambios de comportamiento, cambios de comportamiento, cambios de comportamiento, cambios de comportamiento, cambios de comportamiento, cambios de comportamiento, cambios de comportamiento, cambios de comportamiento, cambios de comportamiento, cambios de comportamiento, cambios de comportamiento, cambios de comportamiento, cambios de comportamiento, cambios de comportamiento, cambios de comportamiento, cambios de comportamiento, cambios de comportamiento, cambios de comportamiento, cambios de comportamiento, cambios de comportamiento, etc.

2. **先差分，再建模。**Si la secuencia tiene una tendencia evidente, en la creación de características atrasadas, los modelos de árboles pueden tratar la tendencia, pero sin tendencias evidentes, los modelos lineales no pueden ser capaces de hacerlo. Una vez que la secuencia alcanza la estabilidad, la diferencia se detiene: cada vez que se hace una ronda de diferenciación, el ruido aumenta y se pierde la información de posición horizontal.

3. **至少留出一个完整季节周期。**Si existe una semana de temporada, el ensayo cubre al menos una semana completa; si es una semana de meses, al menos un mes completo.

4. **在生产环境中监控。**Con el cambio mundial, el modelo de secuencias de tiempo se degrada gradualmente                                                                                                                                                                                                                                                      

5. **警惕状态变化（Regime Changes）。**Los modelos entrenados en datos pre-epidemia no pueden predecir el comportamiento post-epidemia. Los cambios de indicación de los estados conocidos se caracterizan por utilizar ventanas de deslizamiento de datos olvidados.

6. **对偏斜序列进行对数变换。**营收、价格和计数通常右偏──取对数能稳定方差,将乘法模式转为线性模型可处理的加法模式──在对数空间预测中,再取指数还原原始单位──

## 练习(Ejercicios)

1. **平稳性实验。**¿Se puede hacer una serie de tendencias de la línea, con la estadística de control de la estabilidad de la rotación, hacer una fase de diferenciación después de la revisión de la segunda tendencia?

2. **滞后选择。**¿Cuál es el mayor atraso en la secuencia de estaciones (periodo = 7) en comparación con el atraso de 1 a 7 en el uso? ¿Se ha mejorado la tasa de precisión?

3. **前向验证与随机划分。**En la trayectoria de regreso de Ridge, ¿cómo se ha evaluado el rendimiento de la clasificación de 80/20 y de la evaluación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación?

4. **特征工程。**En el caso de los datos de la lista de datos, el valor de la información de la lista de datos de la lista de datos de la lista de datos de la lista de datos de la lista de datos de la lista de datos de la lista de datos de la lista de datos de la lista de datos de la lista de datos de datos de la lista de datos de la lista de datos de datos de la lista de datos de datos de la lista de datos de datos de la lista de datos de datos de la lista de datos de datos de la lista de datos de datos de la lista de datos de datos de la lista de datos de datos de la lista de datos de datos de datos de la lista de datos de datos de la lista de datos de datos de datos de la lista de datos de datos de datos de datos de la lista de datos de datos de datos de datos de datos de datos de la lista de datos de datos de datos de datos de datos de datos de datos de datos de la lista de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de cuyo

5. **多步预测。**Modificar el modelo AR, hacer que su predicción futuro 5 pasos en lugar de 1 paso.

## 关键术语(Términos clave)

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

## 延伸阅读(Lea más)

- [Hyndman 与 Athanasopoulos：预测：原理与实践（Forecasting: Principles and Practice，第 3 版）](https://otexts.com/fpp3/): mejor programa de tiempo libre
- [scikit-learn 时间序列划分（Time Series Split）](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.TimeSeriesSplit.html):sklearn 的前向划分器
- [statsmodels ARIMA 文档](https://www.statsmodels.org/stable/generated/statsmodels.tsa.arima.model.ARIMA.html):带诊断的ARIMA 实现
- [Makridakis 等：M5 竞赛（The M5 Competition，2022）](https://www.sciencedirect.com/science/article/pii/S0169207021001874): Comparar el aprendizaje automático con los métodos estadísticos
