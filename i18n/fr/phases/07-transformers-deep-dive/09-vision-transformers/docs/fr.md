# 视觉 Transformer (Vision Transformers, ViT)

> L'image est la toile d'un bloc, la phrase est la toile d'un mot, le même transformateur peut traiter.

**Type:** Build
**Languages:** Python, Rust
**Prerequisites:** 阶段 7 · 05（完整 Transformer），阶段 4 · 03（卷积神经网络），阶段 4 · 14（视觉 Transformer 入门）
**Time:** ~45 分钟

## 问题(Le problème)

Avant 2020, le computer vision signifiait le volume de données.

Dosovitskiy 等(2020) 一张图像值 16x16 个词(An Image is Worth 16x16 Words) indique qu'on peut complètement supprimer le vol: faire de l'image une petite partie fixe, projeter chaque partie en ligne, réintroduire le séquence dans le standard Transformer 编码器── assez grand, par exemple dans l'imageNet-21k ou dans un ensemble de données plus grand.

ViT a ouvert en 2026 un modèle plus large: une architecture, plusieurs modèles.

En 2026, le ViT et ses successeurs (DeiT, Swin, DINOv2, ViT-22B, SAM3) occupent la plupart des domaines de la vision.

## 概念(Le concept)

![图像 → 图块 → 词元 → Transformer](../assets/vit.svg)

### 第 1 步:图块化(Étap 1  patch)

Il va`H × W × C`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `N × (P·P·C)`La configuration typique:`224 × 224`- Je suis en train de faire une photo.`16 × 16`On a 196 blocs, chacun avec 768 valeurs.

```
图像 (224, 224, 3) → 14 × 14 网格，每图块 16x16x3 → 196 个长度 768 的向量
```

Les petits blocs signifient plus de mots, plus de résolution, ainsi que le coût de la seconde attention; les grands blocs sont plus grossiers, plus abordables.

### 第 2 步:线性嵌入(Étape 2  intégration linéaire)

Un tableau d'apprentissage est présenté en plan.`d_model`◊ Il est égal au volume de la masse nucléaire`P`、 pas de plus en plus`P`Le pyTorch est directement dans le centre.`nn.Conv2d(C, d_model, kernel_size=P, stride=P)`, deux voies sont possibles.

### 第 3 步: préposition`[CLS]`词元并添加位置嵌入(Étapes 3  prépensez le jeton CLS, ajoutez des emblèmes positionnels)

- Avant de mettre un à apprendre `[CLS]`Le terme est utilisé pour la définition d'images.
- 添加可学习位置嵌入 (en anglais)
- Après 2024, le RoPE s'est étendu à deux dimensions, parfois à l'utilisation de l'intégration visible.

### 第 4 步: Standard Transformer 编码器(Étapes 4  codificateur standard de transformateur)

Je suis en train de me faire une idée .`LayerNorm → Self-Attention → + → LayerNorm → MLP → +`模块, 完全相同与BERT,没有视觉专专层──这是论文最有启发性的结论──

### 第 5 步:输出头(Étapes 5  tête)

Pour les classes`[CLS]`隐藏状态 → 线性层 → softmax──DINOv2 或 SAM 则丢弃 `[CLS]`, directement à l'aide de l'impression de blocs

### 重要变体(Variantes qui comptent)

| 模型 | 年份 | 变化 |
|-------|------|--------|
| ViT | 2020 | 原始方案，固定图块大小，完整全局注意力。 |
| DeiT | 2021 | 蒸馏，可仅在 ImageNet-1k 上训练。 |
| Swin | 2021 | 带移位窗口的分层结构，固定的次二次成本。 |
| DINOv2 | 2023 | 自监督，无需标签，最佳通用视觉特征。 |
| ViT-22B | 2023 | 22B 参数，扩展定律适用。 |
| SigLIP | 2023 | ViT 与语言配对，使用 sigmoid 对比损失。 |
| SAM 3 | 2025 | 分割一切；ViT-Large 与可提示掩码解码器。 |

### Pourquoi ça a pris du temps ?

ViT a besoin de * une grande quantité de données pour rivaliser avec CNN, car il n'a pas de retrait de CNN (placement immutable, localité). Si > 100 millions de pages de l'image de marque ou de forte formation de pré-surveillance, la même quantité de calcul de CNN est toujours en vigueur.

```figure
n5-patch-stream
```

## 动手实现(Cachez-le)

参见 `code/main.py` La simple mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la logique et de la vérification de la logique  Ne pas être entraîné, toute vitesse de la vitesse réelle nécessite PyTorch et quelques heures de temps de GPU 

### 第 1 步:模拟图像(Étapes 1: image fausse)

- Je veux le faire .`(R, G, B)`L'image de l'ensemble de la liste est de 24 × 24 images RGB.

### Section 2 步:图块化(Étapes 2: parche)

```python
def patchify(image, P):
    H = len(image)
    W = len(image[0])
    patches = []
    for i in range(0, H, P):
        for j in range(0, W, P):
            patch = []
            for di in range(P):
                for dj in range(P):
                    patch.extend(image[i + di][j + dj])
            patches.append(patch)
    return patches
```

按光顺序遍历网格,即行优先──所有VIT都使用这个顺序──

### 第 3 步:线性嵌入(Étapes 3: intégration linéaire)

Les étoiles sont multipliées par le temps.`(patch_flat_size, d_model)`矩阵──验证前置 `[CLS]`后输出形状为 `(N_patches + 1, d_model)`Il y a une autre.

### 第 4 步: calculer la valeur de la vitesse réelle de la vitesse (étape 4: calculer les paramètres pour une vitesse réaliste)

打印 ViT-Base 参数:12 层、12 头、d=768、patch=16──与ResNet-50(约25M) comparison。ViT-Base 约86M,ViT-Large 约307M,ViT-Huge 约632M──

## 实际应用(Utilisez-le)

```python
from transformers import ViTImageProcessor, ViTModel
import torch
from PIL import Image

processor = ViTImageProcessor.from_pretrained("google/vit-base-patch16-224-in21k")
model = ViTModel.from_pretrained("google/vit-base-patch16-224-in21k")

img = Image.open("cat.jpg")
inputs = processor(img, return_tensors="pt")
out = model(**inputs).last_hidden_state   # (1, 197, 768): [CLS] + 196 patches
cls_emb = out[:, 0]                       # image representation
```

**DINOv2 嵌入是 2026 年图像特征的默认方案。**结骨干, entraînement de type de sortie, adapté à la classification, à la recherche, à la recherche, à la description de l'image, à la description du tableau.

**选择图块大小。**Il est également possible de faire des analyses de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille.

## 交付成果(Envoyez-le)

参见 `outputs/skill-vit-configurator.md` Cette compétence est basée sur le volume du jeu de données, la résolution et le budget de calcul, pour sélectionner des tâches de nouvelle vision ViT 变体和图块大小──

## 练习(Les exercices)

1. **简单。**运行  référencement`code/main.py` Le nombre de blocs de vérification est égal à `(H/P) * (W/P)`,展平图块维度 équivaut à `P*P*C`Il y a une autre.
2. **中等。**实现二维正弦位置嵌入, sera chaque section `row`et `col`Il est également utilisé pour la mise en œuvre de la méthode de calcul de la méthode de calcul de la méthode de calcul de la méthode de calcul de la méthode de calcul de la méthode de calcul de la méthode de calcul de la méthode de calcul de la méthode de calcul de la méthode de calcul de la méthode de calcul de la méthode de calcul de la méthode de calcul de la méthode de calcul de la méthode de calcul de la méthode de calcul de la méthode de calcul de la méthode de calcul de la méthode de calcul de la méthode de calcul de la méthode de calcul de la méthode de calcul de la méthode de calcul de la méthode de calcul de la méthode de calcul de la méthode de calcul de la méthode de calcul de la méthode de calcul de la méthode de calcul de la méthode de calcul de la méthode de calcul de la méthode de calcul de la méthode de calcul de la méthode de calcul de la méthode de calcul de la méthode de calcul de la méthode de calcul de la méthode de calcul de la méthode de calcul de la méthode de calcul de calcul de la méthode de calcul de la méthode de calcul de la méthode de calcul de calcul de la méthode de calcul de la méthode de calcul de calcul de la méthode de calcul de la méthode de calcul de calcul de la méthode de calcul de la méthode de calcul de calcul de la méthode de calcul de la méthode de calcul de calcul de la méthode de calcul de la méthode de calcul de calcul de la méthode de calcul de calcul de la méthode de calcul de la méthode de calcul de calcul de la méthode de calcul de calcul de la méthode de calcul de calcul de calcul de la méthode de calcul de calcul de la méthode de calcul de calcul de la méthode de calcul de la méthode de calcul de calcul de calcul de calcul de calcul de la méthode de calcul de la méthode de calcul de la méthode de calcul de calcul de la méthode de calcul de calcul de calcul de calcul de la méthode de calcul de calcul de la méthode de calcul de la méthode de calcul de calcul de la méthode de calcul de calcul de calcul de calcul de calcul de la méthode de calcul de calcul de calcul de la méthode de calcul de calcul de la méthode de calcul de
3. **困难。**构建三层 ViT(PyTorch), utiliser 4×4 图块在1000张 MNIST 图像上训练,测量测试准确率──再在同样1000张图像上加入 DINOv2 预训练(简化为训练编码器从被遮蔽图块预测图块嵌入)──准确率是否提高?

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 图块（Patch） | “视觉 Transformer 的词元” | 图像中 `P × P × C` 区域像素值的展平向量。 |
| 图块化（Patchify） | “切开再展平” | 将图像切成不重叠图块，各自展平为向量。 |
| `[CLS]` 词元 | “图像摘要” | 前置的可学习词元，其最终嵌入就是图像表示。 |
| 归纳偏置（Inductive bias） | “模型的假设” | ViT 比 CNN 的先验更少，需要更多数据弥补差距。 |
| DINOv2 | “自监督 ViT” | 通过图像增强与动量教师无标签训练，提供 2026 年最佳通用图像特征。 |
| SigLIP | “CLIP 后继” | 用 sigmoid 对比损失训练 ViT 与文本编码器；相同计算量下优于 CLIP。 |
| Swin | “窗口化 ViT” | 带局部注意力与移位窗口的分层 ViT，复杂度低于二次。 |
| 寄存器词元（Register tokens） | “2023 年的技巧” | 少量额外可学习词元吸收注意力汇聚点，改善 DINOv2 特征。 |

## 延伸阅读(Profondir la lecture)

- [Dosovitskiy 等（2020）：一张图像值 16x16 个词：大规模图像识别的 Transformer（An Image is Worth 16x16 Words: Transformers for Image Recognition at Scale）](https://arxiv.org/abs/2010.11929)Le sujet est le suivant:
- [Touvron 等（2021）：训练数据高效的图像 Transformer 与基于注意力的蒸馏（Training data-efficient image transformers & distillation through attention）](https://arxiv.org/abs/2012.12877)Je suis mort.
- [Liu 等（2021）：Swin Transformer：使用移位窗口的分层视觉 Transformer（Swin Transformer: Hierarchical Vision Transformer using Shifted Windows）](https://arxiv.org/abs/2103.14030)- Je suis un cochon.
- [Oquab 等（2023）：DINOv2：无监督学习稳健视觉特征（DINOv2: Learning Robust Visual Features without Supervision）](https://arxiv.org/abs/2304.07193)Je suis désolé.
- [Darcet 等（2023）：视觉 Transformer 需要寄存器（Vision Transformers Need Registers）](https://arxiv.org/abs/2309.16588)Le système de réparation de données est le plus important.
