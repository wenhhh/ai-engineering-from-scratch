# 激活函数(सक्रियता कार्य)

>  कोई अ-लाइनर नहीं, एक सौ परत नेटवर्क भी एक बार जटिल पैकेज के रक्शंस गुणा है सक्रिय फ़ंक्शन तंत्रिका नेटवर्क को वक्र सोचने में सक्षम बनाने के लिए है

**Type:** Build
**Languages:** Python
**Prerequisites:** 第 03.03 课（反向传播，Backpropagation）
**Time:** ~75 分钟

## 学习目标 (शिक्षा उद्देश्य)

- शून्य से सिग्मोइड, टैन, रिलू, लीक रिलू, गेलू, स्विस, सॉफ्टमैक्स और उसके निर्देशांक को प्राप्त करें
- 测量采用不同激活函数 के 10 लेयर से ऊपर नेटवर्क में सक्रियण मूल्य आयाम,诊断梯度消失 (अदृश्य होने वाला ग्रेडिएंट) समस्या
- 检测 ReLU 网络中的死亡神经元(मृत न्यूरॉन), समझाएं GELU क्यों इस विफलता मोड से बच सकता है
- √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √

## 问题(प्रश्न)

堆叠两个线性变换:$y = W_2(W_1 x + b_1) + b_2$                                                                                                                                                                                                                                                              $y = W_2 W_1 x + W_2 b_1 + b_2$, यानि $y = Ax + c$, एक रैखिक परिवर्तन है। चाहे कितने रैखिक परतें ढेर हों, परिणाम एक रक्कम गुणा करने में विघटित हो जाते हैं।

यह केवल सैद्धांतिक रुचियों का नहीं है। इसका अर्थ है कि गहरी रैखिक नेटवर्क वास्तव में XOR को नहीं सीख सकता है।

 सक्रियण फ़ंक्शन ने 线性关系 तोड़ दी है── यह अपाहिरी फ़ंक्शन के माध्यम से विभिन्न स्तरों के आउटपुट में परिवर्तन करता है, जिससे नेटवर्क 曲决策 सीमाएँ 逼近任意 फ़ंक्शन, वास्तव में अध्ययन करने में सक्षम हो जाता है── लेकिन चयनित त्रुटि सक्रियण फ़ंक्शन से 梯度 गायब हो जाता है 零( गहरे स्तर के नेटवर्क में सिग्मोइड)  विस्फोट 无穷大(初始化不当的无界 सक्रिय), या तंत्रिकाओं की स्थायी मृत्यु हो जाती है 带大负偏置的 ReLU)  सक्रियण फ़ंक्शन का चयन सीधे वेब पर निर्णय लेता है कि क्या सीखने में सक्षम नहीं है──

## 概念(कन्सेप्ट)

### क्यों आवश्यक है (अ-लाइनर)

矩阵乘法具有可组合性──向量先乘矩阵 $A$पुनः गुणा矩阵 $B$, बराबर मूल्य में गुणा $AB$ इसका अर्थ है कि दस रैखिक परतों का ढेर करना, जो गणित में एक बड़े रक्कम वाले रैखिक परत के बराबर है इन सभी मापदंडों और गहराई से संबंधित हैं इस कड़ी को तोड़ने के लिए किसी प्रकार के ऑपरेशन की आवश्यकता होती है, सक्रिय फ़ंक्शन इसके लिए जिम्मेदार है

证明如下──线性层计算 $f(x) = Wx + b$                                                                                                                                                                                                                                                              

```math
\begin{aligned}
\text{Layer 1:} \quad h &= W_1 x + b_1 \\
\text{Layer 2:} \quad y &= W_2 h + b_2
\end{aligned}
```

代入:

```math
\begin{aligned}
y &= W_2 (W_1 x + b_1) + b_2 \\
y &= (W_2 W_1) x + (W_2 b_1 + b_2) \\
y &= A x + c
\end{aligned}
```

 अभी भी केवल एक स्तर                                                                                                                                                                                                                                                            $g()$:

```math
\begin{aligned}
h &= g(W_1 x + b_1) \\
y &= W_2 h + b_2
\end{aligned}
```

अब मैं नहीं रह सकता।$W_2 g(W_1 x + b_1) + b_2$                                                                                                                                                                                                                                                              

### S 形函数(सिग्मोइड)

神经网络 में सबसे पहले इस्तेमाल किया जाने वाला सक्रियण फ़ंक्शन

```math
\text{sigmoid}(x) = \frac{1}{1 + e^{-x}}
```

输出范围:(0, 1)──平滑、可微, किसी भी वास्तविक संख्या को समान संभावना के मान के रूप में मैगज़ेट किया जाएगा──

导数:

```math
\text{sigmoid}'(x) = \text{sigmoid}(x) \cdot (1 - \text{sigmoid}(x))
```

$x = 0$时达到最大值 0.25──反向传播中梯度会逐层相乘──十层 सिग्मोइड का अर्थ है梯度连续十次最大的0.25 के संख्याः

```math
0.25^{10} = 0.000000953674
```

结果不到原始信号的百万分之一――这是梯度消失问题――早期层梯度变得太小,权重几乎不再更新――网络看似在学习中,后层的损失在下降,但最初几层已经结了――深层Sigmoid 网络根本训练不动――

 एक और समस्या सिग्मोइड 输出始终正为0到 1), जिसका अर्थ है कि विभिन्न भारों की तरंगें हमेशा समान हैं, जिससे तरंगों की गिरावट के दौरान 形轨迹 से बाहर निकलते हैं

### 双曲正切(तान)

以零为中心的 सिग्मोइड 版本──

```math
\tanh(x) = \frac{e^x - e^{-x}}{e^x + e^{-x}}
```

输出范围:(-1, 1)──以零为中心, इस प्रकार 形轨迹问题被消除了──

导数:

```math
\tanh'(x) = 1 - \tanh(x)^2
```

अधिकतम संख्या में$x = 0$时为1.0,是西格莫ид的四倍――但梯度消失问题仍然存在:正负输入绝对值较大时,导数趋近零――十层仍将压缩梯度,只是程度较轻――

### ReLU:突破(ReLU: सफलता)

修正线性单元(Rectified Linear Unit,ReLU) ・Nair 和 Hinton 于2010年将它推广到深度学习中(函数本身可追溯到福岛 1969年的工作),它改变了一切──

```math
\text{relu}(x) = \max(0, x)
```

输出范围:$[0, \infty)$导数 बेहद सरल:

```math
\text{relu}'(x) = \begin{cases} 1 & \text{if } x > 0 \\ 0 & \text{if } x \le 0 \end{cases}
```

 सही प्रविष्टि के लिए,  घटित नहीं होता  घटित होता है  घटित होता है  प्रत्यक्षतः  पश्चात संचरण होता है  गहरे स्तर के नेटवर्क इस प्रकार प्रशिक्षित होते हैं 

लेकिन एक विफलता मॉडल हैः मृत्यु तंत्रिकाएँ── यदि किसी तंत्रिका का अतिरिक्त भार प्रवेश हमेशा नकारात्मक होता है (यदि यह अधिक नकारात्मक विकृति या अपर्याप्त भार प्रारंभ से उत्पन्न होता है), तो आउटपुट हमेशा शून्य होता है, तरंग हमेशा शून्य होता है, और कभी भी अद्यतन नहीं होता है── यह स्थायी रूप से मर जाता है।

### 泄漏修正线性单元(लकी रिलू)

 मृत्यु तंत्रिका को हल करने के लिए सबसे सरल तरीका 

```math
\text{leaky\_relu}(x) = \begin{cases} x & \text{if } x > 0 \\ \alpha x & \text{if } x \le 0 \end{cases}
```

उनमें से $\alpha$यह एक छोटा सा सामान्य संख्या है, आमतौर पर 0.01। नकारात्मक आधे अक्ष में एक छोटा सा झुकाव होता है, न कि शून्य, इसलिए मृत्यु तंत्रिका अभी भी डिग्री संकेत प्राप्त कर सकती है और फिर से ठीक हो सकती है।

### GELU:现代默认选择(GELU: आधुनिक डिफ़ॉल्ट)

高斯差差线性单元,Gaussian Error Linear Unit,GELU), हेन्ड्रिक्स और गिम्पेल द्वारा 2016 में प्रस्तावित, BERT、GPT 和大多数现代 ट्रांसफार्मर का默认 सक्रिय फ़ंक्शन है。

```math
\text{gelu}(x) = x \cdot \Phi(x)
```

उनमें से $\Phi(x)$️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️

```math
\text{gelu}(x) \approx 0.5 \cdot x \cdot \left(1 + \tanh\left(\sqrt{2/\pi} \cdot (x + 0.044715 \cdot x^3)\right)\right)
```

GELU 处平滑,允许小负值(ReLU 则将负值硬截断为零),还有概率解释: प्रत्येक प्रविष्टि के अनुसार高斯分布下正的可能性为其加权──这种平滑门控 (Gating) ट्रांसफॉर्मर 架构 में ReLU से बेहतर है, क्योंकि梯度流更好,而且完全避免了死亡神经元问题──

### स्विस / सिग्मोइड 线性单元(स्विस / सिलु)

रामाचंद्रन 等人 ने 2017 में स्वचालन खोज के माध्यम से पाया गया स्वचालन सक्रियण फ़ंक्शन।

```math
\text{swish}(x) = x \cdot \text{sigmoid}(x)
```

स्विस का आधिकारिक बयान है$x \cdot \text{sigmoid}(x)$Google आटो सर्च के माध्यम से सक्रिय फ़ंक्शन स्पेस इसे खोजें, यानि तंत्रिका नेटवर्क डिजाइन तंत्रिका नेटवर्क के घटक

GELU के समान, यह सरल है, और इसे एक ही मोड में नहीं रखा गया है।

### सॉफ्टमैक्स:输出激活(Softmax: आउटपुट सक्रियण)

Softmax का उपयोग छिपे हुए स्तरों में नहीं किया जाता है।

```math
\text{softmax}(x_i) = \frac{e^{x_i}}{\sum_j e^{x_j}}
```

प्रत्येक आउटपुट 0 और 1 के बीच होता है, सभी आउटपुट और 1 के बीच होता है, इसलिए यह अधिकांश प्रकार के मानक अंतिम सक्रियण फ़ंक्शन है। सबसे बड़ा लॉजिट उच्चतम संभावना प्राप्त करता है, लेकिन argmax, सॉफ्टमैक्स के विपरीत, मामूली है, और अपेक्षाकृत विश्वसनीय जानकारी को बनाए रखता है।

### 形形对比 (आकारों की तुलना)

```mermaid
graph LR
    subgraph "激活函数（Activation Functions）"
        S["Sigmoid<br/>范围：(0,1)<br/>两端饱和"]
        T["Tanh<br/>范围：(-1,1)<br/>以零为中心"]
        R["ReLU<br/>范围：[0,inf)<br/>神经元死亡"]
        G["GELU<br/>范围：~(-0.17,inf)<br/>平滑门控"]
    end
    S -->|"梯度消失"| Problem["深层网络<br/>无法训练"]
    T -->|"程度较轻但<br/>仍会消失"| Problem
    R -->|"x > 0 时<br/>梯度 = 1"| Solution["深层网络<br/>训练快速"]
    G -->|"处处平滑的<br/>梯度"| Solution
```

### 梯度流对比 (ग्रेडिएंट प्रवाह तुलना)

```mermaid
graph TD
    Input["输入信号"] --> L1["第 1 层"]
    L1 --> L5["第 5 层"]
    L5 --> L10["第 10 层"]
    L10 --> Output["输出"]

    subgraph "第 1 层的梯度"
        SigGrad["Sigmoid: ~0.000001"]
        TanhGrad["Tanh: ~0.001"]
        ReluGrad["ReLU: ~1.0"]
        GeluGrad["GELU: ~0.8"]
    end
```

### 何時选择哪种激活 (कौन सक्रियण कब)

```mermaid
flowchart TD
    Start["你在构建什么？"] --> Hidden{"隐藏层<br/>还是输出层？"}

    Hidden -->|"隐藏层"| Arch{"架构？"}
    Hidden -->|"输出层"| Task{"任务类型？"}

    Arch -->|"Transformer / 自然语言处理（NLP）"| GELU["使用 GELU"]
    Arch -->|"卷积神经网络（CNN）/ 视觉"| ReLU["使用 ReLU 或 Swish"]
    Arch -->|"循环神经网络（RNN）/ 长短期记忆（LSTM）"| Tanh["使用 Tanh"]
    Arch -->|"简单多层感知机（MLP）"| ReLU2["使用 ReLU"]

    Task -->|"二元分类"| Sigmoid["使用 Sigmoid"]
    Task -->|"多分类"| Softmax["使用 Softmax"]
    Task -->|"回归"| Linear["使用线性输出（无激活）"]
```

```figure
softmax-temperature
```

## 动手实现(यह निर्माण)

### 步骤 1: सभी सक्रिय फ़ंक्शन और उसके导数 को प्राप्त करें

प्रत्येक फ़ंक्शन एक फ़ॉव पॉइंट नंबर प्राप्त करता है और एक फ़ॉव पॉइंट नंबर पर लौटता है।

```python
import math

def sigmoid(x):
    x = max(-500, min(500, x))
    return 1.0 / (1.0 + math.exp(-x))

def sigmoid_derivative(x):
    s = sigmoid(x)
    return s * (1 - s)

def tanh_act(x):
    return math.tanh(x)

def tanh_derivative(x):
    t = math.tanh(x)
    return 1 - t * t

def relu(x):
    return max(0.0, x)

def relu_derivative(x):
    return 1.0 if x > 0 else 0.0

def leaky_relu(x, alpha=0.01):
    return x if x > 0 else alpha * x

def leaky_relu_derivative(x, alpha=0.01):
    return 1.0 if x > 0 else alpha

def gelu(x):
    return 0.5 * x * (1 + math.tanh(math.sqrt(2 / math.pi) * (x + 0.044715 * x ** 3)))

def gelu_derivative(x):
    phi = 0.5 * (1 + math.erf(x / math.sqrt(2)))
    pdf = math.exp(-0.5 * x * x) / math.sqrt(2 * math.pi)
    return phi + x * pdf

def swish(x):
    return x * sigmoid(x)

def swish_derivative(x):
    s = sigmoid(x)
    return s + x * s * (1 - s)

def softmax(xs):
    max_x = max(xs)
    exps = [math.exp(x - max_x) for x in xs]
    total = sum(exps)
    return [e / total for e in exps]
```

### 步骤 2:可视化梯度消失的位置(步骤 2: कल्पना करें कि ग्रेडिएंट कहां मरते हैं)

-5 से 5 के बीच औसत 100 अंक गणना की डिग्री प्राप्त करें।

```python
def gradient_scan(name, derivative_fn, start=-5, end=5, n=100):
    step = (end - start) / n
    near_zero = 0
    healthy = 0
    for i in range(n):
        x = start + i * step
        g = derivative_fn(x)
        if abs(g) < 0.01:
            near_zero += 1
        else:
            healthy += 1
    pct_dead = near_zero / n * 100
    print(f"{name:15s}: {healthy:3d} healthy, {near_zero:3d} near-zero ({pct_dead:.0f}% dead zone)")

gradient_scan("Sigmoid", sigmoid_derivative)
gradient_scan("Tanh", tanh_derivative)
gradient_scan("ReLU", relu_derivative)
gradient_scan("Leaky ReLU", leaky_relu_derivative)
gradient_scan("GELU", gelu_derivative)
gradient_scan("Swish", swish_derivative)
```

### 步骤 3:梯度消失实验(चरण 3: गायब हो रहा ग्रेडिएंट प्रयोग)

分别使用Sigmoid 和 ReLU,让信号前向通过N 层,测量激活值幅度的变化──

```python
import random

def vanishing_gradient_experiment(activation_fn, name, n_layers=10, n_inputs=5):
    random.seed(42)
    values = [random.gauss(0, 1) for _ in range(n_inputs)]

    print(f"\n{name} through {n_layers} layers:")
    for layer in range(n_layers):
        weights = [random.gauss(0, 1) for _ in range(n_inputs)]
        z = sum(w * v for w, v in zip(weights, values))
        activated = activation_fn(z)
        magnitude = abs(activated)
        bar = "#" * int(magnitude * 20)
        print(f"  Layer {layer+1:2d}: magnitude = {magnitude:.6f} {bar}")
        values = [activated] * n_inputs

vanishing_gradient_experiment(sigmoid, "Sigmoid")
vanishing_gradient_experiment(relu, "ReLU")
vanishing_gradient_experiment(gelu, "GELU")
```

### 步骤 4: मृत न्यूरॉन डिटेक्टर

创建 ReLU 网络,传进随机输入,统计有多少神经元从未激活过──

```python
def dead_neuron_detector(n_inputs=5, hidden_size=20, n_samples=1000):
    random.seed(0)
    weights = [[random.gauss(0, 1) for _ in range(n_inputs)] for _ in range(hidden_size)]
    biases = [random.gauss(0, 1) for _ in range(hidden_size)]

    fire_counts = [0] * hidden_size

    for _ in range(n_samples):
        inputs = [random.gauss(0, 1) for _ in range(n_inputs)]
        for neuron_idx in range(hidden_size):
            z = sum(w * x for w, x in zip(weights[neuron_idx], inputs)) + biases[neuron_idx]
            if relu(z) > 0:
                fire_counts[neuron_idx] += 1

    dead = sum(1 for c in fire_counts if c == 0)
    rarely_fire = sum(1 for c in fire_counts if 0 < c < n_samples * 0.05)
    healthy = hidden_size - dead - rarely_fire

    print(f"\nDead Neuron Report ({hidden_size} neurons, {n_samples} samples):")
    print(f"  Dead (never fired):     {dead}")
    print(f"  Barely alive (<5%):     {rarely_fire}")
    print(f"  Healthy:                {healthy}")
    print(f"  Dead neuron rate:       {dead/hidden_size*100:.1f}%")

    for i, c in enumerate(fire_counts):
        status = "DEAD" if c == 0 else "WEAK" if c < n_samples * 0.05 else "OK"
        bar = "#" * (c * 40 // n_samples)
        print(f"  Neuron {i:2d}: {c:4d}/{n_samples} fires [{status:4s}] {bar}")

dead_neuron_detector()
```

### 步骤 5: प्रशिक्षण对比,सिग्मोइड、RELU और GELU(चरण 5: प्रशिक्षण तुलना -- सिग्मोइड बनाम RELU बनाम GELU)

तीन अलग-अलग सक्रियण फ़ंक्शन के साथ, गोल आकार के डेटासेट पर एक ही दो-स्तरीय नेटवर्क का अभ्यास करें।

```python
def make_circle_data(n=200, seed=42):
    random.seed(seed)
    data = []
    for _ in range(n):
        x = random.uniform(-2, 2)
        y = random.uniform(-2, 2)
        label = 1.0 if x * x + y * y < 1.5 else 0.0
        data.append(([x, y], label))
    return data


class ActivationNetwork:
    def __init__(self, activation_fn, activation_deriv, hidden_size=8, lr=0.1):
        random.seed(0)
        self.act = activation_fn
        self.act_d = activation_deriv
        self.lr = lr
        self.hidden_size = hidden_size

        self.w1 = [[random.gauss(0, 0.5) for _ in range(2)] for _ in range(hidden_size)]
        self.b1 = [0.0] * hidden_size
        self.w2 = [random.gauss(0, 0.5) for _ in range(hidden_size)]
        self.b2 = 0.0

    def forward(self, x):
        self.x = x
        self.z1 = []
        self.h = []
        for i in range(self.hidden_size):
            z = self.w1[i][0] * x[0] + self.w1[i][1] * x[1] + self.b1[i]
            self.z1.append(z)
            self.h.append(self.act(z))

        self.z2 = sum(self.w2[i] * self.h[i] for i in range(self.hidden_size)) + self.b2
        self.out = sigmoid(self.z2)
        return self.out

    def backward(self, target):
        error = self.out - target
        d_out = error * self.out * (1 - self.out)

        for i in range(self.hidden_size):
            d_h = d_out * self.w2[i] * self.act_d(self.z1[i])
            self.w2[i] -= self.lr * d_out * self.h[i]
            for j in range(2):
                self.w1[i][j] -= self.lr * d_h * self.x[j]
            self.b1[i] -= self.lr * d_h
        self.b2 -= self.lr * d_out

    def train(self, data, epochs=200):
        losses = []
        for epoch in range(epochs):
            total_loss = 0
            correct = 0
            for x, y in data:
                pred = self.forward(x)
                self.backward(y)
                total_loss += (pred - y) ** 2
                if (pred >= 0.5) == (y >= 0.5):
                    correct += 1
            avg_loss = total_loss / len(data)
            accuracy = correct / len(data) * 100
            losses.append(avg_loss)
            if epoch % 50 == 0 or epoch == epochs - 1:
                print(f"    Epoch {epoch:3d}: loss={avg_loss:.4f}, accuracy={accuracy:.1f}%")
        return losses


data = make_circle_data()

configs = [
    ("Sigmoid", sigmoid, sigmoid_derivative),
    ("ReLU", relu, relu_derivative),
    ("GELU", gelu, gelu_derivative),
]

results = {}
for name, act_fn, act_d_fn in configs:
    print(f"\n=== Training with {name} ===")
    net = ActivationNetwork(act_fn, act_d_fn, hidden_size=8, lr=0.1)
    losses = net.train(data, epochs=200)
    results[name] = losses

print("\n=== Final Loss Comparison ===")
for name, losses in results.items():
    print(f"  {name:10s}: start={losses[0]:.4f} -> end={losses[-1]:.4f} (improvement: {(1 - losses[-1]/losses[0])*100:.1f}%)")
```

## 实际应用(इसे उपयोग करें)

PyTorch के लिए सभी सक्रियण दो प्रकार के प्रकार के प्रकार के प्रकार के प्रकार और मॉड्यूल प्रकार प्रदान करता हैः

```python
import torch
import torch.nn as nn
import torch.nn.functional as F

x = torch.randn(4, 10)

relu_out = F.relu(x)
gelu_out = F.gelu(x)
sigmoid_out = torch.sigmoid(x)
swish_out = F.silu(x)

logits = torch.randn(4, 5)
probs = F.softmax(logits, dim=1)

model = nn.Sequential(
    nn.Linear(10, 64),
    nn.GELU(),
    nn.Linear(64, 32),
    nn.GELU(),
    nn.Linear(32, 5),
)
```

ट्रांसफार्मर 隐藏层用 GELU,CNN 隐藏层用 ReLU,分类输出层用 Softmax,归归输出层不用激活函数(线性),概率输出层用 Sigmoid──就这些── इन默认选择开始,有证据时才修改──

RNN और LSTM की छिपी हुई स्थिति के साथ ताँह,门控用Sigmoid; लेकिन आज शून्य निर्माण मॉडल के समय, आप लगभग RNN को पुनः उपयोग नहीं करेंगे।

## 交付成果(जहाज यह)

本课产出:
- `outputs/prompt-activation-selector.md`:可复用提示词, मदद आप के लिए किसी भी संरचना चयन करने के लिए उपयुक्त सक्रियण फ़ंक्शन

## 练习(अनुশীলन)

1. 实现参数化 ReLU(पारामेट्रिक ReLU,PReLU),让负半轴斜率 $\alpha$成为可学习参数──圆形数据集上训练,并与固定斜率的泄漏 ReLU比较──

2. 10 परतों से 50 परतों में परिवर्तन करने के लिए प्रयोग को हटा दें। प्रत्येक परतों के चौड़ाई में सिग्मोइड, ताँह, रियू, गेलू का चित्रण करें। प्रत्येक सक्रियण फ़ंक्शन के संकेत किस परत में वास्तव में शून्य के करीब हैं?

3. 实现指数线性单元(आकस्मिक रैखिक इकाई,ELU):$x \gt 0$时 $\text{elu}(x) = x$,$x \le 0$时为 $\alpha (e^x - 1)$ उसी नेटवर्क पर इसकी तुलना RLU के मृत्यु न्यूरो अनुपात से करें

4.  निर्माण प्रशिक्षण के दौरान चल रहे 梯度 स्वास्थ्य निगरानी यंत्र: प्रति रनिंग गणना प्रत्येक स्तरों की औसत梯度 चौड़ाई किसी भी स्तर की梯度 0.001 से कम या 100 से अधिक समय पर मुद्रित चेतावनी

5. 修改训练对实验,第01 课时的XOR数据集替代圆形数据集── XOR में किस प्रकार सक्रियण सबसे तेजी से प्राप्त होता है?

## 关键术语(की शर्तें)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 激活函数（Activation Function） | “非线性部分” | 应用于每个神经元输出的函数，打破线性关系，使网络能够学习非线性映射 |
| 梯度消失（Vanishing Gradient） | “深层网络里的梯度消失了” | 激活函数导数小于 1 时，梯度逐层指数级缩小，导致早期层无法训练 |
| 梯度爆炸（Exploding Gradient） | “梯度炸了” | 有效乘数超过 1 时，梯度逐层指数级增长，导致训练不稳定 |
| 死亡神经元（Dead Neuron） | “停止学习的神经元” | 输入永久为负的 ReLU 神经元，输出与梯度均为零 |
| S 形函数（Sigmoid） | “把值压到 0-1” | 逻辑函数 $1/(1+e^{-x})$，具有历史意义，但会导致深层网络梯度消失 |
| 修正线性单元（ReLU） | “把负数截为零” | $\max(0, x)$，通过保留梯度幅度让深度学习变得实用的激活函数 |
| 高斯误差线性单元（GELU） | “Transformer 的激活函数” | 按输入为正的概率对其加权的平滑激活函数 |
| 自门控激活 / Sigmoid 线性单元（Swish/SiLU） | “自门控 ReLU” | $x \cdot \text{sigmoid}(x)$，通过自动搜索发现，用于 EfficientNet |
| 归一化指数函数（Softmax） | “把分数变成概率” | 将 Logit 向量归一化为概率分布，每个值在 (0,1) 内且总和为 1 |
| 泄漏修正线性单元（Leaky ReLU） | “不会死亡的 ReLU” | $\max(\alpha x, x)$，$\alpha$ 是小值（0.01），通过允许小的负向梯度防止神经元死亡 |
| 饱和（Saturation） | “Sigmoid 平坦的部分” | 激活函数导数接近零的区域，会阻断梯度流 |
| 未归一化分数（Logit） | “Softmax 前的原始分数” | 应用 Softmax 或 Sigmoid 之前，最后一层的未归一化输出 |

## 延伸阅读( आगे पढ़ना)

- नायर वान हिंटन,修正线性单元改进受限玻尔兹曼机( सुधारित रैखिक इकाइयों में सुधार प्रतिबंधित बोल्त्ज़मैन मशीनें)(2010): ReLU के परिचय、让深层网络能够训练的论文
- Hendrycks v Gimpel,高斯误差线性单元(गॉसियन त्रुटि रैखिक इकाइयां (GELU))(2016): बाद में प्रस्तावित बन गया ट्रांसफार्मर 默认选择的激活函数
- रामाचंद्रन 等, खोज सक्रियण फ़ंक्शन (सक्रियता फ़ंक्शन) (2017): स्विस के लिए स्वचालित खोज के माध्यम से, प्रदर्शित करें सक्रियण फ़ंक्शन डिजाइन स्वचालित हो सकता है
- ग्लॉरोट और बेंगियो, समझ गहराई से पूर्व तंत्रिका नेटवर्क के प्रशिक्षण कठिनाई
- गुडफ़्लॉवर, बेंगियो, कॉरविले, 深度学习, 第 6.3 章https://www.deeplearningbook.org/): छिपे हुए इकाइयों और सक्रियण कार्य के बारे में कठोर विवरण
