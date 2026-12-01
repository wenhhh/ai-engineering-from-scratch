# 朴素贝叶斯 (Naive Bayes)

> PurePure假设是错误的, pero el método sigue siendo efectivo.

**Type:** Build
**Language:**Python
**Prerequisites:** 第 2 阶段，第 01–07 课：分类、贝叶斯定理（Classification, Bayes' Theorem）
**Time:** 约 75 分钟

## 学习目标 (Objetivos de aprendizaje)

- Desde零实现带拉普拉斯平滑 (Laplace Smoothing) de muchos tipos de simples bayes (Multinomial Naive Bayes), para su uso en la literatura
- Explicar la hipótesis de la simple independencia por qué no se basa en matemáticas, pero puede producir en la práctica una correcta clasificación de clases
- comparación de varios tipos de variaciones, para determinar el tipo de variaciones
- En alta altura de datos raros comparado con la lógica de regreso (Logistic Regression), explica la diferencia entre los parámetros

## 问题(El problema)

Necesitas un texto en las categorías de correo: se dividen en correo basura y correo normal, se dividen los comentarios de los clientes en positivos y negativos, se distribuyen los trabajos en diferentes categorías.

La mayoría de los clasificadores aquí se encuentran con dificultades. La regreso lógico requiere de suficientes muestras para estimar confiablemente miles de pesos. El árbol de decisión se divide una vez por una palabra, fácilmente se adapta demasiado. En 10.000 dimensiones de espacio, k de vecindario (k de vecindario) no tiene sentido, ya que cada punto a otro punto está a una distancia muy distinta.

Se puede tratar. Se hace una hipótesis matemáticamente errónea: después de una determinada clase, las características son independientes de las demás, pero todavía pueden ser superadas por modelos más inteligentes en la literatura, especialmente en el entrenamiento en grupos de tiempo más pequeños.

Comprender las hipótesis equivocadas por qué pueden traer buenas predicciones, te enseñará un principio fundamental del aprendizaje automático: el mejor modelo no es el modelo más correcto, sino el que tiene el mejor parámetro de diferencia en tu datos.

## 核心概念 (El concepto)

### 贝叶斯定理速览 ((Teorema de Bayes, revisión rápida)

贝叶斯定理将条件概率反转:

```math
P(\text{class} \mid \text{features}) = \frac{P(\text{features} \mid \text{class}) \cdot P(\text{class})}{P(\text{features})}
```

Necesitamos .`P(class | features)`, es decir, después de un determinado documento, el documento pertenece a una clase de probabilidad.
- `P(features | class)`: en este tipo de documentos ver estas palabras de semejanza (probabilidad)
- `P(class)`:类别的先验概率(Previsional), por ejemplo, en general en el correo basura hay más frecuentes
- `P(features)`:证据(Evidencia), para todas las categorías es igual, por lo que la comparación puede ser ignorada

`P(class | features)`La mejor clase de ganancia.

### 朴素独立性假设 (la suposición ingenuo de la independencia)

精确计算 `P(features | class)`需要估计所有特征共同出现的联合概率──若词表含有10,000词,需要估计覆盖$2^{10{,}000}$La distribución de la combinación de especies es imposible.

朴素假设是:给定类别后, cada característica es condicionada independiente (Conditionablemente Independiente)

```math
P(w_1, w_2, \ldots, w_n \mid \text{class}) = P(w_1 \mid \text{class}) \cdot P(w_2 \mid \text{class}) \cdots P(w_n \mid \text{class})
```

Ya no estimas una distribución conjunta de manipulación, sino estimas.$n$个简单单特征分布, cada uno sólo necesita contar.

Esta hipótesis obviamente no es cierta. En cualquier documento, las máquinas y el aprendizaje no son independientes. Pero las categorías no necesitan una estimación correcta de la probabilidad, sino una clasificación correcta.

### ¿Por qué sigue funcionando?

Hay tres razones:

1. **排序比校准更重要。**Las clases sólo necesitan ser clasificadas en primer lugar.$P(\text{spam}) = 0.99999$,分类器 todavía va a seleccionar correctamente el correo basura.

2. **高偏差、低方差。**La hipótesis de independencia es una fuerte preconceición, para que el modelo se fortalezca, se impida el exceso de adaptación. Cuando el entrenamiento tiene un dato limitado, un modelo un poco de diferencia pero estable, el modelo que vence la teoría es correcto pero muy inestable.

3. **特征冗余会抵消。**相关特征提供冗余证据,分类器会重复计数,但对正确类别也会重复计数. Si机器和学习总是出现, ambos para科技类提供证据.

También hay una cuarta razón práctica: simple Bayes muy rápido. El entrenamiento sólo necesita atravesar una frecuencia estadística de datos, la predicción es una multiplicidad de matrices, en pocos segundos se puede completar el entrenamiento en un millón de artículos.

### 逐步推导数学过程(La matemática paso a paso)

Vamos a ver un ejemplo concreto. Supongamos que haya dos categorías: spam de correo basura y correo normal no spam.

entrenamiento datos:
- 垃垃邮提及免费80次、钱60次、会议10 veces,共 150 个词
- Normal correo 提及 免费 5 次、钱 10 次、会议 100 veces,共 115 个词
- El 40% de los mensajes son basura, el 60% es correo normal.

 Adopción de la rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap rap$\alpha=1$):

```math
\begin{aligned}
P(\text{free} \mid \text{spam}) &= (80 + 1) / (150 + 3) = 81/153 = 0.529 \\
P(\text{money} \mid \text{spam}) &= (60 + 1) / (150 + 3) = 61/153 = 0.399 \\
P(\text{meeting} \mid \text{spam}) &= (10 + 1) / (150 + 3) = 11/153 = 0.072 \\[6pt]
P(\text{free} \mid \text{not-spam}) &= (5 + 1) / (115 + 3) = 6/118 = 0.051 \\
P(\text{money} \mid \text{not-spam}) &= (10 + 1) / (115 + 3) = 11/118 = 0.093 \\
P(\text{meeting} \mid \text{not-spam}) &= (100 + 1) / (115 + 3) = 101/118 = 0.856
\end{aligned}
```

El nuevo correo contiene 2 veces gratis, 1 vez dinero, 0 veces reunión.

```math
\begin{aligned}
\log P(\text{spam} \mid \text{email}) &= \log(0.4) + 2 \log(0.529) + 1 \log(0.399) + 0 \log(0.072) \\
&= -0.916 + 2(-0.637) + (-0.919) + 0 \\
&= -3.109 \\[6pt]
\log P(\text{not-spam} \mid \text{email}) &= \log(0.6) + 2 \log(0.051) + 1 \log(0.093) + 0 \log(0.856) \\
&= -0.511 + 2(-2.976) + (-2.375) + 0 \\
&= -8.838
\end{aligned}
```

垃圾邮件: free surgió dos veces es fuerte evidencia de apoyo a la basura.$0 \cdot \log P$En muchos proyectos simples, no aparecen palabras sin efecto; la falta de palabras de forma clara es la de Bernuli.

### 三种变体 (Tres Variantes)

Primera forma  tiene tres formas, cada una de ellas `P(feature | class)`La construcción es diferente.

#### Muchos tipos de simples bayes (Multinomial Naive Bayes)

Capacitar cada característica para calcular, más adecuado a la frecuencia de palabras o TF-IDF valor para la característica de datos de texto.

```math
P(\text{word}_i \mid \text{class}) = \frac{\text{count of } \text{word}_i \text{ in class} + \alpha}{\text{total words in class} + \alpha \cdot \text{vocab\_size}}
```

`alpha`Es la diferencia entre los parámetros de la normalización y la normalización de los parámetros de la normalización.

#### 高斯朴素贝叶斯 (Gaucian Naive Bayes)

Cada característica se construirá en forma de distribución normal, más adecuada para la continuidad de las características.

```math
P(x_i \mid \text{class}) = \frac{1}{\sqrt{2 \pi \cdot \text{var}}} \cdot \exp\left(-\frac{(x_i - \text{mean})^2}{2 \cdot \text{var}}\right)
```

Cada categoría tiene su propio valor medio y su propia diferencia. Si el carácter presenta una distribución real en cada categoría, el efecto será bueno.

#### 伯努利朴素贝叶斯 (Bernoulli Ingenuo Bayes)

Capacitar el valor de cada característica en dos valores, indicando la aparición o ausencia, más adecuado para el texto corto o la dimensión de la característica en dos valores.

```math
P(\text{word}_i \mid \text{class}) = \frac{\text{docs in class containing } \text{word}_i + \alpha}{\text{total docs in class} + 2 \alpha}
```

A diferencia de los variantes multi-políticos, los variantes de Bernuli consideran claramente el castigo que trae una palabra que no aparece. Si el "free" aparece normalmente en el correo basura, pero no aparece en este correo, el modelo de Bernuli lo considerará como una prueba de oposición al correo basura.

### Diferentes variaciones de tiempo de uso (cuándo utilizar cada variante)

| 变体 | 特征类型 | 最适合 | 示例 |
|---------|-------------|----------|---------|
| 多项式（Multinomial） | 计数或频率 | 文本分类、词袋（Bag-of-Words） | 垃圾邮件、主题分类 |
| 高斯（Gaussian） | 连续值 | 特征近似正态的表格数据 | 鸢尾花分类、传感器数据 |
| 伯努利（Bernoulli） | 二元值（0/1） | 短文本、二元特征向量 | 垃圾短信、出现与否特征 |

### 拉普拉斯平滑 (Laplace Smoothing)

Si una palabra aparece en los datos de prueba, pero nunca aparece en los datos de entrenamiento de una clase, ¿qué ocurre?

No es fácil.`P(word | class) = 0/N = 0`◊ En la cantidad de un cero se va a hacer `P(class | features) = 0`, sin importar que haya más pruebas. Una sola palabra no vista destruirá toda la predicción, incluso si hay una gran cantidad de pruebas que apoyen esta clase.

拉普拉斯平滑 para cada cuadro de características añadir un pequeño cuadro `alpha`, normalmente por 1:

```math
P(\text{word}_i \mid \text{class}) = \frac{\text{count}(\text{word}_i, \text{class}) + \alpha}{\text{total\_words\_in\_class} + \alpha \cdot \text{vocab\_size}}
```

$\alpha=1$时, cada palabra tiene al menos una muy pequeña probabilidad. En el test de correo aparecen discomboblate(使困惑) no dejar de hacer que la probabilidad de correo basura a cero.

Más grande alfa significa más fuerte, más uniforme, más distribuido; más pequeño alfa significa más confianza en los datos.

El efecto alfa:

| Alpha | 影响 | 适用情况 |
|-------|--------|-------------|
| 0.001 | 几乎不平滑，信任数据 | 训练集很大，预计没有未见特征 |
| 0.1 | 轻度平滑 | 大训练集 |
| 1.0 | 标准拉普拉斯平滑 | 默认起点 |
| 10.0 | 强平滑，使分布平坦 | 训练集很小，预计有很多未见特征 |

### 对数空间计算 (computación del espacio log)

Si se multiplican cientos de probabilidades menores a 1, se producirá un flujo de puntos inferiores a los puntos flotantes.

La solución es el trabajo en el espacio numérico, la probabilidad se multiplicará en el número de veces más:

```math
\log P(\text{class} \mid x_1, x_2, \ldots, x_n) = \log P(\text{class}) + \sum_i \log P(x_i \mid \text{class})
```

Así que el pronóstico se convierte en punto:

```
log_scores = X @ log_feature_probs.T + log_class_priors
prediction = argmax(log_scores)
```

La matriz multiplicativa es la razón por la cual la predicción de Bayes es tan rápida: realiza la misma operación que el modelo lineal de un solo nivel.

### 朴素贝叶斯与逻辑归归(Naive Bayes vs. Regressión Logística)

Los dos son utilizados en el texto como categorizadores de líneas, la diferencia está en la construcción de objetos.

| 方面 | 朴素贝叶斯（Naive Bayes） | 逻辑回归（Logistic Regression） |
|--------|------------|-------------------|
| 类型 | 生成式，建模 $P(X \mid Y){}$ | 判别式，建模 $P(Y \mid X){}$ |
| 训练 | 统计频率 | 优化损失函数 |
| 小数据 | 更好，强先验有帮助 | 更差，数据不足以估计权重 |
| 大数据 | 更差，错误假设造成损害 | 更好，边界灵活 |
| 特征 | 假设独立 | 处理相关性 |
| 速度 | 单次遍历，很快 | 迭代优化 |
| 校准 | 概率较差 | 概率较好 |

经验法则: desde el simple B.B.E.S.开始──如果数据足够且NB 性能进入平台期,就改用逻辑回归──

### 分类流水线(Clasificación del oleoducto)

```mermaid
flowchart LR
    A[原始文本] --> B[分词]
    B --> C[构建词表]
    C --> D[统计词频]
    D --> E[应用平滑]
    E --> F[计算对数概率]
    F --> G[预测：给定词语后取类别概率最大值]

    style A fill:#f9f,stroke:#333
    style G fill:#9f9,stroke:#333
```

En la práctica, en el cálculo de la cantidad de espacio para evitar el subpeso de los puntos, no multiplicamos muchas probabilidades pequeñas, sino que las multiplicamos en números:

```math
\log P(\text{class} \mid \text{features}) = \log P(\text{class}) + \sum_i \log P(\text{feature}_i \mid \text{class})
```

```figure
naive-bayes
```

## 动手实现(Construirlo)

`code/naive_bayes.py`En el código de la base de datos, el código de la base de datos es el código de la base de datos.

### Muchos tipos de nombres (Multinominal NB)

Desde el punto de vista de la realización:

1. **fit(X, y)**Para cada categoría estadística, incluye la frecuencia de las características, la tasación, el cálculo de la probabilidad de números, el almacenamiento de la probabilidad de la categoría, es decir, la frecuencia de la categoría.

2. **predict_log_proba(X)**: para cada muestra, para todos los tipos de cálculo $\log P(\text{class})$Además de los siguientes:$\log P(\text{feature}_i \mid \text{class})$之和──这是矩阵乘法:X @ log_probs.T + log_priors──

3. **predict(X)**: regresar a la categoría de probabilidad más alta de números

```python
class MultinomialNB:
    def __init__(self, alpha=1.0):
        self.alpha = alpha

    def fit(self, X, y):
        classes = np.unique(y)
        n_classes = len(classes)
        n_features = X.shape[1]

        self.classes_ = classes
        self.class_log_prior_ = np.zeros(n_classes)
        self.feature_log_prob_ = np.zeros((n_classes, n_features))

        for i, c in enumerate(classes):
            X_c = X[y == c]
            self.class_log_prior_[i] = np.log(X_c.shape[0] / X.shape[0])
            counts = X_c.sum(axis=0) + self.alpha
            self.feature_log_prob_[i] = np.log(counts / counts.sum())

        return self
```

关键认识是: después de que se complete el plan, el pronóstico es sólo una matriz multiplicada por la posición.

### 高斯朴素贝叶斯 (GaucianNB)

Para las características de continuidad, estima la media y la diferencia de cada categoría de características:

```python
class GaussianNB:
    def __init__(self):
        pass

    def fit(self, X, y):
        classes = np.unique(y)
        self.classes_ = classes
        self.means_ = np.zeros((len(classes), X.shape[1]))
        self.vars_ = np.zeros((len(classes), X.shape[1]))
        self.priors_ = np.zeros(len(classes))

        for i, c in enumerate(classes):
            X_c = X[y == c]
            self.means_[i] = X_c.mean(axis=0)
            self.vars_[i] = X_c.var(axis=0) + 1e-9
            self.priors_[i] = X_c.shape[0] / X.shape[0]

        return self
```

预测 utilizando la función de densidad de la alta probabilidad de los diferentes rasgos (Gaussian PDF), re-transcender rasgos en forma multiplicada, en el espacio numérico en forma agregada.

### 演示:文本分类(Demo: Clasificación del texto)

代码生成模拟两类文章的合成词袋数据: ciencia文章与体育文章── cada clase tiene una distribución de frecuencia de palabras diferente, multiválogo NB 使用词计数分类──

La estructura de datos sintetizados es la siguiente: crear 200 个词, es decir, características.

### 演示:连续特征(Demo: Continuas características)

Los códigos generan datos similares a Iris, que contienen 3 categorías, 4 características y altos ︎ GaussianNB utiliza cada clase de valores medios y diferenciales cuadrados. Cada clase tiene diferentes centros (~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

代码还演示:
- **平滑比较：**Utiliza diferentes alfa  entrenamiento MultinomialNB, mostrar el efecto de la fuerza de la tasa de precisión.
- **训练规模实验：**Cuando el dato de entrenamiento aumenta de 20 a 1600 muestras, la tasa de precisión de la NB puede mejorar.
- **混淆矩阵（Confusion Matrix）：** Por medio de las categorías de precisión                                                                                                                                                                                                                                                                                           

### 预测速度(Velocidad de predicción)

La predicción de la simple Bayes es la matriz de la multiplicación.$n$¿Cómo es esto?$d$个特征和                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         $k$个类别:
- MultinomioNB: una vez矩阵乘法 $(n \times d) \mathbin{@} (d \times k) = O(n \cdot d \cdot k)$
- GaussianNB:$n \cdot k$Siguiente página PDF 计算, por vez $d$个特征 = $O(n \cdot d \cdot k)$

Los dos son de complejidad lineal en cada dimensión. En comparación, KNN necesita calcular hasta la distancia de todos los puntos de entrenamiento, utilizando el SVM del núcleo RBF necesita calcular todas las funciones nucleares de potencia. NB en el pronóstico rápidamente varios grados numéricos.

## 实际应用(Use It)

Usando el almacén, dos tipos de variaciones pueden ser creados en una línea:

```python
from sklearn.naive_bayes import GaussianNB, MultinomialNB

gnb = GaussianNB()
gnb.fit(X_train, y_train)
print(f"GaussianNB accuracy: {gnb.score(X_test, y_test):.3f}")

mnb = MultinomialNB(alpha=1.0)
mnb.fit(X_train_counts, y_train)
print(f"MultinomialNB accuracy: {mnb.score(X_test_counts, y_test):.3f}")
```

Uso de la tienda  realizar la escritura分类:

```python
from sklearn.feature_extraction.text import CountVectorizer
from sklearn.naive_bayes import MultinomialNB
from sklearn.pipeline import Pipeline

text_clf = Pipeline([
    ("vectorizer", CountVectorizer()),
    ("classifier", MultinomialNB(alpha=1.0)),
])

text_clf.fit(train_texts, train_labels)
accuracy = text_clf.score(test_texts, test_labels)
```

`naive_bayes.py`El código medio se compara con el de cero en los mismos datos para verificar su veracidad.

### TF-IDF y Parkyn Bayez (TF-IDF con Naive Bayes)

El número de palabras iniciales a cada palabra en cada aparición le da el mismo peso. Pero las palabras comunes en cada clase aparecen con frecuencia, no llevan información.

```python
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.naive_bayes import MultinomialNB
from sklearn.pipeline import Pipeline

text_clf = Pipeline([
    ("tfidf", TfidfVectorizer()),
    ("classifier", MultinomialNB(alpha=0.1)),
])
```

TF-IDF valor no negativo, por lo tanto, se aplica a MultinomialNB──TF-IDF + MultinomialNB es una de las líneas de base más fuertes del texto, en un conjunto de datos de menos de 10.000 ejemplares de entrenamiento, siempre superando modelos más complejos──

### Usado en el texto corto de Bernouli朴素贝叶斯 (BernoulliNB para Corto texto)

对于推文、短信和聊天消息等短文本,BernoulliNB可能优于MultinomialNB.

```python
from sklearn.naive_bayes import BernoulliNB
from sklearn.feature_extraction.text import CountVectorizer

text_clf = Pipeline([
    ("vectorizer", CountVectorizer(binary=True)),
    ("classifier", BernoulliNB(alpha=1.0)),
])
```

Conto de vectorizador `binary=True`标志将所有计数转换为0/1──不设置它,BernoulliNB 仍然可运行,但看到的是并非为其设计的计数数据──

### 校准朴素贝叶斯概率(Calibrando las probabilidades NB)

La probabilidad de la clasificación es inferior.$P(\text{spam}) = 0.95$时, la probabilidad real puede ser de sólo 0,7 . Si se necesita una estimación de probabilidad fiable, por ejemplo, establecer valores o combinar con otros modelos, se puede utilizar el CalibradoClassifierCV de sklearn:

```python
from sklearn.calibration import CalibratedClassifierCV

calibrated_nb = CalibratedClassifierCV(MultinomialNB(), cv=5, method="sigmoid")
calibrated_nb.fit(X_train, y_train)
proba = calibrated_nb.predict_proba(X_test)
```

A través de la verificación de intercambio, se adapta al logico regreso a la puntuación original de NB, la probabilidad de obtener más cerca de la frecuencia de clase real.

### 常见陷(Común Gotchas)

1. **负特征值。**Si existe un valor negativo, por ejemplo, bajo ciertas configuraciones TF-IDF o características estandarizadas, debe cambiarse con GaussianNB, o con características de desplazamiento para que se haga correcto.

2. **零方差特征。**GaussianNB debe ser eliminado en la diferencia. Si una característica en un tipo de diferencia es de cero, es decir, todos los valores son iguales, la probabilidad calculada se va a perder de efecto.

3. **类别不平衡。**Si el 99% de los mensajes son mensajes normales, primero.$P(\text{not-spam}) = 0.99$Se puede configurar manualmente las clases de prioridad, o utilizar los parámetros de clase_prioridad de sklearn.

4. **特征缩放。**MultinomioNB  basado en el cálculo, no necesita reducción; GaussianNB  estimación de cada característica estadística, tampoco necesita reducción.

## 交付成果(Envío)

本课产 出:
- `outputs/skill-naive-bayes-chooser.md`: seleccion adapt NB 变体的决策技能
- `code/naive_bayes.py`Desde el 0: Realización de la NB multinomial con la NB gaussiana,并与 sklearn

### 朴素贝叶斯何时失效 (Cuando el ingenuo Bayes falla)

Cuando la hipótesis de independencia conduce a errores de clasificación, no sólo a errores de probabilidad, NB se pierde en efecto.

1. **强特征交互。**Si la clase depende de la combinación de dos características, y no de cualquier característica individual, por ejemplo, el modelo de异或XOR, NB se perderá completamente.

2. **高度相关且证据相反的特征。**Si la característica A muestra basura, la característica B muestra correo normal, pero A y B están completamente relacionados, en la realidad siempre coinciden, NB sólo se puede ver evidencia de conflicto en un lugar sin conflicto.

3. **非常大的训练集。**Cuando los datos son suficientes, los modelos de determinación de regreso lógico pueden aprender hasta los límites de la decisión real, superando a la NB.

En la práctica, estos modelos de fallas se ven muy pocos en las categorías de texto. Los errores causados por las hipótesis de independencia, debilitadas por características individuales, suelen ser mutuamente rechazados.

## 练习(Ejercicios)

1. **平滑实验。**En el texto de datos se utiliza alfa para 0.01 ̊0.1 ̊1.0 ̊10.0 ̊ y 100.0 ̊ entrenamiento MultinomioNB ̊ dibujar la tasa de precisión con la curva de la variación de alfa, ¿dónde alcanza el máximo rendimiento? ¿Por qué es tan grande el alfa tiene efectos?

2. **特征独立性检验。**select a real textbook datacluster, select two obviously related words, e.g. machine和learning──计算 $P(\text{word}_1 \mid \text{class}) \cdot P(\text{word}_2 \mid \text{class})$, con $P(\text{word}_1 \text{ AND } \text{word}_2 \mid \text{class})$¿Hay muchos errores en la hipótesis de independencia? ¿Efectó la tasa de precisión de la clase?

3. **伯努利实现。**扩展代码,加入 BernoulliNB 类──将词袋转换为二元形式,表示出现或缺席,在文本数据上与多边数NB比较准确率──伯努利何时获胜?

4. **NB 与逻辑回归。**En el texto, los dos entrenamientos, aumentaron gradualmente de 100 ejemplos de entrenamiento a 10.000.

5. **垃圾邮件过滤器。**构建完整分类器:对原始邮件文本分词、构建词表、创建词袋特征、训练 MultinomialNB, usar la tasa de precisión y la tasa de recuperación para evaluar, no sólo la tasa de precisión―¿Por qué?

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 朴素贝叶斯（Naive Bayes） | “简单概率分类器” | 在给定类别后特征条件独立的假设下，应用贝叶斯定理的分类器 |
| 条件独立（Conditional Independence） | “特征互不影响” | $P(A, B \mid C) = P(A \mid C) \cdot P(B \mid C)$：已知 $C$ 后，知道 $B$ 不会提供关于 $A$ 的新信息 |
| 拉普拉斯平滑（Laplace Smoothing） | “加一平滑” | 给每个特征添加小计数，防止零概率主导预测 |
| 先验（Prior） | “看到数据前的信念” | $P(\text{class})$：观测任何特征之前各类别的概率 |
| 似然（Likelihood） | “数据有多吻合” | $P(\text{features} \mid \text{class})$：已知类别时观测到这些特征的概率 |
| 后验（Posterior） | “看到数据后的信念” | $P(\text{class} \mid \text{features})$：观测特征后更新的类别概率 |
| 生成模型（Generative Model） | “建模数据如何生成” | 学习 $P(X \mid Y)$ 和 $P(Y)$，再用贝叶斯定理得到 $P(Y \mid X)$ 的模型 |
| 判别模型（Discriminative Model） | “建模决策边界” | 直接学习 $P(Y \mid X)$，不建模 $X$ 如何生成的模型 |
| 对数概率（Log Probability） | “避免下溢” | 使用 $\log P$ 而非 $P$，防止许多小数乘积在浮点表示中变为零 |

## 延伸阅读(Lea más)

- [scikit-learn 朴素贝叶斯文档（Naive Bayes Docs）](https://scikit-learn.org/stable/modules/naive_bayes.html): Tres variaciones y detalles matemáticos
- [McCallum 与 Nigam：朴素贝叶斯文本分类事件模型比较（A Comparison of Event Models for Naive Bayes Text Classification，1998）](https://www.cs.cmu.edu/~knigam/papers/multinomial-aaaiws98.pdf)Comparación clásica de varios tipos de texto con el modelo de texto de Bernuli
- [Rennie 等：应对朴素贝叶斯文本分类器的不良假设（Tackling the Poor Assumptions of Naive Bayes Text Classifiers，2003）](https://people.csail.mit.edu/jrennie/papers/icml03-nb.pdf): en el texto de la nota 改进
- [Ng 与 Jordan：论判别式与生成式分类器（On Discriminative vs. Generative Classifiers，2001）](https://ai.stanford.edu/~ang/papers/nips01-discriminativegenerative.pdf)Prueba NB en menor datos abajo que la logística regreso más rápido
