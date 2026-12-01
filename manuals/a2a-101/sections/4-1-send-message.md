# SendMessage

> `SendMessage` 携带一条消息与一个 `SendMessageConfiguration`，智能体则回复一条 `Message` 或一个在默认情况下已处于终态或中断态的 `Task`。

你的规划器通过同一个方法向 `code-reviewer` 发送了两条消息。第一条询问它支持评审哪些语言，回复立即以一条消息返回；第二条附带一个 diff，回复则是一个带有 ID、状态以及后续产物的任务。

学完本节后，你将能够构造 `SendMessage` 请求，并根据返回的不同响应形态采取相应处理。

## 请求与其配置 {#s-send-message-the-request-and-its-configuration}

**SendMessageRequest：** 包含一条由 [Message](#s-message) 定义的 `message`、可选的 `configuration` 和 `metadata` {{proto SendMessageRequest}}。其中配置包含四个字段 {{proto SendMessageConfiguration}}：

- `acceptedOutputModes`：客户端接受的媒体类型。
- `taskPushNotificationConfig`：Webhook 配置，详见[推送通知配置](#s-push-notification-configs)。
- `historyLength`：返回的任务中附带多少历史记录。
- `returnImmediately`：服务端是否在任务安定下来之前就提前返回。

除非将 `returnImmediately` 设为 `true`，否则发送调用默认阻塞等待：

```rule
label: 默认阻塞行为
source: spec §3.2.2
---
该操作必须等待直到任务到达终态或中断态才返回。终态包括 `TASK_STATE_COMPLETED`、`TASK_STATE_FAILED`、`TASK_STATE_CANCELED` 和 `TASK_STATE_REJECTED`。中断态包括 `TASK_STATE_INPUT_REQUIRED` 和 `TASK_STATE_AUTH_REQUIRED`。
```

在 `03-blocking-task.http` 中，一次不带 `configuration` 的 `SendMessage` 直接拿到了处于 `TASK_STATE_COMPLETED` 的任务 `3d8f7801` 及其全部产物 {{spec §3.2.2}}。客户端从未看到过 `TASK_STATE_SUBMITTED` 或 `TASK_STATE_WORKING`。规范未设定超时限制，而一旦客户端请求超时，它就永远无从得知任务 ID {{spec §3.4.2}}。

规范中的另一句话却给出了相反的说法（[冲突 D2](#s-ref-sources)）：该操作必须立即返回任务信息或一条响应消息 {{spec §3.1.1}}。但 proto 将 `false` 设为默认值 {{proto SendMessageConfiguration}}，且 proto 具有规范性效力 {{spec §1.4}}。套件和参考 SDK 都采用阻塞等待 {{sdk src/a2a/server/request_handlers/default_request_handler_v2.py}}。

各 SDK 在配置中的 `historyLength` 是否裁剪返回任务方面存在分歧：

| SDK | 返回任务上的 `configuration.historyLength` |
|---|---|
| a2a-python 1.2.2 | 应用于返回的 `Task` 以及流中的 `task` 事件，负值返回 `InvalidParamsError` {{sdk src/a2a/server/request_handlers/default_request_handler_v2.py}} |
| a2a-go | 从不应用，任务总是带着完整存储的历史记录返回 {{sdk-go a2asrv/handler.go at v2.6.0}} |
| a2a-java | 应用于返回的 `Task` 以及流中的每个 `Task` 事件，负值返回 `InvalidParamsError` {{sdk-java requesthandlers/DefaultRequestHandler.java at v1.4.0.Final}} |
| a2a-js | 应用于返回的任务以及流中的 `task` 载荷，小于或等于 0 时省略历史记录 {{sdk-js src/server/request_handler/default_request_handler.ts at v1.3.0}} |
| a2a-dotnet | 服务端从不读取，任务总是带着完整存储的历史记录返回 {{sdk-dotnet src/A2A/Server/A2AServer.cs at v1.0.0-preview2}} |
| a2a-rs | 仅应用于阻塞发送返回的 `Task`，流会忽略它 {{sdk-rust a2a-server/src/handler.rs at a2a-server-lf-v0.5.1}} |

## Message 还是 Task {#s-send-message-message-or-task}

`SendMessage` 返回 `SendMessageResponse`，其载荷是一个包含 `task` 和 `message` 两个成员的 `oneof` {{proto SendMessageResponse}}。具体返回哪一种由智能体自行决定，规范对此没有硬性规定：智能体可以创建一个新 `Task` 并异步处理消息，也可以针对简单交互直接返回一条 `Message` {{spec §3.1.1}}。

在套件中，`test-runner` 和 `deployer` 对每条消息都会创建任务；而当请求中没有 `text/x-diff` Part 且文本以问号结尾时，`code-reviewer` 会直接以消息作答（参见[套件智能体代码](manuals/a2a-101/capture/agents.py)）。一旦任务已经创建，选择就结束了：从那以后，智能体针对消息只能返回 `Task` 对象 {{docs life-of-a-task}}。

消息就是完整的回答，没有可供轮询、取消或订阅的 ID。它携带一个 `contextId` {{proto Message}}，请保存它以便后续跟进。而任务则是可以脱离单次调用继续存活的工作句柄。[图](#fig-message-or-task) 将 `code-reviewer` 的两种答复并排展示。`SendStreamingMessage` 会在它的第一个事件中做出同样的选择，正如 [SendStreamingMessage 与 SubscribeToTask](#s-streaming-and-subscribe-to-task) 所示。

```figure
id: fig-message-or-task
kind: decision
title: 同一个方法，两种结果形态
claim: 发往 `code-reviewer` 的同一个 `SendMessage`，对提问返回消息，对 diff 返回任务，而且只有任务能给客户端提供可追踪的句柄。
caption: 从上到下阅读。智能体自身逻辑决定了返回形态，这里是套件智能体代码中的 review_quick 规则。左侧为捕获到的消息回复，右侧为捕获到的 input-required 任务。ID 缩短为 8 个字符。
```

## 立即返回并使用 GetTask 轮询 {#s-send-message-returning-at-once-and-polling-with-gettask}

**returnImmediately：** `SendMessageConfiguration` 中的一个布尔值，要求服务端在任务刚一创建时就立即回复。该操作必须在创建任务后立刻返回，即使工作仍在后台继续 {{spec §3.2.2}}。该标志对直接回复的 `Message`、流式操作或推送通知配置均不生效 {{spec §3.2.2}}。

**轮询（Polling）：** 持续使用 `GetTask` 读取任务，直到其状态提示你停止。在 `04-polling.http` 中，套件带着 `returnImmediately` 发送请求，随后以 `historyLength` 为 0 对任务 `d0c28826` 轮询了两次：

```listing
title: 一次立即返回的发送请求，随后两次轮询
source: capture/out/04-polling.http
lang: json
note: 发送请求和第一次 GetTask 请求已裁剪至关键行。第二次 GetTask 请求除 JSON-RPC id 外与第一次相同。每次回复都裁剪至状态字段，第一次轮询还展示了其中一条日志 Part。
---
    "configuration": {
      "returnImmediately": true
    }
…
        "state": "TASK_STATE_SUBMITTED",
…
  "method": "GetTask",
  "params": {
    "id": "d0c28826-28b8-4b15-8b53-4e01ae7a5a3c",
    "historyLength": 0
  }
…
      "state": "TASK_STATE_WORKING",
…
            "text": "collected 12 items\n"
…
      "state": "TASK_STATE_COMPLETED",
```

发送请求返回了 `TASK_STATE_SUBMITTED`，而规范的示例写的是 `TASK_STATE_WORKING` 和 `TASK_STATE_INPUT_REQUIRED` {{spec §3.2.2}}，因此应当根据实际收到的状态做分支判断。第一次轮询查到 `TASK_STATE_WORKING` 和一条日志 Part；第二次查到 `TASK_STATE_COMPLETED` 以及全部产物。[图](#fig-blocking-and-return) 将阻塞调用与立即返回加两次轮询放在一起对比。

```figure
id: fig-blocking-and-return
kind: timeline
title: 阻塞调用与立即返回调用的对比
claim: 阻塞发送会一直保持请求开启直到该任务完成，而 `returnImmediately` 在 `TASK_STATE_SUBMITTED` 时即行回复，将后续轮询留给客户端。
caption: 两个任务在请求时刻对齐，并在套件时钟上经历相同的状态变化。实心方块表示回复向客户端展示过的状态，空心方块表示客户端从未见过的状态。绿色刻度为产物更新，紫色长条为处于开启状态的请求。出自 capture/out/03-blocking-task.http 与 04-polling.http。
```

## 根据结果分派处理 {#s-send-message-dispatch-on-the-result}

套件中的规划器在访问任意成员之前，都会先检查响应中存在哪个成员：

```listing
title: 规划器对 SendMessage 结果的分派逻辑
source: capture/planner.py
lang: python
note: Planner.delegate 中循环的顶部代码。中断态在此截断位置的下方处理。
---
        while True:
            if "error" in reply:
                self.note(f"  error {reply['error']['code']}: {reply['error']['message']}")
                return None
            result = reply["result"]
            if "message" in result:
                self.note("  direct reply, no task to follow")
                return result["message"]
            task = result["task"] if "task" in result else result
            state = task["status"]["state"]
            self.note(f"  task {task['id'][:8]} is {state}")
            if state in TERMINAL:
                return task
```

规划器首先检查 `error`，因为 JSON-RPC 错误也是随 HTTP 200 响应返回的。接着它检查 `message` 并结束当前调用。只有确认不是这两者后，它才按照 [Task、TaskStatus 与 TaskState](#s-task-and-task-state) 的定义根据任务状态分支处理。[一个客户端实现](#s-a-client)会完整走完这个循环的其余部分。

```takeaways
- 对每次 `SendMessage` 的结果都检测 `message` 和 `task`，绝不假定某个智能体只返回单一形态。
- 只要计划采用轮询、订阅或等待 Webhook，就设置 `returnImmediately: true`。
- 根据每次回复的状态字段进行分支处理，包括阻塞发送中提前返回的 `TASK_STATE_SUBMITTED`。
```

Sources: 本节参考来源：spec §1.4, §3.1.1, §3.2.2, §3.4.2 (research/sources/specification.md); proto SendMessageRequest, SendMessageConfiguration, SendMessageResponse, Message (research/sources/a2a.proto); docs docs/topics/life-of-a-task.md at v1.0.1; sdk src/a2a/server/request_handlers/default_request_handler_v2.py (a2a-python 1.2.2); sdk-go a2asrv/handler.go at v2.6.0; sdk-java server-common/src/main/java/org/a2aproject/sdk/server/requesthandlers/DefaultRequestHandler.java at v1.4.0.Final; sdk-js src/server/request_handler/default_request_handler.ts at v1.3.0; sdk-dotnet src/A2A/Server/A2AServer.cs at v1.0.0-preview2; sdk-rust a2a-server/src/handler.rs at a2a-server-lf-v0.5.1; capture/out/02-message-reply.http, 03-blocking-task.http, 04-polling.http, 06-input-required.http; capture/agents.py, capture/planner.py
