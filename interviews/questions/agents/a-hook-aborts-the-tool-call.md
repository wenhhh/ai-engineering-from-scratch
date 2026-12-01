---
id: a-hook-aborts-the-tool-call
title: 阅读运行框架：钩子在计划中途中止工具调用
card: agents
kind: code-reading
level: 3
roles: [agentic-ai-engineer, ai-evaluation-reliability-engineer]
rounds: [coding, debugging]
tags: [harness, hooks, state-machine, event-stream, pull-point]
minutes: 12
lessons: [phases/19-capstone-projects/20-agent-harness-loop-contract]
manuals: []
practice: []
cheatsheet: [agent-harness, agent-state-graphs]
related: [agents/budget-exhausted-looks-like-an-answer]
updated: 2026-11-03
---

阅读下面这段运行框架循环代码。在一个三步计划的第二步中，`before_tool_call` 的某个订阅者因工具名称位于拒绝列表中而抛出了 `HookAbort`。请追踪循环接下来会做什么：它会发出哪些事件、触发哪些钩子、进入哪个状态，以及调用方最终会收到什么。

```python
step = self._plan[self._cursor]
self.hooks.fire("before_step", {"step": step})
self._emit("step.start", {"step_id": step.id, "desc": step.description})
if step.requires_tool:
    try:
        self.hooks.fire("before_tool_call", {"step": step})
    except HookAbort as exc:
        step.error = f"hook_abort:{exc}"
        self._emit("tool.error", {"step": step.id, "error": step.error})
        self.hooks.fire("on_error", {"step": step, "error": step.error})
        self._transition(State.REFLECTING)
        return self._step()
    self.budget.tool_calls += 1
    self._emit("tool.call", {"step": step.id, "tool": step.tool_name, "args": step.tool_args})
    self._transition(State.AWAITING_TOOL)
    self._emit("step.end", {"step_id": step.id, "outcome": "awaiting_tool"})
    self.hooks.fire("after_step", {"step": step, "outcome": "awaiting_tool"})
    return PullRequest(reason="tool_call", state=self.state, payload={...})
```

## Short answer

这次中止会在循环内部被捕获并处理，而不会作为异常抛给调用方。循环会将错误记录到当前步骤上，发出 `tool.error` 事件，触发 `on_error` 钩子，切换到反思状态（`REFLECTING`）并再次调用自身。反思阶段会推进游标并计入一轮，因此被拒绝的步骤会被跳过而不是重试，循环随后继续执行第三步。调用方完全不会看到异常：它收到的要么是第三步工具调用的下一个拉取请求（`PullRequest`）或任务完成结果，要么在预算提前耗尽时收到带有超预算原因的暂停结果，并且可以从事件流中读到被拒绝的步骤记录。

## Full answer

### 逐步执行轨迹

1. 为第二步触发 `before_step` 钩子，并发出 `step.start` 事件。
2. 触发 `before_tool_call` 钩子。订阅者抛出 `HookAbort`。
3. 循环将 `hook_abort:<reason>` 写入 `step.error`。
4. 发出包含步骤 ID 和错误文本的 `tool.error` 事件。
5. 携带该步骤和错误信息触发 `on_error` 钩子。
6. 转换到 `REFLECTING` 状态。状态转换表允许从执行中（executing）切换到反思（reflecting）。
7. 再次调用 `_step()`。在反思分支中，游标推进到第三步，轮次计数加一。
8. 第三步需要工具调用，因此循环会触发其钩子、累加工具调用计数、发出 `tool.call`、转换到 `AWAITING_TOOL`、发出 `step.end`、触发 `after_step`，并返回一个 `reason` 为 `tool_call` 的 `PullRequest`。

### 哪些事情没有发生

- 第二步没有产生 `tool.call` 事件，也没有增加工具调用计数器，因为中止发生在两者之前。
- 第二步没有 `step.end` 事件，也没有触发 `after_step` 钩子。中止路径使该步骤缺少闭合事件，这是阅读代码时应当指出的一个缺口：把 `step.start` 与 `step.end` 配对的订阅者会看到一个未闭合的步骤。
- 没有重试。该契约会直接跳过该步骤并进入反思。重试策略应放在规划器（planner）中，由其在反思阶段返回新计划。

### 为什么采用这种设计

钩子是命令式的，可以修改状态、中止执行或跳过步骤。事件则是观察性的，只负责记录。中止决定来自钩子，而对这一决定的记录则是事件，因此订阅事件流的追踪器无需侵入循环内部就能看到这次拒绝。状态机是确定性的，因此重放同一份事件日志无需调用模型就能重新进入相同的状态。

### 调用方如何得知工具被拒绝

调用方直接收到的是第三步的 `PullRequest`。要查看拒绝情况，它需要读取事件流中带有 `hook_abort` 前缀的 `tool.error` 事件，或者预先注册一个 `on_error` 订阅者。生产级运行框架还会把被拒绝的步骤写入交接包的 `failed_attempts` 中。

## Follow-ups

- **Level 3:** 如果中止发生在计划的最后一步，调用方会收到什么？ Expected: 会收到原因为 `goal_met` 的会话结果，因为反思阶段会把游标推进到计划末尾之外，尽管最后一步从未执行，因此调用方必须读取事件流才能发现该步骤被拒绝。
- **Level 3:** 为什么循环要在反思阶段而不是执行阶段计入轮次？ Expected: 因为一轮对应一个已完成推进的步骤，而反思阶段正是循环决定继续推进、重新规划还是结束的地方。
- **Level 4:** `_transition` 保护了哪条不变式，缺少它会破坏什么？ Expected: 只有状态表列出的状态对才是合法转移，因此如果代码缺陷导致状态从等待工具直接跳回执行中，系统会立刻报错，而不会污染回放结果。
- **Level 4:** 你会如何改造中止路径，使其发出配对的 `step.end`？ Expected: 在状态转换之前先发出 `outcome` 为 `aborted` 的 `step.end` 事件，使每个开始事件都有对应的结束事件，方便追踪器配对。

## Wrong answers

- "HookAbort 会作为异常传播给调用方。" 循环会捕获并记录该异常然后继续执行，因此调用方看到的是下一个拉取请求或最终结果。
- "被拒绝的步骤会换一个工具重试。" 当前契约会跳到反思阶段并推进游标，若要重试需要由规划器返回新计划。
- "工具调用计数器会增加，因为系统已经尝试调用工具。" 计数器只有在钩子放行之后才会递增，因此被拒绝的调用不会消耗预算。

## Taught in

[智能体运行框架循环契约](../../../phases/19-capstone-projects/20-agent-harness-loop-contract/)定义了状态机、钩子主题、事件流以及这条中止路径。
