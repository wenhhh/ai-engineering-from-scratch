# serve a2a

> `serve a2a` 在 8082 端口发布一张 A2A 1.0 智能体名片，并以已完成的任务响应 `SendMessage`；同时，这张名片违反了 A2A 1.0.1 中的三条 REQUIRED 规则。

另一个团队的规划器支持 A2A 协议，希望把任务交给你的智能体执行。它会拉取智能体名片、发送一条消息并读取任务结果，正如 A2A 101 手册在 [SendMessage](manuals/a2a-101/sections/4-1-send-message.md) 一节所讲的那样。

学完本节后，你可以用 A2A 对外提供智能体服务、使用 1.0 规范的字段名调用它，并预判严格客户端会在哪些地方报错。

## 位于 well-known 路径的名片 {#s-serve-a2a-the-card-at-the-well-known-path}

**serve a2a:** 启动一个基于 Agent-to-Agent（A2A）协议提供智能体服务的服务器 {{help-agent docker-agent serve a2a}}。它默认监听 `127.0.0.1:8082`，`-a` 默认选取团队中的第一个智能体 {{help-agent docker-agent serve a2a}}，而旧版插件则将其命名为 `root`（[冲突 C64](#s-ref-sources-and-the-conflicts-register)）。`--auth-token` 同时保护名片接口和所有调用接口；若监听非回环地址，则必须提供该标志或 `--insecure-no-auth` {{docs-agent A2A Protocol}}。会话默认采用 `restricted` 安全策略 {{docs-agent A2A Protocol}}。

Docker Agent 官方文档既未写明名片路径，也未写明协议版本（[冲突 C71](#s-ref-sources-and-the-conflicts-register)）。实录探测发现名片位于 `/.well-known/agent-card.json`；请求 `/.well-known/agent.json` 返回 404，向 `/` 发送 POST 同样返回 404（[实录说明](manuals/docker-sandboxes-101/capture/README.md)）。

```listing
title: serve a2a 为 pong.yaml 发布的智能体名片
source: capture/out/23-agent-card.json
lang: json
---
{
  "supportedInterfaces": [
    {
      "url": "http://127.0.0.1:8082/invoke",
      "protocolBinding": "JSONRPC",
      "protocolVersion": "1.0"
    }
  ],
  "capabilities": {
    "streaming": true
  },
  "defaultInputModes": [],
  "defaultOutputModes": [],
  "description": "Answers every message with the word pong.",
  "name": "pong",
  "skills": [
    {
      "description": "Answers every message with the word pong.",
      "id": "pong_",
      "name": "",
      "tags": [
        "llm",
        "docker agent"
      ]
    }
  ],
  "version": "v1.149.0"
}
```

名片中的名称取的是文件名 `pong`，而 `serve chat` 用的是智能体名称 `root`。它包含一项技能，ID 为 `pong_`，描述即智能体的描述文本。此外，虽然实录运行未设置 `--cors-origin` 且帮助文本声明“留空则禁用 CORS”{{help-agent docker-agent serve a2a}}，但响应头中仍带有 `Access-Control-Allow-Origin: *`。

## SendMessage 与 GetTask {#s-serve-a2a-sendmessage-and-gettask}

名片指向一个 JSON-RPC 接口 `http://127.0.0.1:8082/invoke`，协议版本为 `1.0`。实录在请求头带上 `A2A-Version: 1.0` 且不传 `configuration` 的情况下，向该地址发送了 `SendMessage`：

```listing
title: 使用 1.0 字段名调用 SendMessage，随后调用 GetTask
source: capture/out/23-a2a.http
lang: http
note: 省略了部分请求头、ID、history、metadata 以及 GetTask 响应体。
---
POST /invoke HTTP/1.1
…
A2A-Version: 1.0
…
  "method": "SendMessage",
  "params": {
    "message": {
      "messageId": "m101-0001",
      "role": "ROLE_USER",
      "parts": [
        {
          "text": "ping"
        }
…
  "result": {
    "task": {
…
      "artifacts": [
        {
          "artifactId": "<uuid>",
          "metadata": {
            "adk_partial": true
          },
          "parts": [
            {
              "data": {},
…
        {
          "artifactId": "<uuid>",
          "parts": [
            {
              "text": "pong"
…
      "status": {
        "state": "TASK_STATE_COMPLETED",
…
  "method": "GetTask",
  "params": {
    "id": "<uuid>"
  }
```

发送请求后直接返回了一个状态已处于 `TASK_STATE_COMPLETED` 的 `task`，随后的 `GetTask` 返回了同一个任务及其 `history`（[实录输出](manuals/docker-sandboxes-101/capture/out/23-a2a.http)）。回答 `pong` 位于第二个制品（artifact）中，而 `history` 仅保留了用户消息。由于 `serve a2a` 不支持 `--fake`，服务端向 `ai/qwen3:4b` 发起了一次真实调用。名片中声明了 `streaming: true`，说明服务端也提供了 `SendStreamingMessage`，但本次实录未调用它。[图](#fig-6-3) 展示了完整的交互流程。

自 v1.59.0 起，会话会持久化到会话数据库中，客户端可通过其 A2A 上下文经由 `/invoke` 恢复会话 {{rel-agent v1.59.0}}。如果上下文 ID 与已有会话冲突，请求会被拒绝且原会话保持不变 {{docs-agent A2A Protocol}}。旧版本二进制程序保存的会话被标记为 `run`，无法通过 A2A 恢复 {{docs-agent A2A Protocol}}。

```figure
id: fig-6-3
kind: sequence
title: 一张 A2A 名片、一次 SendMessage 与一次 GetTask
claim: 客户端读取名片后发送一次阻塞式 SendMessage（触发一次模型调用），并取回已完成状态的任务，随后 GetTask 再次返回该任务。
caption: 请自上而下阅读。实线深色箭头表示请求，虚线深色箭头表示响应；梅红色箭头表示实时模型调用，琥珀色方框表示响应携带的任务状态。来自 capture/out/23-a2a.http。
```

## 与 A2A 1.0.1 的差异 {#s-serve-a2a-where-it-differs-from-a2a-1-0-1}

本仓库的 A2A 101 手册阐述了 1.0.1 规范：名片字段见 [AgentCard 字段](manuals/a2a-101/sections/2-1-agentcard-fields.md)，调用细节见 [SendMessage](manuals/a2a-101/sections/4-1-send-message.md)。下表将实录返回值逐项对照这些规范。

| `serve a2a` 的实际返回值 | A2A 101 所述的 A2A 1.0.1 规范 | 比对结果 |
|---|---|---|
| 名片位于 `/.well-known/agent-card.json` | 规范 §8.2 定义的 well-known 路径 | 一致 |
| 单个接口：`/invoke`、`JSONRPC`、`protocolVersion: "1.0"` | `url`、`protocolBinding` 与 `protocolVersion` 均为 REQUIRED，且版本号为 `Major.Minor` | 一致 |
| `SendMessage`、`GetTask`、`ROLE_USER`、`TASK_STATE_COMPLETED` | PascalCase 方法名与 1.0 枚举值名称 | 一致 |
| 不带 `configuration` 的发送请求直接返回终态任务 | 发送请求阻塞直至进入终态或中断状态 | 一致 |
| `skills[0].name` 为空字符串 | 每个技能必须包含 `id`、`name`、`description` 与至少一个标签 | 不一致：缺少技能名称 |
| `defaultInputModes` 与 `defaultOutputModes` 为空列表 | REQUIRED 列表必须包含至少一个元素 | 不一致：两个列表均为空 |
| `version` 为 `v1.149.0` | `version` 应为智能体自身的发布版本 | 不一致：返回的是 docker-agent 版本 |
| 任务 `metadata` 以 `https://google.github.io/adk-docs/a2a/a2a-extension/` 为键 | 扩展必须在 `capabilities.extensions` 中声明，且其数据以其 URI 为键 | 不一致：名片未声明任何扩展 |
| 第一个制品仅含一个空 `data` 对象，并标记 `adk_partial` | 每个制品需要唯一的 `artifactId` 与至少一个 part | 规范允许，但内容为空 |

这些 `adk_*` 键源于服务端所依赖的 A2A 库，该库已在 v1.129.0 迁移至 `adka2a/v2` {{rel-agent v1.129.0}}。官方文档列出了四项限制，其中一条声称目前尚不支持 A2A 制品（artifacts）{{docs-agent A2A Protocol}}（[冲突 C70](#s-ref-sources-and-the-conflicts-register)）。实录结果推翻了这一说法，因为回答正是作为制品返回的。其余三条限制涉及工具事件、记忆与子智能体，而 pong 智能体不具备这些特性，因此实录未予验证。

## a2a 工具集作为客户端 {#s-serve-a2a-the-a2a-toolset-is-the-client-side}

智能体文件可以通过 `type: a2a` 工具集调用远程 A2A 智能体。该配置接受一个 `url`、可选的 `name` 以及 `headers`（例如用于传递 `--auth-token` 所需的 Bearer 令牌）{{docs-agent A2A Tool}}。

Schema 还新增了 `allow_private_ips`，用于允许向非公网 IP 地址发起请求。该字段适用于 `fetch`、`api`、`openapi`、`a2a` 以及远程 MCP 工具集 {{schema allow_private_ips}}。未启用该字段时，客户端会拒绝直接访问回环地址，因此调用 `127.0.0.1:8082` 需要配置 `allow_private_ips: true`。实录未运行该工具集。关于协议本身，可阅读 [A2A 协议课程](phases/13-tools-and-protocols/19-a2a-protocol)。

```takeaways
- 先从 `/.well-known/agent-card.json` 获取名片，再向其中 `supportedInterfaces` 给出的 URL 发起 POST 请求。
- 从任务的 `artifacts` 中读取最终回复，切勿从 `history` 中读取。
- 调用 `serve a2a` 的客户端应兼容空技能名称与空的模式列表。
- 若使用 `a2a` 工具集调用回环地址上的服务端，需设置 `allow_private_ips: true`。
```

Sources: help-agent docker-agent serve a2a (research/sources/help-docker-agent.md); docs-agent A2A Protocol, A2A Tool (research/sources/docs-docker-agent.md); schema allow_private_ips (research/sources/agent-schema.json); rel-agent v1.59.0, v1.129.0 (research/sources/docker-agent-CHANGELOG.md); research/conflicts-register.md 第 C64、C70、C71 条; research/plan.md 第 6 部分; manuals/a2a-101/sections/2-1-agentcard-fields.md, 4-1-send-message.md, 2-2-discovery-and-supported-interfaces.md, 3-3-artifact-and-chunks.md, 5-1-json-rpc.md, 6-2-extensions.md; capture/README.md; capture/fixtures/agents/pong.yaml; capture/out/23-agent-card.json, 23-a2a.http
