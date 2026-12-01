---
id: multi-agent
title: 多智能体系统
code: MA
subtitle: 智能体、交接、共享状态与编排器；选择协作模式、投票表决、保存检查点并排查常见失效。
hue: 290
sources: phases/16-multi-agent-and-swarms/01-why-multi-agent, phases/16-multi-agent-and-swarms/04-primitive-model, phases/16-multi-agent-and-swarms/05-supervisor-orchestrator-pattern, phases/16-multi-agent-and-swarms/06-hierarchical-architecture, phases/16-multi-agent-and-swarms/10-group-chat-speaker-selection, phases/16-multi-agent-and-swarms/11-handoffs-and-routines, phases/16-multi-agent-and-swarms/13-shared-memory-blackboard, phases/16-multi-agent-and-swarms/14-consensus-and-bft, phases/16-multi-agent-and-swarms/15-voting-debate-topology, phases/16-multi-agent-and-swarms/22-production-scaling-queues-checkpoints, phases/16-multi-agent-and-swarms/23-failure-modes-mast-groupthink, phases/16-multi-agent-and-swarms/24-evaluation-coordination-benchmarks
source_hash: 9bf0ef3e6f00c9b1
---

## 四大核心原语
type: architecture
from: phases/16-multi-agent-and-swarms/04-primitive-model/docs/en.md, phases/16-multi-agent-and-swarms/04-primitive-model/code/main.py, phases/16-multi-agent-and-swarms/13-shared-memory-blackboard/docs/en.md, phases/16-multi-agent-and-swarms/22-production-scaling-queues-checkpoints/docs/en.md, phases/16-multi-agent-and-swarms/22-production-scaling-queues-checkpoints/code/main.py

```arch
node | orch | 2,1 | 编排器 | 静态、交接、选择器
node | ckpt | 4,1 | 检查点存储 | thread_id, super_step
node | a | 1,2 | 研究员智能体 | 提示词 + 工具
node | b | 2,2 | 撰稿人智能体 | 无状态
node | c | 3,2 | 审阅者智能体 | 无状态
node | pool | 2,3 | 共享状态池 | 消息池
node | bb | 1,3 | 黑板 | 主题发布/订阅
node | ver | 3,3 | 校验器 | 只读权限
edge | orch | b | 运行
edge | orch | ckpt | 每步保存
edge | a | b | 交接
edge | b | c | 交接
edge | b | pool | 追加
edge | a | bb | 发布
edge | pool | ver | 读取
```

## 协同调度智能体
type: task-table
from: phases/16-multi-agent-and-swarms/04-primitive-model/code/main.py, phases/16-multi-agent-and-swarms/05-supervisor-orchestrator-pattern/code/main.py, phases/16-multi-agent-and-swarms/10-group-chat-speaker-selection/code/main.py, phases/16-multi-agent-and-swarms/11-handoffs-and-routines/code/main.py, phases/16-multi-agent-and-swarms/13-shared-memory-blackboard/code/main.py

| 任务 | 代码 |
|---|---|
| 共享同一个消息池 | `state = SharedState()` 然后 `state.append(<msg>)` |
| 按固定顺序运行 | `StaticOrchestrator(<order>).run(team, state)` |
| 由当前智能体选择下一棒 | `HandoffOrchestrator("<start>").run(team, state)` |
| 由选择器决定下一棒 | `LLMSelectorOrchestrator("<start>", round_robin_selector)` |
| 通过工具函数交接 | `def transfer_to_refunds() -> "Agent": return refund_agent` |
| 运行群聊轮次 | `run_groupchat(AGENTS, <selector>, max_rounds=8, label="<label>")` |
| 扇出并行工作线程 | `threading.Thread(target=w.run, args=(sq, results, i))` |
| 向黑板主题发布消息 | `bb.publish("<writer>", "<topic>", "<content>", "<prompt>")` |

## 投票、持久化与过载保护
type: task-table
from: phases/16-multi-agent-and-swarms/14-consensus-and-bft/code/main.py, phases/16-multi-agent-and-swarms/22-production-scaling-queues-checkpoints/code/main.py, phases/16-multi-agent-and-swarms/23-failure-modes-mast-groupthink/code/main.py

| 任务 | 代码 |
|---|---|
| 统计多数票 | `plurality(votes)` |
| 按置信度加权投票 | `cp_wbft(votes, threshold=0.5)` |
| 无主节点共识选取 | `decentllms(votes)` |
| 保存检查点 | `store.write(thread_id, super_step, dict(state))` |
| 崩溃后恢复运行 | `store.latest(thread_id)` |
| 为智能体分配队列 | `AgentQueue("<agent_id>").enqueue(<msg>)` |
| 阻断重试风暴 | `if not breaker.allow(): ...` 然后 `breaker.record(ok)` |

## 单次监督者运行流程
type: flow
from: phases/16-multi-agent-and-swarms/05-supervisor-orchestrator-pattern/code/main.py, phases/16-multi-agent-and-swarms/05-supervisor-orchestrator-pattern/docs/en.md

1. **主导者**: 调用 `plan(query)` 将查询拆分为若干子问题。
2. **主导者**: 为每个子问题启动一个 `Worker` 线程。
3. **工作节点**: 从全新上下文出发，专注回答单个窄问题。
4. **工作节点**: 输出包含摘要与 `tokens_spent` 的 `WorkerResult`。
5. **主导者**: 等待所有线程汇合，总耗时约等于最慢的工作节点。
6. **主导者**: 调用 `synthesize(query, results)` 综合汇总所有答案。
7. **主导者**: 上报 `wall_clock_seconds`、`total_tokens` 与 `worker_count`。

## 交接循环（Swarm 风格）
type: annotated-code
lang: python
from: phases/16-multi-agent-and-swarms/11-handoffs-and-routines/code/main.py

```python
def run_swarm(start_agent: Agent, user_messages: list[str]) -> list[Msg]:
    history: list[Msg] = []
    active = start_agent                      # 当前主持对话的智能体
    for user in user_messages:
        history.append(Msg(role="user", content=user))
        out = scripted_router(active, user)   # 模拟大模型路由决策
        if isinstance(out, Agent):            # 工具调用返回了下一个智能体
            history.append(
                Msg(role="assistant", content=f"(handoff to {out.name})", sender=active.name)
            )
            active = out                      # 切换当前激活的智能体
            out = scripted_router(active, user)
        history.append(Msg(role="assistant", content=str(out), sender=active.name))
    return history                            # 不持久化任何状态
```

## 置信度加权投票
type: annotated-code
lang: python
from: phases/16-multi-agent-and-swarms/14-consensus-and-bft/code/main.py

```python
def cp_wbft(votes: list[Vote], threshold: float = 0.5):
    weights: dict[str, float] = {}
    rep: dict[str, str] = {}
    for v in votes:
        key = v.canonical()                   # 归并等价答案
        weights[key] = weights.get(key, 0.0) + v.confidence
        rep.setdefault(key, v.answer)
    total = sum(weights.values()) or 1.0
    winner_key = max(weights, key=weights.get)
    if weights[winner_key] / total < threshold:
        return None, weights                  # 置信度过低：重试或上报升级
    return rep[winner_key], weights
```

## 协作模式选型
type: concepts
from: phases/16-multi-agent-and-swarms/01-why-multi-agent/docs/en.md, phases/16-multi-agent-and-swarms/05-supervisor-orchestrator-pattern/docs/en.md, phases/16-multi-agent-and-swarms/06-hierarchical-architecture/docs/en.md, phases/16-multi-agent-and-swarms/10-group-chat-speaker-selection/docs/en.md, phases/16-multi-agent-and-swarms/11-handoffs-and-routines/docs/en.md, phases/16-multi-agent-and-swarms/13-shared-memory-blackboard/docs/en.md

- **流水线**: 各智能体逐级转换并传递结果，任一阶段失败即阻塞后续。
- **扇出 / 扇入**: 拆分为并行智能体再汇总，适合相互独立的子任务。
- **监督者**: 主导者负责规划、委派与汇总，不适合强顺序依赖任务。
- **层级架构**: 监督者再管监督者，仅叶子节点实际干活。
- **群聊模式**: 同级智能体共享消息池，由选择器指定下一位发言者。
- **交接模式**: 当前智能体调用工具直接返回下一个智能体。
- **黑板模式**: 基于主题发布与订阅，在多智能体长任务中表现最好。
- **单智能体**: 工具调用少于 20 次且词元低于 100k 时，保持单智能体。

## 代码默认值
type: defaults
from: phases/16-multi-agent-and-swarms/04-primitive-model/code/main.py, phases/16-multi-agent-and-swarms/10-group-chat-speaker-selection/code/main.py, phases/16-multi-agent-and-swarms/14-consensus-and-bft/code/main.py, phases/16-multi-agent-and-swarms/15-voting-debate-topology/code/main.py, phases/16-multi-agent-and-swarms/23-failure-modes-mast-groupthink/code/main.py

| 设置 | 默认值 | 说明 |
|---|---|---|
| `max_steps` | 10 | 所有编排器 `run` 的最大步数 |
| `max_rounds` | 8 | 群聊演示的最大轮数上限 |
| `TERMINATE` | TERMINATE | 用于结束群聊的终止标记 |
| `threshold` | 0.5 | `cp_wbft` 投票接受占比阈值 |
| `rounds` | 2 | 图拓扑辩论轮数 |
| `failure_threshold` | 0.5 | 超过该错误率时熔断器断开 |
| `window_size` | 20 | 熔断器滑窗统计的结果数 |
| `open_cooldown_s` | 0.5 | 熔断断开后进入半开状态的冷却秒数 |

## 故障排查
type: troubleshooting
from: phases/16-multi-agent-and-swarms/05-supervisor-orchestrator-pattern/docs/en.md, phases/16-multi-agent-and-swarms/06-hierarchical-architecture/docs/en.md, phases/16-multi-agent-and-swarms/10-group-chat-speaker-selection/docs/en.md, phases/16-multi-agent-and-swarms/11-handoffs-and-routines/docs/en.md, phases/16-multi-agent-and-swarms/13-shared-memory-blackboard/docs/en.md, phases/16-multi-agent-and-swarms/14-consensus-and-bft/docs/en.md, phases/16-multi-agent-and-swarms/23-failure-modes-mast-groupthink/docs/en.md, phases/16-multi-agent-and-swarms/15-voting-debate-topology/docs/en.md, phases/16-multi-agent-and-swarms/04-primitive-model/code/main.py

| 现象 | 原因 | 修复方法 |
|---|---|---|
| 同一智能体每轮都在发言 | 选择器偏爱高频发言者 | 在选择器中加入发言均衡约束 |
| 上下文每轮急剧膨胀 | 每个智能体都读取全部消息 | 为智能体提供按需投影视图 |
| 两个智能体互相来回交接 | 陷入交接死循环 | 在编排器上限制 `max_steps` |
| 错误数值扩散到所有成员 | 共享状态遭遇记忆投毒 | 保留溯源、仅追加写入、设置只读校验器 |
| 多数派集体给出错误答案 | 同质化（全部使用同一基座模型） | 混合多种不同的基座模型 |
| 工作节点研究了错误方向 | 管理者拆分任务时偏离原目标 | 增加金丝雀核查提问工作节点 |
| 工作节点意见相左却直接选一边 | 汇总阶段静默掩盖分歧 | 重新追问或显式报告分歧 |
| 下游负载暴增 10 倍 | 爆发重试风暴 | 引入熔断器并限制最大重试次数 |

## 术语表
type: glossary
from: phases/16-multi-agent-and-swarms/14-consensus-and-bft/docs/en.md, phases/16-multi-agent-and-swarms/23-failure-modes-mast-groupthink/docs/en.md, phases/16-multi-agent-and-swarms/24-evaluation-coordination-benchmarks/docs/en.md, phases/16-multi-agent-and-swarms/22-production-scaling-queues-checkpoints/docs/en.md

- **BFT**: 拜占庭容错。最多可容忍 `f < n/3` 个故障或恶意节点。
- **CP-WBFT**: 置信度探测加权拜占庭容错。按投票置信度加权计票。
- **MAST**: 多智能体失效分类体系。涵盖规范、协调与验证三大类。
- **MARBLE**: MultiAgentBench 基准。评估星型、链式、树型与图拓扑。
- **超步（Super-step）**: 两个检查点之间执行的工作单元。
- **发件箱模式（Outbox）**: 先持久化副作用意图，再由独立执行器异步执行。

## 常见问题
type: qa
from: phases/16-multi-agent-and-swarms/05-supervisor-orchestrator-pattern/docs/en.md, phases/16-multi-agent-and-swarms/13-shared-memory-blackboard/docs/en.md, phases/16-multi-agent-and-swarms/14-consensus-and-bft/docs/en.md, phases/16-multi-agent-and-swarms/15-voting-debate-topology/docs/en.md, phases/16-multi-agent-and-swarms/23-failure-modes-mast-groupthink/docs/en.md

- **多智能体的词元开销有多大？** 约为单智能体消耗词元数的 15 倍。
- **为什么不允许校验器写入共享池？** 这样可以确保已被投毒的消息池无法反向污染校验器。
- **5 到 7 个投票者该设多大阈值？** 设为 0.5 到 0.67，低于该阈值则上报升级。
- **增加同模型智能体还是换不同模型？** 换不同模型，三种模型胜过同一模型的五个副本。
- **最常见的失效原因是什么？** 规范定义问题，占 MAST 全部失效的 41.77%。

## 实用提示
type: tips
from: phases/16-multi-agent-and-swarms/04-primitive-model/docs/en.md, phases/16-multi-agent-and-swarms/06-hierarchical-architecture/docs/en.md, phases/16-multi-agent-and-swarms/14-consensus-and-bft/docs/en.md, phases/16-multi-agent-and-swarms/15-voting-debate-topology/docs/en.md, phases/16-multi-agent-and-swarms/22-production-scaling-queues-checkpoints/docs/en.md

- 共享状态是唯一有状态的组件，排查 Bug 时先从这里入手。
- 将层级架构的深度控制在 2 层及以内。
- 将辩论轮数限制在 2 到 3 轮。
- 图协作超过约 4 个智能体后，协调开销会显著上升。
- 发起 LLM 调用应使用异步 I/O，每个操作系统线程约占用 1MB 内存。
- 每次副作用调用都必须携带去重幂等键。
