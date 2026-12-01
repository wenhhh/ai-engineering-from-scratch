# 异常检测(Detección de anomalías)

> Normal es fácil de definir, lo que es normal es algo que no está en consonancia con el modo normal.

**Type:** Build
**Language:**Python
**Prerequisites:** 第 2 阶段，第 01–09 课
**Time:** 约 75 分钟

## 学习目标 (Objetivos de aprendizaje)

- Desde zero realizando Z 分数(Z-Score)、四分位距离(IQR) y aislado bosque(Isolation Forest) método de extracción de la norma
- 区分点异常、上下文异常和集体异常, para cada clase seleccionar el método de detección apropiado
- Explicar por qué se determinará la definición de análisis anormales para construir datos normales, en lugar de clasificar los tipos anormales
- Comparado entre la inspección de anomalías sin supervisión y la clasificación de supervisión, evaluación de la cobertura de nuevos tipos de anomalías y la tasa de precisión

## 问题(El problema)

Una tarjeta de crédito a las 2 horas de la tarde en Nueva York, 2 horas y 05 minutos de la mañana en Tokio; el sensor de fábrica tiene un rango normal de 80 120 ̊, pero se lee hasta 150 ̊; el servidor en promedio envía 200 solicitudes por segundo al día, pero de repente alcanza los 50.000 ̊ por segundo.

Estos son excepcionales. Encontrarlos es importante: el fraude causa pérdidas de miles de millones de dólares, fallas de equipos provocan paradas, las intrusiones de redes provocan pérdidas de datos.

El reto es que muy pocas personas poseen muestras de anomalías con etiquetas. La estafa sólo ocupa el 0,1 por ciento de las transacciones. El equipo solo falla varias veces al año.

Examen de anomalías  El problema reversa: no aprender qué es anomalía, sino aprender qué es normal

## 核心概念 (El concepto)

### 异常类型(Tipos de Anomalias)

异常不都相同:

- **点异常（Point Anomalies）。**De todos modos, los puntos de datos individuales no son habituales. Por ejemplo, la temperatura de lectura es de 500oC, o normalmente sólo se cuesta 50 dólares en un negocio de 50.000 dólares.
- **上下文异常（Contextual Anomalies）。**En concreto, en el subtexto no hay puntos de datos habituales. Por ejemplo, 90° en verano normal, invierno anormal; el valor es el mismo, en el subtexto diferente.
- **集体异常（Collective Anomalies）。**Como una serie de datos inusual en su conjunto, incluso si cada punto de la serie se encuentra en un estado normal, 5 veces el registro ha fracasado normal, 50 veces consecutivas son ataques violentos.

La mayoría de los métodos de detección de puntos de anomalías.

```mermaid
flowchart TD
    A[异常类型] --> B[点异常]
    A --> C[上下文异常]
    A --> D[集体异常]

    B --> B1["单个异常值<br/>温度：500°F"]
    C --> C1["在上下文中异常<br/>1 月出现 90°F"]
    D --> D1["异常序列<br/>50 次登录失败"]

    style B fill:#fdd,stroke:#333
    style C fill:#ffd,stroke:#333
    style D fill:#fdf,stroke:#333
```

### 无监督问题界定 (El marco sin supervisión)

标准分类 tiene dos categorías de etiquetas, las pruebas anormales suelen enfrentarse a tres situaciones:

1. **完全无监督（Fully Unsupervised）。**完全没有标签──在所有数据上适合检测器,寄希望于异常足够少,不至于污染正常模型──
2. **半监督（Semi-Supervised）。**Hay un conjunto de datos puro que sólo contiene datos normales. En su conjunto, se adapta a los demás datos. Cuando las condiciones permiten, es la configuración más fuerte.
3. **弱监督（Weakly Supervised）。**Hay poca cantidad de etiquetas que son inusuales. Se utilizan para evaluar, y no para entrenar.

El conocimiento clave es: la investigación anormal es fundamentalmente diferente a la clasificación.

### 监督与无监督的权衡(Supervisado vs. No supervisado: El comercio)

Si realmente hay señales anormales, ¿deberían utilizarse para entrenamiento, es decir, la inspección de clases, o sólo para evaluación, es decir, la inspección sin supervisión?

**监督方式，将其视为分类：**
-  capturar tipos de anomalías que ya se hayan visto
- Tiene una mayor precisión en los tipos de anomalías conocidos
-  Completamente perder el nuevo tipo de anomalías
- Cuando aparecen nuevos tipos de anomalías, se necesita reentrenamiento.
- Necesita muestras bastante extraordinarias, pero normalmente muestras muy pocas.

**无监督方式，建模正常并标记偏离：**
-  Capturar cualquier situación que se aleje de la normalidad, incluidos los nuevos tipos de anomalías
- No requiere que se le haga un sello
-  error rate                                                                                                                                                                                                                                                             
- Para la distribución de cambios más

En la práctica, el mejor sistema combina dos: sin supervisión, análisis de la amplia cobertura, supervisión de los modelos de tratamiento de los tipos de anomalías de alta prioridad, situación incierta entregada a la revisión artificial.

### Z 分数方法(Método de Z-Punto)

El método más simple: calcular el promedio y el estándar de diferencia de cada característica, el promedio de desviación será superior $k$个标准差的点标记为异常──

```text
z_score = (x - mean) / std
若 |z_score| > threshold，则为异常
```

El valor predeterminado es de 3,0―% de la distribución de 99,7% de los datos normales se encuentran dentro de 3 criterios de diferencia―

**优点：**简单、快速、可解释, por ejemplo 该值偏离正常水平 4.5 标准差──

**缺点：**假设数据服从正态分布──对训练数据中的离群点敏感,因为离群点会移动平均值并增加标准差,使其更难被检测──在多峰分布上失效──

**适用情况：**Datos de la forma de la señal de la información, por ejemplo, el tiempo de respuesta del servidor, la cantidad de sensores de la línea de base estable.

**失效情况：**Más datos, como dos lugares de trabajo diferentes en el nivel de temperatura; datos inclinados, como 1000 dólares en cantidades de transacciones raras pero no extraordinarias; un training cluster contiene datos de puntos de separación.

### Cuatro puntos de distancia método (Método de RSI)

比 Z 分数更鲁棒, usando cuatro puntos de distancia (Interquartile Range) y no el valor medio y el estándar de diferencia.

```
Q1 = 第 25 百分位数
Q3 = 第 75 百分位数
IQR = Q3 - Q1
lower_bound = Q1 - factor * IQR
upper_bound = Q3 + factor * IQR
异常条件：x < lower_bound or x > upper_bound
```

默认系数 es de 1,5

**优点：**Para los puntos de separación, el porcentaje no se ve afectado por el extremo; se aplica a la distribución inclinada, no se supone que sea normal.

**缺点：** sólo se aplica a una variable única, aplicaciones independientes a cada característica.  no se pueden encontrar sólo puntos de anomalía cuando se consideran características conjuntas: un punto en cada característica es normal, pero puede ser extraño en el espacio conjunto

**实践说明：**El coeficiente de corrección de 1,5 de IQR se basa en la tolerancia a los errores.

### 孤立森林 (bosque de aislamiento)

Clear: las anomalías son raras y diferentes. Cuando se divide el dato a la vez, las anomalías son más fáciles de separar, y se necesita menos división a la vez que se puede separar de otros datos.

```mermaid
flowchart TD
    A[所有数据点] --> B{随机特征 + 随机分裂}
    B --> C[左分区]
    B --> D[右分区]
    C --> E{随机特征 + 随机分裂}
    E --> F[正常点：位于树深处]
    E --> G[需要更多分裂……]
    D --> H["异常点：很快被隔离（路径短）"]

    style H fill:#fdd,stroke:#333
    style F fill:#dfd,stroke:#333
```

**工作方式：**
1. 构建多棵随机树,组成孤立森林
2. Cada nodo selecciona el rasgo, y luego selecciona el valor dividido entre el valor mínimo y el valor máximo del rasgo.
3. Continuar dividido hasta que cada punto se separa en su propio punto de la hoja
4. Anormal en todos los árboles la longitud del camino promedio más corta

**为何有效：**El punto normal se encuentra en una zona densa, requiere varias divisiones de manera aleatoria para separarse del vecino; el punto normal se encuentra en una zona rara, una o dos divisiones de manera aleatoria son suficientes para separarse.

Punto anormal basado en la longitud media del camino de todos los árboles, reincorporado a la longitud de la ruta esperada del árbol de búsqueda binaria:

```math
\text{score}(x) = 2^{-\text{average\_path\_length}(x) / c(n)}
```

Entre ellos `c(n)`Sí $n$个样本的期望路径长度──得分接近 1 表示异常,接近 0.5 表示正常,接近 0 表示非常正常,位于密集深处──

**优点：**No se supone que la distribución, adecuada para el alto nivel, es muy buena para la expansión.

**缺点：**难处理密集区域中的异常,即掩盖效应 (掩效应)                                                                                                                                                                                                                                                     

**关键超参数：**
- `n_estimators`: Número de árboles: Usualmente 100 árboles son suficientes.
- `max_samples`El número de muestras de cada árbol es el principal factor que causa la rápida aislamiento de los bosques, ya que cada árbol sólo ve una pequeña cantidad de datos.
- `contamination`El resultado de la prueba es el resultado de la prueba de la prueba.

### 局部离群因子 (Factores locales más extremos, LOF)

LOF compara la densidad local de un punto alrededor con la densidad de su vecino alrededor.

**工作方式：**
1. Por cada uno de los puntos buscan.$k$个近邻
2. 计算局部可达密度 (Densidad de accesibilidad local), es decir, el vecino tiene múltiples densidades
3. Comparar la densidad de cada punto con la densidad de sus vecinos
4. Si la densidad de un punto es mucho menor que la del vecino, es un punto de separación.

**LOF 得分：**
-  Casi 1.0: densidad en relación con el vecino, normal
- Mayor de 1.0: densidad baja que el vecino, puede ser anormal.
- 远大于1.0,例如2.0以上: densidad significativamente menor, muy probable que sea anormal

 Localización es muy importante 设数据集有两个:含有1000点的密度和含有50点的稀疏──稀疏边缘的点从全局看不异常,它有50邻居;但如果紧邻点比它密集,它在局部就在异常──LOF 能捕捉全局方法遗漏的这种细节──

**优点：**检测局部异常, es decir, en los alrededores de los lugares de la zona, incluso en los puntos de la zona en general no son excepcionales.

**缺点：**En el Big Data, el proceso de implementación es lento y sencillo.$O(n^2)$• para$k$La capacidad de elección es sensible; en muy alto tiempo el efecto es malo, la magnitud del desastre afectará el cálculo de distancia.

### 方法比较(Comparación)

| 方法 | 假设 | 速度 | 处理高维 | 检测局部异常 |
|--------|------------|-------|-------------------|------------------------|
| Z 分数（Z-Score） | 正态分布 | 很快 | 是，逐特征 | 否 |
| 四分位距（IQR） | 无，逐特征 | 很快 | 是，逐特征 | 否 |
| 孤立森林（Isolation Forest） | 无 | 快 | 是 | 部分 |
| 局部离群因子（LOF） | 距离有意义 | 慢 | 较差 | 是 |

### 评估挑战 (Desafíos de evaluación)

异常检测器比分类器更难评估:

- **极端类别不平衡。**Anormalmente, el 0,1% de las predicciones de todos los puntos normal habla una tasa de precisión del 99,9%, por lo que la tasa de precisión no es necesaria
- **AUROC 会误导。**En casos de grave desequilibrio, incluso si el modelo pierde la mayor parte de las anomalías en el valor real, AUROC también puede ser muy bueno.
- **更好的指标：**Precisión@k,前 $k$个标记项中多少是真异常) 精确率召回率曲线下面积 (AUPRC), así como bajo la tasa de llamada de falsos positivos fijos。

```mermaid
flowchart LR
    A[原始数据] --> B[只用正常数据训练]
    B --> C[对所有测试数据评分]
    C --> D[按异常得分排序]
    D --> E[评估排名前 K 的标记项]
    E --> F[前 K 项精确率 / AUPRC]

    style A fill:#f9f,stroke:#333
    style F fill:#9f9,stroke:#333
```

### 异常检测流水线(Pipeline de detección de anomalías)

实践中采用以下流程:

1. **收集基线数据。**En el caso ideal, la selección ya sabe que no hay anomalías o anomalías en muy pocos momentos.
2. **特征工程。**Las características primarias y las características de la vida, como la estadística de rotación, las características del tiempo, la tasa de vida, etc.
3. **训练检测器。**En base a datos, se adapta, que el modelo se aprenda de forma normal.
4. **对新数据评分。**Cada nuevo estudio obtiene un resultado diferente.
5. **选择阈值。**确定分截断点──这是业务决策:值越高,误报越少,漏掉异常越多──
6. **告警与调查。**Se entregará el punto de marcado a la repetición artificial o a la respuesta automática.
7. **收集反馈。**记录标记项是真异常还是错误报, con estos datos evaluar examinadores,并持续调整值──

流水线永远不会一劳永逸──数据分布将改变,新异常类型将出现,值需要调整──把异常检测当作持续运行系统,而不是一次性模型──

```figure
f3-anomaly-fence
```

## 动手实现(Construirlo)

`code/anomaly_detection.py`El código medio desde el cero hasta la realización de Z, la cantidad de datos, la RSI y el bosque aislado.

### Z 分数检测器(Z-Score Detector)

```python
def zscore_detect(X, threshold=3.0):
    mean = X.mean(axis=0)
    std = X.std(axis=0)
    std[std == 0] = 1.0
    z = np.abs((X - mean) / std)
    return z.max(axis=1) > threshold
```

 lograr la sencillez y la quantificación, siempre que una característica exceda el valor, se marca este punto.

### Cuatro puntos de distancia de detector (IQR Detector)

```python
def iqr_detect(X, factor=1.5):
    q1 = np.percentile(X, 25, axis=0)
    q3 = np.percentile(X, 75, axis=0)
    iqr = q3 - q1
    iqr[iqr == 0] = 1.0
    lower = q1 - factor * iqr
    upper = q3 + factor * iqr
    outside = (X < lower) | (X > upper)
    return outside.any(axis=1)
```

### Desde零实现 aislado bosque (Isolation Forest from Scratch)

Desde el cero a través de la construcción de árboles aislados, se divide el espacio:

```python
def _c_factor(n):
    if n <= 1:
        return 0.0
    if n == 2:
        return 1.0
    return 2.0 * (np.log(n - 1) + 0.5772156649) - 2.0 * (n - 1.0) / n


class IsolationTree:
    def __init__(self, max_depth):
        self.max_depth = max_depth

    def fit(self, X, depth=0):
        n, p = X.shape
        if depth >= self.max_depth or n <= 1:
            self.is_leaf = True
            self.size = n
            return self
        self.is_leaf = False
        self.feature = np.random.randint(p)
        x_min = X[:, self.feature].min()
        x_max = X[:, self.feature].max()
        if x_min == x_max:
            self.is_leaf = True
            self.size = n
            return self
        self.threshold = np.random.uniform(x_min, x_max)
        left_mask = X[:, self.feature] < self.threshold
        self.left = IsolationTree(self.max_depth).fit(X[left_mask], depth + 1)
        self.right = IsolationTree(self.max_depth).fit(X[~left_mask], depth + 1)
        return self

    def path_length(self, x, depth=0):
        if self.is_leaf:
            return depth + _c_factor(self.size)
        if x[self.feature] < self.threshold:
            return self.left.path_length(x, depth + 1)
        return self.right.path_length(x, depth + 1)
```

 separación de un punto de longitud del camino determina la puntuación de los puntos, el camino más corto más raro

`IsolationForest`类封装多棵树:

```python
class IsolationForest:
    def __init__(self, n_estimators=100, max_samples=256, seed=42):
        self.n_estimators = n_estimators
        self.max_samples = max_samples
        self.seed = seed
        self.trees = []
        self.n_train = 0

    def fit(self, X):
        self.n_train = X.shape[0]
        rng = np.random.RandomState(self.seed)
        self.trees = []
        sample_size = min(self.max_samples, X.shape[0])
        max_depth = int(np.ceil(np.log2(sample_size)))
        for _ in range(self.n_estimators):
            idx = rng.choice(X.shape[0], size=sample_size, replace=False)
            tree = IsolationTree(max_depth=max_depth)
            tree.fit(X[idx])
            self.trees.append(tree)
        return self

    def anomaly_score(self, X):
        avg_path = np.zeros(X.shape[0])
        for tree in self.trees:
            for i in range(X.shape[0]):
                avg_path[i] += tree.path_length(X[i])
        avg_path /= self.n_estimators
        c = _c_factor(min(self.max_samples, self.n_train))
        return 2.0 ** (-avg_path / c) if c > 0 else np.zeros(X.shape[0])
```

归一化因子                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        `c(n)`(代码中   en inglés)`_c_factor`) es contenido $n$个元素的二叉搜索树中失败搜索的期望路径长度, es igual a `2 * H(n-1) - 2*(n-1)/n`, entre ellos `H`Es el número de la armonía. Como en el original isolated forest paper, el código utiliza el estándar de aproximación.`H(i) ≈ ln(i) + 0.5772`(Euraspect) ⋅ La integración garantiza la comparación de los resultados de los diferentes conjuntos de datos.

### 演示场景(Scenarios de demostración)

代码生成多个测试场景:

1. **带离群点的单簇。**En el centro de distancia, se inyectan las anomalías. Todos los métodos deben ser eficaces.
2. **多峰数据。**Tres dimensiones y densidad diferentes, 间点为异常―― las características son más amplias, Z 分数会遇难――
3. **高维数据。**50 características, pero las anomalías sólo se diferencian en cinco de ellas.

Cada demostración utiliza la tasa de precisión, la tasa de retorno, F1 y Precision@k

## 实际应用(Use It)

Utiliza la biblioteca de la realización, y no la realización de la cero:

```python
from sklearn.ensemble import IsolationForest
from sklearn.neighbors import LocalOutlierFactor

iso = IsolationForest(n_estimators=100, contamination=0.05, random_state=42)
iso.fit(X_train)
predictions = iso.predict(X_test)

lof = LocalOutlierFactor(n_neighbors=20, contamination=0.05, novelty=True)
lof.fit(X_train)
predictions = lof.predict(X_test)
```

Atención,`contamination`设置预期异常比例──设置正确很重要: demasiado bajo se pierde anormal, demasiado alto se produce error 

`anomaly_detection.py`El código medio se compara con el de cero realizado en los mismos datos.

### ¿Cómo se puede ver la contaminación en el agua?

sklearn 中的 `contamination`Decide convertir los resultados de las diferencias continuas en valores de las predicciones de dos divisas, sin cambiar los resultados de los niveles inferiores.

```python
iso_5 = IsolationForest(contamination=0.05)
iso_10 = IsolationForest(contamination=0.10)
```

 ambos producen el mismo resultado, pero `iso_5`标记前 5%,`iso_10`Si no se sabe la verdadera tasa de anomalías, normalmente es así, se establecerá la contaminación como "auto", directamente utilizando el resultado original.

### 单类支持向量机 (MAS de una clase)

Este es otro de los inspectores invisibles de anomalías de conocimiento.

```python
from sklearn.svm import OneClassSVM

oc_svm = OneClassSVM(kernel="rbf", gamma="auto", nu=0.05)
oc_svm.fit(X_train)
predictions = oc_svm.predict(X_test)
```

`nu`Los parámetros de aproximación indican proporciones inusuales.

### Autoencoder enfoque, Previsión)

Los autoencodadores son las redes neuronales que aprenden a comprimir y reconstruir datos. En el entrenamiento de datos normales, los errores de reconstrucción son más altos en los ensayos, ya que las redes solo se reestructuran en un modo normal.

La tercera etapa de aprendizaje profundo se presenta, pero el principio es el mismo:

### 集成异常检测(Ensemble Detection Anomaly)

Como el método de integración de la clase 11 mejora la clasificación, la combinación de varios exámenes anormales también puede mejorar la detección.

1. 运行多个检测器, como Z 分数、IQR、孤立森林、LOF
2. Los resultados de cada examinador se clasifican a [0, 1]
3. Por lo que respecta a la media de puntos de la integración
4. 标记平均分超过值的点

Los diferentes métodos tienen diferentes modelos de fallas, por lo que se puede reducir el error de información.

Más complejas las integraciones se realizarán según la estimación de la fiabilidad de cada inspector. Si hay un conjunto de pruebas de anomalías conocidas, se puede medir la fiabilidad en la misma.

### Producción de productos (producción de productos)

1. **阈值漂移（Threshold Drift）。**Tras el cambio de la distribución de datos, el valor fijo se pasa de tiempo.
2. **告警疲劳（Alert Fatigue）。**误报太多,操作人员就不再关注──先用较高值,减少报警并提高可靠性,建立信任后再降低──
3. **集成方案。**En el proceso de producción, se han producido varios ensayos, sólo varios métodos coinciden en que se señalan los resultados de los mismos, lo que puede reducir significativamente los errores de información.
4. **特征工程。**Las características primitivas son muy pocas, deben ser incluidas en la estadística de rodaje, la tasa, el tiempo y el campo de los eventos anteriores.
5. **反馈循环（Feedback Loop）。** El personal de operación investiga los signos y confirma o elimina los resultados, se contrarrestará con el sistema  Gradualmente recoger los datos de los signos y evaluar y mejorar el inspector 

## 交付成果(Envío)

本课产 出:
- `outputs/skill-anomaly-detector.md`: seleccionar aptitudes de prueba de habilidades de decisión
- `code/anomaly_detection.py`Desde cero: logro de Z, fracción, RIC, bosque aislado, y comparación con los de los

### 选择值(Elegir un umbral)



考虑两种场景:
- **欺诈检测。**漏掉欺诈代价高, incluidos rechazo y pérdida de confianza en los clientes; error reporting only needs analysts spend 5 minutes survey──应降低值, capturar más fraude, aceptar más errores──
- **设备维护。**误报引发不必停机, costo 50.000 美元;漏掉故障 significa 500.000 美元维修──应设置值平衡两种成本──

En ambos casos, el mejor valor depende de la relación de costes falsos y negativos.

### 扩展到生产(Escalación a producción)

En el contexto de la producción:

1. **批量训练、在线评分。**定期, por ejemplo, diariamente o semanal, con modelos de entrenamiento de datos normales de reciente período; cada nuevo observación llega a tiempo de evaluación inmediata.
2. **特征计算必须一致。**Si el entrenamiento utiliza 30 días de estadística, para nuevos aspectos de la estadística también se necesita 30 días de historia, se debe almacenar los datos necesarios de historia.
3. **监控得分分布。**Se distribuye el puntaje de la media con el tiempo. Si el puntaje medio aumenta, puede ser un cambio de datos, también puede ser un cambio de tiempo.
4. **可解释性（Explainability）。**标记异常时说明原因──Z 分数:特征 X 高于正常水平 4.2 个标准差──孤立森林:此点平均经过3.1次分离就被隔离,正常点需要8.5次──

## 练习(Ejercicios)

1. **阈值调优。**Es de 0.5 pasos, desde 1.0 hasta 5.0  ejecutar Z divisor de detectores, dibujar la precisión de cada valor y la tasa de recuperación ‒ ¿En qué posición de sus datos se pesa mejor?

2. **多变量异常。**La construcción de datos en dos dimensiones, hace que cada característica sea única y normal, pero la combinación es anormal, por ejemplo, lejos del principal y de la línea de esquina.

3. **从零实现 LOF。**Utiliza el factor de separación local de los vecinos, en los mismos datos que el LocalOutlierFactor de sklearn.$k=10$Y $k=50$¿ Qué ?$k$¿Cómo influye la elección en el resultado?

4. **流式异常检测。**Modificar Z divisor de detector, para que se adapte a un ambiente fluido: nuevo punto de llegada, con Welford en línea algoritmo actualizar el funcionamiento de promedio y la diferencia de cuadrados.

5. **真实评估。**选择有已知异常的数据集,例如 Kaggle 信用卡欺诈数据──使用精度@100、精度@500 和 AUPRC 评估四种方法──哪种最好?为什么?

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 异常（Anomaly） | “离群点、不寻常点” | 显著偏离正常数据预期模式的数据点 |
| 点异常（Point Anomaly） | “单个奇怪的值” | 无论上下文如何都不寻常的单个观测 |
| 上下文异常（Contextual Anomaly） | “正常值，错误上下文” | 在时间、地点等给定上下文中不寻常，但在其他上下文可能正常的观测 |
| 孤立森林（Isolation Forest） | “随机分裂找离群点” | 通过比正常点更少的分裂隔离异常的随机树集成 |
| 局部离群因子（Local Outlier Factor） | “与邻居比较密度” | 标记局部密度远低于邻居密度的点的方法 |
| Z 分数（Z-Score） | “离均值多少个标准差” | $(x - \text{mean}) / \text{std}$，以标准差为单位衡量点偏离中心的距离 |
| 四分位距（IQR） | “四分位间距” | $Q3 - Q1$，衡量中间 50% 数据的离散程度，用于鲁棒离群检测 |
| 污染比例（Contamination） | “预期异常比例” | 告诉检测器应将多少比例数据标为异常的超参数 |
| 前 k 项精确率（Precision@k） | “前 k 个标记中多少是真的” | 仅对最可疑的 $k$ 个点计算精确率，适用于不平衡异常检测 |
| 精确率–召回率曲线下面积（AUPRC） | “PR 曲线下的面积” | 汇总所有阈值下精确率与召回率表现的指标，对不平衡数据优于 AUROC |

## 延伸阅读(Lea más)

- [Liu 等：孤立森林（Isolation Forest，2008）](https://cs.nju.edu.cn/zhouzh/zhouzh.files/publication/icdm08b.pdf): isolamento forestí­cal
- [Breunig 等：LOF：识别基于密度的局部离群点（Identifying Density-Based Local Outliers，2000）](https://dl.acm.org/doi/10.1145/342009.335388)El amor
- [scikit-learn 离群检测文档（Outlier Detection Docs）](https://scikit-learn.org/stable/modules/outlier_detection.html): Aprender todas las cosas que no son normales
- [Chandola 等：异常检测综述（Anomaly Detection: A Survey，2009）](https://dl.acm.org/doi/10.1145/1541880.1541882): Descripción completa de los métodos de inspección de anomalías
- [Goldstein 与 Uchida：无监督异常检测算法的比较评估（A Comparative Evaluation of Unsupervised Anomaly Detection Algorithms，2016）](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0152173)En el conjunto de datos real, se pueden realizar comparaciones de pruebas con 10 métodos.
