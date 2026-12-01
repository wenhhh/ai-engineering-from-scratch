# 流匹配与整流流(流量匹配和修改流量)

> 扩散模型从噪音沿曲路径走到数据,因此需要20至50个采样步骤――流匹配 (Lipman等,2023) 与整流流 ((Liu等,2022) 训练直线路径――路径更直意味着步数更少、推理更快──稳定扩散3、Flux.1、AudioCraft 2 都在2024年转向流匹配――

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 8 · 06（DDPM），阶段 1 · 微积分
**Time:** ~45 分钟

## 问题问题问题

转向过程是从$\mathcal{N}(0, I)$回到数据分布的1000步随机游走.DDIM将其缩小为20至50个确定性步骤.

如果能让模型的噪音到数据路径成为直线,$t=1$到了$t=0$单个 尤勒步 步就可行――流匹配 (流相匹配) 直接这样构造:定义从 $x_1 \sim \mathcal{N}(0, I)$到了$x_0 \sim \text{data}$炼向量场$v_\theta(x, t)$匹配时间导数,推理时积分.

整流流: 修改流;Liu,2022) 进一步:通过重流: 流: 代拉直路径,让ODE 逐步接近线性:

## 概念:概念

![流匹配：噪声与数据间的直线插值](../assets/flow-matching.svg)

### 直线流(直线流)

定义:

```math
x_t = t \cdot x_1 + (1 - t) \cdot x_0, \quad t \in [0, 1]
```

其中$x_0 \sim \text{data}$没有任何$x_1 \sim \mathcal{N}(0, I)$△沿着直线的时间导数是常数:

```math
\frac{dx_t}{dt} = x_1 - x_0
```

定义神经向量场$v_\theta(x_t, t)$训练它匹配该导数:

```math
L = \mathbb{E}_{x_0, x_1, t} \left\lVert v_\theta(x_t, t) - (x_1 - x_0) \right\rVert^2
```

这就是**条件流匹配（Conditional Flow Matching，CFM）**损失(Lipman,2023) ◎训练无需模拟,从不展开ODE──只采样$(x_0, x_1, t)$并回归了.

### 采样(采样)

推理时沿时间*反向*积分学习到的向量场:

```math
x_{t-\Delta t} = x_t - \Delta t \cdot v_\theta(x_t, t)
```

从$x_1 \sim \mathcal{N}(0, I)$开始,用尤勒步降到$t=0$,我知道.

### 整流流(Liu,2022) 修正流 (Liu 2022)

直接流有效,但学习的路径*实际上不是直线*,因为许多$x_0$可映射到同一个$x_1$路径会曲──整流的重流步骤:

1. 用随时配对训练流模型$v_1$,我知道.
2. 将$v_1$从$x_1$积分至落点$x_0$采样 N 对$(x_1, x_0)$,我知道.
3. 在这些配对实例上训练$v_2$△对现在经过ODE 匹配,两者间直线插值确实更平.
4. 复制

在实践中,2次重流可接近线性,实现2至4步推理──SDXL-Turbo、SD3-Turbo、LCM都是从流匹配蒸而来的模型──

### 为何 2024 年在图像领域胜出(为什么这在2024 年赢得了图像)

三个原因:

1. **训练无需模拟**训练不展开ODE,实现简单――
2. **损失几何更好**信号与噪音比率 (SNR) 均,而DDPM ε 损失在调度两端的SNR差距.
3. **推理更快**实现SDXL-Turbo质量的8步,加一致性蒸可完成的8步.

## 流匹配与DDPM 的精确联系(流量匹配与DDPM 确切的连接)

高斯条件路径的流匹配就是*特定噪音调度下*扩散――选择$x_t = \alpha(t) x_0 + \sigma(t) x_1$调度,流匹配就回原为斯特拉顿维奇重写的扩散,$v = \alpha' \cdot x_0 - \sigma' \cdot x_1$△高斯路径下两者代数等价──

流匹配带来的新增值是目标的*清晰性*(普通速度) 、更干净的损失,以及非高插值的自由.

```figure
normalizing-flow
```

## 动手实现(建立它)

`code/main.py`在双态高斯混合中实现一个流量匹配.$v_\theta(x, t)$通过直线目标训练的微型多层感知机 (MLP) 推理时分积分1、2、4、20个尤勒步骤,比较样本质量──

### 第1步:训练损失 (第1步:训练损失)

```python
def train_step(x0, net, rng, lr):
    x1 = rng.gauss(0, 1)
    t = rng.random()
    x_t = t * x1 + (1 - t) * x0
    target = x1 - x0
    pred = net_forward(x_t, t)
    loss = (pred - target) ** 2
    # backprop + update
```

### 第2步:多步推理(步骤2:多步推断)

```python
def sample(net, num_steps):
    x = rng.gauss(0, 1)
    for i in range(num_steps):
        t = 1.0 - i / num_steps
        dt = 1.0 / num_steps
        x -= dt * net_forward(x, t)
    return x
```

### 第3步:比较步数(步骤3:比较步数)

预期四步采样器已匹配二十步质量,这对延迟意味着重大.

## 常见陷 (陷)

- **时间参数化。**流匹配$t \in [0, 1]$没有任何$t=0$是数据,$t=1$是噪音.$t \in [0, T]$没有任何$t=0$是数据,$t=T$是噪音.方向相同.尺度不同.论文常弄错.
- **调度选择。**整流流直线是典型流匹配调度,但可用余弦或逻辑 正态
- **重流成本。**只有确实需要1到2步的推理才能完成.
- **无分类器引导（Classifier-Free Guidance，CFG）仍适用。**在线性组合中将$\epsilon$换成$v$其他:$v_{\text{cfg}} = (1+w) v_{\text{cond}} - w v_{\text{uncond}}$,我知道.

## 实际应用 (使用它)

| 用途 | 2026 年技术栈 |
|----------|-----------|
| 最佳质量文生图 | 流匹配：SD3、Flux.1-dev |
| 1 至 4 步文生图 | 蒸馏流匹配：Flux.1-schnell、SD3-Turbo、SDXL-Turbo |
| 实时推理 | 从流匹配基模型做一致性蒸馏（LCM、PCM） |
| 音频生成 | 流匹配：Stable Audio 2.5、AudioCraft 2 |
| 视频生成 | 流匹配与扩散混合（Sora、Veo、Stable Video） |
| 科学／物理（粒子轨迹、分子） | 流匹配与等变向量场 |

据报道,目前的情况是不太清楚.

## 交付成果(发送它)

保存`outputs/skill-fm-tuner.md`△技能接收扩散式模型规范,转成流匹配训练配置:调度选择、时间采样分布(均/逻辑 正态) 、优化器、重流计划、目标步数、评估方案──

## 练习(练习)

1. **简单。**运行`code/main.py`实际数据分布的平均差距 (MSE) 较20步
2. **中等。**从平均$t$采样改为逻辑 正态(采样集中于中部) ――模型质量是否提高?
3. **困难。**实现一次重流:积分第一个模型产生配对$(x_0, x_1)$对于二维模型,比较单步样本质量.

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 流匹配（Flow Matching） | “直线扩散” | 训练 $v_\theta(x, t)$ 沿插值路径匹配 $x_1 - x_0$。 |
| 整流流（Rectified Flow） | “重流” | 拉直已学习流的迭代过程。 |
| 速度场（Velocity Field） | “v_θ” | 模型输出，即移动 $x_t$ 的方向。 |
| 直线插值（Straight-line Interpolant） | “路径” | $x_t = (1-t) \cdot x_0 + t \cdot x_1$；目标导数很简单。 |
| Euler 采样器（Euler Sampler） | “一阶 ODE 求解器” | 最简单积分器，路径直时效果好。 |
| logit 正态 t（Logit-normal t） | “SD3 采样” | 将 $t$ 采样集中到梯度最强的中间值。 |
| 一致性蒸馏（Consistency Distillation） | “单步采样器” | 训练学生将任意 $x_t$ 直接映射到 $x_0$。 |
| 速度 CFG（CFG with Velocity） | “v-CFG” | $v_{\text{cfg}} = (1+w) v_{\text{cond}} - w v_{\text{uncond}}$；同一技巧，新变量。 |

## 生产说明:Flux.1-schnell 展示流匹配的最高速度(生产注:Flux.1-schnell是最快的流量匹配)

流匹配的生产胜利是Flux.1-schnell:将流匹配DiT 蒸为1至4个推理步骤,保留Flux-dev 级质量。尼尔的在8GB机器运行中流笔记本是参考部署方案:T5 + CLIP 编码、量化MMDiT 去噪音(schnell 4 步,dev 50 步)、VAE 解码──成本如下:

| 变体 | 步数 | L4 上 1024² 延迟 | 总浮点运算量（相对值） |
|---------|-------|------------------------|------------------------|
| Flux.1-dev（原始） | 50 | ~15 s | 1.0× |
| Flux.1-schnell | 4 | ~1.2 s | 0.08×（快 12 倍） |
| SDXL-base | 30 | ~4 s | 0.25× |
| SDXL-Lightning 两步版 | 2 | ~0.3 s | 0.03× |

生产规则:**流匹配基模型加蒸馏，是 2026 年快速文生图的默认方案。**各大厂商都交付此组合:SD3-Turbo(SD3 + 流 + 蒸) 、Flux-schnell(Flux-dev + 整流流拉直) 、CogView-4-Flash──纯扩散基模型仅存于旧检查点──

## 延伸阅读(进一步阅读)

- [Liu、Gong、Liu（2022）：直且快的流：用整流流学习生成和传输数据（Flow Straight and Fast: Learning to Generate and Transfer Data with Rectified Flow）](https://arxiv.org/abs/2209.03003)整流流.
- [Lipman 等（2023）：用于生成建模的流匹配（Flow Matching for Generative Modeling）](https://arxiv.org/abs/2210.02747)它们是相匹配的.
- [Esser 等（2024）：扩展整流流 Transformer 以合成高分辨率图像（Scaling Rectified Flow Transformers for High-Resolution Image Synthesis）](https://arxiv.org/abs/2403.03206),大规模整流流.
- [Albergo、Vanden-Eijnden（2023）：随机插值（Stochastic Interpolants）](https://arxiv.org/abs/2303.08797)覆盖流匹配与扩散的通用框架
- [Song 等（2023）：一致性模型（Consistency Models）](https://arxiv.org/abs/2303.01469)流的单步蒸──
- [Sauer 等（2023）：对抗扩散蒸馏（Adversarial Diffusion Distillation，SDXL-Turbo）](https://arxiv.org/abs/2311.17042)轮变体
- [Black Forest Labs（2024）：Flux.1 模型](https://blackforestlabs.ai/announcing-black-forest-labs/)产流匹配:
