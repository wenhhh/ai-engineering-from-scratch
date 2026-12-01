---
id: marl-sim-to-real
title: 多智能体强化学习与仿真到现实迁移
code: MR
subtitle: CTDE、值分解、自博弈、域随机化与 VLA 动作格式。公式、参考数值与排查修复。
hue: 60
sources: phases/09-reinforcement-learning/10-multi-agent-rl, phases/09-reinforcement-learning/11-sim-to-real-transfer, phases/16-multi-agent-and-swarms/20-marl-maddpg-qmix-mappo, phases/12-multimodal-ai/21-embodied-vlas-openvla-pi0-groot
source_hash: 8c321f58504cb71c
---

## 核心概念与公式
type: concepts
from: phases/09-reinforcement-learning/10-multi-agent-rl/docs/en.md, phases/16-multi-agent-and-swarms/20-marl-maddpg-qmix-mappo/docs/en.md, phases/09-reinforcement-learning/11-sim-to-real-transfer/docs/en.md, phases/12-multimodal-ai/21-embodied-vlas-openvla-pi0-groot/docs/en.md

- **马尔可夫博弈（Markov game）**: $(S, A_1, \ldots, A_n, P, R_1, \ldots, R_n)$。每个智能体拥有各自奖励。
- **奖励类型**: 奖励完全相同为合作型，零和为对抗型，混合型为一般和博弈。
- **非平稳性**: $P(s' \mid s, a_i)$ 取决于他人策略 $\pi_{-i}$，而 $\pi_{-i}$ 也在同步更新。
- **CTDE**: 训练阶段使用全局评论家 $Q(s, a_1, \ldots, a_n)$，执行时策略 $\pi_i$ 仅读取局部观测 $o_i$。
- **QMIX**: $Q_{\text{tot}} = f(Q_1, \ldots, Q_n)$，且满足单调约束 $\partial f / \partial Q_i \ge 0$。
- **COMA**: 优势函数等于当前 Q 值减去对自身动作取期望的基线 Q 值。
- **现实差距（Reality gap）**: 仿真环境与真实世界物理特性或传感噪声之间的偏移。
- **控制时间预算**: 30 Hz 控制循环留给每步动作的时间只有 33ms。

## MADDPG、QMIX 与 MAPPO 对比
type: comparison
from: phases/16-multi-agent-and-swarms/20-marl-maddpg-qmix-mappo/docs/en.md, phases/09-reinforcement-learning/10-multi-agent-rl/docs/en.md

| 维度 | MADDPG | QMIX | MAPPO |
|---|---|---|---|
| 年份 | 2017 | 2018 | 2022 |
| 核心思想 | 各智能体评论家看到全部观测与动作 | 对单智能体 Q 值做单调混合 | 结合集中式价值函数的 PPO |
| 适用设定 | 合作、竞争、混合 | 仅限合作 | 合作 |
| 测试平台 | Particle World | SMAC | Particle-world、SMAC、Football、Hanabi、MPE |
| 学习方式 | 异策略（Off-policy），DDPG | 值分解 | 同策略（On-policy），PPO |
| 关键特征 | 评论家规模随 N 增长，约限 ~10 个智能体 | 单调性约束较严格 | 稳定，极少需要调参 |
| 地位 | 提出 CTDE 范式 | 称霸 SMAC 基准 | 默认合作基线算法 |

## CTDE：集中训练，分散执行
type: architecture
from: phases/16-multi-agent-and-swarms/20-marl-maddpg-qmix-mappo/docs/en.md, phases/09-reinforcement-learning/10-multi-agent-rl/docs/en.md

```arch
node | o1 | 1,1 | 智能体 1 观测 | 仅局部 | client
node | o2 | 1,2 | 智能体 2 观测 | 仅局部 | client
node | act1 | 2,1 | 行动器 1 | 局部观测到动作 | model
node | act2 | 2,2 | 行动器 2 | 局部观测到动作 | model
node | env | 3,1 | 环境 | 联合动作与共享奖励 | process
node | critic | 3,2 | 集中式评论家 | 仅训练期见全量状态动作 | process
edge | o1 | act1 |
edge | o2 | act2 |
edge | act1 | env | 动作
edge | act2 | env | 动作
edge | env | critic | 奖励
edge | critic | act1 | 梯度
edge | critic | act2 | 梯度
```

## 仿真到现实迁移流程（四足机器人）
type: flow
from: phases/09-reinforcement-learning/11-sim-to-real-transfer/docs/en.md

1. **Sim**: 大规模并行仿真，随机化重力、摩擦系数、电机增益与负载质量。
2. **Teacher**: 利用地形图与真实机身速度等特权信息训练教师策略。
3. **Student**: 将教师策略蒸馏为仅依赖本体感知（proprioception）的学生策略。
4. **Adapt**: 可选地在真实 IMU 数据上用自编码器做观测自适应。
5. **Deploy**: 在 10+ 种真实环境中实现零样本部署。
6. **Fallback**: 必要时用带安全约束的 PPO 在实机上微调数分钟。

## 独立 Q 学习与联合 Q 学习对比
type: annotated-code
lang: python
from: phases/09-reinforcement-learning/10-multi-agent-rl/code/main.py

```python
a1 = epsilon_greedy(Q1, s, rng, epsilon)       # 每个智能体各自独立决策
a2 = epsilon_greedy(Q2, s, rng, epsilon)
s_next, r, done = step(s, (a1, a2))            # 联合步进并获得共享奖励
target1 = r + gamma * max(Q1[s_next].values())
Q1[s][a1] += alpha * (target1 - Q1[s][a1])     # 更新各自的 Q 表
reward = 10.0 if done else -1.0                # 两者同时到达奖励 +10
joint_actions = [(a, b) for a in ACTIONS for b in ACTIONS]  # 共 16 组联合动作
ja = max(joint_actions, key=lambda a: Q[s][a]) # 贪心选择单个联合动作
```

## 代码中的域随机化
type: annotated-code
lang: python
from: phases/09-reinforcement-learning/11-sim-to-real-transfer/code/main.py

```python
slip_ep = rng.uniform(slip_low, slip_high)     # 每个回合采样新的仿真滑移率
s_next, r, done = step(s, a, slip_ep, rng)     # 滑移引起垂直方向的偏航移动
Q_fixed = train_fixed(0.0, rng=rng)            # 策略 A，不启用域随机化
Q_dr = train_dr(0.0, 0.3, rng=rng)             # 策略 B，启用域随机化 DR
for slip in (0.0, 0.1, 0.2, 0.3, 0.5, 0.7):    # 0.5 和 0.7 属于分布外（OOD）
    r_fixed = evaluate(Q_fixed, slip)
    r_dr = evaluate(Q_dr, slip)
```

## 四种 VLA 模型对比
type: comparison
span: 2
from: phases/12-multimodal-ai/21-embodied-vlas-openvla-pi0-groot/docs/en.md

| 维度 | RT-2 | OpenVLA | π0 | GR00T N1 |
|---|---|---|---|---|
| 动作格式 | 文本 token，256 桶离散 | 256 桶 token | 流匹配（Flow-matching）动作专家 | System 1 动作头 |
| 主干网络 | PaLM-X VLM | 7B Llama、DINOv2 + SigLIP | VLM 加小型动作 Transformer | 大型 VLM 加小型动作头 |
| 控制频率 | 3-5 Hz | A100 上 4-5 Hz | ~5 步去噪，约 50 Hz | System 1 为 50-100 Hz，System 2 ~1 Hz |
| 细节规格 | 10 自由度每步 10 个 token | 面向新机器人的 LoRA 微调 | 50 步动作序列块 | 关节控制指令，>30 自由度 |
| 训练数据 | 网页与机器人数据，约 1:1 | Open X-Embodiment，网页比机器人约 0.5:1 | Open X-Embodiment，相似配比 | 来自 Omniverse 的仿真到现实数据 |

## 课程代码中的任务
type: task-table
from: phases/09-reinforcement-learning/10-multi-agent-rl/code/main.py, phases/09-reinforcement-learning/11-sim-to-real-transfer/code/main.py, phases/16-multi-agent-and-swarms/20-marl-maddpg-qmix-mappo/code/main.py, phases/16-multi-agent-and-swarms/20-marl-maddpg-qmix-mappo/docs/en.md, phases/12-multimodal-ai/21-embodied-vlas-openvla-pi0-groot/code/main.py

| 任务 | 代码 |
|---|---|
| 双智能体独立 Q 学习 | `independent_q(episodes=1500)` |
| 16 组联合动作的联合 Q 学习 | `joint_q_learning(episodes=1500)` |
| 使用域随机化训练 | `train_dr(0.0, 0.3, rng=rng)` |
| 固定滑移率零样本评估 | `evaluate(Q_dr, slip)` |
| 评测 CTDE 模式基准 | `bench(label, run_mappo_style)` |
| 运行 MARL 模式演示 | `python3 code/main.py` |
| 将连续动作离散为 256 桶 | `discretize(action, bins=256)` |
| FAST 风格轨迹压缩 | `fast_compress(trajectory, keep_coeff=4)` |

## 课程代码默认值
type: defaults
from: phases/09-reinforcement-learning/10-multi-agent-rl/code/main.py, phases/09-reinforcement-learning/11-sim-to-real-transfer/code/main.py, phases/16-multi-agent-and-swarms/20-marl-maddpg-qmix-mappo/code/main.py, phases/12-multimodal-ai/21-embodied-vlas-openvla-pi0-groot/code/main.py

| 设置 | 默认值 | 说明 |
|---|---|---|
| `alpha` | 0.1 | MARL 与 DR 演示玩具 |
| `gamma` | 0.95 | MARL 与 DR 演示玩具 |
| `epsilon`、`eps` | 0.15 | ε-greedy 探索率 |
| MARL `episodes` | 1500 | DR 演示玩具中为 3000 |
| DR 滑移范围 | Uniform[0.0, 0.3] | 策略 B |
| `max_steps` | 50 | CTDE 模式演示，500 次试验 |
| `bins` | 256 | 桶宽 2/255 |
| `keep_coeff` | 4 | 每维保留的低频 DCT 系数个数 |

## 故障排查
type: troubleshooting
from: phases/09-reinforcement-learning/10-multi-agent-rl/docs/en.md, phases/09-reinforcement-learning/11-sim-to-real-transfer/docs/en.md

| 现象 | 原因 | 修复方法 |
|---|---|---|
| 智能体互相追逐震荡 | 彼此最优响应不断移动 | 用集中式评论家、降低学习率或轮流冻结一方 |
| 经验回放反而使效果变差 | 旧数据包含过时的对手策略 | 重新标注历史动作或按时间近因加权 |
| 共享奖励下分不清各自贡献 | 信用分配（Credit assignment）模糊 | 引入 COMA 基线或设计分智能体奖励塑形 |
| 自博弈陷入循环僵局 | 出现克制循环（Dominance cycle） | 采用引入多样化对手的联赛博弈（League play） |
| 域随机化策略过于保守 | 随机化幅度过大 | 将范围贴合真实物理分布 |
| 域随机化完全不起作用 | 随机化选错了敏感参数 | 先对真实机器人做系统辨识剖析 |
| 学生策略无法追上教师策略 | 教师策略泄露了不可观测的特权信息 | 确保教师行为可仅由学生观测实现 |
| 策略在实机上损坏硬件 | 缺少安全包络限制 | 在外部强制施加速率、力矩与关节限位 |

## 缩写词表
type: glossary
from: phases/09-reinforcement-learning/10-multi-agent-rl/docs/en.md, phases/09-reinforcement-learning/11-sim-to-real-transfer/docs/en.md, phases/12-multimodal-ai/21-embodied-vlas-openvla-pi0-groot/docs/en.md

- **CTDE**: 集中训练、分散执行（Centralized Training, Decentralized Execution）。
- **IPPO**: 独立 PPO，每个智能体单独运行 PPO。
- **COMA**: 反事实多智能体算法，用于分离单个智能体的边际贡献。
- **DR**: 域随机化（Domain Randomization），训练期随机扰动仿真物理参数。
- **SI**: 系统辨识（System Identification），实测真实机器人参数以校准仿真器。
- **ADR**: 自动域随机化，随策略能力提升逐步扩宽 DR 参数范围。
- **VLA**: 视觉-语言-动作模型，输入图像与指令，直接输出动作。
- **FAST**: 频域动作序列分词器，先做离散余弦变换（DCT）再量化。

## 经验法则
type: tips
from: phases/16-multi-agent-and-swarms/20-marl-maddpg-qmix-mappo/docs/en.md, phases/09-reinforcement-learning/10-multi-agent-rl/docs/en.md, phases/09-reinforcement-learning/11-sim-to-real-transfer/docs/en.md, phases/12-multimodal-ai/21-embodied-vlas-openvla-pi0-groot/docs/en.md

- 合作型多智能体强化学习默认从 MAPPO 起步。
- 仅在智能体之间耦合很松散的任务中使用独立 Q 学习。
- 零和博弈用自博弈，遇到策略循环克制时改用联赛博弈。
- 记录每个智能体的观测流与动作流日志以便回溯。
- 部署前先在未见过的留出仿真变体上验证策略。
- 当 DR 随机化范围超过实测真实波动的 3× 时应触发告警。
- 可用 100-1000 条任务演示对 VLA 进行 LoRA 微调，以弥合领域差距。

## 常见问题
type: qa
from: phases/09-reinforcement-learning/10-multi-agent-rl/docs/en.md, phases/16-multi-agent-and-swarms/20-marl-maddpg-qmix-mappo/docs/en.md, phases/09-reinforcement-learning/11-sim-to-real-transfer/docs/en.md, phases/12-multimodal-ai/21-embodied-vlas-openvla-pi0-groot/docs/en.md

- **独立 Q 学习会在哪里失效？** 在强耦合任务中（例如必须由一方等待另一方协同通行时）。
- **为什么 QMIX 允许每个智能体独立做局部 argmax？** 因为混合网络对每个智能体的单智能体 Q 值保持单调递增。
- **过窄的仿真训练会导致什么后果？** 仅在 0.0 滑移下训练的策略，一旦真实滑移略大于 0 性能便会骤降。
- **为什么要对 VLA 做联合微调？** 只用机器人数据微调会丢失泛化能力，遇到新指令即失效。
- **为什么 GR00T 要拆分成双系统？** 让慢速的高层规划不会阻塞底层的快速高频控制。
