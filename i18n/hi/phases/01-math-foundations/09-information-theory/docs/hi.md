# 信息论(सूचना सिद्धांत)

> 信息论 आकस्मिकता, हानि फ़ंक्शन के स्तर को मापने के आधार पर

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 1，第 06 课（概率）
**Time:** ~60 分钟

## 学习目标 (शिक्षा उद्देश्य)

- 零计算 (Entropy) 交叉 (Cross-entropy) और KL 散度 (KullbackLeibler Divergence,KL), इन दोनों के बीच संबंध समझाएं
- 推导为什么最小化交叉损失等于最大化对数似之之
- 计算特征与目标之间的互信息 (विशेषताओं और लक्ष्यों के बीच परस्पर सूचना)
- 将困惑度(मिथडता) भाषा मॉडल चयन के लिए व्याख्या

## 问题(प्रश्न)

तुम प्रत्येक वर्ग के मॉडल को प्रशिक्षित करते समय सभी को अनुकूलित करते हैं`CrossEntropyLoss()`, में भाषा मॉडल निबंधों में देखेंगे困惑度, में变分自编码器, में परिवर्तनीय ऑटोकोडर,VAE) 蒸 और मानव विरोधी आधारित强化学习, में पढ़ेंगे कढ़ाई मानव प्रतिक्रिया से सीखने,RLHF) में पढ़ेंगे KL 散度. ये अवधारणाएं एक दूसरे से अलग नहीं हैं, बल्कि एक ही विचार के विभिन्न प्रदर्शन के रूप में हैं

信息论 ने अनिश्चितता, संपीड़न और भविष्यवाणी की भाषा पर चर्चा की। 1948 में क्लाउड शैनन ने संचार के मुद्दों को हल करने के उद्देश्य से सूचना सिद्धांत की स्थापना की। तथ्य यह है कि तंत्रिका नेटवर्क को प्रशिक्षित करना भी संचार का एक मुद्दा है। मॉडल ने एक ध्वनि प्रणाली बनाने का प्रयास किया।

यह पाठ प्रत्येक सूत्र को शून्य से बनाने से, आपको इसका स्रोत और इसका प्रभाव समझने में मदद करता है।

## 概念(कन्सेप्ट)

### 信息量:意外程度(सूचना सामग्री (अपरिहार)

जब कुछ असंभव होता है, तो ले लो।

概率为 $p$के घटना, के सूचना मात्रा (Information Content) के लिएः

```math
I(x) = -\log(p(x))
```

इस प्रकार, प्राकृतिक संख्याओं के लिए एक ही अवधारणा है, अलग-अलग इकाई है।

```
事件               概率           意外程度（比特）
公平硬币正面       0.5            1.0
掷出 6 点          0.167          2.58
千分之一的事件     0.001          9.97
必然事件           1.0            0.0
```

ज़रूरी घटनाओं की जानकारी शून्य है, क्योंकि आप पहले से ही जानते हैं कि वे होने वाली हैं।

### : औसत अप्रत्याशित डिग्री

 एक वितरण सभी संभव परिणामों की अप्रत्याशितता की अपेक्षा है

```math
H(P) = -\sum_{x} p(x) \log(p(x))
```

公平硬币 के  के दोवियों चर के अधिकतम मूल्य तक पहुँचने के लिएः 1 比特──有偏硬币(99% 为正面)  के बहुत कम: 0.08 比特──你基本知道结果,因此每次抛几乎不提供信息──

```math
\begin{aligned}
\text{Fair coin:} \quad & H = -(0.5 \log_2(0.5) + 0.5 \log_2(0.5)) = 1.0 \text{ bit} \\
\text{Biased coin:} \quad & H = -(0.99 \log_2(0.99) + 0.01 \log_2(0.01)) = 0.08 \text{ bits}
\end{aligned}
```

 माप वितरण में अनिश्चितता को दूर नहीं किया जा सकता।

### 交叉:你每日使用的损失函数(क्रॉस-एन्ट्रोपी (आप हर दिन उपयोग करने वाले हानि फ़ंक्शन))

交叉衡量用分布 $Q$编码实际来自己布 $P$घटनाओं के समय, औसत में कई अप्रत्याशित घटनाएं होती हैं।

```math
H(P, Q) = -\sum_{x} p(x) \log(q(x))
```

$P$है वास्तविक वितरण$Q$                                                                                                                                                                                                                                                              $Q$$P$完全一致,交叉就等于──任何不匹配都会使它增大──

分类中,$P$है एक गर्म वेक्टर, वास्तविक वर्ग概率为 1,其余为 0) ⋅ इसलिए交叉简化为:

```math
H(P, Q) = -\log(q(\text{true\_class}))
```

यह है विभाजन वर्ग के नुकसान का पूरा सूत्र: अधिकतम सही वर्ग के पूर्वानुमान संभावनाओं।

### KL 散度: वितरण के बीच दूरी

KL 散度衡用 $Q$ऐसा $P$时增加了多少意外程度──

```math
\begin{aligned}
D_{KL}(P \,\|\, Q) &= \sum_{x} p(x) \log(p(x) / q(x)) \\
&= H(P, Q) - H(P)
\end{aligned}
```

交叉等于加 KL 散度── प्रशिक्षण के दौरान वास्तविक वितरण के 恒定, इसलिए न्यूनतम交叉等于最小化 KL 散度──你在推动模型分布接近真实分布──

KL 散度不对称:$D_{KL}(P \Vert Q) \ne D_{KL}(Q \Vert P)$यह वास्तविक दूरी माप नहीं है

### 互信息(आपसी जानकारी)

互信息衡量知道一个变量之后,能获得更多关于另一个变量的信息──

```math
\begin{aligned}
I(X; Y) &= H(X) - H(X \mid Y) \\
&= H(X) + H(Y) - H(X, Y)
\end{aligned}
```

यदि $X$$Y$独立,互信息为零,知道一个变量不能提供另一个变量的信息── यदि दोनों पूरी तरह से संबंधित हैं, तो परस्पर जानकारी किसी भी变量的 बराबर है──

विशेषता चयन में, विशेषता और लक्ष्य के परस्पर सूचना उच्च है, विशेषता उपयोगी है; परस्पर सूचना कम है, तो यह ध्वनि है।

### 条件(सशर्त प्रवेश)

$H(Y \mid X)$衡量观察 $X$后,$Y$अभी भी बहुत कुछ अनिश्चितता है।

```math
H(Y \mid X) = H(X,Y) - H(X)
```

两种极端情况:
- यदि $X$完全决定 $Y$,则 $H(Y \mid X) = 0$                                                                                                                                                                                                                                                              $X$इसे खत्म कर दिया गया है$Y$                                                                                                                                                                                                                                                              $X$= 摄氏温度,$Y$= 华氏温度──
- यदि $X$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $Y$$H(Y \mid X) = H(Y)$                                                                                                                                                                                                                                                              $X$完全不会减少不确定性──उदाहरण के लिएः$X$= 抛硬币 के परिणाम,$Y$= कल का मौसम

条件始终非负,且不超过 $H(Y)$:

```math
0 \le H(Y \mid X) \le H(Y)
```

मशीन सीखने में, निर्णय लेने के लिए उपयोग की शर्तें ── प्रत्येक विभाजन के दौरान, एल्गोरिथ्म चयन करते हैं $H(Y \mid X)$सबसे छोटी विशेषता $X$, अर्थात्, लेबल को समाप्त करना$Y$                                                                                                                                                                                                                                                              

### 联合(संयुक्त प्रवेश)

$H(X,Y)$$X$$Y$联合分布的──

```math
H(X,Y) = -\sum_{x} \sum_{y} p(x,y) \log(p(x,y))
```

关键性质:

```math
H(X,Y) \le H(X) + H(Y)
```

$X$$Y$独立时等号成立── यदि वे सूचना साझा करते हैं, तो संयुक्त 就比各自之和少掉的恰好就是互信息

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

### गहन जानकारी (Deep Dive))

互信息 $I(X;Y)$量化 जाने एक चर के बाद, दूसरे चर की अनिश्चितता में बहुत कमी आई है।

```math
\begin{aligned}
I(X;Y) &= H(X) - H(X \mid Y) \\
&= H(Y) - H(Y \mid X) \\
&= H(X) + H(Y) - H(X,Y) \\
&= \sum_{x} \sum_{y} p(x,y) \log\left(\frac{p(x,y)}{p(x) \, p(y)}\right)
\end{aligned}
```

性质:
- 始终有 $I(X;Y) \ge 0$ ध्यान आपको जानकारी खोने नहीं देगा
- जब और केवल जब$X$$Y$独立时,$I(X;Y) = 0$
- $I(X;Y) = I(Y;X)$ यह एक समानता है, जो कि KL 散度 से भिन्न है
- $I(X;X) = H(X)$变量与自己共享全部信息──

**用互信息做特征选择。**मशीन लर्निंग में, आपको लक्ष्य सूचना की विशेषताएं प्रदान करने में सक्षम होना चाहिए। परस्पर सूचनाओं ने सिद्धांत आधारित विशेषता क्रमबद्ध विधि प्रदान की हैः

1. प्रत्येक विशेषता के लिए$X_i$, गणना $I(X_i; Y)$, उनमें से $Y$ लक्ष्य परिवर्तन
2. 按互信息(MI) 得分对特征排序──
3. रखरखाव$k$个特征──

यह विशेषता और लक्ष्य के बीच किसी भी संबंध के लिए लागू होता हैः रैखिक, गैर रैखिक, एकतरफा या गैर-एकलतरफा।

| 方法 | 可检测关系 | 计算成本 | 能处理类别变量？ |
|--------|---------|-------------------|---------------------|
| 皮尔逊相关（Pearson Correlation） | 线性关系 | $O(n)$ | 否 |
| 斯皮尔曼相关（Spearman Correlation） | 单调关系 | $O(n \log n)$ | 否 |
| 互信息（Mutual Information） | 任意统计依赖 | 使用分箱时 $O(n \log n)$ | 是 |

### 标签平滑与交叉(लेबल स्लीडिंग और क्रॉस-एंट्रोपी)

标准分类使用硬目标:[0, 0, 1, 0]──真实类别概率为 1,其余为 0──标签平滑(标签滑滑)

```math
\text{soft\_target} = (1 - \epsilon) \cdot \text{hard\_target} + \epsilon / \text{num\_classes}
```

$\epsilon = 0.1$且有4 个类别时:
- 硬目标:[0, 0, 1, 0]
- 软目标:[0.025, 0.025, 0.925, 0.025]

सूचनावाद के दृष्टिकोण से, टैगिंग समतलता ने लक्ष्य वितरण में वृद्धि की है।

इस प्रकार करने के लाभः
- 防止模型将 logits 推到极端值 (अन्यथा, एक ही लक्ष्य के साथ पूरी तरह से मेल खाने के लिए, असीमित लॉग की आवश्यकता होती है)
- 起正则化作用: मॉडल 100% का विश्वास नहीं प्राप्त कर सकता
-  सुधारित परिशुद्धताः पूर्वानुमान संभावनाएं अधिक प्रतिबिंबित कर सकती हैं वास्तविक अनिश्चितता
-  प्रशिक्षण और अनुशंसा के बीच अंतर को कम करना

प्रयोग टैगः

```math
L = (1 - \epsilon) \cdot \text{CE}(\text{hard\_target}, \text{prediction}) + \epsilon \cdot H_{\text{uniform}}(\text{prediction})
```

दूसरा, विश्वास को सीधे-सीधे ठीक करने के लिए

### 交叉为何是标准分类损失(क्यों क्रॉस-एंट्रोपी है वर्गीकरण हानि)

तीनों दृष्टिकोण, निष्कर्ष एक ही है

**信息论视角。**交叉 मॉडल वितरण का माप वास्तविक वितरण के बजाय किया गया है जब कितना बिट बर्बाद किया गया है. इसे न्यूनतम, मॉडल वास्तविकता में सबसे प्रभावी कोडिंग मशीन बन गया है.

**最大似然视角。**对于真实类别为 $y_i$$N$个训练样本:

```math
\begin{aligned}
\text{Likelihood} &= \prod_i q(y_i) \\
\text{Log-likelihood} &= \sum_i \log(q(y_i)) \\
\text{Negative log-likelihood} &= -\sum_i \log(q(y_i))
\end{aligned}
```

अंतिम पंक्ति है交叉损失最小化交叉 = अधिकतम化模型下训练数据的似然

**梯度视角。**交叉对逻辑的梯度就是 (预测 - true),简洁、稳定、计算快── अतः यह सॉफ्टमैक्स के साथ 非常契合──

### 比特与奈特(बिट्स बनाम Nats)

केवल अंतर संख्याओं के आधार पर है।

```
以 2 为底的对数  -> 比特（bits，信息论传统）
以 e 为底的对数  -> 奈特（nats，机器学习惯例）
以 10 为底的对数 -> 哈特莱（hartleys，很少使用）
```

1 nat = $1/\ln(2)$बिट्स = 1.4427 बिट्स──पायटॉर्च और टेंसरफ्लो 默认使用自然对数(奈特)──

### 困惑度(अस्थिरता)

困惑度 交叉 के सूचकांक हैं, जो मॉडल को चयन के समय अनिश्चितता का संकेत देते हैं, जो कि कई अन्य संभावित विकल्पों के मुकाबले बराबर है।

```math
\begin{aligned}
\text{Perplexity} &= 2^{H(P,Q)} \quad \text{(if using bits)} \\
\text{Perplexity} &= e^{H(P,Q)} \quad \text{(if using nats)}
\end{aligned}
```

困惑度为 50 个语言模型,平均而言,相当于必须从 50 个可能的下一个词元中均选择──越低越好──

जीपीटी-2 में सामान्य आधार पर उलझन की संख्या लगभग 30 है। आधुनिक मॉडल प्रशिक्षण डेटा के पूर्ण रूप से कवर किए गए क्षेत्र में व्यक्तिगत स्तर पर पहुंच सकता है।

```figure
entropy-kl
```

## 动手实现(यह निर्माण)

### 第 1 步:信息量与(चरण 1: सूचना सामग्री और एंट्रोपी)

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

### 第 2 步:交叉与 KL 散度(चरण 2: क्रॉस-एंट्रोपी और KL विचलन)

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

### 第 3 步:将交叉用作分类损失(चरण 3: वर्गीकरण हानि के रूप में क्रॉस-एंट्रोपी)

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

### 第 4 步:交叉等于负对数似然(चरण 4: क्रॉस-एंट्रोपी नकारात्मक लॉग-संभाव्यता के बराबर है)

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

### 第 5 步:互信息(चरण 5: पारस्परिक सूचना)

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

## 实际应用(इसे उपयोग करें)

प्रयोग में प्रयोग में प्रयोग का प्रयोग भी यही है।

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

तुम शून्य से प्राप्त किया है ।`torch.nn.CrossEntropyLoss()`内部的计算── अब आप जानते हैं कि प्रशिक्षण में हानि क्यों घट गई हैः अपशिष्ट सूचना की संख्या के माप के अनुसार, मॉडल का पूर्वानुमान वितरण वास्तविक वितरण के करीब आ रहा है──

## 练习(अनुশীলन)

1. 假设英语字母均分布(26 个字母),计算其,再用实际字母频率估计──哪个更高?为什么?

2. 模型对真实类别为 1 的样本输出 logits [5.0, 2.0, 0.5]──手算交叉损失,再用你的 `cross_entropy_loss`函数验证── कौन सी लॉजिट्स शून्य हानि प्राप्त होगी?

3. 展示 KL 散度不对称──选择两个分布 $P$和 $Q$, गणना $D_{KL}(P \Vert Q)$$D_{KL}(Q \Vert P)$, उन्हें क्यों अलग समझाएँ.

4. 构建函数,计算词元预测序列的困惑度──给定 (true_token_index, predicted_logits) 对的列表,返回序列的困惑度──

### 提示(सूझाव)

**练习 1。**26 个相等的概率调用 `entropy`, परिणाम होना चाहिए$\log_2 26 \approx 4.70$比特──真字母频率均 नहीं है, इसलिए इनका उपयोग करके गणना करने के लिए होना चाहिए 较低──

**练习 2。**लॉजिट  गणना `softmax`, और फिर 1  where probability के सूचकांक ले $-\ln$,并与 `cross_entropy_loss(1, logits)`तुलना करें; दोनों 3.06 के करीब होना चाहिए। केवल जब श्रेणी 1 की लॉजिथ अन्य दो श्रेणियों से अधिक होती है, तो हानि 0 के करीब होती है।

**练习 3。**दो अलग-अलग आकारों का प्रयोग करें, उदाहरण के लिए$P = [0.9, 0.1]$和 $Q = [0.5, 0.5]$, क्रमशः अलग-अलग उपयोग`kl_divergence` ये दोनों मूल्य अपरिहार्य रूप से भिन्न होते हैं, क्योंकि प्रत्येक दिशा में संख्या के अनुपात में भिन्न वितरण होता है

**练习 4。**प्रति प्रति गणना`cross_entropy_loss(true_token_index, predicted_logits)`, औसत मूल्य मांगें, पुनः प्रसारण करें `perplexity` $V$个词元上平均 logits 检查:困惑度必须等于 $V$

## 关键术语(की शर्तें)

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

## 延伸阅读( आगे पढ़ना)

- [Shannon 1948：通信的数学理论](https://people.math.harvard.edu/~ctm/home/text/others/shannon/entropy/entropy.pdf)- मूल लेख, आज भी पढ़ने लायक है
- [可视化信息论（Chris Olah）](https://colah.github.io/posts/2015-09-Visual-Information/)-  केएल 散度 के साथ उज्ज्वल दृश्यता व्याख्या
- [PyTorch CrossEntropyLoss 文档](https://pytorch.org/docs/stable/generated/torch.nn.CrossEntropyLoss.html)- 框架 कैसे आप अभी बना रहे हैं के लिए कार्यक्षमता को पूरा करने के लिए
