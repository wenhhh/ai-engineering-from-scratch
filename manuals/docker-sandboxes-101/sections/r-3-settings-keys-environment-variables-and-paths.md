# 设置键、环境变量与路径参考

> 收录 2026-10-08 执行 `sbx settings list` 打印出的每一个键、两款工具读取的每一个环境变量，以及它们在 macOS 上使用的每一个路径，并逐一标明来源。

`sbx settings list` 在实录机器上共打印出 31 个设置键，其来源（SOURCE）全部为 `default`（[来源记录](manuals/docker-sandboxes-101/research/sources/probes/sbx-settings-list.txt)）。每个键的取值按以下优先级解析：首先是该键对应的环境变量，其次是通过 `sbx settings set` 写入的用户覆盖值，最后才是内置默认值 {{docs-sbx Settings}}。RESTART 列为 `yes` 表示已运行的守护进程侧消费方需要执行 `sbx daemon restart`，而新建沙箱与受支持的 CLI 客户端会立即采用新值 {{help-sbx sbx settings list}}。CLI 表格会截断较长的说明文字，下表的“含义”列在文档设置页有对应条目时已据实补全；若文档中未收录，则会注明并给出 `sbx settings list --json` 的完整说明文本（[实录输出](manuals/docker-sandboxes-101/capture/out/02-settings.json)）。

## 设置键一览 {#s-ref-settings-keys-environment-variables-and-paths-the-settings-keys}

| 键名 | 类型 | 默认值 | 需重启 | 含义 |
|---|---|---|---|---|
| `claude.remoteControl` | bool | `false` | 否 | 允许 Claude Code 的 `/remote-control` 通道使用自身会话令牌鉴权，而不是由代理替换为宿主机凭据（文档） |
| `clipboard.imagePaste` | bool | `false` | 否 | 允许沙箱中的智能体读取宿主机剪贴板图片，从而可用 Ctrl+V 粘贴截图（文档） |
| `diagnostics.autoUpload` | string | 空 | 否 | 守护进程报错后自动上传诊断信息的授权状态：`yes`、`no`，或留空表示尚未决定（文档） |
| `env.rememberHostCommands` | bool | `false` | 否 | 首次审批通过后，仅在环境文件中的宿主机命令发生变化时再次询问（文档） |
| `kit.allowExtractedAgents` | bool | `true` | 否 | 放行已从 sbx 拆分为套件的智能体固定套件引用，即使其不在 `kit.allowedSources` 内，并豁免 `kit.requireSignature` 校验（文档） |
| `kit.allowLocalKits` | bool | `true` | 否 | 允许使用本地目录与 ZIP 文件形式的套件（文档） |
| `kit.allowedSources` | json | `["docker.io/"]` | 否 | 允许的远程套件来源前缀 JSON 数组，按路径段边界匹配；`["*"]` 表示允许任意来源（文档） |
| `kit.ignoreTransparencyLog` | bool | `false` | 否 | 校验无密钥套件签名时不检查 Rekor 记录，适用于使用 `--tlog-upload=false` 签名的套件（文档） |
| `kit.requireSignature` | bool | `false` | 否 | 拒绝未签名或由不受信任签名方签署的套件；ZIP 套件无法携带签名，因此一律被拒绝（文档） |
| `kit.trustedSigners` | json | 通过 Google 签发方且以 `@docker.com` 结尾的身份 | 否 | 签名方策略 JSON 数组：可为无密钥身份及其签发方，或公钥文件路径（文档） |
| `mcp.forceLocalGateway` | bool | `false` | 是 | 当账号本应使用托管网关时，强制改用本地 MCP 网关（文档） |
| `model.providers` | json | `{}` | 否 | 供 `sbx run --model` 使用的推理端点 JSON 对象，每项包含 `url`、`wire` 与 `apiKeyEnv`（文档） |
| `no_proxy` | string | 空 | 是 | 沙箱、守护进程与受支持 CLI 流量共用的代理排除列表（文档） |
| `no_proxy.daemon` | string | 空 | 是 | 仅用于守护进程与 CLI 请求的代理排除列表；非空时会覆盖该作用域下的共用列表（文档） |
| `no_proxy.sandbox` | string | 空 | 是 | 仅用于沙箱出站流量的代理排除列表；非空时会覆盖沙箱作用域下的共用列表（文档） |
| `platform.allowExperimentalFeatures` | bool | `true` | 否 | 启用实验性功能。CLI 文本已完整；文档则称默认值为 `false`（[冲突 C18](#s-ref-sources-and-the-conflicts-register)） |
| `platform.images.registryMirror` | string | 空 | 否 | 解析到 Docker Hub 的模板与套件引用所使用的镜像站主机名，不带 URL scheme（文档） |
| `platform.images.useDHI` | bool | `false` | 否 | 默认智能体模板改用 Docker Hardened Image 变体 `dhi/sbx-templates:<tag>`（文档） |
| `proxy` | string | 空 | 是 | 用于沙箱、守护进程与 CLI 流量的上游代理：可为 HTTP/HTTPS/SOCKS5 URL、PAC 来源、`system` 或 `direct`（文档） |
| `proxy.daemon` | string | 空 | 是 | 仅用于守护进程请求与受支持 CLI 请求的上游代理（文档） |
| `proxy.integratedAuth` | bool | `false` | 是 | 使用 Windows 登录身份进行 NTLM 或 Kerberos 鉴权，在 macOS 与 Linux 上无效（文档） |
| `proxy.sandbox` | string | 空 | 是 | 仅用于沙箱出站流量的上游代理，会覆盖该作用域下的 `proxy`（文档） |
| `sandbox.disk.dockerVolume` | string | `10g` | 否 | 新建沙箱的 `/var/lib/docker` 卷大小，最小 512 MiB；已有卷保持原大小不变（文档） |
| `skills.defaultMode` | string | `readonly` | 否 | 省略 `--skills` 时共享技能存储的默认模式：`readonly`、`readwrite` 或 `off`（文档） |
| `ssh.agentForwardingEnabled` | bool | `true` | 是 | 允许客户端将 SSH agent 转发进沙箱；私钥仍保留在宿主机上（文档） |
| `ssh.agentSocketPath` | string | 空 | 是 | 固定的宿主机 SSH agent 套接字路径；留空则使用各客户端各自提供的套接字（文档） |
| `ssh.autoCreate` | bool | `false` | 是 | 当通过 SSH 连接的目标沙箱不存在时自动创建。文档无此条目（[冲突 C20](#s-ref-sources-and-the-conflicts-register)） |
| `ssh.defaultAgent` | string | `shell` | 是 | SSH 自动创建沙箱时使用的内置智能体。文档无此条目 |
| `ssh.defaultTemplate` | string | 空 | 是 | SSH 自动创建沙箱时覆盖使用的模板镜像（留空则使用智能体默认模板）。文档无此条目 |
| `ssh.workspaceRoot` | string | 空 | 是 | 存放 SSH 自动创建沙箱工作区的宿主机目录（留空则无挂载，仅容器内部）。文档无此条目 |
| `tls.allowNegativeSerial` | bool | `false` | 是 | 接受带有负序列号的服务器证书，部分 TLS 审计代理会签发此类证书（文档） |

配置值类型包括 `bool`、`int`、`float`、`string` 与 `json`；若覆盖值与管理员约束冲突，操作会被拒绝 {{help-sbx sbx settings set}}。大多数变更会在约五秒内生效 {{help-sbx sbx settings}}。

## 文档提及但 CLI 未打印的键 {#s-ref-settings-keys-environment-variables-and-paths-keys-the-docs-name-that-the-cli-did-not-print}

文档设置页、三篇指南以及一条发布说明中还提到了 `sbx settings list` 未输出的若干键（[冲突 C19](#s-ref-sources-and-the-conflicts-register)）。本手册仅在此集中列出这些键，其他章节不再重复。

| 键名 | 文档出处 | 文档说明 |
|---|---|---|
| `feature.model` | 本地模型指南 | 在开启 `platform.allowExperimentalFeatures true` 后执行 `sbx settings set feature.model true`，可启用 `sbx run --model` {{docs-sbx Run a local model}} |
| `feature.sandbox-gpu` | GPU 指南 | 同一对命令可开启隐藏的 `--gpu` 标志 {{docs-sbx Turn on the feature}} |
| `feature.udp-egress` | 网络策略页面 | 同一对命令可启用 `sbx policy allow network --protocol udp` {{docs-sbx Allow outbound UDP}} |
| `diagnostics.autoUploadErrorCooldownInDays` | 设置页面 | 整数，默认 `1`，表示两次自动上传之间的间隔天数，仅在 `diagnostics.autoUpload` 为 `yes` 时生效 {{docs-sbx Settings}} |
| `feature.ssh` | v0.34.0 发布说明 | `sbx settings set feature.ssh true` 可启用实验性原生 SSH 端点 {{rel-sbx v0.34.0}} |

## sbx 读取的环境变量 {#s-ref-settings-keys-environment-variables-and-paths-environment-variables-that-sbx-reads}

以下变量用于配置宿主机侧行为。它们绝不会在沙箱内部注入环境变量，且守护进程仅在启动时读取它们 {{docs-sbx Settings}}。

| 环境变量 | 对应设置或作用 |
| --- | --- |
| `DOCKER_SANDBOXES_CLIPBOARD_IMAGE_PASTE` | `clipboard.imagePaste` |
| `DOCKER_SANDBOXES_CLAUDE_REMOTE_CONTROL` | `claude.remoteControl` |
| `DOCKER_SANDBOXES_USE_DHI` | `platform.images.useDHI` |
| `DOCKER_SANDBOXES_KIT_ALLOWED_SOURCES` | `kit.allowedSources` |
| `DOCKER_SANDBOXES_KIT_ALLOW_LOCAL` | `kit.allowLocalKits` |
| `DOCKER_SANDBOXES_KIT_ALLOW_EXTRACTED_AGENTS` | `kit.allowExtractedAgents` |
| `DOCKER_SANDBOXES_KIT_REQUIRE_SIGNATURE` | `kit.requireSignature` |
| `DOCKER_SANDBOXES_KIT_TRUSTED_SIGNERS` | `kit.trustedSigners` |
| `DOCKER_SANDBOXES_KIT_IGNORE_TLOG` | `kit.ignoreTransparencyLog` |
| `DOCKER_SANDBOXES_PROXY` | `proxy.sandbox`，仅限沙箱流量 |
| `DOCKER_SANDBOXES_NO_PROXY` | `no_proxy.sandbox`，仅限沙箱流量 |
| `DOCKER_SANDBOXES_SSH_AUTO_CREATE` | `ssh.autoCreate` |
| `DOCKER_SANDBOXES_SSH_DEFAULT_AGENT` | `ssh.defaultAgent` |
| `DOCKER_SANDBOXES_SSH_DEFAULT_TEMPLATE` | `ssh.defaultTemplate` |
| `DOCKER_SANDBOXES_SSH_WORKSPACE_ROOT` | `ssh.workspaceRoot` |
| `DOCKER_SANDBOXES_MODEL_PROVIDERS` | `model.providers` |
| `DOCKER_SANDBOXES_ALLOW_EXPERIMENTAL_FEATURES` | `platform.allowExperimentalFeatures` |
| `DOCKER_SANDBOXES_TLS_ALLOW_NEGATIVE_SERIAL` | `tls.allowNegativeSerial` |
| `HTTP_PROXY`、`HTTPS_PROXY`、`NO_PROXY` 及其小写形式 | 未配置 `proxy` 或 `no_proxy` 设置时作为上游代理 |
| `DOCKER_SANDBOXES_DOCKER_SIZE` | 单次创建时分配的 Docker 数据盘大小，例如 `30g` |
| `DOCKER_SANDBOXES_ROOT_SIZE` | 单次创建时分配的根文件系统大小，例如 `40g` |
| `DOCKER_SANDBOXES_CLONED_WORKSPACE_SIZE` | `--clone` 沙箱私有克隆盘的大小 |
| `DOCKER_SANDBOXES_ENABLE_VIRTIOFS_CACHE` | 设为 `0` 时关闭工作区挂载的 virtiofs 缓存 |
| `SBX_NO_TELEMETRY` | 设为 `1` 时关闭 CLI 用量遥测 |
| `DOCKER_ACCESS_TOKEN` | `sbx env` 命令使用的 Docker 身份，按令牌隔离状态作用域 |
| `SBX_MCP_URL` | 设为 `none` 时改用本地 MCP 数据平面，而非托管网关 |
| `SANDBOXES_STORAGE_ROOT` | 本地归档来源中未见文档记录；调研笔记指出其源自 v0.29.0 发布说明，但归档发布列表未保留该条正文 |

环境文件中的宿主机生命周期命令会收到 `SBX_LIFECYCLE_PHASE`、`SBX_ENV_FILE`、`SBX_ENV_FILES`、`SBX_ENV_DIR`、`SBX_SANDBOX_NAME`、`SBX_AGENT` 与 `SBX_WORKSPACE` {{docs-sbx Environment files}}；在云端创建完成后还会额外收到 `SBX_SANDBOX_ID` {{help-sbx sbx env}}。

## docker-agent 读取的环境变量 {#s-ref-settings-keys-environment-variables-and-paths-environment-variables-that-docker-agent-reads}

v1.30.0 的更名将变量前缀由 `CAGENT_` 改为 `DOCKER_AGENT_`，同时旧名称依然有效（[冲突 C53](#s-ref-sources-and-the-conflicts-register)）{{rel-agent v1.30.0}}。

| 环境变量 | 旧名称 | 含义 |
| --- | --- | --- |
| `DOCKER_AGENT_DATA_DIR` | 无 | 数据目录，等价于 `--data-dir`；v1.147.0 新增 |
| `DOCKER_AGENT_CONFIG_DIR` | `CAGENT_CONFIG_DIR` | 配置目录，等价于 `--config-dir`；v1.100.0 新增 |
| `DOCKER_AGENT_MODELS_GATEWAY` | `CAGENT_MODELS_GATEWAY` | 将模型流量路由至指定网关，等价于 `--models-gateway` |
| `DOCKER_AGENT_DEFAULT_MODEL` | `CAGENT_DEFAULT_MODEL` | 未指定模型时使用的默认模型，格式为 `provider/model` |
| `DOCKER_AGENT_HIDE_TELEMETRY_BANNER` | `CAGENT_HIDE_TELEMETRY_BANNER` | 设为 `1` 仅隐藏首次运行的遥测提示横幅 |
| `TELEMETRY_ENABLED` | 无（无前缀） | 设为 `false` 关闭遥测（[冲突 C67](#s-ref-sources-and-the-conflicts-register)） |
| `DOCKER_AGENT_AUTO_UPDATE` | 无 | 设为 `1`、`true`、`yes` 或 `on` 允许独立发行二进制自动更新；v1.74.0 新增 |
| `DOCKER_AGENT_NO_TOKEN_EXCHANGE` | 无 | 设为 `1` 阻止将 `docker login` 访问令牌交换为 Docker 令牌 |
| `DOCKER_AGENT_HUB_LOGIN_URL` | 无 | 将令牌交换指向 Docker 预发布环境，仅限 HTTPS `docker.com` URL |
| `DOCKER_AGENT_AUTO_INSTALL` | 无 | 设为 `false` 关闭从 aqua 注册表自动安装工具 |
| `DOCKER_AGENT_TOOLS_DIR` | 无 | 已安装工具目录，默认 `~/.cagent/tools/` |
| `DOCKER_AGENT_NO_SETUP` | 无 | 设为 `1` 时，即使没有可用模型也不弹出配置向导 |
| `DOCKER_AGENT_BOARD_EDITOR` | `BOARD_EDITOR`（保留一个版本） | 看板打开工作树时使用的编辑器，默认 `code` |
| `DOCKER_AGENT_PPROF_ADDR` | `CAGENT_PPROF_ADDR` | Go pprof 服务监听的回环地址；文档仍打印旧名称 |
| `DOCKER_AGENT_ENCRYPT_KEY` | 无 | `share push --key` 与 `share pull --key` 使用的密钥 |
| `GITHUB_TOKEN` | 无 | 提高自动安装器的 GitHub API 速率限制 |
| `CAGENT_ASKPASS_SOCKET`、`CAGENT_ASKPASS_TOKEN` | 无（仍保留 `CAGENT_` 前缀） | `shell` 工具集的 sudo 桥接变量，仅对调用 `sudo` 的命令设置 |
| `CAGENT_EXP_DEBUG_LAYOUT`、`CAGENT_HIDE_TELEMETRY` | 已在 v1.30.0 更名 | 本地归档来源中未记录更名后的新名称 |

诸如 `ANTHROPIC_API_KEY` 之类的提供商凭据变量列于 [R.6](#s-ref-providers-and-models)。

## macOS 上的路径 {#s-ref-settings-keys-environment-variables-and-paths-paths-on-macos}

实录宿主机运行在 macOS 上，因此下表优先列出 macOS 路径，并在文档有说明时附上 Linux 与 Windows 对应路径。请将 `rohitghumare` 替换为你自己的用户名。

| 路径 | 存放内容 | 所属工具 |
| --- | --- | --- |
| `~/Library/Application Support/com.docker.sandboxes/` | sbx 状态根目录，在 `sbx reset` 后作为最后手段才需删除 | sbx |
| `.../com.docker.sandboxes/sandboxes/sandboxd/sandboxd.sock` | `sandboxd` 的 Unix 套接字 | sbx |
| `.../com.docker.sandboxes/sandboxes/sandboxd/daemon.log` | 守护进程日志 | sbx |
| `.../com.docker.sandboxes/sandboxes/agent-skills` | 共享技能存储。Linux 为 `~/.local/state/sandboxes/sandboxes/agent-skills`，Windows 为 `%LOCALAPPDATA%\DockerSandboxes\sandboxes\state\agent-skills` | sbx |
| `~/Library/Logs/com.docker.sandboxes/sandboxes/auditkit/` | 守护进程写入的审计记录。Linux 为 `${XDG_STATE_HOME:-~/.local/state}/sandboxes/sandboxes/auditkit/`，Windows 为 `%LOCALAPPDATA%\DockerSandboxes\sandboxes\logs\auditkit\` | sbx |
| `~/.config/sbx/credentials.yaml` | 凭据绑定文件。Windows 为 `%APPDATA%\sbx\credentials.yaml` | sbx |
| macOS Keychain | `sbx secret set` 背后的密钥存储。Windows 使用 Credential Manager，Linux 使用 Secret Service（若无则退回到 `~/.config/com.docker.sandboxes`） | sbx |
| `~/.sbx/run/d/containerd/containerd.sock.ttrpc` | 守护进程启动时绑定的 containerd ttrpc 套接字，见实录捕获到的报错信息 | sbx |
| `~/.sbxenv.yaml` | 基础环境文件，会合并在每个项目环境文件之下 | sbx |
| `/opt/homebrew/Caskroom/sbx/0.47.0/Sbx.app/Contents/MacOS/sbx` | Homebrew cask 安装的 CLI 二进制，其 `Contents/libexec` 下包含 `mkfs.erofs` | sbx |
| `~/.local/state/sandboxes/`、`~/.cache/sandboxes/`、`~/.config/sandboxes/` | Linux 下的三个状态目录（设置 `XDG_*` 时遵循之）；Windows 使用 `%LOCALAPPDATA%\DockerSandboxes` | sbx |
| `~/.config/cagent/config.yaml` | 用户设置、别名、全局权限与钩子，以及看板项目列表 | docker-agent |
| `~/.config/cagent/.env` | `docker agent setup` 写入提供商密钥的环境文件 | docker-agent |
| `~/.config/cagent/hooks.d/` | 钩子扩展文件目录，按字典序加载 | docker-agent |
| `~/.cagent/` | 数据目录，存放 `session.db`、worktree 与计划文件 | docker-agent |
| `~/.cagent/session.db` | 保存全部会话的 SQLite 数据库 | docker-agent |
| `~/.cagent/cagent.debug.log` | 启用 `--debug` 时写入的调试日志 | docker-agent |
| `~/.cagent/tools/bin/` | aqua 自动安装器下载的二进制文件 | docker-agent |
| `~/.cagent/plans/`、`~/.cagent/session_plans/` | 共享计划与会话级计划目录 | docker-agent |
| `~/.cagent/memory/<config-name>/memory.db` | `memory` 工具集的默认数据库 | docker-agent |
| `~/.cagent/themes/<name>.yaml` | 自定义 TUI 主题文件 | docker-agent |
| `<data-dir>/runs/<pid>.json` | 使用 `--listen` 启动运行时的发现记录 | docker-agent |
| `~/Library/Caches/cagent/` | macOS 上的缓存目录 | docker-agent |
| `~/Library/Caches/cagent/sandbox-kits/<hash>` | `run --sandbox` 暂存套件的目录，按智能体引用哈希索引 | docker-agent |
| 缓存目录下的一个私有文件 | 缓存的 Docker Bearer 令牌，具体文件名未在文档中公开 | docker-agent |
| `~/.codex/skills/`、`~/.claude/skills/`、`~/.agents/skills/` 以及项目内的 `.claude/skills/`、`.github/skills/`、`.agents/skills/` | docker-agent 自动发现 `SKILL.md` 的目录列表 | docker-agent |

更名之后，docker-agent 的目录路径依然保留了 `cagent` 名称（[冲突 C54](#s-ref-sources-and-the-conflicts-register)）。同时，没有任何机制将旧插件时期的 `~/.docker/sandboxes/` 与 `~/.sandboxd/` 状态迁移到 sbx 状态目录（[冲突 C17](#s-ref-sources-and-the-conflicts-register)）。

Sources: research/sources/probes/sbx-settings-list.txt, sbx-daemon-status.txt, sbx-diagnose.txt; capture/out/02-settings.json（四个 `ssh.*` 键的完整说明，以及 `ssh.*`、`model.providers` 与 `platform.allowExperimentalFeatures` 键对应的环境变量）; research/sources/help-sbx.md（`sbx settings`、`sbx settings list`、`sbx settings set`、`sbx env`、`sbx env create`、`sbx mcp add`、`sbx kit builder history ls`）; research/sources/docs-sandboxes.md（页面 configuration/settings、configuration/environment-files、troubleshooting、governance/audit、workflows/agent-skills 以及凭据、本地模型、GPU 与网络策略指南）; research/sources/sbx-releases.md（v0.34.0）; research/sources/help-docker-agent.md（根命令、`board`、`setup`、`share push`）; research/sources/docs-docker-agent.md（页面 features/cli、configuration/user-settings、configuration/hooks、configuration/tools、configuration/sandbox、features/sessions、guides/secrets、tools/memory、tools/shell）; research/sources/docker-agent-CHANGELOG.md（v1.30.0、v1.74.0、v1.100.0、v1.102.0、v1.139.0、v1.147.0）; research/conflicts-register.md 第 C17、C18、C19、C20、C53、C54、C67 条
