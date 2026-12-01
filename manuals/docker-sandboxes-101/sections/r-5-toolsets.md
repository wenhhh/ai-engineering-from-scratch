# 工具集参考

> 完整列出 docker-agent 1.149.0 的 27 种工具集类型，包括各自暴露的工具、配置选项以及智能体文件之外的外部依赖。

`docker-agent toolsets` 在 2026-10-08 打印出了 27 种工具集类型（[来源记录](manuals/docker-sandboxes-101/research/sources/probes/docker-agent-toolsets.txt)），Schema 中的 `type` 枚举也恰好包含同样的 27 个名称 {{schema Toolset}}。“暴露的工具”列取自 `tools/` 目录下各类型的文档页，若无对应文档页则标为 `not documented`（未在文档记录）。“配置选项”列对应 [R.4](#s-ref-agent-file-keys) 中该类型读取的键及文档声明的默认值。“外部依赖”列说明该工具集在智能体文件之外还需要什么：无依赖、宿主机 shell、网络、凭据、二进制程序或 Docker。所有类型通用的共享键 `instruction`、`tools`、`readonly`、`model`、`defer` 与 `toon` 在此处不再逐行重复 {{docs-agent Tool Configuration}}。

## 27 种工具集类型 {#s-ref-toolsets-the-27-types}

| 类型 | 暴露的工具 | 配置选项 | 外部依赖 |
|---|---|---|---|
| `a2a` | 每个远程智能体对应一个工具，按 `name` 或智能体名片命名 {{docs-agent A2A Tool}} | `url`（必填）、`name`、`headers`、`allow_private_ips` | 网络及远程 A2A 服务端；若服务端启用了 `--auth-token`，需在 `headers` 中提供令牌 |
| `api` | 每条 `api_config` 对应一个工具，按 `api_config.name` 命名 {{docs-agent API Tool}} | `api_config`（含 `name`、`endpoint`、`method`（文档称 `GET` 或 `POST`，Schema 支持五种 HTTP 动词）、`instruction`、`args`、`required`、`headers`、`output_schema`）、`timeout`（`30`）、`allow_private_ips` | 网络；令牌可通过 `${env.VAR}` 传入 `headers` |
| `background_agents` | `run_background_agent`、`list_background_agents`、`view_background_agent`、`stop_background_agent` {{docs-agent Background Agents Tool}} | 无 | 列在 `sub_agents` 下的子智能体 |
| `background_jobs` | `run_background_job`、`list_background_jobs`、`view_background_job`、`stop_background_job`、`wait_background_job`（`timeout` 默认 `60`）{{docs-agent Background Jobs Tool}} | `env`、`recall`（`false`） | 宿主机 shell |
| `environment` | 未在文档记录；实测探针摘要显示其以只读、无参数方式报告操作系统与解析到的 shell | 文档未记录 | 无 |
| `fetch` | `fetch`，参数包含 `urls`、`format`（`text`、`markdown`、`html`）、`timeout`（`1` 至 `300`）{{docs-agent Fetch Tool}} | `timeout`（`30`）、`allowed_domains`、`blocked_domains`、`allow_private_ips`（`false`）、`headers`、`escape_html`（`false`） | 网络；仅限 `GET` 请求；默认拒绝非公网 IP 地址 |
| `file` | 未在文档记录；实测探针摘要显示其用于读取、写入和编辑单个文件 | `post_edit`、`allow_list`、`deny_list`（Schema 注明适用于 `filesystem` 与 `file`） | 无 |
| `filesystem` | `read_file`、`read_multiple_files`、`write_file`、`edit_file`、`list_directory`、`directory_tree`、`create_directory`、`remove_directory`、`search_files_content` {{docs-agent Filesystem Tool}} | `ignore_vcs`（`true`）、`post_edit`（`path`、`cmd`）、`allow_list`、`deny_list` | 无 |
| `git` | `git_status`、`git_log`（`limit` 默认 `20`、`path`）、`git_branches`、`git_show`（`ref`）、`git_blame`（`path` 必填、`rev`）{{docs-agent Git Tool}} | 无 | 无；内部使用 go-git，无需安装 `git` 二进制 |
| `lsp` | `lsp_workspace`、`lsp_hover`、`lsp_definition`、`lsp_references`、`lsp_document_symbols`、`lsp_workspace_symbols`、`lsp_diagnostics`、`lsp_code_actions`、`lsp_rename`、`lsp_format`、`lsp_call_hierarchy`、`lsp_type_hierarchy`、`lsp_implementations`、`lsp_signature_help`、`lsp_inlay_hints` {{docs-agent LSP Tool}} | `command`（必填）、`args`、`env`、`file_types`、`working_dir`、`version`、`lifecycle` | 语言服务器二进制；缺失时从 aqua 注册表自动安装 |
| `mcp` | 服务端列出的工具，受 `tools` 白名单过滤 {{docs-agent MCP Tool}} | `ref`（`docker:<name>` 或 `mcps` 中的名称），或 `command`、`args`、`env`、`version`、`working_dir`，或带 `url`、`transport_type`（`streamable` 或 `sse`）、`headers`、`oauth` 的 `remote`；另含 `config`、`lifecycle`、`allow_private_ips` | `ref: docker:` 需要 MCP Gateway 与 Docker；`command` 需要对应二进制；`remote` 需要网络，服务端要求时还需 OAuth 登录 |
| `mcp_catalog` | `search_remote_mcp_servers`、`enable_remote_mcp_server`、`list_remote_mcp_servers`、`disable_remote_mcp_server`、`reset_remote_mcp_server_auth` {{docs-agent MCP Catalog Tool}} | `allowed_servers`、`blocked_servers` | 网络，以及需要鉴权的服务器的 OAuth；无需网关，因为目录子集仅限流式 HTTP |
| `memory` | `add_memory`、`get_memories`、`delete_memory`、`search_memories`、`update_memory` {{docs-agent Memory Tool}} | `path`（`~/.cagent/memory/<config-name>/memory.db`） | 磁盘上的 SQLite 文件 |
| `model_picker` | `change_model`（`model` 必填）、`revert_model` {{docs-agent Model Picker Tool}} | `models`（必填） | 所列模型对应的凭据 |
| `open_url` | 单个工具，默认名为 `open_url` {{docs-agent Open URL Tool}} | `url`（必填）、`name` | 宿主机上的浏览器，经由 `open`、`xdg-open` 或 `rundll32` 打开 |
| `openapi` | 文档中的每个操作对应一个工具 {{docs-agent OpenAPI Tool}} | `url`（必填）、`headers`、`timeout`（`30`）、`max_output_bytes`（`30000`）、`allow_private_ips` | 网络（用于获取文档及发起每次调用） |
| `plan` | `write_plan`、`read_plan`、`list_plans`、`delete_plan`、`update_plan_from_file`、`export_plan_to_file`、`set_plan_status`、`get_plan_status` {{docs-agent Plan Tool}} | 无 | 位于 `~/.cagent/plans/` 的存储目录，由启用该类型的所有智能体共享 |
| `rag` | 由 `rag_config.tool` 命名的单个检索工具 {{docs-agent RAG Tool}} | `rag_config`（含 `docs`、`strategies`（`chunked-embeddings`、`semantic-embeddings`、`bm25`）、`results`、`respect_vcs`（`true`）、`indexing_timeout`） | 嵌入模型（需提供商凭据或 Docker Model Runner），以及每种策略一个 SQLite 数据库 |
| `scheduler` | `create_schedule`（`prompt`、`when` 必填，`name`）、`list_schedules`、`cancel_schedule`（`id` 必填）{{docs-agent Scheduler Tool}} | 无 | 支持 recall 的运行中会话；定时任务不会持久化 |
| `script` | `shell` 下的每个条目对应一个工具，按条目键命名 {{docs-agent Script Tool}} | `shell.<name>.cmd`、`description`、`args`、`required`、`env`、`working_dir` | 宿主机 shell |
| `session_context` | `list_sessions`、`read_session` {{docs-agent Session Context Tool}} | 无 | 会话数据库 |
| `shell` | `shell`，参数含 `cmd`（必填）、`cwd`（`.`）、`timeout`（`30`）{{docs-agent Shell Tool}} | `env`、`sudo_askpass`（`false`）、`safer`（已弃用并忽略） | 宿主机 shell；每条命令在审批前会被分类为 `safe`、`destructive` 或 `unknown` |
| `tasks` | `create_task`、`get_task`、`update_task`、`delete_task`、`list_tasks`、`next_task`、`add_dependency`、`remove_dependency` {{docs-agent Tasks Tool}} | `path`（`tasks.json`） | 磁盘上的 JSON 文件 |
| `think` | 单个推理工具；文档页未写出具体工具名 {{docs-agent Think Tool}} | Schema 中包含 `shared` | 无，不产生任何副作用 |
| `todo` | `create_todo`、`create_todos`、`update_todos`、`list_todos` {{docs-agent Todo Tool}} | `shared`（`false`） | 无 |
| `user_prompt` | `user_prompt`，参数含 `message`（必填）、`title`、`schema` {{docs-agent User Prompt Tool}} | 无 | 交互式征询处理器（TUI 与 CLI 均提供，部分 MCP 客户端不支持） |
| `webhook` | `send_webhook`，参数含 `message` {{docs-agent Webhook Tool}} | `webhook_config`（含 `url`（必填）、`provider`（默认 `generic`，另支持 `slack`、`discord`、`ifttt`、`telegram`、`mattermost`、`rocketchat`、`googlechat`、`teams`）、`headers`、`chat_id`） | 网络；在 Slack 与 Mattermost 上 URL 本身即包含凭据 |

## 并非工具集类型的名称 {#s-ref-toolsets-names-that-are-not-types}

有两个工具无需写入 `toolsets` 条目即可自动注入：`sub_agents` 会注入 `transfer_task`，而 `handoffs` 会注入同名工具（[冲突 C56](#s-ref-sources-and-the-conflicts-register)）。文档的内置工具表把这两者都列为了类型，但 Schema 枚举与探针输出均未包含它们。

| 名称 | 工具定义 | 注入来源 | 外部依赖 |
|---|---|---|---|
| `transfer_task` | `transfer_task`，参数含 `agent`、`task`、`expected_output`（均必填），且总是自动批准 {{docs-agent Transfer Task Tool}} | 调用方配置的 `sub_agents` | 目标具名子智能体 |
| `handoffs` 工具 | 一个接受 `agent`（必填）的工具，将对话移交至本地智能体，且不发起任何网络连接 {{docs-agent Handoff Tool}} | 调用方配置的 `handoffs` | 同文件内的具名目标智能体 |
| `session_plan` | `write_session_plan`、`read_session_plan`、`exit_plan_mode` {{docs-agent Session Plan Tool}} | 文档将其列为内置类型，但 v1.149.0 的 Schema 枚举与探针均未收录，因此钉住的二进制不接受它作为 `type` | `~/.cagent/session_plans/` 下的会话级文件 |

文档将 `session_plan` 列为一种类型，而 Schema 列出的 27 种类型中并没有它。在本手册的权威排序中，Schema 高于文档，因此本手册视 `session_plan` 在当前钉住版本中不可用。

Sources: research/sources/probes/docker-agent-toolsets.txt; research/sources/agent-schema.json（`Toolset`、`MCPToolset`、`Remote`、`ApiConfig`、`WebhookConfig`、`RAGConfig`、`ScriptShellToolConfig`、`PostEditConfig`、`Lifecycle`）; research/sources/docs-docker-agent.md（页面 configuration/tools 及 tools/ 下的 28 个页面：a2a、api、background-agents、background-jobs、fetch、filesystem、git、handoff、lsp、mcp-catalog、mcp、memory、model-picker、open-url、openapi、plan、rag、scheduler、script、session_context、session_plan、shell、tasks、think、todo、transfer-task、user-prompt、webhook）; research/conflicts-register.md 第 C56 条
