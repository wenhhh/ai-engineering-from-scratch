# 生成模型:分类与历史(Modèles génératifs  Taxonomie et histoire)

> Les images, les textes, les vidéos et les modèles 3D peuvent tous être classés dans l'une des cinq grandes catégories.

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 2（机器学习基础），阶段 3（深度学习核心），阶段 7 · 14（Transformer）
**Time:** ~45 分钟

## 问题(Le problème)

生成模型 (Modèle génératif) ne fait qu'une chose: donner une distribution inconnue$p_{\text{data}}(x)$Les échantillons d'entraînement extraits, les résultats semblent provenir de nouveaux échantillons de la même distribution.

C' est difficile$p_{\text{data}}$Dans l'espace, il y a des millions de dimensions (environ 786k dimensions), et vous ne pouvez voir que 10M de exemples.

Au cours des 12 dernières années, il y a eu cinq types de méthodes qui ont été laissées à la traîne.

## 概念(Le concept)

![生成模型的五大类：按建模对象分类](../assets/taxonomy.svg)

**1. 显式密度，可精确计算（Explicit Density, Tractable）。**Il va$\log p(x)$写成实际可计算的求和──自归模型(Modèle autorégressif, tel que PixelCNN、WaveNet、GPT) décomposer $p(x) = \prod_i p(x_i \mid x_{<i})$ Réglementer le flux, comme RealNVP、Glow) avec une simple distribution de base$p(x)$△优点:精确似然、清晰的训练损失──缺点:自归推理是串行的(长序列慢),流需要可逆架构(限制架构选择)

**2. 显式密度，近似计算（Explicit Density, Approximate）。**Pour$\log p(x)$构建证据下界(Evidence Lower Bound,ELBO)并优化它──变分自编码器(Variation Autoencoder,VAE;Kingma,2013) adoption avec avec变分后验的编码器与解码器──扩散模型(Diffusion Model,如DDPM;Ho,2020) entraînement dé noise,隐式优化加权 ELBO──扩散是 2026年图像、视频和3D 的主流骨干──

**3. 隐式密度（Implicit Density）。** complètement sauter sur la densité; apprendre à générer des générateurs de échantillons $G(z)$Et le vrai faux jugeur$D(x)$ c'est la génération de réseaux opposés, GAN; Goodfellow, 2014  la formation de réseaux opposés, mais la formation de réseaux opposés est un phénomène instable.

**4. 基于分数／连续时间（Score-based / Continuous-time）。**apprendre directement à la densité de la température $\nabla_x \log p(x)$,即分数(Score) ・Song与Ermon(2019)证明分数匹配(Score Matching) va se répandre pour être distribué à des fins de calculs aléatoires (SDE) ・流匹配(Flow Matching;Lipman,2023) est une méthode populaire de 2024 à 2026: entraînement sans avoir besoin de simulation、路径更直,采样比DDPM 快 4 至 10 倍。Stable Diffusion 3、Flux、AudioCraft 2 都使用流匹配──

**5. 离散编码上的词元自回归（Token-based Autoregressive）。**Utilisation de la météo à la quantité de variations de codeurs (VECTOR QUANTISED VAE, VQ-VAE) ou de la météo à la quantité de données à la hauteur de la séquence de compression de la séquence de codeurs, à nouveau avec Transformer 建模序列──Parti、MuseNet、AudioLM、VALL-E 和 Sora 图块分词器都采用此法──这是第1类加上学习得到的分词器(Tokenizer)──

## 简史(une brève histoire)

| 年份 | 模型 | 重要意义 |
|------|-------|-----------------|
| 2013 | VAE（Kingma） | 首个具有可用训练损失的深度生成模型。 |
| 2014 | GAN（Goodfellow） | 隐式密度，无需似然，却生成了惊人清晰的样本。 |
| 2015 | DRAW、PixelCNN | 序列式图像生成。 |
| 2017 | Glow、RealNVP | 可逆流；用深层模型计算精确似然。 |
| 2017 | Progressive GAN | 首次生成百万像素人脸。 |
| 2019 | StyleGAN / StyleGAN2 | 在人脸这一领域，照片级真实感仍难以超越。 |
| 2020 | DDPM（Ho） | 扩散走向实用。 |
| 2021 | CLIP、DALL-E 1、VQGAN | 文生图进入主流。 |
| 2022 | Imagen、Stable Diffusion 1、DALL-E 2 | 潜空间扩散加文本条件成为普及能力。 |
| 2022 | ControlNet、LoRA | 精细控制预训练扩散模型。 |
| 2023 | SDXL、Midjourney v5、流匹配（Flow Matching） | 扩大规模并改善训练动力学。 |
| 2024 | Sora、Stable Diffusion 3、Flux.1 | 视频扩散；流匹配胜出。 |
| 2025 | Veo 2、Kling 1.5、Runway Gen-3、Nano Banana | 生产级视频。 |
| 2026 | 一致性（Consistency）与整流流（Rectified Flow） | 从扩散骨干实现单步采样。 |

## 五问初(Le tri des cinq questions)

看到新生成模型论文时,先回答以下五问,再读方法部分──

1. **建模对象是什么？**- Je suis un peu déprimé.
2. **密度是显式还是隐式？**L'auteur a écrit:$\log p(x)$- Je suis désolé .
3. **采样一次完成还是迭代完成？**代 signifie penser plus lentement; 代 signifie généralement faire face à l'entraînement ou à la température.
4. **条件是无条件、类别、文本、图像，还是姿态？**Il décide de la perte et de la structure.
5. **评估采用弗雷歇起始距离（Fréchet Inception Distance，FID）、CLIP 分数、起始分数（Inception Score，IS）、人类偏好，还是任务准确率？**Chaque type de défaillance est connu.

Au cours de cette phase, chaque cours vous répondra à ces cinq questions.

```figure
autoencoder-bottleneck
```

## 动手实现(Cachez-le)

Ce code de cours est une légère visualisation: à l'aide de trois méthodes de jouets (la densité nucléaire, la dispersion directe, le générateur de GAN) de l'échantillon adapté à une distribution mixte de haute taille, vous permettra de voir clairement la différence entre la densité manifeste et la densité cachée dans la question d'impression d'un écran.

运行  référencement`code/main.py`Il est tiré de 2000 échantillons, puis imprimé:

```text
explicit density (histogram): p(x in [-0.5, 0.5]) ≈ 0.38
approximate density (KDE):     p(x in [-0.5, 0.5]) ≈ 0.41
implicit (nearest-sample gen): 20 new samples printed, no p(x)
```

Remarque: les deux méthodes précédentes permettent de se demander si cette possibilité est grande.

## 实际应用(Utilisez-le)

En 2026, quelles sont les tâches à faire ?

| 任务 | 最佳类别 | 原因 |
|------|-------------|-----|
| 窄领域照片级人脸 | StyleGAN 2/3 | 仍然最清晰，推理最快。 |
| 通用文生图 | 潜空间扩散（Latent Diffusion）与流匹配 | SD3、Flux.1、DALL-E 3。 |
| 快速文生图 | 整流流与蒸馏（Distillation） | SDXL-Turbo、SD3-Turbo、LCM。 |
| 文生视频 | 扩散 Transformer 与流匹配 | Sora、Veo 2、Kling。 |
| 语音与音乐 | 基于词元的自回归（AR；AudioLM、VALL-E、MusicGen）或流匹配（AudioCraft 2） | 离散词元可低成本扩展。 |
| 3D 场景 | 高斯泼溅（Gaussian Splatting）拟合与扩散先验 | 3D-GS 用于重建，扩散用于新视角。 |
| 密度估计（不采样） | 流（Flow） | 唯一具有精确 $\log p(x)$ 的类别。 |
| 仿真／物理 | 流匹配、分数 SDE | 直线路径、平滑向量场。 |

## 交付成果(Envoyez-le)

保存为 `outputs/skill-model-chooser.md`Il y a une autre.

Les compétences de réception des tâches sont décrites, les résultats sont fournis: 1) les types de modèles à utiliser, 2) les trois programmes ouverts et la liste des trois programmes de gestion, 3) les modes de gestion potentiels à prendre en compte, 4) les calculs et les budgets de temps.

## 练习(Les exercices)

1. **简单。**判断以下五款产品的模型类别与骨干:ChatGPT image、Midjourney v7、Sora、Runway Gen-3、ElevenLabs。证据应来自公开技术报告──
2. **中等。**Le document affirme avoir été adopté à 100 fois plus rapidement que le texte diffusé.
3. **困难。**选择一个关注的领域 (如蛋白质结构、CAD、分子、轨迹) ⋅ Répondre à cinq questions,并勾绘更好的模型会改变什么──

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 生成模型（Generative Model） | “生成新东西” | 学习 $p_{\text{data}}(x)$ 的采样器，也可能提供 $\log p(x)$。 |
| 显式密度（Explicit Density） | “可以计算它” | 模型提供闭式或可计算的 $\log p(x)$。 |
| 隐式密度（Implicit Density） | “GAN 风格” | 只有采样器，无法计算给定点的 $p(x)$。 |
| 证据下界（ELBO） | “证据下界” | $\log p(x)$ 的可计算下界；VAE 与扩散优化它。 |
| 分数（Score） | “对数密度的梯度” | $\nabla_x \log p(x)$；扩散和 SDE 模型学习这个场。 |
| 流形假设（Manifold Hypothesis） | “数据分布在曲面上” | 高维数据集中于低维流形，解释了降维为何有效。 |
| 自回归（Autoregressive） | “预测下一个部分” | 将联合分布分解为条件分布的乘积。 |
| 潜变量（Latent） | “压缩编码” | 解码器可据以重建输入的低维表示。 |

## 生产说明:五类模型,五种推理形态(Note de production: cinq familles, cinq formes d'inférence)

Chaque type de modèle est adapté à différents types de services de déchiffrement.

- **自回归（第 1、5 类）。**串行解码主导延迟;键值缓存(KV-cache)、连续批处理(Continuous Batching)
- **VAE／扩散／流匹配（第 2、4 类）。**Il n'existe pas de LLM 意义上的解码──成本 = `num_steps × step_cost`, parmi lesquels `step_cost`Il s'agit d'un projet de production de transformateurs ou de réseaux uniques, qui est en phase avec la transformation de l'espace.
- **GAN（第 3 类）。**Une fois avant de se propager, sans régulation, sans cache KV, le temps de la première mise en cache, le temps de la première mise en cache, le temps de la première mise en cache, le temps de la première mise en cache, le temps de la première mise en cache, le temps de la première mise en cache, le temps de la première mise en cache, le temps de la première mise en cache, le temps de la première mise en cache, le temps de la première mise en cache, le temps de la première mise en cache, le temps de la première mise en cache, le temps de la première mise en cache, le temps de la première mise en cache, le temps de la mise en cache, le temps de la mise en cache, le temps de la mise en cache, le temps de la mise en cache, le temps de la mise en œuvre, le temps de la mise en œuvre, la mise en œuvre et la mise en œuvre de style, la mise en œuvre de style, la mise en œuvre de style, la mise en œuvre de style, la mise en œuvre de style, la mise en œuvre de style, la mise en œuvre de style, la mise en œuvre de style, la mise en œuvre, la mise en œuvre de style, la mise en œuvre, la mise en œuvre de mise en œuvre, de mise en œuvre, de mise en œuvre, de mise en œuvre, de mise à la mise en œuvre, de mise en œuvre, de mise en œuvre, de mise à la mise en œuvre, à la mise en œuvre, à la mise en œuvre, à la mise en œuvre, à la mise en œuvre, à la mise en œuvre, à la mise en œuvre, à la mise en œuvre, à la mise en œuvre, à la mise en œuvre, à la mise en œuvre, à la mise en œuvre de mise en œuvre, à la mise en œuvre, à la mise en œuvre, à la mise en œuvre de mise en œuvre, à.

文摘要中比扩散更快,应解读为更少步数 × 相同步成本或相同步数 × 更低步数成本──其余都是营销说法──

## 延伸阅读(Profondir la lecture)

- [Goodfellow 等（2014）：生成对抗网络（Generative Adversarial Nets）](https://arxiv.org/abs/1406.2661)Le sujet est:
- [Kingma 与 Welling（2013）：自编码变分贝叶斯（Auto-Encoding Variational Bayes）](https://arxiv.org/abs/1312.6114):VAE 论文。
- [Ho、Jain、Abbeel（2020）：去噪扩散概率模型（Denoising Diffusion Probabilistic Models）](https://arxiv.org/abs/2006.11239)Le projet de loi de la Commission sur les droits de l'homme
- [Song 等（2021）：通过 SDE 进行基于分数的生成建模（Score-Based Generative Modeling through SDEs）](https://arxiv.org/abs/2011.13456):将扩散视为 SDE。
- [Lipman 等（2023）：用于生成建模的流匹配（Flow Matching for Generative Modeling）](https://arxiv.org/abs/2210.02747)Le rapport de l'entreprise
- [Esser 等（2024）：扩展整流流 Transformer 以合成高分辨率图像（Scaling Rectified Flow Transformers for High-Resolution Image Synthesis）](https://arxiv.org/abs/2403.03206): Diffusion stable 3。
