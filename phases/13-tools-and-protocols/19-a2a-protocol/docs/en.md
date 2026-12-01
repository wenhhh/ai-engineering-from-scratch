# A2A：智能体间协议（Agent-to-Agent Protocol）

> MCP 是智能体到工具。A2A（Agent2Agent）是智能体到智能体，是让不同框架构建、内部不透明的智能体协作的开放协议。Google 于 2025 年 4 月发布，2025 年 6 月捐赠给 Linux Foundation，2026 年 4 月达到 v1.0，获得包括 AWS、Cisco、Microsoft、Salesforce、SAP 和 ServiceNow 在内的 150 多家支持者。它吸收了 IBM 的 ACP，并加入 AP2 支付扩展。本课采用 A2A 1.0.1 线上字段名，介绍智能体卡片、任务生命周期和三种协议绑定。

**Type:** Build
**Languages:** Python (stdlib, Agent Card + Task harness)
**Prerequisites:** Phase 13 · 06（MCP 基础），Phase 13 · 08（MCP 客户端）
**Time:** ~75 分钟

## 学习目标（Learning Objectives）

- 区分智能体到工具（MCP）和智能体到智能体（A2A）的用例。
- 在 `/.well-known/agent-card.json` 发布包含技能和 `supportedInterfaces` 元数据的智能体卡片（Agent Card）。
- 走完任务（Task）生命周期：`TASK_STATE_SUBMITTED`、`TASK_STATE_WORKING`、`TASK_STATE_INPUT_REQUIRED`，以及终止状态 `TASK_STATE_COMPLETED`、`TASK_STATE_FAILED`、`TASK_STATE_CANCELED`、`TASK_STATE_REJECTED`。
- 使用每个部件仅包含 `text`、`raw`、`url` 或 `data` 其一的消息（Messages），并以制品（Artifacts）作为输出。

## 问题（The Problem）

客服智能体需要将报告撰写委托给专门的写作智能体。A2A 出现前的选项：

- 自定义 REST API。可行，但每种配对都是一次性集成。
- 共享代码库。要求两个智能体运行相同框架。
- MCP。不合适：MCP 用于调用工具，而不是让两个智能体在保留各自不透明内部推理的同时协作。

A2A 填补了空白。它将交互建模为一个智能体向另一个发送任务，具有生命周期、消息和制品。被调用智能体的内部状态保持不透明，调用方只看到任务状态转移和最终输出。

A2A 是“让跨框架智能体相互对话”的协议。它不替代 MCP，两者互补。

## 概念（The Concept）

### 智能体卡片（Agent Card）

每个符合 A2A 的智能体在 `/.well-known/agent-card.json` 发布卡片：

```json
{
  "name": "research-agent",
  "description": "Summarizes academic papers and drafts citations.",
  "version": "1.2.0",
  "supportedInterfaces": [
    {
      "url": "https://research.example.com/a2a",
      "protocolBinding": "JSONRPC",
      "protocolVersion": "1.0"
    }
  ],
  "capabilities": {"streaming": true, "pushNotifications": true},
  "securitySchemes": {
    "bearer": {"httpAuthSecurityScheme": {"scheme": "Bearer"}}
  },
  "securityRequirements": [{"schemes": {"bearer": {"list": []}}}],
  "defaultInputModes": ["text/plain"],
  "defaultOutputModes": ["text/markdown"],
  "skills": [
    {
      "id": "summarize_paper",
      "name": "Summarize a paper",
      "description": "Read a paper PDF and produce a 3-paragraph summary.",
      "tags": ["research", "summarization"],
      "inputModes": ["text/plain", "application/pdf"],
      "outputModes": ["text/markdown"]
    }
  ]
}
```

发现基于 URL：获取卡片，选择第一个 `protocolBinding` 与你的客户端兼容的 `supportedInterfaces` 条目，并枚举技能。输入和输出模式使用媒体类型（media types）。

### 已签名智能体卡片（Signed Agent Cards）

卡片可以携带 `signatures` 数组。每个条目都是基于卡片 RFC 8785 规范化 JSON（不含 `signatures` 字段）计算的 JWS（RFC 7515）。消费者以相同方式规范化卡片并验证，以防冒充。

### 任务生命周期（Task lifecycle）

```text
TASK_STATE_SUBMITTED
  -> TASK_STATE_WORKING
  -> TASK_STATE_COMPLETED | TASK_STATE_FAILED | TASK_STATE_CANCELED | TASK_STATE_REJECTED

TASK_STATE_WORKING
  -> TASK_STATE_INPUT_REQUIRED
  -> TASK_STATE_WORKING (the client sends a message with the same taskId)
```

客户端通过 `SendMessage` 发起，服务端创建任务。被调用智能体在状态间转移，客户端通过 `GetTask` 轮询，或通过 `SendStreamingMessage` 与 `SubscribeToTask` 经 SSE 流式接收。流携带 `statusUpdate` 和 `artifactUpdate` 事件，并在任务到达终止状态时关闭；不存在 `final` 标志。

### 消息与部件（Messages and Parts）

消息包含 `messageId`、`role`（`ROLE_USER` 或 `ROLE_AGENT`）以及一个或多个部件（Parts）。每个部件恰好包含一个内容字段，该字段名即其类型；不存在 `kind` 字段。

- `text`：普通内容。
- `raw`：文件字节（JSON 中为 base64 编码），通常附带 `filename` 和 `mediaType`。
- `url`：指向文件内容的链接。
- `data`：结构化 JSON 载荷，即被调用智能体的结构化输入。

示例：

```json
{
  "messageId": "msg-001",
  "role": "ROLE_USER",
  "parts": [
    {"text": "Summarize this paper."},
    {"raw": "...", "filename": "paper.pdf", "mediaType": "application/pdf"},
    {"data": {"targetLength": "3 paragraphs"}, "mediaType": "application/json"}
  ]
}
```

### 制品（Artifacts）

输出是制品，不是原始字符串。制品是有名称、有类型的输出：

```json
{
  "artifactId": "art-001",
  "name": "summary",
  "parts": [{"text": "...", "mediaType": "text/markdown"}]
}
```

制品可分块流式输出。每个 `artifactUpdate` 事件携带制品本身以及 `append` 和 `lastChunk`，由调用方累积。

### 三种协议绑定（Three protocol bindings）

1. **HTTP 上的 JSON-RPC 2.0**（`JSONRPC`）。请求使用 POST，流式输出使用 SSE。方法名为帕斯卡命名法（PascalCase）：`SendMessage`、`SendStreamingMessage`、`GetTask`、`ListTasks`、`CancelTask`、`SubscribeToTask`、`CreateTaskPushNotificationConfig`、`GetTaskPushNotificationConfig`、`ListTaskPushNotificationConfigs`、`DeleteTaskPushNotificationConfig` 以及 `GetExtendedAgentCard`。
2. **gRPC**（`GRPC`）。面向原生使用 gRPC 的企业环境，方法名相同。
3. **HTTP+JSON/REST**（`HTTP+JSON`）。资源 URL，例如 `POST /message:send` 和 `GET /tasks/{id}`。

三种绑定承载相同的数据模型。每个 `supportedInterfaces` 条目声明一种绑定及其 `protocolVersion`。客户端在每次请求上发送请求头 `A2A-Version: 1.0`，因为服务端会把没有该请求头的请求视为 0.3 版本。

```http
POST /a2a HTTP/1.1
Host: research.example.com
Content-Type: application/json
A2A-Version: 1.0

{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "SendMessage",
  "params": {
    "message": {
      "messageId": "msg-001",
      "role": "ROLE_USER",
      "parts": [{"text": "Summarize this paper."}]
    }
  }
}
```

### 保持不透明性（Opacity preservation）

核心设计原则是：被调用智能体的内部状态不透明。调用方看到任务状态和制品。被调用智能体的思维链、工具调用、子智能体委托全部不可见。这与工具调用透明的 MCP 不同。

理由是 A2A 让竞争者无需公开内部实现也能协作。A2A 可以表达“调用这个客服智能体”，而调用方不必知道它如何实现服务。

### 时间线（Timeline）

- **2025-04-09。** Google 宣布 A2A。
- **2025-06-23。** 捐赠给 Linux Foundation。
- **2025-08。** 吸收 IBM 的 ACP。
- **2025-09。** AP2 扩展（Agent Payments）发布。
- **2026-04。** v1.0 发布，支持组织超过 150 家。

### 与 MCP 的关系（Relationship to MCP）

| 维度 | MCP | A2A |
|-----------|-----|-----|
| 用例 | 智能体到工具 | 智能体到智能体 |
| 不透明性 | 透明工具调用 | 不透明内部推理 |
| 典型调用方 | 智能体运行时 | 另一个智能体 |
| 状态 | 工具调用结果 | 带生命周期的任务 |
| 授权 | OAuth 2.1（Phase 13 · 16） | 智能体卡片 `securitySchemes` + `securityRequirements` |
| 传输 | Stdio / Streamable HTTP | JSON-RPC / gRPC / HTTP+JSON |

想调用特定工具时使用 MCP。想将整个任务委托给另一个智能体时使用 A2A。许多生产系统同时使用两者：智能体的工具层用 MCP，协作层用 A2A。

```figure
a2a-task-lifecycle
```

## 实际应用（Use It）

`code/main.py` 实现最小 A2A 测试框架：写作智能体发布卡片，研究智能体向其发送包含 PDF 部件与文本指令部件的 `SendMessage` 请求，任务依次经过 `TASK_STATE_WORKING` → `TASK_STATE_INPUT_REQUIRED` → `TASK_STATE_WORKING` → `TASK_STATE_COMPLETED`，最后返回文本制品。全部使用标准库，以内存传输聚焦消息结构。

观察：

- 智能体卡片 JSON 结构。
- 服务端任务 id 分配和状态转移。
- 按所含内容字段区分类型的部件。
- 任务中途进入 `TASK_STATE_INPUT_REQUIRED` 的分支。
- 完成时返回制品。

## 交付（Ship It）

本课生成 `outputs/skill-a2a-agent-spec.md`。给定一个应可被其他智能体调用的新智能体，该技能生成智能体卡片 JSON、技能模式和端点蓝图。

## 练习（Exercises）

1. 运行 `code/main.py`。追踪完整任务生命周期，包括被调用智能体请求澄清时的 `TASK_STATE_INPUT_REQUIRED` 暂停。

2. 添加已签名智能体卡片。在 `signatures` 中放入一条 `alg` 设为 `HS256` 的 JWS 条目，对不含 `signatures` 字段的卡片规范 JSON 签名。编写验证器并确认卡片被修改时验证失败。

3. 使用 `SendStreamingMessage` 实现任务流式输出：写作智能体发出 `task`、三个 `artifactUpdate` 分块以及带 `TASK_STATE_COMPLETED` 的 `statusUpdate`，随后关闭流。调用方累积这些分块。

4. 设计包装 MCP 服务器的 A2A 智能体。将每个 MCP 工具映射到 A2A 技能。注意权衡：失去了哪些不透明性？

5. 阅读 A2A v1.0 公告，找出截至 2026 年 4 月尚未被任何框架实现的一项功能。提示：与多跳任务委托有关。

## 关键术语（Key Terms）

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| A2A | “智能体间协议” | 面向不透明智能体协作的开放协议 |
| 智能体卡片（Agent Card） | “`/.well-known/agent-card.json`” | 描述智能体技能和 `supportedInterfaces` 的已发布元数据 |
| 技能（Skill） | “可调用单元” | 智能体支持的具名操作，类似 MCP 工具 |
| 任务（Task） | “委托单元” | 带生命周期和最终制品的工作项 |
| 消息（Message） | “任务输入” | 携带部件（`text`、`raw`、`url`、`data`） |
| 部件（Part） | “类型化块” | 恰好包含 `text` / `raw` / `url` / `data` 之一及可选 `mediaType`，无 `kind` 字段 |
| 制品（Artifact） | “任务输出” | 完成时返回的具名、类型化输出 |
| AP2 | “智能体支付协议” | 构建于 A2A 之上的支付扩展；卡片签名属于核心 A2A（`signatures`） |
| 不透明性（Opacity） | “黑盒协作” | 被调用智能体的内部实现对调用方隐藏 |
| `TASK_STATE_INPUT_REQUIRED` | “任务暂停” | 智能体需要更多信息时的中断状态 |

## 延伸阅读（Further Reading）

- [a2a-protocol.org](https://a2a-protocol.org/latest/) - A2A 权威规范
- [a2aproject/A2A：GitHub](https://github.com/a2aproject/A2A) - 参考实现和 SDK
- [A2A v1.0.1 发布版本（A2A v1.0.1 release）](https://github.com/a2aproject/A2A/tree/v1.0.1)：本课遵循的带标签 `docs/specification.md` 与规范文件 `specification/a2a.proto`
- [Linux Foundation：A2A 启动新闻稿](https://www.linuxfoundation.org/press/linux-foundation-launches-the-agent2agent-protocol-project-to-enable-secure-intelligent-communication-between-ai-agents) - 2025 年 6 月治理权转移
- [Google Cloud：A2A 协议升级](https://cloud.google.com/blog/products/ai-machine-learning/agent2agent-protocol-is-getting-an-upgrade) - 路线图和合作伙伴进展
- [Google Dev：A2A 1.0 里程碑](https://discuss.google.dev/t/the-a2a-1-0-milestone-ensuring-and-testing-backward-compatibility/352258) - v1.0 发布说明和向后兼容指导
