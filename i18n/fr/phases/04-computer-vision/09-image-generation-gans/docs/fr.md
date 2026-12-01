# 图像生成:生成对抗网络(Génération d'images  GANs)

> GAN est le réseau de deux neurones de la société selon des règles fixes. Un dessin, un jugement, deux progrès communs, jusqu'à ce que l'image puisse tromper le juge.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 03 课（卷积神经网络），阶段 3 第 06 课（优化器），阶段 3 第 07 课（正则化）
**Time:** ~75 分钟

## Objectifs d'apprentissage)

- Expliquer pourquoi l'équilibre entre générateur et jugeur$p_{\text{model}} = p_{\text{data}}$
- Utilisation de pyTorch  réaliser DCGAN, générer une structure régulière de 32x32 images synthétiques
- Utilisation de trois techniques standard pour stabiliser le GAN  entraînement: non-régularisation et perte de temps, répartition et double mesure de temps
- 阅读训练曲线,区分正常收、模式崩、振荡和判斷器 完全获胜

## 问题(Le problème)

Le réseau de classeurs va cartographier l'image comme un étiquetteur, générant ainsi le contraire: le modèle ressemble à une nouvelle image de la même distribution.

Les fonctions de perte standard, par exemple MSE 和交叉, ne peuvent pas mesurer si ce modèle provient de la réelle distribution── minimiser chaque erreur de image est obtenu par une image moyenne, plutôt que par un modèle réel── rupture dans la perte d'apprentissage: entraîner un deuxième réseau à faire la distinction entre la réalité et la réalité, en utilisant son jugement pour stimuler le générateur──

Le styleGAN est devenu capable de générer des photos difficiles à distinguer entre 1024x1024 personnes. Il est devenu plus tard un modèle de diffusion leader en matière de qualité et de contrôle, mais permet de diffuser diverses techniques disponibles, telles que la sélection de l'unité, la perte de potentiel d'espace et de caractéristiques, les premières étant comprises dans le GAN.

## 概念(Le concept)

### Les deux réseaux)

```mermaid
flowchart LR
    Z["z ~ N(0, I)<br/>噪声"] --> G["生成器<br/>转置卷积"]
    G --> FAKE["生成图像"]
    REAL["真实图像"] --> D["判别器<br/>卷积分类器"]
    FAKE --> D
    D --> OUT["P(real)"]

    style G fill:#dbeafe,stroke:#2563eb
    style D fill:#fef3c7,stroke:#d97706
    style OUT fill:#dcfce7,stroke:#16a34a
```

**生成器（Generator）**G 接收噪声向量 `z`Il n'a pas fait de photos.**判别器（Discriminator）**D recevoir des images, faire une seule échelle, indiquer des images pour une vraie probabilité.

### Le jeu

G espero D 判断错, D espero自己正确──

```math
\min_G \max_D \; \mathbb{E}_x[\log D(x)] + \mathbb{E}_z[\log(1 - D(G(z)))]
```

De droite à gauche:D Maximisation à l'image réelle`log D(real)`) et faux images`log (1 - D(fake))`• la précision des jugements.`D(G(z))`C'est très bien.

Bon compagnon, prouve que ce problème est un équilibre général.`p_G = p_data`,D dans toutes les positions de sortie 0,5, générer une distribution avec la réelle distribution de Jensen-Shannon 散度为零.

### Non-saturation et perte de gain

La forme ci-dessus est instable sur la valeur numérique.`D(G(z))`Ils sont presque zéro, donc.`log(1 - D(G(z)))`Pour G, la gradience disparaîtra.

```math
\begin{aligned}
L_D &= -\mathbb{E}_x[\log D(x)] - \mathbb{E}_z[\log(1 - D(G(z)))] \\
L_G &= -\mathbb{E}_z[\log D(G(z))] \qquad \text{(non-saturating)}
\end{aligned}
```

Je suis là.`D(G(z))`接近零时,G's losses are very large, gradience still exists information。

### Règles d'architecture DCGAN

Radford、Metz、Chintala(2015) va être retenu en cinq articles pour établir les règles de l'entraînement GAN:

1. Les deux réseaux sont utilisés avec des volumes de volumes de volumes de volumes de volumes de volumes.
2. Les appareils de production et de jugement utilisent tous les types de classification, à l'exclusion des niveaux G et D.
3. En plus de la profondeur de l'architecture, le tout est déplacé.
4. G à l'extérieur de la sortie de la couche de réutilisation;
5. D 所有层使用 LeakyReLU(negative_slope=0.2)。

现代 GAN basé sur le volume, comme StyleGAN、BigGAN、GigaGAN, est toujours basé sur ces règles pour démarrer, remplaçant les composants individuellement.

### 失败模式及其特征(Les modes d'échec et leurs signatures)

```mermaid
flowchart LR
    M1["模式崩溃<br/>G 只产生<br/>少数几种输出"] --> S1["D 损失低，<br/>G 损失振荡，<br/>样本多样性下降"]
    M2["梯度消失<br/>D 完全获胜"] --> S2["D 准确率约 100%，<br/>G 损失巨大且不变"]
    M3["振荡<br/>G 与 D 不断<br/>交替获胜"] --> S3["两个损失都剧烈波动，<br/>没有下降趋势"]

    style M1 fill:#fecaca,stroke:#dc2626
    style M2 fill:#fecaca,stroke:#dc2626
    style M3 fill:#fecaca,stroke:#dc2626
```

- **模式崩溃（Mode collapse）**:G 找到一张能骗过D的图像,后只生成它──修复:加入小批次判别、谱归结或标签条件──
- **判别器获胜（Discriminator wins）**Le taux d'apprentissage est réduit à un niveau de moyenne.
- **振荡（Oscillation）**Deux routines de réseau gagnent, mais ne sont pas toujours en équilibre.

### 评估(Évaluation)

GAN 没有真实目标, comment savoir si elle est efficace ?

- **样本检查（Sample inspection）**Chaque tour est terminé en regardant directement 64 échantillons, c'est un must faire.
- **弗雷歇 Inception 距离（Fréchet Inception Distance，FID）**: réelle et génération de l'ensemble de modèles Inception-v3
- **Inception 分数（Inception Score）**:                                                                                                                                                                                                                                                               
- **生成模型精确率/召回率（Precision/Recall for generative models）**: séparer la mesure de la qualité et de la couverture, voir seulement FID 信息更多──

Dans les expériences de données de petite taille, le test est suffisant.

```figure
cv-gan-image
```

## 动手实现(Cachez-le)

### 第 1 步: générateur

Générateur de vidéo de la série de télécommunications de la série de télécommunications de la série de télécommunications de la série de télécommunications de la série de télécommunications de la série de télécommunications de la série de télécommunications de la série de télécommunications de la série de télécommunications de la série de télécommunications de la série de télécommunications de la série de télécommunications de la série de télécommunications de la série de télécommunications de la série de télécommunications de la série de télécommunications de la série de télécommunications de la série de télécommunications de la série de télécommunications de télécommunications de la série de télécommunications de télécommunications de la série de télécommunications de télécommunications de la série de télécommunications de télécommunications de la série de télécommunications de télécommunications de la série de télécommunications de télécommunications de la série de télécommunications de télécommunications de télécommunications de la télécommunications de la télécommunications de la télécommunications de la télécommunications de la télécommunication de la télécommunication de la télécommunication de la télécommunication de la télécommunication de la télécommunication de la télécommunication de la télécommunication de la télécommunication de la télécommunication de la télécommunication de la télécommunication de la télécommunication de la télécommunication de la télécommunication de la télécommunication de la télécommunication de la télécommunication de la télécommunication de la télécom.

```python
import torch
import torch.nn as nn

class Generator(nn.Module):
    def __init__(self, z_dim=64, img_channels=3, feat=64):
        super().__init__()
        self.net = nn.Sequential(
            nn.ConvTranspose2d(z_dim, feat * 4, kernel_size=4, stride=1, padding=0, bias=False),
            nn.BatchNorm2d(feat * 4),
            nn.ReLU(inplace=True),
            nn.ConvTranspose2d(feat * 4, feat * 2, kernel_size=4, stride=2, padding=1, bias=False),
            nn.BatchNorm2d(feat * 2),
            nn.ReLU(inplace=True),
            nn.ConvTranspose2d(feat * 2, feat, kernel_size=4, stride=2, padding=1, bias=False),
            nn.BatchNorm2d(feat),
            nn.ReLU(inplace=True),
            nn.ConvTranspose2d(feat, img_channels, kernel_size=4, stride=2, padding=1, bias=False),
            nn.Tanh(),
        )

    def forward(self, z):
        return self.net(z.view(z.size(0), -1, 1, 1))
```

Quatre rouleaux de transformation, chacun à son usage.`kernel_size=4, stride=2, padding=1`, faire la taille de l'espace de la taille de l'espace de la taille de l'espace de l'espace de l'espace de l'espace de l'espace de l'espace de l'espace de l'espace de l'espace de l'espace de l'espace de l'espace de l'espace de l'espace de l'espace de l'espace de l'espace de l'espace de l'espace de l'espace de l'espace de l'espace de l'espace de l'espace de l'espace de l'espace de l'espace de l'espace de l'espace de l'espace de l'espace de l'espace de l'espace de l'espace de l'espace de l'espace de l'espace de l'espace de l'espace de l'espace de l'espace de l'espace de l'espace de l'espace de l'espace de l'espace de l'espace de l'espace de l'espace de l'espace de l'espace de l'espace de l'espace de l'espace

### 第 2 步:判别器(Étapes 2: Discriminateur)

L'image du produit: LeakyReLU 带步幅卷积,最后输出标量逻辑值──

```python
class Discriminator(nn.Module):
    def __init__(self, img_channels=3, feat=64):
        super().__init__()
        self.net = nn.Sequential(
            nn.Conv2d(img_channels, feat, kernel_size=4, stride=2, padding=1),
            nn.LeakyReLU(0.2, inplace=True),
            nn.Conv2d(feat, feat * 2, kernel_size=4, stride=2, padding=1, bias=False),
            nn.BatchNorm2d(feat * 2),
            nn.LeakyReLU(0.2, inplace=True),
            nn.Conv2d(feat * 2, feat * 4, kernel_size=4, stride=2, padding=1, bias=False),
            nn.BatchNorm2d(feat * 4),
            nn.LeakyReLU(0.2, inplace=True),
            nn.Conv2d(feat * 4, 1, kernel_size=4, stride=1, padding=0),
        )

    def forward(self, x):
        return self.net(x).view(-1)
```

Le dernier tome`4x4`Caractéristiques`1x1`◊ Pour chaque image, une quantité de signal est produite, appliquée uniquement lors de la perte de signal.

### 第3 步: entraînement 步骤(Étapes 3:

Chaque lot de changements: d'abord D, une fois, une fois de plus G, une fois...

```python
import torch.nn.functional as F

def train_step(G, D, real, z, opt_g, opt_d, device):
    real = real.to(device)
    bs = real.size(0)

    # D step
    opt_d.zero_grad()
    d_real = D(real)
    d_fake = D(G(z).detach())
    loss_d = (F.binary_cross_entropy_with_logits(d_real, torch.ones_like(d_real))
              + F.binary_cross_entropy_with_logits(d_fake, torch.zeros_like(d_fake)))
    loss_d.backward()
    opt_d.step()

    # G step
    opt_g.zero_grad()
    d_fake = D(G(z))
    loss_g = F.binary_cross_entropy_with_logits(d_fake, torch.ones_like(d_fake))
    loss_g.backward()
    opt_g.step()

    return loss_d.item(), loss_g.item()
```

D 步骤中的 `G(z).detach()`Pour ce qui est de la rédaction, il faut savoir que la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction.

### 第 4 步: cycle d'entraînement complet sur la synthèse des formes

```python
from torch.utils.data import DataLoader, TensorDataset
import numpy as np

def synthetic_images(num=2000, size=32, seed=0):
    rng = np.random.default_rng(seed)
    imgs = np.zeros((num, 3, size, size), dtype=np.float32) - 1.0
    for i in range(num):
        r = rng.uniform(6, 12)
        cx, cy = rng.uniform(r, size - r, size=2)
        yy, xx = np.meshgrid(np.arange(size), np.arange(size), indexing="ij")
        mask = (xx - cx) ** 2 + (yy - cy) ** 2 < r ** 2
        color = rng.uniform(-0.5, 1.0, size=3)
        for c in range(3):
            imgs[i, c][mask] = color[c]
    return torch.from_numpy(imgs)

device = "cuda" if torch.cuda.is_available() else "cpu"
data = synthetic_images()
loader = DataLoader(TensorDataset(data), batch_size=64, shuffle=True)

G = Generator(z_dim=64, img_channels=3, feat=32).to(device)
D = Discriminator(img_channels=3, feat=32).to(device)
opt_g = torch.optim.Adam(G.parameters(), lr=2e-4, betas=(0.5, 0.999))
opt_d = torch.optim.Adam(D.parameters(), lr=2e-4, betas=(0.5, 0.999))

for epoch in range(10):
    for (batch,) in loader:
        z = torch.randn(batch.size(0), 64, device=device)
        ld, lg = train_step(G, D, batch, z, opt_g, opt_d, device)
    print(f"epoch {epoch}  D {ld:.3f}  G {lg:.3f}")
```

`Adam(lr=2e-4, betas=(0.5, 0.999))`Il est possible de modifier le système de gestion des données et de le mettre en place.

### 第5 步:采样(Étapes 5: Prise d'échantillons)

```python
@torch.no_grad()
def sample(G, n=16, z_dim=64, device="cpu"):
    G.eval()
    z = torch.randn(n, z_dim, device=device)
    imgs = G(z)
    imgs = (imgs + 1) / 2
    return imgs.clamp(0, 1)
```

采样前始终切换到评估模式―― est important pour le DCGAN, car il est maintenant utilisé la statistique de la gestion des lots, et non la statistique des lots actuels―

### 第 6 步:谱归一化(Étapes 6: normalisation spectrale)

La plupart des gens ont gagné trop complètement.

```python
from torch.nn.utils import spectral_norm

def build_sn_discriminator(img_channels=3, feat=64):
    return nn.Sequential(
        spectral_norm(nn.Conv2d(img_channels, feat, 4, 2, 1)),
        nn.LeakyReLU(0.2, inplace=True),
        spectral_norm(nn.Conv2d(feat, feat * 2, 4, 2, 1)),
        nn.LeakyReLU(0.2, inplace=True),
        spectral_norm(nn.Conv2d(feat * 2, feat * 4, 4, 2, 1)),
        nn.LeakyReLU(0.2, inplace=True),
        spectral_norm(nn.Conv2d(feat * 4, 1, 4, 1, 0)),
    )
```

- Je veux le faire .`build_sn_discriminator()` remplacement `Discriminator`La réorganisation des données est la plus facile à appliquer.

## 实际应用(Utilisez-le)

的生成任务应使用预训权重,或改用扩散模型──:

- `torch_fidelity`Pour le générateur calcul FID / IS, pas besoin d'écrire soi-même code d'évaluation.
- `pytorch-gan-zoo`(ancienne version)`StudioGAN`提供经过测试的DCGAN、WGAN-GP、SN-GAN、StyleGAN 和 BigGAN 实现──

En 2026, GAN est toujours la meilleure option pour la production d'images en temps réel.

## 交付成果(Envoyez-le)

Le programme de formation

- `outputs/prompt-gan-training-triage.md`: lire le modèle de formation: décrit, choisit le mode de l'effondrement, donne des conseils et suggestions pour modifier le modèle.
- `outputs/skill-dcgan-scaffold.md`Selon:`z_dim`Objectif`image_size`et `num_channels` édition de DCGAN  projet de structure, contenant des compétences de cycle de formation et de sauvegarde d'échantillons 

## 练习(Les exercices)

1. **（简单）**Dans le cadre de l'entraînement sur le CDGAN, chaque tour est conservé à la fin de 16 échantillons de réseau.
2. **（中等）**Le plus rapide des trois sortes de graines est celui qui a le plus de différence.
3. **（困难）**实现条件 DCGAN:将类别标签同时输入 G 和 D,在 G 中将独热标签与噪音拼接,在 D 中拼接类别嵌入通道――

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 生成器（Generator，G） | “绘图网络” | 将噪声映射为图像，训练目标是骗过判别器 |
| 判别器（Discriminator，D） | “评判者” | 二分类器，训练目标是区分真实与生成图像 |
| 极小极大（Minimax） | “博弈” | 对对抗损失关于 G 取最小、关于 D 取最大，均衡为 $p_G = p_{\text{data}}$ |
| 非饱和损失（Non-saturating loss） | “数值合理的版本” | G 损失为 $-\log(D(G(z)))$，而非 $\log(1 - D(G(z)))$，避免训练早期梯度消失 |
| 模式崩溃（Mode collapse） | “生成器只造一种东西” | G 仅产生数据分布的一小部分，使用谱归一化、小批次判别或更大批次修复 |
| 双时间尺度更新规则（TTUR） | “两种学习率” | D 学得比 G 快，通常为 2–4 倍，从而稳定训练 |
| 谱归一化（Spectral norm） | “1-Lipschitz 层” | 为每层 Lipschitz 常数设上界的权重归一化，防止 D 变得任意陡峭 |
| 弗雷歇 Inception 距离（FID） | “Fréchet Inception 距离” | 真实与生成样本集的 Inception-v3 特征分布距离，是标准评估指标 |

## 延伸阅读(Profondir la lecture)

- [生成对抗网络（Goodfellow 等，2014）](https://arxiv.org/abs/1406.2661): ouverture de l'article dans ce domaine
- [DCGAN（Radford、Metz、Chintala，2015）](https://arxiv.org/abs/1511.06434): faire GAN peut entraîner des règles de l'architecture
- [GAN 谱归一化（Miyato 等，2018）](https://arxiv.org/abs/1802.05957): les techniques d'entraînement de stabilité de l'unité les plus utiles
- [StyleGAN3（Karras 等，2021）](https://arxiv.org/abs/2106.12423): le meilleur niveau de GAN, lire comme les différentes techniques de la dernière décennie
