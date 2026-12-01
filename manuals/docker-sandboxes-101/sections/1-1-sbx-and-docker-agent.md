# sbx 与 docker-agent

> 两个二进制程序各司其职：sbx 负责微虚拟机、代理与密钥存储，docker-agent 负责驱动模型、工具与子智能体之间的循环。

你希望编码智能体能够处理代码仓库，但绝不允许它读取你的 SSH 密钥或随意访问任意外部主机。Docker 为此提供了两个命令行程序：`sbx` 与 `docker-agent`。装有 Docker Desktop 的 Mac 上还存在第三个名称 `docker agent`，本节将明确划清三者之间的边界。

读完本节后，你可以说出一次沙箱化运行中各部分的归属方、选择合适的启动路径，并区分同一台机器上的两个智能体二进制程序。

## sbx 负责什么 {#s-sbx-and-docker-agent-what-sbx-owns}

**沙箱（Sandbox）：** 由 `sbx` 为单个智能体创建的微虚拟机。每个沙箱都运行在拥有独立 Linux 内核的小型微虚拟机中 {{docs-sbx Isolation layers}}，并自带一个私有的 Docker Engine。在 `m101-demo` 内部，采集实录读到的是 Ubuntu 26.04.1 上的 Linux 7.0.14 与 Docker Engine 29.8.1（[见实录](manuals/docker-sandboxes-101/capture/out/04-guest.txt)）。工作区会出现在与宿主机相同的绝对路径下，而智能体在沙箱内启动的容器绝不会出现在宿主机的 `docker ps` 列表中 {{docs-sbx Develop and test locally}}。

**sandboxd：** 支撑所有本地 `sbx` 命令的宿主机守护进程，通过 `$HOME/Library/Application Support/com.docker.sandboxes/sandboxes/sandboxd/sandboxd.sock` 通信（[见实录](manuals/docker-sandboxes-101/capture/out/02-daemon-status.txt)）。`sbx` 可以脱离 Docker Desktop 与 Docker Engine 独立运行 {{docs-sbx Install Docker Sandboxes}}，但你需要通过 `sbx login` 完成 Docker 登录，`sbx diagnose` 会将其状态报告为 `Authentication — authenticated`（[见实录](manuals/docker-sandboxes-101/capture/out/02-diagnose.txt)）。[冲突 C15](#s-ref-sources-and-the-conflicts-register) 记录了这两条表述为何同时成立。

该守护进程同时运行网络代理，其两个日志分类之一即为 `proxy` {{help-sbx sbx daemon log-level set}}。从沙箱发出的每一条出站 TCP 连接都会经过宿主机上的这层代理 {{docs-sbx Architecture}}。在 macOS 上，`sbx secret set` 将密钥保存在系统钥匙串（Keychain）中 {{docs-sbx Where secrets are stored}}。代理会在请求离开微虚拟机之后再向请求注入密钥，因此微虚拟机内部只能看到 `proxy-managed` 占位符（[见实录](manuals/docker-sandboxes-101/capture/out/04-env.txt)）。[代理章节](#s-sbx-policy-log-and-the-proxy)与[密钥章节](#s-sbx-secret-set-import-and-set-custom)将分别拆解这两部分机制，[图 1.1](#fig-1-1) 展示了双方的权责边界。

```figure
id: fig-1-1
kind: layers
title: sbx 与 docker-agent 各自的职责范围
claim: sbx 掌管从宿主机守护进程到客户机内核的每一层，而 docker-agent 掌管客户机内部的二进制程序、配置文件与执行循环。
caption: 请沿每一列从宿主机色带自上而下穿过虚线虚拟机监控器边界进行阅读。内核与引擎版本取自 m101-demo 的客户机与环境实录，docker-agent 列取自沙箱运行实录。
```

```listing
title: sbx 的命令分组
source: capture/out/01-help-sbx.txt
lang: text
note: 每个分组仅保留本部分涉及的命令，其余分组与标志已删节。
---
$ sbx --help
Docker Sandboxes creates isolated sandbox environments for AI agents, powered by Docker.
…
Sandbox Commands:
…
  create      Create a sandbox for an agent
  exec        Execute a command inside a sandbox
…
  run         Run an agent in a sandbox
…
Management Commands:
  daemon      Manage sandboxd daemon
  diagnose    Diagnose common issues with your sbx installation
  mcp         Manage MCP servers
  policy      Manage sandbox policies
…
  secret      Manage stored secrets
…
```

## sbx 可运行的智能体 {#s-sbx-and-docker-agent-the-agents-sbx-runs}

`sbx run` 接受十一个智能体名称：claude、codex、copilot、cursor、devin、docker-agent、droid、gemini、kiro、opencode 与 shell {{help-sbx sbx run}}。`sbx create` 将其中八个设为子命令，不包含 copilot、droid 与 kiro。这三个智能体已迁移至公开套件，但自 v0.43.0 起你仍可直接按名称启动它们 {{rel-sbx v0.43.0}}。`sbx create docker-agent` 也响应别名 `cagent` {{help-sbx sbx create docker-agent}}。`shell` 会在沙箱中为你打开一个不带任何预装智能体二进制程序的 Bash 登录 shell {{docs-sbx Shell}}。[冲突 C9](#s-ref-sources-and-the-conflicts-register) 列出了早期文章中较短的智能体支持列表。

## docker-agent 负责什么 {#s-sbx-and-docker-agent-what-docker-agent-owns}

**智能体文件（Agent file）：** 一份 YAML 文件，用于声明智能体、所用模型、工具集以及各智能体之间的协作规则。Docker Agent 是用于构建专业化 AI 智能体团队的开源框架 {{docs-agent Docker Agent}}。其 `run` 命令负责驱动主循环：发起模型调用、执行模型请求的工具调用，以及将任务委派给子智能体。[智能体循环课程](phases/14-agent-engineering/01-the-agent-loop) 讲解了该循环机制，[第 6 部分](#p-6) 则介绍如何将同一份文件部署为服务并分享。

`docker-agent` 二进制程序本身不提供任何隔离能力。在宿主机上直接运行时，其 `shell` 工具集会在用户当前环境中直接执行命令（[见实录](manuals/docker-sandboxes-101/capture/out/16-toolsets.txt)）。

```listing
title: docker-agent 的命令分组
source: capture/out/01-help-docker-agent.txt
lang: text
note: 仅保留核心命令组与四条高级命令；diagnose 分组、其余命令与标志已删节。
---
$ docker-agent --help
Docker AI Agent Runner.
…
Core Commands:
  getting-started Learn docker agent with a hands-on interactive tour
  run             Run an agent
  setup           Interactively set up a model (built-in provider, local, custom endpoint, or Claude Code)
  share           Share agents
…
Advanced Commands:
…
  eval            Run evaluations for an agent
…
  sandbox         Manage docker-agent sandbox settings
  serve           Start an agent as a server
  sessions        Inspect recorded sessions
…
```

## 两条启动路径 {#s-sbx-and-docker-agent-two-launch-paths}

`sbx run docker-agent ~/my-project` 从 sbx 一侧发起启动。该沙箱使用 `docker/sandbox-templates:docker-agent` 镜像，在未传参数时会运行 `docker-agent run --yolo` {{docs-sbx Docker Agent}}。这种方式只能读取工作区内的项目级配置。

`docker-agent run --sandbox agent.yaml` 从你的智能体文件一侧发起启动。此时由 `docker-agent` 调用本地已安装的 `sbx` CLI {{docs-agent Sandbox Mode}}，且 `--template` 默认使用 `docker/docker-agent-sbx-templates:latest` {{help-agent docker-agent run}}。正如[冲突 C61](#s-ref-sources-and-the-conflicts-register) 所裁定，两条路径使用不同的镜像。实录采集套件仅录制了第二条路径，[下一节](#s-docker-agent-run-sandbox-end-to-end)将全程跟踪该路径。

```figure
id: fig-1-2
kind: comparison
title: 在沙箱中启动 docker-agent 的两种方式
claim: 两条路径最终都会把 docker-agent 放进微虚拟机运行，但 sbx run 从模板镜像出发，而 docker-agent run --sandbox 从你的智能体文件出发。
caption: 请逐行横向对比。路径 A 没有对应实录，因此依据 docs-sbx 下的 Docker Agent 文档页面绘制；路径 B 来自沙箱运行实录。
```

## 同一台机器上的两个智能体二进制程序 {#s-sbx-and-docker-agent-two-agent-binaries-on-one-machine}

Docker Desktop 4.94.0 内置了 Docker Agent v1.144.0 {{docs-desktop 4.94.0}}，作为 CLI 插件 `docker agent` 提供。Homebrew 安装的则是作为独立 `docker-agent` 命令的 v1.149.0，文档说明它同样可以独立运行 {{docs-agent Docker Agent}}。

```listing
title: 实录 Mac 上的两个智能体二进制程序
source: capture/out/29-docker-agent-plugin.txt
lang: text
note: 全文完整未删节。
---
$ docker agent version
docker agent version v1.144.0
Commit: 3873760f47ecf22f72f65bd776c056a337d6f35c
[exit 0]

$ docker-agent version
docker-agent version v1.149.0
Commit: Homebrew
[exit 0]
```

v1.149.0 打印的提示信息仍写着 `docker agent sandbox allow <host>`（[见实录](manuals/docker-sandboxes-101/capture/out/16-sandbox-list.txt)），而在本台 Mac 上执行该命令实际调用的是 v1.144.0。遵循[冲突 C48](#s-ref-sources-and-the-conflicts-register) 的裁定，本手册在所有命令中一律使用 `docker-agent` 并钉住 v1.149.0。此外，沙箱模板镜像内部还运行着第三个构建版本，[下一节](#s-docker-agent-run-sandbox-end-to-end)将会展示。

同一个插件列表中还包含 `sandbox v0.13.0`，而 `docker sandbox` 命令如今只会打印移除提示（[见实录](manuals/docker-sandboxes-101/capture/out/29-docker-sandbox.txt)）。[迁移章节](#s-from-docker-sandbox-and-cagent-to-sbx-and-docker-agent)给出了旧命令的映射关系。该列表还包含 `ai v1.31.0`，即 `docker ai` 背后的插件，官方文档称之为内置于 Docker 的 AI 助手 Gordon {{docs-agent Docker Agent}}，Gordon 不在本手册讨论范围内。

```takeaways
- 安装 `sbx` 并通过 `sbx login` 登录后，即可在没有 Docker Desktop 的情况下运行沙箱。
- 命令行统一输入 `docker-agent`，在按提示运行 `docker agent` 前先检查 `docker agent version`。
- 需要开箱即用的模板环境时用 `sbx run docker-agent`，需要运行自定义智能体文件时用 `docker-agent run --sandbox`。
```

Sources: 参考来源：help-sbx sbx run, sbx create, sbx create docker-agent, sbx daemon log-level set (research/sources/help-sbx.md); help-agent docker-agent run (research/sources/help-docker-agent.md); docs-sbx Isolation layers, Develop and test locally, Install Docker Sandboxes, Architecture, Where secrets are stored, Shell, Docker Agent (research/sources/docs-sandboxes.md); docs-agent Docker Agent, Sandbox Mode (research/sources/docs-docker-agent.md); docs-desktop 4.94.0 (research/sources/docs-desktop-release-notes.md); rel-sbx v0.43.0 (research/sources/sbx-releases.md); research/conflicts-register.md rows C9, C15, C48, C61, C72; capture/out/01-help-sbx.txt, 01-help-docker-agent.txt, 02-daemon-status.txt, 02-diagnose.txt, 04-env.txt, 04-guest.txt, 16-sandbox-list.txt, 16-toolsets.txt, 27-sandbox-run.txt, 27-inside.txt, 29-docker-agent-plugin.txt, 29-docker-plugins.txt, 29-docker-sandbox.txt
