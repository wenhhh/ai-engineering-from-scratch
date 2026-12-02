# 扩散 ترانسفارمر 与整流流(ترانسفارمرهای انتشار و جریان اصلاح شده)

> U-Net نه گسترش یافته است. به عنوان یک ترانسفورم تبدیل می شود. به عنوان یک جریان مستقیم، به SD3 و FLUX و همچنین مدل های مختلف در سال 2026 تبدیل می شود.

**Type:** Learn + Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 10 课（扩散 DDPM），阶段 4 第 14 课（视觉 Transformer），阶段 7 第 02 课（自注意力）
**Time:** 约 75 分钟

## 学习目标 (هدف های یادگیری)

- 理从U-Net DDPM(第 10 课) تا گسترش ترانسفارمر (Difusion Transformer,DiT)
- توضیح جریان کامل: چرا مسیر مستقیم بین صدا و داده، اجازه دهید مدل فقط به 20 مرحله نیاز داشته باشد نه 1000 مرحله
- 实现 مدل های کوچکی DiT 模块 و چرخه تمرین جریان کامل، دو مورد از آنها بیشتر از 100 行 نیست
- از ساختار ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆- ∆

## 问题(مشکل)

第10 课构建 مدل احتمال انتشار انتشار انتشار صدا برای دستگاه های U-Net (Deneasing Diffusion Probability Model, DDPM) ⋅ این مجموعه از برنامه های U-Net beta 调度 ٬ پیش بینی ضرر صدا را در سال های 2020-2023 هدایت کرد و انتشار پایدار 1.5 ̊2.1 و DALL-E 2 تولید کرد.

تمام پیشرفته ترین مدل های تصویری در سال 2026 از آن فراتر رفته است. انتشار ثابت 3、FLUX、SD4、Z-Image、Qwen-Image、Hunyuan-Image نمی توانند از U-Net استفاده کنند، بلکه از DiT、SD3 و FLUX نیز با استفاده از کل جریان استفاده می کنند.

این تغییر مهم است، زیرا باعث می شود تولید تصاویر گسترش یابد قابل کنترل شود٬ دقیقاً به دنبال پیشنهادات، SD3/SD4  حل شده است، و به سرعت تولید نیاز دارد٬ درک DiT 加整流,就是 درک 2026 سال تولید شده تصویر فناوری──

## مفهوم

### از U-Net به Transformer ((از U-Net به Transformer)

```mermaid
flowchart LR
    subgraph UNET["DDPM U-Net (2020)"]
        U1["卷积编码器"] --> U2["卷积瓶颈"] --> U3["卷积解码器"]
    end
    subgraph DIT["DiT (2023)"]
        D1["图像块嵌入"] --> D2["Transformer 模块"] --> D3["还原图像块"]
    end
    subgraph MMDIT["MMDiT (SD3, 2024)"]
        M1["文本流"] --> M3["联合注意力<br/>（各模态独立权重）"]
        M2["图像流"] --> M3
    end
    subgraph FLUX["FLUX (2024)"]
        F1["双流模块<br/>（文本与图像分开）"] --> F2["单流模块<br/>（拼接并共享权重）"]
    end

    style UNET fill:#e5e7eb,stroke:#6b7280
    style DIT fill:#dbeafe,stroke:#2563eb
    style MMDIT fill:#fef3c7,stroke:#d97706
    style FLUX fill:#dcfce7,stroke:#16a34a
```

- **DiT**(Peebles 与 Xie,2023): با استفاده از در潜变量图像块上运行的类 ViT Transformer 替换 U-Net,通过自适应层归归一化(Adaptive Layer Normalization,AdaLN)
- **多模态扩散 Transformer（MMDiT）**(SD3,Esser 等,2024): متن و تصاویر کلمات هر یک از آنها دارای جریان مستقل، اشتراک گذاری تمرکز مشترک
- **FLUX**(بلاک فورتس لابراتوارها,2024): پیش از این N 个模块采用 دو جریان مشابه SD3، بعد از این模块拼接并共享权重،形成单流,以提高高层效率――
- **Z-Image**(2025): 6B 参数 高效单流 DiT, چالش 不惜代价扩大规模 的思路──

### 一段话理解整流流(در یک پاراگراف جریان اصلاح شده)

DDPM 将前向过程为带噪音的随机微分方程定义 (SDE)`x_t`渐渐被破坏──学习得到的反向过程是另一个SDE,用1000个小步骤求解──

 جریان کامل بین داده های خالص و صداهای خالص تعریف شده است**直线插值**:

```math
x_t = (1 - t) \, x_0 + t \, \epsilon, \qquad t \in [0, 1]
```

训练网络预测速度 `v_theta(x_t, t) = epsilon - x_0`، یعنی در طول جریان اطلاعات خالص تا مسیر مستقیم صدا`dx_t/dt`)。 در حال حاضر در حال حرکت از سرعت ضد سمت به سمت حرکت داده، از سرعت حرکت از سمت حرکت صدا به سمت حرکت داده٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬

SD3 称其为**整流流匹配（Rectified Flow Matching）**FLUX、Z-Image با اکثر مدل های سال 2026 با همان هدف استفاده می کند٬ به طور معمول به 20-30 مرحله ی قطعیت در نظر گرفته می شود٬ در حالی که سیستم قدیمی DDPM نیاز به 50 مرحله یا بیشتر از DDIM٬蒸、турбо、Schnell٬LCM دارد٬ تغییرات بعدی به 1-4 مرحله کاهش می یابد٬

### AdaLN 条件注入(ادالن کندیشن)

از طریق**自适应层归一化**درج کردن زمان مرحله با طبقه بندی یا شرایط متن: بر اساس شرایط و حجم پیش بینی`scale`با`shift`, در LayerNorm 后应用――比 U-Net 特征级线性调制(Feature-wise Linear Modulation,FiLM)风格调制更简洁,是现代 DiT 的默认方案――

```
cond -> MLP -> (scale, shift, gate)
norm(x) * (1 + scale) + shift，随后乘以 gate 再做残差相加
```

### SD3 با FLUX 的文本编码器(تکست کدرها در SD3 و FLUX)

- **SD3**استفاده از سه کدگر متن: دو CLIP 模型加 T5-XXL──嵌入拼接后作为文本条件送入图像流──
- **FLUX**با استفاده از یک CLIP-L اضافه T5-XXL
- **Qwen-Image / Z-Image**变体使用与其基础大语言模型 (Large Language Model,LLM) برای خودکشی در قالب کدهای زبان

文本编码器是 SD3/FLUX برای پیشنهادات کلمات بسیار بهتر از SD1.5 مهم است.

### 无分类器引导仍然适用 (درستهای بدون طبقه بندی هنوز هم در نظر گرفته می شود)

整流改变采样机,不改变条件机制――无分类器引导(Classifier-Free Guidance,CFG) در زمان آموزش با 10% احتمال از دست دادن متن، پیشنهاد در زمان ترکیبی شرایط و پیش بینی بدون شرایط، در کل جریان همچنان به همان شیوه کار میکند―― اکثر مدل های 2026 در طول سال 3.5-5, پایین تر از SD1.5 7.5, زیرا مدل های کل جریان بطور متضمن به شدت پیروی از دستورالعمل کلمات.

### یک致性、توربو、شنل و LCM ((مطابقت، توربو، شنل، LCM)

چهار اسم به طور مشابه می گویند: می تواند مدل چند مرحله ای کند به مدل چند مرحله ای سریع تبدیل شود.

- **潜在一致性模型（Latent Consistency Model，LCM）**: آموزش دانش آموزان از هر حالت وسط`x_t`یک قدم پیش بینی نهایی`x_0`
- **SDXL Turbo / FLUX schnell**از طریق مدل 1-4 مرحله از آموزش ضد گسترش
- **SD Turbo**:将 OpenAI 风格一致性模型 (نموذج پیوستگی) مناسب به گسترش بالقوه

خدمات تولید مدل جدید در عین حال ارائه می شود  کیفیت کامل چک پوائنٹ با توربو / سریع تغییرات。 شنل یک زبان آلمانی سریع، برای نامگذاری Black Forest Labs عادت، اجرا 1-4 قدم، مناسب برای جریان آب واقعی

### 2026 سال مدل格局 (ماهاب مدل در سال 2026)

| 模型 | 规模 | 架构 | 许可 |
|-------|------|--------------|---------|
| Stable Diffusion 3 Medium | 2B | MMDiT | SAI Community |
| Stable Diffusion 3.5 Large | 8B | MMDiT | SAI Community |
| FLUX.1-dev | 12B | 双流加单流 DiT | 非商业用途 |
| FLUX.1-schnell | 12B | 相同架构，经过蒸馏 | Apache 2.0 |
| FLUX.2 | — | FLUX.1 的迭代版本 | 混合许可 |
| Z-Image | 6B | 可扩展单流 DiT（Scalable Single-Stream，S3-DiT） | 宽松许可 |
| Qwen-Image | 约 20B | DiT 加 Qwen 文本塔 | Apache 2.0 |
| Hunyuan-Image-3.0 | 约 80B | DiT | 研究用途 |
| SD4 Turbo | 3B | DiT 加蒸馏 | SAI Commercial |

FLUX.1-schnell در سال 2026 است.

### چرا این تغییر مهم است ((چرا این تغییر مرحله مهم است))

DDPM و U-Net موثر هستند و DiT و**更好、更快、更易扩展**◊ این شبیه به پردازش زبان طبیعی (NLP) از شبکه های عصبی چرخه ای (RNN) به Transformer:两种架构解决相同的问题 (Transformer:两种架构解决相同问题) تبدیل می شود، اما Transformer 能扩展,如今占据主导──2026 سال هر یک از تصاویر,视频,或三维生成论文都使用了 DiT 形态的去噪器,通常配合整流目标──U-Net DDPM 现主要用于教学,如第十课──

```figure
cv3-rectified-flow
```

## 动手构建(بنیاد آن)

### 第 1 步:带 AdaLN 的 DiT 模块( مرحله 1: یک بلوک DiT با AdaLN)

```python
import torch
import torch.nn as nn


class AdaLNZero(nn.Module):
    """
    Adaptive LayerNorm with a gate. Predicts (scale, shift, gate) from the conditioning.
    Init such that the whole block starts as identity ("zero init").
    """

    def __init__(self, dim, cond_dim):
        super().__init__()
        self.norm = nn.LayerNorm(dim, elementwise_affine=False)
        self.mlp = nn.Linear(cond_dim, dim * 3)
        nn.init.zeros_(self.mlp.weight)
        nn.init.zeros_(self.mlp.bias)

    def forward(self, x, cond):
        scale, shift, gate = self.mlp(cond).chunk(3, dim=-1)
        h = self.norm(x) * (1 + scale.unsqueeze(1)) + shift.unsqueeze(1)
        return h, gate.unsqueeze(1)


class DiTBlock(nn.Module):
    def __init__(self, dim=192, heads=3, mlp_ratio=4, cond_dim=192):
        super().__init__()
        self.adaln1 = AdaLNZero(dim, cond_dim)
        self.attn = nn.MultiheadAttention(dim, heads, batch_first=True)
        self.adaln2 = AdaLNZero(dim, cond_dim)
        self.mlp = nn.Sequential(
            nn.Linear(dim, dim * mlp_ratio),
            nn.GELU(),
            nn.Linear(dim * mlp_ratio, dim),
        )

    def forward(self, x, cond):
        h, gate1 = self.adaln1(x, cond)
        a, _ = self.attn(h, h, h, need_weights=False)
        x = x + gate1 * a
        h, gate2 = self.adaln2(x, cond)
        x = x + gate2 * self.mlp(h)
        return x
```

`AdaLNZero`权重初始化为零,因此初始为恒等映射──训练让模块逐渐偏离恒等映射,显著稳定深层变压器 扩散模型──

### 第2 步:微型 DiT( مرحله 2: یک DiT کوچک)

```python
def timestep_embedding(t, dim):
    import math
    half = dim // 2
    freqs = torch.exp(-math.log(10000) * torch.arange(half, device=t.device) / half)
    args = t[:, None].float() * freqs[None]
    return torch.cat([args.sin(), args.cos()], dim=-1)


class TinyDiT(nn.Module):
    def __init__(self, image_size=16, patch_size=2, in_channels=3, dim=96, depth=4, heads=3):
        super().__init__()
        self.patch_size = patch_size
        self.num_patches = (image_size // patch_size) ** 2
        self.patch = nn.Conv2d(in_channels, dim, kernel_size=patch_size, stride=patch_size)
        self.pos = nn.Parameter(torch.zeros(1, self.num_patches, dim))
        self.time_mlp = nn.Sequential(
            nn.Linear(dim, dim * 2),
            nn.SiLU(),
            nn.Linear(dim * 2, dim),
        )
        self.blocks = nn.ModuleList([DiTBlock(dim, heads, cond_dim=dim) for _ in range(depth)])
        self.norm_out = nn.LayerNorm(dim, elementwise_affine=False)
        self.head = nn.Linear(dim, patch_size * patch_size * in_channels)

    def forward(self, x, t):
        n = x.size(0)
        x = self.patch(x)
        x = x.flatten(2).transpose(1, 2) + self.pos
        t_emb = self.time_mlp(timestep_embedding(t, self.pos.size(-1)))
        for blk in self.blocks:
            x = blk(x, t_emb)
        x = self.norm_out(x)
        x = self.head(x)
        return self._unpatchify(x, n)

    def _unpatchify(self, x, n):
        p = self.patch_size
        h = w = int(self.num_patches ** 0.5)
        x = x.view(n, h, w, p, p, -1).permute(0, 5, 1, 3, 2, 4).reshape(n, -1, h * p, w * p)
        return x
```

### 第3 步:整流流训练( مرحله 3: آموزش جریان اصلاح شده)

```python
import torch.nn.functional as F

def rectified_flow_train_step(model, x0, optimizer, device):
    model.train()
    x0 = x0.to(device)
    n = x0.size(0)
    t = torch.rand(n, device=device)
    epsilon = torch.randn_like(x0)
    x_t = (1 - t[:, None, None, None]) * x0 + t[:, None, None, None] * epsilon

    target_velocity = epsilon - x0
    pred_velocity = model(x_t, t)

    loss = F.mse_loss(pred_velocity, target_velocity)
    optimizer.zero_grad()
    loss.backward()
    optimizer.step()
    return loss.item()
```

◎ 10 课) مقایسه: ساختار یکسان، هدف متفاوت.`epsilon`, و预测**速度** `epsilon - x_0`, در طول خط وارد کردن ارزش از داده به سمت صدا

### 第4 步:欧拉采样器( مرحله 4: نمونه گیری یولر)

整流流是ODE──欧拉法 (Euler's Method) ساده ترین; برای آموزش خوب مدل整流, در 20 مرحله یا بیشتر تقریبا به عنوان یک راه حل بالا درست است.

```python
@torch.no_grad()
def rectified_flow_sample(model, shape, steps=20, device="cpu"):
    model.eval()
    x = torch.randn(shape, device=device)
    dt = 1.0 / steps
    t = torch.ones(shape[0], device=device)
    for _ in range(steps):
        v = model(x, t)
        x = x - dt * v
        t = t - dt
    return x
```

فقط 20 مرحله نیاز دارد. برای مدل های آموزش دیده، این می تواند نمونه ای به اندازه 1000 مرحله DDPM تولید کند.

### 第5 步:端到端冒烟测试( مرحله 5: آزمایش دود پایان تا پایان)

```python
import numpy as np

def synthetic_blobs(num=200, size=16, seed=0):
    rng = np.random.default_rng(seed)
    out = np.zeros((num, 3, size, size), dtype=np.float32)
    yy, xx = np.meshgrid(np.arange(size), np.arange(size), indexing="ij")
    for i in range(num):
        cx, cy = rng.uniform(4, size - 4, size=2)
        r = rng.uniform(2, 4)
        mask = (xx - cx) ** 2 + (yy - cy) ** 2 < r ** 2
        colour = rng.uniform(-1, 1, size=3)
        for c in range(3):
            out[i, c][mask] = colour[c]
    return torch.from_numpy(out)
```

در این اطلاعات با استفاده از کل جریان تمرین`TinyDiT`❖500 مرحله بعد، نمونه ی محصول باید رنگ های داغ را نشان دهد

## 实际使用(استفاده کنید)

实际使用 FLUX / SD3 / Z-Image 生成图像时,`diffusers`برای آنها یک API واحد ارائه می دهد:

```python
from diffusers import FluxPipeline, StableDiffusion3Pipeline
import torch

pipe = FluxPipeline.from_pretrained(
    "black-forest-labs/FLUX.1-schnell",
    torch_dtype=torch.bfloat16,
).to("cuda")

out = pipe(
    prompt="a golden retriever surfing a tsunami, hyperrealistic, studio lighting",
    guidance_scale=0.0,           # schnell was trained without CFG
    num_inference_steps=4,
    max_sequence_length=256,
).images[0]
out.save("surf.png")
```

سه تا کد`FLUX.1-schnell`چهار مرحله تولید:`black-forest-labs/FLUX.1-dev`، می توان در 20-30 مرحله با CFG کیفیت بالاتر را بدست آورد.

SD3 用法:

```python
pipe = StableDiffusion3Pipeline.from_pretrained(
    "stabilityai/stable-diffusion-3.5-large",
    torch_dtype=torch.bfloat16,
).to("cuda")
out = pipe(prompt, guidance_scale=3.5, num_inference_steps=28).images[0]
```

## 交付成果(باده اش)

本课产 出:

- `outputs/prompt-dit-model-picker.md`: بر اساس کیفیت、延迟 و مجوز محدود، در SD3、FLUX.1-dev、FLUX.1-schnell、Z-Image、SD4 Turbo 之间 انتخاب کنید。
- `outputs/skill-rectified-flow-trainer.md`: نوشتن شامل AdaLN DiT و EuroRaception مانند کامل جریان جریان تمرین چرخه

## تمرینات

1. **（简单）**در مجموعه داده های مجتمع مصنوعی آموزش بالا ذکر شده است 500 مرحله TinyDiT.
2. **（中等）**به عنوان یک دسته بندی قابل یادگیری در قالب بندی به زمان اضافه کنید، شامل شرایط متن، به رنگ تقسیم کنید 10 斑块类── با استفاده از دسته بندی 0、5、9 采样,验证颜色匹配──
3. **（困难）**برای نسخه ی کامل جریان شبکه ی یک اندازه و نسخه ی DDPM، در همان داده ها تمرین کنید، فاصله ی فرش بین نمونه های تولید شده را محاسبه کنید، به عنوان شاخص نزدیک FID.

## 关键术语(شهرهای کلیدی)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 扩散 Transformer（DiT） | “Transformer 去噪器” | 替代 U-Net 作为扩散去噪器的 Transformer，处理分块潜变量 |
| 自适应层归一化（AdaLN） | “条件化层归一化” | 在 LayerNorm 后应用可学习缩放、平移、门控，注入时间或文本条件，是现代 DiT 标准 |
| 多模态 DiT（MMDiT） | “SD3 的多模态 DiT” | 文本与图像词元使用独立权重流，共享联合自注意力 |
| 单流 / 双流（Single-stream / double-stream） | “FLUX 技巧” | 前 $N$ 个模块双流，各模态独立权重；后续模块单流，拼接并共享权重以提高效率 |
| 整流流（Rectified flow） | “从噪声直线到数据” | 数据与噪声间线性插值，网络预测速度，推理所需 ODE 步数更少 |
| 速度目标（Velocity target） | “epsilon - x_0” | 整流流回归目标，从干净数据指向噪声 |
| 无分类器引导（CFG guidance） | “无分类器的条件引导” | 混合条件与无条件预测，整流流模型仍使用 |
| Schnell / turbo / LCM | “1-4 步蒸馏” | 从完整质量模型蒸馏的少步变体，用于生产实时生成 |

## 延伸阅读( ادامه مطلب)

- [基于 Transformer 的可扩展扩散模型（Peebles 与 Xie，2023）](https://arxiv.org/abs/2212.09748):DT 论文
- [扩展整流流 Transformer（Esser 等，SD3 论文）](https://arxiv.org/abs/2403.03206): حجم MMDiT با جریان کامل
- [FLUX.1 模型卡与技术报告（Black Forest Labs）](https://huggingface.co/black-forest-labs/FLUX.1-dev)دو جریان و یک جریان
- [Z-Image：高效图像生成基础模型（2025）](https://arxiv.org/html/2511.22699v1):6ب 单流 DiT
- [阐明扩散模型的设计空间（Karras 等，2022）](https://arxiv.org/abs/2206.00364): انواع گسترش طراحی وزن
- [潜在一致性模型（Luo 等，2023）](https://arxiv.org/abs/2310.04378)LCM-LoRA  چگونه چهار مرحله را به دست آوریم
