# 扩散 Transformer 与整流流(Diffusion Transformers & Rectified Flow)

> U-Net không phải là một hệ thống không phổ biến. Nó sẽ được chuyển thành Transformer, sẽ chuyển đổi độ âm thanh thành dòng trực tuyến, đã có được SD3 ̊FLUX và các mô hình hình ảnh trong năm 2026.

**Type:** Learn + Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 10 课（扩散 DDPM），阶段 4 第 14 课（视觉 Transformer），阶段 7 第 02 课（自注意力）
**Time:** 约 75 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 理从 U-Net DDPM(第 10 课) đến扩散 Transformer(Diffusion Transformer,DiT)
- Giải thích toàn bộ dòng chảy: Tại sao đường thẳng giữa tiếng ồn và dữ liệu, để mô hình chỉ cần 20 bước thay vì 1000 bước
- Thực hiện mô hình DiT 模块 và vòng tập luyện toàn dòng, hai thứ khác nhau không quá 100 行
- Từ cấu trúc, tham số và giấy phép phân vùng SD3、FLUX.1-dev、FLUX.1-schnell、Z-Image、Qwen-Image và các biến thể khác

## 问题(Vấn đề)

Chương 10  Khởi tạo mô hình tỷ lệ phát triển tiếng ồn của U-Net như một thiết bị làm tiếng ồn (Deneasing Diffusion Probability Model, DDPM) ⋅ Bộ U-Net  beta 调度  dự báo lỗ tiếng ồn đã dẫn đầu các chương trình trong năm 2020-2023, tạo ra Stable Diffusion 1.5  2.1 và DALL-E 2 ⋅

Tất cả các mô hình hình ảnh tiên tiến nhất năm 2026 đã vượt qua nó. Sản xuất ổn định 3、FLUX、SD4、Z-Image、Qwen-Image、Hunyuan-Image đều không sử dụng U-Net, mà sử dụng DiT。SD3 và FLUX cũng sử dụng toàn流 (Relicted Flow) thay thế DDPM 音调, sẽ làm cho tiếng ồn đến đường dẫn dữ liệu thẳng, và thông qua sự phù hợp hoặc biến biến biến thực hiện 1-4 bước suy luận.

Sự thay đổi này quan trọng, bởi vì nó làm cho việc phát triển hình ảnh tạo ra trở nên có thể kiểm soát được, chính xác theo lời khuyên, SD3/SD4  giải quyết văn bản 染, và đạt đến tốc độ sản xuất cần thiết.

## 概念(The Concept)

### Từ U-Net đến Transformer (Từ U-Net đến Transformer)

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

- **DiT**(Peebles 与 Xie,2023): dùng trong tiềm biến khối hình ảnh trên các khối hoạt động  thay thế U-Net, thông qua tự thích ứng tầng归归一化(Adaptive Layer Normalization,AdaLN) 注入条件。
- **多模态扩散 Transformer（MMDiT）**(SD3,Esser等,2024): văn bản và hình ảnh từ từ mỗi có quyền lực độc lập, chia sẻ tập trung chú ý.
- **FLUX**(Black Forest Labs,2024): trước N个模块采用类似 SD3 的双流,后续模块拼接并共享权重,形成单流,提高较深层的效率──
- **Z-Image**(2025): 6B 参数的高效单流 DiT, thách thức不惜代扩大规模的思路

### 一段话 hiểu整流流(Thay chuyển đổi trong một đoạn)

DDPM sẽ định nghĩa tiến trình trước như là có tiếng ồn theo cách nhỏ của`x_t`渐渐被破坏──学习得到的反向过程是另一个SDE,用1000小步求解──

整流在干净数据和纯噪音之间定义**直线插值**- Có thể là:

```math
x_t = (1 - t) \, x_0 + t \, \epsilon, \qquad t \in [0, 1]
```

训练网络预测速度 `v_theta(x_t, t) = epsilon - x_0`, tức là theo hướng đi trước của đường dẫn âm thanh trực tiếp`dx_t/dt`(với các phương trình khác biệt thông thường, ODE) đường đi gần hơn với đường thẳng, do đó, các bước cần thiết để tích lũy ít hơn.

SD3 称其为**整流流匹配（Rectified Flow Matching）** FLUX、Z-Image với hầu hết các mô hình năm 2026 áp dụng cùng mục tiêu.

### AdaLN 条件注入(AdaLN điều hòa)

DT  thông qua**自适应层归一化**注入时间步与类或文本条件:根据条件向量预测 `scale`Với`shift`, trong LayerNorm 后应用──比 U-Net's Feature-wise Linear Modulation,FiLM)风格调制更简洁,是现代 DiT的默认方案──

```
cond -> MLP -> (scale, shift, gate)
norm(x) * (1 + scale) + shift，随后乘以 gate 再做残差相加
```

### SD3 与 FLUX 的文本编码器(Code văn bản trong SD3 và FLUX)

- **SD3**Sử dụng ba mã biên bản: hai CLIP 模型加 T5-XXL──嵌入拼接后作为文本条件送入图像流──
- **FLUX**Sử dụng một CLIP-L cộng với T5-XXL.
- **Qwen-Image / Z-Image**变体使用与其基础大语言模型 (Large Language Model,LLM) đối với các bộ tự phát triển văn bản编码器.

文本编码器 là lý do quan trọng của SD3/FLUX đối với các từ gợi ý hơn SD1.5 ⋅ chỉ có T5-XXL trên 4.7B 参数⋅

### 无分类器引导仍然适用(Đạo chỉ dẫn không phân loại vẫn còn)

整流改变采样机,而不改变条件机制――无分类器引导(Classifier-Free Guidance,CFG) trong quá trình đào tạo với 10% 概率 bỏ rơi văn bản, đưa ra các kết quả kết hợp với dự đoán không điều kiện, trong整流 vẫn hoạt động theo cùng một cách── đa số các mô hình năm 2026 có chỉ số hướng dẫn 3,5-5 thấp hơn SD1.5 7,5 vì toàn bộ dòng mô hình đã chấp nhận các lời khuyên nghiêm ngặt hơn──

### Một致性、Turbo、Schnell với LCM(Công nhất, Turbo, Schnell, LCM)

Bốn tên biểu hiện cùng một ý tưởng: sẽ chậm mô hình nhiều bước biến thành mô hình nhỏ bước nhanh.

- **潜在一致性模型（Latent Consistency Model，LCM）**: đào tạo sinh viên từ bất kỳ trạng thái trung `x_t`一步预测 cuối cùng `x_0`
- **SDXL Turbo / FLUX schnell**Thông qua mô hình 1-4 bước của tập luyện chống phát triển
- **SD Turbo**:将 OpenAI 风格一致性模型 (Mô hình nhất quán) thích hợp với tiềm năng lan rộng.

Các dịch vụ sản xuất của mô hình mới sẽ được cung cấp một cách hoàn chỉnh với các điểm kiểm tra với các biến thể nhanh chóng.

### 2026 年模型格局(Mô hình phong cảnh năm 2026)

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

FLUX.1-schnell là 2026 năm mở nguồn tiêu chuẩn chọn lựa. Z-Image trong hiệu quả dẫn đầu.

### Tại sao sự thay đổi này quan trọng (Why this phase shift matters)

DDPM và U-Net có hiệu quả, và DiT và toàn bộ dòng chảy**更好、更快、更易扩展** đây giống như xử lý ngôn ngữ tự nhiên (Natural Language Processing,NLP) từ mạng lưới thần kinh chu kỳ (Recurrent Neural Network,RNN) chuyển sang Transformer:两种架构解决相同问题, nhưng Transformer 能扩展,如今占据主导──2026年每篇图像、视频或三维生成论文都使用了 DiT 形态的去噪器,通常搭配整流目标──U-Net DDPM 现主要用于教学,如第十课──

```figure
cv3-rectified-flow
```

## 动手构建(Xây dựng nó)

### 第 1 步:带 AdaLN 的 DiT 模块(Step 1: Một khối DiT với AdaLN)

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

`AdaLNZero`MLP 权重初始化为零, do đó初始为恒等映射──训练让模块逐渐偏离恒等映射,显著稳定深层变压器 扩散模型──

### 第 2 步: 微型 DiT(Step 2: Một DiT nhỏ)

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

### 第 3 步:整流流训练(Bước 3: Tập luyện dòng chảy được sửa chữa)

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

Với DDPM 噪音预测损失 (第 10 课)`epsilon`, và预测**速度** `epsilon - x_0`, theo đường thẳng nhập giá trị từ dữ liệu hướng đến tiếng ồn.

### 第 4 步: 欧拉采样器(Bước 4: mẫu Euler)

整流流是ODE──欧拉法 (Euler's Method) đơn giản nhất; đối với mô hình整流 tốt, thực hiện được gần như giống như các máy tìm kiếm cao cấp trên 20 bước.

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

Chỉ cần 20 bước. Đối với mô hình đã được đào tạo, nó có thể tạo ra một mẫu tương đương với 1000 bước DDPM.

### 第 5 步:端到端冒烟测试(Bước 5: kiểm tra khói cuối đến cuối)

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

Trong dữ liệu này sử dụng toàn bộ đào tạo dòng chảy`TinyDiT`❖ 500 bước sau, mẫu xuất hiện các mảng màu mờ mờ

## 实际使用(Tận dụng nó)

实际使用 FLUX / SD3 / Z-Image 生成图像时,`diffusers`Để cung cấp API thống nhất:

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

3行代码,`FLUX.1-schnell`4 bước tạo.`black-forest-labs/FLUX.1-dev`, có thể đạt được chất lượng cao hơn trong 20-30 bước cùng với CFG.

SD3 用法:

```python
pipe = StableDiffusion3Pipeline.from_pretrained(
    "stabilityai/stable-diffusion-3.5-large",
    torch_dtype=torch.bfloat16,
).to("cuda")
out = pipe(prompt, guidance_scale=3.5, num_inference_steps=28).images[0]
```

## 交付成果(Ship It)

本课产 出:

- `outputs/prompt-dit-model-picker.md`Theo chất lượng, độ chậm và sự chấp thuận, chọn giữa SD3 ̊ FLUX.1-dev ̊ FLUX.1-schnell ̊ Z-Image ̊ SD4 Turbo ̊
- `outputs/skill-rectified-flow-trainer.md`: viết bao gồm AdaLN DiT và EuroRa采样完整流训练循环.

## 练习(Các bài tập)

1. **（简单）**Trong tập hợp dữ liệu các khối hợp nhất được đào tạo trên mô tả trên TinyDiT 500 bước.
2. **（中等）**Bạn có thể học các loại nhúng拼接到时间嵌入,加入文本条件,按颜色划分10 斑块类──用类0、5、9 采样,验证颜色匹配──
3. **（困难）**Đối với phiên bản toàn dòng mạng cùng quy mô và phiên bản DDPM, tập luyện trên cùng một dữ liệu, tính toán khoảng cách tần suất giữa các mẫu sản xuất của nó, như là chỉ số gần như của FID.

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

## 延伸阅读(Vì tiếp tục đọc)

- [基于 Transformer 的可扩展扩散模型（Peebles 与 Xie，2023）](https://arxiv.org/abs/2212.09748): DiT 论文
- [扩展整流流 Transformer（Esser 等，SD3 论文）](https://arxiv.org/abs/2403.03206): MMDiT quy mô lớn với toàn bộ dòng chảy
- [FLUX.1 模型卡与技术报告（Black Forest Labs）](https://huggingface.co/black-forest-labs/FLUX.1-dev): hai dòng và một dòng
- [Z-Image：高效图像生成基础模型（2025）](https://arxiv.org/html/2511.22699v1)6B 单流 DiT
- [阐明扩散模型的设计空间（Karras 等，2022）](https://arxiv.org/abs/2206.00364): các loại mở rộng thiết kế cân nhắc
- [潜在一致性模型（Luo 等，2023）](https://arxiv.org/abs/2310.04378)LCM-LoRA  làm thế nào để thực hiện bốn bước
