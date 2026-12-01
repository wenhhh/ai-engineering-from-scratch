---
id: diffusion-models
title: 扩散模型与生成模型
code: DG
subtitle: 训练与采样 VAE、GAN、DDPM、潜在扩散与流匹配，并度量生成质量。课程玩具级 Python 实现。
hue: 300
sources: phases/08-generative-ai/02-autoencoders-vae, phases/08-generative-ai/03-gans-generator-discriminator, phases/08-generative-ai/06-diffusion-ddpm-from-scratch, phases/08-generative-ai/07-latent-diffusion-stable-diffusion, phases/08-generative-ai/08-controlnet-lora-conditioning, phases/08-generative-ai/13-flow-matching-rectified-flows, phases/08-generative-ai/14-evaluation-fid-clip-score
source_hash: e1fc3edc01d8439a
---

## 带 CFG 的潜在扩散
type: architecture
from: phases/08-generative-ai/07-latent-diffusion-stable-diffusion/docs/en.md, phases/08-generative-ai/02-autoencoders-vae/docs/en.md

```arch
node | text | 1,1 | 文本编码器 | 冻结 CLIP 或 T5
node | noise | 2,1 | 含噪潜变量 | 始于 N(0, I)
node | den | 3,1 | 去噪器 | U-Net 或 DiT
node | cfg | 4,1 | CFG 混合 | 条件与无条件
node | lat | 4,2 | 干净潜变量 | 64 x 64 x 4
node | dec | 3,2 | VAE 解码器 | 潜变量到像素
node | img | 2,2 | 图像 | 512 x 512 x 3
node | enc | 1,2 | VAE 编码器 | 训练与图生图
edge | text | den | 交叉注意力
edge | noise | den |
edge | den | cfg | 两路 eps
edge | cfg | lat | T 步
edge | lat | dec |
edge | dec | img |
edge | img | enc | 训练
edge | enc | noise | 加噪
```

## DDPM 训练与采样
type: flow
from: phases/08-generative-ai/06-diffusion-ddpm-from-scratch/docs/en.md, phases/08-generative-ai/06-diffusion-ddpm-from-scratch/code/main.py

1. **调度**: $\beta_t$ 在 $T$ 步内从 1e-4 线性增至 0.02，并计算 $\bar\alpha_t$。
2. **采样输入**: 从数据取 $x_0$，随机选 $t$，采样 $\epsilon \sim \mathcal{N}(0, I)$。
3. **加噪**: 由闭式公式一步算出 $x_t$。
4. **预测**: 网络输入 $x_t$ 与 $t$ 的正弦嵌入，输出 $\hat\epsilon$。
5. **损失**: 计算 $\epsilon$ 与 $\hat\epsilon$ 的均方误差，随后执行一步梯度更新。
6. **启动采样**: 采样初始噪声 $x_T \sim \mathcal{N}(0, I)$。
7. **反向去噪**: 从 $t = T$ 到 1 逐步反向去噪，除最后一步外均添加噪声。

## 核心公式
type: concepts
from: phases/08-generative-ai/06-diffusion-ddpm-from-scratch/docs/en.md, phases/08-generative-ai/02-autoencoders-vae/docs/en.md, phases/08-generative-ai/03-gans-generator-discriminator/docs/en.md, phases/08-generative-ai/07-latent-diffusion-stable-diffusion/docs/en.md, phases/08-generative-ai/13-flow-matching-rectified-flows/docs/en.md

- **前向加噪**: $q(x_t \mid x_0) = \mathcal{N}\left( \sqrt{\bar\alpha_t} \, x_0, (1 - \bar\alpha_t) I \right)$
- **累积 alpha**: $\bar\alpha_t = \prod_{s=1}^{t} (1 - \beta_s)$
- **简化损失**: $L_{\text{simple}} = \lVert \epsilon - \epsilon_\theta(x_t, t) \rVert^2$
- **反向单步**: $x_{t-1} = \frac{1}{\sqrt{\alpha_t}} \left( x_t - \frac{\beta_t}{\sqrt{1 - \bar\alpha_t}} \epsilon_\theta(x_t, t) \right) + \sigma_t z$
- **VAE 损失**: $\lVert x - \hat{x} \rVert^2 + \beta \sum_i \frac{\sigma_i^2 + \mu_i^2 - \log \sigma_i^2 - 1}{2}$
- **GAN 博弈**: $\min_G \max_D \, \mathbb{E}[\log D(x)] + \mathbb{E}[\log(1 - D(G(z)))]$
- **CFG**: $\epsilon_{\text{cfg}} = (1 + w) \epsilon_{\text{cond}} - w \epsilon_{\text{uncond}}$
- **流匹配**: $x_t = t x_1 + (1 - t) x_0$，$L = \lVert v_\theta(x_t, t) - (x_1 - x_0) \rVert^2$

## 代码中的任务
type: task-table
from: phases/08-generative-ai/06-diffusion-ddpm-from-scratch/code/main.py, phases/08-generative-ai/02-autoencoders-vae/docs/en.md, phases/08-generative-ai/03-gans-generator-discriminator/docs/en.md, phases/08-generative-ai/07-latent-diffusion-stable-diffusion/docs/en.md, phases/08-generative-ai/07-latent-diffusion-stable-diffusion/code/main.py, phases/08-generative-ai/13-flow-matching-rectified-flows/docs/en.md

| 任务 | 代码 |
|---|---|
| 将 $x_0$ 加噪到第 $t$ 步 | `x_t = math.sqrt(a_bar) * x0 + math.sqrt(1 - a_bar) * eps` |
| VAE 重参数化 | `[m + s * e for m, s, e in zip(mu, sigma, eps)]` |
| 非饱和生成器损失 | `-sum(math.log(max(p, 1e-8)) for p in d_fake) / len(d_fake)` |
| 为 CFG 丢弃标签 | `use_c = NULL_CLASS if rng.random() < 0.1 else c` |
| CFG 引导混合 | `eps_cfg = (1 + w) * eps_cond - w * eps_uncond` |
| 流匹配回归目标 | `target = x1 - x0` |
| 流匹配欧拉步 | `x -= dt * net_forward(x, t)` |
| 启用 VAE 分块解码 | `pipe.vae.enable_tiling()` |

## DDPM 调度、加噪与反向循环
type: annotated-code
lang: python
from: phases/08-generative-ai/06-diffusion-ddpm-from-scratch/code/main.py

```python
betas = [1e-4 + (0.02 - 1e-4) * t / (T - 1) for t in range(T)]  # 线性调度
alphas = [1 - b for b in betas]
alpha_bars, cum = [], 1.0
for a in alphas:
    cum *= a
    alpha_bars.append(cum)                      # 累积乘积
eps = rng.gauss(0, 1)                           # 训练随机噪声
x_t = math.sqrt(a_bar) * x0 + math.sqrt(1 - a_bar) * eps  # 一步加噪
x = rng.gauss(0, 1)                             # 采样从纯噪声开始
for t in range(T - 1, -1, -1):                  # 从 T-1 倒数至 0
    eps_hat, _ = forward([x], t_emb, net)       # 预测噪声
    mean = (x - beta_t / math.sqrt(1 - alpha_bars[t]) * eps_hat[0]) / math.sqrt(alphas[t])
    x = mean + math.sqrt(beta_t) * rng.gauss(0, 1)  # 仅在 t > 0 时加噪
```

## 采样器与步数
type: command-table
from: phases/08-generative-ai/06-diffusion-ddpm-from-scratch/docs/en.md, phases/08-generative-ai/13-flow-matching-rectified-flows/docs/en.md, phases/08-generative-ai/02-autoencoders-vae/docs/en.md, phases/08-generative-ai/03-gans-generator-discriminator/docs/en.md

| 采样器 | 步数 |
|---|---|
| DDPM | 论文使用 1000 步反向采样 |
| DDIM | 20 到 50 步，训练目标相同 |
| DPM-Solver++ | 10 到 20 步 |
| UniPC | 8 到 16 步 |
| 流匹配（欧拉法） | 直线路径上 4 到 8 步 |
| 矫正流（2 次 reflow） | 2 到 4 步 |
| 蒸馏与一致性模型 | 1 到 4 步，需重新训练 |
| VAE 或 GAN | 单次前向传播 |

## 默认值与数值
type: defaults
from: phases/08-generative-ai/06-diffusion-ddpm-from-scratch/docs/en.md, phases/08-generative-ai/06-diffusion-ddpm-from-scratch/code/main.py, phases/08-generative-ai/07-latent-diffusion-stable-diffusion/docs/en.md, phases/08-generative-ai/08-controlnet-lora-conditioning/docs/en.md, phases/08-generative-ai/14-evaluation-fid-clip-score/docs/en.md

| 设置 | 默认值 | 说明 |
|---|---|---|
| $\beta$ 起点 | 1e-4 | 线性调度 |
| $\beta$ 终点 | 0.02 | 使 $x_T$ 接近 $\mathcal{N}(0, I)$ |
| 步数 $T$ | 1000 | 玩具代码中使用 40 |
| CFG 引导系数 $w$ | 3 | 3 到 7 为最佳区间 |
| CFG 标签丢弃率 | 10% | 训练时使用空条件 Token |
| SD 1.x VAE 缩放因子 | 0.18215 | 编码后乘以该系数 |
| LoRA 秩 $r$ | 4 至 16 | 用于注意力层，重度微调取 64 到 128 |
| FID 样本数 | 10k | 样本量过小会导致 FID 虚低 |

## 故障排查
type: troubleshooting
from: phases/08-generative-ai/02-autoencoders-vae/docs/en.md, phases/08-generative-ai/03-gans-generator-discriminator/docs/en.md, phases/08-generative-ai/07-latent-diffusion-stable-diffusion/docs/en.md, phases/08-generative-ai/08-controlnet-lora-conditioning/docs/en.md, phases/08-generative-ai/14-evaluation-fid-clip-score/docs/en.md

| 症状 | 原因 | 解决方法 |
|---|---|---|
| $z$ 不携带 $x$ 的信息 | 后验坍缩，KL 项主导 | 将 $\beta$ 从 0 退火到 1，或用 free bits |
| GAN 只生成单一模式 | 模式坍缩 | 给 D 输入加噪、小批量判别或 WGAN-GP |
| G 停止提升，D 准确率超 95% | D 过强 | 将 D 学习率降低 2-5 倍 |
| 图像过饱和、呈油腻感 | CFG 系数过高 | 将 $w$ 保持在 3 到 7 |
| 去噪器训练时潜变量方差异常 | 缺少 VAE 缩放因子 | 应用检查点对应的缩放因子 |
| 1024² 下 SD 1.x VAE 出现 NaN | fp16 精度溢出 | 换用 fp16-fix VAE 或 bf16 |
| LoRA 挂载后无效果 | 基于另一底座训练 | 改用匹配的基础模型 |
| FID 指标异常偏低 | 样本数 N 不足 10k | 使用至少 10k 样本并测 3 个随机种子 |

## 缩略词
type: glossary
from: phases/08-generative-ai/02-autoencoders-vae/docs/en.md, phases/08-generative-ai/03-gans-generator-discriminator/docs/en.md, phases/08-generative-ai/06-diffusion-ddpm-from-scratch/docs/en.md, phases/08-generative-ai/07-latent-diffusion-stable-diffusion/docs/en.md, phases/08-generative-ai/08-controlnet-lora-conditioning/docs/en.md, phases/08-generative-ai/14-evaluation-fid-clip-score/docs/en.md

- **VAE**: 变分自编码器。编码器输出分布，由 KL 散度塑造隐空间。
- **ELBO**: 证据下界。重构项减 KL 项，为 $\log p(x)$ 的下界。
- **GAN**: 生成器 $G(z)$ 与判别器 $D(x)$ 进行极小极大博弈。
- **DDPM**: Ho 等 2020 年提出。线性 $\beta$、1000 步与 U-Net。
- **DDIM**: 非马尔可夫采样器，20 到 50 步，沿用相同训练目标。
- **CFG**: 无分类器引导。混合条件预测与无条件预测。
- **DiT**: 扩散 Transformer。用潜空间分块上的 Transformer 替代 U-Net。
- **FID**: Fréchet Inception 距离。真实与生成特征高斯拟合间的距离。

## 常见问题
type: qa
from: phases/08-generative-ai/02-autoencoders-vae/docs/en.md, phases/08-generative-ai/07-latent-diffusion-stable-diffusion/docs/en.md, phases/08-generative-ai/13-flow-matching-rectified-flows/docs/en.md, phases/08-generative-ai/14-evaluation-fid-clip-score/docs/en.md, phases/08-generative-ai/03-gans-generator-discriminator/docs/en.md

- **为什么输出 log σ² 而不是 σ？** 输出值无约束；若用 softplus，梯度会在 σ 趋近 0 时消失。
- **为什么 VAE 生成的样本偏模糊？** MSE 重构损失会取所有可行输出的均值。
- **为什么在潜空间进行扩散？** 64×64×4 潜空间只需约 1/64 的 FLOPs 即可达到相当画质。
- **流匹配与 DDPM 本质不同吗？** 在高斯路径下二者在代数上完全等价。
- **FID 如何计算？** 在 Inception-v3 特征上计算 $\lVert \mu_r - \mu_g \rVert^2 + \mathop{\mathrm{Tr}}(\Sigma_r + \Sigma_g - 2 (\Sigma_r \Sigma_g)^{0.5})$，越低越好。

## 实用技巧
type: tips
from: phases/08-generative-ai/02-autoencoders-vae/docs/en.md, phases/08-generative-ai/03-gans-generator-discriminator/docs/en.md, phases/08-generative-ai/06-diffusion-ddpm-from-scratch/docs/en.md, phases/08-generative-ai/08-controlnet-lora-conditioning/docs/en.md, phases/08-generative-ai/14-evaluation-fid-clip-score/docs/en.md

- 优先用闭式 KL 散度，蒙特卡洛 KL 慢 3 倍。
- 每步给 G 提供新生成的假样本，否则梯度会过时。
- 图像扩散需使用合适的时间嵌入，直接传原始 $t$ 会失败。
- 质量陷入平台期时可尝试余弦调度（cosine schedule）。
- ControlNet 权重之和保持在 1.0 附近；LoRA $\alpha \le 1.5$。
- 同时汇报 FID、CLIP 分数与人工偏好评估。
