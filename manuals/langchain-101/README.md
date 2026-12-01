# LangChain 101

这套 LangChain Python 技术栈手册从“究竟是否需要使用它”这一决策出发，一路讲到能够流式输出、暂停等待人工审批、在崩溃后存活并留下完整追踪记录的智能体，最终构建出一个可在生产环境中运行该智能体的服务。本手册涵盖 langchain 1.5.0、langchain-core 1.8.0、langgraph 1.2.22 与 deepagents 0.7.38。每一个架构与选型决策都有实测记录作为依据。官方文档告诉你每个类和参数的功能，而本手册告诉你我们在实际运行、刻意破坏与量化测试中所观察到的真实结果。网页版位于 [aiengineeringfromscratch.com/manual-langchain-101.html](https://aiengineeringfromscratch.com/manual-langchain-101.html)，课程的每次发布版本也会在附件中提供 PDF 文件 `aiefs-manual-langchain-101.pdf`。

## 本手册包含哪些内容

- 全书共 9 个部分（Part）、60 节正文，外加 11 节参考资料。每个部分均以实测支持的明确结论开篇。第 1 部分聚焦技术选型：将官方宣传口径与实测结果并列对比，通过带状态检查器的 99 项任务测试集对多款智能体框架（Harness）进行横向评测，并完整追踪一次智能体运行。第 2 部分基于真实运行的轨迹深入剖析运行时内部机制。第 3 部分涵盖安装、模型、消息与工具。第 4 部分讲解 `create_agent`、按模型提供商划分的结构化输出、大量工具处理、中间件、重试与护栏机制。第 5 部分覆盖流式输出、检查点器（Checkpointer）、持久性、存储（Store）与长对话线程。第 6 部分讲解 LangGraph 控制流。第 7 部分覆盖检索（Retrieval）、MCP、Deep Agents 与 LangSmith。第 8 部分涵盖 Agent Server、Agent Chat UI、成本分析、安全性（包含 Deep Agents 的文件规则与存储命名空间）、版本升级、常见报错及故障演练。第 9 部分从头构建一个集成 Postgres、人工审批、追踪 Span、故障注入、评估与多工作进程的 FastAPI 服务，并分别在 Qwen3 4B、Qwen3 14B 与 Claude Haiku 5.5 上实际运行。其中五个完整实战智能体直接嵌入各自对应的部分中。
- 每个实测数据均标明了测试机器与运行次数。当前版本尚未实测的页面均会明确注明，且第 8.8 节列出了下一版本计划补充的实测项目。
- 包含 94 张插图与 1 张封面图版，均由图表工具套件绘制，其中图表直接读取实验汇总文件。
- 包含 287 段代码与输出清单（Listing）。每一段均截取自离线捕获输出或固定版本标签处的源码，并通过审计脚本逐行核对。
- 第 1.1 节将项目官网的每条核心宣传语与我们的实测结果并列对照。
- 参考部分汇总了 `create_agent` 参数、中间件钩子与内置类、流式模式、检查点器与存储 API、环境变量、错误字符串、术语表、32 处多源信息冲突登记表，以及任务测试集基准的评测方法。

## 目录与文件

| 路径 | 内容说明 |
|---|---|
| `manual.json` | 手册清单：固定版本、各部分结构、配色表、信息来源与封面图版 |
| `front.md`, `sections/` | 手册正文，每节对应一个文件 |
| `figures/src/` | 图表源文件，用于构建生成 `figures/*.svg` |
| `capture/run.py`, `capture/s_*.py` | 捕获套件（Capture Kit）：无需 API 密钥也不使用伪造对话模型；遇到需要模型的场景时调用本地 Ollama 上的 Qwen3 4B，并将用于生成清单的输出写入 `capture/out/` |
| `capture/lab/` | 51 个实验目录：包括 `T01-overhead-mac` 至 `T20-mcp-edges-mac`、`TRC-tracing-mac` 与 `T21-langsmith-account-mac`，以及后缀为 `-x86`、`-x86-real` 和 `-mac-real` 的真实模型复测目录；`internals/` 下的运行时轨迹、`bench/` 中的任务测试集基准、`bench2/` 中的第二轮基准、`multiagent/` 中的多智能体运行、`last-two-mac/`、第 9 部分生产服务所在目录 `prodapp-mac/`，以及五个演示示例的录制运行结果。每个目录均保留脚本与原始输出，`capture/lab/README.md` 标明了不应采用的记录行 |
| `capture/lab/summary/` | 48 份由表格与图表读取的汇总文件，通过 `capture/labsum.py` 重建。基准测试使用 `capture/lab/bench/summarize.py` 生成自身的汇总文件 `capture/lab/bench/summary-mac.json`。`capture/labsum.py` 还会重建 `capture/lab/prodapp-mac/summary/` 下的 10 份汇总与 `capture/lab/prodapp-mac/runs/summary/` 下的 2 份运行汇总 |
| `capture/demos/` | 五个演示项目，各自附带一份 README 与一个 `run.sh`：SQL 智能体、检索智能体、带记忆的助手、深度智能体（Deep Agent）以及故障演练 |

## 固定版本（The pin）

| 项目 | 版本与值 |
|---|---|
| langchain | 1.5.0, commit `c2f4036e4c6ca45a8da8a42d8e07a25d2ea48b8f` |
| langchain-core | 1.8.0 |
| langgraph | 1.2.22，含 langgraph-checkpoint 4.3.2、langgraph-prebuilt 1.1.2 与 langgraph-checkpoint-postgres 3.2.1 |
| langgraph-checkpoint-sqlite | 3.1.3 |
| deepagents | 0.7.38 |
| langsmith | 0.14.17 |
| 模型提供商 | langchain-openai 1.8.0、langchain-anthropic 1.7.10、langchain-ollama 1.1.0 |
| Python | 3.11 或更高版本 |
| Verified | 2026-11-14 |

`capture/requirements.txt` 记录了精确依赖版本，第 R.8 节列出了每个代码仓库的提交哈希。

## 录制测试环境

| 手册中的名称 | 硬件与环境配置 |
|---|---|
| Mac | 配备 10 核与 64 GiB 内存的 Apple M1 Max 笔记本电脑，运行本地模型的 Ollama、基准测试与第 9 部分中的 Anthropic API 客户端、T21 中的托管版 LangSmith API 客户端，以及第 9 部分使用 PostgreSQL 14 的服务端 |
| x86 服务器虚拟机 | 配备 32 vCPU 与 48 GiB 内存的 KVM 虚拟机，运行 PostgreSQL 16 与 Agent Server |

本地模型包括 Qwen3 0.6B、1.7B、4B、8B、14B 和 30B-A3B，以及 gpt-oss 20B，向量嵌入使用 `nomic-embed-text`，均运行在 Ollama 上。Claude Haiku 5.5 与 Claude Sonnet 5.5 通过 Anthropic API 参与任务测试集基准评测，总花费为 $0.93。Claude Haiku 5.5 还执行了第 9 部分的 20 项评估（64 次调用，花费 $0.011），以及对第 8.4 节文件规则的 60 次攻击测试（134 次调用，花费 $0.021）。另有一次运行在 Mac 上使用了免费版的新 LangSmith 账号，保留文件中已替换其中的 ID。`capture/lab/README.md` 记录了每个实验与测试机器的对应关系。切勿将不同机器上测得的数值直接横向比较。

## 如何阅读本手册

请从前言《如何阅读本手册》开始。它会带你根据 `capture/requirements.txt` 安装技术栈并运行一次捕获套件。随后请从头到尾完整通读第 1 部分。之后即可直接跳转到解答你当前问题的章节。遇到运行故障时，请优先查阅第 8.6 节和 R.6 中的错误速查表。

## 重新运行录制实验

实验录制需要依赖 Mac 或 x86 服务器虚拟机上的 Ollama 与 Postgres，因此无法在 CI 中直接执行。各实验的脚本保存在 `capture/lab/` 下对应的目录中，第 R.10 节列出了全部实验、所用机器、运行次数与测试方法。`capture/demos/` 下的五个演示项目各自包含一份 README 与一个 `run.sh`。

捕获输出与实验汇总支持离线重建：

```bash
cd manuals/langchain-101
python3 capture/run.py --check
```

该检查会重新运行捕获套件，并与 `capture/out/` 中的每个文件逐一比对；同时从实验录制原始数据重建每份汇总并与已提交文件核对。由于离线检查不会启动 Ollama 或 Postgres，它会对需要模型的录制运行输出一行 `skipped:`。

## 构建与检查

在仓库根目录下执行：

```bash
node manuals/_shared/figkit.js build manuals/langchain-101
node site/build-manuals.js
node scripts/audit_manuals.js --manual langchain-101
```

审计命令必须输出 `TOTAL 0`。相关规范契约请参阅 [manuals/AUTHORING.md](../AUTHORING.md)。
