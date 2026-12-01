---
id: value-vs-policy-rl
title: 值函数方法与策略梯度方法对比
code: VM
subtitle: 并排对比 Q-learning、SARSA、DQN、REINFORCE、A2C 与 PPO：目标值、默认超参、诊断与修复。
hue: 150
sources: phases/09-reinforcement-learning/04-q-learning-sarsa, phases/09-reinforcement-learning/05-dqn, phases/09-reinforcement-learning/06-policy-gradients-reinforce, phases/09-reinforcement-learning/07-actor-critic-a2c-a3c, phases/09-reinforcement-learning/08-ppo
source_hash: afa98e0fd9b42a81
---

## 四类方法横向对比
type: comparison
span: 2
from: phases/09-reinforcement-learning/04-q-learning-sarsa/docs/en.md, phases/09-reinforcement-learning/05-dqn/docs/en.md, phases/09-reinforcement-learning/06-policy-gradients-reinforce/docs/en.md, phases/09-reinforcement-learning/07-actor-critic-a2c-a3c/docs/en.md, phases/09-reinforcement-learning/08-ppo/docs/en.md

| 维度 | Q-learning、SARSA | DQN | REINFORCE | A2C、PPO |
|---|---|---|---|---|
| 学习对象 | Q 表格 | 神经网络 $Q(s, a; \theta)$ | 策略 $\pi_\theta(a \mid s)$ | 演员 $\pi_\theta$ 加评论家 $V_\phi(s)$ |
| 动作选择 | 基于 Q 值的 ε-贪心 | 基于 Q 值的 ε-贪心 | 从 $\pi_\theta$ 中采样 | 从 $\pi_\theta$ 中采样 |
| 数据利用 | Q-learning 离策略，SARSA 同策略 | 离策略，经验回放池 | 同策略，更新一次即弃 | A2C 单次更新，PPO 迭代 K 轮 |
| 目标值 | $r + \gamma \max_{a'} Q(s', a')$ | 同左，使用目标网络 $\theta^-$ | 完整回报 $G_t$ | GAE 广义优势估计 |
| 偏差与方差 | 存在自举偏差，方差较低 | max 带来正向高估偏差 | 无偏，但方差极高 | 评论家引入偏差，方差大幅降低 |
| 连续动作 | 不支持 | 不支持，需改用 SAC 或 TD3 | 支持，高斯策略 | 支持，高斯策略 |
| 玩具网格世界 | ~2,000 回合 | ~500 回合 | 带基线约 ~500 回合 | PPO 取 ε 0.2、K 4 |

## 算法选型原则
type: tips
from: phases/09-reinforcement-learning/04-q-learning-sarsa/docs/en.md, phases/09-reinforcement-learning/05-dqn/docs/en.md, phases/09-reinforcement-learning/06-policy-gradients-reinforce/docs/en.md, phases/09-reinforcement-learning/07-actor-critic-a2c-a3c/docs/en.md, phases/09-reinforcement-learning/08-ppo/docs/en.md

- Q-learning：小规模表格环境，直接学得最优策略。
- SARSA 或期望 SARSA：同策略安全关键任务，探索期间保持保守。
- DQN：高维状态搭配离散动作的经典离策略基准算法。
- REINFORCE：必读原理但极少直接跑；带基线形式即 `loss = -advantage * log_prob`。
- A2C：GPU 上的批量并行环境；2026 年 GPU 版 A2C 已全面胜过 A3C。
- PPO：MuJoCo、Atari 与大语言模型 RLHF 的默认主力。
- SAC 或 TD3：连续控制首选；DQN 没有独立策略网络。
- GRPO：推理型大语言模型专用，可视作省去评论家的 PPO 变体。

## DQN 训练循环
type: architecture
from: phases/09-reinforcement-learning/05-dqn/docs/en.md, phases/09-reinforcement-learning/05-dqn/code/main.py

```arch
node | env | 1,1 | 环境 | 4x4 网格世界 | client
node | buf | 2,1 | 回放池 | 容量 2000 | store
node | online | 3,1 | 在线网络 | 权重 theta | model
node | target | 3,2 | 目标网络 | 冻结副本 | model
node | loss | 4,1 | train_step | 平方 TD 误差 | process
edge | env | buf | 转移样本
edge | buf | online | 小批量 32
edge | online | env | ε-贪心动作
edge | target | loss | y = r + γ max
edge | online | loss | q[a]
edge | online | target | 每 200 步同步
```

## PPO 训练循环
type: flow
from: phases/09-reinforcement-learning/08-ppo/docs/en.md, phases/09-reinforcement-learning/08-ppo/code/main.py

1. **Rollout**: 在 N 个并行环境中收集 `N × T` 条转移轨迹。
2. **Snapshot**: 保存采样时刻每个动作的对数概率 `log_pi_old`。
3. **GAE**: 计算广义优势估计，冻结数值并按批归一化。
4. **Epochs**: 迭代 K 轮，每轮将缓冲区打乱切成小批量。
5. **Ratio**: 计算重要性比率 `ratio = exp(logp - rec["log_pi_old"])`。
6. **Clip**: 在有益方向越出 `1 ± ε` 边界的样本梯度直接归零。
7. **Losses**: 加上价值 MSE 与熵奖励，执行梯度更新。
8. **Discard**: 丢弃当前轨迹缓冲，重新采样下一批。

## 值函数侧：TD 目标
type: annotated-code
lang: python
from: phases/09-reinforcement-learning/04-q-learning-sarsa/code/main.py

```python
a = epsilon_greedy(Q, s, rng, epsilon)     # 行为策略选择当前动作
s_next, r, done = step(s, a)
best_next = max(Q[s_next].values())        # Q-learning：贪心取最大 Q
target = r + gamma * best_next
a_next = epsilon_greedy(Q, s_next, rng, epsilon)
target = r + gamma * Q[s_next][a_next]     # SARSA：实际将执行的下一动作
Q[s][a] += alpha * (target - Q[s][a])      # 两者共用同一 TD 更新式
Q[s][a] += alpha * (r - Q[s][a])           # 终止步不再自举未来价值
```

## 策略侧：梯度、GAE 与裁剪
type: annotated-code
lang: python
from: phases/09-reinforcement-learning/06-policy-gradients-reinforce/code/main.py, phases/09-reinforcement-learning/07-actor-critic-a2c-a3c/code/main.py, phases/09-reinforcement-learning/08-ppo/code/main.py

```python
G = r + gamma * G                           # 逆序累加计算未来回报（reward-to-go）
grad = (1.0 if i == a else 0.0) - probs[i]  # 独热编码减去动作概率
theta[i][j] += lr * adv * grad * x[j]       # REINFORCE 策略梯度上升
delta = traj[t]["r"] + gamma * next_v - traj[t]["v"]  # 时序差分（TD）残差
gae = delta + gamma * lam * gae             # lam=0.95 的 GAE 递推
ratio = math.exp(logp - rec["log_pi_old"])  # PPO 重要性采样比率
clipped = (adv > 0 and ratio > 1 + eps) or (adv < 0 and ratio < 1 - eps)
pg_scale = 0.0                              # 触发裁剪的样本不产生策略梯度
```

## 代码中的任务函数
type: task-table
from: phases/09-reinforcement-learning/04-q-learning-sarsa/code/main.py, phases/09-reinforcement-learning/05-dqn/code/main.py, phases/09-reinforcement-learning/06-policy-gradients-reinforce/code/main.py, phases/09-reinforcement-learning/07-actor-critic-a2c-a3c/code/main.py, phases/09-reinforcement-learning/08-ppo/code/main.py

| 任务 | 代码 |
|---|---|
| 表格型 SARSA | `sarsa(episodes, alpha=0.1, gamma=0.99)` |
| 表格型 Q-learning | `q_learning(episodes, alpha=0.1, gamma=0.99)` |
| 单步 DQN 梯度更新 | `train_step(online, target, mb, gamma, lr)` |
| 同步目标网络权重 | `target = clone(online)` |
| 带基线的 REINFORCE | `reinforce(episodes, use_baseline=True)` |
| 计算 GAE 优势值 | `gae_advantages(traj, gamma=0.99, lam=0.95)` |
| 训练 A2C 智能体 | `actor_critic(episodes, lam=0.95)` |
| PPO 更新与诊断指标 | `mean_kl, clip_frac = ppo_update(...)` |

## 核心公式
type: concepts
from: phases/09-reinforcement-learning/04-q-learning-sarsa/docs/en.md, phases/09-reinforcement-learning/05-dqn/docs/en.md, phases/09-reinforcement-learning/06-policy-gradients-reinforce/docs/en.md, phases/09-reinforcement-learning/07-actor-critic-a2c-a3c/docs/en.md, phases/09-reinforcement-learning/08-ppo/docs/en.md

- **TD 误差**: $\delta = r + \gamma V(s') - V(s)$。
- **SARSA 目标**: $r + \gamma Q(s', a')$，取实际采样的下一动作。
- **DQN 损失**: $(r + \gamma \max_{a'} Q(s', a'; \theta^-) - Q(s, a; \theta))^2$。
- **Double DQN**: $r + \gamma Q(s', \arg\max_{a'} Q(s', a'; \theta); \theta^-)$。
- **策略梯度**: $\nabla J = \mathbb{E}[G_t \nabla_\theta \log \pi_\theta(a_t \mid s_t)]$。
- **优势函数**: $A = G - \hat{V}(s)$，期望不变而方差更低。
- **GAE**: $A_t = \sum_l (\gamma \lambda)^l \delta_{t+l}$；$\lambda=0$ 退化为 TD，$\lambda=1$ 退化为 MC。
- **PPO 裁剪目标**: $\min(r_t A_t, \mathrm{clip}(r_t, 1-\epsilon, 1+\epsilon) A_t)$。

## 默认超参数
type: defaults
from: phases/09-reinforcement-learning/04-q-learning-sarsa/docs/en.md, phases/09-reinforcement-learning/05-dqn/docs/en.md, phases/09-reinforcement-learning/07-actor-critic-a2c-a3c/docs/en.md, phases/09-reinforcement-learning/08-ppo/docs/en.md

| 设置项 | 默认值 | 说明 |
|---|---|---|
| 表格型 α 与 ε | 0.1 | α 建议固定在 [0.05, 0.3] 区间 |
| 折扣因子 γ | 0.99 | 课程代码默认值 |
| DQN 目标同步频率 | 10,000 | Atari 环境步数 |
| GAE λ | 0.95 | 2026 年主流默认值 |
| 价值损失权重 `c_v` | 0.5 | A2C 与 PPO 共用 |
| 熵奖励权重 `c_e` | 0.01 | A2C 与 PPO 共用 |
| PPO 裁剪 ε | 0.2 | 0.1 过于保守，0.3+ 易不稳定 |
| PPO 迭代轮数 K | 10 | 小批量大小为 64 |

## 故障排查
type: troubleshooting
from: phases/09-reinforcement-learning/04-q-learning-sarsa/docs/en.md, phases/09-reinforcement-learning/05-dqn/docs/en.md, phases/09-reinforcement-learning/06-policy-gradients-reinforce/docs/en.md, phases/09-reinforcement-learning/07-actor-critic-a2c-a3c/docs/en.md, phases/09-reinforcement-learning/08-ppo/docs/en.md

| 现象 | 原因 | 修复方法 |
|---|---|---|
| Q 值持续偏高估计 | 对含噪 Q 取 `max` 产生正向偏差 | 改用 Double DQN 或双 Q 学习 |
| DQN 训练剧烈发散 | 致命三要素（自举+离策略+函数逼近） | 保留目标网络与经验回放池 |
| DQN 早期快速过拟合 | 仅在 ~20 条样本上反复更新 | 积累数千条转移后再开始训练 |
| 策略突然停止探索 | 发生策略熵坍塌 | 加入熵奖励并保持 `c_e` 大于 0 |
| 策略梯度数值爆炸 | 回报绝对值过大 | 按批将回报 G 归一化到 ~N(0, 1) |
| 演员学出纯噪声动作 | 评论家尚未收敛仍近似随机 | 先预热评论家并调低演员学习率 |
| PPO 平均 KL 超过 0.1 | 轮数 K 过多或学习率过高 | 减小 `K_EPOCHS` 或 `LR` |
| 裁剪比例接近 0 | 策略步幅太小未触及边界 | 调高 `LR` 或增大 `K_EPOCHS` |

## 术语缩写
type: glossary
from: phases/09-reinforcement-learning/04-q-learning-sarsa/docs/en.md, phases/09-reinforcement-learning/05-dqn/docs/en.md, phases/09-reinforcement-learning/07-actor-critic-a2c-a3c/docs/en.md, phases/09-reinforcement-learning/08-ppo/docs/en.md

- **TD**: 时序差分（Temporal Difference），每步利用自举目标立即更新。
- **SARSA**: 五元组 `(s, a, r, s', a')`，同策略时序差分算法。
- **GLIE**: 无限探索下的极限贪心（Greedy in the Limit with Infinite Exploration），ε 衰减收敛条件。
- **DQN**: 结合神经网络 Q 函数、经验回放与目标网络的 Q 学习。
- **GAE**: 广义优势估计（Generalized Advantage Estimation），多步优势指数加权和。
- **A2C / A3C**: 同步批量（A2C）或异步多线程（A3C）演员-评论家算法。
- **TRPO**: 置信域策略优化，通过 KL 约束与共轭梯度更新策略。
- **PPO**: 近端策略优化，利用裁剪的重要性比率替代复杂二阶约束。

## 常见问答
type: qa
from: phases/09-reinforcement-learning/04-q-learning-sarsa/docs/en.md, phases/09-reinforcement-learning/06-policy-gradients-reinforce/docs/en.md, phases/09-reinforcement-learning/08-ppo/docs/en.md, phases/09-reinforcement-learning/07-actor-critic-a2c-a3c/docs/en.md

- **为什么说 Q-learning 是离策略（Off-policy）？** 因为目标中的 `max` 默认采用贪心策略，与智能体实际探索动作无关。
- **为什么悬崖漫步任务中 SARSA 更安全？** 因为它把探索噪声直接算进了 Q 值评估里。
- **为什么值方法不擅长连续动作？** 在 10 维连续力矩空间里根本没法直接做 `argmax`。
- **为什么减去基线仍然保持无偏？** 因为基线乘以对数策略梯度的数学期望严格等于 0。
- **为什么 PPO 能复用同一批采样轨迹多轮更新？** 裁剪机制会在策略偏离过远时自动停止梯度贡献。
- **PPO 最常见的代码 Bug 是什么？** 符号写反——优化器必须最小化裁剪代理目标的负值。
