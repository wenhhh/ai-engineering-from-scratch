---
id: a2a
title: A2A 协议
code: AP
subtitle: A2A 1.0.1 的名片、消息、任务、状态、三种绑定、错误码与 0.3 兼容层。事实均出自手册。
hue: 200
sources: manuals/a2a-101
source_hash: ad21d385000c4e28
---

## 协议架构
type: architecture
from: manuals/a2a-101/sections/1-1-what-a2a-standardizes.md, manuals/a2a-101/sections/2-1-agentcard-fields.md, manuals/a2a-101/sections/2-2-discovery-and-supported-interfaces.md, manuals/a2a-101/sections/5-1-json-rpc.md, manuals/a2a-101/sections/5-2-http-json.md, manuals/a2a-101/sections/7-2-a-server.md

```arch
node | planner | 1,1 | 规划器 | 客户端，读取名片 | client
node | card | 1,2 | AgentCard | /.well-known/agent-card.json | client
node | jsonrpc | 2,1 | JSON-RPC | /a2a/jsonrpc | process
node | handler | 3,1 | 处理器 | 先校验再执行 | process
node | rest | 3,2 | HTTP+JSON | /a2a/rest | process
node | store | 4,1 | 任务存储 | 记录每个任务 | store
edge | planner | card | GET
edge | planner | jsonrpc | POST
edge | jsonrpc | handler | 方法
edge | rest | handler | 路由
edge | handler | store | 任务
```

## 发送与读取任务
type: task-table
from: manuals/a2a-101/sections/2-2-discovery-and-supported-interfaces.md, manuals/a2a-101/sections/4-1-send-message.md, manuals/a2a-101/sections/5-1-json-rpc.md, manuals/a2a-101/sections/5-4-version-and-extension-headers.md, manuals/a2a-101/capture/out/01-agent-cards.http

| 任务 | 代码 |
|---|---|
| 读取智能体名片 | `GET /.well-known/agent-card.json HTTP/1.1` |
| 发送单条消息 | `"method": "SendMessage"` 发送至 `/a2a/jsonrpc` |
| 发送协议版本 | `A2A-Version: 1.0` |
| 发送并立即返回 | 在 `configuration` 中设置 `"returnImmediately": true` |
| 打开流式传输 | `"method": "SendStreamingMessage"` |

## HTTP+JSON 命令
type: command-table
from: manuals/a2a-101/sections/5-2-http-json.md, manuals/a2a-101/sections/4-4-cancel-task-and-terminal-states.md, manuals/a2a-101/capture/out/16-rest-binding.http

| 命令 | 作用 |
|---|---|
| `POST /a2a/rest/message:send` | 发送消息，响应为任务或消息。 |
| `POST /a2a/rest/tasks/<task id>:cancel` | 请求服务端终止尚未进入终态的任务。 |
| `GET /.well-known/agent-card.json` | 从熟知路径读取智能体名片。 |
| `POST /a2a/rest/tasks/<task id>:cancel` | 若任务已处于终态，则返回任务错误。 |

## 设置与默认值
type: defaults
from: manuals/a2a-101/sections/4-1-send-message.md, manuals/a2a-101/sections/4-3-get-task-and-list-tasks.md, manuals/a2a-101/sections/2-1-agentcard-fields.md, manuals/a2a-101/sections/5-4-version-and-extension-headers.md

| 设置 | 默认值 | 说明 |
|---|---|---|
| `returnImmediately` | false | 发送请求默认等待直到进入终态或中断态 |
| `historyLength` | unset | 由服务端决定返回多少历史记录；`0` 表示不返回历史 |
| `pageSize` | 50 | `ListTasks` 的最大值为 100 |
| `includeArtifacts` | false | 列表结果默认不包含产出物（Artifact） |
| `A2A-Version` | 1.0 | 每次请求必填，不带补丁版本号 |

## 三种绑定对比
type: comparison
from: manuals/a2a-101/sections/5-1-json-rpc.md, manuals/a2a-101/sections/5-2-http-json.md, manuals/a2a-101/sections/5-3-grpc.md, manuals/a2a-101/sections/5-5-errors.md, manuals/a2a-101/sections/5-4-version-and-extension-headers.md

| 维度 | JSON-RPC | HTTP+JSON | gRPC |
|---|---|---|---|
| 操作命名方式 | `method`，如 `SendMessage` | 路由，如 `POST /message:send` | `A2AService` 中的 `SendMessage` RPC |
| 发送目标 | 单一 URL，套件中为 `/a2a/jsonrpc` | 每个操作对应一条路由 | 基于 TLS HTTP/2 的 `lf.a2a.v1.A2AService` |
| 流式帧格式 | 包含完整 JSON-RPC 响应的 `data:` 行 | 仅包含 `StreamResponse` 的 `data:` 行 | `StreamResponse` 服务端流式 RPC |
| `TaskNotFoundError` | HTTP 200 返回 `-32001` | HTTP 404 | `NOT_FOUND` |
| 版本请求头 | `A2A-Version` 请求头 | `A2A-Version` 请求头 | `a2a-version` 元数据键 |

## 任务状态
type: concepts
from: manuals/a2a-101/sections/3-4-task-and-task-state.md, manuals/a2a-101/sections/4-2-input-required-and-auth-required.md, manuals/a2a-101/sections/4-4-cancel-task-and-terminal-states.md

- **活跃态**: `TASK_STATE_SUBMITTED` 与 `TASK_STATE_WORKING`，表示智能体仍在执行中。
- **中断态**: `TASK_STATE_INPUT_REQUIRED` 与 `TASK_STATE_AUTH_REQUIRED`，表示任务正在等待你的后续输入或授权。
- **终态**: `TASK_STATE_COMPLETED`、`TASK_STATE_FAILED`、`TASK_STATE_CANCELED`、`TASK_STATE_REJECTED`，此后任务状态不再改变。
- **TASK_STATE_UNSPECIFIED**: 套件从不发送该值，应将其视为错误。

## 单任务逐步流程
type: flow
from: manuals/a2a-101/sections/1-1-what-a2a-standardizes.md, manuals/a2a-101/sections/3-1-message.md, manuals/a2a-101/sections/4-1-send-message.md, manuals/a2a-101/sections/4-2-input-required-and-auth-required.md, manuals/a2a-101/sections/4-3-get-task-and-list-tasks.md

1. **客户端**: 发送阻塞式 `SendMessage`，附带新 `messageId` 且不带 `taskId`。
2. **服务端**: 创建任务并生成 `taskId` 与 `contextId`。
3. **智能体**: 停在 `TASK_STATE_INPUT_REQUIRED`，调用返回携带提问的任务。
4. **客户端**: 用相同的 `taskId` 和 `contextId` 发送第二条 `SendMessage` 作答。
5. **服务端**: 返回同一任务，状态为 `TASK_STATE_COMPLETED` 并附带产出物。
6. **客户端**: 使用 `taskId` 调用 `GetTask`，再次读取已存储的任务。

## JSON-RPC 请求示例
type: annotated-code
lang: bash
from: manuals/a2a-101/sections/5-1-json-rpc.md, manuals/a2a-101/sections/3-1-message.md, manuals/a2a-101/sections/5-4-version-and-extension-headers.md, manuals/a2a-101/capture/out/02-message-reply.http

```bash
curl -s http://localhost:41242/a2a/jsonrpc \  # 所有操作共用单一 URL
  -H 'Content-Type: application/json' \  # JSON 请求体
  -H 'A2A-Version: 1.0' \  # 每次请求必填
  -d '{
    "jsonrpc": "2.0",  # 信封版本，恒为 2.0
    "id": 1,  # 响应会原样回传此 id
    "method": "SendMessage",  # PascalCase 操作名
    "params": {"message": {
      "messageId": "d95bafc8-f2a4-427b-9cf4-bb99f4bea973",  # 由客户端生成
      "role": "ROLE_USER",  # 客户端恒发送 ROLE_USER
      "parts": [{"text": "What languages can you review?"}]  # 至少包含一个 part
    }}
  }'
```

## 故障排查
type: troubleshooting
from: manuals/a2a-101/sections/5-4-version-and-extension-headers.md, manuals/a2a-101/sections/5-5-errors.md, manuals/a2a-101/sections/4-4-cancel-task-and-terminal-states.md, manuals/a2a-101/sections/7-4-from-0-3-to-1-0.md, manuals/a2a-101/sections/3-5-context-id.md

| 症状 | 原因 | 修复 |
|---|---|---|
| 每次调用都返回 `-32009` | 缺少 `A2A-Version` 请求头 | 发送 `A2A-Version: 1.0` |
| 使用 `message/send` 返回 `-32601` | 这是 0.3 版方法名 | 改用 `SendMessage` |
| 对已完成任务操作返回 `-32004` | 任务已进入终态 | 在同一上下文中携带 `referenceTaskIds` 新建任务 |
| 推送配置调用返回 `-32003` | 名片未声明 `pushNotifications` 标志 | 调用前先读取名片确认能力 |
| 返回 `-32602` 及 `BadRequest` 详情 | 缺少 `message.messageId` | 为每条消息生成唯一 `messageId` |
| 返回 `-32001` 或 HTTP 404 | ID 未知、已清理或被隐藏 | 核对 ID 后停止重试 |

## 常见问题
type: qa
from: manuals/a2a-101/sections/4-1-send-message.md, manuals/a2a-101/sections/3-1-message.md, manuals/a2a-101/sections/3-3-artifact-and-chunks.md, manuals/a2a-101/sections/6-1-security-schemes-and-in-task-authorization.md

- **为什么发送调用会阻塞等待？** `returnImmediately` 默认为 false，调用会保持等待直到任务进入终态或中断态。
- **任务结果存放在哪里？** 存放在 `artifacts` 中；普通消息不应承载任务输出。
- **为什么查询他人任务时也返回 `TaskNotFoundError`？** 规范禁止暴露其他调用方资源是否存在。

## 实用提示
type: tips
from: manuals/a2a-101/sections/3-1-message.md, manuals/a2a-101/sections/3-2-part.md, manuals/a2a-101/sections/4-3-get-task-and-list-tasks.md, manuals/a2a-101/sections/2-2-discovery-and-supported-interfaces.md

- 为每条新消息生成新的 `messageId`，仅在重试时复用。
- 客户端发送 `ROLE_USER`，服务端发送 `ROLE_AGENT`。
- 仅检查状态时将 `historyLength` 设为 0。
- 调用可选能力前先读取名片并检查能力标志。
