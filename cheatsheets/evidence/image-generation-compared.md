# Evidence: cheatsheets/image-generation-compared.md

缩写: G = phases/04-computer-vision/09-image-generation-gans, D = phases/04-computer-vision/10-image-generation-diffusion, S = phases/04-computer-vision/11-stable-diffusion, R = phases/04-computer-vision/23-diffusion-transformers-rectified-flow, F = phases/08-generative-ai/13-flow-matching-rectified-flows, V = phases/08-generative-ai/19-visual-autoregressive-var. d = docs/en.md, c = code/main.py.

## 采样步数与开销对比 (defaults, 7 rows)
- GAN 单次前向传播，快但难训: D/d:19
- DDPM 1000 步线性调度: D/d:35, 103, 318
- DDIM 50 步，同训练权重，确定性: D/d:107
- DPM-Solver++ 2M Karras 20-30 步，生产默认: S/d:102
- 矫正流 20-30 步欧拉法，SD3、FLUX、Z-Image: R/d:68
- 蒸馏模型 1-4 步: R/d:68, 99
- VAR K = 10 尺度 10 次前向，对比 256x256 下 DiT 28-50 步: V/d:69

## 训练目标横向对比 (defaults, 6 rows)
- D 输出 P(real)，真假样本二元交叉熵: G/d:35, 42, G/c:60-61
- G 目标 D(G(z)) 越高越好，非饱和形式: G/d:52, 63, 67
- DDPM epsilon_theta(x_t, t) 的 MSE: D/d:82-83, 315
- 矫正流速度目标 epsilon - x0 的 MSE: R/d:234, 237
- 流匹配目标 x1 - x0（x1 噪声，x0 数据）: F/d:30, 94
- VAR 对 VQ 码计算交叉熵: V/d:55

## 选型时机 (tips, 6 bullets)
- GAN 延迟 <10 ms、风格迁移、Pix2Pix、CycleGAN: G/d:283
- SD 1.5 适合社区 LoRA 微调生态: S/d:236, S/d:96
- DiT + 矫正流效果领先，FLUX.1-schnell 为开源默认: R/d:21, 115
- LCM-LoRA 低于 1 秒，1-4 步: S/d:237, F/d:128
- 流匹配拓展至音频、视频与科学领域: F/d:130-132
- VAR 适用类别条件 ImageNet，前向更少、缩放律好: V/d:80, 89

## Stable Diffusion 推理流水线 (architecture, 8 nodes, 7 edges)
- 文本提示词: S/d:31
- 文本编码器 CLIP-L 或 T5: S/d:31
- 噪声 4x64x64: S/d:34
- 对文本做交叉注意力的 UNet: S/d:34
- 调度器 DPM-Solver++、Euler: S/d:37
- 干净潜变量 4x64x64: S/d:38
- VAE 解码器: S/d:39
- 图像 512x512 RGB: S/d:40
- 从编码器指向 UNet 的文本嵌入边: S/d:32

## 代码中的任务 (task-table, 7 rows)
- build_sn_discriminator(): G/d:262, 274
- linear_beta_schedule(T=1000): D/c:9
- sample_ddpm(model, schedule, shape, ...): D/c:83
- sample_ddim(..., steps=50, ..., eta=0.0): D/c:103
- rectified_flow_train_step(model, x0, optimizer, device): R/c:88
- rectified_flow_sample(model, shape, steps=20, ...): R/c:105
- tokenize_multiscale(img, codebooks): V/c:106, 210

## diffusers 常用调用 (task-table, 7 rows)
- guidance_scale=7.5, num_inference_steps=25: S/d:128-129
- DPMSolverMultistepScheduler.from_config(pipe.scheduler.config): S/d:142
- img2img 传入 image=init_image, strength=0.6: S/d:160-164
- inpaint 传入 mask_image=mask 重绘白色区域: S/d:183-186, 191
- pipe.fuse_lora(lora_scale=0.8): S/d:200
- FLUX.1-schnell guidance_scale=0.0, num_inference_steps=4: R/d:302-303
- SD 3.5 Large guidance_scale=3.5, num_inference_steps=28: R/d:315, 318

## DDPM 对比矫正流 (annotated-code, 13 lines)
- torch.randint(0, T, (bs,), device=device): D/c:71
- q_sample: D/c:73
- F.mse_loss(pred, noise): D/c:74-75
- torch.rand(n, device=device): R/c:92
- x_t 直线插值: R/c:94
- target_v = epsilon - x0 从数据到噪声的速度: R/c:95, R/d:244
- F.mse_loss(pred_v, target_v): R/c:97
- 欧拉循环 dt = 1.0 / steps、x = x - dt * v、t = t - dt、steps=20: R/c:105-113

## 单次 GAN 训练步 (annotated-code, 13 lines)
- D 步使用 G(z).detach() 阻断梯度流入 G: G/c:57-63, G/d:202
- G 步使用 ones_like 目标，非饱和损失: G/c:65-69, G/d:63
- Adam lr=2e-4, betas=(0.5, 0.999) DCGAN 默认值: G/c:107, G/d:239

## 核心公式 (concepts, 6 bullets)
- GAN 极小极大博弈: G/d:49
- DDPM 闭式加噪与累积 alpha bar: D/d:44-46
- CFG 公式: S/d:59
- 矫正流线性插值: R/d:63
- 速度场 v-CFG: F/d:121, 157
- 潜空间节省 48 倍算力: S/d:21

## VAR 下一尺度自回归生成 (flow, 6 steps)
1. 一次性训练并冻结多尺度残差 VQ: V/d:40, 42
2. z_1 为 1 个 Token: V/d:61
3. z_2 并行生成 4 个 Token: V/d:62
4. z_3 并行生成 16 个 Token: V/d:63
5. 嵌入上采样相加后进 VAE 解码器: V/d:65-66
6. SCALES = (1, 2, 4, 8), CODEBOOK = 16，共 4 次前向: V/c:36-37, 220

## 故障排查 (troubleshooting, 5 rows)
- 模式坍缩，谱归一化或标签条件引导: G/d:85, 94
- D 获胜准确率 ~100%，缩小 D 并降 D 学习率: G/d:86, 95
- 双方震荡，TTUR 提速 2-4 倍: G/d:87, 96
- 采样前调 eval 使用批归一化滑动统计量: G/d:253
- 高引导系数伪影，SD 取 7.5、矫正流取 3.5-5: S/c:36, S/d:62, R/d:89

## 问答 (qa, 4 bullets)
- MSE 损失无对抗博弈: D/d:85
- 直线轨迹只需更少步数: R/d:66
- VAR 同尺度并行，步数按对数尺度增长: V/d:75
- schnell 训练时未使用 CFG: R/d:302
