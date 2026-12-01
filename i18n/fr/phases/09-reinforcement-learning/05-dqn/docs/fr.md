# La profondeur de Q 网络

> En 2013, Mnih utilise un seul réseau de Q apprendre à utiliser des images originales, et sur sept versions d'Atari, il bat tous les types de jeu classiques de force et de force. En 2015, il est étendu à 49 versions et publié dans Nature, ouvrant la période de force et de force.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 3 · 03（反向传播），阶段 9 · 04（Q 学习、SARSA）
**Time:** 约 75 分钟

## 问题(Le problème)

Le tableau Q nécessite des caractéristiques pour chaque état (Q) et pour chaque état (Q) de la carte. Il y a environ 1043 états, une image Atari avec 210×160×3 = 100 800 caractéristiques.

La solution est évidente: utiliser le réseau neuronal.$Q(s, a; \theta)$替代 Q 表──但这点花了几十年才实现──简单地把函数逼近用于 Q 学习,会在致命三要素(Deadly Triad) 下发散:函数逼近 +自举 + 离策略学习──Mnih 等(2013、2015) a trouvé trois techniques d'ingénierie de formation stable:

1. **经验回放（Experience Replay）** éliminer les liens entre les transferts
2. **目标网络（Target Network）**结自举目标──
3. **奖励裁剪（Reward Clipping）**La taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille

La première fois que le DQN d'Atari a permis à la même structure, le même ensemble de superparamètres à partir de la même image originale, de résoudre plusieurs dizaines de problèmes de contrôle, toutes les profondes expériences de renforcement chimique, y compris le DDQN, Rainbow, Dueling, Distribution, R2D2 Agent57, ont été construites sur ces trois techniques.

## 概念(Le concept)

![DQN 训练循环：环境、回放缓冲区、在线网络、目标网络、贝尔曼 TD 损失](../assets/dqn.svg)

**目标。**DQN  perdue en un seul pas sur la fonction Q 

```math
L(\theta) = \mathbb{E}_{(s,a,r,s') \sim D}[ (r + \gamma \max_{a'} Q(s', a'; \theta^-) - Q(s, a; \theta))^2 ]
```

$\theta$= On se retrouve sur le net, chaque étape passe par la progression.$\theta^-$= 目标网络, périodique de $\theta$Il est aussi possible de faire une commande de la même manière.$D$= 存储历史转移的回放缓冲区──

**按重要性排序的三个技巧：**

**经验回放。**Utilisation de l'environnement`~10⁶`条转移, chaque étape de formation est proportionnelle au temps en prenant une petite quantité. Ceci rompt la relation de temps, car la continuité est presque la même; permet au réseau de répéter des transferts de récompense rares; élimine également la relation de renouvellement de la continuité.

**目标网络。**Dans l'équation de Berlin, les deux côtés utilisent le même réseau.$Q(\cdot; \theta)$, permettra au but de se déplacer à chaque mise à jour, équivalant à suivre son propre cours. La solution est de conserver le deuxième réseau de contrôle.$Q(\cdot; \theta^-)$❖ Chaque groupe$C$步复制 $\theta \to \theta^-$La mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à jour de la mise à la mise à jour de la mise à la mise à jour de la mise à jour de la mise à la mise à la mise à jour de la mise à la mise à jour de la mise à la mise à jour de la mise à la mise à la mise à la mise à jour de l' à la mise à la mise à la mise à jour de la mise à la mise à la mise à la mise à jour de la mise à la mise à jour.$\theta^- \leftarrow \tau \theta + (1-\tau) \theta^-$(DDPG、SAC usage) est un type de variation plus lisse.

**奖励裁剪。**Atari  La taille des récompenses est de 1 à plus de 1000 ∞$\lbrace-1, 0, +1 \rbrace$Il est également possible de prévenir un certain degré de domination des jeux.

**双重 DQN（Double DQN）。**Hasselt(2016) Modifier le décalage maximal: avec le réseau en ligne* sélection*动作, avec le objectif réseau* évaluation*动作。

```math
\text{target} = r + \gamma Q(s', \arg\max_{a'} Q(s', a'; \theta); \theta^-)
```

Il est remplacé directement, l'effet est plus stable et mieux.

**其他改进（Rainbow，2017）：**优先回放(更多采样高 TD 误差转移) 、对偶架构(独立的$V(s)$Et les résultats de la recherche sont les suivants:

```figure
f3-dqn-stability
```

## 动手实现(Cachez-le)

Le code ici est uniquement utilisé par la base de données standard, sans numpy. Nous utilisons dans le monde le seul système de perception de couches multi-couches écrites à la main dans le micro type de réseau continu.

### 第 1 步:回放缓冲区(Étapes 1: tampon de répétition)

```python
class ReplayBuffer:
    def __init__(self, capacity):
        self.buf = []
        self.capacity = capacity
    def push(self, s, a, r, s_next, done):
        if len(self.buf) == self.capacity:
            self.buf.pop(0)
        self.buf.append((s, a, r, s_next, done))
    def sample(self, batch, rng):
        return rng.sample(self.buf, batch)
```

Atari utilise environ 106 appareils, en comparaison avec le DQN original.

### 第2 步: micro type Q 网络, manuscrit MLP(Étapes 2: un petit réseau Q)

```python
class QNet:
    def __init__(self, n_in, n_hidden, n_actions, rng):
        self.W1 = [[rng.gauss(0, 0.3) for _ in range(n_in)] for _ in range(n_hidden)]
        self.b1 = [0.0] * n_hidden
        self.W2 = [[rng.gauss(0, 0.3) for _ in range(n_hidden)] for _ in range(n_actions)]
        self.b2 = [0.0] * n_actions
    def forward(self, x):
        h = [max(0.0, sum(w * xi for w, xi in zip(row, x)) + b) for row, b in zip(self.W1, self.b1)]
        q = [sum(w * hi for w, hi in zip(row, h)) + b for row, b in zip(self.W2, self.b2)]
        return q, h
```

Il s'agit de la première partie de la série.

### 第 3 步:DQN 更新(Étapes 3: la mise à jour du DQN)

```python
def train_step(online, target, batch, gamma, lr):
    grads = zeros_like(online)
    for s, a, r, s_next, done in batch:
        q, h = online.forward(s)
        if done:
            y = r
        else:
            q_next, _ = target.forward(s_next)
            y = r + gamma * max(q_next)
        td_error = q[a] - y
        accumulate_grads(grads, online, s, h, a, td_error)
    apply_sgd(online, grads, lr / len(batch))
```

Sa structure est la même que celle du Q de la quatrième classe, avec seulement deux points de différence:$Q(\cdot; \theta)$Contrast vers la diffusion, et non vers l'indexation;$Q(\cdot; \theta^-)$Il y a une autre.

### 第 4 步: cycle extérieur 步4: la boucle extérieure)

Chaque fois que vous êtes là,$Q(\cdot; \theta)$ adopter ε-贪心动作, sera transféré dans la région de la réparation, échantillon de petite quantité, effectuer une fois la mise à jour de la température,并定期同步 $\theta^- \leftarrow \theta$模式如下:

```python
for episode in range(N):
    s = env.reset()
    while not done:
        a = epsilon_greedy(online, s, epsilon)
        s_next, r, done = env.step(s, a)
        buffer.push(s, a, r, s_next, done)
        if len(buffer) >= batch:
            train_step(online, target, buffer.sample(batch), gamma, lr)
        if steps % sync_every == 0:
            target = copy(online)
        s = s_next
```

Dans le monde entier, environ 500 circuits intelligents utilisent un réseau de 16 dimensions uniques pour apprendre à utiliser la meilleure stratégie possible.

## - Je suis en train de vous dire.

- **致命三要素。**函数逼近 + 离策略 + 自举可能发散──DQN Utilisez le but du réseau et le rétablissement de la réaction, les deux ne doivent pas être déplacés──
- **探索。**ε ∞ doit diminuer, généralement de 1,0 ∞ à 0,01 ∞ pendant le processus d'entraînement, ce qui rend Q ∞ à la région locale.
- **高估。**Pour les questions de bruit`max`L'environnement de production a toujours utilisé le double DQN.
- **奖励尺度。**Pour la réduction ou la réduction des primes, la taille des échelles est proportionnelle à la taille des primes.
- **回放缓冲区冷启动。**缓冲区积累数千条转移后再训练――au début, seulement une vingtaine de échantillons sur la échelle entraîneraient une suradaptation――
- **目标同步频率。**过频约等于没有目标网络;过疏约等于使用陈旧目标──Atari DQN 每10,000 环境步骤同步──经验规则是每训时域的约1/100 同步一次──
- **观测预处理。**Atari DQN 堆叠 4                                                                                                                                                                                                                                                           

## 实际应用(Utilisez-le)

En 2026, le DQN est rarement la méthode la plus avancée, mais reste une base de référence pour les algorithmes stratégiques:

| 任务 | 首选方法 | 为什么不直接用 DQN？ |
|------|------------------|--------------|
| 类 Atari 的离散动作任务 | Rainbow DQN 或 Muesli | 框架相同，技巧更多。 |
| 连续控制 | SAC / TD3（阶段 9 · 07） | DQN 没有策略网络。 |
| 同策略 / 高吞吐量 | PPO（阶段 9 · 08） | 无需回放缓冲区，更易扩展。 |
| 离线强化学习 | CQL / IQL / Decision Transformer | 保守的 Q 目标，避免自举失控。 |
| 大型离散动作空间（推荐系统） | 带动作嵌入的 DQN，或 IMPALA | DQN 可用，配套改进很重要。 |
| 大语言模型强化学习 | PPO / GRPO | 面向序列而非单步，损失不同。 |

Ces expériences peuvent encore être déplacées. Le retour et le ciblage du réseau apparaissent dans le SAC, TD3, DDPG, SAC-X, AlphaZero, dans l'auto-resistance et dans tous les méthodes d'apprentissage de la force chimique hors ligne.

## 交付成果(Envoyez-le)

保存为 `outputs/skill-dqn-trainer.md`- Le numéro de la liste:

```markdown
---
name: dqn-trainer
description: 为离散动作强化学习任务生成 DQN 训练配置，包括缓冲区、目标同步、ε 调度与奖励裁剪。
version: 1.0.0
phase: 9
lesson: 5
tags: [rl, dqn, deep-rl]
---

给定一个离散动作环境（观测形状、动作数、时域、奖励尺度），输出：

1. 网络。架构（MLP / CNN / Transformer）、特征维度、深度。
2. 回放缓冲区。容量、小批量大小、预热样本数。
3. 目标网络。同步策略，每 C 步硬更新，或使用 τ 软更新。
4. 探索。ε 初值、终值、调度长度。
5. 损失。Huber 或均方误差（Mean Squared Error，MSE），梯度裁剪值，奖励裁剪规则。
6. 双重 DQN。默认开启，除非有明确理由禁用。

拒绝交付没有目标网络、没有回放缓冲区或 ε 恒为 1 的 DQN。拒绝连续动作任务，转用 SAC / TD3。若奖励范围超过单步均值的 10 倍，标记为需要裁剪或尺度归一化。
```

## 练习(Les exercices)

1. **简单。**运行  référencement`code/main.py`, tracer la courbe de chaque cycle de répartition.
2. **中等。**禁用目标网络, dans les deux côtés de l'objectif de Berlin, l'utilisation du réseau en ligne.
3. **困难。**添加双重 DQN: 在线网络选择 `argmax a'`, objectif de réseau évaluation. Dans le monde, le réseau avec un prix pour le bruit a été utilisé à 1000 fois, comparé à l'activation et à l'arrêt du double DQN,`Q(s_0, best_a)`Par rapport à la réalité$V^{\ast}(s_0)$Les différences

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 深度 Q 网络（DQN） | “深度 Q 学习” | 使用神经 Q 函数、回放缓冲区和目标网络的 Q 学习。 |
| 经验回放（Experience Replay） | “打乱的转移” | 每次梯度更新都从环形缓冲区均匀采样，以消除数据相关性。 |
| 目标网络（Target Network） | “冻结自举” | 周期性复制 Q 并用于贝尔曼目标，稳定训练。 |
| 致命三要素（Deadly Triad） | “强化学习为何发散” | 函数逼近 + 自举 + 离策略 = 没有收敛保证。 |
| 双重 DQN（Double DQN） | “修复最大化偏差” | 在线网络选动作，目标网络评估动作。 |
| 对偶 DQN（Dueling DQN） | “V 和 A 输出头” | 分解 Q = V + A - mean(A)；输出相同，梯度流更好。 |
| Rainbow | “所有技巧” | 集 DDQN、PER、对偶架构、n 步、噪声网络及分布建模于一体。 |
| 优先经验回放（Prioritized Experience Replay，PER） | “优先回放” | 按 TD 误差幅度成比例采样转移。 |

## 延伸阅读(Profondir la lecture)

- [Mnih 等（2013）：使用深度强化学习玩 Atari](https://arxiv.org/abs/1312.5602)Le programme de formation en profondeur est lancé en 2013 par NeurIPS.
- [Mnih 等（2015）：通过深度强化学习实现人类水平控制](https://www.nature.com/articles/nature14236): publié dans Nature 的 49 游戏 DQN 论文。
- [Hasselt、Guez、Silver（2016）：采用双 Q 学习的深度强化学习](https://arxiv.org/abs/1509.06461)Je suis désolé.
- [Wang 等（2016）：对偶网络架构](https://arxiv.org/abs/1511.06581)Pour une fois,
- [Hessel 等（2018）：Rainbow，组合深度强化学习改进](https://arxiv.org/abs/1710.02298): superpâge de diverses techniques
- [Sutton 与 Barto（2018）：第 9 章，带函数逼近的同策略预测](http://incompleteideas.net/book/RLbook2020.pdf)Le but de la DQN est de contrôler le réseau et de réinitialiser le référencement.
- [CleanRL 的 DQN 实现](https://docs.cleanrl.dev/rl-algorithms/dqn/)Le document de recherche de la formation de la formation de formation de la formation de formation de la formation de formation de la formation de formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation
