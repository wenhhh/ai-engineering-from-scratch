# 动态规划:策略代与价值代(动态编程 政策反和价值反)

> 动态规划(动态编程,DP) 就像提前知道答案线索的强化学习:转移函数和奖励函数已经确定,只需反复代贝尔曼方程,直到$V$或$\pi$基本的方法是基于这种方法的努力.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 9 · 01（马尔可夫决策过程）
**Time:** 约 75 分钟

## 问题问题问题

你有一个模型已知的MDP,可以查询任意状态动作对对的$P(s' \mid s, a)$和 $R(s, a, s')$△库存管理者知道需求分布,棋盘游戏具有确定性转移,网格世界只需要四行Python――这意味着你有一个模型*――

无模型强化学习 (无模型强化学习) 像Q 学习、PPO 和 REINFORCE,是没有模型的,只能从环境采用情况设计的.但是有模型时,动态规划提供更快,更好的方法.贝尔曼在1957年设计了这些方法,直到今天它们仍然定义正确的标准:人们说这个MDP最优秀的策略是DP回归策略.

首先,强化学习研究中的表格环境 (GridWorld、FrozenLake、CliffWalking) 都用DP 求得作为金标准的策略.$V^{\ast}(s_0)$根据"马特卡洛树搜索,MCTS"的估计与"DP"的答案相差30%,你的Q学习就有缺陷.

## 概念:概念

![策略迭代与价值迭代的并列比较](../assets/dp.svg)

**两种算法，都是贝尔曼方程的不动点迭代。**

**策略迭代（Policy Iteration）。**交换执行两个步骤,直到策略不再改变.

1. 给定策略$\pi$反复应用$V(s) \leftarrow \sum_a \pi(a \mid s) \sum_{s',r} P(s',r \mid s,a) [r + \gamma V(s')]$直到收,得到$V^\pi$,我知道.
2. 给定$V^\pi$令$\pi$成为相对$V^\pi$贪心策略:$\pi(s) \leftarrow \arg\max_a \sum_{s',r} P(s',r \mid s,a) [r + \gamma V(s')]$,我知道.

收有保证,因为 (a) 每次改进要保持$\pi$不变,要么使某些状态$V^\pi$严格增加; (b) 确定性策略的空间有限.

**价值迭代（Value Iteration）。**将评估和改进合并为一轮扫描,应用贝尔曼*最佳优化*方程:

```math
V(s) \leftarrow \max_a \sum_{s',r} P(s',r \mid s,a) [r + \gamma V(s')]
```

重复执行直到$\max_s \lvert V_{\text{new}}(s) - V(s) \rvert < \epsilon$ 通过选择贪心动作提取策略 通过选择贪心动作提取策略 通过选择贪心动作提取策略 通过选择贪心动作提取策略 通过选择贪心动作提取策略 通过选择贪心动作提取策略 通过选择贪心动作提取策略 通过选择贪心动作提取策略 通过选择贪心动作提取策略 通过选择贪心动作提取策略 通过选择贪心动作提取策略 由于没有内部评估循环,但通常需要更多的贪心动作才能收       

**广义策略迭代（Generalized Policy Iteration，GPI）。**任何使它们倾向于相互一致的方法,如异步价值代,修改策略代,Q学习演员评论家方法和PPO,都是GPI的例子.

**为什么 $\gamma < 1$ 很重要。**贝尔曼算子在上确定的范数下是$\gamma$- 压缩映射:$\lVert T V - T V' \rVert_\infty \le \gamma \lVert V - V' \rVert_\infty$缩性意味着不动点是唯一的,并且以几何速度收取.$\gamma < 1$对于失去这一保证,需要有限的时间域或吸收终止状态.

```figure
value-iteration-gamma
```

## 动手实现(建立它)

### 第1步:构建网格世界MDP模型(第一步:构建GridWorldMDP模型)

沿用第01课的4×4网格世界,并加入随机变体:智能体以概率 `0.1`滑向随机的垂直方向.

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

`transitions(s, a)`返回`(s', r, p)`这就是完整的模型.

### 第2步:策略评估 (第2步:政策评估)

给定策略`π(s) = {action: prob}`代贝尔曼方程,直到$V$变化:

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

### 第3步:策略改进 (步骤3:政策改进)

将$\pi$换为相对$V$贪心策略.$\pi$没有变化,就回归结果,因为已经达到最优.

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

### 第4步:组合两个步骤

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

在4×4网格中通常只需要46次外层代即可收.$V^{\ast}(0,0) \approx -6$并且严格减少剩余步数的策略.

### 第5步:价值代,单循环版本(第5步:值代)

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

不动点相同,代码更少.

## 常见陷 (陷)

- **忘记处理终止状态。**对于吸收状态应用,当贝尔曼更新时,仍会选择一个不起作用的最佳动作.`if s == terminal: V[s] = 0`进行保护.
- **上确界范数与 L2 收敛。**使用 `max |V_new - V|`理论保证针对上确界范数.
- **原地更新与同步更新。**原地更新`V[s]`比使用独立的`V_new`字典(Jacob)收更快──生产代码使用原地更新──
- **策略中的并列值。**如果两个动作的Q值相同,`argmax`每轮可能采用不同的平局处理方式,使策略稳定检查来振荡.
- **状态空间爆炸。**每轮扫描的复杂性是$O(\lvert S \rvert \cdot \lvert A \rvert)$适用于最多107个状态.

## 实际应用 (使用它)

在2026年,DP是正确的基线,也是规划器的内层循环:

| 使用场景 | 方法 |
|----------|--------|
| 精确求解小型表格 MDP | 价值迭代（更简单）或策略迭代（外层步骤更少） |
| 验证 Q 学习 / PPO 实现 | 在玩具环境中与 DP 的最优 $V^{\ast}$ 比较 |
| 基于模型的强化学习（阶段 9 · 10） | 在学到的转移模型上进行贝尔曼备份 |
| AlphaZero / MuZero 中的规划 | 蒙特卡洛树搜索 = 异步贝尔曼备份 |
| 离线强化学习（CQL、IQL） | 保守 Q 迭代：对分布外（Out-of-distribution，OOD）动作施加惩罚的 DP |

每当有人说优价值函数, 意思是DP的不动点.$V^{\ast}$或$Q^{\ast}$时,就想想这个循环.

## 交付成果(发送它)

保存为`outputs/skill-dp-solver.md`其他:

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

## 练习(练习)

1. **简单。**在四×四 网格世界中取$\gamma \in \lbrace 0.9, 0.99 \rbrace$运行价值代.需要多少轮扫描才能满足.$\max \lvert \Delta V \rvert < 10^{-6}$将$V^{\ast}$打印为4×4网格.
2. **中等。**在*随机*网格世界中比较策略代与价值代滑移概率 `0.1`统计扫描轮数,实际耗时及最终$V^{\ast}(0,0)$按代数量量衡量收益更快?按实际消耗时间?
3. **困难。**构建修改策略 代代:评估时仅扫描$k$轮,而不是代至收对$k \in \lbrace 1, 2, 5, 10, 50 \rbrace$绘制$V^{\ast}(0,0)$误差随$k$变化的曲线. 变化的曲线揭示了评估与改进之间的权衡.

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 策略迭代（Policy Iteration） | “DP 算法” | 交替评估（$V^\pi$）与改进（相对于 $V^\pi$ 的贪心 $\pi$），直到策略不再变化。 |
| 价值迭代（Value Iteration） | “更快的 DP” | 一轮扫描应用贝尔曼最优性备份，以几何速度收敛到 $V^{\ast}$。 |
| 贝尔曼算子（Bellman Operator） | “递推关系” | $(T V)(s) = \max_a \sum P (r + \gamma V(s'))$；上确界范数下的 $\gamma$-压缩映射。 |
| 压缩映射（Contraction） | “DP 为什么收敛” | 满足 $\lVert T x - T y \rVert \le \gamma \lVert x - y \rVert$ 的算子 $T$ 具有唯一不动点。 |
| 广义策略迭代（GPI） | “一切都是 DP” | 使 $V$ 与 $\pi$ 趋于相互一致的任意方法。 |
| 同步更新（Synchronous Update） | “Jacobi 风格” | 一轮扫描始终使用旧 $V$，易于分析，但较慢。 |
| 原地更新（In-place Update） | “Gauss-Seidel 风格” | 使用正在更新的 $V$，实践中收敛更快。 |

## 延伸阅读(进一步阅读)

- [Sutton 与 Barto（2018）：第 4 章，动态规划](http://incompleteideas.net/book/RLbook2020.pdf)策略与价值的经典讲解
- [Bertsekas（2019）：《强化学习与最优控制》](http://www.athenasc.com/rlbook_athena.html)严格讨论压缩映射论证.
- [Puterman（2005）：《马尔可夫决策过程》](https://onlinelibrary.wiley.com/doi/book/10.1002/9780470316887)修改策略及其收分析
- [Howard（1960）：《动态规划与马尔可夫过程》](https://mitpress.mit.edu/9780262582300/dynamic-programming-and-markov-processes/)首先提出策略代的论文.
- [Bertsekas 与 Tsitsiklis（1996）：《神经动态规划》](http://www.athenasc.com/ndpbook.html)连接DP与近似DP/深度强化学习,是后续每课的基础.
