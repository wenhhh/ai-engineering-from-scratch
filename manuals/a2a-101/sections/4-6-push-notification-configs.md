# 推送通知配置

> TaskPushNotificationConfig 告诉智能体：在你的请求返回之后，将原本随流发送的那些 StreamResponse 对象带着你选定的凭据 POST 到哪里。

一次测试运行的持续时间可能会超过规划器愿意保持连接的时长。于是规划器在发送 `SendMessage` 时设置了 `returnImmediately: true` 并附带一个 Webhook，收到处于 `TASK_STATE_SUBMITTED` 的任务后便关闭连接。此后，`test-runner` 向 `http://localhost:41250/a2a-events` 推送了八条通知。

学完本节后，你将能够注册 Webhook、验证送达的通知，并构建一个即使收到重复通知也能保持正确的接收端。

## 配置对象 {#s-push-notification-configs-the-configuration-object}

**TaskPushNotificationConfig：** 用于告诉智能体将某个任务的更新 POST 到哪里以及如何对其认证的对象 {{proto TaskPushNotificationConfig}}。只有 `url` 是 REQUIRED 字段。可选的 `token` 专属于该任务或会话 {{proto TaskPushNotificationConfig}}，可选的 `authentication` 保存诸如 `Bearer` 的 `scheme` 及其 `credentials` {{proto AuthenticationInfo}}。服务端负责分配配置的 `id`。规范正文将此对象称为 `PushNotificationConfig`，但 proto 中并无此类型，因此请使用 proto 名称 {{spec §4.3.1}}（[冲突 D4](#s-ref-sources)）。

```listing
title: 在 SendMessage 内部注册 Webhook
source: capture/out/15-push.http
lang: http
note: 请求头和消息内容块已截去。配置中没有包含任务 ID，因为任务此时尚未创建。
---
POST /a2a/jsonrpc HTTP/1.1
…
  "method": "SendMessage",
  "params": {
    "message": {
      "messageId": "85750621-02fb-4d4f-b57f-bc5af71a1bfc",
…
    "configuration": {
      "returnImmediately": true,
      "taskPushNotificationConfig": {
        "url": "http://localhost:41250/a2a-events",
        "token": "planner-run-0006",
        "authentication": {
          "scheme": "Bearer",
          "credentials": "hook_secret_91d2"
        }
```

像这样内联传入时，配置放在 `configuration.taskPushNotificationConfig` 中 {{proto SendMessageConfiguration}}。这不会留下时间窗口空隙，因为套件和参考 SDK 都会在首个事件发出前保存该配置 {{sdk src/a2a/server/request_handlers/default_request_handler_v2.py}}。对于已经存在的任务，`CreateTaskPushNotificationConfig` 直接接收带有所属 `taskId` 的配置对象本身 {{proto A2AService}}。规范正文和附录 A 则写成了 `CreateTaskPushNotificationConfigRequest`，而 proto 同样未定义该类型 {{spec §10.4.7}}（[冲突 D5](#s-ref-sources)）。

智能体应当（SHOULD）校验 `url` {{spec §13.2}}，正如[安全要求](#s-security-requirements)所解释的那样。

## 到达 Webhook 的内容 {#s-push-notification-configs-what-arrives-at-the-webhook}

每条通知都是一次 HTTP POST，请求体为一个 `StreamResponse` {{spec §4.3.3}}。无论智能体使用哪种绑定，JSON 载荷始终采用 HTTP+JSON 格式 {{spec §3.5.1}}。因此，`test-runner` 直接发送不带 JSON-RPC 信封的纯 `statusUpdate`，正如[图](#fig-push-webhook) 所示。

```figure
id: fig-push-webhook
kind: sequence
title: 通过 Webhook 汇报的一次测试运行
claim: 注册 Webhook 后，test-runner 在 SendMessage 调用已经返回之后，向规划器的接收端连续 POST 了八个 StreamResponse 请求体。
caption: 按套件运行步骤的顺序从上到下阅读。捕获文件把八次投递打印在最后，但它们实际上发生在配置管理调用之前。出自 capture/out/15-push.http，ID 缩短为 8 个字符。
```

```listing
title: 接收端看到的第一条通知
source: capture/out/15-push.http
lang: http
note: 状态消息已截去。套件的接收端只记录了这三个请求头。
---
POST /a2a-events HTTP/1.1
Content-Type: application/a2a+json
Authorization: Bearer hook_secret_91d2
X-A2A-Notification-Token: planner-run-0006

{
  "statusUpdate": {
    "taskId": "d7d3dceb-7333-4676-90ce-36542116a45c",
    "contextId": "e051d022-3c39-4f5c-bd9c-7a902ae474cd",
    "status": {
      "state": "TASK_STATE_WORKING",
…
      "timestamp": "2026-10-06T09:00:05.000Z"
```

智能体必须将 `PushNotificationConfig.authentication` 中的凭据放进请求头 {{spec §4.3.3}}。规范没有为 `token` 指定传输方式，而套件沿用了参考 SDK 的请求头 `X-A2A-Notification-Token` {{sdk src/a2a/server/tasks/base_push_notification_sender.py}}。

规范的请求格式使用 `application/a2a+json` {{spec §4.3.3}}，而参考 SDK 发送的是 `application/json` {{sdk src/a2a/server/tasks/base_push_notification_sender.py}}，正如套件 README 所列出的那样。各 SDK 在令牌请求头和超时时间上也存在差异，且均不进行重试：

| SDK | Content-Type | 令牌请求头 | 超时时间 | 重试 |
|---|---|---|---|---|
| a2a-python 1.2.2 {{sdk src/a2a/server/tasks/base_push_notification_sender.py}} | `application/json` | `X-A2A-Notification-Token` | 由服务端传入的 `httpx` 客户端决定 | 无 |
| a2a-go {{sdk-go a2asrv/push/sender.go at v2.6.0}} | `application/json` | `A2A-Notification-Token` | 30 秒 | 无 |
| a2a-java {{sdk-java server-common/src/main/java/org/a2aproject/sdk/server/tasks/BasePushNotificationSender.java at v1.4.0.Final}} | `application/json` | `X-A2A-Notification-Token` | 未设置 | 无 |
| a2a-js {{sdk-js src/server/push_notification/default_push_notification_sender.ts at v1.3.0}} | `application/a2a+json` | `X-A2A-Notification-Token`，仅当 `authentication` 为空时发送 | 5 秒 | 无 |
| a2a-dotnet {{sdk-dotnet src/A2A/Server/A2AServer.cs at v1.0.0-preview2}} | 无发送器：所有配置操作均返回 `-32003` | | | |
| a2a-rs {{sdk-rust a2a-server/src/push/sender.rs at a2a-server-lf-v0.5.1}} | `application/json` | `A2A-Notification-Token` | 30 秒 | 无 |

表中的每个发送端都按事件逐条 POST 一个 `StreamResponse`。因此接收端应当同时接受两种内容类型、读取两种令牌请求头，并将真正依赖的密钥放在 `authentication` 中。规范没有规定必须推送哪些事件，而参考 SDK 连初始的 `Task` 也会推送 {{sdk src/a2a/server/tasks/push_notification_sender.py}}，因此请处理 `StreamResponse` 的所有成员。

## 至少尝试投递一次 {#s-push-notification-configs-delivery-is-attempted-at-least-once}

```rule
label: 投递保证
source: spec §4.3.3
---
智能体必须尝试向每个已配置的 Webhook 至少投递一次。
```

“至少一次”意味着同一条通知可能送达两次，因此接收端也有相应职责：必须返回 HTTP 2xx 状态码以确认收讫；应当以幂等方式处理通知，因为重复通知随时可能到来；并且必须核对任务 ID 是否属于自己预期接收的任务 {{spec §4.3.3}}。

状态更新以 `taskId` 和 `timestamp` 为键是安全可重入的；但带有 `append: true` 的 `artifactUpdate` 却不是，而且规范没有定义投递 ID。因此应当把每条通知仅当作一个触发信号，收到后再用 `GetTask` 读取任务，正如项目指南所建议的那样 {{docs streaming-and-async}}。

重试是可选的：智能体可以采用指数退避重试失败的投递 {{spec §4.3.3}}。但上表中的所有 SDK 都不支持重试，因此如果接收端曾出现过宕机，恢复后务必通过 `GetTask` 主动读取任务。

## 管理配置 {#s-push-notification-configs-managing-configurations}

有四个操作用于管理任务保存的推送配置：创建、获取、列表和删除 {{proto A2AService}}。捕获文件在运行结束后依次列举、读取并删除了自己的配置，正如[图](#fig-push-webhook) 所示。配置必须保留到任务完成或被客户端删除为止 {{spec §3.1.7}}，且删除操作必须是幂等的 {{spec §3.1.10}}。

在套件和参考 SDK 中，获取和列表操作会原封不动地返回存储的 `credentials` {{sdk src/a2a/server/request_handlers/default_request_handler_v2.py}}，因此任何有权调用这两个接口的人都能读到 Webhook 密钥。这四个操作都需要名片上开启 `pushNotifications`，否则会返回 `PushNotificationNotSupportedError` {{spec §3.3.4}}。

```takeaways
- 在 `SendMessage` 中内联注册 Webhook，以免配置生效前漏掉早期事件。
- 把接收端校验所需的密钥放在 `authentication` 中，因为 `token` 并没有标准的传输请求头。
- 收到通知后先用 `GetTask` 读取任务再采取行动，因为通知可能会重复到达。
- 严格限制这四个配置操作的调用权限，因为读取接口会原样返回 Webhook 凭据。
```

Sources: 本节参考来源：spec §3.1.7, §3.1.10, §3.3.4, §3.5.1, §4.3.1, §4.3.3, §10.4.7, §13.2, Appendix A (research/sources/specification.md); proto TaskPushNotificationConfig, AuthenticationInfo, SendMessageConfiguration, A2AService (research/sources/a2a.proto); docs streaming-and-async (research/sources/docs.md); sdk src/a2a/server/tasks/base_push_notification_sender.py, src/a2a/server/tasks/push_notification_sender.py, src/a2a/server/request_handlers/default_request_handler_v2.py (a2a-python 1.2.2); sdk-go a2asrv/push/sender.go (a2a-go v2.6.0); sdk-java server-common/src/main/java/org/a2aproject/sdk/server/tasks/BasePushNotificationSender.java (a2a-java v1.4.0.Final); sdk-js src/server/push_notification/default_push_notification_sender.ts (a2a-js v1.3.0); sdk-dotnet src/A2A/Server/A2AServer.cs (a2a-dotnet v1.0.0-preview2); sdk-rust a2a-server/src/push/sender.rs (a2a-rs a2a-server-lf-v0.5.1); capture/out/15-push.http; capture/run.py, capture/a2a_ref.py, capture/README.md
