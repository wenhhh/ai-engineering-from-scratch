# 生成对抗网络: générateur et jugeur

> Bien-aimé, les techniques de 2014 sont complètement surdimensionnées. Deux réseaux, un faux, un faux; continuellement opposés, jusqu'à ce que le faux ne puisse être distingué.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 3 · 02（反向传播），阶段 3 · 08（优化器），阶段 8 · 02（VAE）
**Time:** ~75 分钟

## 问题(Le problème)

La différence entre les différents types de codeurs est due à la perte de la moyenne de l'erreur carré moyenne du codeur. La perte de la moyenne de l'image est la meilleure, tandis que la moyenne de nombreux nombres raisonnables est une perte de la moyenne.

Le bon compagnon de l'école$D(x)$ distinguer l'image réelle et la fausse image, reentraînement générateur $G(z)$ tromperie $D$Il y a une autre.$G$Les signaux de perte proviennent de$D$Je suis en train de faire un jugement sur la réalité.$G$改进,信号也更新, poursuivre des objectifs en constante évolution.$G$Je n'ai jamais écrit.`log p(x)`Dans le cas où vous avez appris la distribution des données,

C'est le jeu de l'adversaire.

```math
\min_G \max_D \; \mathbb{E}_{\text{real}}[\log D(x)] + \mathbb{E}_{\text{fake}}[\log(1 - D(G(z)))]
```

En 2026, la génération de l'adversité générative (GAN) n'est plus le générateur le plus avancé, la diffusion et la correspondance ont pris le dessus. Mais StyleGAN 2/3 est toujours le modèle de visage le plus clair qui ait été livré.

## 概念(Le concept)

![GAN 训练：生成器与判别器的极小极大博弈](../assets/gan.svg)

**生成器（Generator）$G(z)$。**Généralement, le bruit est élevé.$z \sim \mathcal{N}(0, I)$映射为样本 $\hat{x}$◊ réseau de forme similaire à un ordinateur de déchiffrement ◊

**判别器（Discriminator）$D(x)$。**À propos de la réaction de la société de l'information

**损失。**两种交替更新:

- **训练 $D$：** $\text{loss}_D = -[ \log D(x) + \log(1 - D(G(z))) ]$◊真实=1、伪造=0 的二元交叉(Binary Cross-Entropy, BCE)
- **训练 $G$：** $\text{loss}_G = -\log D(G(z))$, est un bon compagnon usage de * non和(non saturant) * forme;$\log(1 - D(G(z)))$Dans le$D$Je suis très confiant, je fais disparaître la température.

**训练循环。** $D$更新一步,$G$更新一步,反复执行──

**为何有效。**Je suis$G$完美匹配 $p_{\text{data}}$- Je suis désolé .$D$Il est impossible de mieux que de deviner, seulement de sortir 0.5;$G$Il faut atteindre l'équilibre.

**为何失效。**模式崩(Mode Collapse;$G$找到 $D$Une sorte de mode inconnue, une sorte de mode de mode, une sorte de mode de mode, une sorte de mode de mode, une sorte de mode de mode, une sorte de mode de mode, une sorte de mode de mode, une sorte de mode de mode, une sorte de mode de mode, une sorte de mode de mode, une sorte de mode de mode, une sorte de mode de mode, une sorte de mode de mode, une sorte de mode de mode, une sorte de mode de mode, une sorte de mode de mode, une sorte de mode de mode, une sorte de mode de mode de mode, une sorte de mode de mode de mode, une sorte de mode de mode de mode, une sorte de mode de mode de mode, une sorte de mode de mode de mode de mode, une sorte de mode de mode de mode de mode, une sorte de mode de mode de mode de mode, une sorte de mode de mode de mode de mode de mode, une sorte de mode de mode de mode de mode de mode de mode, une sorte de mode de mode de mode de mode de mode de mode de mode de mode, une sorte de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode, une sorte de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de mode de$D$Je suis très rapide.$\log D$和) 、 entraînement instable( taux d'apprentissage 、 grandeur de la population etc.

## 让 GAN 可用变体(Variants qui ont fait fonctionner les GAN)

| 年份 | 创新 | 解决办法 |
|------|------------|-----|
| 2015 | DCGAN | 卷积／反卷积、批归一化、LeakyReLU：首个稳定架构。 |
| 2017 | WGAN、WGAN-GP | 用 Wasserstein 距离与梯度惩罚替换 BCE，解决梯度消失。 |
| 2017 | 谱归一化（Spectral Normalization） | 对判别器施加 Lipschitz 界。2026 年判别器仍在使用。 |
| 2018 | Progressive GAN | 先训练低分辨率，再逐层增加。首次实现百万像素结果。 |
| 2019 | StyleGAN / StyleGAN2 | 映射网络与自适应实例归一化。固定领域照片级真实感的最先进方法。 |
| 2021 | StyleGAN3 | 无混叠、平移等变，2026 年仍是人脸金标准。 |
| 2022 | StyleGAN-XL | 有条件、感知类别、更大规模。 |
| 2024 | R3GAN | 用更强的正则化重塑方案；无需技巧即可处理 1024²。 |

```figure
gan-minimax
```

## 动手实现(Cachez-le)

`code/main.py`Les générateurs et les déterminateurs sont des machines de perception à plusieurs couches uniques et cachées.

### 第 1 步: non和损失(Étapes 1: perte non saturante)

Quand D a fait une erreur , le bon compagnon a perdu .$\log(1 - D(G(z)))$趋向 0──此时 G 的梯度基本为零,无法改进──非和形式 $-\log D(G(z))$Le comportement progressif est en train de s'accroître, car il fournit un fort signal.

```python
def g_loss(d_fake):
    # maximize log D(G(z))  <=>  minimize -log D(G(z))
    return -sum(math.log(max(p, 1e-8)) for p in d_fake) / len(d_fake)
```

### 第 2 步: générateur chaque nouvelle étape,判别器也更新一步(Étapes 2: un discriminateur étape par étape générateur)

```python
for step in range(steps):
    # train D
    real_batch = sample_real(batch_size)
    fake_batch = [G(z) for z in sample_noise(batch_size)]
    update_D(real_batch, fake_batch)

    # train G
    fake_batch = [G(z) for z in sample_noise(batch_size)]  # fresh fakes
    update_G(fake_batch)
```

Il faut un nouveau modèle de contrefaçon, sinon le niveau est passé.

### 第 3 步:监测模式崩(Étapes 3: surveillez l'effondrement du mode)

```python
if step % 200 == 0:
    samples = [G(z) for z in sample_noise(500)]
    mode_a = sum(1 for s in samples if s < 0)
    mode_b = 500 - mode_a
    if min(mode_a, mode_b) < 50:
        print("  [!] mode collapse: one mode is starved")
```

Symptômes typiques: l'un des deux modes réels ne se produit plus. Le juge ne le corrige plus, car il n'a jamais vu de faux modèles de ce modèle.

## - Je suis en train de vous dire.

- **判别器过强。**Le taux d'apprentissage de G est réduit de 2 à 5 fois, ou de l'instance/le bruit de niveau.
- **生成器记住单个模式。**给 D 输入加噪音, utiliser小批量判别层 (Minibatch Discrimination), ou modifier WGAN-GP。
- **批归一化泄漏统计量。**Réel et faux lots ont été transformés en un même lot de normalisation de lots, BN)
- **钻起始分数的空子。**样本少时,弗雷歇起始距离(Fréchet Inception Distance,FID) avec le nombre de démarres(Inception Score,IS)
- **条件任务中的单次采样并不属实。**Vous avez encore besoin de guides de taille, de techniques de découpe et de retrait pour obtenir des sorties disponibles.

## 实际应用(Utilisez-le)

GAN 技术 de l'année 2026:

| 场景 | 选择 |
|-----------|------|
| 固定姿态的照片级真实人脸 | StyleGAN3（最清晰、最小） |
| 动漫／风格化人脸 | StyleGAN-XL 或 Stable Diffusion LoRA |
| 图像到图像转换 | Pix2Pix／CycleGAN（阶段 8 · 04）或 ControlNet（阶段 8 · 08） |
| 快速单步文生图 | 扩散的对抗蒸馏（SDXL-Turbo、SD3-Turbo） |
| 扩散训练器内部的感知损失 | 对图像裁剪块使用小型 GAN 判别器 |
| 多模态、开放式任务 | 不用 GAN，改用扩散或流匹配 |

GAN 清晰但领域狭──一旦领域扩展到照片、任意文本提示词、视频,就转向扩散──对抗技巧作为组件(感知损失、蒸)延续,而不是独立生成器──

## 交付成果(Envoyez-le)

保存 `outputs/skill-gan-debugger.md` compétences de réception de GAN  fonctionnement de GAN                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               

## 练习(Les exercices)

1. **简单。**Uzal默认设置运行 `code/main.py`, réinitialiser `D_LR = 5 * G_LR`Les pertes de poids augmentent rapidement.
2. **中等。**Utiliser WGAN 损失 pour remplacer Goodfellow BCE:$\text{loss}_D = \mathbb{E}[D(\text{fake})] - \mathbb{E}[D(\text{real})]$- Je suis là.$\text{loss}_G = -\mathbb{E}[D(\text{fake})]$, va D 权重裁剪到 `[-0.01, 0.01]`◊ Les entraînements sont-ils plus stables que les résultats obtenus en temps réel ?
3. **困难。**Le générateur de 1k,5k,10k couvre plusieurs des 8 modes de production de données en 2 dimensions. Il permet de réaliser un petit détail de la mesure et de la mesure.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 生成器（Generator） | “G” | 噪声到样本的网络，`G: z → x̂`。 |
| 判别器（Discriminator） | “D” | 区分真假的分类器 `D: x → [0, 1]`。 |
| 极小极大（Minimax） | “博弈” | 对联合目标执行 $\min_G \max_D$。 |
| 非饱和损失（Non-saturating Loss） | “修复方法” | G 使用 $-\log D(G(z))$，而非 $\log(1 - D(G(z)))$。 |
| 模式崩溃（Mode Collapse） | “G 只记住了一样东西” | 尽管数据多样，生成器只产生很少几种输出。 |
| WGAN | “Wasserstein” | 以推土机距离（Earth-Mover Distance）加梯度惩罚替换 BCE，梯度更平滑。 |
| 谱归一化（Spectral Norm） | “Lipschitz 技巧” | 限制 D 的权重范数以约束斜率，稳定训练。 |
| StyleGAN | “那个能用的” | 映射网络与自适应实例归一化（Adaptive Instance Normalization，AdaIN）；2026 年仍是顶尖人脸方案。 |

## 生产说明:单次推理是 GAN 的长期优势(Note de production: une inférence à un seul coup est l'avantage durable de GAN)

Le GAN n'est plus en tête de la qualité des échantillons produits dans le domaine ouvert, mais le coût de la production est toujours en tête.

- **没有预填充和解码阶段。**Une seule fois.$G(z)$Il est temps de passer à la première étoile.
- **没有键值缓存（KV-cache）压力。**Le seul état est le pouvoir de charge.
- **连续批处理很简单。**Le nombre de floats de chaque requête est le même et fixe, ce qui permet au serveur d'atteindre le taux d'occupation cible des lots statiques.

Ainsi, le GAN 蒸(SDXL-Turbo、SD3-Turbo、ADD、LCM) est la principale technologie de 2026: conserver la distribution du modèle de diffusion de base, réduire de 20 à 50 étapes le flux de diffusion de l'eau à 1 à 4 fois le GAN 式前向传播──对抗损失仍作为训练时调节手段,将慢生成器变快──

## 延伸阅读(Profondir la lecture)

- [Goodfellow 等（2014）：生成对抗网络（Generative Adversarial Nets）](https://arxiv.org/abs/1406.2661): 原始 GAN 论文。
- [Radford 等（2015）：用 DCGAN 进行无监督表示学习（Unsupervised Representation Learning with DCGAN）](https://arxiv.org/abs/1511.06434)Il est le premier à avoir été arrêté.
- [Arjovsky、Chintala、Bottou（2017）：Wasserstein GAN](https://arxiv.org/abs/1701.07875)Je suis désolé.
- [Miyato 等（2018）：GAN 的谱归一化（Spectral Normalization for GANs）](https://arxiv.org/abs/1802.05957)Je suis en train de vous dire:
- [Karras 等（2020）：分析与改进 StyleGAN 图像质量（Analyzing and Improving the Image Quality of StyleGAN）](https://arxiv.org/abs/1912.04958)Je suis en train de faire un film.
- [Karras 等（2021）：无混叠生成对抗网络（Alias-Free Generative Adversarial Networks）](https://arxiv.org/abs/2106.12423)Je suis un homme de style.
- [Sauer 等（2023）：对抗扩散蒸馏（Adversarial Diffusion Distillation）](https://arxiv.org/abs/2311.17042)Le SDXL-Turbo
