# Markoff processus de décision ∆ état ∆ action et récompense ∆ MDPs, États, actions et récompenses)

> Le processus de décision de Markov (MDP) est composé de cinq parties: état, action, transfert, récompense et réduction.

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 1 · 06（概率与分布），阶段 2 · 01（机器学习分类）
**Time:** 约 45 分钟

## 问题(Le problème)

Vous écrivez un cycle de rédaction de l'instrumentation de jeu, de l'équipe de planification des stocks, de la gestion des transactions intelligentes, de l'agent, ou de l'optimisation des stratégies de proximité du modèle de rédaction de l'optimisation de la politique proximale, de l'optimisation des politiques publiques.

监督学习(Apprentissage supervisé) fournir `(x, y)`样本对,要求你适用函数──强化学习不提供标签,只提供连续状态──你采取的动作和标量奖励──这步棋赢了吗?补货决策省钱了吗?交易利了吗?大语言模型(Large Language Model,LLM)刚生成的词元(Token)

Il faut d'abord formaliser ce flux de données, pour apprendre de là-bas. Il faut voir ce qu'il a fait et ce qu'il a produit ensuite. Il faut être un objet d'analyse qui peut être approfondi.

## 概念(Le concept)

![马尔可夫决策过程：状态、动作、转移、奖励、折扣因子](../assets/mdp.svg)

**五个组成对象。**

- **状态（State）** $S$Le jeu de cartes est un jeu de cartes, le jeu de cartes est un jeu de cartes, le jeu de cartes est un jeu de cartes, le jeu de cartes est un jeu de cartes, le jeu de cartes est un jeu de cartes, le jeu de cartes est un jeu de cartes, le jeu de cartes est un jeu de cartes, le jeu de cartes est un jeu de cartes, le jeu de cartes est un jeu de cartes, le jeu de cartes, le jeu de cartes, le jeu de cartes, le jeu de cartes, le jeu de cartes, le jeu de cartes, le jeu de cartes, le jeu de cartes, le jeu de cartes, le jeu de cartes, le jeu de cartes, le jeu de cartes, le jeu de cartes, le jeu de cartes, le jeu de cartes, le jeu de cartes, le jeu de cartes, etc.
- **动作（Action）** $A$: Opération de choix, comme le déplacement à droite, le déplacement à gauche, le déplacement à pied, ou la sortie d'un mot.
- **转移（Transition）** $P(s' \mid s, a)$: donné état$s$Et les mouvements$a$后,下一状态的分布──国际象棋中是确定性的,库存问题中是随机的,大语言模型解码中几乎确定──
- **奖励（Reward）** $R(s, a, s')$Les résultats de l'enquête ont été obtenus par l'Agence de l'information sur les résultats de l'enquête.
- **折扣因子（Discount）** $\gamma \in [0, 1)$Le pouvoir de la récompense future par rapport au pouvoir de la récompense actuelle.$\gamma = 0.99$Pour une durée d'environ 100 étapes,$\gamma = 0.9$Pour une durée d'environ 10 étapes.

**马尔可夫性质（Markov Property）** $P(s_{t+1} \mid s_t, a_t) = P(s_{t+1} \mid s_0, a_0, \ldots, s_t, a_t)$Le futur ne dépend que de l'état actuel. Si le problème n'existe pas, le problème est défini par l'état, et non par le processus lui-même.

**策略与回报（Policies and Returns）。** stratégies $\pi(a \mid s)$L'état de l'émission sera défini en termes de distribution.$G_t = r_t + \gamma r_{t+1} + \gamma^2 r_{t+2} + \ldots$Le prix de la récompense est le prix total des réductions.$V^\pi(s) = \mathbb{E}[G_t \mid s_t = s]$C'est dans la stratégie.$\pi$Je suis là .$s$Événement de l'espérance de retour │$Q^\pi(s, a) = \mathbb{E}[G_t \mid s_t = s, a_t = a]$L'analyse de la performance de l'équipe de formation est basée sur des données de performance.$\pi$Il y a une autre.

**贝尔曼方程（Bellman Equations）。**Tout le contenu de cette phase est utilisé par le formulaire de déséquilibres suivant:

```math
\begin{aligned}
V^\pi(s) &= \sum_a \pi(a \mid s) \sum_{s', r} P(s', r \mid s, a) [r + \gamma V^\pi(s')] \\
Q^\pi(s, a) &= \sum_{s', r} P(s', r \mid s, a) [r + \gamma \sum_{a'} \pi(a' \mid s') Q^\pi(s', a')]
\end{aligned}
```

Ils s'attendent à ce que le retour soit décomposé en récompense de cette étape, en plus de la valeur de réduction de l'état de réalisation, constituant une relation de retour.

```figure
discount-horizon
```

## 动手实现(Cachez-le)

### 第 1 步: MDP déterministe de type mineur

Construire un monde 4×4 网格世界: intelligent corps de gauche sur le coin évolue, droite sur le coin inférieur pour le bout, chaque étape récompense pour -1,动作集合为 `{up, down, left, right}`参见 `code/main.py`Il y a une autre.

```python
GRID = 4
TERMINAL = (3, 3)
ACTIONS = {"up": (-1, 0), "down": (1, 0), "left": (0, -1), "right": (0, 1)}

def step(state, action):
    if state == TERMINAL:
        return state, 0.0, True
    dr, dc = ACTIONS[action]
    r, c = state
    nr = min(max(r + dr, 0), GRID - 1)
    nc = min(max(c + dc, 0), GRID - 1)
    return (nr, nc), -1.0, (nr, nc) == TERMINAL
```

Il est également possible de décrire la situation de l'environnement dans lequel il se trouve.

### 第2 步: mettre en œuvre un plan de stratégie

La stratégie est une fonction de la répartition de l'état à l'action. La plus simple est la stratégie moyenne.

```python
def uniform_policy(state):
    return {a: 0.25 for a in ACTIONS}

def rollout(policy, max_steps=200):
    s, total, steps = (0, 0), 0.0, 0
    for _ in range(max_steps):
        a = sample(policy(s))
        s, r, done = step(s, a)
        total += r
        steps += 1
        if done:
            break
    return total, steps
```

Sur ce tableau de 4×4, le retour moyen est de -60 à -80; le meilleur retour est de -6 (() le long du chemin le plus court vers le bas, vers la droite)).

### 3ème étape: calcul précis par l' équation de Berlin`V^π`(Étapes 3: évaluation exacte de Bellman)

Pour les petits MDP, l'équation de Berlin est un équation de l'état, l'expectative de calcul, qui dure jusqu'à ce que la valeur ne change plus.

```python
def policy_evaluation(policy, gamma=0.99, tol=1e-6):
    V = {s: 0.0 for s in all_states()}
    while True:
        delta = 0.0
        for s in all_states():
            if s == TERMINAL:
                continue
            v = 0.0
            for a, pi_a in policy(s).items():
                s_next, r, _ = step(s, a)
                v += pi_a * (r + gamma * V[s_next])
            delta = max(delta, abs(v - V[s]))
            V[s] = v
        if delta < tol:
            return V
```

C'est le premier algorithme du matériel de Sutton et Barto, et la base théorique de tous les méthodes de formation en chimique ultérieures.

### La première étape:`γ`est un hyperparamètre significatif)

Il y a des limites à ce que vous faites.$1 / (1 - \gamma)$Il y a une autre.$\gamma = 0.9$→ 10 步;$\gamma = 0.99$→ 100 步;$\gamma = 0.999$→ 1000 étapes

过低会让智能体只顾眼前;过高则使信用分配 (Crédit attribution) augmenter le bruit, car de nombreuses étapes précoces ont un impact commun sur les récompenses de loin à venir.$\gamma = 1$, parce que le référencement est court et il y a un bord.`0.95–0.99`,长时域策略游戏使用 `0.999`Il y a une autre.

## - Je suis en train de vous dire.

- **非马尔可夫状态。**Si la décision nécessite une troisième observation récente, le statut就不能只有当前观测──解决方法:堆叠(Atari 上的DQN 堆叠 4 ),或使用循环状态(对观测应用LSTM/GRU)──
- **稀疏奖励（Sparse Rewards）。**Dans un grand espace d'état, il est presque impossible de savoir comment donner des récompenses en vainquant.
- **奖励投机（Reward Hacking）。**优化代理奖励往往会产生异常行为──OpenAI's racing boat智能体不断转圈收集道具,而不完成比赛──务必根据目标结果定义奖励,而不是根据替代指标──
- **折扣因子设定错误。**无限时域任务中使用 $\gamma = 1$L'utilisation de tous les prix est limitée.$\gamma < 1$Je suis là.
- **奖励尺度（Reward Scale）。**{+100, -100} Avec {+1, -1} pour les mêmes stratégies de traitement, mais avec des écarts de la taille.`[-1, 1]`Il y a une autre.

## 实际应用(Utilisez-le)

La technologie de 2026 est d'abord regroupée en MDP:

| 场景 | 状态 | 动作 | 奖励 | γ |
|-----------|-------|--------|--------|---|
| 控制（移动、操作） | 关节角度 + 速度 | 连续力矩 | 按任务塑形 | 0.99 |
| 游戏（国际象棋、围棋、扑克） | 棋盘 + 历史 | 合法走法 | 胜利=+1 / 失败=-1 | 1.0（有限时域） |
| 库存 / 定价 | 库存 + 需求 | 订货量 | 收入 - 成本 | 0.95 |
| 大语言模型的 RLHF | 上下文词元 | 下一个词元 | 结束时奖励模型评分 | 1.0（每回合约 200 个词元） |
| 用于推理过程的 GRPO | 提示词 + 部分回答 | 下一个词元 | 结束时验证器给出 0/1 | 1.0 |

Avant de rédiger un cycle de formation, écrivez d'abord ces cinq composants. La plupart des problèmes de formation à la force chimique ne fonctionnent pas.

## 交付成果(Envoyez-le)

保存为 `outputs/skill-mdp-modeler.md`- Le numéro de la liste:

```markdown
---
name: mdp-modeler
description: 根据任务描述生成马尔可夫决策过程规范，并在训练前标出建模风险。
version: 1.0.0
phase: 9
lesson: 1
tags: [rl, mdp, modeling]
---

给定一个任务（控制 / 游戏 / 推荐 / 大语言模型微调），输出：

1. 状态。给出精确的特征向量或张量规范，论证马尔可夫性质。
2. 动作。给出离散集合或连续范围，以及维度。
3. 转移。说明是确定性的、具有已知模型的随机转移，还是仅可采样。
4. 奖励。给出函数与来源，区分稀疏奖励与塑形奖励、终止奖励与逐步奖励。
5. 折扣因子。给出数值，并解释所选时域的依据。

如果状态不满足马尔可夫性质，且未明确说明采用帧堆叠或循环状态，则拒绝交付该 MDP。拒绝任何未按目标结果定义的奖励。标出无限时域任务中的任何 `γ ≥ 1.0`。若奖励范围超过典型单步奖励的 100 倍，标记为潜在的梯度爆炸来源。
```

## 练习(Les exercices)

1. **简单。**Dans le`code/main.py`En effet, les résultats de la recherche ont été très positifs, et la situation de la recherche a été très critiquée.
2. **中等。**Pour les stratégies de l'économie$\gamma \in \lbrace 0.5, 0.9, 0.99 \rbrace$,运行 `policy_evaluation` seront leurs propres `V`打印为4×4 网格, explique pourquoi $\gamma$En plus, la valeur de l'état est en hausse plus rapidement.
3. **困难。**Le monde se transforme en environnement au hasard: chaque mouvement en probabilité$p = 0.1$滑向相邻方向── réévaluer la stratégie de la même manière──`V[start]`- C'est bon ou c'est mauvais ?

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 马尔可夫决策过程（MDP） | “强化学习问题设定” | 满足马尔可夫性质的元组 $(S, A, P, R, \gamma)$。 |
| 状态（State） | “智能体看到什么” | 在所选策略类下描述未来动态的充分统计量。 |
| 策略（Policy） | “智能体的行为” | 条件分布 $\pi(a \mid s)$ 或确定性映射 $s \to a$。 |
| 回报（Return） | “总奖励” | 从当前步骤起的折扣总和 $\sum \gamma^t r_t$。 |
| 价值（Value） | “状态有多好” | 在 $\pi$ 下从 $s$ 出发的期望回报。 |
| 动作价值（Q-value） | “动作有多好” | 在 $\pi$ 下从 $s$ 出发、首个动作取 $a$ 时的期望回报。 |
| 贝尔曼方程（Bellman Equation） | “动态规划递推” | 将价值 / Q 值分解为单步奖励与后继状态折扣价值之和的不动点关系。 |
| 折扣因子（Discount）$\gamma$ | “未来与当前的权衡” | 远期奖励的几何权重；有效时域为 $\approx 1/(1-\gamma)$。 |

## 延伸阅读(Profondir la lecture)

- [Sutton 与 Barto（2018）：《强化学习导论》，第 2 版](http://incompleteideas.net/book/RLbook2020.pdf)Le premier chapitre explique l'hypothèse de récompense, qui est la base de chaque cours suivant.
- [Bellman（1957）：《动态规划》](https://press.princeton.edu/books/paperback/9780691146683/dynamic-programming): source de l'équation de Berlin
- [OpenAI Spinning Up：第 1 部分，关键概念](https://spinningup.openai.com/en/latest/spinningup/rl_intro.html)Le programme de formation de la MDP est présenté sous forme de cours de formation en formation professionnelle.
- [Puterman（2005）：《马尔可夫决策过程》](https://onlinelibrary.wiley.com/doi/book/10.1002/9780470316887): référence dans le domaine de la gestion des projets de développement et des méthodes de recherche de solutions précises
- [Littman（1996）：《序贯决策算法》（博士论文）](https://cs.brown.edu/media/filer_public/d1/a6/d1a6f66a-289a-4b81-9596-417114843489/littman.pdf)Le programme de développement de l'économie de marché (MDP) est un exemple de développement de l'économie de marché.
