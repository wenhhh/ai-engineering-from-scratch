# Autodécoder et Variation Autodécoder, VAE)

> Normalement, le codeur auto-coder se précipite et se reconstruit. Il se souvient, mais ne génère pas.$z = \mu + \sigma \cdot \epsilon$Cette technique de paramétrisation de lourd, vous permettra de disposer de tous les modèles d'image qui correspondent à l'expansion de l'espace potentiel utilisé en 2026 avec des VAE à l'entrée.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 3 · 02（反向传播），阶段 3 · 07（卷积神经网络），阶段 8 · 01（分类）
**Time:** ~75 分钟

## 问题(Le problème)

Pour compléter le code de 784 像素, le MNIST est comprimé en 16 numéros, puis reconstruit.

Vous voulez vraiment: a) le code spatial est une distribution acceptable, par exemple, vers une distribution de hauteur.$\mathcal{N}(0, I)$• b) Décodez tout type de code qui peut générer des chiffres raisonnables; c) Le codeur et le codeur ont encore une bonne capacité de compression: trois objectifs, un ensemble d'archives, une perte.

Kingma a proposé en 2013 VAE à travers la façon suivante pour le résoudre:$q(z \mid x) = \mathcal{N}(\mu(x), \sigma(x)^2)$, avec KL 散度(KullbackLeibler Divergence,KL) punition sera distribuée à l'avance $\mathcal{N}(0, I)$, à nouveau$q(z \mid x)$采样 $z$后解码──推理时丢弃编码器,采样 $z \sim \mathcal{N}(0, I)$Il n'y a pas de code à écrire.

En 2026 l'AE  très peu de livraison indépendante, car la qualité des images pure est déjà étendue au-delà, mais elle est toujours le premier éditeur de choix de tous les modèles de diffusion spatiale possibles (SD 1/2/XL/3、Flux、AudioCraft) ⋅ Apprendre à comprendre l'AE, dès que vous avez appris à comprendre chaque image que vous utilisez.

## 概念(Le concept)

![自编码器与 VAE：重参数化技巧](../assets/vae.svg)

**自编码器（Autoencoder）。** $z = \text{encoder}(x)$- Je suis désolé .$\hat{x} = \text{decoder}(z)$, perte = $\lVert x - \hat{x} \rVert^2$◊编码空间没有结构──

**VAE 编码器。**输出 deux émetteurs:$\mu(x)$Avec $\log \sigma^2(x)$ Ils définissent $q(z \mid x) = \mathcal{N}(\mu, \mathop{\mathrm{diag}}(\sigma^2))$Il y a une autre.

**重参数化技巧（Reparameterization Trick）。**De $q(z \mid x)$样样不可微──将样本改写为 $z = \mu + \sigma \cdot \epsilon$, parmi lesquels $\epsilon \sim \mathcal{N}(0, I)$Je suis là.$z$Oui $(\mu, \sigma)$La fonction de détermination, plus le bruit non paramétrique, peut être traversée.`μ`et $\sigma$Il y a une autre.

**损失。**证据下界(Evidence Lower Bound, ELBO) contient deux éléments:

```math
\begin{aligned}
\text{loss} &= \text{reconstruction} + \beta \cdot \mathrm{KL}[q(z \mid x) \,\Vert\, \mathcal{N}(0, I)] \\
&= \lVert x - \hat{x} \rVert^2 + \beta \cdot \sum_i \frac{\sigma_i^2 + \mu_i^2 - \log \sigma_i^2 - 1}{2}
\end{aligned}
```

Réglage des projets$\hat{x}$           $x$Je vous en prie.$q(z \mid x)$推向先验──两者相互制约──$\beta$- Je suis là.$<1$) le modèle est plus clair, mais le code n'est pas si élevé;$\beta$Il est très bien.$>1$Il est également possible de modifier le code de l'espace en fonction de la taille de l'image.

**采样（Sampling）。**推理时抽取 $z \sim \mathcal{N}(0, I)$Il suffit d'une seule fois de diffuser, sans avoir besoin de la même façon de se répandre.

```figure
vae-latent-grid
```

## 动手实现(Cachez-le)

`code/main.py`Il n'est pas nécessaire de faire un numpy ou une torche pour réaliser un VAE de type micro. L'entrée est tirée de 8 dimensions de la distribution mixte.

### 第 1 步:编码器前向传播(Étapes 1: encodeur vers l'avant)

```python
def encode(x, enc):
    h = tanh(add(matmul(enc["W1"], x), enc["b1"]))
    mu = add(matmul(enc["W_mu"], h), enc["b_mu"])
    log_sigma2 = add(matmul(enc["W_sig"], h), enc["b_sig"])
    return mu, log_sigma2
```

Utilisation $\log \sigma^2$Il n'y a pas de$\sigma$, pour que la sortie du réseau soit sans restriction:$\sigma \approx 0$Il y a une autre raison.

### 第 2 步:重参数化与解码(Étapes 2: réparamétrifier et décoder)

```python
def reparameterize(mu, log_sigma2, rng):
    eps = [rng.gauss(0, 1) for _ in mu]
    sigma = [math.exp(0.5 * lv) for lv in log_sigma2]
    return [m + s * e for m, s, e in zip(mu, sigma, eps)]

def decode(z, dec):
    h = tanh(add(matmul(dec["W1"], z), dec["b1"]))
    return add(matmul(dec["W_out"], h), dec["b_out"])
```

### 第 3 步:证据下界(Étapes 3: le ELBO)

```python
def elbo(x, x_hat, mu, log_sigma2, beta=1.0):
    recon = sum((a - b) ** 2 for a, b in zip(x, x_hat))
    kl = 0.5 * sum(math.exp(lv) + m * m - lv - 1 for m, lv in zip(mu, log_sigma2))
    return recon + beta * kl, recon, kl
```

Les deux distributions sont des distributions élevées, de sorte que KL a une résolution fermée précise.

### 第 4 步: générer

```python
def sample(dec, z_dim, rng):
    z = [rng.gauss(0, 1) for _ in range(z_dim)]
    return decode(z, dec)
```

C'est le modèle de génération.

## - Je suis en train de vous dire.

- **后验崩溃（Posterior Collapse）。**L' activité de la KL est trop forte .$q(z \mid x) \to \mathcal{N}(0, I)$, à cause de$z$Je ne le porte plus.$x$Il est en train de se faire remarquer.$\beta=0$渐渐升至 1) 、自由比特(Free Bits), ou à la dimension non active sauter au dessus KL。
- **样本模糊。**Le haut décodeur ressemble à MSE reconstruit, il est le meilleur résultat de base de L2 en dessous de la valeur moyenne, tandis qu'un ensemble de chiffres raisonnables est le plus faible résultat de la valeur moyenne.
- **β 过早过大。**见后验崩──从 $\beta \approx 0.01$開始逐步增加──
- **潜变量维度太小。**MNIST 可用 16 维,ImageNet 2562 可用 256 维,ImageNet 10242 可用 2048 维──VAE de diffusion stable va être réduite à 512×512×3 en 64×64×4 (((

## 实际应用(Utilisez-le)

Les technologies de l'AEV pour l'année 2026:

| 场景 | 选择 |
|-----------|------|
| 扩散的图像潜变量编码器 | Stable Diffusion VAE（`sd-vae-ft-ema`）或 Flux VAE |
| 音频潜变量编码器 | Encodec（Meta）、SoundStream 或 DAC（Descript） |
| 视频潜变量 | Sora 的时空图块、Latte VAE、WAN VAE |
| 解耦表示学习（Disentangled Representation Learning） | β-VAE、FactorVAE、TCVAE |
| 离散潜变量（供 Transformer 建模） | VQ-VAE、残差向量量化（Residual Vector Quantization，RVQ；ResidualVQ） |
| 用于生成的连续潜变量 | 普通 VAE，然后在该潜空间中用条件流／扩散模型 |

Le modèle de diffusion de l'espace est placé entre le codeur et le décodeur dans le modèle de diffusion de l'espace.

## 交付成果(Envoyez-le)

保存 `outputs/skill-vae-trainer.md`Il y a une autre.

技能输入: données集概况、目标潜变量维度、下游用途(重建、采样或潜空间扩散输入) 输出:架构选择(普通/β/VQ/RVQ)  调度、潜变量维度、解码器似然(高斯或分类), ainsi que le plan d'évaluation(重建 MSE、逐维 KL, ainsi que la distance de frechage$q(z \mid x)$Avec $\mathcal{N}(0, I))$)。

## 练习(Les exercices)

1. **简单。**Il va`code/main.py`Le centre$\beta$改为 `0.01`- Je suis là.`0.1`- Je suis là.`1.0`- Je suis là.`5.0` enregistrer la reconstruction finale de MSE et KL.$\beta$C'est le meilleur ?
2. **中等。**Le codeur est utilisé pour calculer les données de la base de données de la base de données.
3. **困难。**Il va`code/main.py`扩展成微型 VQ-VAE:用 K=32 条目的码本近邻寻找替换连续 $z$◊ Comparé à la reconstruction de l'ESM, le rapport a utilisé plusieurs codes de contrôle.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 自编码器（Autoencoder） | 编码与解码网络 | $x \to z \to \hat{x}$，学习 MSE。不是生成式模型。 |
| 变分自编码器（VAE） | 带采样器的自编码器 | 编码器输出分布，KL 惩罚塑造编码空间。 |
| 证据下界（ELBO） | 证据下界 | $\log p(x) \ge \text{recon} - \mathrm{KL}[q(z \mid x) \Vert p(z)]$；当 $q = p(z \mid x)$ 时下界紧致。 |
| 重参数化（Reparameterization） | $z = \mu + \sigma \cdot \epsilon$ | 将随机节点改写为确定性函数加纯噪声，使反向传播可穿过采样。 |
| 先验（Prior） | $p(z)$ | 潜变量的目标分布，通常为 $\mathcal{N}(0, I)$。 |
| 后验崩溃（Posterior Collapse） | “KL 项占了上风” | 编码器忽略 $x$，输出先验；解码器只能凭空构造。 |
| β-VAE | 可调 KL 权重 | $\text{loss} = \text{recon} + \beta \cdot \mathrm{KL}$。$\beta$ 越大，越解耦，但越模糊。 |
| VQ-VAE | 离散潜变量 | 用最近的码本向量替换连续 $z$，从而支持 Transformer 建模。 |

## 生产说明:VAE 是扩散服务器最繁忙的路径(Note de production: le VAE est le chemin le plus chaud dans un serveur de diffusion)

Dans la lignée de flux de l'eau stable, chaque requête est régulièrement utilisée à deux reprises:`128×128×16`潜变量上采样回 `1024×1024×3` Il y a deux effets réels:

- **切片或分块解码。** `diffusers` fournisseur `pipe.vae.enable_slicing()`Avec `pipe.vae.enable_tiling()`分块以少量接伪影换取 $O(\text{tile}^2)$Il n'y a pas de$O(H \cdot W)$Le traitement de 10242 GPU et de résolution supérieure est indispensable.
- **解码器用 bf16，最后缩放的数值计算用 fp32。**SD 1.x VAE 以 fp32 发布,在 10242 及以上转变成 fp16 会*stillness产生 NaN*。SDXL 提供`madebyollin/sdxl-vae-fp16-fix`,务必优先选fp16-fix 版本或使用bf16──

## 延伸阅读(Profondir la lecture)

- [Kingma 与 Welling（2013）：自编码变分贝叶斯（Auto-Encoding Variational Bayes）](https://arxiv.org/abs/1312.6114):VAE 论文。
- [Higgins 等（2017）：β-VAE：在受约束变分框架中学习基础视觉概念（β-VAE: Learning Basic Visual Concepts with a Constrained Variational Framework）](https://openreview.net/forum?id=Sy2fzU9gl):解 β-VAE。
- [van den Oord 等（2017）：神经离散表示学习（Neural Discrete Representation Learning）](https://arxiv.org/abs/1711.00937):VQ-VAE。
- [Vahdat 与 Kautz（2021）：NVAE：深层分层变分自编码器（NVAE: A Deep Hierarchical Variational Autoencoder）](https://arxiv.org/abs/2007.03898): les images les plus avancées de VAE。
- [Rombach 等（2022）：使用潜空间扩散模型合成高分辨率图像（High-Resolution Image Synthesis with Latent Diffusion Models）](https://arxiv.org/abs/2112.10752): Diffusion stable; en VAE pour le codeur
- [Défossez 等（2022）：高保真神经音频压缩（High Fidelity Neural Audio Compression）](https://arxiv.org/abs/2210.13438):Encodec,音频 VAE 标准。
