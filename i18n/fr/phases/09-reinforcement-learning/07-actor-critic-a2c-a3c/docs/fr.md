# 演员评论家:A2C et A3C(Acteur-Critique  A2C et A3C)

> RENFORCE 噪声很大──加入学习 $\hat{V}(s)$Les critiques, et en le déduisant du récit, ont obtenu les mêmes attentes et les mêmes avantages que les autres.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 9 · 04（TD 学习），阶段 9 · 06（REINFORCE）
**Time:** 约 75 分钟

## 问题(Le problème)

La force de réinforcement est efficace, mais la situation est mauvaise.$G_t$Dans différents contextes, la différence peut être supérieure à 10 fois.$\nabla \log \pi$En moyenne, l'estimation de la température obtenue nécessite des milliers de revirements pour permettre à la stratégie de se déplacer avec une petite quantité de DQN de renouveler la même distance.

方差来自使用原始回报──减去基线 $b(s_t)$, c'est-à-dire que la fonction d'état, y compris la valeur apprise, est attendue de ne pas changer, la différence va diminuer.$\hat{V}(s_t)$    $\nabla \log \pi$La quantité de l'eau est de l'avantage.

```math
A(s, a) = G - \hat{V}(s)
```

Le référencement des commentaires est un élément important de la formation des commentaires.

## 概念(Le concept)

![演员—评论家：策略网络加价值网络，以 TD 残差作为优势](../assets/actor-critic.svg)

**两个网络，一个共同损失：**

- **演员（Actor）** $\pi_\theta(a \mid s)$Le programme de formation est un programme de formation de formation.
- **评论家（Critic）** $V_\phi(s)$: estimation des attentes de retour de l'état, par minimisation $(V_\phi(s) - \text{target})^2$- Je suis en train de faire des exercices.

**优势。**两种标准形式:

- *MC 优势:* $A_t = G_t - V_\phi(s_t)$Il y a beaucoup de différences.
- *TD 优势:* $A_t = r_{t+1} + \gamma V_\phi(s_{t+1}) - V_\phi(s_t)$有偏,因为使用 $V_\phi$, mais la différence est plus faible.$\delta_t$Il y a une autre.

**n 步优势（n-step Advantage）。**Entre les deux, la valeur de l'intervalle:

```math
A_t^{(n)} = r_{t+1} + \gamma r_{t+2} + \ldots + \gamma^{n-1} r_{t+n} + \gamma^n V_\phi(s_{t+n}) - V_\phi(s_t)
```

$n = 1$est purement TD,$n = \infty$C'est le cas de la plupart des réalisations d'Atari.$n = 5$, MuJoCo 上的 PPO usage $n = 2048$Il y a une autre.

**广义优势估计（Generalized Advantage Estimation，GAE）。**Schulman et 2016) a proposé à tous les n'étape de l'avantage de faire un index de plus de la moyenne:

```math
A_t^{\text{GAE}} = \sum_{l=0}^{\infty} (\gamma \lambda)^l \delta_{t+l}
```

Parmi eux $\lambda \in [0, 1]$Il y a une autre.$\lambda = 0$Pour la gestion des différences de niveau (TDD)$\lambda = 1$Pour répondre à MC(高方差、无偏)$\lambda = 0.95$Il s'agit de la valeur par défaut de l'année 2026; il faut la régler jusqu'à ce que le poids nécessaire soit atteint.

**A2C：同步优势演员—评论家（Advantage Actor-Critic）。**De $N$个并行环境各集 $T$步, calculer chaque étape, mettre à jour les acteurs et les critiques sur la masse combinée, puis répéter── c'est A3C plus simple, plus facile à étendre.

**A3C：异步优势演员—评论家（Asynchronous Advantage Actor-Critic）。**Mnih 等(2016) a été proposée.$N$Chaque ligne de travail est appliquée à un serveur de paramètres partagés en fonction de son propre parcours. Il n'est pas nécessaire de le faire en cas de besoin.

**组合损失。**

```math
L(\theta, \phi) = -\mathbb{E}[ A_t \cdot \log \pi_\theta(a_t \mid s_t) ] + c_v \cdot \mathbb{E}[(V_\phi(s_t) - G_t)^2] - c_e \cdot \mathbb{E}[H(\pi_\theta(\cdot \mid s_t))]
```

Trois éléments sont la stratégie de la réduction de la valeur et la récompense.`c_v ~ 0.5`- Je suis là.`c_e ~ 0.01`C'est une valeur de départ classique.

```figure
actor-critic
```

## 动手实现(Cachez-le)

### 第 1 步:评论家(Étapes 1: un critique)

Utilisation moyenne de l'erreur de la moyenne, MSE)$V_\phi(s) = w \cdot \text{features}(s)$- Le numéro de la liste:

```python
def critic_update(w, x, target, lr):
    v_hat = dot(w, x)
    err = target - v_hat
    for j in range(len(w)):
        w[j] += lr * err * x[j]
    return v_hat
```

Dans un environnement de diffusion, plusieurs centaines de critiques sont disponibles.

### 第 2 步:n 步优势(Étapes 2: avantage de l'étape n)

给定长度为 $T$Le trajet, ainsi que la fin de l'auto-élevage$V(s_T)$- Le numéro de la liste:

```python
def compute_advantages(rewards, values, gamma=0.99, lam=0.95, last_value=0.0):
    advantages = [0.0] * len(rewards)
    gae = 0.0
    for t in reversed(range(len(rewards))):
        next_v = values[t + 1] if t + 1 < len(values) else last_value
        delta = rewards[t] + gamma * next_v - values[t]
        gae = delta + gamma * lam * gae
        advantages[t] = gae
    returns = [a + v for a, v in zip(advantages, values)]
    return advantages, returns
```

`returns`Il est le but de l'écrivain.`advantages`Avec moi$\nabla \log \pi$À la fois.

### 第 3 步:组合更新(Étapes 3: mise à jour combinée)

```python
for step_i, (x, a, _r, probs) in enumerate(traj):
    adv = advantages[step_i]
    target_v = returns[step_i]

    # critic
    critic_update(w, x, target_v, lr_v)

    # actor
    for i in range(N_ACTIONS):
        grad_logpi = (1.0 if i == a else 0.0) - probs[i]
        for j in range(N_FEAT):
            theta[i][j] += lr_a * adv * grad_logpi * x[j]
```

采用同策略方式,每条轨迹更新一次, les acteurs et les commentateurs utilisent le taux d'apprentissage indépendant.

### Section 4 步:并行化,A3C et A2C

- **A3C：** lancement $N$个线程, leur propre fonctionnement environnement et leur propre propagation, régulièrement vers le point principal de propagation de la tendance à la mise à jour.
- **A2C：**Dans un processus unique$N$个环境实例,将观测堆叠为 `[N, obs_dim]`批量,批量前向、批量反向传播──GPU utilisation rate plus élevé, avec une certitude, également plus facile à analyser, est le schéma standard de 2026

Pour être plus facile à comprendre, le code de jouets est utilisé en un seul fil; modifier en masse A2C ne nécessite que trois lignes de numpy.

## - Je suis en train de vous dire.

- **演员梯度之前的评论家偏差。** Les critiques sont aléatoires, mais ils n'ont pas d'information, ce qui équivaut à s'entraîner sur le bruit pur.
- **优势归一化。**Les avantages de chaque lot seront réduits à zéro valeur moyenne, à la différence de la norme unitaire, sans augmenter de coûts, mais en termes de stabilité significative.
- **共享主干。**图像输入下, les acteurs et les commentateurs utilisent des extracteurs de caractéristiques de partage 独立输出头.
- **同策略约定。**Les données de chaque A2C ne peuvent être mises à jour qu'une seule fois.
- **熵坍缩。**Il n' y a pas de$c_e > 0$La stratégie est presque définie, et elle ne s'arrête pas à explorer.
- **奖励尺度。**La largeur des avantages dépend de la largeur des récompenses.

## 实际应用(Utilisez-le)

En 2026, très peu de gens choisissent finalement A2C/A3C, mais les méthodes suivantes sont en train de modifier leur architecture:

| 方法 | 与 A2C 的关系 |
|--------|----------------|
| PPO | A2C 加裁剪的重要性比率，支持多轮更新 |
| IMPALA | A3C 加 V-trace 离策略修正 |
| SAC（阶段 9 · 07） | 带软价值评论家的离策略 A2C（下一课） |
| GRPO（阶段 9 · 12） | 去掉评论家的 A2C，使用组相对优势 |
| DPO | 将 A2C 化为偏好排序损失，无需采样 |
| AlphaStar / OpenAI Five | A2C 加联赛训练与模仿预训练 |

Dans le document de 2026 voir les avantages, il faut penser aux acteurs et aux commentateurs.

## 交付成果(Envoyez-le)

保存为 `outputs/skill-actor-critic-trainer.md`- Le numéro de la liste:

```markdown
---
name: actor-critic-trainer
description: 为给定环境生成 A2C / A3C / GAE 配置，明确优势估计与损失权重。
version: 1.0.0
phase: 9
lesson: 7
tags: [rl, actor-critic, gae]
---

给定环境和计算预算，输出：

1. 并行方式。A2C（GPU 批量）或 A3C（CPU 异步），以及工作线程数。
2. 轨迹长度 T。每次更新、每个环境收集的步数。
3. 优势估计器。n 步或 GAE(λ)，明确 λ。
4. 损失权重。`c_v`（价值）、`c_e`（熵）、梯度裁剪。
5. 学习率。演员和评论家的学习率；若独立设置则分别给出。

时域超过 1000 的环境中，拒绝单工作线程 A2C，因为过度依赖同策略采样且太慢。没有优势归一化时拒绝交付。若 `c_e = 0` 且观测熵 < 0.1，标记为熵坍缩。
```

## 练习(Les exercices)

1. **简单。**Dans le monde entier, avec MC 优势 $(G_t - V(s_t))$                                                                                                                                                                                                                                                              
2. **中等。**改用 TD                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          $(r + \gamma V(s') - V(s))$- la différence de taille des lots, combien a-t-elle diminué ?
3. **困难。**实现 GAE(λ),扫描 $\lambda \in \lbrace 0, 0.5, 0.9, 0.95, 1.0 \rbrace$Le rapport entre le retour final et l'efficacité de l'échantillon, quel est le meilleur point de décalage de la tâche ?

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 演员（Actor） | “策略网络” | $\pi_\theta(a \mid s)$，通过策略梯度更新。 |
| 评论家（Critic） | “价值网络” | $V_\phi(s)$，通过对回报 / TD 目标做 MSE 回归更新。 |
| 优势（Advantage） | “比平均好多少” | $A(s, a) = Q(s, a) - V(s)$ 或其估计器，用来乘以 $\nabla \log \pi$。 |
| TD 残差（TD Residual） | “δ” | $\delta_t = r + \gamma V(s') - V(s)$；单步优势估计。 |
| 广义优势估计（GAE） | “插值旋钮” | n 步优势的指数加权和，由 $\lambda$ 参数化。 |
| 优势演员—评论家（A2C） | “同步演员—评论家” | 跨环境组成批量，每段轨迹做一次梯度更新。 |
| 异步优势演员—评论家（A3C） | “异步演员—评论家” | 工作线程向共享参数服务器推送梯度；原始论文的方法，2026 年较少使用。 |
| 自举（Bootstrap） | “在时域末端使用 V” | 截断轨迹，加上 $\gamma^n V(s_{t+n})$ 补足求和。 |

## 延伸阅读(Profondir la lecture)

- [Mnih 等（2016）：深度强化学习的异步方法](https://arxiv.org/abs/1602.01783)A3C, premier groupe d'experts
- [Schulman 等（2016）：使用广义优势估计进行高维连续控制](https://arxiv.org/abs/1506.02438)Je suis désolé.
- [Sutton 与 Barto（2018）：第 13 章，演员—评论家方法](http://incompleteideas.net/book/RLbook2020.pdf)Le récit de la première partie de la lecture est le suivant:
- [Espeholt 等（2018）：IMPALA](https://arxiv.org/abs/1802.01561): Avec V-trace 离策略修正的可扩展分布式演员评论家──
- [OpenAI Baselines / Stable-Baselines3](https://stable-baselines3.readthedocs.io/)Le projet de loi de la Commission sur les mesures de protection des consommateurs (CPA) a été adopté par le Conseil de la Commission.
- [Konda 与 Tsitsiklis（2000）：演员—评论家算法](https://papers.nips.cc/paper/1786-actor-critic-algorithms)Les résultats obtenus sont les suivants:
