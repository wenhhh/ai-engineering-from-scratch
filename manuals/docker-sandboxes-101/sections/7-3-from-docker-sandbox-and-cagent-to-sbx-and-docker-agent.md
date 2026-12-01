# 从 docker sandbox 与 cagent 演进到 sbx 与 docker-agent

> 两次更名加上一次 CLI 重构，改写了 2025 年与 2026 年初资料中的每一条命令；本节将每条旧命令逐一映射为当前写法。

一篇 2026-02-23 的博客教你运行 `docker sandbox run claude` 并把代理指向 `host.docker.internal:3128`；一场 2025-09-24 的演讲展示了 `cagent run agent.yaml` 和 `cagent push`。但在装有 Docker Desktop 4.94.0、sbx 0.47.0 与 docker-agent 1.149.0 的机器上，这两个命令都不存在。学完本节后，你可以把那批资料里的任何命令映射为当前形式，并说出是哪个版本做出了变更。

## 两条演进路线与三次移除 {#s-from-docker-sandbox-and-cagent-to-sbx-and-docker-agent-two-tracks-and-three-removals}

沙箱产品经历了四个阶段。编撰计划的时间线显示，基于容器的 `docker sandbox run` 诞生于 2025-11-06 发布的 Docker Desktop 4.50.0，预览博客紧随其后于 2025-11-25 发表 {{blog 2025-11-25}}。2026-01-26 的 Desktop 4.58.0 将底层替换为微虚拟机 {{docs-desktop 4.58.0}}，而 2026-02-18 的 Desktop 4.61.0 捆绑了插件 v0.12.0 {{docs-desktop 4.61.0}}——本节引用的旧版帮助文本即来自该插件。独立二进制文件 `sbx` 的首个公开标签 v0.21.0 发布于 2026-03-31 {{rel-sbx v0.21.0}}。随后，Desktop 4.80.0 于 2026-06-29 移除了旧插件：

```rule
label: 插件移除说明
source: docs-desktop 4.80.0
---
Docker Desktop 已移除实验性的 `docker sandbox` 插件，请迁移至 `docker sbx`。
```

在任何帮助命令树中都不存在 `docker sbx` 命令，实际二进制名称为 `sbx`（[冲突 C1](#s-ref-sources-and-the-conflicts-register)）。

智能体产品则先后用过三个名称。它最早在 2025-09-18 的博客中以 cagent 之名发布 {{blog 2025-09-18}}，并于 2025-10-23 随 Desktop 4.49.0 捆绑发行。如今 4.49.0 的 Desktop 发布说明已改用当前名称 Docker Agent {{docs-desktop 4.49.0}}。智能体文档指出 Docker Desktop 4.49 至 4.62 曾将该功能称为 cagent {{docs-agent Installation}}，而 `docker agent` 插件则在 2026-02-16 随 v1.23.3 推出 {{rel-agent v1.23.3}}。

三天后发布的 v1.23.4 重构了整套命令结构，v1.30.0 则于 2026-03-09 完成了更名 {{rel-agent v1.30.0}}。官方文档把 Desktop 引入 Docker Agent 的时间定在 4.63，而首个在发布说明中明确写出该名称的版本是附带 v1.27.1 的 4.64.0（[冲突 C49](#s-ref-sources-and-the-conflicts-register)）。2026-07-06 的 Desktop 4.81.0 移除了已弃用的 `cagent` 二进制文件 {{docs-desktop 4.81.0}}。Desktop 4.94.0 捆绑的是 Docker Agent v1.144.0 {{docs-desktop 4.94.0}}，比本手册钉住的 v1.149.0 落后五个版本。许多 Desktop 发布说明甚至完全没有写明内置版本号（[冲突 C50](#s-ref-sources-and-the-conflicts-register)）。

```figure
id: fig-7-3
kind: timeline
title: 从 2025-09 到 2026-10 的两条产品演进线
claim: 每个旧名称都在其继任者推出后又共存了数月，最终 Docker Desktop 在一周之内先后于 2026-06-29 与 2026-07-06 移除了两个旧入口。
caption: 请沿同一条日期轴从左向右阅读。灰色条代表旧名称，蓝色与紫罗兰色条代表当前名称，玫红色竖线标出三次移除事件，下方编号图例列出了每个事件及对应版本号。来自 research/sources/docs-desktop-release-notes.md、sbx-releases.md 与 docker-agent-CHANGELOG.md。
```

## 旧版命令树 {#s-from-docker-sandbox-and-cagent-to-sbx-and-docker-agent-the-old-command-trees}

```listing
title: docker sandbox 插件 v0.12.0
source: research/sources/help-legacy-docker-sandbox.md
lang: text
note: 2026-10-08 从 Desktop 4.61.0 捆绑插件记录的根帮助与代理标志，省略了 create、exec 与 save 的具体内容。
---
Management Commands:
  create      Create a sandbox for an agent
  network     Manage sandbox networking

Commands:
  exec        Execute a command inside a sandbox
  ls          List VMs
  reset       Reset all VM sandboxes and clean up state
  rm          Remove one or more sandboxes
  run         Run an agent in a sandbox
  save        Save a snapshot of the sandbox as a template
  stop        Stop one or more sandboxes without removing them
  version     Show sandbox version information
…
      --bypass-cidr string   Bypass MITM proxy for an IP range in CIDR
                             notation (can be specified multiple times)
      --bypass-host string   Bypass MITM proxy for a domain or IP (can be
                             specified multiple times)
…
      --policy allow|deny    Set the default policy
```

```listing
title: docker agent 插件 v1.32.4
source: research/sources/help-legacy-docker-agent.md
lang: text
note: 2026-10-08 记录的根帮助与 run 的三个标志。全局标志中此时已经沿用了 cagent 目录名。
---
Core Commands:
  new         Create a new agent configuration
  run         Run an agent
  share       Share agents

Advanced Commands:
  alias       Manage aliases
  eval        Run evaluations for an agent
  serve       Start an agent as a server
…
      --sandbox                   Run the agent inside a Docker sandbox (requires Docker Desktop with sandbox support)
…
      --template string           Template image for the sandbox (passed to docker sandbox create -t)
…
      --yolo                      Automatically approve all tool calls without prompting
```

对照来看，[实录 sbx 帮助输出](manuals/docker-sandboxes-101/capture/out/01-help-sbx.txt) 中的 v0.47.0 命令树已将 `policy`、`secret`、`template` 和 `mcp` 归入 Management Commands，而 `network` 与 `save` 已不复存在。[实录 docker-agent 帮助输出](manuals/docker-sandboxes-101/capture/out/01-help-docker-agent.txt) 中的 v1.149.0 命令树则新增了 `setup`、`doctor`、`models`、`toolsets`、`sessions`、`debug`、`sandbox` 与 `serve chat`，这些均已在 [第 5 部分](#s-docker-agent-run-new-and-doctor) 讲解。

## 命令对照映射表 {#s-from-docker-sandbox-and-cagent-to-sbx-and-docker-agent-the-command-map}

| 旧命令或旧习惯 | 常见出处 | 何时失效 | 当前正确写法 |
|---|---|---|---|
| `docker sandbox run <agent>` | Desktop 文档、博客、视频 | Desktop 4.80.0，2026-06-29 | `sbx run <agent>` |
| `docker sandbox run --mount-docker-socket kiro` | re:Invent 博客，2025-12-12 | Desktop 4.58.0，2026-01-26 | 无需操作：每个沙箱自带私有 Docker Engine |
| `--load-local-template` | Desktop 4.58 至 4.60 | Desktop 4.61，2026-02-18 | 先 `sbx template load FILE`，再使用 `--pull never -t TAG` |
| `--pull-template missing`（原默认） | 插件 v0.12.0 | v0.21.0，2026-03-31 | `--pull always`、`missing` 或 `never`，默认为 `always` |
| `docker sandbox create cagent .` | 插件 v0.12.0、博客 2026-03-11 | Desktop 4.80.0 | `sbx create docker-agent .`，`cagent` 仍作为别名保留 |
| `docker sandbox network proxy S --allow-host api.example.com` | 旧版文档、博客 2026-02-23 | Desktop 4.80.0 | `sbx policy allow network api.example.com --sandbox S` |
| `--bypass-host`、`--bypass-cidr` | 插件 v0.12.0 | Desktop 4.80.0 | v0.47.0 帮助文本中无替代标志，见 [实录输出](manuals/docker-sandboxes-101/capture/out/09-bypass-grep.txt) |
| `docker sandbox network log --json` | 旧版文档 | Desktop 4.80.0 | `sbx policy log S --json` |
| `docker sandbox save S TAG` 存入宿主机 Docker | 插件 v0.12.0、博客 2026-02-23 | Desktop 4.80.0 | `sbx template save S TAG -o FILE`，存入沙箱运行时自有存储 |
| `docker sandbox exec -d` | 插件 v0.12.0 | sbx | `sbx exec -d` 提示“不支持（not supported）” |
| 名称含 `_`、`+` 或 `.` | 插件 v0.12.0 | v0.43.0，2026-09-15 | 2 至 63 个字符，仅限字母、数字、连字符与点号；`--cloud` 下禁止点号 |
| 手动将代理设为 `host.docker.internal:3128` | 博客 2026-02-23 与 2026-05-26 | sbx | 无需设置：守护进程自动配置 `gateway.docker.internal:3128`，见 [实录输出](manuals/docker-sandboxes-101/capture/out/04-env.txt) |
| 在 `~/.zshrc` 写 API 密钥并重启 Desktop | 2026-07 之前的教程 | v0.35.0，2026-07-10 | `sbx secret set SERVICE` 或 `sbx secret import` |
| `sbx run claude --branch` | 博客 2026-05-26、视频 | v0.31.0，2026-05-28 | `sbx run claude --clone` |
| 套件 v1 语法、`schemaVersion: "1"`、`network.allowedDomains` | 博客 2026-08-03 | 2026-09-09 出 v2，2026-09-24 出 v3 | v2 使用面向 `sbx kit` 的 `spec.yaml`，v3 使用带 `# syntax=docker/sandbox-kit:3` 的 `kit.yaml` |
| `sbx mcp catalog` | 0.45.0 之前的文档 | v0.45.0，2026-09-21 | `sbx mcp add --url URL` |
| `sbx mcp enable github-official` | 产品页，2026-10-07 | 从未存在过 | 先 `sbx mcp add`，再配合 `--static-mcp` 或 `sbx mcp load` |
| `-p 3000:8080` 同时绑定 IPv4 与 IPv6 | v0.42.0 之前 | v0.42.0，2026-09-07 | 默认仅绑定 tcp4，需双栈时写成 `3000:8080/tcp` |
| 从任意镜像仓库拉取套件 | v0.34.0 之前 | v0.34.0，2026-06-26 | 须将前缀加入 `kit.allowedSources` |
| 密钥来源使用相对路径 `--command ./helper` | 0.46.0 之前的文档 | v0.46.0，2026-09-28 | 须使用沙箱可写挂载之外的绝对路径 |
| Windows 10 | 2026 年初 | v0.35.0，2026-07-10 | 须使用带 Windows Hypervisor Platform 的 Windows 11 |
| 在 `host.docker.internal:8811` 手动五步配置 Toolkit 网关 | re:Invent 博客，2025-12-12 | v0.38.0，2026-08-06 | 使用 `sbx mcp add` 与 `sbx mcp load`，Toolkit 网关与之独立 |
| “每个工作区一个沙箱” | 博客 2026-03-11 | sbx 默认命名为 `<agent>-<workdir>` | 用 `--name` 为同一目录创建第二个沙箱，见 [实录输出](manuals/docker-sandboxes-101/capture/out/04-second-sandbox.txt) |
| `cagent run agent.yaml`、`cagent new`、`cagent exec` | 2025 年博客与演讲 | v1.23.4（2026-02-19）与 Desktop 4.81.0 | `docker agent run`、`docker agent new`、`docker agent run --exec` |
| `cagent push`、`cagent pull`、`cagent acp`、`api`、`mcp`、`a2a` | 2025 年博客 | v1.23.4 | `docker agent share push`/`pull`、`docker agent serve acp`/`api`/`mcp`/`a2a` |
| `cagent config`、`feedback`、`build`、`catalog` | 2025 年至 2026 年初 | v1.23.4 | 已移除；catalog 指 Hub 命名空间 `agentcatalog/*` |
| `cagent version`、`brew install cagent` | 博客 2025-11-13 | v1.30.0 与 Desktop 4.81.0 | `docker agent version`、`brew install docker-agent`、`winget install Docker.Agent` |
| “Docker Agent v2.x 重命名了 CLI” | 第三方教程 | 从未属实 | 最新标签为 v1.149.0 |
| `docs.docker.com/ai/cagent/` | 博客 2026-03-11、旧链接 | v1.30.0 | `docs.docker.com/ai/docker-agent/` |
| `CAGENT_MODELS_GATEWAY`、`CAGENT_CONFIG_DIR`、`CAGENT_PPROF_ADDR` | 旧文档与 Issue | v1.30.0（目前仍兼容） | `DOCKER_AGENT_MODELS_GATEWAY`、`DOCKER_AGENT_CONFIG_DIR`、`DOCKER_AGENT_PPROF_ADDR` |
| `docker/sandbox-templates:cagent` | 旧版智能体文档页 | 更名时 | `docker/sandbox-templates:docker-agent` |
| `docker cp` 把二进制拷入沙箱再执行 `agent run dev-team.yaml` | 博客 2026-03-11 | 推出 `docker-agent` 模板后 | `sbx run docker-agent .` 或 `docker agent run --sandbox agent.yaml` |
| `--yolo` | 各处资料 | 仍可使用 | `--safety autonomous`，`--yolo` 即其别名 |
| eval 裁判模型为付费 Anthropic 模型 | v1.32.4 帮助文本 | v1.147.0，2026-10-05 | 默认 `openai/gpt-5.6-terra`，或任意 `provider/model` |
| `--sandbox` 需要支持沙箱的 Docker Desktop | v1.32.4 帮助文本 | sbx | `--sbx` 默认为 true；Desktop 4.80.0 后 `--sbx=false` 已无目标可用 |
| GitHub Action 中的 mcp-gateway v0.22.0 | Action 默认配置 | 仓库已更新至 v0.44.1 | 请自行固定网关版本号 |

上表重申了冲突登记表中的过时建议 S1 至 S30 以及插件条目 C107 至 C112，完整条目印于 [来源与冲突参考节](#s-ref-sources-and-the-conflicts-register)。

## 仍沿用旧名称的部分 {#s-from-docker-sandbox-and-cagent-to-sbx-and-docker-agent-what-kept-the-old-name}

此次更名并未修改目录路径。`docker-agent --help` 仍默认将 `--data-dir` 设为 `~/.cagent`、`--config-dir` 设为 `~/.config/cagent`、`--cache-dir` 设为 `~/Library/Caches/cagent` {{help-agent docker-agent}}。v1.32.4 插件输出的也是这三个路径，调试日志也依旧留在 `~/.cagent/cagent.debug.log`（[冲突 C54](#s-ref-sources-and-the-conflicts-register)）。系统依然在读取 `DOCKER_AGENT_*` 的同时兼容 `CAGENT_*` 环境变量 {{rel-agent v1.30.0}}。

OCI 注解改为 `io.docker.agent.version`，但也保留了旧名称 {{rel-agent v1.23.3}}。Docker Hub 镜像从 `docker/cagent` 迁至 `docker/docker-agent`，镜像内部仍保留 `cagent` 符号链接 {{rel-agent v1.30.0}}。在 `sbx` 中，`cagent` 依然是 `docker-agent` create 子命令的别名 {{help-sbx sbx create docker-agent}}。

沙箱状态数据则没有迁移机制。旧插件将虚拟机状态保存在 `~/.docker/sandboxes/vm/`、镜像缓存保存在 `~/.docker/sandboxes/image-cache/`（如其自身 `reset` 帮助所述）。而 `sbx` 将套接字与日志存放在 `~/Library/Application Support/com.docker.sandboxes/sandboxes/sandboxd/`（[实录输出](manuals/docker-sandboxes-101/capture/out/02-daemon-status.txt)），没有任何文档描述迁移过程（[冲突 C17](#s-ref-sources-and-the-conflicts-register)）。本次实录也未列举宿主机上残留的旧目录。

在 Desktop 4.94.0 上，`docker info` 仍将插件列为 `sandbox v0.13.0`（`29-docker-plugins.txt`），但执行其任一命令都会打印移除提示：

```listing
title: Docker Desktop 4.94.0 上的 docker sandbox
source: capture/out/29-docker-sandbox.txt
lang: text
note: docker sandbox version 打印相同的提示，此处已省略。
---
$ docker sandbox --help
"docker sandbox" is deprecated and has been removed.

Please migrate to Docker Sandboxes: https://www.docker.com/products/docker-sandboxes
[exit 1]
```

该提示给出的是产品主页链接，而非 4.80.0 发布说明中提到的 `docker sbx`。同一台宿主机上，随附的 `docker agent version` 输出 v1.144.0，而通过 Homebrew 安装的 `docker-agent version` 输出 v1.149.0（`29-docker-agent-plugin.txt`）。

```takeaways
- 阅读 2025 年或 2026 年初的文章时，先将 `docker sandbox` 替换为 `sbx`，将 `cagent` 替换为 `docker agent`。
- 键入旧资料里的命令前，先对照上表中的版本列核对文章发布日期。
- 升级到 Desktop 4.80.0 后检查 `~/.docker/sandboxes/`，清理前先做好备份，因为工具不会自动迁移其中数据。
- 原样保留 `~/.cagent` 与 `~/.config/cagent`，此次更名并未改变这些目录。
```

Sources: docs-desktop 4.49.0, 4.58.0, 4.61.0, 4.64.0, 4.80.0, 4.81.0, 4.94.0 (research/sources/docs-desktop-release-notes.md); rel-agent v1.23.3, v1.23.4, v1.30.0, v1.147.0 (research/sources/docker-agent-CHANGELOG.md); rel-sbx v0.21.0, v0.31.0, v0.35.0, v0.42.0, v0.43.0, v0.45.0 (research/sources/sbx-releases.md); docs-agent Installation (research/sources/docs-docker-agent.md); help-sbx sbx create docker-agent (research/sources/help-sbx.md); help-agent docker-agent (research/sources/help-docker-agent.md); research/sources/help-legacy-docker-sandbox.md; research/sources/help-legacy-docker-agent.md; blog 2025-09-18, 2025-11-25 与 research/conflicts-register.md 第 C1、C17、C49、C50、C54、C107 至 C112、S1 至 S30 条; research/plan.md（时间线部分）; capture/out/01-help-sbx.txt, 01-help-docker-agent.txt, 02-daemon-status.txt, 04-env.txt, 04-second-sandbox.txt, 09-bypass-grep.txt, 29-docker-sandbox.txt, 29-docker-plugins.txt, 29-docker-agent-plugin.txt
