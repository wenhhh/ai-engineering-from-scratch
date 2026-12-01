# Número de datos y datos de datos

> El número de puntos es un abstracto de detalles de la base de la exposición.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 1，第 01-04 课
**Time:** ~120 分钟

## 学习目标 (Objetivos de aprendizaje)

- Utiliza técnicas de deducción de valor máximo, para lograr un valor constante de la cantidad de softmax y para el número y el índice (Log-Sum-Exp)
- 识别浮点运算中的上溢(Overflow) 、下溢(Underflow) y katastrof难性消减(Cancelación catastrófica)
- Utilización de un centro limitado de diferencias finitas centradas)
- 解释训练为何更倾向于bfloat16而不是float16,以及损失缩放 (Loss Scaling) Cómo prevenir la gradación

## 问题(El problema)

模型训练了三个小时,损失突然变成了NN――你加一条印印语句: 九千步的逻辑值 (Logits) 恢复正常, 九千步变成了`inf`, hasta el 9 de 002 paso, todos los niveles se hicieron.`nan`, el entrenamiento ha fallado por completo.

 Otra situación: el modelo ha completado el entrenamiento, pero la tasa de precisión es inferior al 2% de lo que afirma el artículo.  Usted ha revisado todo: arquitectura, superparámetros, datos y coincidencias.  El problema es que el artículo utiliza float32, mientras que usted usa float16, pero no se reduce correctamente.

Otra vez, por ejemplo: tu de cero realización de la operación  pérdida                                                                                                                                                                                                                                                      `inf`Por eso.`exp(100)`超越 float32 的表示范围,softmax 上溢了──每机器学习(机器学习,ML) 框架都用两行代码的技巧处理这个问题,而你此前不知道它的存在──

La estabilidad de valores no es una preocupación teórica, sino que decide si un entrenamiento es un éxito o un fracaso silencioso.

## 核心概念 (El concepto)

### IEEE 754: Computer cómo almacenar números reales (IEEE 754: Cómo almacenan los números reales en computadoras)

计算机遵循 IEEE 754 标准,将实数存储为浮点值──浮点数由三部分组成:符号位(Sign Bit)、指数(Exponent) 和尾数(Mantissa,也称 Significand)。

```text
Float32 布局（共 32 位）：
[1 位符号] [8 位指数] [23 位尾数]

Value = (-1)^sign * 2^(exponent - 127) * 1.mantissa
```

尾数决定精度 (en inglés: final number decides precision) (en inglés: final number decides precision) (en inglés: final number decides precision) (en inglés: final number decides precision) (en inglés: final number decides precision) (en inglés: final number decides precision) (en inglés: final number decides precision) (en inglés: final number decides precision) (en inglés: final number decides precision) (en inglés: final number decides precision) (en inglés: final number decides precision) (en inglés: final number decides precision) (en inglés: final number decides precision) (en inglés: final number decides precision) (en inglés: number decides precision) (en el número puede tener más o más o más) (en inglés:

```text
格式       位数   指数位    尾数位    十进制有效位数   范围（近似）
float64    64     11        52        ~15-16          +/- 1.8e308
float32    32     8         23        ~7-8            +/- 3.4e38
float16    16     5         10        ~3-4            +/- 65,504
bfloat16   16     8         7         ~2-3            +/- 3.4e38
```

float32 tiene una precisión de 7 bits en el sistema. Esto significa que puede distinguir entre 1.0000001 y 1.0000002, pero no puede distinguir entre 1.00000001 y 1.00000002 .

float16 ≈ 3 bits de precisión, el máximo de poder de expresión es 65,504 ⋅ para el aprendizaje automático que supera con frecuencia este valor de lógica, gradiente y activación, este límite superior es preocupante.

bfloat16 es un programa propuesto por Google para el tema float16                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             

### ¿Por qué 0.1 + 0.2 != 0.3 ?¿Por qué 0.1 + 0.2 != 0.3)

El valor 0.1  no puede utilizar el número de puntos de flotación de forma de forma exacta.

```text
0.1 的二进制形式 = 0.0001100110011001100110011...（无限循环）
```

Float32 se dividirá en 23 puntos, el valor de almacenamiento será de aproximadamente 0.100000001490116―, similar a la tierra, 0.2 del valor de almacenamiento será de aproximadamente 0.200000002980232―, y el valor de almacenamiento será de 0.300000004470348, en lugar de 0.3.

```text
在 Python 中：
>>> 0.1 + 0.2
0.30000000000000004

>>> 0.1 + 0.2 == 0.3
False
```

Esto es importante para el aprendizaje automático, porque:

1.  similar `if loss < threshold`Las pérdidas de comparación pueden dar resultados erróneos
2. 累加大量小数值 (se puede añadir un gran número de números)
3. Si usaste`==`Comparar con los resultados de los estudios y los resultados de los estudios de probabilidad

修复方法: no lo uses `==`Por lo tanto, el número de puntos de uso es de aproximadamente un millón.`abs(a - b) < epsilon`O `math.isclose()`¿Qué es eso?

### 灾难性消减 (Cancelación catastrófica)

Cuando el número de puntos de venta casi igual se reduce, los números válidos se desacompanan, y el resto se convierte en números de alto nivel.

```text
a = 1.0000001    （在 float32 中存储为 1.00000011920929）
b = 1.0000000    （在 float32 中存储为 1.00000000000000）

真实差值：        0.0000001
计算结果：        0.00000011920929

相对误差：19.2%
```

Una reducción de la aplicación produce un error relativo del 19% en el aprendizaje automático, y se encuentra con este problema:

- ¿ Qué ?$\mathbb{E}[x^2] - \mathbb{E}[x]^2$ calcular el promedio de datos muy grande, en este momento $\mathbb{E}[x]$Es muy grande .
-  2 probabilidades de comparación con el número
- Utilización de un pequeño epsilon  calcular limitada diferenciación

修复方法: Modify writing formula, avoid two very large and almost similar numbers by decreasing. 修复方法: evitar dos grandes y casi iguales números por reducción. 修复方法: evitar dos grandes y casi iguales números por reducción. 修复方法: evitar dos grandes y casi iguales números por reducción. 修复方法: evitar dos grandes y casi iguales números por reducción. 修复方法: evitar dos grandes y casi iguales números por reducción. 修复方法: evitar dos grandes y casi iguales números por reducción. 修复方法: evitar dos grandes y casi iguales números por reducción. 修复方法: evitar dos grandes y casi iguales números por reducción. 修复方法: evitar dos grandes y casi iguales números por reducción.

### (Sobreflujo y Bajoflujo)

结果大到无法表示时发生上溢;结果过小, es decir, que el número correcto mínimo que se puede expresar se acerca a cero, se produce bajo溢.

```text
Float32 边界：
  最大值：  3.4028235e+38
  最小正数（正规数）：1.175e-38
  最小正数（非正规数）：1.401e-45
  上溢：任何 > 3.4e38 的数变成 inf
  下溢：任何 < 1.4e-45 的数变成 0.0
```

`exp()`La función es la principal fuente de aprendizaje automático:

```text
exp(88.7)  = 3.40e+38   （勉强在 float32 范围内）
exp(89.0)  = inf         （上溢）
exp(-87.3) = 1.18e-38   （仅略高于下溢边界）
exp(-104)  = 0.0         （下溢为零）
```

`log()`La función está en otra dirección:

```text
log(0.0)   = -inf
log(-1.0)  = nan
log(1e-45) = -103.3      （正常）
log(1e-46) = -inf        （输入下溢为 0，然后 log(0) = -inf）
```

En el aprendizaje de máquina,`exp()`En el cálculo de la probabilidad, el índice de velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de la velocidad de velocidad de la velocidad de la velocidad de velocidad de la velocidad de la velocidad de velocidad de la velocidad de velocidad de la velocidad de velocidad de la velocidad de velocidad de la velocidad de velocidad de la velocidad de velocidad de la velocidad de velocidad de velocidad de la velocidad de velocidad de velocidad de la velocidad de velocidad de la velocidad de velocidad de la velocidad de velocidad de velocidad de la velocidad de velocidad de velocidad de velocidad de la velocidad de velocidad de velocidad de velocidad de la velocidad de velocidad de la velocidad de velocidad de velocidad de velocidad de velocidad de velocidad de velocidad de velocidad de la velocidad de velocidad de velocidad de velocidad de velocidad de velocidad de velocidad de velocidad de velocidad de velocidad de velocidad de velocidad de velocidad de velocidad de velocidad de velocidad de velocidad de velocidad de velocidad de velocidad de velocidad de velocidad de velocidad de velocidad de velocidad de velocidad de velocidad de velocidad de velocidad de velocidad de velocidad de velocidad de velocidad de velocidad de velocidad de velocidad de velocidad de velocidad de velocidad`log()`Se trata de un grupo de personas que se encuentran en el centro de la investigación.`log(exp(x))`¿Dónde puede haber un error?

### Para el número y la técnica de la indicación (El truco de registro-suma-exp)

直接计算 `log(sum(exp(x_i)))`存在数值风险── arbitrario `x_i`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `exp(x_i)`En el fondo todo lo que hay.`x_i`Todos los números negativos son muy pequeños.`exp(x_i)`La ciudad se llenó de cero.`log(0)`Sí `-inf`¿Qué es eso?

技巧是: 取指数前先减去最大值──

```math
\log\left(\sum_i \exp(x_i)\right) = \max(x) + \log\left(\sum_i \exp(x_i - \max(x))\right)
```

El principio es:`max(x)`后, el máximo índice de función de valor es `exp(0) = 1`, imposible de superar. En la demanda y en la demanda hay al menos un elemento de 1, por lo que el total y al menos uno.`log(1) = 0`, imposible por la baja y conseguir `-inf`¿Qué es eso?

 prueba:

```math
\begin{aligned}
& \log\left(\sum_i \exp(x_i)\right) \\
&= \log\left(\sum_i \exp(x_i - c + c)\right) && \text{(add and subtract } c\text{)} \\
&= \log\left(\sum_i \exp(x_i - c) \cdot \exp(c)\right) && (\exp(a+b) = \exp(a) \cdot \exp(b)) \\
&= \log\left(\exp(c) \cdot \sum_i \exp(x_i - c)\right) && \text{(factor out } \exp(c)\text{)} \\
&= c + \log\left(\sum_i \exp(x_i - c)\right) && (\log(a \cdot b) = \log(a) + \log(b))
\end{aligned}
```

设 `c = max(x)`, que se puede eliminar.

Esta técnica es visible en todas partes en el aprendizaje automático:
- Softmax 归一化
- 交叉损失计算 交叉损失计算 交叉损失计算 交叉损失计算 交叉损失计算 交叉损失计算 交叉损失计算
- Probabilidad de probabilidad de los números en el modelo de secuencias
- 高斯混合(Mixura de Gaussianos)
- 变分推断(Inferencia de variación)

### ¿Por qué Softmax  necesita reducir el máximo valor ?

Softmax se convertirá en la probabilidad:

```math
\mathop{\mathrm{softmax}}(x_i) = \frac{\exp(x_i)}{\sum_j \exp(x_j)}
```

No utilizar este método, el valor lógico [100, 101, 102] causará sobre sobre:

```text
exp(100) = 2.69e43
exp(101) = 7.31e43
exp(102) = 1.99e44
sum      = 2.99e44

2.69e43 > 3.4e38，即 float32 的最大值，因此每一项都会上溢。
exp(88.7) 已经达到 float32 的极限。
在 float32 中，exp(100) = inf。
```

Utiliza este método, menos el máximo x = 102:

```text
exp(100 - 102) = exp(-2) = 0.135
exp(101 - 102) = exp(-1) = 0.368
exp(102 - 102) = exp(0)  = 1.000
sum = 1.503

softmax = [0.090, 0.245, 0.665]
```

La probabilidad es la misma, pero el cálculo se vuelve seguro.

### NaN 与 Inf:检测和预防(NaN y Inf: Detección y Prevención)

`nan`(非数, No es un número) y `inf`(无穷大,Infinity) 会在计算中不断传播――梯度更新中一个 `nan`Así que el poder cambiará.`nan`, y luego cada salida se cambia`nan`❖ El entrenamiento sólo necesita un paso para que falle.

`inf`El modo de producirse:
- Para un gran número de correctos`exp()`
- Más allá de:`1.0 / 0.0`
- 累加中                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          `float32`Por encima

`nan`El modo de producirse:
- `0.0 / 0.0`
- `inf - inf`
- `inf * 0`
-                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              `sqrt()`
-                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              `log()`
-  cualquier cosa que se haya relacionado `nan`El cálculo

检测:

```python
import math

math.isnan(x)       # x 为 nan 时返回 True
math.isinf(x)       # x 为 +inf 或 -inf 时返回 True
math.isfinite(x)    # x 既不是 nan 也不是 inf 时返回 True
```

 estrategia de prevención:

1.  limitación `exp()`El alcance de entrada:`exp(clamp(x, -80, 80))`
2. En la sección de la letra:`x / (y + 1e-8)`
3. En el`log()`Ingresar en el Epsilon:`log(x + 1e-8)`
4. Usar estabilidad para lograr la aplicación de la norma de la norma de la norma de la norma de la norma de la norma de la norma de la norma de la norma de la norma de la norma de la norma de la norma de la norma
5. Uso de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla de la talla
6. 调试时在每次前向传播后检查 `nan`- ¿ Qué ?`inf`

### Número de datos de datos y datos de datos

La diferencia entre la diferencia de la distribución y la diferencia de la distribución puede existir en la probabilidad de que se produzcan deficiencias.

En el centro de la diferencia:

```math
\frac{df}{dx} \approx \frac{f(x + h) - f(x - h)}{2h}
```

Su error es de$O(h^2)$, lejos de sólo .$O(h)$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $(f(x+h) - f(x)) / h$¿Qué es eso?

选择 $h$Cuando la congregación provoca una inestabilidad, las pequeñas producen una desastresidad que disminuye los resultados.`h = 1e-5`¿ Qué ?`1e-7`¿Qué es eso?

检查方法: Diferencias en relación entre la escala de resolución y la escala de valores.

```math
\text{relative\_error} = \frac{\lvert \text{grad}_{\text{analytical}} - \text{grad}_{\text{numerical}} \rvert}{\max(\lvert \text{grad}_{\text{analytical}} \rvert, \lvert \text{grad}_{\text{numerical}} \rvert, 10^{-8})}
```

经验规则:
- Relativo_error < 1e-7: ideal, gradiente correcto
- Relativo_error < 1e-5: aceptable,大概正确
- error relativo > 1e-3: existen problemas
- relativo_error > 1: gradiente completamente error

 Implementar nuevas funciones de nivel o pérdida, siempre revisar la escala.`torch.autograd.gradcheck()`¿Qué es eso?

### 混合精度训练(Trenamiento de precisión mixta)

现代图形处理器 (GPU) 配有专用硬件 Tensor Cores,计算 float16 矩阵乘法比 float32 快 2-8 倍──混合精度训练利用了这一点:

```text
1. 维护 float32 权重主副本
2. 使用 float16 前向传播（速度快）
3. 使用 float32 计算损失（防止上溢）
4. 使用 float16 反向传播（速度快）
5. 将梯度缩放至 float32
6. 更新 float32 主权重
```

纯浮16 训练的问题在于,梯度通常很小(1e-8或更小) ――Float16 会将低于约 ~6e-8 的值下溢为零──所有梯度更新都为零,模型便停止学习──

修复方法是损失缩放:

```text
1. 将损失乘以较大的缩放因子（如 1024）
2. 反向传播计算 (loss * 1024) 的梯度
3. 所有梯度增大为 1024 倍（推到 float16 下溢边界之上）
4. 更新权重前，将梯度除以 1024
5. 最终效果：更新相同，但不再下溢
```

动态损失缩放 (Dynamic Loss Scaling) auto-ajuste de la reducción de los factores, inicialmente utilizar un mayor valor (65536); si la escala de la reducción es de`inf`, ¡¡¡ ¡¡ ¡¡ ¡¡ ¡¡ ¡¡ ¡¡ ¡¡ ¡¡¡ ¡¡¡ ¡¡¡ ¡¡¡ ¡¡¡¡ ¡¡¡ ¡¡¡¡ ¡¡¡¡ ¡¡¡¡ ¡¡¡¡¡ ¡¡¡¡ ¡¡¡¡¡¡¡ ¡¡¡¡¡¡¡ ¡¡¡¡¡¡¡¡ ¡¡¡¡¡¡¡ ¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡ ¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡$N$步都没有上溢,就翻倍――

### bfloat16 vs float16: ¿por qué entrenar mejor para bfloat16(bfloat16 vs float16: por qué bfloat16 gana para entrenar)

```text
float16:   [1 位符号] [5 位指数]  [10 位尾数]
bfloat16:  [1 位符号] [8 位指数]  [7 位尾数]
```

float16 精度更高(尾数 10 位,而不是 7 位), pero el alcance limitado(máximo valor ~65,504)。bfloat16 精度更低, alcance却与 float32 相同(máximo valor ~3.4e38)。

对于神经网络训练:

-  cuando el entrenamiento se produce en el punto máximo, el valor activado y el valor lógico suelen superar los 65,504 .
- float16 需要损失缩放,bfloat16 normalmente no es necesario, ya que su alcance cubre el nivel de escala de la escala.
- bfloat16 es el simple corte de float32: dejar el número de finales en los 16 puntos bajos.

推理(Inferencia) en el número de valores tiene un límite, la precisión es más importante, por lo que tendemos a usar float16; entrenamiento más de importancia, por lo que tendemos a usar bfloat16;.

### 梯度裁剪 (Clip de gradiente)

梯度经过多层时指数增长,就会出现梯度爆炸 (explosión de gradientes), que se encuentra en red de red neural recurente (RNN)  red profunda y transformador.

两种剪剪方式:

**按值裁剪（Clip by Value）：**独立限制每个梯度元素的范围──

```text
grad = clamp(grad, -max_val, max_val)
```

Este método es simple, pero puede cambiar la dirección del gradiente.

**按范数裁剪（Clip by Norm）：**缩放整个梯度向量, haciendo que su范数不超过值.

```text
if ||grad|| > max_norm:
    grad = grad * (max_norm / ||grad||)
```

Esto se mantendrá en la dirección de la escala.`torch.nn.utils.clip_grad_norm_()`Está hecho así, también es un estándar.

典型值:Transformer 使用 `max_norm=1.0`,强化学习(Refuerzo de aprendizaje,RL) uso `max_norm=0.5`, más sencillo de uso de la red `max_norm=5.0`¿Qué es eso?

El corte de gradiente no es un complemento temporal, sino un mecanismo de seguridad.

### 作为数值稳定器的归一化层(Normalización de las capas como estabilizadores numéricos)

批量归归一化 (Batch Normalization) 层归归一化 (Layer Normalization) y均方根归归一化 (Root Mean Square Normalization, RMS Normalization) se suelen presentar como medios de normalización para ayudar a entrenar a la recepción.

 Cuando no se reúne, el valor activado puede aumentar o disminuir después de varias capas:

```text
第 1 层：数值范围 [0, 1]
第 5 层：数值范围 [0, 100]
第 10 层：数值范围 [0, 10,000]
第 50 层：数值范围 [0, inf]
```

 归结在每层重新对激活值进行中心化和缩缩:

```math
\mathop{\mathrm{LayerNorm}}(x) = \frac{x - \mathop{\mathrm{mean}}(x)}{\mathop{\mathrm{std}}(x) + \epsilon} \cdot \gamma + \beta
```

`epsilon`(normalmente para 1e-5) evitar que todos los valores activados de la fase aparezcan simultáneamente de un elemento de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de la parte de`gamma`Y `beta`让网络恢复它需要的任意尺度──

Esto permite que el valor numérico de toda la red se mantenga en un rango seguro, al mismo tiempo que se evita la explosión de la tasa de propagación de la red y la de la red de transmisión de la red.

### 常见机器学习数值缺陷(Común ML Bugs Numerical)

**缺陷：几个训练轮次后，损失变成 NaN。**
原因: el valor lógico se vuelve demasiado grande, suavemax arriba; o la tasa de aprendizaje demasiado alta, el peso se desvanece.
修复: utilizar estabilización softmax (), reducir la tasa de aprendizaje,

**缺陷：损失停留在 log(num_classes)。**
原因: modelo de salida cerca de la probabilidad media. Esto significa normalmente que la gradiencia desaparece, o el modelo no tiene ninguna aprendizaje.
修复: Recherche de datos etiquetado si es correcto, verification loss function, ReLU de recheque perdido en vida.

**缺陷：验证准确率比预期低 1-3%。**
原因: Mixed precision no se asocia correctamente los perdidos reducidos.
修复: activar movimiento de pérdida reducida, o cambiar a float16

**缺陷：某些层的梯度范数为 0.0。**
原因:ReLU 神经元失活 (((所有输入都为负), o flotando16 下溢。
修复: utilizar LeakyReLU o GELU, usar gradiente reducido,

**缺陷：模型在一个 GPU 上正常，在另一个上得到不同结果。**
原因:浮点累加序不确定── GPU en diferentes hardware no se encuentra en diferentes ordenes de búsqueda y, mientras que浮点加法 no se encuentra en la combinación de las leyes──
修复: acepta小差异(1e-6), o configuración `torch.use_deterministic_algorithms(True)`Y no acepta la pérdida de velocidad.

**缺陷：损失计算中的 `exp()` 返回 `inf`。**
原因:未经减减最大值处理,就将原始逻辑值传给 `exp()`¿Qué es eso?
修复: uso interno de técnicas de parámetros y índices`torch.nn.functional.log_softmax()`¿Qué es eso?

**缺陷：从 float32 切换到 float16 后训练发散。**
原因:float16 无法表示低于 6e-8 的梯度幅值,或高于 65,504 的激活值──
修复: utilizar con pérdida reducida de la precisión mezclada automática, AMP), o modificar con float16。

```figure
logsumexp-stability
```

## 动手实现(Construirlo)

### 第 1 步:演示浮点精度限制(Pase 1: Demostrar los límites de precisión de punto flotante)

```python
print("=== Floating Point Precision ===")
print(f"0.1 + 0.2 = {0.1 + 0.2}")
print(f"0.1 + 0.2 == 0.3? {0.1 + 0.2 == 0.3}")
print(f"Difference: {(0.1 + 0.2) - 0.3:.2e}")
```

### Paso 2: Implementar la ingenuidad frente a la estabilidad de la suavidad

```python
import math

def softmax_naive(logits):
    exps = [math.exp(z) for z in logits]
    total = sum(exps)
    return [e / total for e in exps]

def softmax_stable(logits):
    max_logit = max(logits)
    exps = [math.exp(z - max_logit) for z in logits]
    total = sum(exps)
    return [e / total for e in exps]

safe_logits = [2.0, 1.0, 0.1]
print(f"Naive:  {softmax_naive(safe_logits)}")
print(f"Stable: {softmax_stable(safe_logits)}")

dangerous_logits = [100.0, 101.0, 102.0]
print(f"Stable: {softmax_stable(dangerous_logits)}")
# softmax_naive(dangerous_logits) 会返回 [nan, nan, nan]
```

### Paso 3: Implementar un log-sum-exp estable

```python
def logsumexp_naive(values):
    return math.log(sum(math.exp(v) for v in values))

def logsumexp_stable(values):
    c = max(values)
    return c + math.log(sum(math.exp(v - c) for v in values))

safe = [1.0, 2.0, 3.0]
print(f"Naive:  {logsumexp_naive(safe):.6f}")
print(f"Stable: {logsumexp_stable(safe):.6f}")

large = [500.0, 501.0, 502.0]
print(f"Stable: {logsumexp_stable(large):.6f}")
# logsumexp_naive(large) 返回 inf
```

### 第 4 步:实现稳定的交叉(4 步: Implementar la entropía cruzada estable)

```python
def cross_entropy_naive(true_class, logits):
    probs = softmax_naive(logits)
    return -math.log(probs[true_class])

def cross_entropy_stable(true_class, logits):
    max_logit = max(logits)
    shifted = [z - max_logit for z in logits]
    log_sum_exp = math.log(sum(math.exp(s) for s in shifted))
    log_prob = shifted[true_class] - log_sum_exp
    return -log_prob

logits = [2.0, 5.0, 1.0]
true_class = 1
print(f"Naive:  {cross_entropy_naive(true_class, logits):.6f}")
print(f"Stable: {cross_entropy_stable(true_class, logits):.6f}")
```

### 第 5 步:梯度检查(Pase 5: Verificación de grado)

```python
def numerical_gradient(f, x, h=1e-5):
    grad = []
    for i in range(len(x)):
        x_plus = x[:]
        x_minus = x[:]
        x_plus[i] += h
        x_minus[i] -= h
        grad.append((f(x_plus) - f(x_minus)) / (2 * h))
    return grad

def check_gradient(analytical, numerical, tolerance=1e-5):
    for i, (a, n) in enumerate(zip(analytical, numerical)):
        denom = max(abs(a), abs(n), 1e-8)
        rel_error = abs(a - n) / denom
        status = "OK" if rel_error < tolerance else "FAIL"
        print(f"  param {i}: analytical={a:.8f} numerical={n:.8f} "
              f"rel_error={rel_error:.2e} [{status}]")

def f(params):
    x, y = params
    return x**2 + 3*x*y + y**3

def f_grad(params):
    x, y = params
    return [2*x + 3*y, 3*x + 3*y**2]

point = [2.0, 1.0]
analytical = f_grad(point)
numerical = numerical_gradient(f, point)
check_gradient(analytical, numerical)
```

## 实际应用(Use It)

### 混合精度模拟 (simulación de precisión mixta)

```python
import struct

def float32_to_float16_round(x):
    packed = struct.pack('f', x)
    f32 = struct.unpack('f', packed)[0]
    packed16 = struct.pack('e', f32)
    return struct.unpack('e', packed16)[0]

def simulate_bfloat16(x):
    packed = struct.pack('f', x)
    as_int = int.from_bytes(packed, 'little')
    truncated = as_int & 0xFFFF0000
    repacked = truncated.to_bytes(4, 'little')
    return struct.unpack('f', repacked)[0]
```

### 梯度裁剪 (Cipado de grado)

```python
def clip_by_norm(gradients, max_norm):
    total_norm = math.sqrt(sum(g**2 for g in gradients))
    if total_norm > max_norm:
        scale = max_norm / total_norm
        return [g * scale for g in gradients]
    return gradients

grads = [10.0, 20.0, 30.0]
clipped = clip_by_norm(grads, max_norm=5.0)
print(f"Original norm: {math.sqrt(sum(g**2 for g in grads)):.2f}")
print(f"Clipped norm:  {math.sqrt(sum(g**2 for g in clipped)):.2f}")
print(f"Direction preserved: {[c/clipped[0] for c in clipped]} == {[g/grads[0] for g in grads]}")
```

### Detección de NaN/Inf

```python
def check_tensor(name, values):
    has_nan = any(math.isnan(v) for v in values)
    has_inf = any(math.isinf(v) for v in values)
    if has_nan or has_inf:
        print(f"WARNING {name}: nan={has_nan} inf={has_inf}")
        return False
    return True

check_tensor("good", [1.0, 2.0, 3.0])
check_tensor("bad",  [1.0, float('nan'), 3.0])
check_tensor("ugly", [1.0, float('inf'), 3.0])
```

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `code/numerical.py` Documento`code/numerical.ts`Es una versión portada de TypeScript que contiene la misma función y la misma demostración.

## 交付成果(Envío)

本课产 出:
- `code/numerical.py`Contiene: estabilización de la suavidad, parámetro y índice, intercambio, examen de gradiente y simulación de precisión mixta
- `outputs/prompt-numerical-debugger.md`: para el diagnóstico de la formación en el NaN/Inf y el número de problemas

Estos establecimientos se utilizarán de nuevo en la etapa 3  Construir un ciclo de entrenamiento                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         

## 练习(Ejercicios)

1. **灾难性消减。**Utiliza float32 和朴素公式 $\mathbb{E}[x^2] - \mathbb{E}[x]^2$計算 [1000000.0, 1000001.0, 1000002.0] 的方差,再用 Welford 在线算法计算──将误差与真实方差(0.6667) 对比──

2. **寻找精度边界。**En Python encontrar el mínimo correcto float32 valor `x`,使 `1.0 + x == 1.0`成立──这就是机器精度── Máquina Epsilon)──验证它与 `numpy.finfo(numpy.float32).eps`Un poco.

3. **对数和指数的边界情况。**Utilizaciones de la siguiente entrada `logsumexp_stable`函数: (a) 所有值相等; (b) 一个值远大于其余值; (c) 所有值都是很小的负数; (d) 1000) △验证它能在简单版本失败的情况下给出正确结果.

4. **检查神经网络层的梯度。**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `y = Wx + b` y su resolución contraria a la transmisión― 对一个3x2 权重矩阵,使用 `numerical_gradient`验证正确性──

5. **损失缩放实验。**模拟 float16 训练:创建范围为 [1e-9, 1e-3] 的随机梯度,转换为 float16,测量变为零的比例──然后应用损失缩放(乘以 1024),转换为 float16,缩放回来,再次测量零值比例──

### 提示(Intigo)

**练习 1。**En el cuadrado antes de uso`np.float32`转换 estos tres valores, y luego调用 `variance_naive`Y `welford_variance`◊ float32 中接近 $10^{12}$El número de valores es superior a 1, por lo que se espera que los resultados simples sean más elevados que 0,6667, mientras que el resultado de Welford es muy cercano.

**练习 2。**Desde`x = np.float32(1.0)`开始,在满足 `np.float32(1.0) + x != np.float32(1.0)`时不断减半──始终保持所有数值为 float32,然后将最后一个仍然能改变总和的值与 `numpy.finfo(numpy.float32).eps`(即 $2^{-23}$) en comparación.

**练习 3。**Previo pronóstico de cada resultado.$n$个相等的值 $c$, por el resultado$c + \ln n$ Para una situación de un valor grande, el resultado se acerca a ese valor  Para un valor de cerca de -1000, el resultado se acerca $-1000 + \ln n$, y`logsumexp_naive`¡ Regresaré !`-inf`, porque cada índice está por encima de 0

**练习 4。** Por las pérdidas $L$de la $y = Wx + b$,权重 $W$La escala es la escala de la escala y la escala de la escala.$x$La pérdida de la carga de los vehículos de transporte de vehículos de transporte de vehículos de transporte de vehículos de transporte de vehículos de transporte de vehículos de transporte de vehículos de transporte de vehículos de transporte de vehículos de transporte de vehículos de transporte de vehículos de transporte de vehículos de transporte de vehículos de transporte de vehículos de transporte de vehículos de transporte de vehículos de transporte de vehículos de transporte de vehículos de transporte de vehículos de transporte de transporte de vehículos de transporte de transporte de vehículos de transporte de transporte de vehículos de transporte de transporte de vehículos de transporte de transporte de vehículos de transporte de transporte de vehículos de transporte de transporte de vehículos de transporte de transporte de vehículos de transporte de transporte de vehículos de transporte de transporte de vehículos de transporte de transporte de vehículos de transporte de transporte de vehículos de transporte de transporte de transporte de vehículos de transporte de transporte de transporte de vehículos de transporte de transporte de por carretera.$W$de la función,调用 `numerical_gradient`, y transmitirá los dos resultados .`check_gradient`¿Qué es eso?

**练习 5。**Uso `10 ** np.random.uniform(-9, -3, n)`En la medida de la cantidad de valores, no se utiliza`np.float16`转换──Float16 无法保留低于约 $6 \times 10^{-8}$El valor de la expectativa es de que aproximadamente una cuarta parte de la expectativa de valor se cambie a cero antes de la reducción, mientras que la multiplicidad de 1024 casi no cambia a cero después.

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| IEEE 754 | “浮点标准” | 定义二进制浮点格式、舍入规则和特殊值（inf、nan）的国际标准。所有现代中央处理器（Central Processing Unit，CPU）与 GPU 都实现了它。 |
| 机器精度（Machine Epsilon） | “精度极限” | 给定浮点格式中，使 $1.0 + e \ne 1.0$ 成立的最小值 $e$。对 float32 约为 1.19e-7。 |
| 灾难性消减（Catastrophic Cancellation） | “减法导致精度损失” | 两个几乎相等的浮点数相减时，有效数字抵消，舍入噪声主导结果。 |
| 上溢（Overflow） | “数字太大” | 结果超出最大可表示值，变成 inf。exp(89) 会使 float32 上溢。 |
| 下溢（Underflow） | “数字太小” | 结果比最小可表示正数更接近零，变成 0.0。exp(-104) 会使 float32 下溢。 |
| 对数和指数技巧（Log-Sum-Exp Trick） | “先减去最大值” | 计算 $\log(\sum \exp(x))$ 时提出 $\exp(\max(x))$，防止上溢和下溢。用于 softmax、交叉熵与对数概率运算。 |
| 稳定 softmax（Stable Softmax） | “不会爆炸的 softmax” | 取指数前减去 $\max(\text{logits})$。结果在数值上相同，且不可能上溢。 |
| 梯度检查（Gradient Checking） | “验证反向传播” | 对比反向传播得到的解析梯度与有限差分得到的数值梯度，发现实现缺陷。 |
| 混合精度（Mixed Precision） | “Float16 前向，float32 反向” | 对速度关键运算使用低精度浮点数，对数值敏感运算使用高精度浮点数。典型加速比为 2-3 倍。 |
| 损失缩放（Loss Scaling） | “防止梯度下溢” | 反向传播前将损失乘以大常数，使梯度落在 float16 可表示范围内；更新权重前再除以同一常数。 |
| bfloat16 | “Brain 浮点格式（Brain Floating Point）” | Google 的 16 位格式，包含 8 位指数（与 float32 范围相同）和 7 位尾数（精度低于 float16）。训练时优先使用。 |
| 梯度裁剪（Gradient Clipping） | “限制梯度范数” | 缩放梯度向量，使其范数不超过阈值，防止梯度爆炸破坏权重。 |
| 非数（Not a Number，NaN） | “不是一个数” | 未定义运算（0/0、inf-inf、sqrt(-1)）产生的特殊浮点值，会传播到所有后续算术运算中。 |
| 无穷大（Infinity，Inf） | “无穷大” | 上溢或除零产生的特殊浮点值，组合运算可能产生 NaN（inf - inf、inf * 0）。 |
| 数值梯度（Numerical Gradient） | “暴力求导” | 计算 $f(x+h)$ 与 $f(x-h)$，将差值除以 $2h$ 来近似导数。速度慢，但用于验证可靠。 |

## 延伸阅读(Lea más)

- [每个计算机科学家都应了解的浮点运算知识（Goldberg，1991）](https://docs.oracle.com/cd/E19957-01/806-3568/ncg_goldberg.html)Contenido intenso pero completo
- [混合精度训练（Micikevicius 等，2018）](https://arxiv.org/abs/1710.03740)NVIDIA  propone float16  entrenamiento de pérdida de reducción de los trabajos
- [AMP：自动混合精度（PyTorch 文档）](https://pytorch.org/docs/stable/amp.html):PyTorch 混合精度实用指南
- [bfloat16 格式（Google Cloud TPU 文档）](https://cloud.google.com/tpu/docs/bfloat16)Google por qué TPU  seleccionar este formato
- [Kahan 求和（维基百科）](https://en.wikipedia.org/wiki/Kahan_summation_algorithm)Algorithms de reducción de los puntos de búsqueda y de reducción de los errores
