# 权重初始化与训练稳定性 (वजन आरंभिकरण और प्रशिक्षण स्थिरता)

> प्रारंभिक त्रुटि, प्रशिक्षण बिल्कुल नहीं शुरू हो सकता।

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 第 03.04 课（激活函数，Activation Functions），第 03.07 课（正则化，Regularization）
**Time:** ~90 分钟

## 学习目标 (शिक्षा उद्देश्य)

- 实现零初始化、随机初始化、Xavier/Glorot 和 Kaiming/He初始化策略, 50 स्तरीय नेटवर्क सक्रियण मूल्य की मात्रा पर उनके प्रभाव का मापन
- 推导 Xavier 初始化为何使用 Var(w) = 2/(fan_in + fan_out),Kaiming 为何使用 Var(w) = 2/fan_in
- 演示零初始化对称性问题, व्याख्या क्यों केवल आकस्मिक माप ही पर्याप्त नहीं है
- 将初始化策略与激活函数正确配对: सिग्मोइड/टाँझ से Xavier,ReLU/GELU से Kaiming

## 问题(प्रश्न)

प्रत्येक तंत्रिका एक ही कार्य को गणना करता है, एक ही डिग्री प्राप्त करता है, एक ही अद्यतन करता है। प्रशिक्षण के 10,000 राउंड के बाद, 512 तंत्रिकाओं की छिपी हुई परत अभी भी एक ही तंत्रिका के 512 प्रतियां हैं।

प्रारंभिककरण बहुत बड़ा, सक्रिय मूल्य नेटवर्क में विस्फोट होगा। 10 वें स्तर तक, संख्यात्मक मूल्य 1e15 तक पहुंच जाएगा; 20 वें स्तर तक, प्रवाह के लिए अनंत होगा।

मानक-अधिकांश वितरण के साथ-साथ प्रारम्भिकता से, तीन-स्तरीय नेटवर्क ऊर्जा कार्य, 50-स्तरीय तक, संकेत तब-तक  collapse to zero या explode to infinity, निर्भर करता है कि समय के पैमाने को छोटा या छोटा बड़ा किया जाए।

权重初始化 (权重初始化) गहन शिक्षा में सबसे कम मूल्यांकन किया जाने वाला निर्णय है।

## 概念(कन्सेप्ट)

### 对称性问题 (सिमेट्रिया समस्या)

उसी स्तर के प्रत्येक तंत्रिका संरचना समान हैः输入乘权重、加偏置、应用激活函数── यदि सभी अधिकार重初值相同 (零是极端情况), प्रत्येक तंत्रिका आउटपुट समान है, विपरीत प्रसार प्राप्त समान डिग्री, अद्यतन चरण में भी समान संख्यात्मक मूल्य में परिवर्तन।

आप फंसे हुए हैं। नेटवर्क में सैकड़ों पैरामीटर हैं, लेकिन सभी एक साथ चल रहे हैं। इसे समकक्षता कहा जाता है।

लेकिन, समय के साथ-साथ पर्याप्त नहीं है।

### 方差的跨层传播(परतों के माध्यम से विविधता प्रसार)

考虑一个有风扇_in 个输入的单层:

```math
z = w_1 x_1 + w_2 x_2 + \cdots + w_n x_n
```

यदि प्रत्येक अधिकार भार $w_i$取自方差为 $\mathrm{Var}(w)$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $x_i$            $\mathrm{Var}(x)$,则输出差为:

```math
\mathrm{Var}(z) = \text{fan}_{\text{in}} \cdot \mathrm{Var}(w) \cdot \mathrm{Var}(x)
```

$\mathrm{Var}(w) = 1$且 $\text{fan}_{\text{in}} = 512$, आउटपुट अंतर के लिए इनपुट अंतर के 512x── पार 10 परतेंः$512^{10} = 1.2 \times 10^{27}$, संकेत विस्फोट हो गया है.

$\mathrm{Var}(w) = 0.001$, आउटपुट अंतर प्रत्येक परत मूल के लिए छोटा $0.001 \cdot 512 = 0.512$                                                                                                                                                                                                                                                              $0.512^{10} = 0.00013$, संकेत गायब हो गया है.

 लक्ष्य है चयन $\mathrm{Var}(w)$,使 $\mathrm{Var}(z) = \mathrm{Var}(x)$,सग्नल आयाम को स्थिर बनाए रखें।

### ज़ावियर/ग्लोरोट 初始化(ज़ावियर/ग्लोरोट आरंभिकरण)

ग्लॉरोट व बेन्गियो (Glorot 和 Bengio) (२०१०)  सिग्मोइड व तान 激活推导了解法──

```math
\mathrm{Var}(w) = \frac{2}{\text{fan}_{\text{in}} + \text{fan}_{\text{out}}}
```

实践中,权重采样自:

```math
w \sim \text{Uniform}(-\text{limit}, \text{limit}) \quad \text{where } \text{limit} = \sqrt{\frac{6}{\text{fan}_{\text{in}} + \text{fan}_{\text{out}}}}
```

याः

```math
w \sim \text{Normal}\left(0, \sqrt{\frac{2}{\text{fan}_{\text{in}} + \text{fan}_{\text{out}}}}\right)
```

यह इसलिए प्रभावी है, क्योंकि सही प्रारंभिककरण का सक्रियण मूल्य शून्य के निकट स्थित है, जबकि सिग्मोइड और तन्हा यहाँ निकटता है।

### काइमिंग / वह 初始化(काइमिंग / वह आरंभिकरण)

ReLU आधा आउटपुट छोड़ देगा, सभी नकारात्मक मान शून्य हो जाएंगे। औसत आधा इनपुट शून्य हो जाएगा, प्रभावी फैन_इन क्योंकि आधा कम हो जाएगा।

उन्होंने 等人(2015)调整了公式:

```math
\mathrm{Var}(w) = \frac{2}{\text{fan}_{\text{in}}}
```

权重采样自:

```math
w \sim \text{Normal}\left(0, \sqrt{\frac{2}{\text{fan}_{\text{in}}}}\right)
```

संख्या 2  रिलीज़ किया गया है ReLU आधा सक्रियण शून्य प्रभाव होगा  बिना इसके, संकेत प्रत्येक परत घटकर लगभग 0.5x  के माध्यम से 50 परतोंः$0.5^{50} = 8.8 \times 10^{-16}$काइमिंग प्रारंभिककरण इस स्थिति को रोक सकता है

### ट्रांसफार्मर 初始化(ट्रांसफार्मर प्रारंभ)

जीपीटी-2 ने एक और मोड पेश किया है।

```math
x = x + \text{sublayer}(x)
```

हर बार जोड़ा जाता है, वह बढ़ता है।$N$个残差层使方差按 $N$अनुपात वृद्धि  जीपीटी-2 में शेष वर्ग का भार गुणा किया जाएगा $1/\sqrt{2N}$, उनमें से $N$संचयी संकेत आयाम स्थिर रखने के लिए स्तर संख्या।

लमा 3 ((405B 参数,126 层) का उपयोग इसी तरह के कार्यक्रमों में किया गया है।

```mermaid
flowchart TD
    subgraph "零初始化（Zero Init）"
        Z1["第 1 层<br/>所有权重 = 0"] --> Z2["第 2 层<br/>所有神经元相同"]
        Z2 --> Z3["第 3 层<br/>仍然相同"]
        Z3 --> ZR["结果：无论宽度如何<br/>只有 1 个有效神经元"]
    end

    subgraph "Xavier 初始化（Xavier Init）"
        X1["第 1 层<br/>Var = 2/(fan_in+fan_out)"] --> X2["第 2 层<br/>信号稳定"]
        X2 --> X3["第 50 层<br/>信号稳定"]
        X3 --> XR["结果：Sigmoid/tanh<br/>可以训练"]
    end

    subgraph "Kaiming 初始化（Kaiming Init）"
        K1["第 1 层<br/>Var = 2/fan_in"] --> K2["第 2 层<br/>信号稳定"]
        K2 --> K3["第 50 层<br/>信号稳定"]
        K3 --> KR["结果：ReLU/GELU<br/>可以训练"]
    end
```

### 50 层网络中的激活值幅度(50 परतों के माध्यम से सक्रियण परिमाण)

```mermaid
graph LR
    subgraph "平均激活值幅度"
        direction LR
        L1["第 1 层"] --> L10["第 10 层"] --> L25["第 25 层"] --> L50["第 50 层"]
    end

    subgraph "结果"
        R1["随机 N(0,1)：到第 5 层爆炸"]
        R2["随机 N(0,0.01)：到第 10 层消失"]
        R3["Xavier + Sigmoid：第 50 层约为 1.0"]
        R4["Kaiming + ReLU：第 50 层约为 1.0"]
    end
```

### 选择正确的初始化(सही शुरुआत चुनना)

```mermaid
flowchart TD
    Start["使用什么激活函数？"] --> Act{"激活类型？"}

    Act -->|"S 形函数（Sigmoid）/ 双曲正切（Tanh）"| Xavier["Xavier/Glorot<br/>Var = 2/(fan_in + fan_out)"]
    Act -->|"修正线性单元（ReLU）/ 泄漏 ReLU"| Kaiming["Kaiming/He<br/>Var = 2/fan_in"]
    Act -->|"高斯误差线性单元（GELU）/ Swish"| Kaiming2["Kaiming/He<br/>（与 ReLU 相同）"]
    Act -->|"Transformer 残差"| GPT["乘以 1/sqrt(2N)<br/>N = 层数"]

    Xavier --> Check["验证：所有层的激活值幅度<br/>始终保持在<br/>0.5 到 2.0 之间"]
    Kaiming --> Check
    Kaiming2 --> Check
    GPT --> Check
```

```figure
weight-init-variance
```

## 动手实现(यह निर्माण)

### 步骤 1:初始化策略(चरण 1: प्रारंभ रणनीति)

चार प्रकार के भार भारोत्तोलन प्रारम्भिककरण विधिएँ प्रत्येक प्रकार एक श्रेणी की श्रेणी में लौटना, अर्थात् पंक्ति में पंक्ति, पंक्ति में पंक्ति, पंक्ति में पंक्ति से बाहर आना।

```python
import math
import random


def zero_init(fan_in, fan_out):
    return [[0.0 for _ in range(fan_in)] for _ in range(fan_out)]


def random_init(fan_in, fan_out, scale=1.0):
    return [[random.gauss(0, scale) for _ in range(fan_in)] for _ in range(fan_out)]


def xavier_init(fan_in, fan_out):
    std = math.sqrt(2.0 / (fan_in + fan_out))
    return [[random.gauss(0, std) for _ in range(fan_in)] for _ in range(fan_out)]


def kaiming_init(fan_in, fan_out):
    std = math.sqrt(2.0 / fan_in)
    return [[random.gauss(0, std) for _ in range(fan_in)] for _ in range(fan_out)]
```

### 步骤 2:激活函数(चरण 2: सक्रियण कार्य)

需要Sigmoid、tanh 和 ReLU,来测试每种初始化与应激活函数的组合──

```python
def sigmoid(x):
    x = max(-500, min(500, x))
    return 1.0 / (1.0 + math.exp(-x))


def tanh_act(x):
    return math.tanh(x)


def relu(x):
    return max(0.0, x)
```

### 步骤 3:前向通过50 层(चरण 3: आगे 50 परतों के माध्यम से पारित)

गहरे स्तर के नेटवर्क में डेटा को स्थानांतरित करना, प्रत्येक स्तर के औसत सक्रियण मूल्य की चौड़ाई को मापना।

```python
def forward_deep(init_fn, activation_fn, n_layers=50, width=64, n_samples=100):
    random.seed(42)
    layer_magnitudes = []

    inputs = [[random.gauss(0, 1) for _ in range(width)] for _ in range(n_samples)]

    for layer_idx in range(n_layers):
        weights = init_fn(width, width)
        biases = [0.0] * width

        new_inputs = []
        for sample in inputs:
            output = []
            for neuron_idx in range(width):
                z = sum(weights[neuron_idx][j] * sample[j] for j in range(width)) + biases[neuron_idx]
                output.append(activation_fn(z))
            new_inputs.append(output)
        inputs = new_inputs

        magnitudes = []
        for sample in inputs:
            magnitudes.append(sum(abs(v) for v in sample) / width)
        mean_mag = sum(magnitudes) / len(magnitudes)
        layer_magnitudes.append(mean_mag)

    return layer_magnitudes
```

### 步骤 4:实验(चरण 4: प्रयोग)

运行全部组合:零初始化、随机 N(0,1)、随机 N(0,0.01)、Xavier 配 सिग्मोइड、Xavier 配 तनh、Kaiming 配 ReLU──打印关键层的幅度──

```python
def run_experiment():
    configs = [
        ("Zero init + Sigmoid", lambda fi, fo: zero_init(fi, fo), sigmoid),
        ("Random N(0,1) + ReLU", lambda fi, fo: random_init(fi, fo, 1.0), relu),
        ("Random N(0,0.01) + ReLU", lambda fi, fo: random_init(fi, fo, 0.01), relu),
        ("Xavier + Sigmoid", xavier_init, sigmoid),
        ("Xavier + Tanh", xavier_init, tanh_act),
        ("Kaiming + ReLU", kaiming_init, relu),
    ]

    print(f"{'Strategy':<30} {'L1':>10} {'L5':>10} {'L10':>10} {'L25':>10} {'L50':>10}")
    print("-" * 80)

    for name, init_fn, act_fn in configs:
        mags = forward_deep(init_fn, act_fn)
        row = f"{name:<30}"
        for idx in [0, 4, 9, 24, 49]:
            val = mags[idx]
            if val > 1e6:
                row += f" {'EXPLODED':>10}"
            elif val < 1e-6:
                row += f" {'VANISHED':>10}"
            else:
                row += f" {val:>10.4f}"
        print(row)
```

### 步骤 5:对称性演示(चरण 5: सममितता प्रदर्शन)

⇒ दिखाएँ कि शून्य प्रारम्भिकता पूर्ण रूप से एक ही तंत्रिका उत्पन्न कैसे होती है

```python
def symmetry_demo():
    random.seed(42)
    weights = zero_init(2, 4)
    biases = [0.0] * 4

    inputs = [0.5, -0.3]
    outputs = []
    for neuron_idx in range(4):
        z = sum(weights[neuron_idx][j] * inputs[j] for j in range(2)) + biases[neuron_idx]
        outputs.append(sigmoid(z))

    print("\nSymmetry Demo (4 neurons, zero init):")
    for i, out in enumerate(outputs):
        print(f"  Neuron {i}: output = {out:.6f}")
    all_same = all(abs(outputs[i] - outputs[0]) < 1e-10 for i in range(len(outputs)))
    print(f"  All identical: {all_same}")
    print(f"  Effective parameters: 1 (not {len(weights) * len(weights[0])})")
```

### 步骤 6: चरण दर चरण की वृद्धि रिपोर्ट (स्टेप 6)

印可视化条形图, प्रदर्शित सक्रियण मूल्य 50 लेयर समय के दायरे से अधिक

```python
def magnitude_report(name, magnitudes):
    print(f"\n{name}:")
    for i, mag in enumerate(magnitudes):
        if i % 5 == 0 or i == len(magnitudes) - 1:
            if mag > 1e6:
                bar = "X" * 50 + " EXPLODED"
            elif mag < 1e-6:
                bar = "." + " VANISHED"
            else:
                bar_len = min(50, max(1, int(mag * 10)))
                bar = "#" * bar_len
            print(f"  Layer {i+1:3d}: {bar} ({mag:.6f})")
```

## 实际应用(इसे उपयोग करें)

PyTorch 提供以下内置函数:

```python
import torch
import torch.nn as nn

layer = nn.Linear(512, 256)

nn.init.xavier_uniform_(layer.weight)
nn.init.xavier_normal_(layer.weight)

nn.init.kaiming_uniform_(layer.weight, nonlinearity='relu')
nn.init.kaiming_normal_(layer.weight, nonlinearity='relu')

nn.init.zeros_(layer.bias)
```

调用 `nn.Linear(512, 256)`时,PyTorch 默认使用Kaiming 均初始化──因此大多数简单网络能直接工作,PyTorch 已替你做出正确选择──但构建自定义架构或深度超过20层时,你需要理解具体过程,并可能覆盖默认值──

对于 ट्रांसफार्मर,HuggingFace 模型通常在 `_init_weights`方法中处理初始化──GPT-2 के कार्यान्वयन में शेष अंतर का अनुमान गुणा किया जाएगा $1/\sqrt{N}$ यदि हम शून्य से ट्रांसफार्मर का निर्माण करते हैं, तो हमें स्वयं इस कदम को जोड़ने की आवश्यकता है

## 交付成果(जहाज यह)

本课产出:
- `outputs/prompt-init-strategy.md`: निदान अधिकार पुनः आरंभिकरण समस्या并推正确策略的提示词

## 练习(अनुশীলन)

1. 添加 LeCun 初始化($\mathrm{Var} = 1/\text{fan}_{\text{in}}$,为SELU 激活设计) ――用LeCun初始化 + tanh 运行 50 层实验,与Xavier + tanh比较──

2.  GPT-2 को प्राप्त करना  शेष अंतर संकुचित करना: प्रत्येक स्तर पर$1/\sqrt{2N}$, पुनः शामिल शेष प्रवाह――分别运行有无缩放的50层网络,测量残差幅度增速――

3.  सृजन प्रारंभिक स्वास्थ्य जांच फ़ंक्शन, प्राप्त नेटवर्क के विभिन्न स्तरों के आयामों और सक्रिय प्रकार, सही प्रारंभ करने का सुझाव, और वर्तमान प्रारंभ में समस्याएं उत्पन्न होने पर चेतावनी जारी करना

4. अलग से$\text{fan} _{\text{in}} = 16$和 $\text{fan} _{\text{in}} = 1024$运行实验──Xavier 和 Kaiming 会适应风扇_in,随机初始化不会──展示层变大后,有效与失效之间的差距如何扩大──

5. 实现正交初始化(ओर्तोघonal Initialization): उत्पन्न随机矩阵,计算奇异值分解(SVD), उपयोग正交矩阵 U──在 50 层 ReLU 网络上与 Kaiming 比较──

## 关键术语(की शर्तें)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 权重初始化（Weight Initialization） | “随机设置起始权重” | 选择初始权重值的策略，决定网络能否训练 |
| 对称性破缺（Symmetry Breaking） | “让神经元不同” | 通过随机初始化确保神经元学习不同特征，而非计算相同函数 |
| 扇入（Fan-in） | “神经元的输入数量” | 传入连接数，决定输入方差如何在加权和中累积 |
| 扇出（Fan-out） | “神经元的输出数量” | 传出连接数，与反向传播中保持梯度方差有关 |
| Xavier/Glorot 初始化（Xavier/Glorot Init） | “Sigmoid 的初始化” | $\mathrm{Var}(w) = 2/(\text{fan} _{\text{in}} + \text{fan} _{\text{out}})$，旨在使方差经过 Sigmoid 和 tanh 后保持不变 |
| Kaiming/He 初始化（Kaiming/He Init） | “ReLU 的初始化” | $\mathrm{Var}(w) = 2/\text{fan}_{\text{in}}$，考虑 ReLU 将一半激活置零的影响 |
| 方差传播（Variance Propagation） | “信号逐层如何增大或缩小” | 根据权重尺度分析激活方差如何逐层变化的数学方法 |
| 残差缩放（Residual Scaling） | “GPT-2 的初始化技巧” | 将残差连接权重乘以 $1/\sqrt{2N}$，防止方差经过 $N$ 个 Transformer 层时增长 |
| 死亡网络（Dead Network） | “完全训练不动” | 初始化不当导致全部梯度为零或全部激活饱和的网络 |
| 激活爆炸（Exploding Activations） | “数值趋向无穷大” | 权重方差过高，使激活值幅度逐层指数级增长 |

## 延伸阅读( आगे पढ़ना)

- ग्लॉरोट और बेन्गियो, समझना गहराई से पूर्व तंत्रिका नेटवर्क का प्रशिक्षण कठिनाई
- उन्होंने 等, गहराई में अध्ययन整流器(डिफिंग गहरे में सुधारक)(2015):为 ReLU 网络提出 Kaiming 初始化
- Radford 等,语言模型是无监督多任务学习者(भाषा मॉडल अनियंत्रित बहुक्रिया सीखने वाले हैं)(2019):包含残差缩放初始化的 GPT-2 论文
- मिश्किन और मतास,你只需要一个好的初始化(All You Need is a Good Init)(2016):逐层单位方差初始化,以经验方法替代解析公式
