# 潜空间扩散与稳定扩散(La diffusion latente et la diffusion stable)

> Dans les images 512×512                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 8 · 02（VAE），阶段 8 · 06（DDPM），阶段 7 · 09（视觉 Transformer）
**Time:** ~75 分钟

## 问题(Le problème)

5122 像素空间扩散 signifie U-Net 处理形状为 `[B, 3, 512, 512]`Le nombre de pages de l'U-Net est de 500 millions de pages. Chaque étape de la mise en page nécessite environ 100 GFLOPS.

Le nombre de points de chargement est réduit à un niveau de 1 à 6 fois par rapport à la taille de l'U-Net.

C'est le système de diffusion stable. SD 1.x/2.x avec 860M U-Net  traitement `64×64×4`潜变量,SDXL avec 2.6B U-Net 处理 `128×128×4`,SD3 va U-Net 换成带流匹配(Flow Matching) de Transformer de diffusion(Diffusion Transformer,DiT)。Flux.1-dev(Black Forest Labs,2024) fournissent 12B 参数 DiT-MMDiT── elles fonctionnent toutes sur la même base de deux étapes。

## 概念(Le concept)

![潜空间扩散：VAE 压缩与潜空间内的扩散](../assets/latent-diffusion.svg)

**两个阶段，分别训练。**

1. **阶段 1：VAE。**编码器 $E(x) \to z$, décodeur $D(z) \to x$△ Objet de contraction: chaque espace axé sous la forme de 8 fois, réajustez la voie, rendant le potentiel de variation total de taille d'environ 1/16 du nombre de images.$z$Il est trop haut, parce qu'il n'y a pas besoin de lui.$z$精确采样) 常加入对抗损失训练,使解码图像清晰──

2. **阶段 2：在 $z$ 上扩散。**Il va$z = E(x_{\text{real}})$视为数据, entraînement U-Net$z_t$Pour les autres, il est nécessaire de faire des recherches.$z_0$, re ordonner$x = D(z_0)$Il y a une autre.

**文本条件（Text Conditioning）。**额外两个组件──结文本编码器(SD 1.x 用 CLIP-L,SD 2/XL 用 CLIP-L+OpenCLIP-G,SD3 和流x 用 T5-XXL)──交叉注意力(Cross-attention) 注入:每个 U-Net 块接收 `[Q = image features, K = V = text tokens]`Il est également possible de modifier le texte en utilisant des mots et des expressions.

**损失函数与第 06 课完全相同。**Il est également possible de modifier le DDPM/RPG de la zone de bruit.

## 架构变体(variantes d'architecture)

| 模型 | 年份 | 骨干 | 潜变量形状 | 文本编码器 | 参数 |
|-------|------|----------|--------------|--------------|--------|
| SD 1.5 | 2022 | U-Net | 64×64×4 | CLIP-L（77 词元） | 860M |
| SD 2.1 | 2022 | U-Net | 64×64×4 | OpenCLIP-H | 865M |
| SDXL | 2023 | U-Net + 精修器（Refiner） | 128×128×4 | CLIP-L + OpenCLIP-G | 2.6B + 6.6B |
| SDXL-Turbo | 2023 | 蒸馏模型 | 128×128×4 | 同上 | 1 至 4 步采样 |
| SD3 | 2024 | 多模态 DiT（Multimodal DiT，MMDiT） | 128×128×16 | T5-XXL + CLIP-L + CLIP-G | 2B / 8B |
| Flux.1-dev | 2024 | MMDiT | 128×128×16 | T5-XXL + CLIP-L | 12B |
| Flux.1-schnell | 2024 | 蒸馏 MMDiT | 128×128×16 | T5-XXL + CLIP-L | 12B，1 至 4 步 |

趋势: utiliser le DiT 替换 U-Net(在潜变量图块上运行Transformer), étendre le texte编码器(T5 在提示词遵循上优于CLIP),增加潜变量通道(4 → 16 为更多细节留出空间)

```figure
noise-schedule
```

## 动手实现(Cachez-le)

`code/main.py`En cours de formation, le programme de formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation en sci en sci en sci en sci sci sci en sci sci sci sci sci sci sci sci sci sci sci sci sci sci sci sci sci sci sci sci sci sci sci sci sci sci sci sci sci sci sci sci sci sci sci sci sci sci sci sci sci sci sci sci sci sci sci sci sci sci sci sci

### 第 1 步:编码器与解码器(Étapes 1: codeur/décodeur)

```python
def encode(x):    return x * 0.5          # toy "compression" to smaller scale
def decode(z):    return z * 2.0
```

En effet, les élèves ont une bonne formation.$z$Il y a des choses qui ne sont pas à l'origine de la vie.

### Deuxième étape:`z`空间扩散(Étapes 2: diffusion dans l'espace z)

Les données vues sur le réseau sont les mêmes que celles du DDPM.$z = E(x)$- Je suis un homme.$z_0$后,用 $D(z_0)$Je suis désolé.

### 第 3 步:无分类器引导(Étapes 3: guide sans classifiateur)

                                                                                                                                                                                                                                                              $\epsilon_{\text{cond}}$Avec $\epsilon_{\text{uncond}}$Puis:

```python
eps_cfg = (1 + w) * eps_cond - w * eps_uncond
```

$w = 0$Précédent:$w = 3$est de valeur garantie,$w = 7+$Il y a aussi des échanges de données.

### 第 4 步:文本条件,概念而非代码(Étapes 4: conditionnement du texte (concept, pas code))

Utilisation de l'étiquette de type de type de fichier de type de fichier de type de fichier de type de fichier de type de fichier de type de fichier de type de fichier de type de fichier de type de fichier de type de fichier de type de fichier de type de fichier de type de fichier de type de fichier de type de fichier de type de fichier de type de fichier de type de fichier de type de fichier de type de fichier de type de fichier de type de fichier de type de fichier de type de fichier de type de fichier de type de fichier de type de fichier de type de fichier de type de fichier de type de fichier de type de fichier de type de fichier de type de fichier de type de fichier de type de fichier U-Net.

```python
h = h + CrossAttention(Q=h, K=text_embed, V=text_embed)
```

C'est la seule différence de nature entre le modèle de diffusion et la diffusion stable.

## - Je suis en train de vous dire.

- **VAE 尺度不匹配。**SD 1.x VAE 编码后应用缩放常量`scaling_factor ≈ 0.18215`Il faut oublier que cela permettra à U-Net de s'entraîner sur les variables potentielles de la différence grave d'erreur.
- **文本编码器静默出错。**SD3  nécessite au moins 128 词元 T5-XXL, retour seulement CLIP 会损失信息──必查`use_t5=True`,否则提示词保真度骤降──
- **混用潜空间。**SDXL、SD3、Flux Utilisation de différents VAE。
- **CFG 太高。** `w > 10`产生过和、油图像,过拟提示词而牺牲多样性──最佳区间为`w = 3-7`Il y a une autre.
- **负向提示词泄漏。**空负向提示词成为空词元;有内容的负向提示词成为 $\epsilon_{\text{uncond}}$Il y a des sources d'eau qui sont silencieuses.

## 实际应用(Utilisez-le)

2026: année de production

| 目标 | 推荐骨干 |
|--------|----------------------|
| 窄领域、成对数据、从零训练模型 | SDXL 微调（LoRA／全量），交付最快 |
| 开放领域文生图、开放权重 | Flux.1-dev（12B，Apache／非商业）或 SD3.5-Large |
| 最快推理、开放权重 | Flux.1-schnell（1 至 4 步，Apache）或 SDXL-Lightning |
| 最佳提示词遵循、托管 | GPT-Image／DALL-E 3（仍然）、Midjourney v7、Imagen 4 |
| 编辑工作流 | Flux.1-Kontext（2024 年 12 月），原生接收图像与文本 |
| 研究、基线 | SD 1.5，虽旧但研究充分 |

## 交付成果(Envoyez-le)

保存 `outputs/skill-sd-prompter.md` compétences recevoir textbook提示词与目标风格,输出:模型与检查点、CFG 尺度、采样器、负向提示词、分辨率、可选ControlNet/IP-Adapter 组合,以及逐步质量检查清单──

## 练习(Les exercices)

1. **简单。**Utilisation de l' émission$w \in \lbrace 0, 1, 3, 7, 15 \rbrace$运行  référencement`code/main.py`, selon les catégories enregistrées, la valeur moyenne de l'échantillon.$w$La valeur moyenne des classes suivantes dépasse la valeur moyenne des données réelles ?
2. **中等。**Le codeur et le décodeur de jouets sont-ils modifiés ?
3. **困难。**Utiliser des diffuseurs  Configuration réelle Diffusion stable   推理:加载 `sdxl-base`,CFG=7,运行 30 个 Euler 步并计时――再换成 `sdxl-turbo`,4 步、CFG=0── le même sujet、 différentes qualités, description des changements及原因──

## 关键术语(Conditions clés)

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

## 生产说明: dans un GPU de 8 Go 消费级 上运行 Flux-12B(Note de production: exécuter Flux-12B sur un GPU de 8 Go)

参考流集成是我只有消费级GPU,能交付吗?的典型方案──技巧是将生产推理文献中的同一套调节方法应用到扩散DIT:

1. **错峰加载（Staggered Loading）。**Flux possède quatre systèmes de programmation sans avoir besoin de rester en même temps: T5-XXL 文本编码器(fp32 约 10 GB) ∙CLIP-L(小) ∙12B MMDiT, ainsi que VAE──先编码提示词,*删除*编码器,加载 DiT,去噪,*删除* DiT,再加载 VAE 解码──消费级 8GB GPU 每次只能容纳一个阶段──
2. **通过 bitsandbytes 做 4 位量化（Quantization）。**T5 编码器和 DiT 都使用 `BitsAndBytesConfig(load_in_4bit=True, bnb_4bit_compute_dtype=torch.bfloat16)` la durée de vie est réduite de 8 fois; selon Aritra's基准测试 (en anglais seulement), la durée de vie est réduite de 8 fois.
3. **CPU 卸载（CPU Offload）。** `pipe.enable_model_cpu_offload()`随着前向传播自动在CPU与GPU 间交换模块──延迟增加10%至20%,但让流水线可运行──

Inner memory calcul: quantification T5 为 `10 GB T5 / 8 = 1.25 GB`, pour quantifier le`12 B params × 0.5 bytes = ~6 GB`,另加激活──, est le terme utilisé pour le terme de stas00 , qui est le terme de tentile parallèle,TP) = 1 推理的极端形形:无模型并行,量化至极致──, production会在H100 上运行 TP=2 或 TP=4;单台开发笔记本则使用此方案──

## 延伸阅读(Profondir la lecture)

- [Rombach 等（2022）：使用潜空间扩散模型合成高分辨率图像（High-Resolution Image Synthesis with Latent Diffusion Models）](https://arxiv.org/abs/2112.10752): Diffusion stable
- [Podell 等（2023）：SDXL：改进潜空间扩散模型以合成高分辨率图像（SDXL: Improving Latent Diffusion Models for High-Resolution Image Synthesis）](https://arxiv.org/abs/2307.01952)Je suis désolé.
- [Peebles 与 Xie（2023）：使用 Transformer 的可扩展扩散模型（Scalable Diffusion Models with Transformers，DiT）](https://arxiv.org/abs/2212.09748)Je suis désolé.
- [Esser 等（2024）：扩展整流流 Transformer 以合成高分辨率图像（Scaling Rectified Flow Transformers for High-Resolution Image Synthesis）](https://arxiv.org/abs/2403.03206):SD3、MMDiT。
- [Ho 与 Salimans（2022）：无分类器扩散引导（Classifier-Free Diffusion Guidance）](https://arxiv.org/abs/2207.12598)Le CFC.
- [Labs（2024）：Flux.1，Black Forest Labs 公告（Black Forest Labs announcement）](https://blackforestlabs.ai/announcing-black-forest-labs/):Flux.1 系列
- [Hugging Face Diffusers 文档](https://huggingface.co/docs/diffusers/index):: répercussions de tous les points de contrôle ci-dessus.
