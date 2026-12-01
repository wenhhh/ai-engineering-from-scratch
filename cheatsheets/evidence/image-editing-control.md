# Evidence: cheatsheets/image-editing-control.md

缩写: CL = phases/08-generative-ai/08-controlnet-lora-conditioning, IP = phases/08-generative-ai/09-inpainting-outpainting-editing, SD = phases/04-computer-vision/11-stable-diffusion. d = docs/en.md, c = code/main.py.

## 注入 U-Net 的控制信号 (architecture, 9 nodes, 8 edges)
- 条件图像包含深度、姿态、边缘: CL/d:26
- ControlNet 克隆编码器并仅训练克隆分支: CL/d:26, 134
- 零卷积为零初始化 1×1 卷积，加到解码器: CL/d:26, 29
- 提示词输入: SD/d:31
- 文本编码器 CLIP-L 或 T5: SD/d:31
- 冻结 SD U-Net 对文本做交叉注意力: SD/d:34, 50, CL/d:26
- 参考图像输入: CL/d:54
- IP-Adapter 将 CLIP 图像 Token 注入交叉注意力: CL/d:54
- LoRA 在注意力权重上施加 W + BA: CL/d:16, 136

## 文生图调用 (annotated-code, 12 lines)
- StableDiffusionPipeline.from_pretrained 加载 runwayml/stable-diffusion-v1-5、float16、cuda: SD/d:121-124
- float16 使显存减半: SD/d:135
- DPMSolverMultistepScheduler.from_config(pipe.scheduler.config): SD/d:142, SD/c:54
- guidance_scale=7.5，SD 默认 w=7.5: SD/d:62, 128
- num_inference_steps=25 对应 DDIM 50 步: SD/d:129, 135
- torch.Generator("cuda").manual_seed(42)、images[0]、image.save("dog.png"): SD/d:130-132

## 图生图、局部重绘与 LoRA (annotated-code, 10 lines)
- img2img 传入 image=init_image、strength=0.6、guidance_scale=7.5: SD/d:160-165
- strength 0.0 不变，1.0 完全重生成: SD/d:168
- Image.open("dog_mask.png").convert("L").resize((512, 512)) 读取掩码: SD/d:181
- inpaint 传入 mask_image=mask，白色像素重绘: SD/d:183-191
- pipe.load_lora_weights 指定 weight_name: SD/d:196-199
- pipe.fuse_lora(lora_scale=0.8) 固化后无法切换: SD/d:200, 205
- 换用其他适配器前调用 pipe.unfuse_lora(): SD/d:205
- 按请求调用 pipe.set_adapters([...], adapter_weights=[...]): CL/d:147

## 代码中的任务 (task-table, 8)
- pip install diffusers transformers accelerate: SD/c:44
- StableDiffusionImg2ImgPipeline: SD/d:151
- StableDiffusionInpaintPipeline: SD/d:173, IP/d:40
- FluxFillPipeline: IP/d:40
- EulerAncestralDiscreteScheduler 随机采样器: SD/d:140, 143, SD/d:101
- pipe.image_processor.preprocess(img): IP/d:148
- latents=... 跳过一次 VAE 编码: IP/d:148
- latent_dist.sample() * 0.18215: SD/d:215, SD/c:67

## 掩码感知的反向去噪循环 (flow, 7 steps)
1. 从 N(0, I) 采样初始 x: IP/c:142
2. 未遮罩维度赋值为 sqrt(a_bar) 干净原图加噪声: IP/c:144-147
3. 去噪器预测 eps_hat: IP/c:148-149
4. 计算 DDPM 均值，t > 0 时加噪: IP/c:150-156
5. 从 T - 1 递减到 0 循环: IP/c:143
6. 循环结束将未遮罩维度锁定为干净值: IP/c:157-159
7. 扩图反转掩码，训练目标不变: IP/d:95

## 核心公式与数值 (concepts, 8)
- CFG 公式: SD/d:59
- LoRA W' = W + alpha BA，参数量 2·d·r 替代 d²: CL/d:45, 48, 50
- d=640, r=16 为 20k 替代 410k: CL/d:48
- ControlNet 组合公式: CL/d:37
- 3x512x512 降至 4x64x64 省 48 倍算力: SD/d:21
- 9 个输入通道 4 + 4 + 1: IP/d:32-35
- SDEdit t/T 0.3、0.6、0.9: IP/d:46-48
- 零卷积初始化等价恒等映射无破坏: CL/d:32

## 图像编辑方法横向对比 (comparison, 5 rows)
- 输入：图像/掩码/提示词 IP/d:16, 32-38；SDEdit 图像/噪声级/提示词 IP/d:44；InstructPix2Pix 图像与指令 IP/d:52；RePaint 图像与掩码 IP/d:56
- 训练：9 通道 U-Net IP/d:32；SDEdit 无需训练 IP/d:44；InstructPix2Pix 三元组微调 IP/d:52；RePaint 无条件模型无需训练 IP/d:56
- 保留：掩码外像素 IP/d:16；SDEdit 粗结构 IP/d:47；InstructPix2Pix 结构保真 IP/d:18；RePaint 掩码外像素 IP/d:56
- 旋钮：掩码与 CFG IP/d:16, 101；SDEdit t/T 或 strength IP/d:44, SD/d:168；InstructPix2Pix 图像与文本尺度 IP/d:52；RePaint 重采样步数 IP/d:56
- 用途：去物换天 IP/d:109-110；局部换风格 IP/d:113；改成日落 IP/d:114；无重绘模型替代 IP/d:56

## 条件控制工具横向对比 (comparison, 4 rows)
- 控制目标: CL/d:60-64
- 模型体积: CL/d:60-64
- 实现机制: CL/d:134, 136, 139, 140
- 适用时机: CL/d:60-64

## 默认值 (defaults, 8)
- guidance_scale 7.5: SD/d:62, SD/c:24
- num_inference_steps 25 配合 DPM-Solver++: SD/d:129, 135
- strength 0.6，风格迁移 0.5-0.7: SD/d:163, 168
- 训练时 10% 概率丢弃条件 c: SD/d:56
- VAE 缩放 0.18215，SDXL 0.13025: SD/c:23
- 秩 4-16，重度微调 64-128: CL/d:48
- ControlNet 权重和 1.0 安全默认: CL/d:102
- 掩码膨胀 8-16 像素: IP/d:99

## 故障排查 (troubleshooting, 8)
- alpha 取 2 或 3 过拟合崩坏，保持 ≤ 1.5: CL/d:101
- 两个 ControlNet 均为 1.0 导致过冲: CL/d:102
- SDXL LoRA 用于 SD 1.5 无效: CL/d:103
- fuse_lora 阻碍切换，需 unfuse_lora: SD/d:205
- 朴素注入留接缝，需膨胀掩码或换专用模型: IP/d:99
- 小掩码高 CFG 过饱和，降低 CFG: IP/d:101
- SDEdit 保真度在 0.5 到 0.6 断崖下跌: IP/d:102
- 提示词须描述整张画面: IP/d:103

## 场景选型指南 (tips, 7)
- ControlNet-Openpose + SDXL + 文本: CL/d:113
- ControlNet-Scribble 或 ControlNet-Canny: CL/d:116
- ~30 张精选图 + rank 32 LoRA: CL/d:111
- SD-Inpaint 或 Flux-Fill 小掩码去物: IP/d:109
- SAM 掩码接 SD-Inpaint: IP/d:115
- InstructPix2Pix 或 Flux-Kontext 无需单独掩码: IP/d:114, IP/d:150
- LCM-LoRA 低于 1 秒: SD/d:237

## 常见问题 (qa, 6)
- 零门控第 0 步与底座输出完全相同: CL/d:97
- 热切换对比融合（快 ~3-5% 但锁死 alpha 与底座）: CL/d:147
- strength 1.0 完全重生成: SD/d:168, 253
- 9 通道模型能感知周边上下文: IP/d:38, 91
- 调度器与 U-Net 权重解耦: SD/d:146
- 每个激活的 ControlNet 约增 ~1.5× 单步开销: CL/d:148
