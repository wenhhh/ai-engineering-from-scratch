# 扩散 Transformador 与整流流(Transformadores de difusão e fluxo retificado)

> U-Net não é uma secção de expansão. Transformando-o, transformando a regulação do ruído em fluxo direto, obtemos SD3 ̊ FLUX e todos os tipos de modelos de vida de 2026 ̊.

**Type:** Learn + Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 10 课（扩散 DDPM），阶段 4 第 14 课（视觉 Transformer），阶段 7 第 02 课（自注意力）
**Time:** 约 75 分钟

## Objectivos de aprendizagem)

- 理从 U-Net DDPM(第 10 课) 扩散 Transformer(Diffusion Transformer,DiT)
- Explicar o fluxo total: por que o ruído e os dados são ligados a um modelo que precisa de 20 passos e não de 1000 passos
-  Realizar o ciclo de treinamento de micro-dietação e de fluxo total, entre os quais não há mais de 100
- De arquitetura, parametros e licenças SD3 ✓ FLUX.1-dev ✓ FLUX.1-schnell ✓ Z-Image ✓ Qwen-Image etc.

## 问题(O problema)

O modelo de probabilidade de expansão do ruído do U-Net para desinfectadores de ruído foi construído em base ao modelo de probabilidade de expansão do ruído do U-Net (DDPM) e foi orientado para o período de 2020-2023, produzindo uma difusão estável de 1,5 ̊2.1 e DALL-E 2 ̊.

Todos os modelos de gráficos mais avançados de 2026 já superaram-no. Estabilidade Diffusion 3、FLUX、SD4、Z-Image、Qwen-Image、Hunyuan-Image não usam U-Net, mas usam DiT。SD3 e FLUX também com o fluxo completo.

Esta transformação é importante, pois faz com que a expansão da geração de imagens se torne controlada, seguindo de forma precisa o que diz o texto, SD3/SD4 resolve a transmissão de texto e alcança a velocidade de produção necessária.

## 概念(O conceito)

### Do U-Net para o Transformador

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

- **DiT**(Peebles 与 Xie,2023): Usage in潜变量图像块上运行的类 ViT Transformer 替换 U-Net,通过自适应层归归一化(Adaptive Layer Normalization,AdaLN)
- **多模态扩散 Transformer（MMDiT）**(SD3,Esser etc,2024): texto e imagem
- **FLUX**(Black Forest Labs, 2024): primeiro N 个模块采用类似SD3的双流,后续模块拼接并共享权重,形成单流,以提高较深层的效率──
- **Z-Image**(2025): 6B 参数的高效单流 DiT, desafios 不惜代价扩大规模的思路──

### 一段话理解整流流(Retirado fluxo em um parágrafo)

DDPM vai definir o processo de avanço como "quadrado de ruído" (SDE),`x_t`逐渐被破坏──学习得到的反向过程是另一种SDE,用1000小步求解──

整流在干净数据和纯噪音之间定义**直线插值**- Não .

```math
x_t = (1 - t) \, x_0 + t \, \epsilon, \qquad t \in [0, 1]
```

训练网络预测速度 `v_theta(x_t, t) = epsilon - x_0`, ou seja, em direcção ao sentido anterior do caminho do ruído`dx_t/dt`O processo de construção de dados é muito mais rápido, mas o processo de construção de dados é muito mais rápido.

SD3 称其为**整流流匹配（Rectified Flow Matching）** FLUX、Z-Image adopta o mesmo objetivo com a maioria dos modelos de 2026  Tipicamente, o sistema DDPM requer 50 ̊s ou mais DDIM―蒸、турbo、schnell、LCM 变体, reduzindo ainda mais para 1-4 ̊s ⋅

### AdaLN 条件注入(AdaLN condicionamento)

DiT                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            **自适应层归一化**Introdução Tempo e categorias:`scale`Com`shift`, em LayerNorm 后应用──比 U-Net 特征级线性调制(Feature-wise Linear Modulation,FiLM)风格调制更简洁,是现代 DiT 的默认方案──

```
cond -> MLP -> (scale, shift, gate)
norm(x) * (1 + scale) + shift，随后乘以 gate 再做残差相加
```

### SD3 与 FLUX 的文本编码器(Encodadores de texto em SD3 e FLUX)

- **SD3**Utilize três textos em código: dois CLIP 模型加 T5-XXL──嵌入拼接后作为文本条件送入图像流──
- **FLUX**Use um CLIP-L, mais T5-XXL.
- **Qwen-Image / Z-Image**变体使用与其基础大语言模型 (Large Language Model, LLM)

文本编码器是SD3/FLUX 对于提示词推理远优于SD1.5 的重要原因――只有T5-XXL 就有4.7B 参数――

### 无分类器引导仍然适用 (a orientação sem classificador ainda é válida)

整流改变采样机,而不改变条件机制――无分类器引导(Classifier-Free Guidance,CFG) em treinamento com 10% 概率 丢弃文本,推理时混合条件与无条件预测, 整流中仍在相同的方式工作── maioria dos modelos de 2026 anos 引导系数为3.5-5,低于SD1.5的7.5,因为整流模型默认更严格遵循提示词──

### Uma致性、Turbo、Schnell e LCM ((Consistência, Turbo, Schnell, LCM)

Quatro nomes expressam o mesmo pensamento: vai ser um modelo de passo lento que se transforma em um modelo de passo pequeno e rápido.

- **潜在一致性模型（Latent Consistency Model，LCM）**: treinamento de estudantes de qualquer estado intermediário `x_t`一步预测最终 `x_0`- Não.
- **SDXL Turbo / FLUX schnell**O modelo de 1-4 passos de treinamento de resistência à dispersão
- **SD Turbo**O modelo de consistência é adaptado à potencial expansão.

Os novos modelos de produção de serviços serão fornecidos simultaneamente em todo o mundo.

### 2026 年模型格局(Paisagem modelo em 2026)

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

FLUX.1-schnell é 2026 ano de abertura de acordo com a seleção.

### Por que esta mudança é importante?

O DDPM e a U-Net são eficazes, enquanto o DiT e o fluxo total**更好、更快、更易扩展**◊ é similar ao natural linguagem de tratamento (NLP) de rede circular de neurônios (RNN) para Transformer:两种架构解决相同的问题, mas Transformer 能扩展,如今占据主导──2026年每篇图像、视频或三维生成论文都使用了DT 形态的去噪机,通常搭配整流目标──U-Net DDPM 现主要用于教学,如第十课──

```figure
cv3-rectified-flow
```

## 动手构建(Construir)

### 第 1 步:带 AdaLN 的 DiT 模块(Passo 1: Um bloco de DiT com AdaLN)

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

`AdaLNZero`O MLP 权重初始化为零, portanto初始为恒等映射──训练让模块逐渐偏离恒等映射,显著稳定深层变压器 扩散模型──

### 第 2 步:微型 DiT(Passo 2: Um pequeno DiT)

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

### 第 3 步:整流流训练(Passo 3: Treinamento de fluxo corrigido)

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

Comparar: estrutura mesma, objetivo diferente. Não há mais ruído prévio.`epsilon`, e pré-**速度** `epsilon - x_0`, ao longo da linha de inserção do valor dos dados para o ruído.

### 第 4 步: 欧拉采样器(Passo 4: amostragem de Euler)

O método de Euler é o mais simples; para um bom modelo de fluxo completo, praticamente igual ao de alta classe em 20 passos ou mais.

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

Apenas são necessários 20 passos. Para um modelo treinado, isso pode gerar uma amostra equivalente a 1000 passos DDPM.

### 第 5 步:端到端冒烟测试(Passo 5: Teste de fumaça de ponta a ponta)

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

Em todos estes dados , usem o treinamento de fluxo .`TinyDiT` 500 步后,采样输出应呈现淡淡的彩斑块──

## 实际使用(Use It)

实际使用 FLUX / SD3 / Z-Image 生成图像时,`diffusers`Para eles fornecer uma API única:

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

O que é que é?`FLUX.1-schnell`Quatro passos de produção:`black-forest-labs/FLUX.1-dev`, pode ser obtido em 20-30 passos com CFG de qualidade superior.

SD3 用法:

```python
pipe = StableDiffusion3Pipeline.from_pretrained(
    "stabilityai/stable-diffusion-3.5-large",
    torch_dtype=torch.bfloat16,
).to("cuda")
out = pipe(prompt, guidance_scale=3.5, num_inference_steps=28).images[0]
```

## 交付成果(Enviá-lo)

本课产出:

- `outputs/prompt-dit-model-picker.md`De acordo com o QAQQT, o SD3 é o primeiro sistema de turbo a ser utilizado na produção de turbo.
- `outputs/skill-rectified-flow-trainer.md`A redacção contém o ciclo de treinamento de AdaLN DiT e EuroRaception.

## 练习(Exercícios)

1. **（简单）**Em um conjunto de dados de pâncreas sintetizadas, a formação de MiniDiT 500 passos foi descrita acima.
2. **（中等）**Para o tempo de inserção, insira-se o texto, subdivide-se 10 pb por cor.
3. **（困难）**Para a versão de fluxo total da rede da mesma dimensão e a versão DDPM, a mesma quantidade de dados é utilizada para calcular a distância de freqüência entre as amostras geradas, como indicador de aproximação da FID.

## 关键术语(Condimentos-chave)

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

## 延伸阅读(Ler mais)

- [基于 Transformer 的可扩展扩散模型（Peebles 与 Xie，2023）](https://arxiv.org/abs/2212.09748)O que é isso?
- [扩展整流流 Transformer（Esser 等，SD3 论文）](https://arxiv.org/abs/2403.03206): MMDiT de grande dimensão
- [FLUX.1 模型卡与技术报告（Black Forest Labs）](https://huggingface.co/black-forest-labs/FLUX.1-dev): dois fluxos e um único
- [Z-Image：高效图像生成基础模型（2025）](https://arxiv.org/html/2511.22699v1)6B DiT
- [阐明扩散模型的设计空间（Karras 等，2022）](https://arxiv.org/abs/2206.00364)Referência:
- [潜在一致性模型（Luo 等，2023）](https://arxiv.org/abs/2310.04378)LCM-LORA  como implementar os quatro passos
