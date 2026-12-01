# 三维视觉:点云与神经辐射场(Vision 3D  Nuages de point et NeRFs)

> Les trois dimensions de la vision ont deux formes: les points de nuage sont la sortie initiale du capteur; les champs de rayonnement neuronal sont les champs de masse apprises.

**Type:** Learn + Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 03 课（卷积神经网络），阶段 1 第 12 课（张量运算）
**Time:** 约 45 分钟

## Objectifs d'apprentissage)

- 区分显式三维表示 (点云、网格、体素) avec隐式三维表示 (有符号距离场、神经辐射场), comprendre leurs propres scénarios d'application
- Comprendre les techniques de fonctionnement de PointNet, expliquer comment il permet au réseau neural de se substituer à l'incomplément de points
- Suivre le processus de l'émission de rayons neuraux: l'injection de lumière, la couleur, le codage de position, la densité et la sortie de couleur des machines de perception à plusieurs couches
- Utilisation `nerfstudio`Ou `instant-ngp`, à partir d'une petite quantité de images de posture à effectuer une reconstruction en trois dimensions basée sur un modèle de pré-entraînement

## 问题(Le problème)

L'équipe de recherche de la LIDAR a été créée pour la réalisation de la conception de la structure de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image.

La troisième dimension de la vision est donc importante, car presque toutes les tâches de haute valeur des robots sont en trois dimensions: saisir, empêcher, guider, augmenter la réalité augmentée, RA, couvrir, collecter du contenu en trois dimensions.

Les deux types de données sont principalement fournies par les capteurs, les NeRF et leurs méthodes ultérieures (les trois dimensions de hauteur et de distance) sont les données obtenues par le réseau de l'apprentissage.

## 概念(Le concept)

### 点云(Les nuages de points)

Je suis là.$\mathbb{R}^3$- Je suis là .$N$个点构成的无序集合, chaque point peut également avoir des caractéristiques, telles que la couleur, la force, la quantité de courant.

```
cloud = [
  (x1, y1, z1, r1, g1, b1),
  (x2, y2, z2, r2, g2, b2),
  ...
  (xN, yN, zN, rN, gN, bN),
]
```

没有网格,也没有连接关系── deux caractéristiques du réseau neural sont difficiles à comprendre:

- **置换不变性（Permutation invariance）**: les sorties ne peuvent pas dépendre de l'ordre de sortie.
- **可变点数 N（Variable N）**Le même modèle doit traiter différents points de taille.

PointNet ((Qi 等,2017) a résolu deux choses à l'aide d'une seule pensée: un système de perception multiplate partagé pour chaque application de point (Multilayer Perceptron, MLP), un système de réutilisation de la fonction de plus grande pilealisation (PLA).

```math
f(P) = \max_{p \in P} \mathop{\mathrm{MLP}}(p)
```

C'est le cœur de PointNet. Des variantes plus profondes, comme PointNet++ ∞ Point Transformer, ont augmenté la sélection de couches et la concentration locale, mais les techniques de fonctionnement ont été maintenues.

### L'architecture de PointNet

```mermaid
flowchart LR
    PTS["N 个点<br/>(x, y, z)"] --> MLP1["共享 MLP<br/>(64, 64)"]
    MLP1 --> MLP2["共享 MLP<br/>(64, 128, 1024)"]
    MLP2 --> MAX["最大池化<br/>（对称）"]
    MAX --> FEAT["全局特征<br/>(1024,)"]
    FEAT --> FC["MLP 分类器"]
    FC --> CLS["类别未归一化得分"]

    style MLP1 fill:#dbeafe,stroke:#2563eb
    style MAX fill:#fef3c7,stroke:#d97706
    style CLS fill:#dcfce7,stroke:#16a34a
```

 Partage de MLP indique le même MLP  traitement indépendant de chaque point pour améliorer l'efficacité, utilisable en 1x1 卷积实现沿点维度

### Les champs de radiation neurale, les RFN)

NeRF(Mildenhall et autres,2020) a proposé 能否从 N 张照片重建三维场景,并使用一个本身就是场景的神经网络回答──网络将`(x, y, z, viewing_direction)`映射为 `(density, colour)`染新视角就是 le cycle d'injection de lumière de l'exécution du réseau.

```
NeRF MLP:  (x, y, z, theta, phi) -> (sigma, r, g, b)

渲染新视角的像素 (u, v)：
  1. 从相机经过像素 (u, v) 投射一条光线
  2. 沿光线在距离 t_1, t_2, ..., t_N 处采样
  3. 在每个点查询 MLP
  4. 按 (1 - exp(-sigma * dt)) 加权合成颜色
  5. 总和即渲染像素的颜色
```

损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损失函数 损数 损失函数 损数 损失函数 损数 损数 损数 损数 损数 损数 损数 损数 损数 损数 损数 损数 损数 损数 损数 损数 损数 损数 损数 损数 损数 损数 损数 损数 损数 损数

### NeRF 中的位置编码(Codeur de position dans NeRF)

direct输入 `(x, y, z)`Le MLP ordinaire ne peut pas indiquer les détails de haute fréquence, car le MLP sur le spectre est orienté vers le bas.

```math
\gamma(p) = \left(\sin(2^0 \pi p), \cos(2^0 \pi p), \sin(2^1 \pi p), \cos(2^1 \pi p), \ldots\right)
```

              $L=10$个频率级别――, qui est la même que la technique de traitement de la position du transformateur, apparaîtra également à nouveau dans les conditions de temps du modèle de diffusion (第 10 课)――, la défaillance de la réaction de la NeRF est désormais floue――.

### Sports染(Rendering volumétrique)

```math
\begin{aligned}
C(r) &= \sum_i T_i \left(1 - \exp(-\sigma_i \delta_i)\right) c_i \\[4pt]
T_i &= \exp\left(-\sum_{j<i} \sigma_j \delta_j\right) \\
\delta_i &= t_{i+1} - t_i
\end{aligned}
```

`T_i`est la fréquence de transmission), indique le nombre de points d'accès de la lumière$i$Il y a une autre.`(1 - exp(-sigma_i * delta_i))`C' est ça .$i$Il y a aussi des problèmes de transparence.`c_i`Le résultat final est l'augmentation de la lumière.

### Les méthodes de suivi des NERF (qui ont remplacé les NERF)

纯 NeRF 训练缓慢,需要数小时; 染染也慢,每张图像需要数秒.

- **Instant-NGP**(2022): Utilisation de la mise en réseau hash pour remplacer la position de MLP, en quelques secondes.
- **Mip-NeRF 360**Le traitement de la situation et de l'opposition
- **三维高斯泼溅（3D Gaussian Splatting）**(2023): avec des millions de 3D hauteur en remplacement de l'équipement, quelques minutes en entraînement, en temps réel, est le programme standard de production actuel.

En 2026, presque tous les produits NeRF utilisés sont en réalité trois tiers, mais le cadre de compréhension reste NeRF.

### Les données et les indices de référence

- **ShapeNet**Le modèle de conception assistée par ordinateur (CAD) est un modèle de conception assistée par ordinateur.
- **ScanNet**: pour être utilisé pour la séparation de la réalité de la salle de bain
- **KITTI**: pour la conduite autonome à l'extérieur de la chambre
- **NeRF Synthetic**- Je suis là .**Blended MVS**: pour la réalisation de images de portrait de vue
- **Mip-NeRF 360**Il y a aussi des gens qui ont des problèmes de santé.

```figure
nerf-rays
```

## 动手构建(Cachez-le)

### 第 1 步: PointNet 分类器(Étapes 1: Classificateur de PointNet)

```python
import torch
import torch.nn as nn

class PointNet(nn.Module):
    def __init__(self, num_classes=10):
        super().__init__()
        self.mlp1 = nn.Sequential(
            nn.Conv1d(3, 64, 1),    nn.BatchNorm1d(64),   nn.ReLU(inplace=True),
            nn.Conv1d(64, 64, 1),   nn.BatchNorm1d(64),   nn.ReLU(inplace=True),
        )
        self.mlp2 = nn.Sequential(
            nn.Conv1d(64, 128, 1),  nn.BatchNorm1d(128),  nn.ReLU(inplace=True),
            nn.Conv1d(128, 1024, 1), nn.BatchNorm1d(1024), nn.ReLU(inplace=True),
        )
        self.head = nn.Sequential(
            nn.Linear(1024, 512),   nn.BatchNorm1d(512),  nn.ReLU(inplace=True),
            nn.Dropout(0.3),
            nn.Linear(512, 256),    nn.BatchNorm1d(256),  nn.ReLU(inplace=True),
            nn.Dropout(0.3),
            nn.Linear(256, num_classes),
        )

    def forward(self, x):
        # x: (N, 3, num_points) — transposed for Conv1d
        x = self.mlp1(x)
        x = self.mlp2(x)
        x = torch.max(x, dim=-1)[0]       # (N, 1024)
        return self.head(x)

pts = torch.randn(4, 3, 1024)
net = PointNet(num_classes=10)
print(f"output: {net(pts).shape}")
print(f"params: {sum(p.numel() for p in net.parameters()):,}")
```

Environ 1,6 M de paramètres, chaque point de traitement est de 1 024 points.

### 第 2 步: position编码(Étapes 2: Codage de position)

```python
def positional_encoding(x, L=10):
    """
    x: (..., D) -> (..., D * 2 * L)
    """
    freqs = 2.0 ** torch.arange(L, dtype=x.dtype, device=x.device)
    args = x.unsqueeze(-1) * freqs * 3.141592653589793
    sinc = torch.cat([args.sin(), args.cos()], dim=-1)
    return sinc.reshape(*x.shape[:-1], -1)

x = torch.randn(5, 3)
y = positional_encoding(x, L=10)
print(f"input:  {x.shape}")
print(f"encoded: {y.shape}     # (5, 60)")
```

- Je suis là .`2^l * pi`La fréquence est progressivement augmentée.

### 第 3 步: petit type de NeRF MLP

```python
class TinyNeRF(nn.Module):
    def __init__(self, L_pos=10, L_dir=4, hidden=128):
        super().__init__()
        self.L_pos = L_pos
        self.L_dir = L_dir
        pos_dim = 3 * 2 * L_pos
        dir_dim = 3 * 2 * L_dir
        self.trunk = nn.Sequential(
            nn.Linear(pos_dim, hidden), nn.ReLU(inplace=True),
            nn.Linear(hidden, hidden),  nn.ReLU(inplace=True),
            nn.Linear(hidden, hidden),  nn.ReLU(inplace=True),
            nn.Linear(hidden, hidden),  nn.ReLU(inplace=True),
        )
        self.sigma = nn.Linear(hidden, 1)
        self.color = nn.Sequential(
            nn.Linear(hidden + dir_dim, hidden // 2), nn.ReLU(inplace=True),
            nn.Linear(hidden // 2, 3), nn.Sigmoid(),
        )

    def forward(self, x, d):
        x_enc = positional_encoding(x, self.L_pos)
        d_enc = positional_encoding(d, self.L_dir)
        h = self.trunk(x_enc)
        sigma = torch.relu(self.sigma(h)).squeeze(-1)
        rgb = self.color(torch.cat([h, d_enc], dim=-1))
        return sigma, rgb

nerf = TinyNeRF()
x = torch.randn(128, 3)
d = torch.randn(128, 3)
s, c = nerf(x, d)
print(f"sigma: {s.shape}   rgb: {c.shape}")
```

Comparé à l'original NeRF (contenant deux MLP principaux de 8 profondeurs), ce modèle est très petit, mais suffisant pour montrer l'architecture.

### 第 4 步: L'éclairage est effectué le long d'un rayon

```python
def volumetric_render(sigma, rgb, t_vals):
    """
    sigma: (..., N_samples)
    rgb:   (..., N_samples, 3)
    t_vals: (N_samples,) distances along the ray
    """
    delta = torch.cat([t_vals[1:] - t_vals[:-1], torch.full_like(t_vals[:1], 1e10)])
    alpha = 1.0 - torch.exp(-sigma * delta)
    trans = torch.cumprod(torch.cat([torch.ones_like(alpha[..., :1]), 1.0 - alpha + 1e-10], dim=-1), dim=-1)[..., :-1]
    weights = alpha * trans
    rendered = (weights.unsqueeze(-1) * rgb).sum(dim=-2)
    depth = (weights * t_vals).sum(dim=-1)
    return rendered, depth, weights


N = 64
t_vals = torch.linspace(2.0, 6.0, N)
sigma = torch.rand(N) * 0.5
rgb = torch.rand(N, 3)
rendered, depth, weights = volumetric_render(sigma, rgb, t_vals)
print(f"rendered colour: {rendered.tolist()}")
print(f"depth:           {depth.item():.2f}")
```

Une ligne de lumière 、 64 points d'échantillonnage, combinés pour devenir un RGB 像素 et une profondeur de valeur ⋅

## 实际使用(Use It)

实际工作可使用:

- `nerfstudio`(Tancik 等): Actuelle base de référence de NeRF / Instant-NGP / 高斯, fournir des commandes et des pages de recherche
- `pytorch3d`(Meta): "Pouvoir de communication et de communication".
- `open3d`Le traitement, la préparation et la visualisation

Dans le cadre de la mise en œuvre, le NRF pur a été remplacé par le NRF pur, car il se propage à une vitesse de 100 fois plus rapide, tandis que la qualité de reconstruction est équivalente.

## 交付成果(Envoyez-le)

Le programme de formation

- `outputs/prompt-3d-task-router.md`Selon les données de l'opération et de l'entrée, le nombre de données est de 0,6%.
- `outputs/skill-point-cloud-loader.md`:为 .ply / .pcd / .xyz 文件编写 PyTorch `Dataset`Les compétences, les compétences, les compétences, les compétences, les compétences, les compétences, les compétences, les compétences, les compétences, les compétences, les compétences, les compétences, les compétences, les compétences, les compétences, les compétences, les compétences, les compétences, les compétences, les compétences, les compétences, les compétences, les compétences, les compétences, les compétences, les compétences, les compétences, les compétences, les compétences, les compétences, les compétences, les compétences, les compétences, les compétences, les compétences, les compétences, les compétences, les compétences, les compétences, les compétences, les compétences, les compétences, les compétences, les compétences, les compétences, les compétences, les compétences, les compétences, les compétences, les compétences, les compétences, les compétences, les compétences et les compétences, les compétences, les compétences et les compétences.

## 练习(Les exercices)

1. **（简单）**展示 PointNet's substitution invariable:将同一点云运行两次,其中一次打乱点的顺序――验证除浮点误差外,输出完全相同――
2. **（中等）**实现 la fonction de production de lumière minimale, pour chaque image H x W 图像的光源点和方向.
3. **（困难）**Utilisation de la formation de la synthèse de données de la couleur tricoubaire de la vidéo TinyNeRF, les données générées par un traqueur de lumière simple ou un micro-écran.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 点云（Point cloud） | “激光雷达的三维点” | 无序的 (x, y, z) 集合，每点可附带特征 |
| PointNet | “首个处理点云的神经网络” | 逐点共享 MLP 加对称的最大池化，结构上保证置换不变性 |
| 神经辐射场（NeRF） | “MLP 就是场景” | 将 (x, y, z, dir) 映射到 (density, colour) 的网络，通过光线投射渲染 |
| 位置编码（Positional encoding） | “傅里叶特征” | 将每个坐标编码为多个频率的 sin/cos，克服 MLP 的低频偏置 |
| 体渲染（Volumetric rendering） | “光线积分” | 使用透射率与 alpha，将沿光线的样本合成为单个像素 |
| Instant-NGP | “哈希网格 NeRF” | 用多分辨率哈希网格替换 NeRF 的坐标 MLP，速度快 100-1000 倍 |
| 三维高斯泼溅（3D Gaussian splatting） | “数百万个高斯” | 场景等于三维高斯集合，实时渲染、数分钟训练 |
| 有符号距离场（Signed Distance Field，SDF） | “带符号的距离场” | 返回到最近表面有符号距离的函数，是另一类隐式表示 |

## 延伸阅读(Profondir la lecture)

- [PointNet（Qi 等，2017）](https://arxiv.org/abs/1612.00593): avec une classe de substitution invariable
- [NeRF（Mildenhall 等，2020）](https://arxiv.org/abs/2003.08934):将照片三维重建转化为 神经网络问题论文
- [Instant-NGP（Müller 等，2022）](https://arxiv.org/abs/2201.05989): Hacienne, 1000 fois accélérée
- [三维高斯泼溅（Kerbl 等，2023）](https://arxiv.org/abs/2308.04079): remplacer l'architecture de la RNF dans l'environnement de production
