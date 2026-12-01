# 多智能体强化学习(Multi-Agent RL)

> L'hypothèse de l'apprentissage par le renforcement de l'intelligence est que chaque organe est une partie de l'environnement de l'autre, et les deux sont en train de changer.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 9 · 04（Q 学习），阶段 9 · 06（REINFORCE），阶段 9 · 07（演员—评论家）
**Time:** 约 45 分钟

## 问题(Le problème)

L'équipe de football n'est pas, AlphaStar contre StarCraft contre les mains, le marché des équipements intelligents n'est pas, les deux véhicules consultés à travers les quatre routes de stationnement ne sont pas.

Dans chaque ensemble de systèmes intelligents, d'un point de vue de chaque système intelligent, les autres systèmes intelligents font partie de l'environnement. Avec leur apprentissage et leur comportement changeant, l'environnement devient instable. L'état suivant est brisé, car l'état suivant dépend également du choix des autres systèmes intelligents, tandis que leur stratégie change constamment.

Cela détruit la preuve de la méthode de tableau, car Q apprendre à s'assurer d'une dépendance à l'environnement stable.

Les applications de 2026 comprennent les machines, les routes de transport, les équipes de conduite autonome, les simulateurs de marché, les systèmes de modèles de langage multi-intelligents, ainsi que les jeux de plusieurs joueurs intelligents.

## 概念(Le concept)

![四种多智能体强化学习范式：独立学习、集中式评论家、自我对弈、联赛](../assets/marl.svg)

**形式化：马尔可夫博弈（Markov Game）。**C' est la promotion de MDP.$S$、 unité de travail $a = (a_1, \ldots, a_n)$、 transfert $P(s' \mid s, a)$Récompenses pour chaque être intelligent$R_i(s, a, s')$ Pour chaque être intelligent $i$Dans sa propre stratégie .$\pi_i$Pour maximiser son propre rendement, le prix est le même.**完全合作**,零和就是**对抗**, mélangé**一般和**Il y a une autre.

**核心挑战：**

- **非平稳性（Non-stationarity）。**智能体 $i$Je vois$P(s' \mid s, a_i)$En fonction de l'évolution constante.$\pi_{-i}$Il y a une autre.
- **信用分配（Credit Assignment）。**Quand on partage le prix, quel est le corps intelligent qui vient ?
- **探索协调。**Le corps intelligent doit explorer des stratégies de complément mutuel, et non répéter la même exploration.
- **可扩展性。**联合动作空间随 $n$Le nombre de personnes qui ont été tuées
- **部分可观测性。**Chaque corps intelligent ne peut voir que son propre état, tout le monde est caché.

**四种主流范式：**

**1. 独立 Q 学习 / 独立 PPO（Independent Q-learning，IQL；Independent PPO，IPPO）。**Chaque organe intelligent apprend son propre Q ou stratégie, en faisant partie de son environnement. Il est simple, parfois efficace, en particulier en recourant à l'expérience jusqu'à un simple rôle de construction d'un organe intelligent.

**2. 集中式训练、分散式执行（Centralized Training, Decentralized Execution，CTDE）。**Le modèle moderne le plus courant est que chaque être intelligent a sa propre stratégie.$\pi_i$, à la vue locale$o_i$Pour les conditions de mise en œuvre, la mise en œuvre est effectuée de manière décentralisée selon les normes.$Q(s, a_1, \ldots, a_n)$Ê complet état et unité de l'ensemble comme conditions:
- **MADDPG**(Lowe 等,2017): chaque organe intelligent possède un DDPG de critique concentré.
- **COMA**(Foerster 等,2017): utiliser l'effet de l'information, question  If I Modify Select Action $a'$En effet, les récompenses sont nombreuses.
-                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              **MAPPO**- Je suis là .**IPPO**(Yu 等,2022): utilisation de la fonction de valeur concentrée PPO, dans le MARL coopératif de 2026
- **QMIX**(Rashid 等,2018): valeur décomposée,$Q_{\text{tot}}(s, a) = f(Q_1(s, a_1), \ldots, Q_n(s, a_n))$, à l'aide d'un mélange unique.

**3. 自我对弈（Self-play）。**Les deux copies du même corps intelligent se battent l'une l'autre. La stratégie de la main* est la stratégie de mon passé.

**4. 联赛训练（League Play）。**Pour se développer à l'environnement général et / contre l'environnement: conserver l'histoire et les stratégies actuelles, de la ligue à la main et de la formation.

**通信（Communication）。** permettre aux êtres intelligents de s'envoyer des messages$m_i$, adapté à la coopération. Foerster et autres (2016) ont montré que la communication entre les êtres intelligents peut être utilisée de bout en bout.

```figure
f3-marl-orbit
```

## 动手实现(Cachez-le)

Ce cours utilise 6×6 网格世界和两个合作智能体, qui doivent être créés à partir de différents angles, et atteindre le même objectif.`-1`Ils sont tous arrivés .`+10`参见 `code/main.py`Il y a une autre.

### 第 1 步:多智能体环境(Étape 1: l'environnement multi-agent)

```python
class CoopGridWorld:
    def __init__(self):
        self.size = 6
        self.goal = (5, 5)

    def reset(self):
        return ((0, 0), (5, 0))  # two agents

    def step(self, state, actions):
        a1, a2 = state
        new1 = move(a1, actions[0])
        new2 = move(a2, actions[1])
        done = (new1 == self.goal) and (new2 == self.goal)
        reward = 10.0 if done else -1.0
        return (new1, new2), reward, done
```

*联合*动作空间为 `|A|² = 16`, l'état de l'ensemble est de deux positions.

### 第 2 步: Independen Q 学习(Étapes 2: apprentissage indépendant du Q)

Chaque corps intelligent fonctionne son propre Q, en état unifié en clé. Chaque étape choisit ε-gravitation, collecte un transfert commun, réalise un récompense commun à chacun.

```python
def independent_q(env, episodes, alpha, gamma, epsilon):
    Q1, Q2 = defaultdict(default_q), defaultdict(default_q)
    for _ in range(episodes):
        s = env.reset()
        done = False
        while not done:
            a1 = epsilon_greedy(Q1, s, epsilon)
            a2 = epsilon_greedy(Q2, s, epsilon)
            s_next, r, done = env.step(s, (a1, a2))
            if done:
                Q1[s][a1] += alpha * (r - Q1[s][a1])
                Q2[s][a2] += alpha * (r - Q2[s][a2])
                break
            target1 = r + gamma * max(Q1[s_next].values())
            target2 = r + gamma * max(Q2[s_next].values())
            Q1[s][a1] += alpha * (target1 - Q1[s][a1])
            Q2[s][a2] += alpha * (target2 - Q2[s][a2])
            s = s_next
```

Le succès de la mission est étroitement lié à l'objectif, donc il est efficace.

### 第 3 步:集中式 Q 与分解价值更新( Étape 3: Q centralisé avec mise à jour de valeur décomposée)

Pour les mouvements de l'utilisation d'un Q:$Q(s, a_1, a_2)$, selon le partage des récompenses, la mise en œuvre de la sélection décentralisée par la marginalisation:$\pi_i(s) = \arg\max_{a_i} \max_{a_{-i}} Q(s, a_1, a_2)$◊ À la coût de l'espace de travail, en échange de l'ensemble des perspectives.

### 第4 步: Simple Self contre, deux contre intelligents corps

Avec un esprit, deux rôles, entraîner un esprit, A contre B, chaque partie.$K$个回合, va donner le pouvoir de réécrire A à B.

## - Je suis en train de vous dire.

- **非平稳回放。**L'expérience de l'intelligence indépendante est plus difficile à reproduire que celle d'un seul intelligent, car l'ancien transfert est généré par des adversaires déjà passés.
- **信用分配歧义。**长回合后获得共享奖励, difficile à préciser qui a contribué.
- **策略漂移 / 追逐。**Les meilleures réactions des différents organes intelligents vont changer avec les changements de l'autre.
- **通过协调进行奖励投机。**智能体发现设计师没有预期的协同漏洞,如拍卖智能体收到出价零――需要谨慎设计奖励并加入行为约束――
- **探索冗余。**Les deux êtres intelligents explorent le même état, peuvent être mis en place ou récompensés à la différence.
- **联赛循环。**Le seul moyen de résoudre le problème est de se concentrer sur les différents types de problèmes.
- **样本爆炸。** `n`个智能体 × 状态空间 × 联合动作── utiliser la fonction proche, ainsi que décomposer l'espace de mouvement, chaque intelligent corps a une stratégie de sortie de tête──

## 实际应用(Utilisez-le)

2026 années MARL 应用版图:

| 领域 | 方法 | 说明 |
|--------|--------|-------|
| 合作导航 / 操作 | MAPPO / QMIX | CTDE，共享评论家 + 分散式演员。 |
| 双人游戏（国际象棋、围棋、扑克） | 配合 MCTS 的自我对弈（AlphaZero） | 零和，对称训练。 |
| 复杂多人游戏（Dota、StarCraft） | 联赛训练 + 模仿预训练 | OpenAI Five、AlphaStar。 |
| 自动驾驶车队 | CTDE MAPPO / 带注意力的 PPO | 部分观测，可变团队规模。 |
| 拍卖市场 | 博弈论均衡 + 强化学习 | `n` → ∞ 时使用平均场强化学习。 |
| 大语言模型多智能体系统（阶段 16） | 自然语言通信 + 角色条件化 | 强化学习循环位于智能体规划层。 |

En 2026, MARL  croissance la plus rapide est basée sur l'application du modèle de langage: langage modèle intelligents pour la négociation, le débat, la construction de logiciels ⋅ Strong chemical learning体现为*轨迹级*而非词元级输出偏好优化 (en anglais seulement) ⋅

## 交付成果(Envoyez-le)

保存为 `outputs/skill-marl-architect.md`- Le numéro de la liste:

```markdown
---
name: marl-architect
description: 为给定任务选择合适的多智能体强化学习范式，包括 IPPO、CTDE、自我对弈和联赛。
version: 1.0.0
phase: 9
lesson: 10
tags: [rl, multi-agent, marl, self-play]
---

给定一个包含 `n` 个智能体的任务，输出：

1. 范式分类。合作 / 对抗 / 一般和，并说明依据。
2. 算法。IPPO / MAPPO / QMIX / 自我对弈 / 联赛，结合耦合紧密程度和奖励结构说明理由。
3. 信息访问。是否集中式训练，评论家能得到什么全局信息？是否分散式执行？
4. 信用分配。反事实基线、价值分解，或奖励塑形。
5. 探索计划。每个智能体的熵、基于种群的训练，或联赛。

拒绝在紧耦合合作任务中使用独立 Q 学习。拒绝为存在循环风险的一般和任务推荐自我对弈。任何没有固定对手评估的 MARL 流水线都要标记，因为挑选有利的自我对弈数据很常见。
```

## 练习(Les exercices)

1. **简单。**Dans le monde entier, il est possible de faire des exercices indépendants Q apprendre.
2. **中等。**添加协调任务: Seuls deux êtres intelligents sur la même ligne de conduite ont atteint leur objectif.
3. **困难。**Pour MAPPO 风格训练实现集中式评论家, dans les tâches de coordination avec PPO indépendants comparer la vitesse de réception.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 马尔可夫博弈（Markov Game） | “多智能体 MDP” | $(S, A_1, \ldots, A_n, P, R_1, \ldots, R_n)$；每个智能体有自己的奖励。 |
| CTDE | “集中式训练、分散式执行” | 训练时联合评论家，各智能体策略只使用局部观测。 |
| IPPO | “独立 PPO” | 各智能体独立运行 PPO，简单且常被低估的基线。 |
| 多智能体 PPO（Multi-Agent PPO，MAPPO） | “多智能体 PPO” | 以全局状态为条件的集中式价值函数配合 PPO。 |
| QMIX | “单调价值分解” | $Q_{\text{tot}} = f_{\text{monotone}}(Q_1, \ldots, Q_n)$ 允许分散式 argmax。 |
| COMA | “反事实多智能体” | 优势 = 我的 Q 减去对我的动作边缘化后的期望 Q。 |
| 自我对弈（Self-play） | “智能体对战过去的自己” | 单个智能体、两个角色，零和游戏的标准方式。 |
| 联赛训练（League Play） | “种群训练” | 缓存历史策略，从池中采样对手，处理策略循环。 |

## 延伸阅读(Profondir la lecture)

- [Lowe 等（2017）：混合合作竞争环境中的多智能体演员—评论家（MADDPG）](https://arxiv.org/abs/1706.02275)Le récit de la première partie de la série est le suivant:
- [Foerster 等（2017）：反事实多智能体策略梯度（COMA）](https://arxiv.org/abs/1705.08926): pour la répartition des crédits
- [Rashid 等（2018）：QMIX，单调价值函数分解](https://arxiv.org/abs/1803.11485): avec une valeur de décomposition
- [Yu 等（2022）：PPO 在合作多智能体游戏中出人意料的有效性（MAPPO）](https://arxiv.org/abs/2103.01955)Le PPO a été très fort dans le MARL.
- [Vinyals 等（2019）：利用多智能体强化学习达到 StarCraft II 大师水平（AlphaStar）](https://www.nature.com/articles/s41586-019-1724-z): entraînement de grande échelle en Ligue
- [Silver 等（2017）：不借助人类知识掌握围棋（AlphaGo Zero）](https://www.nature.com/articles/nature24270)Le jeu est un jeu de jeu.
- [Sutton 与 Barto（2018）：第 15 章，神经科学；第 17 章，前沿](http://incompleteideas.net/book/RLbook2020.pdf): contenant une brève présentation des nombreux systèmes intelligents, ainsi que des problèmes de déséquilibre de la CTDE.
- [Zhang、Yang 与 Başar（2021）：多智能体强化学习，选择性综述](https://arxiv.org/abs/1911.10635)Le rapport de la Commission sur les mesures de protection des données et les mesures de protection des données a été publié en décembre 2007.
