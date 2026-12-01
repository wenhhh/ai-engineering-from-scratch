# 自编码器与变分自编码器 (自编码器和变化自编码器,VAE)

> 通常自编码器先压缩再重建――它记忆,但不产生――加入一个技巧,强制编码近似高斯分布,就能得到采样器――正是$z = \mu + \sigma \cdot \epsilon$这种重参数化技巧,让你在2026年使用的所有潜空间扩张和流相匹配图像模型都在输入端配备了VAE.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 3 · 02（反向传播），阶段 3 · 07（卷积神经网络），阶段 8 · 01（分类）
**Time:** ~75 分钟

## 问题问题问题

编码空间却凸杂乱. 从编码空间随机选一点并解码,得到的是噪音――它没有采样机,只是换了包装的压缩模型――

你真正想要的是: (a) 编码空间是可采用的,干净平滑的分布,例如各向同性高的分布.$\mathcal{N}(0, I)$编码器和编码器仍然具有良好的压缩能力──三目标,一套架构,一损失──

通过以下方式解决它:训练编码器输出*分布*$q(z \mid x) = \mathcal{N}(\mu(x), \sigma(x)^2)$,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,$\mathcal{N}(0, I)$现在,再从$q(z \mid x)$采样$z$后解码――推理时丢弃编码器,采样$z \sim \mathcal{N}(0, I)$没有解码. 没有惩罚迫使编码空间具有结构.

2026年,VAE 很少独立交付,因为纯图像质量已经扩散过来,但它仍然是所有潜空间扩散模型的首选编码器 (SD 1/2/XL/3、Flux、AudioCraft).

## 概念:概念

![自编码器与 VAE：重参数化技巧](../assets/vae.svg)

**自编码器（Autoencoder）。** $z = \text{encoder}(x)$没有任何$\hat{x} = \text{decoder}(z)$损失 = $\lVert x - \hat{x} \rVert^2$编码空间没有结构.

**VAE 编码器。**输出两个向量:$\mu(x)$与$\log \sigma^2(x)$它们定义$q(z \mid x) = \mathcal{N}(\mu, \mathop{\mathrm{diag}}(\sigma^2))$,我知道.

**重参数化技巧（Reparameterization Trick）。**从$q(z \mid x)$样本不可微微.将样本改写为$z = \mu + \sigma \cdot \epsilon$在其中$\epsilon \sim \mathcal{N}(0, I)$现在$z$是 $(\mu, \sigma)$确定性函数加上非参数噪音,梯度可以流通`μ`和 $\sigma$,我知道.

**损失。**证据下界(证据下限,ELBO) 包含两项:

```math
\begin{aligned}
\text{loss} &= \text{reconstruction} + \beta \cdot \mathrm{KL}[q(z \mid x) \,\Vert\, \mathcal{N}(0, I)] \\
&= \lVert x - \hat{x} \rVert^2 + \beta \cdot \sum_i \frac{\sigma_i^2 + \mu_i^2 - \log \sigma_i^2 - 1}{2}
\end{aligned}
```

重建项目将$\hat{x}$推向$x$总裁$q(z \mid x)$推向先验──两者相互制约──$\beta$小($<1$) 时样本更清晰,但编码空间不高.$\beta$大($>1$时编码空间更规整,但样本更模糊──β-VAE(Higgins,2017) 让这个调节参数广为人知,并开启了解表示研究──

**采样（Sampling）。**推理时抽取$z \sim \mathcal{N}(0, I)$只有一次前向传播,无需像扩散一样代采样.

```figure
vae-latent-grid
```

## 动手实现(建立它)

`code/main.py`不用或火,实现一个微型VAE──输入是从八维双分量高斯混合分布抽取的八维合成数据──编码器和解码器都是单隐藏层多层感知机──多层感知机──我们实现了 tanh 激活、前向传播、损失和手写反向传播──这是教学实现,不用于生产──

### 第1步:编码器前向传播(第一步:编码器前进)

```python
def encode(x, enc):
    h = tanh(add(matmul(enc["W1"], x), enc["b1"]))
    mu = add(matmul(enc["W_mu"], h), enc["b_mu"])
    log_sigma2 = add(matmul(enc["W_sig"], h), enc["b_sig"])
    return mu, log_sigma2
```

使用 $\log \sigma^2$而不是$\sigma$网络输出不受限制:$\sigma \approx 0$时梯度消失) 

### 第2步:重参数化与解码 (重参数化与解码)

```python
def reparameterize(mu, log_sigma2, rng):
    eps = [rng.gauss(0, 1) for _ in mu]
    sigma = [math.exp(0.5 * lv) for lv in log_sigma2]
    return [m + s * e for m, s, e in zip(mu, sigma, eps)]

def decode(z, dec):
    h = tanh(add(matmul(dec["W1"], z), dec["b1"]))
    return add(matmul(dec["W_out"], h), dec["b_out"])
```

### 第3步:证据下界(步骤3:ELBO)

```python
def elbo(x, x_hat, mu, log_sigma2, beta=1.0):
    recon = sum((a - b) ** 2 for a, b in zip(x, x_hat))
    kl = 0.5 * sum(math.exp(lv) + m * m - lv - 1 for m, lv in zip(mu, log_sigma2))
    return recon + beta * kl, recon, kl
```

两种分布都是高斯分布,因此KL有精确的闭式解.

### 第4步:生成(步骤4:生成)

```python
def sample(dec, z_dim, rng):
    z = [rng.gauss(0, 1) for _ in range(z_dim)]
    return decode(z, dec)
```

这就是生成模型,五行代码.

## 常见陷 (陷)

- **后验崩溃（Posterior Collapse）。**们的推动力太强大了$q(z \mid x) \to \mathcal{N}(0, I)$导致$z$再携带$x$关于""的信息$\beta=0$逐渐升至 1) 、自由比特 ((自由比特),或对非活跃维度跳过 KL。
- **样本模糊。**高斯解码器似然意味着MSE重建,它在L2下的贝叶斯最优解是平均值,而一组合理数字的平均值是模糊的数字.
- **β 过早过大。**见后验崩.$\beta \approx 0.01$开始逐步增加.
- **潜变量维度太小。**图像网 2562 可用 256 维,图像网 10242 可用 2048 维. 稳定分散的VAE将512×512×3 压缩为64×64×4 ((每边下采样8倍,空间面积缩小64倍;通道从3变为4,因此总数值减少约48倍)

## 实际应用 (使用它)

2026 年的VAE技术:

| 场景 | 选择 |
|-----------|------|
| 扩散的图像潜变量编码器 | Stable Diffusion VAE（`sd-vae-ft-ema`）或 Flux VAE |
| 音频潜变量编码器 | Encodec（Meta）、SoundStream 或 DAC（Descript） |
| 视频潜变量 | Sora 的时空图块、Latte VAE、WAN VAE |
| 解耦表示学习（Disentangled Representation Learning） | β-VAE、FactorVAE、TCVAE |
| 离散潜变量（供 Transformer 建模） | VQ-VAE、残差向量量化（Residual Vector Quantization，RVQ；ResidualVQ） |
| 用于生成的连续潜变量 | 普通 VAE，然后在该潜空间中用条件流／扩散模型 |

潜空间扩散模型就是编码器和解码器之间放入扩散模型的VAE──VAE 负责粗粒度压缩,扩散负责繁重工作──视频

## 交付成果(发送它)

保存`outputs/skill-vae-trainer.md`,我知道.

技能输入:数据集概况、目标潜变量维度、下游用途(重建、采样或潜空间扩散输入) ・输出:架构选择(普通/β/VQ/RVQ)、β调度、潜变量维度、解码器似然(高斯或分类),以及评估计划(重建MSE、逐维 KL,以及弗雷歇距离(Fréchet 距离,比较 $q(z \mid x)$与$\mathcal{N}(0, I))$

## 练习(练习)

1. **简单。**将`code/main.py`中中 $\beta$改为`0.01`,我知道.`0.1`,我知道.`1.0`,我知道.`5.0`记录最终重建MSE和KL.$\beta$是最好的帕累托吗?
2. **中等。**将高斯解码器似然换为伯努利似然伯诺利概率,交叉损失) 在同一合成数据的二值版本上比较样本质量
3. **困难。**将`code/main.py`扩展成微型VQ-VAE:用K=32 条目的码本近邻寻找替换连续 $z$△相比重建MSE,报告使用了多少码本条目

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 自编码器（Autoencoder） | 编码与解码网络 | $x \to z \to \hat{x}$，学习 MSE。不是生成式模型。 |
| 变分自编码器（VAE） | 带采样器的自编码器 | 编码器输出分布，KL 惩罚塑造编码空间。 |
| 证据下界（ELBO） | 证据下界 | $\log p(x) \ge \text{recon} - \mathrm{KL}[q(z \mid x) \Vert p(z)]$；当 $q = p(z \mid x)$ 时下界紧致。 |
| 重参数化（Reparameterization） | $z = \mu + \sigma \cdot \epsilon$ | 将随机节点改写为确定性函数加纯噪声，使反向传播可穿过采样。 |
| 先验（Prior） | $p(z)$ | 潜变量的目标分布，通常为 $\mathcal{N}(0, I)$。 |
| 后验崩溃（Posterior Collapse） | “KL 项占了上风” | 编码器忽略 $x$，输出先验；解码器只能凭空构造。 |
| β-VAE | 可调 KL 权重 | $\text{loss} = \text{recon} + \beta \cdot \mathrm{KL}$。$\beta$ 越大，越解耦，但越模糊。 |
| VQ-VAE | 离散潜变量 | 用最近的码本向量替换连续 $z$，从而支持 Transformer 建模。 |

## 生产说明:VAE 是扩散服务器最繁忙的路径(生产注:VAE 是扩散服务器中最热的路径)

在稳定流水线中,每次调用VAE 两次:编码一次 (图生图/局部重绘时),解码一次.在10242下,解码通常是整条流水线最大的激活内存峰值,因为它把`128×128×16`潜变量上采样回`1024×1024×3`△有两个实际影响:

- **切片或分块解码。** `diffusers`提供`pipe.vae.enable_slicing()`与`pipe.vae.enable_tiling()`部分块以少量接伪影换取$O(\text{tile}^2)$而不是$O(H \cdot W)$消费级GPU处理10242及更高分辨率时必不可少.
- **解码器用 bf16，最后缩放的数值计算用 fp32。**SD 1.x VAE 以fp32 发布,在10242 及以上转换为fp16 会*静默产生 NaN*。SDXL 提供`madebyollin/sdxl-vae-fp16-fix`必须优先选择fp16-fix 版本或使用bf16──

## 延伸阅读(进一步阅读)

- [Kingma 与 Welling（2013）：自编码变分贝叶斯（Auto-Encoding Variational Bayes）](https://arxiv.org/abs/1312.6114) 论文:
- [Higgins 等（2017）：β-VAE：在受约束变分框架中学习基础视觉概念（β-VAE: Learning Basic Visual Concepts with a Constrained Variational Framework）](https://openreview.net/forum?id=Sy2fzU9gl)解 β-VAE──
- [van den Oord 等（2017）：神经离散表示学习（Neural Discrete Representation Learning）](https://arxiv.org/abs/1711.00937),,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,
- [Vahdat 与 Kautz（2021）：NVAE：深层分层变分自编码器（NVAE: A Deep Hierarchical Variational Autoencoder）](https://arxiv.org/abs/2007.03898)图像的最先进的图像
- [Rombach 等（2022）：使用潜空间扩散模型合成高分辨率图像（High-Resolution Image Synthesis with Latent Diffusion Models）](https://arxiv.org/abs/2112.10752)稳定传播;以 VAE 为编码器
- [Défossez 等（2022）：高保真神经音频压缩（High Fidelity Neural Audio Compression）](https://arxiv.org/abs/2210.13438)编码,音频 标准.
