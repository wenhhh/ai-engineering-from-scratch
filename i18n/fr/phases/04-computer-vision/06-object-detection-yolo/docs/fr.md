# 目标检测: de la réalisation de YOLO  Objet détection  YOLO depuis le début)

> L'analyse est effectuée à chaque position dans le tableau de caractéristiques, en utilisant à nouveau les résultats de nettoyage non-extrêmement élevés.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 03 课（卷积神经网络），阶段 4 第 04 课（图像分类），阶段 4 第 05 课（迁移学习）
**Time:** ~75 分钟

## Objectifs d'apprentissage)

- 解释网格与框设计 如何将检测转变为密集预测问题,并说出张量每个数值的含义
- 计算边界框之间的交并比,并从零实现非极大值抑制
- En pré-entraînement, le corps est construit sur le tronc de la structure de l'essai de type YOLO, contenant des classes, des objectifs, de l'existence et des limites.
- 阅读一行检测指标(precision@0.5、recall、mAP@0.5、mAP@0.5:0.95), décider la prochaine étape pour réparer

## 问题(Le problème)

Le test dit que le tableau est un câble. Le test dit que le tableau est un câble. Le tableau est un câble. Le tableau est un câble.

检测也让视觉中的各种工程取舍同时出现――你需要准确的边界框 (回归头) 、每个框的正确类别 (分类头) 、模型知道何时没有目标可检测 (目标存在性分数),以及每个真目标恰好一个预测 (非极大值抑制) ‖ 缺少任何一个项目,流水线都会漏检测目标、报告虚构边界框,或在略有不同的位置对同一目标预测十五次.

YOLO(You Only Look Once, Redmon 等,2016) à travers un processus de répartition du réseau de volumes, pour réaliser l'ensemble des opérations, rendant possible le fonctionnement en temps réel.

## 概念(Le concept)

### 将检测视为密集预测(Détection comme prédiction dense)

C 个数值. YOLO 风格检测器 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输出 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输  输      输 输            输 输    输       输      输 输      输      输                         `(S x S x (5 + C))`个数值, dont S est un réseau spatial de taille.

```mermaid
flowchart LR
    IMG["输入 416x416 RGB"] --> BB["骨干网络<br/>(ResNet, DarkNet, ...)"]
    BB --> FM["特征图<br/>(C_feat, 13, 13)"]
    FM --> HEAD["检测头<br/>（1x1 卷积）"]
    HEAD --> OUT["输出张量<br/>(13, 13, B * (5 + C))"]
    OUT --> DEC["解码<br/>（网格 + sigmoid + exp）"]
    DEC --> NMS["非极大值抑制"]
    NMS --> RESULT["最终边界框"]

    style IMG fill:#dbeafe,stroke:#2563eb
    style HEAD fill:#fef3c7,stroke:#d97706
    style NMS fill:#fecaca,stroke:#dc2626
    style RESULT fill:#dcfce7,stroke:#16a34a
```

`S * S`个网格单元中, chaque unité pré测 `B`Pour chaque boîte:

- 4 个数值 décrit几何信息:`tx, ty, tw, th`Il y a une autre.
- 1 个数值是目标存在分数: y a-t-il un centre d'objectif situé dans cette unité?
- C 个数值是类概率──

Chaque unité commune`B * (5 + C)`个数值──VOC  définition `S=13, B=2, C=20`时, chaque unité est de 50 个数值.

### Pourquoi utiliser des grilles et des ancres)

Normal retour pour chaque objectif prédiction absolu坐标 `(x, y, w, h)`◊ Ce n'est pas facile pour un réseau de volumes car les images de plan ne doivent pas permettre à toutes les prédictions de se déplacer à la même distance, chaque objectif ayant sa propre position fixe dans l'espace.

框(Anchor) résoudre un deuxième problème──3x3 卷积很难感受野为16 像素的特征单元中直接归归一个500 像素宽的框──因此, nous définissons chaque unité pré-définie `B`种先验框形,即框,预测 relativement à chaque cadre de petit décalage.

```
锚框先验（416x416 输入示例）：

  小型：   (30,  60)
  中型：   (75,  170)
  大型：   (200, 380)

在每个网格单元中，每个锚框输出 (tx, ty, tw, th, obj, c_1, ..., c_C)。
```

Les tests modernes utilisent souvent les caractéristiques de la pyramide réseau (FPN), chaque résolution avec différentes combinaisons de boîtes:

### 解码预测(prédictions de décoding)

     `tx, ty, tw, th`Il ne s'agit pas de bordure, mais de retour à l'objectif, avant de changer:

```math
\begin{aligned}
\text{centre } x &= (\sigma(t_x) + \text{cell}_x) \cdot \text{stride} \\
\text{centre } y &= (\sigma(t_y) + \text{cell}_y) \cdot \text{stride} \\
\text{width} &= \text{anchor}_w \cdot \exp(t_w) \\
\text{height} &= \text{anchor}_h \cdot \exp(t_h)
\end{aligned}
```

`sigmoid`La déviation du centre est limitée à l'intérieur de l'unité;`exp`让宽度可以相对框自由缩放, sans modifier le symbole;`stride`À partir de v2, chaque étape de la version YOLO est la même.

### 交并比(Intersection sur l'Union,IoU)

检测中衡量两边框相似度的通用指标:

```math
\mathrm{IoU}(A, B) = \frac{\mathop{\mathrm{area}}(A \cap B)}{\mathop{\mathrm{area}}(A \cup B)}
```

$\mathrm{IoU} = 1$Je suis tout à fait identique.$\mathrm{IoU} = 0$Indiquer qu'il n'y a pas de superposition.$\mathrm{IoU} \ge 0.5$◊ L'UO entre deux boîtes pré-révélatives est utilisée pour la suppression de la valeur non extrême (non-suppression maximale, NMS)

### Non-très-value suppression (non-suppression maximale)

Le système de calcul de la valeur de l'unité de calcul de l'unité de calcul de l'autreité de calcul de calcul de la valeur de l'unité de calcul de calcul de calcul de l'unité de calcul de calcul de calcul de la valeur de l'unité de calcul de calcul de calcul de calcul de calcul de la valeur de l'unité de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de

```
NMS(boxes, scores, iou_threshold):
    按分数降序排列 boxes
    keep = []
    当 boxes 非空时：
        选出最高分框，加入 keep
        删除与所选框的 IoU > iou_threshold 的所有框
    return keep
```

目标检测中的典型值为0.45──较新检测器用 `soft-NMS`- Je suis là.`DIoU-NMS`替换标准 NMS,或直接学习抑制过程 (RT-DETR), mais le but de la structure est le même.

### La perte

YOLO 损失是三类损失的加权和:

```math
\begin{aligned}
L = {} & \lambda_{\text{coord}} \cdot L_{\text{box}}(\text{pred}, \text{target}, \text{where obj}=1) \\
+ {} & \lambda_{\text{obj}} \cdot L_{\text{obj}}(\text{pred}, 1, \text{where obj}=1) \\
+ {} & \lambda_{\text{noobj}} \cdot L_{\text{obj}}(\text{pred}, 0, \text{where obj}=0) \\
+ {} & \lambda_{\text{cls}} \cdot L_{\text{cls}}(\text{pred}, \text{target}, \text{where obj}=1)
\end{aligned}
```

 seulement les unités qui contiennent l'objectif contribuent à la limite de la rentrée et de la perte de catégorie `lambda_noobj`Normalement plus petit, environ 0,5, car la majorité des unités sont vides, sinon elles auront une perte totale dominante.

现代变体用完全交并比比 (Complete IoU, CIoU) or distance交并比 (Distance IoU, DIoU) remplacement moyen de faille (Median Square Error, MSE)

### 检测指标(métres de détection)

Le taux de précision ne peut être directement utilisé pour le dépistage, les quatre indicateurs suivants peuvent être:

- **IoU=0.5 时的精确率（Precision@IoU=0.5）**: en moyenne, il y a beaucoup de choses réelles.
- **IoU=0.5 时的召回率（Recall@IoU=0.5）**: réel objectif de trouver le plus.
- **AP@0.5**:IU value de 0,5 时精确率召回率曲线下面积, pour chaque classe de valeur numérique
- **mAP@0.5:0.95**: dans IoU  valeurs 0,5、0.55、...、0.95  上对 AP 求平均── c'est l'indicateur COCO, le plus strict, aussi le plus avec l'information──

Il est important de noter que le système de contrôle est très faible, il est possible de réduire la valeur de la confiance ou d'améliorer le poids de l'objectif.

```figure
object-detection-nms
```

## 动手实现(Cachez-le)

### 第 1 步:交并比(Étapes 1: IoU)

Le programme de formation est basé sur les deux classes.`(x1, y1, x2, y2)`格式的边界框数组──

```python
import numpy as np

def box_iou(boxes_a, boxes_b):
    ax1, ay1, ax2, ay2 = boxes_a[:, 0], boxes_a[:, 1], boxes_a[:, 2], boxes_a[:, 3]
    bx1, by1, bx2, by2 = boxes_b[:, 0], boxes_b[:, 1], boxes_b[:, 2], boxes_b[:, 3]

    inter_x1 = np.maximum(ax1[:, None], bx1[None, :])
    inter_y1 = np.maximum(ay1[:, None], by1[None, :])
    inter_x2 = np.minimum(ax2[:, None], bx2[None, :])
    inter_y2 = np.minimum(ay2[:, None], by2[None, :])

    inter_w = np.clip(inter_x2 - inter_x1, 0, None)
    inter_h = np.clip(inter_y2 - inter_y1, 0, None)
    inter = inter_w * inter_h

    area_a = (ax2 - ax1) * (ay2 - ay1)
    area_b = (bx2 - bx1) * (by2 - by1)
    union = area_a[:, None] + area_b[None, :] - inter
    return inter / np.clip(union, 1e-8, None)
```

返回形状为 `(N_a, N_b)`Pour comparer les deux IU à un seul cadre réel, l'un d'eux est configuré en`(1, 4)`Il y a une autre.

### 第 2 步: non extrême suppression de valeur

```python
def nms(boxes, scores, iou_threshold=0.45):
    order = np.argsort(-scores)
    keep = []
    while len(order) > 0:
        i = order[0]
        keep.append(i)
        if len(order) == 1:
            break
        rest = order[1:]
        ious = box_iou(boxes[[i]], boxes[rest])[0]
        order = rest[ious <= iou_threshold]
    return np.array(keep, dtype=np.int64)
```

Résultat déterminé, ordre de l'ordre`O(N log N)`La complexité et la correspondance`torchvision.ops.nms`Le comportement de la femme

### 第 3 步:边界框编码与解码(Étapes 3: Codage et décoding de boîte)

En images de la réaction de la réaction`(tx, ty, tw, th)`目標之间转换──

```python
def encode(box_xyxy, cell_x, cell_y, stride, anchor_wh):
    x1, y1, x2, y2 = box_xyxy
    cx = 0.5 * (x1 + x2)
    cy = 0.5 * (y1 + y2)
    w = x2 - x1
    h = y2 - y1
    off_x = np.clip(cx / stride - cell_x, 1e-6, 1 - 1e-6)
    off_y = np.clip(cy / stride - cell_y, 1e-6, 1 - 1e-6)
    tx = np.log(off_x / (1 - off_x))
    ty = np.log(off_y / (1 - off_y))
    tw = np.log(w / anchor_wh[0] + 1e-8)
    th = np.log(h / anchor_wh[1] + 1e-8)
    return np.array([tx, ty, tw, th])


def decode(tx_ty_tw_th, cell_x, cell_y, stride, anchor_wh):
    tx, ty, tw, th = tx_ty_tw_th
    cx = (sigmoid(tx) + cell_x) * stride
    cy = (sigmoid(ty) + cell_y) * stride
    w = anchor_wh[0] * np.exp(tw)
    h = anchor_wh[1] * np.exp(th)
    return np.array([cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2])


def sigmoid(x):
    return 1.0 / (1.0 + np.exp(-x))
```

测试: pour le centre strictement situé dans le cadre interne de la unité, il faut pouvoir récupérer le cadre d'origine (il n'y a que des erreurs de point)`encode`La décentralisation est basée sur le taux de probabilité (logit), c'est-à-dire`decode`- Je suis là .`sigmoid`Le débit de la tranche est limité; il est bien situé au centre de la tranche de l'élément.`1e-6`Il y a une autre chose.`assign_targets`存储相同的logit, donc le contrôle est en cours `decode`期望的空间中训练──

### 第 4 步: minimale YOLO 检测头(Étapes 4: Une tête minimale YOLO)

Pour les caractéristiques d'exécuter un 1x1 卷积,`(B, S, S, num_anchors, 5 + C)`Il y a une autre.

```python
import torch
import torch.nn as nn

class YOLOHead(nn.Module):
    def __init__(self, in_c, num_anchors, num_classes):
        super().__init__()
        self.num_anchors = num_anchors
        self.num_classes = num_classes
        self.conv = nn.Conv2d(in_c, num_anchors * (5 + num_classes), kernel_size=1)

    def forward(self, x):
        n, _, h, w = x.shape
        y = self.conv(x)
        y = y.view(n, self.num_anchors, 5 + self.num_classes, h, w)
        y = y.permute(0, 3, 4, 1, 2).contiguous()
        return y
```

输出形状:`(N, H, W, num_anchors, 5 + C)`                                                                                                                                                                                                                                                              `[tx, ty, tw, th, obj, cls_0, ..., cls_{C-1}]`Il y a une autre.

### 第 5 步: distribuer la vraie cible

Pour chaque vraie boîte décider par lequel `(cell, anchor)`- Je suis responsable.

```python
def assign_targets(boxes_xyxy, classes, anchors, stride, grid_size, num_classes):
    num_anchors = len(anchors)
    target = np.zeros((grid_size, grid_size, num_anchors, 5 + num_classes), dtype=np.float32)
    has_obj = np.zeros((grid_size, grid_size, num_anchors), dtype=bool)

    for box, cls in zip(boxes_xyxy, classes):
        x1, y1, x2, y2 = box
        cx, cy = 0.5 * (x1 + x2), 0.5 * (y1 + y2)
        gx, gy = int(cx / stride), int(cy / stride)
        bw, bh = x2 - x1, y2 - y1

        ious = np.array([
            (min(bw, aw) * min(bh, ah)) / (bw * bh + aw * ah - min(bw, aw) * min(bh, ah))
            for aw, ah in anchors
        ])
        best = int(np.argmax(ious))
        aw, ah = anchors[best]

        off_x = np.clip(cx / stride - gx, 1e-6, 1 - 1e-6)
        off_y = np.clip(cy / stride - gy, 1e-6, 1 - 1e-6)
        target[gy, gx, best, 0] = np.log(off_x / (1 - off_x))
        target[gy, gx, best, 1] = np.log(off_y / (1 - off_y))
        target[gy, gx, best, 2] = np.log(bw / aw + 1e-8)
        target[gy, gx, best, 3] = np.log(bh / ah + 1e-8)
        target[gy, gx, best, 4] = 1.0
        target[gy, gx, best, 5 + cls] = 1.0
        has_obj[gy, gx, best] = True
    return target, has_obj
```

框选择采用与真实框形 IoU 最佳的规则, qui est peu coûteux, approximatif, conforme à la distribution de YOLOv2/v3──v5 及后版本用任务对齐匹配、动态 k等更复杂策略完善相同思想──

### 第 6 步: 三类损失(Étapes 6: Les trois pertes)

```python
def yolo_loss(pred, target, has_obj, lambda_coord=5.0, lambda_obj=1.0, lambda_noobj=0.5, lambda_cls=1.0):
    has_obj_t = torch.from_numpy(has_obj).bool()
    target_t = torch.from_numpy(target).float()

    # box-regression loss: only on cells with objects
    box_pred = pred[..., :4][has_obj_t]
    box_true = target_t[..., :4][has_obj_t]
    loss_box = torch.nn.functional.mse_loss(box_pred, box_true, reduction="sum")

    # objectness loss
    obj_pred = pred[..., 4]
    obj_true = target_t[..., 4]
    loss_obj_pos = torch.nn.functional.binary_cross_entropy_with_logits(
        obj_pred[has_obj_t], obj_true[has_obj_t], reduction="sum")
    loss_obj_neg = torch.nn.functional.binary_cross_entropy_with_logits(
        obj_pred[~has_obj_t], obj_true[~has_obj_t], reduction="sum")

    # classification loss on cells with objects
    cls_pred = pred[..., 5:][has_obj_t]
    cls_true = target_t[..., 5:][has_obj_t]
    loss_cls = torch.nn.functional.binary_cross_entropy_with_logits(
        cls_pred, cls_true, reduction="sum")

    total = (lambda_coord * loss_box
             + lambda_obj * loss_obj_pos
             + lambda_noobj * loss_obj_neg
             + lambda_cls * loss_cls)
    return total, {"box": loss_box.item(), "obj_pos": loss_obj_pos.item(),
                   "obj_neg": loss_obj_neg.item(), "cls": loss_cls.item()}
```

Chaque cours YOLO est dur de codage ou de balayage.`lambda_coord=5, lambda_noobj=0.5`Pour ce qui est de la valeur de référence de YOLOv1, il est encore raisonnable.

### 第7 步:推理流水线(Étape 7: L'oléoduc d'inférence)

解码检测头原始输出,应用 sigmoid/exp, selon le but exist性值选, à nouveau exécuter NMS──

```python
def postprocess(pred_tensor, anchors, stride, img_size, conf_threshold=0.25, iou_threshold=0.45):
    pred = pred_tensor.detach().cpu().numpy()
    grid_h, grid_w = pred.shape[1], pred.shape[2]
    num_anchors = len(anchors)

    boxes, scores, classes = [], [], []
    for gy in range(grid_h):
        for gx in range(grid_w):
            for a in range(num_anchors):
                tx, ty, tw, th, obj, *cls = pred[0, gy, gx, a]
                score = sigmoid(obj) * sigmoid(np.array(cls)).max()
                if score < conf_threshold:
                    continue
                cls_idx = int(np.argmax(cls))
                cx = (sigmoid(tx) + gx) * stride
                cy = (sigmoid(ty) + gy) * stride
                w = anchors[a][0] * np.exp(tw)
                h = anchors[a][1] * np.exp(th)
                boxes.append([cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2])
                scores.append(float(score))
                classes.append(cls_idx)

    if not boxes:
        return np.zeros((0, 4)), np.zeros((0,)), np.zeros((0,), dtype=int)
    boxes = np.array(boxes)
    scores = np.array(scores)
    classes = np.array(classes)
    keep = nms(boxes, scores, iou_threshold)
    return boxes[keep], scores[keep], classes[keep]
```

Voilà le chemin d'évaluation complet:

## 实际应用(Utilisez-le)

`torchvision.models.detection`提供概念结构相同的生产检测器, load预训练模型只需三行──

```python
import torch
from torchvision.models.detection import fasterrcnn_resnet50_fpn_v2

model = fasterrcnn_resnet50_fpn_v2(weights="DEFAULT")
model.eval()
with torch.no_grad():
    predictions = model([torch.randn(3, 400, 600)])
print(predictions[0].keys())
print(f"boxes:  {predictions[0]['boxes'].shape}")
print(f"scores: {predictions[0]['scores'].shape}")
print(f"labels: {predictions[0]['labels'].shape}")
```

实时推理流水线 habituellement utilisé `ultralytics`(YOLOv8/v9):`from ultralytics import YOLO; model = YOLO('yolov8n.pt'); model(img)` Le modèle interne comprend les codes et les NMS, retourne à la même chose que celui construit sur vous `boxes / scores / labels`Il y a trois groupes.

## 交付成果(Envoyez-le)

Le programme de formation

- `outputs/prompt-detection-metric-reader.md`:将一行 `precision, recall, AP, mAP@0.5:0.95`Indications pour les tests suivants:
- `outputs/skill-anchor-designer.md`: donner une vraie boîte de données, dans `(w, h)`Réponse: Retour à la formation de la formation professionnelle et de la formation professionnelle.

## 练习(Les exercices)

1. **（简单）** réaliser `box_iou`, dans les 1000 à bord de la frontière`torchvision.ops.box_iou`Comparaison, la plus grande différence absolue est inférieure à`1e-6`Il y a une autre.
2. **（中等）**Il va`yolo_loss`改为使用 `CIoU`Dans la version de MSE, qui contient 100 images, la preuve de la même formation de la série de suivants, le CIoU 收后的 mAP@0.5:0.95 优于 MSE。
3. **（困难）**实现多尺度推理: mettre la même image en trois modèles d'entrée de résolution, combiner et prévoir le cadre, et finalement exécuter une fois NMS.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 锚框（Anchor） | “边界框先验” | 每个网格单元上的预定义框形状，网络预测相对它的偏移而非绝对坐标 |
| 交并比（Intersection-over-Union，IoU） | “重叠度” | 两个框的交集面积除以并集面积，是检测中的通用相似度指标 |
| 非极大值抑制（Non-Maximum Suppression，NMS） | “去重” | 保留最高分预测，移除与其重叠超过阈值的预测的贪心算法 |
| 目标存在性（Objectness） | “这里有东西吗” | 每个锚框、每个单元的标量，预测是否有目标中心位于该单元内 |
| 网格步幅（Grid stride） | “下采样倍数” | 每个网格单元对应的像素数；416 像素输入配 13 格检测头，步幅为 32 |
| 平均精度均值（Mean Average Precision，mAP） | “平均精度的平均值” | 对精确率召回率曲线下面积按类别求平均，COCO 还按 IoU 阈值平均 |
| AP@0.5 | “PASCAL VOC AP” | IoU 阈值为 0.5 的平均精度，是较宽松的版本 |
| mAP@0.5:0.95 | “COCO AP” | 对 0.5..0.95、步长 0.05 的 IoU 阈值求平均，是严格版本和当前社区标准 |

## 延伸阅读(Profondir la lecture)

- [YOLOv1：只看一次（Redmon 等，2016）](https://arxiv.org/abs/1506.02640)Le projet de loi de la Commission sur les droits de l'homme a été adopté par le Conseil européen.
- [YOLOv3（Redmon 与 Farhadi，2018）](https://arxiv.org/abs/1804.02767): introduit le document de la FPN à plusieurs dimensions, la description est encore la plus claire
- [Ultralytics YOLOv8 文档](https://docs.ultralytics.com): référence de production actuelle, couverture de données
- [目标检测图解指南（Jonathan Hui）](https://jonathan-hui.medium.com/object-detection-series-24d03a12f904)Pour comprendre la relation entre DETR, RetinaNet, FCOS et YOLO, il est très important de comprendre la relation entre le système et le YOLO.
