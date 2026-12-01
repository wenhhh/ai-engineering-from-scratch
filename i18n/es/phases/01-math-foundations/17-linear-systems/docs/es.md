# 线性方程组(Sistemas lineales)

> 求解   ¿ Qué es esto ?$Ax = b$Es uno de los problemas más antiguos de la matemática, que todavía se encuentra en el funcionamiento de la red neuronal.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 第 1 阶段，第 01 课（线性代数直觉，Linear Algebra Intuition）、第 02 课（向量与矩阵，Vectors & Matrices）、第 03 课（矩阵变换，Matrix Transformations）
**Time:** ~120 分钟

## 学习目标 (Objetivos de aprendizaje)

- Uso con la parte de la elección de la base de la base de datos de la base de datos de la base de datos de la base de datos de la base de datos de la base de datos de la base de datos de la base de datos de la base de datos de la base de datos de la base de datos de la base de datos de la base de datos de la base de datos de la base de datos de datos de la base de datos de datos de la base de datos de datos de la base de datos de datos de la base de datos de datos de datos de la base de datos de datos de datos de la base de datos de datos de datos de datos de la base de datos de datos de datos de datos de la base de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de c c c cencia de cencia de cencia de cencia de cencia de cencia de cencia de datos de cencia de cencia de datos de cencia de cencia de cencia de cencia de cencia de cencia de datos de cencia de cencia de cencia de cencia de cencia$Ax = b$
- Utiliza LU、QR y Cholesky para desglosar la matriz y explicar sus respectivas situaciones de uso
- 推导最小二乘法 (Minimum Cuadrados) de las Cuadradas Normal (Ecuciones normales),并将其与线性归归和归联系起来
- Uso de condiciones Numero de condición) diagnóstico de enfermedad, aplicación de la normalización

## 问题背景 (El problema)

Cada entrenamiento de la línea de regreso del modelo, todos en la búsqueda de la línea de la cuenca.`y = Wx + b`, todo en el cálculo de la línea de la cuadrícula. . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . .

方程   Cómo es$Ax = b$No está en ninguna parte.$A$Es una matriz de componentes de un número conocido,$b$Es conocido el volumen de la producción de componentes,$x$Es la espera de la cantidad de volúmenes desconocidos.$A$Es la matriz de datos,$b$Es el objetivo.$x$Es el peso de la masa. Todo el modelo puede ser reducido a: buscar.$x$,使 $Ax$尽可能接近 $b$¿Qué es eso?

En este curso se entenderán los principales métodos para resolver esta ecuación desde cero. Comprenderá por qué algunos métodos son rápidos, otros son estables, otros sólo pueden tratar los grupos de ecuaciones de ecuaciones, y otros pueden tratar los grupos de ecuaciones de ecuaciones, y por qué la cantidad de ecuaciones determina si el resultado de la búsqueda es significativo.

## 核心概念 (El concepto)

### Ax = b 的几何意义(Qué significa Ax = b geométricamente)

线性方程组有对应的几何解释──每方程定义一个超平面 (超平面)  (Hyperplane),解就是所有超平面相交的点或点集──)

```
2x + y = 5          二维空间中的两条直线。
x - y  = 1          它们相交于 x=2, y=1。
```

```mermaid
graph LR
    A["2x + y = 5"] --- S["解：(2, 1)"]
    B["x - y = 1"] --- S
```

Se pueden presentar tres situaciones:

```mermaid
graph TD
    subgraph "唯一解"
        A1["直线相交于一点"]
    end
    subgraph "无解"
        A2["直线平行，没有交点"]
    end
    subgraph "无穷多解"
        A3["直线重合，线上每个点都是解"]
    end
```

Usando la expresión de la matriz, la única solución significa$A$Por el contrario, 无解 significa "un grupo de personas que no se componen"; 无穷多解 significa "un grupo de personas que no componen".$A$存在零空间 (Zero Espacio) ∼ La mayoría de las máquinas de aprendizaje (Machine Learning, ML) problemáticas pertenecen a  no hay una solución precisa  de la situación, ya que el número de cuadrados (cuadrados) DATA PUNTOS (cuadrados) ∼ es más que el número de parámetros (cuadrados) ∼ en este momento es necesario el mínimo de 2 veces ∼

### 列视角与行视角(imagen de columna vs imagen de fila)

Se puede entender desde dos ángulos.$Ax = b$¿Qué es eso?

**行视角（Row Picture）。** $A$Cada línea define una ecuación, cada ecuación se enfrenta a una superplano, y la solución es la posición en que se encuentran juntos.

**列视角（Column Picture）。** $A$Cada uno de los números es un volumen.$A$¿Cómo se puede obtener un conjunto de líneas de la línea?$b$¿ Qué ?

```
A = | 2  1 |    b = | 5 |
    | 1 -1 |        | 1 |

行视角：联立求解 2x + y = 5 和 x - y = 1。

列视角：寻找 x1, x2，使得：
  x1 * [2, 1] + x2 * [1, -1] = [5, 1]
  2 * [2, 1] + 1 * [1, -1] = [4+1, 2-1] = [5, 1]   验证成立。
```

列视角更为根本──如果 $b$ en el$A$En el espacio de columnas, el cuadro de la columna tiene una solución; de lo contrario, debe buscar la distancia en el espacio de la columna.$b$El punto más reciente es el punto más reciente.

### 高斯消元法 (eliminación gaussiana)

¡Cada vez más!$Ax = b$转换为上三角方程组 $Ux = c$, re-pasa por la recesión de la solución.

算法如下:

```
1. 对每一列 k（主元列）：
   a. 在第 k 列中，从第 k 行起向下寻找最大的元素（部分选主元）。
   b. 将该行与第 k 行交换。
   c. 对第 k 行下方的每一行 i：
      - 计算乘数 m = A[i][k] / A[k][k]
      - 从第 i 行减去第 k 行的 m 倍。
2. 回代：从最后一个方程开始向上求解。
```

Muestras:

```
原始方程组：
| 2  1  1 | 8 |       R2 = R2 - (2)R1     | 2  1   1 |  8 |
| 4  3  3 |20 |  -->  R3 = R3 - (1)R1 --> | 0  1   1 |  4 |
| 2  3  1 |12 |                            | 0  2   0 |  4 |

                       R3 = R3 - (2)R2     | 2  1   1 |  8 |
                                       --> | 0  1   1 |  4 |
                                           | 0  0  -2 | -4 |

回代：
  -2 * x3 = -4    -->  x3 = 2
  x2 + 2  = 4     -->  x2 = 2
  2*x1 + 2 + 2 = 8 --> x1 = 2
```

¿Cómo es que se puede hacer esto ?$O(n^3)$Para el siguiente cálculo.$1000 \times 1000$El cuadro de la cuadrícula, aproximadamente necesita mil millones de veces de movimiento de puntos.$A$Buscar la solución de varios métodos, hay una mejor manera.

### 部分选主元的重要性(Pivorción parcial: por qué importa)

Cuando el principal es inelegible, el costo de la inversión puede fracasar o producir resultados sin sentido.

```
不合适的主元：                   使用部分选主元：
| 0.001  1 | 1.001 |            先交换行：
| 1      1 | 2     |            | 1      1 | 2     |
                                 | 0.001  1 | 1.001 |
m = 1/0.001 = 1000              m = 0.001/1 = 0.001
R2 = R2 - 1000*R1               R2 = R2 - 0.001*R1
| 0.001  1     | 1.001   |      | 1      1     | 2     |
| 0     -999   | -999.0  |      | 0      0.999 | 0.999 |

x2 = 1.000（正确）              x2 = 1.000（正确）
x1 = (1.001 - 1)/0.001          x1 = (2 - 1)/1 = 1.000（正确）
   = 0.001/0.001 = 1.000        乘数较小，因此稳定。
```

En el cálculo de puntos de ventaja de precisión limitada, la versión de un elemento principal no seleccionado puede perder un número válido.

### LU 分解(LU descomposición)

¿ Qué es eso ?$A$¿Qué es eso?$L$Y arriba y abajo$U$¿Qué es esto ?$A = LU$¿Qué es eso?$L$存储高斯消元 proceso de multiplicidad,$U$则是消元后的结果──

```
A = L @ U

| 2  1  1 |   | 1  0  0 |   | 2  1   1 |
| 4  3  3 | = | 2  1  0 | @ | 0  1   1 |
| 2  3  1 |   | 1  2  1 |   | 0  0  -2 |
```

¿Por qué se descompone, y no sólo se consume?$L$Y $U$后, para cualquier nuevo $b$求解   ¿ Qué es esto ?$Ax = b$Sólo necesito$O(n^2)$¿Qué es esto ?

```math
\begin{aligned}
Ax &= b \\
LUx &= b \\
&\text{Let } y = Ux\text{:} \\
Ly &= b \quad \text{(forward substitution, } O(n^2)\text{)} \\
Ux &= y \quad \text{(back substitution, } O(n^2)\text{)}
\end{aligned}
```

$O(n^3)$El gasto sólo se paga una vez en la descomposición, después de cada solicitud se resuelven.$O(n^2)$Si es necesario para el mismo.$A$、 diferentes $b$求解 1000 个方程组,LU 可将总工作量降低1000/3 倍──

采用部分选主元时, obtener $PA = LU$, entre ellos $P$Es el registro de la matriz de cambio.

### QR 分解(QR descomposición)

QR 分解将 $A$分解为正交矩阵 (Matriz ortogonal)$Q$Y arriba y abajo$R$¿Qué es esto ?$A = QR$¿Qué es eso?

Está bien.$Q^T Q = I$, su variedad es el estándar de la tasa de velocidad.$Q$Habrá que mantener la longitud y el ángulo invariable.

```
A = Q @ R

Q 的各列标准正交：Q^T Q = I
R 为上三角矩阵

求解 Ax = b：
  QRx = b
  Rx = Q^T b    （只需乘以 Q^T，无需求逆）
  回代求得 x。
```

 Buscar la solución al problema mínimo de la segunda multiplicidad , QR  en valor numérico  más estabilizado .$Q$¿Qué es esto ?

```
给定 A 的各列 a1, a2, ...：

q1 = a1 / ||a1||

q2 = a2 - (a2 . q1) * q1        （减去在 q1 上的投影）
q2 = q2 / ||q2||                （归一化）

q3 = a3 - (a3 . q1) * q1 - (a3 . q2) * q2
q3 = q3 / ||q3||

R[i][j] = qi . aj    for i <= j
```

Cada paso se va a cabo en el camino antes de todo.$q$Para la dirección de la medida, sólo deja una nueva dirección correcta.

### Cholesky 分解(Cholesky descomposición)

Cuando$A$Se llama$A = A^T$) y se determina que todos los valores de las características son normales) se pueden desglosar en$A = L L^T$, entre ellos $L$Es la primera línea de la línea.

```
A = L @ L^T

| 4  2 |   | 2  0 |   | 2  1 |
| 2  5 | = | 1  2 | @ | 0  2 |

L[i][i] = sqrt(A[i][i] - sum(L[i][k]^2 for k < i))
L[i][j] = (A[i][j] - sum(L[i][k]*L[j][k] for k < j)) / L[j][j]    for i > j
```

La velocidad de Cholesky es dos veces la de LU, sólo necesita la mitad del espacio de almacenamiento.

- 协方差矩阵是对称半正定矩阵,正则化后为正定矩阵.
- La matriz nuclear en el proceso de elevación es la matriz correcta.
- 凸函数在最小值处的海森矩阵 (Hessian) es un término de la regla correcta.
- $A^T A$Siempre se ha dicho que es justo.

En el proceso de elevación, primero usó Cholesky para descifrar la matriz nuclear.$K$, Requerir la solución$K \alpha = y$, obtener el valor promedio previsto. Cholesky también puede dar el tipo de parámetro de las líneas de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea$\log \det(K) = 2 \sum \log(\mathop{\mathrm{diag}}(L))$¿Qué es eso?

### 最小二乘:Ax = b 没有精确解时(Más cuadrados: cuando Ax = b no tiene solución exacta)

Si es que$A$Por lo tanto ,$m \times n$且 $m > n$(cuántas cuáles son más que desconocidas), este cuántos es superdefinido, no hay una solución exacta.

```
最小化 ||Ax - b||^2

这是残差的平方和：
  sum((A[i,:] @ x - b[i])^2 for i in range(m))
```

El mínimo de los puntos para cumplir con la norma:

```math
A^T A x = A^T b
```

推导:展开 $\lVert Ax - b \rVert^2 = (Ax - b)^T (Ax - b) = x^T A^T A x - 2 x^T A^T b + b^T b$¿Qué es esto?$x$求梯度并令其为零:$2 A^T A x - 2 A^T b = 0$¿Qué es eso?

```
原始方程组（超定，4 个方程、2 个未知量）：
| 1  1 |         | 3 |
| 1  2 | x     = | 5 |       不存在同时满足全部 4 个方程的精确 x。
| 1  3 |         | 6 |
| 1  4 |         | 8 |

正规方程：
A^T A = | 4  10 |    A^T b = | 22 |
        | 10 30 |            | 63 |

求解：x = [1.5, 1.7]

这就是线性回归。x[0] 是截距，x[1] 是斜率。
```

### 正规方程就是线性回归 (Ecuaciones normales = regresión lineal)

 La relación entre ambos es precisa                                                                                                                                                                                                                                                            $X$Cada línea se corresponde a un modelo, cada línea se corresponde a un rasgo.$y$Cada elemento se corresponde a un modelo.$w$满足:

```math
\begin{aligned}
X^T X w &= X^T y \\
w &= (X^T X)^{-1} X^T y
\end{aligned}
```

Éste es el método de regreso de la línea.`sklearn.linear_model.LinearRegression.fit()`se calcula en el mismo, o mediante QR, 奇异值分解, SVD)

给矩阵加上正则项 $\lambda I$, ¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡

```math
\begin{aligned}
(X^T X + \lambda I) w &= X^T y \\
w &= (X^T X + \lambda I)^{-1} X^T y
\end{aligned}
```

La regularización mejora la condición de la matriz, haciendo que la reversación sea más fácil de alcanzar con mayor precisión, mientras que el peso se contrae a cero para evitar el exceso de adaptación.$\lambda > 0$时,矩阵 $X^T X + \lambda I$Siempre se dice que es cierto, por lo que se puede usar Cholesky para resolver.

### 伪逆(Pseudoinverse, Moore-Penrose)

伪逆 $A^+$Para cualquier matriz, la matriz se extiende a la que no se extiende.$A$¿Qué es esto ?

```math
\begin{aligned}
x &= A^+ b \\[4pt]
\text{where } A^+ &= V \Sigma^+ U^T \quad \text{(computed via SVD)}
\end{aligned}
```

Para cada valor diferente, reubicar el resultado, obtenemos$\Sigma^+$若 $A = U \Sigma V^T$, entonces$A^+ = V \Sigma^+ U^T$¿Qué es eso?

```
A = U Sigma V^T        (SVD)

Sigma = | 5  0 |       Sigma+ = | 1/5  0  0 |
        | 0  2 |                | 0  1/2  0 |
        | 0  0 |

A+ = V Sigma+ U^T
```

伪逆给出最小范数的最小二乘解── para diferentes cuadrados:
- 唯一解:$A^+ b$¿Qué quieres decir?
- 无解:$A^+ b$给出最小二乘解──
- 无穷多解:$A^+ b$- ¿ Qué ?$\lVert x \rVert$La última de las soluciones.

NumPy de `np.linalg.lstsq`Y `np.linalg.pinv`En el interior todos usan SVD。

### 条件数(número de condición)

条件数 量解 输入微小变化的敏感度──矩阵 $A$Las condiciones son:

```math
\kappa(A) = \lVert A \rVert \cdot \lVert A^{-1} \rVert = \frac{\sigma_{\max}}{\sigma_{\min}}
```

Entre ellos $\sigma_{\max}$Y $\sigma_{\min}$Se diferencia entre el mayor y el menor valor extraño.

```
良态（kappa ~ 1）：                  病态（kappa ~ 10^15）：
b 的微小变化 -->                     b 的微小变化 -->
x 的微小变化                         x 的巨大变化

| 2  0 |   kappa = 2/1 = 2          | 1   1          |   kappa ~ 10^15
| 0  1 |   可以可靠求解             | 1   1+10^(-15) |   解毫无意义
```

经验法则:
- $\kappa < 100$Se puede obtener una solución confiable, el resultado es exacto.
- $\kappa \approx 10^k$: floating operations $k$位精度──
- $\kappa \approx 10^{16}$(Para float64): ¡Llease no significa, la matriz en realidad ha sido casi diferente!

En el aprendizaje automático, los rasgos casi comúnmente se producen en la forma de la enfermedad.$\lambda I$) las condiciones de la$\sigma_{\max} / \sigma_{\min}$ mejoramiento $(\sigma_{\max} + \lambda) / (\sigma_{\min} + \lambda)$¿Qué es eso?

### 代方法:共梯度法 (métodos iterativos: gradiente conjugado)

代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代 代 代 代 代 代 代 代 代 代 代 代 代 代 代 代 代 代 代 代 代 代                                                                

共梯度法(Conjugate Gradient,CG) para la búsqueda de una solución $A$Para decirlo en el tiempo$Ax = b$En el cálculo preciso, lo ha pasado hasta ahora $n$Se puede encontrar una solución exacta.$A$La concentración de características, generalmente se recibe más rápido.

```
算法概要：
  x0 = 初始猜测（通常为零）
  r0 = b - A x0           （残差）
  p0 = r0                 （搜索方向）

  对 k = 0, 1, 2, ...：
    alpha = (rk . rk) / (pk . A pk)
    x_{k+1} = xk + alpha * pk
    r_{k+1} = rk - alpha * A pk
    beta = (r_{k+1} . r_{k+1}) / (rk . rk)
    p_{k+1} = r_{k+1} + beta * pk
    若 ||r_{k+1}|| < tolerance：停止
```

Las aplicaciones de CG incluyen:
- La mayor cantidad de la gente que se encuentra en el área de la ciudad
-                                                                                                                                                                                                                                                               
- La matriz nuclear es demasiado grande, no se puede deshacer
- 其他代求解器的预条件处理(Precondicionamiento)

 La velocidad de recepción depende de la cantidad de condiciones                                                                                                                                                                                                                                                        

### 总览:何时选择哪种方法 (¿qué método es el método?)

| 方法 | 要求 | 成本 | 使用场景 |
|--------|-------------|------|----------|
| 高斯消元法 | 非奇异方阵 $A$ | $O(n^3)$ | 一次性求解方阵方程组 |
| LU 分解 | 非奇异方阵 $A$ | $O(n^3)$ 分解 + $O(n^2)$ 求解 | 对同一个 $A$ 多次求解 |
| QR 分解 | 任意 $A$（$m \ge n$） | $O(mn^2)$ | 最小二乘，数值稳定 |
| Cholesky | 对称正定 $A$ | $O(n^3/3)$ | 协方差矩阵、高斯过程、岭回归 |
| 正规方程 | 超定（$m > n$） | $O(mn^2 + n^3)$ | 线性回归（$n$ 较小） |
| SVD / 伪逆 | 任意 $A$ | $O(mn^2)$ | 秩亏方程组、最小范数解 |
| 共轭梯度法 | 对称正定且稀疏 $A$ | $O(n \cdot k \cdot \text{nnz})$ | 大型稀疏方程组，$k$ = 迭代次数 |

### │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │

Cada método de esta clase se encuentra en el aprendizaje automático del entorno de producción:

**线性回归（Linear Regression）。**闭式解通过求解正规方程 $X^T X w = X^T y$Puedo usar Cholesky.$n$较小时)、QR(关注数值稳定性时) o SVD(矩阵可能排亏时)

**岭回归。**¿ Qué ?$X^T X$Además$\lambda I$◊ Cuadro de la normalización posterior$(X^T X + \lambda I) w = X^T y$Siempre puedo pasar por Cholesky, porque ahora.$\lambda > 0$时,$X^T X + \lambda I$Se trata de un hecho.

**高斯过程。**计算预测 promedio necesita buscar solución $K \alpha = y$, entre ellos $K$Por lo que se refiere a la estructura nuclear, la práctica estándar es la de$K$ llevar a cabo Cholesky 分解──对数边际似然使用到 $\log \det(K) = 2 \sum \log(\mathop{\mathrm{diag}}(L))$¿Qué es eso?

**神经网络初始化。**Se inicializa el uso de QR para crear una matriz de peso de cada uno de los estándares de comunicación, evitando la contracción de señales en la red profunda.

**预条件处理。**Utilizaciones de optimizadores de gran escala no completas Cholesky o no completas LU como precondicionador de los sistemas de búsqueda de escalas comunes.

**特征工程（Feature Engineering）。** $X^T X$El número de condiciones puede reflejar si el rasgo es común.$\kappa$ Muy grande,  elimina la característica o añade la normalización

```figure
linear-system-conditioning
```

## 动手实现(Construirlo)

### 第 1 步:带部分选主元的高斯消元法(Pase 1: Eliminación gaussiana con pivoting parcial)

```python
import numpy as np

def gaussian_elimination(A, b):
    n = len(b)
    Ab = np.hstack([A.astype(float), b.reshape(-1, 1).astype(float)])

    for k in range(n):
        max_row = k + np.argmax(np.abs(Ab[k:, k]))
        Ab[[k, max_row]] = Ab[[max_row, k]]

        if abs(Ab[k, k]) < 1e-12:
            raise ValueError(f"Matrix is singular or nearly singular at pivot {k}")

        for i in range(k + 1, n):
            m = Ab[i, k] / Ab[k, k]
            Ab[i, k:] -= m * Ab[k, k:]

    x = np.zeros(n)
    for i in range(n - 1, -1, -1):
        x[i] = (Ab[i, -1] - Ab[i, i+1:n] @ x[i+1:n]) / Ab[i, i]

    return x
```

### Paso 2: descomposición de la LU)

```python
def lu_decompose(A):
    n = A.shape[0]
    L = np.eye(n)
    U = A.astype(float).copy()
    P = np.eye(n)

    for k in range(n):
        max_row = k + np.argmax(np.abs(U[k:, k]))
        if max_row != k:
            U[[k, max_row]] = U[[max_row, k]]
            P[[k, max_row]] = P[[max_row, k]]
            if k > 0:
                L[[k, max_row], :k] = L[[max_row, k], :k]

        for i in range(k + 1, n):
            L[i, k] = U[i, k] / U[k, k]
            U[i, k:] -= L[i, k] * U[k, k:]

    return P, L, U

def lu_solve(P, L, U, b):
    n = len(b)
    Pb = P @ b.astype(float)

    y = np.zeros(n)
    for i in range(n):
        y[i] = Pb[i] - L[i, :i] @ y[:i]

    x = np.zeros(n)
    for i in range(n - 1, -1, -1):
        x[i] = (y[i] - U[i, i+1:] @ x[i+1:]) / U[i, i]

    return x
```

### Paso 3: Cholesky se descompone

```python
def cholesky(A):
    n = A.shape[0]
    L = np.zeros_like(A, dtype=float)

    for i in range(n):
        for j in range(i + 1):
            s = A[i, j] - L[i, :j] @ L[j, :j]
            if i == j:
                if s <= 0:
                    raise ValueError("Matrix is not positive definite")
                L[i, j] = np.sqrt(s)
            else:
                L[i, j] = s / L[j, j]

    return L
```

### Paso 4: A través de la normalidad de la forma de obtener el mínimo de la segunda cuadratura (Pase 4: Cuadrados mínimos a través de ecuaciones normales)

```python
def least_squares_normal(A, b):
    AtA = A.T @ A
    Atb = A.T @ b
    return gaussian_elimination(AtA, Atb)

def ridge_regression(A, b, lam):
    n = A.shape[1]
    AtA = A.T @ A + lam * np.eye(n)
    Atb = A.T @ b
    L = cholesky(AtA)
    y = np.zeros(n)
    for i in range(n):
        y[i] = (Atb[i] - L[i, :i] @ y[:i]) / L[i, i]
    x = np.zeros(n)
    for i in range(n - 1, -1, -1):
        x[i] = (y[i] - L.T[i, i+1:] @ x[i+1:]) / L.T[i, i]
    return x
```

### 第 5 步: condiciones number(Pase 5: Número de condición)

```python
def condition_number(A):
    U, S, Vt = np.linalg.svd(A)
    return S[0] / S[-1]
```

## 实际应用(Use It)

Para combinar estos componentes, realizar una regresión y una regresión en datos reales:

```python
np.random.seed(42)
X_raw = np.random.randn(100, 3)
w_true = np.array([2.0, -1.0, 0.5])
y = X_raw @ w_true + np.random.randn(100) * 0.1

X = np.column_stack([np.ones(100), X_raw])

w_ols = least_squares_normal(X, y)
print(f"OLS weights (ours):    {w_ols}")

w_np = np.linalg.lstsq(X, y, rcond=None)[0]
print(f"OLS weights (numpy):   {w_np}")
print(f"Max difference: {np.max(np.abs(w_ols - w_np)):.2e}")

w_ridge = ridge_regression(X, y, lam=1.0)
print(f"Ridge weights (ours):  {w_ridge}")

from sklearn.linear_model import Ridge
ridge_sk = Ridge(alpha=1.0, fit_intercept=False)
ridge_sk.fit(X, y)
print(f"Ridge weights (sklearn): {ridge_sk.coef_}")
```

## 交付成果(Envío)

本课产 出:
- `code/linear_systems.py`, contiene desde el zero la aplicación de la ley de los altos y los bajos valores de la ley de los bajos valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores de los valores
- `code/linear_systems.ts`, la misma versión de TypeScript  portada del mismo archivo.
- Expresión, prueba y cálculo de la regresión lineal de los datos

## 练习(Ejercicios)

1. Utiliza el método de cálculo que realiza, los sistemas de búsqueda de soluciones y los sistemas de cálculo.`np.linalg.solve`, para resolver el problema`[[1,2,3],[4,5,6],[7,8,10]] x = [6, 15, 27]` Prueba de que los tres participantes en el ámbito de la diferencia de puntos han dado la misma respuesta.

2. 生成一个50x5 de la matriz de la manera X 和目标 y = X @ w_true + noise──分别使用正规方程、QR(通过 `np.linalg.qr`)、SVD( a través de `np.linalg.svd`) y `np.linalg.lstsq`求解 w──比较四种解,测量 $X^T X$El número de condiciones, y explicar cómo afecta a su grado de confianza en los diferentes métodos.

3. 让两列几乎相同, construir una aproximación de la misma, por ejemplo, 2 列 = 1 列 + 1e-10 * noise──计算条件数,分别在不使用正则化和使用正则化(加上$0.01 I$) 时求解 $Ax = b$ Comparar la solución con el residuo, explicar por qué la normalización es efectiva

4. 针对 100x100 de un algoritmo de la tasa de gradiencia de un tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo de tiempo$n$Siguiente:

5. En una escala de 10 ̊50 ̊200 ̊500 en la matriz de la norma, medir el Cholesky  solventor ̊LU  solventor y `np.linalg.solve`El tiempo de dibujo, el resultado de la prueba Cholesky velocidad de aproximadamente 2 veces LU.

### 提示(Intigo)

**练习 1。**调用                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `gaussian_elimination(A, b)`, y luego调用 `lu_decompose(A)`Y `lu_solve(P, L, U, b)`, re调用 `np.linalg.solve(A, b)` Uso`np.allclose(A @ x, b)`检查每个结果,并用 `np.allclose`Comparar tres respuestas:

**练习 2。**Uso `least_squares_normal`求解正规方程,并使用三个 NumPy 函数完成其余方法──四个结果都应接近 `w_true` Compare `condition_number(X.T @ X)`Con`condition_number(X)`El primero es el cuadrado del segundo, por lo tanto la precisión de la pérdida de la ecuación normal es mayor.

**练习 3。**预期 condiciones número de superados $10^{9}$△分別使用 `np.linalg.solve`Y `ridge_regression(A, b, 0.01)`Buscar una solución, y luego comparar sus propias soluciones.`np.linalg.norm(x)`Las diferencias entre ambos pueden ser muy pequeñas, pero las soluciones de las irregularidades suelen aparecer en grandes proporciones.

**练习 4。**Uso `B @ B.T + n * np.eye(n)`Construir un conjunto de características que valoran todo lo que tienes.`conjugate_gradient`副本循环中加入计计器, y luego comprobar si el número final de diferencia es inferior a 1e-8 且计数至多为100──

**练习 5。**Para tres tipos de solventos de uso similar`B @ B.T + n * np.eye(n)`矩阵,并用 `time.perf_counter`计时每次求解,取多次运行的最佳结果――Cholesky requiere de aproximadamente la mitad del volumen de cálculo de LU, por lo que la escala es cada vez mayor y más evidente―

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 线性方程组（Linear System） | “求 x” | 一组线性方程 $Ax = b$。求 $x$ 就是寻找经过变换 $A$ 后产生输出 $b$ 的输入。 |
| 高斯消元法（Gaussian Elimination） | “行化简” | 使用行运算系统地消去对角线下方的元素，得到可通过回代求解的上三角方程组。$O(n^3)$。 |
| 部分选主元（Partial Pivoting） | “交换行以保持稳定” | 对第 $k$ 列消元前，将该列绝对值最大的元素所在行交换到主元位置，避免除以很小的数。 |
| LU 分解（LU Decomposition） | “分解为三角矩阵” | 写成 $A = LU$，其中 $L$ 为下三角矩阵（存储乘数），$U$ 为上三角矩阵（消元后的矩阵）。将 $O(n^3)$ 的成本分摊到多次求解。 |
| QR 分解（QR Decomposition） | “正交分解” | 写成 $A = QR$，其中 $Q$ 的列标准正交，$R$ 为上三角矩阵。求解最小二乘时比 LU 更稳定。 |
| Cholesky 分解（Cholesky Decomposition） | “矩阵的平方根” | 对于对称正定的 $A$，写成 $A = LL^T$。成本为 LU 的一半，用于协方差矩阵、核矩阵和岭回归。 |
| 最小二乘法（Least Squares） | “无法精确求解时的最佳拟合” | 方程组超定（方程数多于未知量数）时，最小化残差平方和 $\lVert Ax - b \rVert^2$。 |
| 正规方程（Normal Equations） | “微积分捷径” | $A^T A x = A^T b$。令 $\lVert Ax - b \rVert^2$ 的梯度为零，这正是线性回归的闭式解。 |
| 伪逆（Pseudoinverse） | “非方阵的求逆” | 通过 SVD 得到 $A^+ = V \Sigma^+ U^T$。为任意矩阵提供最小范数的最小二乘解，无论方阵或矩形矩阵、奇异与否。 |
| 条件数（Condition Number） | “答案有多可信” | $\kappa = \sigma_{\max} / \sigma_{\min}$。衡量对输入扰动的敏感度，大约损失 $\log_{10}(\kappa)$ 位精度。 |
| 岭回归（Ridge Regression） | “正则化最小二乘” | 求解 $(X^T X + \lambda I) w = X^T y$。加上 $\lambda I$ 改善条件性并使权重向零收缩，防止过拟合。 |
| 共轭梯度法（Conjugate Gradient） | “大矩阵的迭代 Ax=b” | 对称正定方程组的迭代求解器，至多 $n$ 步收敛。适用于因式分解成本过高的大型稀疏方程组。 |
| 超定方程组（Overdetermined System） | “数据比参数多” | $m\text{-by-}n$ 方程组中 $m > n$，不存在精确解。最小二乘法寻找最佳近似，每个回归问题都是这种情况。 |
| 回代法（Back Substitution） | “从下往上求解” | 对上三角方程组，先求解最后一个方程，再向前代入。$O(n^2)$。 |
| 前代法（Forward Substitution） | “从上往下求解” | 对下三角方程组，先求解第一个方程，再向后代入。$O(n^2)$。用于 LU 求解的 L 步骤。 |

## 延伸阅读(Lea más)

- [MIT 18.06：线性代数（Linear Algebra）](https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/)(Gilbert Strang): Lección de la autoridad de la explicación de la línea de cuadro y la matriz de la descomposición
- [数值线性代数（Numerical Linear Algebra）](https://people.maths.ox.ac.uk/trefethen/text.html)(Trefethen & Bau): comprensión de los valores de la estabilidad, de las condiciones y de los factores de la falta de eficacia del algoritmo
- [矩阵计算（Matrix Computations）](https://www.press.jhu.edu/books/title/10678/matrix-computations)(Golub & Van Loan): abarca todo tipo de matrices de algoritmos
- [3Blue1Brown：逆矩阵（Inverse Matrices）](https://www.3blue1brown.com/lessons/inverse-matrices): directos de la exposición$Ax = b$De la geometría
