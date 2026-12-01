# 如何阅读本手册

> 本手册在固定版本处剖析 LangChain Python 技术栈，其中的每一段清单都来自你可以亲手复现的真实运行捕获。

## 本手册面向哪些读者 {#s-front-who-this-manual-is-for}

你熟悉 Python 编程并调用过对话模型 API。你或许见过来自 0.x 年代的 LangChain 代码，里面满是各种链（Chain）、`AgentExecutor` 以及从 `langchain_community` 导入的模块。如今在 Python 3.11 中执行 `pip install langchain`，安装的是 1.5.0 版本，当年那些代码大多已无法再导入。

本手册专为需要评估 1.x 技术栈是否适用并基于其进行工程构建的工程师而写。全书以该选型决策开篇，基于本地模型与 Claude 模型在任务测试集上的实测结果给出答案；随后的每个部分均以实测支持的明确结论引领，大多数部分末尾还配有可落地的实战程序。

共有四个项目共用 LangChain 这一名称：LangChain、LangGraph、LangSmith 与 Deep Agents，它们的软件包各自拥有独立的版本号。因此本手册在标注版本号时总会同时指明包名，例如 `langchain` 1.5.0 与 `langchain-core` 1.8.0。[第 1.1 节](#s-langchain-langgraph-langsmith-and-deep-agents)详细说明了每个项目的职责定位。

## 读完本手册后你能做到什么 {#s-front-what-you-can-do-after-this-manual}

- 在 Python 3.11 及以上版本中通过锁文件完成技术栈安装，并准确说出每个导入符号所属的软件包。
- 使用 `create_agent` 构建智能体，并准确预测每次运行中的模型调用、工具调用与检查点。
- 根据所用模型提供商选择合适的结构化输出策略与中间件组合，并预测各钩子的执行顺序。
- 按需选用流式输出模式，并通过检查点器跨对话轮次与进程重启持久化会话状态。
- 暂停运行以等待人工审批、恢复执行，并说明恢复时哪些代码会重新运行。
- 精确计算各重试层的总尝试次数，并在崩溃重放时确保副作用操作保持幂等安全。
- 接入 MCP 工具、检索器、Deep Agents 与 LangSmith 追踪，并根据报错信息定位根本原因。
- 基于 FastAPI 搭建集成 Postgres、人工审批、追踪 Span 与评估的智能体服务，并根据模型服务端吞吐估算容量。

## 本手册的编写方式 {#s-front-how-this-manual-was-made}

我们将技术栈版本固定在 2026-11-11 发布的 `langchain` 1.5.0，并于 2026-11-14 对所有事实进行了逐一复核。我们阅读了各软件包在对应发布标签处的源码，研读了文档仓库在指定提交处的内容，并将源码与文档中的描述全部付诸实际运行验证。

| 软件包 | 版本 | 提交哈希 |
|---|---|---|
| `langchain` | 1.5.0 | `c2f4036e` |
| `langchain-core` | 1.8.0 | `a4b4a7b9`，与 `c2f4036e` 相同的 `libs/core` 目录树 |
| `langgraph` | 1.2.22 | `08a20169` |
| `langgraph-checkpoint`, `langgraph-prebuilt` | 4.3.2, 1.1.2 | `08a20169` |
| `langgraph-checkpoint-sqlite` | 3.1.3 | `5bd231cb` |
| `deepagents` | 0.7.38 | `c858b364` |
| `langsmith` | 0.14.17 | `15dd2a78` |
| `langchain-openai`, `langchain-anthropic`, `langchain-ollama` | 1.8.0, 1.7.10, 1.1.0 | 各自对应标签 |

信息来源遵循严格的权威优先级。当两个来源相互冲突时，以优先级更高的来源为准，且对应章节会明确指出该差异。

| 优先级 | 来源 | 手册从中提取的内容 | 引用标记 |
|---|---|---|---|
| 1 | 上述标签处的源代码 | 所有类、参数、默认值与错误文本 | `code` |
| 2 | docs.langchain.com 文档（构建自文档仓库 `04d4d4a` 提交，MIT 许可证） | 文档记载的行为，用我们自己的语言转述 | `docs` |
| 3 | 各软件包的变更日志与发布说明 | 某项变更引入的时间及所属软件包 | 变更日志页标为 `docs`，版本发布标为 `code` |
| 4 | `capture/` 中的捕获套件 | 全部代码与输出清单 | 对应文件名 |
| 5 | `capture/lab/` 中的实验录制数据 | 全部标明实测的数值 | 对应文件名 |

GitHub 的 Issue 与 Pull Request 作为特定行为在固定版本处的佐证材料，正文会直接列出其编号。www.langchain.com 上的产品页面未采用开源许可证，第 1.1 节用我们自己的语言概括其核心主张，并将每一条与我们的实测结果并列对照。

官方文档站点直接部署自其主分支，且文档标签并不与软件包发布一一对应，因此同一页面可能描述比固定版本更新或更旧的行为。当文档页面与源码不一致时，以源码为准，且对应章节会同时列出两者。

## 捕获套件与实验录制 {#s-front-the-capture-kit-and-the-lab}

**捕获套件（Capture kit）：**位于 `capture/` 下的程序，在单个 Python 进程中驱动整个技术栈，并将观测到的结果写入 `capture/out/`。覆盖范围包括 LangChain、LangGraph、Deep Agents、`langchain.mcp` 与 LangSmith SDK。

该套件不使用任何伪造对话模型。遇到需要模型的场景时，它通过 `ChatOllama` 调用 Qwen3 4B Instruct（`qwen3:4b-instruct-2507-q4_K_M`），参数固定为 temperature 0、seed 42、`num_ctx` 16384 与 `num_predict` 512。我们在 2026-11-14 于 x86 服务器虚拟机上纯 CPU 环境录制了这批捕获结果。每个文件均标明了模型、参数设置、测试机器与录制日期。

其余不调用模型的捕获（例如包版本、消息对象、图结构与存储等）均可在无任何密钥的情况下离线运行，且每次运行输出完全一致的字节流。套件会对每次运行都会变化的字段进行脱敏掩码处理，例如消息 ID 与每次回复中的耗时数据。由于真实模型会用自己的语言组织回答，因此清单展示的是模型在该次录制中的实际输出，哪怕提示词要求返回更多内容也是如此。

**实验录制（Lab recording）：**在我们的测试机器上针对真实模型或真实数据库执行的运行记录，原始文件保存在 `capture/lab/` 下。`capture/run.py` 会将每组数据集的汇总结果计算并写入 `capture/lab/summary/`，各张图表均直接读取对应的汇总文件。

录制实验在两台机器上完成：Mac 为配备 10 核、64 GiB 内存的 Apple M1 Max，运行 Ollama 与 PostgreSQL 14；x86 服务器虚拟机拥有 32 vCPU 与 48 GiB 内存，运行 PostgreSQL 16、Redis 7 与纯 CPU 模式的 Ollama 0.31.1。两台机器配置不同，因此本手册绝不将一台机器的数值直接与另一台机器的数值并列比较。

Mac 是一台共享笔记本电脑，每次计时运行期间都有其他任务同时运行，因此 Mac 上的所有耗时数据均应视为该机器上的耗时上限。实验室使用的本地模型包括 Ollama 上的 Qwen3 0.6B、1.7B、4B、8B、14B、30B-A3B 以及 gpt-oss 20B，向量嵌入使用 `nomic-embed-text`。捕获套件在 x86 服务器虚拟机上使用 Qwen3 4B Instruct；[第 8.7 节](#s-a-failure-drill)的故障演练、[第 5.3 节](#s-durability-modes-and-a-crash-between-two-steps)的崩溃矩阵，以及实验运行 T05、T07、T08、T11、T17、T18 和 T19 也均在相同环境下录制。

**任务测试集基准（Task-suite bench）：**即[第 1.2 节](#s-do-you-need-langchain)的 99 项任务，每项任务均通过工具最终留下的状态进行自动化校验。Claude Haiku 5.5（`claude-haiku-5-5`）与 Claude Sonnet 5.5（`claude-sonnet-5-5`）从 Mac 经由 Anthropic API 运行评测，全程设有预算上限并将每次调用记入成本台账。[基准评测方法](#s-ref-the-bench-method)一节列出了具体任务、参数配置以及不应采纳的记录行。

Claude Haiku 5.5 还执行了[第 9.6 节](#s-evals-that-check-state)中生产服务的 20 项评估（每次调用均记入同类台账），以及对[第 8.4 节](#s-security-deserialization-store-isolation-approvals-and-mcp-subprocesses)文件规则的 60 次攻击测试（花费 $0.021）。第 8.4 节的规则矩阵本身不调用模型，由脚本驱动权限层完成，文中已明确说明。本手册其余所有模型耗时均为本地模型的实测耗时。

## 阅读约定 {#s-front-conventions}

- 诸如 `{{docs oss/python/langchain/models}}` 的引用标记保留在章节源码中以供溯源核查，在阅读视图中不会渲染出来；阅读视图也不显示这类源码路径。
- 所有外部信息均以我们自己的语言改写表述；引号仅用于包裹字面量字符串，例如程序输出或错误文本。
- 键名为 `docs` 的引用标记指向 docs.langchain.com 上对应路径的页面（查阅于文档仓库提交 `04d4d4a`）。
- 每段清单（Listing）均节选自单个捕获文件。单独占一行的 `…` 表示此处省略了部分内容，标题下方的说明会交代具体裁剪内容。
- 清单中的 `<uuid-1>`、`<hex-1>` 与 `<time>` 为脱敏掩码标记，同一文件内相同的标记代表同一个原始值。
- 以**实测（We measured）**开头的段落会明确写出测试机器与运行次数，其中数字均来自对应的汇总文件。
- 一次运行（run）指单次调用 `invoke` 或 `stream`；一步（step）指 LangGraph 循环中的一个超步；一轮（turn）指一条人类消息及直到产生回复为止的完整过程。

## 首次离线运行 {#s-front-a-first-run-offline}

运行捕获套件需要 Python 3.13（因原始捕获在该版本下完成），而技术栈本身需要 Python 3.11 或更高版本。进入手册目录，创建虚拟环境并执行离线检查：

```bash
python3.13 -m venv capture/.venv
capture/.venv/bin/pip install -r capture/requirements.txt
python3 capture/run.py --check
```

该检查会在临时目录中重新运行 19 个无需模型的场景，并将每个生成文件与 `capture/out/` 进行逐一比对；同时检查 36 个录制文件是否均标明了所用模型，并校验手册所依赖的结构（如消息类型与工具名称等）。随后它会从原始录制数据重建所有实验汇总并加以比对。由于离线检查不调用模型，它会对需要模型的录制场景输出一行 `skipped:`。若本机已运行 Ollama，执行 `python3 capture/run.py --check --live` 即可重新录制这些场景。

下面是[第 1.3 节](#s-one-create-agent-run)所使用的场景代码：它构建一个配有一项工具和系统提示词的智能体，并提出一个问题：

```listing
title: 首次运行中的智能体代码
source: capture/s_start.py
lang: python
note: 来自套件的场景函数。llm()、add 工具与 ASK 均定义于 capture/common.py。
---
def agent_run(cap):
    m = llm()
    agent = create_agent(m, tools=[add], system_prompt="You add numbers.")
    out = agent.invoke(ASK)
```

`llm()` 会基于上述参数在 Qwen3 4B 上构建 `ChatOllama` 实例。模型先以参数 2 和 3 调用了 `add` 工具，随后给出相加结果。整次运行结束时共包含四条消息：

```listing
title: 首次运行结束时的消息序列
source: capture/out/06-agent-run.txt
lang: json
note: 每条消息均裁剪至仅保留类型与内容，省略了消息 ID 与工具调用详情。
---
    "type": "HumanMessage",
    "content": "What is 2 + 3?",
…
    "type": "AIMessage",
    "content": "",
…
    "type": "ToolMessage",
    "content": "5",
…
    "type": "AIMessage",
    "content": "2 + 3 = 5.",
```

若要改用其他模型，只需将 `m` 替换为诸如 `"openai:gpt-4.1"` 的模型字符串并安装对应的提供商软件包即可。[第 3.2 节](#s-init-chat-model-and-model-profiles)详细解释了该字符串的解析规则。

## 各部分编排顺序 {#s-front-how-the-parts-are-ordered}

第 1 部分聚焦技术选型决策：将各项目及其官方主张与我们的实测结果并列对比，在任务测试集上横向比较多个框架，并一路追踪单次智能体运行直至最后一个检查点。第 2 部分深入运行时内部：基于真实运行轨迹剖析超步、通道、检查点写入路径、中断、流式输出以及检查点体积增长。第 3 部分完成技术栈安装，并讲解模型、消息、工具与提示词。

第 4 部分剖析 `create_agent` 构建的智能体：它的图结构、各模型提供商下的结构化输出、大量工具处理与中间件。第 5 部分讲解状态、记忆与持久性：流式模式、检查点器、崩溃实验、存储、长线程与序列化。第 6 部分聚焦 LangGraph 控制流：状态与归约器、`Send` 与 `Command`、函数式 API、中断、人工审批、时间旅行、子图与错误处理器。

第 7 部分覆盖检索、MCP、Deep Agents 与 LangSmith 集成。第 8 部分聚焦运维与调试：Agent Server、Agent Chat UI、成本分析、安全性、0.x 迁移、常见症状、故障演练与当前固定版本的边界。第 9 部分端到端构建一个生产级服务，集成 FastAPI、Postgres、人工审批、OpenTelemetry Span、故障处理、评估与多工作进程，并在 Qwen3 4B、Qwen3 14B 与 Claude Haiku 5.5 上实测运行。下表列出了全部组成部分：

```parts
```

每节末尾都附有一组简短的行动清单。当你需要立刻得到操作答案时可先读清单，想要探究底层原因时再细读正文。

本课程另有四节深度课深入剖析本手册所应用的底层原理：[LangGraph 状态机](phases/11-llm-engineering/16-langgraph-state-machines)与[有状态图](phases/14-agent-engineering/13-langgraph-stateful-graphs)从第一性原理出发手写状态图；[智能体框架权衡](phases/11-llm-engineering/17-agent-framework-tradeoffs)对比各类框架的取舍；[持久化执行](phases/15-autonomous-systems/12-durable-execution)讲解检查点与重放机制。本手册则始终聚焦 LangChain 本身。

## 插图中的配色约定 {#s-front-colour-in-figures}

每种色调在全书所有插图中保持固定语义：

```palette
```

[图 0.1](#fig-0-1)借助捕获套件中的实际交互演示了各类箭头样式。实线箭头表示调用，同色虚线箭头表示其返回响应；其余六种样式各自标示一种特定事件，箭头颜色与上表完全对应。

```figure
id: fig-0-1
kind: sequence
title: 如何阅读本手册中的时序图
claim: 每种箭头样式对应一类交互事件，图中每个标签均来自捕获套件中的真实名称、消息或计数。
caption: 按编号顺序从箭尾向箭头方向阅读每一行，标签下方的附注标明了所用的箭头样式。数据来自 capture/out/06-agent-run.txt, capture/out/03-tools.txt, capture/out/04-tool-errors.txt, capture/out/30-state-history-forks.txt, 与 capture/out/42-langsmith.txt。
```

Sources: manual.json; capture/README.md, capture/run.py, capture/s_start.py, capture/common.py, capture/out/06-agent-run.txt, capture/out/03-tools.txt, capture/out/04-tool-errors.txt, capture/out/30-state-history-forks.txt, capture/out/42-langsmith.txt; capture/lab/, capture/lab/bench/summary-mac.json, capture/lab/bench/runs/cost-ledger.jsonl, capture/lab/prodapp-mac/runs/cost-ledger.jsonl; docs.langchain.com（文档提交 04d4d4a）。
