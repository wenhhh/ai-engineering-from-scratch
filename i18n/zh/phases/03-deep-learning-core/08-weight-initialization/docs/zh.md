# 权重初始化与训练稳定性 (重量初始化和训练稳定性)

> 开始的错误,训练根本无法开始.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 第 03.04 课（激活函数，Activation Functions），第 03.07 课（正则化，Regularization）
**Time:** ~90 分钟

## 学习目标 (学习目标)

- 实现零初始化、随机初始化、Xavier/Glorot 和 Kaiming/He初始化策略,测量它们对50层网络激活值幅度的影响
- 推导Xavier初始化为何使用Var(w) = 2/(fan_in + fan_out),Kaiming为何使用Var(w) = 2/fan_in
- 演示零初始化的对称性问题,解释为什么只有随机尺度还不够
- 将初始化策略与激活函数正确配对:Sigmoid/tanh 用Xavier,ReLU/GELU 用Kaiming

## 问题问题问题

训练后1万轮,512个神经元的隐藏层仍然是同一个神经元的512个副本――你付出了512个参数的价格,但只得到1个――

开始过大,激活值就会在网络中爆炸――到第十层,数值达到1e15;到第20层,溢出为无穷大――梯度会沿着相同轨道反向变化――

从标准正态分布随机初始化到3层网络能工作,到50层,信号则会塌到零或爆炸到无穷大,取决于随机尺寸略小或略大.

权重初始化 (权重初始化) 是深度学习中最被低估的决策.

## 概念:概念

### 对称性问题 (对称性问题)

同层的每个神经元结构相同:输入乘权重、加偏置、应用激活函数──如果所有权重初值相同 (零是极端情况),每个神经元输出相同,反向传播收到相同的梯度,更新步骤也改变相同的数值──

你被困在.网络有数百个参数,但它们都同步移动.这被称为对称性 (对称性),随机初始化是打破它的直接方法.

随机数量决定了网络能否训练.

### 方差的跨层传播 (通过层)

考虑一个有粉丝_在一个输入的单层:

```math
z = w_1 x_1 + w_2 x_2 + \cdots + w_n x_n
```

如果每个权重$w_i$取自方差为$\mathrm{Var}(w)$分布,每个输入$x_i$差异的原因$\mathrm{Var}(x)$输出差为:

```math
\mathrm{Var}(z) = \text{fan}_{\text{in}} \cdot \mathrm{Var}(w) \cdot \mathrm{Var}(x)
```

青春$\mathrm{Var}(w) = 1$且$\text{fan}_{\text{in}} = 512$输出差为输入差的512x──经过10层:$512^{10} = 1.2 \times 10^{27}$信号已经爆炸了.

青春$\mathrm{Var}(w) = 0.001$输出差距每层缩小为原来的$0.001 \cdot 512 = 0.512$经过10层:$0.512^{10} = 0.00013$信号已经消失了.

目标是选择$\mathrm{Var}(w)$让$\mathrm{Var}(z) = \mathrm{Var}(x)$让信号幅度跨层保持恒定.

### 维尔/格洛罗初始化

为了使西格莫伊德和 激活推导了解法──要在前向和反向传播中都保持方差恒定:

```math
\mathrm{Var}(w) = \frac{2}{\text{fan}_{\text{in}} + \text{fan}_{\text{out}}}
```

实践中,权重采样自:

```math
w \sim \text{Uniform}(-\text{limit}, \text{limit}) \quad \text{where } \text{limit} = \sqrt{\frac{6}{\text{fan}_{\text{in}} + \text{fan}_{\text{out}}}}
```

或是:

```math
w \sim \text{Normal}\left(0, \sqrt{\frac{2}{\text{fan}_{\text{in}} + \text{fan}_{\text{out}}}}\right)
```

这就是有效的,因为正确初始化的激活值位于零附近,而西格莫ид和在这里接近线性――经过数十层的差距仍然可以保持稳定――

### 起/他初始化

由于它会丢弃一半输出,所有的负值都变成零.

他 (等人) 调整了公式:

```math
\mathrm{Var}(w) = \frac{2}{\text{fan}_{\text{in}}}
```

权重采样自:

```math
w \sim \text{Normal}\left(0, \sqrt{\frac{2}{\text{fan}_{\text{in}}}}\right)
```

没有它,信号每层缩小到约0.5x,经过50层:$0.5^{50} = 8.8 \times 10^{-16}$起初化可以防止这种情况.

### 变压器初始化(变压器启动)

GPT-2 引入了另一种模式――残差连接 (残差连接) 剩余连接) 将每个子层的输出增加到其输入:

```math
x = x + \text{sublayer}(x)
```

每次加起来都会增加差距.$N$个残差层使方差按$N$比例增长:GPT-2将残差层重乘以$1/\sqrt{2N}$在其中$N$为数层,以保持累积信号幅度稳定.

光电 (Llama 3(405B 参数,126 层) 使用类似方案──没有这种缩放,残差流──残差流) 经过126 层注意力与前块时,会无限增长──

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

### 激活值幅度在50层网络中 ((激活大小通过50层)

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

### 选择正确的初始化 (选择正确的语句)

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

## 动手实现(建立它)

### 步骤 1:初始化策略(步骤 1:初始化策略)

四种权重矩阵初始化方法──每种返回一个列表的列表,即扇_在列、扇_出 行的二维矩阵──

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

### 步骤 2:激活函数(步骤 2:激活函数)

需要Sigmoid、tanh 和 ReLU,来测试每种初始化和对应激活函数的组合.

```python
def sigmoid(x):
    x = max(-500, min(500, x))
    return 1.0 / (1.0 + math.exp(-x))


def tanh_act(x):
    return math.tanh(x)


def relu(x):
    return max(0.0, x)
```

### 步骤3:前向通过50层(步骤3:前进通过50层)

随时传输数据到深层网络,测量每个层次的平均激活值幅度.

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

### 步骤 4:实验(步骤 4:实验)

运行全部组合:零初始化、随机 N(0,1)、随机 N(0,0.01)、Xavier 配Sigmoid、Xavier 配 tanh、Kaiming 配 ReLU──打印关键层的幅度──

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

### 步骤 5:对称性演示 (步骤 5:对称性演示)

展示零初始化如何产生完全相同的神经元.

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

### 步骤 6:逐层幅度报告 (步骤 6:层次大小报告)

打印可视化条形图,显示激活值经过50层时的幅度.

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

## 实际应用 (使用它)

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

调用`nn.Linear(512, 256)`时,PyTorch 默认使用Kaiming 均初始化――因此大多数简单网络能直接工作,PyTorch 已经替你做出正确的选择――但构建自定义架构或深度超过20层时,你需要理解具体过程,并可能覆盖默认值――

对于变压器,拥抱面孔的模型通常在`_init_weights`方法中处理初始化――GPT-2实现将残差投影乘以$1/\sqrt{N}$,如果从零构建变压器,就需要自己添加这个步骤.

## 交付成果(发送它)

本课产出:
- `outputs/prompt-init-strategy.md`诊断权重初始化问题并推正确策略的提示词

## 练习(练习)

1. 添加 LeCun 初始化($\mathrm{Var} = 1/\text{fan}_{\text{in}}$为了SELU 激活设计) ―― 用LeCun初始化+tanh 运行50层实验,与Xavier+tanh比较──

2. 实现GPT-2残差缩放:每层输出先乘以$1/\sqrt{2N}$部分运行有无缩小的50层网络,测量残差幅度增长速度.

3. 创建初始健康检查函数,接收网络各层次维度和激活类型,推正确初始化,并在当前初始化会出现问题时发出警告.

4. 分别的$\text{fan} _{\text{in}} = 16$和 $\text{fan} _{\text{in}} = 1024$运行实验──Xavier 和 Kaiming 会适应风扇_in,随机初始化不会──展示层变大后,有效与失效之间的差距如何扩大──

5. 实现正交初始化(正方形初始化):生成随机矩阵,计算奇异值分解(SVD),使用正交矩阵 U。在50层 ReLU 网络上与Kaiming比较。

## 关键术语(关键条款)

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

## 延伸阅读(进一步阅读)

- 格洛特与贝尼奥,理解深度前神经网络的训练困难
- 他等,深入研究整流器(深入研究修补器) (2015):为 ReLU 网络提出Kaiming初始化
- 拉德福德等,语言模型是无监督多任务学习者(语言模型是无监督多任务学习者) (2019):包含残差缩放初始化的GPT-2论文
- 你只需要一个好的初始化 (你只需要一个好的初始化) (2016):逐层单位方差初始化,以经验方法替代解析公式
