# 激活函数(激活函数)

> 没有非线性,百层网络也只是一个复杂包装的矩阵乘法. 激活函数是让神经网络能够使用曲线思考的门.

**Type:** Build
**Languages:** Python
**Prerequisites:** 第 03.03 课（反向传播，Backpropagation）
**Time:** ~75 分钟

## 学习目标 (学习目标)

- 从零实现Sigmoid、tanh、ReLU、Leaky ReLU、GELU、Swish、Softmax 及其导数
- 测量采用不同激活函数的10层以上网络中的激活值幅度,诊断梯度消失 (消失梯度) 问题
- 检测 ReLU 网络中的死亡神经元(死神经元),解释 GELU 为什么能避免这种失效模式
- 为定架构 (Transformer,CNN,RNN,输出层) 选择正确的激活函数

## 问题问题问题

堆叠两个线性变换:$y = W_2(W_1 x + b_1) + b_2$展开得到$y = W_2 W_1 x + W_2 b_1 + b_2$现在,我还在$y = Ax + c$尽管有多层线性层,结果都会退化为一个矩阵乘法.

这不是只是理论上的趣味. 这意味着深层线性网络确实无法学习XOR,无法分类螺旋数据集,无法识别人的脸.

激活函数打破线性关系――它通过非线性函数变换各层输出,让网络能够曲决策边界、接近任意函数,真正进行学习――但选择错误的激活函数会让梯度消失到零(深层网络中的Sigmoid) 爆炸至无穷大(初始化不当的无界激活),或让神经永久死亡(带着较大负面偏偏移的 ReLU) ⋅激活函数的选择直接决定网络能否学习――

## 概念:概念

### 为什么需要非线性 (为什么不线性是必要的)

矩阵乘法具有可组合性.$A$复乘矩阵$B$价格等于乘以$AB$,这意味着堆积了十个线性层,数学上等于一个带大矩阵的线性层. 所有这些参数和深度都白费了.

证明如下――线性层计算$f(x) = Wx + b$叠两层:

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

仍然只有一个层.$g()$其他:

```math
\begin{aligned}
h &= g(W_1 x + b_1) \\
y &= W_2 h + b_2
\end{aligned}
```

现在代进后不能合并.$W_2 g(W_1 x + b_1) + b_2$不能简化为单个线性变化.网络因而可以表示非线性函数,每增加一个带激活函数的层,都会增加表示能力.

### 形函数 (形函数)

神经网络最早使用的激活函数.

```math
\text{sigmoid}(x) = \frac{1}{1 + e^{-x}}
```

输出范围:(0, 1)──平滑、可微,将任意实数映射为类似概率的值──

导数:

```math
\text{sigmoid}'(x) = \text{sigmoid}(x) \cdot (1 - \text{sigmoid}(x))
```

导数在$x = 0$时达到最大值0.25──反向传播中梯度会逐层相乘──十层Sigmoid意味着梯度连续十次乘以最大值0.25的数量:

```math
0.25^{10} = 0.000000953674
```

结果不到原始信号的百万分之一――这是梯度消失的问题――早期层梯度变得太小,权重几乎不再更新――网络看起来在学习中,后层的损失在下降,但最初几层已经结结――深层Sigmoid 网络根本训练不动――

另一个问题是Sigmoid 输出始终为正确的0到 1),这意味着各权重的梯度始终同号,导致梯度下降时走出形轨迹.

### 双曲正切(Tanh)

以零为中心的西格莫伊德版本.

```math
\tanh(x) = \frac{e^x - e^{-x}}{e^x + e^{-x}}
```

输出范围: ((-1, 1)──以零为中心,因此消除了形轨迹问题──

导数:

```math
\tanh'(x) = 1 - \tanh(x)^2
```

最长导数在$x = 0$时为1.0,是西格莫ид的四倍.但梯度消失问题仍然存在:正负输入绝对值较大时,导数趋近零.

### 突破:突破:突破

修正线性单元 (修正线性单元) 修正直线单元,ReLU) ・Nair 和 Hinton 于2010年将它推广到深度学习中

```math
\text{relu}(x) = \max(0, x)
```

输出范围:$[0, \infty)$导数非常简单:

```math
\text{relu}'(x) = \begin{cases} 1 & \text{if } x > 0 \\ 0 & \text{if } x \le 0 \end{cases}
```

对于正输入,不会发生梯度消失――梯度恰好为1,直接向后传递――深层网络因此变得可以训练:ReLU保留了梯度跨层传播的幅度――

但是存在一种失效模式:死亡神经元──如果某个神经元的加权输入始终为负 (源于较大负偏置或不合适的权重初始化),输出就始终为零,梯度始终为零,也永远不会更新──它永远死了──实践中,ReLU 网络中的10-40%的神经元可能在训练期间死亡──

### 泄漏修正线性单元(泄漏 ReLU)

解决死亡神经的最简单方法.

```math
\text{leaky\_relu}(x) = \begin{cases} x & \text{if } x > 0 \\ \alpha x & \text{if } x \le 0 \end{cases}
```

其中$\alpha$是一个小常数,通常为0.01──负半轴具有小斜率而不是零,因此死亡神经仍然可以获得梯度信号并恢复──

### 现代默认选择 (GELU:现代默认选择)

高斯差线性单元,由亨德里克斯和吉普尔于2016年提出,是BERT、GPT 和大多数现代变压器的默认激活函数──

```math
\text{gelu}(x) = x \cdot \Phi(x)
```

其中$\Phi(x)$是标准正态分布的累积分布函数,在实践中使用如下近似:

```math
\text{gelu}(x) \approx 0.5 \cdot x \cdot \left(1 + \tanh\left(\sqrt{2/\pi} \cdot (x + 0.044715 \cdot x^3)\right)\right)
```

根据高斯分布下每一个输入的正确可能性为其加权. 这种平滑门控制 (Gating) 在变压器架构中优于 ReLU,因为梯度流更好,并且完全避免了死亡神经元问题.

### 瑞士 / 西格莫伊德 线性单元(瑞士 / 西卢)

拉马查德兰等在2017年通过自动搜索发现的自控激活函数.

```math
\text{swish}(x) = x \cdot \text{sigmoid}(x)
```

瑞士的正式表达是$x \cdot \text{sigmoid}(x)$通过自动搜索激活函数空间发现它,也就是让神经网络设计神经网络的组件.

与GELU一样,它平滑、非单调,并允许小负值──区别很细微:Swish 用Sigmoid门控,GELU 用高斯CDF──实践中两者的性能几乎一样──Swish 用EfficientNet 和部分视觉模型,GELU则主导语言模型──

### 软max:输出激活(软max:输出激活)

软max 不用于隐藏层. 它将原始分数向量 (Logits) 转换为概率分布.

```math
\text{softmax}(x_i) = \frac{e^{x_i}}{\sum_j e^{x_j}}
```

每个输出都在0和1之间,所有输出都为1,因此它是大多数类标准最终激活函数.最大的逻辑获得最高概率,但不同于 argmax,Softmax可微,并保留相对可靠的信息.

### 形状对比 (形状的比较)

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

### 梯度流对比 (度流比较)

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

### 何时选择哪种激活 (何时激活)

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

## 动手实现(建立它)

### 步骤 1:实现所有激活函数及其导数(步骤1:使用衍生函数实现所有激活函数)

每个函数接收一个浮点数并返回一个浮点数――相应的导数函数接收相同的输入,返回梯度――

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

### 步骤2:可视化梯度消失的位置(步骤2: 想象基梯子死在哪里)

在 -5 到 5 之间平均取100个计算梯度.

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

### 步骤3:梯度消失实验(步骤3:消失的渐进实验)

分别使用Sigmoid 和 ReLU,让信号前向通过N层,测量激活值幅度的变化.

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

### 步骤4:死亡神经检测器

创建 ReLU 网络,传入随机输入,统计有多少神经元从未激活过.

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

### 步骤5:训练对比,Sigmoid、ReLU与GELU(步骤5:训练比较 - Sigmoid vs ReLU vs GELU)

用三种不同的激活函数,在圆形数据集上训练相同的双层网络,圆内点为类1,圆外点为类0),比较收取速度.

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

## 实际应用 (使用它)

作为所有激活的 PyTorch提供了两个形式的函数式和模块式:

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

变压器 隐藏层使用 GELU,CNN 隐藏层使用 ReLU,分类输出层使用 Softmax,回归输出层不需要激活函数(线性),概率输出层使用 Sigmoid──就这些──从这些默认选择开始,有证据时才修改──

由于RNN和LSTM的隐藏状态使用TANH,门控用Sigmoid;但从零构建模型时,你大概不会再使用RNN──RLU网络中神经死亡,就转换为GELU──除非有特定的原因,否则不必选择泄漏的RLU:GELU能解决神经死亡问题,并提供更好的梯度流──

## 交付成果(发送它)

本课产出:
- `outputs/prompt-activation-selector.md`提示词:可复用提示词,帮助你选择适合的激活函数

## 练习(练习)

1. 实现参数化 ReLU(参数化 ReLU,PReLU),让负半轴斜率 $\alpha$成为可学习参数. 在圆形数据集上训练,并与固定斜率的泄漏 ReLU 比较.

2. 将梯度消失实验从10层转换为50层――绘制Sigmoid、tanh、ReLU、GELU在各层的幅度――每个类型的激活函数的信号在哪个层实际接近零?

3. 实现指数线性单元:$x \gt 0$时 时间$\text{elu}(x) = x$没有任何$x \le 0$时为$\alpha (e^x - 1)$在同一网络上与RLU的死亡神经元比例相比.

4. 建成训练期间运行的梯度健康监测器:每轮计算各层的平均梯度幅度――任何层的梯度低于0.001或超过100时打印警告――

5. 修改训练与实验,使用第01 课 XOR 数据集替代圆形数据集――在 XOR 上最快的激活是什么?为什么与圆形数据集的结果不同?

## 关键术语(关键条款)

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

## 延伸阅读(进一步阅读)

- 纳尔与希顿,修正线性单元改进受限玻尔兹曼机(修改直线单位改善限制的博尔茨曼机器) (2010):引入 ReLU、让深层网络能够训练的论文
- 亨德里克斯与吉普尔,高斯误差线性单元(高斯错误线性单位 (GELU)) (2016):提出后成为变压器默认选择的激活函数
- 通过自动搜索发现Swish,展示激活函数设计可以自动化
- 格洛特与贝尼奥,理解深度前神经网络的训练困难 了解训练深度传输神经网络的难度) (2010):诊断梯度消失/爆炸并提出Xavier初始化的论文
- 深度学习 (深度学习) 第6.3章 (https://www.deeplearningbook.org/):对隐藏单元和激活函数的严谨论述
