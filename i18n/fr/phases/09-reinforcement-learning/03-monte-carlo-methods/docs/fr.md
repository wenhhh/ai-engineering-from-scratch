# 蒙特卡洛方法:从完整回合中学习(Métodes de Monte Carlo  Apprendre des épisodes complets)

> Il faut seulement recourir à la méthode de fonctionnement, observer le récit, prendre sa moyenne.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 9 · 01（MDP），阶段 9 · 02（动态规划）
**Time:** 约 75 分钟

## 问题(Le problème)

La planification est très agréable, mais supposons que vous puissiez consulter chaque état et chaque action.$P(s' \mid s, a)$◊ Le monde réel ne satisfait pas à ce point. Les machines ne peuvent pas résoudre la distribution des images de la phase après la phase; les algorithmes de fixation de prix ne peuvent pas résoudre les réactions possibles des clients; le modèle de langage ne peut pas résumer les réponses des mots après la phase.

Vous avez besoin d'une méthode qui puisse être utilisée dans l'environnement.`s_0, a_0, r_1, s_1, a_1, r_2, …, s_T`C'est la méthode de Monte Carlo.

Le changement du DP au MC est important dans la pensée: du modèle connu + de la réserve précise * vers le modèle de trajet + de la moyenne de rendement *. Le décalage s'est accru, mais la portée de l'application s'est considérablement étendue.

## 概念(Le concept)

![蒙特卡洛：执行轨迹、计算回报并取平均；首次访问与每次访问的比较](../assets/monte-carlo.svg)

**一句话概括核心思想：** $V^\pi(s) = \mathbb E_\pi[G_t \mid s_t = s] \approx (1/N) \sum_i G^{(i)}(s)$, parmi lesquels $G^{(i)}(s)$C'est dans la stratégie.$\pi$Suivre $s$后观测到的回报──

**首次访问与每次访问 MC。**Si un réacteur de plusieurs visites $s$, la première visite MC ne compte que les retours après la première visite; chaque visite MC ne compte que tous les visites;. La première visite MC est impartiale; chaque visite MC peut être légèrement impartiale après un cycle limité, car elle rapporte en moyenne le nombre de retours de chaque cycle, et ce nombre peut être lié au retour, mais avec le nombre de visites tendant à être infinis, les deux sont recevables.$V^\pi(s)$ première visite plus facile à analyser,样本独立同分布,iid); chaque visite peut utiliser chaque cycle de plus de données, en pratique, elle est généralement plus rapide.

**增量均值（Incremental Mean）。**无需存储全部回报, seulement besoin de mettre à jour la valeur moyenne de la opération:

```math
V_n(s) = V_{n-1}(s) + (1/n) [G_n - V_{n-1}(s)]
```

整理为 $V_{\text{new}} = V_{\text{old}} + \alpha \cdot (\text{target} - V_{\text{old}})$, parmi lesquels $\alpha = 1/n$- Je suis désolé.$1/n$换成常数步长 $\alpha \in (0, 1)$On peut le suivre .$\pi$ Évaluateur MC non-stable de changement Cette évolution s'est étendue de MC à TD à l'évolution des algorithmes de formation à la forte chimique modernes

**探索现在成为问题。**DP 通过枚举遍历每个状态,MC 只有看到策略访问的状态――如果$\pi$Il est certain que la grande partie de l'espace d'état est inévitable, que l'estimation de la valeur est définitivement nulle.

1. **探索性起点（Exploring Starts）。**Chaque cycle est assuré par un ou plusieurs appareils, mais en pratique, il n'est pas possible de les remettre à un état quelconque.
2. **ε-贪心（ε-greedy）。**Par rapport à l'actuel Q 贪心行动, mais avec probabilité $\epsilon$选择随机动作──渐近地, tous les états 动作对都能得到采样──
3. **离策略 MC（Off-policy MC）。**Dans les stratégies de comportement$\mu$下收集数据,通过重要性采样 (Importance Sampling,IS) 学习目标策略 $\pi$◊ La différence est plus élevée, mais la DQN est connectée et utilise la méthode de la zone de réinstallation de la commande.

**蒙特卡洛控制（Monte Carlo Control）。**像策略代一样执行评估 → 改进 → 评估, mais évaluer en fonction de la façon dont:

1. 运行  référencement$\pi$Je suis en train de faire une réunion.
2. Selon l'observation $Q(s, a)$Il y a une autre.
3. Pour faire$\pi$ devenir par rapport $Q$Leur stratégie est de se faire plaisir.
4. Récapitulatif du processus

Dans des conditions tempérées, chaque visiteur est illimité.$\alpha$满足 Robbins-Monro 条件), à une probabilité de 1 收到 $Q^{\ast}$et $\pi^{\ast}$Il y a une autre.

```figure
epsilon-greedy
```

## 动手实现(Cachez-le)

### 第 1 步: mettre en œuvre le chemin de la vie, obtenir (s, a, r) 列表(Étapes 1: déploiement)

```python
def rollout(env, policy, max_steps=200):
    trajectory = []
    s = env.reset()
    for _ in range(max_steps):
        a = policy(s)
        s_next, r, done = env.step(s, a)
        trajectory.append((s, a, r))
        s = s_next
        if done:
            break
    return trajectory
```

Pas besoin de modèle, juste besoin `env.reset()`et `env.step(s, a)`L'interface et le gymnase sont les mêmes, mais en fait plus précises.

### 第 2 步:反向扫描计算回报(Étapes 2: retour de calcul)

```python
def returns_from(trajectory, gamma):
    returns = []
    G = 0.0
    for _, _, r in reversed(trajectory):
        G = r + gamma * G
        returns.append(G)
    return list(reversed(returns))
```

单次遍历, complexité pour $O(T)$ Retour vers le passé$G_t = r_{t+1} + \gamma G_{t+1}$避免重复求和──

### 第 3 步:首次访问 MC 评估(Étapes 3: évaluation du MC lors de la première visite)

```python
def mc_policy_evaluation(env, policy, episodes, gamma=0.99):
    V = defaultdict(float)
    counts = defaultdict(int)
    for _ in range(episodes):
        trajectory = rollout(env, policy)
        returns = returns_from(trajectory, gamma)
        seen = set()
        for t, ((s, _, _), G) in enumerate(zip(trajectory, returns)):
            if s in seen:
                continue
            seen.add(s)
            counts[s] += 1
            V[s] += (G - V[s]) / counts[s]
    return V
```

3° réaliser le travail central: première visite à l'état de marque, augmentation du nombre de transactions, mise à jour de la valeur moyenne de la circulation.

### 第 4 步:同策略 ε-贪心 MC 控制(Étapes 4: ε-coupard MC contrôle)

```python
def mc_control(env, episodes, gamma=0.99, epsilon=0.1):
    Q = defaultdict(lambda: {a: 0.0 for a in ACTIONS})
    counts = defaultdict(lambda: {a: 0 for a in ACTIONS})

    def policy(s):
        if random() < epsilon:
            return choice(ACTIONS)
        return max(Q[s], key=Q[s].get)

    for _ in range(episodes):
        trajectory = rollout(env, policy)
        returns = returns_from(trajectory, gamma)
        seen = set()
        for (s, a, _), G in zip(trajectory, returns):
            if (s, a) in seen:
                continue
            seen.add((s, a))
            counts[s][a] += 1
            Q[s][a] += (G - Q[s][a]) / counts[s][a]
    return Q, policy
```

### 第 5 步: avec DP 金标准比较(Étape 5: comparer avec le standard d'or DP)

Avec le nombre de fois, tu es toujours là.$V^\pi$En pratique, les résultats de l'évaluation de la MC correspondent à ceux de la deuxième classe.`~0.1`Il y a une autre.

## - Je suis en train de vous dire.

- **无限回合。**MC 要求回合*终止*──如果策略可能无限循环,设置 `max_steps`La limite est que l'on considère que les stratégies de l'état d'esprit dans le monde du net sont souvent superposées, c'est normal, il suffit de s'assurer que la statistique est correcte.
- **方差。**MC utilise le récompense complet.$V(s_0)$La différence de taille est de 4,4%.
- **状态覆盖。**Tout ce que vous devez faire est de vous faire une idée de la situation.
- **非平稳策略。**Si $\pi$发生变化(如 MC 控制),旧回报来自不同策略──常数 α 的 MC 可以处理,样本平均 MC 则不能──
- **离策略重要性采样。**权重  référencement$\pi(a \mid s)/\mu(a \mid s)$沿轨迹相乘,方差随时域爆炸──用决策加权重采样限制它,或改用 TD──

## 实际应用(Utilisez-le)

Utilisation du procédé de montécarlo en 2026:

| 使用场景 | 为什么使用 MC |
|----------|--------|
| 短时域游戏（21 点、扑克） | 回合自然终止，回报明确。 |
| 对已记录策略进行离线评估 | 对存储轨迹的折扣回报取平均。 |
| 蒙特卡洛树搜索（AlphaZero） | 从树叶节点执行 MC 轨迹，引导选择。 |
| 大语言模型强化学习评估 | 对给定策略的采样补全文本计算平均奖励。 |
| PPO 中的基线估计 | 优势目标 $A_t = G_t - V(s_t)$ 使用 MC 的 $G_t$。 |
| 强化学习教学 | 最简单且确实有效的算法，去掉自举即可看清核心。 |

现代深度强化学习算法 (PPO、SAC) par le biais de$n$步回报或广义优势估计 (GAE), entre la valeur de l'estimation généralisée de l'avantage, dans le pur MC, et la valeur de la TD, dans le pur TD, dans le seul processus de réalisation.

## 交付成果(Envoyez-le)

保存为 `outputs/skill-mc-evaluator.md`- Le numéro de la liste:

```markdown
---
name: mc-evaluator
description: 通过蒙特卡洛轨迹评估策略，生成收敛报告，并在可用时与 DP 比较。
version: 1.0.0
phase: 9
lesson: 3
tags: [rl, monte-carlo, evaluation]
---

给定一个环境（按回合运行，提供 reset+step API）和一个策略，输出：

1. 方法。首次访问还是每次访问 MC，并说明理由。
2. 回合预算。目标回合数、方差诊断、预期标准误差。
3. 探索计划。ε 调度（如需要）或探索性起点。
4. 金标准比较。表格任务使用 DP 最优 V*；否则使用 Q 学习 / PPO 基线提供的界。
5. 终止检查。最大步数限制、超时、非终止轨迹的处理方式。

没有有限时域上限时，拒绝对非回合式任务运行 MC。对于表格任务，每个状态不足 100 个回合时拒绝报告 V^π 估计。将动作方差为零的策略标记为探索风险。
```

## 练习(Les exercices)

1. **简单。**Dans le monde entier, la première visite de la stratégie de 4×4 网格 实现均随机策略 MC 评估──运行 10,000 回合,绘画 $V(0,0)$ avec la courbe de variation des nombres,并与 DP 答案比较
2. **中等。**取 $\epsilon \in \lbrace 0.01, 0.1, 0.3 \rbrace$实现 ε-贪心 MC 控制,比较20 000 回合后的平均回报──曲线是什么形状?偏差方差权衡体现在在哪里?
3. **困难。**通过重要采样实现*离策略* MC: 在均随机策略 $\mu$La collecte de données, la détermination des estimations, la meilleure stratégie $\pi$$V^\pi$◊ Comparer à la normale IS ̊ décider IS ̊ avec le pouvoir IS ̊ quel est le plus bas différent ?

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 蒙特卡洛（Monte Carlo） | “随机采样” | 对来自分布的独立同分布样本取平均以估计期望。 |
| 回报（Return）$G_t$ | “未来奖励” | 从步骤 $t$ 到回合结束的折扣奖励总和：$\sum_{k\ge 0} \gamma^k r_{t+k+1}$。 |
| 首次访问 MC（First-visit MC） | “每个状态只计一次” | 只有回合中的首次访问对价值估计有贡献。 |
| 每次访问 MC（Every-visit MC） | “使用所有访问” | 每次访问都计入，有限样本下略有偏差，极限下一致，且样本效率更高。 |
| ε-贪心（ε-greedy） | “探索噪声” | 以概率 $1-\epsilon$ 选贪心动作，以概率 $\epsilon$ 选随机动作。 |
| 重要性采样（Importance Sampling） | “纠正从错误分布采样的影响” | 用 $\pi(a \mid s)/\mu(a \mid s)$ 的乘积对回报重新加权，从 $\mu$ 的数据估计 $V^\pi$。 |
| 同策略（On-policy） | “从自己的数据学习” | 目标策略 = 行为策略。例如普通 MC、PPO、SARSA。 |
| 离策略（Off-policy） | “从别人的数据学习” | 目标策略 ≠ 行为策略。例如重要性采样 MC、Q 学习、DQN。 |

## 延伸阅读(Profondir la lecture)

- [Sutton 与 Barto（2018）：第 5 章，蒙特卡洛方法](http://incompleteideas.net/book/RLbook2020.pdf)Le livre de la Bible
- [Singh 与 Sutton（1996）：使用替换资格迹的强化学习](https://link.springer.com/article/10.1007/BF00114726): première visite et analyse de chaque visite.
- [Precup、Sutton、Singh（2000）：用于离策略策略评估的资格迹](http://incompleteideas.net/papers/PSS-00.pdf)Le système de gestion des risques est un système de gestion des risques.
- [Mahmood 等（2014）：用于离策略学习的加权重要性采样](https://arxiv.org/abs/1404.6362)Le taux de déficit est de 0,5% en moyenne.
- [Tesauro（1995）：TD-Gammon，自学型双陆棋程序](https://dl.acm.org/doi/10.1145/203330.203343)Le premier grand test de démonstration MC/TD de l'autosuffisance au niveau supérieur à l'humain, est la première étape de la deuxième moitié de tout le programme.
