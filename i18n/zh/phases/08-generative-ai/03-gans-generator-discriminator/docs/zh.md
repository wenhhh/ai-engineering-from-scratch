# 生成对抗网络:生成器与判别器 (GANs 生成器与区分器)

> 善良的朋友在2014年的技巧是完全跳过密度.两个网络,一个假,一个假;不断对抗,直到真假无法区分.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 3 · 02（反向传播），阶段 3 · 08（优化器），阶段 8 · 02（VAE）
**Time:** ~75 分钟

## 问题问题问题

变分自编码器的样本模糊,是因为解码器的平均方差差. 平均方差. 平均值的损失. 图像是贝叶斯最优的,而许多合理数字的平均值是模糊数字. 你需要奖励.

善良的思想:训练分类器$D(x)$区分真实图像和伪造图像,再训练生成器$G(z)$欺骗$D$,我知道.$G$损失信号来自$D$当前对真实感的判断.$G$改进,信号也更新,追逐不断移动的目标.$G$没有写过.`log p(x)`情况学会了数据分布.

这就是对抗训练 (反向训练) 数学上是极小极大博 (最小游戏):

```math
\min_G \max_D \; \mathbb{E}_{\text{real}}[\log D(x)] + \mathbb{E}_{\text{fake}}[\log(1 - D(G(z)))]
```

2026年,生成对抗网络 (GAN) 不再是最先进的生成器,扩散和流匹配夺走了冠.但StyleGAN 2/3 仍然是交付的最清晰的人脸模型.GAN 判定器被用于扩散训练的*感觉损失 (Perceptual Loss) *;对抗训练也支着快速单步蒸 (SDXL-Turbo、SD3-Turbo、LCM),使实时扩散到交付.

## 概念:概念

![GAN 训练：生成器与判别器的极小极大博弈](../assets/gan.svg)

**生成器（Generator）$G(z)$。**将噪音量$z \sim \mathcal{N}(0, I)$映射为样本$\hat{x}$△网络形似解码器 △全连接或转置卷积

**判别器（Discriminator）$D(x)$。**将样本映射为标量概率 (或分数) 〔真实 → 1,伪造 → 0〕

**损失。**两种交替更新:

- **训练 $D$：** $\text{loss}_D = -[ \log D(x) + \log(1 - D(G(z))) ]$△真实=1、伪造=0 的二元交叉(二元交叉,BCE) △
- **训练 $G$：** $\text{loss}_G = -\log D(G(z))$〔这是好朋友的使用的*非和(非和) *形式;原始的 $\log(1 - D(G(z)))$在$D$很自信时和,使梯度消失.

**训练循环。** $D$更新一步,$G$更新一步,反复执行――

**为何有效。**青春$G$完美匹配$p_{\text{data}}$没有任何$D$只有0.5个输出,$G$获得梯度,达到平衡.

**为何失效。**模式崩 模式崩$G$找到$D$无法识别的模式后永远重复生成) 梯度消失$D$快得太快,$\log D$和) 、训练不稳定(学习率、批量等任何因素)

## 让GAN可用变体(让GAN工作的变体)

| 年份 | 创新 | 解决办法 |
|------|------------|-----|
| 2015 | DCGAN | 卷积／反卷积、批归一化、LeakyReLU：首个稳定架构。 |
| 2017 | WGAN、WGAN-GP | 用 Wasserstein 距离与梯度惩罚替换 BCE，解决梯度消失。 |
| 2017 | 谱归一化（Spectral Normalization） | 对判别器施加 Lipschitz 界。2026 年判别器仍在使用。 |
| 2018 | Progressive GAN | 先训练低分辨率，再逐层增加。首次实现百万像素结果。 |
| 2019 | StyleGAN / StyleGAN2 | 映射网络与自适应实例归一化。固定领域照片级真实感的最先进方法。 |
| 2021 | StyleGAN3 | 无混叠、平移等变，2026 年仍是人脸金标准。 |
| 2022 | StyleGAN-XL | 有条件、感知类别、更大规模。 |
| 2024 | R3GAN | 用更强的正则化重塑方案；无需技巧即可处理 1024²。 |

```figure
gan-minimax
```

## 动手实现(建立它)

`code/main.py`在一维双高斯混合数据上训练微型GAN──生成器和判定器都是单隐藏的多层感知机──多层Perceptron,MLP)──我们手写前向传播、反向传播和极小极大循环,目的是亲眼观察模式崩和梯度消失这两种主要失效模式──

### 第1步:非和损失 (第1步:不和损失)

当D高置信度地将G的伪造样本判定为假时,原始好友 损失 $\log(1 - D(G(z)))$趋向0──此时G的梯度基本为零,无法改进──非和形式$-\log D(G(z))$由于G 提供强烈信号,它急剧增长.

```python
def g_loss(d_fake):
    # maximize log D(G(z))  <=>  minimize -log D(G(z))
    return -sum(math.log(max(p, 1e-8)) for p in d_fake) / len(d_fake)
```

### 第2步:生成器每更新步,判别器也更新步(步骤2:每个生成器步骤的一个歧视者步骤)

```python
for step in range(steps):
    # train D
    real_batch = sample_real(batch_size)
    fake_batch = [G(z) for z in sample_noise(batch_size)]
    update_D(real_batch, fake_batch)

    # train G
    fake_batch = [G(z) for z in sample_noise(batch_size)]  # fresh fakes
    update_G(fake_batch)
```

需要新的伪造样本,否则梯度已经过去了.

### 第3步:监测模式崩(步骤3:观察模式崩)

```python
if step % 200 == 0:
    samples = [G(z) for z in sample_noise(500)]
    mode_a = sum(1 for s in samples if s < 0)
    mode_b = 500 - mode_a
    if min(mode_a, mode_b) < 50:
        print("  [!] mode collapse: one mode is starved")
```

典型症状:两个真实模式中的一个不再被生成.

## 常见陷 (陷)

- **判别器过强。** D的学习率降低2至5倍,或加入实例/层噪音.
- **生成器记住单个模式。**给D 输入加噪声,使用小批量判别层,或改用WGAN-GP。
- **批归一化泄漏统计量。**真实批次和伪造批次经历同一个批次归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归
- **钻起始分数的空子。**样本少时,弗雷歇起始距离 (Fréchet Inception Distance,FID) 与起始分数 (Inception Score,IS) 噪声很大.
- **条件任务中的单次采样并不属实。**你仍然需要无分类器导航,才能获得可用的输出.

## 实际应用 (使用它)

2026 年的GAN技术:

| 场景 | 选择 |
|-----------|------|
| 固定姿态的照片级真实人脸 | StyleGAN3（最清晰、最小） |
| 动漫／风格化人脸 | StyleGAN-XL 或 Stable Diffusion LoRA |
| 图像到图像转换 | Pix2Pix／CycleGAN（阶段 8 · 04）或 ControlNet（阶段 8 · 08） |
| 快速单步文生图 | 扩散的对抗蒸馏（SDXL-Turbo、SD3-Turbo） |
| 扩散训练器内部的感知损失 | 对图像裁剪块使用小型 GAN 判别器 |
| 多模态、开放式任务 | 不用 GAN，改用扩散或流匹配 |

简单但领域狭窄. 一旦领域扩展到照片,任意文本提示词,视频,就转向扩散.

## 交付成果(发送它)

保存`outputs/skill-gan-debugger.md`△技能接收失败的GAN运行情况,输出按可能性排列的原因,单行修复措施和重跑方案.

## 练习(练习)

1. **简单。**用默认设置运行`code/main.py`重新设置`D_LR = 5 * G_LR`重跑.G的损失多快会退化为常数?
2. **中等。**用WGAN损失替换了"好友 BCE":$\text{loss}_D = \mathbb{E}[D(\text{fake})] - \mathbb{E}[D(\text{real})]$,我知道.$\text{loss}_G = -\mathbb{E}[D(\text{fake})]$将D权重剪切到`[-0.01, 0.01]`训练是否更稳定?
3. **困难。**将一维示例扩展到二维数据 (环上8个高斯分布的混合) 记录在1k,5k,10k步骤生成器覆盖了8个模式中的多少个.实现小批量判断和重新测量.

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 生成器（Generator） | “G” | 噪声到样本的网络，`G: z → x̂`。 |
| 判别器（Discriminator） | “D” | 区分真假的分类器 `D: x → [0, 1]`。 |
| 极小极大（Minimax） | “博弈” | 对联合目标执行 $\min_G \max_D$。 |
| 非饱和损失（Non-saturating Loss） | “修复方法” | G 使用 $-\log D(G(z))$，而非 $\log(1 - D(G(z)))$。 |
| 模式崩溃（Mode Collapse） | “G 只记住了一样东西” | 尽管数据多样，生成器只产生很少几种输出。 |
| WGAN | “Wasserstein” | 以推土机距离（Earth-Mover Distance）加梯度惩罚替换 BCE，梯度更平滑。 |
| 谱归一化（Spectral Norm） | “Lipschitz 技巧” | 限制 D 的权重范数以约束斜率，稳定训练。 |
| StyleGAN | “那个能用的” | 映射网络与自适应实例归一化（Adaptive Instance Normalization，AdaIN）；2026 年仍是顶尖人脸方案。 |

## 生产说明:单次推理是GAN的长期优势(生产注:一击推断是GAN的持久优势)

虽然在开放领域的样本质量上,GAN已经不再领先,但推理成本仍然领先.

- **没有预填充和解码阶段。**只有一个次$G(z)$前向传播──首词元时间(时间到第一代标志,TTFT)≈ 总延迟──
- **没有键值缓存（KV-cache）压力。**唯一状态是权重――批量受激活内存限制,而不是缓存限制――
- **连续批处理很简单。**每次请求的浮点运算次数 (FLOP) 是相同的,因此让服务器达到目标占用率的静态批次通常最优,无需运行中调度器.

因此,GAN 蒸(SDXL-Turbo、SD3-Turbo、ADD、LCM) 是2026年快速文生图的主流技术:保留扩散基模型的分布,将20至50步的扩散流线压缩为1至4次GAN 式前向传播──对抗损失仍然作为训练时调节手段,将慢生成器变快──

## 延伸阅读(进一步阅读)

- [Goodfellow 等（2014）：生成对抗网络（Generative Adversarial Nets）](https://arxiv.org/abs/1406.2661) 文:原始 甘文:
- [Radford 等（2015）：用 DCGAN 进行无监督表示学习（Unsupervised Representation Learning with DCGAN）](https://arxiv.org/abs/1511.06434)首个稳定架构
- [Arjovsky、Chintala、Bottou（2017）：Wasserstein GAN](https://arxiv.org/abs/1701.07875)们都在着.
- [Miyato 等（2018）：GAN 的谱归一化（Spectral Normalization for GANs）](https://arxiv.org/abs/1802.05957)现在,我们在里面.
- [Karras 等（2020）：分析与改进 StyleGAN 图像质量（Analyzing and Improving the Image Quality of StyleGAN）](https://arxiv.org/abs/1912.04958)们都在着.
- [Karras 等（2021）：无混叠生成对抗网络（Alias-Free Generative Adversarial Networks）](https://arxiv.org/abs/2106.12423)们都在着.
- [Sauer 等（2023）：对抗扩散蒸馏（Adversarial Diffusion Distillation）](https://arxiv.org/abs/2311.17042)轮机:SDXL-Turbo
