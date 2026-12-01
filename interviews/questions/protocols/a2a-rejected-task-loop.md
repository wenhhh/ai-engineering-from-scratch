---
id: a2a-rejected-task-loop
title: 永不结束的轮询循环与不该放行的部署
card: protocols
kind: debug
level: 2
roles: [agentic-ai-engineer, forward-deployed-ai-engineer]
rounds: [debugging, coding]
tags: [a2a, task-state, terminal-state, artifacts, polling]
minutes: 8
lessons: []
manuals: [a2a-101#s-cancel-task-and-terminal-states, a2a-101#s-task-and-task-state]
practice: []
cheatsheet: [a2a]
related: [protocols/a2a-card-before-the-call]
updated: 2026-11-03
---

一个规划器通过 `GetTask` 轮询远程智能体，直到任务结束。它在状态为 completed、failed 或 canceled 时停止。然而面对部署智能体时，循环始终不返回；面对测试运行器时，测试套件明明有失败用例，规划器却还是把构建部署了出去。请解释这两个缺陷。

## Short answer

该循环只认出了三种终态，而协议一共有四种。部署智能体拒绝了该任务，处于 `TASK_STATE_REJECTED` 的任务不会再发生变化，因此轮询会无限空转。测试运行器完成了交办的工作，因此即使存在失败的测试，其任务状态仍是 `TASK_STATE_COMPLETED`，因为测试结论属于结果，而结果通过产物（Artifact）传递。

## Full answer

### 九种状态，客户端必须硬编码两类集合

| 类别 | 状态 |
|---|---|
| 活跃（active） | `TASK_STATE_SUBMITTED`、`TASK_STATE_WORKING` |
| 中断（interrupted） | `TASK_STATE_INPUT_REQUIRED`、`TASK_STATE_AUTH_REQUIRED` |
| 终态（terminal） | `TASK_STATE_COMPLETED`、`TASK_STATE_FAILED`、`TASK_STATE_CANCELED`、`TASK_STATE_REJECTED` |

`TASK_STATE_UNSPECIFIED` 是 proto 的零值，应将其以及任何未知名称视为错误。proto 标记了四种终态和两种中断状态，且未给出状态转换表，因此客户端应接受从任何非终态发起的转换。部署智能体可以直接从 submitted 状态转为 rejected。

### 缺陷一：被遗忘的终态

Rejected 表示智能体决定不执行该任务。在录制的运行记录中，状态消息写着「Production deploys are outside this agent's policy. Use the release train.」。相同请求只会得到相同的拒绝，因此规划器应立即停止并遵循状态消息，而不是继续重试。

### 缺陷二：状态不等于结论

Completed 表示任务已成功完成，而这里的任务就是「运行测试套件」。在录制的阻塞运行中，状态消息显示「1 failed, 11 passed」，同时 `summary.json` 产物中带有 `"passed": 11` 和 `"failed": 1`。规划器在部署前必须读取该数据部分（data part）中的 `failed` 计数。任务的输出不应该只放在消息中。

### 终态任务仍会响应哪些调用

| 对终态任务的调用 | 响应 |
|---|---|
| `GetTask` | 返回最终任务，只要服务器仍保留该任务 |
| 携带其 `taskId` 的 `SendMessage` | `UnsupportedOperationError`，`-32004` |
| `SubscribeToTask` | `UnsupportedOperationError`，`-32004` |
| `CancelTask` | `TaskNotCancelableError`，`-32002` |

若要继续后续流程，需在同一个 `contextId` 下发起新任务，并在 `referenceTaskIds` 中引用已结束的任务。

## Follow-ups

- **Level 2:** 轮询循环还必须处理哪些其他状态，以及如何处理？ Expected: 两种中断状态；对于 `TASK_STATE_INPUT_REQUIRED`，在同一任务上发送消息作答；对于 `TASK_STATE_AUTH_REQUIRED`，将请求路由给 A2A 之外的审批人，同时继续订阅或轮询。
- **Level 3:** 你调用 `CancelTask` 后收到了 `-32002`，接下来怎么做？ Expected: 调用 `GetTask`；若状态为 canceled 说明此前的取消已生效，若为其他终态说明任务已先一步结束，若仍处于运行状态说明服务器无法中止它。
- **Level 3:** 智能体进程在任务中途崩溃，你的阻塞式发送返回了错误。这算任务失败吗？ Expected: 应将结果视为未知；参考 SDK 会将任务存为 failed，但客户端只看到了连接错误，因此需要回查任务状态。
- **Level 4:** 如何在修改了 diff 后继续一轮已完成的代码审查？ Expected: 使用相同的 `contextId`、不带 `taskId` 发起一个新任务，并将旧任务填入 `referenceTaskIds`；终态任务不再接收任何新消息。

## Wrong answers

- "把状态与小写字符串 `completed` 做比较。" 当前版本发送的是枚举名（如 `TASK_STATE_COMPLETED`），而且未知名称必须作为错误处理，不能继续等待。
- "completed 状态意味着测试全部通过。" completed 只代表智能体完成了交办的工作，具体结论要看产物内容。
- "向被拒绝的任务再发一条消息请求重试。" 终态任务会拒绝一切新消息，必须在同一个上下文中发起新任务。

## Taught in

[取消任务与终态章节](../../../manuals/a2a-101/sections/4-4-cancel-task-and-terminal-states.md)展示了录制运行中的四种终态，而[任务与任务状态章节](../../../manuals/a2a-101/sections/3-4-task-and-task-state.md)对全部九个枚举值进行了分类。
