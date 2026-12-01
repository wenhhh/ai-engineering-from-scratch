# 扩散 محول ومجموعه

> U-Net ليس من السرية لنشرها. سوف تغيرها إلى Transformer، وسوف تغير ضبط الضجيج إلى تدفق مباشر، ونحصل على SD3 ✓ FLUX وذلك من خلال نموذج كل من النوعين من النماذج الحيوية لعام 2026.

**Type:** Learn + Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 10 课（扩散 DDPM），阶段 4 第 14 课（视觉 Transformer），阶段 7 第 02 课（自注意力）
**Time:** 约 75 分钟

## 學习目標 (تعليم أهداف)

- 理从U-Net DDPM(第 10 课) إلى انتشار المحولات (Diffusion Transformer,DiT)
-  شرح التدفق الكامل: لماذا تتحرك المسار المباشر بين الضجيج والبيانات، فجعلها تستغرق 20 خطوة فقط بدلاً من 1000 خطوة
- 实现微型 DiT 模块 مع كامل التدريب الدورة التدريبية، والتي لا تزيد عن 100 行
- من الهيكل ∆-الجهاز والفرص SD3 ∆FLUX.1-dev ∆FLUX.1-schnell ∆-Image ∆-Qwen-Image وغيرها

## مشكلة (المشكلة)

第 10 课构建 U-Net为去噪器的噪声扩散概率模型 (Deneasing Diffusion Probabilistic Model,DDPM) ⋅ هذا المجموعة U-Net beta调度、噪声预测损失方案主导于2020-2023年,产生稳定扩散 1.5、2.1 مع DALL-E 2──

جميع أقدم النماذج في عام 2026 قد تجاوزها. التوزيع المستقر 3、FLUX、SD4、Z-Image、Qwen-Image、Hunyuan-Image 都不使用U-Net,而使用DiT。SD3 وFLUX 还用整流(Corrected Flow) لبدل DDPM 噪声调度,将噪声到数据的路径拉直,并通过一致性或蒸变体实现 1-4 步推理。

هذا التحول مهم لأنه يجعل انتشار إنتاج الصور قابلة للسيطرة ‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬

## مفهوم (المفهوم)

### من شبكة الـ U إلى المحول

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

- **DiT**(بيبلز و Xie,2023): استخدام فئة ViT Transformer على عمل في حجم التغيرات الصورة على بلوك بدل U-Net، من خلال تطابق الطابق التوطيّب
- **多模态扩散 Transformer（MMDiT）**(SD3,Esser等,2024): النص والصور الكلمات كل من لديه حصة مستقلة، مشاركة الاهتمام المشترك
- **FLUX**(مختبرات الغابة السوداء,2024): قبل N 个模块采用类似 SD3 的双流,后续模块拼接并共享权重,形成单流,以提高较深层的效率──
- **Z-Image**(2025): 6B 参数高效单流 DiT, تحدي不惜代价扩大规模的思路

### 一段话理解整流流(تدفق تصحيح في فقرة واحدة)

DDPM سوف تعريف العملية الاولى الى مع ضجيج`x_t`逐渐被破坏── تعلم الحصول على عملية عكسية هي SDE أخرى، باستخدام 1000 个小步骤求解──

整流在干净数据和纯噪音之间定义**直线插值**:

```math
x_t = (1 - t) \, x_0 + t \, \epsilon, \qquad t \in [0, 1]
```

训练网络预测速度 `v_theta(x_t, t) = epsilon - x_0`، أي على طول صافة البيانات إلى الطريق الصوتي مباشرة`dx_t/dt`)── تُحرك بسرعة في التقاطع، من الضجيج إلى التقاطع.‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬

SD3 称其为**整流流匹配（Rectified Flow Matching）** FLUX、Z-Image مع معظم نماذج 2026 سنة تبني نفس الهدف  النموذج النموذجي هو 20-30   确定ity 欧拉步步, بينما DDPM 系统 العتيقة تحتاج 50 步以上 DDIM──蒸、турбо、schnell、LCM 变体进一步降至 1-4 步──

### إدارة التشغيل (AdaLN 条件注入)

- لا**自适应层归一化**دخول الوقت قدم مع الفئة أو المادة شروط: حسب شروط التنبؤات`scale`مع`shift`في LayerNorm 后应用──比 U-Net 特征级线性调制(特征智能线性调制,FiLM)风格调制更简洁,是现代 DiT 的默认方案──

```
cond -> MLP -> (scale, shift, gate)
norm(x) * (1 + scale) + shift，随后乘以 gate 再做残差相加
```

### SD3 مع FLUX 的文本编码器(مخترفات النص في SD3 و FLUX)

- **SD3**استخدام ثلاثة مُعدات نصية: اثنين من CLIP 模型加 T5-XXL──嵌入拼接后作为文本条件送入图像流──
- **FLUX**استخدم CLIP-L بالإضافة إلى T5-XXL
- **Qwen-Image / Z-Image**变体使用与其基础大语言模型 (البراز الكبير للغة،LLM) على وجه التحديد

文本编码器是SD3/FLUX للنصوص الكلمة التفكير بعيدة عن SD1.5 السبب المهم.

### 无分类器引导仍然适用(المرشدات الخالية من التصنيف لا تزال سارية)

整流改变采样机,而不改变条件机制――无分类器引导(Classifier-Free Guidance,CFG) في التدريب عند 10% 概率 تخلى عن النص، تقرير في الوقت الاختلاط الظروف والتنبؤ غير المشروط، في整流 لا يزال يعمل بنفس الطريقة── غالبية 2026 نموذج فئة التوجيه 3.5-5، أقل من SD1.5 7.5, لأن كامل التدريب نموذج默认更严格ًا اتباع النصيحة الكلمات──

### واحد致性、توربو、شنيل مع LCM(التوافق، توربو، شنيل، LCM)

أربعة أسماء تعبر عن نفس الفكر: سوف يتبخر نموذج الخطوات المتعددة السريعة إلى نموذج الخطوات القليلة السريعة.

- **潜在一致性模型（Latent Consistency Model，LCM）**: تدريب الطلاب من أي حالة وسطية `x_t`一步预测最终 `x_0`.
- **SDXL Turbo / FLUX schnell**: من خلال نموذج 1-4 خطوة من التدريب على مكافحة الانتشار
- **SD Turbo**:将 OpenAI 风格一致性模型 (نموذج التوافق) تناسب لتوسيع محتمل

خدمة إنتاج النموذج الجديد سوف توفر في نفس الوقت كاملة الجودة نقاط التفتيش معتوربو / سريع المتغيرات──شنيل هو الألمانية سريع، لتسمية المختبرات الغابات السوداء، والعمل 1-4 خطوات، مناسبة للحصول على الوقت الحقيقي تدفق المياه──

### 2026 年模型格局(المشهد النموذجي في 2026)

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

فلوكس.1-شنيل هو 2026 سنة مفتوحة الاختيار المُختَرَف.

### لماذا هذا التحول مهم ((لماذا هذا التحول المرحلي مهم))

إن الـ DDPM و U-Net فعالون، و DT و DTT**更好、更快、更易扩展** هذا يشبه معالجة اللغة الطبيعية (NLP) من شبكة الدورية العصبية (RNN) إلى Transformer:两种架构解决相同的问题,但 Transformer 能扩展,如今占据主导── 2026 年 每篇图像、视频或三维生成论文都使用了 DiT 形态的去噪器,通常搭配整流目标── U-Net DDPM 现主要用于教学,如第 10 课程──

```figure
cv3-rectified-flow
```

## 动手构建(بنيها)

### 第 1 步:带 AdaLN 的 DiT 模块(خطوة 1: كتلة DiT مع AdaLN)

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

`AdaLNZero`من MLP 权重初始化为零,因此初始为恒等映射──训练让模块逐渐偏离恒等映射,显著稳定深层变压器 扩散模型──

### 第2 步:微型 DiT(خطوة 2: DiT صغير)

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

### 第3 步:整流流训练(الخطوة 3: تدريب تدفق معدل)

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

مع DDPM 噪音预测损失 (第 10 课) تقارير: نفس الهيكل، هدف مختلف.`epsilon`, و预测**速度** `epsilon - x_0`، على طول الخط إدخال القيمة من البيانات إلى الضوضاء

### 第4 步:欧拉采样器(الخطوة 4: عينة أولر)

整流流是 ODE──欧拉法(Euler's Method) 最简单;对训练良好的整流模型,在20步以上时几乎与高阶求解器同样准确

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

فقط 20 خطوة. بالنسبة للنموذج المدرب، يمكن أن تنتج نموذجًا يوافق مع 1000 خطوة DDPM.

### 第5 步:端到端冒烟测试(خطوة 5: اختبار الدخان النهائي)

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

على هذه البيانات باستخدام تدريبات كاملة`TinyDiT`500 خطوة بعد ذلك، تمثل النموذج المخرج بمرض اللون البارد

## 实际使用(استعمل ذلك)

实际使用FLUX / SD3 / Z-Image 生成图像时,`diffusers`لتزويدهم بموجب API:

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

ثلاثة أشهر`FLUX.1-schnell`أربعة مراحل توليدها`black-forest-labs/FLUX.1-dev`يمكن الحصول على نوعية أعلى في 20 إلى 30 خطوة مع CFG

SD3 用法:

```python
pipe = StableDiffusion3Pipeline.from_pretrained(
    "stabilityai/stable-diffusion-3.5-large",
    torch_dtype=torch.bfloat16,
).to("cuda")
out = pipe(prompt, guidance_scale=3.5, num_inference_steps=28).images[0]
```

## 交付成果(شحن ذلك)

本课产出:

- `outputs/prompt-dit-model-picker.md`: حسب الجودة、延迟 و الترخيص، في SD3、FLUX.1-dev、FLUX.1-schnell、Z-Image、SD4 Turbo 之间选择──
- `outputs/skill-rectified-flow-trainer.md`: كتابة تتضمن إدارة التدريبات التدريبية المكتوبة مع الوضع الوطني

## 练习(تمارين)

1. **（简单）**في مجموعة بيانات المكونات التجريبية المذكورة أعلاه 500 خطوة TinyDiT.
2. **（中等）**سوف تتعلم الفئة إضافة صيغة إضافة وقت إضافة شروط النص، حسب اللون تقسيم 10 斑块类── باستخدام الفئة 0、5、9 采样، 验证颜色匹配────
3. **（困难）**على نفس الحجم من النسخة الكاملة من شبكة التشغيل والإصدار DDPM، على نفس البيانات، تدريب نفس الخطوات، حساب فاصل الفريدة بين النموذج الذي ينتج، كعلامة تقريبية من FID.

## 关键术语(شروط مفتاح)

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

## 延伸阅读(تعالي القراءة)

- [基于 Transformer 的可扩展扩散模型（Peebles 与 Xie，2023）](https://arxiv.org/abs/2212.09748): ديت 论文
- [扩展整流流 Transformer（Esser 等，SD3 论文）](https://arxiv.org/abs/2403.03206): MMDiT واسعة الحجم مع التدفق الكامل
- [FLUX.1 模型卡与技术报告（Black Forest Labs）](https://huggingface.co/black-forest-labs/FLUX.1-dev): تكسير و تكسير
- [Z-Image：高效图像生成基础模型（2025）](https://arxiv.org/html/2511.22699v1):6ب 单流 DiT
- [阐明扩散模型的设计空间（Karras 等，2022）](https://arxiv.org/abs/2206.00364): كل نوع من التوسع التصميم الاعتبار
- [潜在一致性模型（Luo 等，2023）](https://arxiv.org/abs/2310.04378):LCM-LoRA  كيفية تحقيق التوجهات
