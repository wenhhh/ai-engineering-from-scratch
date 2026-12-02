# 扩散 Transformer 与整流流(Difusion Transformers & Rectified Flow)

> U-Net'in yayılmadığı bir sırrı var. Transformer'a dönüştürülmesi, ses düzenlemesini düz hattına dönüştürülmesi, SD3 ̊FLUX ve 2026 yılındaki her türlü bir video modelinin elde edilmesi.

**Type:** Learn + Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 10 课（扩散 DDPM），阶段 4 第 14 课（视觉 Transformer），阶段 7 第 02 课（自注意力）
**Time:** 约 75 分钟

## 学习目标(Eğitim hedefleri)

- 理 U-Net DDPM(第 10 课) to扩散 Transformer(Diffusion Transformer,DiT)、MMDiT(SD3)、单双流 DiT(FLUX)
- 解释整流: neden gürültü ile veri arasındaki düz çizgi, modelin sadece 20 adım yerine 1000 adım olması gerekir
- 实现微型 DiT 模块与整流训练循环,两者分别不超过100 行
- Arkitektür, parametre ve izin bölümü SD3 ̊FLUX.1-dev ̊FLUX.1-schnell ̊Z-Image ̊Qwen-Image ̊etc.

## 问题(Problem)

Bölüm 10  Ders U-Net'in gürültü giderme cihazlarının gürültü yayılması olasılığı modeli ile inşa edilmiştir. Bu U-Net ̊ beta 调度、 noise prediction loss programı 2020-2023 yıllarında, DALL-E 2 ile Stable Diffusion 1.5 ̊2.1 üretmek üzere yönlendirilmiştir.

2026 yılında tüm en gelişmiş yazılım grafik modeli aşmıştır. DDPM ışığa düzenlemeyi değiştirmek için DTPM ışığa düzenlemeyi değiştirmek için DTPM ışığa dönüştürmek için U-Net kullanmak yerine DTPM ışığa dönüştürmek için DTPM ışığa dönüştürmek için DTPM ışığa dönüştürmek için DTPM ışığa dönüştürmek için DTPM ışığa dönüştürmek için DTPM ışığa dönüştürmek için DTPM ışığa dönüştürmek için DTPM ışığa dönüştürmek için DTPM ışığa dönüştürmek için DTPM ışığa dönüştürmek için DTPM ışığa dönüştürmek için DTPM ışığa dönüştürmek için DTPM ışığa dönüştürmek için DTPM ışığa dönüştürmek için DTPM ışığa dönüştürmek için DTPM ışığa dönüştürmek için DTPM ışığa dönüştürmek için DTPM ışığa dönüştürmek için DTPM ışığa dönüştürmek için DTPM ışığa dönüştürmek için DTPM ışığa dönüştürmek için DTPM ışığa dönüştürmek için DTPM ışı ışığa dönüştürmek için DTPM ışı ışığa dönüştürmek için DTPM ışı ışı ışı ışığa dönüştürmek için DTPM ışı ışı ışı ışı ışı ışığa dönüştürmek için DTPM ışı ışı ışı ışı ışı ışı ışı ışı ışı ışı ışı ışı ışı ışı ışı ışı ışı ışı ışı ışı ışı ışı ışı ışı ışı ışı ışı ışı ışı ışı ışı ışı ışı ışı ışı ışı ışı ışı ışı ışı ışı ışı ışı ışı ışı ışı ışı ışı ışı ışı ışı ışı ışı ışı ışı ışı ışı ışı ışı ışı ışı ışı ışı ışı ışı ışı ışı ışı ışı ışı ışı ışı ışı ışı ışı ışı ışı ışı ışı ışı ışı ışı ışı ışı ışı ışı 

Bu dönüşüm önemlidir, çünkü görüntü üretimini kontrol edilebilir hale getirir, SD3/SD4'in, metin 染ini çözmesini ve üretim hızına ulaşmasını sağlar. DiT'yi anlamak ve tüm akışları anlamak, 2026 yılında üretilen görüntü teknolojisini anlamak demektir.

## 概念(Konsep)

### U-Net'ten Transformer'e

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

- **DiT**(Peebles vs Xie,2023): U-Net'i değiştirmek için, U-Net'in değişkenlik seviyesi normalleşmesi, AdaLN ile uyumlu bir şekilde kullanılması için.
- **多模态扩散 Transformer（MMDiT）**(SD3,Esser et.e.g., 2024): metin ve resim kelimelerinden her birinin bağımsız bir akım, ortak ortak bir dikkat
- **FLUX**(Black Forest Labs,2024): Önceki N 个模块 SD3'e benzer iki akışla, sonraki module birleştirmek ve ortak bir güç oluşturmak, tek akış oluşturmak, daha derin seviyelerde verimliliği artırmak için.
- **Z-Image**(2025):B 参数 高效单流 DiT, 挑战不惜代之扩大规模的思路──

### 一段话理解整流流(Bir paragrafda düzeltilmiş akış)

DDPM, ön yön süreci, sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli bir sesli ile ifade ile ifade ile ifade ile ifade ile ifade eder.`x_t`漸漸被破坏──學習得到的反向過程是另一種SDE,用1000小步求解──

整流在干净数据与纯噪音之间定义**直线插值**- ...

```math
x_t = (1 - t) \, x_0 + t \, \epsilon, \qquad t \in [0, 1]
```

训练网络预测速度   eğitim                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    `v_theta(x_t, t) = epsilon - x_0`, yani net veriyi gürültü düz yolunun ön yönüne doğru`dx_t/dt`)。 örnekleme sırasında bu hızda, gürültüden veri hareketine kadar, △ elde edilen normal küçük bölge denkleminin (ODE) yolları daha düz çizgiden yakındır, bu nedenle △ için gereken √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ 

SD3 称其为**整流流匹配（Rectified Flow Matching）** FLUX、Z-Image 2026 modellerinin çoğu ile aynı hedefi benimseyen  tipik olarak 20-30 kesinlik                                                                                                                                                                                                                                                                                        

### AdaLN 条件注入(AdaLN şartlandırma)

Dönüşüm**自适应层归一化**Giriş zaman adımlar ile sınıf veya metin koşulları: koşullara göre vev-`scale`ile`shift`LayerNorm'da 后应用──比 U-Net'in özellikleri sınıfı 线性调制──Facture-wise Linear Modulation,FiLM)风格调制更简洁,是现代 DiT'in默认方案──

```
cond -> MLP -> (scale, shift, gate)
norm(x) * (1 + scale) + shift，随后乘以 gate 再做残差相加
```

### SD3 ile FLUX'ın文本编码器(SD3 ve FLUX'deki metin kodlayıcıları)

- **SD3**İki CLIP 模型加 T5-XXL──嵌入拼接后作为文本条件送入图像流──
- **FLUX**Bir CLIP-L ve T5-XXL kullanın.
- **Qwen-Image / Z-Image**变体使用与其基础大语言模型 (Large Language Model,LLM)

文本编码器 SD3/FLUX için SD1.5'den çok daha iyi bir önerme kelime nedenidir.

### 无分类器引导仍然适用 (Klasifikasyonsız rehberlik hala geçerlidir)

整流改变采样机,不改变条件机制――无分类器引导(Classifier-Free Guidance,CFG) eğitim sırasında %10 概率 抛弃文本,推理时混合条件与无条件预测,整流中仍以同方式工作──大多数 2026 modelinin yönlendirme系数leri 3.5-5'ten, SD1.5'in 7.5'ten düşüktür, çünkü整流模型默认更严格遵循提示词──

### Birliği, Turbo, Schnell ve LCM (Konsistans, Turbo, Schnell, LCM)

Dört isim aynı düşünceyi ifade eder: yavaş yavaş çok adımlı model hızlı çok adımlı model olarak bozulur.

- **潜在一致性模型（Latent Consistency Model，LCM）**Öğrenciyi herhangi bir orta durumdan eğitmek`x_t`Birinci tahmin`x_0`- Evet.
- **SDXL Turbo / FLUX schnell**Bu, bir tür bir eğitim yöntemidir.
- **SD Turbo**Bu nedenle, bu tür bir sistemle ilgili olarak, bu sistemle ilgili olarak, bu sistemle ilgili olarak, bu sistemle ilgili olarak, bu sistemle ilgili olarak, bu sistemle ilgili olarak, bu sistemle ilgili olarak, bu sistemle ilgili olarak, bu sistemle ilgili olarak, bu sistemle ilgili olarak, bu sistemle ilgili olarak, bu sistemle ilgili olarak, bu sistemle ilgili olarak, bu sistemle ilgili olarak, bu sistemle ilgili olarak, bu sistemle ilgili olarak, bu sistemle ilgili olarak, bu sistemle ilgili olarak, bu sistemle ilgili olarak, bu sistemle ilgili olarak, bu sistemle ilgili olarak, bu sistemle ilgili olarak, bu sistemle ilgili olarak, bu sistemle ilgili olarak, bu sistemle ilgili olarak, bu sistemle ilgili olarak, bu sistemle ilgili olarak, bu sistemle ilgili olarak, bu sistemle ilgili olarak, bu sistemle ilgili olarak, bu sistemle ilgili olarak, bu sistemle ilgili olarak, bu sistemle ilgili olarak, bu sistemle ilgili olarak,

Yeni modelin üretim hizmetleri aynı zamanda  tam kalite  kontrol noktası  turbo / hızlı  değişimleri  birlikte sunulur.

### 2026年模型格局(2026'da model manzara)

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

FLUX.1-schnell 2026 yılında açıktır. Z-Image Efektisizlikle Önde. FLUX.2 ile SD4 mevcut kalite ön kenarındadır.

### Bu değişim neden önemlidir?

DDPM ve U-Net etkili, DiT ve tüm akım**更好、更快、更易扩展**◊ bu benzer doğal dil işleme (Natural Language Processing,NLP) döngülü sinir ağından Transformer'e dönüştürülmüştür: 两种架构解决相同的问题,但 Transformer 能扩展,如今占据主导──2026 yılın her bir görüntü, video veya üç boyutlu üretim makalesi, genellikle tüm akım hedefleriyle birlikte kullanılan DiT 形态的除噪器, genellikle tüm akım hedefleri, U-Net DDPM 现主要用于教学,如第 10 课──

```figure
cv3-rectified-flow
```

## 动手构建(Build It)

### 第 1 步:带 AdaLN 的 DiT 模块(Adım 1: AdaLN ile bir DiT bloğu)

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

`AdaLNZero`MLP 权重初始化为零,因此初始为恒等映射──训练让模块逐渐偏离恒等映射,显著稳定深层 Transformer 扩散模型──

### 第2 步:微型 DiT(Adım 2: Küçük bir DiT)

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

### 第 3 步:整流流训练(Adım 3: Düzeltme akış eğitimi)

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

DDPM 噪音预测损失 (第 10 课) 比較: yapı aynı, hedef farklı, artık 噪音预测 `epsilon`, ve pré测**速度** `epsilon - x_0`, doğru bir şekilde veri ile gürültü arasında bir değer ekle­

### 第 4 步:欧拉采样器(Adım 4: Euler örneği)

整流流是ODE──欧拉法 (Euler'ın Yöntemini) en basit; 20 adımdan fazla zamanında eğitim için iyi bir整流模型, neredeyse yüksek aşama arayan çözümle aynı şekilde doğrudur──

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

Sadece 20 adım gerekiyor. Eğitimli model için 1000 adım DDPM'ye eşdeğer bir örnek oluşturabilir.

### 第 5 步:端到端冒烟测试(Adım 5: Sonundan sonuna duman testi)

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

Bu veriler üzerinde tüm akış eğitimi kullanın.`TinyDiT`❖ 500 adım sonra, örnek çıkışı, ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖

## 实际使用(Yapın)

实际使用 FLUX / SD3 / Z-Image 生成图像时,`diffusers`Birleştirilmiş API'yi sağlamaları için:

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

Üççe öykü,`FLUX.1-schnell`Dört adım üretmek.`black-forest-labs/FLUX.1-dev`, 20-30 adım içinde CFG ile birlikte daha yüksek kalite elde edilebilir.

SD3 用法:

```python
pipe = StableDiffusion3Pipeline.from_pretrained(
    "stabilityai/stable-diffusion-3.5-large",
    torch_dtype=torch.bfloat16,
).to("cuda")
out = pipe(prompt, guidance_scale=3.5, num_inference_steps=28).images[0]
```

## 交付成果(Gemiş Yap)

本课产 出:

- `outputs/prompt-dit-model-picker.md`: On Quality、延迟与许可约束,在 SD3、FLUX.1-dev、FLUX.1-schnell、Z-Image、SD4 Turbo 之间选择──
- `outputs/skill-rectified-flow-trainer.md`AdaLN DiT ile EuroRaception gibi tam bir akış eğitim döngüsü içerir.

## 练习(Eğitimler)

1. **（简单）**Synthetic Plate Data Sets üzerinde yapılan eğitimlerde, TinyDiT 500 adımını anlatıyor.
2. **（中等）**Zamanına kadar yerleştirilmiş, metin koşullarına dahil olmak üzere, renk üzerine 10 斑块类── sınıf 0、5、9 采样,验证颜色匹配──
3. **（困难）**Aynı büyüklükteki ağın tüm akış versiyonu ve DDPM versiyonu için, aynı veriler üzerinde eğitim aynı adım sayısını, FID'nin yakınlık göstergesi olarak üretilen örnekler arasındaki fret mesafesini hesaplamak için kullanılır.

## 关键术语(Key Terms)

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

## 延伸阅读(Daha Fazla Okumak)

- [基于 Transformer 的可扩展扩散模型（Peebles 与 Xie，2023）](https://arxiv.org/abs/2212.09748): DiT 论文
- [扩展整流流 Transformer（Esser 等，SD3 论文）](https://arxiv.org/abs/2403.03206)Büyük çaplı MMDiT ile tüm akım
- [FLUX.1 模型卡与技术报告（Black Forest Labs）](https://huggingface.co/black-forest-labs/FLUX.1-dev)İki akım ve tek akım ayrıntıları
- [Z-Image：高效图像生成基础模型（2025）](https://arxiv.org/html/2511.22699v1)6B 单流 DiT
- [阐明扩散模型的设计空间（Karras 等，2022）](https://arxiv.org/abs/2206.00364): Her türlü yayılma tasarımını ölçmek için bir referans
- [潜在一致性模型（Luo 等，2023）](https://arxiv.org/abs/2310.04378)LCM-LoRA: nasıl dört adımlı bir strateji uygulayabilirsiniz?
