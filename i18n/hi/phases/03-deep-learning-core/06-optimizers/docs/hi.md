# 优化器(अनुकूलन)

> 梯度下降 आपको बताता है कि आप किस दिशा में चल रहे हैं, लेकिन यह नहीं बताता कि आप कितनी दूर हैं, कितनी तेजी से हैं।

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 第 03.05 课（损失函数，Loss Functions）
**Time:** ~75 分钟

## 学习目标 (शिक्षा उद्देश्य)

- पायथन से शून्य से एसजीडी 带动量的 एसजीडी 亚当 和亚当W 优化器
- 解释 एडम का偏差修正(Bias Correction) कैसे भरपाई करें प्रशिक्षण प्रारंभिक शून्य आरंभिकरण की सटीक अनुमान
- एक ही मिशन पर प्रदर्शन एडमW क्यों L2 के साथ अधिक सामान्यीकृत एडम व्यापक बेहतर
- ट्रांसफार्मर,CNN,GAN और माइक्रो-आधारित अनुकूलन उपकरण

## 问题(प्रश्न)

आप एक तरंग का हिसाब लगा रहे हैं, जानिए #4,721  वजन घटाना 0.003  कम करने के लिए नुकसान है। लेकिन 0.003  क्या इकाई है? किस प्रकार संकुचित?

सामान्य स्तर घटता है प्रत्येक चरण में प्रत्येक तत्व के लिए समान सीखने की दर लागूः$w = w - \text{lr} \cdot \text{gradient}$ यह तीन समस्याओं के साथ आता है, जिससे वास्तविक प्रशिक्षण तंत्रिका नेटवर्क मुश्किल हो जाता है

 प्रथमतः झोंझल (ओस्सिलेशन)  क्षतिग्रस्तता का आकार बहुत कम होता है जैसे एक तराजू की कटोरी, अधिक होता है जैसे एक छोटी सी घाटी ऊँचाई दरारें घाटी के  दिशा में होती हैं, न कि घाटी के  समतलता के  दिशा में ऊँचाई दरारें नीचे आती हैं ऊँचाई दरारें नीचे आती हैं, लेकिन उपयोगी दिशा में बहुत कम प्रगति होती है आप इस प्रकार की स्थिति देख चुके हैं: नुकसान तेजी से घटने के बाद मंच अवधि में प्रवेश करता है, न कि मॉडल प्राप्त होता है, बल्कि यह झोंझल में है

दूसरे, सभी तत्वों के साथ एक ही सीखने की दर तर्कसंगत नहीं है। कुछ को बड़े अपडेट की आवश्यकता है। कुछ को अभी भी प्रारंभिक अनुपयुक्त चरण में हैं। अन्य को केवल छोटे अपडेट की आवश्यकता है।

तीसरा है 点) सडल प्वाइंट)  उच्च स्तर के नुकसान के झुकने के बीच सड़क के नीचे सड़क के नीचे सड़क के नीचे सड़क के नीचे सड़क के नीचे सड़क के नीचे सड़क के नीचे सड़क के नीचे सड़क के नीचे सड़क के नीचे सड़क के नीचे सड़क के नीचे सड़क के नीचे सड़क के नीचे सड़क के नीचे सड़क के नीचे सड़क सड़क सड़क सड़क सड़क सड़क सड़क सड़क सड़क सड़क सड़क सड़क सड़क सड़क सड़क सड़क सड़क सड़क सड़क सड़क सड़क सड़क सड़क सड़क सड़क सड़क सड़क सड़क सड़क सड़क सड़क स सड़क स स स स स र स स स स स र स स स स स स स र स स स स सससससर सससससससससस सससससससससससससससससससससससससससससससससससससससससससससससससससससससससससससससससससससससससस

एडम  ने सभी तीन समस्याओं को हल किया। यह प्रत्येक पैरामीटर के लिए दो गतिशील औसत बनाए रखता हैः औसत तराजू (आकार, प्रसंस्करण) और औसत तराजू (आकार) का औसत मूल्य (आकार) ।

## 概念(कन्सेप्ट)

### 随机梯度下降(स्टोकैस्टिक ग्रेडिएंट डाउनसेंट,SGD)

सबसे सरल अनुकूलन उपकरण--- लघु मात्रा में मिनी बैच पर गणना की तरक्की, विपरीत दिशा में कदम---

```math
w = w - \text{lr} \cdot \text{gradient}
```

随机 का अर्थ है डेटा के उपयोग का उपयोग करना 随机子集 (小批量) अनुमानित तरंग, पूरे डेटासेट के बजाय।

सीखने की दर एक मात्र विनियमन पैरामीटर है। अत्यधिक उच्च नुकसान फैलाने में मदद करता है, अत्यधिक कम प्रशिक्षण समय लेने में अधिक समय लगता है। सर्वोत्तम मूल्य संरचना, डेटा, मात्रा और वर्तमान प्रशिक्षण चरण पर निर्भर करता है।

### 动量(मॉमेंटम)

छोटे गेंद वाले पहाड़ के नीचे गिरने का दृष्टान्त हालांकि अक्सर प्रयोग किया जाता है, लेकिन यह बहुत सटीक है।

```math
\begin{aligned}
m_t &= \beta \, m_{t-1} + \text{gradient} \\
w &= w - \text{lr} \cdot m_t
\end{aligned}
```

बीटा (आमतौर पर 0.9) का नियंत्रण रखिये इतिहास$\beta = 0.9$时,动量大致对应 हाल के 10 梯度 के औसत मूल्य$1 / (1 - 0.9) = 10$)。

यह क्यों हल हो सकता है झटकेः दिशाओं के अनुरूप की तरंगें जमा होती हैं, दिशाओं के विपरीत की तरंगें प्रतिरोधित होती हैं।

 वास्तविक संख्यात्मक मूल्य: खराब परिस्थितियों में नुकसान के लिए, एकल उपयोग एसजीडी को 10,000 कदम की आवश्यकता हो सकती है; उसी समस्या में,带动量 एसजीडी($\beta = 0.9$) आमतौर पर केवल 3,000-5,000 कदमों की आवश्यकता होती है। यह एक छोटा सा त्वरण नहीं है।

### 均方根传播(RMSProp)

प्रथम वास्तव में प्रभावी व्यक्तिगत स्व-अनुकूलन सीखने की दर विधि, द्वारा प्रस्तावित Hinton में Coursera  पाठ्यक्रम, कभी आधिकारिक रूप से प्रकाशित नहीं किया गया है।

```math
\begin{aligned}
s_t &= \beta \, s_{t-1} + (1 - \beta) \cdot \text{gradient}^2 \\
w &= w - \text{lr} \cdot \frac{\text{gradient}}{\sqrt{s_t} + \epsilon}
\end{aligned}
```

$s_t$追踪梯度平方的移动平均──梯度持续较大的参数除以较大的数,有效学习率较小;梯度较小的参数除以较小的数,有效学习率较大──

यह सभी तत्वों के लिए एक सीखने की दर की समस्या को हल करता है। लगातार बड़े अपडेट किए गए वजन का लक्ष्य करीब आ गया है, धीरे-धीरे नीचे आ गया है।

Epsilon (आमतौर पर 1e-8) से बचें कि पैरामीटर तब तक अपडेट न हो जब तक कि शून्य न हो।

### आदम:动量加 RMSProp(आदम: गति + RMSProp)

आदम ने दो प्रकार के विचारों को मिलाया, प्रत्येक पैरामीटर के लिए दो सूचकांकों का गतिशील औसत (Exponential Moving Average) बनाए रखाः

```math
\begin{aligned}
m_t &= \beta_1 m_{t-1} + (1 - \beta_1) \cdot \text{gradient} && \text{(first moment: mean)} \\
v_t &= \beta_2 v_{t-1} + (1 - \beta_2) \cdot \text{gradient}^2 && \text{(second moment: variance)}
\end{aligned}
```

**偏差修正（Bias Correction）**                                                                                                                                                                                                                                                              $m_1 = (1 - \beta_1) \cdot \text{gradient}$$\beta_1 = 0.9$时, यह केवल $0.1 \cdot \text{gradient}$, छोटा हुआ 10 गुना, क्योंकि गतिशील औसत अभी तक पूर्वानुमानित नहीं है।

```math
\begin{aligned}
\hat{m} &= \frac{m_t}{1 - \beta_1^t} \\
\hat{v} &= \frac{v_t}{1 - \beta_2^t}
\end{aligned}
```

पहला कदम$\beta_1 = 0.9$时:$\hat{m} = m_1 / (1 - 0.9) = m_1 / 0.1 =$实际梯度──到第100 步,$(1 - 0.9^{100})$                                                                                                                                                                                                                                                              

更新公式:

```math
w = w - \text{lr} \cdot \frac{\hat{m}}{\sqrt{\hat{v}} + \epsilon}
```

आदम 默认值:$\text{lr} = 0.001$$\beta_1 = 0.9$$\beta_2 = 0.999$$\epsilon = 10^{-8}$ ये मान 80% के लिए लागू होते हैं $\beta_2$, लगभग कोई संशोधन की आवश्यकता नहीं है$\beta_1$या $\epsilon$

### एडमः सही वजन घटाने

L2 परिमार्जन हानि में वृद्धि$\lambda w^2$ सामान्य एसजीडी में, यह वजन घटाने के बराबर है (वजन घटाने), यानी वजन से हर कदम घटाने के बराबर है $\lambda w$ पर आदम में, इस तरह की सममूल्य संबंध नहीं है

लोश्चिलोव और हट्टर का अंतर्दृष्टि यह हैः L2 के नुकसान के बाद, एडम ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ्

एडमW में एडम 更新 के बाद सीधे वजन घटाने के लिए आवेदन, इस समस्या को हल कियाः

```math
w = w - \text{lr} \cdot \frac{\hat{m}}{\sqrt{\hat{v}} + \epsilon} - \text{lr} \cdot \lambda w
```

权重衰减项$\text{lr} \cdot \lambda w$) आदम के स्व-अनुकूलन कारक संकुचित नहीं होते, प्रत्येक तत्व समान अनुपात में संकुचित होते हैं。

यह प्रतीत होता है कि यह एक छोटा सा विवरण है, वास्तव में नहीं। लगभग सभी कार्यों में, एडमडब्ल्यू एडम + एल 2 से बेहतर समाधान प्राप्त करता है। यह पीटॉर्च में प्रशिक्षित किया गया है। ट्रांसफार्मर, प्रसार मॉडल (विसारण मॉडल) और अधिकांश आधुनिक वास्तुकला के डिफ़ॉल्ट अनुकूलक।

### 学习率:最重要超参数(शिक्षा दर: सबसे महत्वपूर्ण हाइपरपरमैटर)

```mermaid
graph TD
    LR["学习率（Learning Rate）"] --> TooHigh["过高（lr > 0.01）"]
    LR --> JustRight["恰当"]
    LR --> TooLow["过低（lr < 0.00001）"]

    TooHigh --> Diverge["损失爆炸<br/>权重为 NaN<br/>训练崩溃"]
    JustRight --> Converge["损失稳定下降<br/>达到良好最小值<br/>泛化良好"]
    TooLow --> Stall["损失缓慢下降<br/>困在次优最小值<br/>浪费计算"]

    JustRight --> Schedule["通常需要调度"]
    Schedule --> Warmup["预热：从 0 升到最大值<br/>训练的前 1-10%"]
    Schedule --> Decay["衰减：随时间降低<br/>余弦或线性"]
```

केवल एक सुपर पैरामीटर को समायोजित करें, पर अनुकूलन सीखने की दर को बदलने के 10x प्रभाव, आपके द्वारा किए गए किसी भी संरचनात्मक निर्णय से बड़ा हैः

- SGD:lr = 0.01 से 0.1
- आदम/आदमW:lr = 1e-4 तक 3e-4
- 微调预训练模型:lr = 1ई-5 तक 5ई-5
- प्रारंभिक शिक्षा दरः 1-10% के बीच में वृद्धि

### 优化器对比(अनुकूलन तुलना)

```mermaid
flowchart LR
    subgraph "优化路径（Optimization Path）"
        SGD_P["SGD<br/>横穿山谷振荡<br/>缓慢但能找到平坦最小值"]
        Mom_P["SGD + 动量（Momentum）<br/>路径更平滑<br/>速度为 SGD 的 3x"]
        Adam_P["Adam<br/>逐参数自适应<br/>收敛快速"]
        AdamW_P["AdamW<br/>Adam + 正确衰减<br/>泛化最佳"]
    end
    SGD_P --> Mom_P --> Adam_P --> AdamW_P
```

### अलग-अलग अनुकूलन उपकरण के लिए लाभ के लिए अवसरों

```mermaid
flowchart TD
    Task["你在训练什么？"] --> Type{"模型类型？"}

    Type -->|"Transformer / 大语言模型（LLM）"| AdamW["AdamW<br/>lr=1e-4, wd=0.01-0.1"]
    Type -->|"卷积神经网络（CNN）/ ResNet"| SGD_M["SGD + 动量<br/>lr=0.1, momentum=0.9"]
    Type -->|"生成对抗网络（GAN）"| Adam2["Adam<br/>lr=2e-4, beta1=0.5"]
    Type -->|"微调（Fine-tuning）"| AdamW2["AdamW<br/>lr=2e-5, wd=0.01"]
    Type -->|"尚不确定"| Default["从 AdamW 开始<br/>lr=3e-4, wd=0.01"]
```

```figure
optimizer-trajectory
```

## 动手实现(यह निर्माण)

### 步骤 1:普通 SGD(चरण 1: वैनिला SGD)

```python
class SGD:
    def __init__(self, lr=0.01):
        self.lr = lr

    def step(self, params, grads):
        for i in range(len(params)):
            params[i] -= self.lr * grads[i]
```

### 步骤 2:带动量 SGD(चरण 2: गति के साथ SGD)

```python
class SGDMomentum:
    def __init__(self, lr=0.01, beta=0.9):
        self.lr = lr
        self.beta = beta
        self.velocities = None

    def step(self, params, grads):
        if self.velocities is None:
            self.velocities = [0.0] * len(params)
        for i in range(len(params)):
            self.velocities[i] = self.beta * self.velocities[i] + grads[i]
            params[i] -= self.lr * self.velocities[i]
```

### 步骤 3:आदम(चरण 3:आदम)

```python
import math

class Adam:
    def __init__(self, lr=0.001, beta1=0.9, beta2=0.999, epsilon=1e-8):
        self.lr = lr
        self.beta1 = beta1
        self.beta2 = beta2
        self.epsilon = epsilon
        self.m = None
        self.v = None
        self.t = 0

    def step(self, params, grads):
        if self.m is None:
            self.m = [0.0] * len(params)
            self.v = [0.0] * len(params)

        self.t += 1

        for i in range(len(params)):
            self.m[i] = self.beta1 * self.m[i] + (1 - self.beta1) * grads[i]
            self.v[i] = self.beta2 * self.v[i] + (1 - self.beta2) * grads[i] ** 2

            m_hat = self.m[i] / (1 - self.beta1 ** self.t)
            v_hat = self.v[i] / (1 - self.beta2 ** self.t)

            params[i] -= self.lr * m_hat / (math.sqrt(v_hat) + self.epsilon)
```

### 步骤 4:आदमW(चरण 4:आदमW)

```python
class AdamW:
    def __init__(self, lr=0.001, beta1=0.9, beta2=0.999, epsilon=1e-8, weight_decay=0.01):
        self.lr = lr
        self.beta1 = beta1
        self.beta2 = beta2
        self.epsilon = epsilon
        self.weight_decay = weight_decay
        self.m = None
        self.v = None
        self.t = 0

    def step(self, params, grads):
        if self.m is None:
            self.m = [0.0] * len(params)
            self.v = [0.0] * len(params)

        self.t += 1

        for i in range(len(params)):
            self.m[i] = self.beta1 * self.m[i] + (1 - self.beta1) * grads[i]
            self.v[i] = self.beta2 * self.v[i] + (1 - self.beta2) * grads[i] ** 2

            m_hat = self.m[i] / (1 - self.beta1 ** self.t)
            v_hat = self.v[i] / (1 - self.beta2 ** self.t)

            params[i] -= self.lr * m_hat / (math.sqrt(v_hat) + self.epsilon)
            params[i] -= self.lr * self.weight_decay * params[i]
```

### 步骤 5: प्रशिक्षण对比(चरण 5: प्रशिक्षण तुलना)

कक्षा 05 के गोलाकार डेटा संग्रह में, चार प्रकार के अनुकूलन उपकरण का उपयोग करके एक ही दोस्तरीय नेटवर्क का प्रशिक्षण, प्राप्ति की तुलना करें।

```python
import random

def sigmoid(x):
    x = max(-500, min(500, x))
    return 1.0 / (1.0 + math.exp(-x))

def make_circle_data(n=200, seed=42):
    random.seed(seed)
    data = []
    for _ in range(n):
        x = random.uniform(-2, 2)
        y = random.uniform(-2, 2)
        label = 1.0 if x * x + y * y < 1.5 else 0.0
        data.append(([x, y], label))
    return data


class OptimizerTestNetwork:
    def __init__(self, optimizer, hidden_size=8):
        random.seed(0)
        self.hidden_size = hidden_size
        self.optimizer = optimizer

        self.w1 = [[random.gauss(0, 0.5) for _ in range(2)] for _ in range(hidden_size)]
        self.b1 = [0.0] * hidden_size
        self.w2 = [random.gauss(0, 0.5) for _ in range(hidden_size)]
        self.b2 = 0.0

    def get_params(self):
        params = []
        for row in self.w1:
            params.extend(row)
        params.extend(self.b1)
        params.extend(self.w2)
        params.append(self.b2)
        return params

    def set_params(self, params):
        idx = 0
        for i in range(self.hidden_size):
            for j in range(2):
                self.w1[i][j] = params[idx]
                idx += 1
        for i in range(self.hidden_size):
            self.b1[i] = params[idx]
            idx += 1
        for i in range(self.hidden_size):
            self.w2[i] = params[idx]
            idx += 1
        self.b2 = params[idx]

    def forward(self, x):
        self.x = x
        self.z1 = []
        self.h = []
        for i in range(self.hidden_size):
            z = self.w1[i][0] * x[0] + self.w1[i][1] * x[1] + self.b1[i]
            self.z1.append(z)
            self.h.append(max(0.0, z))

        self.z2 = sum(self.w2[i] * self.h[i] for i in range(self.hidden_size)) + self.b2
        self.out = sigmoid(self.z2)
        return self.out

    def compute_grads(self, target):
        eps = 1e-15
        p = max(eps, min(1 - eps, self.out))
        d_loss = -(target / p) + (1 - target) / (1 - p)
        d_sigmoid = self.out * (1 - self.out)
        d_out = d_loss * d_sigmoid

        grads = [0.0] * (self.hidden_size * 2 + self.hidden_size + self.hidden_size + 1)
        idx = 0
        for i in range(self.hidden_size):
            d_relu = 1.0 if self.z1[i] > 0 else 0.0
            d_h = d_out * self.w2[i] * d_relu
            grads[idx] = d_h * self.x[0]
            grads[idx + 1] = d_h * self.x[1]
            idx += 2

        for i in range(self.hidden_size):
            d_relu = 1.0 if self.z1[i] > 0 else 0.0
            grads[idx] = d_out * self.w2[i] * d_relu
            idx += 1

        for i in range(self.hidden_size):
            grads[idx] = d_out * self.h[i]
            idx += 1

        grads[idx] = d_out
        return grads

    def train(self, data, epochs=300):
        losses = []
        for epoch in range(epochs):
            total_loss = 0.0
            correct = 0
            for x, y in data:
                pred = self.forward(x)
                grads = self.compute_grads(y)
                params = self.get_params()
                self.optimizer.step(params, grads)
                self.set_params(params)

                eps = 1e-15
                p = max(eps, min(1 - eps, pred))
                total_loss += -(y * math.log(p) + (1 - y) * math.log(1 - p))
                if (pred >= 0.5) == (y >= 0.5):
                    correct += 1
            avg_loss = total_loss / len(data)
            accuracy = correct / len(data) * 100
            losses.append((avg_loss, accuracy))
            if epoch % 75 == 0 or epoch == epochs - 1:
                print(f"    Epoch {epoch:3d}: loss={avg_loss:.4f}, accuracy={accuracy:.1f}%")
        return losses
```

## 实际应用(इसे उपयोग करें)

PyTorch  अनुकूलन उपकरण संसाधित घटक 梯度剪裁和学习率调度:

```python
import torch
import torch.optim as optim

model = torch.nn.Sequential(
    torch.nn.Linear(784, 256),
    torch.nn.ReLU(),
    torch.nn.Linear(256, 10),
)

optimizer = optim.AdamW(model.parameters(), lr=3e-4, weight_decay=0.01)

scheduler = optim.lr_scheduler.CosineAnnealingLR(optimizer, T_max=100)

for epoch in range(100):
    optimizer.zero_grad()
    output = model(torch.randn(32, 784))
    loss = torch.nn.functional.cross_entropy(output, torch.randint(0, 10, (32,)))
    loss.backward()
    torch.nn.utils.clip_grad_norm_(model.parameters(), max_norm=1.0)
    optimizer.step()
    scheduler.step()
```

固定模式是:zero_grad、forward、loss、backward、(clip)、(schedule)。记住这个顺序──顺序错误,例如在优化器.步骤() 之前调用时间表.步骤(),是隐藏错误的常见来源──

 CNN के लिए, कई प्रैक्टिशनर अभी भी प्राथमिकता देते हैं                                                                                                                                                                                                                                                       

## 交付成果(जहाज यह)

本课产出:
- `outputs/prompt-optimizer-selector.md`: किसी भी वास्तुकला के लिए उपयुक्त अनुकूलन और सीखने की दर का निर्णय

## 练习(अनुশীলन)

1. 实现 नेस्टरोव 动量,在前位置$w - \text{lr} \cdot \beta v$) के बजाय वर्तमान स्थान पर गणना की तरक्की।

2. 实现学习率预热调度: पहले 10% के प्रशिक्षण चरणों की संख्या 0 线性 से बढ़कर max_lr तक, पुनः余弦 घटकर 0 ⋅ के मुकाबले 预热与不带预热 के साथ एडम, परिमाण गोलाकार डेटासेट पर 90% तक पहुंचता है  सटीकता दर अलग अलग कितने रों की आवश्यकता होती है ⋅

3. में एडम प्रशिक्षण प्रत्येक तत्व का पता लगाने के लिए प्रभावी सीखने की दरः$\text{lr} \cdot \hat{m} / (\sqrt{\hat{v}} + \epsilon)$◊ 10 ̊50 ̊200 ̊ चरण के बाद प्रभावी सीखने की दर का वितरण ◊ सभी मापदंड समान गति से अपडेट होते हैं?

4. ️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️

5. बड़े वजन के नेटवर्क पर तुलना एडम और एडम वें। इनकी स्वामित्व भार प्रारम्भिक मूल्य [-5, 5] के भीतर है, जो सामान्य सीमा से अधिक है।

## 关键术语(की शर्तें)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 学习率（Learning Rate） | “步长” | 梯度更新的标量乘数，是训练中影响最大的单个超参数 |
| 随机梯度下降（SGD） | “基本梯度下降” | 在小批量上计算梯度，通过减去 $\text{lr} \cdot \text{gradient}$ 更新权重 |
| 动量（Momentum） | “滚动小球的比喻” | 历史梯度的指数移动平均，抑制振荡、加速方向一致的移动 |
| 均方根传播（RMSProp） | “自适应学习率” | 每个参数的梯度除以其近期梯度的移动均方根，平衡学习率 |
| Adam | “默认优化器” | 结合动量（一阶矩）与 RMSProp（二阶矩），并在初始步骤进行偏差修正 |
| AdamW | “正确实现的 Adam” | 带解耦权重衰减的 Adam，直接对权重而非通过梯度应用正则化 |
| 偏差修正（Bias Correction） | “移动平均的预热” | 除以 $(1 - \beta^t)$，补偿 Adam 矩估计的零初始化偏差 |
| 权重衰减（Weight Decay） | “收缩权重” | 每步减去权重值的一定比例，是惩罚大权重的正则化方法 |
| 学习率调度（Learning Rate Schedule） | “随时间改变 lr” | 训练期间调整学习率的函数，现代默认是预热加余弦衰减 |
| 梯度裁剪（Gradient Clipping） | “限制梯度范数” | 梯度向量范数超过阈值时按比例缩小，防止梯度爆炸导致的更新 |

## 延伸阅读( आगे पढ़ना)

- किंगमा 与 बा,आदम: एक प्रकार का随机优化方法 (आदम: एक स्टोकैस्टिक अनुकूलन विधि) (2014):आदम 原始论文,包含收分析和偏差修正推导
- लोश्चिलोव और हट्टर,解权重衰减正则化(डिकोप्ल्ड वेट डेकेय रेगुलेरेशन)(2017): सबूत L2正则化与权重衰减在亚当中不等价,并提出亚当W
- स्मिथ, प्रशिक्षण के लिए प्रयोग किया जाता है तंत्रिका नेटवर्क के चक्रवर्ती सीखने की दरें (→ Cyclical Learning Rates for Training Neural Networks)(2017): प्रस्तावित सीखने की दर सीमा परीक्षण और चक्र विनियमन, बिना पुनः विनियमन तय सीखने की दर
- Ruder,梯度下降优化算法概述(एक सिंहावलोकन ग्रेडिएंट डिसेंट ऑप्टिमाइजेशन एल्गोरिदम)(2016): विभिन्न अनुकूलन उपकरण परिवर्तनों का समावेशी
