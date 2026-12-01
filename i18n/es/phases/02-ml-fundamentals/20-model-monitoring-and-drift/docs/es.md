# 生产环境模型监控:数据漂移与概念漂移(Monitoreo de modelos en producción  Drift de datos y Drift de concepto)

> Cuando el modelo ya desplegado falla, a menudo no se lanza ningún informe de error. Cuando el mundo real se aleja gradualmente de los datos de entrenamiento, sigue regresando a la base de datos, solo se puede controlar perfectamente para exponer este defecto.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 2，第 09 课（模型评估）、第 16 课（异常检测）与第 19 课（机器学习系统设计）
**Time:** ~110 分钟

## 学习目标 (Objetivos de aprendizaje)

- En cuatro niveles seleccionar señales de control: sistema salud, características de entrada, modelos de pronóstico y resultados de negocio
- 根据联合分布中发生变化的因子,区分协变量漂移 (en inglés)
- Desde el punto de vista de la estabilidad de los grupos de la realización de la información (PSI) 双样本 Kolmogorov-Smirnov 统计量以及卡方检查
- En comparación con ventanas de referencia fijas y de ruido de ventanas actuales, y explicar el tamaño de la ventana cómo sopesar el ruido y la respuesta retraso
-  diseñar un conjunto de estrategias de advertencia de la combinación de la cantidad de efectos ∙ multitest de corrección y de la continuidad de las reglas de la detección de errores,
- 判断哪类漂移需要重新训练哪类需要先收集新标签哪类无需立即操作

## 问题(El problema)

Un modelo de pago controlado por el viento con una tasa de precisión del 95% en línea. Dos meses después, una campaña de marketing trajo un precio de compra más alto a los clientes.

Mientras tanto, el servicio modelo regresó a HTTP 200 en cada solicitud, la solicitud se retrasó normal, el diario tampoco tenía ningún error. La primera señal de que el equipo descubrió que el problema era que una semana después de la publicación del informe financiero, la pérdida de tiempo había sido causada.

 Supervisión de software sólo inspeccionar el servicio no tiene respuesta; control de modelo se verifica si la respuesta sigue siendo exacta  si los datos de entrada son como los datos de entrenamiento  Este curso completará el segundo trabajo de la construcción desde cero  índice estadístico  ventanas de deslizamiento y estrategia de aviso  Usted se inyectará en un artículo en el flujo de datos sintéticos de dos cambios artificiales, para que pueda ver a los monitores qué cambios reaccionan 

## 概念(El concepto)

###  monitor qué

La supervisión debe cubrir cuatro niveles. Los tres primeros niveles pueden proporcionar un previo alerta temprano; sólo el cuarto nivel mide directamente si el modelo está todavía exacto, pero suele llegar más tarde.

| 层次 | 监控信号 | 何时可用 | 它回答的问题 |
|---|---|---|---|
| 系统健康（System health） | p50 与 p99 延迟、错误率、吞吐量、内存 | 实时 | 服务正常应答吗？ |
| 输入（Inputs） | 各特征分布、缺失值率、数据模式（Schema）、新出现类别 | 实时 | 线上数据还像训练数据吗？ |
| 预测（Predictions） | 分数分布、正类预测率、默认兜底输出占比 | 实时 | 模型的输出行为和之前一致吗？ |
| 结果（Outcomes） | 准确率、精确率、校准度、业务指标 | 标签延迟到达之后 | 模型预测得还准吗？ |

Entrado control es el núcleo de este curso, ya que puede actuar antes de que llegue el verdadero etiqueta, pero también tiene una limitación: algunos cambios no cambian la distribución de las características de entrada.

### 三种漂移 (Tres tipos de deriva)

输入  `x`Con etiquetas`y`La distribución conjunta puede ser escrita en dos formas de división de precios:

```math
P(x, y) = P(x) \cdot P(y \mid x) = P(y) \cdot P(x \mid y)
```

Cada tipo de cambio de la forma en que se mueve es diferente:

| 漂移类型 | 发生变化的部分 | 保持不变的部分 | 支付风控示例 | 哪个监控能看到 |
|---|---|---|---|---|
| 协变量漂移（Covariate drift） | `P(x)` | `P(y \| x)` | 更多客单价更高的 App 用户涌入 | 输入监控 |
| 先验漂移（Prior drift） | `P(y)` | `P(x \| y)` | 攻击期间欺诈率翻倍，但欺诈订单长相没变 | 预测与结果监控 |
| 概念漂移（Concept drift） | `P(y \| x)` | 可保持不变 | 同样金额的订单如今对应不同的欺诈风险 | 仅结果监控可见 |

Gama  et al   `P(y | x)`La variación se llama  verdadera concepto漂移, y sólo cambia `P(x)`No cambian.`P(y | x)`Las variaciones se denominan 虚拟漂移── sus resúmenes también se desplazan en forma temporal en突发型、渐增型、缓变型以及周期重现型──

协变量漂移 no siempre perjudica el rendimiento del modelo.`P(y | x)`En el caso de las nuevas entradas, todavía puede juzgar correctamente; pero si el flujo llega a zonas de formación poco frecuentes o a zonas cercanas a la frontera de la decisión, la precisión puede disminuir.

### 延迟标签

Los resultados reales suelen ser obtenidos en el pronóstico después de que se emita mucho tiempo, y el retraso específico depende de la situación de negocio:

| 业务问题 | 标签何时到达 |
|---|---|
| 广告点击 | 数秒内 |
| 未来 30 天流失 | 30 天后 |
| 银行卡欺诈 | 收到拒付通知时，通常在数周之后 |
| 贷款违约 | 数月甚至数年 |

En este período en blanco antes de que llegue la etiqueta, en tu mano solo hay entradas y previsiones, no hay resultados reales. Por favor, primero vigila entradas y previsiones, etc.

### referencia ventana

Cada vez que se realiza un examen de desplazamiento se compara a dos muestras:

- **参考窗口（Reference window）。**Normalmente son datos de entrenamiento, o un período de producción estable de un experimento nuclear artificial.
- **当前窗口（Current window）。**Un incidente reciente, por ejemplo.`N`条 acontecimiento o reciente `T`Los datos de la semana pasada.

滑窗每次向前移动小于窗长的步长,因此相邻窗会有重叠;滚窗(Tumbling window) Cada vez directamente hacia adelante de toda la ventana longitud。 ventana de tamaño es una medida: demasiado pequeño de la ventana reacciona rápido, pero fácil de considerar el ruido de la oportunidad como漂移; demasiado grande de la ventana es estable, pero se encuentra un cambio real demasiado tarde。

周期性(Seasonalidad) golpeará a través de la ventana real. La circulación de muchos productos es naturalmente diferente a la circulación de muchos productos. Por lo tanto, o bien haga que la ventana de referencia cubra el ciclo completo, o bien comparar la ventana actual con el mismo período del ciclo anterior.

### 群体稳定性指标 (Index de estabilidad de la población, IPS)

PSI  Source Confidence in rating field. Primero, se divide la muestra de referencia en varias cajas.

```math
\text{PSI} = \sum_{\text{bins}} (\text{current\_share} - \text{reference\_share}) \cdot \ln\left(\frac{\text{current\_share}}{\text{reference\_share}}\right)
```

Si una cuadro de distribución ocupa 0, el número se vuelve infinito, por lo que se necesita cortar cada porcentaje a un valor justo muy pequeño (por ejemplo, 0.0001).

En la práctica de ingeniería, se utiliza un sistema de análisis de la experiencia fija en un espacio de análisis de la PSI: inferior a 0,1 ′′ vista como estable, 0,1 a 0,25 ′′ vista como medio de desplazamiento, superior a 0,25 ′′ vista como significativa de desplazamiento. Pero por favor, considere estos espacios como experiencias convencionales, en lugar de realizar un examen de hipótesis estricta.

### Colmogorov-Smirnov 统计量

双样本 KS 统计量                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    `D`Es la distancia vertical máxima entre las dos experiencias de la función de distribución acumulada (ECDF):

```math
D = \max_x \left\lvert F_{\text{reference}}(x) - F_{\text{current}}(x) \right\rvert
```

Dos ejemplos completamente iguales.`D`Por 0, completamente sin sobreposición de muestras `D`Por 1, y no requiere pre-preparción de caja.`n * m / (n + m)`El gobierno de Kolmogorov se ha diseminado.

Cuando la cantidad de muestras es grande, incluso de pequeños a pequeños desplazamientos sin sentido comercial, el valor de la muestra también caerá a cerca de 0 Si en cada ventana hay un millón de eventos, solo 0.02 movimientos de diferencias estándar se juzgarán como estadísticamente significativos. Por lo tanto, por favor, al mismo tiempo,`D`En el caso de los efectos de la acción, el valor de la acción se calcula en un punto de vista de la acción.

###  examen de las características de las caras

 Para las características de este tipo de vías de pago, se construyen dos líneas de ventanas de referencia  ventanas actuales  cada categoría ocupa una fila de líneas de la lista de pagos  cada unidad de la lista de expectativas de la lista de pagos 

```math
\begin{aligned}
\text{expected}[r][c] &= \text{row\_total}[r] \cdot \text{column\_total}[c] / \text{grand\_total} \\
\text{chi2} &= \sum_{\text{cells}} (\text{observed} - \text{expected})^2 / \text{expected}
\end{aligned}
```

 para `k`个类别,该检验有 `k - 1`个自由度── Si un tipo de clase sólo aparece en la ventana actual, contribuirá a un gran número de caras, lo que permitirá que el análisis de sensibilidad capture la aparición de nuevos tipos.`chi2 / grand_total`De la raíz cuadrada.

### 告警值与误报控制

Cuando todo cambia, cada inspección estadística sigue existiendo.`alpha`概率的误报率──监控系统往往同时运行几十检查:如果每小时以`alpha = 0.05`检查 50 个特征,即便系统风平浪静,每天也会产生约60次误报不用很久,值班人员就会彻底无视告警

Las siguientes cuatro reglas pueden hacer que la policía tenga un verdadero valor:

1. **做多重检验校正。**Bonferroni 校正把总显著性水平 `alpha`均分给每项检查. 本课演示在两项检查上设定家族 `alpha`Por lo tanto, el valor de un solo examen es de 0.005.
2. **要求满足效应量门槛。**Sólo en el PSI,`D`O el V de Cramér igual que el de la policía.
3. **要求持续性。**连续 `k`个窗口都出现漂移才发告警 演示采用 `k = 2`)。
4. **把预警和告警分开。**Las autoridades de la zona de la ciudad de La Paz han informado a la policía de que se necesita una intervención real.

 El programa de demostración muestra el efecto de la regla de la 2a sección: un cuadro de la ventana normal de la p  valor inferior a 0,0009  inferior a un solo elemento `alpha`), pero su V de Cramér no es inferior a 0.1, es un estrategia sólo registra una prealación, no emite una advertencia.

### 重训练触发 condiciones

Los cañadores de entrenamiento pesado de ingeniería común tienen tres tipos:

- **定时触发（Schedule）。**Reentrenamiento semanal o mensual una vez. Realizar simple, pero se ejecuta en blanco cuando los datos no cambian, y en blanco cuando los datos cambian, etc.
- **漂移触发（Drift）。**Cuando la entrada de un elemento clave se extiende por encima del valor, el tiempo de carga se vuelve a aumentar.
- **性能触发（Performance）。**Cuando el resultado de la caída de los indicadores de referencia se reduce la tolerancia, se vuelve a inducir a la formación.

¿Qué acción debe tomarse, depende de qué tipo de desplazamiento se produzca:

| 漂移类型 | 有效应对方式 |
|---|---|
| 协变量漂移，准确率稳定 | 通常无需动作，继续盯紧结果指标即可 |
| 协变量漂移到样本稀疏区域 | 用包含这些新区域的近期数据重新训练 |
| 先验漂移 | 重新校准模型输出概率，或调整决策阈值 |
| 概念漂移 | 必须先收集新标签。拿旧标签重训只会把过时概念再学一遍 |

Después de completar la nueva formación, por favor, verifique el nuevo modelo en los datos de etiquetado recientes, y publique gradualmente las sombras de la primera clase de diseño del sistema con la etapa de la paleta de referencia, y luego vuelva a colocar la ventana de referencia para los nuevos datos de la formación.

```figure
mlprod-drift-psi
```

## 动手实现(Construirlo)

`code/main.py`En el código de código sólo se utiliza Python 标准库──

### Paso 1: la caja de la información y el PSI

Por ejemplo, el número de muestras de la caja de referencia es el 10 de la lista de muestras de referencia.`bisect_right`Busca cada número de valores que se encuentren en la caja.

```python
def quantile_edges(reference: list[float], bins: int = 10) -> list[float]:
    ordered = sorted(reference)
    n = len(ordered)
    edges = [ordered[min(n - 1, (n * i) // bins)] for i in range(1, bins)]
    return sorted(set(edges))


def psi_from_fractions(expected: list[float], actual: list[float], eps: float = 1e-4) -> float:
    total = 0.0
    for e, a in zip(expected, actual):
        e, a = max(e, eps), max(a, eps)
        total += (a - e) * math.log(a / e)
    return total
```

### Paso 2: KS 统计量与p 值

Simultáneamente, analice dos muestras ordenadas: cada vez que se encuentra un valor diferente, primero pasa por todas las repeticiones de las dos muestras, luego compara la diferencia entre las dos funciones de distribución acumulada.

```python
def ks_statistic(sample_a: list[float], sample_b: list[float]) -> float:
    a, b = sorted(sample_a), sorted(sample_b)
    n, m = len(a), len(b)
    i = j = 0
    d = 0.0
    while i < n and j < m:
        x = min(a[i], b[j])
        while i < n and a[i] <= x:
            i += 1
        while j < m and b[j] <= x:
            j += 1
        d = max(d, abs(i / n - j / m))
    return d
```

P                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `2 * sum((-1)^(k-1) * exp(-2 k^2 lambda^2))`, entre ellos `lambda = sqrt(n * m / (n + m)) * D`¿Qué es eso?

### Paso 3: Carga de control

`chi2_sf`通过正则化上不完全马函数计算卡方生存函数:小自变量用数级展开,大自变量用连分式展开, 通过正则化上不完全马函数计算卡方生存函数:小自变量用数级展开,大自变量用连分式展开, 通过正则化上不完全马函数计算卡方生存函数:小自变量用数级展开,大自变量用连分式展开.`chi_square_test`构建两行列联表、计算卡方统计量,并返回 p 值与Cramér's V──

```python
def chi_square_test(reference_counts: dict[str, int], current_counts: dict[str, int]) -> ChiSquareResult:
    categories = [c for c in sorted(set(reference_counts) | set(current_counts))
                  if reference_counts.get(c, 0) + current_counts.get(c, 0) > 0]
    rows = [[reference_counts.get(c, 0) for c in categories], [current_counts.get(c, 0) for c in categories]]
    row_totals = [sum(r) for r in rows]
    grand = sum(row_totals)
    if len(categories) < 2 or 0 in row_totals:
        return ChiSquareResult(0.0, 0, 1.0, 0.0)
    statistic = 0.0
    for col, _ in enumerate(categories):
        col_total = rows[0][col] + rows[1][col]
        for r in range(2):
            expected = row_totals[r] * col_total / grand
            statistic += (rows[r][col] - expected) ** 2 / expected
    dof = len(categories) - 1
    return ChiSquareResult(statistic, dof, chi2_sf(statistic, dof), math.sqrt(statistic / grand))
```

### Paso 4: Control de ventanas y desplazamientos

`SlidingWindow`¿ Qué ?`deque`维护 recientemente `size`条事件;`DriftMonitor` previamente calcular con referencia a las fronteras y las clases de contabilidad,`check`Método para cada valor de la característica de regreso de PSI `D`Con KS p                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          

### Sección 5: estrategia de policía

Estrategia de aviso determina cada conjunto de indicadores como nivel de estado y se dirige a cada señal estadística continuada en el estado de desvío de número de ventanas:

```python
def level(self, metrics: dict[str, float]) -> str:
    if "psi" in metrics:
        if metrics["psi"] >= self.psi_drift or (metrics["ks"] >= self.ks_drift and metrics["ks_p"] < self.alpha):
            return "drift"
        return "warn" if metrics["psi"] >= self.psi_warn else "ok"
    if metrics["p"] < self.alpha and metrics["v"] >= self.min_cramers_v:
        return "drift"
    return "warn" if metrics["p"] < self.alpha else "ok"
```

`update`En la ventana de continuidad el número de puntos de regreso`ALERT`, y regresar a la ventana normal por primera vez después de la detección de la policía .`resolved`¿Qué es eso?

### Paso 6: Inserir datos desplazados

 Sintético flujo de datos contiene 9000 条付事件, cada条记录带有 `amount`¿Qué es esto?`channel`Y el fraude .`label`,共分为四段:

| 事件区间 | 金额（Amount） | 渠道占比（app, store, web） | 标签分界线 | 变化类型 |
|---|---|---|---|---|
| 0 到 2999 | 均值 100，标准差 20 | 35%、15%、50% | 120 | 参考基准期 |
| 3000 到 4999 | 均值 118，标准差 24 | 60%、10%、30% | 120 | 协变量漂移 |
| 5000 到 6499 | 均值 100，标准差 20 | 35%、15%、50% | 120 | 恢复正常 |
| 6500 到 8999 | 均值 100，标准差 20 | 35%、15%、50% | 105 | 概念漂移 |

模型是拟合在前2000 条事件上 `amount`值规则── ventana capacidad de 500 条事件、步长为 250 条,标签延迟 500 条事件才到达──

```bash
python3 code/main.py
npx tsx code/main.ts
```

```console
  end    PSI   KS D   chi2 p    acc  levels (amount/channel/accuracy)  events
 3000  0.010  0.041  3.0e-01  0.932  ok/ok/ok
 3250  0.152  0.163  7.6e-06  0.924  drift/warn/ok
 3500  0.463  0.298  2.8e-26  0.936  drift/drift/ok                     ALERT amount
 3750  0.609  0.343  3.5e-35  0.942  drift/drift/ok                     ALERT channel
 ...
 5500  0.026  0.044  2.6e-01  0.898  ok/ok/ok                           resolved amount, resolved channel
 ...
 7250  0.040  0.048  7.1e-01  0.848  ok/ok/drift
 7500  0.022  0.039  6.1e-01  0.778  ok/ok/drift                        ALERT accuracy
```

按三段来解读 esta salida:

- **协变量漂移。**漂移从第3000条开始,`amount`La policía informó que el inicio de la operación fue en 3500 horas; debido a que las reglas de etiquetado no han cambiado, la tasa de precisión sigue estable entre 0,89 y 0,95 horas.
- **恢复正常。**Se ha iniciado una nueva generación de datos, que se han vuelto a utilizar en el mercado de la información.
- **概念漂移。**Se trata de un proceso de control de datos que se ha realizado en el caso de las líneas de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos

## 实际应用(Use It)

**scipy。** `scipy.stats` Realizar los dos controles anteriores, y la estadística coincide con nuestro código de escritura manual.

```python
from scipy import stats

result = stats.ks_2samp(reference_amounts, current_amounts)
print(result.statistic, result.pvalue)

table = [[1000, 700, 300], [140, 290, 70]]
chi2 = stats.chi2_contingency(table)
print(chi2.statistic, chi2.pvalue, chi2.dof)
```

Estamos en el mismo tiempo que lo haremos.`ks_statistic`Y `chi_square_test`Con la muestra 1.18.1 se realizó un análisis por proyecto: KS 统计量、卡方统计量和卡方 p 值均在浮点精度内完全相吻合; en 200 grupos de muestras de cada momento, la diferencia de KS p 值 con la muestra se calcula en un máximo de 18%, el mayor de los cuales se calcula en un mínimo de p 值区域──

Esta diferencia se debe a un método de cálculo diferente: nuestro código utiliza el grado de Kolmogorov distribuido; mientras que cuando dos muestras no superan los 10.000 elementos,`ks_2samp`默认采用精确计算法, su modo de aproximación también utilizará el conjunto de muestras válidas de la cantidad de muestras de la distribución limitada de muestras.`chi2_contingency`默认会应用 Yates 连续性校正, por lo tanto la estadística también será un poco diferente.

**开源监控库。**Muchos instrumentos de código abierto combinan estas pruebas estadísticas con el informe y la tabla de trabajo:

- **Evidently**按列自动挑选漂移检测方法: cuando el conjunto de referencia no exceda de 1000 行时, el número de valores de la serie utiliza KS 检测、类别列 utiliza cardáneo; en el mayor conjunto de datos se utiliza por defecto Wasserstein 散度 Jensen-Shannon 散度 de distancia con 值 0.1, al mismo tiempo que se apoya la selección de PSI。
- **NannyML**能在标签到前预估模型表现──它的基于信任的性能估计;;CBPE) depende de una buena calificación de la probabilidad de la predicción;NannyML 文档明确指出 CBPE 适用于协变量偏移,但无法应对概念漂移
- **TensorFlow Data Validation**Se utiliza para comparar los datos de los pasos continuos: características de clase con L-sin fin de distancia, características de valor numérico con la dispersión Jensen-Shannon; también se apoya en comparación de datos de entrenamiento con datos de servicio en línea, esto es el tema de la siguiente clase.

La realización de este curso desde cero revela lo que realmente están haciendo estas herramientas, y las herramientas maduras complementan sobre esta base el almacenamiento, la regulación de tiempo, la visualización de las tablas y más métodos de inspección.

对于大语言模型应用, infraestructura阶段[LLM 可观测性课](../../../17-infrastructure-and-production/13-llm-observability/docs/en.md) Discuta de herramientas de seguimiento y evaluación de la cadena, pero esta clase sobre el control de la distribución de las entradas y las salidas también es aplicable.

## 交付物(Envío)

本课交付物为 `outputs/skill-drift-monitoring.md` Esta habilidad puede ser utilizada tanto para el nuevo sistema de control de planificación de modelos como para la detección de los despegos de la policía en el proceso de detección de los despegos de la policía en el proceso de detección de los niveles de detección de los despegos de la policía en el proceso de detección de los niveles de detección de los despegos de la policía en el proceso de detección de los niveles de detección de los niveles de detección de los despegos de la policía en el proceso de detección de los niveles de detección de los niveles de detección de los niveles de detección de despegos de los datos de detección de los datos de detección de los datos de detección de los datos de detección de los datos de detección de los datos de detección de los datos de detección de los datos de detección de los datos de detección de los datos de detección de los datos de detección de datos de detección de datos de detección de datos de detección de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos

## 练习(Ejercicios)

1. Se dividirá la ventana en 200 y 2000 条事件重跑数据流, registrar el número de errores de alerta previos a la sección 3000 条, así como el aviso de retraso de la alerta.
2.  configuración `n_tests=1`¿Qué es esto?`patience=1`Con`min_cramers_v=0`Se calcula que entre los 5000 y los 6500 se han producido varias denuncias en el período normal.
3. Nuevo aumento de un promedio por 100 条事件增长 0.01 的渐变特征, observe PSI 和 KS 哪个信号更早报警──
4. En la misma caja de 10 puntos se realiza la distancia Jensen-Shannon, y en cada ventana se compara con PSI.
5. Un nuevo monitor de la tasa de predicción de tipo correcto para el modelo, explica por qué sigue en silencio durante el período de movimiento del concepto.

## 核心术语(Términos clave)

| 术语 | 通俗说法 | 准确含义 |
|------|----------------|----------------------|
| 数据漂移（Data drift） | “数据变了” | 相比参考窗口，输入、预测或标签的分布发生了变化 |
| 协变量漂移（Covariate drift） | “来了不同类型的新用户” | `P(x)` 发生变化而 `P(y \| x)` 保持不变 |
| 先验漂移（Prior drift） | “正样本比例比以前高了” | `P(y)` 发生变化而 `P(x \| y)` 保持不变，也称标签偏移（Label shift） |
| 概念漂移（Concept drift） | “游戏规则变了” | `P(y \| x)` 发生变化，导致相同的输入如今对应不同的正确答案 |
| 参考窗口（Reference window） | “基准数据” | 固定的对比样本（通常是训练数据），每个当前窗口都与之比较 |
| PSI | “稳定性分数” | 对称的分布差异指标：各分箱中（当前占比减参考占比）乘以两者比值的自然对数之和 |
| KS 统计量 | “KS 检验” | 两条经验累积分布函数之间的最大垂直距离 |
| Cramér's V | “类别特征效应量” | 缩放到 0 至 1 区间的卡方统计量 |
| 标签延迟（Label delay） | “真实结果晚点才到” | 做出预测与真实业务结果回流之间的时间间隔 |
| 告警疲劳（Alert fatigue） | “告警刷屏麻木了” | 因绝大多数告警都是误报，导致值班人员开始忽略告警 |

## 延伸阅读(Lea más)

- [Gama 等，A Survey on Concept Drift Adaptation (ACM Computing Surveys, 2014)](https://research.tue.nl/en/publications/a-survey-on-concept-drift-adaptation): real drift y virtual drift, movimiento y forma de adaptación
- [Rabanser、Günnemann 与 Lipton，Failing Loudly: An Empirical Study of Methods for Detecting Dataset Shift (NeurIPS 2019)](https://arxiv.org/abs/1810.11953): Dataset de análisis de desplazamiento de dos muestras de análisis de pruebas
- [Lu 等，Learning under Concept Drift: A Review (2020)](https://arxiv.org/abs/2004.05785)Concept漂移的检测、理解与自适应方法综述: el concepto de la evolución de la vida y la vida de los hombres y mujeres
- [Yurdakul，Statistical Properties of Population Stability Index (Western Michigan University, 2018)](https://scholarworks.wmich.edu/dissertations/3208/):PSI                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           
- [scipy.stats.ks_2samp 文档](https://docs.scipy.org/doc/scipy/reference/generated/scipy.stats.ks_2samp.html)Dos ejemplos: método de cálculo de la exacción de los controles de KS y el cálculo de la p valor de la aproximación
- [Evidently：数据漂移检测原理](https://docs.evidentlyai.com/metrics/explainer_drift): Reglas de métodos de inspección por tipo de lista y tamaño de datos
- [NannyML：性能预估](https://nannyml.readthedocs.io/en/stable/how_it_works/performance_estimation.html):CBPE 算法原理 y sus prejuicios de aplicación
