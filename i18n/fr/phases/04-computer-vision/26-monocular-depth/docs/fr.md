# 单目深度与几何估计 (estimation de la profondeur monoculaire et de la géométrie)

> La profondeur de l'image est une image à travers un seul canal, chaque image indiquant la distance entre les images. Dans le passé, il n'y avait pas de radar à laser ou à laser.

**Type:** Build + Use
**Languages:** Python
**Prerequisites:** 阶段 4 第 14 课（ViT）、阶段 4 第 17 课（自监督视觉）、阶段 4 第 07 课（U-Net）
**Time:** 约 60 分钟

## Objectifs d'apprentissage)

- 区分相对深度与度量深度, pointant à chaque modèle de production
- Utilisation basée sur DINOv2 骨干网络的深度任何V3,无需标定即可预测任意单张图像的深度
- Expliquer pourquoi une seule image peut soutenir une seule estimation de la profondeur, y compris la tracé de la ligne de conduite, la température textuelle et les expériences apprises, ainsi que le contenu non récupérable, y compris la dimension absolue et la géométrie obscure
- En passant par la profondeur du diagramme et des points de la sonde, le test en deux dimensions sera amélioré à trois points.

## 问题(Le problème)

La profondeur est l'axe de l'absence de vision d'ordinateur en deux dimensions. Donnée RGB, vous savez où se trouve l'image, mais vous ne savez pas à quel point.

L'analyse de la profondeur de la surface de l'eau (en anglais seulement) est une approche de la profondeur de la surface de l'eau.

La profondeur est aussi un pont entre la recherche en deux dimensions et la compréhension en trois dimensions: la dimension du cadre de recherche est multipliée par la profondeur, ce qui permet de faire passer les deux dimensions de l'objet en trois dimensions.

## 核心概念 (Le concept)

### Relativement à la profondeur métrique)

- **相对深度（Relative Depth）**: il y a un ordre mais pas d'unités réelles `z` ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^
- **度量深度（Metric Depth）**: Émi représente la distance absolue de la caméra, exige le modèle de l'apprentissage de la relation statistique entre la ligne d'image et la distance réelle.

MiDaS、Piepe de quoi que ce soit V3 和 Marigold 生成相对深度──ZoeDepth、UniDepth 和 Metric3D 生成度量深度──Modeux de mesure à la surface du sol, relativement modèles sont pas──

### 编码器解码器模式(Le schéma de l'encodeur-décodeur)

```mermaid
flowchart LR
    IMG["图像 (H x W x 3)"] --> ENC["冻结 ViT 编码器<br/>(DINOv2 / DINOv3)"]
    ENC --> FEATS["密集特征<br/>(H/14, W/14, d)"]
    FEATS --> DEC["深度解码器<br/>（卷积上采样器，<br/>DPT 风格）"]
    DEC --> DEPTH["深度图<br/>(H, W, 1)"]

    style ENC fill:#dbeafe,stroke:#2563eb
    style DEC fill:#fef3c7,stroke:#d97706
    style DEPTH fill:#dcfce7,stroke:#16a34a
```

La profondeur de tout V3 结编码器,仅训练密集预测 Transformer(Dense Prediction Transformer,DPT)风格解码器──编码器提供丰富特征,解码器将插值回图像分辨率并回归深度──

### Pourquoi une seule image peut aussi produire de la profondeur ?

Deux images à dimension contiennent de nombreux indices uniques liés à la profondeur:

- **透视（Perspective）**: dans trois dimensions, la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de ligne de la ligne de la ligne de la ligne de la ligne de ligne de la ligne de la ligne de la ligne de ligne de ligne de ligne de ligne de la ligne de la ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne de ligne.
- **纹理梯度（Texture Gradient）**Les textures de la surface sont plus petites.
- **遮挡顺序（Occlusion Order）**Les objets proches sont couverts par des objets éloignés.
- **大小恒常性（Size Constancy）**Les objets connus fournissent des dimensions approximatives.
- **大气透视（Atmospheric Perspective）**Les objets à distance de la pièce semblent plus bleus.

Les données sont suffisamment nombreuses et un réseau de base solide, même sans surveillance explicite, la profondeur d'un seul regard peut également atteindre un taux de précision raisonnable.

### 单目深度不能做到什么 (Ce que la profondeur monoculaire ne peut pas faire)

- Récupération en cas d'objets connus dans l'absence d'entrée ou de scène**绝对度量尺度（Absolute Metric Scale）** la distance entre la coupe et le verre est deux fois supérieure à celle de la coupe, sans savoir si la coupe est à 1 ou 10 mètres de l'extérieur.
-  Rétablissement**被遮挡几何（Occluded Geometry）**Je ne vois pas le fond de la chaise, je ne peux pas en conclure.
- 处理**完全无纹理或反光表面（Untextured / Reflective Surfaces）**Les résultats de l'analyse de la mise en page de la page Web sont généralement corrects.

### 2026 année de profondeur tout V3 ((profondeur tout V3 en 2026)

- Utilisation ordinaire DINOv2 ViT-L/14 作为结编码器
- Utilisez le DPT 解码器
- Il n'y a pas besoin de surveillance de la profondeur de l'image provenant de diverses sources, à l'exception de la cohérence de la luminosité.
- de la**任意数量的视觉输入预测空间一致的几何，无论是否已知相机位姿**Il y a une autre.
- Dans le cadre de la recherche, les chercheurs ont mis en place des études de recherche sur les différents types de produits et de l'environnement.

C'est un modèle qui peut être directement connecté en 2026 quand il faut de la profondeur.

### Marigold: avec la diffusion pour la profondeur)

Marigold(Ke 等,CVPR 2024) va évaluer la profondeur de la reconstruction en fonction de la diffusion de l'image, la condition est RGB, l'objectif est la profondeur de la image.

### Introits et la caméra à pinhole)

Pour la profondeur`d`                `(u, v)`提升为相机坐标系中的三维点 `(X, Y, Z)`- Le numéro de la liste:

```math
\begin{aligned}
f_x, f_y, c_x, c_y &= \text{camera intrinsics} \\
X &= (u - c_x) \cdot d / f_x \\
Y &= (v - c_y) \cdot d / f_y \\
Z &= d
\end{aligned}
```

Le format de fichier d'image échangeable, EXIF) est un indicateur de données, un modèle ou un seul indicateur de valeur, par exemple, les champs de perspective, la profondeur uni.

### 评估(Évaluation)

两个 critères:

- **绝对相对误差（Absolute Relative Error，AbsRel）**- Le numéro de la liste:`mean(|d_pred - d_gt| / d_gt)`, plus bas, plus bon, le modèle de production est généralement de 0,050,1.
- **delta < 1.25（阈值准确率（Threshold Accuracy））**: satisfaction `max(d_pred/d_gt, d_gt/d_pred) < 1.25`Le taux de croissance est de 0,9%.

Pour l'évaluation de la profondeur relative à la profondeur de quelque chose V3  MiDaS, l'adoption de ces deux indicateurs est basée sur la mesure et la variation des écarts.

```figure
depth-sweep
```

## 动手构建(Cachez-le)

### 第 1 步: profondité indiqué (étape 1: métriques de profondeur)

```python
import torch

def abs_rel_error(pred, target, mask=None):
    if mask is not None:
        pred = pred[mask]
        target = target[mask]
    return (torch.abs(pred - target) / target.clamp(min=1e-6)).mean().item()


def delta_accuracy(pred, target, threshold=1.25, mask=None):
    if mask is not None:
        pred = pred[mask]
        target = target[mask]
    ratio = torch.maximum(pred / target.clamp(min=1e-6), target / pred.clamp(min=1e-6))
    return (ratio < threshold).float().mean().item()
```

评估前始终屏蔽无效深度像素, y compris le zéro valeur, le non-numéro, la valeur et la valeur.

### 第 2 步: mesure et déplacement vers l'arrière (étape 2: alignement de l'échelle et du changement)

Pour le modèle de profondeur relative, l'indicateur de calcul préviendra la prédiction et la valeur réelle.`a * pred + b = target` effectuer le minimum de 2 fois:

```python
def align_scale_shift(pred, target, mask=None):
    if mask is not None:
        p = pred[mask]
        t = target[mask]
    else:
        p = pred.flatten()
        t = target.flatten()
    A = torch.stack([p, torch.ones_like(p)], dim=1)
    coeffs, *_ = torch.linalg.lstsq(A, t.unsqueeze(-1))
    a, b = coeffs[:2, 0]
    return a * pred + b
```

评估 MiDaS / Depth Anything 时,先运行 `align_scale_shift`, re运行 `abs_rel_error`Il y a une autre.

### 第 3 步:将深度提升为点云(Étapes 3: Soulever la profondeur à un nuage de point)

```python
import numpy as np

def depth_to_point_cloud(depth, intrinsics):
    H, W = depth.shape
    fx, fy, cx, cy = intrinsics
    v, u = np.meshgrid(np.arange(H), np.arange(W), indexing="ij")
    z = depth
    x = (u - cx) * z / fx
    y = (v - cy) * z / fy
    return np.stack([x, y, z], axis=-1)


depth = np.random.uniform(0.5, 4.0, (240, 320))
intr = (320.0, 320.0, 160.0, 120.0)
pc = depth_to_point_cloud(depth, intr)
print(f"point cloud shape: {pc.shape}  (H, W, 3)")
```

Une fonction est en service pour diverses applications de développement.`.ply`, avec MeshLab ou CloudCompare 打开──

### 第 4 步: Using synthetic depth scene make冒烟测试(Étap 4: Test de fumée avec une scène de profondeur synthétique)

```python
def synthetic_depth(size=96):
    yy, xx = np.meshgrid(np.arange(size), np.arange(size), indexing="ij")
    # Floor: linear gradient from near (top) to far (bottom)
    depth = 1.0 + (yy / size) * 4.0
    # Box in the middle: closer
    mask = (np.abs(xx - size / 2) < size / 6) & (np.abs(yy - size * 0.6) < size / 6)
    depth[mask] = 2.0
    return depth.astype(np.float32)


gt = torch.from_numpy(synthetic_depth(96))
pred = gt + 0.3 * torch.randn_like(gt)  # simulated prediction
aligned = align_scale_shift(pred, gt)
print(f"before align  absRel = {abs_rel_error(pred, gt):.3f}")
print(f"after align   absRel = {abs_rel_error(aligned, gt):.3f}")
```

### 步骤 5:Profondement tout V2 UZ法(Référence)

```python
import numpy as np
from transformers import pipeline
from PIL import Image

pipe = pipeline(task="depth-estimation", model="depth-anything/Depth-Anything-V2-Large-hf")

image = Image.open("street.jpg").convert("RGB")
out = pipe(image)
depth_np = np.array(out["depth"])
```

Il faut juste trois pages.`out["depth"]`Il faut le faire pour le calcul mathématique.`depth_anything_3`包:`DepthAnything3.from_pretrained("depth-anything/DA3MONO-LARGE")`La charge par rapport au modèle de profondeur unique,`model.inference(images).depth`返回形状为 `[N, H, W]`Le nombre de profondeurs.

## 实际应用(Utilisez-le)

- **Depth Anything V3**(Meta AI / ByteDance,20242026): relativement à la profondeur du schéma de production, la vitesse la plus rapide de ViT-grand 骨干网络模型──
- **Marigold**(ETH,2024): la qualité de vision est la plus élevée, la durée de vie est la plus lente.
- **UniDepth**(ETH,2024): simultanément estimation de la profondeur de la mesure avec la phase de l'image
- **ZoeDepth**(Intel, 2023): modèle de mesure de profondeur, plus ancien mais encore fiable.
- **MiDaS v3.1**Le plus tôt mais stable, c'est un bon rapport.

典型集成模式:

1. 接收 RGB ──
2. Modèle de profondeur génère des images de profondeur.
3. 检测器生成边界框──
4. 通过深度将边界框中心升升到三维;若有点云则合并──
5. Application: AR 遮、 route planning、 objet taille estimation、 substitution de la vue en forme de corps

Pour un usage en temps réel, Int8 Quantifiée Depth Anything V2 Small en GPU de niveau de consommation à 518x518

## 交付产物(Envoyez-le)

Le programme de formation

- `outputs/prompt-depth-model-picker.md`Selon la durée, la mesure ou le type de scène, choisissez la profondeur V3、Marigold、UniDepth ou MiDaS。
- `outputs/skill-depth-to-pointcloud.md`Les techniques de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de`.ply`Il y a une autre.

## 练习(Les exercices)

1. **（简单）**Dans les 10 张桌面照片, la profondeur de tout V2 ⋅ sera conservée en profondeur PNG et vérifiée, trouver une profondeur prédiction de l'objet semble erroné, expliquer un seul guide pour expliquer pourquoi il a échoué ⋅
2. **（中等）**给定 RGB et Depth Anything V2 的深度,提升为点云并使用 `open3d`Comparer les deux scènes intérieures et extérieures, le meilleur enregistrement.
3. **（困难）**Thought Five vers une image de changement de position d'objet connu, par exemple un flacon vers un appareil photo près de 30 cm.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 单目深度（Monocular Depth） | “单图深度” | 从一帧 RGB 估计深度，无需立体视觉或 LiDAR |
| 相对深度（Relative Depth） | “有序深度” | 有顺序但没有现实单位的 z 值 |
| 度量深度（Metric Depth） | “绝对距离” | 以米表示的深度，需要标定或接受度量监督训练的模型 |
| 绝对相对误差（Absolute Relative Error，AbsRel） | “绝对相对误差” | $\lvert d_{\text{pred}} - d_{\text{gt}} \rvert / d_{\text{gt}}$ 的均值，标准深度指标 |
| 阈值准确率（Delta Accuracy） | “delta < 1.25” | 预测与真值差距在 25% 以内的像素比例 |
| 针孔相机（Pinhole Camera） | “fx, fy, cx, cy” | 将 (u, v, d) 提升为 (X, Y, Z) 的相机模型 |
| 密集预测 Transformer（Dense Prediction Transformer，DPT） | “密集预测 Transformer” | 冻结 ViT 编码器之上的卷积解码器，用于深度估计 |
| DINOv2 骨干网络（DINOv2 Backbone） | “有效的原因” | 无需深度标签就能跨领域泛化的自监督特征 |

## 延伸阅读(Profondir la lecture)

- [Depth Anything V3 论文页面](https://depth-anything.github.io/): utiliser DINOv2 编码器's SOTA 单目深度
- [Marigold（Ke 等，CVPR 2024）](https://marigoldmonodepth.github.io/): estimation de la profondeur de la propagation
- [UniDepth（Piccinelli 等，2024）](https://arxiv.org/abs/2403.18913): profondeur de la mesure de l'intérieur
- [MiDaS v3.1（Intel ISL）](https://github.com/isl-org/MiDaS): classique par rapport à la profondeur
- [DINOv3 博客文章（Meta）](https://ai.meta.com/blog/dinov3-self-supervised-vision-model/): amélioration du taux de précision de la profondeur
