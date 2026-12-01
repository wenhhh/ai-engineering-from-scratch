# 安全方案与任务内授权

> 名片声明智能体接受哪些凭据，HTTP 层会在每次请求时校验它们，而运行中的任务仍可能暂停下来请求审批。

规划器的最后一次委派发往 `deployer`，它是套件中唯一保护自身端点的智能体。不带令牌的请求会在任何 A2A 方法运行前收到 HTTP 401。携带令牌的请求会启动一次部署，随后在 `TASK_STATE_AUTH_REQUIRED` 状态下再次暂停，直到操作员批准为止。

[图](#fig-credential-path)跟踪了该凭据从名片到审批的完整路径。读完本节后，你可以看懂名片的安全字段、按要求发送凭据，并将任务作用域限定在所有者范围内。

```figure
id: fig-credential-path
kind: flow
title: 一枚凭据从名片到任务内审批的路径
claim: 名片指定认证方案，HTTP 层在 A2A 执行前拒绝无令牌请求，而运行中的任务仍可暂停等待审批。
caption: 从上到下分五步阅读。从第 2 步起，左侧方框为规划器发送的内容，右侧方框为 deployer 的响应。灰色方框位于 A2A 协议之外。任务 ID 已缩短至 8 个字符。源自 capture/out/01-agent-cards.http、18-extended-card.http 和 07-auth-required.http。
```

## 名片声明的内容 {#s-security-schemes-and-in-task-authorization-what-the-card-declares}

只有 deployer 的名片包含安全字段，因此 `test-runner` 和 `code-reviewer` 接受任意调用方。

```listing
title: deployer 名片上的安全字段
source: capture/out/01-agent-cards.http
lang: json
note: 截取自 deployer 名片。这两个字段位于 capabilities 与 defaultInputModes 之间。
---
  "securitySchemes": {
    "bearer": {
      "httpAuthSecurityScheme": {
        "description": "A token issued by the platform team.",
        "scheme": "Bearer"
      }
    }
  },
  "securityRequirements": [
    {
      "schemes": {
        "bearer": {
          "list": []
        }
      }
    }
  ],
```

**安全方案（Security scheme）：** 名片 `securitySchemes` 映射中的一个条目。这里的键 `bearer` 是智能体自选的名称。其值恰好包含五种变体之一：`apiKeySecurityScheme`、`httpAuthSecurityScheme`、`oauth2SecurityScheme`、`openIdConnectSecurityScheme` 或 `mtlsSecurityScheme` {{proto SecurityScheme}}。

**安全要求（Security requirement）：** `securityRequirements` 中的一个条目。其 `schemes` 映射引用 `securitySchemes` 中的方案名称，每个名称映射到一个仅含 `list` 字段的 `StringList`，表示“所需的权限范围（scopes）” {{proto SecurityRequirement}}。deployer 列出了 `bearer` 且其 `list` 为空，说明仅凭令牌本身即可。

§8.5 的示例名片仍使用了 `security`，而 proto 中定义为 `securityRequirements` {{spec §8.5}}（[冲突 D6](#s-ref-sources)）。迁移指南称隐式流（implicit）和密码流（password）已被移除 {{docs whats-new-v1}}，但 proto 仍将两者保留为已弃用字段 {{proto OAuthFlows}}（[冲突 D11](#s-ref-sources)），因此两种都不应提供。

## 凭据如何传输 {#s-security-schemes-and-in-task-authorization-how-credentials-travel}

客户端在 A2A 之外获取凭据，并在每次 A2A 请求的传输层请求头或元数据中发送它 {{spec §7.3}}。由于该请求头携带机密信息，生产部署必须加密流量：HTTP 绑定使用 HTTPS，gRPC 使用 TLS {{spec §7.1}}。规范推荐使用 TLS 1.3 或更高版本 {{spec §7.1}}，而企业指南写的是 TLS 1.2 或更高版本 {{docs enterprise-ready}}（[冲突 D18](#s-ref-sources)）。

缺少凭据时，`deployer` 会在任何 A2A 方法运行前返回带 `WWW-Authenticate` 质询的 HTTP 401，如[扩展名片与签名](#s-extended-cards-and-signatures)所示。

```rule
label: 每次请求均按名片校验
source: spec §7.4
---
服务端必须使用收到的凭据及其声明的认证要求，对每一条传入请求进行认证。
```

## 授权作用域：你无权查看的任务即视为不存在 {#s-security-schemes-and-in-task-authorization-authorization-scope-a-task-you-cannot-see-does-not-exist}

具体授权逻辑由各实现自行决定 {{spec §7.5}}。规范规定了拒绝时的响应方式：当客户端无权访问某资源时，服务端不得泄露该资源是否存在 {{spec §3.3.2}}。因此，访问其他调用方的任务时，应当返回与任务从未存在时相同的 `TaskNotFoundError`。同一小节列出了一个需要授权错误的场景：访问另一位用户创建的任务 {{spec §3.3.2}}。返回授权错误反而会证实任务存在（[冲突 D36](#s-ref-sources)），因此应统一返回未找到错误。

检查必须最先执行：授权校验必须发生在任何可能泄露信息的数据库查询或操作之前 {{spec §13.1}}。即使请求没有过滤条件，`ListTasks` 也必须将结果限定在当前调用方范围内 {{spec §13.1}}。各 SDK 对所有者的判定方式不同：

| 实现 | 所有者作用域 | 访问他人任务 |
|---|---|---|
| 套件 | 无隔离，deployer 仅需一个共享 Bearer 令牌 | 直接返回 |
| a2a-python 1.2.2 | 任务存储按调用上下文的 `user_name` 建键，所有未认证调用方共用空名称 {{sdk src/a2a/server/owner_resolver.py}} {{sdk src/a2a/auth/user.py}} | `TaskNotFoundError` |
| a2a-js 1.3.0 | 每个存储中均记录租户和所有者，匿名调用方记为 `unknown` {{sdk-js src/server/owner_resolver.ts at v1.3.0}} | `TaskNotFoundError` |
| a2a-java 1.4.0.Final | 提供 `TaskAuthorizationProvider` 接口但发行版中无默认实现；未配置时所有任务操作默认失败关闭（fail closed） {{sdk-java server-common/src/main/java/org/a2aproject/sdk/server/auth/TaskAuthorizationProvider.java at v1.4.0.Final}} | `TaskNotFoundError` |
| a2a-go 2.6.0 | 内存存储记录调用的用户名，空用户名会导致 `ListTasks` 返回 `ErrUnauthenticated` {{sdk-go a2asrv/taskstore/inmemory.go at v2.6.0}} | 设置用户名后返回 `ErrTaskNotFound` |
| a2a-dotnet 1.0.0-preview2 | 无隔离，因为存储与处理器均不携带主体身份（principal） {{sdk-dotnet src/A2A/Server/ITaskStore.cs at v1.0.0-preview2}} | 直接返回 |
| a2a-rs a2a-server-lf-v0.5.1 | 存储本身无隔离，可选的 `RequestAuthorizer` 仅能看到请求头与任务 ID {{sdk-rust a2a-server/src/handler.rs at a2a-server-lf-v0.5.1}} | 直接返回 |

如果没有负责填充用户身份的认证中间件，所有任务都将对所有调用方可见。

## 任务内授权 {#s-security-schemes-and-in-task-authorization-in-task-authorization}

**任务内授权（In-task authorization）：** 智能体在任务执行中途通过 `TASK_STATE_AUTH_REQUIRED` 请求许可 {{spec §7.6}}，[中断状态](#s-input-required-and-auth-required)逐帧跟踪了这一过程。套件中的 `POST /approve/<task id>` 不检查凭据，因此任何得知任务 ID 的人都能批准。真实的审批通道必须认证操作员并记录审批人。

如果客户端本身也是智能体，它可以沿着任务链向上传递 `TASK_STATE_AUTH_REQUIRED` 请求 {{spec §7.6.2}}。随后带内（in-band）凭据会经过链上的每一个智能体 {{spec §7.6.3}}。因此必须将其绑定到发起请求的智能体，只有该智能体才能使用它 {{spec §7.6.3}}。

[PR #2081](https://github.com/a2aproject/A2A/pull/2081) 于 2026-07-30（v1.0.1 之后）向 main 分支新增了 §7.6.4，目前尚无任何正式版本包含该节。该条款规定：智能体不得仅凭任务转入 `TASK_STATE_AUTH_REQUIRED` 就将其视为对任何操作的许可 {{spec-main §7.6.4}}。在此期间获得的凭据也不能授权后续消息，除非具体实现、签发方或扩展另有规定 {{spec-main §7.6.4}}。套件按任务 ID 索引每次审批，因此一次审批仅恢复一次部署，且其 Bearer 校验会在之后的每次请求中继续执行。

```takeaways
- 在每次请求的 HTTP 请求头中发送 `securityRequirements` 指定的凭据。
- 对调用方无权查看的任何任务，一律返回 `TaskNotFoundError`。
- 将 `TASK_STATE_AUTH_REQUIRED` 下的每次审批路由到能够认证操作员的通道。
- 将一次审批视为仅覆盖当前任务，并在后续每条消息中重新校验授权。
```

Sources: 本节参考来源：spec §3.3.2, §7.1, §7.3, §7.4, §7.5, §7.6, §7.6.2, §7.6.3, §8.5, §13.1 (research/sources/specification.md); spec-main §7.6.4 (research/sources/specification-main.md, main 679ab3a, unreleased); proto SecurityScheme, SecurityRequirement, StringList, OAuthFlows (research/sources/a2a.proto); docs/topics/enterprise-ready.md and docs/whats-new-v1.md at v1.0.1; sdk src/a2a/server/owner_resolver.py, src/a2a/auth/user.py, src/a2a/server/tasks/inmemory_task_store.py at a2a-python 1.2.2; sdk-js src/server/owner_resolver.ts at v1.3.0; sdk-java server-common/src/main/java/org/a2aproject/sdk/server/auth/TaskAuthorizationProvider.java at v1.4.0.Final; sdk-go a2asrv/taskstore/inmemory.go at v2.6.0; sdk-dotnet src/A2A/Server/ITaskStore.cs at v1.0.0-preview2; sdk-rust a2a-server/src/handler.rs at a2a-server-lf-v0.5.1; a2aproject/A2A PR #2081 (unreleased, on main); capture/out/01-agent-cards.http, 07-auth-required.http, 18-extended-card.http; capture/planner.py, capture/a2a_ref.py, capture/README.md
