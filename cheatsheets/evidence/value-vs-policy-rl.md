# Evidence: cheatsheets/value-vs-policy-rl.md

缩写: R = phases/09-reinforcement-learning. L04 = R/04-q-learning-sarsa, L05 = R/05-dqn, L06 = R/06-policy-gradients-reinforce, L07 = R/07-actor-critic-a2c-a3c, L08 = R/08-ppo. d = docs/en.md, c = code/main.py.

## 四类方法横向对比 (comparison, 7 rows)
- 学习对象：Q 表 L04/d:70、神经网络 Q(s, a; theta) L05/d:14、策略 pi_theta L06/d:14、演员与评论家 L07/d:28-29
- 动作选择：epsilon-贪心 L04/d:38, L05/d:115；从 pi 采样 L06/d:14, L07/d:28
- 数据利用：离策略 vs 同策略 L04/d:38, L04/d:46；回放池 L05/d:36；单次更新即弃 L06/d:141；A2C 单次 L07/d:135；PPO K 轮 L08/d:3, L08/d:60
- 目标值：max 目标 L04/d:35、目标网络 theta^- L05/d:29-32、回报 G_t L06/d:27-30、GAE L07/d:47, L08/d:58
- 偏差与方差：TD 偏差低方差 L04/d:16、max 正向高估 L04/d:126、REINFORCE 高方差 L06/d:34、TD 优势方差大降 L07/d:34
- 连续动作：argmax 失效 L06/d:12；转用 SAC/TD3 L05/d:150, L05/d:181；高斯策略 L06/d:61, L06/d:151
- 玩具网格世界：~2,000 回合 L04/d:115、~500 回合 L05/d:131、带基线 ~500 回合 L06/d:134、PPO ε 0.2 K 4 L08/d:189

## 算法选型原则 (tips, 8)
- Q-learning 小规模表格直接学最优策略: L04/d:136
- SARSA / 期望 SARSA 同策略安全关键保守探索: L04/d:137
- DQN 高维状态离散动作参考离策略: L04/d:138, L05/d:145
- REINFORCE 极少实跑，loss = -advantage * log_prob: L06/d:147, L06/d:158
- GPU 版 A2C 占优: L07/d:54, L07/d:126
- PPO 默认用于 MuJoCo、Atari 与 RLHF: L08/d:149-155
- SAC / TD3 连续控制，DQN 无策略网络: L05/d:150
- GRPO 推理 LLM，无评论家 PPO: L08/d:157

## DQN 训练循环 (architecture, 5 nodes)
- 环境 4x4 GridWorld: L05/c:5, L05/c:154
- 回放池容量 2000: L05/c:122-123, L05/c:140-142
- 在线网络小批量 32 与 epsilon-贪心动作: L05/c:119, L05/c:124, L05/c:137, L05/c:143-145
- 目标网络冻结副本每 200 步克隆: L05/c:120, L05/c:127, L05/c:147-148, L05/d:38
- train_step 平方 TD 误差 y = r + gamma * max(q_next): L05/c:69, L05/c:85-88

## PPO 训练循环 (flow, 8 steps)
1. N 个环境收集 N x T 转移: L08/d:57, L08/c:67
2. 采样时存 log_pi_old: L08/d:91, L08/c:82
3. GAE 冻结并归一化: L08/d:58, L08/d:95, L08/c:128
4. K 轮打乱小批量迭代: L08/d:60, L08/c:123-127
5. ratio = exp(logp - rec["log_pi_old"]): L08/d:106, L08/c:134
6. 触发裁剪样本梯度归零: L08/d:123, L08/c:136, L08/c:143-146
7. 价值 MSE 加熵奖励梯度更新: L08/d:62-63, L08/c:127
8. 丢弃采样轨迹: L08/d:64

## 值函数侧：TD 目标 (annotated-code, 8 lines)
- a = epsilon_greedy(Q, s, rng, epsilon): L04/c:62
- s_next, r, done = step(s, a): L04/c:63
- best_next = max(Q[s_next].values()) 与 target: L04/c:68-69
- a_next 与 SARSA 目标: L04/c:46-47
- Q[s][a] += alpha * (target - Q[s][a]): L04/c:48, L04/c:70
- 终止步无自举更新: L04/c:44, L04/c:66

## 策略侧：梯度、GAE 与裁剪 (annotated-code, 8 lines)
- returns_to_go 逆序累加 G = r + gamma * G: L06/c:74-81
- grad = 独热减去概率: L06/c:97
- theta 梯度上升更新: L06/c:99
- delta TD 残差: L07/c:88
- gae 递推，lam=0.95: L07/c:82, L07/c:89
- ratio = math.exp(logp - rec["log_pi_old"]): L08/c:134
- clipped 触发条件: L08/c:136
- 裁剪时 pg_scale = 0.0: L08/c:143-146

## 代码中的任务函数 (task-table, 8)
- sarsa(episodes, alpha=0.1, gamma=0.99, ...): L04/c:32
- q_learning(episodes, alpha=0.1, gamma=0.99, ...): L04/c:54
- train_step(online, target, mb, gamma, lr): L05/c:145
- target = clone(online): L05/c:148
- reinforce(episodes, use_baseline=True, ...): L06/c:84, L06/c:139
- gae_advantages(traj, gamma=0.99, lam=0.95): L07/c:82
- actor_critic(episodes, lam=0.95, ...): L07/c:104, L07/c:171
- mean_kl, clip_frac = ppo_update(...): L08/c:112, L08/c:216

## 核心公式 (concepts, 8)
- TD 误差公式: L04/d:30
- SARSA 下一动作目标: L04/d:43, L04/d:46
- DQN 损失公式: L05/d:29
- Double DQN 目标: L05/d:45
- 策略梯度公式: L06/d:27
- 优势 A = G - V(s) 期望不变: L07/d:14-17
- GAE 求和，lambda 0 为 TD、1 为 MC: L07/d:47, L07/d:50
- PPO 裁剪代理目标: L08/d:35

## 默认超参数 (defaults, 8)
- alpha 0.1、epsilon 0.1，alpha 限 [0.05, 0.3]: L04/d:115, L04/d:124
- 课程代码 gamma 0.99: L04/d:69, L04/d:96, L07/d:90
- 目标同步步数 10,000: L05/d:32, L05/d:140
- 2026 默认 lambda 0.95: L07/d:50
- c_v 0.5: L07/d:62, L08/d:53
- c_e 0.01: L07/d:62, L08/d:53
- epsilon 0.2（0.1 保守，0.3+ 不稳）: L08/d:45, L08/d:139
- K = 10，小批量 64: L08/d:66

## 故障排查 (troubleshooting, 8)
- max 产生高估，用 Double DQN 或双 Q 学习: L04/d:126, L05/d:137
- 致命三要素需目标网络与回放池: L05/d:135
- 早期 ~20 样本过拟合，等数千步转移: L05/d:139
- 熵坍塌需加熵奖励 c_e > 0: L06/d:139, L07/d:136
- 按批将 G 归一化到 ~N(0, 1): L06/d:138
- 随机评论家干扰，预热评论家并降演员学习率: L07/d:132
- 平均 KL 超 0.1 降 K_EPOCHS 或 LR: L08/d:133
- 裁剪比例 ~0 调高 LR 或 K_EPOCHS: L08/d:134

## 术语缩写 (glossary, 8)
- TD 词条: L04/d:16, L04/d:181
- SARSA 五元组: L04/d:46
- GLIE 词条: L04/d:185
- DQN 词条: L05/d:194
- GAE 词条: L07/d:44, L07/d:193
- A2C / A3C 词条: L07/d:52-54, L07/d:194-195
- TRPO 词条: L08/d:16
- PPO 词条: L08/d:1, L08/d:18

## 常见问答 (qa, 6)
- max 默认假设贪心策略: L04/d:38
- SARSA 将探索噪声计入 Q 值: L04/d:48
- 10 维连续力矩上难以 argmax: L06/d:12
- 基线期望 E[b * grad log pi] = 0 故无偏: L06/d:36
- 偏离过远时裁剪阻止更新: L08/d:123
- 符号写反，须最小化 -L^CLIP: L08/d:145
