# toolsets 与 mcps

> 工具集（toolset）是来自 27 种固定类型之一的 `type`，用于向智能体提供具体工具；而 `mcp` 可通过 Docker 引用、本地命令或 URL 连接外部服务器。

你的智能体总是凭记忆回答代码仓库的问题，你怀疑它压根没拿到文件工具。智能体文件里明明写了 `filesystem`，但模型真正看到的是一组具名工具，而不是工具集名称。

读完本节后，你可以列出智能体交给模型的全部工具、不经过模型直接调试单个工具，并选择合适的 MCP 接入形式。

## 27 种工具集类型 {#s-toolsets-and-mcps-the-27-types}

**工具集（Toolset）：** 智能体 `toolsets` 下的一个条目，带有 `type` 及相关选项，由运行时展开为一个或多个工具。`docker-agent toolsets` 共打印 27 种类型，schema 的 `Toolset` 枚举也恰好列出这 27 种 {{schema Toolset}}。

```listing
title: 27 种工具集类型中的六项示例
source: capture/out/16-toolsets.txt
lang: text
note: 仅保留表头与六行；其余 21 种类型列于工具集参考表。
---
$ docker-agent toolsets
TYPE                SUMMARY
…
background_agents   Dispatch work to sub-agents concurrently and collect results
…
filesystem          Read, write, list, search, and navigate files and directories
…
mcp                 Extend agents with external tools via the Model Context Protocol
mcp_catalog         Discover and activate remote MCP servers from the Docker MCP Catalog
…
plan                Shared persistent scratchpad for multi-agent collaboration
…
shell               Execute shell commands in the user's environment
…
[exit 0]
```

`transfer_task` 与 `handoff` 并不属于工具集类型。文档的内置表格列出了这两者，但 schema 枚举和 CLI 列表均未包含它们——实际上是由 `sub_agents` 和 `handoffs` 字段自动注入的（[冲突 C56](#s-ref-sources-and-the-conflicts-register)）。同一份文档表格还列出了 CLI 未打印的 `session_plan`，同时遗漏了 `environment` 与 `file` {{docs-agent Tool Configuration}}。[工具集参考表](#s-ref-toolsets)以 CLI 实测输出为准。

## 从工具集到具体工具 {#s-toolsets-and-mcps-from-toolsets-to-tools}

`files.yaml` 声明了 `filesystem` 与 `shell` 两个工具集。在它的运行事件流中，每条 `toolset_info` 事件都报告 `"available_tools": 10`（`18-run-json.ndjson`）。录像带 `18-files.yaml` 中的模型请求列出了这 10 个工具：从 `directory_tree` 到 `remove_directory` 的九个文件系统工具，加上 `shell`。模型从中选用了 `list_directory` 与 `read_file`。

`debug toolsets FILE --json` 无需调用模型即可打印相同的工具名与参数 Schema {{help-agent docker-agent debug toolsets}}。对于 `guarded.yaml`，它输出了一个工具：

```listing
title: guarded.yaml 暴露的唯一工具
source: capture/out/20-debug-toolsets.json
lang: json
note: description 与 outputSchema 已删节。
---
[
  {
    "agent": "root",
    "tools": [
      {
        "name": "shell",
        "category": "shell",
…
        "parameters": {
          "additionalProperties": false,
          "properties": {
            "cmd": {
              "description": "Shell command",
              "type": "string"
            },
            "cwd": {
              "description": "Working directory (default \".\")",
              "type": "string"
            },
            "timeout": {
              "description": "Timeout in seconds (default 30)",
              "type": "integer"
            }
          },
…
        "annotations": {
          "idempotentHint": false,
          "readOnlyHint": false,
          "title": "Shell"
        },
…
```

`debug tool FILE TOOL JSON` 可绕过模型直接调用单个工具；该调用会产生真实副作用，并跳过其余钩子与审批检查 {{help-agent docker-agent debug tool}}。在 `20-debug-tool.txt` 中，传入 `{"cmd":"echo m101-direct"}` 调用 `shell` 直接打印出了 `m101-direct`。建议在让模型调用前先用它测试工具。

## 工具集共有的配置键 {#s-toolsets-and-mcps-keys-every-toolset-shares}

**工具过滤器（Tool filter）：** 用于收窄工具集向模型暴露范围的配置键。`tools` 仅保留列出的工具名称，`readonly` 则只保留注解中带有只读提示的工具 {{schema Toolset}}。`defer` 会先隐藏工具，直到模型通过 `search_tool` 与 `add_tool` 主动查找并加载。`instruction` 会替换工具集的内置说明，除非文本中包含了 `{ORIGINAL_INSTRUCTIONS}` 占位符。`model` 可指定在收到工具结果后下一轮改用哪款模型。自 v1.148.0 起，单次完整工具返回结果的大小上限为 50 KiB {{rel-agent v1.148.0}}。

上述 `shell` 注解中的 `readOnlyHint: false` 在[权限、--safety 与钩子一节](#s-permissions-safety-and-hooks)还会起到关键作用。

## mcp 工具集类型 {#s-toolsets-and-mcps-the-mcp-type}

**MCP 工具集（MCP toolset）：** `type: mcp` 的条目，用于连接单个 MCP 服务器并将它的工具注入智能体。文档介绍了三种配置形式 {{docs-agent Tool Configuration}}：

- `ref: docker:duckduckgo`：通过 MCP Gateway 在容器中运行目录服务器。
- `command`、`args` 与 `env`：通过 stdio 启动本地进程，若缺少二进制程序则会从 aqua 注册表自动安装至 `~/.cagent/tools/bin/`。
- `remote.url`（配合 `transport_type` 设为 `streamable` 或 `sse`）：通过网络访问远程服务器，支持可选的 `headers`。

`lifecycle.profile` 控制每个 `mcp` 工具集的重连策略：默认为 `resilient`，可选 `strict` 或 `best-effort`。顶级 `mcps` 映射可集中定义服务器，供智能体通过 `{type: mcp, ref: <name>}` 引用 {{schema mcps}}；顶级 `toolsets` 映射配合 `use_toolsets` 可对任意工具集实现同样复用 {{schema toolsets}}。

本版采集未实际运行 `mcp` 工具集，因此上述三种形式均引自文档与 Schema。其中 `ref: docker:` 是否依赖 Docker Desktop 的 MCP Toolkit 仍属未决项（[冲突 C73](#s-ref-sources-and-the-conflicts-register)）。沙箱侧的 MCP 机制见[sbx mcp add、load 与 --static-mcp 一节](#s-sbx-mcp-add-load-and-static-mcp)，而将智能体自身作为 MCP 服务器暴露则见[serve mcp 与 serve acp 一节](#s-serve-mcp-and-serve-acp)。

```figure
id: fig-5-3
kind: flow
title: 每个工具集条目如何转化为模型看到的工具
claim: 每个 `toolsets` 条目都会变成模型请求里的具名工具：内置类型在进程内运行，而 `mcp` 经由网关、子进程或 URL 执行。
caption: 请自左向右阅读每一行，从智能体文件条目追踪到模型请求中的工具名称。实线行来自 JSON 运行实录及录像带 tools 数组，虚线行依据 Tool Configuration 文档页绘制，未作实测运行。
```

```takeaways
- 先运行 `docker-agent debug toolsets FILE --json`，确认模型实际拿到的工具名与参数 Schema。
- 在接入模型前用 `docker-agent debug tool` 单独测试工具，注意它会产生真实副作用。
- 使用 `tools` 或 `readonly` 将工具集裁剪到最小必要范围。
- 跨智能体复用的 MCP 服务器可抽离至顶级 `mcps` 下按名称引用。
```

Sources: 参考来源：schema Toolset, mcps (research/sources/agent-schema.json); docs-agent Tool Configuration (research/sources/docs-docker-agent.md, page configuration/tools); help-agent docker-agent toolsets, debug toolsets, debug tool (research/sources/help-docker-agent.md); rel-agent v1.148.0 (research/sources/docker-agent-CHANGELOG.md); conflicts C56, C73 (research/conflicts-register.md); capture/fixtures/agents/files.yaml, guarded.yaml; capture/cassettes/18-files.yaml.gz; capture/out/16-toolsets.txt, 18-run-json.ndjson, 20-debug-toolsets.json, 20-debug-tool.txt
