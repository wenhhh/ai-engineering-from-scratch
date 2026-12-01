# AI 中的复数(Números complejos para AI)

> La raíz cuadrada de -1 no es ficticia. Es clave en el campo de la rotación, la frecuencia y la mitad del procesamiento de señales.

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 第 1 阶段，第 01–04 课（线性代数、微积分）
**Time:** ~60 分钟

## 学习目标 (Objetivos de aprendizaje)

- En forma de situación en la esfera recta y en forma de situación en la esfera extrema se realiza el cálculo de la cantidad: +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, + + +, + + +, + + + + +, + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + +
- 应用欧拉公式, en la traducción entre la función de la segunda y la de la tercera
- Usar la unidad de roca para lograr el cambio de roca
- 解释复数旋转如何支 Transformer Central RoPE y la posición de la cuerda

## 问题背景 (El problema)

Abre un artículo en el que cambias de texto, y verás que están por todas partes.`i` Revisa el código de ubicación del transformador, verás diferentes frecuencias `sin`Y `cos`, son la parte real y la parte falsa de los índices de repetición. Cuando lees el material de cálculo cuántico, también encontrarás que todo lo que contiene es una expresión de espacio de repetición.

El número de números parece muy abstracto. Se basa en -1 raíz cuadrada, parece ser sólo una técnica matemática. Pero no es una técnica, sino que gira con la lengua natural de la oscilación.

No entiendo el número de veces, no entiendo el número de veces, no entiendo el número de veces, no entiendo el número de veces, no entiendo el número de veces, no entiendo el número de veces, no entiendo el número de veces, no entiendo el número de veces, no entiendo el número de veces, no entiendo el número de veces, no entiendo el número de veces, no entiendo el número de veces, no entiendo el número de veces, no entiendo el número de veces, no entiendo el número de veces, no entiendo el número de veces, no entiendo el número de veces, no entiendo el número de veces, no entiendo el número de veces, no entiendo el número de veces, no entiendo el número de veces, no entiendo el número de veces, no entiendo el número de veces, no entiendo el número de veces, no entiendo el número de veces, no entiendo el número de veces, no entiendo el número de veces, no entiendo el número de veces, no entiendo el número de veces, no entiendo el número de veces, no entiendo el número de veces, no entiendo el número de veces, no entiendo el número de veces, no entiendo el número de veces, no entiendo el número de veces, y no entiendo el número de veces, en el número de veces, en el número de veces, en el número de veces, en el número de veces, en el número de veces, en el número de veces, en el que se utiliza en el número de veces.

Este curso se desarrolla desde la construcción de números de cálculo, conectándolo con la geometría, y muestra exactamente la posición de los números en la aplicación del aprendizaje automático.

## 核心概念 (El concepto)

### ¿Qué es un número complejo?)

Número complejo) tiene dos partes: parte real) y parte imaginaria)

```
z = a + bi

其中：
  a 为实部
  b 为虚部
  i 为虚数单位，定义为 i^2 = -1
```

仅此而已──你把数轴扩展成一个平面: el número real se encuentra en una línea de eje, el número虚数 se encuentra en otra línea de eje, cada número multiplicado es un punto en la línea de plano──

### 复数运算 (arítmética compleja)

**加法。**¿Qué es eso?

```math
\begin{aligned}
(a + bi) + (c + di) &= (a + c) + (b + d)i \\[4pt]
\text{Example: } (3 + 2i) + (1 + 4i) &= 4 + 6i
\end{aligned}
```

**乘法。**Uso de la ley de distribución,并记住 $i^2 = -1$¿Qué es eso?

```math
\begin{aligned}
(a + bi)(c + di) &= ac + adi + bci + bdi^2 \\
&= ac + adi + bci - bd \\
&= (ac - bd) + (ad + bc)i \\[8pt]
\text{Example: } (3 + 2i)(1 + 4i) &= 3 + 12i + 2i + 8i^2 \\
&= 3 + 14i - 8 \\
&= -5 + 14i
\end{aligned}
```

**共轭（Conjugate）。**Se puede ver el cambio.

```math
\text{conjugate of } (a + bi) = a - bi
```

复数与其共的乘积始终为实数:

```math
(a + bi)(a - bi) = a^2 + b^2
```

**除法。**分子 y分母 simultáneamente multiplicadas por la共──

```math
\frac{a + bi}{c + di} = \frac{(a + bi)(c - di)}{c^2 + d^2}
```

Así se eliminará la parte virtual de la matriz, obteniendo una forma integral de múltiples.

### 复平面(El plano complejo)

复平面(Complex Plane) se proyectará cada número de cuadros en dos dimensiones.

```
z = 3 + 2i  对应点 (3, 2)
z = -1 + 0i 对应点 (-1, 0) 位于实轴上
z = 0 + 4i  对应点 (0, 4) 位于虚轴上
```

El número de números es un punto, también es el volumen que se origina del punto de origen. Esta doble interpretación hace que el número de números sea adecuado para el tratamiento de los problemas geográficos.

### 极坐标形式 (forma polar)

Cualquier punto en la superficie puede ser utilizado para describir la distancia del punto de origen, así como el ángulo de dirección correcta en relación con el eje real.

```math
\begin{aligned}
z &= r (\cos\theta + i \sin\theta) \\[4pt]
\text{where: } r &= |z| = \sqrt{a^2 + b^2} \quad \text{(magnitude, or modulus)} \\
\theta &= \mathop{\mathrm{atan2}}(b, a) \quad \text{(phase, or argument)}
\end{aligned}
```

Directamente en el mismo sentido$(a + bi)$适合加法,极坐标形式                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    $(r, \theta)$¿Cómo es que no lo haces?

**极坐标形式下的乘法。**幅值相乘, ángulo de la imagen

```math
\begin{aligned}
z_1 &= r_1 e^{i\theta_1} \\
z_2 &= r_2 e^{i\theta_2} \\[4pt]
z_1 z_2 &= (r_1 r_2) \, e^{i(\theta_1 + \theta_2)}
\end{aligned}
```

Es por eso que el número de repetidores es muy adecuado para describir el giro.

### 欧拉公式(La fórmula de Euler)

欧拉公式(Fórmula de Euler) 连接复指数与三角函数:

```math
e^{i\theta} = \cos\theta + i \sin\theta
```

Esta es la fórmula más importante de la clase.$\theta = \pi$时:

```math
\begin{aligned}
e^{i\pi} &= \cos\pi + i \sin\pi = -1 + 0i = -1 \\[4pt]
\text{Therefore: } e^{i\pi} + 1 &= 0
\end{aligned}
```

五个基本常数 (cualquier número de veces)$e$¿Qué es esto?$i$¿Qué es esto?$\pi$、1、0) fueron contactados por un igual

### 欧拉公式为何对机器学习重要 ((Por qué la fórmula de Euler es importante para ML)

欧拉公式表示, con $\theta$ cambios,$e^{i\theta}$沿单位圆运动──$\theta = 0$时位于 $(1, 0)$El artículo 1$\theta = \pi/2$时位于 $(0, 1)$El artículo 1$\theta = \pi$时位于 $(-1, 0)$El artículo 1$\theta = 3\pi/2$时位于 $(0, -1)$完整旋转一周对应 $\theta = 2\pi$¿Qué es eso?

Esto significa que el índice de repetición es la rotación, mientras que la rotación está presente en el procesamiento de señales y en el aprendizaje automático.

### Conexión a las rotaciones 2D)

Se puede ver$(x + yi)$乘以                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           $e^{i\theta}$, es equivalente a estar en punto .$(x, y)$绕原点旋转 $\theta$¿Qué es eso?

```math
\begin{aligned}
&\text{Rotation via complex multiplication:} \\
&\quad (x + yi)(\cos\theta + i \sin\theta) = (x \cos\theta - y \sin\theta) + (x \sin\theta + y \cos\theta)i \\[8pt]
&\text{Rotation via matrix multiplication:} \\
&\quad \begin{bmatrix} \cos\theta & -\sin\theta \\ \sin\theta & \cos\theta \end{bmatrix} \begin{bmatrix} x \\ y \end{bmatrix} = \begin{bmatrix} x \cos\theta - y \sin\theta \\ x \sin\theta + y \cos\theta \end{bmatrix}
\end{aligned}
```

两者结果完全相同──复数乘法就是二维旋转,旋矩阵只是用矩阵记法表达复数乘法──

```mermaid
graph TD
    subgraph "复数乘法 = 二维旋转"
        A["z = x + yi<br/>点 (x, y)"] -->|"乘以 e^(i*theta)"| B["z' = z * e^(i*theta)<br/>点旋转 theta 后"]
    end
    subgraph "等价矩阵形式"
        C["向量 [x, y]"] -->|"乘以旋转矩阵"| D["[x cos theta - y sin theta,<br/> x sin theta + y cos theta]"]
    end
    B -.->|"结果相同"| D
```

### 相量与旋转信号 (fásicos y señales giratorias)

复指数                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          $e^{i\omega t}$Indicar en la frecuencia de$\omega$绕单位圆旋的点──随随 $t$增大,该点沿圆运动──

Este giro es un hecho.$\cos(\omega t)$,虚部为 $\sin(\omega t)$正弦信号就是旋转复数的投影

```math
\begin{aligned}
e^{i\omega t} &= \cos(\omega t) + i \sin(\omega t) \\[4pt]
\text{Real part: } & \cos(\omega t) \quad \text{-- a cosine wave} \\
\text{Imaginary part: } & \sin(\omega t) \quad \text{-- a sine wave}
\end{aligned}
```

Éste es el phasor. No es necesario seguir las ondas de la línea de la onda, sino seguir las arcos de la rotación plana.

### 单位根(Redes de la unidad)

$N$Las raíces de la unidad son unidades de círculo y de distribución igual.$N$¿Qué es eso ?

```math
w_k = e^{2\pi i k/N} \quad \text{for } k = 0, 1, 2, \ldots, N-1
```

$N = 4$时,单位根为 $1, i, -1, -i$, , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , ,
$N = 8$时, en las cuatro direcciones correctas, también se añaden cuatro direcciones contrarias.

La raíz de la unidad es la base de la diferenciación de los cambios.$N$个等间隔频率上的分量──

### ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆

 señal $x[0], x[1], \ldots, x[N-1]$La diferencia entre los tipos de cambio de la distribución de los productos

```math
X[k] = \sum_{n=0}^{N-1} x[n] \, e^{-2\pi i k n/N}
```

Cada uno .$X[k]$∆ Medir las señales y la$k$个单位根,即频率 $k$处复正弦波的相关程度──DFT se deshizará el señal $N$个旋转相量,并给出每相量的幅值和相位──

### ¿Por qué no estoy imaginario?

虚数一词是历史偶然──Descartes originalmente lo usó para expresar la luz de la vista── pero $i$No es que la gente inicialmente rechazara aceptar el número negativo más ficticio.

Más útil es entender:$i$Es un 90° de rotación de la cantidad real multiplicada una vez.$i$, , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , ,$i$(即 $i^2$), girando 90°, ahora en dirección a la dirección negativa.$i^2 = -1$La razón... no es misteriosa, sólo dos cuartas partes de la rotación se componen en medio de la rotación.

Esto explica por qué el número de veces se extiende en el campo de la ingeniería. Cualquier objeto de rotación, como las ondas electromagnéticas, el estado cuántico, la oscilación de señales y el código de posición, puede ser descrito por el número de veces en la naturaleza.

### 复指数与三角函数 (funciones complejas frente a las trigonómétricas)

Antes de que apareciera la fórmula, el ingeniero escribió un mensaje.$A \cos(\omega t + \phi)$, entre ellos $A$Para la ampliación,$\omega$Por la frecuencia,$\phi$Por esta razón, el número de números de la línea de un punto es igual a un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto de un punto.

Usado para indicar el mismo signo$A e^{i(\omega t + \phi)}$◊ dos señales de aumento es dos números de aumento; ◊ multiplicidad ◊ modulación) es el modo de aumento ◊ angle de aumento; ◊ movimiento de cambios en la forma de aumento; ◊ movimiento de cambios en la forma de la forma de aumento ◊

Todo el campo del procesamiento de señales se ha vuelto a recurrir a la teoría de los números, porque la expresión matemática es más simple.

###                                                                                                                                                                                                                                                               

**正弦位置编码（Sinusoidal Positional Encodings）**, de la original Transformer 论文:

```math
\begin{aligned}
PE(pos, 2i) &= \sin\left(pos / 10000^{2i/d}\right) \\
PE(pos, 2i+1) &= \cos\left(pos / 10000^{2i/d}\right)
\end{aligned}
```

Sin y cos se comparan en la parte real y la parte falsa de los índices de repetición de diferentes frecuencias. Cada frecuencia para la codificación de la posición proporciona una diferente resolución.

**旋转位置嵌入（RoPE）**Más adelante: se obviamente se hará una consulta de velocidad de giro (Query) y de velocidad de giro (Key) multiplicada por la cantidad de rotando la matriz. Dos palabras.

| 运算 | 代数形式 | 几何意义 |
|-----------|---------------|-------------------|
| 加法 | $(a+c) + (b+d)i$ | 平面内的向量相加 |
| 乘法 | $(ac-bd) + (ad+bc)i$ | 旋转与缩放 |
| 共轭 | $a - bi$ | 关于实轴反射 |
| 模 | $\sqrt{a^2 + b^2}$ | 到原点的距离 |
| 相位 | $\mathop{\mathrm{atan2}}(b, a)$ | 相对实轴正方向的角度 |
| 除法 | 乘以共轭 | 反向旋转并重新缩放 |
| 幂 | $r^n e^{in\theta}$ | 旋转 $n$ 次，缩放 $r^n$ 倍 |

```mermaid
graph LR
    subgraph "单位圆"
        direction TB
        U1["e^(i*0) = 1"] -.-> U2["e^(i*pi/2) = i"]
        U2 -.-> U3["e^(i*pi) = -1"]
        U3 -.-> U4["e^(i*3pi/2) = -i"]
        U4 -.-> U1
    end
    subgraph "应用"
        A1["欧拉公式：<br/>e^(i*theta) = cos + i*sin"]
        A2["DFT 使用单位根：<br/>e^(2*pi*i*k/N)"]
        A3["RoPE 使用旋转：<br/>q * e^(i*m*theta)"]
    end
    U1 --> A1
    U1 --> A2
    U1 --> A3
```

```figure
roots-of-unity
```

## 动手实现(Construirlo)

### 第 1 步:Complex 类(Pase 1: Clase compleja)

构建 复数类,支持算术运算、模、相位,以及直角坐标形式与极坐标形式之间的转换――

```python
import math

class Complex:
    def __init__(self, real, imag=0.0):
        self.real = real
        self.imag = imag

    def __add__(self, other):
        return Complex(self.real + other.real, self.imag + other.imag)

    def __mul__(self, other):
        r = self.real * other.real - self.imag * other.imag
        i = self.real * other.imag + self.imag * other.real
        return Complex(r, i)

    def __truediv__(self, other):
        denom = other.real ** 2 + other.imag ** 2
        r = (self.real * other.real + self.imag * other.imag) / denom
        i = (self.imag * other.real - self.real * other.imag) / denom
        return Complex(r, i)

    def magnitude(self):
        return math.sqrt(self.real ** 2 + self.imag ** 2)

    def phase(self):
        return math.atan2(self.imag, self.real)

    def conjugate(self):
        return Complex(self.real, -self.imag)
```

### Paso 2: Conversión polar y fórmula de Euler)

```python
def to_polar(z):
    return z.magnitude(), z.phase()

def from_polar(r, theta):
    return Complex(r * math.cos(theta), r * math.sin(theta))

def euler(theta):
    return Complex(math.cos(theta), math.sin(theta))
```

验证:`euler(theta).magnitude()`应始终为 1.0;`euler(0)`应得到 (1, 0);`euler(pi)`应得到 (-1, 0)

### Paso 3: Rotación)

¿ Qué ?$(x, y)$旋转 $\theta$角, sólo necesita una vez repetido

```python
point = Complex(3, 4)
rotated = point * euler(math.pi / 4)
```

模保持不变, sólo el ángulo cambia.

### 第 4 步:用复数运算实现 DFT(Pase 4: DFT de la aritmética compleja)

```python
def dft(signal):
    N = len(signal)
    result = []
    for k in range(N):
        total = Complex(0, 0)
        for n in range(N):
            angle = -2 * math.pi * k * n / N
            total = total + Complex(signal[n], 0) * euler(angle)
        result.append(total)
    return result
```

Es el .$O(N^2)$De DFT.$X[k]$Todo es un ejemplo de señal multiplicado por el total de las unidades de base.

### 第 5 步:逆 DFT(Pase 5: DFT inverso)

逆 DFT 根据频谱重建原信号──与正向 DFT 相比, sólo se necesita cambiar los símbolos del índice,并除以 $N$¿Qué es eso?

```python
def idft(spectrum):
    N = len(spectrum)
    result = []
    for n in range(N):
        total = Complex(0, 0)
        for k in range(N):
            angle = 2 * math.pi * k * n / N
            total = total + spectrum[k] * euler(angle)
        result.append(Complex(total.real / N, total.imag / N))
    return result
```

Esto ha logrado una reconstrucción perfecta. Primero se aplica DFT, reaplicado en cambio de dispersión, en cambio se puede recuperar el señal original en el rango de precisión del aparato, sin perder ningún dato.

### 第 6 步:单位根(Pase 6: Raíces de la unidad)

```python
def roots_of_unity(N):
    return [euler(2 * math.pi * k / N) for k in range(N)]
```

验证 dos características:
- Cada raíz tiene un modo de hacer.
- Todos los demás$N$个根的和为零, porque se oponen mutuamente por su semejanza.

Es esta la naturaleza que hace que la DFT sea opuesta.

## 实际应用(Use It)

Python 内置复数支持,字面量 `j`Muestra la cantidad de unidades.

```python
z = 3 + 2j
w = 1 + 4j

print(z + w)
print(z * w)
print(abs(z))

import cmath
print(cmath.phase(z))
print(cmath.exp(1j * cmath.pi))
```

对于数组,numpy 原生支持复数:

```python
import numpy as np

z = np.array([1+2j, 3+4j, 5+6j])
print(np.abs(z))
print(np.angle(z))
print(np.conj(z))
print(np.real(z))
print(np.imag(z))

signal = np.sin(2 * np.pi * 5 * np.linspace(0, 1, 128))
spectrum = np.fft.fft(signal)
freqs = np.fft.fftfreq(128, d=1/128)
```

## 交付成果(Envío)

运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/complex_numbers.py`O `npx tsx code/complex_numbers.ts`, generado`outputs/skill-complex-arithmetic.md`¿Qué es eso?

## 练习(Ejercicios)

1. **手算复数。**计算 $(2 + 3i)(4 - i)$,并用代码验证――然后计算 $(5 + 2i) / (1 - 3i)$En la replanada se dibujan dos resultados, comprobando si el método multiplicador ha realizado la rotación y la reducción del primer número

2. **旋转序列。**Desde el punto$(1, 0)$开始,连续乘以 $e^{i\pi/6}$十二次──验证经过 12次乘法后回到 $(1, 0)$Imprimir los estándares de cada paso, confirmar que se componen de 12 caras.

3. **已知信号的 DFT。** Crear $\sin(2\pi \cdot 3t)$Con$0.5 \sin(2\pi \cdot 7t)$之和的信号,在 32 个点采样中――运行你的DFT,验证幅度谱在频率 3 和 7 处有峰,且频率 7 处的峰高为频率 3 处的一半――

4. **单位根可视化。**計算 8 次单位根,验证它们的和为零.$e^{2\pi i/8}$Todo lo que tienes es una raíz.

5. **与旋转矩阵等价。**Para 10 ángulos y 10 puntos de la rotatoria, el resultado es el mismo que el de la rotatoria de la matriz de 2x2 ∞.

### 提示(Intigo)

**练习 1。**Uso $i^2 = -1$¿Qué es esto?$1 + 3i$计算除法──用 `Complex(2, 3) * Complex(4, -1)`检查乘积:其 `magnitude()` debe ser igual a la multiplicidad de dos modus, y `phase()`必須等於兩相位之和──

**练习 2。**Uso `euler(math.pi / 6)`构建步进旋转并连乘 12次──每一步都检查模模保持为1 且角增加30 度──最终点必须落在距离 (1, 0) 约1e-12的范围内──

**练习 3。**¿ Qué ?$t = n/32$构建时间点并调用 `dft`◊ sólo observa la caja de frecuencia de 0 a 15, ya que la mitad superior es el espejo.$A$La verdadera onda está en la segunda.$k$号频率箱的幅值为 $AN/2$, por lo tanto, el número 3 de frecuencia de caja es de aproximadamente 16, el número 7 es de aproximadamente 8.

**练习 4。**调用                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `roots_of_unity(8)`No se trata de todas las raíces y: y de los modelos deben acercarse a 0. Cada raíces se extirpará antes de una raíces, cada resultado de la inspección es igual a `euler(2 * math.pi / 8)`¿Qué es eso?

**练习 5。**旋转矩阵为 [cos t, -sin t], [sin t, cos t]]──对每个角度和点计算 `euler(t) * Complex(x, y)`Y la cuota multiplicada, y luego registrar el máximo de diferencia absoluta.$10^{-15}$¿Qué es eso?

## 关键术语(Términos clave)

| 术语 | 含义 |
|------|---------------|
| 复数（Complex Number） | 形如 $a + bi$ 的数，$a$ 为实部，$b$ 为虚部，$i^2 = -1$ |
| 虚数单位（Imaginary Unit） | 由 $i^2 = -1$ 定义的数 $i$。并非哲学意义上的虚构，它是旋转算子 |
| 复平面（Complex Plane） | x 轴为实轴、y 轴为虚轴的二维平面，也称 Argand 平面 |
| 幅值/模（Magnitude/Modulus） | 到原点的距离：$\sqrt{a^2 + b^2}$，记为 $\lvert z \rvert$ |
| 相位/辐角（Phase/Argument） | 相对实轴正方向的角度：$\mathop{\mathrm{atan2}}(b, a)$，记为 $\arg(z)$ |
| 共轭（Conjugate） | 关于实轴的镜像：$a + bi$ 的共轭为 $a - bi$ |
| 极坐标形式（Polar Form） | 将 $z$ 表示为 $r e^{i\theta}$，而非 $a + bi$，使乘法更容易 |
| 欧拉公式（Euler's Formula） | $e^{i\theta} = \cos\theta + i \sin\theta$，连接指数函数与三角函数 |
| 相量（Phasor） | 表示正弦信号的旋转复数 $e^{i\omega t}$ |
| 单位根（Roots of Unity） | 从 $k = 0$ 到 $N-1$ 时的 $N$ 个复数 $e^{2\pi i k/N}$，即单位圆上等距分布的 $N$ 个点 |
| 离散傅里叶变换（DFT） | 使用单位根，将信号分解为复正弦分量 |
| 旋转位置嵌入（RoPE） | 使用复数乘法在 Transformer 注意力中编码相对位置 |

## 延伸阅读(Lea más)

- [欧拉公式的直观介绍（Visual Introduction to Euler's Formula）](https://betterexplained.com/articles/intuitive-understanding-of-eulers-formula/)No hay necesidad de un símbolo pesado para establecer una geometría.
- [Su 等：RoFormer（2021）](https://arxiv.org/abs/2104.09864): proponer el uso de la posición de la rotación de la cantidad de veces
- [Vaswani 等：注意力就是你所需要的一切（Attention Is All You Need，2017）](https://arxiv.org/abs/1706.03762)Contenido original de la transformer 论文
- [3Blue1Brown：用入门群论理解欧拉公式（Euler's formula with introductory group theory）](https://www.youtube.com/watch?v=mvmuCPvRoWQ): directorio explicación $e^{i\pi} = -1$De las causas
- [Needham：复分析的可视化方法（Visual Complex Analysis）](https://global.oup.com/academic/product/visual-complex-analysis-9780198534464): El número de las presentaciones más destacadas, contiene un gran número de perspectivas
- [Strang：线性代数导论第 10 章（Introduction to Linear Algebra, Ch. 10）](https://math.mit.edu/~gs/linearalgebra/): en línea y características de valor en el contexto de la introducción de la cantidad
