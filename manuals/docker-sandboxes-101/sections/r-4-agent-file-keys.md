# 智能体文件键参考

> 完整收录 Schema 第 16 版中智能体文件的每一个配置键，按所属配置块分组，列出类型、默认值、是否必填及其在 v1.149.0 版 `agent-schema.json` 中的含义。

该 Schema 标题为 Docker Agent Configuration，本手册钉住的是标签 v1.149.0（提交 bf4169cdd31229d52385410c52c3dcc59b497858）处的版本 {{schema Docker Agent Configuration}}。其 `version` 枚举范围为 `"0"` 至 `"16"`，因此 `"16"` 为当前最新版本 {{schema version}}。顶层及下文所有配置块都将 `additionalProperties` 设为 `false`，因此任何未知键都会导致加载失败。顶层唯一必填的键是 `agents` {{schema agents}}。“是否必填”列反映该键是否出现在 Schema 的 `required` 列表中；“默认值”取自 Schema 的 `default` 字段，`none` 表示 Schema 未规定默认值。

## 顶层键 {#s-ref-agent-file-keys-top-level-keys}

全部 16 个顶层键均来自根对象的 `properties` {{schema properties}}。文档页面 `configuration/overview` 介绍了其中的可复用块 `mcps`、`rag`、`commands`、`skills` 与 `toolsets`。

| 键名 | 类型 | 默认值 | 是否必填 | 含义 |
|---|---|---|---|---|
| `version` | string，`"0"` 至 `"16"` | 无 | 否 | 配置文件版本号 |
| `providers` | ProviderConfig 映射表 | 无 | 否 | 可复用的提供商默认配置：`base_url`、`token_key`、`api_type` |
| `agents` | AgentConfig 映射表 | 无 | 是 | 智能体定义集合，至少需定义一个 |
| `models` | ModelConfig 映射表 | 无 | 否 | 具名模型配置 |
| `mcps` | MCPToolset 映射表 | 无 | 否 | 可复用的 MCP 服务器定义，可在工具集中按名称引用 |
| `rag` | RAGToolset 映射表 | 无 | 否 | 可复用的 RAG 数据源定义 |
| `commands` | Commands 映射表 | 无 | 否 | 具名命令组，配合 `use_commands` 合并 |
| `skills` | SkillsConfig 映射表 | 无 | 否 | 具名技能组，配合 `use_skills` 合并 |
| `toolsets` | Toolset 映射表 | 无 | 否 | 具名工具集定义，配合 `use_toolsets` 追加 |
| `metadata` | Metadata | 无 | 否 | 作者、许可证、README、描述、版本与标签 |
| `permissions` | PermissionsConfig | 无 | 否 | 作用于整份文件的工具审批匹配模式 |
| `runtime` | RuntimeDefaults | 无 | 否 | 作者期望的默认运行选项；CLI 标志与用户设置优先级更高 |
| `budget` | BudgetConfig | 无 | 否 | 单次运行的预算上限，由其中所有子会话共享 |
| `budgets` | BudgetConfig 映射表 | 无 | 否 | 具名预算；共用同一预算名的智能体共享同一个上限 |
| `flavors` | object 或 null 的映射表 | 无 | 否 | 具名 YAML 补丁（通过 `--flavor` 应用），遵循 JSON Merge Patch 规则，支持 `key+` 追加与 `key-` 移除 |
| `evaluators` | EvaluatorConfig 映射表 | 无 | 否 | 具名且由模型提供商驱动的评估器，用于 `tool_guard` 与路由钩子 |

## agents 下的键 {#s-ref-agent-file-keys-keys-under-agents}

单个智能体的所有键均来自 `AgentConfig` {{schema AgentConfig}}。文档 `configuration/agents` 解释了这些键，`configuration/structured-output` 介绍了 `structured_output`，而 `features/harnesses` 介绍了 `harness`。

| 键名 | 类型 | 默认值 | 是否必填 | 含义 |
|---|---|---|---|---|
| `model` | string | 无 | 否 | 来自 `models` 的模型名或 `provider/model` 引用 |
| `fallback` | FallbackConfig：`models`（数组）、`retries`（默认 `2`）、`cooldown`（默认 `1m`） | 无 | 否 | 主模型失败时按序尝试的备用模型，附带重试与冷却规则 |
| `description` | string | 无 | 否 | 智能体的功能描述 |
| `welcome_message` | string | 无 | 否 | 智能体启动时显示的欢迎语 |
| `toolsets` | Toolset 数组 | 无 | 否 | 该智能体挂载的工具集列表 |
| `instruction` | string 或 string 数组 | 无 | 否 | 系统提示词；若为列表则以空行拼接 |
| `instruction_file` | string 或 string 数组 | 无 | 否 | 相对于配置文件的文件路径，读取其内容作为指令；与 `instruction` 互斥 |
| `harness` | HarnessConfig：`type`（必填，`claude-code`、`codex`、`pi`、`opencode`）、`model`、`effort`、`agent`、`thinking` | 无 | 否 | 由外部编码 CLI 而不是模型提供商来驱动该智能体 |
| `code_mode_tools` | boolean | 无 | 否 | 只暴露一个通过 JavaScript 调用其余工具的统一工具 |
| `sub_agents` | string 数组 | 无 | 否 | 父智能体可通过 `transfer_task` 委派的子智能体：支持本地名称、OCI 引用或 `name:reference` |
| `handoffs` | string 数组 | 无 | 否 | 可以接管整段对话的智能体列表 |
| `force_handoff` | string | 无 | 否 | 在生成最终回复后总是接管对话的目标智能体 |
| `routing` | AgentRouting：`allowed_agents`（必填）、`default_agent` | 无 | 否 | 路由钩子可选的目标智能体，以及评估器不确定时的默认回退目标 |
| `add_date` | boolean | 无 | 否 | 将当前日期注入上下文 |
| `add_environment_info` | boolean | 无 | 否 | 将工作目录、git、操作系统与架构信息注入上下文 |
| `readonly` | boolean | 无 | 否 | 在每个工具集中仅保留带只读注解的工具 |
| `safety` | `strict`、`balanced`、`restricted`、`autonomous` | 无 | 否 | 该智能体新建会话的默认安全模式，优先级低于用户显式选择 |
| `redact_secrets` | boolean | `true` | 否 | 在工具输入、模型输入与工具输出上挂载 `redact_secrets` 内置脱敏器 |
| `max_iterations` | integer | 无 | 否 | 循环最大迭代轮数 |
| `budgets` | string 数组 | 无 | 否 | 该智能体消耗的顶层 `budgets` 名称列表 |
| `max_consecutive_tool_calls` | integer | `0`（实际意为 `5`） | 否 | 连续相同工具调用达到此次数后停止智能体 |
| `max_old_tool_call_tokens` | integer | 无（关闭截断） | 否 | 历史工具参数与结果保留的 token 上限；`-1` 表示关闭截断 |
| `max_tool_result_tokens` | integer | 无 | 否 | 单次工具结果保留的 token 数，采用中间省略截断 |
| `num_history_items` | integer | 无 | 否 | 保留的历史消息条数 |
| `session_compaction` | boolean | `true` | 否 | 达到阈值或在上下文溢出后自动压缩会话 |
| `compaction_threshold` | number | `0.9` | 否 | 触发压缩的上下文窗口占用比例；模型级配置优先级更高 |
| `compaction_model` | string | 无 | 否 | 用于生成摘要的模型；在三级配置中优先级最高 |
| `add_prompt_files` | string 数组 | 无 | 否 | 要注入上下文的提示词文件，例如 `AGENTS.md` |
| `add_prompt_files_depth` | integer | `0` | 否 | 向下搜索工作目录子层级以按路径列出同名文件的深度 |
| `commands` | object 或 array | 无 | 否 | 供斜杠命令使用的具名提示词 |
| `structured_output` | object：`name`、`description`、`schema`、`strict` | 无 | 否 | 约束响应格式的 JSON Schema，OpenAI 与 Gemini 原生支持 |
| `add_description_parameter` | boolean | 无 | 否 | 为每一次工具调用追加一个 `description` 参数 |
| `hooks` | HooksConfig | 无 | 否 | 该智能体的生命周期钩子 |
| `cache` | CacheConfig：`enabled`（默认 `false`）、`case_sensitive`（`false`）、`trim_spaces`（`false`）、`path` | 无 | 否 | 对相同问题直接重放先前缓存的回答 |
| `skills` | boolean 或 array | 无 | 否 | `true` 会加载所有发现到的技能；列表形式可混用来源、名称与内联技能 |
| `use_commands` | string 数组 | 无 | 否 | 要合并进来的顶层命令组名称 |
| `use_skills` | string 数组 | 无 | 否 | 要合并进来的顶层技能组名称 |
| `use_toolsets` | string 数组 | 无 | 否 | 要追加到内联工具集之后的顶层工具集名称 |

`skills` 下的内联技能必须包含 `name`、`description` 与 `instructions` 三个必填键，另可选 `context: fork`、`model`、`allowed_tools` 与 `toolsets` {{schema InlineSkill}}。`commands` 下的单个命令可以是一个字符串，也可以是包含 `description`、`instruction`、`agent` 与 `url` 的对象 {{schema CommandConfig}}。

## models 下的键 {#s-ref-agent-file-keys-keys-under-models}

每个键均源自 `ModelConfig` {{schema ModelConfig}}。文档 `configuration/models` 解释了这些配置，而 `configuration/routing` 介绍了 `routing`。

| 键名 | 类型 | 默认值 | 是否必填 | 含义 |
|---|---|---|---|---|
| `provider` | string | 无 | Schema 中否；文档中若未设 `first_available` 则为是 | 提供商 ID，例如 `openai`、`anthropic`、`dmr` |
| `model` | string | 无 | Schema 中否；文档中是 | 模型名称 |
| `description` | string | 无 | 否 | 供人阅读的摘要，不会发送给模型 |
| `temperature` | number | 无 | 否 | 采样温度 |
| `max_tokens` | integer | 无 | 否 | 单次响应的最大输出 token 数（并非上下文窗口大小） |
| `top_p` | number | 无 | 否 | Top-p 核采样参数 |
| `frequency_penalty` | number | 无 | 否 | 频率惩罚 |
| `presence_penalty` | number | 无 | 否 | 存在惩罚 |
| `base_url` | string | 无 | 否 | API 基础 URL，支持 `${env.VAR}` 变量替换 |
| `parallel_tool_calls` | boolean | 无 | 否 | 是否允许并行工具调用 |
| `token_key` | string | 无 | 否 | 保存令牌的环境变量名 |
| `bypass_models_gateway` | boolean | 无 | 否 | 即使全局配置了模型网关，仍直连提供商 |
| `provider_opts` | object | 无 | 否 | 提供商专属选项；对 `dmr` 而言包括 `runtime_flags`、`context_size`、`keep_alive` 等，详见 [R.6](#s-ref-providers-and-models) |
| `track_usage` | boolean | 无 | 否 | 是否统计用量 |
| `thinking_budget` | string 或 integer | 无 | 否 | 推理深度或 token 预算，具体形式见 [R.6](#s-ref-providers-and-models) |
| `task_budget` | integer 或 object | 无 | 否 | 单项任务的总 token 预算，作为 `output_config.task_budget` 发往 Anthropic |
| `routing` | RoutingRule 数组：`model`、`examples`（均必填） | 无 | 否 | 根据示例短语选择模型的路由规则；定义后该模型即成为路由器 |
| `auth` | AuthConfig：`type`（必填，`workload_identity_federation`）、`workload_identity_federation` | 无 | 否 | 非 API 密钥的身份认证方案，优先级高于提供商默认方式 |
| `first_available` | string 数组 | 无 | 否 | 按优先级排列的候选模型引用列表，选用首个已配凭据的候选；与其余键互斥 |
| `title_model` | string | 无 | 否 | 用于生成会话标题的模型 |
| `compaction_model` | string | 无 | 否 | 用于生成压缩摘要的模型 |
| `compaction_threshold` | number | `0.9` | 否 | 使用该模型的智能体触发压缩的阈值比例 |
| `capabilities` | CapabilitiesConfig：`image`、`pdf`、`audio`、`video` | 无 | 否 | 当 models.dev 目录信息有误或缺失时手动声明的附件能力 |
| `output_capabilities` | OutputCapabilitiesConfig：`image` | 无 | 否 | 声明模型是否具备图像生成能力 |
| `cost` | CostConfig：`input`、`output`、`cache_read`、`cache_write`（每百万 token 美元价格） | 无 | 否 | 覆盖目录默认价格的自定义费率 |

## providers 下的键 {#s-ref-agent-file-keys-keys-under-providers}

每个键均源自 `ProviderConfig` {{schema ProviderConfig}}。文档 `providers/custom` 对此作了说明。

| 键名 | 类型 | 默认值 | 是否必填 | 含义 |
|---|---|---|---|---|
| `provider` | string | 未设置时为 `openai` | 否 | 底层类型：`openai`、`anthropic`、`google`、`amazon-bedrock`、`dmr` 或内置别名 |
| `api_type` | `openai_chatcompletions`、`openai_responses` | Schema 中为 `openai_chatcompletions`，文档中随模型而定 | 否 | OpenAI 兼容提供商所使用的 API 协议模式 |
| `base_url` | string | 无 | 否 | 服务端点（OpenAI 兼容提供商必填），支持 `${env.VAR}` 替换 |
| `token_key` | string | 无 | 否 | 保存令牌的环境变量名 |
| `unload_api` | string | 无 | 否 | 模型卸载端点的路径或 URL，供 `unload` 内置钩子调用 |
| `temperature` | number | 无 | 否 | 默认采样温度 |
| `max_tokens` | integer | 无 | 否 | 默认最大输出 token 数 |
| `top_p` | number | 无 | 否 | 默认 Top-p |
| `frequency_penalty` | number | 无 | 否 | 默认频率惩罚 |
| `presence_penalty` | number | 无 | 否 | 默认存在惩罚 |
| `parallel_tool_calls` | boolean | 无 | 否 | 默认是否允许并行工具调用 |
| `provider_opts` | object | 无 | 否 | 透传给客户端的提供商选项 |
| `track_usage` | boolean | 无 | 否 | 默认是否统计用量 |
| `thinking_budget` | integer 或 string | 无 | 否 | 默认推理预算 |
| `task_budget` | integer 或 object | 无 | 否 | 默认任务预算 |
| `auth` | AuthConfig | 无 | 否 | 非 API 密钥的身份认证方案 |
| `compaction_model` | string | 无 | 否 | 默认压缩模型，在三级配置中优先级最低 |

`auth` 下的联邦认证配置块要求填写 `federation_rule_id`（前缀 `fdrl_`）、`organization_id` 与 `identity_token`，并可选 `service_account_id` {{schema FederationAuthConfig}}。令牌来源支持 `file`、`env`、`command`、`url`、`headers` 与 `response_field` {{schema IdentityTokenSourceConfig}}。

## toolsets 下的键 {#s-ref-agent-file-keys-keys-under-toolsets}

每条工具集配置项的键均来自 `Toolset` {{schema Toolset}}。文档 `configuration/tools` 解释了通用键，[R.5](#s-ref-toolsets) 则列出各工具集类型具体读取哪些键。

| 键名 | 类型 | 默认值 | 是否必填 | 含义 |
|---|---|---|---|---|
| `type` | 27 种名称之一 | 无 | Schema 中否 | 工具集类型 |
| `instruction` | string | 无 | 否 | 替换内置工具集说明，或通过 `{ORIGINAL_INSTRUCTIONS}` 进行扩展 |
| `toon` | string | 无 | 否 | 逗号分隔的正则表达式列表，匹配到的工具其 JSON 输出将被重编码为 TOON |
| `readonly` | boolean | 无 | 否 | 仅保留带只读注解的工具 |
| `model` | string | 无 | 否 | 用于处理该工具集返回结果的轮次所用的模型 |
| `ref` | string | 无 | 否 | `docker:<name>` 或顶层 `mcps` 中的名称 |
| `config` | any | 无 | 否 | 工具专属配置 |
| `command` | string | 无 | 否 | stdio MCP 或 LSP 服务器的启动命令 |
| `remote` | Remote：`url`（必填）、`transport_type`、`headers`、`oauth` | 无 | 否 | 远程 MCP 服务器配置 |
| `args` | string 数组 | 无 | 否 | 启动命令的参数列表 |
| `tools` | string 数组 | 无 | 否 | 允许暴露的工具名称白名单 |
| `env` | string 映射表 | 无 | 否 | 环境变量 |
| `shared` | boolean | 无 | 否 | 在智能体之间共享工具状态，用于 `think` 与 `todo` |
| `path` | string | 无 | 否 | `memory` 或 `tasks` 的持久化路径 |
| `shell` | object | 无 | 否 | `script` 工具集的脚本定义：`cmd`、`description`、`args`、`required`、`env`、`working_dir` |
| `post_edit` | PostEditConfig 数组：`path`、`cmd`（均必填） | 无 | 否 | `filesystem` 或 `file` 编辑文件后自动执行的命令 |
| `api_config` | ApiConfig：`name`、`endpoint`、`method`（必填）、`instruction`、`headers`、`args`、`required`、`output_schema` | 无 | 否 | `api` 工具集的 HTTP 工具定义 |
| `webhook_config` | WebhookConfig：`url`（必填）、`provider`、`headers`、`chat_id` | 无 | 否 | `webhook` 的推送目标配置 |
| `rag_config` | RAGConfig：`strategies`（必填）、`tool`、`docs`、`respect_vcs`（默认 `true`）、`indexing_timeout`、`results` | 无 | 否 | `rag` 的数据源与检索策略 |
| `ignore_vcs` | boolean | `true` | 否 | 在文件系统操作中排除 `.git` 与 `.gitignore` 匹配的条目 |
| `allow_list` | string 数组 | 无 | 否 | 文件工具允许访问的目录列表 |
| `deny_list` | string 数组 | 无 | 否 | 文件工具禁止访问的目录列表，优先级高于 `allow_list` |
| `defer` | boolean 或 array | 无 | 否 | 通过 `search_tool` 与 `add_tool` 按需延迟加载工具 |
| `timeout` | integer | 省略时为 `30` | 否 | `fetch`、`api`、`openapi` 的 HTTP 超时时间（秒） |
| `max_output_bytes` | integer | `30000` | 否 | `openapi` 输出的文本截断字节数；`0` 表示关闭截断 |
| `escape_html` | boolean | `false` | 否 | 多 URL `fetch` 结果中的旧式 HTML 转义开关 |
| `allowed_domains` | string 数组 | 无 | 否 | `fetch` 允许访问的主机列表 |
| `blocked_domains` | string 数组 | 无 | 否 | `fetch` 禁止访问的主机列表，与 `allowed_domains` 互斥 |
| `allow_private_ips` | boolean | 无 | 否 | 允许 `fetch`、`api`、`openapi`、`a2a` 与远程 `mcp` 访问非公网 IP 地址 |
| `sudo_askpass` | boolean | 无 | 否 | 对 `shell` 工具集启用通过宿主机界面弹出 sudo 密码输入提示 |
| `recall` | boolean | 无 | 否 | 在 `run_background_job` 上暴露 `recall` 参数 |
| `url` | string | 无 | 否 | `a2a`、`openapi` 或 `open_url` 的目标 URL |
| `headers` | string 映射表 | 无 | 否 | `openapi`、`a2a` 与 `fetch` 使用的 HTTP 请求头 |
| `name` | string | 无 | 否 | `a2a` 的工具名称 |
| `file_types` | string 数组 | 无 | 否 | `lsp` 服务器处理的文件扩展名 |
| `allowed_servers` | string 数组 | 无 | 否 | `mcp_catalog` 提供选择的目录服务器 ID |
| `blocked_servers` | string 数组 | 无 | 否 | 从目录候选列表中排除的服务器 ID |
| `models` | string 数组 | 无 | 否 | `model_picker` 可切换的模型列表 |
| `version` | string | 无 | 否 | 自动安装所用的 `owner/repo@version`，或设为 `false` 关闭自动安装 |
| `working_dir` | string | 无 | 否 | `mcp` 或 `lsp` 子进程的工作目录 |
| `lifecycle` | Lifecycle：`profile`（`resilient`、`strict`、`best-effort`）、`required`、`startup_timeout`、`call_timeout`、`restart`、`max_restarts`、`backoff` | 无 | 否 | `mcp` 或 `lsp` 工具集的进程监管规则 |

`mcps` 下的可复用条目支持 `command`、`args`、`ref`、`remote`、`config`、`version`、`env`、`tools`、`instruction`、`name`、`defer`、`working_dir` 与 `lifecycle` {{schema MCPToolset}}。`remote` 下的 OAuth 配置块支持 `clientId`、`clientSecret`、`callbackPort`、`scopes` 与 `callbackRedirectURL` {{schema RemoteOAuthConfig}}。

## permissions 下的键 {#s-ref-agent-file-keys-keys-under-permissions}

这三个键来自 `PermissionsConfig` {{schema PermissionsConfig}}，文档 `configuration/permissions` 给出了匹配模式语法。

| 键名 | 类型 | 默认值 | 是否必填 | 含义 |
|---|---|---|---|---|
| `allow` | string 数组 | 无 | 否 | 无需确认即可直接放行的模式，例如 `read_*` 或 `shell:cmd=ls*` |
| `ask` | string 数组 | 无 | 否 | 始终要求确认的模式，即使是只读工具也不例外 |
| `deny` | string 数组 | 无 | 否 | 始终拒绝的模式，优先级高于 `allow` |

## hooks 下的键 {#s-ref-agent-file-keys-keys-under-hooks}

所有钩子事件均来自 `HooksConfig` {{schema HooksConfig}}，文档 `configuration/hooks` 解释了每个事件的细节。每个事件对应一个数组。匹配器（matcher）型事件包含 `HookMatcherConfig` 条目，字段有 `matcher`、`hooks`（必填）与 `preempt_yolo` {{schema HookMatcherConfig}}；其余事件直接包含钩子定义列表。

| 事件名 | 条目类型 | 触发时机 |
|---|---|---|
| `prompt_file_guard` | 定义列表 | 在加载后的提示词文件被保存或使用之前；必须所有钩子均批准 |
| `skill_content_guard` | 定义列表 | 在原始技能文本展开之前；必须所有钩子均批准 |
| `pre_tool_use` | 匹配器 | 工具执行之前；可允许、拒绝或修改参数 |
| `post_tool_use` | 匹配器 | 工具执行完成之后，附带工具响应 |
| `permission_request` | 匹配器 | 向用户请求批准工具调用之前 |
| `session_start` | 定义列表 | 会话开始时 |
| `user_prompt_submit` | 定义列表 | 每条用户消息触发一次，在首次模型调用之前 |
| `user_steering_messages_submit` | 定义列表 | 轮次进行中追加排队消息时 |
| `user_followup_submit` | 定义列表 | 后续消息开启新轮次时 |
| `turn_start` | 定义列表 | 每次模型调用开始时，附带临时上下文 |
| `turn_end` | 定义列表 | 轮次因任何原因结束时 |
| `before_llm_call` | 定义列表 | 每次模型调用前夕 |
| `after_llm_call` | 定义列表 | 每次模型调用成功后 |
| `session_end` | 定义列表 | 会话结束时 |
| `pre_compact` | 定义列表 | 压缩对话记录之前 |
| `subagent_stop` | 定义列表 | 子智能体结束运行时 |
| `on_user_input` | 定义列表 | 智能体需要用户输入时 |
| `stop` | 定义列表 | 模型完成响应时 |
| `notification` | 定义列表 | 智能体发送错误或警告通知时 |
| `on_error` | 定义列表 | 轮次遇到错误时 |
| `on_max_iterations` | 定义列表 | 达到 `max_iterations` 上限时 |
| `on_agent_switch` | 定义列表 | 活跃智能体切换时 |
| `on_session_resume` | 定义列表 | 用户允许运行在超过 `max_iterations` 后继续时 |
| `on_tool_approval_decision` | 定义列表 | 审批链作出裁决之后，在实际调用工具或记录拒绝之前 |
| `before_compaction` | 定义列表 | 压缩即将执行前，可否决本次压缩 |
| `after_compaction` | 定义列表 | 压缩成功完成后 |
| `tool_response_transform` | 匹配器 | 工具运行完成与响应入账之间，可改写输出 |
| `tool_input_transform` | 匹配器 | 每次工具调用之前、审批之前，可修补参数 |
| `tool_guard` | 匹配器 | 输入转换之后、审批之前；任何安全模式都无法绕过 |
| `before_agent_run` | 路由定义 | 每次激活智能体时触发一次，可路由到另一个智能体 |
| `after_agent_complete` | 路由定义 | 智能体完成后触发，可路由到另一个智能体 |
| `worktree_create` | 定义列表 | `--worktree` 创建工作树后触发一次 |

单条钩子定义源自 `HookDefinition` {{schema HookDefinition}}。

| 键名 | 类型 | 默认值 | 是否必填 | 含义 |
|---|---|---|---|---|
| `type` | `command`、`builtin`、`model`、`evaluator` | 无 | 是 | 执行方式：shell 命令、进程内具名内置函数、模型或评估器 |
| `command` | string | 无 | 否 | shell 命令或内置函数名 |
| `args` | string 数组 | 无 | 否 | 传给处理器的参数 |
| `name` | string | 无 | 否 | 用于日志与事件展示的名称 |
| `timeout` | integer | `60` | 否 | 钩子超时被截断前的秒数 |
| `env` | string 映射表 | 无 | 否 | 仅对该钩子生效的环境变量 |
| `working_dir` | string | 无 | 否 | 该钩子的工作目录 |
| `on_error` | `warn`、`ignore`、`block` | `warn` | 否 | 出错、超时或输出格式错误时的行为；`pre_tool_use` 与 `tool_guard` 始终按失败即拦截（fail-closed）处理 |
| `strict_output` | boolean | `false` | 否 | 要求严格输出单个 JSON 对象并拒绝未知字段 |
| `model` | string | 无 | 否 | `model` 钩子使用的 `provider/model` |
| `prompt` | string | 无 | 否 | `model` 钩子渲染的 Go 模板 |
| `schema` | string | 无 | 否 | `pre_tool_use_decision` 可将模型回复转为裁决结果 |
| `system_prompt` | string | 无 | 否 | `model` 钩子的字面系统消息 |
| `evaluator` | string | 无 | 否 | `evaluator` 钩子引用的顶层评估器名称 |
| `evaluator_policy` | EvaluatorPolicy：`decisions`、`min_probability`、`fallback`（均必填） | 无 | 否 | 将评估器裁决映射为守卫决策的策略 |
| `routing_policy` | RoutingPolicy：`routes`、`min_probability`（均必填） | 无 | 否 | 将评估器选择映射为目标智能体的策略 |

`type` 的描述中共列出了 17 个内置函数 {{schema HookDefinition}}：`add_context`、`add_date`、`add_environment_info`、`add_prompt_files`、`add_git_status`、`add_git_diff`、`add_directory_listing`、`add_user_info`、`add_recent_commits`、`max_iterations`、`redact_secrets`、`transform_json`、`limit_large_tool_results`、`safer_shell`、`http_post`、`snapshot` 与 `unload`。

## runtime、budget、metadata 与 evaluators 下的键 {#s-ref-agent-file-keys-keys-under-runtime-budget-metadata-and-evaluators}

| 配置块 | 键名 | 类型 | 默认值 | 是否必填 | 含义 |
|---|---|---|---|---|---|
| `runtime` | `sandbox` | boolean | 无 | 否 | 默认在沙箱中运行，效果同 `--sandbox` {{schema RuntimeDefaults}} |
| `runtime` | `network_allowlist` | string 数组 | 无 | 否 | 加入沙箱放行名单的主机，格式为 `host` 或 `host:port` |
| `runtime` | `safety` | 四种模式之一 | 无 | 否 | 文件级默认安全模式，优先级低于单个智能体的 `safety` |
| `budget` | `max_cost` | number | 无 | 否 | 单次运行的最高美元费用，仅统计已定价的响应 {{schema BudgetConfig}} |
| `budget` | `max_tokens` | integer | 无 | 否 | 单次运行输入与输出 token 总数上限 |
| `budget` | `max_time` | string | 无 | 否 | 各轮次耗时之和的上限，采用 Go duration 格式 |
| `metadata` | `author`、`license`、`readme`、`description`、`version`、`tags` | 字符串，`tags` 为数组 | 无 | 否 | 描述性元数据字段；`version` 用于 OCI 发布 {{schema Metadata}} |
| `evaluators` | `provider`、`model`、`type`、`instructions` | 字符串，`type` 为 `boolean`、`choice` 或 `score` | 无 | 是 | 基于 `typesafe` 或 `openai` Decisions 后端的具名评估器 {{schema EvaluatorConfig}} |
| `evaluators` | `base_url`、`endpoint`、`token_key`、`bypass_models_gateway`、`choices`、`levels`、`timeout`、`cost` | 混合类型 | 描述中 `timeout` 为 10s | 否 | 评估器的端点、凭据与输出格式配置 |

文档页面 `configuration/budget` 与 `configuration/flavors` 通过示例解释了 `budget` 与 `flavors` 的用法。

Sources: research/sources/agent-schema.json v1.149.0 标签版（根 `properties` 及定义 `AgentConfig`、`ModelConfig`、`ProviderConfig`、`AuthConfig`、`FederationAuthConfig`、`IdentityTokenSourceConfig`、`Toolset`、`MCPToolset`、`Remote`、`RemoteOAuthConfig`、`PostEditConfig`、`ApiConfig`、`WebhookConfig`、`RAGConfig`、`Lifecycle`、`PermissionsConfig`、`HooksConfig`、`HookMatcherConfig`、`HookDefinition`、`RuntimeDefaults`、`BudgetConfig`、`Metadata`、`EvaluatorConfig`、`EvaluatorPolicy`、`AgentRouting`、`RoutingPolicy`、`RoutingRule`、`FallbackConfig`、`CacheConfig`、`CapabilitiesConfig`、`OutputCapabilitiesConfig`、`CostConfig`、`HarnessConfig`、`InlineSkill`、`CommandConfig`）; research/sources/docs-docker-agent.md（页面 configuration/overview、configuration/agents、configuration/models、providers/custom、configuration/tools、configuration/permissions、configuration/hooks、configuration/budget、configuration/flavors、configuration/routing）; research/sources/README.md（Schema 副本钉住版本说明）
