# Evidence: cheatsheets/swarm-optimization.md

缩写: P = phases/16-multi-agent-and-swarms/19-swarm-optimization-pso-aco, M = phases/16-multi-agent-and-swarms/20-marl-maddpg-qmix-mappo, S = phases/16-multi-agent-and-swarms/09-parallel-swarm-networks, R = phases/09-reinforcement-learning/10-multi-agent-rl. d = docs/en.md, c = code/main.py.

## PSO 与 ACO 对比 (comparison, 7 rows)
- 问题类型：连续 vs 路由: P/d:68, 73
- 记忆：p_best/g_best vs 任务类型 × 智能体信息素: P/d:32, 144-145
- 应用：LMPSO、Model Swarms 与 AMRO-S: P/d:36, 47, 57
- 收益：超 12 基线 13.3%，加速 4.7x: P/d:47, 61
- 规模：10–30 粒子 vs 3 智能体 4 任务类型: P/d:41, 70, 103
- 更新规则：惯性 + 认知 + 社会 vs 衰减加门控沉积: P/d:32, P/c:97-101
- run_lmpso() 与 run_amro_s() 函数: P/c:34, 116

## MARL 核心算法对比 (comparison, 7 rows)
- NeurIPS 2017、ICML 2018、NeurIPS 2022: M/d:3
- 合作/竞争/混合 vs 仅合作 vs 合作基线: M/d:3, 45, 65
- 评判器见全部动作、单调混合器、集中式价值函数: M/d:32, 51, 59
- 离策略 vs 同策略 PPO: M/d:61, 157
- Particle World、SMAC、Football / Hanabi / MPE: M/d:24-26
- 约 10 智能体上限、单调性限制、默认基线: M/d:41, 55, 65
- run_maddpg_style、run_qmix_style、run_mappo_style: M/c:94, 107, 124

## MARL 训练范式对比 (comparison, 4 rows)
- IQL / IPPO 将其余体作环境: R/d:36
- CTDE 集中评判器加局部策略: R/d:38
- 自博弈复制历史自身: R/d:44
- 联赛维护历史策略种群: R/d:46
- 适用场景：弱耦合 R/d:36、协同导航 R/d:126、零和 R/d:44、策略循环 R/d:46
- 代表：MADDPG/COMA/MAPPO/QMIX R/d:39-42、AlphaZero R/d:44、AlphaStar R/d:46
- 备注：无收敛保证 R/d:36、最主流 R/d:38、优势循环 R/d:117、剥削者 R/d:46

## 队列蜂群与固定分配对比 (comparison, 5 rows)
- 谁领任务: S/c:30-35, 39-43, 60-64
- run_sequential、run_fixed_assignment、run_swarm: S/c:30, 39, 60
- 负载均衡与快节点空闲: S/d:83, S/c:120, 124
- 适用：串行基线 S/d:79、已知耗时 S/d:39、独立任务 S/d:38
- 弱点：0 号节点承接慢任务 S/c:89-90, 120；顺序与调试 S/d:44-46

## 方法选型原则 (concepts, 8)
- PSO 适用条件: P/d:67-70
- ACO 适用条件: P/d:72-75
- 二者皆不适用条件: P/d:77-80
- 遗传算法覆盖离散组合: P/d:79
- 蜂群适用独立变长任务: S/d:38-39
- 主管规划全局方案: S/d:3, 45
- 合作 MARL 从 MAPPO 起步: M/d:132
- 零和用自博弈，循环克制用联赛: R/d:44, 46

## 运行各模式演示 (task-table, 8)
- python3 code/main.py: P/d:109
- history = run_lmpso(): P/c:153
- run_amro_s(n_tasks=200, seed=0): P/c:116
- print_pheromone_table(router): P/c:142, 169
- bench(label, runner) 跑 500 轮: M/c:131-133
- run_swarm(tasks, n_workers): S/c:60
- independent_q(episodes=1500): R/c:41, 131
- joint_q_learning(episodes=1500) 16 联合动作: R/c:67, 69, 132

## PSO 更新公式实现 (annotated-code, 9 lines)
- w, c1, c2 = 0.6, 1.2, 1.2: P/c:36
- r1, r2 随机数: P/c:54
- cognitive 与 social 项: P/c:56-57
- 速度与位置更新: P/c:58-59
- 裁剪至 bounds: P/c:60
- f = fitness(p.x): P/c:61
- 比较 p.p_best_fit 与 g_best_fit: P/c:62-67

## ACO 路由器实现 (annotated-code, 7 lines)
- PheromoneRouter(task_types, agents) 初值 1.0: P/c:84, 121
- router.choose 按权重采样: P/c:86-95, 134
- simulate_task 模拟: P/c:135
- router.deposit 沉积: P/c:137
- 全体智能体信息素衰减: P/c:98-99
- 质量门禁与奖励增强: P/c:100-101

## CTDE 集中训练分散执行模式 (architecture, 6 nodes, 5 edges)
- 全局状态（全观测 + 联合动作）: R/d:38, M/d:32
- 仅训练期集中式评判器: M/d:39, R/d:38
- 智能体 1 观测 o_i: M/d:32, 82
- 执行器 1 mu_i(o_i): M/d:32, 35
- 智能体 2 观测 o_i: M/d:32, 82
- 执行器 2 mu_i(o_i): M/d:32, 35

## 课程代码默认值 (defaults, 8)
- n_particles 20: P/c:34
- iterations 30: P/c:34
- decay 0.05: P/c:77
- reinforce 0.2: P/c:77
- quality_threshold 0.6: P/c:78
- n_tasks 200: P/c:116
- epsilon 0.15: R/c:41
- gamma 0.95 与 alpha 0.1: R/c:41

## 典型失效模式 (troubleshooting, 8)
- 快而错节点需质量门禁: P/d:63, 124
- 灾难性漂移重置或加倍衰减: P/d:92, 125
- 衰减过快遗忘良解: P/d:91-92
- 队列饥饿用带老化优先队列: S/d:60-63, 101
- 中途崩溃需幂等与持久化队列: S/d:102-103
- 策略漂移用集中评判器与低学习率: R/d:114
- 非平稳回放重标注或时效加权: R/d:112
- 竞价合谋归零需精细奖励设计: R/d:115

## 常见问答 (qa, 5)
- 提示词离散，仅需评估器: P/d:12, 86
- 20 粒子 50 轮约 $20（每次 ~$0.02）: P/d:90
- 单调混合实现分散取 argmax: M/d:51
- 提示词驱动为主，训练需完备数据奖励基建: M/d:75
- |A|² = 16 联合空间: R/d:78

## 上线检查清单 (tips, 6)
- 10–20 粒子、20–50 轮起步: P/d:122
- 记录信息素或 g_best: P/d:123
- 上报每轮成本指标: P/d:126
- Trace ID 与背压控制: S/d:104-105
- 执行路径仅见 o_i: M/d:134
- 记录全部观测与动作流: M/d:133
