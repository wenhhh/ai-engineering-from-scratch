# 扩散模型:从零实现DDPM(分散模型 从零开始实现DDPM)

> 霍··阿贝尔 (Hoain·Abbeel) 提出了整个领域难以放弃的方案:使用上千个小步骤增加破坏噪音数据,训练一个神经网络预测噪音,再在推理时逆转过程中.如今,主流图像,视频,3D和音乐模型都运行这个循环,可能重新叠加流匹配或一致性技巧.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 3 · 02（反向传播），阶段 8 · 02（VAE）
**Time:** ~75 分钟

## 问题问题问题

你需要$p_{\text{data}}(x)$采样器──生成对抗网络(GAN) 的极小极大博经常发散,变分自编码器(VAE) 的高斯解码器产生模糊样本──你真正需要的训练目标应:$\log p(x)$由于这种情况,我们可以获得类似的;

索尔-迪克斯斯坦等 (Sohl-Dickstein等) 于2015年提出了理论答案:定义逐步增加高噪音的马尔可夫链 (Markov Chain)$q(x_t \mid x_{t-1})$重新训练反向链$p_\theta(x_{t-1} \mid x_t)$去噪音──何、、阿贝尔(2020)说明损失可简化为一行:预测噪音,并理数学推导──2020年它还只是一种新奇方法;2021年产生最先进的样本;2022年成为稳定的分散;2026年则已成为底层基础──

## 概念:概念

![DDPM：正向加噪，反向去噪](../assets/ddpm.svg)

**正向过程（Forward Process）$q$。**分 $T$个小步加高音声. 关闭表达,也就是数学上可处理的原因,在累积步骤仍然是高分布:

```math
q(x_t \mid x_0) = \mathcal{N}\left( \sqrt{\bar{\alpha}_t} \cdot x_0, (1 - \bar{\alpha}_t) \cdot I \right)
```

其中,对$\beta_t$调度有$\bar\alpha_t = \prod_{s=1}^{t} (1 - \beta_s)$让我$\beta_t$在$T=1000$步中从1e-4 线性升至0.02,$x_T$接近$\mathcal{N}(0, I)$,我知道.

**反向过程（Reverse Process）$p_\theta$。**学习预测 增加噪音的神经网络$\epsilon_\theta(x_t, t)$给定$x_t$按下式去噪音:

```math
x_{t-1} = \frac{1}{\sqrt{\alpha_t}} \cdot \left( x_t - \frac{\beta_t}{\sqrt{1 - \bar{\alpha}_t}} \cdot \epsilon_\theta(x_t, t) \right) + \sigma_t \cdot z
```

其中$\sigma_t$为$\sqrt{\beta_t}$尽管表达式很难看,但只是数量:根据后验$q(x_{t-1} \mid x_t, x_0)$解出$x_{t-1}$再将$x_0$换为噪音预测得到的估计.

**训练损失。**

```math
L_{\text{simple}} = \mathbb{E}_{x_0, t, \epsilon} \left[ \left\lVert \epsilon - \epsilon_\theta\left( \sqrt{\bar{\alpha}_t} \cdot x_0 + \sqrt{1 - \bar{\alpha}_t} \cdot \epsilon, t \right) \right\rVert^2 \right]
```

从数据中采集$x_0$随机选择$t$采样$\epsilon \sim \mathcal{N}(0, I)$通过闭式表达一次的计算带噪音$x_t$没有极极极大博,没有KL,没有重参数化技巧.

**采样（Sampling）。**从$x_T \sim \mathcal{N}(0, I)$开始,按$t = T$到 1 代反向步骤即完成.

## 为何有效 (为什么它有效)

现在,我知道.

1. **去噪容易，生成困难。**在$t=T$网络需要解决的简单问题;$t=0$时网络只需要清理少量像素.$t$噪音水平的大量梯度都经历着相同的重量.

2. **变相的分数匹配（Score Matching）。**威尼斯人 (Vincent) 证据,预测噪音等价格估计$\nabla_x \log q(x_t \mid x_0)$通过它沿着密度梯度上行,形成朝着高概率区域的有导随机游走.

3. **证据下界（Evidence Lower Bound，ELBO）简化为均方误差（Mean Squared Error，MSE）。**完整变分下界每一个时间步骤都有 KL 项. 采用DDPM 参数化后,这些项简化为带特定系数的噪声预测MSE;

```figure
diffusion-denoise
```

## 动手实现(建立它)

`code/main.py`实现一维 DDPM──数据是双模态混合分布──网络是接收$(x_t, t)$并输出预测噪音的微型多层感知机MLP) ――训练采用一行损失,采样代反向链

### 第1步:正向调度的闭式形式(第一步:前进时间表 (封闭形式))

```python
betas = [1e-4 + (0.02 - 1e-4) * t / (T - 1) for t in range(T)]
alphas = [1 - b for b in betas]
alpha_bars = []
cum = 1.0
for a in alphas:
    cum *= a
    alpha_bars.append(cum)
```

### 第2步:一次采样得到`x_t`(步骤2:在一个镜头中取样 x_t)

```python
def forward_sample(x0, t, alpha_bars, rng):
    a_bar = alpha_bars[t]
    eps = rng.gauss(0, 1)
    x_t = math.sqrt(a_bar) * x0 + math.sqrt(1 - a_bar) * eps
    return x_t, eps
```

### 第3步:一次训练步骤(步骤3:一个训练步骤)

```python
def train_step(x0, model, alpha_bars, rng):
    t = rng.randrange(T)
    x_t, eps = forward_sample(x0, t, alpha_bars, rng)
    eps_hat = model_forward(model, x_t, t)
    loss = (eps - eps_hat) ** 2
    return loss, gradient_step(model, ...)
```

### 第4步:反向采样 (步骤4:反向采样)

```python
def sample(model, alpha_bars, T, rng):
    x = rng.gauss(0, 1)
    for t in range(T - 1, -1, -1):
        eps_hat = model_forward(model, x, t)
        beta_t = 1 - alphas[t]
        x = (x - beta_t / math.sqrt(1 - alpha_bars[t]) * eps_hat) / math.sqrt(alphas[t])
        if t > 0:
            x += math.sqrt(beta_t) * rng.gauss(0, 1)
    return x
```

对于40个时间步骤,24个单元MLP的一维问题,约有200个训练轮次即可学会双模态混合分布.

## 时间条件(时间定制)

网络需要知道正在进行什么时间步骤的噪音.

- **正弦嵌入（Sinusoidal Embedding）。**类似变压器 位置编码――$\text{embed}(t) = [\sin(t/\omega_0), \cos(t/\omega_0), \sin(t/\omega_1), \ldots]$经过MLP 后广播进网络
- **FiLM／组归一化条件控制（Group-norm Conditioning）。**每块将嵌入投影以逐步缩放/偏置 (Figure-wise Linear Modulation,FiLM)

玩具代码使用正弦嵌入再拼接――生产U-Net 使用FiLM――

## 常见陷 (陷)

- **调度影响很大。**线性 $\beta$由于其存在的压力,它可以被控制在其他地方.
- **时间步嵌入容易出问题。**将原始$t$作为浮点数输入在一维玩具中可行,图像中不行;始终使用恰当嵌入.
- **v 预测与 ε 预测（V-prediction vs ε-prediction）。**在局部区间 (很小或很大)$\epsilon$的信噪比较差──v 预测($v = \alpha \cdot \epsilon - \sigma \cdot x$更多稳定;SDXL、SD3、Flux 都使用它.
- **无分类器引导（Classifier-Free Guidance，CFG）。**推理时计算条件与无条件$\epsilon$然后按下$\epsilon_{\text{cfg}} = (1 + w) \cdot \epsilon_{\text{cond}} - w \cdot \epsilon_{\text{uncond}}$混合,$w \approx 3\text{-}7$〔见第08课〕
- **1000 步太多。**生产使用去噪声扩散隐式模型 (Difusion Implicit Model,DDIM;20 至 50 步) 、DPM-Solver (DPM-Solver) ◎10 至 20 步) 或蒸 (蒸) ◎1 至 4 步) ◎见第 12 课──

## 实际应用 (使用它)

| 用途 | 2026 年典型技术栈 |
|------|-----------------------|
| 图像像素空间扩散（小型、玩具） | DDPM + U-Net |
| 图像潜空间扩散 | VAE 编码器 + U-Net 或扩散 Transformer（Diffusion Transformer，DiT；第 07 课） |
| 视频潜空间扩散 | 时空 DiT（Sora、Veo、WAN） |
| 音频潜空间扩散 | Encodec + 扩散 Transformer |
| 科学（分子、蛋白质、物理） | 等变扩散（Equivariant Diffusion；EDM、RFdiffusion、AlphaFold3） |

扩散是通用生成骨干──流匹配(流量匹配,第13课) 是2024至2026年竞争对手,在相同质量下通常推理更快──

## 交付成果(发送它)

保存`outputs/skill-diffusion-trainer.md`△技能接收数据集与计算预算,输出:调度(线性/余弦/sigmoid) 、预测目标(ε/v/x) 、步数、引导尺度、采样器类别和评估方案──

## 练习(练习)

1. **简单。**将`code/main.py`图表: 图表: 图表: 图表: 图表: 图表: 图表: 图表: 图表: 图表: 图表: 图表: 图表: 图表: 图表: 图表: 图表: 图表: 图表: 图表: 图表: 图表: 图表: 图表: 图表: 图表: 图表: 图表: 图表: 图表: 图表: 图表: 图表: 图表: 图表: 图表: 图表: 图表: 图表: 图表: 图表: 图表: 图表: 图表: 图表: 图表: 图表: 图表: 图表: 图表: 图表: 图表: 图表: 图表: 图表: 图表: 图表: 图表: 图表: 图表: 图表: 图表: 图表: 图表: 图表: 图表: 图表: 图表: 图表: 图表: 图表: 图表: 图表: 图表: 图表: 图表: 图表:
2. **中等。**从 ε 预测改成 v 预测,重新推导反向步骤,比较最终样本质量──
3. **困难。**加入CFG──以类别标签$c \in \lbrace 0, 1 \rbrace$条件,训练时10%的概率丢弃标签,采用时采用$\epsilon = (1+w) \cdot \epsilon_{\text{cond}} - w \cdot \epsilon_{\text{uncond}}$测量$w = 0, 1, 3, 7$时条件模式命中率――

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 正向过程（Forward Process） | “加噪” | 破坏数据的固定马尔可夫链 $q(x_t \mid x_{t-1})$。 |
| 反向过程（Reverse Process） | “去噪” | 重建数据的学习链 $p_\theta(x_{t-1} \mid x_t)$。 |
| β 调度（β Schedule） | “噪声阶梯” | 每步方差，可以是线性、余弦或 sigmoid。 |
| α̅ | “Alpha bar” | 累积乘积 $\prod (1 - \beta)$；给出从 $x_0$ 得到 $x_t$ 的闭式形式。 |
| 简单损失（Simple Loss） | “噪声上的 MSE” | $\lVert \epsilon - \epsilon_\theta(x_t, t) \rVert^2$；所有变分推导最终归于此。 |
| ε 预测（ε-prediction） | “预测噪声” | 输出所加噪声，标准 DDPM 做法。 |
| v 预测（V-prediction） | “预测速度” | 输出 $\alpha \cdot \epsilon - \sigma \cdot x$，跨 t 的条件性质更好。 |
| 去噪扩散概率模型（Denoising Diffusion Probabilistic Model，DDPM） | “那篇论文” | Ho 等，2020；线性 β、1000 步、U-Net。 |
| DDIM | “确定性采样器” | 非马尔可夫采样器，20 至 50 步，训练目标相同。 |
| 无分类器引导（Classifier-Free Guidance） | “CFG” | 混合条件和无条件噪声预测，强化条件控制。 |

## 生产说明:扩散推理的核心是步数(生产注:扩散推理是一个步数问题)

实际推中选择了三种策略,每个类型都能应对生产问题延迟来自哪里:

1. **更快采样器，同一模型。**,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,$\epsilon_\theta$权重――延迟降低20 至50倍――
2. **蒸馏（Distillation）。**训练学生使用更少步数匹配教师:渐进蒸;2 → 1) 、一致性模型;一致性模型;任意步数 → 1 至 4) 、LCM、SDXL-Turbo、SD3-Turbo──再降低5至10倍延迟,但需要重新训练──
3. **缓存与编译。** `torch.compile(unet, mode="reduce-overhead")`感应RT-LLM 扩散后端`xformers`由于每步延迟约降低2倍,可与 (1) 、(2) 叠加──

生产扩散服务器的预算讨论与文献中大语言模型 (LLM) 的讨论相同:延迟为`num_steps × step_cost + VAE_decode`吞吐量为`batch_size × (num_steps × step_cost)^-1`首词元时间 (TFT) 很小 (T) 步;相当于每输出词元时间 (Temp per Output Token,TPOT) 的量是完整的响应时间,因为用户看到的图像生成是一次全部出现──

## 延伸阅读(进一步阅读)

- [Sohl-Dickstein 等（2015）：利用非平衡热力学进行深度无监督学习（Deep Unsupervised Learning using Nonequilibrium Thermodynamics）](https://arxiv.org/abs/1503.03585)现在,我们已经开始了.
- [Ho、Jain、Abbeel（2020）：去噪扩散概率模型（Denoising Diffusion Probabilistic Models）](https://arxiv.org/abs/2006.11239)们都在着.
- [Song、Meng、Ermon（2021）：去噪扩散隐式模型（Denoising Diffusion Implicit Models）](https://arxiv.org/abs/2010.02502),更少步数.
- [Nichol 与 Dhariwal（2021）：改进 DDPM（Improved DDPM）](https://arxiv.org/abs/2102.09672)弦调度,可学习方差.
- [Dhariwal 与 Nichol（2021）：扩散模型在图像合成上击败 GAN（Diffusion Models Beat GANs on Image Synthesis）](https://arxiv.org/abs/2105.05233)导航:分类器导航
- [Ho 与 Salimans（2022）：无分类器扩散引导（Classifier-Free Diffusion Guidance）](https://arxiv.org/abs/2207.12598)其他国家
- [Karras 等（2022）：阐明基于扩散的生成模型设计空间（Elucidating the Design Space of Diffusion-Based Generative Models，EDM）](https://arxiv.org/abs/2206.00364)统一符号,最清晰的方案.
