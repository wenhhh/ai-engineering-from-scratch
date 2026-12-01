# 面向机器学习的微积分(Calculo para el aprendizaje automático)

> 导数指出下坡方向, 神经网络便能根据此学习.

**Type:** Learn
**Language:**Python
**Prerequisites:** 阶段 1，第 01–03 课
**Time:** ~60 分钟

## 学习目标 (Objetivos de aprendizaje)

- 计算常见机器学习函数的数值导数(derivada numérica)$x^2$、Sigmoide 和交叉
- Desde el 0 realizando la gradiencia de descenso (gradiente descenso), minimizar la función de pérdida de un
- 推导线性归归模型的梯度, mediante la actualización manual del modelo de entrenamiento de peso
- 解释海森矩阵(matriz hessiana) 、泰勒级数近似(Taylor series aproximación) y su relación con el método de optimización

## 问题(El problema)

Una red neuronal puede tener millones de pesos, cada peso es como un giro de regulación. Necesitas juzgar en qué dirección debe girar cada giro, para que el modelo tenga un poco de error.

 sin mínimos puntos, entrenamiento de la red neuronal  sólo puede intentar cambiar y esperar buenos resultados

## 核心概念 (El concepto)

### ¿Qué es un derivado?)

导数(Derivado) mide el índice de variación― para la función $y = f(x)$,导数 $f'(x)$¿ Qué te dice ?$x$Cambiar un punto,$y$¿Cuánto cambiará?

Desde la perspectiva de la geometría, el número de dirección es la inclinación de la curva en algún punto de la línea de corte (la línea tangente).

**$f(x) = x^2$：**

| $x$ | $f(x)$ | $f'(x)$，斜率 |
|---|------|---------------|
| 0 | 0 | 0，切线水平，位于底部 |
| 1 | 1 | 2 |
| 2 | 4 | 4，该点的切线斜率 |
| 3 | 9 | 6 |

$x=2$时, inclinar por 4... si$x$Movimiento hacia la derecha un punto,$y$Aproximadamente aumentar el volumen de este lugar 4 veces.$x=0$时斜率 es 0, 时位于 la parte inferior de la curva de la taza.

 формально определение:

```math
f'(x) = \lim_{h \to 0} \frac{f(x + h) - f(x)}{h}
```

En código, no calcula directamente el límite, sino que utiliza muy pequeño.$h$, esto es el número de valores .

### 偏导数: cada vez sólo cambiar una variación

 Funciones reales suelen tener varias entradas, pérdidas de la red neuronal dependen de miles de pesos.

```math
\begin{aligned}
f(x, y) &= x^2 + 3xy + y^2 \\[4pt]
\frac{\partial f}{\partial x} &= 2x + 3y \quad \text{(treat } y \text{ as a constant)} \\
\frac{\partial f}{\partial y} &= 3x + 2y \quad \text{(treat } x \text{ as a constant)}
\end{aligned}
```

Cada número de parámetros responde: ¿Cómo cambia la pérdida cuando sólo cambias el peso?

### 梯度: todos los偏导数组成的向量 (El gradiente: vector de todas las derivadas parciales)

梯度(Gradiente) formará todos los parámetros de los parámetros de un mismo$f(x, y, z)$,梯度为:

```math
\nabla f = \left[ \frac{\partial f}{\partial x}, \frac{\partial f}{\partial y}, \frac{\partial f}{\partial z} \right]
```

梯度指向函数上升最快的方向──要最小化函数,就朝相反方向走──

**$f(x,y) = x^2 + y^2$ 的等高线图（Contour plot）：**

La función forma un cuadro de forma curva, igual a la línea alta es un grupo de círculos, el valor mínimo se encuentra en (0, 0) ⋅

| 点 | $\nabla f$ | $-\nabla f$，下降方向 |
|-------|--------|----------------------------|
| (1, 1) | [2, 2]，指向上坡，远离最小值 | [-2, -2]，指向下坡，靠近最小值 |
| (0, 0) | [0, 0]，梯度为零，位于最小值 | [0, 0] |

Esto es lo que se ve en el plano de la escala baja: calcular la escala, tomar la vuelta, dar un paso más.

### 与优化的联系(La conexión con la optimización)

训练神经网络就是一个优化 (optimización) 问题──损失函数 (perdida de función)$L(w_1, w_2, \ldots, w_n)$ Medir el modelo de error es muy grave, el objetivo es minimizarlo.

```text
梯度下降更新规则：

  w_new = w_old - learning_rate * dL/dw

对每个权重：
  1. 计算损失对该权重的偏导数
  2. 从权重中减去偏导数乘以一个较小系数的值
  3. 重复
```

El ritmo de aprendizaje (la tasa de aprendizaje) control progreso largo.

**损失地形（Loss landscape）的一维切片：**

 con el peso $w$ cambios, pérdidas de función $L(w)$Formando una curva de un pico en un valle.

| 特征 | 说明 |
|---------|-------------|
| 全局最小值（Global minimum） | 整条曲线的最低点，即最佳解 |
| 局部最小值（Local minimum） | 比周围低，但不是全局最低的谷底 |
| 斜率（Slope） | 梯度下降从初始点沿斜率指示的下坡方向前进 |

梯度下降沿斜率下坡,可能停在局部最小值. Sin embargo, en el espacio alto de varios millones de pesos, esto no suele ser el principal problema del trabajo real.

### Número de valores y números de análisis

计算导数 tiene dos formas:

解析求导:手动应用微积分规则── por ejemplo $f(x) = x^2$                          $f'(x) = 2x$, resultados precisos, calcular rápido.

Número de valores de búsqueda: Utiliza la definición de número de aproximación.$h$, calcular $f(x+h)$Y $f(x-h)$, requerir el valor de diferencia.

```text
数值方法（中心差分）：

f'(x) ~= f(x + h) - f(x - h)
          -----------------------
                  2h

实践中 h = 0.0001 通常效果不错
```

El número de direcciones de valores es más lento, pero se aplica a cualquier función; el número de direcciones de cálculo rápido, pero necesita una fórmula de cálculo.

### 手算简单函数的导数(Derivados a mano para funciones simples)

Se han observado varias veces en el aprendizaje automático.

```text
函数            导数             应用位置
--------        ----------       -------
f(x) = x^2     f'(x) = 2x      损失函数（MSE）
f(x) = wx + b  f'(w) = x        线性层，对权重的梯度
                f'(b) = 1        线性层，对偏置的梯度
                f'(x) = w        线性层，对输入的梯度
f(x) = e^x     f'(x) = e^x     Softmax、注意力
f(x) = ln(x)   f'(x) = 1/x     交叉熵损失（Cross-entropy loss）
f(x) = 1/(1+e^-x)  f'(x) = f(x)(1-f(x))   Sigmoid 激活函数
```

 para $f(x) = x^2$¿Qué es esto ?

```text
f(x) = x^2    f'(x) = 2x

  x    f(x)   f'(x)   含义
  -2    4      -4      斜率为负，函数递减
  -1    1      -2      斜率为负，函数递减
   0    0       0      斜率为零，处于最小值
   1    1       2      斜率为正，函数递增
   2    4       4      斜率为正，函数递增
```

 para $f(w) = wx + b$,令 $x=3$¿Qué es esto?$b=1$¿Qué es esto ?

```text
f(w) = 3w + 1    f'(w) = 3

对 w 的导数就是 x。
x 较大时，w 的小幅变化会引起输出的较大变化。
```

### 链式法则 (la regla de la cadena)

函数复合时,链式法则 (la regla de la cadena) nos dice cómo buscar dirección.

```text
若 y = f(g(x))，则 dy/dx = f'(g(x)) * g'(x)

示例： y = (3x + 1)^2
  外层： f(u) = u^2       f'(u) = 2u
  内层： g(x) = 3x + 1    g'(x) = 3
  dy/dx = 2(3x + 1) * 3 = 6(3x + 1)
```

La red de 神经 es una serie de funciones:输入 -> 线性层 -> 激活函数 -> 线性层 -> 激活函数 -> 损失──反向传播(Backpropagation) es la ley de la aplicación de la cadena de salida a la entrada, que es el núcleo de todo el algoritmo―

### 海森矩阵 (La Matriz Hesiana)

梯度 te dice inclinar, seasón矩阵则告诉你曲率(Curvatura)

Hayen矩阵由二阶偏导数组成──对函数 $f(x_1, x_2, \ldots, x_n)$, otro$(i, j)$个元素为:

```math
H_{ij} = \frac{\partial^2 f}{\partial x_i \, \partial x_j}
```

对于二元函数 $f(x, y)$¿Qué es esto ?

```math
H = \begin{bmatrix} \dfrac{\partial^2 f}{\partial x^2} & \dfrac{\partial^2 f}{\partial x \, \partial y} \\[8pt] \dfrac{\partial^2 f}{\partial y \, \partial x} & \dfrac{\partial^2 f}{\partial y^2} \end{bmatrix}
```

**在驻点（Critical point），即梯度为 0 的位置，海森矩阵可以告诉你：**

| 海森矩阵性质 | 含义 | 曲面示例 |
|-----------------|---------|-----------------|
| 正定（Positive definite），所有特征值 > 0 | 局部最小值 | 开口向上的碗 |
| 负定（Negative definite），所有特征值 < 0 | 局部最大值 | 开口向下的碗 |
| 不定（Indefinite），特征值有正有负 | 鞍点（Saddle point） | 马鞍形曲面 |

**示例：** $f(x, y) = x^2 - y^2$, es una función de forma.

```text
df/dx = 2x       df/dy = -2y
d^2f/dx^2 = 2    d^2f/dy^2 = -2    d^2f/dxdy = 0

H = | 2   0 |
    | 0  -2 |

特征值：2 和 -2，一正一负
--> (0, 0) 是鞍点
```

En comparación con la función de forma de bol$f(x, y) = x^2 + y^2$¿Qué es esto ?

```text
H = | 2  0 |
    | 0  2 |

特征值：2 和 2，均为正
--> (0, 0) 是局部最小值点
```

**海森矩阵为何对机器学习重要：**

牛顿法 (Newton's method) utiliza la matriz de la mar de la selección de gradientes de baja a baja más adecuada de la optimización de la longitud.

```math
\begin{aligned}
\text{Newton's update:} \quad & w_{\text{new}} = w_{\text{old}} - H^{-1} \cdot \text{gradient} \\
\text{Gradient descent:} \quad & w_{\text{new}} = w_{\text{old}} - \text{lr} \cdot \text{gradient}
\end{aligned}
```

牛顿法收快, porque la matriz de la mar se vuelve a reducir en la escala: los pasos de la dirección son más pequeños, los pasos de la dirección plana son más grandes.

代价在于: para contenido$N$个参数 Neural Network, seasón矩阵的大小为 $N \times N$ Un modelo de 100 millones de parámetros requiere una matriz que contenga 1 000 millones de elementos, por lo que debe utilizar métodos aproximados.

| 方法 | 使用的信息 | 成本 | 收敛速度 |
|--------|-------------|------|-------------|
| 梯度下降（Gradient descent） | 仅一阶导数 | 每步 $O(N)$ | 慢，线性收敛 |
| 牛顿法（Newton's method） | 完整海森矩阵 | 每步 $O(N^3)$ | 快，二次收敛 |
| L-BFGS | 利用梯度历史近似海森矩阵 | 每步 $O(N)$ | 中等，超线性收敛 |
| Adam | 逐参数自适应学习率，近似对角海森矩阵 | 每步 $O(N)$ | 中等 |
| 自然梯度（Natural gradient） | 费舍尔信息矩阵（Fisher information matrix），统计意义上的海森矩阵 | 每步 $O(N^2)$ | 快 |

En la práctica, Adam es un optimizador predeterminado de aprendizaje profundo.

### 泰勒级数近似 (aproximación de la serie Taylor)

La función de flujo arbitrario puede ser localmente utilizada en varios términos:

```math
f(x + h) = f(x) + f'(x)\,h + \frac{1}{2} f''(x)\,h^2 + \frac{1}{6} f'''(x)\,h^3 + \cdots
```

Cuidado con los puntos más, casi siempre mejor, pero sólo se aplica a los puntos.$x$附近──

**泰勒级数为何对机器学习重要：**

- **一阶泰勒近似对应梯度下降。**Uso $f(x + h) \approx f(x) + f'(x) h$时, en el proceso de aproximación de la línea, la escala baja a través de la minimización de este modelo de la línea, seleccionar $h = -\text{lr} \cdot f'(x)$¿Qué es eso?

- **二阶泰勒近似对应牛顿法。**Uso $f(x + h) \approx f(x) + f'(x) h + \frac{1}{2} f''(x) h^2$, se puede obtener un segundo modelo... minimizar este modelo se obtiene.$h = -f'(x)/f''(x)$, ésta es la etapa de Newton.

- **损失函数设计。**均方差 (MSE) 和交叉 (Cross-entropy)                                                                                                                                                                                                                                                      

```text
近似阶数               描述的信息          优化方法
-------------------    -----------------   -------------------
零阶（常数）           只有函数值          随机搜索
一阶（线性）           斜率                梯度下降
二阶（二次）           曲率                牛顿法
更高阶                 更细致的结构        机器学习中很少使用
```

El conocimiento clave es: todas las optimizaciones basadas en la gradiencia, en realidad están en la función de pérdida aproximada local, vuelven a avanzar hacia el valor mínimo aproximado.

### 机器学习中的积分(Integrados en ML)

导数给出变化率,积分(Integral) 则计算累积量,也就是曲线下面积──

En el aprendizaje automático hay muy pocos números de mano, pero los conceptos relacionados son muy comunes:

**概率（Probability）。**En la probabilidad de que la densidad$p(x)$Las variaciones de la línea de trabajo:

```math
P(a < X < b) = \int_a^b p(x) \, dx
```

概率 densidad curva en $a$Con$b$间面积,就是 la probabilidad de que la variación se encuentre en la zona.

**期望值（Expected value）。**按概率加权的平均结果:

```math
\mathbb{E}[f(X)] = \int f(x) \, p(x) \, dx
```

La pérdida de expectativas en la distribución de datos es un积分──la experiencia de la formación se reduce al mínimo.

**KL 散度（KL divergence）。**medir las diferencias de dos distribuciones:

```math
\mathrm{KL}(p \,\|\, q) = \int p(x) \log \frac{p(x)}{q(x)} \, dx
```

Usó para cambiar la información y la información sobre el proceso de elaboración de la información.

**归一化常数（Normalization constants）。**¿Qué es lo que se dice?

```math
p(w \mid \text{data}) = \frac{p(\text{data} \mid w) \, p(w)}{\int p(\text{data} \mid w) \, p(w) \, dw}
```
La 分母 es un cálculo de todos los posibles valores de los parámetros. Suele ser difícil de encontrar directamente, por lo que se utilizan métodos similares como el MCMC y la inferencia variativa.

| 积分概念 | 机器学习中的应用 |
|-----------------|----------------------|
| 曲线下面积 | 根据密度函数计算概率 |
| 期望值 | 损失函数、风险最小化（Risk minimization） |
| KL 散度 | VAE、策略优化（Policy optimization）、蒸馏 |
| 归一化 | 贝叶斯后验（Posterior）、Softmax 分母 |
| 边际似然（Marginal likelihood） | 模型比较、证据下界（ELBO） |

### 计算图中的多元链式法则 (la regla de la cadena multivariable en un gráfico de cálculo)

La ley de la cadena no sólo se aplica a las funciones de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de la cadena de cuentas de cuentas de la cadena de la cadena de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas

```mermaid
graph LR
    x["x（输入）"] -->|"*w"| z1["z1 = w*x"]
    z1 -->|"+b"| z2["z2 = w*x + b"]
    z2 -->|"sigmoid"| a["a = sigmoid(z2)"]
    a -->|"损失函数"| L["L = -(y*log(a) + (1-y)*log(1-a))"]
```

En la dirección inversa de la distribución de la información:

```mermaid
graph RL
    dL["dL/dL = 1"] -->|"dL/da"| da["dL/da = -y/a + (1-y)/(1-a)"]
    da -->|"da/dz2 = a(1-a)"| dz2["dL/dz2 = dL/da * a(1-a)"]
    dz2 -->|"dz2/dw = x"| dw["dL/dw = dL/dz2 * x"]
    dz2 -->|"dz2/db = 1"| db["dL/db = dL/dz2 * 1"]
```

Cada arco debe multiplicarse por una derivación local. La escala de cualquier parámetro es la multiplicidad de todas las direcciones locales en el camino desde la pérdida hasta el parámetro.

El núcleo completo de la transmisión de datos es: along calculation diagram (grafo de computación) desde la salida hasta la entrada, sistematicamente aplicando la cadena de datos.

### La matriz jacobiana)

 Función que se proyecta en el eje hacia el eje, por ejemplo, una capa de red neuronal, cuya dirección es una matriz.

 para $f: \mathbb{R}^n \to \mathbb{R}^m$, Yacobi en la línea .$J$de forma$m \times n$¿Qué es esto ?

| 分量 | $x_1$ | $x_2$ | ... | $x_n$ |
|---|---|---|---|---|
| $f_1$ | $\partial f_1/\partial x_1$ | $\partial f_1/\partial x_2$ | ... | $\partial f_1/\partial x_n$ |
| $f_2$ | $\partial f_2/\partial x_1$ | $\partial f_2/\partial x_2$ | ... | $\partial f_2/\partial x_n$ |
| ... | ... | ... | ... | ... |
| $f_m$ | $\partial f_m/\partial x_1$ | $\partial f_m/\partial x_2$ | ... | $\partial f_m/\partial x_n$ |

Usted no tiene que calcular la matriz de la red neuronal, PyTorch tratará. Pero saber su existencia, ayuda a entender la forma en la transmisión inversa.$\mathbb{R}^n$映射到 $\mathbb{R}^m$, su capacidad para la matriz para$m \times n$, la escala se transmite a través de la reestructuración de la reestructuración.

### ¿Por qué esto es importante para las redes neuronales?

Cada peso de la red nerviosa se obtiene una escala, señalando cómo se debe ajustar el peso para reducir la pérdida.

```mermaid
graph LR
    subgraph Forward["前向传播（Forward Pass）"]
        I["输入"] --> W1["W1"] --> R["relu"] --> W2["W2"] --> S["softmax"] --> L["损失"]
    end
```

```mermaid
graph RL
    subgraph Backward["反向传播（Backward Pass）"]
        dL["dL/dloss"] --> dW2["dL/dW2"] --> d2["..."] --> dW1["dL/dW1"]
    end
```

Cada uno de los cambios:
- `W1 = W1 - lr * dL/dW1`
- `W2 = W2 - lr * dL/dW2`

Antes de la propagación de cálculo, la predicción y pérdida, contra la propagación de cálculo de pérdida de cada peso en la escala, y luego dejar que todo el poder vuelva hacia abajo en un pequeño paso.

```figure
derivative-tangent
```

## 动手实现(Construirlo)

### 步骤 1: desde zero realizar el número de valores de la base de datos

```python
def numerical_derivative(f, x, h=1e-7):
    return (f(x + h) - f(x - h)) / (2 * h)

def f(x):
    return x ** 2

for x in [-2, -1, 0, 1, 2]:
    numerical = numerical_derivative(f, x)
    analytical = 2 * x
    print(f"x={x:2d}  f'(x) numerical={numerical:.6f}  analytical={analytical:.1f}")
```

El número de direcciones de valor y el de resolución coinciden en varios puntos después de un pequeño número.

### 步骤 2: orientación y gradiente

```python
def numerical_gradient(f, point, h=1e-7):
    gradient = []
    for i in range(len(point)):
        point_plus = list(point)
        point_minus = list(point)
        point_plus[i] += h
        point_minus[i] -= h
        partial = (f(point_plus) - f(point_minus)) / (2 * h)
        gradient.append(partial)
    return gradient

def f_multi(point):
    x, y = point
    return x**2 + 3*x*y + y**2

grad = numerical_gradient(f_multi, [1.0, 2.0])
print(f"Numerical gradient at (1,2): {[f'{g:.4f}' for g in grad]}")
print(f"Analytical gradient at (1,2): [2*1+3*2, 3*1+2*2] = [{2*1+3*2}, {3*1+2*2}]")
```

### Paso 3: Usando la gradiencia baja busca f ((x) = el valor mínimo de x^2 ((descenso gradiente))

```python
x = 5.0
lr = 0.1
for step in range(20):
    grad = 2 * x
    x = x - lr * grad
    print(f"step {step:2d}  x={x:8.4f}  f(x)={x**2:10.6f}")
```

Desde$x=5$Comienza, cada paso se acerca más al mínimo.$x=0$¿Qué es eso?

### 步骤 4: 二维函数的梯度下降(descenso gradual en una función 2D)

```python
def f_2d(point):
    x, y = point
    return x**2 + y**2

point = [4.0, 3.0]
lr = 0.1
for step in range(30):
    grad = numerical_gradient(f_2d, point)
    point = [p - lr * g for p, g in zip(point, grad)]
    loss = f_2d(point)
    if step % 5 == 0 or step == 29:
        print(f"step {step:2d}  point=({point[0]:7.4f}, {point[1]:7.4f})  f={loss:.6f}")
```

### Paso 5: Contraste entre valores de cálculo y valores de cálculo

```python
import math

test_functions = [
    ("x^2",      lambda x: x**2,          lambda x: 2*x),
    ("x^3",      lambda x: x**3,          lambda x: 3*x**2),
    ("sin(x)",   lambda x: math.sin(x),   lambda x: math.cos(x)),
    ("e^x",      lambda x: math.exp(x),   lambda x: math.exp(x)),
    ("1/x",      lambda x: 1/x,           lambda x: -1/x**2),
]

x = 2.0
print(f"{'Function':<12} {'Numerical':>12} {'Analytical':>12} {'Error':>12}")
print("-" * 50)
for name, f, df in test_functions:
    num = numerical_derivative(f, x)
    ana = df(x)
    err = abs(num - ana)
    print(f"{name:<12} {num:12.6f} {ana:12.6f} {err:12.2e}")
```

### 步骤 6: Usando el método de cálculo de la cantidad de valores en el Hessian (computación numérica)

```python
def hessian_2d(f, x, y, h=1e-5):
    fxx = (f(x + h, y) - 2 * f(x, y) + f(x - h, y)) / (h ** 2)
    fyy = (f(x, y + h) - 2 * f(x, y) + f(x, y - h)) / (h ** 2)
    fxy = (f(x + h, y + h) - f(x + h, y - h) - f(x - h, y + h) + f(x - h, y - h)) / (4 * h ** 2)
    return [[fxx, fxy], [fxy, fyy]]

def saddle(x, y):
    return x ** 2 - y ** 2

def bowl(x, y):
    return x ** 2 + y ** 2

H_saddle = hessian_2d(saddle, 0.0, 0.0)
H_bowl = hessian_2d(bowl, 0.0, 0.0)
print(f"Saddle Hessian: {H_saddle}")  # [[2, 0], [0, -2]] -- mixed signs
print(f"Bowl Hessian:   {H_bowl}")    # [[2, 0], [0, 2]]  -- both positive
```

La matriz de la función de forma de mar tiene un valor de 2 y -2, diferente de los símbolos, confirma que el punto es de 2 y 2, es válido, confirma que el punto es de un valor mínimo.

### Paso 7: aplicación real del estilo de aproximación de Taylor en acción)

```python
import math

def taylor_approx(f, f_prime, f_double_prime, x0, h, order=2):
    result = f(x0)
    if order >= 1:
        result += f_prime(x0) * h
    if order >= 2:
        result += 0.5 * f_double_prime(x0) * h ** 2
    return result

x0 = 0.0
for h in [0.1, 0.5, 1.0, 2.0]:
    true_val = math.sin(h)
    t1 = taylor_approx(math.sin, math.cos, lambda x: -math.sin(x), x0, h, order=1)
    t2 = taylor_approx(math.sin, math.cos, lambda x: -math.sin(x), x0, h, order=2)
    print(f"h={h:.1f}  sin(h)={true_val:.4f}  order1={t1:.4f}  order2={t2:.4f}")
```

$x_0=0$ cerca,$\sin(x) \approx x$, esto es un poco como el estilo.$h$较小时近似 muy bien,$h$ mayor error de tiempo evidente  explica por qué la disminución del nivel de aprendizaje se adapta a un menor índice de aprendizaje: cada paso supone que la aproximación lineal es suficientemente precisa

### Paso 8: ¿Estos conocimientos se utilizarán en la red neuronal?

```python
import random

random.seed(42)

w = random.gauss(0, 1)
b = random.gauss(0, 1)
lr = 0.01

xs = [1.0, 2.0, 3.0, 4.0, 5.0]
ys = [3.0, 5.0, 7.0, 9.0, 11.0]

for epoch in range(200):
    total_loss = 0
    dw = 0
    db = 0
    for x, y in zip(xs, ys):
        pred = w * x + b
        error = pred - y
        total_loss += error ** 2
        dw += 2 * error * x
        db += 2 * error
    dw /= len(xs)
    db /= len(xs)
    total_loss /= len(xs)
    w -= lr * dw
    b -= lr * db
    if epoch % 40 == 0 or epoch == 199:
        print(f"epoch {epoch:3d}  w={w:.4f}  b={b:.4f}  loss={total_loss:.6f}")

print(f"\nLearned: y = {w:.2f}x + {b:.2f}")
print(f"Actual:  y = 2x + 1")
```

Cada ciclo de entrenamiento basado en la escala sigue este proceso: predicción, pérdida de cálculo, escala de cálculo, actualización de peso.

## 实际应用(Use It)

Usando NumPy  realizar la misma operación, el código es más simple, velocidad también más rápida:

```python
import numpy as np

x = np.array([1, 2, 3, 4, 5], dtype=float)
y = np.array([3, 5, 7, 9, 11], dtype=float)

w, b = np.random.randn(), np.random.randn()
lr = 0.01

for epoch in range(200):
    pred = w * x + b
    error = pred - y
    loss = np.mean(error ** 2)
    dw = np.mean(2 * error * x)
    db = np.mean(2 * error)
    w -= lr * dw
    b -= lr * db

print(f"Learned: y = {w:.2f}x + {b:.2f}")
```

Ya has logrado la escala desde cero. PyTorch calcula automáticamente la escala, pero el ciclo de actualización es exactamente el mismo.

## 练习(Ejercicios)

1.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              `numerical_derivative`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `numerical_second_derivative(f, x)`, la prueba$x^3$En el$x=2$El número de la segunda etapa es de 12..
2. Us gradiente abajo buscar$f(x, y) = (x - 3)^2 + (y + 1)^2$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $(0, 0)$开始,结果应收到 $(3, -1)$¿Qué es eso?
3. Por la escala baja ciclo añadimiento de la escala: mantenimiento de una escala acumulada de la velocidad de la escala histórica.$f(x) = x^4 - 3x^2$, en comparación con la velocidad de recepción en tiempo inmóvil.

### 提示(Intigo)

**练习 1。** definir una vuelta `numerical_derivative(f, x)`de la función auxiliar, y luego otra vez transmitir la función auxiliar`numerical_derivative` Si el resultado es ruido, dos veces se usan más grandes pasos:`h=1e-4`); en $x=2$El valor de la parte debe ser de 12

**练习 2。**Escribir en la escala$(2(x - 3), 2(y + 1))$O utilizar `numerical_gradient`,并从 $(0, 0)$开始调用 `gradient_descent_nd` Imprimir cada 10 pasos en una posición de punto; debe dirigirse hacia $(3, -1)$Movimiento y pérdida deben bajar a cerca de 0 

**练习 3。**维护一个速度变量 `v`, según `v = momentum * v - lr * grad`更新,然后将 `v`¡ ¡ ¡ Qué tan grande !`x`上── Cada método estadístico hace que la gradiencia se acerque a 0 de los pasos necesarios; el valor mínimo se encuentra en $x = \pm\sqrt{1.5} \approx \pm 1.225$¿Qué es eso?

## 关键术语(Términos clave)

| 术语 | 常见说法 | 准确含义 |
|------|----------------|----------------------|
| 导数（Derivative） | “斜率” | 函数在某点的变化率，表示输入每变化一个单位，输出会变化多少。 |
| 偏导数（Partial derivative） | “对一个变量求导” | 固定其他变量，对其中一个变量求得的导数。 |
| 梯度（Gradient） | “上升最快的方向” | 所有偏导数组成的向量，指向函数增长最快的方向。 |
| 梯度下降（Gradient descent） | “下坡” | 从参数中减去梯度乘以学习率，以降低损失，是神经网络训练的核心。 |
| 学习率（Learning rate） | “步长” | 控制每次梯度下降步幅的标量，太大易发散，太小则收敛慢。 |
| 链式法则（Chain rule） | “导数相乘” | 复合函数的求导规则：$\frac{df}{dx} = \frac{df}{dg} \cdot \frac{dg}{dx}$，是反向传播的数学基础。 |
| 雅可比矩阵（Jacobian） | “导数矩阵” | 向量到向量函数中，所有输出对所有输入的偏导数组成的矩阵。 |
| 数值导数（Numerical derivative） | “有限差分（Finite differences）” | 计算两个相邻点的函数值，再通过两点间斜率近似导数。 |
| 反向传播（Backpropagation） | “反向模式自动微分（Reverse-mode autodiff）” | 利用链式法则，从输出到输入逐层计算梯度，是神经网络学习的机制。 |
| 海森矩阵（Hessian） | “二阶导数矩阵” | 所有二阶偏导数组成的矩阵，描述函数曲率；驻点处海森矩阵正定，表示局部最小值。 |
| 泰勒级数（Taylor series） | “多项式近似” | 利用导数近似某点附近的函数：$f(x+h) \approx f(x) + f'(x)h + \frac{1}{2}f''(x)h^2 + \cdots$ 有助于理解梯度下降和牛顿法。 |
| 积分（Integral） | “曲线下面积” | 某个量在区间上的累积；机器学习中用积分定义概率、期望值和 KL 散度。 |

## 延伸阅读(Lea más)

- [3Blue1Brown：微积分的本质（Essence of Calculus）](https://www.3blue1brown.com/topics/calculus)Establishing: Dirección de números, cuotas y cadenas
- [斯坦福 CS231n：反向传播（Backpropagation）](https://cs231n.github.io/optimization-2/): gradiente cómo fluye a través de las redes neuronales
