# Evidence: cheatsheets/diffusion-models.md

缩写: P08 = phases/08-generative-ai. VAE = P08/02-autoencoders-vae, GAN = P08/03-gans-generator-discriminator, DDPM = P08/06-diffusion-ddpm-from-scratch, LDM = P08/07-latent-diffusion-stable-diffusion, CN = P08/08-controlnet-lora-conditioning, FM = P08/13-flow-matching-rectified-flows, EV = P08/14-evaluation-fid-clip-score. doc = docs/en.md, code = code/main.py.

## 带 CFG 的潜在扩散 (architecture, 8 nodes)
- text "文本编码器，冻结 CLIP 或 T5": LDM/doc:28
- noise "含噪潜变量，始于 N(0, I)": LDM/doc:26, DDPM/doc:44
- den "去噪器，U-Net 或 DiT": LDM/doc:26, 127
- cfg "CFG 混合，条件与无条件": LDM/doc:69-72
- lat "干净潜变量 64 x 64 x 4": LDM/doc:16, VAE/doc:102
- dec "VAE 解码器，潜变量到像素": LDM/doc:26, VAE/doc:146
- img "图像 512 x 512 x 3": VAE/doc:102
- enc "VAE 编码器，训练与图生图": LDM/doc:26, VAE/doc:146
- 边标签 "交叉注意力": LDM/doc:28, 82. "T 步": DDPM/doc:44. "加噪": LDM/doc:26, 30

## DDPM 训练与采样 (flow, 7)
1. 线性 beta 从 1e-4 到 0.02，计算 alpha bar: DDPM/doc:26, code:98-105
2. 采样 x0、t、eps: DDPM/doc:42, code:114-117
3. 闭式计算 x_t: DDPM/doc:42, code:118
4. 正弦时间嵌入与 eps_hat: DDPM/code:5-13, 119-120, doc:117
5. 均方误差与梯度更新: DDPM/doc:93, code:121-122
6. 初始噪声 x_T ~ N(0, I): DDPM/doc:44, code:129
7. 从 T 到 1 反向采样，除末步外均加噪: DDPM/doc:44, code:130-138

## 核心公式 (8)
- 前向公式 q(x_t | x_0): DDPM/doc:23
- 累积 alpha bar: DDPM/doc:26
- 简化损失: DDPM/doc:39, 160
- 反向单步公式: DDPM/doc:31
- VAE 损失: VAE/doc:33-36
- GAN 极小极大博弈: GAN/doc:19
- CFG 公式: LDM/doc:72, 124
- 流匹配 x_t 与损失 L: FM/doc:27, 39

## 代码中的任务 (8)
- x_t 闭式计算: DDPM/code:118
- 重参数化技巧: VAE/doc:69
- 非饱和 G 损失: GAN/doc:69-71
- 标签丢弃率 0.1 与 NULL_CLASS: LDM/code:143
- eps_cfg 混合: LDM/doc:72
- target = x1 - x0: FM/doc:94
- 欧拉步 x -= dt * net_forward(x, t): FM/doc:108
- pipe.vae.enable_tiling(): VAE/doc:148

## DDPM 调度、加噪与反向循环 (13 lines)
- betas、alphas、alpha_bars: DDPM/code:99-104
- eps 与 x_t: DDPM/code:117-118
- x = rng.gauss(0, 1) 与循环: DDPM/code:129-130
- eps_hat 前向预测: DDPM/code:132
- 均值 mean: DDPM/code:134
- 仅 t > 0 时加噪: DDPM/code:135-138 (if/else 已折入行内注释)

## 采样器与步数 (8)
- DDPM 1000 步: DDPM/doc:163, 169
- DDIM 20-50 步，目标相同: DDPM/doc:164, 171
- DPM-Solver++ 10-20 步: DDPM/doc:171
- UniPC 8-16 步: DDPM/doc:171
- 流匹配欧拉法 4-8 步: FM/doc:71, code:143
- 2 次 reflow 后 2-4 步: FM/doc:63
- 蒸馏 1-4 步需重训: DDPM/doc:128, 172
- VAE 或 GAN 单次前向: VAE/doc:41, GAN/doc:153

## 默认值与数值 (8)
- beta 起点 1e-4: DDPM/doc:26
- beta 终点 0.02，x_T 近似 N(0, I): DDPM/doc:26
- T 默认 1000，玩具代码 40: DDPM/doc:26, code:160
- CFG w 默认 3，甜点区间 3-7: LDM/doc:75, 92
- 标签丢弃率 10%: LDM/doc:69, DDPM/doc:150
- 编码后 scaling_factor 为 0.18215: LDM/doc:89
- LoRA 秩 4-16，重度微调 64-128: CN/doc:48
- FID 样本数 10k: EV/doc:35, 140

## 故障排查 (8)
- 后验坍缩，beta 从 0 到 1 退火或 free bits: VAE/doc:99
- 模式坍缩对策: GAN/doc:41, 106
- D 过强 (>95%)，学习率降 2-5x: GAN/doc:105
- CFG 过高呈油腻感，保持 3-7: LDM/doc:92
- VAE 缩放因子不匹配: LDM/doc:89
- 1024² 下 fp16 SD 1.x VAE 出现 NaN，用 fp16-fix 或 bf16: VAE/doc:149
- 底座不匹配导致 LoRA 无效: CN/doc:103
- FID 样本量过低，需测 3 个种子: EV/doc:35, 127, 129

## 缩略词 (8)
- VAE 变分自编码器: VAE/doc:136
- ELBO 证据下界: VAE/doc:137
- GAN 生成器 G 与判别器 D: GAN/doc:28-30, 142
- DDPM 去噪扩散概率模型: DDPM/doc:163
- DDIM 去噪扩散隐式模型: DDPM/doc:164
- CFG 无分类器引导: DDPM/doc:165
- DiT 扩散 Transformer: LDM/doc:127
- FID Fréchet Inception 距离: EV/doc:161

## 常见问题 (5)
- log sigma2 无约束，softplus 梯度消失陷阱: VAE/doc:61
- 样本模糊源于 MSE 取均值: VAE/doc:100
- 潜空间扩散省约 64 倍 FLOPs: LDM/doc:14
- 高斯路径下 FM 与 DDPM 等价: FM/doc:75
- FID 公式基于 Inception-v3，越低越好: EV/doc:28-32

## 实用技巧 (6)
- 闭式 KL 比蒙特卡洛快 3 倍: VAE/doc:85
- 为 G 提供新生成的假样本: GAN/doc:84, 88
- 使用合适时间嵌入，原始 t 失败: DDPM/doc:125
- 质量停滞时尝试余弦调度: DDPM/doc:124
- ControlNet 权重和接近 1.0，LoRA alpha <= 1.5: CN/doc:101-102
- 联合汇报多项评估指标: EV/doc:73-80
