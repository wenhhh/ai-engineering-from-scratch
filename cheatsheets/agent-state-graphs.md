---
id: agent-state-graphs
title: 智能体状态机与持久化图
code: AM
subtitle: 状态、节点、边、归约器、检查点、中断审批与租约任务恢复；涵盖 LangGraph 与 Go 任务队列。
hue: 165
sources: phases/11-llm-engineering/16-langgraph-state-machines, phases/14-agent-engineering/13-langgraph-stateful-graphs, projects/durable-agent-jobs
source_hash: 9903f6332bc1bd69
---

## 状态图的核心构件
type: concepts
from: phases/11-llm-engineering/16-langgraph-state-machines/docs/en.md, phases/14-agent-engineering/13-langgraph-stateful-graphs/docs/en.md

- **State（状态）**: 在图中流转的类型化字典；每个节点都会收到完整状态。
- **Node（节点）**: 形如 `state -> partial_state` 的函数，代表一个离散步骤。
- **Edge（边）**: 静态边固定指向下一节点；条件边则调用路由函数动态决策。
- **Reducer（归约器）**: 按字段定义 `(old, new) -> merged`，默认行为为直接覆盖。
- **Thread（线程）**: `thread_id` 字符串，用于隔离单次会话的全部检查点。
- **Checkpoint（检查点）**: 每个节点执行后的完整状态快照，以 `(thread_id, checkpoint_id)` 为键。
- **Send**: 节点返回 `Send(node_name, state)` 以并行扇出运行多个节点。
- **Subgraph（子图）**: 将已编译的图作为单个节点嵌入另一张图中。

## 四节点 ReAct 状态图
type: annotated-code
lang: python
from: phases/11-llm-engineering/16-langgraph-state-machines/code/main.py, phases/11-llm-engineering/16-langgraph-state-machines/docs/en.md

```python
class State(TypedDict):
    messages: Annotated[list[AnyMessage], add_messages]  # 追加而非覆盖
def should_continue(state: State) -> str:
    last = state["messages"][-1]
    return "tools" if getattr(last, "tool_calls", None) else END
graph = StateGraph(State)
graph.add_node("agent", agent_node)  # 调用 LLM
graph.add_node("tools", ToolNode(TOOLS))  # 执行 tool_calls
graph.set_entry_point("agent")
graph.add_conditional_edges("agent", should_continue, {"tools": "tools", END: END})
graph.add_edge("tools", "agent")  # 静态回边
app = graph.compile(checkpointer=MemorySaver(),
                    interrupt_before=["tools"])  # 产生副作用前先暂停
```

## 带检查点的 ReAct 循环
type: architecture
from: phases/11-llm-engineering/16-langgraph-state-machines/docs/en.md

```arch
node | user | 1,1 | 用户 | thread_id | client
node | agent | 2,1 | agent | 调用 LLM | model
node | tools | 3,1 | tools | ToolNode | process
node | end | 2,2 | END | 无 tool_calls |
node | ckpt | 3,2 | 检查点器 | 每节点后保存状态 | store
edge | user | agent | 消息
edge | agent | tools | tool_calls
edge | tools | agent | 工具结果
edge | agent | end | 结束
edge | tools | ckpt | 保存
```

## 状态图常用操作
type: task-table
from: phases/11-llm-engineering/16-langgraph-state-machines/docs/en.md, phases/11-llm-engineering/16-langgraph-state-machines/code/main.py

| 任务 | 代码 |
|---|---|
| 指定会话线程 | `{"configurable": {"thread_id": "<id>"}}` |
| 流式输出状态增量 | `app.stream(<state>, config, stream_mode="updates")` |
| 读取暂停时的状态 | `app.get_state(config)` |
| 批准并恢复执行 | `app.invoke(Command(resume=True), config)` |
| 拒绝并写入说明消息 | `app.update_state(config, {"messages": [...]})` |
| 列举全部检查点 | `list(app.get_state_history(config))` |
| 从历史检查点重放 | `app.stream(None, <old_config>)` |
| 接入 Postgres 存储 | `PostgresSaver.from_conn_string(<url>)` |

## 流式输出模式对比
type: comparison
from: phases/11-llm-engineering/16-langgraph-state-machines/docs/en.md

| 对比维度 | `updates` | `messages` | `values` |
|---|---|---|---|
| 产出内容 | 状态增量 | LLM 输出 Token | 完整状态快照 |
| 数据形态 | `{node_name: state_delta}` | 模型节点内的 Token | 整个状态字典 |
| 典型用途 | 前端界面更新 | 逐字流式输出 | 离线评估检查 |

## 暂停、审批与恢复
type: flow
from: phases/11-llm-engineering/16-langgraph-state-machines/docs/en.md, phases/11-llm-engineering/16-langgraph-state-machines/code/main.py

1. **编译图**: 设置 `interrupt_before=["tools"]` 并配置检查点器。
2. **运行**: 图在 `tools` 之前暂停，当前状态持久保存。
3. **API**: 向用户返回 "awaiting approval"。
4. **审阅者**: 通过 `app.get_state(config)` 读取待审批的 `tool_calls`。
5. **批准**: 在同一 `thread_id` 上发送 `Command(resume=True)`。
6. **拒绝**: 通过 `app.update_state` 写入拒绝原因后再恢复执行。

## 标准库状态图：暂停与恢复
type: flow
from: phases/14-agent-engineering/13-langgraph-stateful-graphs/code/main.py, phases/14-agent-engineering/13-langgraph-stateful-graphs/docs/en.md

1. **classify**: 将 `route` 设为 refund、bug 或 sales。
2. **路由器**: `add_conditional_edges` 根据 `route` 选择分支节点。
3. **分支节点**: 生成工单，如 `BUG-...`。
4. **human_gate**: 缺少 `human_approval` 时设置 `_pause_reason`。
5. **运行器**: 保存当前状态，随后抛出 `PausedAtNode`。
6. **人工确认**: 调用 `load_latest(session)` 并将 `human_approval` 设为 True。
7. **恢复执行**: `runner.run(..., resume_from="send", state_override=...)`。

## 持久化任务状态流转
type: architecture
from: projects/durable-agent-jobs/solution/stage1.go, projects/durable-agent-jobs/solution/stage2.go, projects/durable-agent-jobs/solution/stage3.go

```arch
node | new | 1,1 | NewJob | version 0 |
node | q | 2,1 | queued | 等待认领 | queue
node | r | 3,1 | running | LeaseUntil = now + ttl | process
node | c | 4,1 | completed | LeaseUntil 0 | store
node | lim | 2,2 | ErrLimit | 重试次数达上限 |
edge | new | q |
edge | q | r | ClaimJob
edge | r | c | Finish
edge | r | q | Reclaim
edge | q | lim | 达上限
```

## 运行任务队列
type: command-table
from: projects/durable-agent-jobs/README.md, projects/durable-agent-jobs/API.md

| 命令 | 作用 |
|---|---|
| `go build -o /tmp/durable-jobs .` | 编译参考工作进程 |
| `enqueue --store "$STORE" --input samples/jobs.json` | 写入 id/text 任务记录 |
| `worker --store "$STORE" --max-jobs 100` | 认领并执行队列任务 |
| `status --store "$STORE"` | 查看任务状态、副作用与范围 |
| `worker ... --crash-after effect` | 写入回执后以退出码 86 模拟崩溃 |
| `worker ... --now-ms 111 --lease-ms 10` | 回收已过期租约的任务 |
| `--crash-after claim` | 在任何输出生成前模拟崩溃 |
| `go run . demo` | 自动演示副作用阶段崩溃与恢复流程 |

## 工作进程默认参数
type: defaults
from: projects/durable-agent-jobs/API.md, projects/durable-agent-jobs/solution/main.go, projects/durable-agent-jobs/solution/stage4.go, projects/durable-agent-jobs/README.md

| 设置 | 默认值 | 说明 |
|---|---|---|
| `--lease-ms` | 30000 | 认领租约有效期（毫秒） |
| `--max-attempts` | 3 | 达到上限后任务仍保持可见 |
| `--max-jobs` | 1 | 单次工作进程调用处理的任务数 |
| `--delay-ms` | 0 | 允许范围 0..60000 |
| `--now-ms` | -1 | 表示使用当前系统墙钟时间 |
| `--store` | jobs-data | 本地存储目录 |
| 快照大小上限 | 4 MiB | 超出时返回 `ErrLimit` |

## 故障排查
type: troubleshooting
from: phases/11-llm-engineering/16-langgraph-state-machines/docs/en.md, phases/14-agent-engineering/13-langgraph-stateful-graphs/docs/en.md, projects/durable-agent-jobs/README.md, projects/durable-agent-jobs/API.md, projects/durable-agent-jobs/solution/stage3.go

| 症状 | 原因 | 修复 |
|---|---|---|
| 对话历史丢失一半 | 未使用 `add_messages` 归约器 | 使用 `Annotated[list, add_messages]` |
| 无法断点恢复或时间旅行 | 未配置检查点器 | 测试用 `MemorySaver`，生产用持久化存储 |
| 审批前就已经造成破坏 | 在副作用节点之后才触发中断 | 将中断点设在副作用节点之前 |
| 恢复后工具状态丢失 | 检查点保存范围过小 | 序列化完整图状态 |
| 恢复重跑得出不同结果 | 节点执行非确定性 | 记录随机种子、时钟与 API 响应 |
| 旧工作进程提交完成报错 | 版本号或租约已变更 | 属预期行为，`Finish` 会拦截过期进程 |
| 入队报 `conflict` | 在旧 ID 下修改了任务文本 | 改用新的任务标识符 |
| 进程以退出码 86 退出 | 启用了 `--crash-after` 注入 | 属预期行为，再次运行工作进程即可恢复 |

## 常见问题
type: qa
from: phases/11-llm-engineering/16-langgraph-state-machines/docs/en.md, phases/14-agent-engineering/13-langgraph-stateful-graphs/docs/en.md, projects/durable-agent-jobs/README.md, projects/durable-agent-jobs/solution/stage2.go, projects/durable-agent-jobs/solution/stage3.go

- **传入 `None` 作为输入会怎样？** 会从给定的检查点位置重放执行。
- **为什么一次崩溃后完成状态变成 v4？** 认领、回收、再认领、完成每步版本号都会加 1。
- **任务执行是精确一次（exactly-once）吗？** 不是，是至少一次（at-least-once）。
- **为什么不会生成重复回执？** 本地不可变回执保证了外部副作用的幂等性。
- **`Reclaim` 何时触发？** 当任务处于 running 状态且 `now` 达到或超过 `LeaseUntil` 时触发。
- **多智能体有哪三种常见拓扑？** 监督者（Supervisor）、蜂群（Swarm）与层级（Hierarchical）。

## 实用提示
type: tips
from: phases/11-llm-engineering/16-langgraph-state-machines/docs/en.md, phases/14-agent-engineering/13-langgraph-stateful-graphs/docs/en.md, projects/durable-agent-jobs/README.md

- 先命名节点：每个决策点或副作用都应对应一个独立节点。
- 将 `plan` 和 `budget` 等任务字段从 `messages` 中提升出来单独建模。
- 优先使用线性链辅以少量分支，避免过度复杂拓扑。
- 把人工审批门禁放在进入副作用节点的那条边上。
- 切勿将任务存储目录放在 NFS 网络文件系统上。
- 每次可重复崩溃测试都使用全新的独立存储目录。
