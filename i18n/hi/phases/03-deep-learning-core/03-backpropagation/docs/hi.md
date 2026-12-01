# 零实现反向传播 (शराब से वापस प्रसार)

> इसके बिना, तंत्रिका नेटवर्क केवल महंगा आकस्मिक संख्या जनरेटर है।

**Type:** Build
**Languages:** Python, Julia, Rust
**Prerequisites:** 第 03.02 课（多层网络，Multi-Layer Networks）
**Time:** ~120 分钟

## 学习目标 (शिक्षा उद्देश्य)

- 实现基于值的自动求导(Autograd) इंजन,构建计算图(Computational Graph)并通过拓排序(Topological Sort)计算梯度
- उपयोग श्रृंखला नियम)推导加法、乘法及 सिग्मोइड के विपरीत प्रसार
-  केवल स्वयं से शून्य से प्राप्त करने वाले प्रतिवर्ती प्रसारण इंजन का उपयोग करके, बहुस्तरीय नेटवर्क समाधान का प्रशिक्षण XOR और परिधि आंतरिक और बाहरी वर्ग समस्याएं
- 识别深层Sigmoid 网络中的梯度消失(Vanishing Gradient) समस्या, व्याख्या梯度为什么会指数级缩小

## 问题(प्रश्न)

आपके नेटवर्क में केवल एक छिपा हुआ परत है, जिसमें 768 इनपुट और 3072 आउटपुट शामिल हैं, यानी 2,359,296 वजन। नेटवर्क पूर्वानुमान त्रुटि है, किस वजन ने त्रुटि का कारण बना? व्यक्तिगत परीक्षण वजन को 230 मिलियन बार पूर्ववर्ती प्रसारण की आवश्यकता है।

 सरल विधि यह हैः एक भार उठाएं, एक बिंदु को छोटा करें, एक बार फिर से आगे बढ़ें, वजन घटाने के लिए बढ़ें या घटें, ताकि उस भार का स्तर प्राप्त हो।

एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार एक बार में एक बार में एक बार में एक बार एक बार एक

## 概念(कन्सेप्ट)

### 将链式法则应用于网络 (नेटवर्क पर लागू श्रृंखला नियम)

阶段 01 第 05 课介绍过链式法则──快速回顾:若 $y = f(g(x))$,则 $\frac{dy}{dx} = f'(g(x)) \cdot g'(x)$, यानी कि इस कड़ी के साथ ही

तंत्रिका नेटवर्क में, 链条 में इनपुट से हानि तक की एक श्रृंखला की क्रियाएँ हैं। प्रत्येक स्तर पर उपयोग के भार, अतिरिक्त विकृति और सक्रियण फ़ंक्शनों के साथ-साथ, हानि फ़ंक्शन अंतिम आउटपुट और लक्ष्य की तुलना में हैं।

### 计算图(गणितीय ग्राफ)

प्रत्येक पूर्ववर्ती संचरण में एक चित्र का निर्माण होता है। प्रत्येक खंड एक परिचालन है।

```mermaid
graph LR
    x["x"] --> mul["*"]
    w["w"] --> mul
    mul -- "z1 = w*x" --> add["+"]
    b["b"] --> add
    add -- "z2 = z1 + b" --> sig["sigmoid"]
    sig -- "a = sigmoid(z2)" --> loss["损失（Loss）"]
    y["目标（target）"] --> loss
```

前向传播: संख्या मूल्य से बाईं ओर दाईं ओर流动──$x$和 $w$ उत्पन्न $z_1 = w x$, और ऊपर $b$ प्राप्त $z_2$,सिग्मोइड  उत्पन्न सक्रिय मूल्य $a$, पुनः उपयोग हानि फ़ंक्शन तुलना $a$लक्ष्य के साथ$y$

विपरीत दिशा में प्रसारः 梯度 from right to left流动── से $\partial L/\partial a$(लाभ के साथ सक्रिय मूल्य के परिवर्तन दर) प्रारंभ, गुणा $\partial a/\partial z_2$(सिग्मोइड के निर्देशांक), प्राप्त $\partial L/\partial z_2$再分为 $\partial L/\partial b$(由于 $z_2 = z_1 + b$, यह बराबर है $\partial L/\partial z_2$) और $\partial L/\partial z_1$ तब $\partial L/\partial w = \partial L/\partial z_1 \cdot x$,$\partial L/\partial x = \partial L/\partial z_1 \cdot w$

प्रतिवर्ती प्रसार के समय, चित्र में प्रत्येक खंड केवल एक ही कार्य करता हैः ऊपर से पारित होने वाली तरंग प्राप्त करता है, अपने स्वयं के स्थानीय निर्देशांक से गुणा करता है, पुनःवर्ती निम्न में प्रसारित करता है।

### 前向与反向 (पूर्ववर्ती बनाम पीछे)

```mermaid
graph TB
    subgraph Forward["前向传播（Forward Pass）"]
        direction LR
        f1["输入 x"] --> f2["z = Wx + b"]
        f2 --> f3["a = sigmoid(z)"]
        f3 --> f4["Loss = (a - y)^2"]
    end
    subgraph Backward["反向传播（Backward Pass）"]
        direction RL
        b4["dL/dL = 1"] --> b3["dL/da = 2(a-y)"]
        b3 --> b2["dL/dz = dL/da * a(1-a)"]
        b2 --> b1["dL/dW = dL/dz * x\ndL/db = dL/dz"]
    end
    Forward --> Backward
```

पूर्व दिशा में प्रसारण सहेजें सभी मध्य मूल्य:z、a 和 प्रत्येक स्तर के इनपुटों。 पूर्व दिशा में प्रसारण करने के लिए इन मूल्यों की आवश्यकता होती है ताकि गणना की तरफ़ की जा सके。 यह ठीक है पूर्व दिशा में प्रसारण के लिए内存 और गणना का वजनः उपयोग करके内存( सहेजें सक्रिय मूल्य) बदला गति(एक बार प्रसारण कई मिलियन बार) 

### 网络中的梯度流 (नेटवर्क के माध्यम से ग्रेडिएंट प्रवाह)

 3 स्तरीय नेटवर्क के लिए, प्रत्येक स्तरीय के साथ क्रमशः संचरण किया जाता हैः

```mermaid
graph RL
    L["损失（Loss）"] -- "dL/da3" --> L3["第 3 层\na3 = sigmoid(z3)"]
    L3 -- "dL/dz3 = dL/da3 * sigmoid'(z3)" --> L2["第 2 层\na2 = sigmoid(z2)"]
    L2 -- "dL/dz2 = dL/da2 * sigmoid'(z2)" --> L1["第 1 层\na1 = sigmoid(z1)"]
    L1 -- "dL/dz1 = dL/da1 * sigmoid'(z1)" --> I["输入（Input）"]
```

प्रत्येक स्तर पर सिग्मोइड के निर्देशांक से गुणा किया जाएगा।$a(1 - a)$, अधिकतम मूल्य 0.25 ((当 $a = 0.5$时) 经过三层,梯度最多乘以 $0.25^3 = 0.0156$; 经过十层,则为 $0.25^{10} = 0.000001$

### 梯度消失 (अदृश्य होने वाले ग्रेडिएंट)

यही है कि सिग्मोइड की गायब होने की समस्या है। सिग्मोइड 0 और 1 के बीच संपीड़न का उत्पादन करेगा, इसकी निर्देशांक हमेशा 0.25 से कम होती है।

```
sigmoid(z):     输出范围 [0, 1]
sigmoid'(z):    最大值 0.25（在 z = 0 时）

经过 5 层：   gradient * 0.25^5 = 原值的 0.001x
经过 10 层：  gradient * 0.25^10 = 原值的 0.000001x
```

यही कारण है कि गहरे सिग्मोइड  नेटवर्क लगभग प्रशिक्षण के लिए असंभव है। इसका समाधान ReLU  और उसके परिवर्तनों है, अध्याय 4  कक्षा प्रस्तुत करेगा। वर्तमान में समझने के लिए, विपरीत प्रसार स्वयं काम करता है सामान्य, समस्या इसके माध्यम से पारित कार्यों में है।

### 推导双层网络的梯度(दो परत नेटवर्क के लिए मार्गदर्शक ग्रेडिएंट)

निम्नलिखित में से कुछ विशिष्ट गणित का परिचय दिया गया है:$x$, छिपाई गई परत और आउटपुट परत दोनों सिग्मोइड का उपयोग करते हैं, हानि के लिए औसत त्रुटि (Mean Square Error, MSE)

पूर्ववर्ती प्रसारः

```math
\begin{aligned}
z_1 &= W_1 x + b_1 \\
a_1 &= \text{sigmoid}(z_1) \\
z_2 &= W_2 a_1 + b_2 \\
a_2 &= \text{sigmoid}(z_2) \\
L &= (a_2 - y)^2
\end{aligned}
```

反向传播 (वर्तमान में संवर्धित संवर्धन विधि):

```math
\begin{aligned}
\frac{\partial L}{\partial a_2} &= 2(a_2 - y) \\
\frac{\partial a_2}{\partial z_2} &= a_2 (1 - a_2) \\
\frac{\partial L}{\partial z_2} &= \frac{\partial L}{\partial a_2} \cdot \frac{\partial a_2}{\partial z_2} = 2(a_2 - y) \cdot a_2 (1 - a_2) \\[6pt]
\frac{\partial L}{\partial W_2} &= \frac{\partial L}{\partial z_2} \cdot a_1 \\
\frac{\partial L}{\partial b_2} &= \frac{\partial L}{\partial z_2} \\[6pt]
\frac{\partial L}{\partial a_1} &= \frac{\partial L}{\partial z_2} \cdot W_2 \\
\frac{\partial a_1}{\partial z_1} &= a_1 (1 - a_1) \\
\frac{\partial L}{\partial z_1} &= \frac{\partial L}{\partial a_1} \cdot \frac{\partial a_1}{\partial z_1} \\[6pt]
\frac{\partial L}{\partial W_1} &= \frac{\partial L}{\partial z_1} \cdot x \\
\frac{\partial L}{\partial b_1} &= \frac{\partial L}{\partial z_1}
\end{aligned}
```

प्रत्येक तह हानि के प्रतिवर्ती अनुवर्ती प्राप्त स्थानीय निर्देशांक की गुणांक है।

```figure
backprop-vanishing
```

## 动手实现(यह निर्माण)

### 步骤 1: मूल्य 节点(चरण 1: मूल्य नोड)

计算 में प्रत्येक संख्या एक मूल्य बन जाती है  यह अपने स्वयं के डेटा 梯度 तथा निर्माण विधि को संरक्षित करती है, इसलिए यह जानती है कि कैसे उलटा-उलटा गणना 梯度

```python
class Value:
    def __init__(self, data, children=(), op=''):
        self.data = data
        self.grad = 0.0
        self._backward = lambda: None
        self._children = set(children)
        self._op = op

    def __repr__(self):
        return f"Value(data={self.data:.4f}, grad={self.grad:.4f})"
```

वर्तमान में कोई टेंडिडेट नहीं है (0.0), न ही कोई प्रतिकूल कार्य है (空操作)`_children`記錄 什麼值 產生了當前值, 便于稍後對圖進行拓排序──

### 步骤 2:带反向函数的操作(चरण 2: बैकवर्ड फ़ंक्शन के साथ संचालन)

प्रत्येक क्रिया एक नया मूल्य उत्पन्न करती है, और यह परिभाषित करती है कि उस पर किस प्रकार से प्रतिप्रवाह होता है।

```python
def __add__(self, other):
    other = other if isinstance(other, Value) else Value(other)
    out = Value(self.data + other.data, (self, other), '+')

    def _backward():
        self.grad += out.grad
        other.grad += out.grad

    out._backward = _backward
    return out

def __mul__(self, other):
    other = other if isinstance(other, Value) else Value(other)
    out = Value(self.data * other.data, (self, other), '*')

    def _backward():
        self.grad += other.data * out.grad
        other.grad += self.data * out.grad

    out._backward = _backward
    return out
```

对于加法:$\partial(a+b)/\partial a = 1$,$\partial(a+b)/\partial b = 1$, इसलिए दो इनपुट सीधे प्राप्त आउटपुट की डिग्री हैं।

对于乘法:$\partial(ab)/\partial a = b$,$\partial(ab)/\partial b = a$ प्रत्येक इनपुट को प्राप्त करने के लिए एक अन्य इनपुट का मान गुणा करें आउटपुट टेंडिडेट

`+=`महत्वपूर्ण है। एक मूल्य का उपयोग कई प्रकार से किया जा सकता है, इसकी तरंग सभी मार्गों से तरंगों का योग है।

### 步骤 3: सिग्मोइड के साथ हानि

```python
import math

def sigmoid(self):
    x = self.data
    x = max(-500, min(500, x))
    s = 1.0 / (1.0 + math.exp(-x))
    out = Value(s, (self,), 'sigmoid')

    def _backward():
        self.grad += (s * (1 - s)) * out.grad

    out._backward = _backward
    return out
```

सिग्मोइड की निर्देशांक$\text{sigmoid}(x) \cdot (1 - \text{sigmoid}(x))$前向传播已算出 $\text{sigmoid}(x) = s$, प्रत्यक्ष पुनः उपयोग, बिना अतिरिक्त गणना के

```python
def mse_loss(predicted, target):
    diff = predicted + Value(-target)
    return diff * diff
```

单输出 MSE 为 $(\text{predicted} - \text{target})^2$ हम घटाव को दर्शाने के लिए अप करने के लिए नकारात्मक मान का उपयोग करते हैं

### 步骤 4:反向传播(चरण 4: बैकवर्ड पास)

拓排序保证节点处理顺序正确: पहले पूर्ण संचय节点的梯度, फिर से इस节点 के माध्यम से प्रसार जारी रखना

```python
def backward(self):
    topo = []
    visited = set()

    def build_topo(v):
        if v not in visited:
            visited.add(v)
            for child in v._children:
                build_topo(child)
            topo.append(v)

    build_topo(self)
    self.grad = 1.0
    for v in reversed(topo):
        v._backward()
```

से हानि शुरू हो गया है ((ग्रेडिएंट = 1.0, क्योंकि $dL/dL = 1$), क्रम के पश्चात् प्रतिबिम्बित चित्रण।`_backward`अपने बच्चों को डिग्री दें।

### 步骤 5:परत और नेटवर्क(चरण 5:परत और नेटवर्क)

```python
import random

class Neuron:
    def __init__(self, n_inputs):
        scale = (2.0 / n_inputs) ** 0.5
        self.weights = [Value(random.uniform(-scale, scale)) for _ in range(n_inputs)]
        self.bias = Value(0.0)

    def __call__(self, x):
        act = sum((wi * xi for wi, xi in zip(self.weights, x)), self.bias)
        return act.sigmoid()

    def parameters(self):
        return self.weights + [self.bias]


class Layer:
    def __init__(self, n_inputs, n_outputs):
        self.neurons = [Neuron(n_inputs) for _ in range(n_outputs)]

    def __call__(self, x):
        out = [n(x) for n in self.neurons]
        return out[0] if len(out) == 1 else out

    def parameters(self):
        params = []
        for n in self.neurons:
            params.extend(n.parameters())
        return params


class Network:
    def __init__(self, sizes):
        self.layers = []
        for i in range(len(sizes) - 1):
            self.layers.append(Layer(sizes[i], sizes[i + 1]))

    def __call__(self, x):
        for layer in self.layers:
            x = layer(x)
            if not isinstance(x, list):
                x = [x]
        return x[0] if len(x) == 1 else x

    def parameters(self):
        params = []
        for layer in self.layers:
            params.extend(layer.parameters())
        return params

    def zero_grad(self):
        for p in self.parameters():
            p.grad = 0.0
```

न्यूरॉन  प्राप्त इनपुट, गणना बढ़ी हुई शक्ति और विस्थापन, पुनः अनुप्रयोग सिग्मोइड ∞$\sqrt{2/n_{\text{inputs}}}$缩放,以防较深网络中的Sigmoid 和( Saturation) ――परत है न्यूरॉन 列表, नेटवर्क है परत 列表。`parameters()`方法 संग्रह सभी सीख सकते हैं मूल्य, के लिए हम अद्यतन.

### 步骤 6: प्रशिक्षण XOR(चरण 6: XOR पर ट्रेन)

```python
random.seed(42)
net = Network([2, 4, 1])

xor_data = [
    ([0.0, 0.0], 0.0),
    ([0.0, 1.0], 1.0),
    ([1.0, 0.0], 1.0),
    ([1.0, 1.0], 0.0),
]

learning_rate = 1.0

for epoch in range(1000):
    total_loss = Value(0.0)
    for inputs, target in xor_data:
        x = [Value(i) for i in inputs]
        pred = net(x)
        loss = mse_loss(pred, target)
        total_loss = total_loss + loss

    net.zero_grad()
    total_loss.backward()

    for p in net.parameters():
        p.data -= learning_rate * p.grad

    if epoch % 100 == 0:
        print(f"Epoch {epoch:4d} | Loss: {total_loss.data:.6f}")

print("\nXOR Results:")
for inputs, target in xor_data:
    x = [Value(i) for i in inputs]
    pred = net(x)
    print(f"  {inputs} -> {pred.data:.4f} (expected {target})")
```

观察损失下降──随机预测到正确XOR 输出, संपूर्ण प्रक्रिया पूरी तरह से विपरीत दिशा में प्रसारण गणना की तरंगों द्वारा संचालित होती है──

### 步骤 7:圆内外分类(चरण 7: वृत्त वर्गीकरण)

कक्षा 02 में, आप हाथ से कक्षा के वजन को समायोजित कर रहे हैं, अब अपने आप को सीखने के लिए नेटवर्क को अनुमति दें।

```python
random.seed(7)

def generate_circle_data(n=100):
    data = []
    for _ in range(n):
        x1 = random.uniform(-1.5, 1.5)
        x2 = random.uniform(-1.5, 1.5)
        label = 1.0 if x1 * x1 + x2 * x2 < 1.0 else 0.0
        data.append(([x1, x2], label))
    return data

circle_data = generate_circle_data(80)

circle_net = Network([2, 8, 1])
learning_rate = 0.5

for epoch in range(2000):
    random.shuffle(circle_data)
    total_loss_val = 0.0
    for inputs, target in circle_data:
        x = [Value(i) for i in inputs]
        pred = circle_net(x)
        loss = mse_loss(pred, target)
        circle_net.zero_grad()
        loss.backward()
        for p in circle_net.parameters():
            p.data -= learning_rate * p.grad
        total_loss_val += loss.data

    if epoch % 200 == 0:
        correct = 0
        for inputs, target in circle_data:
            x = [Value(i) for i in inputs]
            pred = circle_net(x)
            predicted_class = 1.0 if pred.data > 0.5 else 0.0
            if predicted_class == target:
                correct += 1
        accuracy = correct / len(circle_data) * 100
        print(f"Epoch {epoch:4d} | Loss: {total_loss_val:.4f} | Accuracy: {accuracy:.1f}%")
```

इस प्रकार यह अधिक तेज़ी से समकक्षता को तोड़ सकता है, जिससे पूर्ण हानि के वक्र पर सिग्मोइड  और  के उद्भव से बचा जा सकता है। प्रत्येक दौर में डेटा गड़बड़ होने से नेटवर्क को याद रखने से बचा जा सकता है।

无需手动调整,网络会自行发现圆形决策边界―― यही है反向传播的力量:你定义架构、损失函数和数据,算法找出权重――

## 实际应用(इसे उपयोग करें)

PyTorch के साथ कुछ पंक्तियों पर काम पूरा किया जा सकता है।

```python
import torch
import torch.nn as nn

model = nn.Sequential(
    nn.Linear(2, 4),
    nn.Sigmoid(),
    nn.Linear(4, 1),
    nn.Sigmoid(),
)
optimizer = torch.optim.SGD(model.parameters(), lr=1.0)
criterion = nn.MSELoss()

X = torch.tensor([[0,0],[0,1],[1,0],[1,1]], dtype=torch.float32)
y = torch.tensor([[0],[1],[1],[0]], dtype=torch.float32)

for epoch in range(1000):
    pred = model(X)
    loss = criterion(pred, y)
    optimizer.zero_grad()
    loss.backward()
    optimizer.step()

print("PyTorch XOR Results:")
with torch.no_grad():
    for i in range(4):
        pred = model(X[i])
        print(f"  {X[i].tolist()} -> {pred.item():.4f} (expected {y[i].item()})")
```

`loss.backward()`आपके लिए`total_loss.backward()`,`optimizer.step()`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `p.data -= lr * p.grad`,`optimizer.zero_grad()`आपके लिए`net.zero_grad()` एल्गोरिथ्म समान, औद्योगिक स्तर की ताकत प्राप्त करने हेतु  पायटॉर्च                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        

训练先执行前向传播,再执行反向传播,然后更新权重──推理(इन्फरेंस) केवल运行前向传播,没有梯度,也不更新权重── यह अंतर महत्वपूर्ण है, क्योंकि उत्पादन वातावरण में推理──调用 क्लाउड या जीपीटी जैसे एपीआई 时,你就在运行推理:提示词向前流过网络,另一端输出词元(Token)──权重不会改变──理解反向传播之所以重要,是因为它塑造了网络中的每一个权重──

## 交付成果(जहाज यह)

本课产出:
- `outputs/prompt-gradient-debugger.md`:可复用提示词, किसी भी तंत्रिका नेटवर्क में डिग्री समस्या का निदान करने के लिए प्रयोग किया जाता है

## 练习(अनुশীলन)

1. 类添加值 `__sub__`方法 $(a - b = a + (-1 \cdot b))$, और फिर इसे पूरा करें`__neg__`方法──对 $(a - b)^2$等 सरल अभिव्यक्ति हाथ से गणना की गति, परिणाम के साथ तुलना में, सत्यापन सटीकता

2.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              `relu`方法(输出 $\max(0, x)$,$x \gt 0$时导数为 1,否则为 0) ⋅relu 换藏层的Sigmoid,再次训练 XOR 并比较收速度──应见训练更快,这为第04 课作预告──

3.                                                                                                                                                                                                                                                               `__pow__`方法── उपयोग करने के लिए यह होगा `mse_loss`替换为规范的 `(predicted - target) ** 2`अभिव्यक्ति, सत्यापन की डिग्री मूल प्राप्ति से मेल खाती है।

4. प्रशिक्षण चक्र में जोड़ने की डिग्री काटना`backward()`后将所有梯度剪切到 [-1, 1]──训练更深的网络(4 层以上, सिग्मोइड का उपयोग करें), तुलनात्मक रूप से बिना कटौती के नुकसान के वक्रों── यह梯度 विस्फोट (स्फोटकारी ग्रेडिएंट) के पहले बचाव लाइन है──

5.  एक दृश्यता का निर्माण करें: XOR  के प्रशिक्षण के बाद, प्रिंट नेटवर्क में प्रत्येक तत्व के स्तर का पता लगाएं, न्यूनतम स्तर का पता लगाएं यह अवधारणा के भाग के परिचय के स्तर के गायब होने की समस्या को प्रदर्शित करेगा

## 关键术语(की शर्तें)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 反向传播（Backpropagation） | “网络在学习” | 沿计算图反向应用链式法则，为每个权重计算 $\partial L/\partial w$ 的算法 |
| 计算图（Computational Graph） | “网络结构” | 有向无环图，节点表示操作，边向前传递数值、向后传递梯度 |
| 链式法则（Chain Rule） | “把导数相乘” | 若 $y = f(g(x))$，则 $\frac{dy}{dx} = f'(g(x)) \cdot g'(x)$，这是反向传播的数学基础 |
| 梯度（Gradient） | “最陡上升方向” | 损失对参数的偏导数，指出怎样改变该参数才能减小损失 |
| 梯度消失（Vanishing Gradient） | “深层网络学不动” | 梯度经过使用 Sigmoid 等饱和激活函数的层时指数级缩小 |
| 前向传播（Forward Pass） | “运行网络” | 依次应用各层操作，从输入计算输出并保存中间值 |
| 反向计算（Backward Pass） | “计算梯度” | 逆向遍历计算图，用链式法则在每个节点累积梯度 |
| 学习率（Learning Rate） | “学得多快” | 控制权重更新步长的标量：$w_{\text{new}} = w_{\text{old}} - \text{lr} \cdot \text{gradient}$ |
| 拓扑排序（Topological Sort） | “正确顺序” | 对图节点排序，使每个节点都出现在它依赖的所有节点之后，确保传播前梯度已完整累积 |
| 自动求导（Autograd） | “自动微分” | 在前向计算时构建计算图并自动计算梯度的系统，即 PyTorch 引擎所做的事 |

## 延伸阅读( आगे पढ़ना)

- Rumelhart、Hinton v Williams,通过反向传播误差学习表示(पढ़ने की गलतियों के द्वारा गलतियों को सीखना)(1986):
- 3Blue1Brown,神经网络(निरोगिक नेटवर्क)系列 (https://www.youtube.com/playlist?list=PLZHQObOWTQDNU6R1_67000Dx_ZCJB-3pi): नेटवर्क के मध्य प्रसार और प्रसार के विपरीत प्रवाह के बारे में सर्वोत्तम दृश्य व्याख्या
