# AgentCard 字段详解

> 一张 `AgentCard` 包含 14 个字段，其中 8 个为 REQUIRED，它们共同说明智能体能提供什么、从哪里访问它，以及调用它需要满足什么条件。

规划器正准备将首次测试运行委派给 `test-runner`，此时它只知道这个智能体位于 `localhost:41241`。它的第一个请求是 `GET`，用来获取一份 JSON 文档。

学完本节后，你将能够逐字段读懂任意智能体名片，并指出一张有效名片必须包含哪些字段。

## 名片及其 REQUIRED 字段 {#s-agentcard-fields-the-card-and-its-required-fields}

**智能体名片（Agent Card）：** A2A 服务端发布的 JSON 元数据文档，用于描述服务端的身份、能力、技能、服务端点以及认证要求 {{spec §2.2}}。每个 A2A 服务端都必须提供一份 Agent Card {{spec §8.1}}。

proto 消息 `AgentCard` 共有 14 个字段，其中 8 个为 REQUIRED：`name`、`description`、`supportedInterfaces`、`version`、`capabilities`、`defaultInputModes`、`defaultOutputModes` 和 `skills` {{proto AgentCard}}。在任何有效消息中，REQUIRED 字段都必须存在且已赋值 {{spec §5.7}}。

其中四个字段是列表，必填列表至少必须包含一个元素 {{spec §5.7}}。第 8.4.1 节的签名示例却保留了空的 `skills` 列表 {{spec §8.4.1}}（[冲突 D19](#s-ref-sources)，已在 [issue #2122](https://github.com/a2aproject/A2A/issues/2122) 中登记），实际的名片都遵循第 5.7 节。

[图](#fig-agent-card-fields) 将整张 `test-runner` 名片分为四组：它是谁、去哪里找它、它要求什么，以及它提供什么。在身份字段中，`version` 是智能体自身的版本号，而[扩展名片与签名](#s-extended-cards-and-signatures) 将介绍 `signatures`。

```figure
id: fig-agent-card-fields
kind: structure
title: 逐字段拆解 test-runner 智能体名片
claim: 一次 `GET` 就能返回客户端发送首条消息前所需的一切信息：智能体是谁、去哪里访问、有什么要求，以及能做什么。
caption: 每一行对应名片中的一个字段，按其回答的问题分组。圆点标记 proto 规定的 REQUIRED 字段，虚线行是这张名片省略的可选字段。出自 capture/out/01-agent-cards.http。
```

## 它提供什么：skills 与模式 {#s-agentcard-fields-what-it-offers-skills-and-modes}

**技能（Skill）：** `skills` 中的一个条目，代表智能体声明自己能完成的一类工作单元。每个技能都需要 `id`、`name`、`description`，以及 `tags` 中至少一个条目 {{spec §5.7}}。可选的 `examples` 保存示例提示词，技能还可以携带自己的模式以及 `securityRequirements` {{proto AgentSkill}}。

```listing
title: test-runner 名片上唯一的技能
source: capture/out/01-agent-cards.http
lang: json
note: 该文件中第一张名片里完整的 skills 数组。
---
  "skills": [
    {
      "id": "run-tests",
      "name": "Run tests",
      "description": "Run the test suite of a repository at one commit and report each failure with its log.",
      "tags": [
        "ci",
        "tests"
      ],
      "examples": [
        "Run the unit tests for payments-api at commit 9f3c2e1"
      ]
    }
  ]
```

`SendMessageRequest` 或 `Message` 中没有任何字段指定技能 {{proto SendMessageRequest}}，proto 也将该列表主要视为描述性信息 {{proto AgentCard}}。

**模式（Mode）：** 表示智能体接受或生成的内容类型的媒体类型，例如 `text/plain` {{proto AgentCard}}。REQUIRED 列表 `defaultInputModes` 和 `defaultOutputModes` 适用于所有技能，而某个技能可以通过自己的 `inputModes` 和 `outputModes` 覆盖默认值。`code-reviewer` 名片就将其 `review-diff` 技能的输入收窄为 `text/x-diff` 和 `text/plain`。

## 去哪里找它：supportedInterfaces {#s-agentcard-fields-where-to-reach-it-supportedinterfaces}

**接口（Interface）：** `supportedInterfaces` 中的一个条目，包含 URL 以及该地址所使用的绑定和协议版本。它的 `url`、`protocolBinding` 和 `protocolVersion` 字段为 REQUIRED，`tenant` 为可选 {{proto AgentInterface}}。顺序很重要：该列表是有序的，第一个条目是首选接口 {{proto AgentCard}}。

```listing
title: test-runner 的两个接口，JSON-RPC 排在首位
source: capture/out/01-agent-cards.http
lang: json
note: 该文件中第一张名片里完整的 supportedInterfaces 数组。
---
  "supportedInterfaces": [
    {
      "url": "http://localhost:41241/a2a/jsonrpc",
      "protocolBinding": "JSONRPC",
      "protocolVersion": "1.0"
    },
    {
      "url": "http://localhost:41241/a2a/rest",
      "protocolBinding": "HTTP+JSON",
      "protocolVersion": "1.0"
    }
  ],
```

proto 列出了三种标准绑定：`JSONRPC`、`GRPC` 和 `HTTP+JSON` {{proto AgentInterface}}。`protocolVersion` 字段表示该 URL 使用的 A2A 版本，格式为 `Major.Minor` {{spec §3.6}}，[版本与扩展请求头](#s-version-and-extension-headers) 会介绍与之对应的 `A2A-Version` 请求头。

在生产环境中，每个 URL 都必须是有效的绝对 HTTPS URL {{proto AgentInterface}}，而套件在同一台机器上使用 `http://localhost`。规范没有规定 `GRPC` 条目应采用哪种形式，参考 SDK 的示例直接写成了纯主机名加端口 {{sdk samples/hello_world_agent.py}}（[冲突 D34](#s-ref-sources)）。

## 它要求什么：capabilities 与安全设置 {#s-agentcard-fields-what-it-demands-capabilities-and-security}

**能力（Capability）：** REQUIRED 对象 `capabilities` 中的标志位，用于开启协议的可选部分：`streaming`、`pushNotifications` 或 `extendedAgentCard` {{proto AgentCapabilities}}。缺失的标志位等价于 `false` {{spec §3.3.4}}，[发现与 supportedInterfaces](#s-discovery-and-supported-interfaces) 列出了每个标志允许调用的操作。同一个对象还通过 `uri` 列出 `extensions`，[扩展机制](#s-extensions) 会专门介绍该列表。

可选的 `securitySchemes` 和 `securityRequirements` 说明一次调用需要什么凭据 {{proto AgentCard}}。`test-runner` 名片两者均未设置，[安全方案与任务内授权](#s-security-schemes-and-in-task-authorization) 会解读 `deployer` 名片上的 Bearer 方案。

在 1.0 中，0.3 版名片上的五个顶层字段被移入了 `supportedInterfaces` 和 `capabilities` {{docs whats-new-v1}}，[从 0.3 到 1.0](#s-from-0-3-to-1-0) 对照映射了每一项迁移。第 A.2.1 节的迁移步骤仍然写着名片字段 `protocolVersions` {{spec §A.2.1}}，而 1.0 proto 中并无此字段（[冲突 D8](#s-ref-sources)）。[PR #2165](https://github.com/a2aproject/A2A/pull/2165) 在 v1.0.1 之后的 main 分支修复了这一点，尚未发布。第 8.5 节的示例名片仍使用 `security`，而 proto 中则是 `securityRequirements` {{spec §8.5}} {{proto AgentCard}}（[冲突 D6](#s-ref-sources)）。[PR #2046](https://github.com/a2aproject/A2A/pull/2046) 已在 main 分支修复该示例，同样尚未发布。

```takeaways
- 从 `supportedInterfaces` 的第一个条目获取首选端点，绝不要读取顶层的 `url`。
- 拒绝缺少 REQUIRED 字段或将 REQUIRED 列表留空的名片。
- 根据智能体的技能和模式来选择智能体。
```

Sources: 本节参考来源：spec §2.2, §3.3.4, §3.6, §5.7, §8.1, §8.4.1, §8.5, §A.2.1 (research/sources/specification.md); proto AgentCard, AgentProvider, AgentSkill, AgentInterface, AgentCapabilities, SendMessageRequest (research/sources/a2a.proto); docs/whats-new-v1.md at v1.0.1; sdk samples/hello_world_agent.py; capture/out/01-agent-cards.http
