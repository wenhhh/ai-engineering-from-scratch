# 机器学习统计学 (Estadísticas para el aprendizaje automático)

> 统计学让你知道, el modelo es realmente efectivo, o simplemente por casualidad.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 1，第 06 课（概率与分布，Probability and Distributions）、第 07 课（贝叶斯定理，Bayes' Theorem）
**Time:** ~120 分钟

## 学习目标 (Objetivos de aprendizaje)

- Desde el cálculo de la estadística descritiva, Pierson/Spiermann correlaciones con la cuadrícula de diferencia de la relación
- 执行假设检验(t 检验、卡方检验),并正确解释 p 值和置信区间
- Utilizando autoayuda en la toma de ejemplos, construyendo un espacio de confianza en cualquier indicio sin una hipótesis de distribución
- Uso de la cantidad de efectos (en inglés)

## 问题(El problema)

Usted entrenó dos modelos. Modelo A en el ensayo de pruebas con 0.87, modelo B con 0.89 puntos. ¿Qué pasó?

模型 B 实际并未胜过模型 A──0.02 的差异是噪音──测试集太小,或方差太大,或两者兼有──你把伪装成改进的随机波动发布出去──

Esto sucede siempre: Caggle  rankings  big-shard 论文无法复现  A/B 测试 只有几百样本就宣布胜利──根因总是是一样:有人跳过统计分析──

统计学提供分区信号与噪音的工具――它告诉你什么时候差异是真实的――应该有多少把握,以及需要多少数据才能相信结果――每条机器学习 (机器学习) 每次模型比较――每次实验都需要统计学――没有它,你只是在猜――

## 核心概念 (El concepto)

### 描述性统计:概括数据(Estadísticas descriptivas: Resumen de sus datos)

Antes de construir, primero se necesita entender el modelo de datos.

**集中趋势度量（Measures of Central Tendency）**¿En qué centro?

```text
均值：  所有值的总和 / 数量
        mu = (1/n) * sum(x_i)

中位数：排序后位于中间的值
        对异常值鲁棒。对于 [1, 2, 3, 4, 1000]，均值为 202，
        但中位数为 3。

众数：  出现次数最多的值
        对分类数据有用；对连续数据，通常提供不了多少信息。
```

平均值是平衡点,中位数是中位位置. 两者偏离时,分布就存在偏斜. 收入分布满足. 平均值是平衡点,中位数是中间位置.$\text{mean} \gg \text{median}$(mil millones de personas causaron la derecha); la pérdida en el entrenamiento se distribuye siempre satisfecho$\text{mean} \ll \text{median}$(Simplemente, esto es lo que hace que la gente se vea mal)

**离散程度度量（Measures of Spread）**¿Hay más información disponible?

```text
方差：      与均值的偏差平方的平均值
            sigma^2 = (1/n) * sum((x_i - mu)^2)

标准差：             方差的平方根
                     sigma = sqrt(sigma^2)
                     与数据单位相同，因此更容易解释。

极差：      max - min
            对异常值敏感，单独使用几乎没有价值。

IQR：       Q3 - Q1（四分位距，Interquartile Range）
            中间 50% 数据的范围。
            对异常值鲁棒，用于箱线图和异常值检测。
```

**百分位数（Percentiles）**Se dividirá el dato de la siguiente clasificación en 100 等份──第25百分位数(Q1) significa que el 25% del valor es inferior a este punto──第50百分位数 es el centro, el 75百分位数 es el Q3──

```text
用于延迟监测：
  P50 = 延迟中位数            （典型用户体验）
  P95 = 第 95 百分位数        （较差，但不是最坏情况）
  P99 = 第 99 百分位数        （尾延迟，常为中位数的 10 倍）
```

En el aprendizaje automático, la teoría de la demora, la predicción de la distribución de la confianza y el análisis de la distribución de errores requieren centenar el porcentaje de datos.

**样本统计量与总体统计量（Sample vs Population Statistics）。** según el modelo de cálculo $(n-1)$En vez de$n$ Esto se llama corrección de Bessel (Bessel's Correction), para compensar el valor promedio de la muestra no igual al efecto promedio del cuerpo real $n$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $(n-1)$Se obtiene una estimación.

```math
\begin{aligned}
\text{Population variance:} \quad \sigma^2 &= \frac{1}{N} \sum (x_i - \mu)^2 \\
\text{Sample variance:} \quad s^2 &= \frac{1}{n-1} \sum (x_i - \bar{x})^2
\end{aligned}
```

实践中, en el que se dice que$n$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $n$较小(几十个样本) 时, la diferencia es muy importante.

### 相关性:变量如何共同变化(Correlación: Cómo se mueven las variables juntas)

相关性(Correlación) Medir la intensidad y dirección de la relación lineal entre dos variables.

**皮尔逊相关系数（Pearson Correlation Coefficient）**衡量线性关联:

```text
r = sum((x_i - x_bar)(y_i - y_bar)) / (n * s_x * s_y)

r = +1:  完全正线性关系
r = -1:  完全负线性关系
r =  0:  没有线性关系（但可能存在非线性关系！）

范围：[-1, 1]
```

La hipótesis de Pearson es lineal, y ambos valores se encuentran casi en la distribución normal.$r$Desde 0,1 hasta 0,9...

**斯皮尔曼秩相关（Spearman Rank Correlation）**衡量单调关联:

```text
1. 将每个值替换为其秩（1, 2, 3, ...）
2. 对秩计算皮尔逊相关系数

斯皮尔曼相关能捕捉任何单调关系，而不只是线性关系。
如果 y = x^3，皮尔逊给出 r < 1，斯皮尔曼则给出 rho = 1。
```

**各自的适用场景：**

```text
皮尔逊：    两个变量均连续且近似正态。
            你专门关心线性关系。
            没有极端异常值。

斯皮尔曼：  有序数据（排名、评分）。
            数据不服从正态分布。
            你怀疑存在单调但非线性的关系。
            存在异常值。
```

**黄金规则：**相关不代表因果──冰淋销量与溺水死亡人数相关, ya que ambos aumentan en el verano──模型准确率与参数数数相关, pero aumentar los参数 no mejora automáticamente la precisión,参见过拟合(Overfitting)──

### 协方差矩阵 (Matriz de covarianza)

Covarianza entre dos variables) Medir cómo cambian en común:

```text
Cov(X, Y) = (1/n) * sum((x_i - x_bar)(y_i - y_bar))

Cov(X, Y) > 0:  X 和 Y 倾向于共同增加
Cov(X, Y) < 0:  X 增加时，Y 倾向于减小
Cov(X, Y) = 0:  没有线性共同变化
```

 para $d$个特征, 协方差矩阵                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   $C$Sí , uno .$d \times d$矩阵, entre ellos $C[i][j] = \mathop{\mathrm{Cov}}(\text{feature}_i, \text{feature}_j)$◊ para los elementos de la línea$C[i][i]$Es la diferencia entre los diferentes rasgos.

```text
C = | Var(x1)      Cov(x1,x2)  Cov(x1,x3) |
    | Cov(x2,x1)  Var(x2)      Cov(x2,x3) |
    | Cov(x3,x1)  Cov(x3,x2)  Var(x3)     |

性质：
  - 对称：C[i][j] = C[j][i]
  - 半正定：所有特征值 >= 0
  - 对角线 = 方差
  - 非对角线 = 协方差
```

**与主成分分析（Principal Component Analysis，PCA）的联系。**PCA hace características de la matriz de diferencia de cuadrados. La característica de la magnitud de los cuadrados es el componente principal. El valor de las características le dice a cada componente principal cuánto diferencia de cuadrados ha capturado. Este es el contenido de la 10a clase, pero ahora ya sabes por qué se debe desglosar la matriz de diferencia de cuadrados: codifica todas las relaciones binarias en los datos.

**与相关性的联系。**相关矩阵是标准化变量 () 的协方差矩阵. 相关矩阵是标准化变量 () 的协方差矩阵. 相关矩阵是标准化变量 () 的协方差矩阵. 相关矩阵是标准化变量 () 的协方差矩阵. 相关矩阵对协方差进行归纳,使所有值落在 $[-1, 1]$En el interior.

### 假设检验(Probando de hipótesis)

 Supongamos que la prueba se realiza en un marco de decisión bajo incertidumbre―, primero se propone una propuesta, recolecta datos, y se determina si los datos coinciden con la propuesta―.

**基本设定：**

```text
原假设（Null Hypothesis，H0）：默认假定，通常为“无效应”
备择假设（Alternative Hypothesis，H1）：你试图说明的情况

示例：
  H0：模型 A 与模型 B 的准确率相同
  H1：模型 B 的准确率高于模型 A
```

**p 值（p-value）**Es en la hipótesis de H0 como real, observar al menos la probabilidad de los datos del mismo extremo que la observación actual.**不是**H0 为真概率── es el error más común en estadística──

```text
p-value = P(data this extreme | H0 is true)

如果 p-value < alpha（通常为 0.05）：
    拒绝 H0。结果具有“统计显著性”。
如果 p-value >= alpha：
    无法拒绝 H0。证据不足。
    这并不意味着 H0 为真。
```

**置信区间（Confidence Interval，CI）**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             

```text
均值的 95% 置信区间：
    x_bar +/- z * (s / sqrt(n))

其中，95% 置信水平对应 z = 1.96

解释：如果多次重复这个实验，计算出的区间中有 95%
会包含真实均值。这并不意味着真实均值
落在这个特定区间中的概率是 95%。
```

La amplitud de la zona de confianza refleja la precisión. La amplitud significa alta incertidumbre, la estrecha significa precisión de estimación, pero si los datos son prejuiciosos, no es seguro que sean exactos.

### T 检验(La prueba t)

T 检验比较平均值, hay varias formas:.

**单样本 t 检验（One-Sample t-Test）：**¿El valor promedio total es diferente a un valor de hipótesis?

```math
\begin{aligned}
t &= \frac{\bar{x} - \mu_0}{s / \sqrt{n}} \\[4pt]
\text{degrees of freedom} &= n - 1
\end{aligned}
```

**双样本 t 检验（独立，Two-Sample t-Test）：**¿Es diferente el valor medio de las dos categorías?

```text
t = (x_bar_1 - x_bar_2) / sqrt(s1^2/n1 + s2^2/n2)

这是韦尔奇 t 检验（Welch's t-Test），不假定方差相等。
除非有明确理由假定等方差，否则应始终使用韦尔奇检验。
```

**配对 t 检验（Paired t-Test）：**测量成对出现时 (también se evalúa el mismo modelo en la misma división de datos):

```text
对每一对计算 d_i = x_i - y_i
然后对 d_i 值执行以 mu_0 = 0 为基准的单样本 t 检验
```

配对 t 检验在机器学习中很常见: hacer que dos modelos se ejecuten en los mismos 10 cintas de verificación, por cada uno de los puntos comparados.

### 卡方检验(Chi-cuadrado de prueba)

卡方检查检查 卡方检查 卡方检查 卡方检测频数是否与期望频数一致,适用于分类数据.

```text
chi^2 = sum((observed - expected)^2 / expected)

示例：语言模型输出在各类别上的分布，
是否与训练分布一致？

类别          观测       期望
正类           120        100
负类            80        100
chi^2 = (120-100)^2/100 + (80-100)^2/100 = 4 + 4 = 8

自由度为 1 时，chi^2 = 8 对应 p < 0.005。
差异显著。
```

### 机器学习模型的 A/B 测试(A/B Prueba para modelos de ML)

机器学习中的 A/B 测试 difiere de la página web A/B 测试――模型比较有特定挑战:

```text
1. 相同测试集：     两个模型必须在完全相同的数据上评估。
                   测试集不同会使比较失去意义。

2. 多个指标：       仅准确率不够，还需要精确率、
                   召回率、F1、延迟和公平性指标。

3. 方差：           使用交叉验证或自助法估计
                   每个指标的方差，而不只是点估计。

4. 数据泄漏：       如果模型选择期间用过测试集，
                   比较就会有偏。应留出最终测试集。
```

**流程：**

```text
1. 定义指标与显著性水平（alpha = 0.05）
2. 在相同的 k 折交叉验证划分上运行两个模型
3. 收集配对得分：[(a1, b1), (a2, b2), ..., (ak, bk)]
4. 计算差值：d_i = b_i - a_i
5. 对差值执行配对 t 检验
6. 检查：平均差值是否显著不同于 0？
7. 计算平均差值的置信区间
8. 计算效应量（Cohen's d），判断实际显著性
```

### 统计显著性与实际显著性 (Significancia estadística vs. Significancia práctica)

Los resultados pueden ser estadísticamente significativos, pero en la práctica no tienen sentido. Cuando los datos son suficientes, las diferencias mínimas también se vuelven estadísticamente significativas.

```text
示例：
  模型 A 准确率：0.9234
  模型 B 准确率：0.9237
  n = 1,000,000 个测试样本
  p-value = 0.001

统计显著吗？是。
实际显著吗？0.03% 的提升不足以抵偿
部署新模型的工程成本。
```

**效应量（Effect Size）**Quantificación de la diferencia es grande, no depende de la cantidad de muestras:

```math
\begin{aligned}
\text{Cohen's } d &= \frac{\text{mean}_1 - \text{mean}_2}{\text{pooled\_std}} \\[4pt]
d &= 0.2: \quad \text{small effect} \\
d &= 0.5: \quad \text{medium effect} \\
d &= 0.8: \quad \text{large effect}
\end{aligned}
```

始终同时报告 p 值和效应量──p 值告诉你差异是否真实,效应量告诉你差异是否重要──

### 多重比较问题(Problema de comparación múltiple)

Cuando se realizan múltiples hipótesis, algunos resultados son significativos si se producen.$\alpha = 0.05$Se espera que se produzca un falso positivo, incluso si no hay ningún efecto real.

```text
P(at least one false positive) = 1 - (1 - alpha)^m

m = 20 次检验，alpha = 0.05：
P(false positive) = 1 - 0.95^20 = 0.64

出现至少一个假阳性的概率为 64%。
```

**邦费罗尼校正（Bonferroni Correction）：**¿ Qué ?$\alpha$Excepto en el número de pruebas.

```text
校正后 alpha = alpha / m = 0.05 / 20 = 0.0025

只有 p-value < 0.0025 时才拒绝 H0。
保守但简单。检验独立时适用。
```

En el aprendizaje automático, en el análisis de múltiples indicadores, en el análisis de múltiples superparámetros, o en el análisis de varios conjuntos de datos, todos deben estar atentos a este problema.

### Autonomía de la empresa

Autonomía de la información (Botstrap) mediante la extracción de muestras de datos, la distribución de muestras de estadísticas de estimación, sin necesidad de hacer hipótesis de distribución de niveles inferiores.

**算法：**

```text
1. 你有 n 个数据点
2. 有放回地抽取 n 个样本（有些点出现多次，
   有些完全没有出现）
3. 在该自助样本上计算统计量
4. 重复 B 次（通常 B = 1000 到 10000）
5. 自助统计量的分布近似于
   抽样分布
```

**自助法置信区间（百分位数法）：**

```text
将 B 个自助统计量排序
95% CI = [第 2.5 百分位数，第 97.5 百分位数]
```

**自助法为何对机器学习重要：**

```text
- 测试集准确率是点估计，自助法能给出
  置信区间。
- 不能假定指标分布是正态的（特别是
  AUC、F1、前 k 项精确率）。
- 自助法适用于任意统计量：中位数、两个均值的比值、
  两个模型之间的 AUC 差异。
- 不需要闭式公式。
```

**用于模型比较的自助法：**

```text
1. 获取模型 A 和模型 B 在相同测试集上的预测
2. 每次自助迭代：
   a. 对测试索引有放回重采样
   b. 在重采样集合上计算 metric_A 和 metric_B
   c. 存储 diff = metric_B - metric_A
3. 差异的 95% CI：
   [差值的第 2.5 百分位数，差值的第 97.5 百分位数]
4. 如果 CI 不包含 0，差异就显著
```

Es más que un examen más fácil, porque no se hace una hipótesis de distribución.

### 参数检验与非参数检验(Paramétrico vs no-parámétrico Pruebas)

**参数检验（Parametric Tests）**假定特定分布 (normalmente en estado correcto):

```text
t 检验：        假定数据正态分布（或 n 较大时借助中心极限定理）
方差分析 ANOVA：假定正态性与等方差
皮尔逊 r：      假定二元正态性
```

**非参数检验（Non-parametric Tests）**No se puede hacer una distribución:

```text
曼-惠特尼 U：       比较两组（替代独立 t 检验）
威尔科克森符号秩：  比较配对数据（替代配对 t 检验）
斯皮尔曼 rho：      秩相关（替代皮尔逊相关）
克鲁斯卡尔-沃利斯： 比较多组（替代方差分析）
```

**何时使用非参数检验：**

```text
- 样本量小（n < 30），且数据明显非正态
- 有序数据（评分、排名）
- 存在无法移除的严重异常值
- 偏斜分布
```

**何时使用参数检验：**

```text
- 样本量大（中心极限定理使检验统计量近似正态）
- 数据大致对称，且没有极端异常值
- 需要更高统计功效（更擅长检测真实差异）
```

机器学习实验中的                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       $n$Normalmente muy pequeño (con 5 o 10 pasos de verificación), por lo tanto, el Wilcoxon Signed-Rank Test) es un examen de tipo no parámetro.

### Centro极限定理:实际意义(Teorema del límite central: implicaciones prácticas)

El teorema del límite central, CLT) señala, con$n$增大, independientemente de cómo se distribuya el cuerpo general de la base, la distribución de la muestra promedio se tiende a la distribución normal.

```text
如果 X_1, X_2, ..., X_n 独立同分布，均值为 mu、方差为 sigma^2：

    X_bar ~ Normal(mu, sigma^2 / n)    as n -> infinity

大多数情况下 n >= 30 即可适用。
对于高度偏斜的分布，可能需要 n >= 100。
```

**这为何对机器学习重要：**

```text
1. 为聚合指标上的置信区间和 t 检验提供依据
2. 解释为何即使各个交叉验证折差异很大，跨折求平均
   仍能得到稳定估计
3. 小批量梯度下降有效，是因为一个批次中的平均梯度
   近似真实梯度（中心极限定理发挥作用）
4. 集成方法：对多个模型的预测求平均，得到的输出
   比任何单个模型都更稳定
```

**中心极限定理不能做什么：**

```text
- 不会使数据变成正态，而是使样本均值趋于正态。
- 不适用于方差无限的重尾分布
  （柯西分布）。
- 不适用于相依数据（未经校正的时间序列）。
```

### 机器学习论文中的常见统计错误(Errores estadísticos comunes en los documentos de ML)

1. **在训练集上测试。**Siempre dejaron fuera datos nunca vistos durante el entrenamiento del modelo.

2. **没有置信区间。**Sólo se reportan números de un solo índice de precisión sin incertidumbre, lo que hace que los resultados no puedan ser reproducidos y verificados.

3. **忽略多重比较。**测试 50 configuraciones, sólo reportar el mejor sin corregir, aumentará la tasa de positividad hipotética.

4. **混淆统计显著性与实际显著性。**准确率提升 0.01%, incluso si el valor de p es 0.001, tampoco tiene sentido real.

5. **对不平衡数据使用准确率。**En el 99% de los conjuntos de datos negativos se alcanza el 99% de precisión, lo que significa que el modelo no ha aprendido nada.

6. **挑选有利指标。**Sólo reportar los indicadores de éxito del modelo.

7. **训练/测试划分之间泄漏信息。**En la distribución de datos, o en el uso de datos futuros.

8. **小测试集且不估计方差。**En 100 muestras, se afirma que el aumento del 2%, es ruido, no señal.

9. **数据不独立却假定独立。**Por ejemplo, hay correlaciones entre imágenes médicas de un mismo paciente o varias frases del mismo archivo.

10. **p 值操纵（P-hacking）。**尝试不同检查,子集或排除标准, hasta que se obtiene $p < 0.05$                                                                                                                                                                                                                                                              

## 动手实现(Construirlo)

Usted va a lograr:

1. **从零计算描述性统计量**(medio valor, medio, número de personas, diferencia de normas, porcentaje de personas, distancia de cuatro personas)
2. **相关函数**(Pirson, Espiermann y la matriz de diferencia)
3. **假设检验**(单样本 t 检验、双样本 t 检验、卡方检验)
4. **自助法置信区间**(Aplicable para la estadística arbitraria, sin necesidad de hipótesis)
5. **A/B 测试模拟器**(Generar datos, inspección, inspección de primera clase y segunda clase de errores)
6. **统计显著性与实际显著性演示**(Mostración grande $n$¿Cómo hacer todo lo demás?

Todo desde el cero, solo para usar.`math`Y `random`No hay que ser numpy, ni siquiera escipy.

```figure
f3-bootstrap-resample
```

## 关键术语(Términos clave)

| 术语 | 定义 |
|---|---|
| 均值（Mean） | 数值之和除以数量，对异常值敏感。 |
| 中位数（Median） | 排序后数据的中间值，对异常值鲁棒。 |
| 标准差（Standard Deviation） | 方差的平方根，以原始单位衡量离散程度。 |
| 百分位数（Percentile） | 给定比例的数据低于该值。 |
| 四分位距（Interquartile Range，IQR） | Q3 减去 Q1，即中间 50% 数据的跨度。 |
| 皮尔逊相关（Pearson Correlation） | 衡量两个变量的线性关联，范围为 $[-1, 1]$。 |
| 斯皮尔曼相关（Spearman Correlation） | 使用秩衡量单调关联。 |
| 协方差矩阵（Covariance Matrix） | 所有特征之间两两协方差组成的矩阵。 |
| 原假设（Null Hypothesis） | 默认假定无效应或无差异。 |
| p 值（p-value） | 原假设为真时，出现如此极端数据的概率。 |
| 置信区间（Confidence Interval） | 给定置信水平下参数的合理取值范围。 |
| t 检验（t-test） | 使用 t 分布检验均值是否显著不同。 |
| 卡方检验（Chi-squared Test） | 检验观测频数是否不同于期望频数。 |
| 效应量（Effect Size） | 不依赖样本量的差异大小，常用 Cohen's d。 |
| 邦费罗尼校正（Bonferroni Correction） | 将显著性阈值除以检验次数，以控制假阳性。 |
| 自助法（Bootstrap） | 通过有放回重采样估计抽样分布。 |
| 第一类错误（Type I Error） | 假阳性：H0 为真时拒绝 H0。 |
| 第二类错误（Type II Error） | 假阴性：H0 为假时未能拒绝 H0。 |
| 统计功效（Statistical Power） | 正确拒绝错误 H0 的概率。功效 = 1 减去第二类错误率。 |
| 中心极限定理（Central Limit Theorem） | 随样本量增大，样本均值趋向正态分布。 |
| 参数检验（Parametric Test） | 假定数据服从特定分布，通常为正态。 |
| 非参数检验（Non-parametric Test） | 不作分布假设，基于秩或符号进行检验。 |
