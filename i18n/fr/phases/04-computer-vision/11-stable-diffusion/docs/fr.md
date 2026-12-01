# Diffusion stable:架构与微调(diffusion stable  architecture et réglage fin)

> Diffusion stable dans le potentiel de l'espace de fonctionnement de la VAE pré-entraînement DDPM, par le biais de la prise de l'attention de la communication des conditions de texte, avec une rapidité déterminée de l'échantillonnage de l'équation de recherche de résolution, et par le contrôle de la direction de l'inconnu.

**Type:** Learn + Use
**Languages:** Python
**Prerequisites:** 阶段 4 第 10 课（扩散），阶段 7 第 02 课（自注意力）
**Time:** ~75 分钟

## Objectifs d'apprentissage)

- Réparer la diffusion stable 流水线: 5 éléments: VAE, codeur de texte, U-Net, régulateur, inspecteur de sécurité, ainsi que leur rôle réel
- Expliquer la propagation potentielle, ainsi que pourquoi il est possible de faire des exercices sur l'image en 4x64x64  espace potentiel et non en 3x512x512 
- Utilisation `diffusers`Produire des images, exécuter des images, réparer des images et générer des commandes
- Dans un petit ensemble de données à caractère personnel, utilisez LoRA 微调 Stable Diffusion, et proposez un lourd LoRA 适配器

## 问题(Le problème)

直接在 512x512 RGB 图像上训练 DDPM 成本高──每步训练都需要反向传播经过看3x512x512 = 786,432 输入值的U-Net,采样则需要同一个U-Net的50多次前向传播──达到2022年发布的稳定扩散1.5质量水平时,像素空间扩散大约需要256 GPU 月训练,在消费级GPU上每张图像生成1030秒──

让开权重重文生图可用的技巧是**潜在扩散（Latent diffusion）**, par Rombach et autres publiés dans CVPR 2022。Pre training VAE,将3x512x512 图像映射为4x64x64 潜在张量并还原,再在潜在空间扩散──计算量减少 `(3*512*512)/(4*64*64) = 48x`Le même GPU est passé de quelques secondes à deux secondes.

Presque tous les modèles de génération d'images modernes, tels que SDXL、SD3、FLUX、HunyuanDiT、Wan-Video, sont des modèles de propagation potentiels, uniquement modifiés par l'auto-éditeur、 le délaudateur (U-Net ou DiT) et les conditions du texte.

## 概念(Le concept)

### Le pipeline)

```mermaid
flowchart LR
    TXT["文本提示词"] --> TE["文本编码器<br/>（CLIP-L 或 T5）"]
    TE --> CT["文本<br/>嵌入"]

    NOISE["噪声<br/>4x64x64"] --> UNET["UNet<br/>（通过交叉注意力<br/>关注文本的<br/>去噪器）"]
    CT --> UNET

    UNET --> SCHED["调度器<br/>（DPM-Solver++、<br/>Euler）"]
    SCHED --> LATENT["干净潜在表示<br/>4x64x64"]
    LATENT --> VAE["VAE 解码器"]
    VAE --> IMG["512x512<br/>RGB 图像"]

    style TE fill:#dbeafe,stroke:#2563eb
    style UNET fill:#fef3c7,stroke:#d97706
    style SCHED fill:#fecaca,stroke:#dc2626
    style IMG fill:#dcfce7,stroke:#16a34a
```

- **变分自编码器（Variational Autoencoder，VAE）**Le codeur transformera l'image en représentation potentielle, pour la formation et la formation; le codeur restituera l'image en représentation potentielle.
- **文本编码器（Text encoder）**:SD 1.x/2.x Utilisé CLIP 文本编码器,SDXL Utilisé CLIP-L + CLIP-G,SD3/FLUX Utilisé T5-XXL,产生词元嵌入序列──
- **U-Net**: déla noise­machiner── dans chaque niveau de résolution il y a un niveau de concentration intermédiaire entre les commandes de l'ordre de l'emballage──
- **调度器（Scheduler）**:采样算法,如DDIM、Euler、DPM-Solver++──选择 sigma,将预测噪声重新混入潜在表示──
- **安全检查器（Safety checker）**: optionnels de sortie d'images, inspection ne convient pas au travail dans les conditions de travail (NSFW) ou de contenu non conforme à la loi (en anglais).

### 无分类器引导(Guide sans classifiateur,CFG)

Normalement, les conditions sont pour chaque mot.`c`Apprendre à apprendre`epsilon_theta(x_t, t, c)` CFG dans le même réseau de formation, avec 10% de chances de perdre`c`, en remplacement de l'emplacement, en faisant un modèle simultanément prévoir les conditions et le bruit inconditionnel.

```math
\epsilon = \epsilon_{\text{uncond}} + w \cdot (\epsilon_{\text{cond}} - \epsilon_{\text{uncond}})
```

`w`est guidée à la force,`w=0`Pour des raisons inconvénientes,`w=1`Pour des conditions normales,`w>1`¦ Sacrifier la diversité, faire sortir plus d'obéissance ¦`w=7.5`Il y a une autre.

CFG utilise le graphique pour atteindre la qualité de production.

### 潜在空间几何(géométrie de l'espace latent)

Le potentiel de quatre canaux de l'AEE n'est pas seulement une image compressée, mais un flux, son calcul fonctionne à peu près à l'aide de l'édition de langage, les éléments de commentaire et de l'insertion sont également sur le même point; diffusion U-Net aussi sera entièrement construit budget pour cet espace.

两个推论:

1. **图生图（Img2img）**: image code pour le potentiel, ajouter une partie du bruit, faire un roulement, refaire un roulement, coder une approche inverse, donc conserver la structure de l'image, le contenu est modifié.
2. **图像修补（Inpainting）**: identique à la figure, mais le déboucheur ne renouvelle que la zone couverte, la zone non couverte conserve le code de la représentation potentielle de la zone codée.

### U-Net 架构(L'architecture de l'U-Net)

SD U-Net est la 10e édition de TinyUNet, en augmentant trois éléments:

- Chaque espace a une résolution.**Transformer 模块**, contenant l'attention personnelle et l'attention croisée vers le texte intégré.
- **时间嵌入（Time embedding）**: pour le cordon d'accélération à plusieurs niveaux
- 编码器和解码器在对应分辨率之间**跳跃连接（Skip connections）**Il y a une autre.

SD 1.5  Total de paramètres d'environ 8,6 milliards, SDXL d'environ 26 milliards, FLUX d'environ 120 milliards.

### L'équipe de la Région de la Région de la Région de la Région de la Région de la Région de la Région de la Région de la Région de la Région de la Région de la Région de la Région de la Région de la Région de la Région de la Région de la Région de la Région de la Région de la Région de la Région de la Région de la Région de la Région de la Région de la Région de la Région de la Région de la Région de la Région de la Région de la Région de la Région de la Région de la Région de la Région de la Région de la Région de la Région de la Région de la Région de la Région de la Région de la Région de la Région de la Région de la Région de la Région de la Région de la Région de la Région de la Région de la Région de la Région de la Région de la Région de la Région de la Région de la Région de la Région de la Région de la Région de la Région de la Région de la Région de la Région de la Région de la Région de la Région de la Région de Région de Région de Région de Région de Région de Région de Région de Région de Région de Région de Région de Région de Région de Région de Région de Région de Région de Région de Région de Région de Région de Région de Région de Région de Région de Région de Région de Région de Région de Région de Région de Région de Région de Région de Région de Région de Région de Régi

Diffusion stable  complet  micro-réglage nécessite 20 GB ou plus de réserve, mise à jour 8.6 milliards de paramètres 低秩适配 低階配 低階配 低階配 低階配 低階配 低階配 低階配 低階配 低階配 低階配 低階配 低階配 低階配 低階配 低階配 低階配 低階配 低階配 低階配 低階配 低階配 低階配 低階配 低階配 低階配 低階配 低階配 低階配 低階配 低階配 低階配 低階配 低階配 低階配 低階配 低階配 低階配 低階配 低階配 低階配 低階配 低階配 低階配 低階配 低階配 低階配 低階配 低階配 低階配 低階配 低階配 低階配 低階配 低階配 低階配 低階配 低階配 低階配 低階配 低階配 低階配 低階配 低階配 低階配 低階配 低階配 低階配 低階配 低階配 低階配 低階配 低階配 低階配 低階配 低階配 低階配 低階配 低階配 低階配 低階配 低階配 低階配 低階配 低階配 低級配 低階配 低階配 低級配 低階配 低階配 低階配 低階配 低級配 低階配 低階配 低階配 低階配 低調 低階配 低調 低階配 低調 低階配 低級配 低階配 低階配 低階配 低階配 低階配 低階配 低階配 低級 低階配 低階配 低階配 低階配 低階配 低調 低調 低調 

```
原始：    W_q : (d_in, d_out)   冻结
LoRA:     W_q + alpha * (A @ B)   其中 A : (d_in, r), B : (r, d_out)

r 通常为 4–32。
```

La plupart des communautés sont organisées par la loi, la société civile et les câlins.

### Vous verrez les calendriers

- **DDIM**: détermination, environ 50 étapes, simple
- **Euler 祖先采样（Euler ancestral）**Avec 30 à 50 étapes, le modèle change beaucoup.
- **DPM-Solver++ 2M Karras**Le nombre de personnes concernées est de 20 à 30 ans.
- **LCM / TCD / Turbo**Le modèle de conformité avec le modèle de la qualité est remplacé par le modèle de la qualité.

Dans le`diffusers`Le modulateur de change ne nécessite qu'une ligne, parfois sans formation supplémentaire pour résoudre le problème de l'échantillon.

```figure
cv3-latent-compression
```

## 动手实现(Cachez-le)

本课端到端使用 `diffusers`, au lieu de reconstruire à zéro la diffusion stable, il faut reconstruire la VAE, le codeur de texte, U-Net et le régulateur, ici l'objectif est de se familiariser avec l'utilisation de l'API de production.

### 第 1 步:文生图(Étapes 1: texte à image)

```python
import torch
from diffusers import StableDiffusionPipeline

pipe = StableDiffusionPipeline.from_pretrained(
    "runwayml/stable-diffusion-v1-5",
    torch_dtype=torch.float16,
).to("cuda")

image = pipe(
    prompt="a dog riding a skateboard in tokyo, studio ghibli style",
    guidance_scale=7.5,
    num_inference_steps=25,
    generator=torch.Generator("cuda").manual_seed(42),
).images[0]
image.save("dog.png")
```

`float16`La durée de vie sera réduite de moitié, sans perte de qualité visible.`num_inference_steps=25`, correspondant à la DDIM `num_inference_steps=50`Il y a une autre.

### 第 2 步:更换调度器(Étapes 2: Changer le planificateur)

```python
from diffusers import DPMSolverMultistepScheduler, EulerAncestralDiscreteScheduler

pipe.scheduler = DPMSolverMultistepScheduler.from_config(pipe.scheduler.config)
pipe.scheduler = EulerAncestralDiscreteScheduler.from_config(pipe.scheduler.config)
```

调度器状态与 U-Net 权重解, peut être utilisé avec DDPM 训练, reuse arbitrary调度器采样──

### 第 3 步:图生图(Étapes 3: Image à image)

```python
from diffusers import StableDiffusionImg2ImgPipeline
from PIL import Image

img2img = StableDiffusionImg2ImgPipeline.from_pretrained(
    "runwayml/stable-diffusion-v1-5",
    torch_dtype=torch.float16,
).to("cuda")

init_image = Image.open("dog.png").convert("RGB").resize((512, 512))
out = img2img(
    prompt="a dog riding a skateboard, oil painting",
    image=init_image,
    strength=0.6,
    guidance_scale=7.5,
).images[0]
```

`strength`Préciser le nombre de bruits,0,0 non modifiés,1,0 complètement reproduits.

### 第 4 步:图像修补(Étapes 4: Peinture)

```python
from diffusers import StableDiffusionInpaintPipeline

inpaint = StableDiffusionInpaintPipeline.from_pretrained(
    "runwayml/stable-diffusion-inpainting",
    torch_dtype=torch.float16,
).to("cuda")

image = Image.open("dog.png").convert("RGB").resize((512, 512))
mask = Image.open("dog_mask.png").convert("L").resize((512, 512))

out = inpaint(
    prompt="a cat",
    image=image,
    mask_image=mask,
    guidance_scale=7.5,
).images[0]
```

Les images blanches doivent être ré-générées, les images noires conservées.

### 第 5 步:加载 LoRA(Étapes 5: Chargement de LoRA)

```python
pipe.load_lora_weights(
    "artificialguybr/studioghibli-redmond-1-5v-studio-ghibli-lora-for-liberteredmond-sd-1-5",
    weight_name="StudioGhibliRedmond-15V-LiberteRedmond-StdGBRedmAF-StudioGhibli.safetensors",
)
pipe.fuse_lora(lora_scale=0.8)

image = pipe(prompt="a village square, StdGBRedmAF, Studio Ghibli").images[0]
```

模型卡中的触发短语(`StdGBRedmAF, Studio Ghibli`) pour mettre en œuvre ce style:`lora_scale`控制强度:0.0 表示无效,1.0 表示完整效果──`fuse_lora`L'adaptateur sera mis en place pour augmenter la vitesse, mais ne peut pas être directement remplacé par l'adaptateur.`pipe.unfuse_lora()`Il y a une autre.

### 第 6 步:LoRA 训练概要(Étapes 6: Formation en LoRA, croquis)

La vraie LoRA est en train de se former.`peft`Ou `diffusers.training`, en général comme suit:

```python
# Pseudocode
for step, batch in enumerate(dataloader):
    images, prompts = batch
    latents = vae.encode(images).latent_dist.sample() * 0.18215

    t = torch.randint(0, num_train_timesteps, (batch_size,))
    noise = torch.randn_like(latents)
    noisy_latents = scheduler.add_noise(latents, noise, t)

    text_emb = text_encoder(tokenizer(prompts))

    pred_noise = unet(noisy_latents, t, text_emb)  # LoRA weights injected here

    loss = F.mse_loss(pred_noise, noise)
    loss.backward()
    optimizer.step()
```

只有 LoRA 矩阵接收梯度,基础 U-Net、VAE 和文本编码器结──批次为 1 并启用梯度检查点(Gradient checkpointing)时,8 GB 显存即可容纳──

## 实际应用(Utilisez-le)

Produit de produits de base:

- **模型家族**:SD 1.5  adapté aux besoins de la communauté ouverte,SDXL  adapté à une plus grande sécurité,SD3 / FLUX  adapté aux exigences de permis optimales et strictes.
- **调度器**:2030 步用 DPM-Solver++ 2M Karras, retard requis inférieur à 1 seconde avec LCM-LoRA。
- **精度**Je suis en train de me faire une idée.`float16`,A100 及更新硬件用 `bfloat16`, apparaît en temps réel`bitsandbytes`Utilisation `int8`Il y a une autre.
- **条件控制**: le texte pur disponible, plus fort contrôle est de renforcer le contrôleNet sur la ligne de base de flux, en utilisant Canny 边缘、深度或姿态。

 outils communautaires de production en masse sont `AUTO1111`- Je suis là .`ComfyUI`; produire des API utilisées `diffusers` `accelerate`, ou en combinaison avec TensorRT 编译的 `optimum-nvidia`Il y a une autre.

## 交付成果(Envoyez-le)

Le programme de formation

- `outputs/prompt-sd-pipeline-planner.md`Selon le budget de retard, le but et la permission sont choisis SD 1.5 / SDXL / SD3 / FLUX 及调度器和精度的提示词──
- `outputs/skill-lora-training-setup.md`: pour le codage de données auto-définies rédiger un ensemble complet de formation LoRA, contenant des compétences en image description, rangement, taille et taux d'apprentissage

## 练习(Les exercices)

1. **（简单）**- Je veux le faire .`[1, 3, 5, 7.5, 10, 15]`Le centre`guidance_scale`生成同一提示词,描述图像变化──从什么引导值开始出现伪影?
2. **（中等）**取任意真实照片, dans `StableDiffusionImg2ImgPipeline`Le directeur`strength`Pour le faire .`[0.2, 0.4, 0.6, 0.8, 1.0]`Quelle force peut conserver une structure en changeant le style ? Pourquoi 1.0 néglige-t-il complètement l'entrée ?
3. **（困难）**Utilisez 1020 张 images de l'objet même pour entraîner le LoRA, par exemple l'objet, le signe ou le rôle, et générez de nouveaux scénarios contenant le sujet.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 潜在扩散（Latent diffusion） | “在潜在表示中扩散” | 在 VAE 潜在空间 4x64x64 而非像素空间 3x512x512 运行完整 DDPM，节省 48 倍计算 |
| VAE 缩放因子（VAE scale factor） | “0.18215” | 将 VAE 原始潜在表示缩放到近似单位方差的常数，每条 SD 流水线都硬编码它 |
| 无分类器引导（Classifier-free guidance） | “CFG” | 混合条件与无条件噪声预测，是影响最大的单项推理调节参数 |
| 调度器（Scheduler） | “采样器” | 将噪声与模型预测变为去噪潜在轨迹的算法 |
| 低秩适配（LoRA） | “低秩适配器” | 在不改基础权重的前提下微调注意力层的小型低秩分解矩阵 |
| 交叉注意力（Cross-attention） | “文本图像注意力” | 从潜在词元到文本词元的注意力，在 U-Net 每层级注入提示词信息 |
| ControlNet | “结构条件” | 单独训练的适配器，通过额外输入如 Canny、深度、姿态、分割引导 SD |
| DPM-Solver++ | “默认调度器” | 二阶确定性常微分方程求解器，2026 年低步数 20–30 步下质量最佳 |

## 延伸阅读(Profondir la lecture)

- [使用潜在扩散合成高分辨率图像（Rombach 等，2022）](https://arxiv.org/abs/2112.10752): Dissolution stable 论文, contenant les différentes expériences de consommation de conception
- [无分类器扩散引导（Ho 与 Salimans，2022）](https://arxiv.org/abs/2207.12598):CFG 论文
- [LoRA：大语言模型低秩适配（Hu 等，2021）](https://arxiv.org/abs/2106.09685)LoRA a été utilisé à l'origine pour le traitement de langages naturels, sans aucune modification.
- [diffusers 文档](https://huggingface.co/docs/diffusers): diverses SD / SDXL / SD3 / FLUX 流水线的参考
