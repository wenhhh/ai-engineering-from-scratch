# 生成模型:分类与历史(生成模型 类学与历史)

> 图像,文本,视频和3D模型都属于五大类之一.

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 2（机器学习基础），阶段 3（深度学习核心），阶段 7 · 14（Transformer）
**Time:** ~45 分钟

## 问题问题问题

生成模型 (生成模型) 只做一个事情:给定从未知的分布$p_{\text{data}}(x)$抽取的训练样本,输出看起来来自相同分布的新样本――人脸,句子,MIDI文件,蛋白质结构,从这个角度看都是同一个问题――

难点是$p_{\text{data}}$空间有数百万维度,512x512 RGB 图像约有786k维),样本分布在其中很薄流形 (多重) 上,而你可能只有10M个例子――暴力估计密度没有希望――每种生成模型都是折叠的:把一个难题换成一个难题的小点容易――

过去12年里,有五种方法留下来.

## 概念:概念

![生成模型的五大类：按建模对象分类](../assets/taxonomy.svg)

**1. 显式密度，可精确计算（Explicit Density, Tractable）。**将$\log p(x)$写成实际可计算的求和──自归模型(自归模型,如PixelCNN、WaveNet、GPT) 分解$p(x) = \prod_i p(x_i \mid x_{<i})$△归一化流(正常化流,如RealNVP、光) 用简单基分布的可逆变换构造$p(x)$△优点:精确似然、清晰的训练损失──缺点:自归推理是串行的(长序列慢),流需要可逆架构(限制架构选择)。

**2. 显式密度，近似计算（Explicit Density, Approximate）。**为$\log p(x)$构建证据下界(证据下界,ELBO)并优化它──变分自编码器(变分自编码器,VAE;Kingma,2013)采用带变分后验的编码器与解码器──扩散模型(分散模型,如DDPM;Ho,2020) 训练除噪声器,隐式优化加权 ELBO──扩散是2026年图像,视频和3D 主流骨干──

**3. 隐式密度（Implicit Density）。**完全跳过密度;学习产生样本的生成器$G(z)$和区分真假的判斷器$D(x)$‧ 这就是产生对抗网络‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ ‧ 

**4. 基于分数／连续时间（Score-based / Continuous-time）。**直接学习数密度梯度$\nabla_x \log p(x)$据悉,在2023年,在2024年,们的热门方法是:训练无需模拟、路径更直,采样比DDPM快4至10倍──稳定扩散3、Flux、AudioCraft 2 都使用流匹配──

**5. 离散编码上的词元自回归（Token-based Autoregressive）。**用向量化变化编码器 (VECTOR QUANTIZED VAE,VQ-VAE) 或残差量化器将高维数据压缩成短的离散词元 (Token) 序列,再使用变压器 (Transformer) 建模序列――Parti、MuseNet、AudioLM、VALL-E 和 Sora 的图块分词器都采用这种方法――这是第1类加上学习的分词器 (Tokenizer) ──

## 简史 (简史)

| 年份 | 模型 | 重要意义 |
|------|-------|-----------------|
| 2013 | VAE（Kingma） | 首个具有可用训练损失的深度生成模型。 |
| 2014 | GAN（Goodfellow） | 隐式密度，无需似然，却生成了惊人清晰的样本。 |
| 2015 | DRAW、PixelCNN | 序列式图像生成。 |
| 2017 | Glow、RealNVP | 可逆流；用深层模型计算精确似然。 |
| 2017 | Progressive GAN | 首次生成百万像素人脸。 |
| 2019 | StyleGAN / StyleGAN2 | 在人脸这一领域，照片级真实感仍难以超越。 |
| 2020 | DDPM（Ho） | 扩散走向实用。 |
| 2021 | CLIP、DALL-E 1、VQGAN | 文生图进入主流。 |
| 2022 | Imagen、Stable Diffusion 1、DALL-E 2 | 潜空间扩散加文本条件成为普及能力。 |
| 2022 | ControlNet、LoRA | 精细控制预训练扩散模型。 |
| 2023 | SDXL、Midjourney v5、流匹配（Flow Matching） | 扩大规模并改善训练动力学。 |
| 2024 | Sora、Stable Diffusion 3、Flux.1 | 视频扩散；流匹配胜出。 |
| 2025 | Veo 2、Kling 1.5、Runway Gen-3、Nano Banana | 生产级视频。 |
| 2026 | 一致性（Consistency）与整流流（Rectified Flow） | 从扩散骨干实现单步采样。 |

## 五问初 (五个问题分类)

看到新生成模型论文时,先回答以下五个问题,再读方法部分――

1. **建模对象是什么？**像素,潜变量,离散词元,3D高斯,网格,还是波形?
2. **密度是显式还是隐式？**作者是否写出了$\log p(x)$现在,我们要去.
3. **采样一次完成还是迭代完成？**代意味着推理更慢;单次生成通常意味着对抗训练或蒸──
4. **条件是无条件、类别、文本、图像，还是姿态？**它决定了损失和结构支结构.
5. **评估采用弗雷歇起始距离（Fréchet Inception Distance，FID）、CLIP 分数、起始分数（Inception Score，IS）、人类偏好，还是任务准确率？**它们的存在是已知失效模式的.

在本阶段,每课你都会重新回答这些五个问题.

```figure
autoencoder-bottleneck
```

## 动手实现(建立它)

本课程代码是一个轻量可视化:使用三种玩具方法 (核密度,离散直方图,最近的样本式类GAN生成器) 从样本适合一个高层混合分布,让你在一个屏幕上可以打印的问题中清晰地看出显而易见的密度和隐藏的区别.

运行`code/main.py`△从双模态高斯混合分布中抽取2000个样本,然后打印:

```text
explicit density (histogram): p(x in [-0.5, 0.5]) ≈ 0.38
approximate density (KDE):     p(x in [-0.5, 0.5]) ≈ 0.41
implicit (nearest-sample gen): 20 new samples printed, no p(x)
```

注意:前两种方法允许你问这个点出现的可能性是多大?,第三种不行.

## 实际应用 (使用它)

2026年,什么任务应该用?

| 任务 | 最佳类别 | 原因 |
|------|-------------|-----|
| 窄领域照片级人脸 | StyleGAN 2/3 | 仍然最清晰，推理最快。 |
| 通用文生图 | 潜空间扩散（Latent Diffusion）与流匹配 | SD3、Flux.1、DALL-E 3。 |
| 快速文生图 | 整流流与蒸馏（Distillation） | SDXL-Turbo、SD3-Turbo、LCM。 |
| 文生视频 | 扩散 Transformer 与流匹配 | Sora、Veo 2、Kling。 |
| 语音与音乐 | 基于词元的自回归（AR；AudioLM、VALL-E、MusicGen）或流匹配（AudioCraft 2） | 离散词元可低成本扩展。 |
| 3D 场景 | 高斯泼溅（Gaussian Splatting）拟合与扩散先验 | 3D-GS 用于重建，扩散用于新视角。 |
| 密度估计（不采样） | 流（Flow） | 唯一具有精确 $\log p(x)$ 的类别。 |
| 仿真／物理 | 流匹配、分数 SDE | 直线路径、平滑向量场。 |

## 交付成果(发送它)

保存为`outputs/skill-model-chooser.md`,我知道.

应关注可能失效模式, (4) 计算与时间预算.

## 练习(练习)

1. **简单。**判断以下五款产品的模型类别与骨干:ChatGPT图片、Midjourney v7、Sora、Runway Gen-3、ElevenLabs──证据应来自公开技术报告──
2. **中等。**报道称, 采样比扩散快100倍. 写出三个问题,
3. **困难。**选择一个关注的领域 (如蛋白质结构,CAD,分子轨迹) 针对该领域当前最先进的模型 (SOTA) 回答五个问题,并勾勒出更好的模型会改变什么.

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 生成模型（Generative Model） | “生成新东西” | 学习 $p_{\text{data}}(x)$ 的采样器，也可能提供 $\log p(x)$。 |
| 显式密度（Explicit Density） | “可以计算它” | 模型提供闭式或可计算的 $\log p(x)$。 |
| 隐式密度（Implicit Density） | “GAN 风格” | 只有采样器，无法计算给定点的 $p(x)$。 |
| 证据下界（ELBO） | “证据下界” | $\log p(x)$ 的可计算下界；VAE 与扩散优化它。 |
| 分数（Score） | “对数密度的梯度” | $\nabla_x \log p(x)$；扩散和 SDE 模型学习这个场。 |
| 流形假设（Manifold Hypothesis） | “数据分布在曲面上” | 高维数据集中于低维流形，解释了降维为何有效。 |
| 自回归（Autoregressive） | “预测下一个部分” | 将联合分布分解为条件分布的乘积。 |
| 潜变量（Latent） | “压缩编码” | 解码器可据以重建输入的低维表示。 |

## 生产说明:五类模型,五种推理形态

每类模型对应不同的推理服务器成本曲线――生产推理文献将大语言模型 (大语言模型,LLM)推理分成预填充 (预填) 与解码 (解码) 解码 (解码) 解码 (解码) 解码) 解码 (解码) 解码) 解码 (解码) 解码 (解码) 解码) 解码 (解码) 解码 (解码) 解码) 解码 (解码) 分类 (分类)

- **自回归（第 1、5 类）。**串行解码主导延迟;键值缓存(KV-缓存) 、连续批处理(持续批处理) 和推测解码(推测解码) 都可直接应用。
- **VAE／扩散／流匹配（第 2、4 类）。**没有LLM 意义上的解码――成本 = `num_steps × step_cost`在其中`step_cost`转变器或U-Net 一次前向传播的成本.
- **GAN（第 3 类）。**一次前向传播――无调度,无KV缓存――首词元时间(Time to First Token,TTFT)≈ 总延迟――这就是StayGAN在狭窄领域用户体验中仍然能胜出的原因――

论文摘要中比扩散更快,应解读为更少的步数 × 相同的成本或相同的步数 × 更低的步数成本──其余都是营销说法──

## 延伸阅读(进一步阅读)

- [Goodfellow 等（2014）：生成对抗网络（Generative Adversarial Nets）](https://arxiv.org/abs/1406.2661)们都在着.
- [Kingma 与 Welling（2013）：自编码变分贝叶斯（Auto-Encoding Variational Bayes）](https://arxiv.org/abs/1312.6114) 论文:
- [Ho、Jain、Abbeel（2020）：去噪扩散概率模型（Denoising Diffusion Probabilistic Models）](https://arxiv.org/abs/2006.11239)们的生活
- [Song 等（2021）：通过 SDE 进行基于分数的生成建模（Score-Based Generative Modeling through SDEs）](https://arxiv.org/abs/2011.13456)们的生活方式
- [Lipman 等（2023）：用于生成建模的流匹配（Flow Matching for Generative Modeling）](https://arxiv.org/abs/2210.02747)流匹配论文
- [Esser 等（2024）：扩展整流流 Transformer 以合成高分辨率图像（Scaling Rectified Flow Transformers for High-Resolution Image Synthesis）](https://arxiv.org/abs/2403.03206)稳定扩散3
