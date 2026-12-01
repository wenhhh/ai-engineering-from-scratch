---
id: cancel-a-finished-task
title: 停机流程无限重试取消请求
card: scenarios
kind: incident
level: 2
roles: [agentic-ai-engineer, forward-deployed-ai-engineer]
rounds: [debugging, design-review]
tags: [a2a, task-states, cancel, terminal-states, retries]
minutes: 20
lessons: [phases/14-agent-engineering/26-failure-modes-agentic]
manuals: []
practice: []
cheatsheet: [a2a, agent-failure-modes]
related: [scenarios/task-not-found-in-two-bindings]
updated: 2026-11-03
system:
  version: A2A 1.0.1 with the manual's capture kit (the test-runner, code-reviewer and deployer agents)
  model: no model; the agents are deterministic fixtures
  hardware: one machine, localhost, no network
source:
  - manuals/a2a-101/capture/out/10-cancel.http
  - manuals/a2a-101/sections/4-4-cancel-task-and-terminal-states.md
  - manuals/a2a-101/sections/5-5-errors.md
  - manuals/a2a-101/sections/r-3-task-states.md
---

## Situation

某主管（Supervisor）服务负责调度一组远程智能体。每次任务运行结束时，它会列出自己启动过的所有任务，逐一发送 `CancelTask`。它对每次调用的重试规则很简单：只要返回错误就视作“尚未完成”，不断重发，直到返回任务对象为止。昨晚的停机流程整夜都没结束。`test-runner` 智能体上的两个任务对每次尝试都返回错误，持续了一整晚。

值班工程师查看主管日志后发现，其中两个任务之一早在运行中期就已被运维人员通过同一个智能体手动中止。在停机例程取消失败后，工程师又给该任务发送了一条“Try again”消息试图唤醒它，结果收到了第二种错误。工单称智能体已经卡死，请求重启智能体。你手头有采集套件为这一系列调用记录的四次完整交互。

## Evidence

- [启动测试套件的发送请求及其返回的初始状态](evidence/the-send.txt)
- [首次 CancelTask 的返回响应](evidence/first-cancel.txt)
- [对同一 ID 发起第二次 CancelTask 的 HTTP 状态与错误码](evidence/second-cancel.txt)
- [第二次取消错误中的详细字段](evidence/second-cancel-reason.txt)
- [向已取消任务发送消息及其得到的错误码](evidence/message-after-cancel.txt)
- [该消息错误响应中的详细字段](evidence/message-after-cancel-reason.txt)
- [规范与实现对于重复取消的规定](evidence/after-a-cancel-that-errors.txt)

## Questions

1. 首次取消操作返回了什么，该任务对象上依然保留了哪些数据？
2. 第二次取消与随后发送的消息收到了两个不同的错误码。它们的详细信息有哪些共同点？
3. 重复取消究竟应当报错还是作为空操作（no-op）？规范原文如何表述，采集套件和参考实现又实际怎么处理？
4. 哪一次调用能告诉主管服务是否应当继续重试，它有哪三种可能的结果？
5. 主管服务应当如何接续已被取消的任务所承担的工作？

## Walkthrough

1. **查看发送请求。** 规划器带着 `returnImmediately` 参数发起了完整测试套件任务，返回的任务处于 `TASK_STATE_SUBMITTED` 状态。任务已创建，并在客户端断开等待后继续在后台运行。
2. **查看首次取消。** 返回结果是任务对象本身，此时已转为 `TASK_STATE_CANCELED`，状态消息为 "Canceled at the client's request."。历史记录中保留了原始请求和智能体的进度消息，产物列表中保留了套件已经写入的两段日志。取消本质上是客户端向服务端发出的请求，服务端有权拒绝，而这一次成功生效了。
3. **查看第二次取消。** HTTP 状态码是 200，因为 JSON-RPC 错误也是通过 200 响应承载的。响应体包含 `error` 对象，错误码为 -32002，消息为 "Task cannot be canceled"。错误详情给出的原因为 `TASK_NOT_CANCELABLE`，并在 `metadata` 中标明了任务当前状态 `TASK_STATE_CANCELED`。这个错误并不是在说“请稍后再试”，而是在明确告知任务已经终止，以及它是如何终止的。
4. **查看发送的消息。** 那条“Try again”消息携带了已取消任务的 task id 与 context id。返回错误码为 -32004，原因为 `UNSUPPORTED_OPERATION`，`metadata` 中同样标明了该终止状态。处于终态的任务会拒绝后续消息、取消操作以及订阅请求，只有 `GetTask` 仍会响应。
5. **核对规范条文。** 规范的某一章节为已完成任务规定了 `TaskNotCancelableError`，而另一章节却把取消描述为幂等操作。当前服务端和参考 SDK 都实际返回 -32002，而在已删除任务上发起取消则可能返回未找到。客户端无法预知自己会遇到哪种服务端实现，因此在取消返回错误后应当调用 `GetTask`。若结果为已取消，说明早先的取消已经奏效；若为其他终态，说明任务早已自行结束；若仍在运行中，才说明服务端当时没能成功中止它。
6. **检查终态集合。** 一共有四个终态：completed、failed、canceled 和 rejected。如果一个重试循环把“收到任务对象”作为退出条件，那么面对已经处于其中任一终态的任务时，它永远不会结束。

## Resolution

没有任何组件卡死。真正的问题在于主管服务的重试逻辑把永久性终态误当成了瞬时错误，而工程师发送“Try again”消息又对终态犯了同样的错。修复方案位于客户端侧：当 `CancelTask` 返回错误时，主管服务调用一次 `GetTask` 并读取任务状态，只要处于任一终态就将该条目闭环。对 -32004 错误码必须连同其 `metadata` 一起解析，因为不支持流式输出或不支持扩展卡片也会复用这个错误码。若需要继续未竟的工作，主管服务应当在同一个上下文中新建任务，并在 `referenceTaskIds` 中引用已结束的旧任务，绝不能向终态任务继续发消息。在采集记录中，取消之后的每次调用都是一次请求换来一个明确答案，这正是改造后停机流程所需的全部开销：对列表单遍扫描即可收尾。

## Wrong turns

- "持续重试取消请求，直到它返回任务对象为止。" 第二次取消每次都会返回 -32002，且其 metadata 已经写明了终态。这种重试只有客户端主动停下来才会停止。
- "给任务发一条消息重启它。" 终态任务永远不会再发生状态迁移，发消息只会收到 -32004。需要继续工作应当创建新任务，并把旧 ID 放进 `referenceTaskIds`。
- "把 -32004 解读为'该服务端不支持取消功能'。" 这个错误码对应三种情形：不支持流式、不支持扩展卡片，以及任务处于终态。必须结合消息文本和 metadata，或通过 `GetTask` 加以区分。
- "只在 completed、failed 和 canceled 时终止循环。" rejected 同样属于终态。漏掉它的轮询循环会在被拒绝的任务上永远空转。
- "直接重启智能体。" 智能体第一时间对每次调用都返回了完全正确的错误响应。重启只会清空任务存储，让下一次查询变成找不到任务。

## Generalize

变更操作返回的错误并不构成重复发起该变更的理由。应当读取错误里携带的状态，或主动查询最新状态，再基于状态本身做决策。把“随时间推移可能改变的错误”与“后续任何调用都无法扭转的终态错误”区分开来，并让状态机的完整终态集合（包括那些你未曾预料的终态）来决定何时结束循环。

## Taught in

[A2A 101 的取消章节](../../../manuals/a2a-101/sections/4-4-cancel-task-and-terminal-states.md)逐步剖析了这四次交互，[状态表](../../../manuals/a2a-101/sections/r-3-task-states.md)列出了客户端在每种状态下的下一步动作，[错误章节](../../../manuals/a2a-101/sections/5-5-errors.md)解释了为何同一错误码覆盖三种场景，而[智能体失效模式课程](../../../phases/14-agent-engineering/26-failure-modes-agentic/)则描述了客户端无法区分“执行失败”与“操作本身不可行”时引发的级联故障。
