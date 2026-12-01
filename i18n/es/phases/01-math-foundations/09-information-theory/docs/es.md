# 信息论(Teoría de la información)

> 信息论 mide el grado de incidencia, la función de pérdida en base a esto.

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 1，第 06 课（概率）
**Time:** ~60 分钟

## 学习目标 (Objetivos de aprendizaje)

- Desde零计算(Entropía) 交叉(Cross-entropía) y KL 散度(KullbackLeibler Divergencia, KL), explicar la relación entre ellos
- 推导为什么最小化交叉损失等价于最大化对数似然
- 计算特征与目标之间的互信息(Mutual Information), según el orden de la importancia de las características
- 将困惑度(Perplexity) Explicar por el lenguaje modelo de selección

## 问题(El problema)

Tu entrenamiento cada clase de modelos cuando todo se va a utilizar.`CrossEntropyLoss()`, en el lenguaje modelo de los trabajos se verá la confusión, en el cambio de autoencoderador, VAE) 蒸 y en la base de la humanidad contra de la fuerza química习 (Reflexion Learning from Human Feedback, RLHF) se leerán hasta KL 散度── estos conceptos no están aislados entre sí, sino en la forma de la misma idea de diferentes manifestaciones──

El teorista Claude Shannon, fundado en 1948 con el propósito de resolver el problema de la comunicación, ha demostrado que el entrenamiento de las redes neuronales es también un problema de comunicación: el modelo trata de aprender a crear un poder de crecimiento, transmitir un mensaje correcto.

Esta clase construye cada fórmula desde cero, para que entiendas su origen y por qué es efectiva.

## 概念(El concepto)

### 信息量:意外程度 (Sobre sorpresa)  信息量:意外程度 (Sobre sorpresa)  信息量:意外程度 (Sobre sorpresa) 信息量:意外程度 (Sobre sorpresa) 信息量:意外程度 (surprise)) 信息量:意外程度 (surprise))

Cuando ocurra algo poco probable, lleve más información.

概率为 $p$Su contenido de información es:

```math
I(x) = -\log(p(x))
```

Es decir, el número de números de base es igual, la unidad es diferente.

```
事件               概率           意外程度（比特）
公平硬币正面       0.5            1.0
掷出 6 点          0.167          2.58
千分之一的事件     0.001          9.97
必然事件           1.0            0.0
```

La cantidad de información de los eventos inevitables es cero, porque ya sabes que ocurrirán.

### : average unexpected degree (entropia)

 es una expectativa de la incómodalidad de la distribución de todos los posibles resultados.

```math
H(P) = -\sum_{x} p(x) \log(p(x))
```

El valor máximo de la variación de 2 divisas de la moneda justa es de 1 bits. La moneda justa es de 99% de la moneda justa.

```math
\begin{aligned}
\text{Fair coin:} \quad & H = -(0.5 \log_2(0.5) + 0.5 \log_2(0.5)) = 1.0 \text{ bit} \\
\text{Biased coin:} \quad & H = -(0.99 \log_2(0.99) + 0.01 \log_2(0.01)) = 0.08 \text{ bits}
\end{aligned}
```

 Incertidumbre ineliminable en la distribución de la medida.

### 交叉: 你每日使用的损失函数(Cross-Entropy (La función de pérdida que usas todos los días))

交叉衡量用分布 $Q$编码实际来自己布 $P$En el caso de los eventos, hay muchas sorpresas.

```math
H(P, Q) = -\sum_{x} p(x) \log(q(x))
```

$P$Es verdad distribuido,$Q$Es un modelo de predicción.$Q$Con$P$完全一致,交叉就等于──任何不匹配都会使它增大──

En el grupo,$P$Es un vector de una sola velocidad, en realidad, el tipo de velocidad es de 1, y el resto es de 0.

```math
H(P, Q) = -\log(q(\text{true\_class}))
```

Esta es la fórmula completa de la pérdida: maximizar la probabilidad de pronóstico de la clase correcta.

### KL 散度: Distancia entre distribuciones

KL 散度衡用 $Q$ sustitución $P$时增加了多少意外程度──

```math
\begin{aligned}
D_{KL}(P \,\|\, Q) &= \sum_{x} p(x) \log(p(x) / q(x)) \\
&= H(P, Q) - H(P)
\end{aligned}
```

交叉等于加 KL 散度── 恒定的真实分布在训练期间, por lo tanto minimizar交叉等于最小化 KL 散度── 你在推动模型分布接近真实分布──

KL 散度不对称:$D_{KL}(P \Vert Q) \ne D_{KL}(Q \Vert P)$No es una medida de distancia real.

### 互信息(Información mutua)

互信息衡知道一个变量之后,能获得多少关于另一个变量的信息──

```math
\begin{aligned}
I(X; Y) &= H(X) - H(X \mid Y) \\
&= H(X) + H(Y) - H(X, Y)
\end{aligned}
```

Si es que$X$Con$Y$独立,互信息为零, saber que una variable no puede proporcionar información de otra variable. Si ambas están completamente relacionadas, la información entre sí es igual a cualquier variable.

En el caso de la selección de características, la interacción entre las características y el objetivo es alta, la interacción entre las características es útil; la interacción entre las características es baja, la interacción entre las características y el objetivo es ruido.

### 条件(Entropia condicional)

$H(Y \mid X)$衡量观察 $X$后,$Y$Hay mucho más incierto.

```math
H(Y \mid X) = H(X,Y) - H(X)
```

两种极端情况:
- Si es que$X$完全决定  Estoy seguro de que no .$Y$, entonces$H(Y \mid X) = 0$❖ saber $X$Ya lo hemos eliminado.$Y$La total incertidumbre:$X$= temperatura de la temperatura,$Y$= 华氏温度──
- Si es que$X$No ofrecen nada acerca de$Y$La información es$H(Y \mid X) = H(Y)$❖ saber $X$完全不会减少不确定性── por ejemplo:$X$= 抛硬币的结果,$Y$= El tiempo de mañana...

条件始终非负,且不超过 $H(Y)$¿Qué es esto ?

```math
0 \le H(Y \mid X) \le H(Y)
```

En el aprendizaje automático, el árbol de decisión utiliza las condiciones ── en cada división, el algoritmo selecciona $H(Y \mid X)$Las características más pequeñas$X$, es decir , eliminar los etiquetas$Y$La última característica incierta:

### 联合(Entropia conjunta)

$H(X,Y)$Sí $X$Con$Y$联合分布的──

```math
H(X,Y) = -\sum_{x} \sum_{y} p(x,y) \log(p(x,y))
```

关键性质:

```math
H(X,Y) \le H(X) + H(Y)
```

Cuando$X$Con$Y$Se crean independientes. Si comparten información, se unen en menor medida que los demás.

```mermaid
graph TD
    subgraph "信息维恩图（Information Venn Diagram）"
        direction LR
        HX["H(X)"]
        HY["H(Y)"]
        MI["I(X;Y)<br/>互信息"]
        HXgY["H(X|Y)<br/>= H(X) - I(X;Y)"]
        HYgX["H(Y|X)<br/>= H(Y) - I(X;Y)"]
        HXY["H(X,Y) = H(X) + H(Y) - I(X;Y)"]
    end

    HXgY --- MI
    MI --- HYgX
    HX -.- HXgY
    HX -.- MI
    HY -.- MI
    HY -.- HYgX
    HXY -.- HXgY
    HXY -.- MI
    HXY -.- HYgX
```

关系如下:
- $H(X,Y) = H(X) + H(Y \mid X) = H(Y) + H(X \mid Y)$
- $I(X;Y) = H(X) - H(X \mid Y) = H(Y) - H(Y \mid X)$
- $H(X,Y) = H(X) + H(Y) - I(X;Y)$

### Profundidad en el entendimiento de los demás

互信息                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           $I(X;Y)$量化知道 después de una variación, la incertidumbre de otra variación se redujo mucho.

```math
\begin{aligned}
I(X;Y) &= H(X) - H(X \mid Y) \\
&= H(Y) - H(Y \mid X) \\
&= H(X) + H(Y) - H(X,Y) \\
&= \sum_{x} \sum_{y} p(x,y) \log\left(\frac{p(x,y)}{p(x) \, p(y)}\right)
\end{aligned}
```

Sexualidad:
- Siempre hay$I(X;Y) \ge 0$◊ Observar no te hará perder información―
- Cuando y sólo cuando$X$Con$Y$独立时,$I(X;Y) = 0$¿Qué es eso?
- $I(X;Y) = I(Y;X)$ tiene una homogeneidad diferente a la de KL 散度
- $I(X;X) = H(X)$变量与自己共享全部信息──

**用互信息做特征选择。**En el aprendizaje automático, necesitas ser capaz de proporcionar características de la información objetivo. La información interactiva proporciona un método de clasificación de características basado en la teoría:

1. Para cada característica$X_i$, calcular $I(X_i; Y)$, entre ellos $Y$Es el objetivo de la transformación.
2. 按互信息(MI) 得分对特征排序──
3.  保留前                  $k$个特征──

Esto se aplica a la relación arbitraria entre características y objetivos: lineal, no lineal, unímede o no unímede. Los coeficientes relacionados con la información pueden captar sólo relaciones lineares. La información interpersonal puede captar cualquier dependencia estadística, pero en datos limitados, su estimación requiere una cantidad de muestras suficiente y una caja de distribución razonable.

| 方法 | 可检测关系 | 计算成本 | 能处理类别变量？ |
|--------|---------|-------------------|---------------------|
| 皮尔逊相关（Pearson Correlation） | 线性关系 | $O(n)$ | 否 |
| 斯皮尔曼相关（Spearman Correlation） | 单调关系 | $O(n \log n)$ | 否 |
| 互信息（Mutual Information） | 任意统计依赖 | 使用分箱时 $O(n \log n)$ | 是 |

### 标签平滑与交叉(Lisquizamiento de etiquetas y entropía cruzada)

标准分类使用硬目标:[0, 0, 1, 0]──真实类别概率为 1,其余为 0──标签平滑(Lebel Smoothing) 用软目标替代它们:

```math
\text{soft\_target} = (1 - \epsilon) \cdot \text{hard\_target} + \epsilon / \text{num\_classes}
```

Cuando$\epsilon = 0.1$且有4 个类别时:
- 硬目标:[0, 0, 1, 0]
- 软目标:[0.025, 0.025, 0.925, 0.025]

Desde el punto de vista informático, el etiquetado de la distribución de los objetivos aumentó a 0, sin incertidumbre, sin objetivos más bajos.

Los beneficios de hacer esto:
- 防止模型将 logits 推到极端值 (en el caso de los modelos de logits, que se ajustan completamente a los objetivos de logits)
- 起正则化作用: el modelo no puede alcanzar el 100% de confianza
-  mejorar la calificación: la probabilidad de previsión puede reflejar la realidad de la incertidumbre
-  Reducir las diferencias entre el entrenamiento y el comportamiento de la recomendación

Usando etiquetas de la página web, el código de acceso es el siguiente:

```math
L = (1 - \epsilon) \cdot \text{CE}(\text{hard\_target}, \text{prediction}) + \epsilon \cdot H_{\text{uniform}}(\text{prediction})
```

El segundo tipo de castigo es la predicción de la distribución media, directamente a la confianza.

### 交叉为何是标准分类损失(¿Por qué la entropía cruzada es la pérdida de clasificación)

Tres puntos de vista, conclusión igual.

**信息论视角。**交叉 medir con el modelo de distribución en lugar de la distribución real desperdició muchos bits.

**最大似然视角。**对于真实类别为    por qué no lo haces$y_i$de la $N$个训练样本:

```math
\begin{aligned}
\text{Likelihood} &= \prod_i q(y_i) \\
\text{Log-likelihood} &= \sum_i \log(q(y_i)) \\
\text{Negative log-likelihood} &= -\sum_i \log(q(y_i))
\end{aligned}
```

La última línea es el trayecto  pérdida                                                                                                                                                                                                                                                         

**梯度视角。**交叉对逻辑的梯度就是 (predecicionado - verdadero),简洁、稳定、计算快──因此它与软max 非常契合──

### 比特与奈特(Bits vs Nats)

La única diferencia es el fondo del número.

```
以 2 为底的对数  -> 比特（bits，信息论传统）
以 e 为底的对数  -> 奈特（nats，机器学习惯例）
以 10 为底的对数 -> 哈特莱（hartleys，很少使用）
```

1 nat = $1/\ln(2)$bits = 1.4427 bits。PyTorch y TensorFlow 默认使用自然对数(奈特)。

### 困惑度(Perplejidad)

La confusión es un índice de intercambio, que indica que el modelo no puede determinar la elección, equivalente a la de la confrontación con cuántas opciones posibles.

```math
\begin{aligned}
\text{Perplexity} &= 2^{H(P,Q)} \quad \text{(if using bits)} \\
\text{Perplexity} &= e^{H(P,Q)} \quad \text{(if using nats)}
\end{aligned}
```

困惑度为 50 的语言模型, en promedio, equivale a tener que seleccionar en su totalidad de los siguientes 50 个可能的词元──越低越好──

GPT-2 en el ámbito de la formación de base de la con­vivencia con el que se puede encontrar una confusión de aproximadamente 30 años.

```figure
entropy-kl
```

## 动手实现(Construirlo)

### 第 1 步:信息量与(Etapón 1: Contenido de la información y entropía)

```python
import math

def information_content(p, base=2):
    if p <= 0 or p > 1:
        return float('inf') if p <= 0 else 0.0
    return -math.log(p) / math.log(base)

def entropy(probs, base=2):
    return sum(
        p * information_content(p, base)
        for p in probs if p > 0
    )

fair_coin = [0.5, 0.5]
biased_coin = [0.99, 0.01]
fair_die = [1/6] * 6

print(f"Fair coin entropy:   {entropy(fair_coin):.4f} bits")
print(f"Biased coin entropy: {entropy(biased_coin):.4f} bits")
print(f"Fair die entropy:    {entropy(fair_die):.4f} bits")
```

### 第 2 步:交叉与 KL 散度( Etapa 2: Entropia cruzada y divergencia KL)

```python
def cross_entropy(p, q, base=2):
    total = 0.0
    for pi, qi in zip(p, q):
        if pi > 0:
            if qi <= 0:
                return float('inf')
            total += pi * (-math.log(qi) / math.log(base))
    return total

def kl_divergence(p, q, base=2):
    return cross_entropy(p, q, base) - entropy(p, base)

true_dist = [0.7, 0.2, 0.1]
good_model = [0.6, 0.25, 0.15]
bad_model = [0.1, 0.1, 0.8]

print(f"Entropy of true dist:     {entropy(true_dist):.4f} bits")
print(f"CE (good model):          {cross_entropy(true_dist, good_model):.4f} bits")
print(f"CE (bad model):           {cross_entropy(true_dist, bad_model):.4f} bits")
print(f"KL divergence (good):     {kl_divergence(true_dist, good_model):.4f} bits")
print(f"KL divergence (bad):      {kl_divergence(true_dist, bad_model):.4f} bits")
```

### Paso 3: La entropía cruzada como pérdida de clasificación)

```python
def softmax(logits):
    max_logit = max(logits)
    exps = [math.exp(z - max_logit) for z in logits]
    total = sum(exps)
    return [e / total for e in exps]

def cross_entropy_loss(true_class, logits):
    probs = softmax(logits)
    return -math.log(probs[true_class])

logits = [2.0, 1.0, 0.1]
true_class = 0

probs = softmax(logits)
loss = cross_entropy_loss(true_class, logits)

print(f"Logits:      {logits}")
print(f"Softmax:     {[f'{p:.4f}' for p in probs]}")
print(f"True class:  {true_class}")
print(f"Loss:        {loss:.4f} nats")
print(f"Perplexity:  {math.exp(loss):.2f}")
```

### Paso 4: la entropía cruzada es igual a la probabilidad de log negativo)

```python
import random

random.seed(42)

n_samples = 1000
n_classes = 3
true_labels = [random.randint(0, n_classes - 1) for _ in range(n_samples)]
model_logits = [[random.gauss(0, 1) for _ in range(n_classes)] for _ in range(n_samples)]

ce_loss = sum(
    cross_entropy_loss(label, logits)
    for label, logits in zip(true_labels, model_logits)
) / n_samples

nll = -sum(
    math.log(softmax(logits)[label])
    for label, logits in zip(true_labels, model_logits)
) / n_samples

print(f"Cross-entropy loss:      {ce_loss:.6f}")
print(f"Negative log-likelihood: {nll:.6f}")
print(f"Difference:              {abs(ce_loss - nll):.2e}")
```

### 第 5 步:互信息(Pase 5: Información mutua)

```python
def mutual_information(joint_probs, base=2):
    rows = len(joint_probs)
    cols = len(joint_probs[0])

    margin_x = [sum(joint_probs[i][j] for j in range(cols)) for i in range(rows)]
    margin_y = [sum(joint_probs[i][j] for i in range(rows)) for j in range(cols)]

    mi = 0.0
    for i in range(rows):
        for j in range(cols):
            pxy = joint_probs[i][j]
            if pxy > 0:
                mi += pxy * math.log(pxy / (margin_x[i] * margin_y[j])) / math.log(base)
    return mi

independent = [[0.25, 0.25], [0.25, 0.25]]
dependent = [[0.45, 0.05], [0.05, 0.45]]

print(f"MI (independent): {mutual_information(independent):.4f} bits")
print(f"MI (dependent):   {mutual_information(dependent):.4f} bits")
```

## 实际应用(Use It)

Usando NumPy 实现 el mismo concepto, esto también es el uso en la práctica:

```python
import numpy as np

def np_entropy(p):
    p = np.asarray(p, dtype=float)
    mask = p > 0
    result = np.zeros_like(p)
    result[mask] = p[mask] * np.log(p[mask])
    return -result.sum()

def np_cross_entropy(p, q):
    p, q = np.asarray(p, dtype=float), np.asarray(q, dtype=float)
    mask = p > 0
    return -(p[mask] * np.log(q[mask])).sum()

def np_kl_divergence(p, q):
    return np_cross_entropy(p, q) - np_entropy(p)

true = np.array([0.7, 0.2, 0.1])
pred = np.array([0.6, 0.25, 0.15])
print(f"Entropy:    {np_entropy(true):.4f} nats")
print(f"Cross-ent:  {np_cross_entropy(true, pred):.4f} nats")
print(f"KL div:     {np_kl_divergence(true, pred):.4f} nats")
```

Lo has logrado desde cero.`torch.nn.CrossEntropyLoss()`內內計算── ahora sabes por qué la pérdida en el entrenamiento ha disminuido: en la medida de la cantidad de datos extraídos de la pérdida, la distribución de pronóstico del modelo se está acercando a la distribución real──

## 练习(Ejercicios)

1. 假设英语字母均分布(26 个字母),计算其,再用实际字母频率估计──哪个更高?为什么?

2. 模型对真实类别为 1 的样本输出 logits [5.0, 2.0, 0.5]──手算交叉损失,再用你的 `cross_entropy_loss`¿Qué logitos se pierden?

3. 展示 KL 散度不对称──选择两个分布 $P$Y $Q$, calcular $D_{KL}(P \Vert Q)$Con$D_{KL}(Q \Vert P)$, explica por qué son diferentes.

4. 构建函数,计算词元预测序列的困惑度──给定 (true_token_index, predicted_logits) 对的列表,返回序列的困惑度──

### 提示(Intigo)

**练习 1。**Usando 26 个相等的概率调用 `entropy`, el resultado debe ser$\log_2 26 \approx 4.70$Por lo tanto, el uso de las letras en el cálculo tiene que ser más bajo.

**练习 2。**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `softmax`, y luego tomar la indicación de 1                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     $-\ln$,并与 `cross_entropy_loss(1, logits)`Comparar; ambos deben acercarse a 3.06 ⋅ solo cuando la lógica de la categoría 1 es mucho mayor que la de las otras dos categorías, la pérdida se acerca a 0 ⋅

**练习 3。**Utiliza dos formas diferentes de distribución, por ejemplo $P = [0.9, 0.1]$Y $Q = [0.5, 0.5]$, según dos ordenes de la`kl_divergence` Estos dos valores son necesariamente diferentes, ya que cada dirección está en una distribución diferente de la relación entre el valor y la potencia.

**练习 4。**Para cada uno de los cálculos`cross_entropy_loss(true_token_index, predicted_logits)`,Pregúntate el valor medio, re-transmitir `perplexity`。 Usado $V$个词元上的平均 logits 检查:困惑度必须等于 $V$¿Qué es eso?

## 关键术语(Términos clave)

| 术语 | 通俗说法 | 实际含义 |
|------|----------------|----------------------|
| 信息量（Information Content） | “意外程度” | 编码事件所需的比特数（或奈特数）：$-\log(p)$ |
| 熵（Entropy） | “随机性” | 分布所有结果的平均意外程度，衡量不可消除的不确定性。 |
| 交叉熵（Cross-entropy） | “损失函数” | 用模型分布 $Q$ 编码来自真实分布 $P$ 的事件时，平均的意外程度。 |
| KL 散度（KL Divergence） | “分布间的距离” | 用 $Q$ 代替 $P$ 浪费的额外比特，等于交叉熵减熵，不对称。 |
| 互信息（Mutual Information） | “X 和 Y 有多相关” | 知道 $Y$ 后，$X$ 的不确定性减少的量。零表示独立。 |
| Softmax | “把 logits 转为概率” | 求指数并归一化，将任意实数向量映射为有效概率分布。 |
| 困惑度（Perplexity） | “模型有多困惑” | 交叉熵的指数，模型每一步选择时面对的有效词表大小。 |
| 比特（Bits） | “Shannon 的单位” | 用以 2 为底的对数衡量的信息。1 比特消除一次公平抛硬币的不确定性。 |
| 奈特（Nats） | “机器学习的单位” | 用自然对数衡量的信息，是 PyTorch 和 TensorFlow 的默认单位。 |
| 负对数似然（Negative Log-likelihood，NLL） | “NLL 损失” | 对独热标签而言等同于交叉熵损失。最小化它就是最大化正确预测的概率。 |

## 延伸阅读(Lea más)

- [Shannon 1948：通信的数学理论](https://people.math.harvard.edu/~ctm/home/text/others/shannon/entropy/entropy.pdf)- Original, todavía vale la pena leer
- [可视化信息论（Chris Olah）](https://colah.github.io/posts/2015-09-Visual-Information/)-  Explicación de la apariencia visible de la KL
- [PyTorch CrossEntropyLoss 文档](https://pytorch.org/docs/stable/generated/torch.nn.CrossEntropyLoss.html)- marco de cómo realizar las funciones que estás construyendo
