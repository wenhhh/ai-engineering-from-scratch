# 正则化(नियमितता)

> 模型 प्रशिक्षण डेटा पर 99% तक पहुंचता है, परीक्षण डेटा केवल 60% तक पहुंचता है। यह डेटा को याद करता है, नियम नहीं सीखता है।

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 第 03.06 课（优化器，Optimizers）
**Time:** ~75 分钟

## 学习目标 (शिक्षा उद्देश्य)

- शून्य से प्राप्त करने के लिए, प्रतिवर्ती संकुचन के साथ-साथ RMSNorm के साथ-साथ RMSNorm में भी वजन घटाने की संभावना है।
- 测量训练与测试准确率差距,通过正则化实验诊断过拟合(ओवरफिटिंग)
- 解释 ट्रांसफार्मर क्यों लेयरनॉर्म के बजाय बैचनॉर्म का उपयोग करता है, तथा आधुनिक एलएलएम क्यों आरएमएसनॉर्म की ओर अधिक झुकाव रखता है
- अनुचितता की गंभीरता के आधार पर सही विधिबद्धता तकनीक का प्रयोग

## 问题(प्रश्न)

参数 पर्याप्त है तंत्रिका नेटवर्क किसी भी डेटा संग्रह को याद कर सकते हैं। यह परिकल्पना नहीं हैः झांग 等人(2017) के साथ随机标签 के साथ इमेजनेट 训练标准网络, इस बात का प्रमाण है। पूर्ण随机 वितरण के साथ, नेटवर्क अभी भी लगभग शून्य के प्रशिक्षण हानि तक पहुंच गया है।

यह एक बहुत ही अनुकूलित समस्या है, मॉडल अधिक बड़ा है, समस्या अधिक गंभीर है। GPT-3 में 1750 बिलियन पैरामीटर हैं, प्रशिक्षण संग्रह में लगभग 5000 बिलियन शब्द हैं।

 प्रशिक्षण प्रदर्शन और परीक्षण प्रदर्शन में अंतर है over-adaptation gap। इस वर्ग में प्रत्येक तकनीक इस अंतर को अलग-अलग कोणों से कम करती है। 随机失活迫使网络不依赖任何单个神经元,权重减小防止单个权重过大. 批归化平滑损失曲面,让优化器找到更平坦,更能泛化的最小值. 层归化做类似的事情,但可用于批归化失效场景小批量,变长序列)  RMSNorm 省掉均计算,速度再快10%  प्रत्येक तकनीक सरल है,组合起决定模型记忆也在泛化.

## 概念(कन्सेप्ट)

### 过拟合谱系(अधिक फिट स्पेक्ट्रम)

प्रत्येक मॉडल अनुपयुक्त (अनुचित), सरल से अपूर्ण (अपरिचित) से अधिक (परिचित) तक (परिचित) पर स्थित है। आदर्श स्थान दोनों के बीच है।

```mermaid
graph LR
    Under["欠拟合<br/>训练：60%<br/>测试：58%<br/>模型过于简单"] --> Good["拟合良好<br/>训练：95%<br/>测试：92%<br/>泛化良好"]
    Good --> Over["过拟合<br/>训练：99.9%<br/>测试：65%<br/>记住了噪声"]

    Dropout["随机失活（Dropout）"] -->|"向左推动"| Over
    WD["权重衰减（Weight Decay）"] -->|"向左推动"| Over
    BN["批归一化（BatchNorm）"] -->|"向左推动"| Over
    Aug["数据增强（Data Augmentation）"] -->|"向左推动"| Over
```

### 随机失活(ड्रोपॉउट)

सबसे सरल विधिगत प्रविधि, लेकिन प्रशिक्षण के दौरान, संभावना के अनुसार, उत्कृष्ट व्याख्या है।$p$随机将每神经元的输出设为零.

```math
\text{output} = \text{activation}(z) \cdot \text{mask} \quad \text{where }\text{mask}[i] \sim \text{Bernoulli}(1 - p)
```

$p = 0.5$, प्रत्येक पूर्ववर्ती प्रसार में आधे तंत्रिका शून्य पर रखा जाता है। नेटवर्क यह नहीं जानता कि कौन से तंत्रिका उपलब्ध हैं, इसलिए हमें अतिरिक्त संकेत सीखना होगा।

集成(एम्बेस्ट) व्याख्या:含 $N$个神经元并使用随机失活的网络有 $2^N$个可能的子网络,应神经系统开关或关闭的每种组合──随机失活的训练几乎与同时训练全部$2^N$个子网络, प्रत्येक उपयोग अलग-अलग छोटी मात्रा में──测试时使用全部神经元(不随机失活),将输出乘以 $(1 - p)$, अनुकूलन प्रशिक्षण के दौरान अपेक्षित मूल्य।$2^N$个子网络的预测, एक मॉडल के साथ एक विशाल संश्लेषण प्राप्त करें

अभ्यास में, प्रशिक्षण के दौरान और परीक्षण के दौरान संकुचन किया जाता है, जिसे विपरीत के रूप में जाना जाता है

```math
\begin{aligned}
\text{During training:} \quad & \text{output} = \text{activation}(z) \cdot \text{mask} / (1 - p) \\
\text{During testing:} \quad & \text{output} = \text{activation}(z) \quad \text{(no change needed)}
\end{aligned}
```

यह अधिक सरल है, क्योंकि परीक्षण कोड को पूरी तरह से जानकर नहीं है कि कोई भी अस्तित्व है।

默认比例:ट्रांसफॉर्मर 为 p = 0.1,MLP 为 p = 0.5,CNN 为 p = 0.2-0.3──失活比例越高,正则化越强,欠拟合风险也越高──

### 权重衰减,L2 正则化(वजन घट (L2 नियमन))

प्रति हानि में सम्पत्ति भारोत्पाद की चौकोरः

```math
\text{total\_loss} = \text{task\_loss} + \frac{\lambda}{2} \sum_i w_i^2
```

औपचारिकता के स्तर के लिए$\lambda w$ इसलिए प्रत्येक कदम प्रत्येक भार को शून्य में संकुचित करेगा, संकुचन स्वयं की चौड़ाई के अनुपात में होगा

यह व्यापकता में मदद करता है, क्योंकि अति-अनुकूलित मॉडल अक्सर प्रशिक्षण डेटा में भारी वजन बढ़ाता है। वजन घटाने से वजन कम होता है, वजन कम होता है, जो मॉडल की प्रभावी क्षमता को सीमित करता है, इसे याद रखने के बजाय स्थिरता पर निर्भर करता है।

超参数 $\lambda$控制强度,典型值为:

- ट्रांसफार्मर उपयोग AdamW 时为 0.01
- सीएनएन का उपयोग SGD 时为 1e-4
- 严重过拟合模型为0.1

जैसा कि अनुच्छेद 06 में वर्णित है, वजन घटाने और L2 के बीच में बराबर मूल्य में, में एडम में बराबर मूल्य में, में उपयोग करना चाहिए एडम प्रशिक्षण में, हमेशा एडमW(

### 批归一化(बैच सामान्यीकरण)

प्रत्येक स्तर के आउटपुट को छोटे मात्रा के आयाम के साथ एकीकरण करना, फिर निम्न स्तर को प्रसारित करना

किसी स्तर के लिए एक छोटी मात्रा सक्रिय मूल्यः

```math
\begin{aligned}
\mu &= \frac{1}{B} \sum_i x_i && \text{(batch mean)} \\
\sigma^2 &= \frac{1}{B} \sum_i (x_i - \mu)^2 && \text{(batch variance)} \\
\hat{x} &= \frac{x_i - \mu}{\sqrt{\sigma^2 + \epsilon}} && \text{(normalize)} \\
y &= \gamma \hat{x} + \beta && \text{(scale and shift)}
\end{aligned}
```

गामा और बीटा सीखने योग्य पैरामीटर हैं, जो नेटवर्क को सबसे अच्छे कार्यक्रमों की आवश्यकता पर पुनरावृत्ति करने की अनुमति देते हैं।

**训练与推理的区别：**प्रशिक्षण समय,$\mu$和 $\sigma$वर्तमान छोटे बैच से; अनुशंसा करते समय, प्रशिक्षण में उपयोग संचित के गतिशील औसत (मॉमेंटम = 0.1 का सूचकांक गतिशील औसत, यानी 90% पुराना मूल्य + 10% नया मूल्य) 

बैचनॉर्म क्यों प्रभावी है अभी भी बहस है। मूल लेख दावा करता है कि यह कम होता है आंतरिक समन्वय परिवर्तन विचलन (Internal Covariate Shift) , यानी प्रारंभिक स्तर अपडेट समय बाद के स्तर में प्रवेश वितरण के परिवर्तन।

बैचनॉर्म की एक मूल सीमा हैः बैच के आकार पर निर्भरता 1 时, औसत मूल्य और अनुपात का कोई अर्थ नहीं है; छोटे बैचों ((< 32) 时, सांख्यिकीय शोर प्रदर्शन को नुकसान पहुंचाएगा।

### 层归一化(परत सामान्यीकरण)

√ विशेषताओं के अनुसार आयाम को एकीकरण न कि मात्रा के आयाम को एकीकरण करना।

```math
\begin{aligned}
\mu &= \frac{1}{D} \sum_j x_j && \text{(feature mean)} \\
\sigma^2 &= \frac{1}{D} \sum_j (x_j - \mu)^2 && \text{(feature variance)} \\
\hat{x} &= \frac{x_j - \mu}{\sqrt{\sigma^2 + \epsilon}} \\
y &= \gamma \hat{x} + \beta
\end{aligned}
```

$D$यह है कि ट्रांसफार्मर लेयरनॉर्म के साथ है, बैचनॉर्म के बजाय। क्रम की लंबाई में परिवर्तन, मात्रा अक्सर बहुत छोटी होती है, उत्पादन समय में भी 1 के लिए), जबकि प्रशिक्षण और तर्क के हिसाब से गणना में संगत रहना है।

ट्रांसफार्मर मध्य स्तर सामान्य रूप से प्रत्येक स्वयं ध्यान में रखा जा सकता है स्व-विचार) ब्लॉक और पूर्व(फीड-आगे) ब्लॉक के बाद(पोस्ट-एलएन), या पहले भी रखा जा सकता है(प्री-एलएन, प्रशिक्षण अधिक स्थिर)。

### 均方根归一化 (RMSNorm)

∆αμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμναμ

```math
\begin{aligned}
\text{rms} &= \sqrt{\frac{1}{D} \sum_j x_j^2} \\
y &= \gamma \cdot \frac{x}{\text{rms}}
\end{aligned}
```

️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️

LLAMA、LLAMA 2、LLAMA 3、Mistral 和多数现代 LLM RMSNorm 替代 LayerNorm── में अरबों参数、数万亿词元 के पैमाने पर, बचत 10% 意义重大──

### 归一化对比 (नियमितता तुलना)

```mermaid
graph TD
    subgraph "批归一化（Batch Normalization）"
        BN_D["对每个特征<br/>沿批量维度归一化"]
        BN_S["批次：[x1, x2, x3, x4]<br/>特征 1：归一化 [x1f1, x2f1, x3f1, x4f1]"]
        BN_P["需要批量 > 32<br/>训练与评估不同<br/>用于 CNN"]
    end
    subgraph "层归一化（Layer Normalization）"
        LN_D["对每个样本<br/>沿特征维度归一化"]
        LN_S["样本 x1：归一化 [f1, f2, f3, f4]"]
        LN_P["不依赖批量<br/>训练与评估相同<br/>用于 Transformer"]
    end
    subgraph "均方根归一化（RMS Normalization）"
        RN_D["类似 LayerNorm<br/>但不减去均值"]
        RN_S["只除以均方根（RMS）<br/>不居中"]
        RN_P["比 LayerNorm 快 10%<br/>准确率相同<br/>用于 LLaMA、Mistral"]
    end
```

### उपयोग डेटा वृद्धि करने के लिए सही तरीके से किया जा करने के लिए

न बदला मॉडल, बल्कि बदला डेटा।

- 图像:随机剪转转转转色动随机遮(कट आउट)
- 文本:同义词替换、回译(Back-Translation)、随机删除
- 音频:时间拉伸、音高偏移、添加噪音

प्रभाव और विधिकरण समान हैंः प्रशिक्षण सेट के प्रभावी आकार को बढ़ाना, मॉडल को विशिष्ट नमूने को याद रखना अधिक कठिन बनाता है।

### 早停(आगली रोक)

सबसे सरल विधिः सत्यापन हानि शुरू होती है जब वृद्धि होती है, तब प्रशिक्षण बंद हो जाता है, इस समय मॉडल अभी तक अनुकूलित नहीं है। अभ्यास में, प्रत्येक दौर का पता लगाने का सत्यापन हानि, सर्वोत्तम मॉडल को सहेजें, और एक धैर्य (सहिष्णुता) को प्रशिक्षित करना जारी रखें।

### 何時使用什么方法(कब क्या लागू करने के लिए)

```mermaid
flowchart TD
    Gap{"训练与测试<br/>准确率差距？"} -->|"> 10%"| Heavy["强正则化"]
    Gap -->|"5-10%"| Medium["中等正则化"]
    Gap -->|"< 5%"| Light["轻度正则化"]

    Heavy --> D5["随机失活 p=0.3-0.5"]
    Heavy --> WD2["权重衰减 0.01-0.1"]
    Heavy --> Aug["强数据增强"]
    Heavy --> ES["早停"]

    Medium --> D3["随机失活 p=0.1-0.2"]
    Medium --> WD1["权重衰减 0.001-0.01"]
    Medium --> Norm["批归一化或层归一化"]

    Light --> D1["随机失活 p=0.05-0.1"]
    Light --> WD0["权重衰减 1e-4"]
```

```figure
l2-regularization
```

## 动手实现(यह निर्माण)

### 步骤 1:随机失活,训练与评估模式(चरण 1: ड्रॉपआउट (ट्रेन और ईवल मोड))

```python
import random
import math


class Dropout:
    def __init__(self, p=0.5):
        self.p = p
        self.training = True
        self.mask = None

    def forward(self, x):
        if not self.training:
            return list(x)
        self.mask = []
        output = []
        for val in x:
            if random.random() < self.p:
                self.mask.append(0)
                output.append(0.0)
            else:
                self.mask.append(1)
                output.append(val / (1 - self.p))
        return output

    def backward(self, grad_output):
        grads = []
        for g, m in zip(grad_output, self.mask):
            if m == 0:
                grads.append(0.0)
            else:
                grads.append(g / (1 - self.p))
        return grads
```

### 步骤 2:L2 权重衰减(चरण 2:L2 वजन घटाने)

```python
def l2_regularization(weights, lambda_reg):
    penalty = 0.0
    for w in weights:
        penalty += w * w
    return lambda_reg * 0.5 * penalty

def l2_gradient(weights, lambda_reg):
    return [lambda_reg * w for w in weights]
```

### 步骤 3:批归一化(चरण 3: बैच सामान्यीकरण)

```python
class BatchNorm:
    def __init__(self, num_features, momentum=0.1, eps=1e-5):
        self.gamma = [1.0] * num_features
        self.beta = [0.0] * num_features
        self.eps = eps
        self.momentum = momentum
        self.running_mean = [0.0] * num_features
        self.running_var = [1.0] * num_features
        self.training = True
        self.num_features = num_features

    def forward(self, batch):
        batch_size = len(batch)
        if self.training:
            mean = [0.0] * self.num_features
            for sample in batch:
                for j in range(self.num_features):
                    mean[j] += sample[j]
            mean = [m / batch_size for m in mean]

            var = [0.0] * self.num_features
            for sample in batch:
                for j in range(self.num_features):
                    var[j] += (sample[j] - mean[j]) ** 2
            var = [v / batch_size for v in var]

            for j in range(self.num_features):
                self.running_mean[j] = (1 - self.momentum) * self.running_mean[j] + self.momentum * mean[j]
                self.running_var[j] = (1 - self.momentum) * self.running_var[j] + self.momentum * var[j]
        else:
            mean = list(self.running_mean)
            var = list(self.running_var)

        self.x_hat = []
        output = []
        for sample in batch:
            normalized = []
            out_sample = []
            for j in range(self.num_features):
                x_h = (sample[j] - mean[j]) / math.sqrt(var[j] + self.eps)
                normalized.append(x_h)
                out_sample.append(self.gamma[j] * x_h + self.beta[j])
            self.x_hat.append(normalized)
            output.append(out_sample)
        return output
```

### 步骤 4: परत归一化(चरण 4: परत सामान्यीकरण)

```python
class LayerNorm:
    def __init__(self, num_features, eps=1e-5):
        self.gamma = [1.0] * num_features
        self.beta = [0.0] * num_features
        self.eps = eps
        self.num_features = num_features

    def forward(self, x):
        mean = sum(x) / len(x)
        var = sum((xi - mean) ** 2 for xi in x) / len(x)

        self.x_hat = []
        output = []
        for j in range(self.num_features):
            x_h = (x[j] - mean) / math.sqrt(var + self.eps)
            self.x_hat.append(x_h)
            output.append(self.gamma[j] * x_h + self.beta[j])
        return output
```

### 步骤 5:RMSNorm(चरण 5:RMSNorm)

```python
class RMSNorm:
    def __init__(self, num_features, eps=1e-6):
        self.gamma = [1.0] * num_features
        self.eps = eps
        self.num_features = num_features

    def forward(self, x):
        rms = math.sqrt(sum(xi * xi for xi in x) / len(x) + self.eps)
        output = []
        for j in range(self.num_features):
            output.append(self.gamma[j] * x[j] / rms)
        return output
```

### 步骤 6: कोई अनियमितता प्रशिक्षण के मुकाबले 步骤 6: नियमन के साथ और बिना प्रशिक्षण)

```python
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


class RegularizedNetwork:
    def __init__(self, hidden_size=16, lr=0.05, dropout_p=0.0, weight_decay=0.0):
        random.seed(0)
        self.hidden_size = hidden_size
        self.lr = lr
        self.dropout_p = dropout_p
        self.weight_decay = weight_decay
        self.dropout = Dropout(p=dropout_p) if dropout_p > 0 else None

        self.w1 = [[random.gauss(0, 0.5) for _ in range(2)] for _ in range(hidden_size)]
        self.b1 = [0.0] * hidden_size
        self.w2 = [random.gauss(0, 0.5) for _ in range(hidden_size)]
        self.b2 = 0.0

    def forward(self, x, training=True):
        self.x = x
        self.z1 = []
        self.h = []
        for i in range(self.hidden_size):
            z = self.w1[i][0] * x[0] + self.w1[i][1] * x[1] + self.b1[i]
            self.z1.append(z)
            self.h.append(max(0.0, z))

        if self.dropout and training:
            self.dropout.training = True
            self.h = self.dropout.forward(self.h)
        elif self.dropout:
            self.dropout.training = False
            self.h = self.dropout.forward(self.h)

        self.z2 = sum(self.w2[i] * self.h[i] for i in range(self.hidden_size)) + self.b2
        self.out = sigmoid(self.z2)
        return self.out

    def backward(self, target):
        eps = 1e-15
        p = max(eps, min(1 - eps, self.out))
        d_loss = -(target / p) + (1 - target) / (1 - p)
        d_sigmoid = self.out * (1 - self.out)
        d_out = d_loss * d_sigmoid

        for i in range(self.hidden_size):
            d_relu = 1.0 if self.z1[i] > 0 else 0.0
            d_h = d_out * self.w2[i] * d_relu
            self.w2[i] -= self.lr * (d_out * self.h[i] + self.weight_decay * self.w2[i])
            for j in range(2):
                self.w1[i][j] -= self.lr * (d_h * self.x[j] + self.weight_decay * self.w1[i][j])
            self.b1[i] -= self.lr * d_h
        self.b2 -= self.lr * d_out

    def evaluate(self, data):
        correct = 0
        total_loss = 0.0
        for x, y in data:
            pred = self.forward(x, training=False)
            eps = 1e-15
            p = max(eps, min(1 - eps, pred))
            total_loss += -(y * math.log(p) + (1 - y) * math.log(1 - p))
            if (pred >= 0.5) == (y >= 0.5):
                correct += 1
        return total_loss / len(data), correct / len(data) * 100

    def train_model(self, train_data, test_data, epochs=300):
        history = []
        for epoch in range(epochs):
            total_loss = 0.0
            correct = 0
            for x, y in train_data:
                pred = self.forward(x, training=True)
                self.backward(y)
                eps = 1e-15
                p = max(eps, min(1 - eps, pred))
                total_loss += -(y * math.log(p) + (1 - y) * math.log(1 - p))
                if (pred >= 0.5) == (y >= 0.5):
                    correct += 1
            train_loss = total_loss / len(train_data)
            train_acc = correct / len(train_data) * 100
            test_loss, test_acc = self.evaluate(test_data)
            history.append((train_loss, train_acc, test_loss, test_acc))
            if epoch % 75 == 0 or epoch == epochs - 1:
                gap = train_acc - test_acc
                print(f"    Epoch {epoch:3d}: train_acc={train_acc:.1f}%, test_acc={test_acc:.1f}%, gap={gap:.1f}%")
        return history
```

## 实际应用(इसे उपयोग करें)

PyTorch सभी एकीकरण और सहीकरण के लिए मॉड्यूल प्रदान करेगाः

```python
import torch
import torch.nn as nn

model = nn.Sequential(
    nn.Linear(784, 256),
    nn.BatchNorm1d(256),
    nn.ReLU(),
    nn.Dropout(0.3),
    nn.Linear(256, 128),
    nn.BatchNorm1d(128),
    nn.ReLU(),
    nn.Dropout(0.3),
    nn.Linear(128, 10),
)

model.train()
out_train = model(torch.randn(32, 784))

model.eval()
out_test = model(torch.randn(1, 784))
```

`model.train()`/`model.eval()`切换至关重要── यह चालू या बंद हो जाता है, और BatchNorm को बताता है कि बैच के साथ या फिर मोबाइल के साथ`model.eval()`यह गहन सीखने की सबसे आम गलतियों में से एक हैः随机失活仍有效,BatchNorm 仍使用小批量统计,测试准确率会随机波动──

ट्रांसफार्मर का मोड अलग-अलगः

```python
class TransformerBlock(nn.Module):
    def __init__(self, d_model=512, nhead=8, dropout=0.1):
        super().__init__()
        self.attention = nn.MultiheadAttention(d_model, nhead, dropout=dropout)
        self.norm1 = nn.LayerNorm(d_model)
        self.ff = nn.Sequential(
            nn.Linear(d_model, d_model * 4),
            nn.GELU(),
            nn.Linear(d_model * 4, d_model),
            nn.Dropout(dropout),
        )
        self.norm2 = nn.LayerNorm(d_model)
        self.dropout = nn.Dropout(dropout)

    def forward(self, x):
        attended, _ = self.attention(x, x, x)
        x = self.norm1(x + self.dropout(attended))
        x = self.norm2(x + self.ff(x))
        return x
```

प्रयोग LayerNorm और न कि BatchNorm,随机失活为p=0.1而非p=0.5── ये ट्रांसफार्मर की डिफ़ॉल्ट कॉन्फ़िगरेशन हैं──

## 交付成果(जहाज यह)

本课产出:
- `outputs/prompt-regularization-advisor.md`: निदान से अधिक तैयार और अनुशंसा

## 练习(अनुশীলन)

1. 二维数据实现空间随机失活 (स्पेसियल ड्रॉपआउट): एकल तंत्रिकाओं को नहीं, बल्कि संपूर्ण विशेषता पथ को त्याग देता है।

2. 5. कक्षा 05 के लेबल को समतल करना इस कक्षा के साथ समतल करना। प्रशिक्षण चार प्रकार के विन्यासः दोनों प्रकार के न होने की आवश्यकता है। केवल समतल करना। केवल लेबल को समतल करना। दोनों प्रकार के उपयोग करना। प्रत्येक विन्यास को मापने के लिए अंतिम प्रशिक्षण परीक्षण सटीकता दर अंतर, कौन सा संयोजन सबसे कम है?

3. गोलाकार डेटाबेस नेटवर्क के छिपे हुए स्तर और सक्रियण फ़ंक्शन के बीच बैचनॉर्म स्तर जोड़ें। बैचनॉर्म को 0.01 ̊0.05 ̊0.1 की सीखने की दर से बिना बैचनॉर्म के अभ्यास किया जाना चाहिए। सामान्य नेटवर्क के प्रसार की उच्च सीखने की दर के तहत बैचनॉर्म को अभी भी स्थिर प्रशिक्षण प्राप्त करना चाहिए।

4. 实现早停: प्रति轮追踪测试损失,保存最佳权重,连续20轮测试损失未改善就停止――让正则化网络最多运行1000轮,报告哪一轮测试准确率最好,以及节省了多少轮计算――

5. 4 स्तरीय नेटवर्क में तुलना करें LayerNorm और RMSNorm, उसी वजन के साथ प्रारंभ करें। 200 राउंड की तुलना करें, अंतिम सटीकता दर की तुलना करें, प्रशिक्षण की गति की तुलना करें।

## 关键术语(की शर्तें)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 过拟合（Overfitting） | “模型记住了数据” | 训练表现明显高于测试表现，表明学到了噪声而非信号 |
| 正则化（Regularization） | “防止过拟合” | 通过限制模型复杂度改善泛化的技术，包括随机失活、权重衰减、归一化和增强 |
| 随机失活（Dropout） | “随机删除神经元” | 训练时以概率 $p$ 随机将神经元置零，迫使网络学习冗余表示，等价于训练集成模型 |
| 权重衰减（Weight Decay） | “L2 惩罚” | 每步减去 $\lambda w$，使所有权重向零收缩，通过权重幅度惩罚复杂度 |
| 批归一化（Batch Normalization） | “按批次归一化” | 沿批量维度归一化层输出，训练用批次统计，推理用移动平均 |
| 层归一化（Layer Normalization） | “按样本归一化” | 在每个样本内沿特征归一化，不依赖批量，用于批量大小可变的 Transformer |
| 均方根归一化（RMSNorm） | “不算均值的 LayerNorm” | 移除 LayerNorm 的减均值步骤，准确率相同且速度提升 10% |
| 早停（Early Stopping） | “过拟合前停止” | 验证损失停止改善时终止训练，是最简单的正则化方法，常与其他方法并用 |
| 数据增强（Data Augmentation） | “少量数据变更多” | 变换训练输入（翻转、裁剪、噪声），增加有效数据集大小并迫使模型学习不变性 |
| 泛化差距（Generalization Gap） | “训练测试分割” | 训练与测试表现之间的差异，正则化旨在最小化这一差距 |

## 延伸阅读( आगे पढ़ना)

- श्रीवास्तव 等,随机失活:防止神经网络过拟合的简单方法(ड्रोपआउट: न्यूरल नेटवर्क को ओवरफिटिंग से रोकने का एक सरल तरीका)(2014):ड्रोपआउट 原始论文,包含集成解释和大量实验
- Ioffe और Szegedy, 批归一化:通过减少内部协变量偏移加速深层网络训练(बैच सामान्यीकरण: आंतरिक कोवरिएट शिफ्ट को कम करके गहरी नेटवर्क प्रशिक्षण को गति देना) (2015): बैचनॉर्म और उसके प्रशिक्षण प्रक्रिया का प्रस्तावित किया गया, 
- Zhang 与 Sennrich,均方根层归一化(रूट मीड स्क्वायर लेयर नॉर्मलाइजेशन)(2019): दिखा RMSNorm 以更少计算匹配 LayerNorm 准确率,已被LLaMA 和 Mistral 采用
- Zhang等, गहराई से सीखने को फिर से सोचने की आवश्यकता है
