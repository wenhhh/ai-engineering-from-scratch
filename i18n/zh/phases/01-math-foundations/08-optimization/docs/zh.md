# 优化(优化)

> 训练神经网络,无非是在寻找山谷的最低点.

**Type:** Build
**Language:**字符串
**Prerequisites:** 阶段 1，第 04–05 课（导数、梯度）
**Time:** ~75 分钟

## 学习目标 (学习目标)

- 从零实现普通梯度下降 (GD) 带动量随机梯度下降 (Stochastic Gradient Descent,SGD) 和亚当
- 根据Rosenbrock函数的收录情况,解释亚当为什么每个权重自适应调整学习率
- 凸与非凸损曲面的区别,解释点在高维空间中的作用
- 配置学习率调度(阶梯衰减、余弦退火、预热),提高训练稳定性

## 问题问题问题

你有损失函数,它告诉你模型有多大错误. 你有梯度,它告诉你哪个方向会增加损失.

最直接的方法很简单:沿梯度反向移动,用一个叫学习率的缩小步长,然后重复――这就是梯度下降,而且有效――但有效有前提――学习率过大,会直接穿越谷底,在两侧来反弹;过小,则需要走多几千步才能缓慢接近答案――遇到点时,即使没有找到最小值,也可能停止移动――

深度学习中的每个优化器都在回答同一个问题:如何更快,更可靠地到达谷底?

## 概念:概念

### 优化的含义 (优化意味着什么)

优化是寻找使函数最小化 (或最大化) 的输入值. 在机器学习中,函数是损失,输入是模型权重.

```
最小化 L(w)，其中：
  L = 损失函数
  w = 模型权重（可能包含数百万个参数）
```

### 普通梯度下降 (瓦尼拉))

计算损失与每个权重梯度相比,沿着各自梯度的反向移动权重,并使用学习率缩小步长.

```math
w = w - \text{lr} \cdot \text{gradient}
```

这就是整个算法,只有一个行.

```mermaid
graph TD
    A["* 起点（高损失）"] --> B["沿着与梯度相反的方向下坡移动"]
    B --> C["接近最小值"]
    C --> D["o 最小值（低损失）"]
```

### 学习率:最重要的超参数 (学习率:最重要的超参数)

学习率 (学习率) 控制步长,决定收过程的方方面面.

```mermaid
graph LR
    subgraph TooLarge["过大（lr = 1.0）"]
        A1["第 1 步"] -->|越过目标| A2["第 2 步"]
        A2 -->|越过目标| A3["第 3 步"]
        A3 -->|发散| A4["..."]
    end
    subgraph TooSmall["过小（lr = 0.0001）"]
        B1["第 1 步"] -->|微小步长| B2["第 2 步"]
        B2 -->|微小步长| B3["第 3 步"]
        B3 -->|10,000 步之后| B4["最小值"]
    end
    subgraph JustRight["恰当（lr = 0.01）"]
        C1["起点"] --> C2["..."] --> C3["约 100 步后收敛"]
    end
```

没有公式可以直接给出合适的学习率,需要通过实验寻找.

### 批量与小批量 (SGD vs 批量 vs 迷你批量)

通常梯度下降在每次更新前计算整个数据集上的梯度,称为批量梯度下降 (Batch Gradient Descent).

随机梯度下降 (SGD) 在单个随机样本上计算梯度,然后立即更新.

小批量梯度下降(迷你批量梯度下降)折中处理:在一小批量样本 ((32、64、128、256个) 上计算梯度,再更新──这是实践中普遍使用的方法──

| 变体 | 批大小 | 梯度质量 | 单步速度 | 噪声 |
|---------|-----------|-----------------|---------------|-------|
| 批量 GD | 整个数据集 | 精确 | 慢 | 无 |
| SGD | 1 个样本 | 噪声很大 | 快 | 高 |
| 小批量 | 32-256 | 较好的估计 | 均衡 | 中等 |

由于其存在的噪音,它可以帮助逃离浅部的极小值和点.

### 动量:滚下山坡的球(时刻:球滚下山坡)

往往的梯度下降只看当前的梯度. 如果梯度方向回来摆动,

```math
\begin{aligned}
v &= \beta \cdot v + \text{gradient} \\
w &= w - \text{lr} \cdot v
\end{aligned}
```

它不会遇到每一个起,停下来重新开始,而是沿着一致的方向积累速度,同时减弱振荡.

```mermaid
graph TD
    subgraph Without["无动量（曲折、缓慢）"]
        W1["起点"] -->|左| W2[" "]
        W2 -->|右| W3[" "]
        W3 -->|左| W4[" "]
        W4 -->|右| W5[" "]
        W5 -->|左| W6[" "]
        W6 --> W7["最小值"]
    end
    subgraph With["有动量（平滑、快速）"]
        M1["起点"] --> M2[" "] --> M3[" "] --> M4["最小值"]
    end
```

`beta`控制保留多少历史──beta 越大,动量越强,路径越平滑,但对方向变化的反应越慢──

### 亚当:自适应学习率

不同的权重需要不同的学习率.很少获得大梯度的权重,最终遇到大梯度时应迈出更大的步骤.

根据"自适应矩估计,适应时刻估计"的标准,

1. 一阶矩 第一时刻,$m$):梯度的滑动平均
2. 第二时刻,$v$):梯度平方的滑动平均

```math
\begin{aligned}
m &= \beta_1 \cdot m + (1 - \beta_1) \cdot \text{gradient} \\
v &= \beta_2 \cdot v + (1 - \beta_2) \cdot \text{gradient}^2 \\[4pt]
\hat{m} &= m / (1 - \beta_1^t) \quad \text{bias correction} \\
\hat{v} &= v / (1 - \beta_2^t) \quad \text{bias correction} \\[4pt]
w &= w - \text{lr} \cdot \hat{m} / (\sqrt{\hat{v}} + \epsilon)
\end{aligned}
```

关键在于除以`sqrt(v_hat)`◎大梯度对应除以大数量 (有效步长小),小梯度对应除以小数量 (小梯度对应除以小数量) ◎每个权重因此获得自己的自适应学习率.

默认超参数:`lr=0.001, beta1=0.9, beta2=0.999, epsilon=1e-8`这些默认值对大多数问题都很有效.

### 学习率调度 (学习率安排)

固定学习率是一种折中――初步希望用大步长快速前进;后期希望用小步长在最小值附近细调――

常见调度策略:

| 调度 | 公式 | 使用场景 |
|----------|---------|----------|
| 阶梯衰减（Step Decay） | 每 $N$ 个训练轮次执行 $\text{lr} = \text{lr} \cdot \text{factor}$ | 简单，便于手动控制 |
| 指数衰减（Exponential Decay） | $\text{lr} = \text{lr}_0 \cdot \text{decay}^t$ | 平滑下降 |
| 余弦退火（Cosine Annealing） | $\text{lr} = \text{lr} _{\min} + 0.5 \cdot (\text{lr} _{\max} - \text{lr} _{\min}) \cdot (1 + \cos(\pi t / T))$ | Transformer、现代训练流程 |
| 预热（Warmup）+ 衰减 | 先线性增加，再衰减 | 大模型，防止早期不稳定 |

### 凸与非凸 (凸与非凸)

凸函数(曲函数) 没有局部极小值陷:每个局部极小值都是全局最小值──对于存在最小值的光滑凸函数,只要学习率足够小,梯度下降就会收到该最小值──像.$f(x) = x^2$这样的二次函数就是凸函数,其最小值是唯一的.

神经网络的损失函数不凸显,包含许多局部极小值,

```mermaid
graph LR
    subgraph Convex["凸：一个山谷，一个答案"]
        direction TB
        CV1["高损失"] --> CV2["全局最小值"]
    end
    subgraph NonConvex["非凸：多个山谷和鞍点"]
        direction TB
        NC1["起点"] --> NC2["局部极小值"]
        NC1 --> NC3["鞍点"]
        NC1 --> NC4["全局最小值"]
    end
```

实际上,高维神经网络的局部极小值很少构成问题. 大多数局部极小值的损失接近整个局部最小值.

### 损失曲面可视化 (失景观视觉)

损失是权重的函数. 对包含100万个权重模型,损失曲面 (Loss Landscape) 位于1,000,001维空间中.

```mermaid
graph TD
    HL["高损失区域"] --> SP["鞍点"]
    HL --> LM["局部极小值"]
    SP --> LM
    SP --> GM["全局最小值"]
    LM -.->|"浅势垒"| GM
    style HL fill:#ff6666,color:#000
    style SP fill:#ffcc66,color:#000
    style LM fill:#66ccff,color:#000
    style GM fill:#66ff66,color:#000
```

极小值的泛化能力较差,平坦极小值的泛化能力较好. 这也是带动量 SGD 在最终测试准确率上常优于亚当的一个原因:其噪音防止优化器停留在极小值中.

```figure
gradient-descent
```

## 动手实现(建立它)

### 第1步:定义测试函数(第一步:定义测试函数)

罗森布洛克函数是经典的优化基准.其最小值位于 (1, 1),处于一个狭的山谷内.山谷很容易找到,但很难沿着谷进.

```math
f(x, y) = (1 - x)^2 + 100 \cdot (y - x^2)^2
```

```python
def rosenbrock(params):
    x, y = params
    return (1 - x) ** 2 + 100 * (y - x ** 2) ** 2

def rosenbrock_gradient(params):
    x, y = params
    df_dx = -2 * (1 - x) + 200 * (y - x ** 2) * (-2 * x)
    df_dy = 200 * (y - x ** 2)
    return [df_dx, df_dy]
```

### 第2步:普通梯度下降 (第2步:瓦尼拉梯度下降)

```python
class GradientDescent:
    def __init__(self, lr=0.001):
        self.lr = lr

    def step(self, params, grads):
        return [p - self.lr * g for p, g in zip(params, grads)]
```

### 第3步:带动量 SGD(步骤3:

```python
class SGDMomentum:
    def __init__(self, lr=0.001, momentum=0.9):
        self.lr = lr
        self.momentum = momentum
        self.velocity = None

    def step(self, params, grads):
        if self.velocity is None:
            self.velocity = [0.0] * len(params)
        self.velocity = [
            self.momentum * v + g
            for v, g in zip(self.velocity, grads)
        ]
        return [p - self.lr * v for p, v in zip(params, self.velocity)]
```

### 第4步:亚当

```python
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

        self.m = [
            self.beta1 * m + (1 - self.beta1) * g
            for m, g in zip(self.m, grads)
        ]
        self.v = [
            self.beta2 * v + (1 - self.beta2) * g ** 2
            for v, g in zip(self.v, grads)
        ]

        m_hat = [m / (1 - self.beta1 ** self.t) for m in self.m]
        v_hat = [v / (1 - self.beta2 ** self.t) for v in self.v]

        return [
            p - self.lr * mh / (vh ** 0.5 + self.epsilon)
            for p, mh, vh in zip(params, m_hat, v_hat)
        ]
```

### 第5步:运行并比较(第5步:运行和比较)

```python
def optimize(optimizer, func, grad_func, start, steps=5000):
    params = list(start)
    history = [params[:]]
    for _ in range(steps):
        grads = grad_func(params)
        params = optimizer.step(params, grads)
        history.append(params[:])
    return history

start = [-1.0, 1.0]

gd_history = optimize(GradientDescent(lr=0.0005), rosenbrock, rosenbrock_gradient, start)
sgd_history = optimize(SGDMomentum(lr=0.0001, momentum=0.9), rosenbrock, rosenbrock_gradient, start)
adam_history = optimize(Adam(lr=0.01), rosenbrock, rosenbrock_gradient, start)

for name, history in [("GD", gd_history), ("SGD+M", sgd_history), ("Adam", adam_history)]:
    final = history[-1]
    loss = rosenbrock(final)
    print(f"{name:6s} -> x={final[0]:.6f}, y={final[1]:.6f}, loss={loss:.8f}")
```

预期输出:亚当 收最快――带动量 SGD 路径更平滑――普通 GD 沿狭山谷缓慢前进――

## 实际应用 (使用它)

实践中使用 PyTorch 或 JAX 优化器──它们负责参数组、权重减肥,减肥,减肥,减肥,减肥,减肥,减肥,减肥,减肥,减肥,减肥,减肥,减肥,减肥,减肥,减肥,减肥,减肥,减肥,减肥,减肥,减肥,减肥,减肥,减肥,减肥,减肥,减肥,减肥,减肥,减肥,减肥,减肥,减肥,减肥,减肥,减肥,减肥,减肥,减肥,减肥,减肥,减肥,减肥,减肥,减肥,减肥,减肥,减肥,减肥,减肥,减肥,减肥,减肥,减肥,减肥,减肥,减肥,减肥,减肥等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等

```python
import torch

model = torch.nn.Linear(784, 10)

sgd = torch.optim.SGD(model.parameters(), lr=0.01, momentum=0.9)
adam = torch.optim.Adam(model.parameters(), lr=0.001)
adamw = torch.optim.AdamW(model.parameters(), lr=0.001, weight_decay=0.01)

scheduler = torch.optim.lr_scheduler.CosineAnnealingLR(adam, T_max=100)
```

经验法则:

- 从亚当开始,大多数问题无需调调就能工作.
- 需要最佳最终准确率,并且可以投入更多调整成本,转换为带动量 SGD (LR=0.01,动力=0.9) .
- 变压器使用亚当W(带解权重衰减的亚当)
- 训练超过几个轮次,始终使用学习率调度.
- 训练不稳时降低学习率,训练过慢时提高学习率――

## 交付成果(发送它)

本课交付一个帮助选择合适优化器的提示词,见 `outputs/prompt-optimizer-guide.md`,我知道.

在3阶段,从零训练神经网络中再次使用.

## 练习(练习)

1. **学习率扫描。**分别使用学习率 [0.0001, 0.0005, 0.001, 0.005, 0.01] 在罗森布洛克函数上运行普通梯度下降──绘制或打印各自在5000步后的最终损失,找出仍能收到的最大学习率──

2. **动量比较。**分别使用动量值 [0.0,0.5,0.9,0.99] 在罗森布洛克函数上运行SGD――追踪每一步的损失――哪个动量值收最快?哪个会超过目标?

3. **逃离鞍点。**定义函数$f(x, y) = x^2 - y^2$开始,比较普通的GD、带动量的SGD 和亚当的行为──哪个能逃离点?

4. **实现学习率衰减。**为 渐进的增长指数衰减调度:`lr = lr_0 * 0.999^step`比较使用和不使用的收情况在Rosenbrock函数上

### 提示(提示)

**练习 1。**通过各个学习率创建`GradientDescent(lr=...)`并且将传递给我们`optimize`(配合 `rosenbrock`和 `rosenbrock_gradient`散运行会表现为损失增长或变化`nan`最小值位于$(1, 1)$损失为0:

**练习 2。**为每一个动量创建`SGDMomentum(momentum=m)`记录每一步的损失.`find_convergence_step`较收取速度,并观察损失是否出现上下波动以判断冲击情况.

**练习 3。**写出梯度$(2x, -2y)$开始运行三种优化器──每100步一次打印$y$能逃离点的优化器会让$\lvert y \rvert$变得很大.

**练习 4。**在`GradientDescent`中保存 `lr_0`和步数计器,并`step`计算`lr = lr_0 * 0.999 ** step`印第0步和第1000步的学习率;它必须从`lr_0`下降到约$0.37 \times \text{lr}_0$,我知道.

## 关键术语(关键条款)

| 术语 | 通俗说法 | 实际含义 |
|------|----------------|----------------------|
| 梯度下降（Gradient Descent） | “往下坡走” | 减去学习率缩放后的梯度来更新权重，是最基本的优化器。 |
| 学习率（Learning Rate） | “步长” | 控制每次更新中权重移动距离的标量。过大导致发散，过小浪费计算。 |
| 动量（Momentum） | “继续滚动” | 将历史梯度累积为速度向量，减弱振荡，并加速沿一致方向的移动。 |
| 随机梯度下降（SGD） | “随机采样” | 在随机子集而非全数据集上计算梯度，实践中几乎总指小批量 SGD。 |
| 小批量（Mini-batch） | “一块数据” | 用于估计梯度的训练数据小子集（32-256 个样本），兼顾速度与梯度精度。 |
| Adam | “默认优化器” | 自适应矩估计。追踪各权重的梯度及梯度平方的滑动平均，为各权重分配自己的学习率。 |
| 偏差修正（Bias Correction） | “修复冷启动” | Adam 的一阶和二阶矩初始化为零。偏差修正通过除以 $(1 - \beta^t)$，补偿初始步骤中的偏差。 |
| 学习率调度（Learning Rate Schedule） | “随时间改变 lr” | 在训练过程中调整学习率的函数，前期大步走，后期小步走。 |
| 凸函数（Convex Function） | “一个山谷” | 任意局部极小值均为全局最小值的函数。梯度下降总能找到它。神经网络损失不是凸函数。 |
| 鞍点（Saddle Point） | “平坦但不是最小值” | 梯度为零，但在某些方向为极小值、另一些方向为极大值的点，在高维空间中常见。 |
| 损失曲面（Loss Landscape） | “地形” | 在权重空间上绘制的损失函数，可沿两个随机方向切片来可视化。 |
| 收敛（Convergence） | “到达目标” | 优化器到达进一步更新也不能明显降低损失的位置。 |

## 延伸阅读(进一步阅读)

- [Sebastian Ruder：梯度下降优化算法综述](https://ruder.io/optimizing-gradient-descent/)- 全面介绍主要优化器
- [动量为何真正有效（Distill）](https://distill.pub/2017/momentum/)- 动量动力学互动可视化
- [Adam：一种随机优化方法（Kingma 与 Ba，2014）](https://arxiv.org/abs/1412.6980)- 亚当 原始论文,简短易读
- [神经网络损失曲面可视化（Li 等，2018）](https://arxiv.org/abs/1712.09913)- 展示尖与平坦极小值的论文
