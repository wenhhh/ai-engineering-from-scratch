# 服务端实现

> 一个服务端由以下部分组成：一张名片、每种绑定一个处理器、开始工作前的三项检查、一个执行器、一个按所有者隔离的任务存储，以及一个同时驱动流与 Webhook 的事件队列。

套件中的三个智能体全部来自[同一个文件](manuals/a2a-101/capture/a2a_ref.py)，共 675 行，仅使用 Python 标准库编写。每个智能体都提供一张名片、响应两种 JSON 绑定、在独立线程中运行自身逻辑，并将任务保存在一个字典中。读完本节后，你可以说出服务端必须构建的各个组件，并在该文件及参考 SDK 中找到它们的对应实现。

[图](#fig-server-parts)跟踪了一次 `SendStreamingMessage` 依次穿过这些组件的过程，从 HTTP 请求一直到流式帧和 Webhook POST。

```figure
id: fig-server-parts
kind: structure
title: 服务端各组件，按请求经过的顺序排列
claim: 请求依次通过认证、版本检查与能力检查，随后 Agent.send 存储任务，此后每个事件都通过同一个广播出口发出。
caption: 从上到下阅读左侧栏。每个方框都是套件服务端的一个方法。右侧玫瑰红色方框是各检查返回的错误，附带来自错误捕获记录的 JSON-RPC 错误码。源自 capture/a2a_ref.py。
```

## 名片与每种绑定的处理器 {#s-a-server-the-card-and-one-handler-per-binding}

**名片路由（Card route）：** 对 `/.well-known/agent-card.json` 发起 `GET` 并返回名片的路由 {{spec §8.2}}。套件的 `Handler.do_GET` 会从 `published_card` 返回它。参考 SDK 的 `create_agent_card_routes` 在由 `AGENT_CARD_WELL_KNOWN_PATH` 命名的同一路径上提供服务 {{sdk src/a2a/server/routes/agent_card_routes.py}} {{sdk src/a2a/utils/constants.py}}。

**绑定处理器（Binding handler）：** 每种绑定对应一个入口点，负责解析请求、运行各项检查，并调用相同的智能体方法。套件在 `/a2a/jsonrpc` 提供了 `Handler.jsonrpc`，在 `/a2a/rest/` 下提供了 `Handler.rest`，且未提供 gRPC（如 [gRPC](#s-grpc) 所述）。参考 SDK 提供了 `create_jsonrpc_routes`、`create_rest_routes` 和 `GrpcHandler` {{sdk src/a2a/server/routes/jsonrpc_routes.py}} {{sdk src/a2a/server/routes/rest_routes.py}} {{sdk src/a2a/server/request_handlers/grpc_handler.py}}。这三者都调用同一个 `DefaultRequestHandler`，即 `DefaultRequestHandlerV2` {{sdk src/a2a/server/request_handlers/__init__.py}}。

```listing
title: JSON-RPC 处理器：从令牌校验到前两个方法
source: capture/a2a_ref.py
lang: python
note: jsonrpc 方法的开头及其错误分支。其余九个方法分支已省略。
---
    def jsonrpc(self, raw):
        request_id = None
        if not self.authenticate():
            return None
        try:
            try:
                request = json.loads(raw)
            except ValueError:
                raise A2AError("JSONParseError")
            if not isinstance(request, dict) or request.get("jsonrpc") != "2.0" or "method" not in request:
                raise A2AError("InvalidRequestError")
            request_id = request.get("id")
            self.check_version()
            method = request["method"]
            params = request.get("params") or {}
            agent = self.agent
            if method == "SendMessage":
                return self.write_json(200, {"jsonrpc": "2.0", "id": request_id, "result": agent.send(params)}, "application/json")
            if method == "SendStreamingMessage":
                if not agent.card["capabilities"].get("streaming"):
                    raise A2AError("UnsupportedOperationError")
                stream = queue.Queue()
                agent.send(params, stream)
                self.open_stream()
                return self.pump(stream, lambda event: {"jsonrpc": "2.0", "id": request_id, "result": event})
            …
        except A2AError as error:
            return self.write_json(200, {"jsonrpc": "2.0", "id": request_id, "error": error.jsonrpc()}, "application/json")
```

## 开始工作前的三项检查 {#s-a-server-three-checks-before-any-work}

认证最先执行。套件的 `authenticate` 仅在 deployer 上运行，会在任何方法执行前返回带 `WWW-Authenticate` 质询的 HTTP 401。参考 SDK 本身不检查凭据：`ServerCallContext.user` 来自 Web 框架的中间件 {{sdk src/a2a/server/routes/common.py}}。需要检查的内容见[安全方案](#s-security-schemes-and-in-task-authorization)。

版本检查排在第二。`check_version` 仅接受 `1.0`，对其余值一律抛出 `VersionNotSupportedError`，因为智能体必须将空值视为版本 0.3 {{spec §3.6.2}}。参考 SDK 的 `validate_version` 装饰器包装了每一个 JSON-RPC 和 REST 分发器方法并比较主版本号 {{sdk src/a2a/utils/version_validator.py}}，但并未包装 gRPC servicer。相关规则与各 SDK 的行为见[版本请求头](#s-version-and-extension-headers)。

能力检查排在第三。在执行流式或推送操作之前，套件会读取 `card["capabilities"]`，若不支持则抛出 `UnsupportedOperationError` 或 `PushNotificationNotSupportedError` {{spec §3.3.4}}。参考 SDK 在 `on_message_send_stream` 和推送方法上使用 `validate` 装饰器完成同样检查 {{sdk src/a2a/server/request_handlers/default_request_handler_v2.py}}。

## 执行器与任务存储 {#s-a-server-the-executor-and-the-task-store}

**执行器（Executor）：** 为单次请求运行智能体并发出事件的代码。套件的 `Agent.send` 会校验消息、在 `TASK_STATE_SUBMITTED` 状态下创建任务，并在新线程中启动 `Agent.work`。`work` 调用智能体自身逻辑 `behavior`，并应用它产出的每个事件。参考 SDK 的 `AgentExecutor.execute` 接收一个 `RequestContext` 和一个 `EventQueue`，并在工作完成或任务进入中断状态时返回 {{sdk src/a2a/server/agent_execution/agent_executor.py}} {{sdk src/a2a/server/agent_execution/context.py}}。

执行器内部调用的内容对客户端始终不可见。[图](#fig-a2a-and-tools)为套件中的三个智能体画出了这条界线。

```figure
id: fig-a2a-and-tools
kind: layers
title: 智能体之间走 A2A，工具留在各自内部
claim: 规划器只能看到每个智能体的名片与端点，而每个智能体在 A2A 永不跨越的界线之下自行调用其逻辑与工具。
caption: 从上到下阅读。虚线之上是规划器通过 A2A 看到的内容；虚线之下是每个智能体独立运行的内部逻辑，套件中用 Python 模拟。源自 capture/agents.py 和 capture/out/01-agent-cards.http。
```

**任务存储（Task store）：** 记录所有任务的数据存储，供 `GetTask`、`ListTasks` 和后续消息读取。套件的 `Agent.tasks` 是一个不区分所有者的字典，deployer 的 Bearer 令牌是唯一的防护。参考 SDK 的 `TaskStore` 提供 `save`、`get`、`list` 和 `delete` 方法，每次调用都会传入 `ServerCallContext` {{sdk src/a2a/server/tasks/task_store.py}}。`InMemoryTaskStore` 按所有者索引任务，而默认的 `OwnerResolver` 返回 `context.user.user_name` {{sdk src/a2a/server/owner_resolver.py}} {{sdk src/a2a/server/tasks/inmemory_task_store.py}}。访问其他调用方的任务会返回 `TaskNotFoundError`，但所有没有用户名的调用方会共享同一个作用域。服务端必须在每次 A2A 操作请求上检查授权 {{spec §13.1}}，因此集成方需要添加中间件，各 SDK 的做法详见[安全方案](#s-security-schemes-and-in-task-authorization)。

## 同时服务流与 Webhook 的事件队列 {#s-a-server-one-event-queue-for-streams-and-webhooks}

套件的 `Agent.apply` 负责更新任务记录。接着 `Agent.broadcast` 向每个订阅者队列放入一份事件副本，并为每个推送配置调用 `deliver`。`Handler.pump` 读取单个订阅者队列并将每个事件写为 `data:` 帧。`broadcast` 会在进入终态或 `TASK_STATE_INPUT_REQUIRED` 时关闭流，而 `deliver` 会携带 `X-A2A-Notification-Token` 将事件 POST 到 Webhook URL。

参考 SDK 的 `ActiveTask` 用两个队列实现了相同机制。执行器向 `_event_queue_agent` 写入事件；消费者从中读取、保存任务、将每个事件转发至 `_event_queue_subscribers`，并调用 `PushNotificationSender.send_notification` {{sdk src/a2a/server/agent_execution/active_task.py}} {{sdk src/a2a/server/tasks/push_notification_sender.py}}。[流式传输](#s-streaming-and-subscribe-to-task)与[推送通知配置](#s-push-notification-configs)逐帧展示了这两条路径。

```takeaways
- 在 `/.well-known/agent-card.json` 提供名片，并让每种绑定都经过相同的检查。
- 在执行器启动之前，依次校验凭据、`A2A-Version` 请求头和能力标志。
- 按所有者对任务存储建键，并对作用域之外的任务返回 `TaskNotFoundError`。
- 将所有事件写入同一个队列，由它同时驱动已打开的流和 Webhook POST。
```

Sources: 本节参考来源：spec §3.3.4, §3.6.2, §8.2, §13.1 (research/sources/specification.md); sdk src/a2a/server/routes/agent_card_routes.py, src/a2a/utils/constants.py, src/a2a/server/routes/jsonrpc_routes.py, src/a2a/server/routes/rest_routes.py, src/a2a/server/routes/common.py, src/a2a/server/request_handlers/grpc_handler.py, src/a2a/server/request_handlers/__init__.py, src/a2a/server/request_handlers/default_request_handler_v2.py, src/a2a/utils/version_validator.py, src/a2a/server/agent_execution/agent_executor.py, src/a2a/server/agent_execution/context.py, src/a2a/server/agent_execution/active_task.py, src/a2a/server/tasks/task_store.py, src/a2a/server/tasks/inmemory_task_store.py, src/a2a/server/owner_resolver.py, src/a2a/server/tasks/push_notification_sender.py at a2a-python 1.2.2; capture/a2a_ref.py, capture/agents.py, capture/README.md; capture/out/01-agent-cards.http, 11-errors.http
