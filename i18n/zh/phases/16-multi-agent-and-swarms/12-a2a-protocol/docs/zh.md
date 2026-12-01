# 智能体间协议 (A2A:智能体间协议)

> 谷歌在2025年4月宣布A2A;到2026年4月,规范位于https://a2a-protocol.org/latest/specification/，已有150 多个组织支持──A2A是MCP(第13课) 的横向补充:MCP是纵向(智能体  工具),A2A是对等(智能体  智能体) ⋅它定义智能体卡片(发现) 、带交付物件任务(文本、结构化数据、视频)、不透明任务生命周期和认证──生产系统越来越多地结合MCP和A2A──Google云在20252026年为Vertex AI代理构建者加入A2A 支持──

**Type:** Learn + Build
**Languages:** Python (stdlib, `http.server`, `json`), TypeScript
**Prerequisites:** Phase 16 · 04 原语模型（Primitive Model）
**Time:** ~75 分钟

## 问题(问题)

你的智能体需要调用其他系统上的智能体,怎么办?可以暴露HTTP端点"",定义定制JSON模式,并希望对方理解.

A2A是用于这种调用的通用传输协议.标准发现,任务模型,传输,交付物品.类似于HTTP+REST,但把智能体作为一等公民.

## 概念(概念)

### 四个要素 (四个元素)

**智能体卡片（Agent Card）。**位于`/.well-known/agent-card.json`描述名称,技能,`supportedInterfaces`默认输入和输出媒体类型以及认证要求`securitySchemes`与`securityRequirements`通过读取卡片完成发现.

```http
GET /.well-known/agent-card.json HTTP/1.1
Host: agent.example.com
```

```json
{
  "name": "code-review-agent",
  "description": "Reviews Python and TypeScript code.",
  "version": "1.0.0",
  "supportedInterfaces": [
    {
      "url": "https://agent.example.com",
      "protocolBinding": "HTTP+JSON",
      "protocolVersion": "1.0"
    }
  ],
  "capabilities": {"streaming": false, "pushNotifications": false},
  "securitySchemes": {
    "bearer": {"httpAuthSecurityScheme": {"scheme": "Bearer"}}
  },
  "securityRequirements": [{"schemes": {"bearer": {"list": []}}}],
  "defaultInputModes": ["text/plain", "application/json"],
  "defaultOutputModes": ["application/json"],
  "skills": [
    {
      "id": "review-python",
      "name": "Review Python",
      "description": "Reviews Python code.",
      "tags": ["code-review", "python"]
    },
    {
      "id": "review-typescript",
      "name": "Review TypeScript",
      "description": "Reviews TypeScript code.",
      "tags": ["code-review", "typescript"]
    }
  ]
}
```

**任务（Task）。**工作单位,是生命周期的异步状态对象:`TASK_STATE_SUBMITTED`其他`TASK_STATE_WORKING`其他`TASK_STATE_COMPLETED`现在,`TASK_STATE_FAILED`现在,`TASK_STATE_CANCELED`△客户端发送一条消息,服务器创建该任务,客户端再轮询或订阅更新──

**交付物（Artifact）。**任务产出的结果类型:文本、结构化 JSON、图像、视频、音频──交付物品类型:每个部分携带`text`,我知道.`raw`,我知道.`url`或`data`之一,并可标明其`mediaType`让不同的人都是一样的公民.

**不透明生命周期（Opaque lifecycle）。**客户端看到状态转换与交付物品,实现可自由使用任何框架――

### /A2A 分工

- **MCP**智能体  工具――通过JSON-RPC对工具服务器读写,默认无状态――
- **A2A**智能体 智能体 其他协议,双方都有自己的推理智能体.

产量多智能体系统同时使用两者──A2A对等方在自身的一边调用MCP工具,分工使两个关注点清晰──

### 发现流程 (发现流)

```mermaid
sequenceDiagram
    participant C as 客户端
    participant S as 智能体服务器
    C->>S: GET /.well-known/agent-card.json
    S-->>C: 智能体卡片 JSON
    C->>S: POST /message:send (returnImmediately)
    S-->>C: task, TASK_STATE_SUBMITTED
    C->>S: GET /tasks/{id}
    S-->>C: TASK_STATE_WORKING
    C->>S: GET /tasks/{id}
    S-->>C: TASK_STATE_COMPLETED, artifacts
```

这些是HTTP+JSON 绑定路由,每次请求均携带`A2A-Version: 1.0`默认情况下,`SendMessage`任务进入终点状态或中断状态之前会阻,因此轮询客户端会设置`configuration.returnImmediately`立即回归任务.

也可流式处理:`POST /message:stream`返回服务器发送事件 服务器发送事件,先返回 `task`返回`statusUpdate`与`artifactUpdate`事件),而`/tasks/{id}:subscribe`用于重新连接运行中的任务.当任务进入终态时流关闭;不存在.`final`标志:

### 认证(作者)

支持三种常见模式:

- **持有者令牌（Bearer token）**                  `httpAuthSecurityScheme`或`oauth2SecurityScheme`
- **双向 TLS（mTLS）**组织相互证明身份`mtlsSecurityScheme`
- **API 密钥（API key）**查询参数或 Cookie 中的密钥`apiKeySecurityScheme`

认证要求在智能体卡片中声明:`securitySchemes`命名各方案,`securityRequirements`定义客户端必须满足哪些方案.

### 到2026年4月已经有150多个组织 (到2026年4月已有150多个组织)

企业采用推动A2A 扩张. 关键在于:A2A 成为企业智能体跨信任边界的方式. Google云为Vertex AI代理构建器 推出A2A 支持,微软代理框架也支持,多数主要框架(长图,人造AI、AutoGen) 提供A2A 适配器.

### 亚2亚的优势(亚2亚在哪里赢得)

- **跨组织调用。**公司智能体调用 B 公司智能体――没有A2A,每对都需要定制契约――
- **异构框架。**长图 智能体调用 CrewAI,再调用自定义 Python 智能体,A2A 统一接口──
- **类型化交付物。**视频结果、结构化 JSON、音频都是一等公民──
- **长任务。**不透明的生命周期+轮询使数小时任务容易处理.

### 们的困难场景

- **延迟敏感的微调用。**生命周期是异步的,不适合亚毫秒智能体间调调,应直接使用RPC.
- **进程内紧耦合智能体。**两者同处在一个Python进程中,A2A的HTTP往返过于繁重.
- **小团队。**规范有实际开销,纯内部智能体不必如此正式.

### 亚2A 与ACP、ANP、NLIP(A2A 与ACP,ANP,NLIP)

2024年~2026年出现了几个相关规范:

- **ACP**它们的范围更窄.
- **ANP**其他发现,去中心化优先.
- **NLIP**(Ecma自然语言交互协议,自然语言互动协议,2025年 12 月标准化):自然语言内容类型──

截至2026年4月,A2A是采用最多的对等协议.

```figure
sw-agent-card-discovery
```

## 动手实现(建立它)

`code/main.py`使用 `http.server`和 JSON,基于 1.0 HTTP+JSON 绑定实现最小A2A 服务器与客户端──服务器:

- 暴露`/.well-known/agent-card.json`没有任何
- 接收`POST /message:send`没有任何
- 管理任务状态,
- 通过`GET /tasks/{id}`返回交付物品.

客户端:

- 获取智能体卡片,
- 发送带`returnImmediately`关于这个消息,
- 询问直到完成,
- 读取交付物品.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

脚本在后台线程启动服务器,再运行客户端访问它.

## 实际应用 (使用它)

`outputs/skill-a2a-integrator.md`设计 A2A 集成:智能体卡片内容、任务模式、认证选择、流式或轮询──

## 交付成果(发送它)

检查清单:

- **固定规范版本。**现在,每一个人都在演.`supportedInterfaces`条目都声明其`protocolVersion`客户端则发送 `A2A-Version: 1.0`,我知道.
- **幂等任务创建。**重复提交 (网络重试) 应只产生一个任务.`messageId`重了
- **交付物模式。**声明智能体回归形状,消费者应验证.
- **限流 + 认证。**面向公网,应用标准网络安全措施.
- **失败任务进入死信。**随着时间检查模式,识别出现故障类型.

## 练习(练习)

1. 运行`code/main.py`确认客户端发现服务器并没有收到正确的交付物品.
2. 为服务器增加第二项技能 (如总结),更新智能体卡片,编写按任务类型选择技能的客户端──1.0 请中没有技能 字段,因此服务器根据消息的部分 进行路由──
3. 实现`POST /message:stream`服务器发送事件 服务器发送事件 应答 发送`task`发送`statusUpdate`事件),进入终态时关闭流.客户端需要改变什么?
4. 阅读A2A规范(https://a2a-protocol.org/latest/specification/），指出规范要求但演示未实现的三项内容。
5. 通过MCP与A2A卡片的发现相比`listTools`列举服务器能力――自定义智能体和能力探测之间有什么权衡?

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| A2A | “智能体到智能体” | 跨系统调用其他智能体的对等协议，Google 2025。 |
| 智能体卡片（Agent Card） | “智能体名片” | `/.well-known/agent-card.json` 中描述技能、`supportedInterfaces`、认证的 JSON。 |
| 任务（Task） | “工作单位” | 有生命周期的异步有状态对象，完成后产出交付物。 |
| 交付物（Artifact） | “结果” | 类型化输出：文本、结构化 JSON、图像、视频、音频，媒体是一等公民。 |
| 不透明生命周期（Opaque lifecycle） | “如何解决归智能体管” | 客户端看到状态转换，服务器自由选择框架/工具。 |
| 发现（Discovery） | “找到智能体” | `GET /.well-known/agent-card.json` 返回卡片。 |
| MCP 与 A2A（MCP vs A2A） | “工具与对等方” | MCP 纵向智能体 ↔ 工具，A2A 横向智能体 ↔ 智能体。 |
| ACP / ANP / NLIP | “兄弟协议” | 相邻规范，2026 年 A2A 采用最多。 |

## 延伸阅读(进一步阅读)

- [A2A 规范（A2A specification）](https://a2a-protocol.org/latest/specification/)标准规范
- [A2A v1.0.1 发布（release）](https://github.com/a2aproject/A2A/tree/v1.0.1)课程:本课遵循的带标签`docs/specification.md`与`specification/a2a.proto`
- [Google Developers Blog：A2A 公告（A2A announcement）](https://developers.googleblog.com/en/a2a-a-new-era-of-agent-interoperability/):2025 年 4 月发布文章
- [A2A GitHub 仓库（repo）](https://github.com/a2aproject/A2A)参考实现与SDK
- [Liu 等：智能体互操作协议综述（A Survey of Agent Interoperability Protocols）](https://arxiv.org/html/2505.02279v1)对于:MCP、ACP、A2A、ANP
