# contextId

> `contextId` 将多个任务归入同一场对话，`taskId` 将多条消息归入同一项作业，且只有服务端能创建任务 ID。

`code-reviewer` 在评审中途停下来，询问你的规划器应当对照哪个基准分支。这个回答必须送达同一个评审任务。随后 diff 发生了修改，规划器希望发起第二次评审，并且让它记住第一次评审的上下文。两个 ID 承担了这项分工：任务 ID 对应单次作业，上下文 ID 对应整场对话。

学完本节后，你将能够延续一个任务、在同一上下文中发起后续任务，并清楚每个 ID 由谁创建。

## 两个 ID，两种作用域 {#s-context-id-two-ids-two-scopes}

**上下文（Context）：** 用于将相关任务与消息分组的可选标识符 {{spec §2.2}}。具有相同 `contextId` 的任务和消息应当被视为同一场对话会话 {{spec §3.4.1}}。

**任务 ID（Task ID）：** 单个有状态作业的标识。当服务端响应消息而创建新任务时，由服务端生成任务 ID {{spec §3.4.2}}。[Message](#s-message) 给出了回传该 ID 的规则。

上下文通常也由服务端创建。当一条消息未携带任何 ID 时，智能体可以生成一个新的 `contextId` {{spec §3.4.1}}，并且响应中必须包含该 ID {{spec §3.4.1}}。在套件中，每条首次消息都不携带任何 ID，而每一次响应——甚至包括 `02-message-reply.http` 中的直接回复——都会带回一个新的上下文。

客户端应当将服务端返回的 `contextId` 视为不透明的标识符 {{spec §3.4.1}}。在这个 ID 背后，智能体可以在多次交互之间维护内部状态、对话历史或 LLM 上下文 {{spec §3.4.1}}。

只有在你明确知道服务端将如何处理它时，才应主动提议自己的上下文 ID {{spec §3.4.1}}。无法接受客户端提议的服务端必须以错误拒绝该请求，且不得在响应中生成新的 `contextId` {{spec §3.4.1}}。概念指南将上下文 ID 描述为由服务端生成的标识符 {{docs key-concepts}}，没有为客户端提议留出余地（[冲突 D28](#s-ref-sources)）。以规范为准，但应对这两种结果都做好准备。

## 延续任务 {#s-context-id-continuing-a-task}

当任务处于等待状态时，在同一个任务上作答并同时发送它的两个 ID，正如 [Message](#s-message) 所解释的那样。[中断态](#s-input-required-and-auth-required) 追踪了那次评审的后续回答。

只有尚未到达终态的任务才接收更多消息 {{spec §3.3.3}}。向已结束的任务发送消息会返回 `UnsupportedOperationError`，正如 [CancelTask 与终态](#s-cancel-task-and-terminal-states) 所示。

## 后续跟进是一个新任务 {#s-context-id-a-follow-up-is-a-new-task}

一旦评审完成，第二轮评审无法重新打开原任务。进一步的修改请求必须在同一个 `contextId` 下启动一个新任务 {{docs life-of-a-task}}。规范为此给客户端提供了两个字段：客户端可以只发送 `contextId` 而不带 `taskId`，从而在已有上下文中开启新任务 {{spec §3.4.3}}；同时，客户端应当使用消息的 `referenceTaskIds` 字段来指明相关联的任务 {{spec §3.4.3}}。

捕获文件在发起这种后续跟进之前就结束了。但套件的服务端是支持它的：给定一个 `contextId` 且没有 `taskId` 时，它的 `send` 处理逻辑会在该上下文中创建新任务。[套件服务端代码](manuals/a2a-101/capture/a2a_ref.py)展示了这一点。[图](#fig-context-and-tasks) 将已捕获的评审任务与客户端接下来会发送的跟进请求画在了一起。

```figure
id: fig-context-and-tasks
kind: tree
title: 一个上下文，两个任务
claim: 评审任务保存着对话中的两轮交互，而后续的二次评审由于原任务已进入终态，只能作为新任务加入同一个上下文。
caption: 从上到下阅读：上下文、旗下的任务，以及每个任务按顺序排列的 history。虚线任务及其消息展示客户端接下来会发送的内容，因为捕获文件在此之前结束。ID 缩短为 8 个字符。出自 capture/out/06-input-required.http 与 capture/out/13-history.http。
```

没有任何限制规定一个上下文同一时间只能运行一个任务：智能体可以为每条跟进消息创建一个独立并行的任务 {{docs life-of-a-task}}。

## 智能体保留什么 {#s-context-id-what-the-agent-keeps}

这个评审任务在 `history` 中保留了它的四条消息，[GetTask 与 ListTasks](#s-get-task-and-list-tasks) 展示了如何读取它们。不要把这段历史当作完整的会话记录，因为智能体自行决定在任务历史中保留哪些消息 {{spec §3.7}}。特别是任务创建之前的消息可能会从历史中缺失 {{spec §3.7}}。

上下文也不会永久存在。智能体可以令上下文过期或对其进行清理，并且应当在文档中说明此类策略 {{spec §3.4.1}}。在依赖一个旧的上下文 ID 之前，先查阅该智能体的文档。

```takeaways
- 发送首条消息时不带任何 ID，然后保存服务端返回的 `taskId` 和 `contextId`。
- 延续非终态任务时，在每条消息中同时附上它的两个 ID。
- 任务到达终态后，发送带有相同 `contextId`、不带 `taskId`、并在 `referenceTaskIds` 中填入旧任务的跟进请求。
- 将上下文 ID 视为智能体随时可能使其过期的不透明标识符。
```

Sources: 本节参考来源：spec §2.2, §3.3.3, §3.4.1, §3.4.2, §3.4.3, §3.7 (research/sources/specification.md); proto Task (research/sources/a2a.proto); docs docs/topics/key-concepts.md and docs/topics/life-of-a-task.md at v1.0.1; capture/out/02-message-reply.http, 06-input-required.http, 10-cancel.http, 13-history.http; capture/a2a_ref.py
