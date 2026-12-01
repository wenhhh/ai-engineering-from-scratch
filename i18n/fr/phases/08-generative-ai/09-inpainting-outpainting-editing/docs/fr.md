# 局部重绘、扩图与图像编辑(Image, peinture et édition d'images)

> 文生图创建新内容,局部重绘修改既有内容──生产中,70%可计费图像工作是编辑:换背景、去标志、扩画布、重生一只手──局部重绘是扩散发挥价值的地方──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 8 · 07（潜空间扩散），阶段 8 · 08（ControlNet 与 LoRA）
**Time:** ~75 分钟

## 问题(Le problème)

客户发来一张完美产品图,背景却有分散注意的招牌――你想抹掉招牌,剩余像素完全不变――不能从零文生图,否则颜色、光照、产品角度都会变――你只想重新生成*掩码区域*,并让它遵循周围上下文――

C'est le cas de la peinture.

- **局部重绘（Inpainting）。**Ré-générer le masque intérieur, conserver les images extérieures.
- **扩图（Outpainting）。**Ré-générer le masque extérieur, conserver l'intérieur.
- **图像编辑（Image Editing）。**Réconsidérer la totalité de l'image, mais maintenir la synthèse ou la structure de l'image originale.

2026 年間 每条扩散流水线都提供局部重绘模式:Flux.1-Fill、Stable Diffusion Inpaint、SDXL-Inpaint、DALL-E 3 Edit── elles suivent le même principe──

## 概念(Le concept)

![局部重绘：感知掩码的去噪，通过重新注入保留上下文](../assets/inpainting.svg)

### 朴素方法及其问题(L'approche naïve (et pourquoi elle est mauvaise))

带掩码运行标准文生图―― à chaque étape de la sélection, remplacer la zone non-masquée de la variable de la zone de bruit avec des images propres à la propagation postérieure.

### 专用局部重绘模型 (Le modèle de peinture approprié)

Après l'entraînement, U-Net, entre en ligne de 4 à 9.

```text
input = concat([ noisy_latent (4ch), encoded_image (4ch), mask (1ch) ], dim=channel)
```

 Extrême voie est une source d'image codée par l'AEE avec un seul canal de masque.  Entrenage à occuper une zone d'image, permettant au modèle de ne faire de bruit que dans la zone de masque.

SD-Inpaint、SDXL-Inpaint、Flux-Fill sont utilisés comme des diffuseurs`StableDiffusionInpaintPipeline`- Je suis là.`FluxFillPipeline`Il y a une autre.

### SDEdit(Meng 等,2022):无需重训的编辑(SDEdit (Meng et al., 2022)  édition gratuite)

Pour une source de bruit à un milieu.`t`, puis avec le nouveau mot sera inversé à partir de `t`运行到0──无需重训──起始 `t`Dans la vérité et la liberté de création:

- `t/T = 0.3`→                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             
- `t/T = 0.6`→ moyenne édition, conservation de la structure
- `t/T = 0.9`→ À partir de presque pur bruit généré, très peu de conservation source

### InstructPix2Pix(Brooks et autres, 2023)

Dans le`(input_image, instruction, output_image)`Il existe deux types de guidage sans classification (Classifier-Free Guidance, CFG) à la mesure de la taille: image, texte, texte.

### RePaint(Lugmayr 等,2022)

Maintenir un modèle de diffusion inconditionnelle. Dans chaque étape inverse, il saute parfois dans un état plus bruyant et se reproduit, évitant ainsi les faux-images de la frontière.

```figure
inpaint-mask-reinject
```

## 动手实现(Cachez-le)

`code/main.py`Nous avons entraîné le DDPM sur les données mixtes en cinq dimensions, chaque échantillon étant composé de cinq points de surfaces de l'une des deux dimensions.

### 第 1 步:五维 DDPM 数据(Étapes 1: 5-D Données DDPM)

```python
def sample_data(rng):
    cluster = rng.choice([0, 1])
    center = [-1.0] * 5 if cluster == 0 else [1.0] * 5
    return [c + rng.gauss(0, 0.2) for c in center], cluster
```

### 第 2 步: dans l'ensemble de 5 dimensions de formation de la machine à bruit

標準 DDPM──网络对五维带噪音输入输出五维噪音预测──

### 第 3 步:推理时执行感知掩码的反向过程(Étapes 3: à l'inférence, masque-conscient inverse)

```python
def inpaint_step(x_t, mask, clean_image, alpha_bars, t, rng):
    # replace unmasked dims with a freshly noised version of the clean source
    a_bar = alpha_bars[t]
    for i in range(len(x_t)):
        if not mask[i]:
            x_t[i] = math.sqrt(a_bar) * clean_image[i] + math.sqrt(1 - a_bar) * rng.gauss(0, 1)
    # ...then run the normal reverse step on x_t
```

C'est une méthode simple, efficace pour les jouets.

### 第 4 步: étendre la peinture

Le tableau est le repli de la zone de reversation du masque: le tableau neuf est pas en train d'exister, le tableau original est en train de remplir le reste.

## - Je suis en train de vous dire.

- **接缝（Seams）。**朴素方法留下可见边界,因为梯度信息不能跨越掩码──修复:掩码膨胀 8至16像素,或使用专用局部重绘模型──
- **掩码泄漏（Mask Leakage）。**条件图像未遮蔽区域质量差或有噪音,会污染掩码内生成──先去噪音或轻微模糊──
- **CFG 与掩码大小交互。**La hauteur du CFG augmente et la réduction du CFG diminue.
- **SDEdit 保真度断崖。**De `t/T = 0.5`À la`t/T = 0.6`On peut perdre l'identité du sujet.
- **提示词不匹配。**提示词应描述*整张*图像,而不仅仅是新内容──用一只猫坐在椅子上,而不是一只猫──

## 实际应用(Utilisez-le)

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

SAM(Meta's Segment Anything,2023) 加扩散局部重绘,是 2026 年背景移除流水线──SAM 2(2024)可处理视频──

## 交付成果(Envoyez-le)

保存 `outputs/skill-editing-pipeline.md` compétences de réception d'images originales  éditer des descriptions  choisir des images  ou des suggestions SAM ,  sortir: méthode de production de images  modèle de base  mesure CFG  image et texte  SDEdit-t ou mode de peinture de nouveau local, ainsi que la qualité de l'examen 

## 练习(Les exercices)

1. **简单。**Dans le`code/main.py`Le ratio de la densité de la surface sera modifié de 0,2 à 0,8... à quel ratio la densité de la surface sera-t-elle la même que celle de la production inconditionnelle?
2. **中等。**实现 RePaint: chaque 10 个反向步骤跳回 5 步 (à nouveau) 加噪,再再去噪──测掩码边缘的边界残差是否减小──
3. **困难。**Utilisation de diffuseurs faciaux embrasés en 20 个人的脸重生任务上比较 SD 1.5 Inpaint + ControlNet-Openpose 和 Flux.1-Fill──分别为姿态遵循与身份保持打分──

## 关键术语(Conditions clés)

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

## 生产说明:编辑流水线对延迟敏感(Note de production: les pipelines de modification sont sensibles à la latence)

Utilisateur éditer l'image en temps prévisible pour les 30 étapes SDXL-Inpaint 需3至4 secondes,另有 SAM 掩码生成(约200 ms) 和 VAE 编解码(合计约500 ms) 

- **SAM-H 较慢。**10242 下 SAM-H 约200 ms, SAM-ViT-B 约40 ms,质量损失小──SAM 2(视频) augmenter le temps维开销,单图编辑不要使用它──
- **尽可能跳过编码。** `pipe.image_processor.preprocess(img)`编码为潜变量──若保持上次生成的潜变量(代编辑界面很常见),通过 `latents=...`J'ai sauté une fois dans le VAE.
- **掩码膨胀也影响吞吐量。**Le petit masque signifie que la majeure partie du réseau U-net est gaspillée, car les images non masquées seront fixées de toute façon.`diffusers``StableDiffusionInpaintPipeline`始终运行完整 U-Net; seulement 9 通道专用局部重绘变体利用掩码计算──
- **Flux-Kontext 是 2025 年的答案。**Pour le`(source_image, instruction)`单次前向传播,无独立掩码,无 SDEdit 噪声扫描──H100 上约1.5秒交付一次编辑──架构启示:合并阶段──

## 延伸阅读(Profondir la lecture)

- [Lugmayr 等（2022）：RePaint：使用去噪扩散概率模型进行局部重绘（RePaint: Inpainting using Denoising Diffusion Probabilistic Models）](https://arxiv.org/abs/2201.09865): sans besoin de formation
- [Meng 等（2022）：SDEdit：使用随机微分方程引导图像合成与编辑（SDEdit: Guided Image Synthesis and Editing with Stochastic Differential Equations）](https://arxiv.org/abs/2108.01073)Je suis mort.
- [Brooks、Holynski、Efros（2023）：InstructPix2Pix](https://arxiv.org/abs/2211.09800):文本指令编辑──
- [Kirillov 等（2023）：分割一切（Segment Anything）](https://arxiv.org/abs/2304.02643)- C'est vrai.
- [Ravi 等（2024）：SAM 2：分割图像与视频中的一切（SAM 2: Segment Anything in Images and Videos）](https://arxiv.org/abs/2408.00714)Le film est en direct.
- [Hertz 等（2022）：通过交叉注意力控制实现提示词到提示词图像编辑（Prompt-to-Prompt Image Editing with Cross-Attention Control）](https://arxiv.org/abs/2208.01626)Attention: édition de niveau
- [Black Forest Labs（2024）：Flux.1-Fill 与 Flux.1-Kontext](https://blackforestlabs.ai/flux-1-tools/):2024 année de travail
