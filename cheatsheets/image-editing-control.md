---
id: image-editing-control
title: ControlNet、局部重绘与图像编辑
code: CI
subtitle: Diffusers 文生图、图生图、局部重绘、LoRA 与 ControlNet 调用速查，含关键参数、默认值与排障。
hue: 265
sources: phases/08-generative-ai/08-controlnet-lora-conditioning, phases/08-generative-ai/09-inpainting-outpainting-editing, phases/04-computer-vision/11-stable-diffusion
source_hash: 68e415206fb2c078
---

## 注入 U-Net 的控制信号
type: architecture
from: phases/08-generative-ai/08-controlnet-lora-conditioning/docs/en.md, phases/04-computer-vision/11-stable-diffusion/docs/en.md

```arch
node | cond | 1,1 | 条件图像 | 深度、姿态、边缘 | client
node | cn | 2,1 | ControlNet | 克隆并训练编码器 | model
node | zc | 3,1 | 零卷积 | 1×1，初始权重为零 | process
node | txt | 1,2 | 提示词 | | client
node | te | 2,2 | 文本编码器 | CLIP-L 或 T5 | model
node | unet | 3,2 | 冻结 SD U-Net | 对文本做交叉注意力 | gpu
node | ref | 1,3 | 参考图像 | | client
node | ip | 2,3 | IP-Adapter | CLIP 图像 Token | model
node | lora | 3,3 | LoRA | 注意力层 W + BA | store
edge | cond | cn |
edge | cn | zc | 控制特征
edge | zc | unet | 加到解码器
edge | txt | te |
edge | te | unet | 文本 Token
edge | ref | ip |
edge | ip | unet | 图像 Token
edge | lora | unet | 低秩增量
```

## 文生图调用
type: annotated-code
lang: python
from: phases/04-computer-vision/11-stable-diffusion/docs/en.md, phases/04-computer-vision/11-stable-diffusion/code/main.py

```python
pipe = StableDiffusionPipeline.from_pretrained(
    "runwayml/stable-diffusion-v1-5",
    torch_dtype=torch.float16,            # 显存减半
).to("cuda")
pipe.scheduler = DPMSolverMultistepScheduler.from_config(pipe.scheduler.config)
image = pipe(
    prompt="<prompt>",
    guidance_scale=7.5,                   # CFG 系数 w，SD 默认值
    num_inference_steps=25,               # 效果相当于 50 步 DDIM
    generator=torch.Generator("cuda").manual_seed(42),
).images[0]
image.save("dog.png")
```

## 图生图、局部重绘与 LoRA
type: annotated-code
lang: python
from: phases/04-computer-vision/11-stable-diffusion/docs/en.md, phases/08-generative-ai/08-controlnet-lora-conditioning/docs/en.md

```python
out = img2img(prompt="<prompt>", image=init_image,
              strength=0.6, guidance_scale=7.5).images[0]     # 0.0 原图不变，1.0 全重绘
mask = Image.open("dog_mask.png").convert("L").resize((512, 512))
out = inpaint(prompt="<prompt>", image=image,
              mask_image=mask, guidance_scale=7.5).images[0]  # 白色像素区域重生成
pipe.load_lora_weights("<repo>", weight_name="<file>")
pipe.fuse_lora(lora_scale=0.8)                                # 融合进权重，无法热切换
pipe.unfuse_lora()                                            # 挂载其他适配器前先解融
pipe.set_adapters([...], adapter_weights=[...])               # 按请求动态混合多 LoRA
```

## 代码中的任务
type: task-table
from: phases/04-computer-vision/11-stable-diffusion/docs/en.md, phases/04-computer-vision/11-stable-diffusion/code/main.py, phases/08-generative-ai/09-inpainting-outpainting-editing/docs/en.md

| 任务 | 代码 |
|---|---|
| 安装基础依赖库 | `pip install diffusers transformers accelerate` |
| 图像到图像转换 | `StableDiffusionImg2ImgPipeline` |
| 使用 SD 局部重绘 | `StableDiffusionInpaintPipeline` |
| 使用 Flux 局部重绘 | `FluxFillPipeline` |
| 随机采样器 | `EulerAncestralDiscreteScheduler` |
| 编码为潜变量输入预处理 | `pipe.image_processor.preprocess(img)` |
| 复用已有潜变量 | 传入 `latents=...` 跳过一次 VAE 编码 |
| 缩放 VAE 潜变量 | `latent_dist.sample() * 0.18215` |

## 掩码感知的反向去噪循环
type: flow
from: phases/08-generative-ai/09-inpainting-outpainting-editing/code/main.py, phases/08-generative-ai/09-inpainting-outpainting-editing/docs/en.md

1. **初始化**: 为所有维度从 N(0, I) 采样初始噪声 `x`。
2. **重注入**: 将干净原图加噪到第 t 步，覆写到所有未被掩码遮住的维度。
3. **预测**: 去噪器预测第 t 步 `x` 的噪声 `eps_hat`。
4. **反向步**: 计算 DDPM 均值，当 t > 0 时加入随机噪声。
5. **循环**: 从 t = T - 1 递减执行到 0。
6. **锁定边缘**: 在循环结束时把干净原图值拷贝回未遮罩维度。
7. **扩图（Outpaint）**: 反转掩码即可，训练目标完全不变。

## 核心公式与数值
type: concepts
from: phases/04-computer-vision/11-stable-diffusion/docs/en.md, phases/08-generative-ai/08-controlnet-lora-conditioning/docs/en.md, phases/08-generative-ai/09-inpainting-outpainting-editing/docs/en.md

- **CFG**: $\epsilon = \epsilon_{\text{uncond}} + w \cdot (\epsilon_{\text{cond}} - \epsilon_{\text{uncond}})$
- **LoRA**: $W' = W + \alpha \cdot B A$（$r \ll d$），新增参数从 $d^2$ 降至 $2 \cdot d \cdot r$。
- **LoRA 体积**: $d=640, r=16$ 时仅需 2 万参数，而非 41 万。
- **ControlNet 叠加**: `features += weight_a * control_a(depth) + weight_b * control_b(pose)`。
- **潜空间加速**: 从 3x512x512 压缩到 4x64x64，计算量降低 48 倍。
- **重绘 U-Net**: 9 个输入通道，即 4 通道噪声潜变量 + 4 通道编码原图 + 1 通道掩码。
- **SDEdit t/T**: 0.3 几乎保留原图，0.6 保留粗略结构，0.9 接近纯噪声重绘。
- **零卷积**: ControlNet 初始等价于恒等映射，训练前不会破坏底座输出。

## 图像编辑方法横向对比
type: comparison
from: phases/08-generative-ai/09-inpainting-outpainting-editing/docs/en.md, phases/04-computer-vision/11-stable-diffusion/docs/en.md
span: 2

| 维度 | 专用重绘模型 | SDEdit 或 img2img | InstructPix2Pix | RePaint |
|---|---|---|---|---|
| 输入内容 | 图像、掩码、提示词 | 图像、噪声强度、提示词 | 图像与自然语言指令 | 图像与掩码 |
| 训练需求 | 9 通道 U-Net | 无需额外训练 | 在三元组数据上微调 | 无需微调，用无条件模型 |
| 保留内容 | 掩码外部全部像素 | 原图粗略结构 | 输入图整体结构 | 掩码外部全部像素 |
| 核心旋钮 | 掩码与 CFG | `t/T` 或 `strength` | 图像尺度与文本尺度 | 重采样步数 |
| 适用场景 | 移除物体、替换天空 | 局部区域换风格 | 「改成日落风格」 | 手头没有专用重绘模型 |

## 条件控制工具横向对比
type: comparison
from: phases/08-generative-ai/08-controlnet-lora-conditioning/docs/en.md
span: 2

| 维度 | ControlNet | LoRA | IP-Adapter | DreamBooth |
|---|---|---|---|---|
| 控制目标 | 空间布局结构 | 画风、主体或概念 | 参考图整体观感 | 单一特定主体 |
| 模型体积 | 70-360MB | 20-200MB | 20MB | 2-5GB |
| 实现机制 | 克隆编码器加零卷积旁路 | 注意力权重低秩增量 | 交叉注意力注入 CLIP 图特征 | 全参数微调 |
| 适用时机 | 要求精确构图或姿态 | 个性化风格或概念 | 文字难以描述视觉外观 | 强身份一致性且算力充足 |

## 默认值
type: defaults
from: phases/04-computer-vision/11-stable-diffusion/docs/en.md, phases/04-computer-vision/11-stable-diffusion/code/main.py, phases/08-generative-ai/08-controlnet-lora-conditioning/docs/en.md, phases/08-generative-ai/09-inpainting-outpainting-editing/docs/en.md

| 设置 | 默认值 | 说明 |
|---|---|---|
| `guidance_scale` | 7.5 | SD 默认 CFG 引导系数 |
| `num_inference_steps` | 25 | 配合 DPM-Solver++ 采样器 |
| img2img `strength` | 0.6 | 风格迁移常用 0.5-0.7 |
| CFG 训练丢弃提示词比例 | 10% | 构造无条件训练分支 |
| VAE 缩放因子 | 0.18215 | SDXL 使用 0.13025 |
| LoRA 秩 `r` | 4 至 16 | 重度微调可用 64-128 |
| ControlNet 权重之和 | 1.0 | 安全默认配置 |
| 掩码膨胀像素数 | 8 至 16 | 用于消除拼接接缝痕迹 |

## 故障排查
type: troubleshooting
from: phases/08-generative-ai/08-controlnet-lora-conditioning/docs/en.md, phases/08-generative-ai/09-inpainting-outpainting-editing/docs/en.md, phases/04-computer-vision/11-stable-diffusion/docs/en.md

| 症状 | 原因 | 解决方法 |
|---|---|---|
| 画面过拟合或崩坏 | LoRA α 设到了 2 或 3 | 将 α 控制在 1.5 及以下 |
| 姿态与深度叠加过冲失真 | 两个 ControlNet 权重都设为 1.0 | 调整权重使总和等于 1.0 |
| 挂载 LoRA 后毫无变化 | 将 SDXL LoRA 用在了 SD 1.5 | 严格匹配底座模型版本 |
| 无法再加载新的 LoRA | 之前调用了 `fuse_lora` 固化权重 | 先调用 `pipe.unfuse_lora()` |
| 掩码边缘出现明显接缝 | 使用了朴素噪声重注入 | 膨胀掩码或换用 9 通道重绘模型 |
| 重绘小块区域色彩过饱和 | 小掩码上使用了过高的 CFG | 针对小区域编辑调低 CFG |
| 主体丢失原有身份特征 | SDEdit `t/T` 跨过 0.5 到 0.6 | 分档扫描参数并保留检查点 |
| 重绘内容完全脱离原图场景 | 提示词只写了新增物体 | 提示词中描述整张画面的语境 |

## 场景选型指南
type: tips
from: phases/08-generative-ai/08-controlnet-lora-conditioning/docs/en.md, phases/08-generative-ai/09-inpainting-outpainting-editing/docs/en.md, phases/04-computer-vision/11-stable-diffusion/docs/en.md

- **ControlNet-Openpose + SDXL + 文本**: 按指定姿态配合提示词出图。
- **ControlNet-Scribble 或 ControlNet-Canny**: 精确锁定线稿与构图布局。
- **约 30 张精选图 + rank 32 LoRA**: 快速定制品牌专属画风。
- **SD-Inpaint 或 Flux-Fill**: 小掩码区域去除物体。
- **SAM 分割掩码 + SD-Inpaint**: 精准替换图像背景。
- **InstructPix2Pix 或 Flux-Kontext**: 无需掩码的自然语言指令编辑。
- **LCM-LoRA**: 追求 1 秒以内的低延迟出图。

## 常见问题
type: qa
from: phases/08-generative-ai/08-controlnet-lora-conditioning/docs/en.md, phases/08-generative-ai/09-inpainting-outpainting-editing/docs/en.md, phases/04-computer-vision/11-stable-diffusion/docs/en.md

- **为什么 ControlNet 门控要零初始化？** 这样第 0 步时输出与原底座完全一致，不会破坏预训练知识。
- **应该融合 LoRA 还是热切换？** 推荐热切换；融合仅快 3-5%，但会锁死 α 与底座模型。
- **为什么 strength 设为 1.0 会忽略原图？** 因为它加入了 100% 满噪声，等价于从零重新生成。
- **为什么用 9 通道重绘模型而不用重注入？** 9 通道模型能直接感知掩码周围的上下文语境。
- **训练好后可以更换采样器吗？** 可以，调度器状态与 U-Net 模型权重完全解耦。
- **多挂一个 ControlNet 有多大额外开销？** 每多启用一个 ControlNet，单步推理约增加 1.5× 计算开销。
