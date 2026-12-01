# 来源与冲突登记

> 本手册基于一个固定发布版、一个参考 SDK、另外五个 SDK、一个测试套件和一套捕获套件，并列出了这些来源之间发生分歧的每一处位置。

[如何阅读本手册](#s-front)对各个来源做了优先级排序并介绍了示例套件。本页固定它们的版本、列出它们之间的冲突，并记录该项目在标签发布之后的变更。

## 版本固定信息 {#s-ref-sources-the-pin}

| 项目 | 值 |
|---|---|
| 发行版 | A2A 1.0.1，[github.com/a2aproject/A2A](https://github.com/a2aproject/A2A) 标签 `v1.0.1`，提交 `3303592588e388e62e0f69f701af531d2f4e3991`，打标于 2026-05-28 |
| 协议版本 | 所有请求和名片中均为 `1.0`。事实核验于 2026-10-06。 |
| Main 分支 | 2026-10-05 的提交 `679ab3a`，用于查看标签之后的变更，且仅在标签缺失对应规则时引用 |
| 参考 SDK | `a2a-sdk` 1.2.2，[github.com/a2aproject/a2a-python](https://github.com/a2aproject/a2a-python) 标签 `v1.2.2`，提交 `2f9e44af243df5c7c7a3da361c8d095324bcd5e3`，Apache License 2.0 |
| 捕获套件 | [套件目录](manuals/a2a-101/capture)，仅依赖标准库，说明见[套件 README](manuals/a2a-101/capture/README.md) |

变更日志将发布日期记为 2026-05-26，而规范横幅仍写着 1.0.0 是最新版本（[冲突 D16](#s-ref-sources-the-conflict-register)）。本手册以 `sdk` 加上 `src/a2a/` 下的路径引用参考 SDK，从不直接引用其原文。

## 随附源文件 {#s-ref-sources-vendored-files}

[随附源文件](manuals/a2a-101/research/sources)依据 [LICENSE](manuals/a2a-101/research/sources/LICENSE) 中的 Apache License 2.0 协议从该标签复制而来。审计脚本会检查每个来源标记是否使用了手册声明的来源键。

| 文件 | 上游来源 | 来源键 |
|---|---|---|
| a2a.proto | `specification/a2a.proto`，共 811 行，具有规范效力 | `proto` 与消息或枚举名称 |
| specification.md | `docs/specification.md`，共 3610 行 | `spec` 与小节号 |
| specification-main.md | main 分支 `679ab3a` 上的 `docs/specification.md`，共 3618 行，尚未发布 | `spec-main` 与小节号，仅用于标签之后新增的规则 |
| docs.md | 十四个项目文档页面，共 3019 行，不具规范效力。本版补充了 `multi-tenancy`、`custom-protocol-bindings` 和 `extension-and-binding-governance`。 | `docs` 与页面名称 |

规范第 1.4 节给出的 proto 路径是 `spec/a2a.proto`，这是错误的（[冲突 D15](#s-ref-sources-the-conflict-register)）。两份调研简报按行索引了这些文件：[规范简报](manuals/a2a-101/research/brief-spec.md)包含 40 条发现和下方的登记表，[文档简报](manuals/a2a-101/research/brief-docs.md)标出了过时的文档页面。

## SDK 与测试套件 {#s-ref-sources-the-sdks-and-the-test-kit}

正文章节对比了六个官方 SDK 和官方测试套件，每个项目均在单一固定标签下审阅。本手册将参考 SDK 简记为 `sdk`，其余五个记为 `sdk-go`、`sdk-java`、`sdk-js`、`sdk-dotnet` 和 `sdk-rust`，并附上文件路径与标签。文中仅转述其实现，从不直接摘录代码原文。

| 仓库 | 来源键 | 标签 | 提交 | 日期 |
|---|---|---|---|---|
| [a2a-python](https://github.com/a2aproject/a2a-python) | `sdk` | `v1.2.2` | `2f9e44a` | 2026-10-05 |
| [a2a-go](https://github.com/a2aproject/a2a-go) | `sdk-go` | `v2.6.0` | `ebf17c5` | 2026-09-25 |
| [a2a-java](https://github.com/a2aproject/a2a-java) | `sdk-java` | `v1.4.0.Final` | `6408194` | 2026-09-28 |
| [a2a-js](https://github.com/a2aproject/a2a-js) | `sdk-js` | `v1.3.0` | `29417a5` | 2026-09-29 |
| [a2a-dotnet](https://github.com/a2aproject/a2a-dotnet) | `sdk-dotnet` | `v1.0.0-preview2` | `87fd448` | 2026-04-09 |
| [a2a-rs](https://github.com/a2aproject/a2a-rs) | `sdk-rust` | `a2a-server-lf-v0.5.1` | `32c31f6` | 2026-09-30 |
| [a2a-tck](https://github.com/a2aproject/a2a-tck) | `a2a-tck` 与文件路径 | `1.0.0.alpha2` | `29063fe` | 2026-05-27 |

## 冲突登记表 {#s-ref-sources-the-conflict-register}

本表浓缩了[规范简报](manuals/a2a-101/research/brief-spec.md)第 12.2 节的内容，其中 D36 至 D40 是在编写本手册过程中发现的。最后一列说明了 A2A 仓库在标签之后对每一项的处理进展（核验于 2026-10-06）。“已修复于 main”指已合并但尚未发布；“部分修复”指 main 上仍有残留差异。

| 编号 | 原始来源表述 | 本手册遵循 | 讨论章节 | 上游状态 |
|---|---|---|---|---|
| D1 | **订阅 HTTP 动词。** proto 为 `GET`。§5.3 和 §11.3.2 为 `POST`。 | 以 proto 为准，同时兼容两者。 | [前言](#s-front)、[4.5](#s-streaming-and-subscribe-to-task)、[5.2](#s-http-json)、[R.1](#s-ref-operations-by-binding) | 进行中 [PR #2068](https://github.com/a2aproject/A2A/pull/2068) |
| D2 | **阻塞行为。** §3.1.1 立即返回。§3.2.2 和 proto 等待。 | §3.2.2 与 proto | [前言](#s-front)、[4.1](#s-send-message)、[7.1](#s-a-client) | 未关闭 [issue #2135](https://github.com/a2aproject/A2A/issues/2135) |
| D3 | **中断状态下的流。** §3.1.2 与 §3.1.6 在终态关闭。§11.7 与流式指南也在中断状态关闭。§7.6.1 保持授权流打开。 | 在终态关闭，并在中断状态做好两种情况的准备 | [前言](#s-front)、[1.2](#s-one-task-request-by-request)、[4.2](#s-input-required-and-auth-required)、[4.5](#s-streaming-and-subscribe-to-task)、[R.3](#s-ref-task-states) | 进行中 [PR #2270](https://github.com/a2aproject/A2A/pull/2270) |
| D4 | **推送配置名称。** 正文写作 `PushNotificationConfig`。proto 为 `TaskPushNotificationConfig`。 | 采用 proto 名称 | [4.6](#s-push-notification-configs)、[R.2](#s-ref-objects-and-fields) | 部分修复于 main（[PR #1981](https://github.com/a2aproject/A2A/pull/1981)） |
| D5 | **创建请求体。** 正文与附录 A 写作 `CreateTaskPushNotificationConfigRequest`。proto 为 `TaskPushNotificationConfig`。 | 采用 proto | [4.6](#s-push-notification-configs)、[R.1](#s-ref-operations-by-binding) | 部分修复于 main（[PR #1981](https://github.com/a2aproject/A2A/pull/1981)） |
| D6 | **名片安全字段。** §3.1.11、§13.3 和 §8.5 示例写作 `security`。proto 为 `securityRequirements`。 | 采用 proto | [前言](#s-front)、[2.1](#s-agentcard-fields)、[2.3](#s-extended-cards-and-signatures)、[6.1](#s-security-schemes-and-in-task-authorization)、[R.2](#s-ref-objects-and-fields) | 部分修复于 main（[PR #2046](https://github.com/a2aproject/A2A/pull/2046)） |
| D7 | **扩展名片标志字段编号。** 附录 A.2.2 写为字段 5。proto 为字段 4。 | 采用 proto | [2.3](#s-extended-cards-and-signatures) | 无进展 |
| D8 | **协议版本。** 附录 A.2.1 在名片上写 `protocolVersions`。proto 为每个接口上的 `protocolVersion`。 | 每个接口各自声明 | [2.1](#s-agentcard-fields) | 已修复于 main，未发布（[PR #2165](https://github.com/a2aproject/A2A/pull/2165)） |
| D9 | **流式事件名称。** 迁移指南写作 `taskStatusUpdate`、`taskArtifactUpdate`。proto 为 `statusUpdate`、`artifactUpdate`。 | 采用 proto | [4.5](#s-streaming-and-subscribe-to-task)、[7.4](#s-from-0-3-to-1-0) | 已修复于 main，未发布（[PR #2056](https://github.com/a2aproject/A2A/pull/2056)） |
| D10 | **proto 缺失的字段。** 迁移指南包含 `Task.createdAt`、`Task.lastModified`、`configId`、`TaskArtifactUpdateEvent.index`。 | 不要发送这些字段 | [R.2](#s-ref-objects-and-fields)、[7.4](#s-from-0-3-to-1-0) | 部分修复于 main（[PR #2056](https://github.com/a2aproject/A2A/pull/2056)） |
| D11 | **已弃用的 OAuth 流程。** 迁移指南：隐式流与密码流已移除。proto：保留但标为已弃用。 | 定义中存在，切勿使用 | [6.1](#s-security-schemes-and-in-task-authorization) | 无进展 |
| D12 | **分页字段名称。** 迁移指南写作 `cursor`、`limit`、`nextCursor`。proto 为 `pageToken`、`pageSize`、`nextPageToken`。 | 采用 proto | [4.3](#s-get-task-and-list-tasks) | 已修复于 main，未发布（[PR #2165](https://github.com/a2aproject/A2A/pull/2165)） |
| D13 | **错误响应体。** §6.4 与 §6.5 示例为 `application/problem+json`。迁移指南为 `application/json`。§11.6 为 `google.rpc.Status`。 | §11.6 | [5.5](#s-errors) | 进行中 [PR #1641](https://github.com/a2aproject/A2A/pull/1641) 与 [PR #1689](https://github.com/a2aproject/A2A/pull/1689) |
| D14 | **JSON-RPC 方法名模板。** §9.3 为 `category/action`。§9.1 与 §9.4 为 PascalCase。 | PascalCase | [5.1](#s-json-rpc) | 无进展 |
| D15 | **proto 文件路径。** §1.4 写为 `spec/a2a.proto`。§5.7、§10.1 与仓库实际路径为 `specification/a2a.proto`。 | 以仓库为准 | [1.1](#s-what-a2a-standardizes)、[随附源文件](#s-ref-sources-vendored-files) | 无进展 |
| D16 | **版本号与日期。** 横幅：1.0.0 为最新版。变更日志 2026-05-26。标签信息 2026-04-23。标签提交 2026-05-28。 | 1.0.1，打标于 2026-05-28 | [版本固定信息](#s-ref-sources-the-pin) | 进行中 [PR #2072](https://github.com/a2aproject/A2A/pull/2072) |
| D17 | **请求头注册引用。** §14.2.1 与 §14.2.2 引用第 3.2.5 节。服务参数实际位于 §3.2.6。 | §3.2.6 | [5.4](#s-version-and-extension-headers) | 未关闭 [issue #2305](https://github.com/a2aproject/A2A/issues/2305) |
| D18 | **TLS 版本。** 规范要求 1.3 或更高。企业指南要求 1.2 或更高。 | 以规范为准 | [6.1](#s-security-schemes-and-in-task-authorization) | 无进展 |
| D19 | **必填空数组。** §5.7 要求至少有一个元素。§8.4.1 示例有空的 `skills`，且空 `tasks` 列表是合法的。 | 无结果时返回空 `tasks`，真实名片至少带一个技能 | [2.1](#s-agentcard-fields)、[R.2](#s-ref-objects-and-fields) | 未关闭 [issue #2122](https://github.com/a2aproject/A2A/issues/2122) |
| D20 | **typ 头部。** §8.4.2 将 `typ` 列在 MUST 字段中，但行文写作 SHOULD。 | 发送 `alg`、`kid` 并将 `typ` 设为 `JOSE` | [2.3](#s-extended-cards-and-signatures) | 无进展 |
| D21 | **签名步骤。** §8.4.2 与 §8.4.3 会移除默认值。§8.4.1 保留 REQUIRED 与已设置的可选字段。 | §8.4.1 | [2.3](#s-extended-cards-and-signatures) | 未关闭 [issue #2249](https://github.com/a2aproject/A2A/issues/2249) |
| D22 | **JSON 命名示例。** §5.5 写 `push_notification_config`。proto 为 `task_push_notification_config`。 | 采用 proto | [R.2](#s-ref-objects-and-fields) | 无进展 |
| D23 | **违反 REQUIRED 的示例。** 部分示例省略了 `messageId`、`artifactId` 或事件的 `contextId`。 | 切勿原样复制示例 | [3.1](#s-message)、[6.2](#s-extensions) | 部分修复于 main（[PR #2083](https://github.com/a2aproject/A2A/pull/2083)） |
| D24 | **无效 JSON。** §4.6.1、§6.7 与 §9.4.1 中的示例存在语法错误。 | 切勿原样复制示例 | [3.2](#s-part)、[6.2](#s-extensions) | 进行中 [PR #1657](https://github.com/a2aproject/A2A/pull/1657) |
| D25 | **第 2 层架构图。** §1.3 展示了 Get Agent Card。§3.1 仅定义了 Get Extended Agent Card。 | 该图仅为非正式示意 | [1.1](#s-what-a2a-standardizes) | 无进展 |
| D26 | **强制操作。** §3.1 要求实现全部操作。§3.3.4 允许通过标志拒绝流式、推送与扩展名片。 | 以能力标志为准 | [2.2](#s-discovery-and-supported-interfaces) | 无进展 |
| D27 | **指南中的传输方式。** 核心概念：一切使用 JSON-RPC 2.0。规范：三种绑定。 | 以规范为准 | [5.1](#s-json-rpc) | 无进展 |
| D28 | **谁创建上下文 ID。** 核心概念：由服务端创建。规范：客户端可提议一个。 | 以规范为准 | [3.5](#s-context-id) | 未关闭 [issue #1317](https://github.com/a2aproject/A2A/issues/1317) |
| D29 | **扩展新增的状态。** 扩展指南列举了新增状态的扩展，又禁止新增枚举值。 | 指南均不具规范效力。不要新增状态。 | [3.4](#s-task-and-task-state)、[6.2](#s-extensions) | 无进展 |
| D30 | **扩展激活方式。** §4.6.1 使用 JSON-RPC 参数。§9.2 使用 HTTP 请求头。 | 使用请求头 | [5.4](#s-version-and-extension-headers) | 无进展 |
| D31 | **版本号作为请求参数。** §3.6.1 允许请求参数。§9.2 与 §11.2 要求请求头。 | 使用请求头 | [5.4](#s-version-and-extension-headers) | 未关闭 [issue #2184](https://github.com/a2aproject/A2A/issues/2184) |
| D32 | **旧端点名称。** what-is-a2a 示意图中写作 `POST /sendMessage`、`/.well-known/agent-card`。 | `message:send`、`agent-card.json` | [2.2](#s-discovery-and-supported-interfaces) | 已修复于 main，未发布（[PR #2261](https://github.com/a2aproject/A2A/pull/2261)） |
| D33 | **指南中的流类型。** 流式指南写作 `SendStreamingMessageResponse`。规范为 `StreamResponse`。 | 以规范为准 | [4.5](#s-streaming-and-subscribe-to-task) | 无进展 |
| D34 | **gRPC 接口 URL。** proto：绝对 HTTPS URL。gRPC 实际拨号连接主机与端口。 | 标签版本下无明确规则 | [2.1](#s-agentcard-fields)、[5.3](#s-grpc) | 已修复于 main，未发布（[PR #1997](https://github.com/a2aproject/A2A/pull/1997)） |
| D35 | **角色拼写。** §2.2 写作 user 和 agent。proto 与 §5.5 为 `ROLE_USER`、`ROLE_AGENT`。 | 采用枚举名称 | [3.1](#s-message) | 无进展 |
| D36 | **其他客户端的任务。** §3.3.2 称之为授权错误，同时禁止泄露任务是否存在。 | `TaskNotFoundError` | [6.1](#s-security-schemes-and-in-task-authorization) | 无进展 |
| D37 | **0.3 状态名称。** §3.4.3 写作 `input-required`。proto 为 `TASK_STATE_INPUT_REQUIRED`。 | 采用 proto 名称 | [3.4](#s-task-and-task-state) | 进行中 [PR #2155](https://github.com/a2aproject/A2A/pull/2155) |
| D38 | **取消状态转换。** 迁移指南：在 1.0 中已澄清。规范：没有状态转换表。 | 状态转换属于实现行为 | [3.4](#s-task-and-task-state) | 未关闭 [issue #1992](https://github.com/a2aproject/A2A/issues/1992) |
| D39 | **示例中的版本号。** §9.2、§11.2 与 §14.2.1 发送 `A2A-Version: 0.3`。 | 发送 `1.0` | [5.4](#s-version-and-extension-headers) | 无进展 |
| D40 | **旧扩展名片标志。** 附录 A.2.2 写作 `supportsExtendedAgentCard`。迁移指南与 SDK 写作 `supportsAuthenticatedExtendedCard`。 | `capabilities` 中的 `extendedAgentCard` | [2.3](#s-extended-cards-and-signatures)、[7.4](#s-from-0-3-to-1-0) | 无进展 |

## 登记表之后发现的差异 {#s-ref-sources-discrepancies-found-after-the-register}

本版调研又发现了二十处文档页面、附录或示例与 proto 或规范不一致的地方，但均不改变本手册遵循的准则。最后一列标明了 main 分支上该文本的当前状态（核验于 2026-10-06）。

| 编号 | 原始来源表述 | 本手册遵循 | 讨论章节 | main 分支状态 |
|---|---|---|---|---|
| N1 | **指南中的流式事件类型。** 迁移指南针对 0.3 写为 `kind` 值 `taskStatusUpdate` 和 `taskArtifactUpdate`。附录 A.2.1 与 0.3 schema 为 `status-update` 和 `artifact-update`。 | 附录 A.2.1 | 仅 R.6 | 已修复 |
| N2 | **扩展路径。** 迁移指南写作 `agentCard.extensions`。proto 为 `capabilities.extensions`。 | 采用 proto | [6.2](#s-extensions)、[R.2](#s-ref-objects-and-fields) | 未变更 |
| N3 | **租户作用域。** 迁移指南：仅提及 gRPC 请求中的租户隔离。proto：每个请求消息都含 `tenant`，且每个 RPC 都有 `/{tenant}` 路由。 | 采用 proto | [5.2](#s-http-json) | 未变更 |
| N4 | **0.3 中的 ListTasks。** 迁移指南：0.3 中不可用。0.3 正文列出了 `tasks/list`，但 0.3 proto 与 schema 没有。 | 以指南为准，视作不在 0.3 schema 中 | 仅 R.6 | 无需修改 |
| N5 | **升级小节标题。** 附录 A.2.1 在关于 1.0 变更的标题下写着 `pre-0.3.x`。 | 应理解成 1.0 之前的版本 | 仅 R.6 | 未变更 |
| N6 | **移除时间线。** 附录 A 将 1.0 重命名字段的移除定在 0.5.0 或更高版本，并称该时间线仅为示例。 | §1.4：下一个主版本 | 仅 R.6 | 未变更 |
| N7 | **被移除的名片字段名。** 附录 A.2.2 写 `supports_extended_agent_card`（字段 13）。0.3 proto 为 `supports_authenticated_extended_card`（字段 13）。 | 0.3 proto | 仅 R.6 | 未变更 |
| N8 | **§10.2 示例中的版本号。** gRPC 示例发送 `a2a-version` 为 `0.3`，D39 未列出该处。 | 发送 `1.0` | [5.3](#s-grpc) | 未变更 |
| N9 | **配置 ID 名称。** 迁移指南写 `config_id`。proto 为 `id`。 | 采用 proto | [R.2](#s-ref-objects-and-fields) | 已修复 |
| N10 | **把扩展列表当作新增字段。** 迁移指南称 1.0 新增了 `Message.extensions` 和 `Artifact.extensions`。两者在 0.3 proto 中已存在。 | 并非新增 | 仅 R.6 | 未变更 |
| N11 | **把双向 TLS 当作新增特性。** 迁移指南称 1.0 新增了双向 TLS。0.3 proto 中已有 `mtls_security_scheme`。 | 并非新增 | 仅 R.6 | 未变更 |
| N12 | **租户路由。** §5.3、§11.3 与 §11.5 未列出 `/{tenant}` 路由。proto 为每个 RPC 都增加了一条。 | 采用 proto | [5.2](#s-http-json)、[R.1](#s-ref-operations-by-binding) | 未变更 |
| N13 | **租户字段编号。** `ListTaskPushNotificationConfigsRequest.tenant` 是字段 4，其余所有请求均为字段 1。 | 无冲突。仅在 gRPC 中可见。 | 仅 R.6 | 未变更 |
| N14 | **任意部件上的 filename。** 迁移指南：所有部件均有 `filename`。proto 注释：用于文件。 | proto 允许在任意部件使用，建议仅用于文件。 | [3.2](#s-part) | 未变更 |
| N15 | **附录 A 中的创建请求。** 表格仍将 `CreateTaskPushNotificationConfigRequest` 列为当前类型，但它其实是 0.3 类型。 | 采用 proto，同 D5 | [4.6](#s-push-notification-configs) | 未变更 |
| N16 | **操作别名。** 迁移指南：过渡期间存在别名。proto 与方法集均未定义别名，SDK 兼容层才有。 | 以规范为准，并指明具体 SDK 兼容层。 | 仅 R.6 | 未变更 |
| N17 | **反转的默认值。** 迁移指南将 `returnImmediately` 写作新特性。0.3 的 `blocking` 默认为 false（不等待），1.0 的 `returnImmediately` 默认为 false（等待）。 | §3.2.2 与 proto | [4.1](#s-send-message) | 未变更 |
| N18 | **扩展指南中的名片示例。** 使用了顶层 `url`，属于 0.3 结构。 | `supportedInterfaces` | 仅 R.6 | 已修复 |
| N19 | **误称为 gRPC 专用包装。** §10.5.1 将 `TaskPushNotificationConfig` 称为 gRPC 资源类型。proto 在所有绑定中均使用它。 | 采用 proto | 仅 R.6 | 未变更 |
| N20 | **多租户指南中的安全字段。** multi-tenancy 页面写 `securitySchemes` 和 `security`。proto 为 `securityRequirements`。 | 采用 proto，同 D6 | 仅 R.6 | 未变更 |

## v1.0.1 之后的演进 {#s-ref-sources-after-v1-0-1}

本手册检查了 A2A 仓库于 2026-10-05 的 `main` 分支提交 `679ab3a`，发现标签之后共有 73 次提交。其中只有一次修改了 proto：[PR #1997](https://github.com/a2aproject/A2A/pull/1997) 允许 gRPC 接口的 `url` 为 `hostname:port` 地址，从而解决了 D34。这是待发布 1.0.2 版本（[PR #2072](https://github.com/a2aproject/A2A/pull/2072)，仍处于打开状态）的唯一条目。

[PR #2081](https://github.com/a2aproject/A2A/pull/2081) 新增了 §7.6.4（任务内授权作用域），本手册以 `spec-main` 键引用了该节。2026-09-22 提交 `db39eb5` 上的 `dev-1.1` 分支包含了 1.1 版本的开发工作：`generation` 字段和任务时间线（timeline）。针对 D1 和 D3 的已批准修复面向该分支，目前仍未合并。截至 2026-10-06，尚不存在比 `v1.0.1` 更新的标签。

Sources: 本节参考来源：manual.json pin, sources and quoteSources; research/sources/README.md and LICENSE; spec §1.4, §3.6, §5.7, §10.1 (research/sources/specification.md); research/sources/specification-main.md §7.6.4 (main at 679ab3a); research/brief-spec.md sections 1.1, 12.2 and 14; research/brief-docs.md; research/conflicts-upstream.md, research/migration.md section D.6, research/sdk-splits.md section 1, research/conformance-tools.md (research of 2026-10-06); a2aproject/A2A main at 679ab3a, branch dev-1.1 at db39eb5, and the PRs and issues in the Upstream column, checked 2026-10-06; the a2a-python checkout at tag v1.2.2 (pyproject.toml, LICENSE); the SDK and a2a-tck repositories at the tags in the SDK table; manuals/a2a-101/capture/README.md, capture/run.py
