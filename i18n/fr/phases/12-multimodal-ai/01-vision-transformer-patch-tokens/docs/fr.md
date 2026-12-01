# 视觉变换器与图像块词元原语(Transformateurs de vision et le primitif à patch-token)

> Avant de procéder à tout traitement multimodal, il faut d'abord transformer l'image en transformateur (Transformer) séquence de mots acceptables. Le projet de 2020 de ViT a donné un schéma de 16x16 像素的图像块、线性投影和位置嵌入.

**Type:** Learn
**Languages:** Python, TypeScript（标准库，图像块分词器 + 几何计算器）
**Prerequisites:** 阶段 7（变换器，Transformers）、阶段 4（计算机视觉，Computer Vision）
**Time:** ~120 分钟

## Objectifs d'apprentissage)

- Pour le HxWx3 图像转换为具有正确位置编码 (POSITIONAL CODING) 图像块词元序列, vous devez utiliser le code de position de l'image.
- 根据给定的图像块大小、分辨率、隐藏维度和深度,计算 ViT de séquence de longueur、参数和浮点运算量 (FLOPs) ⋅
- Il s'agit d'une formation de base de l'enseignement supérieur de l'enseignement supérieur.
- 针对下游任务,在 CLS 池化(CLS pooling) 平均值池化(Mean pooling) et寄存器词元之间 faire un choix

## 问题(Le problème)

Le traitement de l'image est un séquence de dimensions. Le texte lui-même est un séquence de trois couleurs. L'image est un réseau de images en deux dimensions qui a trois couleurs, et non un séquence. Si on met chaque image en plaine, une image RGB de 224x224 devient 150 528 mots.

Avant 2020, la méthode de réception de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de la résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de rés

Dosovitskiy et autres) a posé une question directe: sauter CNN 会怎么样? Diviser l'image en blocs d'image de taille fixe (par exemple 16x16), projeter chaque bloc en ligne en un vecteur, ajouter à la position, réenvoyer le séquence dans un changeur ordinaire.

En 2026, le ViT original language est devenu une base reconnue. Chaque édition de la VLM est une version de la même version. La question n'est plus de savoir si l'image doit être utilisée, mais de l'utilisation de plusieurs images.

## 概念(Le concept)

### 将图像块作为词元(Paches comme jetons)

给定形为 `(H, W, 3)`                      `x`Et les images sont de taille`P`, la coupe d'image est composée de blocs d'image non superposés`(H/P) x (W/P)`Chaque pièce est une.`P x P x 3`Le tableau de chaque carré est égal à celui de chaque carré.`3 P^2`Pour la première fois, la forme de l'application est`(3 P^2, D)`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `W_E`, et chaque pièce est représentée dans la dimension cachée du modèle .`D`Il y a une autre.

对于ViT-B/16的典型配置:
- Résolution 224, image bloc grandeur 16 → 网格 14x14 → 196 个图像块词元。
- Chaque pièce contient`16 x 16 x 3 = 768`个像素值, projetée à `D = 768`Il y a une autre.
- Avec un autre à apprendre.`[CLS]`词元 → 序列长度为 197。

图像块投影在数学上等于卷积核大小为 图像块投影在数学上等于卷积核大小为 图像块投影在数学上等于卷积核大小为 图像块投影在数学上等于卷积核大小为 图像块投影在数学上等于卷积核大小为 图像块投影在数学上等于卷积核大小为`P`、 pas de plus en plus`P`、 les échanges de données`D`Le code de production est en fait réalisé comme suit:`nn.Conv2d(3, D, kernel_size=P, stride=P)`线性投影便于理解概念,卷积核形式则便于高效实现

### 位置嵌入(Inpégés positionnels)

图像块没有内在顺序,变换器把它们看作无序集合──早期 ViT 加入可学习的一维位置嵌入──每位置一个768维向量,共 197 个)── Cette pratique est efficace, mais le modèle est lié à la résolution de formation:

Le modèle est un modèle de type 2 à l'angle de rotation. Il est possible de traiter un modèle en fonction de la taille du réseau.

### CLS 词元、池化输出与寄存器词元(CLS jeton, sortie regroupée et jetons de registre)

Comment obtenir une image de classe ?

1. `[CLS]`词元──在图像块序列前添加一个可学习向量──经过全部变换器块后,CLS 词元的隐藏状态就是图像表示──这种方法 est héritée de BERT, par l'original ViT 和 CLIP 使用──
2. 均值池化──对图像块词元的输出隐藏状态取平均值──SigLIP、DINOv2以及大多数现代VLM使用这种方法──
3. 寄存器词元──Darcet 等人(2023) observé, aucun viT dans l'entraînement produira un nombre élevé de faux images, sauf attention.

Cette sélection affectera les tâches de basse gamme. Pour le VLM de l'imagerie, chaque image doit être intégrée dans le module de l'imagerie.

### 预训练:监督、对比、掩码与自蒸(Pré-entraînement: supervisé, contrastif, masqué, autodistilé)

Les activités de formation de la ViT en 2020 à travers la surveillance des classes JFT-300M ont été rapidement remplacées par les méthodes suivantes:

- CLIP(2021): dans 400M pour le tableau sur le faire par rapport à l'apprentissage (en)
- MAE(2021,He 等人): couvre 75% des blocs d'images, reconstruit les images.
- DINO(2021)/ DINOv2(2023): utilisation des structures des enseignants pour effectuer des auto-distillations), sans besoin de marque ou description.
- SigLIP / SigLIP 2(2023、2025): adoption de sigmoid 损失的 CLIP,并通过 NaFlex 支持原生宽高比──它是2026年开放 VLM(Qwen、Idefics2、LLaVA-OneVision) qui occupe la position dominante dans le secteur de la vision.

预训练的选择决定骨干网络擅长什么:CLIP/SigLIP 适合文本进行语义匹配,DINOv2 适合密集视觉特征,MAE 适合作为下游微调(Fine-tuning)

### 缩放定律(Leges de l'évolutivité)

Les résultats de l'étude de ViT 缩放研究 (Zhai 等人, 2022) démontrent que la qualité de ViT est conforme à la taille du modèle, à la taille des données et à la quantité de calcul selon les règles de prédiction.
- Plus de données → meilleure qualité.
- Le volume d'image est un moyen de régulation de la longueur et de la sécurité de la séquence de poids. Le volume d'image de 14 blocs est plus avantageux, mais plus lent que le volume d'image de 16 blocs par image.
- La résolution est un autre moyen de régulation majeur. De 224 à 384 et de nouveau à 512, le prix est presque toujours en double augmentation.

ViT-g/14(1B 参数, image block 14, résolution 224 → 256 个词元) et SigLIP SO400m/14(400M 参数, image block 14) sont les deux principaux codeurs de VLM ouverts en 2026:

### ViT 参数量(Le nombre de paramètres pour un ViT)

完整计算见 `code/main.py`Pour une résolution de 224 ViT-B/16:

```
patch_embed = 3 * 16 * 16 * 768 + 768  =  591k
cls + pos    = 768 + 197 * 768          =  152k
block        = 4 * 768^2 (QKVO) + 2 * 4 * 768^2 (MLP) + 2 * 2*768 (LN)
             = 12 * 768^2 + 3k          =  7.1M
12 blocks    = 85M
final LN    = 1.5k
total       ≈ 86M
```

Avant de commencer à utiliser cette méthode, on calcule grossièrement chaque vit.

### 2026 année de production

La plupart des codeurs VLM en service en 2026 sont en fonction de la norme SigLIP 2 SO400m/14 avec résolution NaFlex:
- 400M de la taille.
- 图像块大小 14,默认分辨率 384 → Chaque image 729 个图像块词元──
- Les tâches de classe d'image sont réalisées en utilisant la valeur moyenne de la formation.
- 4 个寄存器词元, en cours de formation à la LLM
- Œuvre 2D-RoPE, avec un image de taille réduite, pour soutenir la largeur de la vie originale

Chaque décision de la conférence remonte à un article disponible à la lecture.

```figure
image-patch-tokens
```

## 实际应用(Utilisez-le)

`code/main.py`Il s'agit d'un module de calcul de l'image H, W, et de l'image P.

- Formation et longueur des séquences du réseau de l'arrière-plan.
- 合成的8x8 像素玩具图像的词元序列(逐步走过展平 + 投影路径) ⋅
-  selon le nombre de paramètres de l'imagerie de bloc de décomposition  position de bloc de décomposition  changeur de bloc et de sortie 
- 目標分辨率下每次前向传播的浮点运算量──
- Les résultats de l'enquête ont été obtenus au cours de la dernière période de l'enquête.

运行它,将参数与公布的数据对照;;调整图像块大小和分辨率,体会词元数量带来的开销;;

## 交付成果(Envoyez-le)

本课交付 `outputs/skill-patch-geometry-reader.md` Donner une configuration de ViT                                                                                                                                                                                                                                                          

## 练习(Les exercices)

1.  calcul Qwen2.5 VL en original 1280x720 输入、图像块大小为 14 时的图像块词元序列长度──与仅使用 CLS 的表示相比怎么样?

2. Un 1080p (1920x1080) Combien de mots sont produits en 14 ? Un segment de 30 FPS、5 minutes de vidéo totale produit combien de mots de vue ?

3. Utilisation pure Python pour réaliser la mise en valeur moyenne des images de blocs de mots.`forward`Retour à la suite de l'accord.

4. 阅读视觉变换器需要寄存器(Vision Transformers Need Registers) (arXiv:2309.16588) 第 3 节──用两句说明寄存器吸收了什么伪影,以及为什么这会影响下游密集预测──

5. 修改 `code/main.py`Pour le support de l'image de couverture par bloc, équivaut à un tableau de couverture de couverture par bloc, en fonction de la résolution de l'image.

## 关键术语(Conditions clés)

| 术语（Term） | 常见说法 | 准确含义 |
|------|----------------|------------------------|
| 图像块（Patch） | “16x16 像素的正方形” | 输入图像中固定大小、互不重叠的区域，转换为一个词元 |
| 图像块嵌入（Patch embedding） | “线性投影” | 将展平后的图像块像素映射到 D 维向量的共享可学习矩阵（或 stride=P 的 Conv2d） |
| CLS 词元（CLS token） | “分类词元” | 前置的可学习向量，其最终隐藏状态表示整张图像；2026 年已非必选 |
| 寄存器词元（Register token） | “汇聚词元” | 额外的可学习词元，吸收 ViT 在预训练中产生的高范数注意力伪影 |
| 位置嵌入（Position embedding） | “位置信息” | 通过逐位置向量或旋转让模型感知序列顺序；2D-RoPE 是现代默认方案 |
| 网格（Grid） | “图像块网格” | 给定分辨率和图像块大小时，图像块构成的 (H/P) x (W/P) 二维数组 |
| NaFlex | “原生灵活分辨率” | SigLIP 2 的特性：单个模型无需重新训练，就能服务多种宽高比和分辨率 |
| 骨干网络（Backbone） | “视觉塔” | 预训练图像编码器，其图像块词元输出会送入 VLM 中的 LLM |
| 池化（Pooling） | “图像级摘要” | 将图像块词元转换为一个向量的策略：CLS、均值、注意力池化或基于寄存器的方式 |
| 图像块 14 与 16（Patch 14 vs 16） | “更细与更粗的网格” | 图像块 14 为每张图像生成更多词元，OCR 保真度更好但更慢；图像块 16 是经典默认值 |

## 延伸阅读(Profondir la lecture)

- [Dosovitskiy 等人：《一张图像值 16x16 个词（An Image is Worth 16x16 Words）》（arXiv:2010.11929）](https://arxiv.org/abs/2010.11929)原始 ViT。
- [He 等人：《掩码自编码器是可扩展的视觉学习器（Masked Autoencoders Are Scalable Vision Learners）》（arXiv:2111.06377）](https://arxiv.org/abs/2111.06377)MAE、自监督预训练──
- [Oquab 等人：DINOv2（arXiv:2304.07193）](https://arxiv.org/abs/2304.07193) grande taille sans étiquette
- [Darcet 等人：《视觉变换器需要寄存器（Vision Transformers Need Registers）》（arXiv:2309.16588）](https://arxiv.org/abs/2309.16588)寄存器词元和伪影分析──
- [Tschannen 等人：SigLIP 2（arXiv:2502.14786）](https://arxiv.org/abs/2502.14786)2026 年默认视觉塔──
- [Zhai 等人：《扩展视觉变换器（Scaling Vision Transformers）》（arXiv:2106.04560）](https://arxiv.org/abs/2106.04560) expérience en termes de réglementation.
