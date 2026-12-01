# Agent Substrate 101

基于 Kubernetes 的 Agent Substrate v1.0.0 实战手册：从创建第一个 Actor 起步，直至能够独立完成集群容量规划、版本升级与故障排障。每一项工程决策都配有实测数据。官方文档告诉你每个对象和参数的作用；本手册则记录我们实际运行、刻意破坏并恢复集群时的真实表现。网页版发布于 [aiengineeringfromscratch.com/manual-agent-substrate-101.html](https://aiengineeringfromscratch.com/manual-agent-substrate-101.html)，课程每次发布都会附带名为 `aiefs-manual-agent-substrate-101.pdf` 的 PDF 版本。

## 手册内容

- 共 9 个部分 40 节正文，外加 10 节参考手册。第 1 部分在一页内建立全局认知；第 2 至第 6 部分涵盖安装部署、Actor 生命周期、Worker 与容量、身份与访问控制以及网络隔离；第 7 部分介绍与 kagent 1.0、agentgateway v1.7.0 及 Agent Executor 的集成；第 8 部分讲解运维、故障处理与升级；第 9 部分构建四个可直接运行的智能体示例程序。
- 每一项实测数据都明确标注测试机器与运行次数。当前版本尚未实测的页面均如实说明，第 8.5 节列出了计划在下一版补充的实验。
- 全册包含 75 张图解与 1 张封面插图，均由 figure kit 绘制。统计图表直接读取汇总文件，大多数图表展示了每次运行的原始点位，而非仅给出中位数。
- 全册包含 177 段代码与日志清单，每一段都直接截取自实测记录文件或固定标签处的源码，并由审计脚本逐行核验。
- 第 1.1 节将项目官网的每一项核心宣称与我们的实测结果并列对照。

## 目录结构

| 路径 | 内容 |
|---|---|
| `manual.json` | 清单文件：版本锚定、章节结构、配色说明、信息来源与封面插图 |
| `front.md`, `sections/` | 全部正文，每节对应一个文件 |
| `figures/src/` | 图表源码脚本，编译生成 `figures/*.svg` |
| `capture/lab/` | 24 组实测实验（`A-quickstart` 至 `Z-bursts`），每组包含脚本、原始输出及说明失效行的 README |
| `capture/lab/summary/` | 供表格和图表直接读取的 38 个汇总文件 |
| `capture/lab/REDACTIONS.txt` | 提交前经过裁剪、缩短或脱敏处理的所有文件清单及原因 |
| `capture/run.py` | 离线重建并校验全部汇总文件（无需网络连接） |
| `capture/demos/` | 四个示例程序及其录制输出：空闲挂起器、有状态智能体、工具沙箱与故障演练 |
| `research/brief.md` | 编写本手册所依据的调研简报 |

## 版本锚定

| 项目 | 版本信息 |
|---|---|
| Agent Substrate | v1.0.0，提交 `b34fbee742906494b5eb4f1f36987176bf8770a4`，发布于 2026-11-05 |
| kagent | v1.0.0 |
| agentgateway | v1.7.0 |
| Agent Executor | 提交 `a72b8ca4`，以及用于对比的发行版 v0.3.1 |
| 核验时间 | 2026-11-12 至 2026-11-13 |

## 测试宿主机

| 手册中的称呼 | 实际机器配置 |
|---|---|
| x86 服务器虚拟机（x86 server guest） | 配备 24 vCPU、47 GB 内存且开启嵌套 KVM 的 KVM 虚拟机 |
| 第二台 x86 服务器虚拟机 | 配备 16 vCPU、23 GB 内存，或 16 vCPU、31 GB 内存的 KVM 虚拟机，文中按内存大小加以区分 |
| Mac | 运行 Docker Desktop 的 Apple Silicon 笔记本，使用 arm64 发行版镜像 |

所有集群均为包含 1 至 3 个节点的 kind 集群。kagent 与 Agent Executor 实验均在 CPU 上运行 1 至 2 GB 的小型开源模型，生成速率为 7 至 14 tokens/s，未使用 GPU。`capture/README.md` 列出了每项实验对应的机器。切勿将不同机器上测得的耗时直接进行横向对比。

## 阅读顺序

请从导读部分《如何使用本手册》开始，它会带你用发行版镜像安装 Agent Substrate 并唤醒一个 Actor。随后请完整通读第 1 部分，之后即可直接翻阅对应你当前问题的章节。当集群出现异常时，请直接查看第 8.3 节的症状速查表。

## 复现实验记录

这些实验依赖 Kubernetes 集群，因此无法在 CI 中直接运行。每项实验的脚本都位于 `capture/lab/` 对应的子目录中，`capture/README.md` 记录了实验机器、版本与操作方法。`capture/demos/` 下的四个示例也各自附带 README 与 `run.sh`。

汇总数据可完全离线重建与核验：

```bash
cd manuals/agent-substrate-101
python3 capture/run.py --check
```

该校验命令会在临时目录中重新生成所有汇总文件并与已提交版本对比。由于不会启动集群，它会为实测记录打印一行 `skipped:` 提示。

## 构建与检查

在仓库根目录下执行：

```bash
node manuals/_shared/figkit.js build manuals/agent-substrate-101
node site/build-manuals.js
node scripts/audit_manuals.js --manual agent-substrate-101
```

审计命令必须输出 `TOTAL 0`。相关规范契约请参阅 [manuals/AUTHORING.md](../AUTHORING.md)。
