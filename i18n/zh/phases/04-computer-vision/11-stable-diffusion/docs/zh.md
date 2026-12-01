# 稳定扩散:架构与微调(稳定扩散 建筑和细节调整)

> 通过交叉注意力接收文本条件,使用快速确定性常微分方程求解器采样,并由无分类器引导控制.

**Type:** Learn + Use
**Languages:** Python
**Prerequisites:** 阶段 4 第 10 课（扩散），阶段 7 第 02 课（自注意力）
**Time:** ~75 分钟

## 学习目标 (学习目标)

- 理稳定传播流水线的五部件:VAE、文本编码器、U-Net、调度器、安全检查器,以及各自的实际作用
- 解释潜在扩张以及为什么在 4x64x64 潜在空间而不是 3x512x512 图像上训练,可减少48倍计算而不损失质量
- 使用 `diffusers`制作图像,执行图像生图,图像修复和控制网引导生成
- 在小型自定义数据集中使用LoRA 微调稳定分散,并推理时加载LoRA 适配器

## 问题问题问题

直接在512x512 RGB 图像上训练 DDPM 成本高. 每个训练步骤都需要反向传播经过看到3x512x512 = 786,432 个输入值的U-Net,采样则需要同一个U-Net的50多次前向传播.

让开放权重写图可用的技巧是**潜在扩散（Latent diffusion）**据Rombach等发表在CVPR 2022的文章中. 首先训练 VAE,将将3x512x512 图像映射为4x64x64 潜在张量并恢复,再在潜在空间扩散――计算量减少.`(3*512*512)/(4*64*64) = 48x`像 GPU 上样本,从几秒降到两秒.

几乎所有现代图像生成模型,如SDXL、SD3、FLUX、HunyuanDiT、Wan-Video,都是潜在的扩散模型,只在自编码器、去噪音器 (U-Net或 DiT) 和文本条件上变化.

## 概念:概念

### 流水线 (管道)

```mermaid
flowchart LR
    TXT["文本提示词"] --> TE["文本编码器<br/>（CLIP-L 或 T5）"]
    TE --> CT["文本<br/>嵌入"]

    NOISE["噪声<br/>4x64x64"] --> UNET["UNet<br/>（通过交叉注意力<br/>关注文本的<br/>去噪器）"]
    CT --> UNET

    UNET --> SCHED["调度器<br/>（DPM-Solver++、<br/>Euler）"]
    SCHED --> LATENT["干净潜在表示<br/>4x64x64"]
    LATENT --> VAE["VAE 解码器"]
    VAE --> IMG["512x512<br/>RGB 图像"]

    style TE fill:#dbeafe,stroke:#2563eb
    style UNET fill:#fef3c7,stroke:#d97706
    style SCHED fill:#fecaca,stroke:#dc2626
    style IMG fill:#dcfce7,stroke:#16a34a
```

- **变分自编码器（Variational Autoencoder，VAE）**编码器将图像转化为潜在表示,用于图生图与训练;解码器将潜在表示回原为图像.
- **文本编码器（Text encoder）** SD 1.x/2.x 用 CLIP 文本编码器,SDXL 用 CLIP-L + CLIP-G,SD3/FLUX 用 T5-XXL,产生词元嵌入序列──
- **U-Net**对于每个分辨率层面,都有潜在的表示关命令本嵌入的交叉注意力层.
- **调度器（Scheduler）**采样算法,如DDIM、Euler、DPM-Solver++──选择 sigma,将预测噪音重新混入潜在表示──
- **安全检查器（Safety checker）**检测不适合工作场合 (NSFW) 或违法内容.

### 无分类器引导(无分类器指导,CFG)

常文文条件为每一个提示词`c`学习 `epsilon_theta(x_t, t, c)`◊CFG 在训练相同网络时, 10% 概率丢弃`c`换为空嵌入,使一个模型同时预测条件与无条件噪音.

```math
\epsilon = \epsilon_{\text{uncond}} + w \cdot (\epsilon_{\text{cond}} - \epsilon_{\text{uncond}})
```

`w`是引导强度,`w=0`无条件,`w=1`为了正常条件,`w>1`牺牲多样性,让输出更服从提示词.`w=7.5`,我知道.

没有它,提示词对输出的影响弱;有它,提示词主导输出.

### 潜在空间几何(隐藏空间几何)

的四通道潜在表示不仅是压缩图像,而是一个流形,其算术运算大致对应语义编辑,提示词工程和插值都发生在此;扩散U-Net也将全部建建预算用于这个空间.

两个推论:

1. **图生图（Img2img）**图像编码为潜在表示,加入部分噪音,运行去噪音器,再解码――编码近似可逆,因此保留图像结构,内容则按提示词变化――
2. **图像修补（Inpainting）**图片与图片相同,但除噪音器只更新掩码区域,未遮盖区域保持编码后的潜在表示.

### 网络架构 (U-Net架构)

简单的内容:

- 每个空间都有分辨率.**Transformer 模块**包含自我注意力和面向文本嵌入的交叉注意力.
- **时间嵌入（Time embedding）**对于正弦编码使用多层感知机
- 编码器和解码器之间的应对分辨率**跳跃连接（Skip connections）**,我知道.

总参数约为86亿,SDXL约为26亿,FLUX约为120亿.

### 微调 (微调)

稳定扩散 完整微调需要 20 GB 以上显存,更新 8.6 亿参数。低排适配(低排适配,LoRA) 结结基础模型,将小型低排分解矩阵注入注意力层。SD LoRA 适配器通常为 10 50 MB,在单张消费级 GPU 上练 10 60 分钟,推理时作为可直接插入的修改加载。

```
原始：    W_q : (d_in, d_out)   冻结
LoRA:     W_q + alpha * (A @ B)   其中 A : (d_in, r), B : (r, d_out)

r 通常为 4–32。
```

几乎所有社区都通过了LORA 分发,CivitAI与拥抱面孔管理着数百万人.

### 常见调度器(时间表你会看到)

- **DDIM**确定性,大约50步,简单.
- **Euler 祖先采样（Euler ancestral）**随机,3050步,样本略有更多变化.
- **DPM-Solver++ 2M Karras**确定性,2030 步,生产默认选择.
- **LCM / TCD / Turbo**化模型与蒸变体,牺牲部分质量换取14步采样

在`diffusers`调度器只需要一行,有时不需要重训才能解决样本问题.

```figure
cv3-latent-compression
```

## 动手实现(建立它)

本课端到端使用`diffusers`需要重建的VAE、文本编码器、U-Net 和调度器,每个都有专业课程,这里目标是熟练使用生产API──

### 第1步:文生图(第一步:文字到图像)

```python
import torch
from diffusers import StableDiffusionPipeline

pipe = StableDiffusionPipeline.from_pretrained(
    "runwayml/stable-diffusion-v1-5",
    torch_dtype=torch.float16,
).to("cuda")

image = pipe(
    prompt="a dog riding a skateboard in tokyo, studio ghibli style",
    guidance_scale=7.5,
    num_inference_steps=25,
    generator=torch.Generator("cuda").manual_seed(42),
).images[0]
image.save("dog.png")
```

`float16`没有可见质量损失.`num_inference_steps=25`配合了DDIM的`num_inference_steps=50`,我知道.

### 第2步:更换调度器(步骤2:更换时间表)

```python
from diffusers import DPMSolverMultistepScheduler, EulerAncestralDiscreteScheduler

pipe.scheduler = DPMSolverMultistepScheduler.from_config(pipe.scheduler.config)
pipe.scheduler = EulerAncestralDiscreteScheduler.from_config(pipe.scheduler.config)
```

调度器状态与U-Net权重解,可以使用DDPM训练,再使用任意调度器采样──

### 第3步:图生图(步骤3:图像到图像)

```python
from diffusers import StableDiffusionImg2ImgPipeline
from PIL import Image

img2img = StableDiffusionImg2ImgPipeline.from_pretrained(
    "runwayml/stable-diffusion-v1-5",
    torch_dtype=torch.float16,
).to("cuda")

init_image = Image.open("dog.png").convert("RGB").resize((512, 512))
out = img2img(
    prompt="a dog riding a skateboard, oil painting",
    image=init_image,
    strength=0.6,
    guidance_scale=7.5,
).images[0]
```

`strength`表示去噪音前加入多少噪音,0.0 不变,1.0 完全重新生成──风格迁移标准范围为0.50.7──

### 第4步:图像修补(步骤4:涂料)

```python
from diffusers import StableDiffusionInpaintPipeline

inpaint = StableDiffusionInpaintPipeline.from_pretrained(
    "runwayml/stable-diffusion-inpainting",
    torch_dtype=torch.float16,
).to("cuda")

image = Image.open("dog.png").convert("RGB").resize((512, 512))
mask = Image.open("dog_mask.png").convert("L").resize((512, 512))

out = inpaint(
    prompt="a cat",
    image=image,
    mask_image=mask,
    guidance_scale=7.5,
).images[0]
```

掩盖白色图像是需要重新生成的区域,黑色图像保留.

### 第5步:加载LORA(第5步:加载LORA)

```python
pipe.load_lora_weights(
    "artificialguybr/studioghibli-redmond-1-5v-studio-ghibli-lora-for-liberteredmond-sd-1-5",
    weight_name="StudioGhibliRedmond-15V-LiberteRedmond-StdGBRedmAF-StudioGhibli.safetensors",
)
pipe.fuse_lora(lora_scale=0.8)

image = pipe(prompt="a village square, StdGBRedmAF, Studio Ghibli").images[0]
```

模型卡中的触发短语(`StdGBRedmAF, Studio Ghibli`) 用于启动这种风格.`lora_scale`控制强度:0.0 表示无效,1.0 表示完整效果──`fuse_lora`接下来可以直接切换适配器.`pipe.unfuse_lora()`,我知道.

### 第6步:LoRA 训练概要

真实洛拉 训练位于`peft`或`diffusers.training`概述如下:

```python
# Pseudocode
for step, batch in enumerate(dataloader):
    images, prompts = batch
    latents = vae.encode(images).latent_dist.sample() * 0.18215

    t = torch.randint(0, num_train_timesteps, (batch_size,))
    noise = torch.randn_like(latents)
    noisy_latents = scheduler.add_noise(latents, noise, t)

    text_emb = text_encoder(tokenizer(prompts))

    pred_noise = unet(noisy_latents, t, text_emb)  # LoRA weights injected here

    loss = F.mse_loss(pred_noise, noise)
    loss.backward()
    optimizer.step()
```

只有LoRA 矩阵接收梯度,基础U-Net、VAE 和文本编码器结──批次为 1 并启用梯度检查点(梯度检查点) 时,8GB 显存即可容纳──

## 实际应用 (使用它)

生产中实际需要做出选择:

- **模型家族**适合开源社区微调,SDXL 适合更高保真度,SD3 / FLUX 适合最佳水平及严格许可要求.
- **调度器**:2030 步用 DPM-Solver++ 2M Karras,延迟要求低于 1 秒用 LCM-LoRA──
- **精度**其他地方`float16`更新硬件使用`bfloat16`通过`bitsandbytes`使用 `int8`,我知道.
- **条件控制**简单的文本可用,更强的控制则在基础流水线上增加控制网,使用可边缘、深度或姿态――

批量生成的社区工具是`AUTO1111`现在,`ComfyUI`生产API 用`diffusers`加  `accelerate`升或升级`optimum-nvidia`,我知道.

## 交付成果(发送它)

本课产出:

- `outputs/prompt-sd-pipeline-planner.md`根据延迟预算、保真目标和许可约束,选择SD 1.5 / SDXL / SD3 / FLUX 及调度器和精度提示词──
- `outputs/skill-lora-training-setup.md`编写完整的LoRA训练配置,包含图像描述,排序,批次大小和学习率的技能.

## 练习(练习)

1. **（简单）**用`[1, 3, 5, 7.5, 10, 15]`中中 `guidance_scale`生成同一个提示词,描述图像变化.
2. **（中等）**取任意真实照片,在`StableDiffusionImg2ImgPipeline`中将 `strength`分别设为`[0.2, 0.4, 0.6, 0.8, 1.0]`什么强度可以在改变风格时保留构图?为什么1.0完全忽略输入?
3. **（困难）**报告在不过合适输入图像的前提下,主体身份保留最佳的LoRA 序列和训练步数.

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 潜在扩散（Latent diffusion） | “在潜在表示中扩散” | 在 VAE 潜在空间 4x64x64 而非像素空间 3x512x512 运行完整 DDPM，节省 48 倍计算 |
| VAE 缩放因子（VAE scale factor） | “0.18215” | 将 VAE 原始潜在表示缩放到近似单位方差的常数，每条 SD 流水线都硬编码它 |
| 无分类器引导（Classifier-free guidance） | “CFG” | 混合条件与无条件噪声预测，是影响最大的单项推理调节参数 |
| 调度器（Scheduler） | “采样器” | 将噪声与模型预测变为去噪潜在轨迹的算法 |
| 低秩适配（LoRA） | “低秩适配器” | 在不改基础权重的前提下微调注意力层的小型低秩分解矩阵 |
| 交叉注意力（Cross-attention） | “文本图像注意力” | 从潜在词元到文本词元的注意力，在 U-Net 每层级注入提示词信息 |
| ControlNet | “结构条件” | 单独训练的适配器，通过额外输入如 Canny、深度、姿态、分割引导 SD |
| DPM-Solver++ | “默认调度器” | 二阶确定性常微分方程求解器，2026 年低步数 20–30 步下质量最佳 |

## 延伸阅读(进一步阅读)

- [使用潜在扩散合成高分辨率图像（Rombach 等，2022）](https://arxiv.org/abs/2112.10752)稳定传播论文,包含了设计的各种消融实验
- [无分类器扩散引导（Ho 与 Salimans，2022）](https://arxiv.org/abs/2207.12598)论文:CFG
- [LoRA：大语言模型低秩适配（Hu 等，2021）](https://arxiv.org/abs/2106.09685)洛拉最初用于自然语言处理,几乎没有修改就迁移到SD
- [diffusers 文档](https://huggingface.co/docs/diffusers)其他: SD / SDXL / SD3 / FLUX 流水线的参考
