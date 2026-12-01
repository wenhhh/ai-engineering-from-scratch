# 扩展

> 扩展是由名片声明的 URI，客户端通过 `A2A-Extensions` 按请求激活，双方在 metadata 中以该 URI 为键携带其数据。

`01-agent-cards.http` 中的三张名片均未声明任何扩展，因此规划器发送的都是普通请求。如果代码审查器需要在每条发现中附带引用来源，就会用到核心协议所没有的数据，而扩展正是用于在某个 URI 下补充这类数据。读完本节后，你可以看懂扩展声明、在请求中激活扩展，并处理缺少必需扩展时的错误。

## 名片中的 AgentExtension {#s-extensions-agentextension-in-the-card}

**扩展（Extension）：** 对协议的补充，由一个 URI 标识并由其自身规范定义 {{docs extensions}}。智能体在 `capabilities.extensions` 中将每个扩展声明为一个 `AgentExtension` {{proto AgentCapabilities}}，其中包含四个可选字段 {{proto AgentExtension}}。

- `uri`，扩展的唯一 URI {{proto AgentExtension}}。
- `description`，该智能体如何使用此扩展。
- `required`，当客户端必须理解该扩展并遵守其规则时为 true {{proto AgentExtension}}。
- `params`，扩展的配置参数 {{proto AgentExtension}}，以 JSON 对象表示。

第 4.6.1 节将该数组直接放在 `AgentCard` 下 {{spec §4.6.1}}，迁移指南中也写作 `agentCard.extensions` {{docs whats-new-v1}}。而 proto 将它放在 `capabilities` 下，因此请读取 `capabilities.extensions`。

```listing
title: §4.6.1 示例名片中的两个可选扩展
source: research/sources/specification.md
lang: json
note: 示例名片已截取至 capabilities 部分。同一示例发送了 protocolVersion 0.3 并带有一个尾随逗号（[冲突 D24](#s-ref-sources)）。
---
  "capabilities": {
    "streaming": false,
    "pushNotifications": false,
    "extensions": [
      {
        "uri": "https://standards.org/extensions/citations/v1",
        "description": "Provides citation formatting and source verification",
        "required": false
      },
      {
        "uri": "https://example.com/extensions/geolocation/v1",
        "description": "Location-based search capabilities",
        "required": false
      }
    ]
  },
```

## 在请求中激活扩展 {#s-extensions-activating-an-extension-on-a-request}

客户端在 `A2A-Extensions` 服务参数中列出它想启用的 URI {{spec §3.2.6}}。[A2A-Version 与 A2A-Extensions](#s-version-and-extension-headers) 说明了该参数在各绑定中的传输方式。

`Message.extensions` 列出了消息中存在或参与附加内容的扩展 URI {{proto Message}}。具体载荷存放在 `metadata` 中，并以同一 URI 作为键名。规范仅通过示例展示了这种键名用法 {{spec §4.6.2}}。`Artifact.extensions` 的工作方式相同 {{proto Artifact}}。

```listing
title: §4.6.1 请求：请求头指明扩展，metadata 携带其数据
source: research/sources/specification.md
lang: http
note: §4.6.1 中名片下方的 HTTP 示例。它省略了必需的 messageId（[冲突 D23](#s-ref-sources)）。
---
POST /message:send HTTP/1.1
Host: agent.example.com
Content-Type: application/a2a+json
Authorization: Bearer token
A2A-Extensions: https://example.com/extensions/geolocation/v1,https://standards.org/extensions/citations/v1

{
  "message": {
    "role": "ROLE_USER",
    "parts": [{"text": "Find restaurants near me"}],
    "extensions": ["https://example.com/extensions/geolocation/v1"],
    "metadata": {
      "https://example.com/extensions/geolocation/v1": {
        "latitude": 37.7749,
        "longitude": -122.4194
      }
    }
  }
}
```

扩展指南补充了第三步：响应应当携带 `A2A-Extensions` 请求头，列出服务端为该请求实际激活的每一个扩展 {{docs extensions}}。规范本身没有这条规则，各 SDK 实现也各不相同。a2a-js 服务端会在全部三种绑定上回显该请求头 {{sdk-js src/server/express/json_rpc_handler.ts at v1.3.0}}。a2a-go 和 a2a-java 服务端仅在 gRPC 响应元数据中回显它 {{sdk-go a2agrpc/v1/handler.go at v2.6.0}} {{sdk-java reference/grpc/src/main/java/org/a2aproject/sdk/server/grpc/quarkus/A2AExtensionsInterceptor.java at v1.4.0.Final}}。a2a-python、a2a-dotnet 和 a2a-rs 服务端从不写入它 {{sdk src/a2a/extensions/common.py}} {{sdk-dotnet src/A2A/Models/AgentExtension.cs at v1.0.0-preview2}} {{sdk-rust a2a/src/lib.rs at a2a-server-lf-v0.5.1}}。[图](#fig-extension-activation)展示了这一交互过程。

```figure
id: fig-extension-activation
kind: sequence
title: 激活扩展，以及缺少必需扩展时的错误
claim: 名片列出扩展，请求在 A2A-Extensions 中指定它并在 metadata 中以 URI 为键存放数据，而缺少必需扩展会返回 -32008。
caption: 从上到下阅读。第 1 至 4 步遵循 §4.6.1 的示例名片与请求以及扩展指南的激活步骤。第 5 至 6 步展示了名片将扩展标记为必需时的 §3.3.4 规则（示例中并未标记为必需）。由于套件未声明任何扩展，此处未展示捕获记录。URI 已缩短为其最后两段路径。
```

## 必需扩展与版本控制 {#s-extensions-required-extensions-and-versions}

名片可以将某个扩展标记为 `required: true`。当客户端未声明该扩展时，智能体必须返回 `ExtensionSupportRequiredError` {{spec §3.3.4}}：JSON-RPC 为 `-32008`、HTTP 为 400、gRPC 为 `FAILED_PRECONDITION` {{spec §5.4}}，详见[错误](#s-errors)中的表格。只有 a2a-java 内置了这项检查 {{sdk-java server-common/src/main/java/org/a2aproject/sdk/server/extensions/A2AExtensions.java at v1.4.0.Final}}。参考 SDK 仅将请求的 URI 暴露为 `requested_extensions` {{sdk src/a2a/server/routes/common.py}}，从不抛出该错误 {{sdk src/a2a/utils/errors.py}}。

扩展应当将其版本号放入 URI 中 {{spec §4.6.3}}，破坏性变更必须分配新的 URI {{spec §4.6.3}}。对于未知版本的扩展，若是可选扩展则智能体予以忽略，若是必需扩展则返回错误；智能体不得自行回退到该扩展的旧版本 {{spec §4.6.3}}。

## 类型、治理与现有扩展 {#s-extensions-kinds-governance-and-what-exists}

扩展指南列出了四种扩展类型 {{docs extensions}}。纯数据（data-only）扩展向名片添加结构化数据；配置文件（profile）扩展收窄核心消息允许携带的值；方法（method）扩展新增 RPC 方法；状态机（state machine）扩展新增任务状态，而[任务与任务状态](#s-task-and-task-state)拒绝这种做法（[冲突 D29](#s-ref-sources)）。

`a2aproject` 组织内部分为两层治理扩展 {{docs extension-and-binding-governance}}：官方扩展位于 `https://a2a-protocol.org/extensions/` URI 前缀下的 `ext-{name}` 仓库中，实验性扩展位于 `experimental-ext-{name}` 仓库中。对于 SDK，扩展必须默认关闭并需要显式启用 {{docs extension-and-binding-governance}}。合乎规范的实现不必支持扩展 {{docs extension-and-binding-governance}}。

截至 2026-10-06，该组织下没有任何 `ext-` 仓库，因此尚无官方扩展。目前存在一个实验性扩展：[experimental-ext-oid4vp-auth](https://github.com/a2aproject/experimental-ext-oid4vp-auth/tree/e86356d4a330ede795eb5b458fd2a838ffea0064)，用于基于 OpenID for Verifiable Presentations 的任务内授权。使用该扩展的智能体会将任务转入 `TASK_STATE_AUTH_REQUIRED`，并将授权请求放在该扩展 URI 下的 `metadata` 中等待钱包应答。它构建在[任务内授权](#s-security-schemes-and-in-task-authorization)之上，且其 README 允许破坏性变更。指南列出的四个示例扩展均为 a2a-samples 中的样例，不属于上述治理层级：[timestamp](https://github.com/a2aproject/a2a-samples/tree/6603ba3f2c31a7ef33e70b9d8b5b5f8be42ac9a3/extensions/timestamp)、[traceability](https://github.com/a2aproject/a2a-samples/tree/6603ba3f2c31a7ef33e70b9d8b5b5f8be42ac9a3/extensions/traceability)、[secure-passport](https://github.com/a2aproject/a2a-samples/tree/6603ba3f2c31a7ef33e70b9d8b5b5f8be42ac9a3/extensions/secure-passport) 和 [agp](https://github.com/a2aproject/a2a-samples/tree/6603ba3f2c31a7ef33e70b9d8b5b5f8be42ac9a3/extensions/agp)。

```takeaways
- 调用智能体前先读取 `capabilities.extensions`，并支持其标记为必需的每一个扩展。
- 通过 `A2A-Extensions` 发送所需扩展的 URI，并在 `metadata` 中以对应 URI 为键存放各自载荷。
- 将 `-32008` 视为名片问题，重试前重新读取名片。
- 发生破坏性变更时创建新的 URI。
```

Sources: 本节参考来源：spec §3.2.6, §3.3.2, §3.3.4, §4.6, §4.6.1, §4.6.2, §4.6.3, §5.4 (research/sources/specification.md); proto AgentCapabilities, AgentExtension, Message, Artifact (research/sources/a2a.proto); docs extensions, whats-new-v1, extension-and-binding-governance (research/sources/docs.md); sdk src/a2a/extensions/common.py, src/a2a/server/routes/common.py, src/a2a/utils/errors.py at a2a-python 1.2.2; sdk-js src/server/express/json_rpc_handler.ts at v1.3.0; sdk-go a2agrpc/v1/handler.go at v2.6.0; sdk-java reference/grpc/src/main/java/org/a2aproject/sdk/server/grpc/quarkus/A2AExtensionsInterceptor.java, server-common/src/main/java/org/a2aproject/sdk/server/extensions/A2AExtensions.java at v1.4.0.Final; sdk-dotnet src/A2A/Models/AgentExtension.cs at v1.0.0-preview2; sdk-rust a2a/src/lib.rs at a2a-server-lf-v0.5.1; a2aproject/experimental-ext-oid4vp-auth at e86356d; a2aproject/a2a-samples at 6603ba3; capture/out/01-agent-cards.http
