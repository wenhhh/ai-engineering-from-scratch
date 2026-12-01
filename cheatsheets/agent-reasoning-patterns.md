---
id: agent-reasoning-patterns
title: ReAct、ReWOO、Reflexion 与思维树
code: RR
subtitle: 选择、构建并适时终止智能体推理循环：ReAct、ReWOO、Reflexion、ToT、LATS、Self-Refine、CRITIC 与 CoT。
hue: 280
sources: phases/14-agent-engineering/01-the-agent-loop, phases/14-agent-engineering/02-rewoo-plan-and-execute, phases/14-agent-engineering/03-reflexion-verbal-rl, phases/14-agent-engineering/04-tree-of-thoughts-lats, phases/14-agent-engineering/05-self-refine-and-critic, phases/11-llm-engineering/02-few-shot-cot
source_hash: f39d998186f057e3
---

## 四种推理模式横向对比
type: comparison
span: 2
from: phases/14-agent-engineering/01-the-agent-loop/docs/en.md, phases/14-agent-engineering/02-rewoo-plan-and-execute/docs/en.md, phases/14-agent-engineering/03-reflexion-verbal-rl/docs/en.md, phases/14-agent-engineering/04-tree-of-thoughts-lats/docs/en.md, phases/11-llm-engineering/02-few-shot-cot/docs/en.md

| 对比维度 | ReAct | ReWOO | Reflexion | ToT / LATS |
|---|---|---|---|---|
| 角色分工 | Thought、Action、Observation | Planner、Workers、Solver | Actor、Evaluator、Self-Reflector | 策略网络、价值函数、搜索 |
| LLM 调用 | 每步一次 | 规划一次、求解一次 | 每次试验运行一轮 | 每个搜索节点一次 |
| 观察位置 | 贯穿每一步 | 不进入规划器 | 作为反思写入下一轮试验 | 融入价值函数评分 |
| Token 开销 | 随深度线性/平方增长 | HotpotQA 上减少约 5 倍 | 随记忆缓冲区增长 | 相当于 CoT 的 100-1000 倍 |
| 论文表现 | ALFWorld +34 分 | HotpotQA 准确率 +4 | 在 ALFWorld 上击败 ReAct | 24 点游戏：4% 提升至 74% |
| 主要失效 | 循环步数爆炸 | 静态计划缺乏应变 | 记忆腐化 | 价值评估器存在噪声 |

## 各模式适用场景
type: concepts
from: phases/14-agent-engineering/02-rewoo-plan-and-execute/docs/en.md, phases/14-agent-engineering/03-reflexion-verbal-rl/docs/en.md, phases/14-agent-engineering/04-tree-of-thoughts-lats/docs/en.md, phases/14-agent-engineering/05-self-refine-and-critic/docs/en.md

- **ReAct**: 适合短程任务、未知环境以及需要响应式异常处理的场景。
- **ReWOO**: 适合结构化任务、工具已知且可并行获取证据的场景。
- **Plan-and-Execute**: 类似 ReWOO，但支持在部分执行后触发重规划。
- **Plan-and-Act**: 适合超长程（>30 步）的网页、移动端或桌面操控任务。
- **Reflexion**: 适合有明确失败信号且任务类型重复出现的场景。
- **ToT / LATS**: 适合拥有低成本可靠价值函数、且正确性优先于耗时的场景。
- **Self-Refine**: 无外部验证器时，由同一模型完成生成与自我批评。
- **CRITIC**: 存在外部验证器（如搜索、代码执行、计算器、测试）时使用。

## ReAct 循环：AgentLoop.run
type: flow
from: phases/14-agent-engineering/01-the-agent-loop/code/main.py, phases/14-agent-engineering/01-the-agent-loop/docs/en.md

1. **用户**: 消息作为 `user` 轮次写入历史记录。
2. **LLM**: `respond(history)` 返回思考与动作，或 `finish`。
3. **ToolRegistry**: `dispatch(call)` 按名称执行对应工具。
4. **格式化器**: 未知工具或错误参数返回 `error:` 字符串，而非崩溃。
5. **循环**: 动作轮次与观察结果追加进历史，跳转回第 2 步。
6. **停止**: 触发 `finish`、无工具调用、达最大轮次/Token 或触发护栏。
7. **预算**: 达到 `max_turns` 后循环返回 "budget exhausted"。

## ReWOO：规划、取证与求解
type: architecture
from: phases/14-agent-engineering/02-rewoo-plan-and-execute/code/main.py, phases/14-agent-engineering/02-rewoo-plan-and-execute/docs/en.md

```arch
node | q | 1,2 | 问题 | user_question | client
node | plan | 2,2 | 规划器 | 规划 DAG，无观察 | model
node | e1 | 3,1 | 工作器 E1 | 查询首都 | process
node | e2 | 3,2 | 工作器 E2 | 查询 #E1 人口 | process
node | e3 | 3,3 | 工作器 E3 | round_million #E2 | process
node | solve | 4,2 | 求解器 | 问题、计划、证据 | model
edge | q | plan |
edge | plan | e1 | 拓扑序
edge | e1 | e2 | #E1
edge | e2 | e3 | #E2
edge | e3 | solve | 证据
```

## Reflexion 单轮试验
type: flow
from: phases/14-agent-engineering/03-reflexion-verbal-rl/code/main.py, phases/14-agent-engineering/03-reflexion-verbal-rl/docs/en.md

1. **执行者（Actor）**: `actor.act(memory)` 生成候选执行轨迹。
2. **评估器（Evaluator）**: `binary_evaluator(attempt, TARGET)` 返回是否成功与差值。
3. **自我反思器**: 写出一句简短反思，例如 "pick larger values"。
4. **情景记忆**: `memory.add` 存入反思；超过 `max_len` 时淘汰最旧记录。
5. **下一轮试验**: 全新开始但可见历史反思；一旦成功即结束运行。

## LATS：单次 MCTS 迭代
type: flow
from: phases/14-agent-engineering/04-tree-of-thoughts-lats/docs/en.md, phases/14-agent-engineering/04-tree-of-thoughts-lats/code/main.py

1. **选择（Select）**: 按 `Q(s, a) + c * sqrt(ln N(s) / N(s, a))` 从根节点选至叶节点。
2. **扩展（Expand）**: 用策略模型为当前节点生成 K 个子节点。
3. **模拟（Simulate）**: 从子节点展开推演，用价值函数为叶节点打分。
4. **反向传播**: 沿路径为 `visits` 加 1，并将奖励累加至 `value_sum`。

## 代码常用操作
type: task-table
from: phases/14-agent-engineering/01-the-agent-loop/code/main.py, phases/14-agent-engineering/02-rewoo-plan-and-execute/code/main.py, phases/14-agent-engineering/03-reflexion-verbal-rl/code/main.py, phases/14-agent-engineering/04-tree-of-thoughts-lats/code/main.py, phases/14-agent-engineering/05-self-refine-and-critic/code/main.py

| 任务 | 代码 |
|---|---|
| 注册工具 | `tools.register("calculator", calculator)` |
| 对计划 DAG 拓扑排序 | `topological(plan)` |
| 填充 #E 引用占位 | `resolve_references(value, evidence)` |
| 带记忆运行 Reflexion | `run_reflexion(max_trials=4, use_memory=True)` |
| ToT 广度优先搜索 | `tot_bfs(root_tot)` |
| LATS 蒙特卡洛树搜索 | `mcts(root_lats, iterations=80, rng=rng)` |
| CRITIC 外部验证循环 | `run_loop("world facts", use_critic=True)` |

## CoT 逐级升级流水线
type: annotated-code
lang: python
from: phases/11-llm-engineering/02-few-shot-cot/code/advanced_prompting.py, phases/11-llm-engineering/02-few-shot-cot/docs/en.md

```python
single_answer, _ = few_shot_cot_solve(question, examples, client, model)  # 采样温度 0.0
sc_answer, confidence, reasonings, votes = self_consistency_solve(
    question, examples, client, model, n_samples=5
)                                                   # 温度 0.7，多数投票
if confidence >= 0.8 and single_answer == sc_answer:
    return sc_answer                                # 5 次采样中至少 4 次一致
tot_answer, tot_reasoning = tree_of_thought_solve(
    question, client, model, breadth=3, depth=2
)                                                   # 难题升级为树搜索
```

## 提示词推理阶梯（GPT-5，GSM8K）
type: comparison
from: phases/11-llm-engineering/02-few-shot-cot/docs/en.md

| 对比维度 | 零样本 CoT | 少样本 CoT | 自洽性投票 (N=5) | 思维树（ToT） |
|---|---|---|---|---|
| API 调用次数 | 1 | 1 | 5 | 10-40+ |
| Token 开销 | 50-200 tokens | 300-600 tokens | 5 倍 Token 成本 | 10-40 倍 Token 成本 |
| 准确率 | 97% | 98% | 98.5% | 24 点游戏 74% |
| 最适用场景 | 快速提升推理效果 | 最大化单次调用准确率 | 高风险决策推理 | 搜索与规划类难题 |

## 课程代码默认值
type: defaults
from: phases/14-agent-engineering/01-the-agent-loop/code/main.py, phases/14-agent-engineering/03-reflexion-verbal-rl/code/main.py, phases/14-agent-engineering/04-tree-of-thoughts-lats/code/main.py, phases/14-agent-engineering/05-self-refine-and-critic/code/main.py, phases/11-llm-engineering/02-few-shot-cot/code/advanced_prompting.py, phases/11-llm-engineering/02-few-shot-cot/docs/en.md

| 设置 | 默认值 | 说明 |
|---|---|---|
| `max_turns` | 12 | AgentLoop 轮次预算；示例设为 10 |
| `max_len` | 6 | EpisodicMemory 容量上限 |
| `max_iters` | 4 | `run_loop` 中的自我精炼轮次上限 |
| `uct` 中的 `c` | 1.4 | 探索权重系数 |
| `max_expansions_per_level` | 8 | ToT BFS 每层扩展宽度上限 |
| `max_depth` | 3 | ToT BFS 最大搜索深度 |
| `n_samples` | 5 | 自洽性投票采样次数 |
| `temperature` | 0.7 | 采样路径温度；设为 0.0 时所有样本相同 |

## 故障排查
type: troubleshooting
from: phases/14-agent-engineering/01-the-agent-loop/docs/en.md, phases/14-agent-engineering/02-rewoo-plan-and-execute/code/main.py, phases/14-agent-engineering/03-reflexion-verbal-rl/docs/en.md, phases/14-agent-engineering/04-tree-of-thoughts-lats/docs/en.md, phases/14-agent-engineering/05-self-refine-and-critic/docs/en.md

| 症状 | 原因 | 修复 |
|---|---|---|
| 智能体在 400 错误下产生成功幻觉 | 错误未被反馈回循环 | 将每条错误转化为观察字符串 |
| 网页内容反过来给智能体下达指令 | 信任边界崩塌 | 仅将直接用户指令视为合法权限 |
| "cyclic plan or unresolved reference" | 步骤引用了不存在的节点 | 修正计划中的 #E 引用编号 |
| 重复运行变慢且出现过时建议 | 记忆腐化 | 对反思记录做压缩或设置 TTL |
| 反思对后续尝试毫无帮助 | 外部故障（如网络中断） | 不要将一次性偶发波动写入记忆 |
| 批评阶段总是回复“看起来不错” | 橡皮图章式自我肯定循环 | 改用结构上截然不同的提示词 |
| 搜索找到高分但错误的答案 | 价值评估器存在噪声 | 仅在拥有可靠价值函数时启用搜索 |

## 常见问题
type: qa
from: phases/14-agent-engineering/02-rewoo-plan-and-execute/docs/en.md, phases/14-agent-engineering/04-tree-of-thoughts-lats/docs/en.md, phases/14-agent-engineering/05-self-refine-and-critic/docs/en.md, phases/11-llm-engineering/02-few-shot-cot/docs/en.md

- **为什么 ReWOO 消耗的 Token 更少？** ReAct 每次提示词都携带此前所有步骤；ReWOO 工作器只接收当前工具调用。
- **为什么 7B 模型也能做规划？** 规划器不看具体观察输出，只需从 175B 教师模型的规划模式中学习。
- **LATS 在 ToT 基础上增加了什么？** MCTS；由 LLM 同时充当策略、价值函数与自我反思器。
- **为什么 Self-Refine 需要保留历史？** 精炼需要看到此前输出与批评意见；丢掉历史会导致质量急剧下滑。
- **为什么优先选择 CRITIC 而非 Self-Refine？** 模型产生幻觉时，往往对自己的错误输出深信不疑。
- **需要给推理模型额外加 CoT 提示吗？** 不需要，o 系列与 DeepSeek-R1 已在内部执行 CoT。

## 实用提示
type: tips
from: phases/14-agent-engineering/02-rewoo-plan-and-execute/docs/en.md, phases/14-agent-engineering/04-tree-of-thoughts-lats/outputs/skill-search-policy.md, phases/14-agent-engineering/05-self-refine-and-critic/docs/en.md

- 从最简单的模式起步：单次工具调用加总结无需引入 ReWOO。
- 验证器通过时立即停止精炼循环，同时用 `max_iterations` 兜底封顶。
- 将分支因子 K 控制在 3-5；K=10 会使成本爆炸。
