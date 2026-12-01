# 概率与分布 (संभाव्यता और वितरण)

> 概率 है AI का प्रयोग किया जाने वाला भाषा

**Type:** Learn
**Language:**पायथन
**Prerequisites:** 阶段 1，第 01–04 课
**Time:** ~75 分钟

## 学习目标 (शिक्षा उद्देश्य)

- शून्य से प्राप्त करने के लिए, वर्गीकृत वितरण, बहुल वितरण, औसत वितरण और सामान्य वितरण की संभावना और गुणवत्ता फ़ंक्शन (प्रभाव्यता द्रव्यमान फ़ंक्शन, पीएमएफ) और संभावना घनत्व फ़ंक्शन (प्रभाव्यता घनत्व फ़ंक्शन, पीडीएफ)
- 计算期望值与方差,并用中心极限理(中央限定理,CLT) 高斯分布为何如此常见
- प्रयोग संख्यात्मक मूल्य स्थिरता तकनीक( घटाएँ अधिकतम लॉजिट) निर्माण softmax 和 लॉग-softmax  फ़ंक्शन
- ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆

## 问题(प्रश्न)

 分类器输出 `[0.03, 0.91, 0.06]`◊ भाषा मॉडल 50,000 个候选词中选择下一个词――扩散模型通过学到的分布中采样来生成图像── ये सभी संभावनाओं में发挥作用──

模型 के प्रत्येक पूर्वानुमान एक संभावना वितरण हैं  प्रत्येक हानि फ़ंक्शन एक अनुमानित वितरण और वास्तविक वितरण के बीच की दूरी को मापने में है  प्रत्येक चरण प्रशिक्षण में है  समायोजन तत्व, एक वितरण को दूसरे वितरण के करीब लाने में सक्षम बनाता है 

## 概念(कन्सेप्ट)

### 事件、样本空间与概率 (घटनाएं, नमूना स्थान और संभावना)

样本空间(नमूना स्थान)$S$यह सभी संभव परिणामों का संग्रह है। घटनाएँ) घटनाएँ नमूना अंतरिक्ष के उप-संकलन हैं। घटनाओं की संभावना 0 से 1 के बीच के संख्यात्मक मानों में चित्रित की जाती है।

```
抛硬币：
  S = {H, T}
  P(H) = 0.5,  P(T) = 0.5

掷一次骰子：
  S = {1, 2, 3, 4, 5, 6}
  P(even) = P({2, 4, 6}) = 3/6 = 0.5
```

三条公理 ने समग्र概率体系 को परिभाषित किया हैः
1. किसी भी घटना के लिए$A$,$P(A) \ge 0$
2. $P(S) = 1$(सदा कुछ परिणाम होता है)
3. $A$和 $B$जब यह एक साथ नहीं हो सकता है,$P(A \text{ or } B) = P(A) + P(B)$

शेष सभी सामग्री (बेयसे के सिद्धांत, अपेक्षा, वितरण) इन तीनों नियमों से ही प्रेरित हैं।

### 条件概率与独立性 (सशर्त संभावना और स्वतंत्रता)

$P(A \mid B)$ $B$जिसका हुआ है उसके अंतर्गत $A$发生 होने की संभावना 

```
P(A|B) = P(A and B) / P(B)

示例：一副扑克牌
  P(King | Face card) = P(King and Face card) / P(Face card)
                      = (4/52) / (12/52)
                      = 4/12 = 1/3
```

यदि कोई घटना हुई है या नहीं, और कोई अन्य घटना के बारे में जानकारी नहीं दे सकता है, तो ये दोनों घटनाएं एक दूसरे से अलग हैंः

```math
\begin{aligned}
\text{Independent:} \quad & P(A \mid B) = P(A) \\
\text{Equivalent to:} \quad & P(A \text{ and } B) = P(A) \cdot P(B)
\end{aligned}
```

कई बार एक दूसरे से अलग सिक्के फेंकना नहीं है।

### 概率质量函数与概率密度函数(संभाव्यता द्रव्यमान फ़ंक्शन बनाम संभाव्यता घनत्व फ़ंक्शन)

离散随机变量使用概率质量函数(PMF)  प्रत्येक परिणाम में एक प्रत्यक्ष रूप से पढ़ी जा सकती है विशिष्ट概率

```
PMF: P(X = k)

公平骰子：
  P(X = 1) = 1/6
  P(X = 2) = 1/6
  ...
  P(X = 6) = 1/6

  所有概率之和 = 1
```

连续随机变量使用概率密度函数 (PDF) ⋅ एकल बिंदु पर घनत्व संभावना नहीं है ⋅ किसी क्षेत्र के भीतर घनत्व积分 के लिए, ताकि संभावना प्राप्त हो सके ⋅

```
PDF: f(x)

P(a <= X <= b) = integral of f(x) from a to b

f(x) 可以大于 1（它是密度，不是概率）
integral from -inf to +inf of f(x) dx = 1
```

यह एक अंतर मशीन सीखने में बहुत महत्वपूर्ण है।

### 常见分布(सामान्य वितरण)

**伯努利分布（Bernoulli）：**एक प्रयोग, दो प्रकार के परिणामों हेतु प्रयोग किया जाता है

```math
\begin{aligned}
P(X = 1) &= p \\
P(X = 0) &= 1 - p \\
\text{Mean} = p, &\quad \text{Variance} = p(1-p)
\end{aligned}
```

**类别分布（Categorical）：**एक बार प्रयोग,$k$种结果──用于多类建模软max 输出)

```math
\begin{aligned}
& P(X = i) = p_i, \quad \text{where } \textstyle\sum_i p_i = 1 \\
& \text{Example: } P(\text{cat}) = 0.7, \quad P(\text{dog}) = 0.2, \quad P(\text{bird}) = 0.1
\end{aligned}
```

**均匀分布（Uniform）：**सभी परिणाम संभव हैं।

```math
\begin{aligned}
\text{Discrete:} \quad & P(X = k) = 1/n \text{ for } k \in \lbrace 1, \ldots, n \rbrace \\
\text{Continuous:} \quad & f(x) = 1/(b-a) \text{ for } x \in [a, b]
\end{aligned}
```

**正态分布（Normal，又称 Gaussian，高斯分布）：**钟形曲线,由均值($\mu$) और फ़ायदा$\sigma^2$) पैरामीटरकरण

```
f(x) = (1 / sqrt(2*pi*sigma^2)) * exp(-(x - mu)^2 / (2*sigma^2))

标准正态分布：mu = 0, sigma = 1
  68% 的数据位于均值两侧 1 sigma 内
  95% 位于 2 sigma 内
  99.7% 位于 3 sigma 内
```

**泊松分布（Poisson）：**固定区间内罕见事件发生的次数── घटना घटने की दर का उपयोग करना

```math
\begin{aligned}
P(X = k) &= \frac{\lambda^k e^{-\lambda}}{k!} \\
\text{Mean} = \lambda, &\quad \text{Variance} = \lambda
\end{aligned}
```

### 期望值与方差 (अपेक्षाकृत मूल्य और भिन्नता)

期望值 (अपेक्षाकृत मूल्य) = प्रत्येक परिणाम का अतिरिक्त मूल्य औसत

```math
\begin{aligned}
\text{Discrete:} \quad & \mathbb{E}[X] = \sum_i x_i \, P(X = x_i) \\
\text{Continuous:} \quad & \mathbb{E}[X] = \int x \, f(x) \, dx
\end{aligned}
```

方差 (Variance) औसत मूल्य के आसपास के डेटा को मापने के लिए

```math
\begin{aligned}
\mathrm{Var}(X) &= \mathbb{E}[(X - \mathbb{E}[X])^2] = \mathbb{E}[X^2] - (\mathbb{E}[X])^2 \\
\text{Standard deviation} &= \sqrt{\mathrm{Var}(X)}
\end{aligned}
```

मशीन सीखने में, अपेक्षित मूल्य हानि फ़ंक्शन के रूप में प्रदर्शित होता है।

### 联合分布与边缘分布 (संयुक्त और सीमांत वितरण)

联合分布(संयुक्त वितरण)$P(X, Y)$दो प्रकार के परिवर्तनों का वर्णन करें।

联合 PMF示例($X$= 天气,$Y$= 是否带):

| | $Y=0$（不带伞） | $Y=1$（带伞） | 边缘分布 $P(X)$ |
|---|---|---|---|
| $X=0$（晴天） | 0.40 | 0.10 | $P(X=0) = 0.50$ |
| $X=1$（雨天） | 0.05 | 0.45 | $P(X=1) = 0.50$ |
| **边缘分布 $P(Y)$** | $P(Y=0) = 0.45$ | $P(Y=1) = 0.55$ | 1.00 |

边缘分布 (अंतरिक वितरण) दूसरे परिवर्तन के लिए मांग और इसे समाप्त करने के लिएः

```math
P(X = x) = \sum_{y} P(X = x, Y = y)
```

उपरोक्त प्रत्येक पंक्ति और प्रत्येक पंक्ति का योग सीमावर्ती वितरण है।

### 正态分布为何无处不在 (क्यों सामान्य वितरण हर जगह दिखाई देता है)

मध्यस्थता के लिए एक ही वितरण से कई स्वतंत्र रूप से भिन्न होने वाले औसत मूल्य, मध्यस्थता के अनुसार$\sqrt{n}$ संकुचन के बाद, जब तक मूल वितरण के वर्ग अंतर सीमित होते हैं, चाहे इसका आकार कैसा भी हो, तब तक सभी सामान्य वितरण के करीब आते हैं

```
掷 1 个骰子：均匀分布（平坦）
2 个骰子的平均值：三角形分布（有峰）
30 个骰子的平均值：近乎完美的钟形曲线

只要方差有限，这对任意初始分布都成立。
```

यह समझा क्योंः
- ️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️
- तंत्रिका नेटवर्क के अधिकार का प्रयोग कर सही वितरण
- 随机梯度下降(Stochastic Gradient Descent,SGD) का梯度 शोर लगभग सही रेंज में फैलता है(许多样本梯度之和)
- किसी निर्धारित औसत मूल्य और समोच्च अंतर में, सही स्थिति का वितरण अधिकतम है

### % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % %

मूल संभावनाएँ संख्यात्मक प्रश्न उत्पन्न करती हैं।

```math
\begin{aligned}
P(\text{sentence}) &= P(\text{word}_1) \cdot P(\text{word}_2) \cdot \ldots \cdot P(\text{word}_n) \\
&= 0.01 \cdot 0.003 \cdot 0.02 \cdot \ldots \\
&\to 0.0 \quad \text{(underflow after } \sim 30 \text{ terms)}
\end{aligned}
```

संख्यात्मक संभावनाओं के लिए इस समस्या का समाधान किया गयाः गुणा को गुणा में बदल दिया गया।

```math
\begin{aligned}
\log P(\text{sentence}) &= \log P(\text{word}_1) + \log P(\text{word}_2) + \ldots + \log P(\text{word}_n) \\
&= -4.6 + -5.8 + -3.9 + \ldots \\
&\to \text{finite number (no underflow)}
\end{aligned}
```

规则:
- $\log(a \cdot b) = \log(a) + \log(b)$
- संख्यात्मक संभावनाओं के लिए हमेशा$\le 0$(कारण $0 < P \le 1$)
- संख्या मूल्य越负, होने की संभावना越小
- 交叉 हानि सही वर्ग संभावना के नकारात्मक प्रतिफल संख्या है

### 作为概率分布的软max(संभाव्यता वितरण के रूप में सॉफ्टमैक्स)

神经网络输出原始分分(लॉगिट) ――Softmax उन्हें प्रभावी संभावना वितरण में परिवर्तित करेगा―

```
softmax(z_i) = exp(z_i) / sum(exp(z_j) for all j)

性质：
  - 所有输出都位于 (0, 1)
  - 所有输出之和为 1
  - 保留输入的相对大小顺序
  - exp() 放大 logits 之间的差异
```

softmax 技巧:पूछने से पहले अधिकतम लॉजिट को घटाकर,पूछने से बचाने हेतु

```
z = [100, 101, 102]
exp(102) = 溢出

z_shifted = z - max(z) = [-2, -1, 0]
exp(0) = 1（安全）

结果相同，但不会溢出。
```

लॉग-सॉफ्टमैक्स को साफ्टमैक्स के साथ जोड़कर संख्यात्मक स्थिरता प्राप्त करने के लिए किया जाएगा।

### 采样(सैंपलिंग)

采样指分布中抽取随机值──在机器学习中:
- 随机失活(Dropout) 随机选择 随机选择 随机失活
- डेटा वृद्धि (Data Augmentation)
- 语言模型从预测分布中采样下一个词元(Token)
- 扩散模型采样噪音, फिर धीरे धीरे噪音

किसी भी प्रकार के वितरण से रिवर्स ट्रांसफॉर्म नमूनाकरण (Refuse) या पुनः पैरामीटरकरण तकनीक (Reparameterization Trick, used in VAE) आदि तकनीकों में से।

```figure
gaussian-pdf
```

## 动手实现(यह निर्माण)

### 第 1 步:概率基础 (चरण 1: संभावना मूल बातें)

```python
import math
import random

def factorial(n):
    result = 1
    for i in range(2, n + 1):
        result *= i
    return result

def combinations(n, k):
    return factorial(n) // (factorial(k) * factorial(n - k))

def conditional_probability(p_a_and_b, p_b):
    return p_a_and_b / p_b

p_king_given_face = conditional_probability(4/52, 12/52)
print(f"P(King | Face card) = {p_king_given_face:.4f}")
```

### 第 2 步: शून्य से पीएमएफ एवं पीडीएफ को प्राप्त करना

```python
def bernoulli_pmf(k, p):
    return p if k == 1 else (1 - p)

def categorical_pmf(k, probs):
    return probs[k]

def poisson_pmf(k, lam):
    return (lam ** k) * math.exp(-lam) / factorial(k)

def uniform_pdf(x, a, b):
    if a <= x <= b:
        return 1.0 / (b - a)
    return 0.0

def normal_pdf(x, mu, sigma):
    coeff = 1.0 / (sigma * math.sqrt(2 * math.pi))
    exponent = -0.5 * ((x - mu) / sigma) ** 2
    return coeff * math.exp(exponent)
```

### 第3 步:期望值与方差 (चरण 3: अपेक्षित मूल्य और भिन्नता)

```python
def expected_value(values, probabilities):
    return sum(v * p for v, p in zip(values, probabilities))

def variance(values, probabilities):
    mu = expected_value(values, probabilities)
    return sum(p * (v - mu) ** 2 for v, p in zip(values, probabilities))

die_values = [1, 2, 3, 4, 5, 6]
die_probs = [1/6] * 6
mu = expected_value(die_values, die_probs)
var = variance(die_values, die_probs)
print(f"Die: E[X] = {mu:.4f}, Var(X) = {var:.4f}, SD = {var**0.5:.4f}")
```

### 第 4 步:分布中采样 (चरण 4: वितरण से नमूना निकालना)

```python
def sample_bernoulli(p, n=1):
    return [1 if random.random() < p else 0 for _ in range(n)]

def sample_categorical(probs, n=1):
    cumulative = []
    total = 0
    for p in probs:
        total += p
        cumulative.append(total)
    samples = []
    for _ in range(n):
        r = random.random()
        for i, c in enumerate(cumulative):
            if r <= c:
                samples.append(i)
                break
    return samples

def sample_normal_box_muller(mu, sigma, n=1):
    samples = []
    for _ in range(n):
        u1 = random.random()
        u2 = random.random()
        z = math.sqrt(-2 * math.log(u1)) * math.cos(2 * math.pi * u2)
        samples.append(mu + sigma * z)
    return samples
```

### 第 5 步:Softmax vs对数概率 (चरण 5: सॉफ्टमैक्स और लॉग संभावनाएं)

```python
def softmax(logits):
    max_logit = max(logits)
    shifted = [z - max_logit for z in logits]
    exps = [math.exp(z) for z in shifted]
    total = sum(exps)
    return [e / total for e in exps]

def log_softmax(logits):
    max_logit = max(logits)
    shifted = [z - max_logit for z in logits]
    log_sum_exp = max_logit + math.log(sum(math.exp(z) for z in shifted))
    return [z - log_sum_exp for z in logits]

def cross_entropy_loss(logits, target_index):
    log_probs = log_softmax(logits)
    return -log_probs[target_index]
```

### 第 6 步:演示中心极限定理(चरण 6: केंद्रीय सीमा सिद्धांत का प्रदर्शन)

```python
def demonstrate_clt(dist_fn, n_samples, n_averages):
    averages = []
    for _ in range(n_averages):
        samples = [dist_fn() for _ in range(n_samples)]
        averages.append(sum(samples) / len(samples))
    return averages
```

### 第 7 步:可视化(चरण 7: दृश्य)

```python
import matplotlib.pyplot as plt

xs = [mu + sigma * (i - 500) / 100 for i in range(1001)]
ys = [normal_pdf(x, mu, sigma) for x, mu, sigma in ...]
plt.plot(xs, ys)
```

 पूर्णता एवं सभी दृश्यता`code/probability.py`

## 实际应用(इसे उपयोग करें)

NumPy और SciPy का उपयोग करके, उपरोक्त कार्य एक पंक्ति के साथ किया जा सकता हैः

```python
import numpy as np
from scipy import stats

normal = stats.norm(loc=0, scale=1)
samples = normal.rvs(size=10000)
print(f"Mean: {np.mean(samples):.4f}, Std: {np.std(samples):.4f}")
print(f"P(X < 1.96) = {normal.cdf(1.96):.4f}")

logits = np.array([2.0, 1.0, 0.1])
from scipy.special import softmax, log_softmax
probs = softmax(logits)
log_probs = log_softmax(logits)
print(f"Softmax: {probs}")
print(f"Log-softmax: {log_probs}")
```

आप इन कार्यों को शून्य से ही पूरा कर चुके हैं। अब आप जानते हैं कि इन कार्यों का उपयोग क्या किया जाता है।

## 练习(अनुশীলन)

1.                                                                                                                                                                                                                                                               

2. दो पक्षीय भागों के संयुक्त वितरण के लिए एक साथ मिलकर, यह जांचें कि क्या ये दोनों भाग स्वतंत्र हैं।

3. 某 5 分类器 आउटपुट लॉग्स `[2.0, 0.5, -1.0, 3.0, 0.1]`, सही श्रेणी सूचकांक के लिए 3 ∙ गणना交叉 हानि, पुनः PyTorch का उपयोग `nn.CrossEntropyLoss`验证答案──

4.  लेखन फ़ंक्शन, प्राप्त करने के लिए संख्यात्मक संभावना सूची, सबसे संभव क्रम पर लौटने के लिए  कुल संख्यात्मक संभावना और समान मूल्य की मूल संभावना  उपयोग में 50 个词含且每个词概率均为0.01 句子测试

### 提示(सूझाव)

**练习 1。**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `u`, फिर वापस लौटें $-\ln(1 - u) / \lambda$◊ जांचें कि नमूना औसत मूल्य निकट है या नहीं$1/\lambda$, तथा क्या यह अनुपालन करता है$\lambda e^{-\lambda x}$

**练习 2。**एक 6x6 के रूप में भरा है, ताकि प्रत्येक इकाई है संभावना और सभी एक इकाई है और 1 के लिए, फिर बुलाओ `joint_to_marginals` उपयोग `check_independence`: केवल जब प्रत्येक इकाई अपने दो किनारों की संभावनाओं के योग के बराबर होती है, तो दो 子 एक दूसरे से स्वतंत्र होते हैं

**练习 3。**लॉजिट  अनुप्रयोग `softmax`, और फिर सूचकांक 3 ̊ संभावनाओं ̊$-\ln$ परिणाम 0.421 के करीब होना चाहिए, यह सही है `nn.CrossEntropyLoss`समान लॉजिट्स एवं लक्ष्य दिए गए मूल्य हेतु

**练习 4。**संख्यात्मक संभावनाओं को जोड़ने के लिए, मूल संभावनाओं को गुणा न करें।$50 \ln(0.01) \approx -230.26$,原始概率为 $10^{-100}$

## 关键术语(की शर्तें)

| 术语 | 通俗说法 | 实际含义 |
|------|----------------|----------------------|
| 样本空间（Sample Space） | “所有可能性” | 一次试验所有可能结果组成的集合 $S$ |
| 概率质量函数（PMF） | “概率函数” | 给出每个离散结果确切概率的函数，所有概率之和为 1 |
| 概率密度函数（PDF） | “概率曲线” | 连续变量的密度函数，对区间积分才得到概率 |
| 条件概率（Conditional Probability） | “已知某事的概率” | $P(A \mid B) = P(A \text{ and } B) / P(B)$。贝叶斯思维和贝叶斯定理的基础 |
| 独立性（Independence） | “互不影响” | $P(A \text{ and } B) = P(A) \cdot P(B)$。知道一个事件并不能提供另一个事件的信息 |
| 期望值（Expected Value） | “平均值” | 所有结果按概率加权的和。损失函数就是一种期望值 |
| 方差（Variance） | “分散程度” | 与均值偏差的平方的期望。方差大意味着估计噪声大、不稳定 |
| 正态分布（Normal Distribution） | “钟形曲线” | $f(x) = (1/\sqrt{2\pi\sigma^2}) \cdot \exp(-(x-\mu)^2/(2\sigma^2))$。由于 CLT 而随处可见 |
| 中心极限定理（Central Limit Theorem） | “平均值趋于正态” | 许多独立样本在中心化并缩放后的均值，对任意具有有限方差的源分布都趋近于正态分布 |
| 联合分布（Joint Distribution） | “把两个变量放在一起” | $P(X, Y)$ 描述 $X$ 和 $Y$ 各结果组合的概率 |
| 边缘分布（Marginal Distribution） | “对另一个变量求和消去” | $P(X) = \sum_y P(X, Y)$。从联合分布恢复单个变量的分布 |
| 对数概率（Log Probability） | “概率的对数” | $\log P(x)$。将乘积转为求和，防止长序列中的数值下溢 |
| Softmax | “把得分转为概率” | $\text{softmax}(z_i) = \exp(z_i) / \sum_j \exp(z_j)$。把实数 logits 映射为有效概率分布 |
| 交叉熵（Cross-entropy） | “损失函数” | $-\sum p_{\text{true}} \cdot \log(p_{\text{predicted}})$。衡量两个分布的差异，越小越好 |
| 逻辑值（Logits） | “模型的原始输出” | softmax 之前未归一化的得分，名称来自逻辑斯谛函数 |
| 采样（Sampling） | “抽取随机值” | 按概率分布生成数值，是模型生成输出的方式 |

## 延伸阅读( आगे पढ़ना)

- [3Blue1Brown：中心极限定理究竟是什么？](https://www.youtube.com/watch?v=zeJD6dqJ5lo)- औसत मूल्य का सही स्थिति में दृश्यता का प्रमाण
- [Stanford CS229 概率复习](https://cs229.stanford.edu/section/cs229-prob.pdf)- 简明参考资料, कवर本课及更多内容
- [对数求和指数技巧（Log-Sum-Exp Trick）](https://gregorygundersen.com/blog/2020/02/09/log-sum-exp/)- मूल्य स्थिरता महत्वपूर्ण क्यों है और इसे कैसे प्राप्त किया जाए
