# 蒙特卡洛方法:从完整回合中学习(蒙特卡洛方法 从完整节目中学习)

> 动态规划需要模型,蒙特卡洛方法(蒙特卡洛,MC) 只有回合需要.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 9 · 01（MDP），阶段 9 · 02（动态规划）
**Time:** 约 75 分钟

## 问题问题问题

动态规划很优秀,但假设你可以查询每个状态和动作.$P(s' \mid s, a)$△现实世界几乎没有什么满足这一点――机器无法计算施加关节力矩后相机像素的分布;定价算法无法对客户的所有可能反应积分;大语言模型无法枚举一个词后的所有续写――

你需要一个可以从环境中采用的方法.`s_0, a_0, r_1, s_1, a_1, r_2, …, s_T`现在,再用它来估计价值.

从DP到MC的转变在思维上很重要:从*已知模型+精确备份*转向*采样轨迹+平均回报*。方差增加了,但适用范围大幅扩大了。本课后的所有强化学习算法,包括时序差分(时间差,TD)、Q学习、REINFORCE、PPO、GRPO,本质上都是蒙特卡洛估计器,有些在此基础上叠加自动举起(Bootstrapping)。

## 概念:概念

![蒙特卡洛：执行轨迹、计算回报并取平均；首次访问与每次访问的比较](../assets/monte-carlo.svg)

**一句话概括核心思想：** $V^\pi(s) = \mathbb E_\pi[G_t \mid s_t = s] \approx (1/N) \sum_i G^{(i)}(s)$在其中$G^{(i)}(s)$是在策略中$\pi$下访问 $s$后观测到的回报.

**首次访问与每次访问 MC。**如果一个回合多次访问状态$s$首次访问 MC 仅包括第一次访问后的回报;每次访问 MC 计入所有访问.首次访问 MC 无偏见;每次访问 MC 在有限的回合后可能有偏见,因为它对每回合随机回报的平均数量,并且这个数量可能与回报相关,但随着访问次数趋于无穷,两者都收到了.$V^\pi(s)$△首次访问更易分析,样本独立同分布,iid;每次访问能利用每回合更多的数据,实践中通常收更快――

**增量均值（Incremental Mean）。**无需存储全部回报,只需更新运行平均值:

```math
V_n(s) = V_{n-1}(s) + (1/n) [G_n - V_{n-1}(s)]
```

整理为$V_{\text{new}} = V_{\text{old}} + \alpha \cdot (\text{target} - V_{\text{old}})$在其中$\alpha = 1/n$子$1/n$变成常数步长$\alpha \in (0, 1)$现在我们可以跟踪$\pi$变化不平稳的MC估计器. 这种变化从MC到TD再到现代强化学习算法的发展.

**探索现在成为问题。**通过举报到每个状态,MC只能看到策略访问状态.$\pi$根据历史顺序,有三种解决方案:

1. **探索性起点（Exploring Starts）。**每回合从随机 (s,a) 对开始. 可保证覆盖,但实践中不现实,例如无法将机器重置到任意状态.
2. **ε-贪心（ε-greedy）。**对于当前的Q 贪心行动,但概率$\epsilon$选择随机动作.渐近地,所有状态动作对所有都可以得到采样.
3. **离策略 MC（Off-policy MC）。**在行为策略中$\mu$下收集数据,通过重要采样 (Importance Sampling,IS) 学习目标策略$\pi$△方差较高,但连接了DQN等使用回放缓冲区的方法.

**蒙特卡洛控制（Monte Carlo Control）。**像策略代一样执行评估 → 改进 → 评估,但评估基于采样:

1. 运行$\pi$得到一个回合.
2. 根据观测回报更新$Q(s, a)$,我知道.
3. 让$\pi$成为相对$Q$们的们,
4. 重复上述过程.

在温和条件下,每对都被无限次访问,$\alpha$满足罗宾斯-蒙罗条件),以概率1 收到$Q^{\ast}$和 $\pi^{\ast}$,我知道.

```figure
epsilon-greedy
```

## 动手实现(建立它)

### 第1步:执行轨迹,得到 (s, a, r) 列表(步骤1:推广)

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

不需要模型,只需要`env.reset()`和 `env.step(s, a)`接口与健身房环境相同,但精简了.

### 第2步:反向扫描计算回报

```python
def returns_from(trajectory, gamma):
    returns = []
    G = 0.0
    for _, _, r in reversed(trajectory):
        G = r + gamma * G
        returns.append(G)
    return list(reversed(returns))
```

单次遍历,复杂性为$O(T)$△反向递送$G_t = r_{t+1} + \gamma G_{t+1}$避免重复求和──

### 第3步:首次访问MC 评估(第三步:第一次访问MC 评估)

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

三行完成核心工作:第一次访问时标记状态,增加计数,更新运行平均值.

### 第4步:同策略 ε-贪心 MC 控制(步骤4: ε-贪心 MC 控制)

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

### 第5步:与DP金标准比较(第5步:与DP黄金标准比较)

随着回合数量变得无穷,你的$V^\pi$实际上,4×4 网格世界运行5万回合,使得估计与DP答案相差不超过`~0.1`,我知道.

## 常见陷 (陷)

- **无限回合。**要求回合*终止*──如果策略可能无限循环,设置`max_steps`网格世界中的随机策略经常超时,这是正常的,只需要确保统计方式正确的.
- **方差。**收费时间很长,时间很大.$V(s_0)$同幅度变化――TD 方法 (第04课) 通过自举降低方差――
- **状态覆盖。**首先,你必须*探索,可采用 ε-贪心、探索性起点或置信上界.
- **非平稳策略。**如果$\pi$发生变化 (如 MC 控制),旧回报来自不同策略.
- **离策略重要性采样。**权重$\pi(a \mid s)/\mu(a \mid s)$沿轨迹相乘,方差随时域爆裂.

## 实际应用 (使用它)

2026年蒙特卡洛方法的用途:

| 使用场景 | 为什么使用 MC |
|----------|--------|
| 短时域游戏（21 点、扑克） | 回合自然终止，回报明确。 |
| 对已记录策略进行离线评估 | 对存储轨迹的折扣回报取平均。 |
| 蒙特卡洛树搜索（AlphaZero） | 从树叶节点执行 MC 轨迹，引导选择。 |
| 大语言模型强化学习评估 | 对给定策略的采样补全文本计算平均奖励。 |
| PPO 中的基线估计 | 优势目标 $A_t = G_t - V(s_t)$ 使用 MC 的 $G_t$。 |
| 强化学习教学 | 最简单且确实有效的算法，去掉自举即可看清核心。 |

现代深度强化学习算法 (PPO、SAC) 通过$n$步回报或广义优势估计 (Generalised Advantage Estimation,GAE),在纯 MC (完整回报) 和纯 TD (单步自举) 之间插值.

## 交付成果(发送它)

保存为`outputs/skill-mc-evaluator.md`其他:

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

## 练习(练习)

1. **简单。**在4×4 网格世界中实现均随机策略的首次访问 MC 评估.$V(0,0)$随着回合数变化的曲线,并与DP 答案相比较.
2. **中等。**取 $\epsilon \in \lbrace 0.01, 0.1, 0.3 \rbrace$实现 ε-贪心 MC 控制,比较20,000回合后的平均回报.
3. **困难。**通过重要性采样实现*离策略* MC:在均随机策略$\mu$下收集数据,估计确定性最佳策略$\pi$的$V^\pi$△比普通的决策是加权的.

## 关键术语(关键条款)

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

## 延伸阅读(进一步阅读)

- [Sutton 与 Barto（2018）：第 5 章，蒙特卡洛方法](http://incompleteideas.net/book/RLbook2020.pdf)经典论述.
- [Singh 与 Sutton（1996）：使用替换资格迹的强化学习](https://link.springer.com/article/10.1007/BF00114726)首次访问与每次访问的分析
- [Precup、Sutton、Singh（2000）：用于离策略策略评估的资格迹](http://incompleteideas.net/papers/PSS-00.pdf):离策略 MC 与方差控制
- [Mahmood 等（2014）：用于离策略学习的加权重要性采样](https://arxiv.org/abs/1404.6362)现代低方差是估计器.
- [Tesauro（1995）：TD-Gammon，自学型双陆棋程序](https://dl.acm.org/doi/10.1145/203330.203343)首先,大规模实验展示了MC/TD自我对收到超人水平的概念,是本阶段后半部分所有课程的概念前身.
