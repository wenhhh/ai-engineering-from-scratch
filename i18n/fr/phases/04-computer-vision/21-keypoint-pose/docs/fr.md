# 关键点检测与姿态估计 (en anglais seulement)

> 姿态 est un groupe de points clés. 关键点检测器 热图归归器. 其他工作是组织与管理.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 06 课（检测），阶段 4 第 07 课（U-Net）
**Time:** 约 45 分钟

## Objectifs d'apprentissage)

-  Distinction entre les estimations de postures de haut en bas et de bas en bas, indiquant les scénarios de leur application
- Pour chaque point clé, un haut est distribué à l'objectif, retourne à K 个关键点热图, et réfléchisse à la position du lieu.
- 解释部件亲和场(Part Affinity Fields,PAFs), ainsi que comment le flux de l'eau de la base vers le haut sera-t-il
- Utiliser MediaPipe Pose ou MMPose  pour effectuer la production

## 问题(Le problème)

关键点任务有很多名称: 的人体姿态,17 个身体关节;面部标志点,68 或 478 个点;手部,21 个点;动物姿态、机器人目标姿态、医学解剖标志点──它们结构相同:检测对象上的 K 个离散点,输出其 (x, y) 坐标──

姿态估计 (Pose estimation) est une approche de la capture, de la santé, de l'analyse de la situation, de la prise de position, de l'augmentation de la réalité augmentée.

Le problème de l'ingénierie est de taille. Une seule image, une seule personne pose un problème de 20 milli-secondes.

## 概念(Le concept)

### Autopart vers le bas et autopart vers le haut

```mermaid
flowchart LR
    subgraph TD["自顶向下流水线"]
        A1["检测人体框"] --> A2["裁剪每个框"]
        A2 --> A3["逐框关键点模型<br/>(HRNet, ViTPose)"]
    end
    subgraph BU["自底向上流水线"]
        B1["对图像运行一次"] --> B2["全部关键点热图<br/>+ 关联场"]
        B2 --> B3["将关键点分组为<br/>实例（贪心匹配）"]
    end

    style TD fill:#dbeafe,stroke:#2563eb
    style BU fill:#fef3c7,stroke:#d97706
```

- **自顶向下（Top-down）**Le taux de précision est le plus élevé, le coût augmente avec le nombre de personnes.
- **自底向上（Bottom-up）**Une fois avant de se propager, le temps est déterminé.

Autopose vers le bas HRNet、ViTPose en tête sur le taux de précision; Autopose vers le bas OpenPose、HigherHRNet en tête sur la capacité de débit des scènes d'afflux―

### 热图回归 (régrésion de la carte thermique)

Il n' est pas revenu directement.`(x, y)`, mais pour chaque point clé prévoir un`H x W`热图(Heatmap), son sommet est en centre de l'emplacement réel.

```math
\text{target}[k, y, x] = \exp\left(-\frac{(x - \mathit{cx}_k)^2 + (y - \mathit{cy}_k)^2}{2 \sigma^2}\right)
```

推理时, chaque张热图的最大值索引 (Argmax) = prédiction de la position de l'élément clé

热图为何优于直接归归: la structure spatiale du réseau, c'est-à-dire la structure spatiale du vol, avec l'espace de sortie naturelle à l'ensemble.

### 亚像素定位(Localisation sous-pixel)

Argmax  donne un nombre entier de contours  Pour atteindre la précision du tableau, utilisez la position maximale et la ligne de polygone adjacente pour effectuer une finition, ou comme dans le code `dx = 0.25 * (heatmap[y, x+1] - heatmap[y, x-1])`À un point de proximité plus élevé`dy`Je suis d'accord.

### 部件亲和场(Partie champs d'affinité,PAFs)

C'est OpenPose  technique de connexion de bas en haut. Pour chaque point clé de relation, par exemple, épaule gauche à épaule gauche, prédiction de deux voies, code de point à point de l'unité de direction vers un autre point.

```
对每个连接（肢体）：
  PAF 通道：2（单位向量 x, y）
  线积分：对采样点的 (PAF . line_direction) 求和
  积分越高 = 匹配越强
```

方法简洁, pas besoin de couper les gens, on peut se développer à la taille de la population.

### COCO 关键点(COCO points clés)

标准人体姿态数据集,每人 17 个关键点,以正确关键点百分比, % of Correct Keypoints,PCK) avec objectif Keypoint similitude,OKS) pour indice。OKS 相当于关键点领域交并比,(Intersection sur Union,IoU), est également utilisé par COCO mAP@OKS.

### Deux dimensions et trois dimensions

- **二维姿态（2D pose）**: image坐标, a atteint la qualité de production, par exemple MediaPipe、HRNet、ViTPose。
- **三维姿态（3D pose）**Le monde ou la photo, est toujours en cours de recherche.
  - Avec un petit capteur de perception multiplate (Multilayer Perceptron, MLP) le second niveau sera amélioré à trois dimensions, par exemple VideoPose3D.
  - De l'image directement retourné à trois dimensions, par exemple PyMAF、MHFormer。
  - Utilisation de plusieurs appareils pour obtenir une valeur réelle, par exemple CMU Panoptic.

```figure
cv3-pose-heatmap
```

## 动手构建(Cachez-le)

### 第 1 步:高斯热图目标(Étapes 1: cible de la carte thermique gaussienne)

```python
import numpy as np
import torch

def gaussian_heatmap(size, cx, cy, sigma=2.0):
    yy, xx = np.meshgrid(np.arange(size), np.arange(size), indexing="ij")
    return np.exp(-((xx - cx) ** 2 + (yy - cy) ** 2) / (2 * sigma ** 2)).astype(np.float32)

hm = gaussian_heatmap(64, 32, 32, sigma=2.0)
print(f"peak: {hm.max():.3f} at ({hm.argmax() % 64}, {hm.argmax() // 64})")
```

Pour chaque point clé, le plan chaud est mis en place, obtenant un objectif complet.

### 第 2 步: micro type de point clé

输出 K 个热图通道的 U-Net 风格模型──

```python
import torch.nn as nn
import torch.nn.functional as F

class TinyKeypointNet(nn.Module):
    def __init__(self, num_keypoints=4, base=16):
        super().__init__()
        self.down1 = nn.Sequential(nn.Conv2d(3, base, 3, 2, 1), nn.ReLU(inplace=True))
        self.down2 = nn.Sequential(nn.Conv2d(base, base * 2, 3, 2, 1), nn.ReLU(inplace=True))
        self.mid = nn.Sequential(nn.Conv2d(base * 2, base * 2, 3, 1, 1), nn.ReLU(inplace=True))
        self.up1 = nn.ConvTranspose2d(base * 2, base, 2, 2)
        self.up2 = nn.ConvTranspose2d(base, num_keypoints, 2, 2)

    def forward(self, x):
        h1 = self.down1(x)
        h2 = self.down2(h1)
        h3 = self.mid(h2)
        u1 = self.up1(h3)
        return self.up2(u1)
```

输入为 `(N, 3, H, W)`, pour la sortie`(N, K, H, W)`                                                                                                                                                                                                                                                              

### 第 3 步:推理,提取关键点坐标(Étapes 3: Inférence  extraire les coordonnées des points clés)

```python
def heatmap_to_coords(heatmaps):
    """
    heatmaps: (N, K, H, W)
    returns:  (N, K, 2) float coordinates in image pixels
    """
    N, K, H, W = heatmaps.shape
    hm = heatmaps.reshape(N, K, -1)
    idx = hm.argmax(dim=-1)
    ys = (idx // W).float()
    xs = (idx % W).float()
    return torch.stack([xs, ys], dim=-1)

coords = heatmap_to_coords(torch.randn(2, 4, 32, 32))
print(f"coords: {coords.shape}")  # (2, 4, 2)
```

推理时一行即可── pour effectuer une analyse de la image, peut être insérée autour de la position de la valeur maximale──

### 第 4 步:合成关键点数据集(Étapes 4: Ensemble de données de points clés synthétiques)

很简单: sur un tableau en blanc, dessiner quatre points, apprendre à les prévoir.

```python
def make_synthetic_sample(size=64):
    img = np.ones((3, size, size), dtype=np.float32)
    rng = np.random.default_rng()
    kps = rng.integers(8, size - 8, size=(4, 2))
    for cx, cy in kps:
        img[:, cy - 2:cy + 2, cx - 2:cx + 2] = 0.0
    hms = np.stack([gaussian_heatmap(size, cx, cy) for cx, cy in kps])
    return img, hms, kps
```

Il est assez simple, petit modèle à la minute.

### 第5 步: entraînement

```python
model = TinyKeypointNet(num_keypoints=4)
opt = torch.optim.Adam(model.parameters(), lr=3e-3)

for step in range(200):
    batch = [make_synthetic_sample() for _ in range(16)]
    imgs = torch.from_numpy(np.stack([b[0] for b in batch]))
    hms = torch.from_numpy(np.stack([b[1] for b in batch]))
    pred = model(imgs)
    # Upsample pred to full resolution
    pred = F.interpolate(pred, size=hms.shape[-2:], mode="bilinear", align_corners=False)
    loss = F.mse_loss(pred, hms)
    opt.zero_grad(); loss.backward(); opt.step()
```

## 实际使用(Use It)

- **MediaPipe Pose**Le système d'estimation de la posture de production de Google, fourni par WebGL et mobile, a une latence inférieure à 10 milisegondes.
- **MMPose**(OpenMMLab): un ensemble complet de codes de recherche, fournissant des compétences et des compétences de base.
- **YOLOv8-pose**Le plus rapide de l'estimation des comportements de la population en temps réel.
- **transformers HumanDPT / PoseAnything**: à partir de nouveaux méthodes de langage visuel, support open word汇姿态, à savoir tout objet, tout point clé de collection,

## 交付成果(Envoyez-le)

Le programme de formation

- `outputs/prompt-pose-stack-picker.md`Selon la taille de la population et les besoins, choisissez MediaPipe / YOLOv8-pose / HRNet / ViTPose
- `outputs/skill-heatmap-to-coords.md`: la rédaction de compétences de chaque modèle de production de postures utilisant les images de chauffage et de transposition de programmes de programmation.

## 练习(Les exercices)

1. **（简单）**En train de la formation sur un ensemble de données de quatre points de base de données, le modèle de points clés de type micro est présenté à 200 étapes de rapport.
2. **（中等）**增加亚像素细化: donner une position de valeur maximale, utiliser des images voisines séparément le long de x、y 拟合一维抛物线──报告对整数 argmax 的准确率增加──
3. **（困难）**Construire un ensemble de données de synthèse de deux personnes, chaque image affichant deux exemples de diagrammes de quatre points clés ⋅ entraînement avec PAF de la ligne de flux de courant de bas en haut, prédiction de chaque point clé appartenant à un exemple, et évaluation OKS⋅

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 关键点（Keypoint） | “标志点” | 物体上具有指定顺序的点，例如关节、角点、特征点 |
| 姿态（Pose） | “骨架” | 属于同一实例的有序关键点集合 |
| 自顶向下（Top-down） | “先检测再估计姿态” | 人体检测器加逐裁剪关键点模型的两阶段流水线，准确率最高 |
| 自底向上（Bottom-up） | “先姿态后分组” | 单次预测全部关键点再分组，耗时不随人数变化 |
| 热图（Heatmap） | “高斯目标” | 每关键点一张 H x W 张量，峰值位于真实位置，是优选回归目标 |
| 部件亲和场（PAF） | “部件之间的关联场” | 编码肢体方向的双通道单位向量场，用于将关键点分组为实例 |
| 目标关键点相似度（OKS） | “关键点 IoU” | COCO 的姿态评估指标 |
| 高分辨率网络（High-Resolution Net，HRNet） | “高分辨率网络” | 主流自顶向下关键点架构，全程保留高分辨率特征 |

## 延伸阅读(Profondir la lecture)

- [OpenPose（Cao 等，2017）](https://arxiv.org/abs/1812.08008): utiliser la méthode de mise en valeur de l'auto-évaluation de la PAF, est toujours la meilleure explication de cette méthode
- [HRNet（Sun 等，2019）](https://arxiv.org/abs/1902.09212): S'expliquer par l'architecture
- [ViTPose（Xu 等，2022）](https://arxiv.org/abs/2204.12484)En général, les performances de la VT sont les plus élevées sur de nombreux critères.
- [MediaPipe Pose](https://developers.google.com/mediapipe/solutions/vision/pose_landmarker): production réelle en temps de posture estimation, 2026 ans les technologies les plus rapides déployées
