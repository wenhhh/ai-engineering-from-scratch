# 语义分割:U-Net(Segmentation sémantique  U-Net)

> Le U-Net va faire le partage de chaque image et de chaque classe de images.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 03 课（卷积神经网络），阶段 4 第 04 课（图像分类）
**Time:** ~75 分钟

## Objectifs d'apprentissage)

- 区分语义分割、实例分割和全景分割, pour un problème déterminé sélectionner correctement les tâches
- Utilisez PyTorch à partir de zéro U-Net, contenant des modules de codeur, des bouteilles, des décodageurs et des connexions de saut
-  réalisation de la perte de données, ainsi que des pertes de composants de la division médicale et industrielle actuellement utilisées par défaut
- 阅读按类IU与 Dice指标, diagnostiquer un faible débit de faible objectif, un taux de recul de limite, une précision ou un déséquilibre de classe

## 问题(Le problème)

Pour chaque image, une étiquette est produite, pour chaque image, une étiquette est produite.`H x W`Les données de l'émission sont fournies par le service de télécommunications.`H x W`(语义分割) ou `H x W x N_instances`(en exemple, séparer) ⋅ chaque image nécessite plusieurs millions de prévisions, et non une seule fois.

Cette structure a permis de subdiviser presque tous les produits de prévision visuelle: le masque de tumeurs dans les images médicales, les routes, les routes et les obstacles dans la conduite autonome, les contours des bâtiments et les frontières des terres dans les images satellites, les contours des zones dans les analyses de documents, ainsi que les zones capables d'être capturées dans les robots.

Le problème de l'architecture est simple, il n'est pas simple à résoudre: le réseau doit voir simultanément le contexte général de l'image, c'est-à-dire ce que c'est, ainsi que les détails du cadre, c'est-à-dire quel est le chemin de la route, quel est le chemin de l'homme.

## 概念(Le concept)

### 语义、实例与全景分割(Sémantique contre instance contre panoptique)

```mermaid
flowchart LR
    IN["输入图像"] --> SEM["语义分割<br/>（像素 → 类别）"]
    IN --> INS["实例分割<br/>（像素 → 物体 ID，<br/>仅前景类别）"]
    IN --> PAN["全景分割<br/>（每个像素 → 类别 + ID）"]

    style SEM fill:#dbeafe,stroke:#2563eb
    style INS fill:#fef3c7,stroke:#d97706
    style PAN fill:#dcfce7,stroke:#16a34a
```

- **语义分割（Semantic segmentation）**Dites que cette image est une route, cette image est une voiture. Deux voitures voisines se sont rassemblées en un bloc.
- **实例分割（Instance segmentation）**Il est dans la zone de 3°, il est dans la zone de 5°.
- **全景分割（Panoptic segmentation）**统一二者: chaque image a une catégorie de marque, chaque cas a une unique ID, le contexte régional et les objets disponibles sont divisés.

Le programme de formation en sciences de l'information et de l'information est un outil de formation technique.

### U-Net (la forme du réseau)

```mermaid
flowchart LR
    subgraph ENC["编码器（收缩）"]
        E1["64<br/>H x W"] --> E2["128<br/>H/2 x W/2"]
        E2 --> E3["256<br/>H/4 x W/4"]
        E3 --> E4["512<br/>H/8 x W/8"]
    end
    subgraph BOT["瓶颈"]
        B1["1024<br/>H/16 x W/16"]
    end
    subgraph DEC["解码器（扩张）"]
        D4["512<br/>H/8 x W/8"] --> D3["256<br/>H/4 x W/4"]
        D3 --> D2["128<br/>H/2 x W/2"]
        D2 --> D1["64<br/>H x W"]
    end
    E4 --> B1 --> D4
    E1 -. 跳跃连接 .-> D1
    E2 -. 跳跃连接 .-> D2
    E3 -. 跳跃连接 .-> D3
    E4 -. 跳跃连接 .-> D4
    D1 --> OUT["1x1 卷积<br/>类别"]

    style ENC fill:#dbeafe,stroke:#2563eb
    style BOT fill:#fef3c7,stroke:#d97706
    style DEC fill:#dcfce7,stroke:#16a34a
```

Le codeur quadruple la résolution de l'espace, et le nombre de passages est doublé. Le codeur inverse l'opération quadruple la résolution de l'espace, et le nombre de passages est réduit de moitié.`64 -> num_classes`- Je suis en train de le faire.

 Jump connexion indispensable, c'est parce que le décodeur tente de produire des prédictions de niveau de pixels, il ne voit plus que très peu de caractéristiques.  Pas de connexion de saut, il est impossible de déterminer précisément le bord, car ces informations ont été compressées dans le décodeur.  Jump connexion a donné des caractéristiques de haute résolution calculées dans le processus de prise de cas sous le décodeur à l'écodeur.

### 转置卷积与双线性上采样(Transposé versus l'échantillon ascendant bilinéaire)

Le décodeur doit agrandir la dimension de l'espace, il y a deux options:

- **转置卷积（Transposed convolution）**(le secteur de l'énergie)`nn.ConvTranspose2d`): On peut apprendre à l'échantillon, c'est un schéma de précoce U-Net 默认方案.
- **双线性上采样加 3x3 卷积（Bilinear upsample + 3x3 conv）**Le premier est le premier, le deuxième, le deuxième, le troisième et le troisième.

Les deux systèmes ont été conçus pour la première fois en U-Net.

### 像素网格上交叉(Entropie croisée sur une grille de pixels)

Pour le$C$类语义分割,模型输出为 `(N, C, H, W)`, objectif pour contenir un nombre total d' identifiants de catégories `(N, H, W)`◊交叉与分类时相同, est seulement appliqué à chaque position spatiale:

```math
\text{Loss} = \mathop{\mathrm{mean}}\limits_{(n, h, w)} \left[ -\log\left( \mathop{\mathrm{softmax}}(\text{logits}[n, :, h, w])[\text{target}[n, h, w]] \right) \right]
```

PyTorch de `F.cross_entropy`Origines support cette forme, sans besoin de re-formation.

### Perte de dés et de nécessité

En effet, les images médicales représentent une proportion de 99% des images médicales, mais elles ne sont pas adaptées à la plupart des images.

Dice 损失直接优化预测掩码与真实掩码的重叠, résoudre ce problème:

```math
\begin{aligned}
\mathop{\mathrm{Dice}}(p, y) &= \frac{2 \sum (p \cdot y)}{\sum p + \sum y + \epsilon} \\
\text{Dice}_{\text{loss}} &= 1 - \text{Dice}
\end{aligned}
```

Parmi eux `p`C'est une sorte de diagramme de probabilité de sigmoïde/softmax,`y`C'est la seule chose qui est totalement superposée.

实践中使用**组合损失（Combined loss）**- Le numéro de la liste:

```math
L = L_{\text{cross\_entropy}} + \lambda \cdot L_{\text{dice}} \qquad (\lambda \approx 1)
```

交叉 dans les premiers temps de formation, fournir une stabilité de gradient, Dice 让训后期专注于真正匹配掩码形状──

### 评估指标(Métriques d'évaluation)

- **像素准确率（Pixel accuracy）**Le taux de prédiction de la bonne image est bon pour le calcul.
- **逐类别交并比（IoU per class）**Les taux de change sont les suivants:
- **Dice，像素上的 F1**Comme vous:$\text{Dice} = 2 \cdot \text{IoU} / (1 + \text{IoU})$◊ médecine成像更常用 Dice, auto-conduisant社区更常用 IoU,二者单调相关──
- **边界 F1（Boundary F1）**Les tests de précision sont très importants pour les tests de demi-conducteurs.

Les résultats de la recherche ont été obtenus en raison de la grande variation des résultats obtenus.

### 输入分辨率取舍(compensation de résolution d'entrée)

Le codeur U-Net réduira de quatre fois la résolution, donc seulement lorsque la taille d'entrée peut être déduite de 16 fois, le saut de connexion pour être précisé; d'autres dimensions doivent être remplies ou ajustées en modules de stockage.`H * W * C_max`增长;1024x1024 输入配 1024 瓶通道时, seulement avant de se propager

两种标准应对方式:
1. Il va entrer des blocs, traiter les 256x256 blocs qui se recoupent, refaire un autre.
2. Utiliser un volume de vide (convoltion dilatée) pour remplacer le boîtier, en conservant une résolution plus élevée de l'espace tout en augmentant le champ de réaction, par exemple DeepLab Familia。

Le premier modèle utilise 256x256 un réseau U-Net de 64 entrées et passages de base, en 8 Go de stockage.

```figure
segmentation-flood
```

## 动手实现(Cachez-le)

### 第 1 步:编码器模块(Étapes 1: Bloc de l'encodeur)

两个 3x3 卷积配批归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归

```python
import torch
import torch.nn as nn
import torch.nn.functional as F

class DoubleConv(nn.Module):
    def __init__(self, in_c, out_c):
        super().__init__()
        self.net = nn.Sequential(
            nn.Conv2d(in_c, out_c, kernel_size=3, padding=1, bias=False),
            nn.BatchNorm2d(out_c),
            nn.ReLU(inplace=True),
            nn.Conv2d(out_c, out_c, kernel_size=3, padding=1, bias=False),
            nn.BatchNorm2d(out_c),
            nn.ReLU(inplace=True),
        )

    def forward(self, x):
        return self.net(x)
```

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `bias=False`, parce que la bêta de BN est responsable de la délocalisation.

### 第 2 步:下采样与上采样模块(Étapes 2: Blocs vers le bas et vers le haut)

```python
class Down(nn.Module):
    def __init__(self, in_c, out_c):
        super().__init__()
        self.net = nn.Sequential(
            nn.MaxPool2d(2),
            DoubleConv(in_c, out_c),
        )

    def forward(self, x):
        return self.net(x)


class Up(nn.Module):
    def __init__(self, in_c, out_c):
        super().__init__()
        self.up = nn.Upsample(scale_factor=2, mode="bilinear", align_corners=False)
        self.conv = DoubleConv(in_c, out_c)

    def forward(self, x, skip):
        x = self.up(x)
        if x.shape[-2:] != skip.shape[-2:]:
            x = F.interpolate(x, size=skip.shape[-2:], mode="bilinear", align_corners=False)
        x = torch.cat([skip, x], dim=1)
        return self.conv(x)
```

Il faut juste vérifier la forme de l'espace.`shape[-2:]`), la taille utilisable ne peut être fournie à 16`F.interpolate`, en complément, à la taille totale, les différences de passage sont également traitées, et les différences de passage doivent être clairement signalées, ne pas être ajoutées à la valeur.

### 第 3 步:U-Net(Étapes 3: Le U-Net)

```python
class UNet(nn.Module):
    def __init__(self, in_channels=3, num_classes=2, base=64):
        super().__init__()
        self.inc = DoubleConv(in_channels, base)
        self.d1 = Down(base, base * 2)
        self.d2 = Down(base * 2, base * 4)
        self.d3 = Down(base * 4, base * 8)
        self.d4 = Down(base * 8, base * 16)
        self.u1 = Up(base * 16 + base * 8, base * 8)
        self.u2 = Up(base * 8 + base * 4, base * 4)
        self.u3 = Up(base * 4 + base * 2, base * 2)
        self.u4 = Up(base * 2 + base, base)
        self.outc = nn.Conv2d(base, num_classes, kernel_size=1)

    def forward(self, x):
        x1 = self.inc(x)
        x2 = self.d1(x1)
        x3 = self.d2(x2)
        x4 = self.d3(x3)
        x5 = self.d4(x4)
        x = self.u1(x5, x4)
        x = self.u2(x, x3)
        x = self.u3(x, x2)
        x = self.u4(x, x1)
        return self.outc(x)

net = UNet(in_channels=3, num_classes=2, base=32)
x = torch.randn(1, 3, 256, 256)
print(f"output: {net(x).shape}")
print(f"params: {sum(p.numel() for p in net.parameters()):,}")
```

输出形状为 `(1, 2, 256, 256)`, la taille de l'espace est la même que celle de l'entrée,`num_classes`Je suis là.`base=32`Il y a environ 770 millions de paramètres.

### 第 4 步: perdition

```python
def dice_loss(logits, targets, num_classes, eps=1e-6):
    probs = F.softmax(logits, dim=1)
    targets_one_hot = F.one_hot(targets, num_classes).permute(0, 3, 1, 2).float()
    dims = (0, 2, 3)
    intersection = (probs * targets_one_hot).sum(dim=dims)
    denom = probs.sum(dim=dims) + targets_one_hot.sum(dim=dims)
    dice = (2 * intersection + eps) / (denom + eps)
    return 1 - dice.mean()


def combined_loss(logits, targets, num_classes, lam=1.0):
    ce = F.cross_entropy(logits, targets)
    dc = dice_loss(logits, targets, num_classes)
    return ce + lam * dc, {"ce": ce.item(), "dice": dc.item()}
```

Pour les autres, on trouve une moyenne.`eps` prévenir la disparition de catégories de catégories dans les lots

### 第 5 步:IU 指标(Étape 5:IU métrique)

```python
@torch.no_grad()
def iou_per_class(logits, targets, num_classes):
    preds = logits.argmax(dim=1)
    ious = torch.zeros(num_classes)
    for c in range(num_classes):
        pred_c = (preds == c)
        true_c = (targets == c)
        inter = (pred_c & true_c).sum().float()
        union = (pred_c | true_c).sum().float()
        ious[c] = (inter / union) if union > 0 else torch.tensor(float("nan"))
    return ious
```

返回长度为 C's向量──`nan`标记批次中缺失类别, calculer mIoU 时不要将它们纳入平均――

### 第 6 步: pour être utilisé de bout en bout pour l'essai de données synthétiques 步 6: Ensemble de données synthétiques pour la vérification de bout en bout)

Dans un contexte coloré, les images sont générées, ce qui rend le réseau obligé d'apprendre la forme, et non la couleur.

```python
import numpy as np
from torch.utils.data import Dataset, DataLoader

def synthetic_segmentation(num_samples=200, size=64, seed=0):
    rng = np.random.default_rng(seed)
    images = np.zeros((num_samples, size, size, 3), dtype=np.float32)
    masks = np.zeros((num_samples, size, size), dtype=np.int64)
    for i in range(num_samples):
        bg = rng.uniform(0, 1, (3,))
        images[i] = bg
        masks[i] = 0
        num_shapes = rng.integers(1, 4)
        for _ in range(num_shapes):
            cls = int(rng.integers(1, 3))
            color = rng.uniform(0, 1, (3,))
            cx, cy = rng.integers(10, size - 10, size=2)
            r = int(rng.integers(4, 12))
            yy, xx = np.meshgrid(np.arange(size), np.arange(size), indexing="ij")
            if cls == 1:
                mask = (xx - cx) ** 2 + (yy - cy) ** 2 < r ** 2
            else:
                mask = (np.abs(xx - cx) < r) & (np.abs(yy - cy) < r)
            images[i][mask] = color
            masks[i][mask] = cls
        images[i] += rng.normal(0, 0.02, images[i].shape)
        images[i] = np.clip(images[i], 0, 1)
    return images, masks


class SegDataset(Dataset):
    def __init__(self, images, masks):
        self.images = images
        self.masks = masks

    def __len__(self):
        return len(self.images)

    def __getitem__(self, i):
        img = torch.from_numpy(self.images[i]).permute(2, 0, 1).float()
        mask = torch.from_numpy(self.masks[i]).long()
        return img, mask
```

Les trois catégories: contexte (0)、bois (1)、bois (2)── réseaux doivent apprendre à se distinguer

### 第7 步: cycle de formation

```python
def train_one_epoch(model, loader, optimizer, device, num_classes):
    model.train()
    loss_sum, total = 0.0, 0
    iou_sum = torch.zeros(num_classes)
    for x, y in loader:
        x, y = x.to(device), y.to(device)
        logits = model(x)
        loss, _ = combined_loss(logits, y, num_classes)
        optimizer.zero_grad()
        loss.backward()
        optimizer.step()
        loss_sum += loss.item() * x.size(0)
        total += x.size(0)
        iou_sum += iou_per_class(logits, y, num_classes).nan_to_num(0)
    return loss_sum / total, iou_sum / len(loader)
```

En train de 1030 轮次, observez le mIoU de la classe de forme 超过 0.9 `nan_to_num(0)`Pour les catégories manquantes dans les lots, il faut déterminer avec précision le calcul par catégorie, évaluer si des opérations de masquage sont effectuées par catégorie et les utiliser à travers les lots.`torch.nanmean`C'est une moyenne directe.

## 实际应用(Utilisez-le)

dans le milieu de la production,`segmentation_models_pytorch`(简称 smp) avec une torche ou un timm 骨干封装各种标准分割架构──只需三行:

```python
import segmentation_models_pytorch as smp

model = smp.Unet(
    encoder_name="resnet34",
    encoder_weights="imagenet",
    in_channels=3,
    classes=3,
)
```

实际工作中:
- **DeepLabV3+**Utiliser le volume vide en remplacement de l'échantillon basé sur la plus grande pilealisation, permettant au bouteille de maintenir la résolution; traiter plus rapidement les frontières sur les données satellites et de conduite.
- **SegFormer**Utilisation de transformateur de niveau  remplacement de codeur de volume, atteindre le niveau optimal actuel sur de nombreux critères.
- **Mask2Former**- Je suis là .**OneFormer**Il est utilisé pour une seule structure, un ensemble de phrases, des exemples et des scènes.

Tout est possible.`smp`Ou `transformers`Il est remplacé directement par le même chargeur de données.

## 交付成果(Envoyez-le)

Le programme de formation

- `outputs/prompt-segmentation-task-picker.md`Pour une tâche déterminée, choisir un langage, un exemple ou un tableau complet, et souligner les éléments de l'architecture.
- `outputs/skill-segmentation-mask-inspector.md`Les compétences en matière de prévision de la déficience ou de la confusion de la frontière

## 练习(Les exercices)

1. **（简单）**Pour réaliser la tâche de division des deux valeurs de la perspective et du contexte`bce_dice_loss`                                                                                                                                                                                                                                                              
2. **（中等）**- Je veux le faire .`nn.ConvTranspose2d`上采样模块 remplacement `nn.Upsample + conv`模块── dans le synthèse des données, les deux sont comparés à l'un et à l'autre, observant les positions où apparaissent des images de jeu.
3. **（困难）**Utiliser un ensemble de données réellement divisé, par exemple Oxford-IIIT Petes  Cityscapes  小型划分或医学子集, U-Net 训练到与 `smp.Unet`参考结果相差不超过2 个 IoU 百分点――报告对类 IoU, pointant à quels types de joints ont été les plus bénéfiques 损失中――

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 语义分割（Semantic segmentation） | “标记每个像素” | 逐像素分为 C 类，同类实例会合并 |
| 实例分割（Instance segmentation） | “标记每个物体” | 区分同类中的不同实例，只处理前景 |
| 全景分割（Panoptic segmentation） | “语义加实例” | 每个像素有类别，每个可数物体实例还有唯一 ID |
| 跳跃连接（Skip connection） | “U-Net 桥梁” | 将编码器特征拼接到对应分辨率的解码器特征中，保留高频细节 |
| 转置卷积（Transposed conv） | “反卷积” | 可学习上采样，可能产生棋盘格伪影 |
| Dice 损失（Dice loss） | “重叠损失” | 1 - 2|A ∩ B| / (|A| + |B|)；直接优化掩码重叠，对类别不平衡稳健 |
| 平均交并比（Mean Intersection over Union，mIoU） | “交并比的平均值” | 跨类别平均 IoU，是分割社区标准指标 |
| 边界 F1（Boundary F1） | “边界准确率” | 仅在边界像素上计算的 F1，对精度关键任务很重要 |

## 延伸阅读(Profondir la lecture)

- [U-Net：用于生物医学图像分割的卷积网络（Ronneberger 等，2015）](https://arxiv.org/abs/1505.04597): original article, souvent cité celui张图在第2页
- [全卷积网络（Long 等，2015）](https://arxiv.org/abs/1411.4038): premier sera divisé pour finir à finir
- [segmentation_models_pytorch 分割模型库](https://github.com/qubvel/segmentation_models.pytorch): production divisée en référence, comprenant diverses structures et pertes standard
- [iafoss：使用测试时增强的 Unet34 提交（Unet34 submission with TTA，Kaggle notebook）](https://www.kaggle.com/code/iafoss/unet34-submission-tta-0-699-new-public-lb) Dans la réelle image de la partition de la compétition pour U-Net Utilisation test-time augmentation, TTA)
