# 多层网络与前向传播 (多层网络和前进通行)

> 一个神经画一条直线. 将它们堆叠起来,就能画出任意的形状.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 01（数学基础，Math Foundations），第 03.01 课（感知机，The Perceptron）
**Time:** ~90 分钟

## 学习目标 (学习目标)

- 从零构建包含层和网络类型的多层网络,执行完整的前向传播(前进通行)
- 追踪网络各层矩阵维度,识别形状不匹配问题
- 解释堆叠非线性激活如何使网络学会曲的决策边界(决策边界)
- 使用手动调整 sigmoid 权重的 2-2-1 架构解决XOR 问题

## 问题问题问题

单个神经元只能画线,仅仅是这样:在数据中画一条直线.AI中实际的问题,包括图像识别,语言理解和下围棋,都需要曲线.

1969年,明斯基和帕珀证明了这一局限的致命性:单层网络无法学会XOR──不是难以学会,而在数学上是不可能──XOR真值表将[0,1]和 [1,0]归类为一类,将 [0,0]和 [1,1]归类为另一类,没有一条直线能分开它们──

这使神经网络研究资助中断了十多年. 后看,解决方法很明显:不再仅仅是使用一个层,而是将神经堆积成多层.

这种堆积是多层网络,它是当今所有生产环境深度学习模型的基础.

## 概念:概念

### 网络层:输入、隐藏、输出(层:输入,隐藏,输出)

多层网络包含三层:

**输入层（Input Layer）**严格说不算真正的层,它保存原始数据,两个特征对应两个输入节点,这里不进行计算.

**隐藏层（Hidden Layers）**实际进行计算的地方. 每个神经元接收上层的全部输出,应用权重和偏置,再将结果传入激活函数.

**输出层（Output Layer）**给出最终答案――二元分类使用一个带Sigmoid的神经元,可能每个类对应一个神经元――

```mermaid
graph LR
    subgraph Input["输入层（Input Layer）"]
        x1["x1"]
        x2["x2"]
    end
    subgraph Hidden["隐藏层（Hidden Layer，3 个神经元）"]
        h1["h1"]
        h2["h2"]
        h3["h3"]
    end
    subgraph Output["输出层（Output Layer）"]
        y["y"]
    end
    x1 --> h1
    x1 --> h2
    x1 --> h3
    x2 --> h1
    x2 --> h2
    x2 --> h3
    h1 --> y
    h2 --> y
    h3 --> y
```

这是一个2-3-1 网络:两个输入,三个隐藏神经元,一个输出.

每层产生一个数值向量,称为隐藏状态 (Hidden State).对于文本,隐藏状态增加维度,将一个词编码为768个数字来捕捉语义;对于图像,则降低维度,将数百万个像素缩小为可处理的表示.

### 神经元与激活 (神经元与激活)

每个神经元都做了三件事:

1. 每个输入都应对重量
2. 对所有乘积求和并加上偏移
3. 将结果传入激活函数

目前使用Sigmoid 激活函数:

```math
\text{sigmoid}(z) = \frac{1}{1 + e^{-z}}
```

形将任意数量压缩到 (0, 1) 区间.较大的正输入使输出趋近 1,较大的负输入使输出趋近 0,零映射到 0.5 形.

### 前向传播:数据如何流动(前进通行:数据流动方式)

前向传播将输入数据,逐层传过网络,直到输出. 前向传播期间不会发生学习,只进行计算:乘法、加法、激活,然后重复.

```mermaid
graph TD
    X["输入：[x1, x2]"] --> WH["乘以权重矩阵 W1 (2x3)"]
    WH --> BH["加上偏置向量 b1 (3,)"]
    BH --> AH["对每个元素应用 Sigmoid"]
    AH --> H["隐藏层输出：[h1, h2, h3]"]
    H --> WO["乘以权重矩阵 W2 (3x1)"]
    WO --> BO["加上偏置向量 b2 (1,)"]
    BO --> AO["应用 Sigmoid"]
    AO --> Y["输出：y"]
```

每层次执行三项操作:

```math
\begin{aligned}
z &= W \cdot \text{input} + b \quad \text{(linear transformation)} \\
a &= \text{sigmoid}(z) \quad \text{(activation)}
\end{aligned}
```

一层输出成为下层输入,这是整个前向传播过程.

### 矩阵维度 (矩阵维度)

追踪维度是深度学习中最重要的调试技能.

| 步骤 | 运算 | 维度 | 结果形状 |
|------|-----------|------------|-------------|
| 输入 | $x$ | -- | (2,) |
| 隐藏层线性运算 | $W_1 x + b_1$ | $W_1$: (3, 2), $b_1$: (3,) | (3,) |
| 隐藏层激活 | $\text{sigmoid}(z_1)$ | -- | (3,) |
| 输出层线性运算 | $W_2 h + b_2$ | $W_2$: (1, 3), $b_2$: (1,) | (1,) |
| 输出层激活 | $\text{sigmoid}(z_2)$ | -- | (1,) |

规则是:第$k$层的权重矩阵$W$形状为 (神经元_在_层_k,神经元_在_层_k_minus_1) 走对应前层,列对应上层――形状对不上,就说明存在错误――

### 通用逼近定理 (通用逼近定理)

1989年,乔治·赛本科证明了一个重要的结论:具有单个隐藏层和足够多的神经网络,可以根据任何需要的精度接近任何连续函数.

这并不意味着单隐藏层总是优越的,只说明该结构在理论上具有这种能力――实践中,更深层网络 (更多层次,更少层次神经元) 需要学习相同函数的总参数量,远远少于浅而宽的网络――这就是深度学习有效的原因――

直观上,隐藏层的每个神经元学习一个凸起或特征――将足够多的凸起放在合适的位置,就能接近任意平滑曲线――神经元越多,凸起越多,接近效果越好――

```mermaid
graph LR
    subgraph FewNeurons["4 个隐藏神经元"]
        A["粗略逼近"]
    end
    subgraph MoreNeurons["16 个隐藏神经元"]
        B["较精确逼近"]
    end
    subgraph ManyNeurons["64 个隐藏神经元"]
        C["接近完美拟合"]
    end
    FewNeurons --> MoreNeurons --> ManyNeurons
```

### 可组合性 (可组合性)

神经网络可以组合:堆叠、串联,也可以并行运行── 语 使用编码器(编码器) 网络处理音频,再使用独立的解码器(解码器) 网络生成文本──现代大语言模型──LLM) 仅使用解码器,BERT 仅使用编码器,T5 同时使用编码器和编码器──架构选择决定了模型能做什么──

```figure
mlp-forward
```

## 动手实现(建立它)

使用纯Python,不用编译.

### 步骤1:Sigmoid 激活(步骤1:Sigmoid激活)

```python
import math

def sigmoid(x):
    x = max(-500.0, min(500.0, x))
    return 1.0 / (1.0 + math.exp(-x))
```

限制数值在 [-500, 500] 才能防止溢出.`math.exp(500)`很大但有限,`math.exp(1000)`则是无穷大.

### 步骤 2:层类(步骤 2:层类)

整个深度学习中最重要的运算是矩阵乘法 (矩阵乘法) 矩阵乘法 (矩阵乘法) ⋅每层,每注意力头 (注意力头) ⋅每次前向传播,底层都是矩阵乘法――线性层接收输入向量,乘权重矩阵,再加偏置向量:$y = Wx + b$△只有这个等式占神经网络计算量的90%

一层保存一个权重矩阵和一个偏向向量,其前进方法接收输入向量,返回激活后的输出.

```python
class Layer:
    def __init__(self, n_inputs, n_neurons, weights=None, biases=None):
        if weights is not None:
            self.weights = weights
        else:
            import random
            self.weights = [
                [random.uniform(-1, 1) for _ in range(n_inputs)]
                for _ in range(n_neurons)
            ]
        if biases is not None:
            self.biases = biases
        else:
            self.biases = [0.0] * n_neurons

    def forward(self, inputs):
        self.last_input = inputs
        self.last_output = []
        for neuron_idx in range(len(self.weights)):
            z = sum(
                w * x for w, x in zip(self.weights[neuron_idx], inputs)
            )
            z += self.biases[neuron_idx]
            self.last_output.append(sigmoid(z))
        return self.last_output
```

权重矩阵的形状为 (n_neurons, n_input) ⋅每行是一个神经对应全部输入的权重──前进方法遍历神经,计算加权和与偏置,应用Sigmoid,然后收集结果──

### 步骤3:网络类

网络就是层次的列表.$k$层的输出传入第$k+1$层面.

```python
class Network:
    def __init__(self, layers):
        self.layers = layers

    def forward(self, inputs):
        current = inputs
        for layer in self.layers:
            current = layer.forward(current)
        return current
```

这就是整个前向传播,只需要四行逻辑.

### 步骤 4:用手调权重解决XOR(步骤 4:XOR与手调权重)

第1课中,我们组合OR、NAND 和 AND 感知机解决了XOR──现在使用层和网络类 完成同样的事──2-2-1 架构包含两个输入、两个隐藏神经元和一个输出──

```python
hidden = Layer(
    n_inputs=2,
    n_neurons=2,
    weights=[[20.0, 20.0], [-20.0, -20.0]],
    biases=[-10.0, 30.0],
)

output = Layer(
    n_inputs=2,
    n_neurons=1,
    weights=[[20.0, 20.0]],
    biases=[-30.0],
)

xor_net = Network([hidden, output])

xor_data = [
    ([0, 0], 0),
    ([0, 1], 1),
    ([1, 0], 1),
    ([1, 1], 0),
]

for inputs, expected in xor_data:
    result = xor_net.forward(inputs)
    predicted = 1 if result[0] >= 0.5 else 0
    print(f"  {inputs} -> {result[0]:.6f} (rounded: {predicted}, expected: {expected})")
```

较大的权重 (20, -20) 使西格莫ид表现为阶跃函数.

### 步骤 5:圆内外分类(步骤 5:圆分类)

更难的问题:判断二维点位于原点中心,半径为0.5个圆内或外.

```python
import random
import math

random.seed(42)

data = []
for _ in range(200):
    x = random.uniform(-1, 1)
    y = random.uniform(-1, 1)
    label = 1 if (x * x + y * y) < 0.25 else 0
    data.append(([x, y], label))

circle_net = Network([
    Layer(n_inputs=2, n_neurons=8),
    Layer(n_inputs=8, n_neurons=1),
])
```

网络的分类效果不好,但前向传播仍然可以运行.

```python
correct = 0
for inputs, expected in data:
    result = circle_net.forward(inputs)
    predicted = 1 if result[0] >= 0.5 else 0
    if predicted == expected:
        correct += 1

print(f"Accuracy with random weights: {correct}/{len(data)} ({100*correct/len(data):.1f}%)")
```

随机权重的准确率很差,往往还不像一律猜多数类――经过训练的第3课),这也包含了8个隐藏神经的结构将绘制一个曲线边界,区分圆内和圆外――

## 实际应用 (使用它)

火器用四行就能完成以上所有功能:

```python
import torch
import torch.nn as nn

model = nn.Sequential(
    nn.Linear(2, 8),
    nn.Sigmoid(),
    nn.Linear(8, 1),
    nn.Sigmoid(),
)

x = torch.tensor([[0.0, 0.0], [0.0, 1.0], [1.0, 0.0], [1.0, 1.0]])
output = model(x)
print(output)
```

`nn.Linear(2, 8)`对应你的层类:权重矩阵形状为 (8, 2),偏置向量形状为 (8,) ⋅`nn.Sigmoid()`对于每个元素应用你的Sigmoid 函数.`nn.Sequential`为了应对你的网络类,按顺序连接各层.

区别在于速度和规模. PyTorch可以在 GPU 上运行,批量处理数百万个样本,并自动计算反向传播所需的梯度.

## 交付成果(发送它)

本课产出一个设计网络架构的可复用提示词:

- `outputs/prompt-network-architect.md`

针对具体问题需要确定层次数量,每个层次神经元数量以及激活函数时,可以使用它.

## 练习(练习)

1. 构建一个 2-4-2-1 网络 (两个隐藏层),使用随机权重对XOR数据执行前向传播――打印中隐藏层的输出,观察表示在每个层如何变化――

2. 将圆内外分类器的隐藏层大小从8 转到2,再转到32,每次都使用随机权重运行前向传播.隐藏神经元数量会改变输出范围或分布吗?为什么?

3. 为网络实现`count_parameters`方法,返回可训练权重和偏置总数. 在 784-256-128-10 网络中,它有多少参数?

4. 实现 3-4-4-2 网络的前向传播――输入 RGB 颜色值(归结到 0-1),观察两个输出――这是一个简单的二类颜色分类架构――

5. 用漏阶跃(Leaky Step) 函数替代Sigmoid:z < 0 时返回0.01 * z,否则返回1.0──使用步骤 4 相同的手调权重对XOR 执行前向传播──它还有效吗?为什么更倾向于平滑的Sigmoid而不是硬截断?

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 前向传播（Forward Pass） | “运行模型” | 将输入传过每层，乘以权重、加上偏置、激活，最终产生输出 |
| 隐藏层（Hidden Layer） | “中间部分” | 输入与输出之间的任一层，其数值不能在数据中直接观察到 |
| 多层网络（Multi-Layer Network） | “深度神经网络” | 按顺序堆叠的神经元层，每层的输出作为下一层的输入 |
| 激活函数（Activation Function） | “非线性” | 在线性变换之后应用的函数，使决策边界能够弯曲 |
| S 形函数（Sigmoid） | “S 曲线” | $\sigma(z) = 1/(1+e^{-z})$，将任意实数压缩至 (0,1)，处处平滑可微 |
| 权重矩阵（Weight Matrix） | “参数” | 形状为 (current_layer_neurons, previous_layer_neurons) 的矩阵 $W$，包含可学习的连接强度 |
| 偏置向量（Bias Vector） | “偏移量” | 矩阵乘法之后加上的向量，让所有输入为零时神经元也能激活 |
| 通用逼近（Universal Approximation） | “神经网络什么都能学” | 神经元足够多的单隐藏层可以逼近任意连续函数，但“足够多”可能意味着数十亿个 |
| 线性变换（Linear Transformation） | “矩阵相乘那一步” | $z = W x + b$，激活前将输入映射到新空间的计算 |
| 决策边界（Decision Boundary） | “分类器改变判断的位置” | 输入空间中网络输出越过分类阈值的曲面 |

## 延伸阅读(进一步阅读)

- 神经网络与深度学习http://neuralnetworksanddeeplearning.com/):对前向传播和网络结构最清晰的免费讲解,配有互动可视化
- 西格莫ид的逼近函数 (西格莫ид的逼近函数) 西格莫ид函数的超级位置的接近)
- 蓝色1棕色,神经网络究竟是什么?https://www.youtube.com/watch?v=aircAruvnKk):用20分钟可视化讲解网络层,权重和前向传播,帮助建立正确的心智模型
- 深度学习,深度学习,深度学习,深度学习,深度学习,深度学习,深度学习,深度学习,深度学习,深度学习,深度学习,深度学习,深度学习,深度学习,深度学习,深度学习,深度学习,深度学习,深度学习,深度学习,深度学习,深度学习,深度学习,深度学习,深度学习,深度学习,深度学习,深度学习,深度学习,深度学习,深度学习,深度学习,深度学习,深度学习,深度学习,深度学习,深度学习,深度学习,深度学习,深度学习,深度学习,深度学习,深度学习,深度学习,深度学习,深度学习,深度学习,深度学习,深度学习,深度学习,深度学习,深度学习,深度学习,深度学习,深度学习,深度学习,深度学习,深度学习,深度学习,深度学习,深度学习,深度学习,深度学习,深度学习,深度学习,深度学习,深度学习,深度学习,深度学习,深度学习,深度学习,深度学习,深度学习,深度学习,深度学习,深度学习,深度学习,深度学习,深度学习,深度学习,深度学习,深度学习,https://www.deeplearningbook.org/):多层网络的标准参考资料,可免费在线阅读
