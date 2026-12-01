# 从零实现反向传播 (从零实现反向传播)

> 反向传播 (反向传播) 是让学习成为可能的算法.

**Type:** Build
**Languages:** Python, Julia, Rust
**Prerequisites:** 第 03.02 课（多层网络，Multi-Layer Networks）
**Time:** ~120 分钟

## 学习目标 (学习目标)

- 实现基于值的自动求导(自动化) 引擎,构建计算图(计算图)并通过拓排序(拓类型) 计算梯度
- 使用链式法则 (链法)推导加法、乘法及西格莫ид的反向传播
- 仅仅使用自从零实现的反向传播引擎,训练多层网络解决XOR和圆内外分类问题
- 识别深层sigmoid 网络中的梯度消失(消失梯度) 问题,解释梯度为什么会指数级缩小

## 问题问题问题

你的网络只有一个隐藏层,包含768个输入和3072个输出,也就是2,359,296个权重.网络预测错误,哪些权重导致错误?

简单的方法是:取一个权重,微调一点,再运行一次向前传播,测量损失升降,从而获得权重的梯度.

反向传播解决了这个问题:一次前向传播一次反向传播,就算出所有梯度――是将微积分中的链式法则系统地应用于计算图――这个算法让深度学习走向实践;没有它,我们还会陷入玩具问题――

## 概念:概念

### 将链式法则应用于网络 (链条规则,适用于网络)

阶段01 第05课介绍过链式法则──快速回顾:若 $y = f(g(x))$则$\frac{dy}{dx} = f'(g(x)) \cdot g'(x)$链条将导数相乘.

在神经网络中,链条是从输入到损失的操作系列.每个层次的应用权重加上偏置并经过激活函数.

### 计算图(计算图)

每次向前传都会构建一张图――每节点都是一个操作――乘法加法,Sigmoid),每边向前传递数值,向后传递梯度――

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

前向传播:数值从左向右流动――$x$和 $w$产生$z_1 = w x$加入$b$得到了$z_2$化 产生激活值$a$复用损失函数比较$a$与目标$y$,我知道.

反向传播:梯度从右向左流动――从$\partial L/\partial a$开始,乘以 $\partial a/\partial z_2$它们是的.$\partial L/\partial z_2$再分为$\partial L/\partial b$由于$z_2 = z_1 + b$它们是这样的.$\partial L/\partial z_2$) 和 $\partial L/\partial z_1$然后$\partial L/\partial w = \partial L/\partial z_1 \cdot x$没有任何$\partial L/\partial x = \partial L/\partial z_1 \cdot w$,我知道.

在反向传播时,图中的每个节点只做一个事:接收上传的梯度,乘以自身的局部导数,再向下传递.

### 前向与反向 (前向与后向)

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

前向传播保存所有中间值:z、a 和每层的输入. 反向传播需要这些值来计算梯度.

### 网络中的梯度流 (网络中的梯度流)

对于三层网络,梯度沿着每个层次传递:

```mermaid
graph RL
    L["损失（Loss）"] -- "dL/da3" --> L3["第 3 层\na3 = sigmoid(z3)"]
    L3 -- "dL/dz3 = dL/da3 * sigmoid'(z3)" --> L2["第 2 层\na2 = sigmoid(z2)"]
    L2 -- "dL/dz2 = dL/da2 * sigmoid'(z2)" --> L1["第 1 层\na1 = sigmoid(z1)"]
    L1 -- "dL/dz1 = dL/da1 * sigmoid'(z1)" --> I["输入（Input）"]
```

每层都将乘以西格莫ид的导数.$a(1 - a)$最大值为0.25$a = 0.5$时) 经过三层,梯度最多乘以$0.25^3 = 0.0156$经过十层,则为$0.25^{10} = 0.000001$,我知道.

### 梯度消失 (灭的梯度)

这就是梯度消失的问题. 形将输出压缩到0和1之间,其导数总是小于0.25; 形层堆积了足够多的Sigmoid层,梯度就会缩小到几乎没有. 早期层收到接近零的梯度,几乎无法学习.

```
sigmoid(z):     输出范围 [0, 1]
sigmoid'(z):    最大值 0.25（在 z = 0 时）

经过 5 层：   gradient * 0.25^5 = 原值的 0.001x
经过 10 层：  gradient * 0.25^10 = 原值的 0.000001x
```

这就是深层的Sigmoid 网络几乎无法训练的原因. 解决方法是 ReLU 及其变体,第4 课将介绍.

### 推导双层网络的梯度 (推导双层网络的导向基梯)

下面给出具体的数学推导:网络输入为$x$隐藏层和输出层均使用Sigmoid,损失为平均方差.

前向传播:

```math
\begin{aligned}
z_1 &= W_1 x + b_1 \\
a_1 &= \text{sigmoid}(z_1) \\
z_2 &= W_2 a_1 + b_2 \\
a_2 &= \text{sigmoid}(z_2) \\
L &= (a_2 - y)^2
\end{aligned}
```

反向传播 (逐步应用链式法则):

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

每个梯度都是从损失反向追踪得到的局部导数的乘法.

```figure
backprop-vanishing
```

## 动手实现(建立它)

### 步骤1:值节点(步骤1:值节点)

计算中的每个数量都成为一个值. 它保存了自己的数据,梯度以及创建方式,因此知道如何反向计算梯度.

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

目前还没有梯度 ((0.0),也没有反向函数 ((空操作) ).`_children`记录当前值产生的值,以便稍后对图进行拓排序.

### 步骤 2:带反向函数的操作(步骤 2: 后向函数的操作)

每个操作都创建一个新的值,并定义了如何反向流经它的梯度.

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

对于加法:$\partial(a+b)/\partial a = 1$没有任何$\partial(a+b)/\partial b = 1$因此,两个输入都是直接接收输出的梯度.

对于乘法:$\partial(ab)/\partial a = b$没有任何$\partial(ab)/\partial b = a$△每一个输入接收另一个输入的值乘以输出梯度.

`+=`至关重要. 一个值可以被多种操作使用,它的梯度是所有传递路径的梯度总和.

### 步骤3:sigmoid与损失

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

导数为 $\text{sigmoid}(x) \cdot (1 - \text{sigmoid}(x))$前向传播已经算出来$\text{sigmoid}(x) = s$直接复用,无需额外计算.

```python
def mse_loss(predicted, target):
    diff = predicted + Value(-target)
    return diff * diff
```

单输出的MSE 为$(\text{predicted} - \text{target})^2$我们用加上取负值来表示减法.

### 步骤 4:反向传播(步骤 4: 往后通行)

拓排序保证节点处理顺序正确:先完整的累积节点的梯度,再通过该节点继续传播.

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

从损失开始的度 = 1.0,因为$dL/dL = 1$),沿排序后图逆向遍历──每个节点的`_backward`将梯度传给其子节点.

### 步骤5:层与网络 (步骤5:层与网络)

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

神经元 接收输入,计算加权和与偏置,再应用Sigmoid──初始化权重时按$\sqrt{2/n_{\text{inputs}}}$缩放,以防较深网络中的Sigmoid 和(和) 化.`parameters()`方法收集所有可学习的价值,为我们更新.

### 步骤 6:训练XOR(步骤 6:训练XOR)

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

观察损失下降. 从随机预测到正确的XOR输出,整个过程完全由反向传播计算梯度,沿着正确的方向调微重量来驱动.

### 步骤 7:圆内外分类(步骤 7:圆分类)

第2课,你手动调整了圆内外分类权重,现在让网络自己学习.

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

在线使用随机梯度下降:每样本后更新权重,而不是积累整个批次.

无需手动调整,网络会自行发现圆形决策的边界――这是反向传播的力量:你定义架构、损失函数和数据,算法找出权重――

## 实际应用 (使用它)

火器使用几行就能完成以上所有工作.核心思想相同:自动求导在前向传播时构建计算图,再反向追踪它来计算梯度.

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

`loss.backward()`为了你`total_loss.backward()`没有任何`optimizer.step()`应对手写的`p.data -= lr * p.grad`没有任何`optimizer.zero_grad()`为了你`net.zero_grad()`△算法相同,实现实现工业级强度──PyTorch 处理GPU 加速、混合精度(混合精度) △梯度检查点 (Gradient Checkpointing) 以及数百种网络层,但反向传播仍然在相同的计算图上应用相同的链式法则──

训练先执行前向传播,再执行反向传播,然后更新权重――推理(推理) 推理) 只有运行前向传播,没有梯度,也不更新权重――这一区别很重要,因为生产环境执行是推理――调用克劳德或GPT 这样的API时,你就在运行推理:提示词向前流过网络,另一端输出词元(Token) ─权重不会改变――理解反向传播之所以重要,是因为它塑造了网络中的每一个权重――

## 交付成果(发送它)

本课产出:
- `outputs/prompt-gradient-debugger.md`可复用提示词,用于诊断任意神经网络中的梯度问题 ((消失、爆炸、NaN)

## 练习(练习)

1. 为值类加值`__sub__`方法$(a - b = a + (-1 \cdot b))$然后实现`__neg__`方法.对.$(a - b)^2$等简单表达式的手数梯度,与实现结果相比,验证正确性.

2. 为增值`relu`方法(输出 $\max(0, x)$没有任何$x \gt 0$时导数为 1,否则为 0) ⋅用 rel 换藏层的sigmoid,再次训练XOR并比较收速度――你应该看到训练更快,这为第04 课作预告――

3. 为实现整数的价值`__pow__`方法――用它将.`mse_loss`替换为规范的`(predicted - target) ** 2`表达,验证梯度与原始实现一致.

4. 在训练循环中添加梯度剪切(梯度剪切):调用 `backward()`后将所有梯度剪切到 [-1, 1]──训练更深的网络(4层以上,使用Sigmoid),比较有无剪切时的损失曲线──这是应对梯度爆炸的第一道防线──

5. 构建一个可视化:训练XOR 之后,打印网络中的每个参数的梯度,找到梯度最小层――这将展示概念部分介绍的梯度消失问题――

## 关键术语(关键条款)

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

## 延伸阅读(进一步阅读)

- 尔哈特·希顿与威廉姆斯,通过反向传播误差学习表示
- 蓝色1棕色,神经网络https://www.youtube.com/playlist?list=PLZHQObOWTQDNU6R1_67000Dx_ZCJB-3pi):关于反向传播和网络中梯度流的最佳可见解
