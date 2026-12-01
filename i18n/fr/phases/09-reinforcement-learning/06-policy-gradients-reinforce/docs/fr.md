# 策略梯度: de zéro à réaliser le REINFORCE (Gradient de politique)

> Il a donné sa valeur à partir d'une théorie, et c'est là que se fondent les cycles de formation de PPO, GRPO et de tous les grands modèles linguistiques.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 3 · 03（反向传播），阶段 9 · 03（蒙特卡洛），阶段 9 · 04（TD 学习）
**Time:** 约 75 分钟

## 问题(Le problème)

Q 学习和 DQN 参数化 est une fonction de valeur, par`argmax Q`选择动作── Ceci est applicable à la sécession de la sécession de la sécession de la sécession de la sécession de la sécession de la sécession de la sécession de la sécession de la sécession de la sécession de la sécession de la sécession de la sécession de la sécession de la sécession de la sécession de la sécession de la sécession de la sécession de la sécession de la sécession de la sécession de la sécession de la sécession de la sécession de la sécession de la sécession de la sécession de la sécession de la sécession de la séance.`argmax`?), ou besoin de suivre une stratégie`argmax`Le terme "éducation" est utilisé dans le cas de la formation professionnelle.

策略梯度 (Gradient de politique) Modifié pour paramétrage (stratégie)$\pi_\theta(a \mid s)$Les résultats de l'analyse de la répartition des données neuropétiques sont en effet des données de référence.$\theta$La température, le niveau, la direction de l'élévation, la direction de l'élévation, la direction de l'élévation, la direction de l'élévation, la direction de l'élévation, la direction de l'élévation, la direction de l'élévation, la direction de l'élévation, la direction de l'élévation, la direction de l'élévation, la direction de l'élévation, la direction de l'élévation, la direction de l'élévation, la direction de l'élévation, la direction de l'élévation, la direction de l'élévation, la direction de l'élévation, la direction de l'élévation, la direction de l'élévation, la direction de l'élévation, la direction de l'élévation, la direction de l'élévation.`argmax`Il n'y a pas de réflexion, seulement pour$J(\theta) = \mathbb E_{\pi_\theta}[G]$Faites une escalade.

Le nombre de personnes qui ont été affectées par la maladie est de plus de 20 000 personnes.$\nabla J(\theta) = \mathbb E_\pi[ G \cdot \nabla_\theta \log \pi_\theta(a \mid s) ]$◊运行一个回合,计算回报,每步乘以 $\nabla \log \pi_\theta(a \mid s)$, prendre en moyenne, faire des échelons, terminer.

Les algorithmes de renforcement des langages de tous les grands modèles de 2026 incluant PPO, DPO, GRPO, sont des améliorations de REINFORCE.

## 概念(Le concept)

![策略梯度：softmax 策略、log-π 梯度、回报加权更新](../assets/policy-gradient.svg)

**策略梯度定理。**Pour tout ce qui$\theta$ Stratégie de numérisation $\pi_\theta$- Le numéro de la liste:

```math
\nabla J(\theta) = \mathbb{E}_{\tau \sim \pi_\theta}[ \sum_{t=0}^{T} G_t \cdot \nabla_\theta \log \pi_\theta(a_t \mid s_t) ]
```

Parmi eux $G_t = \sum_{k=t}^{T} \gamma^{k-t} r_{k+1}$est de l'étape $t$开始的折扣回报── attentes visant à$\pi_\theta$采样完整轨迹 $\tau$Il y a une autre.

**证明很短。**Pour les attentes $J(\theta) = \sum_\tau P(\tau; \theta) G(\tau)$求导──使用 $\nabla P(\tau; \theta) = P(\tau; \theta) \nabla \log P(\tau; \theta)$, qui est à la fois un logiciel de dérivation et un logiciel de dérivation.$\log P(\tau; \theta) = \sum \log \pi_\theta(a_t \mid s_t) + \text{environment terms that do not depend on } \theta$                                                                                                                                                                                                                                                              

**方差缩减技巧。**La réaction de la force de réaction est très grande.$\nabla \log \pi$Il y a un bruit, deux fois plus de bruit.

1. **减去基线（Baseline Subtraction）。**- Je veux le faire .$G_t - b(s_t)$ remplacement $G_t$, basée sur le$b(s_t)$Si tu ne dépends pas$a_t$C'est pour ça que je suis là.$\mathbb{E}[b(s_t) \cdot \nabla \log \pi(a_t \mid s_t)] = 0$Le choix typique est celui des critiques.$b(s_t) = \hat{V}(s_t)$Il est également un acteur-critique.
2. **后续回报（Reward-to-go）。**- Je veux le faire .$\sum_t G_t^{\text{from } t} \cdot \nabla \log \pi_\theta(a_t \mid s_t)$ remplacement $\sum_t G_t \cdot \nabla \log \pi_\theta(a_t \mid s_t)$❖ Pour les mouvements déterminés, seul le futur revient est lié; les récompenses passées ne contribuent qu'à la valeur bruyante zéro.

Les deux sont:

```math
\nabla J \approx (1/N) \sum_{i=1}^{N} \sum_{t=0}^{T_i} [ G_t^{(i)} - \hat{V}(s_t^{(i)}) ] \cdot \nabla_\theta \log \pi_\theta(a_t^{(i)} \mid s_t^{(i)})
```

C'est le REINFORCE de la lignée de base, qui est aussi le prédécesseur direct de l'A2C (seconde et huitième classe) et du PPO (seconde et huitième classe).

**Softmax 策略参数化。**Les critères de sélection de la démarche sont les suivants:

```math
\pi_\theta(a \mid s) = \exp(f_\theta(s, a)) / \sum_{a'} \exp(f_\theta(s, a'))
```

Parmi eux $f_\theta$Le niveau est une forme simple de chaque mouvement.

```math
\nabla_\theta \log \pi_\theta(a \mid s) = \nabla_\theta f_\theta(s, a) - \sum_{a'} \pi_\theta(a' \mid s) \nabla_\theta f_\theta(s, a')
```

Le nombre d'actions prises est déduit de la valeur attendue de la stratégie.

**连续动作的高斯策略（Gaussian Policy）。** $\pi_\theta(a \mid s) = N(\mu_\theta(s), \sigma_\theta(s))$Il y a une autre.$\nabla \log N(a; \mu, \sigma)$Il y a une expression fermée. C'est la base de la SAC nécessaire à la phase 9 · 07 .

```figure
policy-gradient-landscape
```

## 动手实现(Cachez-le)

### 第 1 步:softmax 策略网络(Étapes 1: réseau de politique de softmax)

```python
def policy_logits(theta, state_features):
    return [dot(theta[a], state_features) for a in range(N_ACTIONS)]

def softmax(logits):
    m = max(logits)
    exps = [exp(l - m) for l in logits]
    Z = sum(exps)
    return [e / Z for e in exps]
```

√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√

### Section 2 步:采样与对数概率 (étape 2: prélèvement d'échantillons et probabilité de stockage)

```python
def sample_action(probs, rng):
    x = rng.random()
    cum = 0
    for a, p in enumerate(probs):
        cum += p
        if x <= cum:
            return a
    return len(probs) - 1

def log_prob(probs, a):
    return log(probs[a] + 1e-12)
```

### 第 3 步:执行轨迹并记录对数概率(Étapes 3: déploiement avec des log-probes capturés)

```python
def rollout(theta, env, rng, gamma):
    trajectory = []
    s = env.reset()
    while not done:
        logits = policy_logits(theta, s)
        probs = softmax(logits)
        a = sample_action(probs, rng)
        s_next, r, done = env.step(s, a)
        trajectory.append((s, a, r, probs))
        s = s_next
    return trajectory
```

### 第 4 步:REINFORCE 更新(Étapes 4: Mise à jour de la force renouvelable)

```python
def reinforce_step(theta, trajectory, gamma, lr, baseline=0.0):
    returns = compute_returns(trajectory, gamma)
    for (s, a, _, probs), G in zip(trajectory, returns):
        advantage = G - baseline
        grad_log_pi_a = [-p for p in probs]
        grad_log_pi_a[a] += 1.0
        for i in range(N_ACTIONS):
            for j in range(len(s)):
                theta[i][j] += lr * advantage * grad_log_pi_a[i] * s[j]
```

梯度 $\nabla \log \pi(a \mid s) = e_a - \pi(\cdot \mid s)$, qui est$a$Le seul et même effet de la température de réduction de la température de probabilité est le cœur de la température de la stratégie de softmax.

### 第 5 步:基线(Étapes 5: lignes de base)

Pour les récents rencontres$G$取运行平均值,就能充分降低方差,让4×4 网格世界学起来,约500回合收──将基线升级为学习到的 $\hat{V}(s)$Je suis en train de faire un commentaire.

## - Je suis en train de vous dire.

- **梯度爆炸。**Le rapport est très important.$\nabla \log \pi$Il est toujours en vrac.$G$归一化至 `~N(0, 1)`Il y a une autre.
- **熵坍缩（Entropy Collapse）。**策略过早收为近确定的动作,停止探索并陷住── la solution est d'ajouter des récompenses dans l'objectif $\beta \cdot H(\pi(\cdot \mid s))$Il y a une autre.
- **高方差。**La réforme des politiques de l'Union européenne (UE) a été un facteur important pour la réforme des politiques de l'Union européenne.
- **样本效率低。**La même stratégie signifie que chaque transfert est renouvelé une fois qu'il est abandonné.
- **非平稳梯度。**100 回合前 相同的梯度使用的是旧 $\pi$Les méthodes de stratégie sont donc mises à jour chaque jour.
- **信用分配。**Il est également possible de modifier le code de l'application de la loi de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l'État de l

## 实际应用(Utilisez-le)

En 2026, très peu de gens ont effectué une opération directe de REINFORCE, mais sa formule de gradience n'existe pas:

| 使用场景 | 衍生方法 |
|----------|---------------|
| 连续控制 | 使用高斯策略的 PPO / SAC |
| 大语言模型 RLHF | 带 KL 惩罚、运行于词元级策略上的 PPO |
| 大语言模型推理（DeepSeek） | GRPO：使用组相对基线、无需评论家的 REINFORCE |
| 多智能体 | 集中式评论家的 REINFORCE（MADDPG、COMA） |
| 离散动作机器人 | A2C、A3C、PPO |
| 仅有偏好的设定 | DPO：将 REINFORCE 改写为偏好似然损失，无需采样 |

Quand vous verrez dans le script d'entraînement de l'année 2026`loss = -advantage * log_prob`, c'est le RENFORCE de la ligne de base.

## 交付成果(Envoyez-le)

保存为 `outputs/skill-policy-gradient-trainer.md`- Le numéro de la liste:

```markdown
---
name: policy-gradient-trainer
description: 为给定任务生成 REINFORCE / 演员—评论家 / PPO 训练配置，并诊断方差问题。
version: 1.0.0
phase: 9
lesson: 6
tags: [rl, policy-gradient, reinforce]
---

给定环境（离散 / 连续动作、时域、奖励统计），输出：

1. 策略输出头。Softmax（离散）或高斯（连续），并给出参数量。
2. 基线。无基线（普通版本）、运行均值、学习得到的 `V̂(s)`，或 A2C 评论家。
3. 方差控制。默认启用后续回报，给出回报归一化与梯度裁剪值。
4. 熵奖励。系数 β 及衰减调度。
5. 批量大小。每次更新的回合数，以及同策略数据新鲜度约定。

时域超过 500 步时，拒绝使用无基线 REINFORCE。拒绝为连续动作控制使用 softmax 输出头。若 `β = 0` 且观测到策略熵 < 0.1，将该运行标记为熵坍缩。
```

## 练习(Les exercices)

1. **简单。**Utilisation de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne de la ligne
2. **中等。**加入运行平均值基线后再训练, Comparé à la version ordinaire, l'efficacité de l'échantillon et la différence de base
3. **困难。**加入奖励 $\beta \cdot H(\pi)$, le nettoyage $\beta \in \lbrace 0, 0.01, 0.1, 1.0 \rbrace$Où est le meilleur point de repère de cette tâche ?

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 策略梯度（Policy Gradient） | “直接训练策略” | $\nabla J(\theta) = \mathbb{E}[G \cdot \nabla \log \pi_\theta(a \mid s)]$；由对数导数技巧推导。 |
| REINFORCE | “最早的策略梯度算法” | Williams（1992）；蒙特卡洛回报乘以对数策略梯度。 |
| 对数导数技巧（Log-derivative Trick） | “得分函数估计器” | $\nabla P(\tau;\theta) = P(\tau;\theta) \cdot \nabla \log P(\tau;\theta)$；使期望的梯度可计算。 |
| 基线（Baseline） | “方差缩减” | 从 $G$ 中减去任意 $b(s)$；因 $\mathbb{E}[b \cdot \nabla \log \pi] = 0$ 而保持无偏。 |
| 后续回报（Reward-to-go） | “只计未来回报” | 用 $G_t^{\text{from } t}$ 而非完整 $G_0$；正确且方差更低。 |
| 熵奖励（Entropy Bonus） | “鼓励探索” | $+\beta \cdot H(\pi(\cdot \mid s))$ 项防止策略坍缩。 |
| 同策略（On-policy） | “用刚看到的数据训练” | 梯度期望基于当前策略，不能直接复用旧数据。 |
| 优势（Advantage） | “比平均好多少” | $A(s, a) = G(s, a) - V(s)$；带基线 REINFORCE 用来相乘的有符号量。 |

## 延伸阅读(Profondir la lecture)

- [Williams（1992）：用于连接主义强化学习的简单统计梯度跟随算法](https://link.springer.com/article/10.1007/BF00992696)Le projet de loi sur la protection des données
- [Sutton 等（2000）：带函数逼近的强化学习策略梯度方法](https://papers.nips.cc/paper_files/paper/1999/hash/464d828b85b0bed98e80ade0a5c43b0f-Abstract.html): contenant des fonctions plus proches de la modernité.
- [Sutton 与 Barto（2018）：第 13 章，策略梯度方法](http://incompleteideas.net/book/RLbook2020.pdf)Le thème de la formation
- [OpenAI Spinning Up：VPG / REINFORCE](https://spinningup.openai.com/en/latest/algorithms/vpg.html): clar clar clarte de l'enseignement, avec PyTorch 代码
- [Peters 与 Schaal（2008）：使用策略梯度强化学习运动技能](https://homes.cs.washington.edu/~todorov/courses/amath579/reading/PolicyGradient.pdf)Le nombre de personnes qui ont été affectées par la force de réinfortation et la confiance dans le domaine de la politique de la population
