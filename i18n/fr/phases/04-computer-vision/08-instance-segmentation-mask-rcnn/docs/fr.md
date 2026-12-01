# 实例分割:Mask R-CNN(Segmentation d'instance Mask R-CNN)

> Pour accélérer le R-CNN 检测器 augmenter un petit cache分支, on obtient des exemples de division  difficulté est RoIAlign, et plus difficile que de regarder 

**Type:** Build + Learn
**Languages:** Python
**Prerequisites:** 阶段 4 第 06 课（YOLO），阶段 4 第 07 课（U-Net）
**Time:** ~75 分钟

## Objectifs d'apprentissage)

- 端到端 理 Mask R-CNN 架构:骨干、FPN、RPN、RoIAlign、边界框头和掩码头
- De la réalisation RoIAlign, expliquer pourquoi ne plus utiliser RoIPool
- Utiliser la vision de la torche `maskrcnn_resnet50_fpn_v2`预训模型生成生产质量的实例掩码,正确解读输出格式
- Dans les petits ensembles de données auto-définies, en remplaçant les cadres de bord et les cadres de couverture, le masque R-CNN est modifié.

## 问题(Le problème)

语义分为每类提供一个掩护; l'exemple divisé pour chaque objet fournit un掩护, même si deux objets appartiennent à la même catégorie est également ainsi.

Le design est très clair, depuis cinq ans, presque tous les articles de division d'exemples sont des variations de Mask R-CNN; la torchvision est encore une option de production de petits ensembles de données.

困难的工程问题是采样: candidate box corner point avec像素边界不对齐时, comment faire à partir de la taille fixe de la région caractéristiques?

## 概念(Le concept)

### 架构(L'architecture)

```mermaid
flowchart LR
    IMG["输入"] --> BB["ResNet<br/>骨干网络"]
    BB --> FPN["特征<br/>金字塔网络"]
    FPN --> RPN["区域<br/>候选<br/>网络"]
    FPN --> RA["RoIAlign"]
    RPN -->|"前 K 个候选区域"| RA
    RA --> BH["边界框头<br/>（分类 + 细化）"]
    RA --> MH["掩码头<br/>（14x14 卷积）"]
    BH --> NMS["NMS"]
    MH --> NMS
    NMS --> OUT["边界框 +<br/>类别 + 掩码"]

    style BB fill:#dbeafe,stroke:#2563eb
    style FPN fill:#fef3c7,stroke:#d97706
    style RPN fill:#fecaca,stroke:#dc2626
    style OUT fill:#dcfce7,stroke:#16a34a
```

Il faut comprendre cinq éléments:

1. **骨干网络（Backbone）**:ImageNet entraînement de ResNet-50 ou ResNet-101, générer une progression de 4、8、16、32 niveaux de caractéristiques.
2. **特征金字塔网络（Feature Pyramid Network，FPN）**Le niveau de connexion est le niveau de connexion de la C.
3. **区域候选网络（Region Proposal Network，RPN）**: petits volumes, dans chaque position de boîte prédiction  ici il y a des objectifs  et  comment affiner le boîte ── chaque image produit environ 1000 个候选区──
4. **感兴趣区域对齐（RoIAlign）**: dans un cadre de la classe FPN, des blocs de caractéristiques de taille fixe, par exemple 7x7
5. **任务头（Heads）**: deux niveaux de bordures de cadre responsable de la spécification de cadre et de sélection de catégories, une autre petite couche de volume pour chaque zone de candidature`28x28`Deux valeurs de couverture

### Pourquoi utiliser RoIAlign et non RoIPool ?

R-CNN utilisée pour la régionalisation des caractéristiques (Region of Interest Pooling, RoIPool): le cadre de candidature se divise en réseau, chaque unité obtient le plus de caractéristiques, et le plus de caractéristiques.

```
RoIPool:
  边界框 (34.7, 51.3, 98.2, 142.9)
  取整 -> (34, 51, 98, 142)
  划分网格 -> 对每个单元边界取整
  每一步都累积错位

RoIAlign:
  边界框 (34.7, 51.3, 98.2, 142.9)
  用双线性插值在精确浮点坐标处采样
  全程不取整
```

Le système de contrôle de chaque position de charge est utilisé aujourd'hui, yOLOv7 seg、RT-DETR、Mask2Former également.

### Il faut savoir que le RPN est un paragraphe.

Pour chaque boîte prévue, le nombre d'exemplaires et le décalage de retour deviendront plus adéquats au nombre de boîtes, conservées à l'avance, environ 1000 boîtes, avec IoU 0,7 NMS, seront remises au titre de la tâche. RPN a ses propres petites pertes, la structure est la même que la 6ème classe YOLO, seulement les deux catégories de but et de but non.

### La tête du masque

Pour chaque région candidate suivante, le titre est un réseau de volumes totaux de type micro (Full Convolutional Network, FCN): quatre volumes 3x3 ∞, un 2 fois contrevolume, ainsi que le 1x1 final ∞, en`28x28`Résolution des données`num_classes`个输出通道―― seulement conserver la prédiction des classes à l'égard des passages, ignorer les autres passages―― cela va cacher la prédiction et la classification des solutions──

La taille de la image originale de la zone de candidature est de 28x28 掩码, obtenant la valeur finale de la cache.

### 损失(perts)

Le masque R-CNN va avoir cinq pertes supplémentaires:

```math
L = L_{\text{rpn\_cls}} + L_{\text{rpn\_box}} + L_{\text{box\_cls}} + L_{\text{box\_reg}} + L_{\text{mask}}
```

- `L_rpn_cls`- Je suis là.`L_rpn_box`L'objectif de la région candidate à la RPN est d'atteindre un niveau de pertes et de pertes de revenus.
- `L_box_cls`Les tâches de calcul sont les suivantes:
- `L_box_reg`L'équipe de recherche a été créée pour la première fois en 2011.
- `L_mask`28x28 掩码输出 ──

Chaque perte a un poids par défaut, une visibilité de torch réalisée en tant que exposition de paramètres de fonction de construction.

### 输出格式(Format de sortie)

`torchvision.models.detection.maskrcnn_resnet50_fpn_v2`返回字典列表,每张图像对应一个字典:

```
{
    "boxes":  (N, 4)，(x1, y1, x2, y2) 像素坐标，
    "labels": (N,) 类别 ID，0 = 背景，因此索引从 1 开始，
    "scores": (N,) 置信度分数，
    "masks":  (N, 1, H, W)，[0, 1] 内的浮点掩码，以 0.5 为阈值转为二值，
}
```

Le masque est déjà la résolution de l'image entière.

```figure
cv3-roialign-sampling
```

## 动手实现(Cachez-le)

### 第 1 步: de zéro réaliser RoIA align(Étapes 1: RoIA align à partir de zéro)

C'est un composant de Mask R-CNN qui est plus facile à comprendre que le texte.

```python
import torch
import torch.nn.functional as F

def roi_align_single(feature, box, output_size=7, spatial_scale=1 / 16.0):
    """
    feature: (C, H, W) single-image feature map
    box: (x1, y1, x2, y2) in original image pixel coordinates
    output_size: side of the output grid (7 for box head, 14 for mask head)
    spatial_scale: reciprocal of the feature map stride
    """
    C, H, W = feature.shape
    x1, y1, x2, y2 = [c * spatial_scale - 0.5 for c in box]
    bin_w = (x2 - x1) / output_size
    bin_h = (y2 - y1) / output_size

    grid_y = torch.linspace(y1 + bin_h / 2, y2 - bin_h / 2, output_size)
    grid_x = torch.linspace(x1 + bin_w / 2, x2 - bin_w / 2, output_size)
    yy, xx = torch.meshgrid(grid_y, grid_x, indexing="ij")

    gx = 2 * (xx + 0.5) / W - 1
    gy = 2 * (yy + 0.5) / H - 1
    grid = torch.stack([gx, gy], dim=-1).unsqueeze(0)
    sampled = F.grid_sample(feature.unsqueeze(0), grid, mode="bilinear",
                            align_corners=False)
    return sampled.squeeze(0)
```

Chaque valeur est de la position du double-ligne.

### 第 2 步: Comparer avec la ligne de bord de la torchevision

```python
from torchvision.ops import roi_align

feature = torch.randn(1, 16, 50, 50)
boxes = torch.tensor([[0, 10, 20, 100, 90]], dtype=torch.float32)  # (batch_idx, x1, y1, x2, y2)

ours = roi_align_single(feature[0], boxes[0, 1:].tolist(), output_size=7, spatial_scale=1/4)
theirs = roi_align(feature, boxes, output_size=(7, 7), spatial_scale=1/4, sampling_ratio=1, aligned=True)[0]

print(f"shape ours:   {tuple(ours.shape)}")
print(f"shape theirs: {tuple(theirs.shape)}")
print(f"max|diff|:    {(ours - theirs).abs().max().item():.3e}")
```

 mise en place `sampling_ratio=1`et `aligned=True`时,两者差差在 `1e-5`Dans le même temps.

### 第 3 步:加载预训练 Mask R-CNN( Étape 3: Charger un masque prétrainé R-CNN)

```python
import torch
from torchvision.models.detection import maskrcnn_resnet50_fpn_v2, MaskRCNN_ResNet50_FPN_V2_Weights

model = maskrcnn_resnet50_fpn_v2(weights=MaskRCNN_ResNet50_FPN_V2_Weights.DEFAULT)
model.eval()
print(f"params: {sum(p.numel() for p in model.parameters()):,}")
print(f"classes (including background): {len(model.roi_heads.box_predictor.cls_score.out_features * [0])}")
```

4,600.000 paramètres,91 类 (COCO) ⋅ 1st class ID 0 is background,模型实际检测的类别从 ID 1 开始──

### 第 4 步:运行推理(Étapes 4: Exécuter l'inférence)

```python
with torch.no_grad():
    x = torch.randn(3, 400, 600)
    predictions = model([x])
p = predictions[0]
print(f"boxes:  {tuple(p['boxes'].shape)}")
print(f"labels: {tuple(p['labels'].shape)}")
print(f"scores: {tuple(p['scores'].shape)}")
print(f"masks:  {tuple(p['masks'].shape)}")
```

掩码张量形状为 `(N, 1, H, W)`: à 0,5 pour la valeur, obtenir la valeur de chaque objet:

```python
binary_masks = (p['masks'] > 0.5).squeeze(1)  # (N, H, W) boolean
```

### 第 5 步:为自定义类别数替换任务头(Étapes 5: Faites le changement des têtes pour un compte de classes personnalisé)

La méthode de réparation est de réutiliser les bases de base, FPN et RPN, en remplacement de deux classes de tâches.

```python
from torchvision.models.detection.faster_rcnn import FastRCNNPredictor
from torchvision.models.detection.mask_rcnn import MaskRCNNPredictor

def build_custom_maskrcnn(num_classes):
    model = maskrcnn_resnet50_fpn_v2(weights=MaskRCNN_ResNet50_FPN_V2_Weights.DEFAULT)
    in_features = model.roi_heads.box_predictor.cls_score.in_features
    model.roi_heads.box_predictor = FastRCNNPredictor(in_features, num_classes)
    in_features_mask = model.roi_heads.mask_predictor.conv5_mask.in_channels
    hidden_layer = 256
    model.roi_heads.mask_predictor = MaskRCNNPredictor(in_features_mask, hidden_layer, num_classes)
    return model

custom = build_custom_maskrcnn(num_classes=5)
print(f"custom cls_score.out_features: {custom.roi_heads.box_predictor.cls_score.out_features}")
```

`num_classes`Il doit contenir des catégories de contexte, de sorte qu'il existe 4 catégories d'objets utilisant des données.`num_classes=5`Il y a une autre.

### 第6 步:结不需要训练的部分(Étapes 6: Congeler ce qui n'a pas besoin d'entraînement)

Il s'agit d'un programme de formation de base de données qui permet de réaliser des objectifs de formation et de formation.

```python
def freeze_backbone_and_fpn(model):
    # torchvision Mask R-CNN packs the FPN inside `model.backbone` (as
    # `model.backbone.fpn`), so iterating `model.backbone.parameters()` covers
    # both the ResNet feature layers and the FPN lateral/output convs.
    for p in model.backbone.parameters():
        p.requires_grad = False
    return model

custom = freeze_backbone_and_fpn(custom)
trainable = sum(p.numel() for p in custom.parameters() if p.requires_grad)
print(f"trainable after freeze: {trainable:,}")
```

Sur un ensemble de données de seulement 500 images, cela détermine si le modèle est normal ou trop adapté.

## 实际应用(Utilisez-le)

Le cycle d'entraînement complet de Mask R-CNN est de 40 行, différentes tâches sont fondamentalement inchangées, un ensemble de données est disponible à utiliser.

```python
def train_step(model, images, targets, optimizer):
    model.train()
    loss_dict = model(images, targets)
    losses = sum(loss for loss in loss_dict.values())
    optimizer.zero_grad()
    losses.backward()
    optimizer.step()
    return {k: v.item() for k, v in loss_dict.items()}
```

`targets`La liste doit contenir des images et des livres.`boxes`- Je suis là.`labels`et `masks`, parmi lesquels le cache-pour`(num_instances, H, W)`Deuxièmement, la valeur de la valeur est de`model.training`, entraînement en retour cinq éléments de perte, évaluation en retour liste de prévisions.

`pycocotools`L'évaluationur en même temps sort le cadre et cache le mAP@IoU=0.5:0.95; il faut regarder deux valeurs numériques, pour savoir si le boîtier est dans le cadre frontalier ou cache le cadre.

## 交付成果(Envoyez-le)

Le programme de formation

- `outputs/prompt-instance-vs-semantic-router.md`Il a posé trois questions, choisi des exemples, prononcé ou divisé en images, et donné des suggestions de modèle de départ.
- `outputs/skill-mask-rcnn-head-swapper.md`: un nouveau résultat`num_classes`, pour une vision de torche volontaire 检测模型生成十行任务头替代代代码的技能──

## 练习(Les exercices)

1. **（简单）**Dans 100 cadres, alignez votre royauté avec`torchvision.ops.roi_align`Par exemple, le rapport rapporte le plus grand écart absolu.
2. **（中等）**Dans un ensemble de données de 50 images`maskrcnn_resnet50_fpn_v2`,任选两类,例如气球、鱼、路面坑洞、标志──结骨干, entraînement 20 rounds, rapport掩码 AP@0.5──
3. **（困难）**Pour le MAP@IoU=0.75, expliquer comment les raisons de la rentabilité ou de l'absence de rentabilité correspondent à l'expectative de la précision et de l'inventaire.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| Mask R-CNN | “检测加掩码” | Faster R-CNN 加小型 FCN 头，为每个候选区域的每一类预测 28x28 掩码 |
| 特征金字塔网络（FPN） | “特征金字塔” | 自顶向下与横向连接，使每个步幅层级都有 C 通道的丰富语义特征 |
| 区域候选网络（RPN） | “区域提议器” | 每张图像产生约 1000 个目标/无目标候选区域的小型卷积头 |
| 感兴趣区域对齐（RoIAlign） | “不取整的裁剪” | 从任意浮点坐标框中双线性采样固定尺寸的特征网格 |
| 感兴趣区域池化（RoIPool） | “2017 年前的裁剪” | 与 RoIAlign 目的相同，但对框坐标取整，已过时 |
| 掩码平均精度（Mask AP） | “实例 mAP” | 用掩码 IoU 而非框 IoU 计算平均精度，是 COCO 实例分割指标 |
| 二值掩码头（Binary mask head） | “逐类别掩码” | 为每个候选区域的每一类预测二值掩码，只保留预测类别通道 |
| 背景类（Background class） | “类别 0” | 统一表示“无目标”的类别，真实类别索引从 1 开始 |

## 延伸阅读(Profondir la lecture)

- [Mask R-CNN（He 等，2017）](https://arxiv.org/abs/1703.06870)Le premier est le premier.
- [FPN：特征金字塔网络（Lin 等，2017）](https://arxiv.org/abs/1612.03144):FPN 论文,现代检测器都使用它
- [torchvision Mask R-CNN 教程](https://pytorch.org/tutorials/intermediate/torchvision_tutorial.html): micro-références
- [Detectron2 模型库](https://github.com/facebookresearch/detectron2/blob/main/MODEL_ZOO.md)Pratiquement tous les tests et divisions de variants de production réalisés et entraînés
