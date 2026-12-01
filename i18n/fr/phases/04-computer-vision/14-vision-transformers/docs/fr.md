# 视觉 Transformer (Vision Transformers, ViT)

> Pour couper l'image en un bloc d'image, pour voir chaque bloc en un mot, pour utiliser le standard transformateur, puis pour continuer vers l'avant.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 7 第 02 课（自注意力），阶段 4 第 04 课（图像分类）
**Time:** 约 45 分钟

## Objectifs d'apprentissage)

- De zéro réalisation de blocs d'image emplacements ∞ pouvant apprendre position emplacements ∞ catégories de mots et transformateurs  modules de codeur, construire le minimum de ViT
- Expliquer pourquoi les gens ont pensé que les VT avaient besoin de données de formation de la mer, jusqu'à ce que les DET et les MAE prouvent que ce n'était pas le cas
- Comparer les architectures de ViT、Swin、ConvNeXt, séparément pour les sans précédent、 attention des fenêtres locales、卷积主干
- Utilisation `timm`Avec des normes de recherche / micro-régulation, les petits groupes de données sur les micro-régulations pré-entraînement ViT

## 问题(Le problème)

十年间,卷积几乎就是计算机视觉的代名词――卷积神经网络 (CNN) possède un fort biais de归纳偏置 (Bias inductives), tels que la localisation、平移等变性, les gens pensent que cela ne peut être remplacé.

La conclusion est que le transformateur manque de préalables utiles, mais peut apprendre suffisamment de données pour les utiliser. Les travaux de suivi de DeiT、MAE、DINO montrent que, à condition d'utiliser un programme de formation approprié, y compris un entraînement de renforcement, un entraînement de pré-contrôle personnel, un excellent entraînement, un peu plus de ViT sur les données.

Jusqu'en 2026, la CNN pure est toujours en compétition sur les appareils de bordure, ConvNeXt le plus fort; mais les autres domaines sont dirigés par Transformer 主导:分割(Mask2Former、SegFormer) 检测(DETR、RT-DETR)、多模态(CLIP、SigLIP)、视频(VideoMAE、VJEPA)。La structure des modules de ViT est un contenu à maîtriser。

## 概念(Le concept)

### Le pipeline)

```mermaid
flowchart LR
    IMG["图像<br/>(3, 224, 224)"] --> PATCH["图像块嵌入<br/>卷积 16x16 s=16<br/>-> (768, 14, 14)"]
    PATCH --> FLAT["展平为<br/>(196, 768) 词元"]
    FLAT --> CAT["在开头添加<br/>[CLS] 词元"]
    CAT --> POS["添加可学习<br/>位置嵌入"]
    POS --> ENC["N 个 Transformer<br/>编码器模块"]
    ENC --> CLS["取 [CLS]<br/>词元输出"]
    CLS --> HEAD["MLP 分类器"]

    style PATCH fill:#dbeafe,stroke:#2563eb
    style ENC fill:#fef3c7,stroke:#d97706
    style HEAD fill:#dcfce7,stroke:#16a34a
```

共七步──图像块 -> 词元 -> 注意力 -> 分类器── chaque variante, y compris DeiT、Swin、ConvNeXt、MAE 预训练, ne change que l'un des deux étapes des sept étapes, le reste reste reste inchangé──

### 图像块嵌入(Pach intégration)

关键在第一卷积──卷积核大小为 16,步幅为 16,因此 224x224 图像变化由16x16 图像块组成的14x14 网格,每个块投影为768 维嵌入──单次卷积同时完成分块与线性投影──

```
输入： (3, 224, 224)
卷积（3 -> 768, k=16, s=16，无填充）：
输出： (768, 14, 14)
展平空间维度：(196, 768)
```

196 个图像块 = 196 个词元──每个词元的特征维度为 768  ViT-B)、1024  ViT-L) 或 1280  ViT-H)──

### 类别词元(Tonnet de classe)

Dans le premier ordre, ajoutez un vecteur d'apprentissage:

```
tokens = [CLS; patch_1; patch_2; ...; patch_196]   形状 (197, 768)
```

Après avoir passé par le Transformer,`[CLS]`Le résultat est le résultat de l'image.

### 位置嵌入(Inplementation positionnelle)

Transformer 没有内置空间位置概念── pour chaque mot ajouter un émetteur d'apprentissage:

```
tokens = tokens + learned_pos_embedding   （形状同样为 (197, 768)）
```

L'intégration est un paramètre de modèle; l'entraînement basé sur la gradience le rend adapté à la structure d'image en deux dimensions.

### Transformer 编码器模块(Block de l'encodeur du transformateur)

标准结构:多头自注意力(Multi-Head Self-Attention) 多层感知机(Multilayer Perceptron,MLP) 残差连接、前置层归归一化(Pre-LayerNorm) ⋅

```
x = x + MSA(LN(x))
x = x + MLP(LN(x))

MLP 包含两层，使用 GELU： Linear(d -> 4d) -> GELU -> Linear(4d -> d)
```

ViT-B/16  Compile 12 modules de ce type, chaque module a 12 têtes d'attention, un total de 86M paramètres。

### Pourquoi utiliser la première couche de régulation ?

早期 Transformer 使用后置层归一化 Post-LN,`x = LN(x + sublayer(x))`), pas pré-chauffée, très difficile à entraîner sur 6 à 8 niveaux.`x = x + sublayer(LN(x))`) ne nécessite pas de préchauffement, mais peut également être entraîné à la stabilité.

### 图像块大小的权衡(Tréduction de la taille du patch)

- 16x16 图像块 -> 196 个词元,标准选择──
- 32x32 图像块 -> 49 个词元, plus rapide, mais la résolution est plus faible.
- 8x8 图像块 -> 784 个词元, plus précisément, mais $O(n^2)$Le coût de l'attention est difficile à étendre.

图像块越大,词元越少,速度越快,但空间细节越少──SwinV2 dans les fenêtres de séparation utilise 4x4 图像块──

### DeiT 在 ImageNet-1k 上训练 ViT 的方案(Récette de DeiT pour former ViT sur ImageNet-1k)

Il a été réalisé un programme de formation de premier plan de la société de l'information et de l'information (CIT) et a été réalisé en 2020 avec le seul moyen de faire des ajustements:

1. 强数据增强:RandAugment、Mixup、CutMix、随机擦除(Random Erasing)。
2. 随机深度(Stochastic Depth): entraînement 随机丢弃整个模块──
3. 重复增强(Répéter l'augmentation): la même image dans chaque lot de la même série 3 fois。
4. Le modèle d'enseignement de CNN peut améliorer encore la précision.

Tous les programmes de formation modernes sont issus de la société.

### Swin et ConvNeXt

- **Swin**(Liu 等,2021): attention basée sur la fenêtre. Chaque module ne calcule l'attention que dans la fenêtre locale.
- **ConvNeXt**(Liu 等,2022): une nouvelle conception de CNN, en utilisant la sélection d'architecture de Swin, y compris les unités de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche de couche

En 2026, les ConvNeXt-V2 et Swin-V2 atteignent le niveau de production; la vraie sélection dépend de la technique de prévision, de la ConvNeXt plus adaptée à la compilation à la limite, ainsi que du matériel de pré-entraînement.

### MAE 预训练(MAE prétraining)

掩码自编码器(Masked Autoencoder,MAE;He等,2022):随机遮蔽 75% des blocs d'image, entraînement编码器 seulement traiter 25% de visible, reentraînement小型解码器根据编码器输出重建被遮蔽的图像块──预训后丢弃解码器,微调编码器──

MAE utilise ViT  seulement avec ImageNet-1k 就能训练并达到当前最优的状态,SOTA) niveau,是当前默认自监督方案──

```figure
batchnorm-inference
```

## 动手构建(Cachez-le)

### 第 1 步: image bloc嵌入(Étapes 1: Embedding de patch)

```python
import torch
import torch.nn as nn

class PatchEmbedding(nn.Module):
    def __init__(self, in_channels=3, patch_size=16, dim=192, image_size=64):
        super().__init__()
        assert image_size % patch_size == 0
        self.proj = nn.Conv2d(in_channels, dim, kernel_size=patch_size, stride=patch_size)
        num_patches = (image_size // patch_size) ** 2
        self.num_patches = num_patches

    def forward(self, x):
        x = self.proj(x)
        return x.flatten(2).transpose(1, 2)
```

Une fois de déplacement, une fois de déplacement, c'est la transformation complète de l'image.

### 第 2 步: Transformer 模块(Étapes 2: Bloc de transformateur)

Le premier est le lien entre les deux.

```python
class Block(nn.Module):
    def __init__(self, dim, num_heads, mlp_ratio=4, dropout=0.0):
        super().__init__()
        self.ln1 = nn.LayerNorm(dim)
        self.attn = nn.MultiheadAttention(dim, num_heads, dropout=dropout, batch_first=True)
        self.ln2 = nn.LayerNorm(dim)
        self.mlp = nn.Sequential(
            nn.Linear(dim, dim * mlp_ratio),
            nn.GELU(),
            nn.Dropout(dropout),
            nn.Linear(dim * mlp_ratio, dim),
            nn.Dropout(dropout),
        )

    def forward(self, x):
        a, _ = self.attn(self.ln1(x), self.ln1(x), self.ln1(x), need_weights=False)
        x = x + a
        x = x + self.mlp(self.ln2(x))
        return x
```

`nn.MultiheadAttention` responsable de la décomposition de l'attention                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  `batch_first=True`, donc la forme`(N, seq, dim)`Il y a une autre.

### 第 3 步:ViT 模型(Étapes 3: Le ViT)

```python
class ViT(nn.Module):
    def __init__(self, image_size=64, patch_size=16, in_channels=3,
                 num_classes=10, dim=192, depth=6, num_heads=3, mlp_ratio=4):
        super().__init__()
        self.patch = PatchEmbedding(in_channels, patch_size, dim, image_size)
        num_patches = self.patch.num_patches
        self.cls_token = nn.Parameter(torch.zeros(1, 1, dim))
        self.pos_embed = nn.Parameter(torch.zeros(1, num_patches + 1, dim))
        self.blocks = nn.ModuleList([
            Block(dim, num_heads, mlp_ratio) for _ in range(depth)
        ])
        self.ln = nn.LayerNorm(dim)
        self.head = nn.Linear(dim, num_classes)
        nn.init.trunc_normal_(self.pos_embed, std=0.02)
        nn.init.trunc_normal_(self.cls_token, std=0.02)

    def forward(self, x):
        x = self.patch(x)
        cls = self.cls_token.expand(x.size(0), -1, -1)
        x = torch.cat([cls, x], dim=1)
        x = x + self.pos_embed
        for blk in self.blocks:
            x = blk(x)
        x = self.ln(x[:, 0])
        return self.head(x)

vit = ViT(image_size=64, patch_size=16, num_classes=10, dim=192, depth=6, num_heads=3)
x = torch.randn(2, 3, 64, 64)
print(f"output: {vit(x).shape}")
print(f"params: {sum(p.numel() for p in vit.parameters()):,}")
```

Environ 2,8 M de paramètres, c'est un micro-type de ViT que le CPU peut traiter.`dim=768, depth=12, num_heads=12`Il y a une autre.

### 第 4 步: Basic check,单图推理(Étapes 4: Vérifie la santé mentale  inférence d'image unique)

```python
logits = vit(torch.randn(1, 3, 64, 64))
print(f"logits: {logits}")
print(f"probs:  {logits.softmax(-1)}")
```

应能无错运行,概率之和为 1

## 实际使用(Use It)

`timm`提供所有 ViT 变体及其ImageNet 预训练权重──一行即可:

```python
import timm

model = timm.create_model("vit_base_patch16_224", pretrained=True, num_classes=10)
```

`timm`Il est également utilisé dans les applications de transformateurs de vision de 2026 pour la production de l'API.

), pour les travaux de mode d'image et de texte,`transformers`提供 CLIP、SigLIP、BLIP-2、LLaVA── ces modèles sont des éditeurs d'images ViT 变体──

## 交付成果(Envoyez-le)

Le programme de formation

- `outputs/prompt-vit-vs-cnn-picker.md`Selon la taille du groupe de données, les ressources de calcul et la technique de calcul, les propositions de choix entre les données ViT, ConvNeXt et Swin sont les suivantes:
- `outputs/skill-vit-patch-and-pos-embed-inspector.md`: vérification ViT image bloc emplacement et position emplacement forme est-il correspondant modèle de longueur de séquence prévue, pour détecter les erreurs de transplantation les plus courantes:.

## 练习(Les exercices)

1. **（简单）**打印上述微型 ViT 一次前向传播中每中间张量的形状──确认:输入 `(N, 3, 64, 64)`-> 图像块 `(N, 16, 192)`-> 加 CLS 后 `(N, 17, 192)`-> Les types de données`(N, 192)`- - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -`(N, num_classes)`Il y a une autre.
2. **（中等）**Dans la quatrième classe, la synthèse des données CIFAR sur les préparatifs de formation`timm`Comparison avec les données de la même résolution, temps de formation et taux de précision.
3. **（困难）**Pour le micro ViT  Réalisation de l'EMA  Pré-entraînement: couvrir 75% des blocs d'image, entraînement des codeurs et des petits décodeurs reconstruire un bloc de couverture  évaluation du pré-entraînement  recherche de données sur la synthèse  Résultats de la recherche de données  Linière 

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 图像块嵌入（Patch embedding） | “第一个卷积” | 卷积核大小 = 步幅 = 图像块大小的卷积，将图像转为词元嵌入网格 |
| 类别词元（Class token） | “[CLS]” | 添加在词元序列开头的可学习向量，最终输出是全局图像表示 |
| 位置嵌入（Positional embedding） | “学习出来的位置” | 加到每个词元上的可学习向量，让 Transformer 知道每块来自哪里 |
| 前置层归一化（Pre-LN） | “子层之前做 LayerNorm” | 稳定的 Transformer 变体：使用 `x + sublayer(LN(x))`，而不是 `LN(x + sublayer(x))` |
| 多头注意力（Multi-head attention） | “并行注意力” | 将标准 Transformer 注意力拆到 num_heads 个独立子空间中，之后拼接 |
| ViT-B/16 | “基础规模，图像块 16” | 标准规模：dim=768、depth=12、heads=12、patch_size=16、image=224，约 86M 参数 |
| 数据高效图像 Transformer（Data-efficient Image Transformers，DeiT） | “数据高效的 ViT” | 仅在 ImageNet-1k 上使用强增强训练的 ViT，证明大型预训练数据集并非严格必需 |
| 掩码自编码器（Masked Autoencoder，MAE） | “遮蔽后重建” | 自监督预训练：遮蔽 75% 图像块并重建，是主流 ViT 预训练方案 |

## 延伸阅读(Profondir la lecture)

- [一张图像相当于 16x16 个词（Dosovitskiy 等，2020）](https://arxiv.org/abs/2010.11929)Le sujet:
- [DeiT：数据高效的图像 Transformer（Touvron 等，2020）](https://arxiv.org/abs/2012.12877)Comment faire une formation en ligne ?
- [掩码自编码器是可扩展的视觉学习器（He 等，2022）](https://arxiv.org/abs/2111.06377):MAE 预训练
- [timm 文档](https://huggingface.co/docs/timm): production utilisant divers transformateurs visuels
