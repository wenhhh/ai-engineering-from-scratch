# 视频生成(Génération vidéo)

> 图像是二维张量,视频是三维张量. 理论相同,计算却难 10 至 100 倍.                                                                                                                                                                                                                                                

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 8 · 07（潜空间扩散），阶段 7 · 09（视觉 Transformer），阶段 8 · 06（DDPM）
**Time:** ~45 分钟

## 问题(Le problème)

Un segment de 10 secondes,1080p、24fps  vidéo contient 240  1920×1080×3 像素, chaque segment d'environ 1,5 Go de données primitives──像素空间扩散不可行──你需要:

1. **时空压缩（Spatiotemporal Compression）。**Le codeur automatique de la vidéo est un codeur automatique de la vidéo.
2. **时间连贯性（Temporal Coherence）。**Il faut partager le contenu en quelques secondes, le contenu en ligne et le contenu en ligne.
3. **计算预算。**La même taille, la vidéo entraînement est 10 à 100 fois plus cher que l'image.
4. **条件控制（Conditioning）。**文本、图像(首)、音频或另一段视频──多数生产模型四者都接收──

 résoudre les problèmes de l'architecture est un rôle dans le temps**扩散 Transformer（Diffusion Transformer，DiT）**, dans le type de données, les données sont les mêmes que celles de la section 6.

## 概念(Le concept)

![视频扩散：切分图块、DiT、解码](../assets/video-generation.svg)

### Je suis en train de faire un petit détail.

Utilisation de la vidéo en 3D, en mode vidéo, en mode vidéo.`[T_latent, H_latent, W_latent, C_latent]`△ 切成大小为 `[t_p, h_p, w_p]`图块──Sora 类模型使用 `t_p = 1`(à chaque étape) ou`t_p = 2`(每两) ⋅10秒 1080p 视频压缩为约20,000至100,000 个图块⋅

### 时空 DiT(DiT spatiotemporal)

Transformer 处理展平的图块序列──每个块有三维位置嵌入(时间 + y + x)──注意力通常分解为:

- **空间注意力（Spatial Attention）**: chaque bloc interne entre les deux
- **时间注意力（Temporal Attention）**: le même espace de position entre les deux
- **完整三维注意力（Full 3D Attention）**: On peut en dire autant de 16 à 100 fois, uniquement pour la recherche ou la recherche à faible résolution.

### 文本条件(conditionnement du texte)

通过大型文本编码器做交叉注意力(Sora avec T5-XXL,CogVideoX-5B également avec T5-XXL)。长提示词很重要:Sora 训练集由 GPT 生成密集重描述,平均每片段 200 词元(Token)。

### 训练(Formation)

Dans le temps, les données sont utilisées pour les analyses de données de plus de 10 000 GPU.

## 2026 年生产格局 (Le paysage de la production de 2026)

| 模型 | 日期 | 最长时长 | 最高分辨率 | 开放权重？ | 特点 |
|-------|------|--------------|---------|---------------|---------|
| Sora（OpenAI） | 2024-02 | 60s | 1080p | 否 | 首个大规模展现世界模拟器特性的模型 |
| Sora Turbo | 2024-12 | 20s | 1080p | 否 | 生产 Sora，推理快 5 倍 |
| Veo 2（Google） | 2024-12 | 8s | 4K | 否 | 2025 年质量与物理效果最佳 |
| Veo 3 | 2025 Q3 | 15s | 4K | 否 | 原生音频，更强镜头控制 |
| Kling 1.5 / 2.1（快手） | 2024-2025 | 10s | 1080p | 否 | 2025 年第一季度人体运动最佳 |
| Runway Gen-3 Alpha | 2024-06 | 10s | 768p | 否 | 上层配备专业视频工具 |
| Pika 2.0 | 2024-10 | 5s | 1080p | 否 | 角色一致性最强 |
| CogVideoX（THUDM） | 2024 | 10s | 720p | 是（2B、5B） | 首个开放 5B 规模视频模型 |
| HunyuanVideo（腾讯） | 2024-12 | 5s | 720p | 是（13B） | 2024 年底最先进开放模型 |
| Mochi-1（Genmo） | 2024-10 | 5.4s | 480p | 是（10B） | 许可证最宽松 |
| WAN 2.2（阿里巴巴） | 2025-07 | 5s | 720p | 是 | 2025 年中最强开放模型 |

Opening powerweight shrinking gap speed than image field faster: until 2026 years mid,HunyuanVideo + WAN 2.2 LoRA 已支多数开源工作流──

```figure
video-diffusion-denoise
```

## 动手实现(Cachez-le)

`code/main.py`模拟核心时空 DiT 思路:切分小型合成视频的图块,添加逐图块位置嵌入,使用图块间的变压器 式注意整个序列去噪──无需 numpy,纯 Python──我们展示,即使在一维中,只要相邻的图块共享去噪器和位置嵌入,也会出现时间连贯性──

### 第 1 步:切分合成一维视频(Étapes 1: patch une synthétique 1D "vidéo")

```python
def make_video(T_frames=8, rng=None):
    # a "video" is a sequence of 1-D values following a smooth trajectory
    base = rng.gauss(0, 1)
    return [base + 0.3 * t + rng.gauss(0, 0.1) for t in range(T_frames)]
```

### 第 2 步:逐位置嵌入(Étape 2: position intégration par cadre)

```python
def pos_embed(t, dim):
    return sinusoidal(t, dim)
```

### 第 3 步:去噪器 voir la séquence complète

微型网络不独立去噪,而是拼拼全部值和位置嵌入,联合预测所有的噪

### 第 4 步:时间连贯性测试(Étapes 4: test de cohérence temporelle)

訓練後采樣一段视频,测量间差值──若模型学到时间结构,差值应比独立采样每更小──

## - Je suis en train de vous dire.

- **独立逐帧采样导致闪烁（Flicker）。**Pour chaque image indépendante, chaque bruit indépendant, chaque sortie est une éclairage.
- **朴素三维注意力导致内存不足（Out of Memory，OOM）。**10 secondes 1080p                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         
- **数据描述比规模更重要。**Le rapport technique OpenAI a été publié en décembre 2009 et a été publié en décembre 2014.
- **首帧条件（First-frame Conditioning）。**Le modèle de production de nombreuses images est également utilisé comme modèle de production de films, et les formations contiennent ces variations.
- **物理漂移（Physics Drift）。**长片段(>10s) 会积累细微不一致──滑动窗口生成加关键定有帮助──

## 实际应用(Utilisez-le)

| 用途 | 2026 年选择 |
|----------|-----------|
| 最高质量托管文生视频 | Veo 3 或 Sora |
| 镜头可控的电影效果 | Runway Gen-3 配运动画笔 |
| 跨片段角色一致性 | Pika 2.0 或 Kling 2.1 |
| 开放权重，快速微调 | WAN 2.2 + LoRA |
| 图生视频（Image-to-Video，I2V） | WAN 2.2-I2V、Kling 2.1 I2V 或 Runway |
| 音频驱动视频口型同步 | Veo 3（原生音频）或专用口型同步模型 |
| 视频编辑 | Runway Act-Two、Kling Motion Brush、Flux-Kontext（静帧） |

En même temps, le coût de la vidéo par seconde a diminué de 20 fois entre 2024 et 2026.

## 交付成果(Envoyez-le)

保存 `outputs/skill-video-brief.md`◊ compétences recevoir vidéo besoin简报(时长、宽高比、风格、镜头规划、主体一致性、音频),输出:模型与托管、提示词结构(镜头语言、主体描述、运动描述) 、种子与复现方案、逐质量检查清单──

## 练习(Les exercices)

1. **简单。**Dans le`code/main.py`Le rapport de différence entre les valeurs de la différence et les valeurs de la différence entre les valeurs de la différence et les valeurs de la différence.
2. **中等。**加入首条件:将第 0 固定为给定值,采样其余──测定值如何传播──
3. **困难。**Utilisez des diffuseurs HuggingFace dans le GPU local 运行 CogVideoX-2B── pour 6 secondes 720p 片段计时 20 步推理,剖析时空注意力以找出瓶──

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 视频 VAE（Video VAE） | “三维 VAE” | 将 `(T, H, W, C)` 压缩为时空潜变量的编码器。 |
| 图块（Patches） | “词元” | 潜变量中固定大小的三维块，作为 DiT 输入。 |
| 分解注意力（Factorized Attention） | “空间加时间” | 先在空间做注意力，再在时间做，跳过完整三维注意力。 |
| 图生视频（Image-to-Video，I2V） | “让这张照片动起来” | 模型接收图像和文本，输出从该图像开始的视频。 |
| 关键帧条件（Keyframe Conditioning） | “锚定帧” | 固定特定帧以控制视频变化过程。 |
| 运动画笔（Motion Brush） | “方向提示” | 用户在图像上绘制运动向量的界面输入。 |
| 重描述（Re-captioning） | “密集描述” | 用大语言模型（LLM）为训练片段重新标注详细提示词。 |
| 闪烁（Flicker） | “时间伪影” | 帧间不一致，通过耦合去噪修复。 |

## 生产说明: vidéo sous-réseau de l'équipement de stockage (vidéo)

10 secondes 1080p、24 fps 片段为 240  × 1920 × 1080 × 3 ≈ 1.5 GB 原始像素──经过 4 倍视频 VAE 压缩(`2 × spatial × 2 × temporal`), par requête de variation d'environ 100 MB;; par lots de 1 ̊ de course en temps libre DiT 30 ̊, par étape à travers le temps de grande bande passante de mémoire, HBM)

Les trois projets de production sont directement issus des chapitres de la production et de la production:

- **DiT 张量并行（Tensor Parallelism，TP）。**文生视频模型通常 ≥10B 参数──4 张 H100 上 TP=4 很常见;405B 级模型使用流水线并行──PP) =2 × TP=2──在触及全规约──All-reduce)瓶前,每步延迟随 TP 大致线性下降──
- **帧批处理即连续批处理（Continuous Batching）。**Le concept de vidéos est constitué d'une série de connexions de l'attention.`t-1`时开始染`t+1`Il y a une autre.
- **片段级预填充缓存（Prefill Cache）。**Le premier critère de la vidéo est le suivant:

## 延伸阅读(Profondir la lecture)

- [Brooks 等（2024）：作为世界模拟器的视频生成模型（Video generation models as world simulators）](https://openai.com/index/video-generation-models-as-world-simulators/)Le rapport technique:
- [Yang 等（2024）：CogVideoX：采用专家 Transformer 的文生视频扩散模型（CogVideoX: Text-to-Video Diffusion Models with An Expert Transformer）](https://arxiv.org/abs/2408.06072)Je suis en train de vous dire:
- [Kong 等（2024）：HunyuanVideo：大型视频生成模型的系统框架（HunyuanVideo: A Systematic Framework for Large Video Generative Models）](https://arxiv.org/abs/2412.03603)Je suis un homme de la famille Hunyuan.
- [Genmo（2024）：Mochi 1 预览版模型卡（Mochi 1 preview model card）](https://huggingface.co/genmo/mochi-1-preview)Mochi-1:
- [Alibaba（2025）：WAN 2.2](https://wanvideo.io/):2025 Le modèle de développement le plus avancé de l'année
- [Ho、Salimans、Gritsenko 等（2022）：视频扩散模型（Video Diffusion Models）](https://arxiv.org/abs/2204.03458): Vidéo de création diffusée
- [Blattmann 等（2023）：对齐你的潜变量（Align your Latents，Video LDM）](https://arxiv.org/abs/2304.08818):Prévènement de la diffusion vidéo stable
