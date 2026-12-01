# Autonomie de la vision (SIMCLR, DINO, MAE)

> L'étiquette est un boîtier de surveillance visuelle.

**Type:** Learn + Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 04 课（图像分类），阶段 4 第 14 课（视觉 Transformer）
**Time:** 约 75 分钟

## Objectifs d'apprentissage)

- 理三类主要自监督方法:对比学习(SimCLR) 、教师学生(DINO) 、掩码重建(MAE),说明各自优化什么
- De zéro réalisation de la perte d'InfoNCE, expliquer pourquoi les lots de taille 512 sont efficaces, tandis que 32 échoueront
- Expliquer pourquoi le taux d'absorption de 75% de la MAE n'est pas sélectionné, ainsi que la différence entre celui-ci et le taux d'absorption de 15% du texte BERT
- Utiliser DINOv2 ou MAE's ImageNet  Checkpoint pour effectuer des recherches en ligne et des recherches de échantillons zéro

## 问题(Le problème)

监督式 ImageNet a 1,3M 张标签图像, l'estimation du coût des étiquettes atteint 1000 millions de dollars. Les données médicales et industrielles sont plus petites, les étiquettes sont plus chères. Chaque équipe de visualisation se pose la question: est-ce que nous pouvons d'abord utiliser des pré-entraînements de données non étiquettes abordables, comme YouTube , des pages Web pour saisir des images, des caméras en ligne, des images satellites, des analyses satellites, des micro-modifications de petits étiquettes ?

Le développement de l'apprentissage autonome (SSL) est le résultat de la formation de la société de transformation de vision (Vision Transformer, ViT), qui permet de réaliser ou de dépasser le niveau de surveillance de l'image.

Le modèle doit être adapté à la tâche de formation, mais il doit être égal à la tâche de formation. Il doit forcer le modèle à apprendre des caractéristiques utiles.

## 概念(Le concept)

### 三类方法(Trois familles)

```mermaid
flowchart LR
    A["对比学习<br/>SimCLR, MoCo, CLIP"] --> AT["拉近正样本对<br/>（同一图像，两次增强）<br/>推远负样本"]
    B["教师学生<br/>DINO, BYOL, iBOT"] --> BT["学生预测教师输出；<br/>教师权重是学生权重<br/>的指数移动平均"]
    C["掩码重建<br/>MAE, BEiT, SimMIM"] --> CT["遮蔽 75% 图像块；<br/>重建像素或<br/>词元目标"]

    style A fill:#dbeafe,stroke:#2563eb
    style B fill:#fef3c7,stroke:#d97706
    style C fill:#dcfce7,stroke:#16a34a
```

### Pour les étudiants, l'apprentissage par contraste, SimCLR)

Pour une application d'image deux fois à la fois, obtenir deux images. Laissez les deux passer par le même éditeur et le même titre de projection.

```
每批 2N 个视图中，正样本对 (z_i, z_j) 的损失：

   L_ij = -log( exp(sim(z_i, z_j) / tau) / sum_k in batch \ {i} exp(sim(z_i, z_k) / tau) )

sim = 余弦相似度
tau = 温度（标准值 0.1）
```

C'est le cas de l'InfoNCE 损失── chaque vrais échantillon nécessite beaucoup de échantillons négatifs, donc la taille de la masse est importante, SimCLR 需要 512-8192──MoCo 引入保存过去批次特征的动量队列(Momentum Queue), va résoudre le nombre de échantillons négatifs et la taille de la masse ──

### Pour les étudiants, il faut utiliser le système de formation.

Les deux réseaux de même structure, séparément sont les étudiants et les enseignants. Le poids des enseignants est l'indice de poids des étudiants.

```
loss = CE( student_output(view_1),  teacher_output(view_2) )
     + CE( student_output(view_2),  teacher_output(view_1) )

teacher_weights = m * teacher_weights + (1 - m) * student_weights   (m ≈ 0.996)
```

Pourquoi ne va pas se détériorer en moyenne ? Prévision habituelle:

DINOv2 va développer DINO    142M 张精选图像── obtenir des caractéristiques dans le zéro échantillon de la vidéo et de la prédiction de atteindre le niveau actuel le plus optimal  State of the Art, SOTA)

### 掩码重建(Récupération masquée,MAE)

遮蔽 ViT  75% de l'entrée 图像块, seulement 25% de la vue 送入编码器──小型解码器接收编码器输出, ainsi que les mots de cache placés dans une position de couverture, l'objectif de l'entraînement est de reconstruire les images du bloc d'image caché──

```
编码器：可见的 25% 图像块 -> 特征
解码器：特征 + 遮蔽位置的掩码词元 -> 重建像素
损失：仅在被遮蔽图像块上计算重建像素与原始像素的均方误差（MSE）
```

Pour que MAE ait un effet:

- **75% 遮蔽比例（Mask ratio）**Si seulement 25% de la reconstruction est effectuée, la tâche est presque trop simple, car les images voisines sont très liées, CNN peut facilement être réalisée.
- **非对称编码器与解码器（Asymmetric encoder/decoder）**: grand ViT 编码器只看可见图像块; petit解码器,8层、512维, responsable de la reconstruction。
- **像素空间重建目标（Pixel-space reconstruction target）**: Le but de la BEIT est plus simple, le résultat est aussi meilleur.

Après avoir abandonné le codeur, le codeur est un extracteur.

### Pourquoi 75% et non 15% ?

BERT 遮蔽 15% 词元, MAE 遮蔽 75% 区别在信息密度中.

- Même si on prévoit seulement 15% de chaque mot, c'est toujours difficile, car chaque position de couverture comporte beaucoup de suppléments raisonnables.
- Les images de blocs de images sont généralement plus basses et plus proches de celles-ci.

75% suffisamment élevé, pour rendre simple l'espace extérieur impossible à résoudre les tâches, le codeur doit afficher le contenu de l'image.

### 线性探测评估 (évaluation par sonde linéaire)

Après l'apprentissage, l'évaluation standard est**线性探测（Linear Probe）**:结编码器, utilisé sur ses caractéristiques ImageNet 标签训练单个线性分类器,报告 top-1 准确率──

- SimCLR ResNet-50: environ 71%(2020 année)
- DINO ViT-S/16: environ 77%(2021 année)
- MAE ViT-L/16: environ 76%(2022 année)
- DINOv2 ViT-g/14: environ 86%(2023 année)

La recherche de la ligne est une mesure pure de la qualité des caractéristiques; les modifications augmentent généralement de 2 à 5 points de pourcentage, mais entraînent également l'effet de la reentraînement et de la sortie.

```figure
data-augmentation
```

## 动手构建(Cachez-le)

### 第 1 步:双视图增强流水线(Étapes 1: tuyau d'augmentation à deux vues)

```python
import torch
import torchvision.transforms as T

two_view_train = lambda: T.Compose([
    T.RandomResizedCrop(96, scale=(0.2, 1.0)),
    T.RandomHorizontalFlip(),
    T.ColorJitter(0.4, 0.4, 0.4, 0.1),
    T.RandomGrayscale(p=0.2),
    T.ToTensor(),
])


class TwoViewDataset(torch.utils.data.Dataset):
    def __init__(self, base):
        self.base = base
        self.aug = two_view_train()

    def __len__(self):
        return len(self.base)

    def __getitem__(self, i):
        img, _ = self.base[i]
        v1 = self.aug(img)
        v2 = self.aug(img)
        return v1, v2
```

Chaque fois .__getitem__Retournez à deux images de même image, pas besoin d'étiquette.

### 第 2 步:Information 损失(Étapes 2: Perte d'Information par la NCE)

```python
import torch.nn.functional as F

def info_nce(z1, z2, tau=0.1):
    """
    z1, z2: (N, D) L2-normalised embeddings of paired views
    """
    N, D = z1.shape
    z = torch.cat([z1, z2], dim=0)  # (2N, D)
    sim = z @ z.T / tau              # (2N, 2N)

    mask = torch.eye(2 * N, dtype=torch.bool, device=z.device)
    sim = sim.masked_fill(mask, float("-inf"))

    targets = torch.cat([torch.arange(N, 2 * N), torch.arange(0, N)]).to(z.device)
    return F.cross_entropy(sim, targets)
```

调用前对嵌入进行 L2 归一化──`tau=0.1`C'est la valeur par défaut de la SimCLR; la température est plus basse, la perte est plus élevée, le besoin de défauts est plus élevé.

### 第 3 步:InfoNCE 基本检查(Étapes 3: Vérifie la santé mentale de l'InfoNCE)

```python
z1 = F.normalize(torch.randn(16, 32), dim=-1)
z2 = z1.clone()
loss_same = info_nce(z1, z2, tau=0.1).item()
z2_random = F.normalize(torch.randn(16, 32), dim=-1)
loss_random = info_nce(z1, z2_random, tau=0.1).item()
print(f"InfoNCE with identical pairs:  {loss_same:.3f}")
print(f"InfoNCE with random pairs:     {loss_random:.3f}")
```

Les mêmes coupures doivent produire des pertes inférieures, à grande quantité et à basse température, approchant de 0−16 pour les lots d'échantillons, à la suite desquelles des coupures doivent être produites.$\log(2N-1) \approx \log(31) \approx 3.4$Il y a une autre.

### 第 4 步:MAE 风格遮蔽(Étapes 4: Masquage au style MAE)

```python
def random_mask_indices(num_patches, mask_ratio=0.75, seed=0):
    g = torch.Generator().manual_seed(seed)
    n_keep = int(num_patches * (1 - mask_ratio))
    perm = torch.randperm(num_patches, generator=g)
    visible = perm[:n_keep]
    masked = perm[n_keep:]
    return visible.sort().values, masked.sort().values


num_patches = 196
visible, masked = random_mask_indices(num_patches, mask_ratio=0.75)
print(f"visible: {len(visible)} / {num_patches}")
print(f"masked:  {len(masked)} / {num_patches}")
```

简单、快速, given determinse seeds 后结果确定──实际 MAE 实现会批量处理,并保留独立掩码为每样本──

## 实际使用(Use It)

DINOv2 est le standard de production de 2026:

```python
import torch
from transformers import AutoImageProcessor, AutoModel

processor = AutoImageProcessor.from_pretrained("facebook/dinov2-base")
model = AutoModel.from_pretrained("facebook/dinov2-base")
model.eval()

# Per-image embeddings for zero-shot retrieval
with torch.no_grad():
    inputs = processor(images=[pil_image], return_tensors="pt")
    outputs = model(**inputs)
    embedding = outputs.last_hidden_state[:, 0]  # CLS token
```

Les 768 dimensions de l'intégration sont la base de la recherche d'images moderne, de la résolution et du déploiement de l'image.

图文嵌入中的对应选择是 SigLIP ou OpenCLIP; pour le MAE 风格微调,`timm`Le stockage fournit tous les points de contrôle de l'entreprise.

## 交付成果(Envoyez-le)

Le programme de formation

- `outputs/prompt-ssl-pretraining-picker.md`Selon la taille du groupe de données, les ressources de calcul et les tâches de sélection de SimCLR / MAE / DINOv2
- `outputs/skill-linear-probe-runner.md`: compétences en matière d'évaluation de la recherche en ligne pour le codage arbitral avec des données de marque

## 练习(Les exercices)

1. **（简单）**验证: Pour une bonne installation, une température réduite entraînera une perte de charge infonnée; pour une installation occasionnelle, une température réduite entraînera une perte de charge supérieure.`tau in [0.05, 0.1, 0.2, 0.5]`La relation avec la perte
2. **（中等）**实现 DINO 风格的中心缓冲区──展示没有中心化时,学生会在数轮内塌为常数向量──
3. **（困难）**Le rapport de 10 ̊50 ̊200 rounds de la recherche de la ligne de précision. Il montre que sur le même sous-ensemble de 1000 images, la recherche de la ligne de précision de la formation de la CIFAR-100 est supérieure à celle de la formation de surveillance zéro.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 自监督（Self-supervised） | “无需标签” | 用代理任务从无标签数据产生有用表示 |
| 代理任务（Pretext task） | “替代任务” | 自监督学习期间使用的目标，例如重建图像块、匹配视图，预训练后丢弃 |
| 线性探测（Linear probe） | “冻结编码器加线性头” | 标准自监督评估，只在冻结特征上训练线性分类器 |
| InfoNCE | “对比损失” | 对余弦相似度做 softmax，正样本对作为目标类别，其余都是负样本 |
| 指数移动平均教师（EMA teacher） | “移动平均教师” | 教师权重是学生权重的指数移动平均，BYOL、MoCo、DINO 使用此方法 |
| 遮蔽比例（Mask ratio） | “隐藏图像块的百分比” | MAE 中被遮蔽图像块的占比，视觉为 75%，文本为 15% |
| 表示坍塌（Representation collapse） | “常数输出” | 编码器对所有输入输出同一常数向量的自监督失败，可用中心化、锐化或负样本防止 |
| DINOv2 | “生产自监督主干” | Meta 2023 年的自监督 ViT，2026 年最强的通用图像特征 |

## 延伸阅读(Profondir la lecture)

- [SimCLR（Chen 等，2020）](https://arxiv.org/abs/2002.05709): Pour les études
- [DINO（Caron 等，2021）](https://arxiv.org/abs/2104.14294)Le système de formation des enseignants
- [MAE（He 等，2022）](https://arxiv.org/abs/2111.06377):ViT's masquerode auto-编码器 pré-entraînement
- [DINOv2（Oquab 等，2023）](https://arxiv.org/abs/2304.07193):将自监督 ViT 扩展为生产可用特征
