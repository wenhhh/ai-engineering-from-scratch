# انتشار پایدار:架构与微调( انتشار پایدار  معماری و تنظیم دقیق)

> انتشار پایدار در فضای بالقوه VAE در پیش آموزش DDPM، از طریق انتقال توجه دریافت شرایط متن، با استفاده از سریع تعیین کننده

**Type:** Learn + Use
**Languages:** Python
**Prerequisites:** 阶段 4 第 10 课（扩散），阶段 7 第 02 课（自注意力）
**Time:** ~75 分钟

## 学习目标 (هدف های یادگیری)

- تولید پنج بخش از جریان آب:VAE、文本编码器、U-Net、调度器、安全检查器، و نقش واقعی آنها
- توضیح گسترش بالقوه و چرا در فضای بالقوه 4x64x64  به جای 3x512x512  آموزش روی تصویر، قابل کاهش 48 برابر محاسبه بدون از دست دادن کیفیت
- استفاده کنید`diffusers`تولید تصاویر، اجرای تصاویر، اصلاح تصاویر و تولید کنترل شبکه
- در مجموعه داده های کوچک خود تعریف با استفاده از LoRA 微调 Stable Diffusion و در حال بررسی بارگذاری LoRA 适配器

## 问题(مشکل)

直接在 512x512 RGB 图像上训练 DDPM 成本高──每个训练步骤都需要反向传播经过看3x512x512 = 786,432 输入值的U-Net,采样则需要同一个U-Net的50多次前向传播──达到2022年发布的稳定扩散1.5质量水平时,像素空间扩散大约需要256GPU月训练,在消费级GPU上每张图像生成1030秒──

让开权重重文图可用的技巧是**潜在扩散（Latent diffusion）**, توسط Rombach等 در CVPR 2022 منتشر شده است.`(3*512*512)/(4*64*64) = 48x`، همون گپيو بالا از چند دقيقه به دو دقيقه کاهش پيدا ميکنه

تقریبا تمام مدل های تولید تصاویر مدرن مانند SDXL、SD3、FLUX、HunyuanDiT、Wan-Video، مدل های بالقوه گسترش هستند، فقط در خودکوژر٬ دلاوودر]] U-Net یا DiT]] و تغییرات در شرایط متن٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬

## مفهوم

### 流水线 ((خط لوله)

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

- **变分自编码器（Variational Autoencoder，VAE）**:结的自编码器──编码器将图像变为潜在表示,用于图生图与训练;解码器将潜在表示归为图像──
- **文本编码器（Text encoder）**:SD 1.x/2.x با استفاده از CLIP 文本编码器,SDXL با استفاده از CLIP-L + CLIP-G,SD3/FLUX با استفاده از T5-XXL,产生词元嵌入序列──
- **U-Net**در هر سطح رزوشن، از سطح توجه متقابل در داخل آن،
- **调度器（Scheduler）**:采样算法,如DDIM、Euler、DPM-Solver++──选择 sigma,将预测噪声重新混入潜在表示──
- **安全检查器（Safety checker）**:可选的输出图像过器,检测不适合工作场合(NSFW) یا محتوای ناقانون

### 无分类器引导(رشاد بدون طبقه بندی کننده،CFG)

شرایط عمومی برای هر کلمه ای`c`学习 `epsilon_theta(x_t, t, c)`CFG در آموزش شبکی مشابه، با احتمال 10٪ از دست دادن`c`, جایگزین برای فضای داخلی , اجازه دهید یک مدل همزمان پیش بینی شرایط و بدون شرایط صدا:

```math
\epsilon = \epsilon_{\text{uncond}} + w \cdot (\epsilon_{\text{cond}} - \epsilon_{\text{uncond}})
```

`w`. همچين قدرتي`w=0`بدون شرطی`w=1`به شرط معمول`w>1`ضحیه تنوع، اجازه دهید تولید بیشتر تابع به پیشنهادات`w=7.5`

CFG استفاده می کند تا کیفیت تولید را به دست آورد.

### 潜在空间几何(ژومیتری فضایی پنهان)

چهار کانال بالقوه VAE نشان دهنده فقط تصویر فشرده شده نیست، بلکه یک جریان است، که در آن محاسبه می شود.

دو تا پیشنهاد:

1. **图生图（Img2img）**: تصویر کد برای نمایش بالقوه، شامل بخشی از صدا، اجرا برای صدا، دوباره حل شود.
2. **图像修补（Inpainting）**: با تصویر مشابه، اما دستگاه های زبودی فقط بخش پوشیده را تازه می کنند، بخش پوشیده را نگه دارید پس از کد گذاری نشان دهنده بالقوه است.

### U-Net 架构(عمارت U-Net)

SD U-Net #10 课 TinyUNet 的放大版,增加三项内容:

- هر فضايي با وضوحي داره**Transformer 模块**, شامل توجه خود و توجه متقابل به متن دربرگیرنده شده است
- **时间嵌入（Time embedding）**: برای صحیح سند编码 استفاده از چندین سطح احساس机 ((MLP) ✿
- 编码器 و解码器 در میان در برابر رزولوشن**跳跃连接（Skip connections）**

SD 1.5  مجموع参数 حدود 8.6 میلیارد، SDXL حدود 26 میلیارد، FLUX حدود 120 میلیارد.

### LoRA 微调(لورا تنظیم دقیق)

انتشار پایدار  کامل  تنظیم نیاز به 20 GB یا بیشتر به نمایش گذاشته شده است، تازه 8.6 میلیارد参数。低秩适配(Low-Rank Adaptation,LoRA) 结基础模型،将小型低秩分解矩阵注入注意力层。SD LoRA 适配器通常为1050 MB,在单张消费级 GPU 上练1060分钟,推理时作为直接插入的修改加载。

```
原始：    W_q : (d_in, d_out)   冻结
LoRA:     W_q + alpha * (A @ B)   其中 A : (d_in, r), B : (r, d_out)

r 通常为 4–32。
```

تقریباً تمام جوامع از طریق LoRA تقسیم شده اند،CivitAI با چهره های آغوشگرایی میلیون ها نفر را اداره می کند.

### 常见调度器(تاریخ سازان شما خواهید دید)

- **DDIM**:确定性, حدود 50 قدم,简单――
- **Euler 祖先采样（Euler ancestral）**:随机,3050 步,样本略具更多变化──
- **DPM-Solver++ 2M Karras**:确定性,2030 步,生产默认选择──
- **LCM / TCD / Turbo**: مدل سازگاری با تغییرات، قربانی بخشی از کیفیت در عوض 14 步采样

در`diffusers`در حال حاضر، یک دستگاه تنظیم کننده می تواند یک خط را تغییر دهد.

```figure
cv3-latent-compression
```

## 动手实现(بنیادش کنید)

本课端到端使用`diffusers`در عوض از صفر بازسازی انتشار پایدار٬ نیاز به بازسازی VAE٬ متن کدر٬ U-Net و تنظیم کننده هر یک از آنها دارای کلاس های تخصصی است، در اینجا هدف این است که مهارت با استفاده از تولید API٬

### 第 1 步:文生图( مرحله 1: متن به تصویر)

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

`float16`به طور واضح، کاهش می یابد، هیچ ضرر قابل مشاهده وجود ندارد.`num_inference_steps=25`, مطابقت با DDIM `num_inference_steps=50`

### 第2 步:更换调度器( مرحله 2: تغییر برنامه ریزی کننده)

```python
from diffusers import DPMSolverMultistepScheduler, EulerAncestralDiscreteScheduler

pipe.scheduler = DPMSolverMultistepScheduler.from_config(pipe.scheduler.config)
pipe.scheduler = EulerAncestralDiscreteScheduler.from_config(pipe.scheduler.config)
```

调度器 حالت با U-Net 权重解، می توان با DDPM 训练,再用任意调度器采样

### 第3 步:图生图( مرحله 3: تصویر به تصویر)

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

`strength`نشان دادن برای رفتن به صدا در حال حاضر شامل شد مقدار صدا،0.0 不变،1.0 完全重新生成──风格迁移标准范围为0.50.7──

### 第4 步:图像修补( مرحله 4: نقاشي)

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

掩码白色像素是需要重新生成的区域,黑色像素保留.

### 第 5 步:加载 LoRA( مرحله 5: بارگیری LoRA)

```python
pipe.load_lora_weights(
    "artificialguybr/studioghibli-redmond-1-5v-studio-ghibli-lora-for-liberteredmond-sd-1-5",
    weight_name="StudioGhibliRedmond-15V-LiberteRedmond-StdGBRedmAF-StudioGhibli.safetensors",
)
pipe.fuse_lora(lora_scale=0.8)

image = pipe(prompt="a village square, StdGBRedmAF, Studio Ghibli").images[0]
```

模型卡中的触发短语(`StdGBRedmAF, Studio Ghibli`) برای استفاده از این سبک`lora_scale`控制强度:0.0 表示无效,1.0 表示完整效果──`fuse_lora`می توان به سرعت بالا رفت و اضافه کردن وزن به دستگاه های مناسب، اما بعد نمی توان به طور مستقیم تغییر دستگاه های مناسب.`pipe.unfuse_lora()`

### 第 6 步:LoRA 训练概要( مرحله 6: آموزش LoRA، طرح)

واقعاً LoRA  آموزش در واقع`peft`یا`diffusers.training`، به طور خلاصه به این ترتیب:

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

只有 LoRA 矩阵接收梯度,基础 U-Net、VAE 和文本编码器结──批次为 1 并启用梯度检查点(Gradient checkpointing) 时,8GB 显存即可容纳──

## 实际应用(استفاده کنید)

生产中实际需要作出的选择:

- **模型家族**:SD 1.5 适合开源社区微调,SDXL 适合更高保真度,SD3 / FLUX 适合最佳水平及严格许可要求──
- **调度器**:2030 步用 DPM-Solver++ 2M Karras, تاخیر نیاز کمتر از 1 ثانیه با LCM-LoRA
- **精度**۴:۰۸۰/۴۰۹۰ استفاده کرد`float16`,A100 及更新硬件用 `bfloat16`, ظاهر شدن زمان`bitsandbytes`استفاده کنید`int8`
- **条件控制**: متن خالص قابل استفاده، کنترل قوی تر در زیربنایی جریان آب افزایش ControlNet، استفاده از Canny 边缘、深度 یا姿态

 ابزار اجتماعی تولید دسته بندی`AUTO1111`-`ComfyUI`؛ تولید API استفاده`diffusers`加 `accelerate`, یا همراهی با TensorRT 编译的 `optimum-nvidia`

## 交付成果(باده اش)

本课产 出:

- `outputs/prompt-sd-pipeline-planner.md`در این بخش، در بخش اول، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در بخش دوم، در مورد، در مورد، در مورد، در مورد، در مورد، در مورد، در مورد، در مورد، در مورد، در مورد، در مورد، در مورد، در مورد، در مورد، در مورد، در مورد، در مورد، در مورد، در مورد، در مورد، در مورد، در مورد، در مورد، در مورد، در مورد، در مورد، در مورد، در مورد، در مورد، در مورد، در مورد، در مورد، در مورد، در مورد، در مورد، در مورد، در مورد، در مورد، در مورد، در مورد، در مورد، در مورد، در مورد، در مورد، در مورد، در مورد،
- `outputs/skill-lora-training-setup.md`: برای خود تعریف مجموعه داده ها تهیه کامل LoRA  آموزش ترتیب، شامل تصویر توصیف 秩、批次大小和学习率 مهارتها

## تمرینات

1. **（简单）**استفاده کن`[1, 3, 5, 7.5, 10, 15]`در وسط`guidance_scale`生成同一提示词,描述图像变化―― از چه جهت شروع به ظهور تصویر ساختگی می شود؟
2. **（中等）**取任意真实照片,在 `StableDiffusionImg2ImgPipeline`中将 `strength`分别设为`[0.2, 0.4, 0.6, 0.8, 1.0]`◊ کدام قدرت می تواند در زمان تغییر سبک ساختار را حفظ کند؟ چرا 1.0 واردات را کاملا نادیده می گیرد؟
3. **（困难）**با استفاده از 1020张 تصویر آموزش LoRA از یک موضوع، به عنوان مثال 物、标志 یا نقش، و تولید حاوی صحنه های جدید از موضوع است.

## 关键术语(شهرهای کلیدی)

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

## 延伸阅读( ادامه مطلب)

- [使用潜在扩散合成高分辨率图像（Rombach 等，2022）](https://arxiv.org/abs/2112.10752): انتشار پایدار 论文,包含支设计的各种消融实验
- [无分类器扩散引导（Ho 与 Salimans，2022）](https://arxiv.org/abs/2207.12598):CFG 论文
- [LoRA：大语言模型低秩适配（Hu 等，2021）](https://arxiv.org/abs/2106.09685)LoRA در ابتدا برای پردازش زبان طبیعی استفاده می شد، تقریباً بدون نیاز به تغییر به SD منتقل شد
- [diffusers 文档](https://huggingface.co/docs/diffusers): انواع SD / SDXL / SD3 / FLUX 流水线的参考
