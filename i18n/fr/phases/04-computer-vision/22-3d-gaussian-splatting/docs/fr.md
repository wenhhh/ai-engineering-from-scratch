# Depuis零构建三维高斯(3D Gaussian Splatting depuis le début)

> Les scènes sont constituées de millions de points de trois dimensions. Chaque élément a une position, une orientation, une dimension, une opacité, ainsi que des couleurs qui changent avec l'observation.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 13 课（三维视觉与 NeRF），阶段 1 第 12 课（张量运算），阶段 4 第 10 课（扩散基础，可选）
**Time:** 约 90 分钟

## Objectifs d'apprentissage)

- Expliquer pourquoi le NRF sera remplacé en 2026 par un programme de production standard de reconstruction réaliste
- Liste des six catégories de paramètres de chaque élément: position, tour de quadrangle, mesure, opacité, couleur de la boule, caractéristiques à choisir, ainsi que le nombre de points de déplacement.
-                     `alpha`合成二维高斯光器, expliquer à nouveau comment les trois dimensions peuvent être projetées dans le même cycle
- Utilisation `nerfstudio`- Je suis là.`gsplat`Ou `SuperSplat`De 20-50 张照片 Réédification de la scène, exportation pour glTF  Élargissement `KHR_gaussian_splatting`Ou ouverture de 26,03 USD `UsdVolParticleField3DGaussianSplat` mode

## 问题(Le problème)

Le champ de radiation neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne

Le 3D Gaussian Splating, 3DGS; Kerbl、Kopanas、Leimkühler、Drettakis, SIGGRAPH 2023) a tout changé. Le scénario est évident.

Comprendre le cadre est très simple, mais en mathématiques il y a peu d'éléments, la plupart des introductions commencent par la lumière, sautant sur les projections et les sphères.

## 概念(Le concept)

### Un gausséen porte quoi ?

Un trivial est une répartition paramétrique de l'espace, ayant les propriétés suivantes:

```
位置             mu         (3,)    世界坐标中的中心
旋转             q          (4,)    编码朝向的单位四元数
尺度             s          (3,)    各轴对数尺度，渲染时取指数
不透明度         alpha      (1,)    sigmoid 后的不透明度 [0, 1]
SH 系数          c_lm       (3 * (L+1)^2,)   视角相关颜色
```

旋转与尺度构成3x3 协方差(Covariance):`Sigma = R S S^T R^T`, définit les trois dimensions de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de la image de l'image de la image de l'image de la image de l'image de la image de l'image de la image de l'image de la image de l'image de la image de l'image de la vie de la vie de la vie de la vie de la vie de la vie de la vie de la vie de la vie de la vie de l'image de la vie de la vie de la vie de la vie de la vie de l'image de la vie de l'image de la vie de l'image de la vie de l'image de la vie de l'image de l'image de la vie de l'image de la vie de l'image de la vie de l'image de la vie de l'image de la vie de la vie de la vie de la vie de la vie de la vie de la vie de la vie de l'image de la vie de la vie de la vie de la vie de la vie de la vie de la vie de la vie de vie de la vie de vie de vie de la vie de la vie de vie de la vie de la vie de la vie de vie de la vie de la vie de la vie de la vie de la vie de la vie de vie de la vie de vie de

Le scénario est généralement de 100 000 à 500 000 gousses, chaque stockant environ 60 flows, soit 3 + 4 + 3 + 1 + 48 + autres.

### La lumière, et non pas la lumière.

```mermaid
flowchart LR
    SCENE["数百万三维高斯<br/>（位置、旋转、尺度、<br/>不透明度、SH 颜色）"] --> PROJ["投影到二维<br/>（相机外参与内参）"]
    PROJ --> TILES["分配到瓦片<br/>（屏幕空间 16x16）"]
    TILES --> SORT["每瓦片<br/>按深度排序"]
    SORT --> ALPHA["从前到后<br/>Alpha 合成"]
    ALPHA --> PIX["像素颜色"]

    style SCENE fill:#dbeafe,stroke:#2563eb
    style ALPHA fill:#fef3c7,stroke:#d97706
    style PIX fill:#dcfce7,stroke:#16a34a
```

Il est adapté à la GPU, sans requête de la même image MLP。

### 投影步骤(La étape de projection)

La position mondiale`mu`、三维协方差为 `Sigma`Les trois dimensions, projection à l'écran position`mu'`、二维协方差 `Sigma'`Les deux dimensions:

```math
\begin{aligned}
\mu' &= \mathop{\mathrm{project}}(\mu) \\
\Sigma' &= J W \Sigma W^T J^T \qquad (2 \times 2) \\[6pt]
W &= \text{viewing transform (rotation + translation of camera)} \\
J &= \text{Jacobian of the perspective projection at } \mu'
\end{aligned}
```

La couverture du 2VG est ronde, son axe est`Sigma'`Les caractéristiques du volume donnent.`exp(-0.5 * (p - mu')^T Sigma'^-1 (p - mu'))`Il y a une autre.

### Alpha 合成规则 (la règle de composition de l'alpha)

Pour un image, couvrir son altitude par ordre de derrière à l'avant, ou utiliser un équivalent de formule inversée par ordre de devant à l'avant. La couleur est utilisée depuis les années 80 de la même méthode de synthèse utilisée par tous les appareils lumineux à demi-transparence:

```math
\begin{aligned}
C_{\text{pixel}} &= \sum_i \alpha_i T_i c_i \\[6pt]
T_i &= \prod_{j < i} (1 - \alpha_j) && \text{transmittance up to } i \\
\alpha_i &= \text{opacity}_i \cdot \exp\left(-0.5 \, d^T \Sigma'^{-1} d\right) && \text{local contribution} \\
c_i &= \mathop{\mathrm{eval\_SH}}(\text{SH}_i, \text{view\_direction}) && \text{view-dependent colour}
\end{aligned}
```

Ceci avec**NeRF 体渲染的方程相同**Cette cohérence explique pourquoi la masse de couleur peut correspondre à la RNF, les deux étant le même équivoque de champ de rayonnement.

### Pourquoi est-ce différenciable ?

Chaque étape, y compris la projection, la distribution de la pièce, la synthèse alpha, la recherche de valeur, tous les paramètres de hauteur peuvent être calculés.`(mu, q, s, alpha, c_lm)`30 000 fois, il a trouvé la bonne position, la bonne taille et la bonne couleur

### 致密化与剪枝 (densation et taille)

Le système de formation fixe ne peut pas couvrir des scénarios complexes.

- Quand la hauteur de la hauteur de la hauteur de la hauteur de la hauteur de la hauteur de la hauteur de la hauteur de la hauteur de la hauteur de la hauteur de la hauteur de la hauteur de la hauteur de la hauteur de la hauteur de la hauteur de la hauteur de la hauteur de la hauteur de la hauteur de la hauteur de la hauteur de la hauteur de la hauteur de la hauteur de la hauteur de la hauteur de la hauteur de la hauteur de la hauteur de la hauteur de la hauteur de la hauteur de la hauteur de la hauteur de la hauteur de la hauteur de la hauteur de la hauteur de la hauteur de la hauteur de la hauteur de la hauteur de la hauteur de la hauteur de la hauteur de la hauteur de la hauteur de la hauteur de la hauteur de la hauteur de la hauteur de la hauteur de la hauteur de la hauteur de la hauteur de la hauteur de la hauteur de la hauteur**克隆（Clone）**Il est clair que la reconstruction a besoin de plus de détails.
- Quand la grandeur est élevée,**分裂（Split）**Pour deux plus petits hauts, parce qu'un grand hauts est trop plat, incapable de s'adapter à cette région.
- **剪枝（Prune）**L'insécurité est inférieure à la valeur de la valeur, elles ne contribuent pas.

Chaque jour$N$La structure du mouvement, du mouvement, du mouvement, du mouvement, du mouvement, du mouvement, du mouvement, du mouvement, du mouvement, du mouvement, du mouvement, du mouvement, du mouvement, du mouvement, du mouvement, du mouvement, du mouvement, du mouvement, du mouvement, du mouvement, du mouvement, du mouvement, du mouvement, du mouvement, du mouvement, du mouvement, du mouvement, du mouvement, du mouvement, du mouvement, du mouvement, du mouvement, du mouvement, du mouvement, du mouvement, du mouvement, du mouvement, du mouvement, du mouvement, du mouvement, du mouvement, du mouvement, du mouvement, du mouvement, du mouvement, du mouvement, du mouvement, du mouvement, du mouvement, du mouvement, du mouvement, du mouvement, du mouvement, du mouvement, du mouvement, du mouvement, du mouvement, du mouvement, du mouvement, du mouvement, du mouvement, du mouvement, du mouvement, du mouvement, du mouvement, du mouvement, du mouvement, du mouvement, du mouvement, du mouvement, du mouvement.

### Une partie de la phrase comprenne les harmoniques sphériques dans un paragraphe)

视角相关颜色是单位球面上的函数 `c(direction)` La fonction est la base de la surface de la boule                                                                                                                                                                                                                                                         `L`- Je suis là !`(L+1)^2`个基函数──新视角颜色的求值,就是可学习 SH系数与在观察方向处求值的基之间做点积──0 阶等于一个系数,即常量颜色──3 阶等于16 系数,足以表达朗明暗、镜面高光和轻微反射──SD Gaussian Splatting 论文默认使用 3 阶──

### 2026 年生产技术(La pile de production de 2026)

```
1. 采集            智能手机 / DJI 无人机 / 手持扫描仪
2. SfM / 多视图立体视觉（MVS）  COLMAP 或 GLOMAP 求相机位姿与稀疏点
3. 训练 3DGS       nerfstudio / gsplat / inria 官方 / PostShot（RTX 4090 上约 10-30 分钟）
4. 编辑            SuperSplat / SplatForge（清理漂浮伪影、分割）
5. 导出            .ply -> glTF KHR_gaussian_splatting 或 .usd（OpenUSD 26.03）
6. 查看            Cesium / Unreal / Babylon.js / Three.js / Vision Pro
```

### 4D et variantes génératives)

- **四维高斯泼溅（4D Gaussian Splatting）**: 高斯随时间变化,用于体积视频,例如 2026年Superman和 A$AP Rocky的直升机──
- **生成式泼溅（Generative splats）**Le modèle généré par le texte, comme le marbre des laboratoires mondiaux, peut générer l'ensemble du scénario.
- **三维高斯无迹变换（3D Gaussian Unscented Transform）**NVIDIA NuRec utilise pour conduire autotesté comme un véritable changement.

```figure
cv3-gaussian-splat
```

## 动手构建(Cachez-le)

### La première étape est la Gaussie 2D.

Il est possible de construire un appareil à deux dimensions, de projeter une situation à trois dimensions, puis de le rendre possible.

```python
import torch
import torch.nn as nn
import torch.nn.functional as F


def eval_2d_gaussian(means, covs, points):
    """
    means:  (G, 2)      centres
    covs:   (G, 2, 2)   covariance matrices
    points: (H, W, 2)   pixel coordinates
    returns: (G, H, W)  density at every pixel for every Gaussian
    """
    G = means.size(0)
    H, W, _ = points.shape
    flat = points.view(-1, 2)
    inv = torch.linalg.inv(covs)
    diff = flat[None, :, :] - means[:, None, :]
    d = torch.einsum("gpi,gij,gpj->gp", diff, inv, diff)
    density = torch.exp(-0.5 * d)
    return density.view(G, H, W)
```

`einsum`Pour chaque hauteur, la taille est de type calcul secondaire.`diff^T Sigma^-1 diff`Il y a une autre.

### La première étape est la deuxième étape.

De l'avant à l'arrière, l'exécution de l'alpha synthèse.

```python
def rasterise_2d(means, covs, colours, opacities, depths, image_size):
    """
    means:     (G, 2)
    covs:      (G, 2, 2)
    colours:   (G, 3)
    opacities: (G,)     in [0, 1]
    depths:    (G,)     per-Gaussian scalar used for ordering
    image_size: (H, W)
    returns:   (H, W, 3) rendered image
    """
    H, W = image_size
    yy, xx = torch.meshgrid(
        torch.arange(H, dtype=torch.float32, device=means.device),
        torch.arange(W, dtype=torch.float32, device=means.device),
        indexing="ij",
    )
    points = torch.stack([xx, yy], dim=-1)

    densities = eval_2d_gaussian(means, covs, points)
    alphas = opacities[:, None, None] * densities
    alphas = alphas.clamp(0.0, 0.99)

    order = torch.argsort(depths)
    alphas = alphas[order]
    colours_sorted = colours[order]

    T = torch.ones(H, W, device=means.device)
    out = torch.zeros(H, W, 3, device=means.device)
    for i in range(means.size(0)):
        a = alphas[i]
        out += (T * a)[..., None] * colours_sorted[i][None, None, :]
        T = T * (1.0 - a)
    return out
```

速度不快, concrétisation utilisant CUDA 内核 basé sur des fragments de瓦, mais les mathématiques sont complètement correctes, et complètement possibles.

### 第 3 步:可训练二维场景(Étapes 3: Une scène splat 2D entraîneable)

```python
class Splats2D(nn.Module):
    def __init__(self, num_splats=128, image_size=64, seed=0):
        super().__init__()
        g = torch.Generator().manual_seed(seed)
        H, W = image_size, image_size
        self.means = nn.Parameter(torch.rand(num_splats, 2, generator=g) * torch.tensor([W, H]))
        self.log_scale = nn.Parameter(torch.ones(num_splats, 2) * math.log(2.0))
        self.rot = nn.Parameter(torch.zeros(num_splats))  # single angle in 2D
        self.colour_logits = nn.Parameter(torch.randn(num_splats, 3, generator=g) * 0.5)
        self.opacity_logit = nn.Parameter(torch.zeros(num_splats))
        self.depth = nn.Parameter(torch.rand(num_splats, generator=g))

    def covs(self):
        s = torch.exp(self.log_scale)
        c, si = torch.cos(self.rot), torch.sin(self.rot)
        R = torch.stack([
            torch.stack([c, -si], dim=-1),
            torch.stack([si, c], dim=-1),
        ], dim=-2)
        S = torch.diag_embed(s ** 2)
        return R @ S @ R.transpose(-1, -2)

    def forward(self, image_size):
        covs = self.covs()
        colours = torch.sigmoid(self.colour_logits)
        opacities = torch.sigmoid(self.opacity_logit)
        return rasterise_2d(self.means, covs, colours, opacities, self.depth, image_size)
```

`log_scale`- Je suis là.`opacity_logit`- Je suis là.`colour_logits`C'est le mode standard de réalisation de tous les 3DGS.

### 第 4 步:用二维高斯拟合目标图像(Étap 4: Adaptez les Gaussiens 2D à une image cible)

```python
import math
import numpy as np

def make_target(size=64):
    yy, xx = np.meshgrid(np.arange(size), np.arange(size), indexing="ij")
    img = np.zeros((size, size, 3), dtype=np.float32)
    # Red circle
    mask = (xx - 20) ** 2 + (yy - 20) ** 2 < 10 ** 2
    img[mask] = [1.0, 0.2, 0.2]
    # Blue square
    mask = (np.abs(xx - 45) < 8) & (np.abs(yy - 40) < 8)
    img[mask] = [0.2, 0.3, 1.0]
    return torch.from_numpy(img)


target = make_target(64)
model = Splats2D(num_splats=64, image_size=64)
opt = torch.optim.Adam(model.parameters(), lr=0.05)

for step in range(200):
    pred = model((64, 64))
    loss = F.mse_loss(pred, target)
    opt.zero_grad(); loss.backward(); opt.step()
    if step % 40 == 0:
        print(f"step {step:3d}  mse {loss.item():.4f}")
```

Après 200 étapes, 64 étoiles se répartissent en deux formes.

### 第 5 步: de 2 à 3 dimensions

3° L'expansion conserve le même cycle, en augmentant le contenu suivant:

1. Chaque rotation de chaque gouss est représentée par quatre nombres, et non par un seul angle.
2. 协方差为 `R S S^T R^T`, parmi lesquels `R`Il est construit par quatre`S = diag(exp(log_scale))`Il y a une autre.
3.  projet `(mu, Sigma) -> (mu', Sigma')`Utilisation de la machine`mu`处透视投影的雅可比矩阵 (Jacobie)
4. La couleur change pour le ballon, en direction de l'observation.
5. 按真相机空间 z profondité de rangement, plutôt que d'utiliser des échantillons à apprendre.

Chaque production est réalisée, y compris:`gsplat`- Je suis là.`inria/gaussian-splatting`- Je suis là.`nerfstudio`Tout le monde utilise des CUDA en GPU pour terminer ce processus.

### 第 6 步:球求值(Étapes 6: Évaluation des harmoniques sphériques)

À partir de 3 étapes, chaque passage de SH 基 a 16 points, la valeur demandée est la suivante:

```python
def eval_sh_degree_3(sh_coeffs, dirs):
    """
    sh_coeffs: (..., 16, 3)   last dim is RGB channels
    dirs:      (..., 3)       unit vectors
    returns:   (..., 3)
    """
    C0 = 0.282094791773878
    C1 = 0.488602511902920
    C2 = [1.092548430592079, 1.092548430592079,
          0.315391565252520, 1.092548430592079,
          0.546274215296039]
    x, y, z = dirs[..., 0], dirs[..., 1], dirs[..., 2]
    x2, y2, z2 = x * x, y * y, z * z
    xy, yz, xz = x * y, y * z, x * z

    result = C0 * sh_coeffs[..., 0, :]
    result = result - C1 * y[..., None] * sh_coeffs[..., 1, :]
    result = result + C1 * z[..., None] * sh_coeffs[..., 2, :]
    result = result - C1 * x[..., None] * sh_coeffs[..., 3, :]

    result = result + C2[0] * xy[..., None] * sh_coeffs[..., 4, :]
    result = result + C2[1] * yz[..., None] * sh_coeffs[..., 5, :]
    result = result + C2[2] * (2.0 * z2 - x2 - y2)[..., None] * sh_coeffs[..., 6, :]
    result = result + C2[3] * xz[..., None] * sh_coeffs[..., 7, :]
    result = result + C2[4] * (x2 - y2)[..., None] * sh_coeffs[..., 8, :]

    # degree 3 terms omitted here for brevity; full 16-coefficient version in the code file
    return result
```

              `sh_coeffs`La valeur de stockage de la couleur de chaque direction est obtenue en trois dimensions par rapport à la valeur de l'observation actuelle.

## 实际使用(Use It)

实际 3DGS 工作使用 `gsplat`(Meta) ou `nerfstudio`- Le numéro de la liste:

```bash
pip install nerfstudio gsplat
ns-download-data example
ns-train splatfacto --data path/to/data
```

`splatfacto`C'est un appareil de formation 3DGS du studio de nerfs.

Les principales options de transport à prévoir pour l'année 2026:

- `.ply`Il est possible de le faire.
- `.splat`:PlayCanvas / SuperSplat 量化格式。
- glTF `KHR_gaussian_splatting`Le programme de révision de la loi de l'Union européenne sur les droits de l'homme est en cours de réalisation.
- Ouvrez USD `UsdVolParticleField3DGaussianSplat`:USD 原生, utilisé pour NVIDIA Omniverse avec Vision Pro 流水线。

 pour les quatre dimensions ou les scènes de mouvement,`4DGS`Avec `Deformable-3DGS` Le même mécanisme s'est étendu à travers la moyenne et l'intransparence qui changent au fil du temps

## 交付成果(Envoyez-le)

Le programme de formation

- `outputs/prompt-3dgs-capture-planner.md`: pour des activités de collecte de scènes déterminées, y compris le nombre de photos, les itinéraires et les suggestions de lumière
- `outputs/skill-3dgs-export-router.md`Selon le sous-titre, choisir le format adapté`.ply`- Je suis là .`.splat`/ glTF / USD) de compétences.

## 练习(Les exercices)

1. **（简单）**Pour un autre système d'entraînement à deux dimensions,`num_splats`设为 `[16, 64, 256]`,分别绘制均方差 (MSE) avec le nombre de variations de la courbe, trouver des points de réduction des bénéfices
2. **（中等）**扩展二维光器, passant par deux phases de波使每个高斯的RGB 颜色依赖标量观察角度──在一对目标图像上训练,验证模型可重建两者──
3. **（困难）**克隆 `nerfstudio`, avec 20 photos de scènes à collecter`splatfacto`Par exemple, les livres, les plantes, les vêtements, les vêtements, les vêtements, les vêtements, les vêtements, les vêtements, les vêtements, les vêtements, les vêtements, les vêtements, les vêtements, les vêtements, les vêtements, les vêtements, les vêtements, les vêtements, les vêtements, les vêtements, les vêtements, les vêtements, les vêtements, les vêtements, les vêtements, les vêtements, les vêtements, les vêtements, les vêtements, les vêtements, les vêtements, les vêtements, les vêtements, etc.`KHR_gaussian_splatting`, dans trois.js `GaussianSplats3D`、SuperSplat ou Babylon.js V9 查看器打开── │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 三维高斯泼溅（3DGS） | “高斯泼溅图元” | 用数百万三维高斯显式表示场景，每个高斯携带位置、旋转、尺度、不透明度和球谐颜色 |
| 协方差（Covariance） | “高斯形状” | `Sigma = R S S^T R^T`，表示高斯朝向与各向异性尺度 |
| Alpha 合成（Alpha compositing） | “从后到前混合” | 与 NeRF 体渲染方程相同，此处作用于显式稀疏集合 |
| 致密化（Densification） | “克隆与分裂” | 在重建欠拟合处自适应增加高斯 |
| 剪枝（Pruning） | “删除低不透明度图元” | 移除训练中不透明度趋近零的高斯 |
| 球谐函数（Spherical harmonics） | “视角相关颜色” | 球面上的傅里叶基，将颜色存为观察方向的函数 |
| Splatfacto | “nerfstudio 的 3DGS” | 2026 年最简单的 3DGS 训练路径 |
| `KHR_gaussian_splatting` | “glTF 标准” | Khronos 2026 年扩展，让 3DGS 可跨查看器与引擎移植 |

## 延伸阅读(Profondir la lecture)

- [用于实时辐射场渲染的三维高斯泼溅（Kerbl 等，SIGGRAPH 2023）](https://repo-sam.inria.fr/fungraph/3d-gaussian-splatting/): original论文
- [gsplat（Meta/nerfstudio）](https://github.com/nerfstudio-project/gsplat): production classe CUDA lumière 器
- [nerfstudio Splatfacto](https://docs.nerf.studio/nerfology/methods/splat.html): Résumé du programme de formation
- [Khronos KHR_gaussian_splatting 扩展](https://github.com/KhronosGroup/glTF/blob/main/extensions/2.0/Khronos/KHR_gaussian_splatting/README.md):2026 année de transfert
- [OpenUSD 26.03 发布说明](https://openusd.org/release/)- Le numéro de la liste:`UsdVolParticleField3DGaussianSplat` mode
- [THE FUTURE 3D：2026 年高斯泼溅现状](https://www.thefuture3d.com/blog-0/2026/4/4/state-of-gaussian-splatting-2026): Industrie générale
