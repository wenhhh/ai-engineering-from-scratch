---
id: reinforcement-learning
title: 强化学习
code: RL
subtitle: MDP、价值方法、策略梯度、PPO、RLHF 与 GRPO。涵盖第 9 阶段公式、更新语句与诊断指标。
hue: 75
sources: phases/09-reinforcement-learning/01-mdps-states-actions-rewards, phases/09-reinforcement-learning/02-dynamic-programming, phases/09-reinforcement-learning/03-monte-carlo-methods, phases/09-reinforcement-learning/04-q-learning-sarsa, phases/09-reinforcement-learning/05-dqn, phases/09-reinforcement-learning/06-policy-gradients-reinforce, phases/09-reinforcement-learning/07-actor-critic-a2c-a3c, phases/09-reinforcement-learning/08-ppo, phases/09-reinforcement-learning/09-reward-modeling-rlhf, phases/09-reinforcement-learning/12-rl-for-games
source_hash: a115ea75e61f42aa
---

## PPO 训练循环
type: architecture
from: phases/09-reinforcement-learning/08-ppo/docs/en.md, phases/09-reinforcement-learning/08-ppo/code/main.py, phases/09-reinforcement-learning/07-actor-critic-a2c-a3c/docs/en.md

```arch
node | envs | 1,1 | N 个并行环境 | 每个运行 T 步
node | actor | 2,1 | Actor | softmax 策略
node | buf | 1,2 | 经验缓冲区 | s, a, r, log_pi_old
node | critic | 2,2 | Critic | 每状态 v_old
node | gae | 1,3 | GAE | 优势与回报
node | clip | 2,3 | 裁剪代理目标 | K 轮、小批量
node | diag | 1,4 | 诊断指标 | 均值 KL、裁剪率
edge | actor | envs | 动作
edge | envs | buf | 转移
edge | critic | buf | 价值
edge | buf | gae |
edge | gae | clip | 优势
edge | clip | actor | 更新
edge | clip | diag |
```

## 三阶段 RLHF 流程
type: flow
from: phases/09-reinforcement-learning/09-reward-modeling-rlhf/docs/en.md

1. **SFT**: 在人类示范数据上微调基础模型。
2. **偏好数据**: 收集包含提示词、优胜回答与落选回答的三元组样本。
3. **奖励模型**: 在 SFT 模型上接标量头，用 Bradley-Terry 损失训练。
4. **策略与参考模型**: 策略从 SFT 初始化，并冻结一份副本作为参考策略。
5. **奖励**: 用奖励模型得分减去 $\beta$ 倍相对参考策略的 KL 散度。
6. **PPO**: 依据该奖励在词元级更新策略网络。
7. **监控**: 关注平均 KL 散度；超过约 5 到 10 时会出现漂移或奖励作弊。

## 价值函数公式
type: concepts
from: phases/09-reinforcement-learning/01-mdps-states-actions-rewards/docs/en.md, phases/09-reinforcement-learning/02-dynamic-programming/docs/en.md, phases/09-reinforcement-learning/04-q-learning-sarsa/docs/en.md, phases/09-reinforcement-learning/05-dqn/docs/en.md

- **MDP**: 满足马尔可夫性的五元组 $(S, A, P, R, \gamma)$。
- **回报**: $G_t = r_t + \gamma r_{t+1} + \gamma^2 r_{t+2} + \ldots$
- **贝尔曼方程 V**: $V^\pi(s) = \sum_a \pi(a \mid s) \sum_{s', r} P(s', r \mid s, a) [r + \gamma V^\pi(s')]$
- **价值迭代**: $V(s) \leftarrow \max_a \sum_{s',r} P(s',r \mid s,a) [r + \gamma V(s')]$
- **TD(0)**: $V(s) \leftarrow V(s) + \alpha [r + \gamma V(s') - V(s)]$
- **Q-learning**: $Q(s, a) \leftarrow Q(s, a) + \alpha [r + \gamma \max_{a'} Q(s', a') - Q(s, a)]$
- **SARSA**: $Q(s, a) \leftarrow Q(s, a) + \alpha [r + \gamma Q(s', a') - Q(s, a)]$
- **DQN 损失**: 回放样本上的均方误差 $(r + \gamma \max_{a'} Q(s', a'; \theta^-) - Q(s, a; \theta))^2$。

## 策略梯度公式
type: concepts
from: phases/09-reinforcement-learning/06-policy-gradients-reinforce/docs/en.md, phases/09-reinforcement-learning/07-actor-critic-a2c-a3c/docs/en.md, phases/09-reinforcement-learning/08-ppo/docs/en.md, phases/09-reinforcement-learning/09-reward-modeling-rlhf/docs/en.md, phases/09-reinforcement-learning/12-rl-for-games/docs/en.md

- **策略梯度**: $\nabla J(\theta) = \mathbb{E}[ \sum_t G_t \cdot \nabla_\theta \log \pi_\theta(a_t \mid s_t) ]$
- **TD 优势**: $\delta_t = r_{t+1} + \gamma V(s_{t+1}) - V(s_t)$
- **GAE**: $A_t^{\text{GAE}} = \sum_{l=0}^{\infty} (\gamma \lambda)^l \delta_{t+l}$
- **PPO 概率比**: $r_t(\theta) = \pi_\theta(a_t \mid s_t) / \pi_{\theta_{\text{old}}}(a_t \mid s_t)$
- **PPO 裁剪目标**: $\mathbb{E}_t [ \min( r_t A_t, \mathop{\mathrm{clip}}(r_t, 1-\epsilon, 1+\epsilon) A_t ) ]$
- **Bradley-Terry**: $L(\phi) = -\mathbb{E}[ \log \sigma(R_\phi(x, y_+) - R_\phi(x, y_-)) ]$
- **RLHF 奖励**: $R_\phi(x, y) - \beta \cdot \mathrm{KL}(\pi_\theta \Vert \pi_{\text{ref}})$
- **GRPO 优势**: 对同一提示的 $G$ 个采样计算 $A_i = (r_i - \text{mean}_r) / \text{std}_r$。

## 算法选型
type: command-table
from: phases/09-reinforcement-learning/02-dynamic-programming/docs/en.md, phases/09-reinforcement-learning/04-q-learning-sarsa/docs/en.md, phases/09-reinforcement-learning/05-dqn/docs/en.md, phases/09-reinforcement-learning/08-ppo/docs/en.md, phases/09-reinforcement-learning/09-reward-modeling-rlhf/docs/en.md, phases/09-reinforcement-learning/12-rl-for-games/docs/en.md

| 场景 | 方法 |
|---|---|
| 小型表格 MDP、已知模型 | 价值迭代或策略迭代 |
| 小型表格 MDP、仅采样 | Q-learning |
| 同策略、安全敏感任务 | SARSA 或期望 SARSA |
| 高维状态、离散动作 | DQN，生产环境用 Double DQN |
| 连续控制任务 | 高斯策略 PPO，或 SAC 与 TD3 |
| LLM 偏好对齐 | 先试 DPO，或带 KL 惩罚的 RLHF-PPO |
| LLM 数学与代码推理 | 带验证器奖励的 GRPO |
| 双人棋类博弈 | AlphaZero 或 MuZero |

## 核心更新语句
type: task-table
from: phases/09-reinforcement-learning/03-monte-carlo-methods/docs/en.md, phases/09-reinforcement-learning/04-q-learning-sarsa/docs/en.md, phases/09-reinforcement-learning/05-dqn/docs/en.md, phases/09-reinforcement-learning/09-reward-modeling-rlhf/docs/en.md, phases/09-reinforcement-learning/12-rl-for-games/docs/en.md

| 任务 | 代码 |
|---|---|
| 反向扫描计算回报 | `G = r + gamma * G` |
| epsilon-greedy 探索 | `if random() < epsilon: return choice(ACTIONS)` |
| Q-learning 更新目标 | `target = r + (gamma * max(Q[s_next].values()) if not done else 0.0)` |
| SARSA 更新目标 | `target = r + (gamma * Q[s_next][a_next] if not done else 0.0)` |
| TD 单步更新 | `Q[s][a] += alpha * (target - Q[s][a])` |
| 同步 DQN 目标网络 | `if steps % sync_every == 0: target = copy(online)` |
| 带 KL 的 RLHF 奖励 | `reward = dot(w, bag([token])) - beta * kl(probs, probs_ref)` |
| GRPO 组内归一化优势 | `advs = [(r - mean_r) / std_r for r in rewards]` |

## PPO 裁剪更新实现
type: annotated-code
lang: python
from: phases/09-reinforcement-learning/08-ppo/code/main.py

```python
for rec, adv in zip(mb, adv_norm):                 # 按小批量归一化优势值
    x = rec["x"]
    probs = softmax(logits(theta, x))              # 当前策略分布
    logp = math.log(max(probs[rec["a"]], 1e-12))
    ratio = math.exp(logp - rec["log_pi_old"])     # 新旧策略概率比
    clipped = (adv > 0 and ratio > 1 + eps) or (adv < 0 and ratio < 1 - eps)
    pg_scale = 0.0 if clipped else ratio * adv     # 被裁剪时梯度置零
    for action in range(N_ACTIONS):
        grad_logpi = (1.0 if action == rec["a"] else 0.0) - probs[action]
        for j in range(N_FEAT):
            theta[action][j] += lr_a * pg_scale * grad_logpi * x[j]
    err = rec["ret"] - value(w, x)                 # 评论家预测误差
    for j in range(N_FEAT):
        w[j] += lr_v * err * x[j]                  # 评论家参数更新
```

## 默认值与关键数字
type: defaults
from: phases/09-reinforcement-learning/01-mdps-states-actions-rewards/docs/en.md, phases/09-reinforcement-learning/04-q-learning-sarsa/docs/en.md, phases/09-reinforcement-learning/07-actor-critic-a2c-a3c/docs/en.md, phases/09-reinforcement-learning/08-ppo/docs/en.md, phases/09-reinforcement-learning/09-reward-modeling-rlhf/docs/en.md, phases/09-reinforcement-learning/12-rl-for-games/docs/en.md

| 参数 | 默认值 | 说明 |
|---|---|---|
| 折扣因子 $\gamma$ | 0.99 | 有效视野约 $1 / (1 - \gamma)$，即 100 步 |
| 表格型 $\alpha$ 与 $\epsilon$ | 0.1 | 4x4 网格世界中的 Q-learning 与 SARSA |
| PPO 裁剪系数 $\epsilon$ | 0.2 | 0.1 过于保守，0.3 以上易不稳定 |
| 价值损失系数 $c_v$ | 0.5 | PPO 与 A2C 常用 |
| 熵正则系数 $c_e$ | 0.01 | PPO 与 A2C 常用 |
| GAE $\lambda$ | 0.95 | 0 等价于 TD，1 等价于 MC |
| RLHF KL 系数 $\beta$ | 0.01-0.05 | 保持策略贴近 SFT 分布 |
| GRPO 组大小 $G$ | 8 | 常用 8 到 64，低于 4 噪声过大 |

## 故障排查
type: troubleshooting
from: phases/09-reinforcement-learning/04-q-learning-sarsa/docs/en.md, phases/09-reinforcement-learning/05-dqn/docs/en.md, phases/09-reinforcement-learning/06-policy-gradients-reinforce/docs/en.md, phases/09-reinforcement-learning/07-actor-critic-a2c-a3c/docs/en.md, phases/09-reinforcement-learning/08-ppo/docs/en.md, phases/09-reinforcement-learning/09-reward-modeling-rlhf/docs/en.md

| 现象 | 原因 | 修复方式 |
|---|---|---|
| 平均 KL 超过 0.1 | 策略偏离旧策略过远 | 降低 `K_EPOCHS` 或 `LR` |
| 裁剪率接近 0 | 裁剪机制几乎未触发 | 提高 `LR` 或 `K_EPOCHS` |
| 裁剪率达到 0.5 以上 | 对当前采样批次过拟合 | 调低 `LR` 或 `K_EPOCHS` |
| 奖励升高但人工评测下降 | 奖励模型遭到奖励作弊 | 早停、增大 $\beta$、扩充偏好数据 |
| 生成回复越来越长 | 奖励模型偏好长文本 | 采用按长度归一化的奖励 |
| Q 值整体虚高 | 含噪 Q 值产生最大化偏差 | 改用 Double DQN |
| DQN 训练发散 | 致命三要素同时出现 | 保留目标网络与经验回放池 |
| 策略停止探索 | 发生熵坍缩 | 加入 $c_e > 0$ 的熵奖励项 |

## 缩写词表
type: glossary
from: phases/09-reinforcement-learning/01-mdps-states-actions-rewards/docs/en.md, phases/09-reinforcement-learning/04-q-learning-sarsa/docs/en.md, phases/09-reinforcement-learning/05-dqn/docs/en.md, phases/09-reinforcement-learning/07-actor-critic-a2c-a3c/docs/en.md, phases/09-reinforcement-learning/08-ppo/docs/en.md, phases/09-reinforcement-learning/09-reward-modeling-rlhf/docs/en.md, phases/09-reinforcement-learning/12-rl-for-games/docs/en.md

- **MDP**: 马尔可夫决策过程。包含状态、动作、转移、奖励与折扣因子。
- **TD**: 时序差分。基于单步自举目标直接更新估计值。
- **DQN**: 深度 Q 网络。结合经验回放、目标网络与奖励裁剪的 Q-learning。
- **A2C**: 优势行动者-评论家。同步批处理并行环境采样。
- **GAE**: 广义优势估计。多步 TD 残差的指数加权求和。
- **PPO**: 近端策略优化。通过裁剪概率比支持多轮小批量更新。
- **RLHF**: 基于人类反馈的强化学习。依次执行 SFT、奖励建模与 PPO。
- **GRPO**: 组相对策略优化。去掉评论家网络的 PPO 变体。

## 常见问题
type: qa
from: phases/09-reinforcement-learning/03-monte-carlo-methods/docs/en.md, phases/09-reinforcement-learning/04-q-learning-sarsa/docs/en.md, phases/09-reinforcement-learning/06-policy-gradients-reinforce/docs/en.md, phases/09-reinforcement-learning/09-reward-modeling-rlhf/docs/en.md, phases/09-reinforcement-learning/12-rl-for-games/docs/en.md

- **同策略还是异策略?** 同策略仅从当前策略自身采样学习；异策略可复用其他策略产生的数据。
- **Q-learning 还是 SARSA?** Q-learning 按最大未来动作自举；SARSA 按实际采取的下一动作更新，更谨慎。
- **为何要减去基线值?** 在保持梯度无偏的同时显著降低方差。
- **为何 RLHF 要加 KL 惩罚?** 将策略约束在奖励模型训练数据的分布邻域内。
- **推理任务为何常用 GRPO?** 省去价值网络使显存减半，且组内归一化很适合稀疏奖励。

## 实用技巧
type: tips
from: phases/09-reinforcement-learning/01-mdps-states-actions-rewards/docs/en.md, phases/09-reinforcement-learning/02-dynamic-programming/docs/en.md, phases/09-reinforcement-learning/05-dqn/docs/en.md, phases/09-reinforcement-learning/07-actor-critic-a2c-a3c/docs/en.md, phases/09-reinforcement-learning/08-ppo/docs/en.md

- 写训练循环前先明确写下 MDP 五元组。
- 表格智能体务必与动态规划精确值 $V^{\ast}$ 对齐验证。
- 训练前 10% 阶段将 $\epsilon$ 从 1.0 线性衰减至 0.01。
- 按小批量将优势值归一化为零均值、单位标准差。
- 概率比写成 `exp(log_new - log_old)` 以保证数值稳定。
- PPO 起步可设为 $K = 10$ 轮、小批量大小 64。
