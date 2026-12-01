# 优化器 (优化器)

> 梯度下降告诉你朝哪个方向走,但不说明走多多远多快.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 第 03.05 课（损失函数，Loss Functions）
**Time:** ~75 分钟

## 学习目标 (学习目标)

- 通过Python从零实现SGD 带动量SGD 亚当和亚当W 优化器
- 解释亚当的偏差修正(偏差修正) 如何补偿训练早期零初始化的矩估计
- 在同一个任务上演示亚当W为什么比带 L2 正规化的亚当更好
- 为变压器,CNN,GAN及微调选择合适的优化器与默认超参数

## 问题问题问题

你计算了梯度,知道第 4,721 个权重应减小0.003 降低损失.但 0.003 是什么单位?按什么缩小?第 1 步和第 1,000 步应移动相同的距离吗?

平均梯度下降在每一步对每参数应用相同的学习率:$w = w - \text{lr} \cdot \text{gradient}$,这带来了三个问题,使实际训练神经网络变得困难.

首先是振荡 (振) ⋅损失曲面很少像平滑的碗,更像狭长的山谷.梯度指向横穿山谷的方向,而不是沿着山谷的平缓方向.梯度下降在狭的维度上反弹,但在有用的方向上进展很小.你见过这种情况:损失快速下降后进入平台期,不是模型收获,而是它在振荡中.

其次,所有参数都用同一个学习率不合理.有些权重需要大更新.

第三是点 (点) △高维损失曲面中存在大片梯度接近零的平面区域──普通的SGD 按梯度大小缓慢爬行,速度实际上接近零──模型看似卡住了,其实只是处于平面区域,另一边仍然有有用的下降方向──但SGD 没有机制推动它穿过这里──

亚当解决了三个问题. 它为每个参数维护两个移动平均值:平均梯度 (动量,处理振荡) 和梯度平方的平均值 (自适应学习率,处理不同尺度).

## 概念:概念

### 随机梯度下降 (SGD)

最简单的优化器──在小批量中 (Mini-Batch) 上计算梯度,沿反方向迈步──

```math
w = w - \text{lr} \cdot \text{gradient}
```

随机 意味着使用数据的随机集群 (小批量) 估计梯度,而不是整个数据集.

学习率是唯一的调节参数.过高会导致损失散发,过低则训练时间过长. 最优的价值取决于结构,数据,批量大小以及当前训练阶段.

### 动量(时刻)

小球滚下山坡的比喻虽然经常被使用,但很准确.

```math
\begin{aligned}
m_t &= \beta \, m_{t-1} + \text{gradient} \\
w &= w - \text{lr} \cdot m_t
\end{aligned}
```

总是为0.9控制保留多少历史.$\beta = 0.9$时,动量大致对应近期10个梯度的平均值$1 / (1 - 0.9) = 10$

这为什么可以解决振荡:方向一致的梯度积累,方向翻转的梯度抵消. 在狭窄山谷中,横向分量每步变号,因此被抑制;纵向分量保持一致,因此被放大.

实际数值:在不良条件下损失曲面上,单个 SGD 可能需要10,000步;同样的问题中,带动量 SGD($\beta = 0.9$它们通常只需要3,000-5,000步.

### 均方根传播(RMSProp)

首先,由Hinton在Coursera课程中提出的真正有效的个性自适应学习率方法,从未正式发表过.

```math
\begin{aligned}
s_t &= \beta \, s_{t-1} + (1 - \beta) \cdot \text{gradient}^2 \\
w &= w - \text{lr} \cdot \frac{\text{gradient}}{\sqrt{s_t} + \epsilon}
\end{aligned}
```

$s_t$追踪梯度平方的移动平均.梯度持续较大的参数除了较大的数量,有效学习率较小;梯度较小的参数除了较小的数量,有效学习率更大.

这解决了所有参数一个学习率的问题.一直获得大更新权重可能已经接近目标,应慢下来;一直获得小更新权重可能没有训练,应加快.

子 (通常为1e-8) 防止参数未更新时除以零.

### 亚当:动量加 RMSProp(亚当:动力 + RMSProp)

亚当结合了两种思想,为每个参数维护两个指数移动平均:

```math
\begin{aligned}
m_t &= \beta_1 m_{t-1} + (1 - \beta_1) \cdot \text{gradient} && \text{(first moment: mean)} \\
v_t &= \beta_2 v_{t-1} + (1 - \beta_2) \cdot \text{gradient}^2 && \text{(second moment: variance)}
\end{aligned}
```

**偏差修正（Bias Correction）**对于""的关键细节,$m_1 = (1 - \beta_1) \cdot \text{gradient}$,我知道.$\beta_1 = 0.9$时,它只有$0.1 \cdot \text{gradient}$由于移动平均水平尚未预期,偏差修改对此进行补偿:

```math
\begin{aligned}
\hat{m} &= \frac{m_t}{1 - \beta_1^t} \\
\hat{v} &= \frac{v_t}{1 - \beta_2^t}
\end{aligned}
```

第一个步骤$\beta_1 = 0.9$时:$\hat{m} = m_1 / (1 - 0.9) = m_1 / 0.1 =$实际梯度――到第100步,$(1 - 0.9^{100})$差异修正在最初的10步很重要,50步后便无关紧要.

更新公式:

```math
w = w - \text{lr} \cdot \frac{\hat{m}}{\sqrt{\hat{v}} + \epsilon}
```

默认值:$\text{lr} = 0.001$,我知道.$\beta_1 = 0.9$,我知道.$\beta_2 = 0.999$,我知道.$\epsilon = 10^{-8}$△这些默认值适用于80%的问题.$\beta_2$几乎没有修改$\beta_1$或$\epsilon$,我知道.

### 亚当W:正确的权重衰减

         $\lambda w^2$在普通的SGD中,这等于减重 (减重) 减重 (减重) 减重.$\lambda w$但在亚当中,这种价格关系不存在.

洛希洛夫和哈特的洞察是:在损失增加L2之后,亚当处理梯度时,自适应学习率也会缩小正规化项.

亚当W 在亚当更新后直接对减肥应用,解决了这个问题:

```math
w = w - \text{lr} \cdot \frac{\hat{m}}{\sqrt{\hat{v}} + \epsilon} - \text{lr} \cdot \lambda w
```

权重衰减项$\text{lr} \cdot \lambda w$) 不被亚当的自适应因子缩小,每个参数都按相同比例缩小.

这看起来是小细节,其实不是.几乎所有任务中,AdamW都比Adam + L2 正则化收到更好的解.

### 学习率:最重要的超参数(学习率:最重要的超参数)

```mermaid
graph TD
    LR["学习率（Learning Rate）"] --> TooHigh["过高（lr > 0.01）"]
    LR --> JustRight["恰当"]
    LR --> TooLow["过低（lr < 0.00001）"]

    TooHigh --> Diverge["损失爆炸<br/>权重为 NaN<br/>训练崩溃"]
    JustRight --> Converge["损失稳定下降<br/>达到良好最小值<br/>泛化良好"]
    TooLow --> Stall["损失缓慢下降<br/>困在次优最小值<br/>浪费计算"]

    JustRight --> Schedule["通常需要调度"]
    Schedule --> Warmup["预热：从 0 升到最大值<br/>训练的前 1-10%"]
    Schedule --> Decay["衰减：随时间降低<br/>余弦或线性"]
```

调整一个超参数,调整学习率,调整学习率改变10倍的影响,比你做出的任何架构决策大.

- 总体数:lr=0.01到0.1
- 亚当/亚当W:lr=1e-4到3e-4
- 微调预训练模型:lr = 1e-5 到 5e-5
- 学习率预热:前1-10%的步骤数量中线性上升

### 优化器对比 (优化器对比)

```mermaid
flowchart LR
    subgraph "优化路径（Optimization Path）"
        SGD_P["SGD<br/>横穿山谷振荡<br/>缓慢但能找到平坦最小值"]
        Mom_P["SGD + 动量（Momentum）<br/>路径更平滑<br/>速度为 SGD 的 3x"]
        Adam_P["Adam<br/>逐参数自适应<br/>收敛快速"]
        AdamW_P["AdamW<br/>Adam + 正确衰减<br/>泛化最佳"]
    end
    SGD_P --> Mom_P --> Adam_P --> AdamW_P
```

### 各优化器的优势场景 (当每个优化器赢得时)

```mermaid
flowchart TD
    Task["你在训练什么？"] --> Type{"模型类型？"}

    Type -->|"Transformer / 大语言模型（LLM）"| AdamW["AdamW<br/>lr=1e-4, wd=0.01-0.1"]
    Type -->|"卷积神经网络（CNN）/ ResNet"| SGD_M["SGD + 动量<br/>lr=0.1, momentum=0.9"]
    Type -->|"生成对抗网络（GAN）"| Adam2["Adam<br/>lr=2e-4, beta1=0.5"]
    Type -->|"微调（Fine-tuning）"| AdamW2["AdamW<br/>lr=2e-5, wd=0.01"]
    Type -->|"尚不确定"| Default["从 AdamW 开始<br/>lr=3e-4, wd=0.01"]
```

```figure
optimizer-trajectory
```

## 动手实现(建立它)

### 步骤 1:普通 SGD(步骤 1:瓦尼拉 SGD)

```python
class SGD:
    def __init__(self, lr=0.01):
        self.lr = lr

    def step(self, params, grads):
        for i in range(len(params)):
            params[i] -= self.lr * grads[i]
```

### 步骤 2:带动量 SGD(步骤 2: SGD与动力)

```python
class SGDMomentum:
    def __init__(self, lr=0.01, beta=0.9):
        self.lr = lr
        self.beta = beta
        self.velocities = None

    def step(self, params, grads):
        if self.velocities is None:
            self.velocities = [0.0] * len(params)
        for i in range(len(params)):
            self.velocities[i] = self.beta * self.velocities[i] + grads[i]
            params[i] -= self.lr * self.velocities[i]
```

### 步骤3:亚当

```python
import math

class Adam:
    def __init__(self, lr=0.001, beta1=0.9, beta2=0.999, epsilon=1e-8):
        self.lr = lr
        self.beta1 = beta1
        self.beta2 = beta2
        self.epsilon = epsilon
        self.m = None
        self.v = None
        self.t = 0

    def step(self, params, grads):
        if self.m is None:
            self.m = [0.0] * len(params)
            self.v = [0.0] * len(params)

        self.t += 1

        for i in range(len(params)):
            self.m[i] = self.beta1 * self.m[i] + (1 - self.beta1) * grads[i]
            self.v[i] = self.beta2 * self.v[i] + (1 - self.beta2) * grads[i] ** 2

            m_hat = self.m[i] / (1 - self.beta1 ** self.t)
            v_hat = self.v[i] / (1 - self.beta2 ** self.t)

            params[i] -= self.lr * m_hat / (math.sqrt(v_hat) + self.epsilon)
```

### 步骤 4:亚当W(步骤 4:亚当W)

```python
class AdamW:
    def __init__(self, lr=0.001, beta1=0.9, beta2=0.999, epsilon=1e-8, weight_decay=0.01):
        self.lr = lr
        self.beta1 = beta1
        self.beta2 = beta2
        self.epsilon = epsilon
        self.weight_decay = weight_decay
        self.m = None
        self.v = None
        self.t = 0

    def step(self, params, grads):
        if self.m is None:
            self.m = [0.0] * len(params)
            self.v = [0.0] * len(params)

        self.t += 1

        for i in range(len(params)):
            self.m[i] = self.beta1 * self.m[i] + (1 - self.beta1) * grads[i]
            self.v[i] = self.beta2 * self.v[i] + (1 - self.beta2) * grads[i] ** 2

            m_hat = self.m[i] / (1 - self.beta1 ** self.t)
            v_hat = self.v[i] / (1 - self.beta2 ** self.t)

            params[i] -= self.lr * m_hat / (math.sqrt(v_hat) + self.epsilon)
            params[i] -= self.lr * self.weight_decay * params[i]
```

### 步骤5:训练对比

在第05课圆形数据集中,使用四种优化器训练相同的双层网络,比较收收收情况.

```python
import random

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


class OptimizerTestNetwork:
    def __init__(self, optimizer, hidden_size=8):
        random.seed(0)
        self.hidden_size = hidden_size
        self.optimizer = optimizer

        self.w1 = [[random.gauss(0, 0.5) for _ in range(2)] for _ in range(hidden_size)]
        self.b1 = [0.0] * hidden_size
        self.w2 = [random.gauss(0, 0.5) for _ in range(hidden_size)]
        self.b2 = 0.0

    def get_params(self):
        params = []
        for row in self.w1:
            params.extend(row)
        params.extend(self.b1)
        params.extend(self.w2)
        params.append(self.b2)
        return params

    def set_params(self, params):
        idx = 0
        for i in range(self.hidden_size):
            for j in range(2):
                self.w1[i][j] = params[idx]
                idx += 1
        for i in range(self.hidden_size):
            self.b1[i] = params[idx]
            idx += 1
        for i in range(self.hidden_size):
            self.w2[i] = params[idx]
            idx += 1
        self.b2 = params[idx]

    def forward(self, x):
        self.x = x
        self.z1 = []
        self.h = []
        for i in range(self.hidden_size):
            z = self.w1[i][0] * x[0] + self.w1[i][1] * x[1] + self.b1[i]
            self.z1.append(z)
            self.h.append(max(0.0, z))

        self.z2 = sum(self.w2[i] * self.h[i] for i in range(self.hidden_size)) + self.b2
        self.out = sigmoid(self.z2)
        return self.out

    def compute_grads(self, target):
        eps = 1e-15
        p = max(eps, min(1 - eps, self.out))
        d_loss = -(target / p) + (1 - target) / (1 - p)
        d_sigmoid = self.out * (1 - self.out)
        d_out = d_loss * d_sigmoid

        grads = [0.0] * (self.hidden_size * 2 + self.hidden_size + self.hidden_size + 1)
        idx = 0
        for i in range(self.hidden_size):
            d_relu = 1.0 if self.z1[i] > 0 else 0.0
            d_h = d_out * self.w2[i] * d_relu
            grads[idx] = d_h * self.x[0]
            grads[idx + 1] = d_h * self.x[1]
            idx += 2

        for i in range(self.hidden_size):
            d_relu = 1.0 if self.z1[i] > 0 else 0.0
            grads[idx] = d_out * self.w2[i] * d_relu
            idx += 1

        for i in range(self.hidden_size):
            grads[idx] = d_out * self.h[i]
            idx += 1

        grads[idx] = d_out
        return grads

    def train(self, data, epochs=300):
        losses = []
        for epoch in range(epochs):
            total_loss = 0.0
            correct = 0
            for x, y in data:
                pred = self.forward(x)
                grads = self.compute_grads(y)
                params = self.get_params()
                self.optimizer.step(params, grads)
                self.set_params(params)

                eps = 1e-15
                p = max(eps, min(1 - eps, pred))
                total_loss += -(y * math.log(p) + (1 - y) * math.log(1 - p))
                if (pred >= 0.5) == (y >= 0.5):
                    correct += 1
            avg_loss = total_loss / len(data)
            accuracy = correct / len(data) * 100
            losses.append((avg_loss, accuracy))
            if epoch % 75 == 0 or epoch == epochs - 1:
                print(f"    Epoch {epoch:3d}: loss={avg_loss:.4f}, accuracy={accuracy:.1f}%")
        return losses
```

## 实际应用 (使用它)

皮托尔奇优化器处理参数组,梯度剪切和学习率调度:

```python
import torch
import torch.optim as optim

model = torch.nn.Sequential(
    torch.nn.Linear(784, 256),
    torch.nn.ReLU(),
    torch.nn.Linear(256, 10),
)

optimizer = optim.AdamW(model.parameters(), lr=3e-4, weight_decay=0.01)

scheduler = optim.lr_scheduler.CosineAnnealingLR(optimizer, T_max=100)

for epoch in range(100):
    optimizer.zero_grad()
    output = model(torch.randn(32, 784))
    loss = torch.nn.functional.cross_entropy(output, torch.randint(0, 10, (32,)))
    loss.backward()
    torch.nn.utils.clip_grad_norm_(model.parameters(), max_norm=1.0)
    optimizer.step()
    scheduler.step()
```

固定模式是:零_grad、前进、损失、后退、 片) 、 步、 时间表 (※记住这个顺序,例如在优化器.步() 之前调用时间表.步),是隐藏错误的常见来源──

对于CNN,许多实践者仍然偏爱带动量 SGD ((lr=0.1、momentum=0.9、weight_decay=1e-4),配合阶梯或余弦调度──SGD 能找到更平坦的最小值,往往泛化更好──对于变压器和LLM,AdamW 配合预热与余弦衰减是通用默认方案──没有测量依据,不要反向共识走──

## 交付成果(发送它)

本课产出:
- `outputs/prompt-optimizer-selector.md`选择合适优化器和学习率的决策提示词

## 练习(练习)

1. 实现Nesterov 动量,在前位置$w - \text{lr} \cdot \beta v$现在的位置是计算梯度.

2. 实现学习率预热调度:前10%的训练步数从0线性升至max_lr,再余弦衰减至0――对比带预热与不带预热的亚当,测量在圆形数据集中达到90% 准确率分别需要多少轮──

3. 在亚当训练中追踪每个参数的有效学习率:$\text{lr} \cdot \hat{m} / (\sqrt{\hat{v}} + \epsilon)$△绘制第10、50、200步后的有效学习率分布──所有参数都按相同的速度更新吗?

4. 实现按全局范数的梯度剪裁 (Gradient Clipping),最大梯度范数设为1.0──使用高学习率 (Adam's lr=0.01) 分别进行剪裁和无剪裁训练──使用10个随机种子,统计两种情况分别有多少次发散损失变为NaN)──

5. 在大权重网络上比较亚当与亚当W──将所有权重初始化为 [-5, 5] 内的随机值,远大于正常范围──设置权重_减值=0.1,训练200轮──绘制两种优化器训练期间的权重L2范数,亚当W应更快缩减权重──

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 学习率（Learning Rate） | “步长” | 梯度更新的标量乘数，是训练中影响最大的单个超参数 |
| 随机梯度下降（SGD） | “基本梯度下降” | 在小批量上计算梯度，通过减去 $\text{lr} \cdot \text{gradient}$ 更新权重 |
| 动量（Momentum） | “滚动小球的比喻” | 历史梯度的指数移动平均，抑制振荡、加速方向一致的移动 |
| 均方根传播（RMSProp） | “自适应学习率” | 每个参数的梯度除以其近期梯度的移动均方根，平衡学习率 |
| Adam | “默认优化器” | 结合动量（一阶矩）与 RMSProp（二阶矩），并在初始步骤进行偏差修正 |
| AdamW | “正确实现的 Adam” | 带解耦权重衰减的 Adam，直接对权重而非通过梯度应用正则化 |
| 偏差修正（Bias Correction） | “移动平均的预热” | 除以 $(1 - \beta^t)$，补偿 Adam 矩估计的零初始化偏差 |
| 权重衰减（Weight Decay） | “收缩权重” | 每步减去权重值的一定比例，是惩罚大权重的正则化方法 |
| 学习率调度（Learning Rate Schedule） | “随时间改变 lr” | 训练期间调整学习率的函数，现代默认是预热加余弦衰减 |
| 梯度裁剪（Gradient Clipping） | “限制梯度范数” | 梯度向量范数超过阈值时按比例缩小，防止梯度爆炸导致的更新 |

## 延伸阅读(进一步阅读)

- 亚当:一种随机优化方法 (Adam:A Method for Stochastic Optimization) (2014):Adam 原始论文,包含收分析和偏差修正推导
- 洛希洛夫与哈特,解权重减正则化(脱节体重减法规范化)(2017):证明L2正则化与权重减在亚当中不等价,并提出亚当W
- 史密斯,用于训练神经网络的循环学习率 ()                                                                                                                                                                                                                                                     
- 鲁德,梯度下降优化算法概述(一个概述的渐进下降优化算法) (2016):涵盖各种优化器变体的优秀综述,包含清晰对比和直觉解释
