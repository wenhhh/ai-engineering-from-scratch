# 链式法则与自动微分(链 नियम और स्वचालित विभेदन)

> प्रत्येक व्यक्ति जो सीखने में सक्षम है, उसके पीछे से सभी अनौपचारिक नियम हैं।

**Type:** Build
**Language:**पायथन
**Prerequisites:** 阶段 1，第 04 课（导数与梯度（Derivatives & Gradients））
**Time:** 约 90 分钟

## 学习目标 (शिक्षा उद्देश्य)

- 构建最小自动求导(Autograd) इंजन, उपयोग करें मूल्य 类记录运算,并通过反向模式自动微分(反向模式自动微分(反向模式自动调用) गणना梯度
- प्रयोग拓排序 (Topological Sort),实现计算图 (Computational Graph) के पूर्ववर्ती गणना और विपरीतवर्ती प्रसार
-  केवल शून्य से प्राप्त करने के लिए स्वचालित मांग इंजन का उपयोग करके, बहुस्तरीय संज्ञानात्मक मशीन का निर्माण करें
- प्रयोग संख्या मूल्य सीमित भिन्नता (अंत अंतर) करने के लिए आयाम जाँच (ग्रेडिएंट जांच) , सत्यापन स्वचालित लघु अंतर की सत्यता

##  समस्या को हल करना

आप सरल फ़ंक्शन के निर्देशांक की तलाश कर रहे हैं। लेकिन तंत्रिका नेटवर्क एक सरल फ़ंक्शन नहीं है, बल्कि सैकड़ों फ़ंक्शन का एक जटिल हैः रैंक गुणाकार, अतिरिक्त परिधि, सक्रिय फ़ंक्शन का पुनः उपयोग, रैंक गुणाकार, सॉफ्टमैक्स,交叉 हानि (Cross-Entropy Loss)  आउटपुट फ़ंक्शन सेट फ़ंक्शन पुनः सेट फ़ंक्शन का परिणाम है।

 प्रशिक्षण नेटवर्क को प्रत्येक भारोत्तोलन के लिए हानि की मांग करनी होती है️ लाखों मापदंडों के सामने, हाथ से गणना पूरी नहीं हो सकती; संख्यात्मक विधि के साथ गणना करना बहुत धीमा है️

链式法则提供数学依据, स्वचालित微分提供计算算法── दोनों संयोजन, किसी भी प्रकार के जटिल कार्य पर सटीक तरंग गणना कर सकते हैं, समय के एक बार पूर्ववर्ती गणना के लिए सही अनुपात में।

PyTorch、TensorFlow 和 JAX सभी इस आधार पर हैं।

## 核心概念 (कन्सेप्ट)

### 链式法则(链 नियम)

$y = f(g(x))$,则 $y$$x$导数为:

```math
\frac{dy}{dx} = \frac{dy}{dg} \cdot \frac{dg}{dx} = f'(g(x)) \cdot g'(x)
```

संकष्ट श्रृंखला के साथ-साथ प्रत्येक चक्र अपने स्वयं के स्थानीय दिशाओं का योगदान देगा

उदाहरण के लिएः$y = \sin(x^2)$

```math
\begin{aligned}
g(x) &= x^2 \qquad & g'(x) &= 2x \\
f(g) &= \sin(g) \qquad & f'(g) &= \cos(g) \\[4pt]
\frac{dy}{dx} &= \cos(x^2) \cdot 2x
\end{aligned}
```

复合层数增加时,链条也随之延长:

```math
\begin{aligned}
y &= f(g(h(x))) \\[4pt]
\frac{dy}{dx} &= f'(g(h(x))) \cdot g'(h(x)) \cdot h'(x)
\end{aligned}
```

तंत्रिका नेटवर्क की प्रत्येक परत, इस कड़ी का एक हिस्सा है।

### 计算图(गणितीय ग्राफ)

計算圖把链式法则可視化: प्रत्येक परिचालन एक नोड के अनुरूप है।

**前向计算（Forward Pass）：计算数值**

```mermaid
graph TD
    x1["x1 = 2"] --> mul["* 乘法（Multiply）"]
    x2["x2 = 3"] --> mul
    mul -->|"a = 6"| add["+ 加法（Add）"]
    b["b = 1"] --> add
    add -->|"c = 7"| relu["relu"]
    relu -->|"y = 7"| y["输出 y"]
```

**反向传播（Backward Pass）：计算梯度**

```mermaid
graph TD
    dy["dy/dy = 1"] -->|"c>0，因此 relu'(c)=1"| dc["dy/dc = 1"]
    dc -->|"dc/da = 1"| da["dy/da = 1"]
    dc -->|"dc/db = 1"| db["dy/db = 1"]
    da -->|"da/dx1 = x2 = 3"| dx1["dy/dx1 = 3"]
    da -->|"da/dx2 = x1 = 2"| dx2["dy/dx2 = 2"]
```

प्रतिवर्ती प्रसारण में प्रत्येक खंड में प्रयुक्त श्रृंखला विधि में, तरंग को आउटपुट से आउटपुट तक पहुँचाएं।

### 前向模式与反向模式 (पूर्ववर्ती मोड बनाम उल्टा मोड)

गणना में संबद्ध विधि का प्रयोग करने के दो तरीके हैं।

**前向模式（Forward Mode）**से इनपुट-आउट-आउट,将导数向前传播──先设置 $dx/dx = 1$, फिर से प्रत्येक परिचालन के माध्यम से, यह कम इनपुट, अधिक आउटपुट की स्थिति के लिए उपयुक्त है।

```text
前向模式（Forward Mode）：以 dx/dx = 1 为种子，向前传播

  x = 2       (dx/dx = 1)
  a = x^2     (da/dx = 2x = 4)
  y = sin(a)  (dy/dx = cos(a) * da/dx = cos(4) * 4 = -2.615)
```

**反向模式（Reverse Mode）**से आउटपुट आउटपुट,将梯度向后传播──先设置 $dy/dy = 1$, पुनःउपक्रम द्वारा विभिन्न परिचालनों. यह अधिक इनपुट, कम आउटपुट की स्थिति के लिए उपयुक्त है.

```text
反向模式（Reverse Mode）：以 dy/dy = 1 为种子，向后传播

  y = sin(a)  (dy/dy = 1)
  a = x^2     (dy/da = cos(a) = cos(4) = -0.654)
  x = 2       (dy/dx = dy/da * da/dx = -0.654 * 4 = -2.615)
```

तंत्रिका नेटवर्क में लाखों इनपुट हैं, लेकिन केवल एक आउटपुट है।

| 模式 | 种子 | 方向 | 适用情况 |
|------|------|-----------|-----------|
| 前向模式（Forward Mode） | $dx_i/dx_i = 1$ | 从输入到输出 | 输入少、输出多 |
| 反向模式（Reverse Mode） | $dy/dy = 1$ | 从输出到输入 | 输入多、输出少，例如神经网络 |

### उपयोग करने के लिए偶数实现前向模式 (आगे के मोड के लिए दोहरे संख्या)

借助对偶数 (Duple Numbers), पूर्ववर्ती मोड बहुत ही सरल रूप से प्राप्त किया जा सकता है।$a + b\epsilon$, उनमें से $\epsilon^2 = 0$

```text
对偶数（Dual Number）：（数值，导数）

(2, 1) 表示：数值为 2，对 x 的导数为 1

算术运算规则：
  (a, a') + (b, b') = (a+b, a'+b')
  (a, a') * (b, b') = (a*b, a'*b + a*b')
  sin(a, a')         = (sin(a), cos(a)*a')
```

इनपुट चर की निर्देशांक को 1 पर सेट करें, निर्देशांक सूचना प्रत्येक संचरण के माध्यम से स्वचालित रूप से प्रसारित हो जाएगी।

### 构建自动求导引擎(ऑटोग्राड इंजन)

स्वयंचलित निर्देशित इंजन को तीन भागों की आवश्यकता होती हैः

1. **数值封装（Value Wrapping）。**प्रत्येक संख्या को वस्तु में ढाँककर, संख्यात्मक मूल्य और उसके स्तर को संरक्षित करना।
2. **计算图记录（Graph Recording）。**प्रत्येक परिचालन रिकॉर्ड प्रविष्टि, तथा गणना स्थानिक स्तर का कार्य
3. **反向传播（Backward Pass）。**प्रत्येक खंड में प्रयुक्त श्रृंखला विधि पर पुनः क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, क्रमबद्ध, और अन्य अन्य अन्य अन्य अन्य अन्य अन्य अन्य

पिटॉर्च की `autograd`यह सब सही है।`torch.Tensor`类封装数值; सेटिंग `requires_grad=True`时记录运算;调用 `.backward()`时计算梯度――

### PyTorch स्वयंचलित रूप से निर्देशित (अटोग्राड) का आंतरिक तंत्र

जब आप लिखते हैं इस तरह के PyTorch कोड समयः

```python
x = torch.tensor(2.0, requires_grad=True)
y = x ** 2 + 3 * x + 1
y.backward()
print(x.grad)  # 7.0 = 2*x + 3 = 2*2 + 3
```

पिटर्च 内部会:

1. `x` एक सेटअप बनाएँ `requires_grad=True``Tensor`节点
2. प्रत्येक बार运算`**``*``+`) सभी नए नोट बनाएँ, और गणना फ़ंक्शन का रिकॉर्ड करें
3. 调用 `y.backward()`, रिकॉर्ड किए गए गणना के अनुसार प्रतिकूल मोड स्वचालित रूप से घटाना
4. प्रत्येक बिंदु के `grad_fn`计算局部梯度,并把梯度传给父节点
5. 通过加法将梯度累积到 `.grad`属性中, बजाय ओवर盖旧值

यह एक गतिशील चित्र है, जिसे परिभाषित किया गया है। प्रत्येक बार पहले से गणना की जाती है।

```figure
chain-rule
```

## 动手构建(इसे बनाएं)

### 第 1 步:मूल्य 类

```python
class Value:
    def __init__(self, data, children=(), op=''):
        self.data = data
        self.grad = 0.0
        self._backward = lambda: None
        self._prev = set(children)
        self._op = op

    def __repr__(self):
        return f"Value(data={self.data:.4f}, grad={self.grad:.4f})"
```

प्रत्येक `Value`保存数值、梯度(初始为零)、反向计算函数, तथा इस मूल्य के उप-节点 के संदर्भ में संदर्भित करने के लिए

### चरण 2: समर्थन स्तर अनुवर्ती का कार्य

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

    def relu(self):
        out = Value(max(0, self.data), (self,), 'relu')
        def _backward():
            self.grad += (1.0 if out.data > 0 else 0.0) * out.grad
        out._backward = _backward
        return out
```

प्रत्येक परिचालन एक बंद करो, गणना करने के लिए जिम्मेदार है, और एक से अधिक के लिए जिम्मेदार है।`out.grad`)。 उपयोग `+=`, एक ही मूल्य में कई संचालन में भाग लेने की स्थिति को संभालने के लिए है।

### 第 3 步:反向传播 (पछाड़ के लिए पास)

```python
    def backward(self):
        topo = []
        visited = set()
        def build_topo(v):
            if v not in visited:
                visited.add(v)
                for child in v._prev:
                    build_topo(child)
                topo.append(v)
        build_topo(self)

        self.grad = 1.0
        for v in reversed(topo):
            v._backward()
```

拓排序 सुनिश्चित करें कि प्रत्येक节点 के gradient का गणना पूर्ण होने के बाद, केवल इसके subsequently node को प्रसारित करना जारी रखें।$dy/dy = 1$)。

### चौथा चरण: पूरक इंजन की आवश्यकता के अन्य परिचालन

基础 मूल्य 类支持加法、乘法和 rel relū―― वास्तविक स्वयंचलित मांग इंजन को भी अधिक संचालन की आवश्यकता होती है―― निम्नलिखित संचालन तंत्रिका नेटवर्क के निर्माण का समर्थन करने के लिए पर्याप्त हैंः

```python
    def __neg__(self):
        return self * -1

    def __sub__(self, other):
        return self + (-other)

    def __radd__(self, other):
        return self + other

    def __rmul__(self, other):
        return self * other

    def __rsub__(self, other):
        return other + (-self)

    def __pow__(self, n):
        out = Value(self.data ** n, (self,), f'**{n}')
        def _backward():
            self.grad += n * (self.data ** (n - 1)) * out.grad
        out._backward = _backward
        return out

    def __truediv__(self, other):
        return self * (other ** -1) if isinstance(other, Value) else self * (Value(other) ** -1)

    def exp(self):
        import math
        e = math.exp(self.data)
        out = Value(e, (self,), 'exp')
        def _backward():
            self.grad += e * out.grad
        out._backward = _backward
        return out

    def log(self):
        import math
        out = Value(math.log(self.data), (self,), 'log')
        def _backward():
            self.grad += (1.0 / self.data) * out.grad
        out._backward = _backward
        return out

    def tanh(self):
        import math
        t = math.tanh(self.data)
        out = Value(t, (self,), 'tanh')
        def _backward():
            self.grad += (1 - t ** 2) * out.grad
        out._backward = _backward
        return out
```

**各项运算的作用：**

| 运算 | 反向计算规则 | 用途 |
|-----------|--------------|---------|
| `__sub__` | 复用加法与取负运算 | 损失计算（pred - target） |
| `__pow__` | $n \cdot x^{n-1}$ | 多项式激活函数、均方误差（MSE，$\text{error}^2$） |
| `__truediv__` | 复用乘法与 pow(-1) | 归一化（Normalization）、学习率缩放 |
| `exp` | $\exp(x) \cdot \text{upstream}$ | Softmax、对数似然（Log-Likelihood） |
| `log` | $(1/x) \cdot \text{upstream}$ | 交叉熵损失、对数概率 |
| `tanh` | $(1 - \tanh^2) \cdot \text{upstream}$ | 经典激活函数（Activation Function） |

यहाँ की कुंजी है पुनः उपयोगः`__sub__`和 `__truediv__`                                                                                                                                                                                                                                                              

### 第5 步: शून्य से निर्माण लघु बहुस्तरीय संज्ञानात्मक मशीन (MLP)

पूर्ण मूल्य वर्ग है, यह तंत्रिका नेटवर्क का निर्माण करने में सक्षम है।

```python
import random

class Neuron:
    def __init__(self, n_inputs):
        self.w = [Value(random.uniform(-1, 1)) for _ in range(n_inputs)]
        self.b = Value(0.0)

    def __call__(self, x):
        act = sum((wi * xi for wi, xi in zip(self.w, x)), self.b)
        return act.tanh()

    def parameters(self):
        return self.w + [self.b]

class Layer:
    def __init__(self, n_inputs, n_outputs):
        self.neurons = [Neuron(n_inputs) for _ in range(n_outputs)]

    def __call__(self, x):
        return [n(x) for n in self.neurons]

    def parameters(self):
        return [p for n in self.neurons for p in n.parameters()]

class MLP:
    def __init__(self, sizes):
        self.layers = [Layer(sizes[i], sizes[i+1]) for i in range(len(sizes)-1)]

    def __call__(self, x):
        for layer in self.layers:
            x = layer(x)
        return x[0] if len(x) == 1 else x

    def parameters(self):
        return [p for layer in self.layers for p in layer.parameters()]
```

`Neuron`计算 `tanh(w1*x1 + w2*x2 + ... + b)``Layer`यह एक समूह के तंत्रिकाओं है,`MLP`एक से अधिक परतें ढेर हो जाएंगी।`Value`, अतः调用`loss.backward()`तब प्रत्येक तत्व में आयाम फैल जाएगा।

**在异或（XOR）数据上训练：**

```python
random.seed(42)
model = MLP([2, 4, 1])  # 2 inputs, 4 hidden neurons, 1 output

xs = [[0, 0], [0, 1], [1, 0], [1, 1]]
ys = [-1, 1, 1, -1]  # XOR pattern (using -1/1 for tanh)

for step in range(100):
    preds = [model(x) for x in xs]
    loss = sum((p - y) ** 2 for p, y in zip(preds, ys))

    for p in model.parameters():
        p.grad = 0.0
    loss.backward()

    lr = 0.05
    for p in model.parameters():
        p.data -= lr * p.grad

    if step % 20 == 0:
        print(f"step {step:3d}  loss = {loss.data:.4f}")

print("\nPredictions after training:")
for x, y in zip(xs, ys):
    print(f"  input={x}  target={y:2d}  pred={model(x).data:6.3f}")
```

यही है माइक्रोग्रेडः शुद्ध पायथन एवं स्वचालित रूप से पूर्ण तंत्रिका नेटवर्क प्रशिक्षण चक्र को प्राप्त करने के लिए।

### 第 6 步:梯度检查 (ग्रेडिएंट जांच)

 स्वचालित लघुक्रम को सही कैसे प्राप्त किया जाए? परिणाम को संख्यात्मक निर्देशांक से तुलना करें, यह है कि डिग्री जांच।

```python
def gradient_check(build_expr, x_val, h=1e-7):
    x = Value(x_val)
    y = build_expr(x)
    y.backward()
    autodiff_grad = x.grad

    y_plus = build_expr(Value(x_val + h)).data
    y_minus = build_expr(Value(x_val - h)).data
    numerical_grad = (y_plus - y_minus) / (2 * h)

    diff = abs(autodiff_grad - numerical_grad)
    return autodiff_grad, numerical_grad, diff
```

एक जटिल अभिव्यक्ति के साथ परीक्षण करने के लिएः

```python
def expr(x):
    return (x ** 3 + x * 2 + 1).tanh()

ad, num, diff = gradient_check(expr, 0.5)
print(f"Autodiff:  {ad:.8f}")
print(f"Numerical: {num:.8f}")
print(f"Difference: {diff:.2e}")
# Difference should be < 1e-5
```

नए विकास के दौरान, तहखाने की जांच अपरिहार्य है। यदि विपरीत दिशा में प्रसारण में त्रुटि है, तो संख्यात्मक मूल्य जांच इसे पाया जा सकता है।

**什么时候使用梯度检查：**

| 场景 | 是否进行梯度检查 |
|-----------|-------------------|
| 为自动求导引擎增加新运算 | 是，每次都要检查 |
| 调试无法收敛的训练循环 | 是，先检查梯度 |
| 生产训练 | 否，太慢，每个参数需要两次前向计算 |
| 自动求导代码的单元测试（Unit Test） | 是，应自动执行 |

### 第7 步:与手算结果核对

```python
x1 = Value(2.0)
x2 = Value(3.0)
a = x1 * x2          # a = 6.0
b = a + Value(1.0)    # b = 7.0
y = b.relu()          # y = 7.0

y.backward()

print(f"y = {y.data}")          # 7.0
print(f"dy/dx1 = {x1.grad}")   # 3.0 (= x2)
print(f"dy/dx2 = {x2.grad}")   # 2.0 (= x1)
```

् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् `y = relu(x1*x2 + 1)`由于 `x1*x2 + 1 = 7 > 0`,relu में इस स्थान पर समान है और समान है
`dy/dx1 = x2 = 3`,`dy/dx2 = x1 = 2` इंजन के परिणाम हाथ के हिसाब से मेल खाते हैं

## 实际使用(इसे उपयोग करें)

### 核对

```python
import torch

x1 = torch.tensor(2.0, requires_grad=True)
x2 = torch.tensor(3.0, requires_grad=True)
a = x1 * x2
b = a + 1.0
y = torch.relu(b)
y.backward()

print(f"PyTorch dy/dx1 = {x1.grad.item()}")  # 3.0
print(f"PyTorch dy/dx2 = {x2.grad.item()}")  # 2.0
```

梯度一致──आपका इंजन और पायटॉर्च  उसी परिणाम को प्राप्त करते हैं, क्योंकि एक ही गणितीय विधि का उपयोग किया जाता हैः श्रृंखला विधि के माध्यम से विपरीत मोड को स्वचालित रूप से छोटा करना।

### अधिक जटिल अभिव्यक्ति

```python
a = Value(2.0)
b = Value(-3.0)
c = Value(10.0)
f = (a * b + c).relu()  # relu(2*(-3) + 10) = relu(4) = 4

f.backward()
print(f"df/da = {a.grad}")  # -3.0 (= b)
print(f"df/db = {b.grad}")  #  2.0 (= a)
print(f"df/dc = {c.grad}")  #  1.0
```

## 交付成果(जहाज यह)

本课产出:
- `outputs/skill-autodiff.md`: निर्माण और स्वयं-निर्देश प्रणाली के परीक्षण के लिए कौशल
- `code/autodiff.py`: विस्तारित होने योग्य न्यूनतम स्वयंचलित मांग इंजन

इस में निर्मित मूल्य वर्ग, चरण 3 तंत्रिका नेटवर्क प्रशिक्षण चक्र का आधार है।

## 练习(अनुশীলन)

1. 类添加值 `__pow__`, उसे समर्थन`x ** n`验证 $\frac{d}{dx}(x^3)$$x=2$时等于 `12.0`

2. 添加激活函数 `tanh`验证 $\tanh'(0) = 1$, तथा $\tanh'(2) = 0.0707$(असमान मूल्य)

3. एकल तंत्रिकाओं के लिए गणना का चित्रण`y = relu(w1*x1 + w2*x2 + b)`计算全部五个梯度,并与 PyTorch 核对──

4. उपयोग करने के लिए आंशिक संख्या को प्राप्त करने के लिए पूर्ववर्ती मोड स्वचालित लघु分---create`Dual`类, सत्यापन यह विपरीत मोड इंजन के साथ एक ही दिशा देता है

### 提示(सूझाव)

**练习 1。** `Value`मध्य परिभाषित किया गया है `__pow__` इसे पढ़ें `_backward`, पुष्टि यह प्रसारण के लिए लागू किया गया है .$n x^{n-1}$运行 `x = Value(2.0)``y = x ** 3``y.backward()`,`x.grad`👉 12.0  होना चाहिए

**练习 2。**`_backward`中使用 $\tanh'(x) = 1 - \tanh(x)^2$ अपने ही सीमित अंतर के साथ $\frac{\tanh(x + h) - \tanh(x - h)}{2h}$                                                                                       $x = 0$和 $x = 2$处必须一致――

**练习 3。**उपयोग `Value`वस्तु निर्माण`w1*x1 + w2*x2 + b`, आवेदन`relu`, पुनः प्रयोग`backward`                                                                                                                                                                                                                                                              `relu`के प्रवेश के लिए सही,`w1` के समान `x1`यदि 负 हो तो सभी ५ डिग्री समान रूप से ० हो

**练习 4。**प्रत्येक में`Dual`मध्य भंडारण एक संख्यात्मक मूल्य और एक निर्देशांक, गुणा प्रयोग गुणा विधि $(a, a')(b, b') = (ab, a'b + ab')$ इनपुट की दिशाओं का मान 1 है, जो एक ही फ़ंक्शन के परिणाम की तुलना में विपरीत मोड इंजन से प्राप्त होती है `x.grad`

## 关键术语(की शर्तें)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 链式法则（Chain Rule） | “把导数乘起来” | 复合函数的导数等于各函数在相应位置的局部导数之积 |
| 计算图（Computational Graph） | “网络结构图” | 一张有向无环图，节点表示运算，边传递前向数值或反向梯度 |
| 前向模式（Forward Mode） | “把导数往前推” | 从输入向输出传播导数的自动微分方式，每个输入变量需要遍历一次 |
| 反向模式（Reverse Mode） | “反向传播” | 从输出向输入传播梯度的自动微分方式，每个输出变量需要遍历一次 |
| 自动求导（Autograd） | “自动算梯度” | 记录数值上的运算、构建计算图，并通过链式法则计算精确梯度的系统 |
| 对偶数（Dual Numbers） | “数值加上导数” | 形如 $a + b\epsilon$（$\epsilon^2 = 0$）的数，使算术运算能够携带导数信息 |
| 拓扑排序（Topological Sort） | “按依赖顺序排列” | 将图节点排序，使每个节点都位于它依赖的所有节点之后，这是正确传播梯度的前提 |
| 梯度累积（Gradient Accumulation） | “相加，不覆盖” | 一个值被多个运算使用时，它的梯度等于各条路径传来的梯度贡献之和 |
| 动态图（Dynamic Graph） | “运行时定义” | 每次前向计算重新构建的计算图，允许在模型内部使用 Python 控制流，PyTorch 就采用这种方式 |
| 梯度检查（Gradient Checking） | “用数值方法核验” | 将自动微分梯度与有限差分得到的数值梯度比较，验证正确性，是重要的调试手段 |
| 多层感知机（Multi-Layer Perceptron，MLP） | “有多个层的感知机” | 含一个或多个神经元隐藏层的网络；每个神经元先求加权和并加偏置，再应用激活函数 |
| 神经元（Neuron） | “加权求和，再激活” | 基本计算单元：$\text{output} = \text{activation}(w_1 x_1 + w_2 x_2 + \cdots + b)$，权重和偏置都是可学习参数 |

## 延伸阅读( आगे पढ़ना)

- [3Blue1Brown：反向传播的微积分（Backpropagation Calculus）](https://www.youtube.com/watch?v=tIeHLnjs5U8): दृश्यता से व्याख्या तंत्रिका नेटवर्क में संजाल नियम
- [PyTorch 自动求导机制（Autograd Mechanics）](https://pytorch.org/docs/stable/notes/autograd.html)वास्तविक प्रणाली का कार्यप्रणाली
- [机器学习中的自动微分：综述（Automatic Differentiation in Machine Learning: A Survey）](https://arxiv.org/abs/1502.05767): संपूर्ण का आंशिक विवरण
