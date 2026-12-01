# 动态规划:策略代与价值代(Programmerie dynamique  Iteration de politique et Iteration de valeur)

> 动态规划(Dynamic Programming,DP)就像提前知道答案线索的强化学习: la fonction de transfert et la fonction de récompense ont été données, il suffit de répéter le procédé de Berlin jusqu'à ce que $V$Ou $\pi$Il est tout basé sur des méthodes qui s'efforcent de se rapprocher de la base.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 9 · 01（马尔可夫决策过程）
**Time:** 约 75 分钟

## 问题(Le problème)

Vous avez un modèle connu MDP, vous pouvez demander à l'état$P(s' \mid s, a)$et $R(s, a, s')$◊ Le gestionnaire de stockage sait la distribution des besoins, le jeu de cartes a une certaine transfert, le monde n'a besoin que de quatre lignes de Python.

无模型强化学习(Model-free RL), comme Q 学习、PPO 和 REINFORCE, est pourtant sans modèle, capable seulement de concevoir des situations environnementales. Mais avec des modèles, le planning d'évolutions offre des méthodes plus rapides et meilleures. Bellman a conçu ces méthodes en 1957 et elles définissent encore des normes de validité: on dit que la meilleure stratégie de ce MDP est la stratégie de retour au DP.

Les résultats de la recherche de la recherche de données sur les données de l'étude de l'environnement (en anglais seulement) sont les suivants:$V^{\ast}(s_0)$Les résultats de l'étude sont en grande différence avec les résultats de la recherche de recherche. Les résultats de l'étude de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche de recherche

## 概念(Le concept)

![策略迭代与价值迭代的并列比较](../assets/dp.svg)

**两种算法，都是贝尔曼方程的不动点迭代。**

**策略迭代（Policy Iteration）。**交替执行两步,直到策略不再改变──

1. * évaluer:* 给定策略 $\pi$, Répondre à l'application$V(s) \leftarrow \sum_a \pi(a \mid s) \sum_{s',r} P(s',r \mid s,a) [r + \gamma V(s')]$jusqu'à ce que tu le saisisses.$V^\pi$Il y a une autre.
2. *改进:* 给定 $V^\pi$,令 $\pi$ devenir par rapport $V^\pi$Le plan de l'économie$\pi(s) \leftarrow \arg\max_a \sum_{s',r} P(s',r \mid s,a) [r + \gamma V(s')]$Il y a une autre.

Il y a une garantie, parce que chaque fois que vous faites des améliorations, vous devez le garder.$\pi$Il faut changer, ou faire un certain état.$V^\pi$严格增加; b) 确定性策略的空间是有限的──即便状态空间很大,通常也只需要大约520次外层代──

**价值迭代（Value Iteration）。**L'évaluation et l'amélioration seront combinées en une seule série de analyses, en appliquant l'équation de Berlin* optimale*:

```math
V(s) \leftarrow \max_a \sum_{s',r} P(s',r \mid s,a) [r + \gamma V(s')]
```

Récapituler jusqu' à $\max_s \lvert V_{\text{new}}(s) - V(s) \rvert < \epsilon$■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■

**广义策略迭代（Generalized Policy Iteration，GPI）。**C'est un cadre de compréhension unifié. Les fonctions de valeur et les stratégies se favorisent mutuellement; toute approche qui les rend les deux tendant à être cohérentes, comme les méthodes de valeur différente, les stratégies de correction, les méthodes de Q apprentissage, les méthodes de critique et les méthodes de PPO, sont des exemples de GPI.

**为什么 $\gamma < 1$ 很重要。**Le calcul de Berlin est en haut de la limite.$\gamma$- la mise en œuvre de l'accord de coopération$\lVert T V - T V' \rVert_\infty \le \gamma \lVert V - V' \rVert_\infty$ Compression signifie que le point est unique et qu'il est absorbé à une vitesse géométrique.$\gamma < 1$Pour ce qui est de la sécurité, il faut un domaine de temps limité ou un état de cessation d'absorption.

```figure
value-iteration-gamma
```

## 动手实现(Cachez-le)

### 第 1 步:构建网格世界 MDP模型(Étapes 1: construire le modèle MDP GridWorld)

沿用第01 课的4×4 网格世界,并加入随机变体:智能体以概率 `0.1`滑向随机的垂直方向──

```python
SLIP = 0.1

def transitions(state, action):
    if state == TERMINAL:
        return [(state, 0.0, 1.0)]
    outcomes = []
    for direction, prob in action_probs(action):
        outcomes.append((apply_move(state, direction), -1.0, prob))
    return outcomes
```

`transitions(s, a)`Retour`(s', r, p)`C'est le modèle complet.

### 第2 étape: stratégie d'évaluation (étape 2: évaluation des politiques)

给定策略 `π(s) = {action: prob}`Je suis allé à Berlin jusqu'à ce que je me retrouve.$V$Il est également utilisé pour la fabrication de produits de haute qualité.

```python
def policy_evaluation(policy, gamma=0.99, tol=1e-6):
    V = {s: 0.0 for s in states()}
    while True:
        delta = 0.0
        for s in states():
            v = sum(pi_a * sum(p * (r + gamma * V[s_prime])
                              for s_prime, r, p in transitions(s, a))
                   for a, pi_a in policy(s).items())
            delta = max(delta, abs(v - V[s]))
            V[s] = v
        if delta < tol:
            return V
```

### 第3 步:策略改进(Étapes 3: amélioration des politiques)

Il va$\pi$替换为 par rapport $V$Le désir de l'homme.$\pi$Il n'y a pas de changement, on revient au résultat, parce qu'on a atteint le meilleur.

```python
def policy_improvement(V, gamma=0.99):
    new_policy = {}
    for s in states():
        best_a = max(
            ACTIONS,
            key=lambda a: sum(p * (r + gamma * V[s_prime])
                              for s_prime, r, p in transitions(s, a)),
        )
        new_policy[s] = best_a
    return new_policy
```

### 第 4 步:组合两个步骤(Étapes 4: les couture ensemble)

```python
def policy_iteration(gamma=0.99):
    policy = {s: "up" for s in states()}   # arbitrary start
    for _ in range(100):
        V = policy_evaluation(lambda s: {policy[s]: 1.0}, gamma)
        new_policy = policy_improvement(V, gamma)
        if new_policy == policy:
            return V, policy
        policy = new_policy
```

Dans le 4×4 网格中, il suffit généralement de 46 fois de l'extérieur 代即可收──输出 $V^{\ast}(0,0) \approx -6$, ainsi qu'une stratégie de réduction stricte du nombre de passages restants.

### 第 5 步:价值代,单循环版本(Étapes 5: itération de la valeur)

```python
def value_iteration(gamma=0.99, tol=1e-6):
    V = {s: 0.0 for s in states()}
    while True:
        delta = 0.0
        for s in states():
            v = max(sum(p * (r + gamma * V[s_prime])
                       for s_prime, r, p in transitions(s, a))
                   for a in ACTIONS)
            delta = max(delta, abs(v - V[s]))
            V[s] = v
        if delta < tol:
            break
    policy = policy_improvement(V, gamma)
    return V, policy
```

Il y a plus de choses à faire.

## - Je suis en train de vous dire.

- **忘记处理终止状态。**Pour l'application de l'état d'absorption, une meilleure action qui ne fonctionne pas est toujours choisie.`if s == terminal: V[s] = 0` pour assurer la protection.
- **上确界范数与 L2 收敛。**Utilisation `max |V_new - V|`La valeur moyenne est la valeur de l'assurance théorique.
- **原地更新与同步更新。**Origins et nouveautés `V[s]`(Gauss-Seidel) Comparé à l'utilisation indépendante `V_new`字典(Jacob)收更快──生产代码使用原地更新──
- **策略中的并列值。**Si les deux mouvements ont la même valeur de Q,`argmax`Chaque tour peut adopter différentes méthodes de traitement de la plage, permettant à la stratégie de stabiliser le contrôle et de le faire revenir à la balance.
- **状态空间爆炸。**La complexité de chaque analyse de la DP est:$O(\lvert S \rvert \cdot \lvert A \rvert)$, est adapté à un maximum d'environ 107 états.

## 实际应用(Utilisez-le)

En 2026, le DP est une ligne de base de la réalité, un cycle interne du planificateur:

| 使用场景 | 方法 |
|----------|--------|
| 精确求解小型表格 MDP | 价值迭代（更简单）或策略迭代（外层步骤更少） |
| 验证 Q 学习 / PPO 实现 | 在玩具环境中与 DP 的最优 $V^{\ast}$ 比较 |
| 基于模型的强化学习（阶段 9 · 10） | 在学到的转移模型上进行贝尔曼备份 |
| AlphaZero / MuZero 中的规划 | 蒙特卡洛树搜索 = 异步贝尔曼备份 |
| 离线强化学习（CQL、IQL） | 保守 Q 迭代：对分布外（Out-of-distribution，OOD）动作施加惩罚的 DP |

Chaque fois que quelqu'un dit que la fonction de valeur optimale est la même, c'est le point de décalage du DP.$V^{\ast}$Ou $Q^{\ast}$Je pense à ce cycle.

## 交付成果(Envoyez-le)

保存为 `outputs/skill-dp-solver.md`- Le numéro de la liste:

```markdown
---
name: dp-solver
description: 通过策略迭代或价值迭代精确求解小型表格 MDP，并报告收敛行为。
version: 1.0.0
phase: 9
lesson: 2
tags: [rl, dynamic-programming, bellman]
---

给定模型已知的 MDP，输出：

1. 选择。采用策略迭代还是价值迭代，结合 |S|、|A|、γ 说明理由。
2. 初始化。给出 V_0、初始策略，以及收敛对初始化的敏感性。
3. 停止条件。给出上确界范数容差 ε 和预计扫描轮数。
4. 验证。精确计算 V*(s_0)，并提取贪心策略。
5. 用途。说明如何用这一基线调试或评估基于采样的方法。

拒绝在超过 10⁷ 个状态的空间上运行 DP。没有上确界范数检查时，拒绝声称已收敛。将无限时域任务中的任何 γ ≥ 1 标记为违反收敛保证。
```

## 练习(Les exercices)

1. **简单。**Dans le monde entier$\gamma \in \lbrace 0.9, 0.99 \rbrace$运行价值代―― besoin de combien de tours de balayage pour satisfaire $\max \lvert \Delta V \rvert < 10^{-6}$Je vais le faire .$V^{\ast}$打印为 4×4 网格──
2. **中等。**Dans le monde entier, la probabilité de déplacement est de 0,5%`0.1`•■ le nombre de cycles de balayage statistique, le temps réel et le temps final$V^{\ast}(0,0)$• Quel type de production est plus rapide selon la consommation réelle ?
3. **困难。**构建修改策略 代代: évaluation 时只扫描 $k$Retour, plutôt que de génération en génération.$k \in \lbrace 1, 2, 5, 10, 50 \rbrace$ dessin $V^{\ast}(0,0)$误差随$k$La courbe de changement révèle quel est le poids entre l'évaluation et l'amélioration ?

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 策略迭代（Policy Iteration） | “DP 算法” | 交替评估（$V^\pi$）与改进（相对于 $V^\pi$ 的贪心 $\pi$），直到策略不再变化。 |
| 价值迭代（Value Iteration） | “更快的 DP” | 一轮扫描应用贝尔曼最优性备份，以几何速度收敛到 $V^{\ast}$。 |
| 贝尔曼算子（Bellman Operator） | “递推关系” | $(T V)(s) = \max_a \sum P (r + \gamma V(s'))$；上确界范数下的 $\gamma$-压缩映射。 |
| 压缩映射（Contraction） | “DP 为什么收敛” | 满足 $\lVert T x - T y \rVert \le \gamma \lVert x - y \rVert$ 的算子 $T$ 具有唯一不动点。 |
| 广义策略迭代（GPI） | “一切都是 DP” | 使 $V$ 与 $\pi$ 趋于相互一致的任意方法。 |
| 同步更新（Synchronous Update） | “Jacobi 风格” | 一轮扫描始终使用旧 $V$，易于分析，但较慢。 |
| 原地更新（In-place Update） | “Gauss-Seidel 风格” | 使用正在更新的 $V$，实践中收敛更快。 |

## 延伸阅读(Profondir la lecture)

- [Sutton 与 Barto（2018）：第 4 章，动态规划](http://incompleteideas.net/book/RLbook2020.pdf)Le récit de la stratégie et de la valeur
- [Bertsekas（2019）：《强化学习与最优控制》](http://www.athenasc.com/rlbook_athena.html):严格讨论压缩映射论证。
- [Puterman（2005）：《马尔可夫决策过程》](https://onlinelibrary.wiley.com/doi/book/10.1002/9780470316887): modification des stratégies et de leur analyse.
- [Howard（1960）：《动态规划与马尔可夫过程》](https://mitpress.mit.edu/9780262582300/dynamic-programming-and-markov-processes/)Le premier à proposer des stratégies
- [Bertsekas 与 Tsitsiklis（1996）：《神经动态规划》](http://www.athenasc.com/ndpbook.html)Le lien entre le DP et le DP proche / profondeur de la formation est la base de chaque cours.
