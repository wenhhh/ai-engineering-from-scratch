# 术语表与插图索引

> 下表中的每个术语在全手册范围内只有唯一含义，并标明了给出其正式定义的章节；随后的插图索引按各自阐述的核心论断列出全手册所有插图。

每个术语只在一处给出完整定义，即最后一列指出的章节，并附有该节引用的权威来源。下列释义均出自本手册来源参考中列出的帮助文本、Schema、套件规范及官方文档。

## 术语表 {#s-ref-glossary-and-index-of-figures-glossary}

| 术语 | 本手册中的含义 | 定义所在节 |
|---|---|---|
| 智能体（Agent） | `agents` 下的一个条目，包含模型、指令、工具集以及可选的子智能体 | [5.2](#s-agents-models-and-providers) |
| 智能体文件（Agent file） | `docker-agent run` 加载的 YAML 或 HCL 文件，在 Schema 中标题为 Docker Agent Configuration，包含 `agents`、`models`、`providers`、`toolsets` 及它们之间的规则 | [5.2](#s-agents-models-and-providers) |
| 混合模型（Alloy） | 用逗号连接的两个模型引用 `a,b`，运行时在同一次对话中交替调用这两个模型 | [5.2](#s-agents-models-and-providers) |
| 证明（Attestation） | 附着在制品上的签名声明：可以是套件上的 SLSA 出处证明，也可以是共享智能体上的 DSSE 发布声明 | [4.3](#s-sbx-kit-pack-push-sign-and-verify) 与 [6.4](#s-share-push-and-share-pull) |
| 审计记录（Audit record） | 守护进程为每次策略裁决写入 auditkit 目录的单行 JSONL 记录，按时间、条数与文件大小自动轮转 | [7.2](#s-org-policies-profiles-and-the-audit-log) |
| 后台智能体（Background agent） | 由 `run_background_agent` 启动的子智能体，在父智能体继续执行的同时在后台运行 | [sub_agents、transfer_task 与 background_agents](#s-sub-agents-transfer-task-and-background-agents) |
| 绑定（Binding） | `credentials.yaml` 中的一条记录，标明某项服务所使用的凭据机制及获批域名 | [3.5](#s-sbx-secret-set-import-and-set-custom) |
| 能力（Capability） | 套件向宿主机发起的带类型、带版本请求，格式为 `com.docker.sandbox/<name>@N`，响应结果为允许、拒绝或弹窗确认 | [4.2](#s-com-docker-sandbox-capabilities) |
| 录像带（Cassette） | `--record` 写入的模型 API 交互记录文件，供 `--fake` 离线重放 | [5.1](#s-docker-agent-run-new-and-doctor) |
| 克隆模式（Clone mode） | `--clone` 工作区模式：宿主机仓库以只读方式挂载在 `/run/sandbox/source`，智能体在私有克隆中工作，其提交通过 `sandbox-<name>` 远程库取回宿主机 | [3.2](#s-clone-and-run-sandbox-source) |
| 云沙箱（Cloud sandbox） | 通过 `sbx --cloud` 在 Docker 云端算力上运行的沙箱，无宿主机工作区，具备规格（shape）与 TTL | [7.1](#s-sbx-cloud-run-move-and-ttl) |
| 委派（Delegation） | 即 `transfer_task` 工具：父智能体将任务派发给子智能体，后者在子会话中运行并返回结果 | [sub_agents、transfer_task 与 background_agents](#s-sub-agents-transfer-task-and-background-agents) |
| 环境文件（Environment file） | `sbxenv.yaml`，用于集中声明单个沙箱的智能体、套件、工作区、密钥、端口、MCP 服务器与宿主机命令 | [4.4](#s-sbxenv-yaml-and-sbx-env-plan) |
| 环境计划（Environment plan） | 由 `sbx env plan` 打印的变更清单，列出应用环境文件将会配置的所有内容，在 `create` 或 `run` 执行前供审批确认 | [4.4](#s-sbxenv-yaml-and-sbx-env-plan) |
| 评估（Eval） | 由 `docker-agent eval` 在容器中重放并评分的已保存会话 | [5.6](#s-session-db-sessions-diff-and-eval) |
| 变体补丁（Flavor） | 定义在 `flavors` 下的具名 YAML 补丁，通过 `--flavor` 在解析文件前应用 | [5.2](#s-agents-models-and-providers) |
| 正向代理（Forward proxy） | 沙箱发出的 HTTP 与 HTTPS 请求所经过的宿主机代理，负责执行策略与注入凭据 | [3.4](#s-sbx-policy-log-and-the-proxy) |
| 网关（Gateway） | 沙箱在宿主机侧看到的唯一 MCP 端点，通过它访问所有已注册服务器；Toolkit 网关与托管网关是同名的独立组件 | [3.6](#s-sbx-mcp-add-load-and-static-mcp) |
| 治理配置文件（Governance profile） | 来自远程组织治理策略的具名配置组，创建沙箱时通过 `--profile` 指定 | [7.2](#s-org-policies-profiles-and-the-audit-log) |
| `handoff` | 由 `handoffs:` 自动注入的工具，将整段对话移交至同一会话中的另一个智能体，原智能体随即退出循环 | [sub_agents、transfer_task 与 background_agents](#s-sub-agents-transfer-task-and-background-agents) |
| 运行框（Harness） | 外部编码 CLI（`claude-code`、`codex`、`pi` 或 `opencode`），由它替代模型提供商来驱动智能体 | [5.1](#s-docker-agent-run-new-and-doctor) |
| 钩子（Hook） | 在智能体 33 个生命周期事件之一触发时运行的命令、内置函数、模型或评估器 | [5.5](#s-permissions-safety-and-hooks) |
| 套件（Kit） | 一个 OCI 镜像，其清单注解 `vnd.docker.sandbox.kit.descriptor` 携带能力声明；对于 `sbx kit` 命令，则指带有 `spec.yaml` 的 v1 或 v2 制品 | [4.1](#s-syntax-docker-sandbox-kit-3-and-kit-yaml) |
| 套件参数（Kit argument） | 传给套件所声明参数的值，写法为 `--kit-arg name=value` | [4.1](#s-syntax-docker-sandbox-kit-3-and-kit-yaml) |
| 套件集合（Kit set） | 仅用于列举套件的 `kind: set` 描述符，从不对外发布 | [4.1](#s-syntax-docker-sandbox-kit-3-and-kit-yaml) |
| 混入套件（Mixin） | `kind: mixin` 类型的套件：叠加在工作负载文件系统上的层，每次组合可挂载零个或多个 | [4.1](#s-syntax-docker-sandbox-kit-3-and-kit-yaml) |
| 模型引用（Model reference） | `provider/model`、`models` 中的名称、`auto`、混合模型或 `first_available` 列表 | [5.2](#s-agents-models-and-providers) |
| 模型网关（Models gateway） | 通过 `--models-gateway` 配置的地址，用于集中路由模型流量并附带 Docker 令牌 | [R.6](#s-ref-providers-and-models) |
| 权限规则（Permission rule） | 针对工具名及参数的 `allow`、`ask` 或 `deny` 模式，按 deny、allow、ask 顺序求值 | [5.5](#s-permissions-safety-and-hooks) |
| 策略（Policy） | 控制沙箱可访问范围的一组规则；本地规则可作用于全部沙箱或单个沙箱 | [3.3](#s-sbx-policy-init-allow-deny-and-check-network) |
| 策略作用域（Policy scope） | `global`（全部沙箱）或 `local`（由 `--sandbox` 指定的单个沙箱） | [3.3](#s-sbx-policy-init-allow-deny-and-check-network) |
| 预设（Preset） | `allow-all`、`balanced` 或 `deny-all`，通过 `sbx policy init` 一次性选定 | [3.3](#s-sbx-policy-init-allow-deny-and-check-network) |
| 提供商（Provider） | docker-agent 按 ID 识别的模型 API（如 `anthropic` 或 `dmr`），或 `providers` 下带自定义基础 URL 的条目 | [5.2](#s-agents-models-and-providers) |
| 代理类型（Proxy type） | `sbx policy log` 的 `PROXY` 列取值：`forward`、`forward-bypass`、`transparent`、`network` 或 `browser-open` | [3.4](#s-sbx-policy-log-and-the-proxy) |
| 代理托管（Proxy-managed） | 真实值留在宿主机、仅由代理在出站请求中替换哨兵值的凭据；也指字面哨兵值 `proxy-managed` | [3.5](#s-sbx-secret-set-import-and-set-custom) |
| 规则（Rule） | 策略中的单条放行或拒绝条目，包含 `RULE_ID`、资源模式与协议 | [3.3](#s-sbx-policy-init-allow-deny-and-check-network) |
| 安全模式（Safety mode） | `strict`、`balanced`、`restricted` 或 `autonomous`：当工具调用未命中任何权限规则时运行时的默认处置方式 | [5.5](#s-permissions-safety-and-hooks) |
| 沙箱（Sandbox） | 自带独立内核与私有 Docker Engine 的微虚拟机，智能体以容器形态运行其中；具有名称、工作区、模板与生命周期 | [2.1](#s-sbx-run-create-stop-and-rm) |
| `sandboxd` | 掌管所有本地沙箱的宿主机守护进程，通过 Unix 套接字访问 | [2.4](#s-sandboxd-diagnose-and-reset) |
| 密钥（Secret） | `sbx secret set` 存入宿主机钥匙串的值（对应 13 种服务、自定义主机或镜像仓库之一），绝不进入沙箱内部 | [3.5](#s-sbx-secret-set-import-and-set-custom) |
| 哨兵值（Sentinel） | 智能体在沙箱内看到用来替代真实密钥的占位符值，例如 `proxy-managed` | [3.5](#s-sbx-secret-set-import-and-set-custom) |
| 会话（Session） | 保存在 `session.db` 中的一次对话记录，包含每条消息、工具调用、子智能体运行与费用 | [5.6](#s-session-db-sessions-diff-and-eval) |
| 规格（Shape） | 可计费的云沙箱规格：`micro`、`small`、`medium`、`large` 或 `xl`，从 1 核 vCPU / 2048 MiB 直到 16 核 vCPU / 32768 MiB | [7.1](#s-sbx-cloud-run-move-and-ttl) |
| 技能存储（Skills store） | 由 sbx 挂载到每个沙箱中的 `SKILL.md` 技能共享目录，默认只读 | [4.5](#s-sbx-skills-add-and-skills-true) |
| 静态集合（Static set） | 创建时通过 `--static-mcp` 固定的 MCP 服务器集合，区别于之后通过 `sbx mcp load` 动态挂载的服务器 | [3.6](#s-sbx-mcp-add-load-and-static-mcp) |
| 子智能体（Sub-agent） | 列在 `sub_agents` 中、供父智能体通过 `transfer_task` 委派任务的智能体 | [sub_agents、transfer_task 与 background_agents](#s-sub-agents-transfer-task-and-background-agents) |
| 模板（Template） | 沙箱启动所用的容器镜像：默认的 `docker/sandbox-templates:<agent>` 镜像、已保存的快照或导入的 tar 包 | [2.3](#s-sbx-template-save-and-load) |
| 工具集（Toolset） | `toolsets` 下的一个条目，其 `type` 取自 27 种内置类型之一，用于为智能体提供一组工具 | [5.3](#s-toolsets-and-mcps) |
| 透明代理（Transparent proxy） | 拦截 HTTP 与 HTTPS 之外 TCP 流量的宿主机代理，负责执行策略且不注入任何凭据 | [3.4](#s-sbx-policy-log-and-the-proxy) |
| TTL | 云沙箱的存活时间，默认 1 小时，自创建起上限为 24 小时 | [7.1](#s-sbx-cloud-run-move-and-ttl) |
| 工作负载（Workload） | `kind: workload` 类型的套件：提供根文件系统及 entrypoint、cmd、env、user 与 workdir，每次组合有且仅有一个 | [4.1](#s-syntax-docker-sandbox-kit-3-and-kit-yaml) |
| 工作区（Workspace） | 沙箱按相同绝对路径挂载的宿主机目录，默认可读写，额外路径可标记为 `:ro` | [2.1](#s-sbx-run-create-stop-and-rm) |

## 插图索引 {#s-ref-glossary-and-index-of-figures-index-of-figures}

每个图号均链接到对应的插图，“论断”即为图注开头的加粗主旨句。

```figure-index
```

Sources: 依据 research/plan.md 规划的 2.1 至 7.2 节定义段; research/sources/help-sbx.md（`sbx create claude`、`sbx template`、`sbx kit`、`sbx policy`、`sbx policy init`、`sbx policy allow network`、`sbx policy log`、`sbx secret`、`sbx secret set-custom`、`sbx mcp ls`、`sbx run`、`sbx template load`、`sbx ttl`、`sbx policy profile`、`sbx daemon status`、`sbx skills`）; research/sources/help-docker-agent.md（`run`、`eval`、`serve`）; research/sources/agent-schema.json（`AgentConfig`、`HooksConfig`、`HarnessConfig`、`Toolset`）; research/sources/SPEC-v3-at-v3.0.0-m.8.md §1、§3.4、§7; research/sources/docs-sandboxes.md（页面 architecture、configuration/credentials、governance/audit）; research/sources/docs-docker-agent.md（页面 concepts/models、concepts/agents、configuration/flavors、configuration/permissions、features/sessions、features/cli）; front.md 与 sections/ 下所有文件中的 figure 块
