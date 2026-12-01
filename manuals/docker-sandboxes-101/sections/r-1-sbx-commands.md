# sbx 命令参考

> 完整收录 sbx 0.47.0 在 `sbx --help` 四大分组下的每一个子命令，标注其用途、关键标志、适用范围及对应正文节号。

sbx 0.47.0 的根帮助列出了四大分组共 31 个命令：Sandbox、Management、Experimental 与 Other {{help-sbx sbx}}。本地归档的来源树保存了所有响应 `--help` 的命令与子命令，共计 115 份帮助页。下表均按根帮助的顺序排列。“适用范围”标明该动词运行于本地沙箱（经由 `sandboxd`）、云沙箱（经由 `sbx --cloud`）还是两者皆可。`sbx --cloud --help` 会隐藏 `daemon`、`prune`、`settings` 与 `skills`，而 `attach`、`ttl` 与 `volume` 仅在携带 `--cloud` 时可用（[冲突 C47](#s-ref-sources-and-the-conflicts-register)）。

以下三个全局标志适用于所有命令 {{help-sbx sbx}}。

| 全局标志 | 含义 |
|---|---|
| `--cloud` | 调度至 Docker Cloud Sandboxes API，而非本地 `sandboxd` |
| `-D, --debug` | 启用调试日志 |
| `-h, --help` | 打印当前命令的帮助信息 |

## 沙箱命令（Sandbox commands） {#s-ref-sbx-commands-sandbox-commands}

| 命令 | 用途 | 关键标志 | 适用范围 | 正文节 |
|---|---|---|---|---|
| `attach SANDBOX` | 将终端接入云沙箱；若处于停止状态则先启动 {{help-sbx sbx attach}} | `--detach-keys`（默认 `Ctrl-\`） | 仅云端 | [§7.1](#s-sbx-cloud-run-move-and-ttl) |
| `cp SRC DST` | 在沙箱与宿主机之间复制文件或目录，其中一侧写成 `SANDBOX:PATH` {{help-sbx sbx cp}} | `-L, --follow-link` | 本地与云端 | [§2.2](#s-sbx-exec-cp-and-ports) |
| `create AGENT\|SANDBOX_KIT [PATH...]` | 为 11 种受支持智能体之一或根据套件引用创建沙箱，但不立即接入 {{help-sbx sbx create}} | `--name`（默认 `<agent>-<workdir>`）、`--clone`、`--cpus`（0 表示自动）、`-m, --memory`（默认宿主机内存的 50%，范围 512 MiB 至 32 GiB）、`-e, --env`、`--env-file`、`--deny-network`、`-p, --publish`、`--pull always\|missing\|never`（默认 `always`）、`--skills off\|readonly\|readwrite`（默认 `readonly`）、`--static-mcp`、`-t, --template`、`--profile`、`--kit`（实验性）、`--kit-arg`、`--kit-args-file`、`-q` | 本地与云端 | [§2.1](#s-sbx-run-create-stop-and-rm) |
| `create <agent> [PATH...]` | `claude`、`codex`、`cursor`、`devin`、`docker-agent`、`gemini`、`opencode`、`shell` 八个子命令，支持相同标志；`cagent` 为 `docker-agent` 的别名 {{help-sbx sbx create docker-agent}} | 同 `create` 的标志 | 本地与云端 | [§2.1](#s-sbx-run-create-stop-and-rm) |
| 带 `--cloud` 的 `create` | 创建无宿主机工作区的云沙箱，未指定规格时默认 2 核 CPU 与 4 GiB 内存 {{help-sbx sbx create}} | `--allow-network`、`--image-ref`、`--on-timeout stop\|restart\|delete`、`--platform`、`--ttl`、`-v, --volume`（实验性） | 仅云端 | [§7.1](#s-sbx-cloud-run-move-and-ttl) |
| `exec SANDBOX COMMAND` | 在沙箱内执行命令；若沙箱已停止则先启动 {{help-sbx sbx exec}} | `-i`、`-t`、`-u, --user`、`-w, --workdir`、`-e`、`--env-file`、`--privileged`、`--detach-keys`。不支持 `-d`；在 `--cloud` 下会拒绝 `-d`、`--user` 与 `--privileged` | 本地与云端 | [§2.2](#s-sbx-exec-cp-and-ports) |
| `ls` | 列出沙箱及其智能体、状态、已发布端口与工作区 {{help-sbx sbx ls}} | `--json`、`-q` | 本地与云端 | [§2.1](#s-sbx-run-create-stop-and-rm) |
| `move SANDBOX` | 将沙箱作为文件系统镜像在宿主机与云端之间迁移 {{help-sbx sbx move}} | `--to local\|cloud`、`--name`（默认 `moved-` 加源名称）、`--ttl`（15s 至 24h）、`--on-timeout stop\|delete`、`-f` | 本地与云端 | [§7.1](#s-sbx-cloud-run-move-and-ttl) |
| `ports SANDBOX` | 列出、发布或取消发布沙箱端口 {{help-sbx sbx ports}} | `--publish`、`--unpublish`、`--json`。不写协议时默认绑定 `tcp4` | 本地与云端 | [§2.2](#s-sbx-exec-cp-and-ports) |
| `prune` | 移除所有已停止的沙箱及其沙箱作用域密钥 {{help-sbx sbx prune}} | `--dry-run`、`--filter until=TIMESTAMP`、`-f`、`--json` | 仅本地 | [§2.1](#s-sbx-run-create-stop-and-rm) |
| `rm [SANDBOX...]` | 移除沙箱及其容器、git worktree、状态与作用域密钥 {{help-sbx sbx rm}} | `--all`（`--cloud` 下禁用）、`-f` | 本地与云端 | [§2.1](#s-sbx-run-create-stop-and-rm) |
| `run [AGENT\|SANDBOX_KIT] [PATH...] [-- AGENT_ARGS...]` | 运行智能体；若沙箱不存在则先创建 {{help-sbx sbx run}} | 包含 `create` 全部标志，另加 `-d, --detached`、`--rm`、`--name`（用于重新接入）、`--new`（云端）、`--detach-keys`（云端）。`--clone` 仅在首次创建时生效 | 本地与云端 | [§2.1](#s-sbx-run-create-stop-and-rm) |
| `stop SANDBOX...` | 停止沙箱并保留其状态 {{help-sbx sbx stop}} | 无 | 本地与云端 | [§2.1](#s-sbx-run-create-stop-and-rm) |
| `ttl [+DURATION] SANDBOX` | 查看或在 24 小时上限内延长云沙箱的 TTL {{help-sbx sbx ttl}} | `--json` | 仅云端 | [§7.1](#s-sbx-cloud-run-move-and-ttl) |

`run` 与 `create` 接受的 11 个智能体名称为：claude、codex、copilot、cursor、devin、docker-agent、droid、gemini、kiro、opencode 与 shell {{help-sbx sbx run}}。其中只有八个拥有独立的 `create` 子命令，因为 copilot、droid 与 kiro 属于公开套件（[冲突 C9](#s-ref-sources-and-the-conflicts-register)）。

## 管理命令（Management commands） {#s-ref-sbx-commands-management-commands}

| 命令 | 用途 | 关键标志 | 适用范围 | 正文节 |
|---|---|---|---|---|
| `daemon start` | 启动 `sandboxd` {{help-sbx sbx daemon start}} | `-d, --detach`、`--policy allow-all\|balanced\|deny-all` | 仅本地 | [§2.4](#s-sandboxd-diagnose-and-reset) |
| `daemon stop`、`daemon restart` | 停止或重启 `sandboxd` {{help-sbx sbx daemon}} | 无 | 仅本地 | [§2.4](#s-sandboxd-diagnose-and-reset) |
| `daemon status` | 打印守护进程状态、套接字路径与日志路径 {{help-sbx sbx daemon status}} | `--json` | 仅本地 | [§2.4](#s-sandboxd-diagnose-and-reset) |
| `daemon log-level set <target> <level>` | 设置 `proxy`、`general` 或 `all` 的日志级别 {{help-sbx sbx daemon log-level set}} | 无 | 仅本地 | [§2.4](#s-sandboxd-diagnose-and-reset) |
| `diagnose` | 执行 13 项安装环境检查 {{help-sbx sbx diagnose}} | `--json`、`-o json\|github-issue`、`--upload` | 本地与云端 | [§2.4](#s-sandboxd-diagnose-and-reset) 与 [§7.4](#s-kit-tck-diagnose-and-the-claims-this-manual-checked) |
| `mcp add <name> (--url \| --command)` | 从远程端点、注册表 URL、清单 URL、`dhi.io` 镜像或宿主机命令注册一个 MCP 服务器 {{help-sbx sbx mcp add}} | `--url`、`--command`、`--args`、`--dir`、`--local`、`--header`、`--client-id`、`--oauth-authorization-server`、`--scope`、`--no-scope`、`--resource`、`--callback-port`、`--skip-auth`、`--skip-ssrf-check`、`--disable-http2` | 本地与云端 | [§3.6](#s-sbx-mcp-add-load-and-static-mcp) |
| `mcp auth [server-name]` | 通过托管控制平面为远程服务器授权或重新授权 {{help-sbx sbx mcp auth}} | `--all`、`--scope`、`--no-scope`、`--verbose`、`--format text\|json`、`--json` | 本地与云端 | [§3.6](#s-sbx-mcp-add-load-and-static-mcp) |
| `mcp auth rm`、`mcp auth status` | 移除托管 OAuth 凭据，或在不启动 OAuth 的前提下查看状态 {{help-sbx sbx mcp auth status}} | `--all`、`-f`（仅 rm）、`--format`、`--json` | 本地与云端 | [§3.6](#s-sbx-mcp-add-load-and-static-mcp) |
| `mcp inspect <name>` | 显示单个注册项、其请求头及实际生效的 `resource` 值 {{help-sbx sbx mcp inspect}} | `--json` | 本地与云端 | [§3.6](#s-sbx-mcp-add-load-and-static-mcp) |
| `mcp load <name> --sandbox S` | 将已注册服务器挂载到运行中的沙箱，并向智能体发送 `tools/list_changed` 通知 {{help-sbx sbx mcp load}} | `--sandbox`（必填） | 本地与云端 | [§3.6](#s-sbx-mcp-add-load-and-static-mcp) |
| `mcp ls` | 按所服务的网关分组列出已注册服务器 {{help-sbx sbx mcp ls}} | `--json`、`-q` | 本地与云端 | [§3.6](#s-sbx-mcp-add-load-and-static-mcp) |
| `mcp rm <name>` | 移除一条注册记录 {{help-sbx sbx mcp rm}} | `-f` | 本地与云端 | [§3.6](#s-sbx-mcp-add-load-and-static-mcp) |
| `policy init <allow-all\|balanced\|deny-all>` | 在创建第一个沙箱前一次性初始化全局网络策略 {{help-sbx sbx policy init}} | `--sandbox`（仅云端） | 本地与云端 | [§3.3](#s-sbx-policy-init-allow-deny-and-check-network) |
| `policy allow network RESOURCES` | 为主机、域名、IP 或 CIDR 前缀添加放行规则（默认 TCP）{{help-sbx sbx policy allow network}} | `--sandbox`、`--protocol tcp\|udp` | 本地与云端 | [§3.3](#s-sbx-policy-init-allow-deny-and-check-network) |
| `policy deny network RESOURCES` | 添加优先级高于放行的拒绝规则（默认 TCP 与 UDP）{{help-sbx sbx policy deny network}} | `--sandbox`、`--protocol tcp\|udp` | 本地与云端 | [§3.3](#s-sbx-policy-init-allow-deny-and-check-network) |
| `policy check network TARGET` | 在不实际发包的前提下询问守护进程鉴权器某主机端口是否放行 {{help-sbx sbx policy check network}} | `--sandbox`、`--protocol`、`--verbose`、`--json` | 本地与云端 | [§3.3](#s-sbx-policy-init-allow-deny-and-check-network) |
| `policy inspect <policy-or-rule>` | 查看某条策略或规则及其 `RULE_ID` 与移除命令 {{help-sbx sbx policy inspect}} | `--json` | 本地与云端 | [§3.3](#s-sbx-policy-init-allow-deny-and-check-network) |
| `policy log [SANDBOX]` | 查看代理放行或拦截的主机、匹配规则、代理类型与次数 {{help-sbx sbx policy log}} | `--json`、`--limit`、`-q`、`--type all\|network\|filesystem`（文件系统日志尚未支持） | 本地与云端 | [§3.4](#s-sbx-policy-log-and-the-proxy) |
| `policy ls [SANDBOX]` | 列出策略概览（每策略一行）或单个沙箱的规则列表 {{help-sbx sbx policy ls}} | `--wide`、`--json`、`--source local\|org\|kit`、`--decision allow\|deny`、`--type`、`--created-via default\|added\|provisioned\|approval`、`--profile`、`--protocol`、`--include-inactive` | 本地与云端 | [§3.3](#s-sbx-policy-init-allow-deny-and-check-network) 与 [§7.2](#s-org-policies-profiles-and-the-audit-log) |
| `policy profile ls` | 列出远程治理策略下发的配置文件 {{help-sbx sbx policy profile ls}} | `--json`、`-q` | 本地与云端 | [§7.2](#s-org-policies-profiles-and-the-audit-log) |
| `policy reset` | 删除本地策略存储并停止守护进程，或删除云端账号策略 {{help-sbx sbx policy reset}} | `-f` | 本地与云端 | [§3.3](#s-sbx-policy-init-allow-deny-and-check-network) |
| `policy rm network` | 按 `RULE_ID` 或资源名移除一条规则 {{help-sbx sbx policy rm network}} | `--id`、`--resource`、`--sandbox`、`-f` | 本地与云端 | [§3.3](#s-sbx-policy-init-allow-deny-and-check-network) |
| `reset` | 将 sbx 还原为全新安装状态（含密钥与登录凭据）{{help-sbx sbx reset}} | `-f`、`--preserve-secrets` | 仅本地 | [§2.4](#s-sandboxd-diagnose-and-reset) |
| `secret set [SERVICE]` | 为 13 种内置服务之一、动态来源或镜像仓库凭据存储密钥 {{help-sbx sbx secret set}} | `-t`、stdin、`--ref`、`--command`、`--refresh`（默认 `55m`）、`--no-verify`、`--show-error`、`--oauth`（本地仅限 openai）、`--sandbox`、`-f`、`--registry`、`--username`、`--password-stdin`、`--registry-auth-endpoint`、`--all-sandboxes` | 本地与云端 | [§3.5](#s-sbx-secret-set-import-and-set-custom) |
| `secret import [SERVICE]` | 从宿主机环境变量导入密钥，并显示末四位字符预览 {{help-sbx sbx secret import}} | `--all`、`--force`、`--dry-run` | 本地与云端 | [§3.5](#s-sbx-secret-set-import-and-set-custom) |
| `secret ls` | 列出全局与沙箱作用域下已存储的密钥 {{help-sbx sbx secret ls}} | `-g`、`--sandbox`、`--service`、`--json`、`-q` | 本地与云端 | [§3.5](#s-sbx-secret-set-import-and-set-custom) |
| `secret rm [SERVICE]` | 移除单个密钥、仓库凭据或全部密钥 {{help-sbx sbx secret rm}} | `--sandbox`、`--all`、`--all-sandboxes`、`--registry`、`-f`。示例中还出现了标志列表未列出的 `--placeholder` | 本地与云端 | [§3.5](#s-sbx-secret-set-import-and-set-custom) |
| `secret set-custom` | 为 sbx 未内置的服务存储密钥，背后由代理对占位符进行替换 {{help-sbx sbx secret set-custom}} | `--host`（可重复）、`--env`、`--value`、`-t`、`--command`、`--ref`、`--placeholder`（`{rand}` 后缀）、`--refresh`、`--sandbox`。仅云端：`--header`、`--format`、`--name` | 本地与云端，实验性 | [§3.5](#s-sbx-secret-set-import-and-set-custom) |
| `settings get <key>` | 打印单个配置键的求值结果 {{help-sbx sbx settings get}} | `--json` | 仅本地 | [§2.5](#s-sbx-settings-list) |
| `settings list` | 列出所有设置项的值、类型、来源、是否需重启及说明 {{help-sbx sbx settings list}} | `--json`、`--no-trunc` | 仅本地 | [§2.5](#s-sbx-settings-list) 与 [R.3](#s-ref-settings-keys-environment-variables-and-paths) |
| `settings set <key> <value>`、`settings unset <key>` | 写入或移除用户级配置覆盖 {{help-sbx sbx settings set}} | 无 | 仅本地 | [§2.5](#s-sbx-settings-list) |
| `template save SANDBOX TAG` | 将沙箱快照保存到沙箱运行时镜像存储 {{help-sbx sbx template save}} | `-o, --output`（同时导出为 tar）、`--capture-mode disk\|all`（云端）、`-d, --description`（云端） | 本地与云端 | [§2.3](#s-sbx-template-save-and-load) |
| `template load FILE [NAME]` | 将 tar 包导入镜像存储，或上传为云端模板 {{help-sbx sbx template load}} | `--cpus` 与 `--memory-mib`（`--cloud` 下必填，且须为可计费规格）、`--capture-mode`、`--description` | 本地与云端 | [§2.3](#s-sbx-template-save-and-load) |
| `template ls`、`template rm TAG\|ID\|NAME` | 列出或删除模板镜像 {{help-sbx sbx template ls}} | `--json`、`-q`、`-f` | 本地与云端 | [§2.3](#s-sbx-template-save-and-load) |
| `template inspect NAME\|ID` | 查看单个云端模板的完整元数据 {{help-sbx sbx template inspect}} | `--json` | v1 仅云端 | [§2.3](#s-sbx-template-save-and-load) |
| `tui` | 打开交互式仪表盘界面 {{help-sbx sbx tui}} | 无 | 本地与云端 | [§1.1](#s-sbx-and-docker-agent) |
| `volume create\|inspect\|ls\|rm` | 管理云端持久化卷（沙箱退出时保存快照）{{help-sbx sbx volume}} | `--json`、`-q`、`-f` | 仅云端 | [§7.1](#s-sbx-cloud-run-move-and-ttl) |

不带子命令直接运行 `sbx` 会进入交互模式，而 `sbx tui` 会按名称打开仪表盘（[冲突 C44](#s-ref-sources-and-the-conflicts-register)）{{help-sbx sbx}}。

## 实验性命令（Experimental commands） {#s-ref-sbx-commands-experimental-commands}

下列每个命令的帮助页顶部都会打印一行提示：`EXPERIMENTAL: this command may change or be removed in future releases.` {{help-sbx sbx kit}}。

| 命令 | 用途 | 关键标志 | 适用范围 | 正文节 |
|---|---|---|---|---|
| `env create [PATH...]` | 制备 `sbxenv.yaml` 中的密钥与绑定并创建沙箱 {{help-sbx sbx env create}} | `-y, --auto-approve`、`--clone`、`--env-arg`、`--env-args-file`、`--kit-arg`、`--kit-args-file`、`--name`、`--skip-host-commands` | 本地与云端，实验性 | [§4.4](#s-sbxenv-yaml-and-sbx-env-plan) |
| `env run [PATH...]` | 按需创建环境沙箱并接入终端 {{help-sbx sbx env run}} | 同 `env create`，另加 `-d, --detached` | 本地与云端，实验性 | [§4.4](#s-sbxenv-yaml-and-sbx-env-plan) |
| `env plan [PATH...]` | 打印应用该环境文件会产生的变更，但不实际修改任何内容 {{help-sbx sbx env plan}} | `--clone`、`--env-arg`、`--kit-arg`、`--name`、`--skip-host-commands` | 本地与云端，实验性 | [§4.4](#s-sbxenv-yaml-and-sbx-env-plan) |
| `env exec [PATH...] -- COMMAND` | 在环境沙箱中执行命令 {{help-sbx sbx env exec}} | 同 `exec`，另加 `--env-arg`、`--env-args-file`、`--name` | 本地与云端，实验性 | [§4.4](#s-sbxenv-yaml-and-sbx-env-plan) |
| `env rm [PATH...]` | 移除环境沙箱及其制备的密钥 {{help-sbx sbx env rm}} | `-f`、`--prune-bindings`、`--env-arg`、`--name`、`--skip-host-commands` | 本地与云端，实验性 | [§4.4](#s-sbxenv-yaml-and-sbx-env-plan) |
| `kit add SANDBOX REFERENCE` | 向沙箱的套件列表追加一个混入（mixin）套件并重建沙箱 {{help-sbx sbx kit add}} | `--kit-arg`、`--kit-args-file` | 本地与云端，实验性 | [§4.3](#s-sbx-kit-pack-push-sign-and-verify) |
| `kit builder status\|rm` | 查看或移除 `sbx-kit-builder` 沙箱及其构建缓存 {{help-sbx sbx kit builder}} | `-f`（rm） | 本地，实验性 | [§4.3](#s-sbx-kit-pack-push-sign-and-verify) |
| `kit builder history export\|inspect\|logs\|ls\|rm\|trace` | 在构建器沙箱内执行对应的 `docker buildx history` 命令 {{help-sbx sbx kit builder history}} | 透传参数 | 本地，实验性 | [§4.3](#s-sbx-kit-pack-push-sign-and-verify) |
| `kit inspect REFERENCE` | 从目录、ZIP、OCI 引用或 git 仓库加载并展示套件信息 {{help-sbx sbx kit inspect}} | `--json`、`--kit-arg`、`--kit-args-file` | 本地与云端，实验性 | [§4.2](#s-com-docker-sandbox-capabilities) |
| `kit pack DIRECTORY` | 校验包含 `spec.yaml` 的目录并打包为 ZIP {{help-sbx sbx kit pack}} | `-o, --output`（默认 `<name>.zip`） | 本地与云端，实验性 | [§4.3](#s-sbx-kit-pack-push-sign-and-verify) |
| `kit provenance REFERENCE` | 打印附着在 OCI 套件上的 SLSA 出处信息（`UNSIGNED` 或 `VERIFIED`）{{help-sbx sbx kit provenance}} | `--key`、`--certificate-identity`、`--certificate-identity-regexp`、`--certificate-oidc-issuer`、`--certificate-oidc-issuer-regexp`、`--insecure-ignore-tlog`、`--json` | 本地与云端，实验性 | [§4.3](#s-sbx-kit-pack-push-sign-and-verify) |
| `kit pull REFERENCE` | 从 HTTPS 仓库拉取 v1 ZIP 或 v2 tar.gz 套件制品 {{help-sbx sbx kit pull}} | `-o, --output` | 本地与云端，实验性 | [§4.3](#s-sbx-kit-pack-push-sign-and-verify) |
| `kit push DIRECTORY REFERENCE` | 打包并推送 `spec.yaml` 套件，并将 SLSA 出处信息作为 OCI referrer 附上 {{help-sbx sbx kit push}} | `--sign`、`--key`、`--identity-token`、`--identity-token-file`、`--tlog-upload`（默认 `true`） | 本地与云端，实验性 | [§4.3](#s-sbx-kit-pack-push-sign-and-verify) |
| `kit sign REFERENCE` | 使用兼容 cosign 的 Sigstore 签名为套件签名（默认无密钥模式）{{help-sbx sbx kit sign}} | `--key`、`--identity-token`、`--identity-token-file`、`--tlog-upload` | 本地与云端，实验性 | [§4.3](#s-sbx-kit-pack-push-sign-and-verify) |
| `kit validate REFERENCE` | 检查目录、ZIP 或 git 引用是否为合法套件 {{help-sbx sbx kit validate}} | `--json`、`--kit-arg`、`--kit-args-file` | 本地与云端，实验性 | [§4.3](#s-sbx-kit-pack-push-sign-and-verify) |
| `kit verify REFERENCE` | 校验目录、git 引用或 OCI 套件上的签名 {{help-sbx sbx kit verify}} | `--key`、四个 `--certificate-*` 标志、`--insecure-ignore-tlog`、`--json` | 本地与云端，实验性 | [§4.3](#s-sbx-kit-pack-push-sign-and-verify) |
| `setup` | 检测宿主机环境中的智能体密钥并导入确认接受的项目 {{help-sbx sbx setup}} | 无 | 本地，实验性 | [§3.5](#s-sbx-secret-set-import-and-set-custom) |
| `setup ssh`、`setup ssh remove` | 写入或移除使 `ssh <name>.sbx` 生效的 SSH 客户端配置 {{help-sbx sbx setup ssh}} | `--alias`（默认 `*.sbx`） | 本地，实验性 | [§2.4](#s-sandboxd-diagnose-and-reset) |
| `skills add <repository>` | 从 git 仓库或 `owner/repo` 简写安装技能到共享存储 {{help-sbx sbx skills add}} | `-s, --skill`、`-f` | 本地，实验性 | [§4.5](#s-sbx-skills-add-and-skills-true) |
| `skills import` | 从宿主机上六个智能体目录中导入技能 {{help-sbx sbx skills import}} | `--dry-run`、`-f` | 本地，实验性 | [§4.5](#s-sbx-skills-add-and-skills-true) |
| `skills ls`、`skills rm <skill>...`、`skills update [skill]...` | 列出、移除或更新已安装技能 {{help-sbx sbx skills ls}} | `--json`、`-q`、`-f` | 本地，实验性 | [§4.5](#s-sbx-skills-add-and-skills-true) |

`sbx kit ls` 并非合法命令，实测探测返回 `unknown command`（[冲突 C46](#s-ref-sources-and-the-conflicts-register)）。本地归档的六份 `kit builder history` 帮助页记录的是报错而非帮助文本，因为守护进程无法在录制沙箱内部绑定其套接字 {{help-sbx sbx kit builder history ls}}。

## 其他命令（Other commands） {#s-ref-sbx-commands-other-commands}

| 命令 | 用途 | 关键标志 | 适用范围 | 正文节 |
|---|---|---|---|---|
| `completion` | 生成指定 shell 的自动补全脚本 {{help-sbx sbx}} | 其帮助页未收入本地归档树 | 本地与云端 | 无 |
| `help` | 查看任意命令的帮助信息 {{help-sbx sbx}} | 其帮助页未收入本地归档树 | 本地与云端 | 无 |
| `login` | 登录 Docker 账号 {{help-sbx sbx login}} | `--username`、`--password-stdin` | 本地与云端 | [§1.1](#s-sbx-and-docker-agent) |
| `logout` | 停止运行中的本地沙箱并退出登录 {{help-sbx sbx logout}} | `-y, --yes` | 仅本地 | [§1.1](#s-sbx-and-docker-agent) |
| `version` | 打印 CLI 版本；配合 `--json` 可同时输出服务端与运行时组件版本 {{help-sbx sbx version}} | `--json` | 本地与云端 | [§2.4](#s-sandboxd-diagnose-and-reset) |

## 在文本中出现但未出现在命令树中的名称 {#s-ref-sbx-commands-names-that-appear-in-text-but-not-in-the-tree}

`secret set` 的帮助文本提到了 `sbx mount`，官方文档还提到 `sbx ssh proxy`、`sbx policy approval`、`--model`、`--provider` 与 `--usb`（[冲突 C16](#s-ref-sources-and-the-conflicts-register)）。它们在本地归档树中都没有对应的帮助页。本手册仅记录 `--help` 实际打印的内容，仅在 [§2.4](#s-sandboxd-diagnose-and-reset) 统一列出过一次这些隐藏命令。此外，在实录期间每次调用 `sbx ... --help` 都会尝试向 `login.docker.com:443` 发起 TLS 连接；录制沙箱拦截了该连接，而打印出的帮助文本并未受到影响（[来源记录](manuals/docker-sandboxes-101/research/sources/help-sbx-cloud.md)）。

Sources: research/sources/help-sbx.md（全部 `sbx` 帮助页共 115 页，sbx v0.47.0 0411f50ee4700fe7bd37e6e7e3aced563e850ca9）; research/sources/help-sbx-cloud.md（`sbx --cloud --help` 与网络行为说明）; research/sources/probes/sbx-kit-ls.txt, sbx-version.txt; research/conflicts-register.md 第 C9、C16、C44、C46、C47 条; manual.json（节文件与 ID）
