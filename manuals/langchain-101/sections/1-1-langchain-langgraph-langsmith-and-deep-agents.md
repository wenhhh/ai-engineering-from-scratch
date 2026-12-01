# LangChain、LangGraph、LangSmith 与 Deep Agents

> LangChain 负责构建智能体，LangGraph 负责将其作为带检查点的图运行，LangSmith 负责记录追踪，Deep Agents 则在其之上增添了一层执行框架（Harness），四者分属不同版本体系的软件包。

当你搜索如何使用 LangChain 构建智能体时，往往会同时看到四个产品名称、三条安装命令，以及横跨四年的各种示例代码。有的回答导入 `AgentExecutor`，有的导入 `create_react_agent`，还有的导入 `create_deep_agent`。在当前固定版本下，这三个名称依然都存在。其中只有 `create_react_agent` 已被弃用，而 `AgentExecutor` 则保留在 `langchain-classic` 中 {{code libs/langchain/langchain_classic/agents/agent.py}}。

读完本节后，你将能够说出这四个项目各自的功能以及它们分别属于哪个软件包。你还可以将官方的每一项核心宣传语与我们的实测结果并列对比，并定位到给出证明的具体章节。

## 四个项目，四套版本号 {#s-langchain-langgraph-langsmith-and-deep-agents-four-projects-four-version-numbers}

官方文档用四句话概括了这个技术栈，每个项目各占一行 {{docs oss/python/langgraph/overview}}：

- Deep Agents 是一个构建在 LangGraph 之上的智能体执行框架（Harness），增加了规划、子智能体、文件工具与上下文管理能力。
- LangChain 是核心框架，提供模型、工具以及智能体循环所需的接口与集成。
- LangGraph 是底层运行时，提供持久执行、流式输出、人工审核与持久化能力。
- LangSmith 是面向任意框架的平台，提供追踪（Trace）、评估（Evaluation）、提示词管理与部署能力。

**LangChain：** 智能体框架，包含 `langchain` 与 `langchain-core` 两个包。`langchain` 提供 `create_agent`、中间件以及 `init_chat_model`；`langchain-core` 提供消息、工具、基础对话模型以及用于测试的模拟模型。

**LangGraph：** 将智能体作为节点图运行的运行时，位于 `langgraph` 包中。它包含 `StateGraph`、驱动其执行的循环、检查点（Checkpoint）、中断（Interrupt）与流式输出机制。

**LangSmith：** 提供追踪、评估、提示词与部署能力的托管平台，及其客户端包 `langsmith`。通过 HTTP API 运行图的服务器 Agent Server 也属于 LangSmith。

**Deep Agents：** 基于 `create_agent` 构建的执行框架，位于 `deepagents` 包中。它为智能体增加了文件工具、子智能体与摘要压缩能力。

这四组软件包并不共用同一套版本号。在当前固定版本下，`langchain` 为 1.5.0，`langchain-core` 为 1.8.0，`langgraph` 为 1.2.22，`deepagents` 为 0.7.38，`langsmith` 为 0.14.17。根据 PyPI 的发布历史，`langchain-core` 此前也曾有过自己的 1.5.0 版本，因此只说“LangChain 1.5”而不指明包名会产生歧义。[Figure](#fig-1-1) 展示了各层所属的软件包。

```figure
id: fig-1-1
kind: layers
title: 固定版本下的四个项目及其软件包
claim: 由 create_agent 创建的智能体本质上是一个 LangGraph 图，因此每个 LangChain 智能体都依赖 LangGraph，而 LangSmith 位于技术栈一侧。
caption: 每一横条代表一个项目及其在固定版本下的软件包与版本号。自上而下阅读：每一层都会导入其下方的层。LangSmith 位于一侧，因为 langchain-core 导入了其客户端，但在你主动开启前追踪保持关闭状态。带编号的箭头追踪了一次调用穿过各层的路径。数据来自 capture/out/00-versions.txt、capture/out/05-agent-graph.txt 与 capture/out/42-langsmith.txt。
```

这些层级在编译后的智能体中清晰可见。`create_agent` 返回一个来自 `langgraph.graph.state` 的 `CompiledStateGraph`，其中包含 `model` 和 `tools` 节点：

```listing
title: 智能体的类型与节点列表
source: capture/out/05-agent-graph.txt
lang: text
note: 仅保留节点列表与类型行，省略边、Mermaid 文本及配置部分。
---
[
  "__start__",
  "model",
  "tools",
  "__end__"
]
…
type langgraph.graph.state.CompiledStateGraph
```

`langsmith` 是 `langchain-core` 的依赖之一，因此会随每个智能体一同安装 {{code libs/core/pyproject.toml}}。但在通过环境变量开启追踪之前，智能体不会发送任何数据 {{code langsmith/utils.py}}。不过 `langsmith` 中有两个部分无需该变量也会发送数据，即 `evaluate` 和 pytest 插件，这一点将在[第 7.7 节](#s-evaluation-with-langsmith)中演示。捕获套件将 `LANGSMITH_TRACING=false` 设为默认，因此 LangSmith 的运行树（Run Tree）仅在内存中构建。

## 技术栈标准化的五个方面 {#s-langchain-langgraph-langsmith-and-deep-agents-what-the-stack-standardizes}

LangChain 为你统一了五个具有固定名称与形态的组件。

- **统一的消息格式。** 包括 `SystemMessage`、`HumanMessage`、`AIMessage` 与 `ToolMessage`，并跨模型提供商提供标准内容块（Content Block），详见[第 3.3 节](#s-messages-and-content-blocks)。
- **统一的工具接口。** 带类型注解的函数会自动转换为附带 JSON Schema 的工具，详见[第 3.4 节](#s-tools-toolruntime-and-tool-errors)中展示的模型所见 Schema。
- **统一的智能体循环。** `create_agent` 构建的图会调用模型、执行模型请求的工具，并在模型不再请求工具时停止，详见[第 1.3 节](#s-one-create-agent-run)对单次运行的完整追踪。
- **统一的检查点接口。** 检查点器（Checkpointer）会在每一步后将图状态保存至内存、SQLite 或 Postgres 中。
- **统一的流式输出模式。** `updates`、`values`、`messages`、`custom` 以及另外四种模式定义了流在每一步产出的数据形式。

## 留给开发者自行决定的部分 {#s-langchain-langgraph-langsmith-and-deep-agents-what-it-leaves-to-you}

### 模型及其所属包 {#s-langchain-langgraph-langsmith-and-deep-agents-the-model-and-its-package}

LangChain 本身不会直接调用模型。你需要安装模型提供商包（例如 `langchain-openai` 或 `langchain-ollama`），并传入模型实例或模型字符串。每个提供商包都有自己的版本号与默认重试策略。[第 3.2 节](#s-init-chat-model-and-model-profiles)统计了其中一种包的实际重试次数。

### 持久化 {#s-langchain-langgraph-langsmith-and-deep-agents-persistence}

除非你显式传入检查点器，否则智能体不会保留对话历史。v1 发布说明称，通过内置检查点机制，对话可跨会话自动持久化 {{docs oss/python/releases/langchain-v1}}。而智能体文档页则表示，只有在搭配检查点器时线程才会保留历史记录，本地运行时需要自行传入 {{docs oss/python/langchain/agents}}。代码实现与智能体文档页一致：`create_agent` 的 `checkpointer` 参数默认为 `None` {{code langchain/agents/factory.py}}。在 Agent Server 上运行时，则由服务端提供检查点器。

### 可能重复执行的副作用 {#s-langchain-langgraph-langsmith-and-deep-agents-side-effects-that-run-twice}

检查点器能使运行具备可恢复性，但并不能保证工具调用“只执行一次”。在崩溃前已经执行过的工具，在恢复运行时可能会再次执行，因此工具本身必须保证重复执行是安全的。

**我们实测了**这一现象：在 Mac 上运行一个三节点图，其中间节点向文件追加一行内容。我们在五个位置设置进程终止点，覆盖三种持久性模式和两种保存器，每个组合运行五次。在 150 次测试中，有 10 次未触发终止点；有 80 次该行被写入了两次。而在节点中加入幂等键（Idempotency Key）后，150 次测试中重复写入为 0 次。

**我们实测了**相同的五个终止点：在 x86 服务器虚拟机上运行使用 Qwen3 4B 的 `create_agent` 智能体，其工具会向 PostgreSQL 插入一条扣费记录。未加幂等键时，560 次被终止的测试中有 331 次对订单重复扣费。以线程和订单 ID 构造幂等键后，140 次测试中重复扣费为 0 次。[第 5.3 节](#s-durability-modes-and-a-crash-between-two-steps)展示了每个组合的具体数据，[第 2.3 节](#s-the-checkpoint-write-path-and-durability)追踪了相关代码路径。

### 重试 {#s-langchain-langgraph-langsmith-and-deep-agents-retries}

失败的模型调用会受到两层重试的影响：一层来自模型提供商包的客户端，另一层来自 `ModelRetryMiddleware`，两者的次数会相乘。[第 3.2 节](#s-init-chat-model-and-model-profiles)在 Ollama 前置中继上测得，当两层都保持默认配置时，单次模型调用共发起了 9 次尝试；而不使用中间件时，`ChatOllama` 仅发起 1 次尝试。

### 服务端 {#s-langchain-langgraph-langsmith-and-deep-agents-the-server}

将图封装为带任务队列的 HTTP API 服务运行的 Agent Server 属于 LangSmith。`langgraph dev` 可以在本地以内存模式免密钥运行。而在 `langgraph up` 下搭配 Postgres 和 Redis 的完整服务栈，在未提供 LangSmith API 密钥或许可证密钥时会拒绝启动：

```listing
title: 未配置密钥时 langgraph up 下的 API 容器报错
source: capture/lab/T15-agent-server-x86/10-up-license-excerpt.txt
lang: text
note: 仅保留报错信息的前两行。
---
ValueError: License verification failed. Please ensure proper configuration:
- For local development, set a valid LANGSMITH_API_KEY for an account with LangGraph Cloud access in the environment defined in your langgraph.json file.
```

## 官方怎么说，实测又如何 {#s-langchain-langgraph-langsmith-and-deep-agents-what-the-project-says-and-what-we-measured}

项目在文档与产品页面中给出了许多简短的断言，其中多数未附带前提条件。下表将每一条断言与我们的实测结果并列呈现。

**我们实测了**表中的每一项结果，测试环境为 Mac 或 x86 服务器虚拟机，或由捕获套件记录。每行均标明了测试机器与运行次数。两台机器硬件环境不同，请勿将不同行中的数值直接横向对比。

| 官方说法 | 实测结果 | 对应章节 |
|---|---|---|
| LangChain v1 是专注于智能体的基础框架，已具备生产就绪能力 {{docs oss/python/releases/langchain-v1}} | 我们测试的是具体行为而非这句口号。但其自身发布政策中的一条规则并未兑现：`langchain` 1.5.0 作为次要版本（Minor Release），却将最低 Python 版本提高到了 3.11。 | [3.1](#s-install-and-the-package-map) |
| 对话模型在遇到网络错误、429 和 5xx 时，最多会重试失败调用 6 次 {{docs oss/python/langchain/models}} | 在固定版本下 `langchain-openai` 1.8.0 的 `ChatOpenAI` 并非如此：通过 Ollama 前置中继共尝试 3 次后报错。`ChatOllama` 为 1 次。x86 服务器虚拟机上针对连接中断、端口拒绝与超时各运行 3 次。 | [3.2](#s-init-chat-model-and-model-profiles) |
| 默认配置下 `ModelRetryMiddleware` 总计尝试 3 次 {{docs oss/python/langchain/middleware/built-in}} | 实测成立：关闭客户端重试时为 3 次；若保留客户端默认配置，两层叠加共尝试 9 次。x86 服务器虚拟机，每种情况运行 3 次。 | [3.2](#s-init-chat-model-and-model-profiles) |
| 自 `langgraph` 1.1.4 起，默认递归限制（Recursion Limit）为 10,007 步 {{docs oss/python/langgraph/graph-api}} | 对 `StateGraph` 成立：捕获套件在 10007 步停止。`create_agent` 则设置了自己的上限 9999。在 x86 服务器虚拟机的一次运行中，Qwen3 4B 智能体连续进行了 121 次模型调用仍未停止，直到脚本在 1200 秒时强制终止。 | [1.3](#s-one-create-agent-run) |
| Agent Server 的默认递归限制为 `10011` {{docs langsmith/env-var-cloud}} | 未观察到该现象。在 x86 服务器虚拟机上运行 `langgraph dev` 时，一个循环图在 10007 步停止（运行 1 次）。 | [8.1](#s-agent-server-langgraph-dev-up-and-deploy) |
| 对话可跨会话自动持久化 {{docs oss/python/releases/langchain-v1}} | 仅当你显式传入检查点器时才成立。如智能体文档页所述，`create_agent` 默认不附带检查点器。 | [1.3](#s-one-create-agent-run) |
| 使用 `durability="sync"` 时，LangGraph 会在继续执行前写入每个检查点 {{docs oss/python/langgraph/checkpointers}} | 仅在步骤边界成立。未加幂等键时，在工具步骤之后终止进程，40 次智能体测试中有 0 次重复扣费；而在工具返回后、写入保存前终止进程，40 次中有 24 次重复扣费。Qwen3 4B，x86 服务器虚拟机。 | [5.3](#s-durability-modes-and-a-crash-between-two-steps) |
| 使用 `durability="async"` 时，崩溃有小概率丢失检查点 {{docs oss/python/langgraph/checkpointers}} | 实测成立。未加幂等键时，在工具步骤之后终止进程，40 次智能体测试中有 38 次重复扣费。Qwen3 4B，x86 服务器虚拟机。 | [5.3](#s-durability-modes-and-a-crash-between-two-steps) |
| 恢复运行时，调用 `interrupt()` 的节点会从第一行代码重新执行 {{docs oss/python/langgraph/interrupts}} | 在捕获套件中实测成立：`interrupt()` 之前的代码执行了两次。 | [6.4](#s-interrupt-and-resume) |
| 重放（Replay）会重新运行节点，而不会从缓存中读取结果 {{docs oss/python/langgraph/use-time-travel}} | 在捕获套件中实测成立：从工具步骤之前的检查点重放时，工具重新执行了一遍。 | [6.6](#s-time-travel-replay-update-state-and-forks) |
| 结构化输出直接由主循环产出，无需额外的模型调用 {{docs oss/python/releases/langchain-v1}} | 在 Claude 上成立，但在绑定了工具的 Ollama 上失败。使用 Qwen3 4B 并附带查询工具时，`ToolStrategy` 在 39 项任务中全部未返回对象，`ProviderStrategy` 在 10 项任务中全部抛出异常。改用一次额外的提取调用则在两个提供商上均正常工作。Mac 与 Anthropic API。 | [4.3](#s-structured-output-which-strategy-on-which-provider) |
| 队列工作进程每次最多并行运行 `N_JOBS_PER_WORKER` 个任务，默认值为 10 {{docs langsmith/agent-server-scale}} | 在 `langgraph dev` 下并非如此，其默认值为 1。20 个耗时 2 秒的后台任务，单并发耗时 41.0 秒，设为 10 时耗时 5.1 秒。使用 CPU 运行 Qwen3 4B 时，10 个后台智能体运行在 1 并发下耗时 47.1 秒，在 10 并发下耗时 44.4 秒，因为模型一次只能服务一个调用。x86 服务器虚拟机，各运行 1 次。 | [8.1](#s-agent-server-langgraph-dev-up-and-deploy) |
| Agent Server 的 Postgres 任务队列确保每个任务精确执行一次（Exactly Once） {{docs langsmith/deploy-standalone-server}} | 将在下一版补充实测。完整服务端需要许可证密钥。仅运行库本身时并未提供“精确一次”的副作用保障：150 次测试中有 80 次写入两次，其中有 10 次甚至未触发进程终止。 | [8.8](#s-limits-at-the-pin-and-what-comes-in-the-next-edition) |
| 两种部署类型的 Agent Server 都能从短暂的 Redis 或 Postgres 中断中恢复 {{docs langsmith/cloud-platform-features}} | 基于同样原因，将在下一版补充实测。 | [8.8](#s-limits-at-the-pin-and-what-comes-in-the-next-edition) |
| 被中断工作进程上的运行任务会从其最后一个检查点恢复 {{docs langsmith/agent-server}} | 基于同样原因，将在下一版补充实测。 | [8.8](#s-limits-at-the-pin-and-what-comes-in-the-next-edition) |
| Redis 不保存任何用户或运行数据 {{docs langsmith/agent-server}} | 基于同样原因，将在下一版补充实测。 | [8.8](#s-limits-at-the-pin-and-what-comes-in-the-next-edition) |
| LangChain 产品页宣称 LangChain 运行在自带内置持久化与检查点机制的持久运行时之上 {{site langchain.com/langchain}} | 如前所述，只有当你显式传入检查点器时才生效。 | [1.3](#s-one-create-agent-run) |

其中五条断言与我们的实测完全一致。四条仅在文档未注明的条件下成立（例如自行传入检查点器、特定的崩溃时机或特定模型提供商）。四条在固定版本下与实测不符，分别是重试次数、服务端递归限制、默认并发任务数以及发布政策中的 Python 版本规则。另有四条依赖完整的 Agent Server，[第 8.8 节](#s-limits-at-the-pin-and-what-comes-in-the-next-edition)列出了这些限制以及下一版计划进行的测试。

其中三项结果会直接影响你的构建方式：算清所用提供商包自身的重试次数；保证每个副作用操作都可安全重放；在绑定了工具的实际模型提供商上测试结构化输出。

## 什么时候它不是合适的工具 {#s-langchain-langgraph-langsmith-and-deep-agents-when-this-is-the-wrong-tool}

LangChain 适合那些需要在循环中调用工具，并且需要暂停、流式输出或恢复执行的智能体。代价是每次模型调用会增加少量的 Python 执行开销以及额外的磁盘占用。

**我们实测了** Mac 上的这两项开销。在一次包含三次模型调用的真实 Qwen3 4B 运行中，`create_agent` 为总耗时 1.8 秒的运行增加了 15.6 毫秒，相当于每次调用约 5 毫秒（基于 40 次交替运行）。全新安装 `langchain` 与 `langchain-openai` 共包含 44 个包、占用 54,312 KiB，而单独安装 `openai` 仅包含 14 个包、占用 26,356 KiB。[第 3.1 节](#s-install-and-the-package-map)列出了完整的安装体积与导入耗时。

如果你的程序只是发起一次不带工具、无需状态的单次模型调用，直接使用模型提供商的 SDK 代码更少，也能完成同样的工作。

```takeaways
- 记录版本号时务必连带写出包名，因为四个项目各自维护独立的版本序列。
- 需要对话跨轮次保留时，显式传入检查点器。
- 让每一个带有副作用的工具都能够安全地重复执行。
- 设定超时之前，先算清模型各层的叠加重试次数。
- 在依赖上表中的任何一条特性前，先在你的实际模型提供商上验证。
```

Sources: 文档来源 docs.langchain.com（文档提交 04d4d4a：oss/python/langgraph/overview, oss/python/releases/langchain-v1, oss/python/langchain/agents, oss/python/langchain/models, oss/python/langchain/middleware/built-in, oss/python/langgraph/graph-api, oss/python/langgraph/checkpointers, oss/python/langgraph/interrupts, oss/python/langgraph/use-time-travel, langsmith/env-var-cloud, langsmith/agent-server-scale, langsmith/deploy-standalone-server, langsmith/cloud-platform-features, langsmith/agent-server）；捕获输出与实验记录 capture/out/00-versions.txt, capture/out/05-agent-graph.txt, capture/out/07-structured-output.txt, capture/out/30-state-history-forks.txt, capture/out/32-interrupt-resume.txt, capture/out/38-recursion-limit.txt, capture/out/42-langsmith.txt；capture/lab/summary/crash-resume-mac.json, capture/lab/summary/retries-x86.json, capture/lab/summary/recursion-mac.json, capture/lab/summary/recursion-x86.json, capture/lab/summary/overhead-mac-real.json, capture/lab/summary/agent-server-x86.json, capture/lab/summary/agent-server-x86-real.json, capture/lab/summary/install-size-mac.json, capture/lab/T15-agent-server-x86/10-up-license-excerpt.txt, capture/lab/summary/crash-resume-x86.json, capture/lab/T02-crash-resume-x86/10-summary.txt, capture/lab/bench/summary-mac.json, capture/lab/bench/runs/structured.jsonl；源码位置 libs/langchain_v1/langchain/agents/factory.py, libs/core/pyproject.toml, libs/langchain/langchain_classic/agents/agent.py（langchain==1.5.0）；libs/prebuilt/langgraph/prebuilt/chat_agent_executor.py（langgraph 1.2.22）；src/langsmith/utils.py（langsmith v0.14.17）；产品页面 www.langchain.com/langchain（2026-11-14 查阅）。
