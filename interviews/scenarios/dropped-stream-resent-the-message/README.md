---
id: dropped-stream-resent-the-message
title: 断流重连重发消息导致套件跑了两遍
card: scenarios
kind: incident
level: 3
roles: [agentic-ai-engineer, forward-deployed-ai-engineer]
rounds: [debugging, system-design]
tags: [a2a, streaming, sse, subscribe, idempotency, reconnect]
minutes: 25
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
  - manuals/a2a-101/capture/out/14-resubscribe.http
  - manuals/a2a-101/capture/out/14-resubscribe.events.json
  - manuals/a2a-101/capture/out/05-streaming.http
  - manuals/a2a-101/sections/4-5-streaming-and-subscribe-to-task.md
  - manuals/a2a-101/sections/3-1-message.md
---

## Situation

某规划器通过 `test-runner` 智能体建立的流式连接持续关注一项耗时较长的测试套件。两者之间的负载均衡器会主动断开持续打开时间过长的连接。规划器的流式处理逻辑脱胎于 REST 客户端，对“在收到结束帧之前连接断开”只有一条恢复规则：重新发送原请求。结果昨天每次断流都让 `payments-api` 测试套件从头跑了两遍，CI 账单翻倍，甚至一个偶发波动的测试在第一遍通过、第二遍失败，直接卡住了版本发布。

有同事打了一个补丁：断流后改调 `SubscribeToTask`，遇到任何错误就重试。结果下次重连时任务已经完成，调用直接报错，处理器随即记下“该服务端不支持订阅”，并把该智能体的流式功能给关掉了。你手头有针对同一调用序列的抓包记录：客户端在第四帧后主动断开的流、重新接续的订阅请求，以及任务结束后的第三次调用。

## Evidence

- [第一条流：收到四帧后客户端主动关闭连接](evidence/first-stream.txt)
- [用于重新接续该流式输出的请求](evidence/subscribe-request.txt)
- [第二条流：六帧直到任务结束](evidence/resumed-stream.txt)
- [第二条流第一帧快照里携带的产物内容](evidence/snapshot-artifacts.txt)
- [任务完成后发起第三次 SubscribeToTask 的 HTTP 状态与错误码](evidence/subscribe-after-completion.txt)
- [该错误响应中的详细字段](evidence/subscribe-after-completion-reason.txt)
- [各实现如何处理重复的 messageId](evidence/message-id-rule.txt)

## Questions

1. 第一条流在第四帧关闭连接后，后台任务本身发生了什么，智能体接下来产生的事件又去了哪里？
2. 两次请求之间有什么区别，为什么其中一种会新建任务而另一种不会？
3. 第二条流的第一帧里装了什么，客户端应当如何把它与自己手里已有的内容合并？
4. 第三次调用返回了一个错误。它代表什么意思，接下来应当调用哪个接口？
5. 在当前场景下，复用相同的 `messageId` 能保护规划器不重跑吗？为什么？

## Walkthrough

1. **查看第一条流。** 一共到达四帧：进入 `TASK_STATE_SUBMITTED` 的 `task`、迁往 `TASK_STATE_WORKING` 的 `statusUpdate`、打开 `test-log.txt` 并写入第一份测试文件的 `artifactUpdate`，以及追加第二份文件的 `artifactUpdate`。接着抓包注释标明客户端关闭了连接。由于没有任何帧携带终态，任务仍然存活。任务的生命周期并不依附于某一条具体的连接。智能体继续执行并把后续两份文件追加到它存储的产物中，只是当时没有打开的连接来实时传送这些事件。
2. **查看第二次请求。** 调用的方法是 `SubscribeToTask`，参数里只有 task id，既没有消息内容也没有 `messageId`。该调用只是为已存在的工作打开一条观测视图，不会创建任何新任务。规划器原本的处理逻辑却重发了一次 `SendStreamingMessage`，而任何不带 `taskId` 的消息每次都会启动一个全新任务。
3. **查看第二条流。** 第一帧是一个完整的 `task` 对象，状态仍为 `TASK_STATE_WORKING`。其中的 `test-log` 产物已经包含四部分（`test_suite_01` 到 `test_suite_04`），正好囊括了第一条流没来得及传出的那两份文件。第二到第五帧接着追加了 `test_suite_05` 到 `test_suite_08`，且最后一帧设置了 `lastChunk`。第六帧是将状态更新为 `TASK_STATE_COMPLETED` 并附带 `96 passed` 的 `statusUpdate`。协议没有事件重放游标，因此客户端必须先用快照中的产物整体替换自己手里的半截日志，再把后续帧依次追加上去。
4. **查看第三次调用。** 响应的 `Content-Type` 是 `application/json`，而不是事件流。响应体是一个错误码为 -32004、原因为 `UNSUPPORTED_OPERATION` 的 `error`，其 `metadata` 标明了状态 `TASK_STATE_COMPLETED`。这属于该错误码针对“任务已终态”的分支，而不是服务端缺失功能。客户端此时应停止重连，改为调用 `GetTask` 读取最终任务结果。
5. **核对消息 ID 规则。** 如果一次发送请求始终未收到回复，重试时可以复用相同的 `messageId`。然而没有任何实现会拒绝重复 ID，且只要请求不带 `taskId`，每发一次副本都会另起一个新任务。因此 `messageId` 最多只能防御“首发可能未送达”的情况。而在断流场景中，任务已经建立并拿到了 ID，正确的动作是订阅（subscribe），而不是再发一次消息（send）。

## Resolution

根因在于重连策略本身造成了重复执行。`SendStreamingMessage` 同时包含“下发命令”和“建立流视图”两重语义，重发命令就会把工作再做一遍。修复方案包含四点：连接断开只意味着读流终止，不代表任务终止；只要最后一帧不是终态，处理器就携带 task id 调用 `SubscribeToTask`；重连后先用首帧 `task` 快照重建本地副本，再追加后续增量帧；遇到 -32004 则停止重连并改调 `GetTask`。抓包记录证明整套机制成立：同一个 task id 贯穿两条流，接续后的流完整交付了缺失的四份文件及最终的 `96 passed`，智能体自始至终只跑了一遍测试套件。

## Wrong turns

- "连接一断就把原请求重新发一遍。" 原请求里带着消息体，而没有指定 task id 的消息每次都会启动一个新任务，测试套件自然再跑一遍。
- "带上相同的 messageId 重发，服务端会自动丢弃重复请求。" 去重检测在规范中只是可选实现，没有任何实现会拒绝重复 ID，不带 task id 的副本依然会各自建出新任务。
- "连接断了，说明任务已经跑完了。" 只有数据帧里的终态才能宣告任务结束。实验套件甚至会在需要用户输入时主动断开流，不同服务端关流的时机各异。任何断流后都应先查 `GetTask`。
- "-32004 说明服务端不支持 SubscribeToTask。" 元数据里已经写明了任务处于 completed 终态。最终结果只需再调一次 `GetTask` 就能拿到。
- "把新流收到的帧直接追加到旧的半截日志后面。" 断流期间已经有两份文件落盘但未发出。快照里包含了完整产物，必须先用快照替换本地副本，然后再做追加。

## Generalize

将“任务工作本身”与“观测工作的视图”彻底解耦。创建工作负载的命令只能发送一次，断线重连必须凭借工作 ID 去重新打开观测视图，绝不能把创建命令再发一遍。恢复状态时以服务端持有的最新快照为起点，并以数据载荷中的终态标记（而非网络连接的关闭）作为任务完成的唯一判据。

## Taught in

[A2A 101 的流式传输与订阅章节](../../../manuals/a2a-101/sections/4-5-streaming-and-subscribe-to-task.md)追踪了本次断流与订阅恢复过程，[消息章节](../../../manuals/a2a-101/sections/3-1-message.md)解释了各实现如何处理重复 `messageId`，而[智能体失效模式课程](../../../phases/14-agent-engineering/26-failure-modes-agentic/)则把重复执行同一操作列为智能体循环的典型失效方式之一。
