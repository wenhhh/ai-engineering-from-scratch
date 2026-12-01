# 任意分辨率视觉:分块打包与 NaFlex(Vision à n'importe quelle résolution: Patch-n'-Pack et NaFlex)

> La réponse de VLM avant 2024 était de tout réduire en un carré fixe, ce qui a perdu la compréhension OCR, du document et de la résolution élevée des scènes de résolution nécessaires à la résolution. Google a montré que le bloc peut être traversé par un masque de bloc-diagonale, le bloc de résolution variable sera emballé dans un seul bloc de changeur de masse.

**Type:** Build
**Languages:** Python, TypeScript（标准库，图像块打包器 + 块对角掩码）
**Prerequisites:** 阶段 12 · 01（ViT 图像块）、阶段 12 · 05（LLaVA）
**Time:** ~120 分钟

## Objectifs d'apprentissage)

- Envelopper un ensemble d'images à résolution variable en une séquence et construire un bloc pour masquer l'attention sur les angles.
- Selon les tâches, dans AnyRes 分块(LLaVA-NeXT)、NaFlex(SigLIP 2) et M-RoPE(Qwen2-VL) entre sélectionnement。
- Il s'agit d'une série de projets de recherche et de développement de technologies de l'information et de l'information.
- Il y a trois modes de défaillance: écrire, écrire, écrire, écrire, écrire, écrire, écrire, écrire, écrire, écrire, écrire, écrire, écrire, écrire, écrire, écrire, écrire, écrire, écrire, écrire, écrire, écrire, écrire, écrire, écrire, écrire, écrire, écrire, écrire, écrire, écrire, écrire, écrire, écrire, écrire, écrire, écrire, écrire, écrire, écrire, écrire, écrire, écrire, écrire, écrire, écrire, écrire, écrire, écrire, écrire, écrire, écrire.

## 问题(Le problème)

Si l'image est de 224x224, chaque fois on obtient 196 blocs d'image, sans avoir à le remplir, le problème est résolu.

现实不配合──文档是版(8.5x11 英寸,约 2:3);图表截图是横版(16:9);收据又高又窄(1:3);医学影像为2048x2048或更大;移动设备截图是1170x2532(0.46:1)。

Les trois choix prévus pour 2024 et leurs défaites:

1. 缩放为固定正方形(224x224或336x336)。挤压会扭曲文字和人脸,下采样会破坏图表标签与OCR 内容──直到LLaVA-1.5, c'est encore une pratique standard──
2. La plupart des images sont abandonnées, et le choix de la position de coupe est lui-même un problème visuel.
3. 按最长边填充──修复失真,但版图片有50%+的词汇浪费在填充,而且所有填充词汇都产生第二次注意开销──

La réponse de 20242025 est: faire en sorte que les changeurs d'image reçoivent des blocs d'image à résolution originale, et re-étudier comment les assembler en série, éviter les gaspillages de calcul.

## 概念(Le concept)

### NaViT 与分块打包(NaViT et le patch-n'-pack)

NaViT ((Dehghani  et al., 2023) a prouvé que ce schéma est efficace à grande échelle.

1. Pour chaque image de la série, pour déterminer la taille de la pièce de l'image (par exemple 14) calculer la taille de la pièce de l'image.
2. Pour chaque image, les blocs d'image sont placés dans leur propre séquence de changements.
3. Rassembler tous les blocs d'images de l'image en une longue séquence de lots.
4. Construire un bloc à angle pour que le bloc d'image A puisse se concentrer uniquement sur l'image A 内部。
5. porter l'information de la position de chaque image du bloc ⋅

Il contient 336x336 ((576 词元)、224x224 ((256 词元) et 448x336 ((768 词元) 三张图像的批次,变成一个1600 词元序列,配有1600x1600块对角掩码──无需填充,没有浪费的计算,变换器可以处理任意宽高比──

NaViT a également introduit des entraînements pour la réduction des blocs d'image: dans l'ensemble du lot, 50% des blocs d'image sont abandonnés, tout en réalisant la normalisation et l'accélération de l'entraînement.

### Les résultats de l'enquête ont été obtenus.

L'AnyRes de LLaVA-NeXT est une alternative pratique à l'image à haute résolution et à un codeur fixe (CCLIP ou SigLIP de résolution 336), pour les blocs d'image:

1. Par exemple, le tableau est le plus large et le plus large.
2. Pour couper l'image complète en toile, chaque bloc devient un seul 336x336
3. 另外生成缩略图:将整张图像缩放为 336x336,作为全局上下文词元──
4. Uzu结的 336 编码器编码每块,拼接各块词元与缩略图词元

Pour l'adoption de 2x2 网格加缩略图的 672x672 图像:4 * 576 + 576 = 2880 个视觉词元──开销大但有效,LLM

Le codeur prend fin et ne prend en charge que la résolution unique, AnyRes est le premier chemin de choix. Les images génèrent une augmentation du nombre de mots: 1344x1344 images utilisant 4x4 网格时, produisant 9216 + 576 ≈ 9800 mots, dépassant 8k LLM en tout texte avant son arrivée.

### Le produit est le produit de l'industrie de l'électricité.

Qwen2-VL  introduit plusieurs modes de rotation position intégrées (Multimodal Rotary Position Embedding) ⋅ pas besoin de la position de la NaViT ou de la position de la résistance de chaque image, chaque image est transportée à trois dimensions de position ⋅ temps ⋅ hauteur ⋅ largeur ⋅ requête/key rotation pour traiter n'importe quel H、 W 和 temps de longueur ⋅

M-RoPE  sans besoin de reentraînement dès lors pour fournir une résolution d'origine. Pour le temps de préférence, l'entrée de HxW image, image de bloc de l'installation génère H/14 x W/14 个词元, chaque词元 obtenir (t=0, r=row, c=col) position, RoPE utilise la bonne fréquence de rotation attention, dès lors que possible.

Contrairement à AnyRes, M-RoPE est produit à résolution de résistance.$O(H \times W / P^2)$个词元,没有乘法式分块开销――与 NaViT不同, elle exige toujours que chaque fois que la propagation se fait uniquement avec une seule image――

### Le nombre de personnes concernées

NaFlex est le modèle de contrôle de l'image de SigLIP 2. Un modèle unique prend en charge plusieurs séquences de longueur de séquence dans la réflexion.

语义任务 (分类、检索) utiliser 256 mots, OCR ou diagramme comprendre utiliser 1024 mots.

### Le masque d'emballage)

Le bloc à angle est le lieu le plus facile à réaliser.`N_total`、 couvrant l'image `i=0..B-1`、 leur longueur pour `n_i`Les étoiles sont en forme.`(N_total, N_total)`Le cache-cache`M`Dans deux indices qui se trouvent dans le même bloc d'images, on peut construire une liste de longueur cumulée:

```
offsets = [0, n_0, n_0+n_1, ..., N_total]
M[i, j] = 1 iff there exists b where offsets[b] <= i < offsets[b+1] and offsets[b] <= j < offsets[b+1]
```

PyTorch 中用 `torch.block_diag`Ou apparemment collecter une ligne est réalisée.`cu_seqlens`) complètement surpassé le masque, directement à l'aide de la longueur accumulée de la quantité de données dans la séquence;

### 词元预算(Budgets de dépôt de mots)

按任务选择策略:

- OCR / 文档:1024-4096 词元──使用 1024 词元的 SigLIP 2 NaFlex, 或 AnyRes 3x3 + 缩略图──
- 图表和 UI: dans l'origine 384-448 分辨率下使用 729-1024 词元──采用最大像素上限的Qwen2.5-VL 动态分辨率──
- Naturfoto:256-576 词元足够, 下游 LLM 已能看到足够信息──在内容密度高的地方付出词元成本──
- 视频:空间池化后每 64-128 词元,2-8 FPS──第 12.17 课讨论此项──

Règles de production 2026: selon les tâches sélectionnées pour déterminer la limite maximale de la taille, en respectant les limites maximales, en respectant les normes de taille, en respectant les exigences de la taille et de la taille des pièces, en respectant les exigences de la taille et de la taille des pièces.`min_pixels`et `max_pixels`C'est le moyen de régulation.

```figure
mm-patch-n-pack
```

## 实际应用(Utilisez-le)

`code/main.py`Pour réaliser des blocs de séquences de images en série, il s'agit de:

- 接收图像尺寸 (H, W) 列表──
- 计算图像块大小为 14 时每张图像的序列长度──
- Le terme "région" désigne la région de la région de la Côte d'Ivoire.`sum(n_i)`De la seule séquence.
- 构建块对角注意力掩码 (): 密形式)
- Comparer le coût de l'emballage à l'encombrement de la forme carrée, de tout autre élément.
- Pour les fractions mixtes de recevoir, de graphes, de photos, de photos, de photos, de photos, de photos, de photos, de photos, de photos, de photos, de photos, de photos, de photos, de photos, de photos, de photos, de photos, de photos, de photos, de photos, de photos, de photos, de photos, de photos, de photos, de photos, de photos, de photos, de photos, de photos, de photos, de photos, de photos, de photos, de photos, de photos, de photos, de photos, de photos, de photos, de photos, de photos, de photos, de photos, de photos, de photos, de photos, de photos, de photos, de photos, de photos, de photos, de photos, de photos, de photos, de photos, de photos, de photos, de photos.

Les chiffres que nous obtenons expliquent pourquoi chaque VLM ouvert en 2026 utilise des blocs de paiement.

## 交付成果(Envoyez-le)

本课交付 `outputs/skill-resolution-budget-planner.md` donner un taux de travail élevé et un taux de travail élevé (OCR, diagramme, photo, vidéo) et un budget de mots, il choisit une stratégie adaptée (NaFlex, AnyRes, M-RoPE ou un quadrature fixe), et produit des demandes de configuration pour déterminer la taille du VLM, en utilisant cette compétence pour le produit, afin d'éviter que la croissance de mots ne se produise 10 fois plus tard que le budget ne soit retardé.

## 练习(Les exercices)

1. 收据尺寸为600x1500(1:2.5)──image block size为14 时,原生分辨率产生多少词元?正方形缩小到336 后是多少?

2. Pour quatre images construire un bloc à un angle masquerade, sa longueur de séquence est de 256,576、729、1024。`256^2 + 576^2 + 729^2 + 1024^2`Je suis là.

3. Pour 1792x896 图像、图像块 14, comparer: a) la forme carrée réduite à 336 recodifier; b) N'importe quel résumé 2x1 + 缩略图; c) le résumé original M-RoPE── quelles sont les mots les plus restreints ?

4. 实现 en proportion rejeté des blocs d'image: donné un certain ordre de coupe, moyen 随机丢弃 50% 词元,并相应更新块对角掩码──测掩码稀疏度变化──

5. 阅读 Qwen2-VL 论文(arXiv:2409.12191) 第 3.2 节──用两句话描述 `min_pixels`et `max_pixels`Le contrôle de ce que c'est, et pourquoi le haut et le bas sont importants.

## 关键术语(Conditions clés)

| 术语（Term） | 常见说法 | 准确含义 |
|------|-----------------|------------------------|
| 分块打包（Patch-n'-pack） | “NaViT 式打包” | 将不同图像的变长图像块序列拼接到一个批次维度 |
| 块对角掩码（Block-diagonal mask） | “打包掩码” | 将每张图像的图像块限制为只关注自身，而不关注打包序列中的相邻图像 |
| AnyRes | “LLaVA-NeXT 分块” | 将高分辨率图像切成固定大小的网格块，加上全局缩略图；用固定编码器编码每块 |
| NaFlex | “SigLIP 2 原生灵活模式” | 单个 SigLIP 2 检查点，无需重新训练就能在推理时服务 256/729/1024 词元预算 |
| M-RoPE | “多模态 RoPE” | 三维旋转位置编码（时间、行、列），无需位置表即可处理任意 H、W、T |
| cu_seqlens | “FlashAttention 打包” | FlashAttention 变长路径用于替代稠密块对角掩码的累积长度张量 |
| min_pixels / max_pixels | “分辨率边界” | Qwen2.5-VL 的逐请求调节参数，约束极小或极大输入的词元数量 |
| 视觉词元预算（Visual token budget） | “每张图像有多少词元” | 每图输出图像块词元的粗略数量，决定 LLM 提示词预算和注意力成本 |

## 延伸阅读(Profondir la lecture)

- [Dehghani 等人：《分块打包（Patch n' Pack）：NaViT》（arXiv:2307.06304）](https://arxiv.org/abs/2307.06304)
- [Wang 等人：Qwen2-VL（arXiv:2409.12191）](https://arxiv.org/abs/2409.12191)
- [Laurençon 等人：《构建视觉语言模型时，什么最重要？（What matters when building vision-language models?）》（Idefics2，arXiv:2405.02246）](https://arxiv.org/abs/2405.02246)
- [Tschannen 等人：SigLIP 2（arXiv:2502.14786）](https://arxiv.org/abs/2502.14786)
- [Qwen 团队：《Qwen2.5-VL 技术报告（Qwen2.5-VL Technical Report）》（arXiv:2502.13923）](https://arxiv.org/abs/2502.13923)
