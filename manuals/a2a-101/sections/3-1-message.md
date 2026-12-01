# Message

> `Message` 是对话中的一轮交互，它的 `role` 和三个 ID 指明了消息的传输方向以及它要延续哪个任务。

规划器向 `code-reviewer` 发送一个 diff 请求评审。评审智能体询问要对照哪个基准分支进行比较，规划器回答 `main`，随后评审智能体以两条评审发现结束了该任务。

学完本节后，你将能够构造一条有效的消息，并正确设置其 ID 以延续已有任务。

## messageId、role 与 parts {#s-message-messageid-role-and-parts}

**Message：** 客户端与服务端之间的一个通信单元 {{proto Message}}。它有八个字段，但只有 `messageId`、`role` 和 `parts` 为 REQUIRED {{proto Message}}。`parts` 列表必须至少包含一个元素 {{spec §5.7}}，[Part](#s-part) 会说明一个部分可以包含什么内容。

[图](#fig-message-fields) 将那次评审中的三条消息并排展示，并标出了每个字段由谁设置。

```figure
id: fig-message-fields
kind: structure
title: 谁负责设置消息中的每个字段
claim: 消息携带由发送方生成的 ID，而它的 `contextId` 和 `taskId` 来自服务端，客户端通过原样回传它们来延续任务。
caption: 三列分别是 input-required 捕获文件中的三条消息，按发送顺序排列。最右一列标明每个字段由谁设置。ID 缩短为 8 个字符。
```

消息的发送方负责创建 `messageId` {{proto Message}}。套件会拒绝缺少该字段的消息，正如[错误](#s-errors)所示。而规范第 11.2 节和第 6.3 节的示例却漏掉了 `messageId` {{spec §11.2}} {{spec §6.3}}，因此切勿照搬这些示例（[冲突 D23](#s-ref-sources)）。

**角色（Role）：** 消息的传输方向。`ROLE_USER` 表示消息从客户端发往服务端 {{proto Role}}，`ROLE_AGENT` 表示消息从服务端发往客户端 {{proto Role}}。规划器本身是一个智能体，但因为它在这里扮演客户端，所以它发往 `code-reviewer` 的消息仍携带 `ROLE_USER`。

第 2.2 节的术语表仍然将角色写成 "user" 和 "agent" {{spec §2.2}} {{spec §5.5}}（[冲突 D35](#s-ref-sources)）。规范未规定客户端发送 `ROLE_AGENT` 时应返回什么错误，而套件会返回 `-32602`，正如[套件 README](manuals/a2a-101/capture/README.md) 所列出的那样。

## contextId 与 taskId {#s-message-contextid-and-taskid}

一条不带这两个 ID 的客户端消息会开启新的交互。服务端随后发回的消息会携带它生成的 `contextId`，以及它所创建任务的 `taskId` {{proto Message}}。`02-message-reply.http` 中的直接回复就只带了 `contextId` 而没有 `taskId`，因为评审智能体直接作答而没有创建任务：

```listing
title: 带有上下文但没有任务的服务端消息
source: capture/out/02-message-reply.http
lang: json
note: 该文件中唯一一次交互的完整 result。
---
  "result": {
    "message": {
      "messageId": "3b4b1206-4b6f-467f-b735-2d7e4f7f4bcd",
      "contextId": "dc423c62-d5f4-48e5-82c0-4963b9bc4334",
      "role": "ROLE_AGENT",
      "parts": [
        {
          "text": "I review unified diffs in Python, TypeScript and Go. Send the diff as a text/x-diff part and name the base branch."
        }
      ]
    }
  }
```

要延续一个任务，客户端需将任务中的两个 ID 一并复制到下一条消息中，正如规划器的回答所做的那样：

```listing
title: 规划器的回答，从任务中复制了两个 ID
source: capture/out/06-input-required.http
lang: json
note: 第 2 次交互的完整 message。
---
    "message": {
      "messageId": "096d3737-42f9-4039-8320-a4737c2b3abe",
      "contextId": "49c5a238-4158-455d-8d63-b2cb39c0ecac",
      "taskId": "e5c95b09-6d4b-4b3b-8693-91e81472d12f",
      "role": "ROLE_USER",
      "parts": [
        {
          "text": "main"
        }
      ]
    }
```

这两个 ID 受三条规则约束：

- **客户端提供的 `taskId` 必须指向存活的任务。** 客户端放入消息中的 `taskId` 必须对应一个已存在的任务 {{spec §3.4.2}}。未知的 ID 会收到 `TaskNotFoundError`，而针对已结束任务的情况参见 [CancelTask 与终态](#s-cancel-task-and-terminal-states)。
- **两个 ID 必须一致。** 当消息的 `contextId` 和 `taskId` 不匹配时，智能体必须拒绝该消息 {{spec §3.4.3}}。规范未指定此场景的错误码，套件和参考 SDK 都会返回 `-32602` {{sdk src/a2a/server/request_handlers/default_request_handler_v2.py}}。
- **上下文随任务而定。** 当消息只包含 `taskId` 时，智能体必须从该任务中读取 `contextId` {{spec §3.4.3}}。套件遵守了这条规则，而下表展示了各 SDK 的实际行为。

只带 `contextId` 而不带 `taskId` 的消息会在该会话中开启一个新任务，正如 [contextId](#s-context-id) 所示。

## 各 SDK 如何处理这两个 ID {#s-message-what-the-sdks-do-with-the-ids}

发送消息操作允许实现幂等性，智能体可以利用 `messageId` 识别重复消息 {{spec §3.3.1}}。因此，超时的发送重试可以复用同一个 `messageId`。没有任何 SDK 会拒绝重复的 ID，但在缺少 `taskId` 时，每个 SDK 都会为它再创建一个新任务。

| SDK | 仅带 `taskId` 的消息 | 向同一任务发送两次相同的 `messageId` |
|---|---|---|
| Python 1.2.2 | 不读取任务，直接为消息生成新的 `contextId` {{sdk src/a2a/server/agent_execution/context.py}} | 接受。历史记录跳过第二份副本，智能体再次运行 {{sdk src/a2a/server/agent_execution/active_task.py}} |
| Go v2.6.0 | 智能体上下文获取任务的 `contextId`，存储的消息保持发送时原样 {{sdk-go a2asrv/agentexec.go at v2.6.0}} | 接受。历史记录跳过第二份副本，智能体再次运行 {{sdk-go a2asrv/agentexec.go at v2.6.0}} |
| Java v1.4.0.Final | 智能体上下文及其事件获取任务的 `contextId`，存储的消息保持发送时原样 {{sdk-java server-common/src/main/java/org/a2aproject/sdk/server/requesthandlers/DefaultRequestHandler.java at v1.4.0.Final}} | 接受。消息被再次追加到历史记录，智能体再次运行 {{sdk-java server-common/src/main/java/org/a2aproject/sdk/server/tasks/TaskManager.java at v1.4.0.Final}} |
| JS v1.3.0 | 智能体上下文及其消息副本获取任务的 `contextId`，存储的消息保持发送时原样 {{sdk-js src/server/request_handler/default_request_handler.ts at v1.3.0}} | 接受。消息被再次追加到历史记录，智能体再次运行 {{sdk-js src/server/request_handler/default_request_handler.ts at v1.3.0}} |
| .NET v1.0.0-preview2 | 智能体上下文获取任务的 `contextId`，存储的消息保持发送时原样 {{sdk-dotnet src/A2A/Server/A2AServer.cs at v1.0.0-preview2}} | 接受。消息被再次追加到历史记录，处理器再次运行 {{sdk-dotnet src/A2A/Server/A2AServer.cs at v1.0.0-preview2}} |
| Rust a2a-server-lf-v0.5.1 | 执行器上下文获取任务的 `contextId`，存储的消息保持发送时原样 {{sdk-rust a2a-server/src/handler.rs at a2a-server-lf-v0.5.1}} | 接受。消息被再次追加到历史记录，执行器再次运行 {{sdk-rust a2a-server/src/handler.rs at a2a-server-lf-v0.5.1}} |

有五个 SDK 会为智能体推断上下文并按发送原样存储消息，而参考 SDK 会生成一个新的上下文。只要同时发送两个 ID，你就不会遇到这种差异。

## 可选字段与状态消息 {#s-message-optional-fields-and-the-status-message}

套件的捕获文件中没有任何消息设置以下三个字段：

- **`referenceTaskIds`** 列出该消息所引用的任务 ID，以提供更多背景上下文 {{proto Message}}。
- **`extensions`** 列出消息中包含的或参与修改该消息的扩展 URI {{proto Message}}，[扩展机制](#s-extensions)会详细介绍。
- **`metadata`** 是一个自由格式的 JSON 对象 {{proto Message}}。

**状态消息（Status Message）：** `TaskStatus` 中可以携带的唯一那条 `message`，代表智能体在任务中的说明文字 {{proto TaskStatus}}。评审智能体的提问就是一条状态消息，而评审发现本身则通过 `review.json` 产物返回，正如 [A2A 规范化了什么](#s-what-a2a-standardizes) 所说明的那样。

```takeaways
- 为你发送的每条消息生成新的 `messageId`，仅在重试同一条消息时复用它。
- 无论参与方本身是什么角色，客户端始终发送 `ROLE_USER`，服务端始终发送 `ROLE_AGENT`。
- 每次跟进都要从任务中同时复制 `taskId` 和 `contextId`，因为参考 SDK 不会自动推断上下文。
```

Sources: 本节参考来源：proto Message, Role, TaskStatus (research/sources/a2a.proto); spec §2.2, §3.3.1, §3.4.2, §3.4.3, §5.5, §5.7, §6.3, §11.2 (research/sources/specification.md); sdk src/a2a/server/agent_execution/active_task.py, src/a2a/server/agent_execution/context.py, src/a2a/server/request_handlers/default_request_handler_v2.py; sdk-go a2asrv/agentexec.go at v2.6.0; sdk-java server-common/src/main/java/org/a2aproject/sdk/server/requesthandlers/DefaultRequestHandler.java, server-common/src/main/java/org/a2aproject/sdk/server/tasks/TaskManager.java at v1.4.0.Final; sdk-js src/server/request_handler/default_request_handler.ts at v1.3.0; sdk-dotnet src/A2A/Server/A2AServer.cs at v1.0.0-preview2; sdk-rust a2a-server/src/handler.rs at a2a-server-lf-v0.5.1; capture/README.md; capture/out/02-message-reply.http, 06-input-required.http
