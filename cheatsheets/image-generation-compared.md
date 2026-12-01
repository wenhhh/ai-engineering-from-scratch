---
id: image-generation-compared
title: GAN、扩散模型与流匹配横向对比
code: GD
subtitle: 横向对比 GAN、DDPM、潜在扩散、矫正流 DiT、流匹配与 VAR。含目标函数、步数、代码与修复。
hue: 315
sources: phases/04-computer-vision/09-image-generation-gans, phases/04-computer-vision/10-image-generation-diffusion, phases/04-computer-vision/11-stable-diffusion, phases/04-computer-vision/23-diffusion-transformers-rectified-flow, phases/08-generative-ai/13-flow-matching-rectified-flows, phases/08-generative-ai/19-visual-autoregressive-var
source_hash: 9b14627bb56bcc6b
---

## 采样步数与开销对比
type: comparison
from: phases/04-computer-vision/10-image-generation-diffusion/docs/en.md, phases/04-computer-vision/11-stable-diffusion/docs/en.md, phases/04-computer-vision/23-diffusion-transformers-rectified-flow/docs/en.md, phases/08-generative-ai/19-visual-autoregressive-var/docs/en.md

| 模型家族 | 前向次数 | 说明 |
|---|---|---|
| GAN | 单次前向传播 | 速度极快，但训练极不稳定 |
| DDPM | 1000 | 采用线性 beta 噪声调度 |
| DDIM | 50 | 确定性采样，复用 DDPM 训练权重 |
| DPM-Solver++ 2M Karras | 20-30 | SD 生产环境默认配置 |
| 矫正流（欧拉采样） | 20-30 | 用于 SD3、FLUX 与 Z-Image |
| Schnell、Turbo、LCM | 1-4 | 由多步模型蒸馏所得 |
| VAR（K = 10 个尺度） | 10 次前向 | 同分辨率 256x256 下 DiT 需 28-50 步 |

## 训练目标横向对比
type: comparison
from: phases/04-computer-vision/09-image-generation-gans/docs/en.md, phases/04-computer-vision/10-image-generation-diffusion/docs/en.md, phases/04-computer-vision/23-diffusion-transformers-rectified-flow/docs/en.md, phases/08-generative-ai/13-flow-matching-rectified-flows/docs/en.md, phases/08-generative-ai/19-visual-autoregressive-var/docs/en.md

| 模型家族 | 预测目标 | 损失函数 |
|---|---|---|
| GAN 判别器 | P(real) | 真实与假样本的二元交叉熵 |
| GAN 生成器 | `D(G(z))` | 越高越好，采用非饱和形式 |
| DDPM | `epsilon_theta(x_t, t)` | 对真实添加噪声的 MSE |
| 矫正流（4.23 课） | `epsilon - x0` | 对速度场的 MSE |
| 流匹配（8.13 课） | `x1 - x0` | 此处 x1 为噪声，x0 为数据 |
| VAR | 交叉熵 | 预测下一尺度的 VQ 离散码 |

## 选型时机
type: tips
from: phases/04-computer-vision/09-image-generation-gans/docs/en.md, phases/04-computer-vision/11-stable-diffusion/docs/en.md, phases/04-computer-vision/23-diffusion-transformers-rectified-flow/docs/en.md, phases/08-generative-ai/13-flow-matching-rectified-flows/docs/en.md, phases/08-generative-ai/19-visual-autoregressive-var/docs/en.md

- **GAN**: 10 ms 内实时出图、风格迁移，以及 Pix2Pix 或 CycleGAN 翻译。
- **SD 1.5 潜在扩散**: 借助开源社区丰富的 LoRA 微调生态。
- **DiT + 矫正流**: 当前顶尖文生图效果，FLUX.1-schnell 为开源默认首选。
- **蒸馏流模型（LCM-LoRA、schnell）**: 1-4 步出图，延迟低于 1 秒。
- **流匹配**: 不仅限于图像，还广泛适用于音频、视频与科学计算。
- **VAR**: 类别条件 ImageNet 生成，前向步数更少且具备类 GPT 缩放律。

## Stable Diffusion 推理流水线
type: architecture
from: phases/04-computer-vision/11-stable-diffusion/docs/en.md

```arch
node | txt | 1,1 | 文本提示词 | | client
node | te | 2,1 | 文本编码器 | CLIP-L 或 T5 | model
node | noise | 1,2 | 随机噪声 | 4x64x64 | store
node | unet | 3,1 | UNet | 对文本交叉注意力 | gpu
node | sched | 3,2 | 调度器 | DPM-Solver++、Euler | process
node | lat | 2,2 | 干净潜变量 | 4x64x64 | store
node | vae | 2,3 | VAE 解码器 | | model
node | img | 3,3 | 输出图像 | 512x512 RGB | client
edge | txt | te |
edge | te | unet | 文本嵌入
edge | noise | unet |
edge | unet | sched |
edge | sched | lat |
edge | lat | vae |
edge | vae | img |
```

## 代码中的任务
type: task-table
from: phases/04-computer-vision/09-image-generation-gans/docs/en.md, phases/04-computer-vision/10-image-generation-diffusion/code/main.py, phases/04-computer-vision/23-diffusion-transformers-rectified-flow/code/main.py, phases/08-generative-ai/19-visual-autoregressive-var/code/main.py

| 任务 | 代码 |
|---|---|
| 带谱归一化的 GAN | `build_sn_discriminator()` |
| 线性 beta 噪声调度 | `linear_beta_schedule(T=1000)` |
| DDPM 采样 | `sample_ddpm(model, schedule, shape)` |
| DDIM 采样 | `sample_ddim(..., steps=50, eta=0.0)` |
| 矫正流训练步 | `rectified_flow_train_step(model, x0, ...)` |
| 欧拉法采样 | `rectified_flow_sample(model, shape, steps=20)` |
| 多尺度 VQ 分词 | `tokenize_multiscale(img, codebooks)` |

## diffusers 常用调用
type: task-table
from: phases/04-computer-vision/11-stable-diffusion/docs/en.md, phases/04-computer-vision/23-diffusion-transformers-rectified-flow/docs/en.md

| 任务 | 代码 |
|---|---|
| SD 文生图 | `guidance_scale=7.5, num_inference_steps=25` |
| 替换采样调度器 | `DPMSolverMultistepScheduler.from_config(...)` |
| 图生图 | `img2img(..., image=init_image, strength=0.6)` |
| 重绘白色遮罩区域 | `inpaint(..., mask_image=mask)` |
| 融合 LoRA 权重 | `pipe.fuse_lora(lora_scale=0.8)` |
| FLUX.1-schnell | `guidance_scale=0.0, num_inference_steps=4` |
| SD 3.5 Large | `guidance_scale=3.5, num_inference_steps=28` |

## DDPM 对比矫正流
type: annotated-code
lang: python
from: phases/04-computer-vision/10-image-generation-diffusion/code/main.py, phases/04-computer-vision/23-diffusion-transformers-rectified-flow/code/main.py

```python
t = torch.randint(0, T, (bs,), device=device)   # DDPM：离散整数步
x_t = q_sample(x0, t, noise, schedule)          # 闭式一步加噪
loss = F.mse_loss(pred, noise)                  # 预测所加噪声
t = torch.rand(n, device=device)                # 矫正流：t 取 [0, 1] 连续值
x_t = (1 - t[:, None, None, None]) * x0 + t[:, None, None, None] * epsilon
target_v = epsilon - x0                         # 速度方向：从数据指向噪声
loss = F.mse_loss(pred_v, target_v)
dt = 1.0 / steps                                # 欧拉采样，steps=20
for _ in range(steps):
    v = model(x, t)
    x = x - dt * v                              # 从纯噪声逐步走回数据
    t = t - dt
```

## 单次 GAN 训练步
type: annotated-code
lang: python
from: phases/04-computer-vision/09-image-generation-gans/code/main.py, phases/04-computer-vision/09-image-generation-gans/docs/en.md

```python
opt_d.zero_grad()
d_real = D(real)
d_fake = D(G(z).detach())                    # 阻断回传至 G 的梯度
loss_d = (F.binary_cross_entropy_with_logits(d_real, torch.ones_like(d_real))
          + F.binary_cross_entropy_with_logits(d_fake, torch.zeros_like(d_fake)))
loss_d.backward()
opt_d.step()
opt_g.zero_grad()
d_fake = D(G(z))
loss_g = F.binary_cross_entropy_with_logits(d_fake, torch.ones_like(d_fake))  # 非饱和损失
loss_g.backward()
opt_g.step()
opt_g = torch.optim.Adam(G.parameters(), lr=2e-4, betas=(0.5, 0.999))  # DCGAN 默认配置
```

## 核心公式
type: concepts
from: phases/04-computer-vision/09-image-generation-gans/docs/en.md, phases/04-computer-vision/10-image-generation-diffusion/docs/en.md, phases/04-computer-vision/11-stable-diffusion/docs/en.md, phases/04-computer-vision/23-diffusion-transformers-rectified-flow/docs/en.md, phases/08-generative-ai/13-flow-matching-rectified-flows/docs/en.md

- **GAN 博弈**: $\min_G \max_D \; \mathbb{E}_x[\log D(x)] + \mathbb{E}_z[\log(1 - D(G(z)))]$
- **DDPM 跳跃加噪**: $x_t = \sqrt{\bar{\alpha}_t} \, x_0 + \sqrt{1 - \bar{\alpha}_t} \, \epsilon$，其中 $\bar{\alpha}_t = \prod_{s=1}^{t} \alpha_s$
- **CFG**: $\epsilon = \epsilon_{\text{uncond}} + w \cdot (\epsilon_{\text{cond}} - \epsilon_{\text{uncond}})$
- **矫正流插值**: $x_t = (1 - t) \, x_0 + t \, \epsilon$，其中 $t \in [0, 1]$
- **速度场 CFG**: $v_{\text{cfg}} = (1+w) v_{\text{cond}} - w v_{\text{uncond}}$
- **潜空间省算力**: (3*512*512)/(4*64*64) = 计算量降低 48 倍。

## VAR 下一尺度自回归生成
type: flow
from: phases/08-generative-ai/19-visual-autoregressive-var/docs/en.md, phases/08-generative-ai/19-visual-autoregressive-var/code/main.py

1. **分词器**: 多尺度残差 VQ，一次性训练好后冻结。
2. **尺度 1**: 采样生成 z_1，共 1 个 Token。
3. **尺度 2**: 基于 z_1 并行采样 4 个 Token。
4. **尺度 3**: 基于 z_1 与 z_2 并行采样 16 个 Token。
5. **解码**: 将各尺度上采样后的嵌入相加，由 VAE 解码出图。
6. **玩具运行**: `SCALES = (1, 2, 4, 8)`、`CODEBOOK = 16`，总计仅需 4 次前向。

## 故障排查
type: troubleshooting
from: phases/04-computer-vision/09-image-generation-gans/docs/en.md, phases/04-computer-vision/11-stable-diffusion/docs/en.md, phases/04-computer-vision/11-stable-diffusion/code/main.py, phases/04-computer-vision/23-diffusion-transformers-rectified-flow/docs/en.md, phases/08-generative-ai/13-flow-matching-rectified-flows/docs/en.md

| 症状 | 原因 | 解决方法 |
|---|---|---|
| 生成样本多样性骤降 | 模式坍缩 | 引入谱归一化或条件标签引导 |
| D 准确率接近 100% | D 压倒 G，G 梯度消失 | 缩小 D 容量、降低 D 学习率 |
| 双方损失剧烈摆动无收敛趋势 | G 与 D 交替抢占优势 | 采用 TTUR：让 D 学习快 2-4 倍 |
| 生成样本随当前批次变化 | 批归一化用了当前批统计量 | 采样前务必调用 `G.eval()` |
| 画面出现严重伪影与过饱和 | 引导系数设置过高 | SD 设 7.5，矫正流设 3.5-5 |

## 问答
type: qa
from: phases/04-computer-vision/10-image-generation-diffusion/docs/en.md, phases/04-computer-vision/11-stable-diffusion/docs/en.md, phases/04-computer-vision/23-diffusion-transformers-rectified-flow/docs/en.md, phases/08-generative-ai/13-flow-matching-rectified-flows/docs/en.md, phases/08-generative-ai/19-visual-autoregressive-var/docs/en.md

- **为什么扩散模型这么好训练？** 它的目标是简单稳定的 MSE 损失，没有对抗博弈。
- **为什么矫正流只需要很少的步数？** 因为它的传输轨迹接近一条直线，欧拉离散误差极小。
- **为什么 VAR 推理很快？** 同一尺度内所有 Token 单次并行生成，序列步数只随尺度对数增长。
- **为什么 FLUX.1-schnell 的引导系数设 0.0？** 因为它采用蒸馏训练，已内化引导效果而无需 CFG。
