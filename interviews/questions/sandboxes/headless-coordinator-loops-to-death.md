---
id: headless-coordinator-loops-to-death
title: 连续五次相同调用、五次被拒后以 exit 1 终止
card: sandboxes
kind: debug
level: 4
roles: [agentic-ai-engineer, ai-evaluation-reliability-engineer]
rounds: [debugging, coding]
tags: [agent-runtime, headless, sub-agents, permissions, regression]
minutes: 12
lessons: []
manuals: [docker-sandboxes-101#s-sub-agents-transfer-task-and-background-agents, docker-sandboxes-101#s-permissions-safety-and-hooks, docker-sandboxes-101#s-session-db-sessions-diff-and-eval]
practice: []
cheatsheet: [agent-harness, agent-failure-modes]
related: [sandboxes/permissions-are-not-a-boundary]
updated: 2026-11-03
---

一个协调器智能体在 CI 中使用 `--exec --json` 运行。事件流显示它连续五次发起完全相同的 `run_background_agent` 调用，每次都收到 `The user rejected the tool call.`，随后以 `Error: Agent terminated: detected 5 consecutive identical calls to run_background_agent` 退出。同一份智能体配置当天早上在笔记本上跑得好好的。请解释整条因果链、修复无人值守运行配置，并补上能在进 CI 前提前拦住该变化的回归检查。

## Short answer

在无头运行模式下，由于没有人在终端前交互回答工具确认请求 `tool_call_confirmation`，因此运行时直接把确认提示转成了拒绝结果；`run_background_agent` 之所以弹窗询问，是因为它的标签是 `unknown`、配置文件未指定安全模式且没有任何 `allow` 模式匹配它，而模型随后不断重试直到触发默认的 `max_consecutive_tool_calls`（5 次）以退出码 1 强行终止。修复方案是加上 `--safety restricted`，并为 `run_background_agent` 以及后台子智能体自身调用的所有工具配置 `allow` 规则（因为在运行中的后台任务内部，原本会弹窗询问的调用会被自动拒绝）；`transfer_task` 则不需要任何规则，因为它是唯一默认免审批的工具。防回归护栏则是录制两次会话并执行 `docker-agent sessions diff --fail-on-divergence -- -1 -2`，它对比工具调用序列、忽略自然语言措辞差异并在首次分歧处失败退出。

## Full answer

### 协调其他智能体的三种机制

| 机制 | 引入配置 | 运行方式 |
|---|---|---|
| `transfer_task` | `sub_agents` | 子智能体在干净的子会话中通过携带任务说明的系统消息运行，以工具响应返回答案，且看不到用户历史 |
| `handoff` | `handoffs` | 指定智能体接管剩余全部对话并继承完整对话历史 |
| `run_background_agent` | `background_agents` 工具集 | 立即启动后台任务并返回任务 ID，随后通过 `list`、`view` 和 `stop` 跟踪 |

`transfer_task` 永远免确认直接放行。向已在调用链中的智能体委派任务会失败，嵌套深度上限为 10 层。若 `sub_agents` 条目指向镜像仓库引用而非按摘要钉死，每次运行都会重新解析标签，这是笔记本与 CI 行为分叉的另一大常见诱因。

### 为什么笔记本上能跑通

笔记本上连着交互终端。同样弹出了确认提示，由人工按下了批准，或者本地会话早就选过安全模式。从未选定模式的会话沿用旧默认值：只读工具直接跑，其余所有工具一律询问。到了 CI 里无人应答，拒绝消息作为工具结果回传给模型，模型死磕原计划不改，最终被死循环检测器拦停。`session.db` 为每个会话保存了 `safety_policy`，事后可直接查询失败场次实际用了什么模式。

### 按顺序落实修复

1. 启用 `--safety restricted`，令未匹配规则的 `safe` 调用放行，而 `destructive` 与 `unknown` 调用直接按安全失败拒绝，不再尝试弹窗。
2. 为 `run_background_agent` 及后台子智能体内部用到的全部工具写明 `allow` 规则，因为后台任务内部凡是需要询问的调用都会被自动拒掉。
3. 继续用 `deny` 锁死所有破坏性工具；没有任何安全模式或钩子的 allow 能覆盖 deny。
4. 将所有外部子智能体引用按摘要（digest）钉死。
5. 把整套智能体放进沙箱运行以获得系统级隔离，因为权限检查本身只是客户端约束。

### 回归检查方案

使用 `--record=PATH` 与 `--models-gateway` 录制基线运行，再用 `--fake` 回放，最后用 `sessions diff` 比对两次会话。注意命令行帮助里的示例会直接报错，因为参数解析器把 `-1` 当成了短选项开关，必须在引用编号前加上 `--`。一对相同的录制回放会在所有轮次报告行为完全一致；而首轮就改调了其他工具的会话会在第 0 轮即报告分歧并以退出码 1 中止。录制时应要求每条消息只发起一次工具调用，因为同一轮并行发起两个调用时结果按完成顺序追加，回放会报 `requested interaction not found`。

## Follow-ups

- **Level 3:** 为什么 `transfer_task` 不需要 `allow` 规则，而 `run_background_agent` 需要？ Expected: 任务委派在设计上默认始终批准，而启动后台智能体属于普通工具调用，受安全模式与规则模式控制。
- **Level 3:** 直接运行 `sessions diff -1 -2` 会报未知短标志错误，为什么？正确命令怎么写？ Expected: 解析器把 `-1` 当作了参数标志，必须写成 `sessions diff -- -1 -2`。
- **Level 4:** 负责写作的子智能体不是读本地文件，而是按 tag 从仓库拉取，笔记本与 CI 之间可能发生什么变化？ Expected: 每次运行都会重新解析 tag 指向的新镜像，因此必须按摘要钉死版本。
- **Level 4:** 为什么回放比对只看工具调用序列而不比对助手的回复文本？ Expected: 真实模型每次措辞都会微调，而线上交付的确定性行为契约正是工具调用序列。

## Wrong answers

- "在 CI 里加上 `--yolo` 就再也不会弹窗卡住了。" 那等价于 `autonomous` 模式，连破坏性调用也会直接放行；应该用 `restricted` 让未授权危险调用安全失败。
- "把 `max_consecutive_tool_calls` 阈值调高。" 这只是掩盖死循环症状；工具被拒才是真正故障，检测器拦停恰恰是在保护系统。
- "直接 diff 完整对话记录文本。" 模型回复措辞每次运行都不同，`sessions diff` 专门比对工具调用序列并在首次分歧处精确报错。

## Taught in

手册中的 [子智能体章节](../../../manuals/docker-sandboxes-101/sections/5-4-sub-agents-transfer-task-and-background-agents.md) 记录了被拒绝的后台调用与死循环检测器，[权限与安全章节](../../../manuals/docker-sandboxes-101/sections/5-5-permissions-safety-and-hooks.md) 给出了模式映射表与裁决顺序，[会话数据库与回放章节](../../../manuals/docker-sandboxes-101/sections/5-6-session-db-sessions-diff-and-eval.md) 展示了 `sessions diff` 与回放规则。
