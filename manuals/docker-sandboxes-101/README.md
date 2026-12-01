# Docker Sandboxes 与 Docker Agent 101

本手册涵盖 `sbx` v0.47.0 的 Docker Sandboxes 与 `docker-agent` v1.149.0 的 Docker Agent，从创建第一个沙箱一路讲到将智能体作为服务提供与分享。在线网页版位于 [aiengineeringfromscratch.com/manual-docker-sandboxes-101.html](https://aiengineeringfromscratch.com/manual-docker-sandboxes-101.html)，课程每次发布时均附带 PDF 版本 `aiefs-manual-docker-sandboxes-101.pdf`。

## 内容概览

- 共 7 个部分 33 节正文，外加 8 个参考章节。第 1 至 4 部分涵盖两款产品的全景对照、沙箱及其守护进程、各隔离层，以及套件与环境文件。第 5 至 7 部分涵盖智能体文件及其运行、服务化与分享，以及运维实践。
- 34 幅插图与 1 张封面图版，均由插图工具套件根据实录输出文件绘制而成。网页版支持逐步动画演示，打印版展示最终定格画面。
- 位于 `capture/` 目录的实录采集套件，仅使用 Python 标准库编写。它会驱动真实的 `sbx`、`docker-agent` 与 `docker` 二进制程序，并将输出写入 `capture/out/`。
- 111 段输出清单。其中 94 段取自 `capture/out/`，11 段取自 `capture/fixtures/`，1 段取自 `capture/run.py`，另有 5 段取自本地归档的一手资料。
- 一份包含 122 条冲突记录的登记表，涵盖帮助文本、官方文档、代码仓库、发布说明、博客文章、演讲与社区讨论之间的分歧，每条均给出本手册采用的裁定结论。登记表还收录了 30 条过时建议，迁移章节会逐条给出其当前对应写法。
- 一份包含 22 项论断的核查台账，来源包括 Docker 官方页面与社区讨论，每项均附判定结论及背后的实录采集文件。
- 21 项实录运行显现但官方文档未曾写明的行为，完整列于 `capture/README.md`。

## 目录结构

| 路径 | 用途 |
|---|---|
| `manual.json` | 手册清单：版本钉住信息、分部、配色表与来源清单 |
| `front.md`、`sections/` | 正文文本，每个章节对应一个文件 |
| `figures/src/` | 插图源码，编译生成 `figures/*.svg` |
| `capture/` | 实录采集套件、夹具与模型录像带，以及 `capture/out/` 中的实录输出 |
| `research/sources/` | 本地归档的帮助文本、智能体文件 Schema、套件规范、文档页面与发布说明及其许可证 |
| `research/*.md` | 编写计划、采集计划与各节引用的冲突登记表 |

## 实录宿主机环境

采集套件在一台搭载 Apple silicon、运行 macOS 26.2 的 Mac 上完成录制，所用软件版本如下：

| 项目 | 版本 |
|---|---|
| `sbx` | v0.47.0，修订版 `0411f50e`，通过 Homebrew cask 安装 |
| `docker-agent` | v1.149.0，通过 Homebrew 安装，标签提交 `bf4169c` |
| Docker Desktop | 4.94.0，内置 Engine 29.8.2、buildx v0.37.2 与 Compose v5.5.1 |
| Docker Model Runner | `docker model` v1.2.6，监听 TCP 12434 端口，使用模型 `ai/qwen3:4b` |
| 沙箱模板 | `docker/sandbox-templates:shell-docker`，Ubuntu 26.04.1 |
| Python | 3.14 |

文档中记载的默认模型 `ai/qwen3:latest` 在该 Mac 上两次拉取均因摘要不匹配而失败，因此所有智能体文件均显式指定 `ai/qwen3:4b`。整套采集不依赖任何托管模型提供商，也无需 API 密钥。

## 采集分层

`sbx` 需要从 Docker Hub 拉取镜像并启动真实的微虚拟机，智能体运行也离不开模型，因此采集套件无法在 CI 中离线运行。它按前置依赖分为三个层级：

| 层级 | 前置依赖 | 录制内容 |
|---|---|---|
| A | 已安装 `sbx`、`docker-agent` 与 `docker` 客户端，无需守护进程、网络、模型或密钥 | 版本信息、根帮助、`docker-agent doctor`、`toolsets`、`models list`、空跑测试及旧版 Desktop 命令（文件 00、01、16、29） |
| B | `sbx` 已登录、sandboxd 守护进程已就绪、可从 Docker Hub 拉取镜像并能通过 HTTPS 访问 `example.com` 与 `mcp.deepwiki.com` | 沙箱生命周期、端口、`cp`、模板、`--clone`、策略、密钥、MCP、套件、`env plan` 与技能（文件 02 至 15） |
| M | Docker Desktop 4.94.0、开启 TCP 12434 端口的 Docker Model Runner 且已拉取 `ai/qwen3:4b`，外加容器、Compose、buildx 与本地仓库 | 智能体运行、团队协作、权限、会话、评估、五种服务器模式、`share`、Model Runner、Compose、`run --sandbox` 与 v3 套件构建（文件 17 至 28、98） |

层级 C 依赖云端沙箱（Cloud Sandboxes）、GitHub 令牌或修改 `~/.ssh/config`。本套件未录制层级 C，涉及该部分内容的章节均直接引用官方文档。

层级 M 的多数运行通过 `--fake` 参数回放 `capture/cassettes/` 中录制的录像带。评估测试、其中三个服务器模式、指定显式 `base_url` 的运行以及 `run --sandbox` 则会以 `temperature: 0` 实时调用本地模型。

## 运行采集套件

```bash
cd manuals/docker-sandboxes-101
python3 capture/run.py --check
```

检查脚本会重新执行采集并将输出写入临时目录，随后在屏蔽每次运行都会变化的字段后，逐一与 `capture/out/` 中的文件比对。如果未安装 `sbx`、`docker-agent` 或 `docker`，检查会输出 `skipped` 及原因并以退出码 0 结束。若缺少 Docker Model Runner 或 `ai/qwen3:4b`，则会运行层级 A 与 B，并打印 `tier m skipped`。

如需重新录制全部输出文件，可运行 `python3 capture/run.py`。在执行完整录制前，请先通过 `sbx login` 登录、启动 Docker Desktop，并使用 `docker model pull ai/qwen3:4b` 拉取模型。套件自身绝不会自动执行登录或拉取模型。当所需镜像均已在本地就绪时，完整跑完三个层级在 M 系列笔记本上大约需要 17 分钟。

套件在运行结束后会清理其创建的沙箱、模板、容器与密钥，但全局网络策略与已拉取的镜像会保留在本地。`capture/README.md` 列出了所有前置条件、端口、掩码规则及每个夹具文件。

## 构建与检查

在仓库根目录执行以下命令：

```bash
node manuals/_shared/figkit.js build manuals/docker-sandboxes-101
node site/build-manuals.js
node scripts/audit_manuals.js --manual docker-sandboxes-101
```

在已安装上述二进制程序的宿主机上，审计脚本会自动执行完整的采集校验，因此需要提前登录并准备好模型。设置 `AIEFS_CAPTURE_SKIP=1` 可跳过采集校验。审计结果必须报告 `TOTAL 0`。完整规范见 [manuals/AUTHORING.md](../AUTHORING.md)。
