# 扩散模型: de la réalisation de la DDPM à partir de zéro

> Ho、Jain、Abbeel(2020) a donné à l'ensemble du domaine un programme difficile à abandonner: avec des milliers de petits pas pour augmenter le bruit de la dégradation des données, entraîner un bruit prévisionnel du réseau nerveux, refaire un processus de reversation en cours de réflexion.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 3 · 02（反向传播），阶段 8 · 02（VAE）
**Time:** ~75 分钟

## 问题(Le problème)

Vous avez besoin$p_{\text{data}}(x)$Le modèle de formation de l'équipe de formation de formation de l'équipe de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation de formation$\log p(x)$C'est pourquoi il est possible de trouver des échantillons de la classe de production la plus avancée.

Sohl-Dickstein et autres) a donné une réponse théorique: définir progressivement la chaîne de Markov)$q(x_t \mid x_{t-1})$, reentraînement à l' inverse$p_\theta(x_{t-1} \mid x_t)$Pour le savoir, nous avons commencé à faire des recherches sur les méthodes de calcul de la méthode de calcul de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échelle de l'échantillon de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'éch

## 概念(Le concept)

![DDPM：正向加噪，反向去噪](../assets/ddpm.svg)

**正向过程（Forward Process）$q$。**- Je suis là .$T$个小步添加高斯噪音. Son expression fermée, c'est la raison de sa manipulation mathématique, est encore très répandue dans les étapes cumulatives:

```math
q(x_t \mid x_0) = \mathcal{N}\left( \sqrt{\bar{\alpha}_t} \cdot x_0, (1 - \bar{\alpha}_t) \cdot I \right)
```

Parmi eux,$\beta_t$La régularité$\bar\alpha_t = \prod_{s=1}^{t} (1 - \beta_s)$Je vous en prie.$\beta_t$Dans le$T=1000$步中 de 1e-4 线性 à 0,02,$x_T$On dirait.$\mathcal{N}(0, I)$Il y a une autre.

**反向过程（Reverse Process）$p_\theta$。**Apprendre à prévoir le bruit$\epsilon_\theta(x_t, t)$Je suis sûr.$x_t$, selon le bruit:

```math
x_{t-1} = \frac{1}{\sqrt{\alpha_t}} \cdot \left( x_t - \frac{\beta_t}{\sqrt{1 - \bar{\alpha}_t}} \cdot \epsilon_\theta(x_t, t) \right) + \sigma_t \cdot z
```

Parmi eux $\sigma_t$Pour$\sqrt{\beta_t}$Ou apprendre à faire différence.$q(x_{t-1} \mid x_t, x_0)$- Je suis désolé .$x_{t-1}$, revoir $x_0$∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙                                                                                                                                                                                                                                                                                                                                                                                          

**训练损失。**

```math
L_{\text{simple}} = \mathbb{E}_{x_0, t, \epsilon} \left[ \left\lVert \epsilon - \epsilon_\theta\left( \sqrt{\bar{\alpha}_t} \cdot x_0 + \sqrt{1 - \bar{\alpha}_t} \cdot \epsilon, t \right) \right\rVert^2 \right]
```

D'après les données$x_0$, à volonté$t$- Je suis un homme .$\epsilon \sim \mathcal{N}(0, I)$, avec une expression fermée une fois le calcul de la sortie du bruit$x_t$Il y a une perte, il n'y a pas de K.L.

**采样（Sampling）。**De $x_T \sim \mathcal{N}(0, I)$开始, selon $t = T$À 1 代反向步骤,即完成──

## Pourquoi ça marche ?

Je suis en train de vous dire:

1. **去噪容易，生成困难。**Dans le$t=T$Lorsque les données sont purement bruyantes, le réseau doit résoudre des problèmes simples;$t=0$时网络只需要清理少量像素──中$t$Le problème est difficile, mais tous les niveaux de bruit de grande taille sont soumis au même poids.

2. **变相的分数匹配（Score Matching）。**Vincent(2011) prouve, pré pré pré测 bruit égal à l'estimation $\nabla_x \log q(x_t \mid x_0)$,即*分数(Score) *。反向随机微分方程(Stochastic Differential Equation,SDE) avec elle le long de la gradience de densité, formant une zone de haute probabilité orientée vers une direction orientée avec le temps.

3. **证据下界（Evidence Lower Bound，ELBO）简化为均方误差（Mean Squared Error，MSE）。**完整变分下界 chaque étape du temps a des KL 项. Après l'adoption de la DDPM 参数化, ces éléments se simplifient en prenant en compte le nombre de fréquences spécifiques de bruit prédiction MSE;

```figure
diffusion-denoise
```

## 动手实现(Cachez-le)

`code/main.py` réalisation d'un DDPM. DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA       DATA DATA     DATA                                                                                                                                                                                         $(x_t, t)$Il est également utilisé pour la production de la machine à sensation de bruit à plusieurs niveaux.

### 第 1 步:正向调度的闭式形式(Étapes 1: le calendrier à terme (forme fermée))

```python
betas = [1e-4 + (0.02 - 1e-4) * t / (T - 1) for t in range(T)]
alphas = [1 - b for b in betas]
alpha_bars = []
cum = 1.0
for a in alphas:
    cum *= a
    alpha_bars.append(cum)
```

### Deuxième étape: une fois, une fois.`x_t`(Étapes 2: échantillon x_t dans un seul coup)

```python
def forward_sample(x0, t, alpha_bars, rng):
    a_bar = alpha_bars[t]
    eps = rng.gauss(0, 1)
    x_t = math.sqrt(a_bar) * x0 + math.sqrt(1 - a_bar) * eps
    return x_t, eps
```

### 第 3 步:一次训练步骤(Étapes 3: une étape d'entraînement)

```python
def train_step(x0, model, alpha_bars, rng):
    t = rng.randrange(T)
    x_t, eps = forward_sample(x0, t, alpha_bars, rng)
    eps_hat = model_forward(model, x_t, t)
    loss = (eps - eps_hat) ** 2
    return loss, gradient_step(model, ...)
```

### 第4 étape: contre-échantillonnage

```python
def sample(model, alpha_bars, T, rng):
    x = rng.gauss(0, 1)
    for t in range(T - 1, -1, -1):
        eps_hat = model_forward(model, x, t)
        beta_t = 1 - alphas[t]
        x = (x - beta_t / math.sqrt(1 - alpha_bars[t]) * eps_hat) / math.sqrt(alphas[t])
        if t > 0:
            x += math.sqrt(beta_t) * rng.gauss(0, 1)
    return x
```

Pour 40 étapes de temps, 24 unités de MLP ont été testées sur une dimension de problèmes, environ 200 séances de formation ont été réalisées en deux modes de distribution mixte.

## 时间条件(conditionnement du temps)

Le réseau doit savoir à quel moment il y a du bruit.

- **正弦嵌入（Sinusoidal Embedding）。**类似 Transformer 位置编码──$\text{embed}(t) = [\sin(t/\omega_0), \cos(t/\omega_0), \sin(t/\omega_1), \ldots]$◊ travers MLP 后广播进网络──
- **FiLM／组归一化条件控制（Group-norm Conditioning）。**Chaque bloc sera intégré à une projection pour une mise en forme ou une mise en forme.

玩具代码使用正弦嵌入再拼接──制作 U-Net 使用 FiLM──

## - Je suis en train de vous dire.

- **调度影响很大。**线性 $\beta$Il est vrai que la valeur de la DDPM est par défaut, mais le reste est en train de changer.
- **时间步嵌入容易出问题。**Il sera original$t$作为浮点数输入在一维玩具中可行,图像中不行;始终使用恰当嵌入──
- **v 预测与 ε 预测（V-prediction vs ε-prediction）。**Dans la zone locale (t)$\epsilon$Le bruit est plus fort que le bruit.$v = \alpha \cdot \epsilon - \sigma \cdot x$) plus stable;SDXL、SD3、Flux sont utilisés.
- **无分类器引导（Classifier-Free Guidance，CFG）。**推理时计算条件与无条件 $\epsilon$, puis selon $\epsilon_{\text{cfg}} = (1 + w) \cdot \epsilon_{\text{cond}} - w \cdot \epsilon_{\text{uncond}}$混合,$w \approx 3\text{-}7$△ voir § 8 课──
- **1000 步太多。**Produit à usage de la méthode de diffusion implicite,DDIM;20 à 50 étapes)

## 实际应用(Utilisez-le)

| 用途 | 2026 年典型技术栈 |
|------|-----------------------|
| 图像像素空间扩散（小型、玩具） | DDPM + U-Net |
| 图像潜空间扩散 | VAE 编码器 + U-Net 或扩散 Transformer（Diffusion Transformer，DiT；第 07 课） |
| 视频潜空间扩散 | 时空 DiT（Sora、Veo、WAN） |
| 音频潜空间扩散 | Encodec + 扩散 Transformer |
| 科学（分子、蛋白质、物理） | 等变扩散（Equivariant Diffusion；EDM、RFdiffusion、AlphaFold3） |

扩散是通用生成骨干──流匹配(Flow Matching,第 13 课) est un concurrent de 2024 à 2026 ans, généralement plus rapide, selon la même qualité.

## 交付成果(Envoyez-le)

保存 `outputs/skill-diffusion-trainer.md` compétences de réception de données et de calcul budgétaire,  output:调度 (线性/余弦/sigmoid)  prédiction objectifs (ε/v/x) 

## 练习(Les exercices)

1. **简单。**Il va`code/main.py`Le taux de T de 40 à 10 ⋅ la qualité de la structure de la production (extrait)
2. **中等。**De ε 预测改成 v 预测, rédirect contre direction, comparer la qualité finale.
3. **困难。**加入 CFG──以类别标签 $c \in \lbrace 0, 1 \rbrace$Pour des conditions, la probabilité de 10% de perte de l'étiquette lors de l'entraînement, utilisation par le biais de l'échantillon$\epsilon = (1+w) \cdot \epsilon_{\text{cond}} - w \cdot \epsilon_{\text{uncond}}$La mesure$w = 0, 1, 3, 7$Le taux de mortalité est de 0,5%

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 正向过程（Forward Process） | “加噪” | 破坏数据的固定马尔可夫链 $q(x_t \mid x_{t-1})$。 |
| 反向过程（Reverse Process） | “去噪” | 重建数据的学习链 $p_\theta(x_{t-1} \mid x_t)$。 |
| β 调度（β Schedule） | “噪声阶梯” | 每步方差，可以是线性、余弦或 sigmoid。 |
| α̅ | “Alpha bar” | 累积乘积 $\prod (1 - \beta)$；给出从 $x_0$ 得到 $x_t$ 的闭式形式。 |
| 简单损失（Simple Loss） | “噪声上的 MSE” | $\lVert \epsilon - \epsilon_\theta(x_t, t) \rVert^2$；所有变分推导最终归于此。 |
| ε 预测（ε-prediction） | “预测噪声” | 输出所加噪声，标准 DDPM 做法。 |
| v 预测（V-prediction） | “预测速度” | 输出 $\alpha \cdot \epsilon - \sigma \cdot x$，跨 t 的条件性质更好。 |
| 去噪扩散概率模型（Denoising Diffusion Probabilistic Model，DDPM） | “那篇论文” | Ho 等，2020；线性 β、1000 步、U-Net。 |
| DDIM | “确定性采样器” | 非马尔可夫采样器，20 至 50 步，训练目标相同。 |
| 无分类器引导（Classifier-Free Guidance） | “CFG” | 混合条件和无条件噪声预测，强化条件控制。 |

## 生产说明:扩散推理的核心是步数(Note de production: l'inférence de diffusion est un problème de décompte de étapes)

Le DDPM 论文运行 T=1000 个反向步骤――生产没有人这样做―― la théorie réelle 都从三类策略中选择,每类都可应对生产问题延迟来自哪里:

1. **更快采样器，同一模型。**DDIM(20 à 50 步) 、DPM-Solver++(10 à 20) 、UniPC(8 à 16)  Direct substitution contre le cycle, ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇    ̇    ̇ ̇ ̇ ̇    ̇                                                                                                                                                                                  $\epsilon_\theta$权重──延迟降低 20 至 50 倍──
2. **蒸馏（Distillation）。**訓練学生用更少步数匹配教师:渐进蒸(Progressive Distillation;2 → 1)、一致性模型(Consistence Models;任意步数 → 1 至 4)、LCM、SDXL-Turbo、SD3-Turbo──再降低 5 至 10 倍延迟,但需重新训练──
3. **缓存与编译。** `torch.compile(unet, mode="reduce-overhead")`、TensorRT-LLM                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      `xformers`/SDPA 注意力、bf16 权重──每步延迟约降低 2 倍,可与 (1)、(2) 叠加──

Les discussions sur le budget de la production de services de diffusion sont les mêmes que celles de la littérature dans le cadre du modèle de langue (LLM):`num_steps × step_cost + VAE_decode`, pour le volume`batch_size × (num_steps × step_cost)^-1` Le temps de la première épingle, TFT) est très petit (étape); équivalent à chaque épingle de temps (TIME per Output Token, TPOT)

## 延伸阅读(Profondir la lecture)

- [Sohl-Dickstein 等（2015）：利用非平衡热力学进行深度无监督学习（Deep Unsupervised Learning using Nonequilibrium Thermodynamics）](https://arxiv.org/abs/1503.03585)Le thème de la rédaction de l'article
- [Ho、Jain、Abbeel（2020）：去噪扩散概率模型（Denoising Diffusion Probabilistic Models）](https://arxiv.org/abs/2006.11239)Le DDPM:
- [Song、Meng、Ermon（2021）：去噪扩散隐式模型（Denoising Diffusion Implicit Models）](https://arxiv.org/abs/2010.02502)Je suis un peu plus jeune.
- [Nichol 与 Dhariwal（2021）：改进 DDPM（Improved DDPM）](https://arxiv.org/abs/2102.09672)Il est possible d'apprendre à faire différence.
- [Dhariwal 与 Nichol（2021）：扩散模型在图像合成上击败 GAN（Diffusion Models Beat GANs on Image Synthesis）](https://arxiv.org/abs/2105.05233)Il est aussi un guide.
- [Ho 与 Salimans（2022）：无分类器扩散引导（Classifier-Free Diffusion Guidance）](https://arxiv.org/abs/2207.12598)Le CFC.
- [Karras 等（2022）：阐明基于扩散的生成模型设计空间（Elucidating the Design Space of Diffusion-Based Generative Models，EDM）](https://arxiv.org/abs/2206.00364)Le plus clair des plans.
