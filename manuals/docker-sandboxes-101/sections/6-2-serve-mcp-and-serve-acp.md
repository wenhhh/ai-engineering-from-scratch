# serve mcp 与 serve acp

> `serve mcp` 通过 stdio 或 8081 端口的流式 HTTP 将每个智能体暴露为一个 MCP 工具；`serve acp` 则通过 stdio 与编辑器使用 Agent Client Protocol 通信。

你的 MCP 客户端已经能够调用工具，你的编辑器也已经可以与编码智能体对话，但两者都无法直接读取智能体文件。`serve mcp` 负责把智能体包装成前者可用的工具，`serve acp` 则把它变成后者可接入的编辑器智能体。

学完本节后，你可以将智能体作为 MCP 工具提供服务、查看其 Schema，并从编辑器打开一个 ACP 会话。

## serve mcp：一个智能体，一个工具 {#s-serve-mcp-and-serve-acp-serve-mcp-one-agent-one-tool}

**serve mcp:** 启动一个通过 Model Context Protocol（MCP）对外提供智能体服务的服务器，默认采用 stdio 传输 {{help-agent docker-agent serve mcp}}。传入 `--http` 会切换为监听在 `127.0.0.1:8081` 的流式 HTTP（Streamable HTTP）。若未指定 `-a`，团队文件中的每个智能体都会各自暴露为一个独立工具；仅暴露单个智能体时，可通过 `--tool-name` 重命名工具 {{help-agent docker-agent serve mcp}}。

`--attach` 可挂载一个正在运行的 TUI 会话（通过 PID、地址或会话 ID 查找）。`--mcp-keepalive` 仅在 stdio 模式下生效，而 `--auth-token`、`--insecure-no-auth` 与 `--safety` 仅在 `--http` 模式下有效 {{help-agent docker-agent serve mcp}}。在 HTTP 模式下，安全策略默认设为 `restricted` {{docs-agent MCP Mode}}。

实录运行了 `serve mcp fixtures/agents/pong.yaml --http --listen 127.0.0.1:8081 --tool-name pong`，沿用 [serve api 与 serve chat](#s-serve-api-and-serve-chat) 中的同一份智能体文件：

```listing
title: 针对 /mcp 的 initialize、tools/list 与 tools/call 交互
source: capture/out/23-mcp.http
lang: http
note: 省略了请求头、客户端信息与 notifications/initialized 交互；tools/list 响应行在工具定义内部截断。
---
POST /mcp HTTP/1.1
…
  "method": "initialize",
  "params": {
    "protocolVersion": "2026-07-28",
…
Content-Type: text/event-stream
…
event: message
data: {"jsonrpc":"2.0","id":1,"result":{"capabilities":{"logging":{},"tools":{"listChanged":true}},"protocolVersion":"2025-11-25","serverInfo":{"name":"docker agent","version":"v1.149.0"}}}
…
data: {"jsonrpc":"2.0","id":2,"result":{"ttlMs":0,"cacheScope":"public","tools":[{"annotations":{"destructiveHint":false,"idempotentHint":true,"openWorldHint":false,"readOnlyHint":true,…"inputSchema":{…"properties":{"message":{"description":"the message to send to the agent","type":"string"}},"required":["message"],"type":"object"},"name":"pong","outputSchema":{…
…
data: {"jsonrpc":"2.0","id":3,"result":{"content":[{"type":"text","text":"{\"response\":\"pong\"}"}],"structuredContent":{"response":"pong"}}}
```

客户端请求的是协议版本 `2026-07-28`，该版本随无状态 Streamable HTTP 传输一起在 v1.129.0 加入 {{rel-agent v1.129.0}}。服务端实际返回的版本是 `2025-11-25`，因此务必以响应结果中的版本号为准，切勿假定服务端接受了你请求的版本。响应均未携带 `Mcp-Session-Id` 响应头。每次应答都以单个 SSE `message` 事件返回，通知请求则收到 `202 Accepted`（[实录输出](manuals/docker-sandboxes-101/capture/out/23-mcp.http)）。

该工具接收一个字符串参数 `message`，并在 `structuredContent.response` 中返回结果，同时在 `content` 中以 JSON 字符串形式提供相同文本。其注解标记为只读且幂等，标题取自智能体的 `description`。`tools/call` 的结果在整轮运行结束后作为单条事件返回，此前不会发送进度通知。实录套件 README 还补充说明，该服务端在 `/` 与 `/mcp` 两个路径上均可响应（[实录说明](manuals/docker-sandboxes-101/capture/README.md)）。文档演示在 Claude Code 中通过 `claude mcp add --transport stdio` 注册 stdio 形式，后面跟上 `-- docker agent serve mcp` 与智能体引用即可 {{docs-agent MCP Mode}}。

## serve acp：通过 JSON-RPC 行协议连接编辑器 {#s-serve-mcp-and-serve-acp-serve-acp-json-rpc-lines-to-an-editor}

**serve acp:** 通过标准输入输出（stdio）与编辑器通信的服务端 {{docs-agent ACP}}。编辑器拉起 `docker-agent serve acp FILE`，向其 stdin 写入 JSON-RPC 请求，并从其 stdout 读取响应与通知。除非通过 `-s` 指定其他文件，会话默认持久化在 `<data-dir>/session.db` {{help-agent docker-agent serve acp}}。该模式同样支持团队文件，文档指出其中的子智能体无需为适配 ACP 做任何修改 {{docs-agent ACP}}。

```listing
title: 通过 stdio 完成 initialize 与 session/new
source: capture/out/23-acp.jsonl
lang: jsonl
note: 标记 >> 的行表示写入 stdin，标记 << 的行表示从 stdout 读取；每个 JSON 对象在省略号处有截断。
---
>> {"jsonrpc": "2.0", "id": 1, "method": "initialize", "params": {"protocolVersion": 1, …}}
<< {"id": 1, "jsonrpc": "2.0", "result": {"agentCapabilities": {"auth": {"logout": {}}, "loadSession": true, …, "agentInfo": {"name": "docker agent", "title": "docker agent", "version": "v1.149.0"}, …, "protocolVersion": 1}}
>> {"jsonrpc": "2.0", "id": 2, "method": "session/new", "params": {"cwd": "$CAPTURE", "mcpServers": []}}
<< {"jsonrpc": "2.0", "method": "session/update", "params": {"sessionId": "<uuid>", "update": {"availableCommands": [{"description": "Summarize and compact session history", …, "name": "compact"}, {"description": "Display current context token usage and session cost", "name": "usage"}], "sessionUpdate": "available_commands_update"}}}
<< {"id": 2, "jsonrpc": "2.0", "result": {"configOptions": [{"category": "mode", "currentValue": "default", …}], "modes": {…, "currentModeId": "default"}, "sessionId": "<uuid>"}}
```

`initialize` 返回的 `agentCapabilities` 包含：`loadSession`、通过 HTTP 和 SSE 接入的 MCP 服务器、音频/图像/内嵌上下文提示，以及会话操作 `close`、`delete`、`list` 和 `resume`。它提供了一种认证方式 `host-credentials`，与会话删除功能一起在 v1.144.0 引入 {{rel-agent v1.144.0}}。在返回 `session/new` 结果之前，服务端会先推送一条列出斜杠命令的 `session/update` 通知。v1.143.0 发布说明宣布提供 `/compact`、`/usage` 和 `/new` {{rel-agent v1.143.0}}，但实录列表里没有 `new`。

会话初始处于 `default` 模式，会自动批准只读工具并对其余工具发起确认。模式列表在 `--safety` 的四个取值之外额外增加了 `default`。客户端可通过 `session/set_config_option` 或旧版 `session/set_mode` 切换模式 {{rel-agent v1.144.0}}。实录停在 `session/new`，因此未展示 ACP 上的提示词轮次。文档在示例宿主机代码中使用了一个名为 `agent/run` 的方法，并明确说明该代码为伪代码 {{docs-agent ACP}}；实际开发请以实录中出现的方法名为准。

```figure
id: fig-6-2
kind: flow
title: 同一份智能体文件分别经由 ACP 与 MCP 对外服务
claim: 同一份 `pong.yaml` 一面通过 stdin/stdout 应答编辑器，另一面通过 8081 端口的 HTTP POST 应答 MCP 客户端，两条路径使用各自的方法名。
caption: 请沿每条通道从左向右阅读。各通道下方的方框按顺序列出了实录报文，其中 >> 表示请求，<< 表示响应或通知。来自 capture/out/23-acp.jsonl 与 23-mcp.http。
```

关于 `serve mcp` 底层的协议细节，可延伸阅读 [MCP 传输机制课程](phases/13-tools-and-protocols/09-mcp-transports)。

```takeaways
- 始终从 `initialize` 响应中读取 `protocolVersion`，不要轻信自己请求的版本。
- 为暴露出来的智能体设置能清晰说明用途的 `--tool-name`。
- 在 `serve mcp --http` 上显式配置 `--safety` 和 `--auth-token`，stdio 模式不接受这两个参数。
- 使用 `session/set_config_option` 为每个 ACP 会话选择运行模式。
```

Sources: help-agent docker-agent serve mcp, serve acp (research/sources/help-docker-agent.md); docs-agent MCP Mode, ACP (research/sources/docs-docker-agent.md); rel-agent v1.129.0, v1.143.0, v1.144.0 (research/sources/docker-agent-CHANGELOG.md); research/plan.md 第 6 部分; capture/README.md; capture/fixtures/agents/pong.yaml; capture/out/23-mcp.http, 23-acp.jsonl
