# 局部重绘、扩图与图像编辑(Inpinting, Outpainting & Image Editing)

> 文生图创造新内容,局部重绘修复既有内容──在生产中,70%可计费图像工作是编辑:换背景、去标志、扩画布、重生一只手──局部重绘是扩散发挥价值的地方──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 8 · 07（潜空间扩散），阶段 8 · 08（ControlNet 与 LoRA）
**Time:** ~75 分钟

## 问题(O problema)

客户发来一张完美产品图,背景却有分散注意的招牌――你想抹掉招牌,剩余像素完全不变――不能从零文生图,否则颜色、光照、产品角度都会改变――你只想重新生成*掩码区域*,并让它遵循周围上下文――

É o que acontece com o desenho.

- **局部重绘（Inpainting）。**Re-generar os esconderijos internamente, mantendo as imagens externas.
- **扩图（Outpainting）。**重新生成掩码外部 (), reter interno (), reter o interior ().
- **图像编辑（Image Editing）。**Re-generar todo o gráfico, mas manter em conformidade com a estrutura do gráfico original.

2026  每条扩散流水线都提供局部重绘模式:Flux.1-Fill、Stable Diffusion Inpaint、SDXL-Inpaint、DALL-E 3 Edit──它们遵循相同的原理──

## 概念(O conceito)

![局部重绘：感知掩码的去噪，通过重新注入保留上下文](../assets/inpainting.svg)

### 朴素方法及其问题(A abordagem ingênua (e por que é errada))

带掩码运行标准文生图―― cada fase de amostragem, substituir a zona não-oculta da variação do volume de ruído da带带潜的变量为干净图像正向扩散后的结果―― pode ser usado, mas o efeito é diferente――边界伪影透, pois o modelo não sabe o que há na zona oculta――

### 专用局部重绘模型 (O modelo de pintura adequado)

O treinamento da U-Net, entrada de 4 para 9

```text
input = concat([ noisy_latent (4ch), encoded_image (4ch), mask (1ch) ], dim=channel)
```

 Extraway é um código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de

SD-Inpaint、SDXL-Inpaint、Flux-Fill 都采用这种9通道(或类似)输入──diffusers 提供`StableDiffusionInpaintPipeline`- Não.`FluxFillPipeline`- Não.

### SDEdit(Meng 等,2022):无需重训的编辑(SDEdit (Meng et al., 2022)  edição gratuita)

Para a fonte de aumento de ruído para um meio.`t`, e depois usar o novo "prop" para "reverso-chave"`t`运行到0──无需重训──起始 `t`Em保真度与创作自由间权衡:

- `t/T = 0.3`→                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             
- `t/T = 0.6`→ 中度编辑, conservar estrutura
- `t/T = 0.9`→ De quase puro ruído gerado, extremamente pouca retenção

### InstructPix2Pix(Brooks etc,2023)(InstructPix2Pix (Brooks et al., 2023))

Em`(input_image, instruction, output_image)`O modelo de distribuição é o modelo de distribuição de dados e de dados.

### RePaint(Lugmayr 等,2022)(RePaint (Lugmayr et al., 2022))

Conservar padrões de expansão incondicional. Em cada passo reatemptara, ocasionalmente salta para um estado maior de ruído e reproduz-se, evitando assim a falsa sombra da fronteira.

```figure
inpaint-mask-reinject
```

## 动手实现(Construir)

`code/main.py`Em cinco dimensões, implementamos um plano de re-desenho local de brinquedos em cinco dimensões. Nós treinamos o DDPM em cinco dimensões, cada amostra é composta por cinco pontos de subida de um dos dois.

### 第 1 步:五维 dados DDPM

```python
def sample_data(rng):
    cluster = rng.choice([0, 1])
    center = [-1.0] * 5 if cluster == 0 else [1.0] * 5
    return [c + rng.gauss(0, 0.2) for c in center], cluster
```

### 第 2 步:在全部五维上训练去噪器(Passo 2: denoiser de trem sobre todos os 5 dims)

標準 DDPM──网络对五维带噪音输入输出五维噪音预测──

### 第 3 步:推理时执行感知掩码的反向过程(Passo 3: na inferência, mascar-consciente inverso)

```python
def inpaint_step(x_t, mask, clean_image, alpha_bars, t, rng):
    # replace unmasked dims with a freshly noised version of the clean source
    a_bar = alpha_bars[t]
    for i in range(len(x_t)):
        if not mask[i]:
            x_t[i] = math.sqrt(a_bar) * clean_image[i] + math.sqrt(1 - a_bar) * rng.gauss(0, 1)
    # ...then run the normal reverse step on x_t
```

É um método simples, eficaz para brinquedos.

### 第 4 步: expand图(Passo 4: desenho)

O desenho é o desenho reproduzido de forma reversal: o desenho original não existe, o desenho original é o mesmo.

## 常见陷(Pitfalls)

- **接缝（Seams）。**朴素方法留下可见边界,因为 gradiente informação não pode atravessar os ossoquódos.
- **掩码泄漏（Mask Leakage）。**Condições de imagem não cobertas de diferença de qualidade regional ou de ruído, resultando em contaminação oculta.
- **CFG 与掩码大小交互。**Alto CFG aumentado mastroada irá produzir sobre e suplementos.
- **SDEdit 保真度断崖。**De`t/T = 0.5`Até`t/T = 0.6`É possível perder a identidade do sujeito.
- **提示词不匹配。**提示词应描述*整张*图像,而不仅仅是新内容──用一只猫坐在椅子,而不是一只猫──

## 实际应用(Use It)

| 任务 | 流水线 |
|------|----------|
| 移除物体，小掩码 | SD-Inpaint 或 Flux-Fill，标准提示词 |
| 替换天空 | SD-Inpaint + “日落时的蓝天” |
| 扩展画布 | SDXL 扩图模式（8px 羽化）或 Flux-Fill 配扩图掩码 |
| 重新生成手／脸 | SD-Inpaint，提示词重新描述主体，另加 ControlNet-Openpose |
| 改变一个区域的风格 | 在掩码区以 `t/T=0.5` 运行 SDEdit |
| “改成日落” | InstructPix2Pix 或 Flux-Kontext |
| 替换背景 | SAM 掩码 → SD-Inpaint |
| 超高保真 | 最难情况用 Flux-Fill 或 GPT-Image（托管） |

SAM(Meta's Segment Anything,2023)加扩散局部重绘,是 2026年背景移除流水线──SAM 2(2024)可处理视频──

## 交付成果(Enviá-lo)

保存 `outputs/skill-editing-pipeline.md` habilidades de recepção de imagens originais, editoriais, descrições, opções de desenho, e/ou SAM 提示), output: métodos de produção de desenhos, modelos, imagens e textos, e/ou modelos de desenho, bem como a qualidade de revisão e a qualidade de produção.

## 练习(Exercícios)

1. **简单。**Em`code/main.py`Quando a proporção de massa de material é variada de 0,2 para 0,8, a proporção de massa de material é igual à proporção de material de material de material de material de produção.
2. **中等。**实现 RePaint: cada 10 个反向步骤跳回 5 步 () 加噪),再再去噪──测掩码边缘的边界残差是否减小──
3. **困难。**Usando difusores de rosto abraçados em 20 个人的脸再生成任务上比较 SD 1.5 Inpaint + ControlNet-Openpose 和 Flux.1-Fill──分别为姿态遵循与身份保持打分──

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 局部重绘（Inpainting） | “填洞” | 重新生成掩码内部，保留外部像素。 |
| 扩图（Outpainting） | “扩画布” | 重新生成画布外部，保留内部。 |
| 9 通道 U-Net（9-channel U-Net） | “专用局部重绘模型” | 输入为 `noisy \| encoded-source \| mask` 的 U-Net。 |
| SDEdit | “带噪声等级的图生图” | 加噪至时间 `t`，用新提示词去噪。 |
| InstructPix2Pix | “纯文本编辑” | 在（图像、指令、输出）三元组上微调扩散。 |
| RePaint | “无需重训” | 反向过程周期性加噪，以减少接缝。 |
| SAM | “Segment Anything” | 通过点击或框选生成掩码，配合局部重绘。 |
| Flux-Kontext | “带上下文编辑” | 接收参考图与编辑指令的 Flux 变体。 |

## 生产说明:编辑流水线对延迟敏感(Nota de produção: edit pipelines são sensíveis à latência)

Users edit image time expectation backback is less than 5 seconds──L4 上 10242 的 30 步 SDXL-Inpaint 需要 3 至 4 秒,另有 SAM 掩码生成(约 200 ms) 和 VAE 编解码(合计约 500 ms)──生产角度看,它受首词元时间(Time to First Token,TTFT)而非吞吐量限制:批大小 1、低并发,应最小化每阶段:

- **SAM-H 较慢。**10242 下 SAM-H 约200 ms, SAM-ViT-B 约40 ms,质量损失小──SAM 2(视频) aumentar o tempo维开销,单图编辑不要使用它──
- **尽可能跳过编码。** `pipe.image_processor.preprocess(img)`编码为潜变量──若保持上次生成的潜变量(代编辑界面很常见),通过 `latents=...`Directamente, saltando por cima de uma vez.
- **掩码膨胀也影响吞吐量。**O pequeno escondido significa que a maior parte da U-Net para a propagação é desperdiçada, porque imagens não escondidas serão fixadas de qualquer maneira.`diffusers`de `StableDiffusionInpaintPipeline`始终运行完整 U-Net; apenas 9 通道专用局部重绘变体利用掩码计算──
- **Flux-Kontext 是 2025 年的答案。**Para o`(source_image, instruction)`单次前向传播,无独立掩码,无 SDEdit 噪声扫描──H100 上约1.5秒交付一次编辑──架构启示:合并阶段──

## 延伸阅读(Ler mais)

- [Lugmayr 等（2022）：RePaint：使用去噪扩散概率模型进行局部重绘（RePaint: Inpainting using Denoising Diffusion Probabilistic Models）](https://arxiv.org/abs/2201.09865)Não é necessário treinar.
- [Meng 等（2022）：SDEdit：使用随机微分方程引导图像合成与编辑（SDEdit: Guided Image Synthesis and Editing with Stochastic Differential Equations）](https://arxiv.org/abs/2108.01073)- Não, não.
- [Brooks、Holynski、Efros（2023）：InstructPix2Pix](https://arxiv.org/abs/2211.09800)O que é que é o que é?
- [Kirillov 等（2023）：分割一切（Segment Anything）](https://arxiv.org/abs/2304.02643)- Não, não.
- [Ravi 等（2024）：SAM 2：分割图像与视频中的一切（SAM 2: Segment Anything in Images and Videos）](https://arxiv.org/abs/2408.00714)O que é que se passa?
- [Hertz 等（2022）：通过交叉注意力控制实现提示词到提示词图像编辑（Prompt-to-Prompt Image Editing with Cross-Attention Control）](https://arxiv.org/abs/2208.01626)Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota:
- [Black Forest Labs（2024）：Flux.1-Fill 与 Flux.1-Kontext](https://blackforestlabs.ai/flux-1-tools/):2024 年間工具──
