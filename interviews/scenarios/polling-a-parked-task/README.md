---
id: polling-a-parked-task
title: 轮询挂起任务一小时，其实它一直在等我们
card: scenarios
kind: incident
level: 2
roles: [agentic-ai-engineer, forward-deployed-ai-engineer]
rounds: [debugging, design-review]
tags: [a2a, task-states, input-required, polling, context-id]
minutes: 20
lessons: [phases/14-agent-engineering/26-failure-modes-agentic]
manuals: []
practice: []
cheatsheet: [a2a, agent-failure-modes]
related: [scenarios/cancel-a-finished-task]
updated: 2026-11-03
system:
  version: A2A 1.0.1 with the manual's capture kit (the test-runner, code-reviewer and deployer agents)
  model: no model; the agents are deterministic fixtures
  hardware: one machine, localhost, no network
source:
  - manuals/a2a-101/capture/out/06-input-required.http
  - manuals/a2a-101/capture/out/04-polling.http
  - manuals/a2a-101/capture/out/19-planner.log
  - manuals/a2a-101/sections/4-2-input-required-and-auth-required.md
  - manuals/a2a-101/sections/3-4-task-and-task-state.md
  - manuals/a2a-101/sections/3-1-message.md
  - manuals/a2a-101/sections/r-3-task-states.md
---

## Situation

一个规划器将 `payments-api` 的代码变更发送给 `code-reviewer` 智能体，并等待审查结果。它使用的等待循环与其他远端智能体完全一样：发送消息后，每隔几秒调用一次 `GetTask`，直到任务状态变为已完成、失败或已取消。昨晚的一次代码审查始终没有返回结果。规划器对同一个任务持续轮询了一小时，最终自身运行超时，发布只好等到次日早晨由人工审查。

值班工程师拉取了审查智能体发回的第一条回复。那并不是失败，智能体也从未失联。而且规划器自己就检出过代码，本来就知道该变更所基于的分支名称。你手头有采集套件录下的这次审查的两次交互记录、另一个智能体的轮询交互对照记录，以及套件自带规划器在运行时处理同一问题的日志。

## Evidence

- [针对审查请求的回复](evidence/first-reply.txt)
- [来自另一次采集的运行中任务 GetTask 对照记录](evidence/a-working-task-for-comparison.txt)
- [回答该问题的消息](evidence/the-answer.txt)
- [收到回答后的回复](evidence/completed-reply.txt)
- [套件规划器如何处理同一问题](evidence/planner-log.txt)
- [九种任务状态、所属类别及客户端下一步动作](evidence/state-table.txt)
- [为什么回答必须同时携带两个 ID](evidence/send-both-ids.txt)

## Questions

1. 第一条回复携带了什么状态？里面的消息由谁发出？
2. 当你观察两次轮询结果时，等待输入的任务与正在执行工作的任务有什么区别？
3. 规划器的回答应该发送到哪里，又必须携带哪些字段？
4. 等待循环必须在哪些状态上停止，针对每种状态下一步该做什么？
5. 规划器自身上下文中本来就有分支名称，为什么循环却一直没有用上它？

## Walkthrough

1. **查看第一条回复。** 状态为 `TASK_STATE_INPUT_REQUIRED`。状态消息的角色为 `ROLE_AGENT`，内容是询问该代码变更应当与哪个基线分支进行比较。阻塞式发送会在终态或中断态返回，因此早在第一次轮询开始之前，这个问题就已经交到规划器手里了。
2. **与运行中的任务对比。** 在对照轮询采集中，状态为 `TASK_STATE_WORKING`，状态消息不断报告进度，交付物内容在两次轮询之间持续增长。而挂起的任务不会有任何变化。它的状态相当于智能体在说“轮到你了”，再怎么轮询也不会改变它。
3. **查看回答消息。** 这是一次普通的 `SendMessage`。消息带有全新的 `messageId`，角色为 `ROLE_USER`，文本内容是 `main`，并且同时复制了该任务的 `contextId` 和 `taskId`。参考 SDK 不会根据任务去反推上下文，而是会重新生成一个新的上下文，因此客户端必须同时发送这两个 ID。
4. **查看第二条回复。** 同一个任务 ID 以 `TASK_STATE_COMPLETED` 返回，状态消息为 `2 findings`。历史记录中现已包含提问和回答，交付物 `review.json` 也指明了基线分支为 `main`，并列出了两条问题及对应行号。任务自始至终没有改变其任务 ID 或上下文。
5. **查看规划器日志。** 套件自带的规划器识别到中断状态后，读取问题并从自身上下文中答复 `main`，紧接着在下一通调用就拿到了审查结果。在它的循环中，中断状态是一个处理分支，而不是继续空等的理由。
6. **查阅状态表。** 九种状态分为三大类。其中两种属于中断态，且各自对应不同的下一步：需要输入时在同一任务上作答，需要授权时则将请求转交审批人并继续监听。四种属于终态，而第四种即 rejected，恰恰是大多数循环最容易遗漏的状态。

## Resolution

问题出在等待循环的终止状态集合写错了。它只等待三种终态，把其余一切状态都当成“仍在运行”，于是把被中断的任务当成了慢任务。修复方法是将两种中断态加入终止集合，并为每种状态编写处理分支。遇到 `TASK_STATE_INPUT_REQUIRED` 时，规划器读取状态消息，并发送一条携带该挂起任务的任务 ID 与上下文 ID 的新消息作答。遇到 `TASK_STATE_AUTH_REQUIRED` 时，将请求转交审批方并继续订阅或轮询。遇到 `TASK_STATE_REJECTED` 时，立即停止并按消息提示处理。采集记录验证了这条路径：审查智能体在收到回答后一次调用即完成审查并返回交付物，套件规划器日志也展示了完全一致的端到端处理过程。

## Wrong turns

- "加快轮询频率，是审查智能体太慢了。" 该状态明确表示智能体正在等待客户端输入，提高轮询频率不会推进任何进展。
- "放弃当前任务，把分支名写进新请求里重新发一次。" 这样做虽能跑通，但会在智能体侧留下挂起任务、重复发送变更内容并丢失历史记录。协议的标准做法是在同一任务上发一条新消息。
- "回答时只带 taskId 就够了，服务端知道上下文。" 参考 SDK 会给只带 taskId 的消息强行分配新上下文，必须同时复制两个 ID。
- "把中断态当成失败直接报错。" 任务保留了 ID、历史记录与交付物，什么都没有失败，补上回答就能完成。
- "用 ROLE_AGENT 发送回答，因为规划器本身也是智能体。" 角色表示的是消息传输方向，而非参与方类型。发起请求的客户端一侧固定为 `ROLE_USER`，套件会直接以错误码 -32602 拒绝其他角色。

## Generalize

等待循环必须穷举对方可能进入的每一种状态，并且凡是向调用方索要动作的状态都必须停下来处理，而不能只盯着宣告工作结束的状态。当远端系统带着问题暂停时，答案往往就在调用方自己的上下文里，唯一挡在两者之间的，往往就是那个写死条件的等待循环。

## Taught in

[《A2A 101》的中断状态章节](../../../manuals/a2a-101/sections/4-2-input-required-and-auth-required.md)完整追踪了此次审查从提问到作答的全过程，[任务状态章节](../../../manuals/a2a-101/sections/3-4-task-and-task-state.md)与[状态参考表](../../../manuals/a2a-101/sections/r-3-task-states.md)对九种状态进行了分类，[消息章节](../../../manuals/a2a-101/sections/3-1-message.md)给出了 ID 规则，而[智能体失效模式课程](../../../phases/14-agent-engineering/26-failure-modes-agentic/)则将上下文丢失列为智能体循环崩溃的五大常见方式之一。
