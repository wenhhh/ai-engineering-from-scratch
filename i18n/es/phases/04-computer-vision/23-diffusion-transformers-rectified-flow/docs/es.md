# 扩散 Transformer 与整流流(Transformadores de difusión y flujo rectificado)

> U-Net no es un segredo de expansión. Lo convertirá en un transformador, cambiará la regulación del ruido a un flujo directo, obtendrá SD3 ̊FLUX y todo tipo de modelos de gráficos de 2026 ̊.

**Type:** Learn + Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 10 课（扩散 DDPM），阶段 4 第 14 课（视觉 Transformer），阶段 7 第 02 课（自注意力）
**Time:** 约 75 分钟

## 学习目标 (Objetivos de aprendizaje)

- 理从U-Net DDPM(第 10 课) hasta la difusión Transformer(Difusión Transformer,DiT)
- Explicar el flujo completo: por qué el ruido y la línea directa entre datos, hacer que el modelo sólo necesita 20 pasos en lugar de 1000 pasos de la muestra
- 实现 micro-modules de DiT y ciclo de entrenamiento de flujo completo, entre los cuales no se superan las 100 r
- Desde la estructura, los parámetros y la licencia de la división SD3 ̊FLUX.1-dev ̊FLUX.1-schnell ̊Z-Image ̊Qwen-Image ̊etc.

## 问题(El problema)

Se construyó un modelo de probabilidad de expansión del ruido de los dispositivos de desinfección de ruido de la red U-D (DDPM) ⋅ Este conjunto de programas de U-Net ∙ beta 调度 ‧ predicción de la pérdida de ruido de la red U-D (DDPM) ⋅ condujo a la generación de la difusión estable 1.5 ̊2.1 y DALL-E 2 ⋅ en el período 2020-2023.

Todos los modelos de gráficos más avanzados de 2026 han superado el mismo. La difusión estable 3、FLUX、SD4、Z-Image、Qwen-Image、Hunyuan-Image no utiliza U-Net, sino que utiliza DiT。SD3 y FLUX también con el flujo completo.

Este cambio es importante, ya que hace que la generación de imágenes se haga controlable, exactamente siguiendo la palabra de instrucción, SD3/SD4  resolvió el texto 染, y alcanzó la velocidad de producción necesaria.

## 概念(El concepto)

### Desde U-Net hasta Transformer (De U-Net a Transformer)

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

- **DiT**(Peebles y Xie,2023): Usando en el bloque de imágenes de variación de tiempo en curso el tipo de Transformer ViT  sustituir U-Net, a través de la adaptación de la capa de regeneración 
- **多模态扩散 Transformer（MMDiT）**(SD3,Esser et al., 2024): texto y imágenes
- **FLUX**(Black Forest Labs, 2024): Primero N 个模块 adopta dos flujos similares a SD3, posterior módulos junta y comparte el peso, forma un solo flujo, para mejorar la eficiencia de la capa más profunda.
- **Z-Image**(2025): 6B 参数的高效单流 DiT, desafío 不惜代价扩大规模的思路──

### 一段话理解整流流(Corrituado flujo en un párrafo)

DDPM se definirá como el proceso de la ecuación diferencial estocástica, SDE,`x_t`El proceso de aprendizaje inverso es otro SDE, con 1000 pasos pequeños para resolverlo.

整流在干净数据和纯噪音之间定义**直线插值**¿Qué es esto ?

```math
x_t = (1 - t) \, x_0 + t \, \epsilon, \qquad t \in [0, 1]
```

训练网络预测速度   entrenamiento de la red`v_theta(x_t, t) = epsilon - x_0`, es decir, en la dirección anterior del camino del ruido directo a la información`dx_t/dt`)。 en la medida en que el tiempo se mueve de la velocidad de la distancia a la velocidad de la distancia, el volumen se mueve de la distancia a la velocidad de la distancia.

SD3 称其为**整流流匹配（Rectified Flow Matching）** FLUX、Z-Image adopta el mismo objetivo que la mayoría de los modelos de 2026  El modelo típico se considera de 20-30 ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊   ̊ ̊ ̊ ̊ ̊ ̊    ̊ ̊                                                                                       

### AdaLN 条件注入(AdaLN acondicionamiento)

DiT                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            **自适应层归一化**Introducción de tiempo y condiciones de texto: según condiciones de velocidad de pronóstico `scale`Con`shift`, en la aplicación posterior de LayerNorm ;; en comparación con U-Net, el estilo de la modulación lineal es más simple, es el estándar de DiT moderno.

```
cond -> MLP -> (scale, shift, gate)
norm(x) * (1 + scale) + shift，随后乘以 gate 再做残差相加
```

### SD3 y FLUX (en inglés)

- **SD3**Utiliza tres codificadores de texto: dos CLIP 模型加 T5-XXL──嵌入拼接后作为文本条件送入图像流──
- **FLUX**Utiliza un CLIP-L más T5-XXL.
- **Qwen-Image / Z-Image**变体使用与其基础大语言模型 (Large Language Model, LLM) 变体使用与其基础大语言模型 (Large Language Model, LLM) 变体使用与其基础大语言模型 (Large Language Model, LLM) 变体使用与其基础大语言模型 (Large Language Model, LLM) 变体使用与其基础大语言模型, LARG Language Model, LLM) 变体使用与其基础大语言模型, LARG Language Model, LLM) 变体使用与其基础大语言模型, LARG Language Model, LLM) 变体使用与其基础大语言模型, LARG Language Model, LLM) 变体对齐的自研文本编码器,

文本编码器 es SD3/FLUX para el argumento de la palabra es mucho mejor que SD1.5                                                                                                                                                                                                                                                   

### 无分类器引导仍然适用 (la guía sin clasificador todavía es válida)

整流改变采样机,而不改变条件机制――无分类器引导(Classifier-Free Guidance,CFG) en el entrenamiento con un 10% de probabilidad de abandonar el texto, de sugerir condiciones mezcladas con predicción incondicional, sigue trabajando de la misma manera en el total ∼ la mayoría de los modelos de 2026 años de orientación de 3.5-5, inferior a 7.5 de SD1.5 porque el modelo de total flujo se ha adoptado con más rigor a seguir las instrucciones ∼

### Una致性、Turbo、Schnell y LCM(Consistencia, Turbo, Schnell, LCM)

Cuatro nombres expresan la misma idea: el modelo de pasos más lentos se transforma en el modelo de pasos más pequeños más rápidos.

- **潜在一致性模型（Latent Consistency Model，LCM）**: entrenar al estudiante desde cualquier estado intermedio `x_t`Una etapa de previo final`x_0`¿Qué es eso?
- **SDXL Turbo / FLUX schnell**• Modelo de 1 a 4 pasos de entrenamiento en la lucha contra la expansión
- **SD Turbo**El modelo de coherencia se adapta a la posible expansión.

El nuevo modelo de producción de servicio se ofrecerá a la vez  completa calidad puntos de inspección con turbo / ráp variación。Schnell es alemán快, para el nombre de Black Forest Labs, funcionamiento 1-4 pasos, adaptado a la corriente de agua real──

### 2026 年模型格局(Paisaje modelo en 2026)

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

FLUX.1-schnell es 2026 años de apertura. Z-Image está en la vanguardia de la eficiencia.

### ¿Por qué este cambio de fase es importante?

DDPM y U-Net son eficaces, mientras que DiT y**更好、更快、更易扩展**◊ este similar a la lengua natural de procesamiento (NLP) de red de circuitos nerviosos (RNN) a Transformer:两种架构解决相同问题, pero Transformer 能扩展,如今占据主导── 2026年每篇图像、视频或三维生成论文都使用了DiT 形态的去噪器,通常搭配整流目标──U-Net DDPM 现主要用于教学,如第十课──

```figure
cv3-rectified-flow
```

## 动手构建(Construirlo)

### 第 1 步:带 AdaLN 的 DiT 模块(Pase 1: Un bloque de DiT con AdaLN)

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

`AdaLNZero`El MLP 权重初始化为零, por lo tanto,初始为恒等映射──训练让模块逐渐偏离恒等映射,显著稳定深层变压器 扩散模型──

### Paso 2: Un pequeño DiT)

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

### Paso 3: Entrenamiento de flujo rectificado)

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

Comparación: estructura misma, objetivo diferente.`epsilon`, y el previo**速度** `epsilon - x_0`, en línea directa, el valor de los datos se dirige al ruido.

### Se trata de un proyecto de investigación que se desarrolla en el ámbito de la investigación y la investigación.

El método de Euler es el más simple; para entrenar un buen modelo de flujo completo, es casi igual de exacto en 20 pasos o más.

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

Sólo se necesitan 20 pasos. Para el modelo entrenado, esto puede generar una muestra equivalente a 1000 pasos DDPM.

### Paso 5: Prueba de humo de extremo a extremo)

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

En estos datos, usar el entrenamiento de todo el flujo.`TinyDiT`500 pasos después, la muestra de la salida se presenta en manchas de color

## 实际使用(Use It)

实际使用 FLUX / SD3 / Z-Image 生成图像时,`diffusers`Para ellos proporcionar una API unificada:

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

¿Qué es eso?`FLUX.1-schnell`Cuatro pasos de generación:`black-forest-labs/FLUX.1-dev`, puede obtener una calidad superior en 20-30 pasos junto con CFG.

SD3 UZ法:

```python
pipe = StableDiffusion3Pipeline.from_pretrained(
    "stabilityai/stable-diffusion-3.5-large",
    torch_dtype=torch.bfloat16,
).to("cuda")
out = pipe(prompt, guidance_scale=3.5, num_inference_steps=28).images[0]
```

## 交付成果(Envío)

本课产 出:

- `outputs/prompt-dit-model-picker.md`Según el contenido de la versión, el sistema de turbo SD3 ̊ FLUX.1-dev ̊ FLUX.1-schnell ̊ Z-Image ̊ SD4 Turbo ̊ se puede seleccionar.
- `outputs/skill-rectified-flow-trainer.md`El texto contiene un ciclo de entrenamiento completo de la AdaLN DiT y de la EuroActive.

## 练习(Ejercicios)

1. **（简单）**En el conjunto de datos de la composición de las placas de formación, se describen los 500 pasos de TinyDiT.
2. **（中等）**Se puede aprender clases de inserción en el tiempo de inserción, incluir condiciones de texto, dividir por color 10 pbcs de clases.
3. **（困难）**Para la versión de flujo total de la misma red y la versión de DDPM, en el mismo dato se entrenan los mismos pasos, calcula la distancia de frecuencia entre la muestra de generación, como indicador de aproximación de la FID.

## 关键术语(Términos clave)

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

## 延伸阅读(Lea más)

- [基于 Transformer 的可扩展扩散模型（Peebles 与 Xie，2023）](https://arxiv.org/abs/2212.09748)El artículo de la Comisión
- [扩展整流流 Transformer（Esser 等，SD3 论文）](https://arxiv.org/abs/2403.03206): MMDiT de gran tamaño y flujo total
- [FLUX.1 模型卡与技术报告（Black Forest Labs）](https://huggingface.co/black-forest-labs/FLUX.1-dev): Duos flujos y un solo flujo
- [Z-Image：高效图像生成基础模型（2025）](https://arxiv.org/html/2511.22699v1):6B 单流 DiT
- [阐明扩散模型的设计空间（Karras 等，2022）](https://arxiv.org/abs/2206.00364): Referencia de los diferentes tipos de diseño
- [潜在一致性模型（Luo 等，2023）](https://arxiv.org/abs/2310.04378)El LCM-LORA  Cómo lograr los cuatro pasos
