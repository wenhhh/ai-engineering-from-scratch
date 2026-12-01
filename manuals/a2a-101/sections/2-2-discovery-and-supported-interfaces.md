# 发现与 supportedInterfaces

> 规范只对名片的 well-known 路径作了标准化，客户端会先挑选第一个自己支持的 `supportedInterfaces` 条目，然后再检查能力标志位。

规划器启动时在配置中拿到了三个端口：`41241`、`41242` 和 `41243`。在委派任何工作之前，它先获取三张名片，从每张名片中挑选一个接口，并记录哪些智能体支持流式传输、哪一个需要令牌。

学完本节后，你将能够定位智能体的名片、选择要调用的接口，并避开其名片明确不支持的调用。

## 获取名片的三条路径 {#s-discovery-and-supported-interfaces-three-routes-to-a-card}

规范列出了三种获取名片的方式，但仅对其中一种规定了具体细节 {{spec §8.2}}：

- **Well-known URI。** 客户端从已知主机请求 `https://{server_domain}/.well-known/agent-card.json` {{spec §8.2}}。项目文档建议公开智能体采用此路径 {{docs agent-discovery}}。
- **注册中心或目录。** 客户端查询受管智能体目录 {{spec §8.2}}，但当前规范并未为这类注册中心制定标准 API {{docs agent-discovery}}。
- **直接配置。** 客户端直接从已有的 Agent Card URL 或名片内容出发 {{spec §8.2}}，这些信息保存在代码、配置文件或环境变量中 {{docs agent-discovery}}。

规划器的端口来自[套件运行脚本](manuals/a2a-101/capture/run.py)中的直接配置，而每张名片则通过 well-known 路径获取。

```listing
title: 发现就是对 well-known 路径发起一次 GET
source: capture/out/01-agent-cards.http
lang: http
note: 响应体在第一个字段之后截断。[图](#fig-agent-card-fields) 绘制了完整名片。
---
### 1 · discover test-runner
GET /.well-known/agent-card.json HTTP/1.1
Host: localhost:41241
Accept: application/json

HTTP/1.1 200 OK
Content-Type: application/json

{
  "name": "test-runner",
…
}
```

请严格按照规范所写的路径请求。项目指南中的一张架构图仍画着不带 `.json` 的 `/.well-known/agent-card`，以及用 `POST /sendMessage` 替代了 1.0 中的 `POST /message:send` {{docs what-is-a2a}} {{spec §5.3}}（[冲突 D32](#s-ref-sources)）。[PR #2261](https://github.com/a2aproject/A2A/pull/2261) 在 v1.0.1 之后的 main 分支修复了这张图，但尚未发布。

[图](#fig-finding-an-agent) 追踪了规划器从读取配置到向 `code-reviewer` 发起受检调用的全过程。

```figure
id: fig-finding-an-agent
kind: flow
title: 从主机地址到受检调用
claim: 三条路径通往同一张名片，客户端选取第一个自己支持的接口，并在每次可选操作前检查能力标志。
caption: 从上到下阅读。规划器通过配置和 well-known 路径找到 code-reviewer 名片，选取接口 0，并读取两个能力标志。图中失败的调用来自错误捕获文件中的第 6 次交互。
```

## 从 supportedInterfaces 中选择 {#s-discovery-and-supported-interfaces-choosing-from-supportedinterfaces}

规范为 `supportedInterfaces` 规定了四条客户端规则，全部都是 MUST 级别要求 {{spec §8.3.2}}。第一条决定了通信端点：

```rule
label: 接口选择的第一条规则
source: spec §8.3.2
---
当名片包含 `supportedInterfaces` 时读取该列表，并选择你支持的第一个传输接口。
```

所谓支持，是指客户端实现了对应的绑定与版本。一个 JSON-RPC 1.0 客户端会跳过 `GRPC` 条目以及版本为 `0.3` 的 `JSONRPC` 条目，因为同一张名片可以在多个版本上列出同一种绑定 {{spec §3.6.2}}。

其余三条规则要求客户端优先选用靠前的条目，并使用所选条目的 URL。客户端还必须在每条请求消息的 `tenant` 字段中填入该 `AgentInterface` 条目的精确取值 {{spec §8.3.2}}。套件中的名片均未设置租户。

## 调用前检查能力 {#s-discovery-and-supported-interfaces-checking-capabilities-before-a-call}

```rule
label: 发起可选调用前先读名片
source: spec §3.3.4
---
客户端在调用需要可选能力的操作之前，应当先读取 Agent Card 以确认该能力受到支持。
```

在服务端这一侧，该规则是 MUST 级别要求：名片未声明的能力一旦被调用，必须以固定错误拒绝 {{spec §3.3.4}}。下表列出了每种错误及其 JSON-RPC 错误码 {{spec §5.4}}。

| `capabilities` 中的标志 | 它允许的操作 | 标志缺失或为 `false` 时的错误 |
|---|---|---|
| `streaming` | `SendStreamingMessage`, `SubscribeToTask` | `UnsupportedOperationError`, `-32004` |
| `pushNotifications` | `CreateTaskPushNotificationConfig`, `GetTaskPushNotificationConfig`, `ListTaskPushNotificationConfigs`, `DeleteTaskPushNotificationConfig` | `PushNotificationNotSupportedError`, `-32003` |
| `extendedAgentCard` | `GetExtendedAgentCard` | `UnsupportedOperationError`, `-32004` |

第 3 节声称每个 A2A 实现都必须支持其全部操作 {{spec §3}}。然而智能体可以通过省略对应标志位来拒绝流式、推送或扩展名片。实际以标志位为准（[冲突 D26](#s-ref-sources)）。

`code-reviewer` 的名片没有 `pushNotifications` 标志，但套件的错误场景依然向它注册了 Webhook：

```listing
title: 向未声明推送支持的智能体发送推送配置
source: capture/out/11-errors.http
lang: http
note: 第 6 次交互，裁剪至只保留方法、任务 ID 和错误。JSON-RPC 错误随 HTTP 200 返回，详见 [错误](#s-errors)。
---
### 6 · CreateTaskPushNotificationConfig: not supported
POST /a2a/jsonrpc HTTP/1.1
Host: localhost:41242
…
  "method": "CreateTaskPushNotificationConfig",
  "params": {
    "taskId": "00000000-0000-4000-8000-000000000000",
…
HTTP/1.1 200 OK
…
    "code": -32003,
    "message": "Push notifications are not supported",
…
        "reason": "PUSH_NOTIFICATION_NOT_SUPPORTED",
```

这个任务 ID 根本不存在，但错误直接指出了缺失的能力，说明这次调用白白浪费了一次名片早已给出答案的网络往返。

技能、模式和安全字段说明智能体是否胜任该工作以及需要什么条件。规划器将 `run-tests` 映射到 `test-runner`，并在每次调用 `deployer` 时附带 Bearer 令牌（参见[规划器代码](manuals/a2a-101/capture/planner.py)）。[Part](#s-part) 与[安全方案](#s-security-schemes-and-in-task-authorization) 会解读这些字段。

## 缓存名片 {#s-discovery-and-supported-interfaces-caching-the-card}

名片很少变化，因此规范要求双方使用常规的 HTTP 缓存机制 {{spec §8.6}}。服务端应当发送带有 `max-age` 指令的 `Cache-Control` 响应头 {{spec §8.6.1}}，并发送由名片 `version` 或内容哈希计算出的 `ETag`。客户端应当遵守这些响应头，并在名片过期时使用 `If-None-Match` 或 `If-Modified-Since` 重新校验 {{spec §8.6.2}}。

套件未发送 `Cache-Control` 或 `ETag` 响应头，正如[套件 README](manuals/a2a-101/capture/README.md) 所列出的那样。在已认证会话中，扩展名片会替换缓存的公开名片，正如[扩展名片与签名](#s-extended-cards-and-signatures) 所说明的那样。

```takeaways
- 在引入注册中心之前先在配置中维护智能体主机地址，并从 `/.well-known/agent-card.json` 拉取每张名片。
- 选用 `supportedInterfaces` 中第一个你支持其绑定和版本的条目，并在每次请求中原样回传其 `tenant`。
- 跳过能力标志缺失或为 `false` 的任何操作，因为服务端必须拒绝它们。
- 使用标准 HTTP 缓存名片，并在过期时通过 `ETag` 重新验证。
```

Sources: 本节参考来源：spec §3, §3.3.4, §3.6.2, §5.3, §5.4, §8.2, §8.3.2, §8.6, §8.6.1, §8.6.2 (research/sources/specification.md); docs/topics/agent-discovery.md, docs/topics/what-is-a2a.md at v1.0.1; capture/README.md, capture/run.py, capture/planner.py; capture/out/01-agent-cards.http, 11-errors.http
