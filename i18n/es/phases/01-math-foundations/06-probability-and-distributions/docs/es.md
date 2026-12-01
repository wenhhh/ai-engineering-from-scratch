# 概率与分布 (probabilidad y distribución)

> 概率 es el lenguaje utilizado por la IA para expresar incertidumbre.

**Type:** Learn
**Language:**Python
**Prerequisites:** 阶段 1，第 01–04 课
**Time:** ~75 分钟

## 学习目标 (Objetivos de aprendizaje)

- Desde la realización de la distribución de la probabilidad de la distribución de la distribución de la distribución de la distribución de la probabilidad y la distribución de la distribución normal (FPM) y la función de densidad de la probabilidad (FD)
- 计算期望值与方差,并用中心极限理(Central Limit Theorem,CLT) Explicar por qué la distribución de altas altas es tan habitual
- Uso de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la
- Desde el valor lógico (logits) calcular el intercambio (s) pérdida (cross-entropy loss),并将其与负对数似然 (negativo log-probabilidad)

## 问题(El problema)

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `[0.03, 0.91, 0.06]`◊ modelos de lenguaje seleccionan entre 50.000 palabras candidatas ◊ modelos de difusión a través de la toma de una muestra de la distribución de los conocidos ◊ estas son las probabilidades en el papel de la difusión ◊

 Cada predicción realizada por el modelo es una distribución de probabilidad.  Cada función de pérdida está en la distancia entre la distribución de probabilidad y la distribución real.  Cada paso de entrenamiento está en la regulación de los parámetros, hacer que una distribución se acerque más a otra distribución.  No entiendo la probabilidad, usted no puede leer el aprendizaje automático.  El aprendizaje automático, ML)

## 概念(El concepto)

### 事件、样本空间与概率 (eventos, espacios de muestra y probabilidad)

样本空间(Espacio de muestra)$S$Es un conjunto de todos los posibles resultados. Eventos. Evento es un subconjunto de espacio.

```
抛硬币：
  S = {H, T}
  P(H) = 0.5,  P(T) = 0.5

掷一次骰子：
  S = {1, 2, 3, 4, 5, 6}
  P(even) = P({2, 4, 6}) = 3/6 = 0.5
```

El sistema de la probabilidad se define en el siguiente sentido:
1. Para cualquier evento$A$¿ Qué ?$P(A) \ge 0$
2. $P(S) = 1$(Siempre hay algún resultado ocurrir)
3. Cuando$A$Y $B$No puede suceder al mismo tiempo,$P(A \text{ or } B) = P(A) + P(B)$

Todo el resto de los contenidos de la teoría de Bayes, las expectativas y la distribución, se derivan de estas tres reglas.

### 条件概率与独立性 (probabilidad y independencia condicionadas)

$P(A \mid B)$Es en el$B$ en condiciones de que ya ha ocurrido $A$ probabilidad de que ocurra 

```
P(A|B) = P(A and B) / P(B)

示例：一副扑克牌
  P(King | Face card) = P(King and Face card) / P(Face card)
                      = (4/52) / (12/52)
                      = 4/12 = 1/3
```

Si sabe si un evento ocurrió, no puede proporcionar información sobre otro evento, entonces estos dos eventos son independientes:

```math
\begin{aligned}
\text{Independent:} \quad & P(A \mid B) = P(A) \\
\text{Equivalent to:} \quad & P(A \text{ and } B) = P(A) \cdot P(B)
\end{aligned}
```

Muchas veces lanzan monedas entre sí independientes.

### 概率质量函数与概率密度函数(Funciones de masa de probabilidad frente a funciones de densidad de probabilidad)

离散随机变量使用概率质量函数 (PMF) ⋅ cada resultado tiene una probabilidad específica que se puede leer directamente ⋅

```
PMF: P(X = k)

公平骰子：
  P(X = 1) = 1/6
  P(X = 2) = 1/6
  ...
  P(X = 6) = 1/6

  所有概率之和 = 1
```

连续随机变量使用概率密度函数 (PDF) ⋅ densidad de un solo punto no es probabilidad ⋅ de una determinada zona, para obtener probabilidad ⋅

```
PDF: f(x)

P(a <= X <= b) = integral of f(x) from a to b

f(x) 可以大于 1（它是密度，不是概率）
integral from -inf to +inf of f(x) dx = 1
```

Esta diferencia es importante en el aprendizaje de máquinas.

### 常见分布(Distribuciones comunes)

**伯努利分布（Bernoulli）：**Una prueba, dos resultados.

```math
\begin{aligned}
P(X = 1) &= p \\
P(X = 0) &= 1 - p \\
\text{Mean} = p, &\quad \text{Variance} = p(1-p)
\end{aligned}
```

**类别分布（Categorical）：**Una prueba,$k$种结果──用于多类建模(softmax 输出)

```math
\begin{aligned}
& P(X = i) = p_i, \quad \text{where } \textstyle\sum_i p_i = 1 \\
& \text{Example: } P(\text{cat}) = 0.7, \quad P(\text{dog}) = 0.2, \quad P(\text{bird}) = 0.1
\end{aligned}
```

**均匀分布（Uniform）：**Todos los resultados son posibles.

```math
\begin{aligned}
\text{Discrete:} \quad & P(X = k) = 1/n \text{ for } k \in \lbrace 1, \ldots, n \rbrace \\
\text{Continuous:} \quad & f(x) = 1/(b-a) \text{ for } x \in [a, b]
\end{aligned}
```

**正态分布（Normal，又称 Gaussian，高斯分布）：**钟形曲线,由均值($\mu$) y la diferencia$\sigma^2$) Parámetros

```
f(x) = (1 / sqrt(2*pi*sigma^2)) * exp(-(x - mu)^2 / (2*sigma^2))

标准正态分布：mu = 0, sigma = 1
  68% 的数据位于均值两侧 1 sigma 内
  95% 位于 2 sigma 内
  99.7% 位于 3 sigma 内
```

**泊松分布（Poisson）：**固定区间内罕见事件发生次数── para la construcción de la tasa de ocurrencia de los eventos─

```math
\begin{aligned}
P(X = k) &= \frac{\lambda^k e^{-\lambda}}{k!} \\
\text{Mean} = \lambda, &\quad \text{Variance} = \lambda
\end{aligned}
```

### 期望值与方差 (Valor esperado y variación)

期望值 (Value Expected) es el aumento de la media de los resultados.

```math
\begin{aligned}
\text{Discrete:} \quad & \mathbb{E}[X] = \sum_i x_i \, P(X = x_i) \\
\text{Continuous:} \quad & \mathbb{E}[X] = \int x \, f(x) \, dx
\end{aligned}
```

方差 (Variación) mide los datos alrededor de la dispersión del valor promedio.

```math
\begin{aligned}
\mathrm{Var}(X) &= \mathbb{E}[(X - \mathbb{E}[X])^2] = \mathbb{E}[X^2] - (\mathbb{E}[X])^2 \\
\text{Standard deviation} &= \sqrt{\mathrm{Var}(X)}
\end{aligned}
```

En el aprendizaje automático, el valor esperado se muestra como una función de pérdida (en la distribución de datos) ⋅ diferencia refleja la estabilidad del modelo ⋅ diferencia de grado significa gran ruido de entrenamiento ⋅ diferencia de grado ⋅ diferencia de tamaño.

### 联合分布与边缘分布 (distribuciones conjuntas y marginales)

联合分布(Distribución conjunta)$P(X, Y)$Describir dos cambios de tiempo.

联合 PMF示例($X$= el clima,$Y$= 是否带):

| | $Y=0$（不带伞） | $Y=1$（带伞） | 边缘分布 $P(X)$ |
|---|---|---|---|
| $X=0$（晴天） | 0.40 | 0.10 | $P(X=0) = 0.50$ |
| $X=1$（雨天） | 0.05 | 0.45 | $P(X=1) = 0.50$ |
| **边缘分布 $P(Y)$** | $P(Y=0) = 0.45$ | $P(Y=1) = 0.55$ | 1.00 |

边缘分布 (distribución marginal) a través de otro cambio en la demanda y la eliminación:

```math
P(X = x) = \sum_{y} P(X = x, Y = y)
```

El total de cada línea y cada línea es la distribución marginal.

### 正态分布为何无处不在 (por qué la distribución normal aparece en todas partes)

La diferencia entre el valor medio y el valor medio de las variables independientes de la misma distribución, en la centralización y en la$\sqrt{n}$ Después de la reducción, siempre que la diferencia de las dimensiones de la distribución original sea limitada, independientemente de su forma, tendrán a acercarse a la distribución normal  En cuanto al total de la centralización y la reducción, esta conclusión es igualmente válida

```
掷 1 个骰子：均匀分布（平坦）
2 个骰子的平均值：三角形分布（有峰）
30 个骰子的平均值：近乎完美的钟形曲线

只要方差有限，这对任意初始分布都成立。
```

Esto explica por qué:
- ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆
- Inicio de la red nerviosa con la distribución normal
- 随机梯度下降(Stochastic Gradient Descent,SGD) del ruido de la escala se aproxima a la distribución de la escala normal ((
- En un determinado promedio y diferencia de cuadrangular, la distribución normal es la distribución más grande.

### Sobre la cantidad de probabilidades

La probabilidad inicial traerá un problema numérico.

```math
\begin{aligned}
P(\text{sentence}) &= P(\text{word}_1) \cdot P(\text{word}_2) \cdot \ldots \cdot P(\text{word}_n) \\
&= 0.01 \cdot 0.003 \cdot 0.02 \cdot \ldots \\
&\to 0.0 \quad \text{(underflow after } \sim 30 \text{ terms)}
\end{aligned}
```

Para la probabilidad numérica se resuelve este problema: multiplicar a aumentar.

```math
\begin{aligned}
\log P(\text{sentence}) &= \log P(\text{word}_1) + \log P(\text{word}_2) + \ldots + \log P(\text{word}_n) \\
&= -4.6 + -5.8 + -3.9 + \ldots \\
&\to \text{finite number (no underflow)}
\end{aligned}
```

规则:
- $\log(a \cdot b) = \log(a) + \log(b)$
- A la probabilidad de que el número$\le 0$(Porque $0 < P \le 1$(en inglés)
- Número de valores negativos, probabilidad de que ocurra
- 交叉损失就是正确类别概率的负对数

### 作为概率分布的 Softmax(Softmax como distribución de probabilidad)

La red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de datos de la red de datos de la red de datos de la red de datos de datos de la red de datos de datos de la red de datos de la red de datos de datos de la red de datos de datos de la red de datos de datos de datos de la red de datos de la red de datos de datos de la red de datos de datos de la red de datos de datos de la red de datos de datos de la red de datos de datos de datos de la red de datos de la red de datos de datos de la red de red de red de datos de datos de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red

```
softmax(z_i) = exp(z_i) / sum(exp(z_j) for all j)

性质：
  - 所有输出都位于 (0, 1)
  - 所有输出之和为 1
  - 保留输入的相对大小顺序
  - exp() 放大 logits 之间的差异
```

Softmax 技巧: Reducir el máximo logit antes de la demanda de índice, para evitar el desbordamiento.

```
z = [100, 101, 102]
exp(102) = 溢出

z_shifted = z - max(z) = [-2, -1, 0]
exp(0) = 1（安全）

结果相同，但不会溢出。
```

Log-softmax se combinará con log 合并, para obtener la estabilidad numérica. PyTorch 内部 utiliza el cálculo de la pérdida.

### 采样(Muestreo)

采样指从分布中抽取随机值──在机器学习中:
- 随机失活(Dropout) 随机选择 随机选择 随机失活 随机选择 随机选择 随机失活 随机失活 随机失活 随机选择 随机选择 随机选择 随机失活 随机失活 随机失活 随机失活 随机失活 随机失活 随机失活 随机失活 随机失活 随机失活 随机失活 随机失活 随机失活 随机失活 随机失活 随机失活 随机失活 随机失活 随机失活 随机失活 随机失活 随机失活 随机失活 随机失活 随机失活 随机失活 随机失活 随机失活 随机失活 随机失活 随机失活 随机失活 随机失活 随机失活 随机失活 随机失活 随机失活 随机失活 随机失败
- Datos aumentados (en inglés)
- 语言模型从预测分布中采样下一个词元(Token)
-  expansión modelo de ruido, retroceder a ruido

Desde la distribución arbitraria de la muestra se necesita invertir la transformación inversa de la muestra) 、 rechazar la muestra) ‧ Rejección de la muestra) o técnicas de reajuste de la parámetriz ‧ Truco de reparametrización, utilizado en VAE) ‧ etc.

```figure
gaussian-pdf
```

## 动手实现(Construirlo)

### 第 1 步:概率基础 (Etapón 1: Bases de probabilidad)

```python
import math
import random

def factorial(n):
    result = 1
    for i in range(2, n + 1):
        result *= i
    return result

def combinations(n, k):
    return factorial(n) // (factorial(k) * factorial(n - k))

def conditional_probability(p_a_and_b, p_b):
    return p_a_and_b / p_b

p_king_given_face = conditional_probability(4/52, 12/52)
print(f"P(King | Face card) = {p_king_given_face:.4f}")
```

### Paso 2: desde el principio implementar PMF y PDF

```python
def bernoulli_pmf(k, p):
    return p if k == 1 else (1 - p)

def categorical_pmf(k, probs):
    return probs[k]

def poisson_pmf(k, lam):
    return (lam ** k) * math.exp(-lam) / factorial(k)

def uniform_pdf(x, a, b):
    if a <= x <= b:
        return 1.0 / (b - a)
    return 0.0

def normal_pdf(x, mu, sigma):
    coeff = 1.0 / (sigma * math.sqrt(2 * math.pi))
    exponent = -0.5 * ((x - mu) / sigma) ** 2
    return coeff * math.exp(exponent)
```

### Paso 3: Valor esperado y variación)

```python
def expected_value(values, probabilities):
    return sum(v * p for v, p in zip(values, probabilities))

def variance(values, probabilities):
    mu = expected_value(values, probabilities)
    return sum(p * (v - mu) ** 2 for v, p in zip(values, probabilities))

die_values = [1, 2, 3, 4, 5, 6]
die_probs = [1/6] * 6
mu = expected_value(die_values, die_probs)
var = variance(die_values, die_probs)
print(f"Die: E[X] = {mu:.4f}, Var(X) = {var:.4f}, SD = {var**0.5:.4f}")
```

### 第 4 步:从分布中采样( Etapa 4: Muestreo de las distribuciones)

```python
def sample_bernoulli(p, n=1):
    return [1 if random.random() < p else 0 for _ in range(n)]

def sample_categorical(probs, n=1):
    cumulative = []
    total = 0
    for p in probs:
        total += p
        cumulative.append(total)
    samples = []
    for _ in range(n):
        r = random.random()
        for i, c in enumerate(cumulative):
            if r <= c:
                samples.append(i)
                break
    return samples

def sample_normal_box_muller(mu, sigma, n=1):
    samples = []
    for _ in range(n):
        u1 = random.random()
        u2 = random.random()
        z = math.sqrt(-2 * math.log(u1)) * math.cos(2 * math.pi * u2)
        samples.append(mu + sigma * z)
    return samples
```

### Paso 5: Softmax y probabilidades de registro)

```python
def softmax(logits):
    max_logit = max(logits)
    shifted = [z - max_logit for z in logits]
    exps = [math.exp(z) for z in shifted]
    total = sum(exps)
    return [e / total for e in exps]

def log_softmax(logits):
    max_logit = max(logits)
    shifted = [z - max_logit for z in logits]
    log_sum_exp = max_logit + math.log(sum(math.exp(z) for z in shifted))
    return [z - log_sum_exp for z in logits]

def cross_entropy_loss(logits, target_index):
    log_probs = log_softmax(logits)
    return -log_probs[target_index]
```

### 第 6 步:演示中心极限定理(Pase 6: demostración del teorema de límite central)

```python
def demonstrate_clt(dist_fn, n_samples, n_averages):
    averages = []
    for _ in range(n_averages):
        samples = [dist_fn() for _ in range(n_samples)]
        averages.append(sum(samples) / len(samples))
    return averages
```

### Sección 7 步:可视化(Pase 7: Visualización)

```python
import matplotlib.pyplot as plt

xs = [mu + sigma * (i - 500) / 100 for i in range(1001)]
ys = [normal_pdf(x, mu, sigma) for x, mu, sigma in ...]
plt.plot(xs, ys)
```

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `code/probability.py`¿Qué es eso?

## 实际应用(Use It)

Utilizando NumPy y SciPy, las funciones anteriores se pueden completar con una línea de调用:

```python
import numpy as np
from scipy import stats

normal = stats.norm(loc=0, scale=1)
samples = normal.rvs(size=10000)
print(f"Mean: {np.mean(samples):.4f}, Std: {np.std(samples):.4f}")
print(f"P(X < 1.96) = {normal.cdf(1.96):.4f}")

logits = np.array([2.0, 1.0, 0.1])
from scipy.special import softmax, log_softmax
probs = softmax(logits)
log_probs = log_softmax(logits)
print(f"Softmax: {probs}")
print(f"Log-softmax: {log_probs}")
```

Ya has logrado estas funciones desde cero. Ahora sabes lo que estas bibliotecas están haciendo.

## 练习(Ejercicios)

1. 实现 índice de distribución inverso de variación 采样;; 采样 10,000 个值,将直方图与真实 PDF比较以验证结果;;

2. Para dos partes de la distribución conjunta de la distribución, se calcula la distribución de la distribución de la frontera, y se verifica si estas dos partes son independientes.

3. 某五分类器输出 logits `[2.0, 0.5, -1.0, 3.0, 0.1]`, , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , ,`nn.CrossEntropyLoss`验证答案──

4.  redacción de funciones, recepción de la lista de probabilidades de números, regreso de la secuencia más probable  probabilidad total de números y probabilidad original de igual precio  uso con 50 palabras y probabilidad de cada palabra media de 0.01 de la frase 

### 提示(Intigo)

**练习 1。**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `u`, y luego regresar .$-\ln(1 - u) / \lambda$◊ Revisa si el promedio de muestras se acerca$1/\lambda$, así como si las diferentes cuentas se ajustan a la$\lambda e^{-\lambda x}$¿Qué es eso?

**练习 2。**Completen un formulario de 6x6, para que cada unidad sea probable y todos los unidades sean 1, y luego convoquen `joint_to_marginals` Uso`check_independence`Solo cuando cada unidad es igual a su cantidad de probabilidad de dos bordes, dos son independientes.

**练习 3。**Para logitos  aplicación `softmax`, y luego tomar la indicación de 3 probabilidades $-\ln$◊ El resultado debe ser cerca de 0.421, esto es`nn.CrossEntropyLoss`Para los mismos logitos y el valor dado por el objetivo.

**练习 4。**Para 50 probabilidades de 0.01 palabras, el total debe ser$50 \ln(0.01) \approx -230.26$,                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $10^{-100}$¿Qué es eso?

## 关键术语(Términos clave)

| 术语 | 通俗说法 | 实际含义 |
|------|----------------|----------------------|
| 样本空间（Sample Space） | “所有可能性” | 一次试验所有可能结果组成的集合 $S$ |
| 概率质量函数（PMF） | “概率函数” | 给出每个离散结果确切概率的函数，所有概率之和为 1 |
| 概率密度函数（PDF） | “概率曲线” | 连续变量的密度函数，对区间积分才得到概率 |
| 条件概率（Conditional Probability） | “已知某事的概率” | $P(A \mid B) = P(A \text{ and } B) / P(B)$。贝叶斯思维和贝叶斯定理的基础 |
| 独立性（Independence） | “互不影响” | $P(A \text{ and } B) = P(A) \cdot P(B)$。知道一个事件并不能提供另一个事件的信息 |
| 期望值（Expected Value） | “平均值” | 所有结果按概率加权的和。损失函数就是一种期望值 |
| 方差（Variance） | “分散程度” | 与均值偏差的平方的期望。方差大意味着估计噪声大、不稳定 |
| 正态分布（Normal Distribution） | “钟形曲线” | $f(x) = (1/\sqrt{2\pi\sigma^2}) \cdot \exp(-(x-\mu)^2/(2\sigma^2))$。由于 CLT 而随处可见 |
| 中心极限定理（Central Limit Theorem） | “平均值趋于正态” | 许多独立样本在中心化并缩放后的均值，对任意具有有限方差的源分布都趋近于正态分布 |
| 联合分布（Joint Distribution） | “把两个变量放在一起” | $P(X, Y)$ 描述 $X$ 和 $Y$ 各结果组合的概率 |
| 边缘分布（Marginal Distribution） | “对另一个变量求和消去” | $P(X) = \sum_y P(X, Y)$。从联合分布恢复单个变量的分布 |
| 对数概率（Log Probability） | “概率的对数” | $\log P(x)$。将乘积转为求和，防止长序列中的数值下溢 |
| Softmax | “把得分转为概率” | $\text{softmax}(z_i) = \exp(z_i) / \sum_j \exp(z_j)$。把实数 logits 映射为有效概率分布 |
| 交叉熵（Cross-entropy） | “损失函数” | $-\sum p_{\text{true}} \cdot \log(p_{\text{predicted}})$。衡量两个分布的差异，越小越好 |
| 逻辑值（Logits） | “模型的原始输出” | softmax 之前未归一化的得分，名称来自逻辑斯谛函数 |
| 采样（Sampling） | “抽取随机值” | 按概率分布生成数值，是模型生成输出的方式 |

## 延伸阅读(Lea más)

- [3Blue1Brown：中心极限定理究竟是什么？](https://www.youtube.com/watch?v=zeJD6dqJ5lo)- la prueba de la visibilidad de la media de la tendencia a la normalidad
- [Stanford CS229 概率复习](https://cs229.stanford.edu/section/cs229-prob.pdf)- 简明参考资料,覆盖本课及更多内容
- [对数求和指数技巧（Log-Sum-Exp Trick）](https://gregorygundersen.com/blog/2020/02/09/log-sum-exp/)- ¿Por qué es importante la estabilidad de valores y cómo se logra
