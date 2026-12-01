# A2A 规范化了什么

> A2A 为彼此无法窥探内部实现的智能体定义了一套数据模型、一组操作以及三种协议绑定，而将智能体内部的一切完全留给具体实现。

你的规划器需要在提交 `9f3c2e1` 上运行 `payments-api` 的单元测试。`test-runner` 智能体在 41241 端口上执行这项任务，运行在平台团队维护的容器中。你无法像调用函数那样导入它，只能向它发送请求并读取返回的结果。

规范将这类智能体描述为内部细节可隐藏的独立 AI 智能体系统 {{spec §1}}。学完本节后，你将能够说出 A2A 的三个层次、阐述核心规则，并明确 A2A 的边界止步于何处。

## 规范中的三个层次 {#s-what-a2a-standardizes-three-layers-in-the-specification}

规范包含三个相互独立的层次 {{spec §1.3}}。

**数据模型：** 定义记录的结构。第 1 层将其定义为 Protocol Buffer 消息 {{spec §1.3}}，且 proto 文件具有规范性效力 {{spec §1.4}}。

**操作：** 定义客户端可以请求哪些能力。第 2 层描述了 `A2AService` 的十一个 RPC {{proto A2AService}}，独立于承载它们的传输协议 {{spec §1.3}}。

**绑定：** 定义字节如何在网络上传输。第 3 层将这些操作映射到 JSON-RPC、gRPC 和 HTTP+JSON {{spec §1.3}}。

客户端首先读取 `AgentCard`，通常通过普通的 `GET` 请求访问 `/.well-known/agent-card.json` {{spec §8.2}}，该请求不属于十一个标准操作之一。`test-runner` 的名片列出了 `/a2a/jsonrpc` 和 `/a2a/rest`，[图](#fig-spec-layers) 展示了它们背后的各层堆栈。

在虚线以下，`test-runner` 构建了协议未作规定的部分：HTTP 路由器、请求处理器、任务存储和事件广播器。第 1.3 节的图表中列出了一个 Get Agent Card 操作，但第 3.1 节从未对其定义（[冲突 D25](#s-ref-sources)），且第 1.4 节写错了 proto 文件路径（[冲突 D15](#s-ref-sources)）。

```figure
id: fig-spec-layers
kind: layers
title: test-runner 的 A2A 协议栈
claim: A2A 定义了名片、协议绑定、操作和对象模型，而虚线以下 test-runner 的服务端组件与智能体逻辑归其所有者管理。
caption: 从规划器向下阅读。虚线以上是规范第 1.3 节的三层结构，附带从捕获的智能体名片中提取的 test-runner 真实路径。虚线以下为实验套件自身的组件，虚线框标出了生产级智能体额外需要添加的部分。
```

## 核心规则 {#s-what-a2a-standardizes-the-core-rules}

**智能体是不透明的黑盒：** 智能体协同工作时无需共享其内部推理、计划或工具代码 {{spec §1.2}}，因此客户端只能看到返回的结果。

**由服务端决定回复形态：** 一条消息会收到一个新的 `Task` 或一条直接回复的 `Message` {{spec §3.1.1}}。直接回复适用于简单交互，[SendMessage](#s-send-message) 会展示这两种情况。

**服务端拥有任务：** 客户端不能为新任务指定 `taskId` {{spec §3.4.2}}，客户端只负责生成 `messageId` {{proto Message}}。

**任务处于九种状态之一：** `status.state` 保存一个 `TaskState` 枚举值 {{proto TaskState}}，其中四个为终态，两个为中断态。[Task、TaskStatus 与 TaskState](#s-task-and-task-state) 列出了全部九种状态。

**终态任务不会再变化：** 没有任何消息能再次改变它的状态，正如 [CancelTask 与终态](#s-cancel-task-and-terminal-states) 所示。

```rule
label: 任务的终点
source: spec §3.1.1
---
处于终态的任务不再接收任何消息。终态包括 `TASK_STATE_COMPLETED`、`TASK_STATE_FAILED`、`TASK_STATE_CANCELED` 和 `TASK_STATE_REJECTED`。
```

**产物承载执行结果：** 消息不应携带任务的输出结果 {{spec §3.7}}，因此规划器从 `summary.json` 中读取测试计数。

**事件按顺序到达：** 每个实现都必须按事件生成的顺序投递事件 {{spec §3.5.2}}。重新连接的客户端通过 `GetTask` 确认状态 {{spec §3.7}}。

**凭据通过 HTTP 请求头传输：** 客户端在每次 A2A 请求中都将凭据放入传输层的请求头或元数据中 {{spec §7.3}}。因此，规划器在向 `deployer` 发送的每次请求中都附带 `Authorization: Bearer`。

## 与 MCP 的边界 {#s-what-a2a-standardizes-the-boundary-with-mcp}

MCP 将智能体连接到工具和资源，而 A2A 将智能体彼此连接起来 {{docs a2a-and-mcp}}。1.0 发布公告用一句话概括了这一点：MCP 工作在智能体内部，A2A 工作在智能体之间 {{docs announcing-1.0}}。没有任何名片会列出工具：`test-runner` 名片上的 `run-tests` 技能只描述工作内容，到此为止。[MCP 基础](phases/13-tools-and-protocols/06-mcp-fundamentals) 介绍了另一套协议。

## A2A 留给宿主方的职责 {#s-what-a2a-standardizes-what-a2a-leaves-to-the-host}

A2A 不定义注册中心：规范没有为集中管理的注册中心制定标准 API {{docs agent-discovery}}。它不签发凭据，因为身份认证由传输层而非 A2A 本身处理 {{spec §7}}。它不规定保留期限，因此任务 ID 可能无效、已过期，或已完成并被删除 {{spec §3.3.2}}。它不保证精确一次（exactly-once）效果，因为发送消息操作允许但不强制要求幂等性 {{spec §3.3.1}}。此外，Webhook 至少会尝试投递一次 {{spec §4.3.3}}。[图](#fig-guarantees) 将每项协议保证与宿主方的职责一一对应。

```figure
id: fig-guarantees
kind: comparison
title: A2A 保证什么与宿主方构建什么
claim: A2A 固定了智能体之间的消息、状态与事件，而信任、发现、数据保留和精确一次效果则由宿主方负责。
caption: 按行横向阅读，每行对应一个环节。左侧方框是规范提供的保证，旁边的灰色方框是需要你自行构建的部分。无捕获文件：各行内容出自 spec §1、§3.3.1、§3.4.1、§3.7、§4.3.3、§7、§8.2 与 §13.1。
```

规范还在十个会影响你编写代码的地方存在自相矛盾，下文列出这些冲突，并在[来源参考](#s-ref-sources)中给出裁定。

| 冲突 | 存在分歧的内容 |
|---|---|
| [D1](#s-ref-sources) | `SubscribeToTask` 的 HTTP 动词 |
| [D2](#s-ref-sources) | 普通的 `SendMessage` 是否等待 |
| [D3](#s-ref-sources) | 流是否在中断态关闭 |
| [D4](#s-ref-sources) 与 [D5](#s-ref-sources) | 推送配置对象的名称 |
| [D6](#s-ref-sources) | 名片安全字段的名称 |
| [D11](#s-ref-sources) | 已弃用的 OAuth 流程 |
| [D12](#s-ref-sources) | `ListTasks` 的分页字段名称 |
| [D13](#s-ref-sources) | HTTP+JSON 的错误响应体 |
| [D36](#s-ref-sources) | 访问其他客户端任务时的错误 |

```takeaways
- 针对操作与对象模型编写客户端，并将每种协议绑定封装在独立模块中。
- 将远程智能体端点背后的一切视为私有实现。
- 为每条消息生成新的 `messageId`，从产物中读取结果，并在 HTTP 请求头中发送凭据。
```

Sources: 本节参考来源：spec §1, §1.2, §1.3, §1.4, §3.1.1, §3.3.1, §3.3.2, §3.4.1, §3.4.2, §3.5.2, §3.7, §4.3.3, §7, §7.3, §8.2, §13.1 (research/sources/specification.md); proto A2AService, Message, TaskState (research/sources/a2a.proto); docs a2a-and-mcp, announcing-1.0, agent-discovery (research/sources/docs.md); capture/a2a_ref.py, capture/planner.py; capture/out/01-agent-cards.http, 03-blocking-task.http, 10-cancel.http, 19-planner.http
