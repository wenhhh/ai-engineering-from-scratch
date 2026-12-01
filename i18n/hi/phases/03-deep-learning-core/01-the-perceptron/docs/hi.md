# 感知机(द पर्सेप्ट्रॉन)

> 感知机 (Perceptron) तंत्रिका नेटवर्क (Neural Network) की मूलभूत इकाई है।

**Type:** Build
**Languages:** Python, Julia, Rust
**Prerequisites:** 阶段 1（线性代数直觉，Linear Algebra Intuition）
**Time:** ~60 分钟

## 学习目标 (शिक्षा उद्देश्य)

- पायथन से शून्य से प्राप्त करने के लिए संज्ञानात्मक मशीन, सहित权重更新规则和阶跃激活函数 (Step Activation Function)
- 解释为什么单个感知机只能解决线性可分 (线性可分) 问题,并演示学习异或 (Exclusive OR,XOR) विफलता की स्थिति
- 组合或门(OR) 、与非门(NAND) 和与门(AND), निर्माण बहुस्तरीय संज्ञानात्मक मशीन(मल्टी-लेयर पर्सेप्ट्रॉन,MLP) XOR  समस्या को हल करने के लिए
- उपयोग सिग्मोइड  सक्रिय फ़ंक्शन और उलट向传播(Backpropagation) प्रशिक्षण द्विस्तरीय नेटवर्क, इसे स्वचालित रूप से XOR

## 问题(प्रश्न)

आप पहले से ही द्रव्यमान (वेक्टर) और बिंदु (बिंदु) को जानते हैं, और जानते हैं कि रेंज में परिवर्तन कैसे होता है?

感知机回答了这个问题── यह एक सरल सीखने की मशीन हैः प्राप्त करें输入、乘以权重 (重量) 、加上偏置 (偏置) ), फिर दोहरे निर्णय लें, फिर समायोजन करें── बस यही है── सभी तंत्रिका नेटवर्क इस विचार को एक-एक करके संचित करेंगे──

समझें, यह भी समझें कि कोड में क्या हैः आइटम को समायोजित करें, जब तक कि आउटपुट वास्तविक स्थिति के अनुरूप न हो जाए।

## 概念(कन्सेप्ट)

### एक तंत्रिका, एक निर्णय

感知机接收 $n$个输入,将每输入乘以相应权重后求和,加上偏置,再将结果传入激活函数 (Activation Function) ⋅

```mermaid
graph LR
    x1["x1"] -- "w1" --> sum["Σ(wi*xi) + b"]
    x2["x2"] -- "w2" --> sum
    x3["x3"] -- "w3" --> sum
    bias["偏置（bias）"] --> sum
    sum --> step["step(z)"]
    step --> out["输出（0 或 1）"]
```

阶跃函数(Step Function) का प्रसंस्करण बहुत सीधा है: यदि加权和加上偏置 $\ge 0$,就输出 1;否则输出 0──

```math
\text{step}(z) = \begin{cases} 1 & \text{if } z \ge 0 \\ 0 & \text{if } z < 0 \end{cases}
```

यह एक रैखिक विभाजन है। (आंतरिक विभाजन)

### 决策边界 (निर्णय सीमा)

 दो प्रविष्टियों के लिए, संज्ञान अवसर दो आयामी अंतरिक्ष में एक सीधा रेखा खींचने के लिएः

```
  x2
  ┤
  │  类别 1         /
  │    (0)          /
  │                /
  │               / w1·x1 + w2·x2 + b = 0
  │              /
  │             /     类别 2
  │            /        (1)
  ┼───────────/──────────── x1
```

एक तरफ के सभी बिंदुओं का आउटपुट 0 है, दूसरी तरफ के सभी बिंदुओं का आउटपुट 1 है। प्रशिक्षण इस सीधे लाइन को तब तक ले जाएगा जब तक कि यह सही ढंग से अलग नहीं हो जाती।

### 学习规则 (शिक्षा नियम)

感知机的学习规则很简单:

```
对于每个训练样本 (x, y_true)：
    y_pred = predict(x)
    error = y_true - y_pred

    对于每个权重：
        w_i = w_i + learning_rate * error * x_i
    bias = bias + learning_rate * error
```

यदि पूर्वानुमान सही है,$\text{error} = 0$, कोई संशोधन नहीं किया गया है। यदि पूर्वानुमान 0 है, तो वास्तविक परिवर्तन 1 है, तो वास्तविक परिवर्तन 1 है, यदि पूर्वानुमान 1 है, तो वास्तविक परिवर्तन 0, तो वास्तविक परिवर्तन 0, वजन घटाने की दर।

### XOR 问题(XOR समस्या)

感知机在这里遇到了局限性.

```
与门（AND）：        或门（OR）：        异或门（XOR）：
x1  x2  out         x1  x2  out         x1  x2  out
0   0   0           0   0   0           0   0   0
0   1   0           0   1   1           0   1   1
1   0   0           1   0   1           1   0   1
1   1   1           1   1   1           1   1   0
```

और 和 OR है线性可分的: चित्र एक条直线就能把输出为 0 的点和输出为 1 的点分开;; XOR 则不行──不存在一条直线能将 [0,1] 和 [1,0] 与 [0,0] 和 [1,1] 分开──

```
AND（线性可分）：       XOR（线性不可分）：

  x2                      x2
  1 ┤  0     1            1 ┤  1     0
    │     /                 │
  0 ┤  0 / 0              0 ┤  0     1
    ┼──/──────── x1         ┼──────────── x1
       一条直线就够！       任何单条直线都不行！
```

यह एक मूल सीमा हैः एकल संवेदी मशीन केवल एक ही समस्या को हल कर सकती है। 1969 में मिन्स्की और पेपर ने इस बात का प्रमाण दिया, जिसके बाद लगभग एक दशक में, तंत्रिका नेटवर्क अनुसंधान लगभग स्थिर हो गया।

 समाधान विधि है कि संज्ञानात्मक मशीन को बहुस्तरीय में ढेर किया जाए  बहुस्तरीय संज्ञानात्मक मशीन दो रैखिक निर्णयों को एक गैर रैखिक निर्णय में गठित कर XOR  समस्या को हल कर सकती है

```figure
perceptron-boundary
```

## 动手实现(यह निर्माण)

### 步骤 1:Perceptron 类(चरण 1:Perceptron वर्ग)

```python
class Perceptron:
    def __init__(self, n_inputs, learning_rate=0.1):
        self.weights = [0.0] * n_inputs
        self.bias = 0.0
        self.lr = learning_rate

    def predict(self, inputs):
        total = sum(w * x for w, x in zip(self.weights, inputs))
        total += self.bias
        return 1 if total >= 0 else 0

    def train(self, training_data, epochs=100):
        for epoch in range(epochs):
            errors = 0
            for inputs, target in training_data:
                prediction = self.predict(inputs)
                error = target - prediction
                if error != 0:
                    errors += 1
                    for i in range(len(self.weights)):
                        self.weights[i] += self.lr * error * inputs[i]
                    self.bias += self.lr * error
            if errors == 0:
                print(f"Converged at epoch {epoch + 1}")
                return
        print(f"Did not converge after {epochs} epochs")
```

### 步骤 2: training逻辑门(चरण 2: तर्क के द्वार पर ट्रेन)

```python
and_data = [
    ([0, 0], 0),
    ([0, 1], 0),
    ([1, 0], 0),
    ([1, 1], 1),
]

or_data = [
    ([0, 0], 0),
    ([0, 1], 1),
    ([1, 0], 1),
    ([1, 1], 1),
]

not_data = [
    ([0], 1),
    ([1], 0),
]

print("=== AND Gate ===")
p_and = Perceptron(2)
p_and.train(and_data)
for inputs, _ in and_data:
    print(f"  {inputs} -> {p_and.predict(inputs)}")

print("\n=== OR Gate ===")
p_or = Perceptron(2)
p_or.train(or_data)
for inputs, _ in or_data:
    print(f"  {inputs} -> {p_or.predict(inputs)}")

print("\n=== NOT Gate ===")
p_not = Perceptron(1)
p_not.train(not_data)
for inputs, _ in not_data:
    print(f"  {inputs} -> {p_not.predict(inputs)}")
```

### 步骤 3:观察 XOR 学习失败(चरण 3: देखें XOR विफलता)

```python
xor_data = [
    ([0, 0], 0),
    ([0, 1], 1),
    ([1, 0], 1),
    ([1, 1], 0),
]

print("\n=== XOR Gate (single perceptron) ===")
p_xor = Perceptron(2)
p_xor.train(xor_data, epochs=1000)
for inputs, expected in xor_data:
    result = p_xor.predict(inputs)
    status = "OK" if result == expected else "WRONG"
    print(f"  {inputs} -> {result} (expected {expected}) {status}")
```

यह कभी नहीं मिलेगा (Converge)  यह सीधे दिखाता है एकल संज्ञानात्मक मशीन नहीं सीख सकते XOR

### 步骤 4: दो परतों के साथ XOR को हल करने के लिए दो परतों के साथ XOR को हल करें)

关键在:$\text{XOR} = (x_1 \text{ OR } x_2) \text{ AND NOT } (x_1 \text{ AND } x_2)$把三感知机组组合起来:

```mermaid
graph LR
    x1["x1"] --> OR["或门（OR）神经元"]
    x1 --> NAND["与非门（NAND）神经元"]
    x2["x2"] --> OR
    x2 --> NAND
    OR --> AND["与门（AND）神经元"]
    NAND --> AND
    AND --> out["输出"]
```

```python
def xor_network(x1, x2):
    or_neuron = Perceptron(2)
    or_neuron.weights = [1.0, 1.0]
    or_neuron.bias = -0.5

    nand_neuron = Perceptron(2)
    nand_neuron.weights = [-1.0, -1.0]
    nand_neuron.bias = 1.5

    and_neuron = Perceptron(2)
    and_neuron.weights = [1.0, 1.0]
    and_neuron.bias = -1.5

    hidden1 = or_neuron.predict([x1, x2])
    hidden2 = nand_neuron.predict([x1, x2])
    output = and_neuron.predict([hidden1, hidden2])
    return output


print("\n=== XOR Gate (multi-layer network) ===")
for inputs, expected in xor_data:
    result = xor_network(inputs[0], inputs[1])
    print(f"  {inputs} -> {result} (expected {expected})")
```

चार परिस्थितियों के परिणाम सही हैं। संज्ञानात्मक मशीन को बहुस्तरीय रूप से संचित कर, एक एकल संज्ञानात्मक मशीन को बनाने में सक्षम है।

### 步骤 5: training双层网络(चरण 5: दो-परत नेटवर्क को प्रशिक्षित करें)

步骤 4 में वजन का तरीका है हाथ से निर्धारित करना। यह XOR के लिए प्रभावी है, लेकिन वास्तविकता में आप सही वजन का पूर्वज्ञान नहीं कर सकते हैं, इसलिए इसे स्थानांतरित नहीं किया जा सकता है।

```python
class TwoLayerNetwork:
    def __init__(self, learning_rate=0.5):
        import random
        random.seed(0)
        self.w_hidden = [[random.uniform(-1, 1), random.uniform(-1, 1)] for _ in range(2)]
        self.b_hidden = [random.uniform(-1, 1), random.uniform(-1, 1)]
        self.w_output = [random.uniform(-1, 1), random.uniform(-1, 1)]
        self.b_output = random.uniform(-1, 1)
        self.lr = learning_rate

    def sigmoid(self, x):
        import math
        x = max(-500, min(500, x))
        return 1.0 / (1.0 + math.exp(-x))

    def forward(self, inputs):
        self.inputs = inputs
        self.hidden_outputs = []
        for i in range(2):
            z = sum(w * x for w, x in zip(self.w_hidden[i], inputs)) + self.b_hidden[i]
            self.hidden_outputs.append(self.sigmoid(z))
        z_out = sum(w * h for w, h in zip(self.w_output, self.hidden_outputs)) + self.b_output
        self.output = self.sigmoid(z_out)
        return self.output

    def train(self, training_data, epochs=10000):
        for epoch in range(epochs):
            total_error = 0
            for inputs, target in training_data:
                output = self.forward(inputs)
                error = target - output
                total_error += error ** 2

                d_output = error * output * (1 - output)

                saved_w_output = self.w_output[:]
                hidden_deltas = []
                for i in range(2):
                    h = self.hidden_outputs[i]
                    hd = d_output * saved_w_output[i] * h * (1 - h)
                    hidden_deltas.append(hd)

                for i in range(2):
                    self.w_output[i] += self.lr * d_output * self.hidden_outputs[i]
                self.b_output += self.lr * d_output

                for i in range(2):
                    for j in range(len(inputs)):
                        self.w_hidden[i][j] += self.lr * hidden_deltas[i] * inputs[j]
                    self.b_hidden[i] += self.lr * hidden_deltas[i]
```

```python
net = TwoLayerNetwork(learning_rate=2.0)
net.train(xor_data, epochs=10000)
for inputs, expected in xor_data:
    result = net.forward(inputs)
    predicted = 1 if result >= 0.5 else 0
    print(f"  {inputs} -> {result:.4f} (rounded: {predicted}, expected {expected})")
```

यह चरण 4 के साथ दो महत्वपूर्ण अंतर है। सबसे पहले, सिग्मोइड ने चरण-उप कार्य को बदल दियाः यह समतल है, इसलिए एक डिग्री है।`train`方法将误差从输出层反向传到隐藏层 (Hidden Layer) से, प्रत्येक भार के अनुसार, त्रुटि के योगदान के अनुपात में, वजन समायोजित करें।

यह कक्षा 03 के लिए बनाया गया है।`d_output`和 `hidden_deltas`                                                                                                                                                                                                                                                              

## 实际应用(इसे उपयोग करें)

刚才从零实现的功能, एक बार में आयात करके प्राप्त करने में सक्षम हैः

```python
from sklearn.linear_model import Perceptron as SkPerceptron
import numpy as np

X = np.array([[0,0],[0,1],[1,0],[1,1]])
y = np.array([0, 0, 0, 1])

clf = SkPerceptron(max_iter=100, tol=1e-3)
clf.fit(X, y)
print([clf.predict([x])[0] for x in X])
```

बस 5 पंक्तियाँ चाहिए.`Perceptron`类做的是同一件事──sklearn 版本还提供收检查、多种损失函数(Loss Function) और稀疏输入支持, लेकिन मूल चक्र बिल्कुल समान हैः मांग权和、应用阶跃函数、出错时更新权重──

वास्तविक अंतर वर्तमान में आकार पर प्रकट होता है। उत्पादन वातावरण के नेटवर्क में निम्नलिखित परिवर्तन होंगेः

- 阶跃 फ़ंक्शन को सिग्मोइड 修正线性单元 (Relified Linear Unit, ReLU) या अन्य平滑 सक्रिय फ़ंक्शन के रूप में बदल दिया गया
- 通过反向传播自动学习权重 (अंतर्राष्ट्रीय शिक्षा के लिए स्वैच्छिक शिक्षा का अधिकार)
- 网络层数增加:3层,10层100层以上
- 基本原理不变: प्रत्येक स्तर से ऊपर के स्तर के आउटपुट में नया गुण बनाएं

单个感知机只能画直线――它们堆叠起来,就能画出任意形――

## 交付成果(जहाज यह)

本课产出:
- `outputs/skill-perceptron.md`: एकल या बहुस्तरीय संरचनाओं का उपयोग करने के लिए कौशल दस्तावेज का वर्णन करें

## 练习(अनुশীলन)

1. ️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️
2. 修改 Perceptron 类,记录每训轮次(एपॉच) के निर्णय सीमा$w_1 x_1 + w_2 x_2 + b = 0$)― मुद्रण प्रशिक्षण और 门时这条直线如何移动──
3.  एक संज्ञानात्मक मशीन का निर्माण करें जिसमें 3 इनपुट हों, केवल उनमें से कम से कम 2 इनपुट 1  के लिए हों और 1  के लिए आउटपुट हों।

## 关键术语(की शर्तें)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 感知机（Perceptron） | “一个仿真神经元” | 线性分类器：计算输入与权重的点积，加上偏置，再通过阶跃函数 |
| 权重（Weight） | “输入有多重要” | 缩放每个输入对决策贡献的乘数 |
| 偏置（Bias） | “阈值” | 移动决策边界的常数，使感知机即使在输入全为零时也能激活 |
| 激活函数（Activation Function） | “把数值压缩一下的东西” | 应用于加权和之后的函数：感知机使用阶跃函数，现代网络使用 Sigmoid/ReLU |
| 线性可分（Linearly Separable） | “可以画一条线把它们分开” | 一个超平面就能将各类别完全分开的数据集性质 |
| XOR 问题（XOR Problem） | “感知机做不到的事” | 证明单层网络无法学会线性不可分的函数 |
| 决策边界（Decision Boundary） | “分类器改变判断的位置” | 将输入空间划分为两个类别的超平面 $w \cdot x + b = 0$ |
| 多层感知机（Multi-Layer Perceptron，MLP） | “真正的神经网络” | 分层堆叠的感知机，每一层的输出作为下一层的输入 |

## 延伸阅读( आगे पढ़ना)

- फ्रैंक रोसेनब्लेट,感知机:大脑信息储存与组织的概率模型 (मस्तिष्क में सूचना भंडारण और संगठन के लिए एक संभावनावादी मॉडल)
- मिन्स्की वेंपेपर्ट,感知机) (प्रतिक्रिया) (1969): सबूत एकल स्तरीय नेटवर्क XOR  समस्या का समाधान नहीं कर सकता है
- माइकल नीलसन,神经网络与深度学习(निरोगिक नेटवर्क और गहन शिक्षा)第 1 章 (http://neuralnetworksanddeeplearning.com/): निःशुल्क ऑनलाइन पढ़ने, एक उत्कृष्ट दृश्यता तरीके से व्याख्या कैसे संज्ञानात्मक मशीनों नेटवर्क बनाने के लिए
