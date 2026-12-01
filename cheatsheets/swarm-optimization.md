---
id: swarm-optimization
title: 群体优化与多智能体强化学习
code: SM
subtitle: 用于提示词与路由的 PSO 和 ACO、队列蜂群调度，以及 MADDPG、QMIX、MAPPO 与自博弈横向对比。
hue: 160
sources: phases/16-multi-agent-and-swarms/19-swarm-optimization-pso-aco, phases/16-multi-agent-and-swarms/20-marl-maddpg-qmix-mappo, phases/16-multi-agent-and-swarms/09-parallel-swarm-networks, phases/09-reinforcement-learning/10-multi-agent-rl
source_hash: f39f3a8bb10e3f68
---

## PSO 与 ACO 对比
type: comparison
from: phases/16-multi-agent-and-swarms/19-swarm-optimization-pso-aco/docs/en.md, phases/16-multi-agent-and-swarms/19-swarm-optimization-pso-aco/code/main.py

| 维度 | PSO（粒子群优化） | ACO（蚁群优化） |
|---|---|---|
| 问题类型 | 连续搜索空间 | 路由或路径选择 |
| 记忆载体 | 个体最优 `p_best` 与全局最优 `g_best` | 按“任务类型 × 智能体”记录信息素 |
| 智能体应用 | LMPSO、Model Swarms | AMRO-S 智能体路由 |
| 文献收益 | 胜过 12 个基线达 13.3% | 取得 4.7 倍加速 |
| 种群规模 | 10–30 个粒子 | 演示中为 3 智能体、4 种任务类型 |
| 更新规则 | 惯性项 + 认知项 + 社会项 | 先衰减，再经门控沉积信息素 |
| 演示函数 | `run_lmpso()` | `run_amro_s()` |

## MARL 核心算法对比
type: comparison
from: phases/16-multi-agent-and-swarms/20-marl-maddpg-qmix-mappo/docs/en.md, phases/16-multi-agent-and-swarms/20-marl-maddpg-qmix-mappo/code/main.py

| 维度 | MADDPG | QMIX | MAPPO |
|---|---|---|---|
| 年份与会议 | NeurIPS 2017 | ICML 2018 | NeurIPS 2022 |
| 博弈设定 | 合作、竞争或混合 | 仅限合作设定 | 合作设定 |
| 训练信号 | 每智能体评判器见全部动作 | 混合各智能体 Q 值的单调网络 | 集中式全局价值函数 |
| 策略类型 | 离策略（Off-policy） | 离策略（Off-policy） | 同策略（On-policy）PPO |
| 典型测试床 | Particle World | SMAC | Football、Hanabi、MPE |
| 主要局限 | 超过约 10 个智能体后评判器膨胀 | 团队回报须满足单调性 | 作为默认待超越基线 |
| 演示函数 | `run_maddpg_style` | `run_qmix_style` | `run_mappo_style` |

## MARL 训练范式对比
type: comparison
from: phases/09-reinforcement-learning/10-multi-agent-rl/docs/en.md

| 维度 | IQL / IPPO | CTDE | 自博弈（Self-play） | 联赛博弈（League play） |
|---|---|---|---|---|
| 核心思想 | 把其余智能体视作环境 | 集中训练，分散执行 | 与历史自身副本对弈 | 维护历史策略种群对弈 |
| 适用场景 | 弱耦合多任务 | 多智能体协同导航 | 零和双人博弈 | 存在循环克制策略的游戏 |
| 代表算法 | 独立 Q 学习 | MADDPG、COMA、MAPPO、QMIX | AlphaZero | AlphaStar |
| 备注 | 无理论收敛保证 | 当代最主流多智能体范式 | 可能陷入局部循环优势 | 额外引入剥削者（Exploiters） |

## 队列蜂群与固定分配对比
type: comparison
from: phases/16-multi-agent-and-swarms/09-parallel-swarm-networks/docs/en.md, phases/16-multi-agent-and-swarms/09-parallel-swarm-networks/code/main.py

| 维度 | 串行执行 | 固定分配 | 蜂群队列（Swarm） |
|---|---|---|---|
| 谁来领任务 | 单个工作节点 | 预先按工作节点 ID 绑定 | 工作节点从共享队列拉取 |
| 对应函数 | `run_sequential` | `run_fixed_assignment` | `run_swarm` |
| 负载均衡 | 无 | 先做完的节点空闲等待 | 自动动态均衡 |
| 适用场景 | 仅作串行基线 | 各任务耗时事先已知 | 大量相互独立的子任务 |
| 明显弱点 | 总墙钟时间过长 | 0 号节点可能分到所有慢任务 | 结果顺序与并发调试更复杂 |

## 方法选型原则
type: concepts
from: phases/16-multi-agent-and-swarms/19-swarm-optimization-pso-aco/docs/en.md, phases/16-multi-agent-and-swarms/20-marl-maddpg-qmix-mappo/docs/en.md, phases/16-multi-agent-and-swarms/09-parallel-swarm-networks/docs/en.md, phases/09-reinforcement-learning/10-multi-agent-rl/docs/en.md

- **PSO**: 适用于连续参数、廉价自动适应度评估、10–30 个粒子规模。
- **ACO**: 适用于需反复执行且要求可解释路由证据的任务分发场景。
- **二者皆不用**: 当适应度必须人工评审或延迟预算极度严苛时跳过。
- **遗传算法**: 适用于 PSO 无法覆盖的离散组合搜索空间。
- **蜂群（Swarm）**: 适用于大量彼此独立且耗时差异明显的任务。
- **主管（Supervisor）**: 当任务需要统一连贯的全局规划时使用。
- **MAPPO**: 合作型 MARL 任务的默认首选起点。
- **自博弈与联赛**: 零和博弈选经典自博弈；策略出现循环克制时升级联赛博弈。

## 运行各模式演示
type: task-table
from: phases/16-multi-agent-and-swarms/19-swarm-optimization-pso-aco/code/main.py, phases/16-multi-agent-and-swarms/20-marl-maddpg-qmix-mappo/code/main.py, phases/16-multi-agent-and-swarms/09-parallel-swarm-networks/code/main.py, phases/09-reinforcement-learning/10-multi-agent-rl/code/main.py, phases/16-multi-agent-and-swarms/19-swarm-optimization-pso-aco/docs/en.md

| 任务 | 代码 |
|---|---|
| 运行任一课程演示 | `python3 code/main.py` |
| 对 2 个提示词参数做 PSO | `history = run_lmpso()` |
| ACO 路由对比随机路由 | `run_amro_s(n_tasks=200, seed=0)` |
| 打印信息素路由表 | `print_pheromone_table(router)` |
| 统计各 MARL 500 轮达成步数 | `bench(label, runner)` |
| 从共享队列拉取并执行任务 | `run_swarm(tasks, n_workers)` |
| 网格环境独立 Q 学习 | `independent_q(episodes=1500)` |
| 16 个联合动作的联合 Q 学习 | `joint_q_learning(episodes=1500)` |

## PSO 更新公式实现
type: annotated-code
lang: python
from: phases/16-multi-agent-and-swarms/19-swarm-optimization-pso-aco/code/main.py

```python
w, c1, c2 = 0.6, 1.2, 1.2                  # 惯性、个体认知与社会学习权重
r1, r2 = rng.random(), rng.random()
cognitive = c1 * r1 * (p.p_best[d] - p.x[d])
social = c2 * r2 * (g_best_x[d] - p.x[d])
p.v[d] = w * p.v[d] + cognitive + social
p.x[d] += p.v[d]
p.x[d] = max(bounds[d][0], min(bounds[d][1], p.x[d]))  # 裁剪回合法参数边界
f = fitness(p.x)                           # 仅依赖黑盒评估器，无需梯度
if f > p.p_best_fit:                       # 更新个体最优后再检查 g_best_fit
```

## ACO 路由器实现
type: annotated-code
lang: python
from: phases/16-multi-agent-and-swarms/19-swarm-optimization-pso-aco/code/main.py

```python
router = PheromoneRouter(task_types, agents)   # 所有路径信息素初始为 1.0
aco_agent = router.choose(tt, rng)             # 按信息素权重概率采样智能体
aq = simulate_task(aco_agent, tt, rng)
router.deposit(tt, aco_agent, aq)
self.pheromones[task_type][a] *= (1.0 - self.decay)    # 全体智能体路径同步衰减
if quality >= self.quality_threshold:                   # 质量门禁：达标才奖励
    self.pheromones[task_type][agent] += self.reinforce * quality
```

## CTDE 集中训练分散执行模式
type: architecture
from: phases/16-multi-agent-and-swarms/20-marl-maddpg-qmix-mappo/docs/en.md, phases/09-reinforcement-learning/10-multi-agent-rl/docs/en.md

```arch
node | state | 1,1 | 全局状态 | 全部观测 + 联合动作 | store
node | critic | 2,1 | 集中式评判器 | 仅训练期使用 | model
node | o1 | 1,2 | 智能体 1 观测 | o_i |
node | a1 | 2,2 | 执行器 1 | mu_i(o_i) | process
node | o2 | 3,2 | 智能体 2 观测 | o_i |
node | a2 | 4,2 | 执行器 2 | mu_i(o_i) | process
edge | state | critic | 训练
edge | critic | a1 | 梯度
edge | o1 | a1 | 部署
edge | o2 | a2 | 部署
edge | critic | a2 | 梯度
```

## 课程代码默认值
type: defaults
from: phases/16-multi-agent-and-swarms/19-swarm-optimization-pso-aco/code/main.py, phases/09-reinforcement-learning/10-multi-agent-rl/code/main.py

| 设置项 | 默认值 | 说明 |
|---|---|---|
| `n_particles` | 20 | `run_lmpso` 种群粒子数 |
| `iterations` | 30 | PSO 迭代总轮数 |
| `decay` | 0.05 | 每次沉积前的信息素衰减率 |
| `reinforce` | 0.2 | 信息素增量等于 reinforce 乘以质量分 |
| `quality_threshold` | 0.6 | 低于该质量分不沉积信息素 |
| `n_tasks` | 200 | `run_amro_s` 路由的总任务数 |
| `epsilon` | 0.15 | `independent_q` 的探索率 |
| `gamma` | 0.95 | 折扣因子，配套 `alpha` 0.1 |

## 典型失效模式
type: troubleshooting
from: phases/16-multi-agent-and-swarms/19-swarm-optimization-pso-aco/docs/en.md, phases/16-multi-agent-and-swarms/09-parallel-swarm-networks/docs/en.md, phases/09-reinforcement-learning/10-multi-agent-rl/docs/en.md, phases/16-multi-agent-and-swarms/20-marl-maddpg-qmix-mappo/docs/en.md

| 现象 | 原因 | 修复方法 |
|---|---|---|
| 路由器锁死在低质智能体上 | 快但常错的节点拿到了信息素 | 对信息素沉积施加质量门禁 |
| 最优适应度曲线发散 | 数据分布偏移后发生灾难性漂移 | 重置信息素或将衰减率翻倍 |
| 蜂群很快遗忘历史优质解 | 信息素衰减速率过快 | 放慢衰减并监控最优适应度 |
| 长耗时任务始终得不到调度 | 发生队列饥饿（Starvation） | 使用带老化机制的优先级队列 |
| 同一任务输出重复出现两次 | 工作节点执行中途崩溃重投 | 保证工作节点幂等性与持久化队列 |
| 智能体策略彼此追逐震荡 | 策略漂移导致环境非平稳 | 使用集中式评判器并降低学习率 |
| 旧回放经验反而拖垮训练 | 经验来自早已被淘汰的旧对手 | 重新标注经验或按时效性加权 |
| 竞价智能体合谋出价为零 | 通过串通触发奖励作弊 | 审慎设计奖励函数与约束条件 |

## 常见问答
type: qa
from: phases/16-multi-agent-and-swarms/19-swarm-optimization-pso-aco/docs/en.md, phases/16-multi-agent-and-swarms/20-marl-maddpg-qmix-mappo/docs/en.md, phases/09-reinforcement-learning/10-multi-agent-rl/docs/en.md

- **为什么用无梯度方法优化提示词？** 提示词是离散字符串，PSO 与 ACO 只需黑盒评估器即可工作。
- **跑一次 20 粒子、50 轮 PSO 大约花多少钱？** 按每次调用约 $0.02 估算，总费用约 $20。
- **为什么 QMIX 能实现分散式执行？** 单调混合约束使每个智能体只需各自取局部 Q 值 argmax。
- **为什么大多数 LLM 智能体系统不用 MARL 训练？** 绝大多数系统由提示词驱动策略，仅在数据、奖励与基础设施完备时才做训练。
- **为什么联合 Q 学习演示在扩展时变慢？** 双智能体的联合动作空间高达 `|A|² = 16`。

## 上线检查清单
type: tips
from: phases/16-multi-agent-and-swarms/19-swarm-optimization-pso-aco/docs/en.md, phases/16-multi-agent-and-swarms/20-marl-maddpg-qmix-mappo/docs/en.md, phases/16-multi-agent-and-swarms/09-parallel-swarm-networks/docs/en.md

- 起步规模设为 10–20 个粒子、迭代 20–50 轮。
- 每轮记录一次信息素表或全局最优 `g_best`。
- 上报每轮消耗的调用成本指标（Cost-per-iteration）。
- 为每个蜂群任务绑定 Trace ID，队列积压时立即施加背压。
- 确保线上执行路径中每个智能体仅能看到局部观测 `o_i`。
- 完整记录每个智能体的观测与动作流以便复盘。
