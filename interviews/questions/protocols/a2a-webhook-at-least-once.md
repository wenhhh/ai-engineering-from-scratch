---
id: a2a-webhook-at-least-once
title: 可能触发两次也可能一次都不触发的 Webhook
card: protocols
kind: tradeoff
level: 3
roles: [agentic-ai-engineer, forward-deployed-ai-engineer]
rounds: [system-design, design-review]
tags: [a2a, push-notifications, webhook, idempotency, ssrf]
minutes: 10
lessons: []
manuals: [a2a-101#s-push-notification-configs, a2a-101#s-security-requirements]
practice: []
cheatsheet: [a2a-and-agent-messaging]
related: [protocols/a2a-stream-drop-resubscribe, protocols/retry-is-not-idempotency]
updated: 2026-11-03
---

一次测试运行的耗时超过了你的规划器所能维持的任何连接，因此你决定改用 Webhook。请将 Webhook 与轮询以及流式传输在该场景下进行对比。然后，考虑到智能体只保证每次投递至少尝试一次，且任何能调用配置接口的人都能读回已存储的 Webhook 凭据，请列出接收端的全部职责。

## Short answer

在 `SendMessage` 中配合 `returnImmediately: true` 内联注册推送配置，确保配置生效前不会遗漏任何事件，随后即可关闭连接。由于投递语义为至少一次（at-least-once），同一通知可能到达两次，也可能在故障后彻底丢失：接收端需返回 2xx、校验任务 ID、以幂等方式处理，并在采取行动前通过 `GetTask` 读取任务。将接收端要校验的密钥放入 `authentication`（因为 `token` 没有标准传输头），并严格限制谁能调用四项推送配置操作（因为读取操作会以明文返回凭据）。

## Full answer

### 三种等待方式

| 机制 | 是否保持连接 | 何时获知变更 | 客户端重启时的代价 |
|---|---|---|---|
| 使用 `GetTask` 轮询 | 否 | 下一次轮询时 | 无代价，任务状态已存储 |
| `SendStreamingMessage` 或 `SubscribeToTask` | 是 | 立即 | 丢失期间帧；重新订阅以获取快照 |
| Webhook | 否 | 投递成功时立即获知 | 丢失期间投递；回查任务状态 |

Webhook 适合生命周期长于调用方连接的工作。它将维持连接的负担转移给了接收端，同时也引入了第二道信任边界。

### 收到的数据结构

每条通知都是一次 HTTP POST 请求，请求体是一个 HTTP+JSON 格式的 `StreamResponse`，不带 JSON-RPC 外壳。在录制的运行记录中，第一条请求体是状态为 `TASK_STATE_WORKING` 的 `statusUpdate`，携带 `Content-Type: application/a2a+json`、`Authorization: Bearer <secret>` 和 `X-A2A-Notification-Token`。各 SDK 在内容类型、令牌请求头以及 5 秒或 30 秒超时设置上存在差异，且没有任何一个 SDK 会执行重试。因此接收端应同时兼容两种内容类型、读取任一种令牌头，并处理所有 `StreamResponse` 成员，因为参考 SDK 也会推送首个 `Task`。

### 接收端的职责

1. 返回 2xx 状态码以确认收到通知。
2. 校验任务 ID 是否与你期望处理的任务匹配。
3. 幂等处理。按任务 ID 和时间戳去重时，状态更新可以安全地应用两次。但带有 `append: true` 的 `artifactUpdate` 不能重复应用，且协议没有投递 ID。
4. 将每条通知仅视为触发信号，在采取行动前务必通过 `GetTask` 读取最新任务。
5. 根据你写入 `authentication` 的凭据来校验 `Authorization` 请求头的值。

### 智能体的职责及其常见疏漏

智能体必须把配置好的凭据放进请求头，并应校验目标 URL 以防范服务端请求伪造（SSRF），拒绝诸如 `10.0.0.0/8`、`192.168.0.0/16` 等私网网段、环回地址和链路本地地址。参考 SDK 的校验器只有在宿主主动开启时才会运行。配置必须保留到任务完成或客户端将其删除为止，且删除操作必须是幂等的。

### 权衡取舍

内联注册只多占一个字段，却消除了首个事件与配置创建之间的空窗期。将密钥放进 `authentication` 需要为每次运行生成独立凭据，换来的是接收端具备可靠的校验依据。明文读回凭据是四项配置操作带来的代价，因此必须将它们的访问权限严格限定在任务所有者范围内。

## Follow-ups

- **Level 3:** 一条带有 `append: true` 的 `artifactUpdate` 到达了两次，为什么不能应用两次？ Expected: 它会导致产物分部重复，且协议没有用于去重的投递 ID，因此应当改为直接读取任务。
- **Level 3:** 接收端宕机了一分钟，它会错过什么？ Expected: 可能错过期间的所有通知，因为没有任何 SDK 会重试；接收端恢复后应当直接回查任务。
- **Level 4:** 为什么智能体必须拒绝指向私网网段的 Webhook URL？ Expected: 智能体会针对任务的每个后续事件主动请求该 URL，外部调用方借此就能诱导智能体向内部服务发起请求。
- **Level 4:** 谁可以调用 `ListTaskPushNotificationConfigs`，为什么？ Expected: 只有任务所有者可以调用，因为响应会原封不动地返回 `credentials` 和 `token`。

## Wrong answers

- "任务启动后再用创建接口注册 Webhook。" 配置生效前发出的事件会直接丢失，内联注册才不会留下空窗期。
- "通过令牌请求头来鉴权。" 规范没有为 `token` 指定标准传输方式，各 SDK 用了两种不同的头名称；应把密钥放进 `authentication` 并校验 `Authorization`。
- "通知一到就直接就地应用状态。" 重复投递和丢失投递都会发生，服务端存储的任务才是唯一权威事实来源。

## Taught in

[推送通知配置章节](../../../manuals/a2a-101/sections/4-6-push-notification-configs.md)记录了八次投递及 SDK 差异表，而[安全要求章节](../../../manuals/a2a-101/sections/6-3-security-requirements.md)列出了 Webhook 的安全规则。
