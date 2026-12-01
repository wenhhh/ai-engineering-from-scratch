# 3D 生成(3D génération)

> La 3D est le modèle de données en deux dimensions le plus puissant. La percée de 2023 est la 3D High── Les progrès de la production de 2024 à 2026 sont surmontés de multiples perspectives de diffusion et de reconstruction en 3D, à partir d'un seul mot ou d'une photo générant des objets et des scènes.

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 4（视觉），阶段 8 · 07（潜空间扩散）
**Time:** ~45 分钟

## 问题(Le problème)

3D content créer difficulté:

- **表示（Representation）。**Le réseau de voxel est un réseau de radiation de la lumière.
- **数据稀缺。**ImageNet a 14M d'images. Le plus grand nombre de données 3D est d'Objaverse-XL 2023.
- **内存。**5123 corps de réseau avec 128M corps de réseau; scène disponible NeRF chaque rayonnement nécessite 1M de prélèvement.
- **监督（Supervision）。**Les images en 2 dimensions ont des images en 3D, généralement seulement une petite quantité de 2 dimensions, il faut les améliorer à 3 dimensions.

2026 année de la technique 把两个问题分开:先用扩散模型生成*二维多视角图像*,再向这些图像拟合 *3D表示*, habituellement en utilisant高斯(Gaussian Splatting) 

## 概念(Le concept)

![3D 生成：多视角扩散与 3D 重建](../assets/3d-generation.svg)

### Préparation: 3D Gaussian Splatting (Kerbl et coll., 2023))

Pour les scènes de jeu, les scènes sont représentées en 3D avec des points de composition de 1M. Chacun a 59 paramètres: position (x3) ✓ différence de coupe (x6) ou quatre chiffres (x4) + élargissement (x3) ✓ opacité (x1) ✓ couleur (x) ✓ 3 ✓ 48,0 ✓ 3) ✓

染 = 投影 + alpha 合成──速度快(4090 上 1080p 约 100 fps),可微──用梯度下降(Gradient Descent) Adapté à la photo réelle, GPU de consommation de 5 à 30 minutes

Deux nouveaux projets pour 2023-2024:
- **生成式高斯泼溅（Generative Gaussian Splats）。**LGM、LRM、InstantMesh et autres modèles directement à partir d'une ou plusieurs images prédiction de hauteur.
- **4D 高斯泼溅（4D Gaussian Splatting）。**Pour rejoindre les mouvements progressifs, indiquer le scénario de l'évolution.

### 多视角扩散 (diffusion multi-vue)

微调预训图像扩散模型, de textbook提示词或单图生成同一物体多个一致视角──代表有零123(Liu等,2023)、MVDream(Shi等,2023)、SV3D(Stabilité,2024)、CAT3D(Google,2024)── généralement sortie de 4 à 16 个视角 autour de l'objet, à nouveau par le biais de高斯 ou NeRF 升级到三维──

### 文本到 3D 流水线(Pipes de texte à 3D)

| 模型 | 输入 | 输出 | 时间 |
|-------|-------|--------|------|
| DreamFusion（2022） | 文本 | 通过分数蒸馏采样（Score Distillation Sampling，SDS）得到 NeRF | 每资产约 1 小时 |
| Magic3D | 文本 | 网格与纹理 | ~40 分钟 |
| Shap-E（OpenAI，2023） | 文本 | 隐式 3D | ~1 分钟 |
| SJC / ProlificDreamer | 文本 | NeRF／网格 | ~30 分钟 |
| LRM（Meta，2023） | 图像 | 三平面（Triplane） | ~5 s |
| InstantMesh（2024） | 图像 | 网格 | ~10 s |
| SV3D（Stability，2024） | 图像 | 新视角 | ~2 分钟 |
| CAT3D（Google，2024） | 1 至 64 张图像 | 3D NeRF | ~1 分钟 |
| TripoSR（2024） | 图像 | 网格 | ~1 s |
| Meshy 4（2025） | 文本与图像 | 基于物理渲染（Physically-Based Rendering，PBR）网格 | ~30 s |
| Rodin Gen-1.5（2025） | 文本与图像 | PBR 网格 | ~60 s |
| Tencent Hunyuan3D 2.0（2025） | 图像 | 网格 | ~30 s |

2025 à 2026 Direction: Direct text-to-net格 modèle, avec les matériaux PBR adaptés aux moteurs de jeu.

### NeRF 背景(NeRF (pour le contexte))

Il est également connu pour sa grande puissance de radioactivité.`(x, y, z, view direction)`, en sortant`(color, density)` La qualité de la synthèse de nouveaux aspects est supérieure à celle de la méthode de mise en réseau, mais la synthèse est lente de 100 à 1000 fois.

```figure
v4-3d-multiview
```

## 动手实现(Cachez-le)

`code/main.py`实现玩具二维高斯拟合:将合成目标图像(平滑渐变) est défini comme étant la position optimale du jouet en deux dimensions, la couleur et la différence de couleur sont utilisées pour l'optimisation de l'objectif.

### 第 1 步:二维高斯(Étapes 1: 2D splat gaussienne)

```python
def gaussian_at(x, y, gaussian):
    px, py = gaussian["pos"]
    sigma = gaussian["sigma"]
    d2 = (x - px) ** 2 + (y - py) ** 2
    return math.exp(-d2 / (2 * sigma * sigma))
```

### 第 2 步:对求和染(Étapes 2: rendu par la somme des splats)

```python
def render(image_size, gaussians):
    img = [[0.0] * image_size for _ in range(image_size)]
    for g in gaussians:
        for y in range(image_size):
            for x in range(image_size):
                img[y][x] += g["color"] * gaussian_at(x, y, g)
    return img
```

Réel 3D Highs  selon la profondeur de la séquence Highs, re selon l'ordre de la séquence de la synthèse alpha ⋅ 2 dimensions jouets seulement et ⋅

### 第 3 步:梯度下降拟合(Étape 3: ajustement par descente de gradient)

```python
for step in range(steps):
    pred = render(size, gaussians)
    loss = mse(pred, target)
    gradients = compute_grads(pred, target, gaussians)
    update(gaussians, gradients, lr)
```

## - Je suis en train de vous dire.

- **视角不一致。**独立生成四视角,若物体结构相互冲突,3D 拟合就模糊──修复:多视角扩散共享注意的多视角扩散──
- **背面幻觉（Back-side Hallucination）。**Un seul dessin en 3D doit être réalisé sans être vu, la qualité est grande.
- **高斯泼溅数量爆炸。**无束训练增长到10M 并过拟合── 原始 3D-GS 论文中的增密与剪枝启动式必不可──
- **拓扑问题（Topology Issues）。**Les données de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de l'équipe de la équipe de l'équipe de l'équipe de l'équipe de la équipe de l'équipe de l'équipe de la équipe de l'équipe de l'équipe de la équipe de l'équipe de la équipe de l'équipe de la équipe de la équipe de l'équipe de la équipe de l'équipe de la équipe de l'équipe de l'équipe de la équipe de la équipe de l'équipe de la équipe de l'équipe de la première de la première.
- **训练数据许可证。**Objaverse's licence mix mix, restrictions d'utilisation commerciale selon le modèle

## 实际应用(Utilisez-le)

| 任务 | 2026 年选择 |
|------|-----------|
| 从照片重建场景 | 高斯泼溅（3DGS、Gsplat、Scaniverse） |
| 游戏用文本到 3D 物体 | Meshy 4 或 Rodin Gen-1.5（PBR 输出） |
| 图像到 3D | Hunyuan3D 2.0、TripoSR、InstantMesh |
| 少图新视角合成 | CAT3D、SV3D |
| 动态场景重建 | 4D Gaussian Splatting |
| 虚拟形象／着装人体 | Gaussian Avatar、HUGS |
| 研究／最先进方案 | 上周刚发布的方法 |

Dans le jeu ou dans le commerce électronique, la production 3D: Meshy 4 ou Rodin Gen-1.5 peut être directement intégrée à Unity / Unreal's PBR 网格──

## 交付成果(Envoyez-le)

保存 `outputs/skill-3d-pipeline.md` compétences de réception 3D 简报(输入:文本/单图/少图;输出:网格//NeRF;用途:染/游戏/虚拟现实(VR)),输出:流水线(多视角扩散加拟合,或直接网格模型)

## 练习(Les exercices)

1. **简单。**Je suis en train de faire une course de 4/16/64.`code/main.py`, rapport d'erreur moyenne finale par rapport à l'objectif (MSE)
2. **中等。**扩展为彩色高斯(RGB), confirmer la reconstruction correspondant au modèle de couleur de l'objectif.
3. **困难。**Utilisation de l'appareil photo ou de l'appareil photo à partir de 50 张照片采集重建真实物体,报告拟合时间及留出视角上的最终结构相似性(Structural Similarity,SSIM) ⋅

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 3D 高斯泼溅（3D Gaussian Splatting） | “3DGS” | 场景表示为 3D 高斯云，采用可微 alpha 合成渲染。 |
| NeRF | “神经辐射场” | 在三维点输出颜色与密度的 MLP，以射线积分渲染。 |
| 三平面（Triplane） | “三个二维平面” | 将三维分解为三个轴对齐二维特征网格，比体积表示便宜。 |
| SDS | “分数蒸馏采样” | 用二维扩散分数作为伪梯度训练 3D 模型。 |
| 多视角扩散（Multi-view Diffusion） | “一次多个视角” | 输出一批一致相机视角的扩散模型。 |
| PBR | “基于物理的渲染” | 含反照率、粗糙度、金属度、法线通道的材质。 |
| 增密（Densification） | “增加泼溅” | 3DGS 训练启发式：在高梯度区域拆分／克隆泼溅。 |

## 生产说明:3D 尚无共同基础(Note de production: 3D n'a pas encore de substrat partagé)

Il s'agit d'une série de films réalisés en direct par des artistes de cinéma, de cinéma et de cinéma.

- **NeRF／三平面。**推理是射线步进 (Ray Marching)加每采样点一次 MLP 前向传播──5122 染需要数百万次 MLP 前向传播──大批量处理射线采样;SDPA/xformers 可应用──
- **多视角扩散加 LRM 重建。**两阶段流水线──阶段 1(多视角 DiT) est un serveur de diffusion identique à la section 07 课程;阶段 2(LRM Transformer) est un serveur de diffusion similaire à celui de la section 07 课程;
- **SDS／DreamFusion。**                                                                                                                                                                                                                                                              

Pour la plupart des produits de 2026, le vrai schéma est de fonctionner à la demande à plusieurs angles, de se reconstruire en 3DGS, de fournir 3DGS 实时查看── ainsi le chargement sera clairement divisé en GPU 推理服务器(快) et离线优化器(慢)──

## 延伸阅读(Profondir la lecture)

- [Mildenhall 等（2020）：NeRF：将场景表示为神经辐射场（NeRF: Representing Scenes as Neural Radiance Fields）](https://arxiv.org/abs/2003.08934)Il y a une autre.
- [Kerbl 等（2023）：用于实时辐射场渲染的 3D 高斯泼溅（3D Gaussian Splatting for Real-Time Radiance Field Rendering）](https://arxiv.org/abs/2308.04079)3DGS
- [Poole 等（2022）：DreamFusion：使用二维扩散实现文本到 3D（DreamFusion: Text-to-3D using 2D Diffusion）](https://arxiv.org/abs/2209.14988)Le SDS.
- [Liu 等（2023）：Zero-1-to-3：零样本单图到 3D 物体（Zero-1-to-3: Zero-shot One Image to 3D Object）](https://arxiv.org/abs/2303.11328)Zéro 123...
- [Shi 等（2023）：MVDream](https://arxiv.org/abs/2308.16512):多视角扩散──
- [Hong 等（2023）：LRM：用于单图到 3D 的大型重建模型（LRM: Large Reconstruction Model for Single Image to 3D）](https://arxiv.org/abs/2311.04400)Le projet de loi
- [Gao 等（2024）：CAT3D：用多视角扩散模型在 3D 中创造一切（CAT3D: Create Anything in 3D with Multi-View Diffusion Models）](https://arxiv.org/abs/2405.10314)Je suis désolé.
- [Stability AI（2024）：Stable Video 3D（SV3D）](https://stability.ai/research/sv3d-novel-multi-view-synthesis-and-3d-generation-from-a-single-image-using-latent-video-diffusion)Je suis en train de vous dire:
