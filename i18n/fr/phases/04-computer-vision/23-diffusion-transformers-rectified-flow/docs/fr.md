# 扩散 Transformer 与整流流(Transformateurs de diffusion et flux rectifié)

> U-Net n'est pas un secret de diffusion. Il sera transformé en Transformer, le son sera transformé en flux direct, il obtiendra SD3 ̊ FLUX ainsi que des modèles de tous types de textes de 2026 ̊.

**Type:** Learn + Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 10 课（扩散 DDPM），阶段 4 第 14 课（视觉 Transformer），阶段 7 第 02 课（自注意力）
**Time:** 约 75 分钟

## Objectifs d'apprentissage)

- 理从 U-Net DDPM(第 10 课) jusqu'à la diffusion Transformer (Diffusion Transformer,DiT)
- Expliquer le flux total: pourquoi le trajet direct entre le bruit et les données, que le modèle ne nécessite que 20 étapes et non 1000 étapes
- ¢ réaliser un cycle de formation de micro-Trip et de formation de flux complet, les deux ne dépassant pas 100 行
- À partir de l'architecture, paramètres et licence SD3 ✓ FLUX.1-dev✓ FLUX.1-schnell✓ Z-Image✓ Qwen-Image et autres variants

## 问题(Le problème)

Le modèle de probabilité de propagation du bruit de la U-Net pour le dégaugeur de bruit (DDPM) est conçu. Ce programme de prévision du bruit de la U-Net pour la période 2020-2023 a été piloté par le DDPM.

Les modèles de diagrammes les plus avancés de l'année 2026 sont déjà dépassés. Diffusion stable 3、FLUX、SD4、Z-Image、Qwen-Image、Hunyuan-Image ne sont pas utilisés par U-Net, mais utilisent DiT。SD3 et FLUX avec un flux complet (Relicted Flow) pour remplacer la régulation du bruit DDPM, la façon dont le bruit se déplace dans les données est droite, et la cohérence ou la dissipation des variables est réalisée à travers 1 à 4 étapes.

Cette transformation est importante car elle permet de contrôler la propagation de la production d'images, de suivre exactement les instructions, SD3/SD4  résoudre le texte et atteindre la vitesse de production nécessaire ⋅ comprendre le flux total de production, ⋅ comprendre la technologie d'images générées en 2026 ⋅

## 概念(Le concept)

### De l' U-Net à la transformateur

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

- **DiT**(Peebles et Xie, 2023): Utilisation de type ViT Transformer en cours de fonctionnement sur les blocs d'images de la taille de l'image.
- **多模态扩散 Transformer（MMDiT）**(SD3, Esser et autres, 2024): texte et images
- **FLUX**(Black Forest Labs, 2024): précédent N 个模块 adopter des deux flux similaires à SD3, suivi module assembler et partager le pouvoir, former un seul flux, pour améliorer l'efficacité de la profondeur.
- **Z-Image**(2025): 6B: Le défi de l'efficacité de la production de déchets à grande échelle

### Un passage pour comprendre le flux complet

DDPM va définir le processus de pré-orientation comme étant une équiva­tion différentielle stochastique, SDE,`x_t`Le processus inversé de l'apprentissage est un autre SDE, avec 1000 petits pas.

整流在干净数据和纯噪音之间 définition**直线插值**- Le numéro de la liste:

```math
x_t = (1 - t) \, x_0 + t \, \epsilon, \qquad t \in [0, 1]
```

训练网络预测速度 `v_theta(x_t, t) = epsilon - x_0`, c'est-à-dire le long de la ligne direct de données à la ligne direct de bruit`dx_t/dt`)。 en utilisant la vitesse de déplacement du bruit vers les données, le trajet est plus proche de la ligne droite, de sorte que le nombre de étapes de déplacement est beaucoup plus faible。

SD3 称其为**整流流匹配（Rectified Flow Matching）** FLUX、Z-Image adopte le même objectif que la plupart des modèles de 2026  La théorie typique est de 20-30 étapes de détermination, tandis que l'ancien système de DDPM nécessite 50 étapes ou plus pour le DDIM―蒸、турbo、schnell、LCM 变体 encore réduit à 1-4 étapes 

### AdaLN 条件注入(conditionnement AdaLN)

Je suis passé**自适应层归一化**Introduction à la période de prévision des conditions de classe ou de texte: selon les conditions`scale`Avec `shift`, dans l'application ultérieure de LayerNorm, le mode de configuration est plus simple, c'est le mode de configuration standard de la DiT moderne.

```
cond -> MLP -> (scale, shift, gate)
norm(x) * (1 + scale) + shift，随后乘以 gate 再做残差相加
```

### SD3 avec FLUX 的文本编码器(Encodeurs de texte dans SD3 et FLUX)

- **SD3**Utilisation de trois éditeurs de texte: deux CLIP 模型加 T5-XXL──嵌入拼接后作为文本条件送入图像流──
- **FLUX**Utilisez un CLIP-L avec T5-XXL.
- **Qwen-Image / Z-Image**变体使用与其基础大语言模型 (Large Language Model,LLM) à l'aide de codeurs de texte à l'écrit.

Le codeur de texte est l'une des principales raisons pour lesquelles le SD3/FLUX est plus important que le SD1.5 et ne contient que les paramètres de T5-XXL 4.7B.

### 无分类器引导仍然适用 (les instructions sans classifiateur sont toujours valides)

Le système de gestion de l'information et de l'information (CFPG) est un système de gestion de l'information et de l'information qui permet de mieux gérer les données et de mieux gérer les données.

### Une homogénéité, un Turbo, un Schnell et un LCM

Quatre noms expriment le même esprit: le modèle à plusieurs étapes lent se transformera en modèle à plusieurs étapes rapide.

- **潜在一致性模型（Latent Consistency Model，LCM）**: entraîner les étudiants à partir de l'état de l'intermédiaire`x_t`Un premier préavis`x_0`Il y a une autre.
- **SDXL Turbo / FLUX schnell**Le modèle de 1 à 4 étapes de l'entraînement à la lutte contre la propagation
- **SD Turbo**:将 OpenAI 风格一致性模型 (Modèle de cohérence) adapté à une éventuelle expansion.

Le nouveau modèle de production de service est également disponible en même temps avec un point de contrôle complet avec un changement rapide.

### 2026 年模型格局(Paysage modèle en 2026)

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

FLUX.1-schnell est en 2026 à la pointe de l'efficacité.

### Pourquoi cette transition est importante ?

Le DDPM et le U-Net sont efficaces, tandis que le DiT et le flux général**更好、更快、更易扩展**◊ qui ressemble à la traitement de langage naturel (NLP) du réseau circulaire du système nerveux (RNN) à Transformer: deux types d'architecture pour résoudre le même problème, mais Transformer peut se développer, aujourd'hui en charge du traitement.

```figure
cv3-rectified-flow
```

## 动手构建(Cachez-le)

### 第 1 步:带 AdaLN 的 DiT 模块(Étapes 1: Un bloc de DiT avec AdaLN)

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

`AdaLNZero`Le MLP 权重初始化为零, donc初始为恒等映射──训练让模块逐渐偏离恒等映射,显著稳定深层变压器 扩散模型──

### Deuxième étape: un petit coup de pouce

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

### 第 3 步:整流流训练(Étapes 3: Formation en flux rectifiée)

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

Comparaison: structure identique, objectif différent.`epsilon`, et prédiction**速度** `epsilon - x_0`, en continuant à insérer la valeur des données vers le bruit.

### 第 4 步: 欧拉采样器(Étapes 4: échantillonneur d'Euler)

Le modèle de traitement de l'ensemble est le plus simple (à l'instar de la méthode d'Euler), il est pratiquement le même que celui du solliciteur de haut niveau, en 20 étapes ou plus.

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

Il suffit de 20 étapes pour un modèle déjà formé, ce qui peut générer un échantillon équivalent à 1000 étapes DDPM.

### 第 5 步:端到端冒烟测试(Étapes 5: Test de fumée de bout en bout)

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

Dans ces données, utilisez l'entraînement de la circulation.`TinyDiT` 500 étapes, la production et la production sont en pleine couleur.

## 实际使用(Use It)

实际使用 FLUX / SD3 / Z-Image 生成图像时,`diffusers`Pour les fournir une API unifiée:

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

Je suis un homme.`FLUX.1-schnell`Quatre étapes de production:`black-forest-labs/FLUX.1-dev`, peut être obtenu de meilleure qualité en 20-30 étapes avec CFG 

SD3 UZ法:

```python
pipe = StableDiffusion3Pipeline.from_pretrained(
    "stabilityai/stable-diffusion-3.5-large",
    torch_dtype=torch.bfloat16,
).to("cuda")
out = pipe(prompt, guidance_scale=3.5, num_inference_steps=28).images[0]
```

## 交付成果(Envoyez-le)

Le programme de formation

- `outputs/prompt-dit-model-picker.md`Selon la qualité, la différence entre la mise en service et la mise en service, le choix est fait entre SD3 ̊ FLUX.1-dev ̊ FLUX.1-schnell ̊ Z-Image ̊ SD4 Turbo ̊.
- `outputs/skill-rectified-flow-trainer.md`: la rédaction contient le cycle de formation complet du flux de l'ADLN et de l'UE.

## 练习(Les exercices)

1. **（简单）**Dans le cadre de l'entraînement sur le synthèse des blocs de données, on peut comparer les échantillons générés à 5 ou 5 étapes de TinyDiT.
2. **（中等）**Pour les classes, il est possible d'apprendre les classes de type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type type
3. **（困难）**Pour la même taille de réseau, la version intégrale du flux et la version DDPM, en train de suivre les mêmes étapes sur les mêmes données, calculent la distance de frechette entre les échantillons générés, comme indicateur de rapprochement de la FID.

## 关键术语(Conditions clés)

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

## 延伸阅读(Profondir la lecture)

- [基于 Transformer 的可扩展扩散模型（Peebles 与 Xie，2023）](https://arxiv.org/abs/2212.09748)Le thème de la rédaction
- [扩展整流流 Transformer（Esser 等，SD3 论文）](https://arxiv.org/abs/2403.03206): MMDiT à grande échelle et flux total
- [FLUX.1 模型卡与技术报告（Black Forest Labs）](https://huggingface.co/black-forest-labs/FLUX.1-dev)Deuxièmement et uniquement
- [Z-Image：高效图像生成基础模型（2025）](https://arxiv.org/html/2511.22699v1):6B 单流 DiT
- [阐明扩散模型的设计空间（Karras 等，2022）](https://arxiv.org/abs/2206.00364): référence à la diffusion de conception
- [潜在一致性模型（Luo 等，2023）](https://arxiv.org/abs/2310.04378)LCM-LORA  comment mettre en œuvre les quatre étapes
