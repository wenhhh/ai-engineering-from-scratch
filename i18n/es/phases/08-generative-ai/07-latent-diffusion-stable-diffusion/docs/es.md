# 潜空间扩散与稳定扩散 (difusión latente y difusión estable)

> En 512×512 图像上做像素空间扩散,计算浪费堪称灾难──Rombach等(2022) note, generar imágenes no necesita todas las 786k 维, sólo necesita suficiente para expresar la dimensión de la estructura, el resto de la parte se entrega a un soltero solucionador── en VAE 潜空间里运行扩散, esta idea es la Estable Diffusion──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 8 · 02（VAE），阶段 8 · 06（DDPM），阶段 7 · 09（视觉 Transformer）
**Time:** ~75 分钟

## 问题(El problema)

5122 像素空间扩散 significa U-Net 处理形状为 `[B, 3, 512, 512]`En la actualidad, el número de imágenes en la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de datos de la red de datos de datos de la red de datos de datos de la red de datos de datos de la red de datos de datos de la red de datos de datos de datos de la red de datos de datos de datos de la red de datos de datos de datos de datos de la red de datos de datos de datos de datos de la red de datos de datos de datos de datos de datos de la red de datos de datos de datos de datos de la red de datos de datos de datos de datos de datos de la red de datos de datos de datos de datos de datos de la red de datos de datos de datos de datos de la red de datos de datos de datos de datos de datos de la red de datos de datos de datos de datos de datos de la red de datos de datos de datos de datos de la red de datos de datos de datos de datos de datos de datos de datos de la red de datos de datos de datos de datos de datos de la red de datos de datos de la red de datos de datos de datos de datos de datos de la red de datos de datos de la red de datos de datos de datos de datos de datos de la red de datos de datos de datos de datos de datos de la red de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de la red de datos de datos de datos de datos de datos de la red de datos de datos de la red de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de

La mayoría de los puntos de vuelo se encuentran en la red, estos altos frecuencias de la red pueden ser comprimidos por los cambios en el código de la red.

Es el sistema de difusión estable. SD 1.x/2.x con 860M U-Net  Tratamiento `64×64×4`潜变量,SDXL Us 2.6B U-Net 处理 `128×128×4`,SD3 va a U-Net 换成带流匹配(Flow Matching) de la difusión Transformer,DiT) ――Flux.1-dev(Black Forest Labs, 2024) proporcionan 12B 参数 DiT-MMDiT── todos funcionan en la misma dos fases sobre la base。

## 概念(El concepto)

![潜空间扩散：VAE 压缩与潜空间内的扩散](../assets/latent-diffusion.svg)

**两个阶段，分别训练。**

1. **阶段 1：VAE。**编码器   codificador  codificador$E(x) \to z$, descifrador $D(z) \to x$△ Objetivo de compresión: cada espacio轴下采样 8 倍, volver a ajustar la ruta, hacer que el potencial de variación total sea aproximadamente 1/16 del número de imágenes.$z$过高斯,因为无需从 $z$精确采样) ∼ Siempre participe en el entrenamiento de lucha contra la pérdida, hacer que la imagen sea clara―

2. **阶段 2：在 $z$ 上扩散。**¿ Qué ?$z = E(x_{\text{real}})$视为数据, entrenamiento U-Net(o DiT) por $z_t$El ruido.$z_0$, re- orden $x = D(z_0)$¿Qué es eso?

**文本条件（Text Conditioning）。**额外两个组件──结文本编码器(SD 1.x 用 CLIP-L,SD 2/XL 用 CLIP-L+OpenCLIP-G,SD3 和流x 用 T5-XXL)──交叉注意力(Cross-attention) 注入: cada U-Net 块接收 `[Q = image features, K = V = text tokens]`并混合──词元(Token) es el único camino para influir en el texto de las imágenes.

**损失函数与第 06 课完全相同。**También en el DDPM/流匹配均差 (MSE) sobre el ruido, sólo se cambia el dominio de datos.

## 架构变体(variantes de arquitectura)

| 模型 | 年份 | 骨干 | 潜变量形状 | 文本编码器 | 参数 |
|-------|------|----------|--------------|--------------|--------|
| SD 1.5 | 2022 | U-Net | 64×64×4 | CLIP-L（77 词元） | 860M |
| SD 2.1 | 2022 | U-Net | 64×64×4 | OpenCLIP-H | 865M |
| SDXL | 2023 | U-Net + 精修器（Refiner） | 128×128×4 | CLIP-L + OpenCLIP-G | 2.6B + 6.6B |
| SDXL-Turbo | 2023 | 蒸馏模型 | 128×128×4 | 同上 | 1 至 4 步采样 |
| SD3 | 2024 | 多模态 DiT（Multimodal DiT，MMDiT） | 128×128×16 | T5-XXL + CLIP-L + CLIP-G | 2B / 8B |
| Flux.1-dev | 2024 | MMDiT | 128×128×16 | T5-XXL + CLIP-L | 12B |
| Flux.1-schnell | 2024 | 蒸馏 MMDiT | 128×128×16 | T5-XXL + CLIP-L | 12B，1 至 4 步 |

趋势: utilizar DiT 替换U-Net(在潜变量图块上运行Transformer), ampliar文本编码器(T5 在提示词遵循上优于CLIP),增加潜变量通道(4 → 16 为更多细节留出空间)

```figure
noise-schedule
```

## 动手实现(Construirlo)

`code/main.py`En la segunda clase DDPM se utiliza para la demostración de un codificador fijo 0.5 veces más reducido y su operación opuesta a la misma.

### Sección 1: codificador y decodificador

```python
def encode(x):    return x * 0.5          # toy "compression" to smaller scale
def decode(z):    return z * 2.0
```

En la enseñanza, este lineal de la maquetación es suficiente para explicar la difusión en$z$Por lo tanto, no hay necesidad de preocuparse por el espacio de datos original.

### Sector de la industria`z`空间扩散(Pase 2: difusión en el espacio z)

Los datos que se ven en la red son los mismos que los datos de la DDPM de la clase 06  $z = E(x)$ 采样 $z_0$后, usar $D(z_0)$¿Qué pasa?

### Sección 3: Guía sin clasificador)

                                                                                                                                                                                                                                                              $\epsilon_{\text{cond}}$Con$\epsilon_{\text{uncond}}$, y luego:

```python
eps_cfg = (1 + w) * eps_cond - w * eps_uncond
```

$w = 0$Se trata de un proyecto de investigación que se desarrolla en el ámbito de la salud.$w = 3$Es un valor de seguridad.$w = 7+$Se trata de un proyecto de investigación que se desarrolla en el sector de la energía.

### Paso 4: Condicionamiento de texto (concepto, no código))

Us结文编码器的输出替换类别标签──通过交叉注意力将文本嵌入输入U-Net:

```python
h = h + CrossAttention(Q=h, K=text_embed, V=text_embed)
```

Esta es la única diferencia de materia entre el modelo de expansión y la difusión estable.

## 常见陷(Pitras)

- **VAE 尺度不匹配。**SD 1.x VAE 编码后应用缩放常量`scaling_factor ≈ 0.18215`(..) olvidar que permitirá a U-Net entrenar en las variaciones potenciales de un error grave.
- **文本编码器静默出错。**SD3  necesita al menos 128 词元的 T5-XXL, regresar sólo CLIP 会损失信息──务必检查 `use_t5=True`,否则提示词保真度骤降。
- **混用潜空间。**SDXL、SD3、Flux utiliza diferentes VAE。 en SDXL 潜变量上训练的低秩适配(Low-Rank Adaptation,LoRA) no puede utilizarse en SD3。Hugging Face difusores 0.30+ 拒绝加载不匹配检查点。
- **CFG 太高。** `w > 10`产生过和、油图像,过拟提示词而牺牲多样性──最佳区间为 `w = 3-7`¿Qué es eso?
- **负向提示词泄漏。**空负向提示词变成空词元;有内容的负向提示词成为 $\epsilon_{\text{uncond}}$                                                                                                                                                                                                                                                              

## 实际应用(Use It)

2026 años de producción tecnológica:

| 目标 | 推荐骨干 |
|--------|----------------------|
| 窄领域、成对数据、从零训练模型 | SDXL 微调（LoRA／全量），交付最快 |
| 开放领域文生图、开放权重 | Flux.1-dev（12B，Apache／非商业）或 SD3.5-Large |
| 最快推理、开放权重 | Flux.1-schnell（1 至 4 步，Apache）或 SDXL-Lightning |
| 最佳提示词遵循、托管 | GPT-Image／DALL-E 3（仍然）、Midjourney v7、Imagen 4 |
| 编辑工作流 | Flux.1-Kontext（2024 年 12 月），原生接收图像与文本 |
| 研究、基线 | SD 1.5，虽旧但研究充分 |

## 交付成果(Envío)

保存 `outputs/skill-sd-prompter.md` habilidades de recepción de texto 提示词与目标风格,输出:模型与检查点、CFG 尺度、采样器、负向提示词、分辨率、可选 ControlNet/IP-Adapter 组合,以及逐步质量检查清单──

## 练习(Ejercicios)

1. **简单。**¿Cómo se puede usar ?$w \in \lbrace 0, 1, 3, 7, 15 \rbrace$运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py`, según el tipo de registro de muestras de valor medio.$w$¿La media de la categoría de valores de diferencia y superado de la media de datos reales?
2. **中等。**¿Ha cambiado la calidad del muestreo en la nueva variante?
3. **困难。**Usar difusores  configurar verdad verdadero Estable difusión 推理:加载 `sdxl-base`,CFG=7,运行 30 个 Euler 步并计时时――再换成 `sdxl-turbo`,4 步、CFG=0── el mismo objeto、 diferente calidad, descripción de cambios及 causas──

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 第一阶段（First Stage） | “VAE” | 训练好的编码器与解码器，将 512² 压缩为 64²。 |
| 第二阶段（Second Stage） | “U-Net” | 潜空间上的扩散模型。 |
| CFG | “引导尺度” | $(1+w) \cdot \epsilon_{\text{cond}} - w \cdot \epsilon_{\text{uncond}}$；调节条件强度。 |
| 空词元（Null Token） | “空提示词嵌入” | 用于 $\epsilon_{\text{uncond}}$ 的无条件嵌入。 |
| 交叉注意力（Cross-attention） | “文本进入的方式” | 每个 U-Net 块将文本词元作为 K 和 V 进行注意力计算。 |
| DiT | “扩散 Transformer” | 用潜变量图块上的 Transformer 替代 U-Net，扩展性更好。 |
| MMDiT | “多模态 DiT” | SD3 架构，文本与图像流通过联合注意力交互。 |
| VAE 缩放因子（VAE Scaling Factor） | “魔法数字” | 潜变量除以约 5.4，让扩散在单位方差空间运行。 |

## 生产说明:在 8GB 消费级 GPU 上运行 Flux-12B(Nota de producción: ejecutar Flux-12B en una GPU de consumo de 8GB)

参考流集是我只有消费级GPU,能交付吗?的典型方案──技巧是将生产推理文献中的同一套调节方法应用到扩散 DiT:

1. **错峰加载（Staggered Loading）。**Flux tiene cuatro sin necesidad de permanecer en la misma red: T5-XXL 文本编码器(fp32 约 10 GB) CLIP-L(小) 、12B MMDiT, así como VAE──先编码提示词,*删除*编码器,加载 DiT,去噪,*删除* DiT,再加载 VAE 解码──消费级 8GB GPU 每次只能容纳一个阶段──
2. **通过 bitsandbytes 做 4 位量化（Quantization）。**T5 编码器和 DiT 都使用 `BitsAndBytesConfig(load_in_4bit=True, bnb_4bit_compute_dtype=torch.bfloat16)` la cantidad de datos de la memoria se redujo 8 veces; según Aritra's基准测试 (en inglés), la cantidad de datos de la memoria se redujo 8 veces.
3. **CPU 卸载（CPU Offload）。** `pipe.enable_model_cpu_offload()`随着前向传播自动在CPU与GPU 间交换模块──延迟增加10%至20%,但让流水线可运行──

Inner Memory: 量化 T5 为`10 GB T5 / 8 = 1.25 GB`, para medir el`12 B params × 0.5 bytes = ~6 GB`,另加激活──用 stas00 的术语,这是张量并行(Tensor Parallelism,TP) =1 推理的极端形形:无模型并行,量化到极致──生产会在 H100 上运行 TP=2 或 TP=4;单台开发笔记本则使用此方案──

## 延伸阅读(Lea más)

- [Rombach 等（2022）：使用潜空间扩散模型合成高分辨率图像（High-Resolution Image Synthesis with Latent Diffusion Models）](https://arxiv.org/abs/2112.10752):Difusión estable:
- [Podell 等（2023）：SDXL：改进潜空间扩散模型以合成高分辨率图像（SDXL: Improving Latent Diffusion Models for High-Resolution Image Synthesis）](https://arxiv.org/abs/2307.01952)¿Qué es esto?
- [Peebles 与 Xie（2023）：使用 Transformer 的可扩展扩散模型（Scalable Diffusion Models with Transformers，DiT）](https://arxiv.org/abs/2212.09748)¿Qué es eso?
- [Esser 等（2024）：扩展整流流 Transformer 以合成高分辨率图像（Scaling Rectified Flow Transformers for High-Resolution Image Synthesis）](https://arxiv.org/abs/2403.03206)El número de personas que participan en el programa de trabajo es de:
- [Ho 与 Salimans（2022）：无分类器扩散引导（Classifier-Free Diffusion Guidance）](https://arxiv.org/abs/2207.12598)¿Qué es eso?
- [Labs（2024）：Flux.1，Black Forest Labs 公告（Black Forest Labs announcement）](https://blackforestlabs.ai/announcing-black-forest-labs/):Flux.1 系列。
- [Hugging Face Diffusers 文档](https://huggingface.co/docs/diffusers/index)En el caso de los puntos de control mencionados anteriormente, el número de puntos de control es de 1.
