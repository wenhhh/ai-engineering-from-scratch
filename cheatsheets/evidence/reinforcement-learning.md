# Evidence: cheatsheets/reinforcement-learning.md

缩写: P09 = phases/09-reinforcement-learning. L01 = P09/01-mdps-states-actions-rewards, L02 = P09/02-dynamic-programming, L03 = P09/03-monte-carlo-methods, L04 = P09/04-q-learning-sarsa, L05 = P09/05-dqn, L06 = P09/06-policy-gradients-reinforce, L07 = P09/07-actor-critic-a2c-a3c, L08 = P09/08-ppo, L09 = P09/09-reward-modeling-rlhf, L12 = P09/12-rl-for-games. 所有文档路径均为 docs/en.md。

## 架构：PPO 训练循环（7 个节点）
- envs "N 个并行环境，每个 T 步": L08/docs/en.md:57; L08/code/main.py:67 (n_envs, horizon)
- actor "Actor，softmax 策略": L08/code/main.py:34-42, 73; L07/docs/en.md:28
- buf "经验缓冲区，s, a, r, log_pi_old": L08/docs/en.md:60, 76-89; L08/code/main.py:76-83
- critic "Critic，每状态 v_old": L08/code/main.py:81; L07/docs/en.md:29
- gae "GAE，优势与回报": L08/docs/en.md:58, 93-95; L08/code/main.py:90-100
- clip "裁剪代理目标，K 轮、小批量": L08/docs/en.md:60-63, 66; L08/code/main.py:123-127
- diag "诊断指标，均值 KL、裁剪率": L08/docs/en.md:131-134; L08/code/main.py:157-158
- 边传递动作、转移、价值、优势、更新: L08/docs/en.md:57-64

## 流程：三阶段 RLHF 流程
1. 在人类示范上做 SFT: L09/docs/en.md:24
2. 收集提示词、优胜与落选三元组: L09/docs/en.md:28, 132
3. SFT 模型接标量头并用 Bradley-Terry 损失训练: L09/docs/en.md:30-36
4. 从 SFT 初始化策略并冻结参考副本: L09/docs/en.md:40
5. RM 分数减去 beta 倍 KL: L09/docs/en.md:43
6. 用 PPO 更新词元级策略: L09/docs/en.md:46
7. 平均 KL 超过约 5 到 10: L09/docs/en.md:116

## 概念：价值函数公式
- MDP 五元组: L01/docs/en.md:181
- 回报定义: L01/docs/en.md:32
- 贝尔曼方程 V: L01/docs/en.md:38
- 价值迭代: L02/docs/en.md:34
- TD(0): L04/docs/en.md:27
- Q-learning: L04/docs/en.md:35
- SARSA: L04/docs/en.md:43
- 回放样本 D 上的 DQN 损失: L05/docs/en.md:29, 32

## 概念：策略梯度公式
- 策略梯度（省去轨迹下标）: L06/docs/en.md:27
- TD 优势 delta_t: L07/docs/en.md:34
- GAE 公式: L07/docs/en.md:47
- PPO 概率比（写成行内商形式）: L08/docs/en.md:27
- PPO 裁剪（省去 theta 参数）: L08/docs/en.md:35
- Bradley-Terry 损失: L09/docs/en.md:32
- RLHF 奖励: L09/docs/en.md:43
- 基于 G 个采样的 GRPO 优势: L12/docs/en.md:57

## 命令表：算法选型
- 表格已知模型选 VI 或 PI: L02/docs/en.md:153
- 表格仅采样选 Q-learning: L04/docs/en.md:136
- 同策略安全敏感选 SARSA 或期望 SARSA: L04/docs/en.md:137
- 高维离散动作选 DQN 与 Double DQN: L04/docs/en.md:138; L05/docs/en.md:137
- 连续控制选高斯 PPO 或 SAC、TD3: L08/docs/en.md:153; L04/docs/en.md:139
- LLM 对齐先 DPO 后 RLHF-PPO 加 KL: L09/docs/en.md:179, 186; L08/docs/en.md:155
- LLM 推理选带验证器的 GRPO: L09/docs/en.md:180
- 棋类博弈选 AlphaZero 或 MuZero: L12/docs/en.md:160

## 任务表：核心更新语句
- G = r + gamma * G: L03/docs/en.md:80
- epsilon greedy（合并两行）: L03/docs/en.md:116-117
- Q-learning 更新目标: L04/docs/en.md:103
- SARSA 更新目标: L04/docs/en.md:83
- TD 单步更新: L04/docs/en.md:84, 104
- DQN 目标网络同步（合并两行）: L05/docs/en.md:126-127
- 带 KL 的 RLHF 奖励: L09/docs/en.md:109
- GRPO 组优势: L12/docs/en.md:123

## 注释代码：PPO 裁剪更新实现（14 行）
- 精简自 L08/code/main.py:130-155；保留 130-134、136、148-155，143-146（if not clipped ... else 0.0）合并为单条条件表达式，省去 137-141 行的 clip_hits 与 kl。
- 注释“按小批量归一化优势值”: L08/code/main.py:128
- 注释“被裁剪时梯度置零”: L08/docs/en.md:123
- 注释“新旧策略概率比”: L08/docs/en.md:30

## 默认值与关键数字
- gamma 0.99，视野 1/(1 - gamma) 约 100 步: L01/docs/en.md:28, 120
- 表格 alpha 与 epsilon 0.1，4x4 网格世界: L04/docs/en.md:115
- PPO 裁剪 0.2，0.1 保守，0.3 不稳: L08/docs/en.md:45, 139
- c_v 0.5: L08/docs/en.md:53; L07/docs/en.md:62
- c_e 0.01: L08/docs/en.md:53; L07/docs/en.md:62
- GAE lambda 0.95，0 为 TD，1 为 MC: L07/docs/en.md:50
- RLHF beta 0.01-0.05，约束策略贴近 SFT: L09/docs/en.md:45
- GRPO G 默认 8，8 到 64 常见，低于 4 噪声大: L12/docs/en.md:117, 147

## 故障排查
- 平均 KL 超 0.1，减小 K_EPOCHS 或 LR: L08/docs/en.md:133, 140
- 裁剪率接近 0，调高 LR 或 K_EPOCHS: L08/docs/en.md:134
- 裁剪率 0.5 以上，调低二者: L08/docs/en.md:134
- 奖励升高但人类评测下降: L09/docs/en.md:166
- 长度作弊现象: L09/docs/en.md:167
- 最大化偏差与 Double DQN: L04/docs/en.md:126; L05/docs/en.md:137
- 致命三要素，保留目标网络与回放池: L05/docs/en.md:135
- 熵坍缩与熵奖励: L06/docs/en.md:139; L07/docs/en.md:136

## 缩写词表（术语）
- MDP: L01/docs/en.md:1, 181
- TD: L04/docs/en.md:1, 16
- DQN 回放、目标网络、奖励裁剪: L05/docs/en.md:1, 14-18
- A2C 同步、批处理并行环境: L07/docs/en.md:52, 126
- GAE 为 TD 残差加权和: L07/docs/en.md:44-47
- PPO 裁剪概率比与多轮更新: L08/docs/en.md:1, 3
- RLHF 包含 SFT、RM、PPO: L09/docs/en.md:16
- GRPO 组相对策略优化，无评论家网络: L12/docs/en.md:57, 209

## 常见问题
- 同策略对比异策略: L03/docs/en.md:201-202
- Q-learning 取最大对比 SARSA 取下一动作且更谨慎: L04/docs/en.md:32, 38, 46, 48
- 基线保持无偏并降方差: L06/docs/en.md:34-36
- KL 约束策略贴近 RM 数据分布: L09/docs/en.md:48
- GRPO 显存减半，组内归一化适配稀疏奖励: L12/docs/en.md:76

## 实用技巧
- 先写 MDP 五元组: L01/docs/en.md:144
- 对照动态规划 V* 校验: L02/docs/en.md:16; L04/docs/en.md:119
- 前 10% 训练步将 epsilon 从 1.0 衰减到 0.01: L05/docs/en.md:136
- 按批归一化优势值: L07/docs/en.md:133; L08/docs/en.md:142
- 使用 exp(log_new - log_old) 保证数值稳定: L08/docs/en.md:144
- K = 10 轮，小批量 64: L08/docs/en.md:66
