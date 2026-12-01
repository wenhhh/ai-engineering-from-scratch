# docker-agent 命令参考

> 完整收录 docker-agent 1.149.0 根帮助四大分组下的每一个命令、全部全局标志，以及每个 `serve` 子命令及其默认监听地址。

docker-agent 1.149.0 的根帮助列出了四大分组共 19 个命令：Core、Diagnose、Advanced 与 Additional {{help-agent docker-agent}}。连同子命令在内，本地归档树共收录 47 份帮助页。这里测试的二进制文件为 Homebrew 构建版本。Desktop 插件 `docker agent` 执行相同的命令，仅名称中多了一个空格（[冲突 C48](#s-ref-sources-and-the-conflicts-register)）。官方的另一个参考来源只有文档页面 `features/cli`，因为 `/reference/cli/docker/agent/` 并不存在（[冲突 C68](#s-ref-sources-and-the-conflicts-register)）。

## 全局标志 {#s-ref-docker-agent-commands-global-flags}

所有命令都接受以下标志 {{help-agent docker-agent}}。

| 标志 | 默认值 | 含义 |
|---|---|---|
| `--cache-dir` | macOS 上为 `~/Library/Caches/cagent` | 覆盖缓存目录 |
| `--config-dir` | `~/.config/cagent` | 覆盖配置目录。文档补充说明 `DOCKER_AGENT_CONFIG_DIR` 与旧变量 `CAGENT_CONFIG_DIR` 设置同一路径 {{docs-agent features/cli}} |
| `--data-dir` | `~/.cagent` 或 `DOCKER_AGENT_DATA_DIR` | 覆盖数据目录，其中存放 `session.db`、worktree 与计划文件 {{docs-agent features/cli}} |
| `-d, --debug` | 关闭 | 启用调试日志 |
| `--log-file` | `~/.cagent/cagent.debug.log` | 调试日志路径，仅在启用 `--debug` 时使用 |
| `-o, --otel` | 关闭 | 启用 OpenTelemetry 链路追踪 |
| `-h, --help` | 无 | 打印命令帮助 |

## 核心命令（Core commands） {#s-ref-docker-agent-commands-core-commands}

| 命令 | 用途 | 关键标志 | 运行条件 | 正文节 |
|---|---|---|---|---|
| `getting-started` | 通过动手交互式导览学习 docker agent {{help-agent docker-agent}} | 无。归档树中没有该命令的帮助页（[冲突 C75](#s-ref-sources-and-the-conflicts-register)）。文档称其为两分钟可跳过的导览，也可通过 `docker agent tour` 打开 {{docs-agent features/cli}} | 交互式终端 | [§5.1](#s-docker-agent-run-new-and-doctor) |
| `run [<agent-file>\|<registry-ref>] [message]...` | 从文件、仓库引用、别名或内置默认配置运行智能体 {{help-agent docker-agent run}} | 见下方标志表 | 具备凭据的模型、Docker Model Runner 或 `--fake` | [§5.1](#s-docker-agent-run-new-and-doctor) |
| `setup` | 通过四种路径之一配置模型：内置提供商、Docker Model Runner、自定义 OpenAI 兼容端点或 Claude Code 运行框 {{help-agent docker-agent setup}} | 无 | 终端。选择提供商路径会写入 `~/.config/cagent/.env` | [§5.1](#s-docker-agent-run-new-and-doctor) |
| `share push <agent-file> <registry-ref>` | 将智能体文件以明文推送到 OCI 仓库，可选在注解中写入签名或 MAC {{help-agent docker-agent share push}} | `--key`（PEM、OpenSSH 或 16 字节密钥，或 `DOCKER_AGENT_ENCRYPT_KEY`）、`--encrypt` | 仓库访问权限 | [§6.4](#s-share-push-and-share-pull) |
| `share pull <registry-ref>` | 拉取智能体文件；若提供密钥则校验或解密 {{help-agent docker-agent share pull}} | `--key`、`--force` | 仓库访问权限 | [§6.4](#s-share-push-and-share-pull) |

## run 的标志 {#s-ref-docker-agent-commands-the-flags-of-run}

`run` 帮助页共列出了 54 个标志 {{help-agent docker-agent run}}。下表归类整理了本手册使用到的标志及其默认值。

| 分组 | 标志 |
|---|---|
| 智能体与输入 | `-a, --agent`（团队首个智能体）、`--agent-picker [refs]`、`--prompt-file`（可重复）、`--attach <image>`、`-` 表示从 stdin 读取消息 |
| 输出控制 | `--exec`（无 TUI）、`--last`（仅输出最终回答，需配合 `--exec`）、`--json`（NDJSON 事件流）、`--hide-tool-calls`、`--hide-tool-results`、`--on-event <type>=<cmd>` |
| 审批策略 | `--safety strict\|balanced\|restricted\|autonomous`、`--yolo`（等价于 `--safety autonomous`，[冲突 C59](#s-ref-sources-and-the-conflicts-register)） |
| 模型选择 | `--model [agent=]provider/model`（可重复）、`--models-gateway`、`--dry-run` |
| 会话控制 | `--session <id or -1>`、`-s, --session-db`（默认 `<data-dir>/session.db`）、`--session-read-only`、`--working-dir` |
| 录制与重放 | `--record [path]`（生成录像带与 TUI 端到端测试）、`--fake <path>`、`--fake-stream [15]`（分片间隔毫秒数） |
| 沙箱集成 | `--sandbox`、`--sbx`（默认 `true`，设 `--sbx=false` 会强制调用已移除的 `docker sandbox` 插件，[冲突 C60](#s-ref-sources-and-the-conflicts-register)）、`--template`（默认 `docker/docker-agent-sbx-templates:latest`）、`--sandbox-kit`、`--kit`（可重复）、`--kit-arg`、`--no-kit`、`--cloud`（隐含 `--sandbox`）、`--sandbox-ttl`（默认 `1h0m0s`） |
| 钩子（Hooks） | `--hook-pre-tool-use`、`--hook-post-tool-use`、`--hook-session-start`、`--hook-session-end`、`--hook-on-user-input`、`--hook-stop`，均可重复指定 |
| 配置与环境 | `--flavor`（可重复，按顺序应用）、`--env-from-file`、`--code-mode-tools`、`--mcp-oauth-redirect-uri`、`--remote <addr>` |
| Git 工作树 | `-w, --worktree [name]`（默认 `auto`）、`--worktree-base <ref>`、`--worktree-pr <number or URL>`（需要 GitHub CLI） |
| 终端界面（TUI） | `--lean`、`--sidebar`（默认 `true`）、`--theme`、`--app-name`、`--disable-commands` |

## 诊断命令（Diagnose commands） {#s-ref-docker-agent-commands-diagnose-commands}

| 命令 | 用途 | 关键标志 | 运行条件 | 正文节 |
|---|---|---|---|---|
| `doctor [agent-file]` | 报告哪些提供商已配置凭据、Docker Model Runner 是否响应以及 `auto` 会选中哪个模型；发现异常以非零状态退出 {{help-agent docker-agent doctor}} | `--json`、`--env-from-file`、`--models-gateway` | 无前置条件。内部会运行 `docker model status --json` 检查运行器 | [§5.1](#s-docker-agent-run-new-and-doctor) |
| `models [list\|ls]` | 列出 `--model` 接受的模型，先查网关 `/v1/models`，再查有凭据的提供商 {{help-agent docker-agent models}} | `-a, --all`、`-p, --provider`、`--format table\|json`、`--models-gateway` | 无 | [§5.1](#s-docker-agent-run-new-and-doctor) |
| `toolsets` | 列出 27 种内置工具集类型 {{help-agent docker-agent toolsets}} | `--format table\|json` | 无 | [§5.3](#s-toolsets-and-mcps) 与 [R.5](#s-ref-toolsets) |

## 高级命令（Advanced commands） {#s-ref-docker-agent-commands-advanced-commands}

| 命令 | 用途 | 关键标志 | 运行条件 | 正文节 |
|---|---|---|---|---|
| `alias add <alias-name> <agent-path>` | 为智能体文件或仓库引用及运行选项保存一个别名 {{help-agent docker-agent alias add}} | `--yolo`、`--safety`（优先级高于 `--yolo`）、`--model`、`--hide-tool-results`、`--sandbox` | 无 | [§5.1](#s-docker-agent-run-new-and-doctor) |
| `alias list\|ls`、`alias remove\|rm <alias-name>` | 列出或删除别名 {{help-agent docker-agent alias list}} | `--json` | 无 | [§5.1](#s-docker-agent-run-new-and-doctor) |
| `board` | 打开看板 TUI，每张卡片在各自的 git worktree 上的 tmux 会话中运行一个智能体 {{help-agent docker-agent board}} | 无 | tmux、git 以及在 `~/.config/cagent/config.yaml` 中配置的项目 | 无 |
| `debug auth` | 打印当前使用的 Docker 令牌及其来源 {{help-agent docker-agent debug auth}} | `--json` | 无 | [R.6](#s-ref-providers-and-models) |
| `debug config <agent-file> [flavor...]` | 打印应用指定 flavor 后的规范化智能体配置 {{help-agent docker-agent debug config}} | `debug` 命令组通用标志 | 无 | [§5.2](#s-agents-models-and-providers) |
| `debug oauth list\|login\|remove` | 列出已存 OAuth 令牌、登录远程 MCP 服务器或删除令牌 {{help-agent docker-agent debug oauth}} | `--json`（list） | `login` 需要浏览器 | [§5.3](#s-toolsets-and-mcps) |
| `debug skills <agent-file>` | 查看智能体发现的技能列表 {{help-agent docker-agent debug skills}} | `--json` | 无 | [§4.5](#s-sbx-skills-add-and-skills-true) |
| `debug title <agent-file> <question>` | 根据提问生成会话标题 {{help-agent docker-agent debug title}} | `--model` | 一个可用模型 | [§5.6](#s-session-db-sessions-diff-and-eval) |
| `debug tool <agent-file> <tool-name> [parameters-json]` | 直接调用单个工具，产生真实副作用而不经过模型轮次 {{help-agent docker-agent debug tool}} | `-a, --agent`、`--json`、`--no-hook` | 视具体工具要求而定 | [§5.3](#s-toolsets-and-mcps) |
| `debug toolsets <agent-file>` | 列出智能体的工具及其参数 Schema {{help-agent docker-agent debug toolsets}} | `--json` | 无 | [§5.3](#s-toolsets-and-mcps) |
| `eval <agent-file> [<eval-dir>]` | 在容器中重放保存的会话并评分 {{help-agent docker-agent eval}} | `-c, --concurrency`（默认 `10`）、`--judge-model`（默认 `openai/gpt-5.6-terra`）、`--judge-type llm\|evaluator`（默认 `llm`）、`--agent-image`（默认固定标签 `docker/docker-agent:<version>`）、`--base-image`、`--container-runtime`（默认 `docker`）、`-e, --env`、`--keep-containers`、`--only`、`--output`（默认 `<eval-dir>/results`）、`--repeat`（默认 `1`）、`--baseline`、`--regression-tolerance`（[冲突 C65](#s-ref-sources-and-the-conflicts-register)） | 容器运行时与裁判模型 | [§5.6](#s-session-db-sessions-diff-and-eval) |
| `new [description]` | 根据描述生成新的智能体文件 {{help-agent docker-agent new}} | `--model`（anthropic、openai、google、dmr 或自定义提供商，[冲突 C66](#s-ref-sources-and-the-conflicts-register)）、`--max-iterations`（DMR 默认 20，其余默认无限制） | 一个可用模型 | [§5.1](#s-docker-agent-run-new-and-doctor) |
| `plans create\|delete\|export\|get\|list\|status\|update` | 从宿主机编辑 `plan` 工具集的共享计划，带乐观锁 {{help-agent docker-agent plans}} | `--file`（`-` 为 stdin）、`--title`、`--author`、`--status`、`--expected-version`（冲突时退出码 3）、`--force`、`--output`、`--json` | 无 | [sub_agents、transfer_task 与 background_agents](#s-sub-agents-transfer-task-and-background-agents) |
| `sandbox allow <host>...` | 将主机加入后续所有 `--sandbox` 运行的持久化放行名单 {{help-agent docker-agent sandbox allow}} | 无 | 无 | [§1.2](#s-docker-agent-run-sandbox-end-to-end) |
| `sandbox deny\|remove\|rm <host>`、`sandbox list\|ls` | 移除放行主机，或列出当前放行名单 {{help-agent docker-agent sandbox}} | 无 | 无 | [§1.2](#s-docker-agent-run-sandbox-end-to-end) |
| `serve a2a\|acp\|api\|chat\|mcp` | 将智能体作为服务器启动 {{help-agent docker-agent serve}} | 见下方子命令表 | 一个可用模型 | [§6.1](#s-serve-api-and-serve-chat) 至 [§6.3](#s-serve-a2a) |
| `sessions diff <session-a> <session-b>` | 报告两条已录制会话首次出现工具调用分歧的位置 {{help-agent docker-agent sessions diff}} | `--json`、`--fail-on-divergence`、`-s, --session-db` | 无 | [§5.6](#s-session-db-sessions-diff-and-eval) |

`debug` 命令组共享同一组标志：`--code-mode-tools`、`--env-from-file`、`--flavor`、六个 `--hook-*` 标志、`--mcp-oauth-redirect-uri`、`--models-gateway` 以及 `--working-dir` {{help-agent docker-agent debug}}。同样的标志也出现在 `eval`、`new` 以及全部 `serve` 子命令中。

## serve 子命令 {#s-ref-docker-agent-commands-the-serve-subcommands}

| 子命令 | 传输方式 | 默认监听地址 | 会话数据库 | 鉴权与安全标志 | 正文节 |
|---|---|---|---|---|---|
| `serve a2a <agent-file>` | HTTP，Agent-to-Agent 协议 {{help-agent docker-agent serve a2a}} | `127.0.0.1:8082` | `<data-dir>/session.db` | `--auth-token`、`--insecure-no-auth`、`--cors-origin`、`--safety`、`-a`（团队首个智能体，[冲突 C64](#s-ref-sources-and-the-conflicts-register)） | [§6.3](#s-serve-a2a) |
| `serve acp <agent-file>` | stdio，Agent Client Protocol {{help-agent docker-agent serve acp}} | 无 | `<data-dir>/session.db` | 无 | [§6.2](#s-serve-mcp-and-serve-acp) |
| `serve api <agent-file>\|<agents-dir>` | HTTP，会话与 SSE {{help-agent docker-agent serve api}} | `127.0.0.1:8080` | 当前目录中的 `session.db`（[冲突 C63](#s-ref-sources-and-the-conflicts-register)） | `--auth-token`（为空则禁用鉴权）、`--max-request-size`（默认 `1048576`）、`--session-workingdir-root`、`--pull-interval`（0 表示禁用）、`--fake`、`--record` | [§6.1](#s-serve-api-and-serve-chat) |
| `serve chat <agent-file>` | HTTP，`/v1/chat/completions` 与 `/v1/models` {{help-agent docker-agent serve chat}} | `127.0.0.1:8083` | 无此标志 | `--api-key`、`--api-key-env`、`--insecure-no-auth`、`--cors-origin`、`--safety`、`--conversations-max`、`--conversation-ttl`（默认 `30m0s`）、`--request-timeout`（默认 `5m0s`）、`--max-idle-runtimes`（默认 `4`）、`--max-request-size`、`-a`（未设置时暴露全部智能体） | [§6.1](#s-serve-api-and-serve-chat) |
| `serve mcp <agent-file>` | 默认 stdio，传入 `--http` 时使用流式 HTTP {{help-agent docker-agent serve mcp}} | 启用 `--http` 时为 `127.0.0.1:8081` | 无此标志 | `--auth-token`、`--insecure-no-auth` 与 `--safety` 仅限 `--http` 模式；`--attach [latest]` 用于挂载运行中的 TUI；`--tool-name`、`--mcp-keepalive`（仅 stdio）、`-a`（未设置时暴露全部智能体） | [§6.2](#s-serve-mcp-and-serve-acp) |

帮助文本在 `serve a2a`、`serve chat` 与 `serve mcp --http` 上列出了四种安全模式，但未写明各自的默认值。因此各服务端内部的安全策略默认值并未在帮助文本中记录。

## 附加命令（Additional commands） {#s-ref-docker-agent-commands-additional-commands}

| 命令 | 用途 | 关键标志 | 运行条件 | 正文节 |
|---|---|---|---|---|
| `completion` | 生成指定 shell 的自动补全脚本 {{help-agent docker-agent}} | 其帮助页未收入本地归档树 | 无 | 无 |
| `help` | 查看任意命令的帮助信息 {{help-agent docker-agent}} | 其帮助页未收入本地归档树 | 无 | 无 |
| `version` | 打印版本号与提交哈希 {{help-agent docker-agent version}} | 无 | 无 | [§1.1](#s-sbx-and-docker-agent) |

在实录机器上执行 `docker-agent version` 打印的版本为 `v1.149.0`，`Commit: Homebrew`（[来源记录](manuals/docker-sandboxes-101/research/sources/probes/docker-agent-version.txt)）。

Sources: research/sources/help-docker-agent.md（全部 `docker-agent` 帮助页，docker-agent v1.149.0，Commit: Homebrew）; research/sources/docs-docker-agent.md（页面 features/cli 中的 `getting-started`、`--config-dir` 与 `--data-dir`）; research/sources/probes/docker-agent-version.txt, docker-agent-toolsets.txt; research/conflicts-register.md 第 C48、C59、C60、C63、C64、C65、C66、C68、C75 条; manual.json（节文件与 ID）
