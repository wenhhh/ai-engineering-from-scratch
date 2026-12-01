# serve api 与 serve chat

> `serve api` 是原生的控制平面，在 8080 端口提供会话管理与 SSE 运行流；`serve chat` 则是 OpenAI 兼容的子集接口，默认监听 8083 端口。

你的智能体文件在终端里运行良好，现在有一个网页和一个 CI 任务需要通过 HTTP 调用它。网页端希望实时接收轮次中的每一个事件，而 CI 任务只支持 OpenAI 对话格式。

学完本节后，你可以基于同一份智能体文件启动这两个服务、分别完成一轮请求并读懂事件流。

## 一份智能体文件，五种服务形态 {#s-serve-api-and-serve-chat-one-agent-file-five-servers}

`a2a`、`acp`、`api` 与 `mcp` 命令在 v1.23.4 迁入 `serve` 子命令下 {{rel-agent v1.23.4}}，随后 v1.53.0 又加入了 `chat` {{rel-agent v1.53.0}}。v1.149.0 的帮助文本列出了全部五种子命令 {{help-agent docker-agent serve}}。本部分将使用同一份极简文件依次演示这五种服务形态。其中唯一的智能体 `root` 对每条消息都只回复单词 pong：

```listing
title: 第 6.1 至 6.3 节共同使用的智能体文件
source: capture/fixtures/agents/pong.yaml
lang: yaml
---
version: "16"

agents:
  root:
    model: local
    description: Answers every message with the word pong.
    instruction: Reply with exactly the word pong and nothing else.

models:
  local:
    provider: dmr
    model: ai/qwen3:4b
    temperature: 0
```

## serve api：先建会话，再发起运行 {#s-serve-api-and-serve-chat-serve-api-a-session-then-a-run}

**serve api:** 通过带 Server-Sent Events（SSE）流式传输的 REST 风格 API 对外提供智能体服务的命令 {{docs-agent API Server}}。它默认监听 `127.0.0.1:8080`，若 `--auth-token` 为空则不启用鉴权 {{help-agent docker-agent serve api}}。`--max-request-size` 会对超过 1 MiB 的请求体返回 HTTP 413，而 `--session-workingdir-root` 用于限制新建会话的 `working_dir` 根目录 {{help-agent docker-agent serve api}}。

该命令对会话数据库的默认路径也有所不同。`serve api -s` 默认将 `session.db` 写入当前工作目录，而 `run`、`serve a2a` 与 `serve acp` 使用 `<data-dir>/session.db` {{help-agent docker-agent serve api}}（[冲突 C63](#s-ref-sources-and-the-conflicts-register)）。实录过程传入了 `-s work/api-session.db` 和 `--fake work/cassettes/23-api`，由预先录制的录像带提供模型响应（[实录输出](manuals/docker-sandboxes-101/capture/out/23-serve-api.log)）。

```listing
title: 列出智能体、创建会话并发起一次运行
source: capture/out/23-api.http
lang: http
note: 省略了 ping 交互、末尾的会话读取、Host 与 Date 请求头以及会话对象中的大部分字段。
---
GET /api/agents HTTP/1.1
…
    "name": "pong",
    "description": "Answers every message with the word pong.",
    "multi": false
…
POST /api/sessions HTTP/1.1
…
{}
…
  "id": "<uuid>",
  "origin": "run",
…
  "tools_approved": false,
…
POST /api/sessions/<uuid>/agent/pong HTTP/1.1
…
Accept: text/event-stream
…
      "role": "user",
      "content": "ping"
…
HTTP/1.1 200 OK
…
Content-Type: text/event-stream
```

路径中的智能体标识符是去掉 `.yaml` 后的文件名，即 `pong`；而在事件流内部，智能体名称则为 `root` {{docs-agent API Server}}。发起运行的请求体是一个 `messages` 数组，可附带可选的 `model` 字段，用于在该会话中覆盖该智能体的模型 {{docs-agent API Server}}。新建会话带有 `tools_approved: false`。此时若触发工具调用，服务端会发出 `tool_call_confirmation` 事件，客户端需通过 `POST /api/sessions/:id/resume` 响应 {{docs-agent API Server}}。

## 运行事件流 {#s-serve-api-and-serve-chat-the-run-stream}

```listing
title: 单轮运行产生的十个 SSE 帧
source: capture/out/23-api-run.sse
lang: sse
note: token_usage 帧中的 usage 对象已节略；实录套件在落盘前过滤掉了推理帧。
---
data: {"agent_name": "root", "available_agents": [{"description": "Answers every message with the word pong.", "model": "ai/qwen3:4b", "name": "root", "provider": "dmr"}], "current_agent": "root", "timestamp": "<ts>", "type": "team_info"}
data: {"agent_name": "root", "available_tools": 0, "loading": false, "timestamp": "<ts>", "type": "toolset_info"}
data: {"message": "ping", "session_id": "<uuid>", "session_position": 0, "timestamp": "<ts>", "type": "user_message"}
data: {"agent_name": "root", "session_id": "<uuid>", "timestamp": "<ts>", "type": "stream_started"}
data: {"agent_name": "root", "available_tools": 0, "loading": false, "timestamp": "<ts>", "type": "toolset_info"}
data: {"agent_name": "root", "description": "Answers every message with the word pong.", "model": "dmr/ai/qwen3:4b", "timestamp": "<ts>", "type": "agent_info"}
data: {"agent_name": "root", "content": "pong", "message_id": "<uuid>", "session_id": "<uuid>", "timestamp": "<ts>", "type": "agent_choice"}
data: {"agent_name": "root", "session_id": "<uuid>", "timestamp": "<ts>", "type": "message_added"}
data: {"agent_name": "root", "session_id": "<uuid>", "timestamp": "<ts>", "type": "token_usage", …}
data: {"agent_name": "root", "finish_reason": "stop", "reason": "normal", "session_id": "<uuid>", "timestamp": "<ts>", "type": "stream_stopped"}
```

文档列出了从 `stream_started` 到 `error` 的八种事件类型 {{docs-agent API Server}}。实录结果在此基础上还包含另外六种：`team_info`、`toolset_info`、`user_message`、`agent_info`、`message_added` 和 `token_usage`。由于 pong 智能体没有配置任何工具，流中没有出现 `tool_call` 帧。该实录文件的最后一个请求回读了整条会话，其中持久化保存的助手消息在正文旁一并保留了模型的 `reasoning_content`（[实录输出](manuals/docker-sandboxes-101/capture/out/23-api.http)）。[图](#fig-6-1) 绘制了完整的交互过程。

```figure
id: fig-6-1
kind: sequence
title: 一次 serve api 会话与一次流式运行
claim: 先创建并持久化会话，随后对智能体路径发起一次 POST，即可以 SSE 帧的形式返回从 team_info 到 stream_stopped 的完整轮次。
caption: 请自上而下阅读。实线深色箭头表示请求，虚线深色箭头表示响应；靛蓝色点线箭头表示 SSE 帧，青色箭头表示会话落盘，梅红色箭头表示由录像带应答的模型调用。来自 capture/out/23-api.http 与 23-api-run.sse。
```

一次运行对应一次请求，而会话本身在请求结束后依然存活。`/steer` 可向正在进行的轮次注入消息，`/followup` 可将后续消息排入队列（支持可选的 `Idempotency-Key`），`/fork` 则可将某条会话复制到指定的用户消息为止 {{docs-agent API Server}}。`GET /api/sessions/:id/events` 提供会话级事件流，支持通过 `Last-Event-ID` 或 `?since=` 断点续传 {{docs-agent API Server}}。交互式命令 `docker-agent run --listen ADDR` 提供完全相同的控制平面，但请求体上限固定为 1 MiB 且不支持 `--auth-token`。帮助文本并未列出该标志，每次以此模式运行时都会写入 `<data-dir>/runs/<pid>.json` 供外部发现 {{docs-agent API Server}}。

## serve chat：OpenAI 兼容子集 {#s-serve-api-and-serve-chat-serve-chat-the-openai-compatible-subset}

**serve chat:** 通过兼容 OpenAI 的 `/v1/chat/completions` 与 `/v1/models` 接口提供智能体服务的命令 {{help-agent docker-agent serve chat}}。其模型 ID 使用智能体名称，因此实录中列出的是文件内部定义的 `root`，而 `serve api` 使用的是文件名 `pong`。

```listing
title: 模型列表、单次补全以及缺少令牌时的响应
source: capture/out/23-chat.http
lang: http
note: 省略了部分请求头、ID、时间戳与 usage 对象。
---
GET /v1/models HTTP/1.1
…
Authorization: Bearer m101-chat-key
…
      "id": "root",
…
      "owned_by": "docker-agent",
…
POST /v1/chat/completions HTTP/1.1
…
        "role": "assistant",
        "content": "pong"
…
HTTP/1.1 401 Unauthorized
…
    "message": "missing or invalid bearer token",
```

默认情况下该服务端不保存会话状态，因此每次请求都必须携带完整对话历史。`--conversations-max` 会按 `X-Conversation-Id` 缓存最多 N 段对话，而 `--conversation-ttl` 会在 30 分钟后淘汰过期缓存 {{help-agent docker-agent serve chat}}。失败的轮次不会改动已缓存的对话，因此客户端可以用同一 ID 重试 {{docs-agent Chat Server}}。若请求体设置 `stream: true`，响应将以 SSE 流的形式逐段发送 `chat.completion.chunk` 增量 {{docs-agent Chat Server}}。`--max-idle-runtimes` 为每个智能体保留 4 个空闲运行时，`--request-timeout` 将单次请求（含模型调用与工具调用）限制在 5 分钟以内 {{help-agent docker-agent serve chat}}。若监听非回环地址，必须设置 `--api-key`、`--api-key-env` 或 `--insecure-no-auth` {{docs-agent Chat Server}}。

| | `serve api` | `serve chat` |
|---|---|---|
| 默认地址 | `127.0.0.1:8080` | `127.0.0.1:8083` |
| 令牌标志 | `--auth-token` | `--api-key` 或 `--api-key-env` |
| 实录中的智能体 ID | `pong`（文件名） | `root`（智能体名） |
| 状态存储 | 保存在 `-s` 指定的库中，默认 `session.db` | 无状态，或按 `X-Conversation-Id` 缓存 |
| 工具审批 | 触发 `tool_call_confirmation`，随后调用 `resume` | `--safety`，默认 `restricted` {{docs-agent Chat Server}} |
| 录像带支持 | `--fake` 与 `--record` | 无 |

```takeaways
- 需要让客户端接收工具确认与全部事件流时，使用 `serve api`。
- 客户端仅支持 OpenAI 对话格式时，使用 `serve chat`。
- 启动 `serve api` 时显式传入 `-s`，否则它会在当前目录创建 `session.db`。
- 将任一服务绑定到非回环地址前，务必先配置访问令牌。
```

Sources: help-agent docker-agent serve, serve api, serve chat (research/sources/help-docker-agent.md); docs-agent API Server, Chat Server (research/sources/docs-docker-agent.md); rel-agent v1.23.4, v1.53.0 (research/sources/docker-agent-CHANGELOG.md); research/conflicts-register.md 第 C63 条; research/plan.md 第 6 部分; capture/README.md; capture/fixtures/agents/pong.yaml; capture/out/23-serve-api.log, 23-api.http, 23-api-run.sse, 23-chat.http
