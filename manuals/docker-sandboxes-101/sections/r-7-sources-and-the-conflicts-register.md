# 来源与冲突登记表参考

> 完整列出本手册依赖的两棵帮助树、一份 Schema、一份套件规范、本地归档文档、版本发布说明与一套实录套件，并对正文中涉及的每一条冲突给出裁定结论。

本手册钉住的版本为 sbx 0.47.0 与 docker-agent 1.149.0。智能体文件 Schema 为第 16 版，Sandbox Kit Spec 处于里程碑 v3.0.0-m.8。版本钉住日期为 2026-10-07，事实核验日期为 2026-10-08。下文列出的每一份文件均已 [归档于本仓库中](manuals/docker-sandboxes-101/research/sources)，其 [README](manuals/docker-sandboxes-101/research/sources/README.md) 记录了每份文件的来源、提交哈希、行数与许可证。

## 钉住版本基准 {#s-ref-sources-and-the-conflicts-register-the-pin}

| 项目 | 基准值 |
|---|---|
| sbx | v0.47.0，提交 `0411f50ee4700fe7bd37e6e7e3aced563e850ca9`，Homebrew cask，发布于 2026-10-05 |
| docker-agent | v1.149.0，Homebrew 构建，标签提交 `bf4169cdd31229d52385410c52c3dcc59b497858`，发布于 2026-10-07 |
| 智能体文件 Schema | 第 16 版，v1.149.0 标签处的 `agent-schema.json` |
| Sandbox Kit Spec | v3.0.0-m.8，标签提交 `129be2ff45e8f9463450eb3cf04ddcb52c2b76e5`，2026-10-02 预发布版 |
| docs.docker.com | 2026-10-08 抓取的 252 个页面，源仓库 docker/docs 位于 `2c8a358489b56cd24069cc9e3a3d9a7b376dcfe7` |
| 实录机器 | 一台 Mac（macOS），探针均于 2026-10-08 06:55Z 至 06:58Z 之间录制 |

## 来源权威排序 {#s-ref-sources-and-the-conflicts-register-the-ranked-sources}

当两份来源的说法互相冲突时，以权威级别更高者为准，并在对应章节中明示。下表重申本手册采用的权威排序及其来源键名。

| 权威级别 | 来源 | 来源键名 | 用途 |
|---|---|---|---|
| 1 | sbx 0.47.0 与 docker-agent 1.149.0 实际打印的帮助文本 | `help-sbx`、`help-agent` 加命令名 | 每条命令、标志、默认值与路径 |
| 2 | v1.149.0 处的智能体文件 Schema | `schema` 加定义名 | 智能体文件的每个键、类型与默认值 |
| 3 | v3.0.0-m.8 标签处的 Sandbox Kit Spec v3 | `kitspec` 加节号、`kitspec-main`（未发布变更）、`kitcap`（能力说明页） | 套件描述符及各项能力 |
| 4 | 2026-10-08 获取的 Docker 官方文档 | `docs-sbx`、`docs-agent`、`docs-dmr`、`docs-mcp`、`docs-sbx-api`、`docs-desktop` 加页面名 | 帮助文本未写明的规则与限制 |
| 5 | 版本发布说明 | `rel-sbx`、`rel-agent` 加版本号 | 某项行为何时引入、变更或移除 |
| 6 | Docker 博客文章与演讲（经由调研笔记引用） | `blog`、`talk` 加日期，声明为 `null` | 仅用于背景历史与产品定位，绝不作为规则依据 |
| 7 | 实录采集套件 | [实录输出](manuals/docker-sandboxes-101/capture/out) | 展示的每一条命令输出、文件与记录 |

## 本地归档的来源文件 {#s-ref-sources-and-the-conflicts-register-the-vendored-files}

| 文件 | 原始出处 | 提交哈希、标签或版本 |
|---|---|---|
| `help-sbx.md`、`help-sbx-cloud.md` | 完整的 `sbx --help` 与 `sbx --cloud --help` 命令树程序输出 | sbx v0.47.0 `0411f50ee4700fe7bd37e6e7e3aced563e850ca9` |
| `help-docker-agent.md` | 完整的 `docker-agent --help` 命令树 | docker-agent v1.149.0，Commit: Homebrew |
| `help-legacy-docker-sandbox.md`、`help-legacy-docker-agent.md` | `docker sandbox` 与 `docker agent` 旧版插件命令树（保留用于对照） | 插件 v0.12.0 `f13b3c1a96a8be40b06473bb3db0c26dbfe1878c`、插件 v1.32.4 `bd55840ec12b55874dd9fccf88912f9b6bb3e3f3` |
| `agent-schema.json` | docker/docker-agent 仓库的 `agent-schema.json` | 标签 v1.149.0 `bf4169cdd31229d52385410c52c3dcc59b497858` |
| `docker-agent-CHANGELOG.md` | docker/docker-agent 仓库的 `CHANGELOG.md`（最新条目 v1.149.0，无 v1.146.0 条目） | 标签 v1.149.0 `bf4169cdd31229d52385410c52c3dcc59b497858` |
| `docker-agent-README.md` | docker/docker-agent 仓库的 `README.md` | main `7a69c316f03c635d8d1951bc4677c59b47beedc7` |
| `SPEC-v3-at-v3.0.0-m.8.md` | docker/sandbox-kit-spec 仓库标签处的 `docs/spec/SPEC-v3.md` | 标签 v3.0.0-m.8 `129be2ff45e8f9463450eb3cf04ddcb52c2b76e5` |
| `SPEC-v3.md`、`kit-capabilities.md`、`kit-spec-extras.md`、`kit.schema.json` | 同一规范在 main 上的文本、20 篇能力说明页、README 与治理文件，以及套件 Schema | main `4be7f4dff4d647f10c51dcdb392ce3fa18dc3e96`，2026-10-07 |
| `docs-sandboxes.md` | `/ai/sandboxes/` 下的 79 个页面 | docker/docs main `2c8a358489b56cd24069cc9e3a3d9a7b376dcfe7`，2026-10-08 抓取 |
| `docs-docker-agent.md` | `/ai/docker-agent/` 下的 108 个页面 | 同上 |
| `docs-model-runner.md`、`docs-mcp.md`、`docs-compose-models.md`、`docs-sandboxes-api.md`、`docs-desktop-release-notes.md` | 分别为 8、10、3、44 个页面，以及截至 4.94.0 的 Desktop 发布说明 | 同上 |
| `sbx-releases.md` | docker/sbx-releases 的 GitHub 发布列表（仅保留 v0.21.0 至 v0.47.0 稳定标签，未保留正文） | API 读取于 2026-10-08，仓库 main `2329d12106fee653c0890152947fdd827e00cfd0` |
| `mcp-gateway-README.md`、`model-runner-README.md`、`compose-for-agents-README.md` | 各自仓库的 README | main `a34df45d4ec0e941a9853ad768c4f6cd818966b3`、`ed3e67a8205b8d068b9c65b30d3708132a231bba`、`bfd4fe952591495af757a1a737c7eacc78c75c15` |
| `probes/` | 21 次只读命令探测结果，含时间戳与退出码 | sbx v0.47.0、docker-agent v1.149.0，2026-10-08 |

sbx 的帮助文本与发布说明属于 Docker Inc. 的专有程序输出，本手册仅作简短引述。仓库 docker/docker-agent、docker/sandbox-kit-spec、docker/docs 与 docker/model-runner 采用 Apache-2.0 协议；docker/mcp-gateway 采用 MIT 协议；docker/compose-for-agents 采用 Apache-2.0 或 MIT 协议（[来源记录](manuals/docker-sandboxes-101/research/sources/LICENSES.md)）。

## 冲突登记表 {#s-ref-sources-and-the-conflicts-register-the-conflicts-register}

[冲突登记表](manuals/docker-sandboxes-101/research/conflicts-register.md) 共收录 9 组 122 条冲突（C1 至 C122）以及 30 条过时建议（S1 至 S30）。下表保留了编撰计划各节所引用的或裁定中提及某节的全部 94 条 C 类记录，每条均列出本手册遵循的裁定。为控制篇幅，正文中未直接用到的 28 条冲突已省略，并由紧随其后的小表按组号列出；其实质内容已体现在下方的 S 类迁移条目或完整的冲突登记表中。“类别”沿用登记表自身的分类标签。

| 分组 | 省略的条目 |
|---|---|
| A，sbx | C1、C2、C3、C5、C6、C8、C10、C11、C14、C22、C23、C24、C30 |
| B，docker-agent | C55、C57、C74 |
| C，Docker Model Runner | C78、C80、C81、C82、C85 |
| D，MCP 网关与 Toolkit | C86、C87 |
| E，Compose | C94、C95、C97 |
| F，Offload | C100 |
| G，Cloud Sandboxes | C102 |

| 编号 | 类别 | 分歧内容 | 本手册裁定 |
|---|---|---|---|
| C4 | 演讲 vs 文档 | 宣称 VMM 为 libkrun 或 Firecracker，而文档称是 Docker 自研 VMM | 采信 Docker 基于 Hypervisor.framework、WHP 与 KVM 构建的 VMM；libkrun 保持未验证 |
| C7 | 已移除 | 曾通过 shell 导出 API 密钥，而自 v0.35.0 起改用密钥存储 | 密钥必须来自密钥存储；`-e KEY` 只是普通环境变量，并非受保护密钥 |
| C9 | 文档 vs CLI | 博客称支持 5 到 9 个智能体名，而 `sbx run --help` 列出 11 个 | 以帮助文本的 11 个名称、8 个 `create` 子命令以及别名 `cagent` 为准 |
| C12 | 文档 vs 仓库 | 文档写套件默认卷为 512 MB，而规范文档写 20 GiB | 同时列出两个数字及其各自来源，不强行指定单一默认值 |
| C13 | 文档 vs CLI | 文档混讲 v1、v2 与 v3 套件，而 `sbx kit` 命令仅支持 v1 与 v2 | `sbx kit` 制品命令属于 v1 与 v2 工具链；v3 套件是使用 Docker 工具链构建的 OCI 镜像 |
| C15 | 社区 vs 文档 | 称不需要 Docker Desktop，而文档要求登录 | 两者皆成立：不需要 Docker Desktop，但需要登录 Docker 账号 |
| C16 | 未文档化 | 文本中出现了 `sbx mount`、`sbx ssh proxy`、`sbx policy approval`、`--model`、`--provider`、`--usb`，但命令树中没有 | 仅记录 `--help` 实际打印的命令，并单列说明这些隐藏名称 |
| C17 | 未文档化 | 插件时期的旧状态目录，对比 sbx 的新状态目录 | 不存在状态迁移机制 |
| C18 | 文档 vs CLI | 文档称 `platform.allowExperimentalFeatures` 默认为 `false`，而 CLI 输出为 `true` | 采用实录中的值与 SOURCE 列 |
| C19 | 文档 vs CLI | 文档提及 `feature.*` 键，但 `sbx settings list` 不返回 | 主表仅列 CLI 返回的键，另附一表说明文档提及的键 |
| C20 | 未文档化 | CLI 返回四个 `ssh.*` 键，文档未收录：`ssh.autoCreate`、`ssh.defaultAgent`、`ssh.defaultTemplate`、`ssh.workspaceRoot` | 一并收录，并补全 `sbx settings list --json` 的完整说明 |
| C21 | 文档 vs CLI | 文档写 11 种内置密钥服务，而 CLI 有 13 种 | 以 13 种服务为准 |
| C25 | 已更名 | 旧插件的命名规则 vs sbx 新规则 | 采用 sbx 规则：2 至 63 个字符，允许字母、数字、连字符与点号，`default` 为保留字 |
| C26 | 未文档化 | 资料混用 `host.docker.internal:3128` 与 `gateway.docker.internal:3128`，文档未写地址 | 以实录展示的地址和环境变量为准 |
| C27 | 博客过时 | 博客称永远屏蔽 UDP 与 ICMP，而实际 UDP 可由 `feature.udp-egress` 开启 | UDP 规则受实验性开关控制；ICMP 被拦截；DNS 受策略控制 |
| C28 | 实验性 | `ls` 与审计里提到文件系统策略，而 `policy log` 不支持 | 在 v0.47.0 中，文件系统规则可被列出但尚未写入策略日志 |
| C29 | 演讲 vs 文档 | 演讲称几乎瞬时启动，文档称需要数秒 | 仅给出本手册在单台机器上的实测计时，不采信厂商口头数字 |
| C31 | 已移除 | `docker sandbox exec -d` vs `sbx exec -d` 提示不支持 | 已在 2.2 节明示 |
| C32 | 已更名 | `docker sandbox save` 存入宿主机守护进程，对比存入运行时镜像存储 | 已在 2.3 节与迁移表中明示 |
| C33 | 未文档化 | Gordon 运行在宿主机上，对比 `sbx reset` 会清除 Gordon 会话 | 仅陈述帮助文本的那一句话，不作额外延伸 |
| C34 | 社区 vs 文档 | 自定义密钥的请求头匹配规则，对比 `--header` 与 `--format` 仅限云端 | 以接收端实录到的请求为准；`--header` 与 `--format` 仅云端可用 |
| C35 | 文档 vs CLI | 占位符究竟是 `proxy-managed`，还是 `GHO_SBX_PROXY_MANAGED` 与 `docker-placeholder-value` | 以实录中捕获到的值为准 |
| C36 | 文档互相矛盾 | 云沙箱要求 0.45.0，另一处写 0.45.1 | 以 0.45.1 为准 |
| C37 | 未文档化 | 审计 JSONL 需要 0.39.0，却未说明订阅许可要求 | 如实记录各次运行后审计目录的实际状态 |
| C38 | 已移除 | 相对路径的 `--command` 辅助程序，对比 v0.46.0 起改在新建临时目录执行 | 必须使用位于可写挂载目录之外的绝对路径 |
| C39 | 已移除 | `-p` 同时绑定双栈回环地址，对比 v0.42.0 起仅绑 `tcp4` | 采用 `tcp4` 规则 |
| C40 | 已移除 | 可从任意仓库拉取套件，对比 v0.34.0 起受 `kit.allowedSources` 限制 | 修改该设置以放行本地仓库，并展示未放行时的报错 |
| C41 | 已移除 | 曾仅有全局规则，对比 v0.29.0 起支持按沙箱设置策略 | 区分 `global` 与 `local` 两种作用域 |
| C42 | 文档 vs CLI | 通过受管配置块实现 `ssh <name>.sbx`，对比 `sbx setup ssh` 的实际细节 | 以帮助文本的事实为准 |
| C43 | 文档 vs CLI | 将模板与套件视作不同事物，对比套件可作为位置参数传给智能体位 | 在 2.1 节统一界定这三个词的含义 |
| C44 | 未文档化 | 将 TUI 称作仪表盘，对比不带参数运行 `sbx` | 说明这两个入口 |
| C45 | 社区 vs 文档 | 客户机采用 16K 内存页，对比 `sbx diagnose` 输出行 | 以 diagnose 输出行为准 |
| C46 | 文档 vs CLI | 文档出现 `sbx kit ls`，实际返回 `unknown command` | 仅列出帮助树中的十个 `sbx kit` 子命令 |
| C47 | 文档 vs CLI | `--cloud` 拥有相同动词，对比实际上有被隐藏和仅云端独占的动词 | 为每个动词标注本地、云端或两者 |
| C48 | 文档 vs CLI | 插件 v1.32.4，对比 Homebrew 版的 v1.149.0 | 以 Homebrew v1.149.0 为主，同时实录两个版本 |
| C49 | 文档互相矛盾 | 一处称 Docker Agent 于 Desktop 4.63 引入，另一处首次见于 4.64.0 发布说明 | 记录文档说 4.63、首个发布说明为 4.64.0 |
| C50 | 未文档化 | 假定每个 Desktop 版本写明内置版本号，实际多数未写 | 在 7.3 节加注说明 |
| C51 | 已更名 | `cagent` 命令与文档路径，对比 `docker agent` 与 `/ai/docker-agent/` | 见迁移表 S5 至 S9 |
| C52 | 已移除 | `cagent config`、`feedback`、`build`、`catalog`、`exec`，对比 v1.23.4 命令重构 | 见迁移表 S6 与 S7 |
| C53 | 已更名 | `CAGENT_*` 环境变量，对比 v1.30.0 起的 `DOCKER_AGENT_*` | 以新名称为主，附带旧别名 |
| C54 | 已更名 | 宣称完成全面更名，但目录依然叫 `cagent` | 按当前实际路径记录 |
| C56 | 文档 vs 仓库 | 文档把 `handoff` 与 `transfer_task` 列为工具集类型，而 27 种类型中没有它们 | 它们不是类型，在表中单独列为隐式注入工具 |
| C58 | 已更名 | `fireworks`、`together`、`moonshot`、`opencode-zen`，对比规范 ID | 以规范 ID 为主，另设旧别名列 |
| C59 | 已更名 | 沿用 `--yolo` 写法，对比新推的 `--safety autonomous` | 以 `--safety autonomous` 为主，`--yolo` 作其别名 |
| C60 | 文档 vs CLI | `--sandbox` 要求开启 Desktop 沙箱支持，而 `--sbx` 默认为 true | 在 Desktop 4.80.0 及以上版本中，`--sbx=false` 已无可用目标 |
| C61 | 文档互相矛盾 | `docker/docker-agent-sbx-templates:latest` 对比 `docker/sandbox-templates:docker-agent` | 说明两条启动路径分别使用两个镜像 |
| C62 | 未文档化 | 在 `--sandbox` 内使用 `--yolo` 时默认行为与预期不符 | 本版手册该模式仍未明；运行在打印模式前就因“attempt to write a readonly database (1032)”中止（`27-sandbox-run.txt`） |
| C63 | 文档 vs CLI | `<data-dir>/session.db`，对比 `serve api` 默认用当前目录的 `session.db` | 同时写明两种默认路径 |
| C64 | 已更名 | `serve a2a -a` 默认选择 `root`，对比选择团队第一个智能体 | 以 v1.149.0 文本为准 |
| C65 | 文档 vs CLI | 文档称 `eval -c` 默认为 CPU 核数且裁判为 Anthropic 模型，而帮助文本写 10 与 `openai/gpt-5.6-terra` | 以 10 与 `openai/gpt-5.6-terra` 为准 |
| C66 | 文档 vs CLI | `new --model` 支持 30 个提供商，而帮助仅列四个 | `new` 在那几个中自动选择，`run --model` 才支持任意提供商 |
| C67 | 文档 vs 仓库 | 文档用 `DOCKER_AGENT_*` 关闭遥测，仓库实际用 `TELEMETRY_ENABLED=false` | 两者均予列出 |
| C68 | 未文档化 | `/reference/cli/docker/agent/` 链接返回 404 | 以 features 页与帮助树为准 |
| C69 | 未文档化 | 文档与实际之间 N 个钩子内置函数与 8 个已确认名称的差异 | 仅列出已确认的内置函数 |
| C70 | 文档互相矛盾 | 将 `serve a2a` 描述为完整 A2A，另一处又列出一堆限制 | 展示实录的名片以及实测暴露的每项限制 |
| C71 | 未文档化 | 名片位于 `/.well-known/agent-card.json`，而文档未写明路径 | 给出实际响应路径与 `protocolVersion` 字段 |
| C72 | 未文档化 | 认为 Gordon 独立存在，对比 `docker ai` 实际调用 Docker Agent | 在 1.1 节用一句话说明 |
| C73 | 未文档化 | `ref: docker:<name>` 经由网关执行，对比另一处只字未提 Toolkit | 同时说明两种情形 |
| C75 | 未文档化 | 无参数运行 `docker agent` 执行 `run`，而帮助将 `getting-started` 列在首位 | 如实转述帮助文本 |
| C76 | 文档互相矛盾 | 称被服务的智能体会传递预算，而实际并不传递 | 被服务的智能体不应用预算 |
| C77 | 文档 vs CLI | 提及 `docker model configure`，但该命令不存在 | 以实际存在的为准；Docker Agent 通过 `_configure` 设置 `context_size` |
| C79 | 文档互相矛盾 | 表格写 `/anthropic/v1/messages`，示例调用 `/v1/messages` | 以实际返回 200 的路径为准 |
| C83 | 未文档化 | 宣称 `context_size` 生效，对比 Issue #4522 | 展示运行器实际收到的请求体 |
| C84 | 文档互相矛盾 | 称无需密钥，对比 API 完全无鉴权 | 两处说法实为同一事实，在 6.5 节阐明 |
| C88 | 文档 vs 仓库 | 仅限受邀使用的托管网关，对比开源 MIT 网关 | 两个组件重名，在 6.5 节加以区分 |
| C89 | 文档 vs 仓库 | 未说明 `--verify-signatures` 默认值，而实际默认为 `true` | 采用帮助文本中的默认值 |
| C90 | 文档 vs 仓库 | 称支持仓库引用，对比实际仅部分实现 | 在 Toolkit 中标明仅部分实现 |
| C91 | 文档互相矛盾 | 把所有网关混为一谈，对比实际上沙箱另有独立网关 | 为三个网关分别定名 |
| C92 | 未文档化 | 假定已知内置网关版本，对比最后一次写明版本还是 0.42.2 | 同时记录两处输出 |
| C93 | 文档过时 | GitHub Action 默认安装 v0.22.0，而仓库已到 v0.44.1 | 在 7.3 节作一句话提示 |
| C96 | 社区 vs 文档 | 社区以为 Compose 可启动沙箱，实际上并无此功能 | 在 6.5 节作一句话澄清 |
| C98 | 博客过时 | 博客提及 300 分钟免费 GPU 时长，而目前无公开定价 | Offload 超出本手册范围 |
| C99 | 文档互相矛盾 | 将 Offload 作为云端路径，对比 `sbx --cloud` | 已在 7.1 节明示 |
| C101 | 文档互相矛盾 | 文档未标价格，而博客有价格且 `template load --help` 列了规格 | 规格取自帮助文本，价格取自注明日期的博客 |
| C103 | 文档互相矛盾 | 一处称仅 Personal 账号可用按量付费，另一处写 Personal 与 Pro | 写明 Personal 或 Pro，其余类型未验证 |
| C104 | 文档互相矛盾 | 称云端支持 `docker exec` 与健康检查，另一处警告可能读到虚拟机文件系统 | 作为已记录的限制列出 |
| C105 | 演讲 vs 文档 | 演讲称 Warp Oz 基于 Docker 云沙箱，但无官方确认 | 予以略去 |
| C106 | 博客过时 | 博客称沙箱原语可运行在 Kubernetes 内，但无其他佐证 | 予以略去 |
| C107 | 已移除 | 以为插件仍在 Desktop 中，实际已在 4.80.0 移除 | 展示实录捕获到的报错文本 |
| C108 | 已移除 | `--mount-docker-socket`、`--load-local-template`、`--pull-template` 在 sbx 中均不存在 | 见迁移表 S1 至 S4 |
| C109 | 已更名 | `network proxy` 标志改为 `policy` 子命令，且无绕过选项 | 见迁移表 S10 与 S11，bypass 未找到替代项 |
| C110 | 已移除 | 旧版默认放行主机列表改为三个预设策略 | 旧列表仅在 7.3 节说明 |
| C111 | 已移除 | Desktop 中的 `cagent` 已在 4.81.0 移除 | 见迁移表 S8 |
| C112 | 已移除 | 守护进程环境变量写入密钥以及 `~/.docker/sandboxes/` 状态目录，对比 sbx 新存储 | 见 7.3 节对应表格 |
| C113 | 文档 vs CLI | 规范称前端会提升索引注解（kitspec §9.3），实际索引只有证明清单而无注解 | 4.1 节同时展示两者；注解位于平台清单上（`28-index.json`、`28-manifest.json`），索引无注解时消费方会读取之 |
| C114 | 文档 vs CLI | 称浮动标签 `docker/sandbox-kit:3` 在同一里程碑内不变，实际解析到了 3.0.0-m.8 | 4.1 节同时展示两者（`28-buildx.txt`）；需要每次使用同一前端的构建应指定精确版本标签 |
| C115 | 文档 vs CLI | 文档以 `docker buildx build -f kit.yaml --push` 作为发布命令，但默认 `docker` 驱动会产出不带注解的 schema 2 清单 | 4.1 节说明必须使用 `docker-container` 构建器（`28-manifest-docker-driver.json`、`28-manifest.json`）；没有该注解的镜像不是合法套件 |
| C116 | 文档 vs CLI | 文档称开发时可将本地源码目录传给 `sbx`，而 Desktop 4.94.0 上 `sbx kit inspect` 会失败 | 4.1 节同时展示两者（`13-kit-v3-inspect.txt`、`28-kit-inspect-source.txt`）；实录未对目录运行 `sbx run` |
| C117 | 文档 vs CLI | 文档称源码构建在 `sbx-kit-builder` 沙箱中执行，实际通过宿主机 Docker 守护进程构建且 builder 状态为“not created” | 4.1 与 4.3 节打印了帮助行与状态（`13-kit-builder-status.txt`）；成功时的源码构建究竟运行在何处仍未明示 |
| C118 | 文档 vs 仓库 | 文档仍将智能体文件版本 `15` 写作最新版，而 Schema 枚举已到 `"16"` 且实录文件可正常加载 | 以 Schema 的 `"16"` 为准（5.2、R.4 节），文档页仍写 `15` |
| C119 | 文档 vs CLI | 文档称会话标题由首条消息生成，实际五个会话标题均为 `Running agent` | 5.6 节印出了这五条记录（`21-session-db.txt`） |
| C120 | 文档 vs CLI | A2A 1.0.1 要求必填技能名称与非空模式列表，实际名片返回空技能名称与两个空模式列表 | 6.3 节将实录名片逐条对照规范（`23-agent-card.json`）；客户端需接受这些空值 |
| C121 | 文档 vs CLI | 文档称“A2A artifact support not yet integrated”，而实录任务的回答正是放在 artifacts 中返回的 | 6.3 节指出实录结果推翻了该限制说明（`23-a2a.http`） |
| C122 | 文档 vs CLI | 发布说明指引迁移到 `docker sbx`，实际命令行提示指向产品主页且插件列表仍显示 `sandbox v0.13.0` | 7.3 节印出了该提示（`29-docker-sandbox.txt`、`29-docker-plugins.txt`）；插件条目仍在，但运行命令只会打印提示 |

## 过时建议清单 {#s-ref-sources-and-the-conflicts-register-stale-advice}

迁移章节已打印了全部条目。最后一列即为登记表给出的当前正确做法。

| 编号 | 常见过时建议 | 何时失效 | 当前正确做法 |
|---|---|---|---|
| S1 | `docker sandbox run <agent>` | Desktop 4.80.0，2026-06-29 | `sbx run <agent>` |
| S2 | `docker sandbox run --mount-docker-socket kiro` | Desktop 4.58.0，2026-01-26 | 每个沙箱自带私有 Docker Engine |
| S3 | `--load-local-template` | Desktop 4.61，2026-02-18 | `sbx template load FILE`，再使用 `--pull never -t TAG` |
| S4 | `--pull-template missing` | v0.21.0，2026-03-31 | `--pull always`、`missing` 或 `never`，默认为 `always` |
| S5 | `docker sandbox create cagent .` | Desktop 4.80.0 | `sbx create docker-agent .`，`cagent` 作为别名保留 |
| S6 | `cagent run agent.yaml`、`cagent new`、`cagent exec` | v1.23.4（2026-02-19）与 Desktop 4.81.0 | `docker agent run`、`docker agent new`、`docker agent run --exec` |
| S7 | `cagent push`、`pull`、`acp`、`api`、`mcp`、`a2a` | v1.23.4 | `docker agent share push` 或 `pull`、`docker agent serve acp`、`api`、`mcp`、`a2a` |
| S8 | `cagent version`、`brew install cagent` | v1.30.0（2026-03-09）与 Desktop 4.81.0 | `docker agent version`、`brew install docker-agent`、`winget install Docker.Agent` |
| S9 | `cagent config`、`feedback`、`build`、`catalog` | v1.23.4 | 已移除；catalog 指 Hub 命名空间 `agentcatalog/*` |
| S10 | `docker sandbox network proxy S --allow-host api.example.com` | Desktop 4.80.0 | `sbx policy allow network api.example.com [--sandbox S]` |
| S11 | `docker sandbox network log --json` | Desktop 4.80.0 | `sbx policy log [S] --json` |
| S12 | `docker sandbox save S TAG` 存入宿主机 Docker | Desktop 4.80.0 | `sbx template save S TAG [-o FILE]` 存入运行时存储 |
| S13 | 手动在 `host.docker.internal:3128` 配置代理 | 迁至 sbx 后由守护进程自动配置 | 无需配置；实录已展示沙箱内部实际看到的环境变量 |
| S14 | 在 `~/.zshrc` 写入 API 密钥并重启 Desktop | v0.35.0，2026-07-10 | `sbx secret set SERVICE` 或 `sbx secret import` |
| S15 | `sbx run claude --branch` | v0.31.0，2026-05-28 | `sbx run claude --clone` |
| S16 | 使用 `schemaVersion: "1"` 的套件 v1 语法 | 2026-09-09 推荐 v2，2026-09-24 发布 v3 | `sbx kit` 制品用 v2 `spec.yaml`，OCI 套件用带 `# syntax=docker/sandbox-kit:3` 的 v3 `kit.yaml` |
| S17 | `sbx mcp catalog` | v0.45.0，2026-09-21 | `sbx mcp add --url <registry or manifest URL>` |
| S18 | `sbx mcp enable github-official --sandbox my-project` | 从未出现在任何帮助树中 | `sbx mcp add`，再配合 `--static-mcp` 或 `sbx mcp load` |
| S19 | Docker Agent v2.x 重命名了 CLI | 从未属实 | 最新版为 v1.149.0 |
| S20 | `docs.docker.com/ai/cagent/` | v1.30.0 更名时 | `docs.docker.com/ai/docker-agent/` |
| S21 | `CAGENT_MODELS_GATEWAY`、`CAGENT_CONFIG_DIR`、`CAGENT_PPROF_ADDR` | v1.30.0（仍兼容） | `DOCKER_AGENT_MODELS_GATEWAY`、`DOCKER_AGENT_CONFIG_DIR`、`DOCKER_AGENT_PPROF_ADDR` |
| S22 | `docker/sandbox-templates:cagent` | 更名时 | `docker/sandbox-templates:docker-agent` |
| S23 | 将 `--command` 辅助程序写成 `./helper` 或 `cat token` | v0.46.0，2026-09-28 | 须使用沙箱可写挂载之外的绝对路径 |
| S24 | `-p 3000:8080` 同时绑定 IPv4 与 IPv6 | v0.42.0，2026-09-07 | 默认 `tcp4`，需双栈请写 `3000:8080/tcp` |
| S25 | 从任意镜像仓库拉取套件 | v0.34.0，2026-06-26 | 将前缀加入 `kit.allowedSources` |
| S26 | 先 `docker cp` 智能体二进制进去再在里面执行 `agent run dev-team.yaml` | 推出 sbx 与 `docker-agent` 模板后 | `sbx run docker-agent .` 或 `docker agent run --sandbox agent.yaml` |
| S27 | 每个工作区一个沙箱 | 名称默认按 `<agent>-<workdir>` 生成 | 使用 `--name` 为同一工作区命名多个沙箱 |
| S28 | 支持 Windows 10 | v0.35.0，2026-07-10 | 需要启用 Windows Hypervisor Platform 的 Windows 11 |
| S29 | 通过五步手动接入 `host.docker.internal:8811` 的 Toolkit 网关 | v0.38.0，2026-08-06 | 使用 `sbx mcp add` 与 `sbx mcp load`；Toolkit 网关与之独立 |
| S30 | `eval` 默认使用付费 Anthropic 裁判模型 | v1.147.0，2026-10-05 | 默认 `openai/gpt-5.6-terra`，任意 `provider/model` 均可 |

Sources: manual.json（钉住版本、来源与引文来源）; research/sources/README.md（出处、提交、标签、版本以及 2026-10-08 精简说明）; research/sources/LICENSES.md; research/conflicts-register.md（第 C1 至 C122 与 S1 至 S30 条，依据 research/plan.md 中的引用挑选条目）; research/sources/probes/（探针时间戳）; capture/out/13-kit-builder-status.txt, 13-kit-v3-inspect.txt, 21-session-db.txt, 23-a2a.http, 23-agent-card.json, 27-sandbox-run.txt, 28-buildx.txt, 28-index.json, 28-kit-inspect-source.txt, 28-manifest.json, 28-manifest-docker-driver.json, 29-docker-plugins.txt, 29-docker-sandbox.txt（对应第 C62 与 C113 至 C122 条提到的文件）
