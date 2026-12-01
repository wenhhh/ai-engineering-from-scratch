# 安全要求

> 第 13 节和第 14 节列出了服务端与客户端必须（MUST）和应当（SHOULD）执行的检查，而其中绝大多数检查都落在另一方智能体发来的数据上。

规划器从 `code-reviewer` 读取 `review.json`，从 `test-runner` 读取 `test-log.txt` 的分块，在 `localhost:41250` 注册一个 Webhook，并向 `deployer` 发送一个 Bearer 令牌。每一步都跨越了双方之间的信任边界，而 A2A 中没有任何字段会将其携带的数据标记为安全。规范的第 13 节和第 14 节规定了每一方在这些边界上必须执行的检查。

读完本节后，你可以说出每个边界适用的规则，并判断示例套件和各 SDK 是否满足该规则。[图](#fig-trust-boundaries)绘制了套件中的六个边界以及各自对应的检查。

```figure
id: fig-trust-boundaries
kind: layers
title: 套件中的信任边界及各自的威胁与检查
claim: 数据在套件系统中跨越六个边界，每个边界都需要独立的检查，因为 A2A 不会把其携带的任何内容标记为安全。
caption: 每行从左到右阅读：数据跨越的位置、可能出错的地方，以及规范要求的检查。各行按规划器遇到它们的顺序排列。紫色检查属于规划器，蓝色检查属于远程智能体。源自 capture/out/15-push.http、06-input-required.http、11-errors.http 和 17-signed-card.txt。
```

## 各项要求及达标情况 {#s-security-requirements-the-requirements-and-who-meets-them}

下表列出了 §13 和 §14 中以 MUST 或 SHOULD 约束服务端或客户端的每一条规则。“套件表现”列说明示例套件在何处满足或未满足该规则。“SDK 对比”列在有对比结论的地方给出了六个官方 SDK 的比较，并附有指向具体章节的链接。

| 规则 | 套件表现 | SDK 对比 |
|---|---|---|
| 服务端必须在每次 A2A 操作请求上检查授权 {{spec §13.1}} | 未按调用方隔离：deployer 需要一个共享令牌，其余两个智能体接受任何调用方 | 均未内置认证，所有者作用域实现各异，详见[安全方案](#s-security-schemes-and-in-task-authorization)的表格 |
| `GetExtendedAgentCard` 必须要求认证 {{spec §13.3}} | deployer 在执行任何方法前都会校验其 Bearer 令牌 | 核心处理器均未内置检查，详见[扩展名片](#s-extended-cards-and-signatures)的表格 |
| 智能体必须在 Webhook 请求中附带认证凭据 {{spec §13.2}} | 在每次 POST 中携带 `Authorization: Bearer hook_secret_91d2` | 每个支持推送的 SDK 均支持。a2a-go 和 a2a-rs 仅发送 `Bearer` 和 `Basic` 方案 {{sdk-go a2asrv/push/sender.go at v2.6.0}} {{sdk-rust a2a-server/src/push/sender.rs at a2a-server-lf-v0.5.1}}，而 a2a-dotnet 没有推送发送器 {{sdk-dotnet src/A2A/Server/A2AServer.cs at v1.0.0-preview2}} |
| 智能体应当校验 Webhook URL 以防范 SSRF {{spec §13.2}} | 接受 `http://localhost:41250/a2a-events`，因为所有进程都运行在同一台机器上 | a2a-go、a2a-rs 和 a2a-java 默认拒绝私有主机地址 {{sdk-java server-common/src/main/resources/META-INF/a2a-defaults.properties at v1.4.0.Final}}。a2a-python 提供可选开启的校验器 {{sdk src/a2a/utils/push_url_validator.py}}，调研笔记中未见 a2a-js 有检查 |
| 智能体应当为 Webhook 请求设置合理超时并应当重试 {{spec §13.2}} | 超时 10 秒，且不重试 | a2a-js 为 5 秒，a2a-go 与 a2a-rs 为 30 秒，a2a-python 与 a2a-java 使用 HTTP 客户端默认值，且均不重试 |
| 客户端必须使用其提供的凭据校验每一个 Webhook {{spec §13.2}} | 规划器的接收器仅记录请求头而不做任何校验 | 未作对比，[推送通知](#s-push-notification-configs)列出了接收方的职责 |
| 客户端应当为每个推送通知配置使用唯一且单一用途的令牌 {{spec §13.2}} | 每次运行使用一个令牌，且读取配置时会以明文返回 | 参考 SDK 在读取时同样会以明文返回存储的凭据，详见[推送通知](#s-push-notification-configs) |
| 智能体必须在处理请求前校验所有输入参数，应当检查文件内容类型并拒绝非预期的媒体类型 {{spec §13.4}} | 缺少字段会返回带 `BadRequest` 详情的 `-32602`，且 `code-reviewer` 会拒绝 `image/png` 的 `url` 部件 | 参考 SDK 的媒体类型检查默认关闭，如套件 README 所列 |
| 实现必须对来自用户的内容进行净化以防范注入攻击 {{spec §14.1.1}} | 规划器仅依据强类型的数据字段做决策 | 未作对比 |
| A2A 消息中的文件引用必须经过校验以防范服务端请求伪造（SSRF） {{spec §14.1.1}} | `code-reviewer` 不抓取任何 URL | 未作对比 |
| 日志不得包含凭据或个人数据，除非确有必要且受到保护 {{spec §13.4}} | 捕获文件中包含 `dpl_test_7c1e4b` 和 `hook_secret_91d2`，它们仅是测试值 | 未作对比 |
| 实现应当通过 HTTPS 提供 Agent Card，当名片带有签名时客户端应当验证签名 {{spec §14.3}} | 规划器通过明文 HTTP 获取名片且不做任何验证；`17-signed-card.txt` 演示了验签流程 | 未作对比，[扩展名片与签名](#s-extended-cards-and-signatures)涵盖了签名验证 |
| 智能体应当对所有操作实施速率限制并记录安全事件 {{spec §13.4}} | 无 | 未作对比 |

其中三条规则值得单列展开，因为它们所防护的数据会在每一个任务中出现。

## 文本即数据，哪怕读起来像指令 {#s-security-requirements-text-is-data-even-when-it-reads-like-an-order}

**提示注入（Prompt injection）：** 作为数据到达、却被接收端模型当作指令来遵循的文本。部件（part）中没有任何字段说明对其内容的信任程度 {{proto Part}}，而 `review.json` 正是基于他人编写的代码差异（diff）生成的。

```rule
label: 读取输入前先校验
source: spec §14.1.1
---
服务端必须在处理内容之前，依据 A2A 协议模式（schema）对内容进行校验。
```

套件中的规划器完全依据数据部件做决策。它从 `summary.json` 读取 `failed`，从 `review.json` 的每条发现中读取 `severity`，并忽略旁边的自由文本。它唯一一次使用远程文本是对审查器提问做子串匹配。而基于大模型的规划器会读取更多内容。因此请仅基于经过校验的强类型字段采取行动，并将带有副作用的操作置于人类或策略控制的审批之后，就像 deployer 所做的那样。

## URL 会操纵接收方自行发起请求 {#s-security-requirements-urls-aim-the-receiver-s-own-requests}

**服务端请求伪造（SSRF）：** 服务端向外部调用方指定的地址（例如内部服务）发起请求。`url` 部件可能诱发此类请求，Webhook URL 同样如此——智能体会为任务的后续每个事件向该 URL 发起调用。

套件的 `code-reviewer` 会拒绝媒体类型为 `image/png` 的 `url` 部件（因为其输入模式列表不包含该类型），且不会抓取任何 URL。对于 Webhook，规范要求智能体拒绝私有网段 `127.0.0.0/8`、`10.0.0.0/8`、`172.16.0.0/12` 和 `192.168.0.0/16` {{spec §13.2}}。

这些检查同时拒绝 localhost 和链路本地（link-local）地址 {{spec §13.2}}。套件之所以接受 `http://localhost:41250/a2a-events`，仅仅是因为所有进程都运行在同一台机器上。参考 SDK 的校验器会拒绝解析到回环地址、私有地址、链路本地地址、保留地址、组播地址或未指定地址的主机 {{sdk src/a2a/utils/push_url_validator.py}}，但它只在宿主显式开启时运行。[推送通知](#s-push-notification-configs)涵盖了接收方的检查项。

## 比任务存活更久的记录 {#s-security-requirements-records-that-outlive-the-task}

读取已存储的配置会以明文返回其密钥：

```listing
title: 读回配置时以明文返回其密钥
source: capture/out/15-push.http
lang: json
note: ListTaskPushNotificationConfigs 的回复，截取为一条配置。
---
    "configs": [
      {
        "id": "92c697ef-4abc-4e86-82ba-dc6bce4077af",
        "taskId": "d7d3dceb-7333-4676-90ce-36542116a45c",
        "url": "http://localhost:41250/a2a-events",
        "token": "planner-run-0006",
        "authentication": {
          "scheme": "Bearer",
          "credentials": "hook_secret_91d2"
```

此类读取操作需要任务级别的访问检查 {{spec §13.1}}，[安全方案](#s-security-schemes-and-in-task-authorization)讨论了这一作用域。捕获文件中明文保存了 `dpl_test_7c1e4b` 和 `hook_secret_91d2`，这仅因为它们是测试值才无害。`refunds.diff` 部件会一直留在审查任务的 `history` 中。任务历史与产物中的敏感信息必须按照数据保护规则加以保护 {{spec §14.1.1}}。正如 §13.4 所建议的，请为所有这些数据设置保留期限 {{spec §13.4}}。

```takeaways
- 仅依据来自已校验数据部件的强类型字段做决策。
- 拒绝解析到回环、私有或链路本地地址的 Webhook 与文件 URL。
- 在每条通知上检查 `Authorization` 值与任务 ID。
- 不要把凭据写入日志，也不要放入其他调用方能读取的记录中。
```

Sources: 本节参考来源：spec §13.1, §13.2, §13.3, §13.4, §14.1.1, §14.3 (research/sources/specification.md); proto Part (research/sources/a2a.proto); sdk src/a2a/utils/push_url_validator.py at a2a-python 1.2.2; sdk-go a2asrv/push/sender.go at v2.6.0; sdk-rust a2a-server/src/push/sender.rs at a2a-server-lf-v0.5.1; sdk-java server-common/src/main/resources/META-INF/a2a-defaults.properties at v1.4.0.Final; sdk-dotnet src/A2A/Server/A2AServer.cs at v1.0.0-preview2; capture/out/06-input-required.http, 11-errors.http, 15-push.http, 17-signed-card.txt; capture/planner.py, capture/a2a_ref.py, capture/README.md
