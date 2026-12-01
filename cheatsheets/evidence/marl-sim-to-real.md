# Evidence: cheatsheets/marl-sim-to-real.md

缩写: MA = phases/09-reinforcement-learning/10-multi-agent-rl, S2R = phases/09-reinforcement-learning/11-sim-to-real-transfer, MX = phases/16-multi-agent-and-swarms/20-marl-maddpg-qmix-mappo, VLA = phases/12-multimodal-ai/21-embodied-vlas-openvla-pi0-groot. d = docs/en.md, c = code/main.py.

## 核心概念与公式 (concepts, 8)
- 马尔可夫博弈元组、各自奖励: MA/d:170, MA/d:24
- 合作、对抗、一般和: MA/d:24
- 非平稳性取决于 pi_-i: MA/d:28
- CTDE 评论家 Q(s, a_1..a_n)，策略依赖 o_i: MA/d:38
- QMIX 单调性 df/dQ_i >= 0: MX/d:47-48
- COMA 优势函数: MA/d:175
- 现实差距: S2R/d:14, S2R/d:139
- 30 Hz 循环，每步 33ms: VLA/d:25

## MADDPG、QMIX 与 MAPPO 对比 (comparison, 7 rows)
- 年份 2017, 2018, 2022: MX/d:3
- 核心思想: 各智能体评论家见全局 MX/d:32，单调混合 MX/d:153，集中式价值函数 MX/d:59
- 设定: 合作/竞争/混合 MX/d:3，仅合作 MX/d:45，合作 MX/d:65
- 测试平台: Particle World MX/d:24, SMAC MX/d:25, MAPPO 五大基准 MX/d:61
- 学习方式: 异策略 DDPG 与同策略 PPO MX/d:157，值分解 MX/d:43
- 关键特征: ~10 智能体 MX/d:41，单调性受限 MX/d:55，少调参且稳定 MX/d:62-63
- 地位: MADDPG 提出 CTDE MX/d:3，QMIX 称霸 SMAC MX/d:3，MAPPO 默认基线 MX/d:65

## CTDE：集中训练，分散执行 (architecture, 6 nodes)
- 智能体 1 观测，部署仅局部: MX/d:39, MX/d:82
- 智能体 2 观测，部署仅局部: MX/d:82
- 行动器 1 mu_i(o_i) 映射局部观测到动作: MX/d:32
- 行动器 2 mu_i(o_i) 映射局部观测到动作: MX/d:39
- 环境、联合动作、共享奖励: MA/d:56, MA/d:78
- 训练期集中式评论家见全量观测与动作: MX/d:3, MX/d:32

## 仿真到现实迁移流程（四足机器人） (flow, 6 steps)
1. 并行仿真随机化重力、摩擦、电机增益、负载: S2R/d:43
2. 含特权信息的教师策略: S2R/d:44
3. 仅本体感知的学生策略: S2R/d:45
4. 可选的自编码器观测自适应: S2R/d:46
5. 10+ 环境下零样本部署: S2R/d:47
6. 带安全约束的 PPO 实机微调数分钟: S2R/d:47

## 独立 Q 学习与联合 Q 学习对比 (annotated-code, 8 lines)
- a1, a2 使用 epsilon_greedy: MA/c:50-51
- 使用 (a1, a2) 联合步进: MA/c:52
- target1 与 Q1 更新: MA/c:58, MA/c:60
- reward = 10.0 if done else -1.0: MA/c:26
- joint_actions 列表共 16 组: MA/c:69, MA/d:78
- ja = max(joint_actions, key=...): MA/c:79

## 代码中的域随机化 (annotated-code, 7 lines)
- slip_ep = rng.uniform(slip_low, slip_high): S2R/c:56
- 以 slip_ep 步进、垂直滑移: S2R/c:14-16, S2R/c:60
- Q_fixed = train_fixed(0.0, rng=rng): S2R/c:97
- Q_dr = train_dr(0.0, 0.3, rng=rng): S2R/c:99
- 滑移扫描与评估调用，> 0.3 为 OOD: S2R/c:103-110

## 四种 VLA 模型对比 (comparison, 5 rows)
- 动作格式: RT-2 256 桶 VLA/d:32, OpenVLA 256 桶 VLA/d:45, pi0 流匹配专家 VLA/d:59, GR00T System 1 动作头 VLA/d:74
- 主干网络: PaLM-X VLA/d:34, 7B Llama + DINOv2 + SigLIP VLA/d:45, 小型动作 Transformer VLA/d:61, 大型 VLM + 小型动作头 VLA/d:73-74
- 速度: 3-5 Hz VLA/d:41, A100 上 4-5 Hz VLA/d:49, ~5 步去噪 50 Hz VLA/d:63, 50-100 Hz 与 ~1 Hz VLA/d:73-74
- 细节: 每步 10 token VLA/d:32, LoRA 微调 VLA/d:47, 50 步序列 VLA/d:61, >30 自由度 VLA/d:71
- 数据: ~1:1 VLA/d:94, Open X-Embodiment VLA/d:47, VLA/d:88, ~0.5:1 VLA/d:94, 相似配比 VLA/d:94, Omniverse 仿真到现实 VLA/d:78

## 课程代码中的任务 (task-table, 8)
- independent_q(episodes=1500, ...): MA/c:41, MA/c:131
- joint_q_learning(episodes=1500, ...): MA/c:67, MA/c:132
- train_dr(0.0, 0.3, rng=rng): S2R/c:99
- evaluate(Q_dr, slip): S2R/c:105
- bench(label, runner) 传入 run_mappo_style: MX/c:131, MX/c:148
- python3 code/main.py: MX/d:119
- discretize(action, bins=256): VLA/c:15, VLA/c:86
- fast_compress(trajectory, keep_coeff=4): VLA/c:41, VLA/c:69

## 课程代码默认值 (defaults, 8)
- alpha 0.1: MA/c:41, S2R/c:35
- gamma 0.95: MA/c:41, S2R/c:35
- epsilon / eps 0.15: MA/c:41, S2R/c:35
- episodes 1500, DR 中 3000: MA/c:41, S2R/c:35, S2R/c:52
- Uniform[0.0, 0.3]: S2R/c:93, S2R/c:99
- max_steps 50, 500 次试验: MX/c:69, MX/c:133
- bins 256, 桶宽 2/255: VLA/c:15, VLA/c:92
- keep_coeff 4: VLA/c:41, VLA/c:69

## 故障排查 (troubleshooting, 8)
- 策略漂移与互相追逐，集中评论家、降学习率、轮流冻结: MA/d:114
- 非平稳经验回放，重标注或按近因加权: MA/d:112
- 信用分配问题，用 COMA 或分智能体奖励塑形: MA/d:113
- 克制循环，用联赛博弈: MA/d:117
- 随机化过度，贴合预期真实分布: S2R/d:82
- 选错参数空间，先剖析实机参数: S2R/d:84
- 特权信息泄露，确保教师可由学生观测实现: S2R/d:85
- 缺少安全包络，在非学习控制器中限制速率、力矩与关节限位: S2R/d:87

## 缩写词表 (glossary, 8)
- CTDE: MA/d:171
- IPPO: MA/d:172
- COMA: MA/d:40, MA/d:175
- DR: S2R/d:140
- SI: S2R/d:141
- ADR: S2R/d:145
- VLA: VLA/d:142
- FAST: VLA/d:53

## 经验法则 (tips, 7)
- 默认选用 MAPPO: MX/d:132
- 独立 Q 仅适合松耦合任务: MA/d:36, MA/d:157
- 零和用自博弈，循环克制用联赛博弈: MA/d:44, MA/d:46
- 记录每个智能体的观测动作流: MX/d:133
- 在留出仿真变体上测试: S2R/d:86
- DR 范围超实测波动 3x 时告警: S2R/d:126
- 100-1000 条演示用 LoRA 微调 VLA: VLA/d:88

## 常见问题 (qa, 5)
- 独立 Q 在强耦合任务上失效: MA/d:100
- 单调混合允许各智能体独立取 argmax: MX/d:51
- 仅在 0.0 滑移训练时真实滑移 > 0 即骤降: S2R/d:78
- 仅用机器人数据训练遇到新指令会失效: VLA/d:96
- 慢速规划不阻塞快速控制: VLA/d:76
