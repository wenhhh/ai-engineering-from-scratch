# 建立自己的迷你框架(Build Your Own Mini Framework)

> आप नेरेन, लेयर, नेटवर्क, एंटी-वेरिएंट प्रसार, सक्रियण फ़ंक्शन, हानि फ़ंक्शन, अनुकूलन यंत्र, सहीकरण, आरंभिकरण और सीखने की दर को विनियमित कर दिया है, लेकिन वे अभी भी स्वतंत्र घटक हैं। अब उन्हें एक फ्रेमवर्क में जोड़ा जाएगा।

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 03 前面的全部课程（第 01-09 课）
**Time:** ~120 分钟

## 学习目标 (शिक्षा उद्देश्य)

- 构建完整的深度学习框架(约500 行),包含模块、线性、ReLU、Sigmoid、Dropout、BatchNorm、序列、损失函数、优化器和 DataLoader
- 解释 मॉड्यूल 抽象(आगे, पीछे, पैरामीटर), तथा क्यों चेंज ट्रेनिंग/ मूल्यांकन मोड की आवश्यकता है
- सभी घटकों को चलाने योग्य प्रशिक्षण चक्र में जोड़ना, प्रशिक्षण 4 स्तरीय नेटवर्क में भाग लेने के लिए
-                                                                                                                                                                                                                                                               

## 问题(प्रश्न)

十节课程 के निर्माण के मॉड्यूल विभिन्न फाइलों में फैले हुए हैंः यहाँ है `Value`类, वहाँ प्रशिक्षण चक्र है, अधिकार है एक और फ़ाइल में प्रारंभ, सीखने की दर को विनियमित करने और फिर से एक और स्थान पर।

框架解决的就是这个问题──PyTorch 提供 `nn.Module``nn.Sequential``optim.Adam``DataLoader`, तथा उन्हें जोड़ने के लिए प्रशिक्षण चक्र मोड।`keras.Layer``keras.Sequential``keras.optimizers.Adam` वे जादू नहीं हैं, बल्कि संगठन के मॉडल हैं, आपको परिभाषित करते हैं, प्रशिक्षण देते हैं, नेटवर्क का मूल्यांकन करते हैं, हर बार हर बार फिर से लिंक तर्क को लिखने की आवश्यकता नहीं है

आप लगभग 500 行 पायथन 构建 समान चीज़ों                                                                                                                                                                                                                                                         

完成后,你会准确理解在 PyTorch 中写下 `model = nn.Sequential(...)`जब हुआ, क्यों अस्तित्व में है`model.train()`和 `model.eval()`, क्यों`optimizer.zero_grad()`आप सभी सामग्री को समझेंगे, क्योंकि यह सब आपके द्वारा बनाया गया है।

## 概念(कन्सेप्ट)

### मॉड्यूल 抽象( मॉड्यूल अमूर्त)

PyTorch के प्रत्येक स्तर के सभी विरासत में मिला है ।`nn.Module`❖ मॉड्यूल 有三项职责:

1. **forward()**: इनपुट के अनुसार गणना आउटपुट
2. **parameters()**: सभी प्रशिक्षण अधिकार वापस
3. **backward()**: गणना梯度,PyTorch द्वारा स्वचालित रूप से अनुरोध मार्गदर्शन(ऑटोग्राड) संसाधित, हम स्पष्ट रूप से पूरा

रैखिक परत मॉड्यूल है, RELU 激活是 मॉड्यूल है,随机失活层是 मॉड्यूल है,批归一化层也是 मॉड्यूल──它们有相同接口──

### अनुक्रमिक 容器(अनुक्रमिक कंटेनर)

`nn.Sequential`串联 मॉड्यूल──前向传播时,数据依次经过Module 1、Module 2、Module 3;反向传播时逆序处理──容器本身也是Module,也有前 (),参数也有前 (),参数也有后 (),这是组合模式,组合模式,组合模式,组合模式,组合模式,组合模式,组合模式,组合模式,组合模式,组合模式,组合模式,组合模式,组合模式,组合模式,组合模式,组合模式,组合模式,组合模式,组合模式,组合模式,组合模式,组合模式,组合模式,组合模式,组合模式,组合模式,组合模式,组合模式,组合模式,组合模式,组合模式,组合模式,组合模式,组合模式,组合模式,组合模式,组合模式,组合模式,组合模式,组合模式,组合模式,组合模式,组合模式,

### 训练与评估模式(शिक्षा बनाम मूल्यांकन मोड)

随机失活在训练时随机将神经元置零,评估时则全部放行――批归化在训练时用批统计,评估时用移动平均――`train()`和 `eval()` तरीके इन व्यवहारों को बदलने के लिए, प्रत्येक मॉड्यूल में होते हैं `training`标志──

### 优化器(अनुकूलन)

优化器根据梯度更新参数──SGD 执行 `param -= lr * grad`;Adam 维护动量和方差估计后更新──优化器 नहीं जानता है नेटवर्क संरचना, केवल देखा है पराव平 के पैरामीटर और उसके स्तर सूची──

### 数据加载器(DataLoader)

विभाजन दो महत्वपूर्ण कारणों से होता है। पहला, बड़ी समस्या में पूरा डेटा सेट एक बार में भण्डारण में नहीं डाला जा सकता है। दूसरा, छोटे मात्रा के स्तर में कमी से शोर का परिचय होता है, जिससे भागने वाले स्थान पर न्यूनतम मूल्य प्राप्त होता है।

### 框架架构(फ्रेमवर्क आर्किटेक्चर)

```mermaid
graph TD
    subgraph "模块（Modules）"
        Linear["Linear<br/>W*x + b"]
        ReLU["ReLU<br/>max(0, x)"]
        Sigmoid["Sigmoid<br/>1/(1+e^-x)"]
        Dropout["Dropout<br/>随机置零掩码"]
        BatchNorm["BatchNorm<br/>归一化激活值"]
    end

    subgraph "容器（Containers）"
        Sequential["Sequential<br/>串联模块"]
    end

    subgraph "损失函数（Loss Functions）"
        MSE["MSELoss<br/>(pred - target)^2"]
        BCE["BCELoss<br/>二元交叉熵"]
    end

    subgraph "优化器（Optimizers）"
        SGD["SGD<br/>param -= lr * grad"]
        Adam["Adam<br/>自适应矩估计"]
    end

    subgraph "数据（Data）"
        DataLoader["DataLoader<br/>分批与打乱"]
    end

    Sequential --> |"包含"| Linear
    Sequential --> |"包含"| ReLU
    Sequential --> |"前向/反向传播"| MSE
    SGD --> |"更新"| Sequential
    DataLoader --> |"提供数据"| Sequential
```

### 训练循环(प्रशिक्षण लूप)

```mermaid
sequenceDiagram
    participant DL as 数据加载器（DataLoader）
    participant M as 模型（Model）
    participant L as 损失（Loss）
    participant O as 优化器（Optimizer）

    loop 每个训练轮次
        DL->>M: 一批输入
        M->>M: 前向传播（逐层）
        M->>L: 预测
        L->>L: 计算损失
        L->>M: 反向传播（梯度）
        M->>O: 参数与梯度
        O->>M: 更新后的参数
        O->>O: 梯度清零
    end
```

### 模块层级(मॉड्यूल पदानुक्रम)

```mermaid
classDiagram
    class Module {
        +forward(x)
        +backward(grad)
        +parameters()
        +train()
        +eval()
    }

    class Linear {
        -weights
        -biases
        +forward(x)
        +backward(grad)
    }

    class ReLU {
        +forward(x)
        +backward(grad)
    }

    class Sequential {
        -modules[]
        +forward(x)
        +backward(grad)
        +parameters()
    }

    Module <|-- Linear
    Module <|-- ReLU
    Module <|-- Sequential
    Sequential *-- Module
```

```figure
gradient-clipping
```

## 动手实现(यह निर्माण)

### 步骤 1: मॉड्यूल 基类(चरण 1: मॉड्यूल बेस क्लास)

प्रत्येक स्तर को एक अमूर्त इंटरफेस प्राप्त करना चाहिए।

```python
class Module:
    def __init__(self):
        self.training = True

    def forward(self, x):
        raise NotImplementedError

    def backward(self, grad):
        raise NotImplementedError

    def parameters(self):
        return []

    def train(self):
        self.training = True

    def eval(self):
        self.training = False
```

### 步骤 2: रैखिक 层(चरण 2: रैखिक परत)

基本构建模块──保存权重和偏置,前向计算 Wx + b,反向计算权重与输入梯度──

```python
import math
import random


class Linear(Module):
    def __init__(self, fan_in, fan_out):
        super().__init__()
        std = math.sqrt(2.0 / fan_in)
        self.weights = [[random.gauss(0, std) for _ in range(fan_in)] for _ in range(fan_out)]
        self.biases = [0.0] * fan_out
        self.weight_grads = [[0.0] * fan_in for _ in range(fan_out)]
        self.bias_grads = [0.0] * fan_out
        self.fan_in = fan_in
        self.fan_out = fan_out
        self.input = None

    def forward(self, x):
        self.input = x
        output = []
        for i in range(self.fan_out):
            val = self.biases[i]
            for j in range(self.fan_in):
                val += self.weights[i][j] * x[j]
            output.append(val)
        return output

    def backward(self, grad):
        input_grad = [0.0] * self.fan_in
        for i in range(self.fan_out):
            self.bias_grads[i] += grad[i]
            for j in range(self.fan_in):
                self.weight_grads[i][j] += grad[i] * self.input[j]
                input_grad[j] += grad[i] * self.weights[i][j]
        return input_grad

    def parameters(self):
        params = []
        for i in range(self.fan_out):
            for j in range(self.fan_in):
                params.append((self.weights, i, j, self.weight_grads))
            params.append((self.biases, i, None, self.bias_grads))
        return params
```

### 步骤 3:激活模块(चरण 3: सक्रियण मॉड्यूल)

ReLU、Sigmoid 和 Tanh  को मॉड्यूल के रूप में प्राप्त करना, प्रत्येक कैशवॉश के लिए आवश्यक सूचनाओं का प्रसार करना

```python
class ReLU(Module):
    def __init__(self):
        super().__init__()
        self.mask = None

    def forward(self, x):
        self.mask = [1.0 if v > 0 else 0.0 for v in x]
        return [max(0.0, v) for v in x]

    def backward(self, grad):
        return [g * m for g, m in zip(grad, self.mask)]


class Sigmoid(Module):
    def __init__(self):
        super().__init__()
        self.output = None

    def forward(self, x):
        self.output = []
        for v in x:
            v = max(-500, min(500, v))
            self.output.append(1.0 / (1.0 + math.exp(-v)))
        return self.output

    def backward(self, grad):
        return [g * o * (1 - o) for g, o in zip(grad, self.output)]


class Tanh(Module):
    def __init__(self):
        super().__init__()
        self.output = None

    def forward(self, x):
        self.output = [math.tanh(v) for v in x]
        return self.output

    def backward(self, grad):
        return [g * (1 - o * o) for g, o in zip(grad, self.output)]
```

### 步骤 4:Dropout 模块(चरण 4: ड्रॉप आउट मॉड्यूल)

 प्रशिक्षण समय के साथ तत्व शून्य में रखे जाएंगे, शेष तत्व 1/(1-p) के साथ प्रतिधारण के लिए अपेक्षित मूल्य में परिवर्तन नहीं करेगा।

```python
class Dropout(Module):
    def __init__(self, p=0.5):
        super().__init__()
        self.p = p
        self.mask = None

    def forward(self, x):
        if not self.training:
            return x
        self.mask = [0.0 if random.random() < self.p else 1.0 / (1 - self.p) for _ in x]
        return [v * m for v, m in zip(x, self.mask)]

    def backward(self, grad):
        if self.mask is None:
            return grad
        return [g * m for g, m in zip(grad, self.mask)]
```

### 步骤 5: बैचनॉर्म 模块(स्टेप 5: बैचनॉर्म मॉड्यूल)

प्रत्येक विशेषता के लिए बैच आयाम के साथ सक्रियण मूल्य को शून्य औसत मूल्य, इकाई-वैकड अंतर में वर्गीकृत किया जाएगा, और मूल्यांकन मोड का उपयोग करने वाले मोबाइल सांख्यिकी को बनाए रखा जाएगा।

```python
class BatchNorm(Module):
    def __init__(self, size, momentum=0.1, eps=1e-5):
        super().__init__()
        self.size = size
        self.gamma = [1.0] * size
        self.beta = [0.0] * size
        self.gamma_grads = [0.0] * size
        self.beta_grads = [0.0] * size
        self.running_mean = [0.0] * size
        self.running_var = [1.0] * size
        self.momentum = momentum
        self.eps = eps
        self.x_norm = None
        self.std_inv = None
        self.batch_input = None

    def forward_batch(self, batch):
        batch_size = len(batch)
        output_batch = []

        if self.training:
            mean = [0.0] * self.size
            for sample in batch:
                for j in range(self.size):
                    mean[j] += sample[j]
            mean = [m / batch_size for m in mean]

            var = [0.0] * self.size
            for sample in batch:
                for j in range(self.size):
                    var[j] += (sample[j] - mean[j]) ** 2
            var = [v / batch_size for v in var]

            self.std_inv = [1.0 / math.sqrt(v + self.eps) for v in var]

            self.x_norm = []
            self.batch_input = batch
            for sample in batch:
                normed = [(sample[j] - mean[j]) * self.std_inv[j] for j in range(self.size)]
                self.x_norm.append(normed)
                output = [self.gamma[j] * normed[j] + self.beta[j] for j in range(self.size)]
                output_batch.append(output)

            for j in range(self.size):
                self.running_mean[j] = (1 - self.momentum) * self.running_mean[j] + self.momentum * mean[j]
                self.running_var[j] = (1 - self.momentum) * self.running_var[j] + self.momentum * var[j]
        else:
            std_inv = [1.0 / math.sqrt(v + self.eps) for v in self.running_var]
            for sample in batch:
                normed = [(sample[j] - self.running_mean[j]) * std_inv[j] for j in range(self.size)]
                output = [self.gamma[j] * normed[j] + self.beta[j] for j in range(self.size)]
                output_batch.append(output)

        return output_batch

    def forward(self, x):
        result = self.forward_batch([x])
        return result[0]

    def backward(self, grad):
        if self.x_norm is None:
            return grad
        for j in range(self.size):
            self.gamma_grads[j] += self.x_norm[0][j] * grad[j]
            self.beta_grads[j] += grad[j]
        return [grad[j] * self.gamma[j] * self.std_inv[j] for j in range(self.size)]

    def parameters(self):
        params = []
        for j in range(self.size):
            params.append((self.gamma, j, None, self.gamma_grads))
            params.append((self.beta, j, None, self.beta_grads))
        return params
```

### 步骤 6: अनुक्रम 容器(चरण 6: अनुक्रम कंटेनर)

串联模块,前向左到右,反向右到左──

```python
class Sequential(Module):
    def __init__(self, *modules):
        super().__init__()
        self.modules = list(modules)

    def forward(self, x):
        for module in self.modules:
            x = module.forward(x)
        return x

    def backward(self, grad):
        for module in reversed(self.modules):
            grad = module.backward(grad)
        return grad

    def parameters(self):
        params = []
        for module in self.modules:
            params.extend(module.parameters())
        return params

    def train(self):
        self.training = True
        for module in self.modules:
            module.train()

    def eval(self):
        self.training = False
        for module in self.modules:
            module.eval()
```

### 步骤 7:损失函数(चरण 7: हानि फ़ंक्शन)

均方差 (MSE) 与二元交叉 (Binary Cross-Entropy) ∼ प्रत्येक लौट लौटने के लिए हानि,并提供 लौटने के लिए परत梯度 के पीछे लौटने के लिए) ∼

```python
class MSELoss:
    def __call__(self, predicted, target):
        self.predicted = predicted
        self.target = target
        n = len(predicted)
        self.loss = sum((p - t) ** 2 for p, t in zip(predicted, target)) / n
        return self.loss

    def backward(self):
        n = len(self.predicted)
        return [2 * (p - t) / n for p, t in zip(self.predicted, self.target)]


class BCELoss:
    def __call__(self, predicted, target):
        self.predicted = predicted
        self.target = target
        eps = 1e-7
        n = len(predicted)
        self.loss = 0
        for p, t in zip(predicted, target):
            p = max(eps, min(1 - eps, p))
            self.loss += -(t * math.log(p) + (1 - t) * math.log(1 - p))
        self.loss /= n
        return self.loss

    def backward(self):
        eps = 1e-7
        n = len(self.predicted)
        grads = []
        for p, t in zip(self.predicted, self.target):
            p = max(eps, min(1 - eps, p))
            grads.append((-t / p + (1 - t) / (1 - p)) / n)
        return grads
```

### 步骤 8:एसजीडी आदाम 优化器(स्टेप 8:एसजीडी आदाम अनुकूलक)

两者都收取参数列表,并根据梯度更新权重──

```python
class SGD:
    def __init__(self, parameters, lr=0.01):
        self.params = parameters
        self.lr = lr

    def step(self):
        for container, i, j, grad_container in self.params:
            if j is not None:
                container[i][j] -= self.lr * grad_container[i][j]
            else:
                container[i] -= self.lr * grad_container[i]

    def zero_grad(self):
        for container, i, j, grad_container in self.params:
            if j is not None:
                grad_container[i][j] = 0.0
            else:
                grad_container[i] = 0.0


class Adam:
    def __init__(self, parameters, lr=0.001, beta1=0.9, beta2=0.999, eps=1e-8):
        self.params = parameters
        self.lr = lr
        self.beta1 = beta1
        self.beta2 = beta2
        self.eps = eps
        self.t = 0
        self.m = [0.0] * len(parameters)
        self.v = [0.0] * len(parameters)

    def step(self):
        self.t += 1
        for idx, (container, i, j, grad_container) in enumerate(self.params):
            if j is not None:
                g = grad_container[i][j]
            else:
                g = grad_container[i]

            self.m[idx] = self.beta1 * self.m[idx] + (1 - self.beta1) * g
            self.v[idx] = self.beta2 * self.v[idx] + (1 - self.beta2) * g * g

            m_hat = self.m[idx] / (1 - self.beta1 ** self.t)
            v_hat = self.v[idx] / (1 - self.beta2 ** self.t)

            update = self.lr * m_hat / (math.sqrt(v_hat) + self.eps)

            if j is not None:
                container[i][j] -= update
            else:
                container[i] -= update

    def zero_grad(self):
        for container, i, j, grad_container in self.params:
            if j is not None:
                grad_container[i][j] = 0.0
            else:
                grad_container[i] = 0.0
```

### 步骤 9:DataLoader(Step 9: DataLoader)

डेटा को बटों में विभाजित करना, प्रत्येक दौर में क्रमबद्ध करना।

```python
class DataLoader:
    def __init__(self, data, batch_size=32, shuffle=True):
        self.data = data
        self.batch_size = batch_size
        self.shuffle = shuffle

    def __iter__(self):
        indices = list(range(len(self.data)))
        if self.shuffle:
            random.shuffle(indices)
        for start in range(0, len(indices), self.batch_size):
            batch_indices = indices[start:start + self.batch_size]
            batch = [self.data[i] for i in batch_indices]
            inputs = [item[0] for item in batch]
            targets = [item[1] for item in batch]
            yield inputs, targets

    def __len__(self):
        return (len(self.data) + self.batch_size - 1) // self.batch_size
```

### 步骤 10: प्रशिक्षण 4 层网络进行圆内外分类(चरण 10: वृत्त वर्गीकरण पर एक 4-परत नेटवर्क को प्रशिक्षित करें)

सभी सामग्री को जोड़नाः परिभाषित मॉडल, चयन हानि, चयन अनुकूलक, संचालन प्रशिक्षण चक्र

```python
def make_circle_data(n=500, seed=42):
    random.seed(seed)
    data = []
    for _ in range(n):
        x = random.uniform(-2, 2)
        y = random.uniform(-2, 2)
        label = 1.0 if x * x + y * y < 1.5 else 0.0
        data.append(([x, y], [label]))
    return data


def train():
    random.seed(42)

    model = Sequential(
        Linear(2, 16),
        ReLU(),
        Linear(16, 16),
        ReLU(),
        Linear(16, 8),
        ReLU(),
        Linear(8, 1),
        Sigmoid(),
    )

    criterion = BCELoss()
    optimizer = Adam(model.parameters(), lr=0.01)

    data = make_circle_data(500)
    split = int(len(data) * 0.8)
    train_data = data[:split]
    test_data = data[split:]

    loader = DataLoader(train_data, batch_size=16, shuffle=True)

    model.train()

    for epoch in range(100):
        total_loss = 0
        total_correct = 0
        total_samples = 0

        for batch_inputs, batch_targets in loader:
            batch_loss = 0
            for x, t in zip(batch_inputs, batch_targets):
                pred = model.forward(x)
                loss = criterion(pred, t)
                batch_loss += loss

                optimizer.zero_grad()
                grad = criterion.backward()
                model.backward(grad)
                optimizer.step()

                predicted_class = 1.0 if pred[0] >= 0.5 else 0.0
                if predicted_class == t[0]:
                    total_correct += 1
                total_samples += 1

            total_loss += batch_loss

        avg_loss = total_loss / total_samples
        accuracy = total_correct / total_samples * 100

        if epoch % 10 == 0 or epoch == 99:
            print(f"Epoch {epoch:3d} | Loss: {avg_loss:.6f} | Train Accuracy: {accuracy:.1f}%")

    model.eval()
    correct = 0
    for x, t in test_data:
        pred = model.forward(x)
        predicted_class = 1.0 if pred[0] >= 0.5 else 0.0
        if predicted_class == t[0]:
            correct += 1
    test_accuracy = correct / len(test_data) * 100
    print(f"\nTest Accuracy: {test_accuracy:.1f}% ({correct}/{len(test_data)})")

    return model, test_accuracy
```

## 实际应用(इसे उपयोग करें)

नीचे पायटॉर्च में आपके द्वारा बनाई गई सामग्री के समान प्रभाव हैंः

```python
import torch
import torch.nn as nn
from torch.utils.data import DataLoader, TensorDataset

model = nn.Sequential(
    nn.Linear(2, 16),
    nn.ReLU(),
    nn.Linear(16, 16),
    nn.ReLU(),
    nn.Linear(16, 8),
    nn.ReLU(),
    nn.Linear(8, 1),
    nn.Sigmoid(),
)

criterion = nn.BCELoss()
optimizer = torch.optim.Adam(model.parameters(), lr=0.01)

for epoch in range(100):
    model.train()
    for inputs, targets in dataloader:
        optimizer.zero_grad()
        predictions = model(inputs)
        loss = criterion(predictions, targets)
        loss.backward()
        optimizer.step()

    model.eval()
    with torch.no_grad():
        test_predictions = model(test_inputs)
```

 संरचना पूरी तरह से समानः`Sequential``Linear``ReLU``Sigmoid``BCELoss``Adam``zero_grad``backward``step``train``eval` प्रत्येक अवधारणा एक एक से应──区别在 PyTorch自动处理求导,无需在每个模块实现后退(),支持GPU,并经过多年优化──但基本结构相同──

अब जब आप PyTorch कोड देखेंगे, तो आप जानते होंगे कि हर पंक्ति में क्या हुआ है। इस तरह की समझ का निर्माण करना इस कक्षा का पूरा उद्देश्य है।

## 交付成果(जहाज यह)

本课产出:
- `outputs/prompt-framework-architect.md`: उपयोग फ्रेमवर्क抽象设计 तंत्र नेटवर्क संरचना के सुझाव शब्द

## 练习(अनुশীলन)

1. 添加用于 बहु वर्ग `SoftmaxCrossEntropyLoss`类,对预测执行软max、计算交叉损失,并处理组合后的反向传播――在3类螺旋数据集上测试――

2. ⇒ सुधारक में सीखने की दर को प्राप्त करना`set_lr()`方法,接入第09 课的余弦调调度──使用预热加余弦训练圆内外分类器,恒定学习率相比──

3.  为 क्रमबद्ध 添加 `save()`和 `load()`方法, सभी वज़न क्रमबद्ध JSON फ़ाइल में होगा 并重新加载──验证加载后的模型与原模型预测一致──

4.                                                                                                                                                                                                                                                               `weight_decay`参数, प्रत्येक चरण में वजन शून्य में संकुचन होगा।

5. सही छोटे बैच की तरफ़ से जमा जमा कर प्रति नमूना प्रशिक्षण चक्र का उपयोग करेंः सभी नमूने की तरफ़ से जमा करके फिर से बैच के आकार में विभाजित करें, एक बार अनुकूलक अद्यतन करें।

## 关键术语(की शर्तें)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 模块（Module） | “一个层” | 框架的基础抽象，任何具有 forward()、backward()、parameters() 的组件 |
| 顺序容器（Sequential） | “按顺序堆叠层” | 串联模块的容器，前向依次应用，反向逆序应用 |
| 前向传播（Forward Pass） | “运行网络” | 让输入按顺序经过各模块，计算输出 |
| 反向传播（Backward Pass） | “计算梯度” | 将损失梯度逆序传过各模块，计算参数梯度 |
| 参数（Parameters） | “可训练权重” | 网络中优化器可以更新的全部数值，包括权重和偏置 |
| 优化器（Optimizer） | “更新权重的东西” | 使用梯度更新参数的算法，实现 SGD、Adam 或其他规则 |
| 数据加载器（DataLoader） | “提供数据的东西” | 将数据集拆成批次的迭代器，可选地在各轮间打乱顺序 |
| 训练模式（Training Mode） | “model.train()” | 启用随机失活等随机行为，以及使用批次统计的批归一化的标志 |
| 评估模式（Evaluation Mode） | “model.eval()” | 关闭随机失活，让批归一化使用移动统计的标志 |
| 梯度清零（Zero Grad） | “清除梯度” | 计算下一批梯度前，将全部参数梯度重置为零 |

## 延伸阅读( आगे पढ़ना)

- Paszke 等,PyTorch:命令式风格的高性能深度学习库(PyTorch: एक अनिवार्य शैली, उच्च प्रदर्शन गहरी सीखने पुस्तकालय)(2019):介绍 PyTorch 设计决策的论文
- Chollet,Python गहन अध्ययन, द्वितीय संस्करण(पायथन के साथ गहन शिक्षा, द्वितीय संस्करण)(2021):第 3 章以相同的模块/层抽象介绍 केरास 内部机制
- जॉनसन,टिनी-डीएनएन (https://github.com/tiny-dnn/tiny-dnn): केवल शीर्ष फ़ाइलों के सी ++ गहन सीखने के ढांचे, ढांचे के आंतरिक तंत्र को समझने के लिए उपयोग किया जा सकता है
