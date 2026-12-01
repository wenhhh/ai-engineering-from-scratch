# 凸优化(Optimización convexa)

> La cuestión de la conmoción es sólo una, pero hay millones de redes neuronales.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 第 1 阶段，第 04 课（机器学习微积分，Calculus for ML）、第 08 课（优化，Optimization）
**Time:** ~90 分钟

## 学习目标 (Objetivos de aprendizaje)

- Utiliza definición、二阶导数及海森矩阵判定根据检验函数是否为凸函数
- Implementar la ley de Newton, y comparar su velocidad de recepción de segunda vez con la disminución de la gradiencia
- Utilizando la lengua de la lengua, el lenguaje y la lengua de la lengua.
- Explicar por qué no se ha desarrollado la pérdida de la red neuronal y por qué la SGD todavía puede encontrar una mejor solución

## 问题背景 (El problema)

Se trata de un sistema de movimiento de la red nerviosa que se puede mover en cualquier curva hacia abajo, pero no se garantiza. En un terreno no con un punto de conexión, la reducción de la escala puede caer en un valor mínimo local muy bajo, en dificultades, o en un punto de conexión permanente.

Pero muchos de los problemas del aprendizaje automático (ML) son de gran alcance, como el regreso lineal, el regreso lógico, el regreso de la base de la base de la base de valores: cada una de las posiciones mínimas es la mínima de la totalidad de la función de la luz de la cámara, la adopción de la velocidad de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de cámara de la cámara de la cámara de cámara de la cámara de cámara de la cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de cámara de

En primer lugar, explica el problema de cómo es fácil y cómo es difícil y cómo es difícil de resolver. En segundo lugar, explica el concepto de cómo se puede aprender a través de máquinas.

## 核心概念 (El concepto)

### 凸集(convex conjuntos)

Si se reúne$S$En cualquier punto entre los dos puntos, el intervalo está completamente ubicado.$S$En el interior$S$Por qué no?

| 凸集 | 非凸集 |
|---|---|
| **矩形**：内部任意两点的连线都留在内部 | **星形/月牙形**：内部两点之间的连线可能穿出集合 |
| **三角形**：所有内部点也满足同样性质 | **甜甜圈形/圆环**：孔洞使一些线段离开集合 |
| 任意两点间的线段都在集合内 | 某些点对之间的线段会离开集合 |

форма化检验: para $S$En cualquier punto$x, y$Y arbitrario $t \in [0, 1]$,点 $tx + (1-t)y$También pertenece$S$¿Qué es eso?

凸集 ejemplos:
- Linea, plano, todo$\mathbb{R}^n$
- 球(圆盘、球体、超球体)
- 半空间:$\lbrace x : a^T x \le b \rbrace$
- 任意多凸集的交交交

Ejemplos de no-concentración:
- 甜甜圈形 (en inglés)
- 两个不相交圆的并集
-  cualquier conjunto de trampas o agujeros 

### 凸函数(Funciones convexas)

Siendo una función$f$La definición de dominio es un cúmulo, y para la definición de dominio es cualquier dos puntos.$x, y$Y arbitrario $t \in [0, 1]$, satisfacer:

```math
f(tx + (1-t)y) \le t f(x) + (1-t) f(y)
```

几何意义: la función de la imagen en cualquier dos puntos entre los que se encuentra la línea de la imagen en la imagen, o con la imagen de la imagen en la misma.

| 性质 | 凸函数 | 非凸函数 |
|---|---|---|
| **线段检验** | 图像上任意两点间的连线都在曲线**上方或与之重合** | 图像上某些点之间的连线会落到曲线**下方** |
| **形状** | 单个向上弯曲的碗形/谷地 | 多个峰谷，曲率正负混合 |
| **局部最小值** | 每个局部最小值都是全局最小值 | 可能存在高度不同的多个局部最小值 |

常见凸函数:
- $f(x) = x^2$(抛物线)
- $f(x) = \lvert x \rvert$(valor absoluto)
- $f(x) = e^x$(función de la función)
- $f(x) = \max(0, x)$(modificación de unidad lineal, ReLU, aunque es un segmento lineal)
- $f(x) = -\log(x)$¿ Qué ?$x > 0$(负对数)
- 任意线性函数 $f(x) = a^T x + b$(既凸又)

### 凸性检验 (prueba de convexidad)

A continuación se presentan tres tipos de exámenes prácticos, desde los más simples hasta los más estrictos.

**检验 1：二阶导数检验（一维）。**Si para todo$x$¿ Qué pasa ?$f''(x) \ge 0$, entonces$f$Por qué no?

- $f(x) = x^2$¿Qué es esto ?$f''(x) = 2 \ge 0$¿Qué es eso?
- $f(x) = x^3$¿Qué es esto ?$f''(x) = 6x$, en el$x < 0$时为负,非凸──
- $f(x) = e^x$¿Qué es esto ?$f''(x) = e^x > 0$¿Qué es eso?

**检验 2：海森矩阵检验（多变量）。**Si para todo$x$,海森矩阵(Matriz de Hesiano)$H(x)$Todo es medio correcto.$f$Por lo tanto, el número de eje de la matriz de la línea de referencia es el número de eje de la línea de referencia.

**检验 3：定义检验。**直接检查不等式  direct inspection  direct inspection  direct inspection  direct inspection  direct inspection  direct inspection  direct inspection  direct inspection  direct inspection  direct inspection  direct inspection  direct inspection  direct inspection  direct inspection  direct inspection  direct inspection  direct inspection  direct inspection  direct inspection  direct inspection  direct inspection  direct inspection  direct inspection  direct inspection  direct inspection  direct inspection  direct inspection  direct inspection  direct inspection  direct inspection  direct inspection  direct inspection  direct inspection  direct inspection  direct inspection  direct inspection  direct inspection  direct inspection  direct inspection  direct inspection  direct inspection  direct inspection  direct inspection  direct inspection  direct inspection  direct inspection  direct inspection  direct inspection  direct inspection  direct inspection  direct inspection  direct inspection  direct inspection  direct inspection  direct inspection  direct inspection  direct inspection  direct inspection  direct inspection  direct inspection  direct inspection  direct inspection  direct inspection  direct inspection  direct inspection  direct inspection  direct inspection  direct inspection  direct inspection  direct inspection  direct inspection  direct inspection  direct inspection  direct inspection  direct inspection  direct inspection$f(tx + (1-t)y) \le t f(x) + (1-t) f(y)$△ Aplicable a las funciones de la dirección de la función de la dirección.

### 凸性为何重要 (por qué importa la convexidad)

La definición central de la optimización:

**对于凸函数，每个局部最小值都是全局最小值。**

Esto significa que la disminución de la gradiencia no se atascará en el mínimo local de malos valores. Puede alcanzar que cada mínimo de valor tenga el mismo valor de pérdida. Para la función de resonancia de la mínima existencia, la disminución de la gradiencia se asegura a la máxima máxima.

```mermaid
graph LR
    subgraph "凸：一个答案"
        direction TB
        C1["损失曲面没有虚假谷底"] --> C2["采用合适步长的梯度下降收敛到全局最小值"]
    end
    subgraph "非凸：许多陷阱"
        direction TB
        N1["损失曲面有多个峰谷"] --> N2["梯度下降可能困在局部最小值"]
        N2 --> N3["可能错过全局最小值"]
    end
```

Esto es lo que se obtiene:
- No necesita reiniciar
- No necesita una complejidad de la tasa de aprendizaje
- Puede demostrar la capacidad, la velocidad depende de la naturaleza de la función
- 解是唯一, excluyendo la zona plana

### 机器学习中的凸与非凸(convex vs no convex en ML)

| 问题 | 是否凸？ | 原因 |
|---------|---------|-----|
| 线性回归（均方误差，Mean Squared Error，MSE） | 是 | 损失是权重的二次函数 |
| 逻辑回归 | 是 | 对数损失关于权重是凸的 |
| SVM（合页损失，Hinge Loss） | 是 | 线性函数的最大值 |
| LASSO（L1 回归） | 是 | 凸函数之和仍然凸 |
| 岭回归（L2） | 是 | 二次函数 + 二次函数 = 凸 |
| 神经网络（任意损失） | 否 | 非线性激活产生非凸地形 |
| k 均值聚类（k-means Clustering） | 否 | 存在离散分配步骤 |
| 矩阵分解（Matrix Factorization） | 否 | 存在未知量的乘积 |

El modelo de conexión de la pérdida de conexión es de conexión.

### 海森矩阵 (La matriz hesiana)

函数    Función$f: \mathbb{R}^n \to \mathbb{R}$ 的海森矩阵                    $H$Es un grupo de dos grupos.$n \times n$¿Qué es eso?

```math
H_{ij} = \frac{\partial^2 f}{\partial x_i \, \partial x_j}
```

 para $f(x, y) = x^2 + 3xy + y^2$¿Qué es esto ?

```math
\begin{gathered}
\begin{aligned}
\frac{\partial f}{\partial x} &= 2x + 3y & \frac{\partial^2 f}{\partial x^2} &= 2 & \frac{\partial^2 f}{\partial x \, \partial y} &= 3 \\
\frac{\partial f}{\partial y} &= 3x + 2y & \frac{\partial^2 f}{\partial y \, \partial x} &= 3 & \frac{\partial^2 f}{\partial y^2} &= 2
\end{aligned} \\[8pt]
H = \begin{bmatrix} 2 & 3 \\ 3 & 2 \end{bmatrix}
\end{gathered}
```

Hayshan Rectorate revelación de la información sobre la incidencia de la incidencia:
- Características de todo para correcto: función en cada dirección todo hacia arriba, en este punto para el punto de la conformación
- Títulos de valor total negativo: en cada dirección todo hacia abajo, para
- 符号混合:点(Saddle Point), ciertas direcciones hacia arriba, otras direcciones hacia abajo
- Características de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección

Para satisfacer la cualidad, la matriz de la marina debe estar en medio correcto.$\ge 0$), no sólo en algún punto de la existencia.

### 牛顿法(Método de Newton)

梯度下降使用一阶信息,即梯度; Newton Law (Método de Newton) utiliza una segunda etapa de información,即海森矩阵── se encuentra en el punto actual de la aproximación de la segunda, saltando directamente al punto mínimo de la función de la segunda.

```math
\begin{aligned}
\text{Update rule:} \quad & x_{\text{new}} = x - H^{-1} \cdot \text{gradient} \\
\text{Compare to gradient descent:} \quad & x_{\text{new}} = x - \text{lr} \cdot \text{gradient}
\end{aligned}
```

牛顿法 utiliza la matriz de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de la mar de

```mermaid
graph TD
    subgraph "梯度下降"
        GD1["起点"] --> GD2["第 1 步"]
        GD2 --> GD3["第 2 步"]
        GD3 --> GD4["..."]
        GD4 --> GD5["约第 500 步：收敛"]
        GD_note["盲目沿梯度前进，需要许多小步"]
    end
    subgraph "牛顿法"
        NM1["起点"] --> NM2["第 1 步"]
        NM2 --> NM3["..."]
        NM3 --> NM4["约第 5 步：收敛"]
        NM_note["利用曲率选择最优步长"]
    end
```

优点:
- En el segundo recibo de la mínima, cada paso de error se transforma en la cantidad cuadrada
- No necesita la tasa de aprendizaje
- La medida no cambia, sin importar cómo se componen los problemas

缺点:
- 计算海森矩阵需要 $O(n^2)$¿Cómo se puede hacer esto?$O(n^3)$
- Para tener una red neuronal de un millón de pesos, eso significa$10^{12}$个元素与 $10^{18}$Siguiente operación
- No es práctico para el aprendizaje profundo

### 约束优化(Optimización limitada)

无约束优化: en todos$x$La minimizada$f(x)$¿Qué es eso?
约束优化: en el supuesto de satisfacer la obligación de minimizar $f(x)$¿Qué es eso?

 Los problemas reales tienen un límite.  Se trata de minimizar el costo, pero el presupuesto es limitado.  Se trata de minimizar los errores, pero la complejidad del modelo es limitada.

```mermaid
graph LR
    subgraph "无约束"
        U1["损失函数"] --> U2["无约束最小值：损失曲面的最低点"]
    end
    subgraph "有约束"
        C1["损失函数"] --> C2["约束最小值：可行域中的最低点"]
        C3["约束边界限制搜索空间"]
    end
```

### 拉格朗日乘子 (multiplicadores de largo)

拉格朗日乘子法 (Lagrange Multiplicators) se convertirá en un problema de restricción.

问题: en $g(x) = 0$De la limitación bajo minimización $f(x)$¿Qué es eso?

解法: Introducción de nuevos cambios, es decir, la larga jornada de viaje $\lambda$,Problema de la libertad de expresión:

```math
L(x, \lambda) = f(x) + \lambda g(x)
```

En la despejación,$L$La escala es de:

```math
\begin{aligned}
\frac{\partial L}{\partial x} &= \frac{\partial f}{\partial x} + \lambda \frac{\partial g}{\partial x} = 0 \\
\frac{\partial L}{\partial \lambda} &= g(x) = 0
\end{aligned}
```

几何直觉: en el punto de referencia mínimo,$f$La escala debe estar en el límite.$g$Si no es igual, podemos movernos a lo largo de la línea de la línea de movimiento, más adelante reducido.$f$¿Qué es eso?

```mermaid
graph LR
    A["f(x,y) 的等高线：同心椭圆"] --- S["解所在的点"]
    B["约束曲线 g(x,y) = 0"] --- S
    S --- C["在解处，f 的梯度与 g 的梯度平行"]
```

Ejemplo: en $x + y = 1$De la limitación, minimizar.$f(x,y) = x^2 + y^2$¿Qué es eso?

```math
\begin{aligned}
L &= x^2 + y^2 + \lambda(x + y - 1) \\[4pt]
\frac{\partial L}{\partial x} &= 2x + \lambda = 0 \implies x = -\lambda/2 \\
\frac{\partial L}{\partial y} &= 2y + \lambda = 0 \implies y = -\lambda/2 \\
\frac{\partial L}{\partial \lambda} &= x + y - 1 = 0 \\[4pt]
&\text{From first two: } x = y \\
&\text{Substituting: } 2x = 1, \text{ so } x = y = 0.5, \ \lambda = -1
\end{aligned}
```

Directamente$x + y = 1$La distancia más cercana al punto original es$(0.5, 0.5)$¿Qué es eso?

### 条件(condiciones de la CCT)

卡鲁什库恩塔克条件(Karush-Kuhn-Tucker Conditions,KKT) se va a prolongar el día de la乘子推广到不等式约束──

问题: en $g_i(x) \le 0$¿Qué es esto?$i = 1, \ldots, m$De la limitación bajo minimización $f(x)$¿Qué es eso?

KKT 条件(最优性的必要条件):

```math
\begin{aligned}
&\text{1. Stationarity:} && \frac{\partial f}{\partial x} + \sum_i \lambda_i \frac{\partial g_i}{\partial x} = 0 \\
&\text{2. Primal feasibility:} && g_i(x) \le 0 \quad \text{for all } i \\
&\text{3. Dual feasibility:} && \lambda_i \ge 0 \quad \text{for all } i \\
&\text{4. Complementary slackness:} && \lambda_i \, g_i(x) = 0 \quad \text{for all } i
\end{aligned}
```

关键是互补松(Complementary Slackness): 要么约束处于激活状态($g_i = 0$, , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , y , y , , , , y , , , , , y , , , , , , y , , , , , , , y , , , , , , y , , , y , , y , , , , , , y , y , , y , , , y , , y , , , , , y , y , y , , y , y , y , y , y , , , , y , y , y , y , y , y , , , , y , y , y , y , y , , y , y , y , , , y , y , y , y , y , y , y , y , y , y , y ,$\lambda = 0$¿Qué es eso?

KKT 条件是SVM的核心──支持向量就是约束被激活$\lambda > 0$Los datos de los puntos de datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los que se hante$\lambda = 0$, no afecta a las fronteras de la toma de decisiones.

### 将正则化视为约束优化 (Regularización como optimización limitada)

L1 y L2 no son pequeñas técnicas arbitrarias, sino que son un cambio de forma de problema de optimización de la unión.

**L2 正则化（岭回归，Ridge）：**

```math
\begin{aligned}
&\text{minimize } \text{Loss}(w) \text{ subject to } \lVert w \rVert^2 \le t \\[4pt]
&\text{Equivalent unconstrained form:} \\
&\text{minimize } \text{Loss}(w) + \lambda \lVert w \rVert^2
\end{aligned}
```

约束   en el$\lVert w \rVert^2 \le t$定义一个球,二维为圆,三维为球体――解位于损失等高线第一次接触该球的位置――

**L1 正则化（LASSO）：**

```math
\begin{aligned}
&\text{minimize } \text{Loss}(w) \text{ subject to } \lVert w \rVert_1 \le t \\[4pt]
&\text{Equivalent unconstrained form:} \\
&\text{minimize } \text{Loss}(w) + \lambda \lVert w \rVert_1
\end{aligned}
```

约束   en el$\lVert w \rVert_1 \le t$定义一个形,即二维中旋转后的正方形──

| 性质 | L2 约束（圆） | L1 约束（菱形） |
|---|---|---|
| **约束形状** | 圆，高维为球 | 菱形，二维中旋转后的正方形 |
| **损失等高线接触位置** | 光滑边界，圆上的任意一点 | 与坐标轴对齐的顶角 |
| **解的行为** | 权重较小但不为零 | 部分权重恰好为零，即稀疏 |
| **结果** | 权重收缩 | 特征选择 |

Esto explica por qué L1 produce un modelo raro, es decir, la selección de características, mientras que L2 sólo se reduce en peso.

### Por la doble sexualidad

Cada problema de optimización de un conjunto de problemas tiene un problema de respuesta, un problema de doble, un problema de doble.

拉格朗日对偶函数:

```math
\begin{aligned}
&\text{Primal:} && \text{minimize } f(x) \text{ subject to } g(x) \le 0 \\
&\text{Lagrangian:} && L(x, \lambda) = f(x) + \lambda g(x) \\
&\text{Dual function:} && d(\lambda) = \min_x L(x, \lambda) \\
&\text{Dual problem:} && \text{maximize } d(\lambda) \text{ subject to } \lambda \ge 0
\end{aligned}
```

La importancia de las relaciones sexuales:
- Para los problemas de la pareja a veces es más fácil resolver que el problema original
- SVM                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            
- El problema de la paridad da el límite inferior del valor óptimo original, lo que ayuda a comprobar la calidad de la solución.

 concret hasta SVM:

```
原始问题： 寻找 w, b，使其 最大化 间隔 2/||w|| 满足约束
        y_i(w^T x_i + b) >= 1 对所有 i

对偶问题：   最大化 sum(alpha_i) - 0.5 * sum_ij(alpha_i * alpha_j * y_i * y_j * x_i^T x_j)
        满足约束 alpha_i >= 0 且 sum(alpha_i * y_i) = 0

对偶问题只涉及点积 x_i^T x_j。
将 x_i^T x_j 替换为 K(x_i, x_j)，便得到核技巧。
```

### ¿Por qué el aprendizaje profundo funciona a pesar de la no convexidad?)

La función de pérdida de la red nerviosa es altamente inexplicable. De acuerdo con los diferentes criterios de medición clásicos, se pueden optimizar y eliminar los problemas.

**大多数局部最小值已经足够好。**En el espacio alto, los puntos de límite de la escala son en su mayoría puntos, y no valores mínimos locales. La probabilidad de que los valores mínimos locales de una minoría de elementos existan se acerquen a los valores mínimos de la totalidad del espacio es muy baja.

**真正的障碍是鞍点，而不是局部最小值。**En el $n$En la función de los parámetros, los puntos tienen una curvatura positiva y una curvatura negativa simultáneamente.$n$个特征值全部为正 (%) 局部最小值) de la probabilidad es aproximadamente $2^{-n}$❖ Casi todos los puntos críticos son  puntos, el ruido de SGD ayuda a escapar de ellos ❖

**过参数化使地形更平滑。**参数 mayor a la red de la muestra de entrenamiento, pérdida de curva más plana, mejor conectividad.  Red más amplia tiene un valor mínimo local de mala calidad menor.

**损失地形结构：**

| 性质 | 低维空间 | 高维空间 |
|---|---|---|
| **地形** | 许多孤立的峰谷 | 平滑相连的谷地 |
| **最小值** | 许多孤立的局部最小值 | 很少有不良局部最小值，大多接近最优 |
| **搜索** | 难以找到全局最小值 | 许多路径通向较好的解 |
| **临界点** | 局部最小值与鞍点混合 | 绝大多数是鞍点，而非局部最小值 |

**随机噪声起到隐式正则化作用。**El ruido añadido de la SGD de pequeña cantidad impedirá que la optimización se quede en el mínimo mínimo de punta.

### 实践中的二阶方法 (Métodos de segundo orden en la práctica)

La ley de Newton no es adecuada para modelos grandes, pero varios métodos similares pueden hacer que la información de la segunda etapa sea útil.

**有限内存 BFGS（Limited-memory BFGS，L-BFGS）：**Usado recientemente $m$La segunda dimensión de la diferencia es casi igual a la de la rectitud de la mar.$O(n^2)$降为 $O(mn)$ adaptado a los problemas de tamaño de los parámetros no exceden de aproximadamente 10.000, utilizados en el aprendizaje de máquinas clásicas, como la lógica de regreso, condiciones con el tiempo, campos aleatorios condicionales, CRF), y no en la profundidad de aprendizaje.

**自然梯度（Natural Gradient）：**Utiliza la matriz de información de pescadores, en su versión de la matriz de datos de pescadores, para reemplazar la matriz de datos de la naturaleza, en función de la probabilidad de distribución de la estructura geográfica.

**无海森矩阵优化（Hessian-free Optimization）：**Uso común                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            $Hx = g$, siempre no se construye de forma evidente$H$ Sólo necesita la multiplicidad de la matriz y el vector, puede dividirse automáticamente en $O(n)$时间内计算──

**对角近似（Diagonal Approximations）：**La segunda etapa de Adam es la aproximación de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea

| 方法 | 内存 | 每步成本 | 适用场景 |
|--------|--------|--------------|-------------|
| 梯度下降 | $O(n)$ | $O(n)$ | 基线方法、大型模型 |
| 牛顿法 | $O(n^2)$ | $O(n^3)$ | 小型凸问题 |
| L-BFGS | $O(mn)$ | $O(mn)$ | 中型凸问题 |
| Adam | $O(n)$ | $O(n)$ | 深度学习默认选择 |
| K-FAC | $O(n)$ | 每层 $O(n)$ | 研究、大批量训练 |

```figure
convex-vs-nonconvex
```

## 动手实现(Construirlo)

### Se trata de un sistema de control de la convexidad.

编写函数,通过采样点并检查凸性定义,对凸性进行经验检查──

```python
import random
import math

def check_convexity(f, dim, bounds=(-5, 5), samples=1000):
    violations = 0
    for _ in range(samples):
        x = [random.uniform(*bounds) for _ in range(dim)]
        y = [random.uniform(*bounds) for _ in range(dim)]
        t = random.uniform(0, 1)
        mid = [t * xi + (1 - t) * yi for xi, yi in zip(x, y)]
        lhs = f(mid)
        rhs = t * f(x) + (1 - t) * f(y)
        if lhs > rhs + 1e-10:
            violations += 1
    return violations == 0, violations
```

### Paso 2: El método de Newton para 2D)

Utilizando la matriz de la mar de Newton, el tiempo de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad

```python
def newtons_method(f, grad_f, hessian_f, x0, steps=50, tol=1e-12):
    x = list(x0)
    history = [x[:]]
    for _ in range(steps):
        g = grad_f(x)
        H = hessian_f(x)
        det = H[0][0] * H[1][1] - H[0][1] * H[1][0]
        if abs(det) < 1e-15:
            break
        H_inv = [
            [H[1][1] / det, -H[0][1] / det],
            [-H[1][0] / det, H[0][0] / det],
        ]
        dx = [
            H_inv[0][0] * g[0] + H_inv[0][1] * g[1],
            H_inv[1][0] * g[0] + H_inv[1][1] * g[1],
        ]
        x = [x[0] - dx[0], x[1] - dx[1]]
        history.append(x[:])
        if sum(gi ** 2 for gi in g) < tol:
            break
    return history
```

### Paso 3: Solvente del multiplicador de laranja)

Para la disminución de la escala de uso de las funciones de la función de la longitud, se busca la solución de la cuestión de la optimización de la función de la longitud.

```python
def lagrange_solve(f_grad, g_val, g_grad, x0, lr=0.01,
                   lr_lambda=0.01, steps=5000):
    x = list(x0)
    lam = 0.0
    history = []
    for _ in range(steps):
        fg = f_grad(x)
        gv = g_val(x)
        gg = g_grad(x)
        x = [
            xi - lr * (fgi + lam * ggi)
            for xi, fgi, ggi in zip(x, fg, gg)
        ]
        lam = lam + lr_lambda * gv
        history.append((x[:], lam, gv))
    return history
```

### Paso 4: Comparar el primer orden con el segundo orden)

En la misma función secundaria se ejecuta la gradiencia descendente y la ley de Newton, estadística de la recepción de pasos.

```python
def quadratic(x):
    return 5 * x[0] ** 2 + x[1] ** 2

def quadratic_grad(x):
    return [10 * x[0], 2 * x[1]]

def quadratic_hessian(x):
    return [[10, 0], [0, 2]]
```

La ley de Newton se recogerá en 1 paso, ya que es precisa para la segunda función. La disminución de la gradiencia requiere cientos de pasos, ya que el valor de las características de la matriz de Haysán difiere 5 veces, formando un estrecho valle.

## 实际应用(Use It)

选择机器学习模型和求解器时, puede aplicarse directamente al análisis gráfico.

对于凸问题(逻辑回归、SVM、LASSO):
- Utilizaciones especiales, como liblinear, CVXPY, adopción de método = 'L-BFGS-B' de la scipy.optimize.minimize
- 预期 obtener la única solución completa
- 2o paso método práctico y rápido

对于非凸问题 (por lo general, no es un problema de la lengua):
- Utiliza un método de primera clase, como SGD、Adam
-  aceptación de la dependencia de la iniciación y la casualidad
- Usar la regulación de los parámetros, ruido y la tasa de aprendizaje como forma de regularización
- No pierdas tiempo buscando el mínimo de la zona, el mínimo de la zona es suficiente.

```python
from scipy.optimize import minimize

result = minimize(
    fun=lambda w: sum((y - X @ w) ** 2) + 0.1 * sum(w ** 2),
    x0=np.zeros(d),
    method='L-BFGS-B',
    jac=lambda w: -2 * X.T @ (y - X @ w) + 0.2 * w,
)
```

 Para SVM, para forma ocasional que te permita usar técnicas nucleares:

```python
from sklearn.svm import SVC

svm = SVC(kernel='rbf', C=1.0)
svm.fit(X_train, y_train)
print(f"Support vectors: {svm.n_support_}")
```

## 练习(Ejercicios)

1. **凸性示例集。**Utilización de un control de pruebas de la siguiente función:$f(x) = x^4$¿Qué es esto?$f(x) = \sin(x)$¿Qué es esto?$f(x,y) = x^2 + y^2$¿Qué es esto?$f(x,y) = xy$¿Qué es esto?$f(x) = \max(x, 0)$ Explique por qué cada resultado es razonable

2. **牛顿法与梯度下降竞速。**Desde el comienzo$(10, 10)$En el exterior, en el exterior.$f(x,y) = 50x^2 + y^2$¿Cuántos pasos se necesitan para alcanzar la pérdida < 1e-10? condiciones número ((Hejens matriz mayor y menor de características de valor) aumento, aumento y disminución de la escala?

3. **拉格朗日乘子的几何意义。**En el$x + 2y = 4$De la limitación bajo minimización $f(x,y) = (x-3)^2 + (y-3)^2$ Inspección de la información$f$¿Es esta la tasa de$g$La escala es la misma, para verificar los resultados.

4. **正则化约束。**实现 L1 约束优化: en $\lvert x \rvert + \lvert y \rvert \le 1$¡ ¡ Qué tan pequeño !$(x-3)^2 + (y-2)^2$                                                                                                                                                                                                                                                              

5. **海森矩阵特征值分析。**计算 Rosenbrock 函数在 (1,1) 和 (-1,1) 处的海森矩阵,并计算两处的特征值――¿Qué diferencias entre el valor mínimo cercano y el tiempo de curvatura del valor mínimo lejano revelan el valor de las características?

### 提示(Intigo)

**练习 1。**En el funcionamiento`check_convexity`Previo pronóstico para cada resultado:$f''(x)$Los símbolos de la región de la costa de la costa de la costa de la costa de la costa de la costa de la costa de la costa de la costa de la costa de la costa de la costa de la costa de la costa de la costa de la costa de la costa de la costa de la costa de la costa de la costa de la costa de la costa de la costa de la costa de la costa de la costa de la costa de la costa de la costa de la costa de la costa de la costa de la costa de la costa de la costa de la costa de la costa de la costa de la costa de la costa de la costa de la costa de la costa de la costa de la costa de la costa de la costa de la costa de la costa de la costa de la costa de la costa de la costa de la costa de la costa de la costa de la costa de la costa de la costa de la costa de la costa de la costa de la costa de la costa de la costa de la costa de la costa de la costa de la costa de la costa de la costa de la costa de la costa de la costa de la costa de la costa de la costa de la costa de la costa de la costa de la costa de la costa de la costa de la costa de la costa de la costa de la costa de la costa de de la costa de la costa de la costa de la costa de de la costa de la costa de la costa de la costa de la costa de la costa de de de de la costa de de la costa de la costa de la costa de la costa de de de de la costa de de de de de la costa de la costa de de de de la costa de de de de la costa de la costa de la costa de de de de la costa de de de de de la costa de la costa de de de de de de la costa de la costa de de de de la costa de la costa de de de la costa de de de de de de la costa de de de de de la costa de de de de la costa de la costa de de de la costa de de de de de la costa de de de de de la costa de la costa de de de la costa de de de de la costa de de de de de de de de de la costa de de de de de la costa de de de de de la costa de la costa de de de la costa de la costa de de de la costa de la costa de de de de de de la costa de de$f(x,y) = xy$, el valor de características de la matriz de Haysen es de 1 y -1, por lo que el inspector debe reportar que no es una función de conmoción.

**练习 2。**Uso $f$La escala y la línea de la mar`optimize_gd`Y `newtons_method`La ley de Newton sólo necesita un paso para resolver la función secundaria.$50x^2$ La existencia de la educación, la tasa de aprendizaje debe ser menor que $2/100$, por lo tanto $y$方向移动缓慢──改用 $100x^2$Una vez más y otra vez.

**练习 3。**取 $g(x,y) = x + 2y - 4$调用                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `lagrange_solve` En el control$x + 2y = 4$,并检查 $\nabla f = (2(x-3), 2(y-3))$Sí o no es$\nabla g = (1, 2)$De la multiplicidad.

**练习 4。**无约束最小值 (3, 2) 位于形外, por lo tanto la respuesta está sobre sus límites.$\lvert x \rvert + \lvert y \rvert \le 1$◊ el resultado del examen se cumple con el mismo significado,并与`demo_regularization_geometry`En comparación.

**练习 5。**En cada punto de la regla `rosenbrock_hessian`, y transmitirá los resultados .`hessian_eigenvalues_2d` En (1, 1) los valores de las dos características son muy correctos y comparados, indicando que el valle es estrecho en una dirección y plano en la otra.

## 关键术语(Términos clave)

| 术语 | 含义 |
|------|---------------|
| 凸集（Convex Set） | 集合内任意两点间的线段都留在集合内 |
| 凸函数（Convex Function） | 图像上任意两点的连线位于图像上方或与之重合；等价地，海森矩阵处处半正定 |
| 局部最小值（Local Minimum） | 比所有邻近点更低的点。对于凸函数，每个局部最小值都是全局最小值 |
| 全局最小值（Global Minimum） | 函数在整个定义域上的最低点 |
| 海森矩阵（Hessian Matrix） | 所有二阶偏导数组成的矩阵，编码曲率信息 |
| 半正定（Positive Semidefinite） | 矩阵的所有特征值均非负，是“二阶导数 >= 0”的多维对应概念 |
| 条件数（Condition Number） | 海森矩阵最大与最小特征值之比。条件数大意味着谷地狭长、梯度下降缓慢 |
| 牛顿法（Newton's Method） | 使用海森矩阵的逆确定步长和方向的二阶优化器，在最小值附近二次收敛 |
| 拉格朗日乘子（Lagrange Multiplier） | 为将约束优化转化为无约束优化而引入的变量 |
| KKT 条件（KKT Conditions） | 不等式约束下最优性的必要条件，是拉格朗日乘子的推广 |
| 互补松弛（Complementary Slackness） | 在解处，要么约束激活，要么其乘子为零；两者绝不同时非零 |
| 对偶性（Duality） | 每个约束问题都有对应的对偶问题。对于凸问题，两者最优值相同 |
| 强对偶性（Strong Duality） | 原始与对偶最优值相等，对满足 Slater 条件的凸问题成立 |
| L-BFGS | 近似二阶方法，存储最近 $m$ 次梯度差，而非完整海森矩阵 |
| 鞍点（Saddle Point） | 梯度为零，但在某些方向为最小值、其他方向为最大值的点 |
| 过参数化（Overparameterization） | 参数数量多于训练样本，使损失地形平滑并减少不良局部最小值 |

## 延伸阅读(Lea más)

- [Boyd 与 Vandenberghe：凸优化（Convex Optimization）](https://web.stanford.edu/~boyd/cvxbook/)El contenido de la página web es gratuito.
- [Bottou、Curtis、Nocedal：大规模机器学习的优化方法（Optimization Methods for Large-Scale Machine Learning，2018）](https://arxiv.org/abs/1606.04838): Conexión de la teoría de la optimización con la práctica de la aprendizaje profundo
- [Choromanska 等：多层网络的损失曲面（The Loss Surfaces of Multilayer Networks，2015）](https://arxiv.org/abs/1412.0233)Explicación: ¿Por qué no se ve tan mal?
- [Nocedal 与 Wright：数值优化（Numerical Optimization）](https://link.springer.com/book/10.1007/978-0-387-40065-5)El libro de referencia completo sobre el mejoramiento de los sistemas de control y control de las emisiones de gases
