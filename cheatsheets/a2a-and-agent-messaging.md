---
id: a2a-and-agent-messaging
title: A2A 与智能体通信协议
code: A2
subtitle: 并列对比 MCP、A2A、ACP、ANP 与 FIPA-ACL；涵盖名片、任务、报文名称及常见故障（A2A 1.0.1）。
hue: 165
sources: phases/13-tools-and-protocols/19-a2a-protocol, phases/16-multi-agent-and-swarms/02-fipa-acl-heritage, phases/16-multi-agent-and-swarms/03-communication-protocols, phases/16-multi-agent-and-swarms/12-a2a-protocol
source_hash: 67d717f0e4fbfde7
---

## 四种协议横向对比
type: comparison
span: 2
from: phases/16-multi-agent-and-swarms/03-communication-protocols/docs/en.md

| 对比维度 | MCP | A2A | ACP | ANP |
|---|---|---|---|---|
| 核心定位 | 智能体到工具 | 智能体到智能体 | 智能体到智能体 | 智能体到智能体 |
| 规范格式 | JSON-RPC | JSON-RPC / REST / gRPC | OpenAPI 3.1 (REST) | JSON-RPC |
| 服务发现 | 工具列表 | `/.well-known/agent-card.json` | `GET /agents`、`/.well-known/agent.yml` | `/.well-known/agent-descriptions` |
| 身份认证 | 隐式（本地） | 安全方案（OAuth、mTLS） | 服务端级别 | W3C DID（`did:wba`）与端到端加密 |
| 审计追踪 | 无 | 基础（任务历史） | TrajectoryMetadata | 未作正式规定 |
| 流式传输 | 无 | SSE | SSE | 与传输层无关 |
| 独特能力 | 工具模式定义 | 智能体名片与技能声明 | 轨迹审计链路 | 元协议协商 |
| 当前状态 | 稳定 | 稳定（v1.0） | 正并入 A2A | 积极开发中 |

## 各协议适用场景
type: concepts
from: phases/16-multi-agent-and-swarms/03-communication-protocols/docs/en.md, phases/13-tools-and-protocols/19-a2a-protocol/docs/en.md, phases/16-multi-agent-and-swarms/12-a2a-protocol/docs/en.md

- **MCP**: 需要调用特定工具时使用，面向智能体到工具的交互。
- **A2A**: 需要将完整任务委派给另一个智能体时使用。
- **A2A + ACP 模式**: 需要满足合规要求的轨迹审计追踪时使用。
- **ANP + A2A**: 智能体位于组织外部且无共享基础设施时使用。
- **A2A + 消息代理**: 外部智能体运行在共享基础设施上时使用。
- **直接 RPC**: 延迟敏感的微调用场景；A2A 的生命周期本质为异步。
- **无需协议**: 当智能体彼此无需通信时不要强行引入协议。

## HTTP+JSON 上的 A2A 调用
type: architecture
from: phases/16-multi-agent-and-swarms/12-a2a-protocol/docs/en.md, phases/16-multi-agent-and-swarms/12-a2a-protocol/code/main.py

```arch
node | client | 1,1 | 客户端智能体 | 发送 A2A-Version: 1.0 | client
node | card | 2,1 | 智能体名片 | /.well-known/agent-card.json | store
node | send | 1,2 | POST /message:send | returnImmediately | process
node | store | 2,2 | TaskStore | 状态与产出物 | store
node | poll | 3,2 | GET /tasks/{id} | 轮询直至终态 | process
edge | client | card | 发现
edge | client | send | 消息
edge | send | store | 创建任务
edge | store | poll | 任务
```

## 带暂停的任务生命周期
type: flow
from: phases/13-tools-and-protocols/19-a2a-protocol/docs/en.md, phases/13-tools-and-protocols/19-a2a-protocol/code/main.py, phases/16-multi-agent-and-swarms/03-communication-protocols/docs/en.md

1. **客户端**: 发送不带 `taskId` 的 `SendMessage`，服务端创建任务。
2. **服务端**: 状态先置为 `TASK_STATE_SUBMITTED`，随后转为 `TASK_STATE_WORKING`。
3. **服务端**: 若缺少数据，则置为 `TASK_STATE_INPUT_REQUIRED` 并附带 `ROLE_AGENT` 消息。
4. **客户端**: 携带相同 `taskId` 与 `data` 部分发送新消息。
5. **服务端**: 回到 `TASK_STATE_WORKING` 并追加产出物（Artifact）。
6. **服务端**: 置为 `TASK_STATE_COMPLETED`；终态不可再变更。
7. **客户端**: 后续追问在同一 `contextId` 下创建新任务。

## 线上的 A2A 任务操作
type: task-table
span: 2
from: phases/13-tools-and-protocols/19-a2a-protocol/docs/en.md, phases/16-multi-agent-and-swarms/12-a2a-protocol/docs/en.md, phases/16-multi-agent-and-swarms/12-a2a-protocol/code/main.py

| 任务 | 代码 |
|---|---|
| 发现智能体 | `GET /.well-known/agent-card.json` |
| 发送并等待结果（JSON-RPC） | `"method": "SendMessage"` |
| 发送并立即返回（HTTP+JSON） | `POST /message:send` 配合 `configuration.returnImmediately` |
| 轮询任务状态 | `GetTask` 或 `GET /tasks/{id}` |
| 通过 SSE 流式接收任务 | `SendStreamingMessage` 或 `POST /message:stream` |
| 重新挂接运行中任务 | `SubscribeToTask` 或 `/tasks/{id}:subscribe` |
| 取消或列举任务 | `CancelTask`、`ListTasks` |
| 运行示例服务端与客户端 | `python3 code/main.py` |

## Agent Card 与 Message 结构
type: annotated-code
lang: json
from: phases/13-tools-and-protocols/19-a2a-protocol/docs/en.md

```json
{"name": "research-agent", "version": "1.2.0",
 "supportedInterfaces": [{"url": "<url>",           // 选择首个支持使用的绑定
   "protocolBinding": "JSONRPC", "protocolVersion": "1.0"}],
 "capabilities": {"streaming": true, "pushNotifications": true},
 "securitySchemes": {"bearer": {"httpAuthSecurityScheme": {"scheme": "Bearer"}}},
 "securityRequirements": [{"schemes": {"bearer": {"list": []}}}],
 "defaultInputModes": ["text/plain"],               // 媒体类型
 "skills": [{"id": "summarize_paper", "tags": ["research"]}]}
{"messageId": "msg-001", "role": "ROLE_USER",       // 或 ROLE_AGENT
 "parts": [{"text": "Summarize this paper."},       // 每个 Part 仅含一个内容字段
   {"raw": "...", "filename": "paper.pdf", "mediaType": "application/pdf"},
   {"data": {"targetLength": "3 paragraphs"}}]}     // 不含 kind 字段
```

## 默认值与关键数字
type: defaults
from: phases/13-tools-and-protocols/19-a2a-protocol/docs/en.md, phases/16-multi-agent-and-swarms/12-a2a-protocol/docs/en.md, phases/16-multi-agent-and-swarms/12-a2a-protocol/code/main.py, phases/16-multi-agent-and-swarms/03-communication-protocols/docs/en.md

| 设置 | 默认值 | 说明 |
|---|---|---|
| `A2A_VERSION` | "1.0" | 每次请求发送 `A2A-Version: 1.0` |
| 缺少 `A2A-Version` 请求头 | 0.3 | 服务端按 0.3 版解析请求 |
| `returnImmediately` | False | `SendMessage` 阻塞直至进入终态或中断态 |
| `A2A_MEDIA_TYPE` | "application/a2a+json" | HTTP+JSON 绑定的内容类型 |
| `PORT` | 8765 | 第 16.12 课示例服务端端口 |
| ANP 协议协商 | max 10 rounds | 超过上限后超时终止 |

## FIPA-ACL 历史传承
type: comparison
from: phases/16-multi-agent-and-swarms/02-fipa-acl-heritage/docs/en.md

| 现代规范 | FIPA 对应物 | 保留要素 | 舍弃要素 |
|---|---|---|---|
| MCP `tools/call` | `request` | 意图、关联 ID | 形式语义、本体论 |
| MCP `resources/read` | `query-ref` | 意图、关联 ID | 形式化语义 |
| A2A 任务生命周期 | contract-net + request-when | 异步生命周期 | 完备性保证 |
| A2A 流式事件 | subscribe/notify | 异步推送 | 类型化谓词订阅 |
| NLIP | 自然语言内容 | 原生适配大模型 | 严格模式 |

## 故障排查
type: troubleshooting
from: phases/13-tools-and-protocols/19-a2a-protocol/code/main.py, phases/16-multi-agent-and-swarms/12-a2a-protocol/code/main.py, phases/16-multi-agent-and-swarms/03-communication-protocols/docs/en.md, phases/16-multi-agent-and-swarms/02-fipa-acl-heritage/docs/en.md, phases/16-multi-agent-and-swarms/12-a2a-protocol/docs/en.md

| 症状 | 原因 | 修复 |
|---|---|---|
| JSON-RPC 错误 `-32009` | 缺少或写错 `A2A-Version` | 发送 `A2A-Version: 1.0` |
| JSON-RPC 错误 `-32601` | 未知方法名 | 使用 `SendMessage` 等 PascalCase 名称 |
| HTTP 400 `VERSION_NOT_SUPPORTED` | HTTP+JSON 请求缺少版本头 | 为每次请求添加版本请求头 |
| HTTP 404 `TASK_NOT_FOUND` | `GET /tasks/{id}` 的任务 ID 未知 | 使用 `task` 响应中返回的 ID |
| 任务完成后更新丢失 | 任务进入终态后不可变 | 生成事件前先检查是否已达终态 |
| 名片更新后数据解析错乱 | 版本间模式漂移 | 对技能与输出模式进行版本管理 |
| 同词异义导致动作出错 | 缺少本体约束引发语义漂移 | 为 `content` 添加 JSON Schema 并使用强类型产出物 |
| 50 个智能体并发打满 `GET /agents` | 服务发现惊群效应 | 使用带 TTL 的缓存保存智能体名片 |

## 缩写词表
type: glossary
from: phases/16-multi-agent-and-swarms/03-communication-protocols/docs/en.md, phases/16-multi-agent-and-swarms/02-fipa-acl-heritage/docs/en.md, phases/16-multi-agent-and-swarms/12-a2a-protocol/docs/en.md

- **A2A**: Agent2Agent，基于智能体名片与任务的对等协议。
- **ACP**: Agent Communication Protocol，带 TrajectoryMetadata 的 REST 通信协议。
- **ANP**: Agent Network Protocol，采用 `did:wba` 身份与 HPKE 端到端加密。
- **DID**: 去中心化标识符（Decentralized Identifier），智能体自有域名上的 W3C 身份标识。
- **NLIP**: Ecma 自然语言交互协议，面向自然语言内容类型。
- **FIPA**: 智能物理智能体基金会（Foundation for Intelligent Physical Agents），于 2000 年标准化 ACL。
- **ACL**: 智能体通信语言，由言语行为（Performative）、内容与元数据构成。
- **KQML**: 知识查询与操作语言（1993 年），FIPA 的前身。

## 常见问题
type: qa
from: phases/13-tools-and-protocols/19-a2a-protocol/docs/en.md, phases/16-multi-agent-and-swarms/12-a2a-protocol/docs/en.md, phases/16-multi-agent-and-swarms/03-communication-protocols/docs/en.md, phases/16-multi-agent-and-swarms/02-fipa-acl-heritage/docs/en.md

- **调用方在 A2A 中能看到什么？** 只能看到任务状态与产出物，被调用智能体的内部实现保持不透明。
- **如何防止重试产生重复任务？** 基于客户端提供的 `messageId` 进行去重。
- **智能体名片如何签名？** 在 `signatures` 字段中对不含 `signatures` 的 RFC 8785 规范化 JSON 生成 JWS 签名。
- **ACP 额外增加了什么？** 每个分片可携带 `tool_name`、`tool_input` 与 `tool_output` 元数据。
- **DID 获取失败时应放行还是拒绝？** 按最小信任原则做故障关闭（Fail closed）。
- **哪些 FIPA 协议值得迁移？** Contract Net、Subscribe/Notify 与 Request-When。
