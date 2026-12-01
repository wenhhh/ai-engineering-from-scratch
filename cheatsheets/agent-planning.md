---
id: agent-planning
title: 智能体规划：工作流、HTN 与规划-执行
code: AW
subtitle: 在固定工作流、HTN 与演化规划器或重规划执行器间做出选型；附带课程中的标准库 Python 实现。
hue: 32
sources: phases/14-agent-engineering/11-planning-htn-and-evolutionary, phases/14-agent-engineering/12-anthropic-workflow-patterns, phases/19-capstone-projects/24-plan-execute-control-flow, phases/14-agent-engineering/44-plan-from-evidence
source_hash: a8a82f6190c759eb
---

## 选择合适的规划器
type: comparison
from: phases/14-agent-engineering/11-planning-htn-and-evolutionary/docs/en.md, phases/14-agent-engineering/12-anthropic-workflow-patterns/docs/en.md

| 对比维度 | 工作流（Workflow） | HTN + ChatHTN | AlphaEvolve | ReAct / ReWOO |
|---|---|---|---|---|
| 决策主体 | 工程师 | 符号推理层 | 评估器择优筛选 | 模型自身 |
| 确定性保证 | 步数有界可控 | 可证明的正确性 | 按适应度选出最优方案 | 无形式化保证 |
| 前置条件 | 步骤可预先穷举 | 算子模式定义 | 可机检的适应度函数 | 回路内嵌入 LLM |
| 适用场景 | 可预测、受合规约束 | 调度规划、受策略约束 | 编译器优化 | 开放式探索研究 |
| LLM 职责 | 在固定代码路径上调用 | 无匹配方法时兜底分解 | 提出候选变异方案 | 逐步自主选择动作 |

## 代码中的五种工作流模式
type: task-table
from: phases/14-agent-engineering/12-anthropic-workflow-patterns/code/main.py, phases/14-agent-engineering/12-anthropic-workflow-patterns/docs/en.md
span: 2

| 任务 | 代码 |
|---|---|
| 提示词链：第 N 步输出作第 N+1 步输入 | `prompt_chain(input_text, llm, steps)` |
| 路由分发：先分类再派发处理 | `route(input_text, classifier, handlers)` |
| 并行投票：运行 N 次取多数票 | `parallel_vote(prompt, llm, n=5)` |
| 编排器-工作者：按需调度专家 | `orchestrator_workers(task, workers, synth)` |
| 评估-优化循环：迭代直至 PASS | `evaluator_optimizer(task, proposer, evaluator, max_iter=5)` |
| 未知路由标签兜底 | `handlers.get("default")` 返回 "escalate to human" |
| 运行全部五个演示 | `python3 code/main.py` |

## 规划-执行（Plan-Execute）执行器
type: flow
from: phases/19-capstone-projects/24-plan-execute-control-flow/docs/en.md, phases/19-capstone-projects/24-plan-execute-control-flow/code/main.py

1. **规划器**: `planner(goal, history, None)` 返回初始计划，发出事件 `plan.commit`。
2. **执行器**: 通过分发器运行 `plan[cursor]`，发出事件 `step.start` 与 `step.end`。
3. **执行器**: 成功后追加到历史并推进游标至下一步。
4. **执行器**: 遇到异常时记录 `step.error` 并设置 `last_error`。
5. **预算检查**: 若 `replans_used >= self.max_replans`，以 `replan_budget` 失败返回。
6. **规划器**: 调用 `planner(goal, history, last_error)` 生成新计划，发出 `plan.draft`。
7. **执行器**: 发出 `plan.diff`，提交新计划并将 `cursor = 0` 重置。
8. **执行器**: 最后一步成功后发出 `session.complete` 及 `goal_met`。

## 证据计划执行波次
type: architecture
from: phases/14-agent-engineering/44-plan-from-evidence/docs/en.md, phases/14-agent-engineering/44-plan-from-evidence/code/main.py

```arch
node | contract | 1,1 | contract | 第 1 波，契约评审 | process
node | impl | 2,1 | implementation | 第 2 波，unittest | process
node | docs | 2,2 | docs | 第 2 波，check_links.py | process
node | integ | 3,1 | integration | 第 3 波，验收门禁 | process
edge | contract | impl | depends_on
edge | contract | docs | depends_on
edge | impl | integ |
edge | docs | integ |
```

## 运行可重规划智能体
type: annotated-code
lang: python
from: phases/19-capstone-projects/24-plan-execute-control-flow/code/main.py

```python
agent = PlanExecuteAgent(
    planner=make_deterministic_planner(fail_step_id=2, recovery="route_around"),
    executor=executor,              # (tool_name, args) -> result，失败抛 ToolFailure
    max_steps=12, max_replans=5,    # 两项预算均为硬上限
)
res = agent.run("ship the report")
res.status, res.reason              # "completed" 与 "goal_met"
res.revisions                       # PlanDiff 对象列表
r.to_dict()                         # revision、removed、added、revised
Step(2, "transform", {"mode": "v2"}, "computed via fallback")
```

## 带 LLM 兜底的 HTN 规划器
type: annotated-code
lang: python
from: phases/14-agent-engineering/11-planning-htn-and-evolutionary/code/main.py

```python
op = Operator("open_editor", ("logged_in",), ("editor_open",))
m = Method("ship_change_m1", "ship_change", ("logged_in",),
           ("open_editor", "write_tests", "run_tests", "open_pr"))
planner = HTNPlanner(operators=operators, methods=methods, llm=llm)
plan = planner.plan("ship_change", {"logged_in"})  # 返回算子列表或 None
planner.cached_methods      # 缓存的 LLM 分解结果供下次复用
planner.llm.calls           # 缓存命中时新增 LLM 调用为 0
```

## 规划核心术语
type: concepts
from: phases/14-agent-engineering/11-planning-htn-and-evolutionary/docs/en.md, phases/14-agent-engineering/12-anthropic-workflow-patterns/docs/en.md, phases/19-capstone-projects/24-plan-execute-control-flow/docs/en.md

- **算子（Operator）**: 带前置条件与后置效果的原语动作。
- **方法（Method）**: 带前置条件的规则，用于将复合任务分解为子任务。
- **ChatHTN**: 当没有现成方法匹配时，由符号规划器向 LLM 求助分解。
- **适应度函数**: 对输出进行打分的确定性、可机检评估函数。
- **增强型 LLM**: 接入检索、工具与记忆的 LLM，是构建系统的原子单元。
- **expected_outcome**: 规划器的成功条件；执行器本身并不强制校验它。
- **重规划（Replan）**: 将执行错误回传给规划器，这是脚本迈向智能体的分水岭。

## 默认值
type: defaults
from: phases/19-capstone-projects/24-plan-execute-control-flow/code/main.py, phases/19-capstone-projects/24-plan-execute-control-flow/docs/en.md, phases/14-agent-engineering/11-planning-htn-and-evolutionary/code/main.py, phases/14-agent-engineering/12-anthropic-workflow-patterns/code/main.py

| 设置 | 默认值 | 说明 |
|---|---|---|
| `max_steps` | `12` | 总步数执行上限（包含重规划） |
| `max_replans` | `5` | 初始规划之后允许的最大重规划次数 |
| `max_depth` | `12` | HTN 递归深度上限，超出返回 None |
| `max_iter` | `5` | 评估-优化循环最大轮次 |
| `n` | `5` | `parallel_vote` 中的投票样本数 |
| `generations` | `12` | 演化算法示例代数，6 个中保留前 3 |

## 故障与修复
type: troubleshooting
from: phases/19-capstone-projects/24-plan-execute-control-flow/code/main.py, phases/19-capstone-projects/24-plan-execute-control-flow/docs/en.md, phases/14-agent-engineering/44-plan-from-evidence/code/main.py, phases/14-agent-engineering/11-planning-htn-and-evolutionary/docs/en.md

| 症状 | 原因 | 修复 |
|---|---|---|
| `failed`，原因为 `replan_budget` | 规划器反复返回同一失效计划 | 传入 `last_error` 并绕过失败路径 |
| `failed`，原因为 `step_budget` | 重规划新增步骤超出 `max_steps` | 缩短计划或复用历史结果 |
| `failed`，原因为 `no_plan` | 规划器返回空列表 `[]` | 为该类错误补充恢复计划 |
| `dependency cycle among:` | 工作项之间存在循环等待 | 解决依赖背后的需求或设计冲突 |
| `has no repository evidence` | 工作项的 `evidence` 字段为空 | 引用具体的仓库事实依据 |
| `has no proof command` | `proof` 字段为空 | 给出一条明确的验证命令 |
| HTN 正确性崩溃 | 缺乏前置条件/效果模式约束 | 对照算子模式校验 LLM 输出 |
| 演化搜索不收敛 | 直接问 LLM 代码是否更好 | 改用快速、确定性的程序化评估器 |

## 常用命令
type: command-table
from: phases/14-agent-engineering/44-plan-from-evidence/docs/en.md, phases/19-capstone-projects/24-plan-execute-control-flow/code/main.py, phases/14-agent-engineering/11-planning-htn-and-evolutionary/docs/en.md

| 命令 | 作用 |
|---|---|
| `python3 code/main.py` | 运行课程示例并打印执行追踪 |
| `python3 -m unittest discover code/tests -v` | 运行证据计划单元测试套件 |
| `outputs/evidence-plan.json` | 第 44 课生成的计划文件，状态为 ready 或 blocked |

## 常见问题
type: qa
from: phases/14-agent-engineering/12-anthropic-workflow-patterns/docs/en.md, phases/14-agent-engineering/11-planning-htn-and-evolutionary/docs/en.md, phases/19-capstone-projects/24-plan-execute-control-flow/docs/en.md, phases/14-agent-engineering/44-plan-from-evidence/docs/en.md

- **选用工作流还是智能体？** 能提前穷举步骤就用工作流；下一步取决于上一步结果时再用智能体。
- **为什么要限制重规划次数与总步数？** 有上限的重规划能更快失败并给出明确原因。
- **为什么 ChatHTN 能保证正确性？** LLM 输出只作为候选分解传入，模式校验会拒绝不合法的方案。
- **哪些步骤可以并行执行？** 位于同一波次的步骤可并行；集成阶段会等待所有前置分支完成。

## 实用提示
type: tips
from: phases/14-agent-engineering/11-planning-htn-and-evolutionary/docs/en.md, phases/14-agent-engineering/12-anthropic-workflow-patterns/docs/en.md, phases/19-capstone-projects/24-plan-execute-control-flow/docs/en.md, phases/14-agent-engineering/44-plan-from-evidence/docs/en.md

- 从直接调用 API 起步；先尝试 ReAct 或 ReWOO，再考虑 HTN。
- 先定义契约，再编写具体实现。
- 为每个工作项写明 ID、变更内容、证据、依赖与验证命令。
- 每次修订计划都发出计划差异（PlanDiff），不要静默重写。
- 将计划保存在工作目录旁，不要只留在对话复选框里。
