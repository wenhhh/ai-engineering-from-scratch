# sbx mcp add、sbx mcp load 与 --static-mcp

> MCP 服务器在宿主机上注册，通过单一网关端点向沙箱提供服务，既可在创建时静态固定，也可通过 `tools/list_changed` 通知动态热加载。

你希望智能体通过 MCP 服务器查阅文档，同时又不想把该服务器的令牌放进微虚拟机。`sbx mcp` 将注册信息、OAuth 令牌以及任何本地服务器进程全部留在宿主机上，只向沙箱暴露一个 URL。

读完本节后，你可以注册 MCP 服务器、在静态模式与动态模式之间做出选择，并向运行中的沙箱加载新服务器。

## 在宿主机上注册 {#s-sbx-mcp-add-load-and-static-mcp-register-on-the-host}

**sbx mcp add：** 按名称注册一个 MCP 服务器。`sbx` 会校验该服务器并保存其规格，供 `sbx create` 和 `sbx run` 的 `--static-mcp` 使用 {{help-sbx sbx mcp add}}。

`--url` 接收四种形式：远程端点、社区注册表 URL、`server.json` 或 `server.yaml` 清单 URL，以及 `dhi.io/` 镜像引用；其他镜像引用会被拒绝，而 `--local` 会通过 `docker run` 在宿主机上运行注册表中的 OCI 服务器 {{help-sbx sbx mcp add}}。采集脚本注册了一台远程服务器并列出其状态：

```listing
title: 已注册的服务器及其网关状态
source: capture/out/11-mcp-ls.json
lang: json
---
{
  "gateway": {
    "name": "LOCAL",
    "local": true,
    "operator": "managed by you",
    "decision": "local",
    "signed_in_as": "<docker-user>"
  },
  "servers": [
    {
      "name": "m101-deepwiki",
      "transport": "remote http",
      "status": "ready",
      "type": "remote"
    }
  ]
}
```

帮助文档自带的注册表示例在 2026-10-08 无法解析：添加 `https://registry.modelcontextprotocol.io/v0/servers/fetch-mcp/versions/latest` 时报错 `registry returned status 404`（[见实录](manuals/docker-sandboxes-101/capture/out/11-mcp-add-registry.txt)）。另一类输入 `--command` 则会在宿主机上以当前用户的完整权限运行 {{help-sbx sbx mcp add}}；如果本地服务器启动了容器，它使用的是宿主机 Docker，脱离了[微虚拟机边界](#s-sbx-diagnose-and-the-microvm-boundary)的引擎隔离 {{docs-sbx Local stdio server}}。

OAuth 元数据通过 RFC 9728 与 RFC 8414 自动发现，也可用 `--oauth-authorization-server` 手工指定。`--client-id` 指定预注册客户端，动态注册遵循 RFC 7591；`--scope` 按文档优先级记录默认权限范围，`--resource` 设置 RFC 8707 资源指示符，`--callback-port` 固定回调监听端口 {{help-sbx sbx mcp add}}。令牌保存在宿主机上，可通过 `sbx mcp auth [server|--all]`、`auth status` 与 `auth rm` 管理 {{help-sbx sbx mcp auth}}。

deepwiki 服务器不需要认证：`sbx mcp inspect` 报告 `requires_oauth: false`，`auth status --all --json` 返回 `[]`，因此未录制 OAuth 流程。机密客户端的密钥以及任意 `--header 'Name: ${placeholder}'` 值都会按 `mcp:<server>:client_secret` 和 `mcp:<server>:<placeholder>` 保存在密钥存储中；托管网关不允许注册携带自定义请求头的服务器 {{help-sbx sbx mcp add}}。

## 每个沙箱独占一个网关 {#s-sbx-mcp-add-load-and-static-mcp-one-gateway-per-sandbox}

**MCP 网关（MCP gateway）：** 宿主机上的端点，负责让智能体访问已注册的 MCP 服务器 {{docs-sbx MCP gateway}}。在 `m101-mcp` 内部，环境变量包含 `MCP_GATEWAY_URL=http://mcp-gateway.docker.internal/mcp` 与 `MCP_SENTINEL_TOKEN_NAME=proxy-managed`（[见实录](manuals/docker-sandboxes-101/capture/out/11-static-inside.txt)）。官方文档列出了启动时会自动读取该 URL 的智能体：Claude Code、Codex、Devin、Gemini、Kiro 与 OpenCode {{docs-sbx Prerequisites}}——Docker Agent 并不在此列。不过，一个普通的 `shell` 沙箱同样可以用 curl 访问该网关（[见实录](manuals/docker-sandboxes-101/capture/fixtures/mcp-probe.sh)）：

```listing
title: m101-mcp 内部对网关 initialize 请求的响应
source: capture/out/11-gateway-initialize.http
lang: http
note: 其中三个响应头与 instructions 文本已删节。
---
HTTP/1.1 200 OK
…
Content-Type: text/event-stream
…
Mcp-Session-Id: <session>
…
event: message
id: <event-id>
data: {"jsonrpc":"2.0","id":1,"result":{"capabilities":{"logging":{},"prompts":{"listChanged":true},"resources":{"listChanged":true},"tools":{"listChanged":true}},"instructions":"### m101-deepwiki…"protocolVersion":"2025-11-25","serverInfo":{"name":"mcp-gateway-m101-mcp","version":"0.1.0"}}}
```

网关自报名称为 `mcp-gateway-m101-mcp`（每个沙箱各自独立），协议版本为 `2025-11-25`，并声明支持 `tools.listChanged: true`。`sbx mcp ls` 新增了 `GATEWAY` 列（显示 `LOCAL, managed by you`），JSON 中包含 `signed_in_as` {{help-sbx sbx mcp ls}}。当账号默认使用托管网关时，可通过 `mcp.forceLocalGateway`（默认 `false`）与 `SBX_MCP_URL=none` 强制切换为本地数据面 {{docs-sbx mcp.forceLocalGateway}}。

文档明确将其与 Desktop 产品区分开来：`sbx mcp` 无需 Docker Desktop MCP Toolkit 即可运行 {{docs-sbx MCP gateway}}。如 Kevin Wittek 在 2026-09-04 所言，网络策略不约束宿主机注册的 MCP 服务器 {{talk 2026-09-04 T02}}，只有智能体在微虚拟机内部自行启动的服务器才受网络策略管控。关于 Toolkit 网关服务，参见 [DMR、Compose 模型与 MCP 网关服务一节](#s-dmr-compose-models-and-the-mcp-gateway-service)。

## 静态与动态模式 {#s-sbx-mcp-add-load-and-static-mcp-static-and-dynamic}

**静态模式（Static mode）：** 在 `create` 或 `run` 时通过 `--static-mcp a,b` 将服务器集合在创建时一次性固定 {{help-sbx sbx create}}。实录中的静态沙箱暴露了 deepwiki 的三个工具外加 `code-mode` 与 `mcp-exec`，不提供任何发现工具；而动态沙箱初始只有发现工具，随后通过 `sbx mcp load m101-deepwiki --sandbox m101-mcp-dyn` 加入了那三个工具：

| 沙箱与时刻 | `tools/list` 工具名 | 实录文件 |
|---|---|---|
| `m101-mcp`，静态模式 | `ask_wiki_question code-mode mcp-exec read_wiki_contents read_wiki_structure` | [capture](manuals/docker-sandboxes-101/capture/out/11-gateway-probe-static.txt) |
| `m101-mcp-dyn`，加载前 | `code-mode mcp-add mcp-config-set mcp-exec mcp-find` | [capture](manuals/docker-sandboxes-101/capture/out/11-gateway-probe-dynamic-before.txt) |
| `m101-mcp-dyn`，加载后 | `ask_wiki_question code-mode mcp-add mcp-config-set mcp-exec mcp-find read_wiki_contents read_wiki_structure` | [capture](manuals/docker-sandboxes-101/capture/out/11-gateway-probe-dynamic-after.txt) |

```listing
title: 向运行中的沙箱动态加载已注册服务器
source: capture/out/11-load.txt
lang: text
---
$ sbx mcp load m101-deepwiki --sandbox m101-mcp-dyn
MCP server "m101-deepwiki" loaded into sandbox "m101-mcp-dyn" (live)
```

帮助文档承诺已连接的智能体会立即通过标准 MCP `tools/list_changed` 通知看到新服务器的工具 {{help-sbx sbx mcp load}}；由于探针脚本每次都开启了新会话，因此仅记录了加载前后的两次工具列表而未捕获通知帧本身。`mcp-exec`、`code-mode`、`mcp-find`、`mcp-add`、`mcp-config-set` 以及 OAuth 服务器的 `<server>-authorize` 属于网关内置工具 {{docs-sbx Built-in gateway tools}}。在 Cedar MCP 策略中，它们对应 `MCP::Primordial` 资源，而具体服务器的工具对应 `MCP::Tool` 资源 {{docs-sbx Built-in gateway tools}}，[组织策略一节](#s-org-policies-profiles-and-the-audit-log)将再次提到。

`sbx mcp catalog` 已于 v0.45.0 移除 {{rel-sbx v0.45.0}}，而产品页曾经写过的 `sbx mcp enable` 从未存在（[冲突 C11](#s-ref-sources-and-the-conflicts-register)）。[图 3.7](#fig-3-7) 绘制了注册存储、两个网关与动态加载过程；关于协议本身，可阅读[MCP 基础课程](phases/13-tools-and-protocols/06-mcp-fundamentals)。

```figure
id: fig-3-7
kind: flow
title: 一份注册配置、两个网关与两份工具列表
claim: 宿主机存储只保存一份 m101-deepwiki，每个沙箱各自获得一个独占网关 URL，静态集合在创建时固定，而 load 可实时变更动态集合。
caption: 请从左侧存储向右阅读至两个沙箱。墨色实线箭头表示注册信息送达网关，靛蓝色点线箭头表示 tools/list_changed 通知，橄榄色虚线箭头表示微虚拟机外部的远程服务器。来自 capture/out/11-mcp-inspect.json、11-static-inside.txt、11-gateway-probe-static.txt、11-gateway-probe-dynamic-before.txt、11-load.txt 与 11-gateway-probe-dynamic-after.txt。
```

```takeaways
- 先用 `sbx mcp add` 注册，再根据需要选择 `--static-mcp` 固定集合或 `sbx mcp load` 实时加载。
- 始终将 `--command` 服务器视为以你宿主机权限运行的本地进程，而非沙箱化进程。
- 用 `sbx mcp inspect NAME --json` 检查 `requires_oauth`，并将客户端密钥存为 `mcp:NAME:client_secret`。
- 若所用智能体不在默认集成列表中，在沙箱内部直接读取 `MCP_GATEWAY_URL`。
```

Sources: 参考来源：help-sbx sbx mcp, sbx mcp add, sbx mcp auth, sbx mcp inspect, sbx mcp load, sbx mcp ls, sbx create (research/sources/help-sbx.md); docs-sbx MCP gateway, Architecture, Security model, Settings (research/sources/docs-sandboxes.md); rel-sbx v0.45.0 (research/sources/sbx-releases.md); research/conflicts-register.md rows C11, C91; talk T02 (2026-09-04), T23 (2026-09-29) from research/plan.md; capture/fixtures/mcp-probe.sh; capture/out/11-mcp-add.txt, 11-mcp-add-registry.txt, 11-mcp-ls.json, 11-mcp-inspect.json, 11-mcp-auth-status.json, 11-static-create.txt, 11-static-inside.txt, 11-gateway-initialize.http, 11-gateway-probe-static.txt, 11-dynamic-create.txt, 11-gateway-probe-dynamic-before.txt, 11-load.txt, 11-gateway-probe-dynamic-after.txt, 11-mcp-rm.txt
