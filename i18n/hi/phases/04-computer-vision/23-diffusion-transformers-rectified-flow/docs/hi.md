# 扩散 ट्रांसफार्मर 与整流流(विभाजन ट्रांसफार्मर और सुधारित प्रवाह)

> यू-नेट को ट्रांसफार्मर में बदलना, शोर विनियमन को सीधा प्रवाह में बदलना, SD3 ̊FLUX तथा 2026 के विभिन्न प्रकार के वर्चुअल ग्राफ मॉडल प्राप्त करना।

**Type:** Learn + Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 10 课（扩散 DDPM），阶段 4 第 14 课（视觉 Transformer），阶段 7 第 02 课（自注意力）
**Time:** 约 75 分钟

## 学习目标 (शिक्षा उद्देश्य)

- 理从 U-Net DDPM(第 10 课) to扩散 ट्रांसफार्मर(विसारण ट्रांसफार्मर,DiT)
-  व्याख्या संपूर्ण प्रवाह: क्यों शोर और डेटा के बीच सीधा लेन, मॉडल केवल 20 कदम की आवश्यकता है बजाय 1000 कदम नमूना
-  लघु डीटी 模块 तथा पूर्ण प्रवाह प्रशिक्षण चक्र को प्राप्त करना, दोनों में 100 से अधिक नहीं
- से संरचना ̊ पैरामीटर एवं लाइसेंस डिवीजन SD3 ̊FLUX.1-dev ̊FLUX.1-schnell ̊Z-Image ̊Qwen-Image आदि परिवर्तन

## 问题(प्रश्न)

कक्षा 10 में यू-नेट के लिए शोर के प्रसार के लिए शोर के प्रसार की संभावना मॉडल का निर्माण किया गया है।

2026 के सभी सबसे उन्नत वर्चुअल ग्राफिक मॉडल इसके पार हो गए हैं। स्थिर विसारण 3、FLUX、SD4、Z-Image、Qwen-Image、Hunyuan-Image सभी यू-नेट का उपयोग नहीं करते हैं, बल्कि डीटी。SD3 और FLUX का उपयोग करते हैं।

यह परिवर्तन महत्वपूर्ण है, क्योंकि यह छवियों के प्रसार को नियंत्रित करने में मदद करता है, एसडी3/एसडी4 ने शब्द का समाधान किया, और उत्पादन की आवश्यक गति को प्राप्त किया।

## 概念(कन्सेप्ट)

### यू-नेट से ट्रांसफार्मर तक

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

- **DiT**(Peebles 与 Xie,2023): उपयोग में潜变量图像块上运行的类 ViT ट्रांसफार्मर 替换 U-Net,通过自适应层归归一化(Adaptive Layer Normalization,AdaLN)
- **多模态扩散 Transformer（MMDiT）**(SD3,Esser आदि,2024):文本与图像词元各有独立权重流,共享联合注意力──
- **FLUX**(ब्लैक फॉरेस्ट लैब्स, 2024): पहले एन 个模块 SD3 के समान दो प्रवाहों का उपयोग करते हुए, बाद के मॉड्यूलों को संयुक्त और साझा करने का अधिकार है, एक एकल प्रवाह का गठन करते हुए, गहरे स्तर की दक्षता में सुधार करते हुएः
- **Z-Image**(2025): 6B 参数 के उच्च दक्षता वाले एकल प्रवाह को चुनौती देना

### 一段话理解整流流(एक पैराग्राफ में सुधारित प्रवाह)

डीडीपीएम को आगे की ओर की प्रक्रिया के रूप में परिभाषित किया जाएगा,`x_t`渐渐被破坏──学习得到的反向过程是另一种SDE,用1000 个小步骤求解──

 संपूर्ण प्रवाह में शुद्ध डेटा और शुद्ध शोर के बीच परिभाषा**直线插值**:

```math
x_t = (1 - t) \, x_0 + t \, \epsilon, \qquad t \in [0, 1]
```

训练网络预测速度 `v_theta(x_t, t) = epsilon - x_0`, अर्थात् ध्वनि के प्रत्यक्ष मार्ग के पूर्व दिशा में शुद्ध डेटा के साथ`dx_t/dt`)── इस गति से ध्वनि से डेटा की गति के विपरीत, सामान्य अंतर समीकरण, ओडीई की गति अधिक सीधी है, इसलिए इस गति से अधिक से अधिक मात्रा की आवश्यकता होती है──

SD3 称其为**整流流匹配（Rectified Flow Matching）**FLUX、Z-Image अधिकांश 2026 मॉडल के साथ एक ही लक्ष्य को अपनाते हैं।

### AdaLN 条件注入(AdaLN कंडीशनिंग)

 से**自适应层归一化**प्रविष्टि समय चरण वर्ग या पाठ की स्थितिः स्थिति के अनुसार तरंग पूर्वानुमान `scale``shift`, में LayerNorm 后应用──比 U-Net की विशेषता श्रेणी线性调制(Feature-wise Linear Modulation,FiLM)风格调制更简洁,是现代 DiT का默认方案──

```
cond -> MLP -> (scale, shift, gate)
norm(x) * (1 + scale) + shift，随后乘以 gate 再做残差相加
```

### SD3 के साथ FLUX के文本编码器(SD3 और FLUX में पाठ एन्कोडर)

- **SD3**प्रयोग तीन पाठ एडिटरः दो क्लिप 模型加 T5-XXL──嵌入拼接后作为文本条件送入图像流──
- **FLUX**एक क्लिप-एल के साथ T5-XXL प्रयोग करें
- **Qwen-Image / Z-Image**变体使用与其基础大语言模型 (Large Language Model,LLM)

文本编码器是SD3/FLUX के लिए टिप्पणियाँ शब्द推理 से दूर है SD1.5 के लिए महत्वपूर्ण कारणों── केवल T5-XXL में 4.7B 参数 है──

### 无分类器引导仍然适用(वर्गीकरणकर्ता मुक्त मार्गदर्शन अभी भी लागू है)

整流改变采样机,不改变条件机制――无分类器引导(Classifier-Free Guidance,CFG) प्रशिक्षण के दौरान 10% 概率 पर ग्रंथ त्याग, अनुशंसा करते समय मिश्रित शर्तों और बिना शर्त पूर्वानुमान, पूरे प्रवाह में अभी भी उसी तरह काम करते हैं― अधिकांश 2026 मॉडल का मार्गदर्शन गुणांक 3.5-5 है, SD1.5 के 7.5 से कम है, क्योंकि पूरे प्रवाह मॉडल ने默认 अधिक सख्ती से अनुशंसा की है 提示词――

### एक致性、Turbo、Schnell और LCM(समानता, टर्बो, श्नेल, LCM)

चार नाम एक ही विचार व्यक्त करते हैंः धीमी गति से चलने वाला बहु-चरण मॉडल तेजी से चलने वाले अल्प-चरण मॉडल के लिए भंग होगा।

- **潜在一致性模型（Latent Consistency Model，LCM）**: प्रशिक्षण छात्र से किसी भी मध्य राज्य `x_t`एक कदम पूर्वानुमान अंतिम `x_0`
- **SDXL Turbo / FLUX schnell**: विरोध प्रसार के प्रशिक्षण के 1-4 步模型
- **SD Turbo**:将 OpenAI 风格一致性模型 (अनुरूपता मॉडल) संभावित विस्तार के लिए उपयुक्त है।

नए मॉडल की उत्पादन सेवाएं एक साथ प्रदान की जाती हैं  पूर्ण गुणवत्ता जांच बिंदुओं के साथ टर्बो / फास्ट वेरिएंट──शनेल है जर्मन फास्ट, ब्लैक फॉरेस्ट लैब्स के लिए नामकरण की आदत, 1-4 चरणों में काम करता है, वास्तविक समय के लिए उपयुक्त है।

### 2026 साल मॉडल格局(2026 में मॉडल परिदृश्य)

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

FLUX.1-schnell है 2026 साल के लिए खुला स्रोत默认选择──Z-Image 在效率上领先──FLUX.2 与 SD4 处于当前质量前沿──

### क्यों यह परिवर्तन महत्वपूर्ण है

डीडीपीएम और यू-नेट प्रभावी हैं, जबकि डीटी और पूरे प्रवाह**更好、更快、更易扩展** यह प्राकृतिक भाषा प्रसंस्करण (NLP) से लूपल नेवर नेटवर्क (Recurrent Neural Network,RNN) से ट्रांसफार्मर (Transformer:两种架构解决相同的问题) की ओर रुख करता है, लेकिन ट्रांसफार्मर (Transformer) का विस्तार हो सकता है, आज इसका प्रमुख हिस्सा है 2026 में प्रत्येक छवि, वीडियो या तीन आयामों का उत्पादन किया गया है

```figure
cv3-rectified-flow
```

## 动手构建(इसे बनाएं)

### 第 1 步:带 AdaLN 的 DiT 模块(चरण 1: AdaLN के साथ एक DiT ब्लॉक)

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

`AdaLNZero`MLP 权重初始化为零,因此初始为恒等映射──训练让模块逐渐偏离恒等映射,显著稳定深层变压器 扩散模型──

### 第 2 步:微型 DiT(चरण 2: एक छोटा DiT)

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

### 第 3 步:整流流训练(चरण 3: सुधारित प्रवाह प्रशिक्षण)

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

                                                                                                                                                                                                                                                              `epsilon`, और पूर्वानुमान**速度** `epsilon - x_0`, डेटा से ध्वनि की ओर सीधे मूल्य में प्रवेश करना

### 第 4 步:欧拉采样器(चरण 4: यूलर नमूना)

整流流是ODE──欧拉法(Euler's Method) सबसे सरल; प्रशिक्षण के लिए अच्छे整流流模型, 20 步以上 के दौरान लगभग उच्च श्रेणी के खोजकर्ता के समान सटीक।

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

केवल 20 चरणों की आवश्यकता है। प्रशिक्षित मॉडल के लिए, यह 1000 चरणों के डीडीपीएम के बराबर नमूना उत्पन्न कर सकता है।

### 第 5 步:端到端冒烟测试(चरण 5: अंत से अंत तक धुएं का परीक्षण)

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

इन आंकड़ों पर पूरे प्रवाह प्रशिक्षण का उपयोग करें`TinyDiT`❖500 步后,采样输出应呈现淡淡的彩斑块──

## 实际使用(इसे उपयोग करें)

实际使用FLUX / SD3 / Z-Image 生成图像时,`diffusers`उन्हें एक एकीकृत एपीआई प्रदान करने के लिएः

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

तीन पंक्ति`FLUX.1-schnell`चार चरण उत्पन्न करना`black-forest-labs/FLUX.1-dev`,सीएफजी के साथ 20-30 चरणों में बेहतर गुणवत्ता प्राप्त की जा सकती है।

SD3 उपयोग法:

```python
pipe = StableDiffusion3Pipeline.from_pretrained(
    "stabilityai/stable-diffusion-3.5-large",
    torch_dtype=torch.bfloat16,
).to("cuda")
out = pipe(prompt, guidance_scale=3.5, num_inference_steps=28).images[0]
```

## 交付成果(जहाज यह)

本课产出:

- `outputs/prompt-dit-model-picker.md`: गुणवत्ता, देरी और अनुमति के आधार पर, SD3 ̊FLUX.1-dev,FLUX.1-schnell,Z-Image,SD4 Turbo ̊ के बीच चयन करें
- `outputs/skill-rectified-flow-trainer.md`: लेखन में एडीएएलएन डीटी एवं यूरासेक जैसे पूर्ण प्रवाह प्रशिक्षण चक्र शामिल हैं।

## 练习(अनुশীলन)

1. **（简单）**संश्लेषित मेब्लॉक्स डेटासेट पर प्रशिक्षण में उपरोक्त TinyDiT 500 चरणों की तुलना करें 10、20、50 ≈ चरणों के उत्पादन के नमूने
2. **（中等）**️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️
3. **（困难）**एक ही आकार के नेटवर्क के पूर्ण प्रवाह संस्करण और डीडीपीएम संस्करण के लिए, एक ही डेटा पर प्रशिक्षण एक ही चरणों की संख्या, गणना अपने उत्पादन नमूना के बीच फ़्रेश दूरी, के रूप में FID के निकटतम संकेतक के रूप में।

## 关键术语(की शर्तें)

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

## 延伸阅读( आगे पढ़ना)

- [基于 Transformer 的可扩展扩散模型（Peebles 与 Xie，2023）](https://arxiv.org/abs/2212.09748)论文
- [扩展整流流 Transformer（Esser 等，SD3 论文）](https://arxiv.org/abs/2403.03206): बड़े पैमाने पर MMDiT तथा संपूर्ण प्रवाह
- [FLUX.1 模型卡与技术报告（Black Forest Labs）](https://huggingface.co/black-forest-labs/FLUX.1-dev)दो धाराएं और एक धारा
- [Z-Image：高效图像生成基础模型（2025）](https://arxiv.org/html/2511.22699v1):6B 单流 DiT
- [阐明扩散模型的设计空间（Karras 等，2022）](https://arxiv.org/abs/2206.00364): विभिन्न प्रकार के विस्तार डिजाइन वजन का संदर्भ
- [潜在一致性模型（Luo 等，2023）](https://arxiv.org/abs/2310.04378):LCM-LoRA  कैसे चार चरणों में विचार को प्राप्त किया जाए
