# 阅读指南

> 本手册中的每一条命令输出均来自同一台 Mac 上 sbx 与 docker-agent 的实测运行记录，且每一条规则均可追溯至分级来源。

本手册详细讲解 `sbx` CLI（v0.47.0）的 Docker Sandboxes 与 `docker-agent` CLI（v1.149.0）的 Docker Agent。全书围绕一条主线从头贯通到尾：让你不信任的智能体安全操作你信任的文件。

## 适用读者 {#s-front-who-this-manual-is-for}

你是会在真实代码仓库中运行 Claude Code 或 Codex 等编码智能体的工程师，熟悉 Docker、git 与 YAML，尚未用过 Docker Sandboxes 或 Docker Agent。

读完最后一部分后，你将能够：

- 在沙箱中运行编码智能体，仅向其暴露所需文件，并在不交出凭据的前提下取回它的提交。
- 读懂 `sbx policy log` 的任意一行日志，指出是哪条规则放行或拦截了连接，以及该如何调整。
- 编写一个驱动多智能体团队使用本地工具与本地模型的智能体文件，完成录制并用录像带（cassette）回放。
- 将同一个智能体文件通过 HTTP API、MCP、ACP 与 A2A 对外提供服务，并打包为带签名的 OCI 制品进行分享。
- 将 2025 年 Docker Sandboxes 插件或 cagent 资料中的任意命令映射为当前最新形态。

[沙箱课程](phases/13-tools-and-protocols/26-skill-permissions-sandboxes-and-trust) 讲解了何时需要进程、容器或微虚拟机（microVM）边界。本手册从该课收尾之处接续展开，聚焦于构建微虚拟机边界的两款产品。

## 编写依据 {#s-front-how-it-was-made}

本手册版本钉住于 `sbx` v0.47.0（提交 `0411f50e`，2026-10-05 发布）与 `docker-agent` v1.149.0（标签提交 `bf4169c`，2026-10-07 发布），所有事实均于 2026-10-08 完成核验。`sbx` 为闭源二进制程序，未公开源码，因此以其随附帮助文本为最高权威依据。

全部事实取自按权威程度排序的七类来源。当两类来源表述不一致时，以级别较高者为准，且正文会明确说明。

| 排序 | 来源 | 本手册从中采信的内容 | 来源键 |
|---|---|---|---|
| 1 | `sbx` 0.47.0 与 `docker-agent` 1.149.0 二进制程序直接输出的帮助文本 | 每条命令、标志、默认值与路径 | `help-sbx` 或 `help-agent` 加命令名 |
| 2 | v1.149.0 的 `agent-schema.json` | 智能体文件的每个键、类型与默认值 | `schema` 加定义名称 |
| 3 | Sandbox Kit 规范 v3（标签 v3.0.0-m.8） | 套件描述符及各项能力 | `kitspec` 或 `kitcap` 加章节或能力名 |
| 4 | Docker 官方文档（2026-10-08 拉取） | 帮助文本未写明的规则与限制 | `docs-sbx`、`docs-agent`、`docs-dmr`、`docs-mcp` 或 `docs-desktop` 加页面名 |
| 5 | `sbx` 发布说明与 `docker-agent` 变更日志 | 各项行为何时引入、变更或移除 | `rel-sbx` 或 `rel-agent` 加版本号 |
| 6 | Docker 博客文章与演讲 | 仅作背景历史与定位参考，绝不作为规则依据 | `blog` 或 `talk` 加日期 |
| 7 | `capture/` 中的实录采集套件 | 展示的每一条命令输出、文件与记录 | 采集文件名 |

来源 1 至 5 均已[归档于本仓库中](manuals/docker-sandboxes-101/research/sources)，因此每条规则都可对照原文核验。本手册使用自己的语言重新陈述每条规则。博客文章与演讲未在仓库中归档。

各类来源在多处存在分歧，其中影响最大的是套件代际差异（[冲突 C13](#s-ref-sources-and-the-conflicts-register)）以及不同启动路径对应的智能体名称与模板镜像（[C9 与 C61](#s-ref-sources-and-the-conflicts-register)）。此外还包括 `sbx` 绝不会注入的宿主机密钥（[C7](#s-ref-sources-and-the-conflicts-register)）和同一台 Mac 上的两个智能体二进制程序（[C48](#s-ref-sources-and-the-conflicts-register)）。[来源参考章节](#s-ref-sources-and-the-conflicts-register)列出了每条冲突及本手册采纳的裁定结论。

## 实录采集套件 {#s-front-the-capture-kit}

实录采集套件直接驱动真实的 `sbx`、`docker-agent` 与 `docker` 二进制程序，并将它们打印的输出写入[其输出目录](manuals/docker-sandboxes-101/capture/out)。它在屏蔽每次运行都会变化的字段后保存输出，仅依赖 Python 标准库，共录制了三个层级：

| 层级 | 前置依赖 | 录制内容 |
|---|---|---|
| A | 已安装 `sbx`、`docker-agent` 与 `docker` 客户端，无需守护进程、网络、模型或密钥 | 版本信息、根帮助、`docker-agent doctor`、`toolsets`、`models list`、空跑测试及旧版 Desktop 命令（文件 00、01、16、29） |
| B | `sbx` 已登录、sandboxd 守护进程已就绪、可从 Docker Hub 拉取镜像并能通过 HTTPS 访问 `example.com` 与 `mcp.deepwiki.com` | 沙箱生命周期、端口、`cp`、模板、`--clone`、策略、密钥、MCP、套件、`env plan` 与技能（文件 02 至 15） |
| M | Docker Desktop 4.94.0、开启 TCP 12434 端口的 Docker Model Runner 且已拉取 `ai/qwen3:4b`，外加容器、Compose、buildx 与本地仓库 | 智能体运行、团队协作、权限、会话、评估、五种服务器模式、`share`、Model Runner、Compose、`run --sandbox` 与 v3 套件构建（文件 17 至 28、98） |

采集套件在一台搭载 Apple silicon、运行 macOS 26.2 的 Mac 上完成录制，使用 `sbx` v0.47.0、`docker-agent` v1.149.0、Docker Desktop 4.94.0 与加载 `ai/qwen3:4b` 的 Docker Model Runner。文档记载的默认模型 `ai/qwen3:latest` 在该 Mac 上两次拉取均因摘要不匹配而失败（[见实录](manuals/docker-sandboxes-101/capture/out/25-model-pull-latest.txt)），因此所有智能体文件均改用同一仓库的 4B 标签。

该套件无法在 CI 中离线运行。`sbx` 在完成 Docker 登录后需要从 Docker Hub 拉取镜像并启动真实的微虚拟机，智能体运行也需要模型支持。若缺少所需工具，`python3 capture/run.py --check` 会打印 `skipped` 及原因并以退出码 0 退出。层级 C 需要云端沙箱、GitHub 令牌或修改 `~/.ssh/config`，因此未作录制，涉及部分均直接引用官方文档。

层级 M 的多数运行通过 `--fake` 回放已录制的录像带，以便校验时实现同条件对比。评估测试、其中三个服务器模式、指定显式 `base_url` 的运行以及 `run --sandbox` 则会以 `temperature: 0` 实时调用模型。[采集套件 README](manuals/docker-sandboxes-101/capture/README.md) 列出了实录中发现但文档未写明的全部行为。

## 写作约定 {#s-front-conventions}

除程序原样打印的场景外，文中所有命令一律使用 `docker-agent` 指代 Homebrew 安装的 v1.149.0 二进制程序；`docker agent` 仅用于指代 Docker Desktop 插件（实录 Mac 上为 v1.144.0），且只在命令实际输出中出现。

`$CAPTURE` 代表采集目录，`$HOME` 代表用户主目录。每次运行都会变化的动态值以 `<uuid>`、`<hash>`、`<ts>` 和 `<port>` 等占位符表示。层级 M 的命令行示例省略了指向 `capture/work/` 的 `--config-dir`、`--data-dir` 与 `--cache-dir` 参数。

每节正文源码中都记录了来源标记，供自动化审计核对每处引述与数值，但读者视图不直接展示这些标记，完整列表汇总在来源参考章节中。每段清单（listing）均逐行复制自采集文件，其中的 `…` 表示有删节，删节内容会在注释中说明。

网页版中的插图支持滚动触发动画演示，并提供“Replay”按钮重新播放；打印版及开启减少动态效果模式时则直接展示最终定格画面。

## 首次试运行 {#s-front-a-first-run}

你需要安装 `sbx` v0.47.0、通过 `sbx login` 登录 Docker，并配置全局网络策略（只需设置一次）。实录采集将其初始化为 balanced 预设：

```listing
title: 只需设置一次的全局策略
source: capture/out/03-policy-init.txt
lang: text
note: 全文完整未删节。
---
$ sbx policy init balanced
Global network policy initialized to "balanced".
[exit 0]
```

接着创建一个临时目录并在其中启动 shell 沙箱：

```bash
mkdir -p ~/sbx-scratch
sbx run shell ~/sbx-scratch
```

`sbx run shell` 会在新沙箱中为你打开一个 Bash 登录 shell，沙箱按默认的 `<agent>-<workdir>` 规则命名为 `shell-sbx-scratch` {{help-sbx sbx run}}。在沙箱内执行 `pwd` 会打印出与宿主机完全相同的路径。退出该 shell 后，列出沙箱并将其移除：

```bash
sbx ls
sbx rm --force shell-sbx-scratch
```

采集套件使用 `sbx create` 创建了属于自己的 shell 沙箱，该命令会输出如下摘要：

```listing
title: 新建 shell 沙箱的摘要信息
source: capture/out/04-create.txt
lang: text
note: 镜像层输出掩码为 <layers>，末尾提示行已删节。
---
$ sbx create shell $CAPTURE/fixtures/repo --name m101-demo

sandbox    m101-demo
agent      shell
workspace  $CAPTURE/fixtures/repo (rw)
image      docker/sandbox-templates:shell-docker
cpu        10
memory     32 GiB

Pulling image
  <layers>
✓ Image ready
✓ Created sandbox m101-demo
…
```

在智能体一侧，先在 Docker Model Runner 中开启宿主机 TCP 12434 端口，并通过 `docker model pull ai/qwen3:4b` 拉取模型。将以下智能体文件保存为 `dmr.yaml`：

```listing
title: 基于本地模型的智能体配置
source: capture/fixtures/agents/dmr.yaml
lang: yaml
note: 全文完整未删节。
---
version: "16"

providers:
  runner:
    provider: dmr
    base_url: http://localhost:12434/engines/llama.cpp/v1

models:
  qwen:
    provider: runner
    model: ai/qwen3:4b
    temperature: 0

agents:
  root:
    model: qwen
    description: Answers with one word.
    instruction: Reply with exactly one word.
```

先运行 `docker-agent doctor`，它会探测到本地运行器与模型：

```listing
title: 连接到 Model Runner 时的 doctor 输出
source: capture/out/25-doctor.txt
lang: text
note: 仅保留 Model Runner 与模型自动选择段落。
---
…
Docker Model Runner
  Status: reachable, 1 model(s) pulled:
    - docker.io/ai/qwen3:4b

Model auto-selection
  auto -> dmr/docker.io/ai/qwen3:4b
…
```

随后在无终端交互界面的模式下运行该智能体：

```listing
title: 本地模型返回的单次回答
source: capture/out/25-run-dmr.txt
lang: text
note: 全文完整未删节。采集套件通过 fixtures/agents 下的相对路径传入文件。
---
$ docker-agent run --exec --last fixtures/agents/dmr.yaml 'Say hello.'
Hello
[exit 0]
```

接下来可以打开 capture/out/27-sandbox-run.txt。它记录了在沙箱内部执行同类智能体运行的过程，[端到端运行一节](#s-docker-agent-run-sandbox-end-to-end)将逐行解读该文件。

## 章节编排方式 {#s-front-how-the-parts-are-ordered}

第 1 部分在一页之内概览两款产品。第 2 至 4 部分拆解 `sbx`：沙箱及其守护进程、各隔离层，以及套件与环境文件。第 5 与 6 部分拆解 `docker-agent`：智能体文件与执行循环，以及服务化与分享。第 7 部分讨论运维与迁移，参考手册部分则汇集各类速查表：

```parts
```

## 插图配色规范 {#s-front-colour-in-figures}

每一种色调在所有插图中均代表固定含义：

```palette
```

[图 0.1](#fig-0-1) 结合采集实录中的交互示例，讲解本手册使用的八种箭头样式。

```figure
id: fig-0-1
kind: sequence
title: 如何阅读本手册中的时序图
claim: 八种箭头样式各自对应一种交互类型，且图中的每一项标签均取自实录采集中的真实命令、规则、状态或事件名。
caption: 请沿箭尾至箭头方向逐行阅读各编号步骤，标签下方的注释标明了箭头样式。第 1 至 7 行取自拦截、放行与已放行实录；第 8、9 行取自沙箱内运行与录像带；第 10 行取自自动停止实录。
```

第 8 行中的模型调用实际上会经过代理转发，[图 1.3](#fig-1-3) 将其拆分为独立一跳进行绘制。

Sources: 参考来源：help-sbx sbx run (research/sources/help-sbx.md); manual.json; research/sources/README.md; research/plan.md; research/conflicts-register.md rows C7, C9, C13, C48, C61; capture/README.md, capture/run.py; capture/fixtures/agents/dmr.yaml; capture/cassettes/18-files.yaml.gz; capture/out/README.md, 00-versions.txt, 03-policy-init.txt, 04-auto-stop.txt, 04-create.txt, 04-workspace.txt, 09-allow.txt, 09-allowed.txt, 09-blocked.txt, 25-doctor.txt, 25-model-ls.txt, 25-model-pull-latest.txt, 25-run-dmr.txt, 27-inside-run.txt, 27-sandbox-run.txt, 29-docker-agent-plugin.txt
