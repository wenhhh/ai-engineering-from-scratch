---
id: orchestration-patterns
title: 编排模式对比
code: OP
subtitle: 在监督者、蜂群、层级架构、辩论或普通工作流之间做选型，附课程标准库 Python 实现。
hue: 285
sources: phases/14-agent-engineering/28-orchestration-patterns, phases/16-multi-agent-and-swarms/05-supervisor-orchestrator-pattern, phases/16-multi-agent-and-swarms/06-hierarchical-architecture, phases/16-multi-agent-and-swarms/09-parallel-swarm-networks, phases/14-agent-engineering/12-anthropic-workflow-patterns
source_hash: c3f552bc4f7bff2a
---

## 四种拓扑结构横向对比
type: comparison
span: 2
from: phases/14-agent-engineering/28-orchestration-patterns/docs/en.md, phases/16-multi-agent-and-swarms/09-parallel-swarm-networks/docs/en.md, phases/16-multi-agent-and-swarms/06-hierarchical-architecture/docs/en.md

| 维度 | 监督者-工作者 | 蜂群（Swarm） | 层级架构 | 辩论（Debate） |
|---|---|---|---|---|
| 由谁路由 | 单个中心 LLM | 无中心路由器 | 监督者套监督者 | 并行提案者 |
| 智能体通信 | 仅通过监督者中转 | 直接相互交接 | 仅叶子节点干活 | 交叉质询互评 |
| 演示轨迹 | 最清晰 | 最短 | 最深 | 最昂贵 |
| 适用规模 | 2-4 位专家 | 重延迟轻推理清晰度 | 大规模智能体群体 | 重精度轻成本 |
| 薄弱环节 | 监督者成为瓶颈 | 行为轨迹难以推理 | 任务分解漂移 | 开销极高 |
| 常见框架 | LangGraph `create_supervisor` | LangGraph 蜂群拓扑 | 嵌套子图或 Crew | 自定义实现 |

## 决策选型顺序
type: flow
from: phases/14-agent-engineering/28-orchestration-patterns/docs/en.md

1. **单智能体**: 从第 12 课的工作流模式起步。
2. **监督者-工作者**: 当需要 2-4 位领域专家协作时选用。
3. **蜂群（Swarm）**: 当低延迟比推理链条清晰度更重要时选用。
4. **层级架构**: 仅在单监督者上下文预算耗尽时启用。
5. **辩论（Debate）**: 当回答精度比计算成本更重要时启用。

## 带并行工作节点的监督者
type: architecture
from: phases/16-multi-agent-and-swarms/05-supervisor-orchestrator-pattern/docs/en.md, phases/16-multi-agent-and-swarms/05-supervisor-orchestrator-pattern/code/main.py

```arch
node | q | 1,2 | 用户查询 | | client
node | plan | 2,2 | Lead.plan | 3 个子问题 | model
node | w0 | 3,1 | 工作节点 0 | 全新上下文 | process
node | w1 | 3,2 | 工作节点 1 | 全新上下文 | process
node | w2 | 3,3 | 工作节点 2 | 全新上下文 | process
node | syn | 4,2 | 主导者汇总 | 仅看摘要 | model
edge | q | plan |
edge | plan | w0 | sub_q
edge | plan | w1 | sub_q
edge | plan | w2 | sub_q
edge | w0 | syn | 摘要
edge | w1 | syn | 摘要
edge | w2 | syn | 摘要
```

## 各模式适用时机
type: tips
from: phases/14-agent-engineering/12-anthropic-workflow-patterns/docs/en.md, phases/16-multi-agent-and-swarms/05-supervisor-orchestrator-pattern/docs/en.md, phases/16-multi-agent-and-swarms/09-parallel-swarm-networks/docs/en.md, phases/16-multi-agent-and-swarms/06-hierarchical-architecture/docs/en.md, phases/14-agent-engineering/28-orchestration-patterns/docs/en.md

- 能够预先枚举全部步骤时，使用确定性工作流。
- 下一步动作取决于上一步返回结果时，使用智能体。
- 研究类任务优先用监督者：每个工作节点拥有独立的 200k 词元窗口。
- 大量相互独立且耗时波动的任务选用蜂群模式。
- 任务天然拆分为独立子团队时选用层级架构。
- 第 2 步强依赖第 1 步输出时选用顺序流水线。
- 审计与重放比自适应更重要时选用静态图。
- 生产环境从 CrewAI Flow 起步，需要自主角色协作时再用 Crew。

## 代码中的五种工作流模式
type: task-table
span: 2
from: phases/14-agent-engineering/12-anthropic-workflow-patterns/code/main.py, phases/14-agent-engineering/12-anthropic-workflow-patterns/docs/en.md

| 任务 | 代码 |
|---|---|
| 提示链：第 N 步输出喂给第 N+1 步 | `prompt_chain(input_text, llm, steps)` |
| 路由分发：先分类再派发处理 | `route(input_text, classifier, handlers)` |
| 并行投票：运行 N 次取多数派 | `parallel_vote(prompt, llm, n=5)` |
| 编排-工作节点：动态派工并汇总 | `orchestrator_workers(task, workers, synth)` |
| 评估-优化器：循环迭代直至 PASS | `evaluator_optimizer(task, proposer, evaluator, max_iter=5)` |
| 未知分类标签的回退处理器 | `handlers.get(label) or handlers.get("default")` |
| 运行全部五种模式演示 | `python3 code/main.py` |

## 主导者扇出至多线程
type: annotated-code
lang: python
from: phases/16-multi-agent-and-swarms/05-supervisor-orchestrator-pattern/code/main.py

```python
sub_questions = self.plan(query)                  # 拆分为 3 个子问题
results: list[WorkerResult | None] = [None] * len(sub_questions)
threads: list[threading.Thread] = []
for i, sq in enumerate(sub_questions):
    w = Worker(worker_id=i, trace=self.trace)     # 每个子问题配全新工作节点
    th = threading.Thread(target=w.run, args=(sq, results, i))
    threads.append(th)
    th.start()                                    # 所有工作节点同时启动
for th in threads:
    th.join()                                     # 挂钟耗时接近最大值而非累加和
synthesis = self.synthesize(query, [r for r in results if r is not None])
```

## 蜂群工作节点共享同一队列拉取任务
type: annotated-code
lang: python
from: phases/16-multi-agent-and-swarms/09-parallel-swarm-networks/code/main.py

```python
q: queue.Queue = queue.Queue()
for t in tasks:
    q.put(t)                          # 无需编排器逐个派发任务
def worker(wid: int) -> None:
    while True:
        try:
            task = q.get_nowait()
        except queue.Empty:
            return                    # 队列取空后工作节点退出
        fake_work(task)
        with lock:
            counts[wid] += 1          # 处理快的工作节点自动拉取更多任务
        q.task_done()
```

## 限制与预算默认值
type: defaults
from: phases/14-agent-engineering/28-orchestration-patterns/code/main.py, phases/14-agent-engineering/28-orchestration-patterns/docs/en.md, phases/14-agent-engineering/12-anthropic-workflow-patterns/code/main.py, phases/16-multi-agent-and-swarms/06-hierarchical-architecture/docs/en.md, phases/16-multi-agent-and-swarms/05-supervisor-orchestrator-pattern/docs/en.md

| 设置 | 默认值 | 说明 |
|---|---|---|
| 蜂群交接跳数 | 3 | `while hops < 3` 防止 A 与 B 来回互踢 |
| `parallel_vote` `n` | 5 | 同一提示词采样 5 次多数表决 |
| `max_iter` | 5 | 评估-优化器最多尝试 5 轮 |
| 层级树深度 | 2 | 超过 3 层会掩盖绝大多数底层错误 |
| 对账协商轮数 | 2 | 超出后顶层管理者必须拍板提交 |
| 工作节点超时 | 2× median runtime | 终止后拆窄重新派发或跳过 |
| 工作节点词元上限 | 10× | 相对于预期汇总输入量的倍数上限 |
| 监督者专家数 | 2-4 | 决策选型顺序第 2 步的建议规模 |

## 核心量化指标
type: concepts
from: phases/16-multi-agent-and-swarms/05-supervisor-orchestrator-pattern/docs/en.md, phases/16-multi-agent-and-swarms/09-parallel-swarm-networks/code/main.py, phases/14-agent-engineering/12-anthropic-workflow-patterns/docs/en.md

- **研究增益**: 内部研究评测中较单智能体 Opus 4 提升 +90.2%。
- **词元占比**: BrowseComp 评测中 80% 的成绩方差仅由词元消耗量解释。
- **词元成本**: 多智能体耗费的词元约为单智能体的 15 倍。
- **按复杂度投入**: 简单查询用 1 个智能体 3-10 次工具调用；复杂任务用 10+ 智能体。
- **挂钟加速**: 3 个耗时 0.3 秒的工作节点并行约 0.35 秒完成，而非 0.9 秒。
- **蜂群演示**: 共 8 个任务（4 慢 0.4s、4 快 0.1s），由 4 个工作节点拉取。
- **模式代码量**: 每种基础工作流模式约只需 10-15 行代码。

## 常见故障与修复
type: troubleshooting
col: 3
from: phases/14-agent-engineering/28-orchestration-patterns/docs/en.md, phases/16-multi-agent-and-swarms/05-supervisor-orchestrator-pattern/docs/en.md, phases/16-multi-agent-and-swarms/06-hierarchical-architecture/docs/en.md, phases/16-multi-agent-and-swarms/09-parallel-swarm-networks/docs/en.md

| 现象 | 原因 | 修复方法 |
|---|---|---|
| 对错误的问题给出精确答案 | 主导者在规划阶段产生幻觉 | 记录规划并对照原始查询做 diff |
| 汇总结果被无关内容污染 | 工作节点过度发散探索 | 设定明确的任务作用域边界 |
| 用户看不到任何冲突分歧 | 主导者静默采纳了其中一方 | 发起追问或显式呈报分歧 |
| 分支团队研究跑偏了主题 | 管理者错标了子分支目标 | 增设携带原始查询的金丝雀工作节点 |
| 子管理者陷入循环 | 共识协商死循环 | 为对账协商设定严格轮数预算 |
| 长任务长期得不到调度 | 队列发生饥饿 | 采用带老化提权的优先级队列 |
| 崩溃恢复后任务重复执行 | 工作节点中途崩溃重跑 | 保证工作节点幂等并使用持久化队列 |

## 工作流与智能体对比
type: comparison
from: phases/14-agent-engineering/12-anthropic-workflow-patterns/docs/en.md

| 维度 | 工作流（Workflow） | 智能体（Agent） |
|---|---|---|
| 控制图归属 | 工程师硬编码 | 模型自主决定 |
| 步数上界 | 有界可控 | 可能无限发散 |
| 调试难度 | 较易定位 | 失效模式复杂隐蔽 |
| 合规审计 | 审计员直接阅读静态图 | 需从运行轨迹事后推断 |
| 适用任务 | 路径可预测的流程 | 开放式探索与研究 |

## 常见问题
type: qa
from: phases/14-agent-engineering/28-orchestration-patterns/docs/en.md, phases/16-multi-agent-and-swarms/05-supervisor-orchestrator-pattern/docs/en.md, phases/16-multi-agent-and-swarms/06-hierarchical-architecture/docs/en.md, phases/16-multi-agent-and-swarms/09-parallel-swarm-networks/docs/en.md

- **为什么要通过工具调用来做监督？** 因为你可以精确控制每位专家能看到的上下文。
- **为什么监督者模式在研究任务上胜出？** 核心机制是每个子智能体都拥有全新的独立上下文。
- **为什么需要彩虹部署？** 智能体长时运行且有状态，直接蓝绿切换会打断在途任务。
- **层级架构的错误通常暴露在哪里？** 往往到顶层汇总才显现，此时距离人类可介入的位置已隔了一层。
- **为什么撰写报告不宜用蜂群模式？** 蜂群产出的是零散独立的事实，而非结构连贯的报告。
- **如何调试蜂群系统？** 为每个任务分配唯一追踪 ID，在任务开始和结束时成对记录日志。
