# 流匹配与整流流(Combinaison des flux et des flux rectifiés)

> Le modèle de diffusion est basé sur le bruit, le chemin qui va vers les données, il faut donc 20 à 50 étapes de prise en compte.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 8 · 06（DDPM），阶段 1 · 微积分
**Time:** ~45 分钟

## 问题(Le problème)

Le processus de réaction du DDPM est de$\mathcal{N}(0, I)$Retour à 1000 étapes de la distribution des données avec le temps. Le DIM est réduit à 20 à 50 étapes de détermination.

Si vous pouvez faire du bruit du modèle à la voie des données devenir *direct*, de $t=1$À la$t=0$Le détail de la différence entre les deux est le résultat de l'analyse de la différence entre les deux.$x_1 \sim \mathcal{N}(0, I)$À la$x_0 \sim \text{data}$Le train de l'équipe$v_\theta(x, t)$匹配时间导数,推理时积分──

整流流(Réctifié Flow;Liu,2022) 更多: 通过重流(Reflow) 代拉直路径,让ODE 逐步接近线性──两次重流后,两步采样器即可匹配 50 步 DDPM质量──

## 概念(Le concept)

![流匹配：噪声与数据间的直线插值](../assets/flow-matching.svg)

### Directement (direct-line flow)

定义:

```math
x_t = t \cdot x_1 + (1 - t) \cdot x_0, \quad t \in [0, 1]
```

Parmi eux $x_0 \sim \text{data}$- Je suis désolé .$x_1 \sim \mathcal{N}(0, I)$ Le nombre de temps de la ligne droite est le nombre constant:

```math
\frac{dx_t}{dt} = x_1 - x_0
```

定义神经向量场 $v_\theta(x_t, t)$, entraînement à l'équivalent

```math
L = \mathbb{E}_{x_0, x_1, t} \left\lVert v_\theta(x_t, t) - (x_1 - x_0) \right\rVert^2
```

C'est comme ça.**条件流匹配（Conditional Flow Matching，CFM）**损失(Lipman,2023)  entraînement  non nécessaire  non exécuté  seulement$(x_0, x_1, t)$Il n'est pas revenu.

### 采样(échantillonnage)

推理时沿时间*反向*积分学习到的向量场:

```math
x_{t-\Delta t} = x_t - \Delta t \cdot v_\theta(x_t, t)
```

De $x_1 \sim \mathcal{N}(0, I)$开始, avec Euler 步降到 $t=0$Il y a une autre.

### 整流流(Liu,2022)

La ligne d'apprentissage est efficace, mais le chemin d'apprentissage n'est pas vraiment direct, car il y a beaucoup de choses.$x_0$On peut le voir.$x_1$, route会曲──整流流的重流步骤:

1. Utilisez le modèle de trainage à temps.$v_1$Il y a une autre.
2. Il va$v_1$De $x_1$积分至落点 $x_0$, en ce qui concerne$(x_1, x_0)$Il y a une autre.
3. Dans ces exemples de couplage de formation$v_2$配对现在经过ODE 匹配, les deux lignes directes entre elles sont en effet plus plates
4. Je vous en prie.

En pratique, 2 fois le flux de charge est approximatif, réalisant 2 à 4 étapes de raisonnement.

### Pourquoi 2024 est-il gagné en images ?

Trois raisons:

1. **训练无需模拟**: training niet uitge ODE, réalisation simple
2. **损失几何更好**Le rapport signal-bruit, SNR) est cohérent, tandis que le DDPM ε 损失在调度两端 SNR 差──
3. **推理更快**4 à 8 étapes pour atteindre la qualité SDXL-Turbo;

## 流匹配与 DDPM 的精确联系(Flow matching vs DDPM  la connexion exacte)

Le flux correspondant à la hauteur des conditions de route est * diffusion sous une régulation sonore spécifique.$x_t = \alpha(t) x_0 + \sigma(t) x_1$La rédaction de la série est en cours.$v = \alpha' \cdot x_0 - \sigma' \cdot x_1$高斯路径下两者代数等价

La nouvelle valeur ajoutée de l'équilibre est la perte de la clarté** de la vitesse normale) ̊ de la perte de la qualité et de la liberté de l'expérimentation non-coûteuse.

```figure
normalizing-flow
```

## 动手实现(Cachez-le)

`code/main.py`Dans le cas de la combinaison de deux modèles, une dimension de correspondance est réalisée.$v_\theta(x, t)$Il est utilisé par le micro-système de perception multi-couches de formation à l'objectif direct.

### 第 1 步: formation perdue

```python
def train_step(x0, net, rng, lr):
    x1 = rng.gauss(0, 1)
    t = rng.random()
    x_t = t * x1 + (1 - t) * x0
    target = x1 - x0
    pred = net_forward(x_t, t)
    loss = (pred - target) ** 2
    # backprop + update
```

### 第 2 步:多步推理(Étapes 2: inférence en plusieurs étapes)

```python
def sample(net, num_steps):
    x = rng.gauss(0, 1)
    for i in range(num_steps):
        t = 1.0 - i / num_steps
        dt = 1.0 / num_steps
        x -= dt * net_forward(x, t)
    return x
```

### 第 3 步:Bilancer les étapes

Le test de la qualité des échantillons de quatre étapes est déjà réalisé à vingt étapes, ce qui est important pour le retard.

## - Je suis en train de vous dire.

- **时间参数化。**流匹配 $t \in [0, 1]$- Je suis désolé .$t=0$C'est le cas.$t=1$C'est le bruit.$t \in [0, T]$- Je suis désolé .$t=0$C'est le cas.$t=T$Il y a des bruits. Les directions sont les mêmes.
- **调度选择。**L'ensemble des flux est un flux de correspondance typique, mais il est possible de faire usage de l'équation des rythmes ou des loges.
- **重流成本。**Il faut une seule fois, mais il faut vraiment faire 1 à 2 étapes.
- **无分类器引导（Classifier-Free Guidance，CFG）仍适用。**Dans le cadre de la formation$\epsilon$- Je suis là !$v$- Le numéro de la liste:$v_{\text{cfg}} = (1+w) v_{\text{cond}} - w v_{\text{uncond}}$Il y a une autre.

## 实际应用(Utilisez-le)

| 用途 | 2026 年技术栈 |
|----------|-----------|
| 最佳质量文生图 | 流匹配：SD3、Flux.1-dev |
| 1 至 4 步文生图 | 蒸馏流匹配：Flux.1-schnell、SD3-Turbo、SDXL-Turbo |
| 实时推理 | 从流匹配基模型做一致性蒸馏（LCM、PCM） |
| 音频生成 | 流匹配：Stable Audio 2.5、AudioCraft 2 |
| 视频生成 | 流匹配与扩散混合（Sora、Veo、Stable Video） |
| 科学／物理（粒子轨迹、分子） | 流匹配与等变向量场 |

Les résultats de l'étude de 2025 à 2026 sont plus rapides que la diffusion, presque toujours en phase avec la diffusion.

## 交付成果(Envoyez-le)

保存 `outputs/skill-fm-tuner.md` compétences de réception de modèle de répartition, de transformation en flux de correspondance de formation de configuration:

## 练习(Les exercices)

1. **简单。**运行  référencement`code/main.py`, une différence moyenne de la distribution des données réelles par rapport à la phase de 20 étapes (MSE)
2. **中等。**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $t$采样改为逻辑 正态(采样集中于 t 中部) ―― la qualité du modèle a-t-elle été améliorée?
3. **困难。**实现一次重流:积分第一个模型产生配对 $(x_0, x_1)$, en train de faire des essais sur le deuxième modèle, comparer la qualité de l'échantillon à un seul pas.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 流匹配（Flow Matching） | “直线扩散” | 训练 $v_\theta(x, t)$ 沿插值路径匹配 $x_1 - x_0$。 |
| 整流流（Rectified Flow） | “重流” | 拉直已学习流的迭代过程。 |
| 速度场（Velocity Field） | “v_θ” | 模型输出，即移动 $x_t$ 的方向。 |
| 直线插值（Straight-line Interpolant） | “路径” | $x_t = (1-t) \cdot x_0 + t \cdot x_1$；目标导数很简单。 |
| Euler 采样器（Euler Sampler） | “一阶 ODE 求解器” | 最简单积分器，路径直时效果好。 |
| logit 正态 t（Logit-normal t） | “SD3 采样” | 将 $t$ 采样集中到梯度最强的中间值。 |
| 一致性蒸馏（Consistency Distillation） | “单步采样器” | 训练学生将任意 $x_t$ 直接映射到 $x_0$。 |
| 速度 CFG（CFG with Velocity） | “v-CFG” | $v_{\text{cfg}} = (1+w) v_{\text{cond}} - w v_{\text{uncond}}$；同一技巧，新变量。 |

## 生产说明:Flux.1-schnell 展示流匹配的最高速度(Note de production: Flux.1-schnell est le flux correspondant à sa plus rapide)

Le flux de production est le résultat de la production de flux.1-schnell: sera le résultat de la production de flux.1-schnell: sera le résultat de la production de flux.1-schnell: sera le résultat de la production de flux.1-schnell: sera le résultat de la production de flux.1-schnell: sera le résultat de la production de flux.1-schnell: sera le résultat de la production de flux.1-schnell: sera le résultat de la production de flux.1-schnell: sera le résultat de la production de flux.1-schnell: sera le résultat de la production de flux.1-schnell: sera le résultat de la production de flux.1-schnell: sera le résultat de la production de flux.1-schnell: sera le résultat de la production de flux.1-schnell: sera le résultat de la production de flux.

| 变体 | 步数 | L4 上 1024² 延迟 | 总浮点运算量（相对值） |
|---------|-------|------------------------|------------------------|
| Flux.1-dev（原始） | 50 | ~15 s | 1.0× |
| Flux.1-schnell | 4 | ~1.2 s | 0.08×（快 12 倍） |
| SDXL-base | 30 | ~4 s | 0.25× |
| SDXL-Lightning 两步版 | 2 | ~0.3 s | 0.03× |

Règles de production:**流匹配基模型加蒸馏，是 2026 年快速文生图的默认方案。**Les différents grands fabricants sont livrés à ce groupe:SD3-Turbo(SD3 + 流 + 蒸)、Flux-schnell(Flux-dev + 整流流拉直)、CogView-4-Flash──纯扩散基模型仅存旧检查点──

## 延伸阅读(Profondir la lecture)

- [Liu、Gong、Liu（2022）：直且快的流：用整流流学习生成和传输数据（Flow Straight and Fast: Learning to Generate and Transfer Data with Rectified Flow）](https://arxiv.org/abs/2209.03003)Je suis en train de vous dire:
- [Lipman 等（2023）：用于生成建模的流匹配（Flow Matching for Generative Modeling）](https://arxiv.org/abs/2210.02747)Il est très bien.
- [Esser 等（2024）：扩展整流流 Transformer 以合成高分辨率图像（Scaling Rectified Flow Transformers for High-Resolution Image Synthesis）](https://arxiv.org/abs/2403.03206):SD3, grande taille entière
- [Albergo、Vanden-Eijnden（2023）：随机插值（Stochastic Interpolants）](https://arxiv.org/abs/2303.08797)Le cadre général de la couverture des flux correspondant à la diffusion
- [Song 等（2023）：一致性模型（Consistency Models）](https://arxiv.org/abs/2303.01469): expansion/流的单步蒸──
- [Sauer 等（2023）：对抗扩散蒸馏（Adversarial Diffusion Distillation，SDXL-Turbo）](https://arxiv.org/abs/2311.17042)Le tourbo est en train de changer.
- [Black Forest Labs（2024）：Flux.1 模型](https://blackforestlabs.ai/announcing-black-forest-labs/): production de l'équivalent
