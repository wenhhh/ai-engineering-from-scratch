# 贝叶斯定理(Teorema de Bayes)

> 概率 describir tu expectativa; teoría de Beilles describir cómo aprendes de la nueva información.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 1，第 06 课（概率基础）
**Time:** ~75 分钟

## 学习目标 (Objetivos de aprendizaje)

-  aplicación de la teoría de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de la probabilidad de
- Desde零 construcción simple贝叶斯 (Naive Bayes) (en inglés)
- Conforme a la mayor probabilidad de que el MAP se haya aplicado a la evaluación de la probabilidad de que el MAP se haya aplicado a la evaluación de la probabilidad de que el MAP se haya aplicado a la evaluación de la probabilidad de que el MAP se haya aplicado a la evaluación de la probabilidad de que el MAP se haya aplicado a la evaluación de la probabilidad de que el MAP se haya aplicado a la evaluación de la probabilidad de que el MAP se haya aplicado a la evaluación de la probabilidad de que el MAP se haya aplicado a la evaluación de la probabilidad de que el MAP se haya aplicado a la evaluación de la probabilidad de que el MAP se haya aplicado a la evaluación de la probabilidad de que el MAP se haya aplicado a la evaluación de la probabilidad de que el MAP se haya aplicado a la evaluación de la probabilidad de que el MAP se haya aplicado a la evaluación de la probabilidad de que el MAP.
- Utilizaciones de la versión beta binomial (Beta-Binomial)

## 问题(El problema)

¿Cuál es la probabilidad de que tengas una enfermedad real?

La mayoría de la gente dirá que el 99%... La respuesta real depende de la rareza de esta enfermedad... Si solo 1 de cada 10.000 personas tiene una enfermedad, la probabilidad de padecer un resultado positivo es de solo 1%... el resto del 99% de los resultados positivos proviene de la información errónea de personas sanas...

Esto no es un cambio de cerebro rápido, sino una teoría de Bayes. En cada filtro de correo basura, sistema de diagnóstico médico y modelo de aprendizaje automático de incertidumbre cuantitativa, todos utilizan esta teoría: de una creencia surgir, observar la evidencia, y luego actualizar la creencia.

No entender esto en cuanto a construir un sistema de aprendizaje automático, conducirá a una interpretación errónea del modelo de salida, a la configuración de valores incorrectos, y a la entrega de previsiones de exceso de confianza.

## 概念(El concepto)

### Desde la probabilidad conjunta hasta Bayes)

Se ha presentado la situación en la que se encuentran los trabajadores.

```math
P(A \mid B) = \frac{P(A \text{ and } B)}{P(B)}
```

Para el país:

```math
P(B \mid A) = \frac{P(A \text{ and } B)}{P(A)}
```

Dos expresiones tienen la misma molécula:$P(A \text{ and } B)$❖ ordenarlos相等, reorganizar:

```math
\begin{aligned}
P(A \text{ and } B) &= P(A \mid B) \cdot P(B) = P(B \mid A) \cdot P(A) \\[4pt]
&\text{Therefore:} \\[4pt]
P(A \mid B) &= \frac{P(B \mid A) \cdot P(A)}{P(B)}
\end{aligned}
```

Éste es el teorema de Bayes: cuatro dimensiones, una ecuación.

### Cuatro partes)

| 部分 | 名称 | 含义 |
|------|------|---------------|
| $P(A \mid B)$ | 后验（Posterior） | 观察证据 $B$ 后，对 $A$ 更新后的信念 |
| $P(B \mid A)$ | 似然（Likelihood） | 如果 $A$ 为真，证据 $B$ 出现的可能性 |
| $P(A)$ | 先验（Prior） | 观察任何证据之前，对 $A$ 的信念 |
| $P(B)$ | 证据（Evidence） | 在所有可能情况下观察到 $B$ 的总概率 |

 Evidencias $P(B)$起归一化作用── puede utilizarse la fórmula de probabilidad completa para desarrollarlo:

```math
P(B) = P(B \mid A) \cdot P(A) + P(B \mid \text{not } A) \cdot P(\text{not } A)
```

### 医学检测示例 (ejemplo de prueba médica)

 1 persona de cada 10.000 personas afectada por una enfermedad                                                                                                                                                                                                                                                         

```math
\begin{aligned}
P(\text{sick}) &= 0.0001 \quad \text{(prior: disease is rare)} \\
P(\text{positive} \mid \text{sick}) &= 0.99 \quad \text{(likelihood: test catches it)} \\
P(\text{positive} \mid \text{healthy}) &= 0.01 \quad \text{(false positive rate)} \\[6pt]
P(\text{positive}) &= P(\text{positive} \mid \text{sick}) \cdot P(\text{sick}) + P(\text{positive} \mid \text{healthy}) \cdot P(\text{healthy}) \\
&= 0.99 \cdot 0.0001 + 0.01 \cdot 0.9999 \\
&= 0.000099 + 0.009999 \\
&= 0.010098 \\[6pt]
P(\text{sick} \mid \text{positive}) &= P(\text{positive} \mid \text{sick}) \cdot P(\text{sick}) / P(\text{positive}) \\
&= 0.99 \cdot 0.0001 / 0.010098 \\
&= 0.0098 \\
&= 0.98\%
\end{aligned}
```

No hasta el 1%. La mayoría de los pacientes que padecen enfermedades raras, incluso si las pruebas son precisas, tienen resultados positivos falsos.

### 垃垃圾邮件过示例(Spam filtro ejemplo)

¿Has recibido un correo con la palabra "lotería"? ¿Es basura?

```math
\begin{aligned}
P(\text{spam}) &= 0.3 \quad \text{(30\% of email is spam)} \\
P(\text{"lottery"} \mid \text{spam}) &= 0.05 \quad \text{(5\% of spam emails contain "lottery")} \\
P(\text{"lottery"} \mid \text{not spam}) &= 0.001 \quad \text{(0.1\% of legitimate emails contain "lottery")} \\[6pt]
P(\text{"lottery"}) &= 0.05 \cdot 0.3 + 0.001 \cdot 0.7 \\
&= 0.015 + 0.0007 \\
&= 0.0157 \\[6pt]
P(\text{spam} \mid \text{"lottery"}) &= 0.05 \cdot 0.3 / 0.0157 \\
&= 0.955 \\
&= 95.5\%
\end{aligned}
```

Una palabra sobre la probabilidad de 30%  se elevará a 95.5% ⋅ real basura filtrará al mismo tiempo a cientos de palabras aplicadas ⋅ método ⋅

### 朴素贝叶斯: independencia性假设 (Naive Bayes: suposición de independencia)

La hipótesis de que todas las características son independientes después de una clase determinada, ampliará el método a varias características:

```math
P(\text{class} \mid \text{feature}_1, \text{feature}_2, \ldots, \text{feature}_n) = \frac{P(\text{class}) \cdot P(\text{feature}_1 \mid \text{class}) \cdot P(\text{feature}_2 \mid \text{class}) \cdots P(\text{feature}_n \mid \text{class})}{P(\text{feature}_1, \text{feature}_2, \ldots, \text{feature}_n)}
```

朴素指的就是独立性假设──文本中词语的出现并不独立("New"与"York" 相关)── pero esta hipótesis tiene un efecto sorprendente en la práctica, ya que la clasificación sólo requiere la clasificación de los tipos, sin necesidad de generar probabilidades de calificación posterior──

Debido a que todas las clases de las moléculas son las mismas, se puede ignorar la molécula, sólo comparar las moléculas:

```math
\text{score}(\text{class}) = P(\text{class}) \cdot \prod_i P(\text{feature}_i \mid \text{class})
```

选择得分最高的类──

### Maximum似然估计 (estimación máxima de probabilidad, MLE)

¿Cómo obtener datos de entrenamiento?$P(\text{feature} \mid \text{class})$¿Cuánto tiempo?

```math
P(\text{"free"} \mid \text{spam}) = \frac{\text{number of spam emails containing "free"}}{\text{total spam emails}}
```

Esto es MLE: seleccionar para hacer que los datos de observación aparezcan con el valor de parámetros más probable.

 Problema es: si un término nunca aparece en el entrenamiento basura, MLE le dará una probabilidad de cero.

```math
P(\text{word} \mid \text{class}) = \frac{\text{count}(\text{word}, \text{class}) + 1}{\text{total\_words\_in\_class} + \text{vocabulary\_size}}
```

Dá cada cuento más 1, asegúrate de que no hay probabilidad de cero.

En todos los entrenamientos no aparecen palabras en la lista de palabras.`predict`Lo pasaré porque no proporciona ninguna prueba de dos clases.

### Maximum a posteriori,MAP)

MLE 问: ¿Qué factores pueden ser maximizados $P(\text{data} \mid \text{parameters})$¿ Qué ?

MAP 问: ¿Qué factores pueden ser maximizados $P(\text{parameters} \mid \text{data})$¿ Qué ?

Según la teoría de Bayes:

```math
P(\text{parameters} \mid \text{data}) \propto P(\text{data} \mid \text{parameters}) \cdot P(\text{parameters})
```

MAP para los parámetros en sí mismos se suman a los primeros experimentos. Si usted piensa que los parámetros deben ser más pequeños, use la pena para expresar los primeros experimentos de un valor numérico mayor. Esto es lo mismo que el L2 en el aprendizaje automático.

| 估计方法 | 优化目标 | 机器学习中的对应方法 |
|------------|-----------|---------------|
| MLE | $P(\text{data} \mid \text{params})$ | 不带正则化的训练 |
| MAP | $P(\text{data} \mid \text{params}) \cdot P(\text{params})$ | L2 / L1 正则化 |

### 贝叶斯学派与频率学派:实践差异 (Beyesian vs frequentist: la diferencia práctica)

频率学派(Frequentist)将参数视为固定的未知量──他们问: Si repitieras este experimento muchas veces, ¿qué pasaría?

贝叶斯学派 (Bayesian) Usar para representar los parámetros distribuidos. Ellos preguntan:  De acuerdo con lo observado, ¿qué tipo de creencia tengo en los parámetros?

Cuando se construye un sistema de aprendizaje automático, las diferencias reales entre los dos son las siguientes:

| 方面 | 频率学派 | 贝叶斯学派 |
|--------|-------------|----------|
| 输出 | 点估计 | 数值上的分布 |
| 不确定性 | 置信区间（Confidence Interval，针对过程） | 可信区间（Credible Interval，针对参数） |
| 小样本数据 | 可能过拟合 | 先验起正则化作用 |
| 计算 | 通常更快 | 常需要采样（马尔可夫链蒙特卡洛，Markov Chain Monte Carlo，MCMC） |

La mayoría de los sistemas de aprendizaje en el entorno de producción adoptan métodos de aprendizaje de frecuencia (SGD, punto de estimación) ⋅ cuando se necesita un nivel de incertidumbre (medicina, seguridad, sistema clave), o falta de datos (menos aprendizaje, inicio frío) ⋅ el método de Beyes puede tener más ventajas.

### 贝叶斯思维为何对机器学习重要 (¿Por qué el pensamiento bayesiano es importante para el aprendizaje automático?)

Este tipo de contacto no es sólo una clase:

**先验就是正则化。**权重的高斯先验对应 L2 正规化,拉普拉斯先验对应 L1── cada vez que se suma a un proyecto de normalización, se está expresando su propio valor esperado de manera básica.

**后验表示不确定性。**Una sola probabilidad de predicción no puede decirle cuánto tiempo tiene el modelo en la estimación.$P(\text{spam})$En 0.8 a 0.95 之间.

**贝叶斯更新就是在线学习。**La experiencia de hoy se convierte en la experiencia de mañana. Cuando el modelo ve nuevos datos, aumenta la creencia, no necesita volver a entrenarse desde cero.

**模型比较也是贝叶斯式的。**贝叶斯信息准则 (BIC) 边缘似然 (Márginal Probabilidad) y 贝叶斯因子 (Beyes Factor) 贝叶斯推理 (BIC) se utiliza para hacer una selección entre modelos, evitando al mismo tiempo la over-adaptation (en inglés)

```figure
bayes-update
```

## 动手实现(Construirlo)

### 第 1 步:贝叶斯定理函数(Pase 1: función del teorema de Bayes)

```python
def bayes(prior, likelihood, false_positive_rate):
    evidence = likelihood * prior + false_positive_rate * (1 - prior)
    posterior = likelihood * prior / evidence
    return posterior

result = bayes(prior=0.0001, likelihood=0.99, false_positive_rate=0.01)
print(f"P(sick|positive) = {result:.4f}")
```

### Paso 2: Clasificador de Bayes Ingenuo)

```python
import math
from collections import defaultdict

class NaiveBayes:
    def __init__(self, smoothing=1.0):
        self.smoothing = smoothing
        self.class_counts = defaultdict(int)
        self.word_counts = defaultdict(lambda: defaultdict(int))
        self.class_word_totals = defaultdict(int)
        self.vocab = set()

    def train(self, documents, labels):
        for doc, label in zip(documents, labels):
            self.class_counts[label] += 1
            words = doc.lower().split()
            for word in words:
                self.word_counts[label][word] += 1
                self.class_word_totals[label] += 1
                self.vocab.add(word)

    def predict(self, document):
        words = [word for word in document.lower().split() if word in self.vocab]
        total_docs = sum(self.class_counts.values())
        vocab_size = len(self.vocab)
        best_class = None
        best_score = float("-inf")
        for cls in self.class_counts:
            score = math.log(self.class_counts[cls] / total_docs)
            for word in words:
                count = self.word_counts[cls].get(word, 0)
                total = self.class_word_totals[cls]
                score += math.log((count + self.smoothing) / (total + self.smoothing * vocab_size))
            if score > best_score:
                best_score = score
                best_class = cls
        return best_class
```

La probabilidad de un número se mantiene estable en el valor numérico, en matemáticas, y el precio es igual.

### Paso 3: Entrenamiento en datos de spam)

```python
train_docs = [
    "win free money now",
    "free lottery ticket winner",
    "claim your prize today free",
    "urgent offer free cash",
    "congratulations you won free",
    "meeting tomorrow at noon",
    "project update attached",
    "can we schedule a call",
    "quarterly report review",
    "lunch on thursday sounds good",
    "team standup notes attached",
    "please review the pull request",
]

train_labels = [
    "spam", "spam", "spam", "spam", "spam",
    "ham", "ham", "ham", "ham", "ham", "ham", "ham",
]

classifier = NaiveBayes()
classifier.train(train_docs, train_labels)

test_messages = [
    "free money waiting for you",
    "meeting rescheduled to friday",
    "you won a free prize",
    "please review the attached report",
]

for msg in test_messages:
    print(f"  '{msg}' -> {classifier.predict(msg)}")
```

### Paso 4: Inspeccionar las probabilidades aprendidas)

```python
def show_top_words(classifier, cls, n=5):
    vocab_size = len(classifier.vocab)
    total = classifier.class_word_totals[cls]
    probs = {}
    for word in classifier.vocab:
        count = classifier.word_counts[cls].get(word, 0)
        probs[word] = (count + classifier.smoothing) / (total + classifier.smoothing * vocab_size)
    sorted_words = sorted(probs.items(), key=lambda x: x[1], reverse=True)
    for word, prob in sorted_words[:n]:
        print(f"    {word}: {prob:.4f}")

print("\nTop spam words:")
show_top_words(classifier, "spam")
print("\nTop ham words:")
show_top_words(classifier, "ham")
```

## 实际应用(Use It)

El aprendizaje de la información ofrece una simple aplicación que puede ser utilizada para la producción:

```python
from sklearn.feature_extraction.text import CountVectorizer
from sklearn.naive_bayes import MultinomialNB
from sklearn.metrics import classification_report

vectorizer = CountVectorizer()
X_train = vectorizer.fit_transform(train_docs)
clf = MultinomialNB()
clf.fit(X_train, train_labels)

X_test = vectorizer.transform(test_messages)
predictions = clf.predict(X_test)
for msg, pred in zip(test_messages, predictions):
    print(f"  '{msg}' -> {pred}")
```

算法相同──CountVectorizer 负责分词和构建词表──MultinomialNB 内部处理平滑和对数概率──你从零编写的版本用40 行实现了同样的功能──

## 交付成果(Envío)

En este caso, la clase de NaiveBayes construida muestra un proceso completo: la estimación de probabilidad de la tasación de los términos, así como la predicción de la cantidad de espacio.`code/bayes.py`El código de base depende de Python 标准库, puede ejecutarse de un extremo a otro.`code/bayes.ts`, también sólo utilizar Node 标准库──

### 共先验(Priores conjugados)

Cuando la pre-experiencia y la posterior pertenecen a la misma familia distribuida, esta pre-experiencia se llama 共先验── esto hace que el update en el átomo sea muy simple: no se necesita un número de valores, se puede obtener una posterior conclusión──

| 似然 | 共轭先验 | 后验 | 示例 |
|-----------|----------------|-----------|---------|
| 伯努利分布（Bernoulli） | $\text{Beta}(a, b)$ | $\text{Beta}(a + \text{successes}, b + \text{failures})$ | 估计硬币正面概率的偏差 |
| 正态分布（Normal，方差已知） | $\text{Normal}(\mu_0, \sigma_0)$ | Normal(weighted mean, smaller variance) | 传感器校准 |
| 泊松分布（Poisson） | $\text{Gamma}(a, b)$ | $\text{Gamma}(a + \text{sum of counts}, b + n)$ | 到达率建模 |
| 多项分布（Multinomial） | $\text{Dirichlet}(\alpha)$ | $\text{Dirichlet}(\alpha + \text{counts})$ | 主题建模、语言模型 |

Esto es importante: no hay una experiencia previa, necesitas una muestra de Monte Carlo o una inferencia variativa para que la experiencia posterior sea más cercana.

La distribución beta es la más común de las experiencias comunes en la práctica.$\text{Beta}(a, b)$Expresar su creencia en los parámetros de probabilidad, promedio es $a/(a+b)$¿Qué es eso?$a+b$越大, distribución越集中(信心越强)

贝塔先验的特殊情况:
- $\text{Beta}(1, 1)$= 均分布──你对该参数没有偏见──
- $\text{Beta}(10, 10)$= El valor máximo se encuentra en 0,5♦
- $\text{Beta}(1, 10)$= 偏向0──你认为参数较小──

更新规则非常简单:

```math
\begin{aligned}
\text{Prior:} \quad & \text{Beta}(a, b) \\
\text{Data:} \quad & s \text{ successes}, f \text{ failures} \\
\text{Posterior:} \quad & \text{Beta}(a + s, b + f)
\end{aligned}
```

No necesito un montón de dinero, no necesito un montón de dinero, sólo necesito un poco más de dinero.

### 序贯贝叶斯更新(actualización bayesiana secuencial)

El sistema real es el de hacer un aumento de aprendizaje, sin necesidad de volver a procesar todos los datos históricos.

具体例: estimate de si una moneda es justa o no.

**第 1 天：尚无数据。**
Desde la primera experiencia$\text{Beta}(1, 1)$No tienes preferencias.
- Previo de la evaluación: 0,5
- Previo experimentar en [0, 1]

**第 2 天：观察到 7 次正面、3 次反面。**
$\text{Posterior} = \text{Beta}(1 + 7, 1 + 3) = \text{Beta}(8, 4)$
- 后验平均值:$8/12 = 0.667$
-  Evidencias que muestran que el moneda está orientada hacia la derecha

**第 3 天：又观察到 5 次正面、5 次反面。**
La experiencia de ayer será la experiencia de hoy.
$\text{Posterior} = \text{Beta}(8 + 5, 4 + 5) = \text{Beta}(13, 9)$
- 后验平均值:$13/22 = 0.591$
- Los nuevos datos de la balanza está en el punto de regreso más cerca de 0,5 .

```mermaid
graph LR
    A["先验<br/>Beta(1,1)<br/>均值 = 0.50"] -->|"7 次正面，3 次反面"| B["后验 1<br/>Beta(8,4)<br/>均值 = 0.67"]
    B -->|"成为先验"| C["先验 2<br/>Beta(8,4)"]
    C -->|"5 次正面，5 次反面"| D["后验 2<br/>Beta(13,9)<br/>均值 = 0.59"]
```

观测顺序 no es importante.$\text{Beta}(1,1)$Se me ocurre, una vez, con 12 veces en frente y 8 veces en contra, también me ocurre lo mismo.$\text{Beta}(13, 9)$ Actualizarse en forma continua y en cantidad en comparación con los precios matemáticos, pero actualizarse en forma continua sin necesidad de almacenar datos originales, es posible tomar decisiones en cada paso.

Es la base de la producción de sistemas de aprendizaje en línea.

### 测试的联系与 A/B 测试的联系(conexión a Pruebas A/B)

El A/B 测试 es otra forma de expresión de la hipótesis de Bayes.

场景: 你在测试两种按颜色, versión A(蓝色) y versión B(绿色),想知道哪一种能获得更多点击──

贝叶斯 A/B 测试:

1. **先验。**Dos versiones de todo el mundo$\text{Beta}(1, 1)$開始, no hay preferencias previas.
2. **数据。** versión A:1000 veces muestra de 50 veces de clic.
3. **后验。**
   - A: $\text{Beta}(1 + 50, 1 + 950) = \text{Beta}(51, 951)$ Valor medio = 0,051
   - B: $\text{Beta}(1 + 65, 1 + 935) = \text{Beta}(66, 936)$△ promedio = 0,066
4. **决策。**计算 $P(B > A)$, es decir, la tasa de conversión real de B es mayor que la probabilidad de A.

解析计算   análisis$P(B > A)$Es muy difícil, pero el método de Monte Carlo hace que sea simple:

```
1. 从 Beta(51, 951) 抽取 100,000 个样本 -> samples_A
2. 从 Beta(66, 936) 抽取 100,000 个样本 -> samples_B
3. P(B > A) = 样本中 B > A 的比例
```

Si es que$P(B > A) > 0.95$, en la versión B. Si entre 0.05 y 0.95, continuaremos recogiendo datos.$P(B > A) < 0.05$, en la versión A.

Las ventajas de A/B 测试:
-  get direct probabilidad 陈述: B Mejor probabilidad es de 97% 
-  no hay diferencias de valor, ni necesariamente se puede rechazar la hipótesis original para expresarse
- Puedes ver los resultados en cualquier momento, sin aumentar la tasa de falsos positivos (no hay problemas)
- Se puede incorporar conocimientos previos (por ejemplo, los test previos muestran que la tasa de conversión suele estar en el 38%)

| 方面 | 频率学派 A/B | 贝叶斯 A/B |
|--------|----------------|--------------|
| 输出 | p 值 | $P(B > A)$ |
| 解释 | “如果 A=B，这些数据有多出乎意料？” | “B 优于 A 的可能性有多大？” |
| 提前停止 | 增加假阳性 | 可随时安全停止（前提是先验选择恰当且模型设定正确） |
| 先验知识 | 不使用 | 编码为贝塔先验 |
| 决策规则 | $p < 0.05$ | $P(B > A) > \text{threshold}$ |

## 练习(Ejercicios)

1. **多次检测。** Un paciente presenta positivo en dos exámenes independientes  Dos exámenes con una tasa de confirmación de 99%, una tasa de enfermedad de 100.000)  Dos exámenes después de $P(\text{sick})$¿Cuánto? ¿Será la primera prueba posterior como la segunda prueba previa?

2. **平滑的影响。**¿Cómo cambia la probabilidad de palabras más alta? Cuando se suaviza = 0, y una palabra aparece sólo en el correo normal, ¿qué sucede?

3. **添加特征。**扩展 NaiveBayes 类,除词频外,也将消息长度(短/长) como rasgo.$P(\text{short} \mid \text{spam})$Y $P(\text{short} \mid \text{ham})$, y los incorporará en el resultado de la predicción.

4. **手算 MAP。**给定观测数据 ((10 veces抛硬币中的7 veces正面),使用 $\text{Beta}(2,2)$Prevé calcular la probabilidad de la tasa de mortalidad en el mapa  estimación,并 con MLE  estimación$7/10$) Comparar

### 提示(Intigo)

**练习 1。**调用                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `bayes`Una vez obtenida la probabilidad de prueba posterior a la primera prueba, se vuelve a utilizar esta probabilidad posterior como prueba previa.`sequential_bayes(prior, likelihood, false_positive_rate, 2)`∞ debe dar el mismo valor, cerca de 0,5∞

**练习 2。**Para cada uno de ellos , crea uno .`NaiveBayes(smoothing=s)`, en el mismo dato de entrenamiento, y imprimir sus respectivos `top_words`◊ Cuando el valor de la limpieza es 0 ⋅, la probabilidad de palabras que nunca aparecieron en el correo basura es 0, por lo que su número no se define ⋅

**练习 3。**统计垃圾邮件和正常邮件中各有多少条短消息,分别分为各类信息总数,分为: 垃圾邮件和正常邮件中各有多少条短消息,分为各类信息总数,分为各类信息总数,分为各类信息总数,分为各类信息总数,分为各类信息总数,分为各类信息总数,分为各类信息总数,分为各类信息总数,分为各类信息总数,分为各类信息总数,分为各类信息总数,分为`predict`En el caso de los grupos de probabilidad, el porcentaje de probabilidad de cada uno de los grupos de probabilidad es de 1 o no.

**练习 4。** para $\text{Beta}(\alpha, \beta)$Prevé, mapa  estimación $\frac{h + \alpha - 1}{n + \alpha + \beta - 2}$。Entra en$h = 7$¿Qué es esto?$n = 10$, el resultado debe ser entre MLE(0.7) y el número de experimentos anteriores(0.5) entre¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬

## 关键术语(Términos clave)

| 术语 | 通俗说法 | 实际含义 |
|------|----------------|----------------------|
| 先验（Prior） | “我的初始猜测” | 观察证据之前的 $P(\text{hypothesis})$。在机器学习中对应正则化项。 |
| 似然（Likelihood） | “数据有多吻合” | $P(\text{evidence} \mid \text{hypothesis})$。在特定假设下，观测数据出现的可能性。 |
| 后验（Posterior） | “我更新后的信念” | $P(\text{hypothesis} \mid \text{evidence})$。先验乘以似然，再归一化。 |
| 证据（Evidence） | “归一化常数” | 所有假设下的 $P(\text{data})$。保证后验之和为 1。 |
| 朴素贝叶斯（Naive Bayes） | “那个简单的文本分类器” | 假设给定类别后特征独立的分类器。即使假设不成立，也能取得良好效果。 |
| 拉普拉斯平滑（Laplace Smoothing） | “加一平滑” | 给每个特征添加一个小计数，防止未见数据导致零概率。 |
| 最大似然估计（MLE） | “直接用频率” | 选择最大化 $P(\text{data} \mid \text{parameters})$ 的参数。没有先验，数据少时可能过拟合。 |
| 最大后验估计（MAP） | “带先验的 MLE” | 选择最大化 $P(\text{data} \mid \text{parameters}) \cdot P(\text{parameters})$ 的参数，等价于正则化 MLE。 |
| 对数概率（Log-probability） | “在对数空间中计算” | 用 $\log(P)$ 代替 $P$，避免许多小数相乘时浮点下溢。 |
| 假阳性（False Positive） | “误报” | 检测为阳性，但真实状态为阴性。它是基础概率谬误的成因。 |

## 延伸阅读(Lea más)

- [3Blue1Brown：贝叶斯定理](https://www.youtube.com/watch?v=HZGCoVF3YvM)- Usar ejemplos de análisis médicos para hacer una explicación visual
- [Stanford CS229：生成式学习算法](https://cs229.stanford.edu/main_notes.pdf)- la relación entre la norma y el modelo de determinación
- [Think Bayes（贝叶斯思维）](https://greenteapress.com/wp/think-bayes/)- 附Python 代码的免费贝叶斯统计书籍
- [scikit-learn 朴素贝叶斯](https://scikit-learn.org/stable/modules/naive_bayes.html)- la realización de la producción y la aplicación de los diferentes tipos de
