# 正则化(规律化)

> 模型在训练数据上达到99%,测试数据只有60%――它记住数据,而不是学会规则――正规化是对复杂性征收的税,迫使模型泛化――

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 第 03.06 课（优化器，Optimizers）
**Time:** ~75 分钟

## 学习目标 (学习目标)

- 从零实现带反向缩放的随机失活 (Dropout)  L2 权重衰减,批量归化,层归化以及RMSNorm
- 测量训练与测试准确率差距,通过正则化实验诊断过拟合(过度配合)
- 解释变压器为什么使用LayerNorm而不是BatchNorm,以及现代LLM为什么更倾向于RMSNorm
- 根据过度适应程度,正确的正规化技术组合

## 问题问题问题

参数足够多的神经网络可以记住任何数据集――这不是假设:张 等人(2017) 使用随机标签的 ImageNet 训练标准网络证明这一点――面对完全随机分配的标签,网络仍然达到接近零的训练损失――它们记住百万对没有任何可学规则的随机输入输出――训练损失完美,测试准确率为零――

这就是过于适应的问题,模型越大,问题越严重――GPT-3有1750亿参数,训练集约有5000亿词元 (Token)――如此多参数足以逐字记住大量训练数据――没有正规化,它只会重复训练样本,而不是学习可普遍化的模式――

训练表现与测试表现的差异是过于适应差距――本课程的每个技术都从不同的角度缩小了这一差距――随机失活迫使网络不依赖任何单个神经元,权重减轻防止单个权重过大――批量统一平滑损失曲面,让优化器找到更平坦的,更能泛化的最小值――层统一做类似的事情,但可以用于批量归值失效场景 (小批量,变长序列) ─RMSNorm 省掉均计算,速度再快10%――每个技术都是简单的,组合决定了模型记忆也在泛化.

## 概念:概念

### 过拟合谱系 (过拟合谱系)

每个模型都位于不合适的谱系上. 理想位置在两者之间,正则化从一个端的超合适将模型推向那里.

```mermaid
graph LR
    Under["欠拟合<br/>训练：60%<br/>测试：58%<br/>模型过于简单"] --> Good["拟合良好<br/>训练：95%<br/>测试：92%<br/>泛化良好"]
    Good --> Over["过拟合<br/>训练：99.9%<br/>测试：65%<br/>记住了噪声"]

    Dropout["随机失活（Dropout）"] -->|"向左推动"| Over
    WD["权重衰减（Weight Decay）"] -->|"向左推动"| Over
    BN["批归一化（BatchNorm）"] -->|"向左推动"| Over
    Aug["数据增强（Data Augmentation）"] -->|"向左推动"| Over
```

### 随机失活 (车)

最简单的正规化技术,但有优雅的解释.$p$随时将每个神经元的输出设为零.

```math
\text{output} = \text{activation}(z) \cdot \text{mask} \quad \text{where }\text{mask}[i] \sim \text{Bernoulli}(1 - p)
```

$p = 0.5$时,每次前向传播都有一半神经元被置于零.网络无法预测哪些神经元可用,因此必须学习冗余表示.

集成 集 解释:含$N$个神经元并使用随机失活的网络有$2^N$个可能的子网络,对应神经元开放或关闭的每种组合.$2^N$个子网络,每个使用不同小批量――测试时使用全部神经元(不随时失活),将输出乘以$(1 - p)$匹配训练期间的期望值.$2^N$个子网络的预测,用一个模型得到了巨大的集成.

实践中,在训练时而不是测试时进行缩放,称为反向随机失活 (反向失活):

```math
\begin{aligned}
\text{During training:} \quad & \text{output} = \text{activation}(z) \cdot \text{mask} / (1 - p) \\
\text{During testing:} \quad & \text{output} = \text{activation}(z) \quad \text{(no change needed)}
\end{aligned}
```

试码完全不必知道随机失活的存在.

默认比例:变压器 为 p = 0.1,MLP 为 p = 0.5,CNN 为 p = 0.2-0.3──失活比例越高,正则化越强,欠拟合风险也越高──

### 权重减,L2 正则化(体重减退 (L2规律化))

转损中加入所有权重幅度的平方:

```math
\text{total\_loss} = \text{task\_loss} + \frac{\lambda}{2} \sum_i w_i^2
```

正则化项的梯度为$\lambda w$,因此每一步都将每个权重缩小到零,缩小与自身幅相比.

这有助于泛化,因为过量化模型往往使用大权重增加训练数据中的噪音.权重减轻让权重保持较小,限制模型的有效容量,迫使它依赖于稳健的可泛化的特征,而不是记住的特殊细节.

超参数$\lambda$控制强度,典型值为:

- 变压器 使用 AdamW 时为 0.01
- 美国广播公司
- 严重过拟合模型为0.1

根据第06课所述,权重减轻与L2正则化在 SGD 中等价,在亚当中不等价.

### 批归一化(批量正常化)

将每个层的输出沿小批量维度归结,再传递给下层.

对于某层的一个小批量激活值:

```math
\begin{aligned}
\mu &= \frac{1}{B} \sum_i x_i && \text{(batch mean)} \\
\sigma^2 &= \frac{1}{B} \sum_i (x_i - \mu)^2 && \text{(batch variance)} \\
\hat{x} &= \frac{x_i - \mu}{\sqrt{\sigma^2 + \epsilon}} && \text{(normalize)} \\
y &= \gamma \hat{x} + \beta && \text{(scale and shift)}
\end{aligned}
```

甘玛和贝塔是可学习的参数,允许网络在最优方案需要时撤销归化.没有它们,就等于强制每层输出平均值为零,方差为一,而这不一定符合网络需求.

**训练与推理的区别：**训练时,$\mu$和 $\sigma$根据目前小批量;推理时,使用训练中累积的移动平均势 = 0.1 的指数移动平均,即90% 旧值加 10% 新值)

据原稿称它减少了内部协变量偏移 (Internal Covariate Shift) ,即早期层更新时后层输入分布的变化――Santurkar等[3],2018年,表明这种解释是错误的.实际原因是,BatchNorm使损失曲面更平滑:梯度更有预测性,Lipschitz 常数更小,优化器可以安全地迈进更大的步骤.

批量有根本局限性:依赖批次统计.批量大小为1 时,平均值和方差没有意义;小批量<32) 时,统计噪音会损害性能.

### 层归一化 (层正常化)

根据特征维度而不是批量维度归结.

```math
\begin{aligned}
\mu &= \frac{1}{D} \sum_j x_j && \text{(feature mean)} \\
\sigma^2 &= \frac{1}{D} \sum_j (x_j - \mu)^2 && \text{(feature variance)} \\
\hat{x} &= \frac{x_j - \mu}{\sqrt{\sigma^2 + \epsilon}} \\
y &= \gamma \hat{x} + \beta
\end{aligned}
```

$D$是特征维度. 每个样本独立归结,不依赖批量大小. 这就是变压器使用LayerNorm而不是BatchNorm的原因.序列长度变化,批量往往很小.

变压器中层Norm可以放在每个自注意力块和前块之后  进后块,也可以放在之前 预LN,训练更稳定) 』

### 均方根归归一化 (RMSNorm)

张与森里奇 (Zhang & Sennrich) 提出的"平均值不减"标准.

```math
\begin{aligned}
\text{rms} &= \sqrt{\frac{1}{D} \sum_j x_j^2} \\
y &= \gamma \cdot \frac{x}{\text{rms}}
\end{aligned}
```

仅仅已――不计算平均值,也没有beta参数――观察表明,LayerNorm的重新存在――减平均值) 对模型性能的贡献很小,但消耗计算――移除它,可以保持准确率,同时减少约10%的开销――

们的们都在们的们中,们的们都在们的们中,们的们都在们的们中,们的们在们的们中,们的们在们的们中,们的们在们的们中,们的们在们的们中,们的们在们的们中,们的们在们的们中,们的们在们中,们的们在们中,们的们在们中,们的们在们中,们的们在们中,们的们在们中,们在们的们中,们的们在们中,们的们在们中,们的们在们中,们的们在们中,们的们在们中,们的们的们在们中,们的们的们的们.

### 归一化对比 (正常化比较)

```mermaid
graph TD
    subgraph "批归一化（Batch Normalization）"
        BN_D["对每个特征<br/>沿批量维度归一化"]
        BN_S["批次：[x1, x2, x3, x4]<br/>特征 1：归一化 [x1f1, x2f1, x3f1, x4f1]"]
        BN_P["需要批量 > 32<br/>训练与评估不同<br/>用于 CNN"]
    end
    subgraph "层归一化（Layer Normalization）"
        LN_D["对每个样本<br/>沿特征维度归一化"]
        LN_S["样本 x1：归一化 [f1, f2, f3, f4]"]
        LN_P["不依赖批量<br/>训练与评估相同<br/>用于 Transformer"]
    end
    subgraph "均方根归一化（RMS Normalization）"
        RN_D["类似 LayerNorm<br/>但不减去均值"]
        RN_S["只除以均方根（RMS）<br/>不居中"]
        RN_P["比 LayerNorm 快 10%<br/>准确率相同<br/>用于 LLaMA、Mistral"]
    end
```

### 用数据增强进行正则化 (数据增长作为规则化)

不修改模型,而是修改数据.

- 图像:随机剪切翻转转转色动随机遮 (随机剪切)
- 文本:同义词替换、回译(Back-Translation)、随机删除
- 音频:时间拉伸、音高偏移、添加噪音

效果与正规化相同:增加训练集的有效大小,使模型更难记住特定样本――只见过每张图像原始形态的模型可以记住它;见过每张图像的50个增强版本的模型,则被迫学习不变的结构――

### 早停 (早停)

最简单的正则化方法:验证损失开始上升时停止训练,此时模型尚未过于适合.

### 何时使用什么方法(何时应用什么)

```mermaid
flowchart TD
    Gap{"训练与测试<br/>准确率差距？"} -->|"> 10%"| Heavy["强正则化"]
    Gap -->|"5-10%"| Medium["中等正则化"]
    Gap -->|"< 5%"| Light["轻度正则化"]

    Heavy --> D5["随机失活 p=0.3-0.5"]
    Heavy --> WD2["权重衰减 0.01-0.1"]
    Heavy --> Aug["强数据增强"]
    Heavy --> ES["早停"]

    Medium --> D3["随机失活 p=0.1-0.2"]
    Medium --> WD1["权重衰减 0.001-0.01"]
    Medium --> Norm["批归一化或层归一化"]

    Light --> D1["随机失活 p=0.05-0.1"]
    Light --> WD0["权重衰减 1e-4"]
```

```figure
l2-regularization
```

## 动手实现(建立它)

### 步骤1:随机失活,训练与评估模式(步骤1:放弃 (火车和Eval模式))

```python
import random
import math


class Dropout:
    def __init__(self, p=0.5):
        self.p = p
        self.training = True
        self.mask = None

    def forward(self, x):
        if not self.training:
            return list(x)
        self.mask = []
        output = []
        for val in x:
            if random.random() < self.p:
                self.mask.append(0)
                output.append(0.0)
            else:
                self.mask.append(1)
                output.append(val / (1 - self.p))
        return output

    def backward(self, grad_output):
        grads = []
        for g, m in zip(grad_output, self.mask):
            if m == 0:
                grads.append(0.0)
            else:
                grads.append(g / (1 - self.p))
        return grads
```

### 步骤 2:L2 权重减小(步骤 2:L2 体重衰减)

```python
def l2_regularization(weights, lambda_reg):
    penalty = 0.0
    for w in weights:
        penalty += w * w
    return lambda_reg * 0.5 * penalty

def l2_gradient(weights, lambda_reg):
    return [lambda_reg * w for w in weights]
```

### 步骤3:批归一化(步骤3:批量正常化)

```python
class BatchNorm:
    def __init__(self, num_features, momentum=0.1, eps=1e-5):
        self.gamma = [1.0] * num_features
        self.beta = [0.0] * num_features
        self.eps = eps
        self.momentum = momentum
        self.running_mean = [0.0] * num_features
        self.running_var = [1.0] * num_features
        self.training = True
        self.num_features = num_features

    def forward(self, batch):
        batch_size = len(batch)
        if self.training:
            mean = [0.0] * self.num_features
            for sample in batch:
                for j in range(self.num_features):
                    mean[j] += sample[j]
            mean = [m / batch_size for m in mean]

            var = [0.0] * self.num_features
            for sample in batch:
                for j in range(self.num_features):
                    var[j] += (sample[j] - mean[j]) ** 2
            var = [v / batch_size for v in var]

            for j in range(self.num_features):
                self.running_mean[j] = (1 - self.momentum) * self.running_mean[j] + self.momentum * mean[j]
                self.running_var[j] = (1 - self.momentum) * self.running_var[j] + self.momentum * var[j]
        else:
            mean = list(self.running_mean)
            var = list(self.running_var)

        self.x_hat = []
        output = []
        for sample in batch:
            normalized = []
            out_sample = []
            for j in range(self.num_features):
                x_h = (sample[j] - mean[j]) / math.sqrt(var[j] + self.eps)
                normalized.append(x_h)
                out_sample.append(self.gamma[j] * x_h + self.beta[j])
            self.x_hat.append(normalized)
            output.append(out_sample)
        return output
```

### 步骤 4:层归一化(步骤 4:层正常化)

```python
class LayerNorm:
    def __init__(self, num_features, eps=1e-5):
        self.gamma = [1.0] * num_features
        self.beta = [0.0] * num_features
        self.eps = eps
        self.num_features = num_features

    def forward(self, x):
        mean = sum(x) / len(x)
        var = sum((xi - mean) ** 2 for xi in x) / len(x)

        self.x_hat = []
        output = []
        for j in range(self.num_features):
            x_h = (x[j] - mean) / math.sqrt(var + self.eps)
            self.x_hat.append(x_h)
            output.append(self.gamma[j] * x_h + self.beta[j])
        return output
```

### 步骤 5:RMSNorm(步骤 5:RMSNorm)

```python
class RMSNorm:
    def __init__(self, num_features, eps=1e-6):
        self.gamma = [1.0] * num_features
        self.eps = eps
        self.num_features = num_features

    def forward(self, x):
        rms = math.sqrt(sum(xi * xi for xi in x) / len(x) + self.eps)
        output = []
        for j in range(self.num_features):
            output.append(self.gamma[j] * x[j] / rms)
        return output
```

### 步骤 6:有没有规则化的训练对比 (步骤 6: 训练与没有规则化)

```python
def sigmoid(x):
    x = max(-500, min(500, x))
    return 1.0 / (1.0 + math.exp(-x))


def make_circle_data(n=200, seed=42):
    random.seed(seed)
    data = []
    for _ in range(n):
        x = random.uniform(-2, 2)
        y = random.uniform(-2, 2)
        label = 1.0 if x * x + y * y < 1.5 else 0.0
        data.append(([x, y], label))
    return data


class RegularizedNetwork:
    def __init__(self, hidden_size=16, lr=0.05, dropout_p=0.0, weight_decay=0.0):
        random.seed(0)
        self.hidden_size = hidden_size
        self.lr = lr
        self.dropout_p = dropout_p
        self.weight_decay = weight_decay
        self.dropout = Dropout(p=dropout_p) if dropout_p > 0 else None

        self.w1 = [[random.gauss(0, 0.5) for _ in range(2)] for _ in range(hidden_size)]
        self.b1 = [0.0] * hidden_size
        self.w2 = [random.gauss(0, 0.5) for _ in range(hidden_size)]
        self.b2 = 0.0

    def forward(self, x, training=True):
        self.x = x
        self.z1 = []
        self.h = []
        for i in range(self.hidden_size):
            z = self.w1[i][0] * x[0] + self.w1[i][1] * x[1] + self.b1[i]
            self.z1.append(z)
            self.h.append(max(0.0, z))

        if self.dropout and training:
            self.dropout.training = True
            self.h = self.dropout.forward(self.h)
        elif self.dropout:
            self.dropout.training = False
            self.h = self.dropout.forward(self.h)

        self.z2 = sum(self.w2[i] * self.h[i] for i in range(self.hidden_size)) + self.b2
        self.out = sigmoid(self.z2)
        return self.out

    def backward(self, target):
        eps = 1e-15
        p = max(eps, min(1 - eps, self.out))
        d_loss = -(target / p) + (1 - target) / (1 - p)
        d_sigmoid = self.out * (1 - self.out)
        d_out = d_loss * d_sigmoid

        for i in range(self.hidden_size):
            d_relu = 1.0 if self.z1[i] > 0 else 0.0
            d_h = d_out * self.w2[i] * d_relu
            self.w2[i] -= self.lr * (d_out * self.h[i] + self.weight_decay * self.w2[i])
            for j in range(2):
                self.w1[i][j] -= self.lr * (d_h * self.x[j] + self.weight_decay * self.w1[i][j])
            self.b1[i] -= self.lr * d_h
        self.b2 -= self.lr * d_out

    def evaluate(self, data):
        correct = 0
        total_loss = 0.0
        for x, y in data:
            pred = self.forward(x, training=False)
            eps = 1e-15
            p = max(eps, min(1 - eps, pred))
            total_loss += -(y * math.log(p) + (1 - y) * math.log(1 - p))
            if (pred >= 0.5) == (y >= 0.5):
                correct += 1
        return total_loss / len(data), correct / len(data) * 100

    def train_model(self, train_data, test_data, epochs=300):
        history = []
        for epoch in range(epochs):
            total_loss = 0.0
            correct = 0
            for x, y in train_data:
                pred = self.forward(x, training=True)
                self.backward(y)
                eps = 1e-15
                p = max(eps, min(1 - eps, pred))
                total_loss += -(y * math.log(p) + (1 - y) * math.log(1 - p))
                if (pred >= 0.5) == (y >= 0.5):
                    correct += 1
            train_loss = total_loss / len(train_data)
            train_acc = correct / len(train_data) * 100
            test_loss, test_acc = self.evaluate(test_data)
            history.append((train_loss, train_acc, test_loss, test_acc))
            if epoch % 75 == 0 or epoch == epochs - 1:
                gap = train_acc - test_acc
                print(f"    Epoch {epoch:3d}: train_acc={train_acc:.1f}%, test_acc={test_acc:.1f}%, gap={gap:.1f}%")
        return history
```

## 实际应用 (使用它)

皮托奇将为模块提供所有归化和正规化方法:

```python
import torch
import torch.nn as nn

model = nn.Sequential(
    nn.Linear(784, 256),
    nn.BatchNorm1d(256),
    nn.ReLU(),
    nn.Dropout(0.3),
    nn.Linear(256, 128),
    nn.BatchNorm1d(128),
    nn.ReLU(),
    nn.Dropout(0.3),
    nn.Linear(128, 10),
)

model.train()
out_train = model(torch.randn(32, 784))

model.eval()
out_test = model(torch.randn(1, 784))
```

`model.train()`现在,`model.eval()`切换至关重要――它随着失活的时间开启或关闭,并告诉BatchNorm 使用批次统计还是移动统计――推理前忘记`model.eval()`是深度学习最常见的错误之一:随机失活仍然有效,BatchNorm 仍然使用小批量统计,测试准确率会随机波动.

变压器的模式不同:

```python
class TransformerBlock(nn.Module):
    def __init__(self, d_model=512, nhead=8, dropout=0.1):
        super().__init__()
        self.attention = nn.MultiheadAttention(d_model, nhead, dropout=dropout)
        self.norm1 = nn.LayerNorm(d_model)
        self.ff = nn.Sequential(
            nn.Linear(d_model, d_model * 4),
            nn.GELU(),
            nn.Linear(d_model * 4, d_model),
            nn.Dropout(dropout),
        )
        self.norm2 = nn.LayerNorm(d_model)
        self.dropout = nn.Dropout(dropout)

    def forward(self, x):
        attended, _ = self.attention(x, x, x)
        x = self.norm1(x + self.dropout(attended))
        x = self.norm2(x + self.ff(x))
        return x
```

使用LayerNorm而不是BatchNorm,随机失活为p=0.1而不是p=0.5──这些是变压器的默认配置──

## 交付成果(发送它)

本课产出:
- `outputs/prompt-regularization-advisor.md`诊断过拟合并推合适正规化策略的提示词

## 练习(练习)

1. 为二维实现空间随机失活 (Spaceal Dropout):不丢弃单个神经元,而是丢弃整个特征通道――将连续特征分组视为通道,整个组丢弃来模拟它――在隐藏_size=32的圆形数据集网络上,与标准随机失活比较训练测试差距――

2. 练习四种配置:两种都不用,只用随机失活,只用标签平滑,两种都用.测量每种配置的最终训练测试准确率差距,哪种组合最小?

3. 在圆形数据集网络的隐藏层和激活函数之间添加BatchNorm 层――分别进行没有BatchNorm 的训练 0.01、0.05、0.1 的学习率――在普通网络发散的较高学习率下,BatchNorm 应仍然能够稳定训练――

4. 实现早停:每轮追踪测试损失,保存最佳权重,连续20轮测试损失未改善就停止――让正规化网络最多运行1000轮,报告哪个轮测试准确率最好,以及节省了多少轮计算――

5. 在4层而不是仅2层的网络中,使用相同权重的初始化,训练200轮,比较最终准确率,训练速度,以及第一层梯度幅度,验证RMSNorm在准确率相同的情况下更快.

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 过拟合（Overfitting） | “模型记住了数据” | 训练表现明显高于测试表现，表明学到了噪声而非信号 |
| 正则化（Regularization） | “防止过拟合” | 通过限制模型复杂度改善泛化的技术，包括随机失活、权重衰减、归一化和增强 |
| 随机失活（Dropout） | “随机删除神经元” | 训练时以概率 $p$ 随机将神经元置零，迫使网络学习冗余表示，等价于训练集成模型 |
| 权重衰减（Weight Decay） | “L2 惩罚” | 每步减去 $\lambda w$，使所有权重向零收缩，通过权重幅度惩罚复杂度 |
| 批归一化（Batch Normalization） | “按批次归一化” | 沿批量维度归一化层输出，训练用批次统计，推理用移动平均 |
| 层归一化（Layer Normalization） | “按样本归一化” | 在每个样本内沿特征归一化，不依赖批量，用于批量大小可变的 Transformer |
| 均方根归一化（RMSNorm） | “不算均值的 LayerNorm” | 移除 LayerNorm 的减均值步骤，准确率相同且速度提升 10% |
| 早停（Early Stopping） | “过拟合前停止” | 验证损失停止改善时终止训练，是最简单的正则化方法，常与其他方法并用 |
| 数据增强（Data Augmentation） | “少量数据变更多” | 变换训练输入（翻转、裁剪、噪声），增加有效数据集大小并迫使模型学习不变性 |
| 泛化差距（Generalization Gap） | “训练测试分割” | 训练与测试表现之间的差异，正则化旨在最小化这一差距 |

## 延伸阅读(进一步阅读)

- 随机失活:防止神经网络过拟合的简单方法 (Dropout:一个简单的方法来防止神经网络过适应)
- 通过减少内部协变量偏移加速深层网络训练 (Ioffe 与 Szegedy,批归一化:通过减少内部协变量偏移加速深层网络训练) 
- 张与森利奇,均方根层归归一化(根中方层正常化) (2019):表明RMSNorm 以更少计算匹配层Norm 准确率,已被LLaMA 和 Mistral 采用
- 张等,理解深度学习需要重新思考泛化(理解深度学习需要重新思考通用化) (2017):展示神经网络能记住随机标签的里程碑论文,挑战传统泛化观念
