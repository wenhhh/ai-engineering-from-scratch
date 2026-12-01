# 图像生成:扩散模型(Génération d'images  Modèles de diffusion)

> 扩散模型学习去噪音──训练它从带噪图片中删除少量噪音,再反向重复一千次,就得到图像生成器──

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 07 课（U-Net），阶段 1 第 06 课（概率），阶段 3 第 06 课（优化器）
**Time:** ~75 分钟

## Objectifs d'apprentissage)

- 推导前向加噪过程 `x_0 -> x_1 -> ... -> x_T`, expliquer l'expression`q(x_t | x_0)`Pourquoi ?
-  réaliser l'objectif de formation du DDPM 风格, revenir à chaque étape du bruit inclus, et réaliser le retour progressif du bruit pur à l'image du moniteur
- Construire un U-Net avec des conditions de temps, assez petit pour entraîner sur le CPU, pour prédire le bruit de chaque pas de temps
- Expliquer les différences et les situations d'utilisation entre le MDDP et le MDDP, le chapitre 23

## 问题(Le problème)

GAN une fois génération: entrée de bruit, sortie d'image, seulement une fois avant de se propager. Il est rapide, mais difficile à entraîner.

En plus de l'entraînement de la stabilité, la structure générationnelle de diffusion rend également possible la génération d'images modernes: conditions de texte, réparation d'images, édition, ultra-résolution et style contrôlable.

Le modèle de probabilité de propagation du bruit est le modèle de probabilité de propagation du bruit.

## 概念(Le concept)

### Il s'agit d'un processus de développement.

取图像 `x_0`, ajouter moins de bruit élevé obtenir `x_1`Je vais en faire un autre .`x_2` Continuer$T$步, jusqu'à `x_T`Il est presque impossible de distinguer le bruit pur et fort.

```math
q(x_t \mid x_{t-1}) = \mathcal{N}\left(x_t; \sqrt{1 - \beta_t} \, x_{t-1}, \; \beta_t I\right)
```

`beta_t`Il s'agit d'un ensemble de petites différences de régulation, généralement en$T=1000$步内 线性 步内 线性 步内 步内 线性 步内 步内 步内 步内 步内 步内 步内 步内 步内 步内 步内 步内 步内 步内 步内 步内 步内 步内 步内 步内 步内 步内 步内 步内 步内 步内 步内 步内 步内 步内 步内 步内 步内 步内 步内 步内 步内 步内 步内 步内 步内 步内 步内 步内 步内 步内 步内 步内 步内 步内 步内 步内 步内 步内 步内 步内 步内 步内 步内 步内 步内 步内 步内 步内 步内 步内 步内 步内 步内 步内 步内 步内 步内 步内 步内 步内 步内 步内 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 步 

### Le saut en forme fermée)

La chaîne de Markov est progressivement augmentée, mais elle peut être combinée en mathématiques.`x_0`采样 `x_t`Il y a une autre.

```math
\begin{aligned}
&\text{Define } \alpha_t = 1 - \beta_t \\
&\text{Define } \bar{\alpha}_t = \prod_{s=1}^{t} \alpha_s \\[6pt]
&\text{Then: } q(x_t \mid x_0) = \mathcal{N}\left(x_t; \sqrt{\bar{\alpha}_t} \, x_0, \; (1 - \bar{\alpha}_t) I\right) \\[6pt]
&\text{Equivalently: } x_t = \sqrt{\bar{\alpha}_t} \, x_0 + \sqrt{1 - \bar{\alpha}_t} \, \epsilon \quad \text{where } \epsilon \sim \mathcal{N}(0, I)
\end{aligned}
```

Cette méthode est la raison de l'utilisation réelle.`t`, directement de`x_0`采样 `x_t`Une étape à l'entraînement, sans avoir à imiter toute la chaîne de l'équipe.

### Réaction de l'autre partie du processus

Le processus de formation est le processus de formation.`p(x_{t-1} | x_t)`◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊  ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊  ◊  ◊ ◊    ◊ ◊    ◊ ◊    ◊      ◊ ◊          ◊            ◊            ◊ ◊                                                                                                              `x_{t-1}`, et pré测第 $t$步加入的噪音 `epsilon`, à travers une formule mathématique par elle-même`x_{t-1}`Il y a une autre.

```mermaid
flowchart LR
    X0["x_0<br/>（干净图像）"] --> Q1["q(x_t|x_0)<br/>加噪"]
    Q1 --> XT["x_t<br/>（带噪）"]
    XT --> MODEL["model(x_t, t)"]
    MODEL --> EPS["预测的 epsilon"]
    EPS --> LOSS["与真实 epsilon<br/>计算 MSE"]

    XT -.->|采样| STEP["p(x_{t-1}|x_t)"]
    STEP -.-> XT1["x_{t-1}"]
    XT1 -.->|重复 1000 次| X0S["x_0（采样结果）"]

    style X0 fill:#dcfce7,stroke:#16a34a
    style MODEL fill:#fef3c7,stroke:#d97706
    style LOSS fill:#fecaca,stroke:#dc2626
    style X0S fill:#dbeafe,stroke:#2563eb
```

### 训练损失 (la perte de formation)

Chaque étape d'entraînement:

1. 采样真实图像  réellement`x_0`Il y a une autre.
2. De $[1, T]$均采样时间步 `t`Il y a une autre.
3. - Je suis un peu bruyante .`epsilon ~ N(0, I)`Il y a une autre.
4. 计算 `x_t = sqrt(alpha_bar_t) * x_0 + sqrt(1 - alpha_bar_t) * epsilon`Il y a une autre.
5. Utiliser le réseau prédiction `epsilon_theta(x_t, t)`Il y a une autre.
6. La plus petite`|| epsilon - epsilon_theta(x_t, t) ||^2`Il y a une autre.

                                                                                                                                                                                                                                                              

### DDPM 采样器 (Le prélèvement de l'échantillon, DDPM)

Il est né à la fin de l'année.`x_T ~ N(0, I)`Sortie, progressivement vers le haut.

```
for t = T, T-1, ..., 1:
    eps = model(x_t, t)
    x_{t-1} = (1 / sqrt(alpha_t)) * (x_t - (beta_t / sqrt(1 - alpha_bar_t)) * eps) + sqrt(beta_t) * z
    where z ~ N(0, I) if t > 1, else 0
return x_0
```

La clé est que, dans la plupart des cas, la répartition inversée n'a pas de forme fermée connue, mais il existe des facteurs complexes pour ce processus de direction spécifique.

### Pourquoi 1000 pas ?

La régulation du bruit avant le passage à l'eau permet à chaque étape de faire suffisamment de bruit, de rendre le pas vers l'avant proche de la hauteur.$T=1000$La répartition des données est un paramètre par défaut.

### DDIM: adoption d'échantillons 20 fois plus rapide)

訓練相同,采样改变──去噪散散隐式模型(Deniasing Diffusion Implicit Model,DDIM;Song等,2020) définit la détermination du processus inversé, sans avoir à se remettre à sauter le temps.

### 时间条件(conditionnement du temps)

网络 `epsilon_theta(x_t, t)`需要知道正在为什么时间步去噪音――Modern Expansion Modèle 通过正弦时间嵌入 `t`, pensées et transformateur  position de code identique, l'ajouter à U-Net dans chaque niveau de caractéristiques diagrammes

```
t_embedding = sinusoidal(t)
feature_map += MLP(t_embedding)
```

 sans conditions de temps, le réseau doit être basé sur l'image elle-même, même si possible, mais l'efficacité de l'échantillonnage est beaucoup plus faible.

```figure
cv-diffusion-image
```

## 动手实现(Cachez-le)

### 第 1 步: noise调度(Étapes 1: Calendrier du bruit)

```python
import torch

def linear_beta_schedule(T=1000, beta_start=1e-4, beta_end=2e-2):
    return torch.linspace(beta_start, beta_end, T)


def precompute_schedule(betas):
    alphas = 1.0 - betas
    alphas_cumprod = torch.cumprod(alphas, dim=0)
    return {
        "betas": betas,
        "alphas": alphas,
        "alphas_cumprod": alphas_cumprod,
        "sqrt_alphas_cumprod": torch.sqrt(alphas_cumprod),
        "sqrt_one_minus_alphas_cumprod": torch.sqrt(1.0 - alphas_cumprod),
        "sqrt_recip_alphas": torch.sqrt(1.0 / alphas),
    }

schedule = precompute_schedule(linear_beta_schedule(T=1000))
```

预计算一次, entraînement et échantillonnage

### 第 2 步:前向扩散(Étapes 2: Diffusion à l'avant, échantillon)

```python
def q_sample(x0, t, noise, schedule):
    sqrt_a = schedule["sqrt_alphas_cumprod"][t].view(-1, 1, 1, 1)
    sqrt_one_minus_a = schedule["sqrt_one_minus_alphas_cumprod"][t].view(-1, 1, 1, 1)
    return sqrt_a * x0 + sqrt_one_minus_a * noise
```

Une émission de fin d'année.`t`Il s'agit d'un ensemble de temps, avec des images de chaque groupe.

### 第 3 步:带时间条件的微型 U-Net(Étapes 3: Un petit U-Net avec condition de temps)

```python
import torch.nn as nn
import torch.nn.functional as F
import math

def timestep_embedding(t, dim=64):
    half = dim // 2
    freqs = torch.exp(-math.log(10000) * torch.arange(half, device=t.device) / half)
    args = t[:, None].float() * freqs[None]
    emb = torch.cat([args.sin(), args.cos()], dim=-1)
    return emb


class TinyUNet(nn.Module):
    def __init__(self, img_channels=3, base=32, t_dim=64):
        super().__init__()
        self.t_mlp = nn.Sequential(
            nn.Linear(t_dim, base * 4),
            nn.SiLU(),
            nn.Linear(base * 4, base * 4),
        )
        self.t_dim = t_dim
        self.enc1 = nn.Conv2d(img_channels, base, 3, padding=1)
        self.enc2 = nn.Conv2d(base, base * 2, 4, stride=2, padding=1)
        self.mid = nn.Conv2d(base * 2, base * 2, 3, padding=1)
        self.dec1 = nn.ConvTranspose2d(base * 2, base, 4, stride=2, padding=1)
        self.dec2 = nn.Conv2d(base * 2, img_channels, 3, padding=1)
        self.time_proj = nn.Linear(base * 4, base * 2)

    def forward(self, x, t):
        t_emb = timestep_embedding(t, self.t_dim)
        t_emb = self.t_mlp(t_emb)
        t_proj = self.time_proj(t_emb)[:, :, None, None]

        h1 = F.silu(self.enc1(x))
        h2 = F.silu(self.enc2(h1)) + t_proj
        h3 = F.silu(self.mid(h2))
        d1 = F.silu(self.dec1(h3))
        d2 = torch.cat([d1, h1], dim=1)
        return self.dec2(d2)
```

双层 U-Net, dans une situation de temps imprégnée                                                                                                                                                                                                                                                        

### 第4 étape: cycle de formation

```python
def train_step(model, x0, schedule, optimizer, device, T=1000):
    model.train()
    x0 = x0.to(device)
    bs = x0.size(0)
    t = torch.randint(0, T, (bs,), device=device)
    noise = torch.randn_like(x0)
    x_t = q_sample(x0, t, noise, schedule)
    pred = model(x_t, t)
    loss = F.mse_loss(pred, noise)
    optimizer.zero_grad()
    loss.backward()
    optimizer.step()
    return loss.item()
```

C'est le cycle complet de l'entraînement: pas de GAN, pas de perte spéciale, seulement une fois MSE.

### 第 5 étape:DDPM 采样器(Étape 5: Pratiquateur,DDPM)

```python
@torch.no_grad()
def sample(model, schedule, shape, T=1000, device="cpu"):
    model.eval()
    x = torch.randn(shape, device=device)
    betas = schedule["betas"].to(device)
    sqrt_one_minus_a = schedule["sqrt_one_minus_alphas_cumprod"].to(device)
    sqrt_recip_alphas = schedule["sqrt_recip_alphas"].to(device)

    for t in reversed(range(T)):
        t_batch = torch.full((shape[0],), t, dtype=torch.long, device=device)
        eps = model(x, t_batch)
        coef = betas[t] / sqrt_one_minus_a[t]
        mean = sqrt_recip_alphas[t] * (x - coef * eps)
        if t > 0:
            x = mean + torch.sqrt(betas[t]) * torch.randn_like(x)
        else:
            x = mean
    return x
```

1000 fois avant de se propager produisent un lot de échantillons.

### 第 6 步:DDIM 采样器,确定性且约快 20 倍(Étapes 6: échantillonneur DDIM, déterministique, ~20x plus rapide)

```python
@torch.no_grad()
def sample_ddim(model, schedule, shape, steps=50, T=1000, device="cpu", eta=0.0):
    model.eval()
    x = torch.randn(shape, device=device)
    alphas_cumprod = schedule["alphas_cumprod"].to(device)

    ts = torch.linspace(T - 1, -1, steps + 1).round().long()
    for i in range(steps):
        t = ts[i]
        t_prev = ts[i + 1]
        t_batch = torch.full((shape[0],), t, dtype=torch.long, device=device)
        eps = model(x, t_batch)
        a_t = alphas_cumprod[t]
        a_prev = alphas_cumprod[t_prev] if t_prev >= 0 else torch.tensor(1.0, device=device)
        x0_pred = (x - torch.sqrt(1 - a_t) * eps) / torch.sqrt(a_t)
        sigma = eta * torch.sqrt((1 - a_prev) / (1 - a_t) * (1 - a_t / a_prev))
        dir_xt = torch.sqrt(1 - a_prev - sigma ** 2) * eps
        noise = sigma * torch.randn_like(x) if eta > 0 else 0
        x = torch.sqrt(a_prev) * x0_pred + dir_xt + noise
    return x
```

La régularisation`t_prev = -1`处结束, donc dernière étape à utiliser `a_prev = 1.0`, retourner le nettoyage du bruit non-résiduel`x0_pred`Il y a une autre.`eta=0`完全确定, the same noise input always produce the same output──当调度访问每时间步`steps=T`)`eta=1`Restituer le DDPM。

## 实际应用(Utilisez-le)

Produit et travail`diffusers`- Le numéro de la liste:

```python
from diffusers import DDPMScheduler, UNet2DModel

unet = UNet2DModel(sample_size=32, in_channels=3, out_channels=3, layers_per_block=2)
scheduler = DDPMScheduler(num_train_timesteps=1000)
```

Le livre fournit des régulateurs actuels (DDPM、DDIM、DPM-Solver、Euler、Heun) 、 pouvant être configurés U-Net、文生图和图生图流水线, ainsi que des petits outils de régulation pour l'adaptation à basse fréquence, LoRA, etc.).

Dans le cadre de l'étude, Katherine Crowson `k-diffusion` fournir les plus fidèles références et les meilleurs échantillons de variations.

## 交付成果(Envoyez-le)

Le programme de formation

- `outputs/prompt-diffusion-sampler-picker.md`Selon les objectifs de qualité, le budget et les conditions de sélection DDPM / DDIM / DPM-Solver / Euler
- `outputs/skill-noise-schedule-designer.md`: déterminer la T et le degré de destruction de l'objectif, la génération de la lignée, des cordes ou des sigmoïdes, ainsi que les compétences en matière de diagnostic du bruit de la confiance au fil du temps.

## 练习(Les exercices)

1. **（简单）**Le processus de visualisation:`t in [0, 100, 250, 500, 750, 1000]`时的 `x_t`, la vérification `x_1000`Ça ressemble à un bruit de hauteur.
2. **（中等）**En train de former un réseau miniature à 20 cycles, en 16 cycles, en 50 étapes:
3. **（困难）**实现余弦噪音调度(Nichol 与 Dhariwal, 2021):`alpha_bar_t = cos^2((t/T + s) / (1 + s) * pi / 2)`◊ Utiliser le même modèle de formation de la ligne et des cordes, prouver que les cordes restantes ont un meilleur modèle ◊

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 前向过程（Forward process） | “逐步加噪” | 在 $T$ 步内将图像破坏成高斯噪声的固定马尔可夫链 |
| 反向过程（Reverse process） | “逐步去噪” | 从噪声逐步回到图像的学习分布 |
| 噪声预测（Epsilon prediction） | “预测噪声” | 训练目标：`epsilon_theta(x_t, t)` 预测第 $t$ 步加入的噪声 |
| Beta 调度（Beta schedule） | “噪声量” | $T$ 个小方差组成的序列，定义每步加入多少噪声 |
| $\bar{\alpha}_t$ | “累计保留因子” | 到时间 $t$ 为止 $(1 - \beta_s)$ 的乘积，$t$ 越大，剩余信号越少 |
| DDPM 采样器（DDPM sampler） | “祖先采样、随机” | 从条件高斯分布采样每个 $x_{t-1}$，共 1000 步 |
| DDIM 采样器（DDIM sampler） | “确定、快速” | 将采样改写为确定性常微分方程（ODE），20–100 步即可获得相近质量 |
| 时间条件（Time conditioning） | “告诉模型哪个 t” | 将 $t$ 的正弦嵌入注入 U-Net，让它知道噪声水平 |

## 延伸阅读(Profondir la lecture)

- [去噪扩散概率模型（Ho 等，2020）](https://arxiv.org/abs/2006.11239): faire la diffusion disponible et sur le FID sur le GAN
- [改进 DDPM（Nichol 与 Dhariwal，2021）](https://arxiv.org/abs/2102.09672): Yûssin调度 et v 参数化
- [DDIM（Song、Meng、Ermon，2020）](https://arxiv.org/abs/2010.02502): faire en sorte que la réflexion devienne possible
- [阐明扩散模型的设计空间（Karras 等，2022）](https://arxiv.org/abs/2206.00364):统一审视各种扩散设计选择, est la meilleure référence actuelle
