# 本手册的制作方法

> 本页记录固定版本、两台测试机、实验方法、每个实验对应的机器与运行次数，以及实验目录中保存的内容。

## 固定版本 {#s-ref-how-this-manual-was-made-the-pin}

本手册固定使用发布于 2026-11-11、提交为 `c2f4036e` 的 `langchain` 1.5.0，同时固定 `langchain-core` 1.8.0、`langgraph` 1.2.22、`deepagents` 0.7.38 与 `langsmith` 0.14.17。[信息来源与冲突登记表](#s-ref-sources-and-conflicts) 列出了每个包的提交哈希。我们在 2026-11-14 阅读了全部源码与文档并核验了所有事实。

这套技术栈的包迭代极快，且各包版本号并不对齐。本手册中的一切论断仅针对该固定版本。[第 8.5 节](#s-migration-from-0-x-and-stale-advice) 列出了旧代码与旧页面中的差异点。

## 四类证据 {#s-ref-how-this-manual-was-made-four-kinds-of-evidence}

每条事实都带有四类标签之一，[信息来源页](#s-ref-sources-and-conflicts) 给出了它们的权威度排序：

**源码（The code）：** 在发布标签处源码中直接读到的类、默认值或报错文本。若我们也实际运行了它，段落会明确说明。

**捕获（A capture）：** 来自捕获套件的代码与输出清单，用于驱动真实技术栈。需要模型的捕获场景在 x86 服务器虚拟机上通过 Ollama 运行 Qwen3 4B Instruct，文件开头注明了模型、参数、机器与日期。

**我们实测了（We measured）：** 来自我们某次实验运行的实测数据。对应段落会注明测试机器与运行次数。

**官方文档（The documentation）：** 来自提交 `04d4d4a` 处文档的表述。仅用于本版未实跑的路径，且正文会如实标明。

## 两台测试机 {#s-ref-how-this-manual-was-made-the-two-machines}

| 手册中的名称 | 硬件机器 | 软件环境 |
|---|---|---|
| Mac | 配备 10 核与 64 GiB 内存的 Apple M1 Max 笔记本，运行期间与日常其他任务共享 | macOS 26.2, Python 3.13.12, Ollama 0.31.1, PostgreSQL 14.21 |
| x86 服务器虚拟机 | 位于共享服务器（AMD EPYC 7452）上的 KVM 虚拟机，配备 32 vCPU 与 48 GiB 内存，磁盘位于宿主机内存中 | Ubuntu 24.04, Python 3.13.18, PostgreSQL 16.15, Redis 7.0.15, Docker 29.1.3, CPU 上运行 Ollama 0.31.1 |

两台机器规格不同，因此没有任何章节会把两者的数值直接并排比较。由于 Mac 在每次计时运行期间都有其他后台任务运行，Mac 上的耗时均视为该机器上的上限参考。虚拟机的磁盘位于内存中，因此其写入耗时视为真实物理磁盘的下限参考。

## 实验方法 {#s-ref-how-this-manual-was-made-the-lab-method}

- **实验使用的真实模型。** 本地模型为 Ollama 上运行的 Qwen3 0.6B、1.7B、4B、8B、14B 与 30B-A3B 以及 gpt-oss 20B，嵌入模型为 `nomic-embed-text`。x86 服务器虚拟机上的 Qwen3 4B 运行了故障演练、运行时追踪、T02 智能体矩阵，以及 T05、T07、T08、T11、T17、T18、T19 和 T10、T15、T16 的重跑测试。其余模型实验均在 Mac 上运行。捕获套件独立于实验目录之外，在 x86 服务器虚拟机上完成录制。
- **虚拟机上的上下文窗口。** T10、T15 与 T16 重跑时设置了 8192 token 的上下文。虚拟机上的其余运行未作显式设置，因此采用 Ollama 默认上下文；T02 期间 `ollama ps` 显示为 4096，不过这些运行的提示词都很短。
- **预算内的托管模型。** Claude Haiku 5.5（`claude-haiku-5-5`）与 Claude Sonnet 5.5（`claude-sonnet-5-5`）在 Mac 上通过 Anthropic API 参与基准评测。共享账本记录每次调用及费用，并在触及预算上限时停止运行。基准评测共发起 2,589 次调用，花费 $0.93：Haiku 跑完了全套任务，Sonnet 跑完了 30 项分层子集。[基准测试方法](#s-ref-the-bench-method) 列出了具体参数。Haiku 还运行了一遍 [第 9.6 节](#s-evals-that-check-state) 的 20 项评估（64 次调用，花费 $0.011353，单独记账），以及 T22 的 60 次文件规则攻击测试（134 次调用，花费 $0.02136，账本行保存在 `T22-sec-fs-permissions-mac/`）。
- **纯测技术栈用的替身。** 虚拟机上的 T03、T10、T15 与 T16 曾使用带固定延迟或零延迟的模型替身，这些耗时只包含技术栈与数据库开销。随后 T10、T15 与 T16 又用 Qwen3 4B 完整重跑了一遍，第 5.2、5.5 和 8.1 节只展示重跑后的数据。T03 保留了模型替身，因为它专门测量无模型参与下的检查点写入。
- **本地录制器、代理与中继。** `127.0.0.1` 上的录制器用于替代 LangSmith 端点。流式测试在 Ollama 前面架设代理为每行打上时间戳，使实验室能在同一时钟下统计每个 token 的延迟。重试测试则在 Ollama 前面架设中继主动丢弃或挂起每次连接。
- **每步启用新进程。** 崩溃、审批与助手运行都在新的 Python 进程中启动每一步，从而确保每次恢复都是真正的进程重启。
- **剔除预热运行。** 数据文件标记了预热行，汇总文件已将其剔除，但原始文件仍予以保留。
- **单个 LangSmith 账号与无许可证限制。** T21 在 Mac 上使用一个免费方案的新 LangSmith 账号访问托管 API，保留文件中已将真实 ID 替换为标签。我们没有 Agent Server 许可证，因此未覆盖的内容列在 [第 8.8 节](#s-limits-at-the-pin-and-what-comes-in-the-next-edition)。
- **小样本量说明。** 许多场景只跑了一次或三次。每个段落都明确写明了次数，单次运行结果是具体实例，不能直接外推为统计概率。

## 实验总览表 {#s-ref-how-this-manual-was-made-the-experiments}

| 目录 | 测试机 | 核心问题 | 样本数 n | 主要结论 | 对应章节 |
|---|---|---|---|---|---|
| T01 | Mac | `create_agent` 相比裸 `openai` 循环成本几何？ | 8 个程序在 Qwen3 4B 上各打乱运行 40 轮，导入各测 10 次 | 模型外耗时中位数 37.6 ms 对比 25.1 ms，每次请求 token 数完全相同 | [3.1](#s-install-and-the-package-map), [4.1](#s-create-agent-and-the-graph-it-builds), [8.3](#s-cost-the-framework-against-a-plain-sdk-loop) |
| T02 | Mac | 崩溃恢复后副作用会执行两次吗？ | 五个强杀点共 450 次试验，其中 30 次不强杀 | 150 次图试验中有 80 次执行两次，加幂等键后 150 次中为 0 次。其中智能体行用了脚本模型，已被 T02 x86 取代 | [5.3](#s-durability-modes-and-a-crash-between-two-steps) |
| T02 x86 | x86 服务器虚拟机 | 接入真实模型的智能体在崩溃后扣款会执行两次吗？ | Qwen3 4B 上共 1,290 次试验：无键和 `tool_call_id` 键每格 20 次，订单键每格 5 次 | 无键时 560 次被杀试验中有 331 次执行两次；`tool_call_id` 键有 120/560 次（全发生在 `exit` 模式）；订单键为 0/140 次 | [5.3](#s-durability-modes-and-a-crash-between-two-steps), [2.3](#s-the-checkpoint-write-path-and-durability) |
| T03 | x86 服务器虚拟机 | 随线程增长检查点开销如何变化？ | 10 至 1,000 步跑 3 次，5,000 步跑 1 次 | 普通 Postgres 线程在 1,000 步时占用 292.58 MB | [5.5](#s-context-engineering-and-summarization) |
| T04 | Mac | 各流式 API 投递 token 有多快？ | Qwen3 4B 上每种 API 跑 24 次文本与工具调用，Qwen3 8B 带推理每循环跑 5 次 | 九种 API 中有八种的文本首 token 中位延迟在 1.28 至 3.46 ms 之间 | [5.1](#s-streaming-v1-v2-stream-events-v3-and-the-tools-mode) |
| T05 | x86 服务器虚拟机 | 多层重试各尝试多少次？ | Qwen3 4B 每格 3 次 | `ChatOpenAI` 叠加两层共 9 次尝试，`ChatOllama` 仅 1 次；超时工具写出了 3 条账本行 | [3.2](#s-init-chat-model-and-model-profiles), [4.7](#s-retries-backup-models-rate-limits-and-caching) |
| T06 | Mac | 各种结构化输出策略失败频率如何？ | 四个 Qwen3 模型共 600 次，五个 Ollama 模型共 75 次策略测试 | `ToolStrategy` 在各模型上失败率 15% 至 45%，Ollama 上没有任何聊天模型拒绝 `ProviderStrategy` | [4.2](#s-structured-output-autostrategy-providerstrategy-toolstrategy) |
| T07 | x86 服务器虚拟机 | 每种审核决策后实际执行了哪个工具？ | Qwen3 4B 上 25 个模型用例各 3 次，G1 与 G2 无模型并在 Mac 运行 | 批量模式允许切换工具并可被跳转绕过，per-call 模式两者均拒绝 | [6.4](#s-interrupt-and-resume), [6.5](#s-human-in-the-loop-batched-and-per-call) |
| T08 | x86 服务器虚拟机 | 并行工具调用真的并发执行吗？ | 100 组 `ToolNode` 各 5 次，12 组智能体各 3 次（Qwen3 4B） | 无上限时 16 个 200 ms 同步调用共耗时 264 ms，`ainvoke` 下的 `ToolNode` 会忽略 `max_concurrency` | [3.4](#s-tools-toolruntime-and-tool-errors), [4.1](#s-create-agent-and-the-graph-it-builds) |
| T09 | Mac | 每种运行框架发送多少提示 token？ | Qwen3 8B 上 27 次运行，9 种请求变体各统计 3 次 | 0.7.38 版本默认深度智能体的提示词与工具模式按同一分词器比 0.6.12 缩小了 57.6% | [7.4](#s-deep-agents-0-7) |
| T10 | x86 服务器虚拟机 | 真实模型下长线程有无摘要有何差异？ | 四种变体各 1 次 200 轮对话（Qwen3 4B） | 无摘要时单轮中位数从 4.7 秒增至 11.2 秒直到第 88 轮填满上下文，随后每轮耗时 5 至 10 分钟且丢失早期事实；摘要调用中位数耗时 44 至 85 秒，三种触发器中有两种丢失事实 | [5.5](#s-context-engineering-and-summarization) |
| T11 | x86 服务器虚拟机 | 每个中间件钩子的耗时是多少？ | Qwen3 4B 每格计时 20 次 | 占总运行 0.2% 至 0.5%，单次节点钩子调用开销约为包装钩子的 4 倍 | [8.3](#s-cost-the-framework-against-a-plain-sdk-loop) |
| T12 | Mac | 各类 MCP 故障对运行有何影响？ | 每个用例 1 次，每种传输 50 次计时调用 | 工具错误转为错误 `ToolMessage`，服务器崩溃则直接终止运行 | [7.3](#s-mcp-with-langchain-mcp) |
| T13 | Mac | 序列化器能还原什么，加载器又接受什么？ | 29 个值，36 个加载器用例（26 个默认配置、10 个严格模式）各 1 次 | 20 个值无损往返，5 个用例构造出了实验类 | [5.6](#s-serialization-of-state-and-what-does-not-round-trip), [8.4](#s-security-deserialization-store-isolation-approvals-and-mcp-subprocesses) |
| T14 | Mac | 命名空间能否隔离同一存储中的不同用户？ | 三种存储上的 8 个用户各查询 1 次 | 24 次查询中有 24 次严格停留在单用户内 | [5.4](#s-stores-and-long-term-memory), [8.4](#s-security-deserialization-store-isolation-approvals-and-mcp-subprocesses) |
| T15 | x86 服务器虚拟机 | `langgraph dev` 与 `langgraph up` 实际行为如何？ | 无模型图每种设置 1 次，Qwen3 4B 跑 104 次负载、40 次下限及 4 次递归测试 | 默认每工作进程 1 个任务，每次运行增加 0.6 至 1 秒，1 或 10 个任务时吞吐均为每秒 0.22 次运行 | [8.1](#s-agent-server-langgraph-dev-up-and-deploy) |
| T16 | x86 服务器虚拟机 | 单个 `AsyncPostgresSaver` 搭配真实模型能服务多少并发线程？ | 1 至 64 个线程每格 2 次（Qwen3 4B） | 4 线程起每格均为每秒 0.42 至 0.44 次模型调用，`aput` p50 低于 5 ms，单连接与 20 连接池吞吐相同 | [5.2](#s-checkpointers-and-threads) |
| T17 | Mac 与 x86 服务器虚拟机 | 递归上限与重放是否与文档一致？ | Mac 上每个图用例 1 次，虚拟机上每个 Qwen3 4B 智能体用例 3 次 | 普通图在 10007 步停止，智能体在上限 25 时执行了 13 次模型调用 | [1.3](#s-one-create-agent-run), [6.6](#s-time-travel-replay-update-state-and-forks), [6.8](#s-error-handlers-node-timeouts-and-the-recursion-limit) |
| TRC | Mac | 追踪开销是多少，端点故障时会怎样？ | Qwen3 4B 每条件交叉跑 60 次，每种端点状态跑 50 次 | 开追踪模型外耗时 26.3 ms 对比关闭时的 17.7 ms，故障端点阻塞退出达 10 至 17 秒 | [7.6](#s-langsmith-tracing) |
| T18 | x86 服务器虚拟机 | `evaluate(upload_results=False)` 使用默认客户端会发什么请求？ | 五个条件各 5 个进程（Qwen3 4B 智能体） | 每个进程发出一次 `GET /info`，智能体目标的 7 条运行分三次 multipart post 发送 | [7.7](#s-evaluation-with-langsmith) |
| T19 | x86 服务器虚拟机 | `langsmith` 的 pytest 插件会发什么请求？ | 九个条件各 3 个进程（Qwen3 4B 智能体测试） | 开启记录且无环境变量时每次运行联系默认主机；关闭记录与追踪时不外发；关闭记录但开追踪时每进程发送 `GET /info` 与三次 `POST /runs/multipart` | [7.7](#s-evaluation-with-langsmith) |
| T20 | Mac | 通过 `langchain.mcp` 使用引导询问、带结构化内容的错误及进度条有何表现？ | 27 个用例各 3 次（无真实模型：智能体用例使用脚本假模型） | 一条已回答的问题执行了 3 次工具，错误结果丢失结构化内容，均属服务器与适配器行为 | [7.3](#s-mcp-with-langchain-mcp) |
| T21 | Mac 对接托管 LangSmith API | 真实账号下追踪、`evaluate`、pytest 插件、提示词中心与 `langgraph dev` 的表现？ | Qwen3 4B 智能体 30 次追踪与 30 次非追踪运行、3 次本地运行、`evaluate` 每模式 10 条示例、8 个 pytest 进程、5 次服务器运行 | 追踪中位数增加 5.9 ms，`upload_results=False` 存储了 70 条无根节点的智能体运行 | [7.6](#s-langsmith-tracing), [7.7](#s-evaluation-with-langsmith), [8.1](#s-agent-server-langgraph-dev-up-and-deploy) |
| T22 | Mac 及 Mac 发起 Anthropic API | Deep Agents 文件规则列表能拦截哪些文件调用？ | 8 组规则与 28 次调用由脚本无模型每格 1 次，另在 Qwen3 8B 与 Claude Haiku 5.5 上各跑 3 组规则的 20 条对抗提示词（每格 1 次） | 文档规则列表旨在拦截的调用有 22 次被放行，全部发生在点文件上；点文件感知列表在 40 次运行中有 40 次未改写磁盘或泄密 | [8.4](#s-security-deserialization-store-isolation-approvals-and-mcp-subprocesses) |
| T23 | Mac | 常量 `StoreBackend` 命名空间会把一名用户的记忆文件交给另一名用户吗？ | 2 种存储上 4 种配置各跑 10 轮会话（Qwen3 8B），每种存储各跑 1 次原生探测 | 文档工厂函数在 20 次会话中有 20 次把 Alice 的密码给了 Bob，按用户区分的工厂为 0/20 | [5.4](#s-stores-and-long-term-memory), [8.4](#s-security-deserialization-store-isolation-approvals-and-mcp-subprocesses) |
| B2 | Mac 及 Mac 发起 Anthropic API | 运行框架配置、eval 工具或评分器会改变深度智能体的得分吗？ | Qwen3 4B 与 8B 上配置跑 99 与 30 项任务，四个模型上 eval 工具跑 39 项，评分器跑 25 项（每任务 1 次） | 配置 B 让 Qwen3 4B 的文件任务从 2/20 升至 14/20，总分仍为 55/99；eval 工具未给任何模型带来提升；评分器对 12 次失败运行给出了 satisfied | [7.4](#s-deep-agents-0-7), [4.6](#s-the-built-in-middleware) |
| MA | Mac 及 Mac 发起 Anthropic API | 五种多智能体模式中哪种通过了测试集，成本如何？ | Haiku 与 Qwen3 14B 各跑 30 项任务（每任务 1 次），以及 Haiku 上 Claude Agent SDK 对比深度智能体 | Haiku 在四种模式下 30/30 全过，子智能体成本是单智能体的 2.9 倍；Qwen3 14B 通过 15 至 22/30 | [6.7](#s-subgraphs-and-multi-agent-patterns), [1.2](#s-do-you-need-langchain) |
| `sql-agent` | Mac | SQL 智能体是否只在批准后才执行写入并正确作答？ | 15 个护栏用例与 5 个问题（Qwen3 4B 与 8B 各 1 次） | 两个模型均 5/5 正确作答，每次被拒绝的删除均未改动任何数据行 | [4.9](#s-a-sql-agent-over-a-local-sqlite-database) |
| `retrieval-agent` | Mac | 检索智能体是否能正确引用来源？ | 每个模型 5 个问题（各 1 次） | [第 7.2 节](#s-a-retrieval-agent-over-a-local-corpus) 给出了逐项回答 | [7.2](#s-a-retrieval-agent-over-a-local-corpus) |
| `assistant` | Mac | 助手在批准邮件后崩溃能否存活？ | 每种持久性模式 2 次七步运行 | 审核人员批准两次，幂等键让发件箱保持只有一封邮件 | [5.7](#s-an-assistant-with-memory-and-approvals-that-survives-a-restart) |
| `deep-agent` | Mac | 带子智能体的深度智能体发送多少数据？ | Qwen3 8B 上 1 次运行 | 7 次模型调用共发送 24,300 个提示 token | [7.5](#s-a-deep-agent-with-a-subagent-and-files) |
| `failure-drill` | x86 服务器虚拟机 | 每种有据可查的故障表现如何？ | Qwen3 4B 上七个用例跑 3 轮 | 每轮耗时 101 至 103 秒 | [8.7](#s-a-failure-drill) |
| `chat-ui-mac` | Mac | Agent Chat UI 向 Agent Server 发什么请求，直接打字对挂起审批有何影响？ | 无头浏览器单次会话跑 15 次 Qwen3 4B：approve、edit、reject 各 1 次，两模式下挂起审批打字各 1 次，3 次普通提问测首 token | 直接打字在 2 次试验中有 2 次把审批当作成功关闭，模型声称已发邮件；per-call 审批不显示决策控件 | [8.2](#s-agent-chat-ui-in-front-of-langgraph-dev) |
| `internals` | x86 服务器虚拟机 | 运行时在每个超步、保存、恢复和流式期间实际做什么？ | Qwen3 4B 追踪、两轮每格 50 次崩溃试验、每格 30 次耗时、100 次增长往返与 Qwen3 8B 每循环 5 次 | 刚返回的任务在 `sync` 下 97/100 次、`async` 下 95/100 次重跑，框架耗时不到运行的 0.5% | [2.1](#s-the-superstep-loop-plan-execute-update) 至 [2.6](#s-checkpoint-growth-and-the-cost-of-a-superstep) |
| `bench` | Mac 与 Anthropic API | 运行框架会改变智能体的正确率吗？ | Qwen3 4B、8B 与 Claude Haiku 5.5 跑 99 项任务，另外四个模型跑 30 项（每任务 1 次） | 裸循环、`create_agent` 与 `StateGraph` 在 60 个本地任务上给出完全相同的运行；Claude 作为裸循环与深度智能体均全数通过 | [1.2](#s-do-you-need-langchain), [4.3](#s-structured-output-which-strategy-on-which-provider), [4.4](#s-many-tools-and-the-tool-selector), [7.4](#s-deep-agents-0-7) |
| `prodapp-mac` | Mac 及 Mac 发起 Anthropic API | 基于 `create_agent` 与 Postgres 的 FastAPI 服务在真实模型、崩溃、故障与高负载下表现如何？ | Qwen3 4B 与 14B 各跑 3 轮 27 项测试，Claude Haiku 5.5 跑 1 轮 20 项评估；每种恢复形式 10 次崩溃试验，断连与排空各 5 次，压测每格 1 次；修复后重跑两款 Qwen 各 3 轮 6 项退款评估、各 3 轮崩溃测试、4B 3 次崩溃试验及 50 用户压测 1 次 | 20 次强杀中有 20 次审批再次挂起，幂等键保住单笔退款，1/2/4 工作进程吞吐相同；修复后 0 美分退款行在 6/6 次运行中消失，心跳让 200 个请求中有 0 个超时 | [9.1](#s-the-run-endpoint-and-its-stream) 至 [9.7](#s-workers-the-advisory-lock-and-cost) |
| `last-two-mac` | Mac | 无工具时 `ToolStrategy` 表现如何，`create_agent` 到底多发了哪些字节？ | Qwen3 4B 跑 40 次、0.6B 跑 10 次，每个程序抓包 5 次请求 | Qwen3 4B 上 40/40 次返回 Ollama 400 错误，每次请求多出 7 至 17 字节并逐字节列账 | [4.2](#s-structured-output-autostrategy-providerstrategy-toolstrategy), [8.3](#s-cost-the-framework-against-a-plain-sdk-loop) |

实验名称严格按照研究计划命名，中间没有跳号。T01 至 T17 是最初规划的测试，TRC 是追踪测试，T18 至 T20 是第 7.3 和 7.7 节的补充测试，T21 是第 7.6、7.7 和 8.1 节的账号测试，T22 与 T23 是第 5.4 和 8.4 节的 Deep Agents 文件规则与存储命名空间测试，`chat-ui-mac` 是第 8.2 节的 Agent Chat UI 测试。

五个演示目录对应第 4.9、5.7、7.2、7.5 与 8.7 节的实战示例。`internals`、`bench`、T02 x86 与 `last-two-mac` 属于第二轮实验，用真实模型填充了每一项结果。`prodapp-mac` 则是第 9 部分的生产服务。

## 实验目录里有什么 {#s-ref-how-this-manual-was-made-what-is-in-the-lab-folder}

[实验目录](manuals/langchain-101/capture/lab) 为上表的每一行各自保存了一个子目录，外加一个 `summary` 目录。其中 13 项还保留着早期的 Mac 子目录：T01、T02、T04、T05、T06、T07、T08、T11、T17、T18、T19、TRC 与故障演练。实验目录的 README 标明了哪些行已被 x86 运行替代。T10、T15 与 T16 则在旧的替身目录旁保留了以 `-real` 结尾的第二轮真实模型目录。

- **原始录制。** 每个实验目录都原封不动保留了运行的原始 JSON lines、日志与文本文件。过长的日志保存为精确截取的片段。
- **脚本。** 许多目录保存了生成结果的实验脚本，并在实验目录的 README 中列出。演示目录则将 `run.sh` 的输出保存在 `capture/demos/` 中。
- **汇总文件。** `capture/run.py` 为每个数据集计算一份汇总并写入 `summary/`。每张图表读取那 48 份汇总文件之一或基准测试汇总，正文中的每个实测数字都取自其中之一。生产服务另在自己的文件夹保存了 10 份汇总，可通过 `capture/labsum.py` 从原始运行重建。
- **变更清单。** 实验目录的 README 列出了我们裁剪、剔除或修改的每一个文件及其原因。

所有文件中均不含真实密钥、令牌或个人姓名。仅出现的主机名只有 `127.0.0.1` 以及被录制请求和错误文本点名的公共域名（如 `api.smith.langchain.com`）。测试输入中的地址与人名均为虚构。

## 捕获套件 {#s-ref-how-this-manual-was-made-the-capture-kit}

[捕获套件](manuals/langchain-101/capture) 在单个 Python 进程中无密钥驱动整套技术栈。它向 `capture/out/` 写入 56 个文件，手册中的每段代码清单均截取自其中之一。

- **19 个无模型文件。** 它们不调用任何模型，涵盖版本信息、消息、工具模式、图结构以及手册绘制每张图所依据的 Mermaid 文本，同时涵盖持久性、中断、归约器、函数式 API、子图、错误处理器与递归上限。它们每次运行产出的字节完全一致。
- **36 个录制文件与 1 个附属文件。** 其中 34 个在 x86 服务器虚拟机的 CPU 上使用 `ChatOllama` 调用 `qwen3:4b-instruct-2507-q4_K_M`（temperature 0、seed 42、`num_ctx` 16384、`num_predict` 512）完成录制，日期为 2026-11-14。存储、检索与检索智能体文件则使用 `OllamaEmbeddings` 调用 `nomic-embed-text`，其中两个不调用聊天模型。每个文件标题下方第一行都注明了模型、参数、机器与日期。

没有任何场景使用假聊天模型。故障通过会抛出异常的工具、无人监听的端口或主动断连的中继产生；决策中间件则通过套件内的一个小适配器向 Qwen3 4B 发起询问。没有任何场景使用假嵌入，存储与检索场景统一调用虚拟机上 Ollama 服务的 `nomic-embed-text` 生成向量。

```bash
cd manuals/langchain-101
python3 capture/run.py --model-free
python3 capture/run.py --check
python3 capture/run.py --check --live
```

第一条命令离线生成无模型文件与实验汇总。不带参数的 `python3 capture/run.py` 会写入全部文件，此时需要本机运行 Ollama。

检查模式会重新运行无模型场景并逐字节比对每个文件；对于录制文件，它会核对模型信息行以及手册依赖的关键字符串（消息类型、工具名称与报错文本），然后重新计算汇总并比对，并对录制场景与实验运行各打印一行 `skipped`。加上 `--live` 后，它会将模型场景重新录制到临时目录并校验相同结构。

## 在你自己的机器上重录 {#s-ref-how-this-manual-was-made-record-it-again-on-your-machine}

1. 使用 Python 3.13 按照 `capture/requirements.txt` 创建套件的虚拟环境。
2. 安装 Ollama、拉取所需 Qwen3 模型，并为涉及数据库的实验启动 PostgreSQL。
3. 进入包含脚本的实验目录运行对应脚本，每个脚本会把输出写回自己的目录。
4. 在手册根目录下运行 `python3 capture/run.py` 重新生成所有汇总。

你测得的耗时与模型措辞会与我们有所不同，但消息类型、报错文本、检查点以及事件顺序在固定版本下必须一致。只要其中任何一项在固定版本下表现不同，就说明本手册的对应结论依赖于我们的测试机环境。

Sources: manual.json（固定版本与来源）; capture/README.md, capture/run.py, capture/requirements.txt, capture/lab/README.md, capture/lab/x86-guest-machine.txt; capture/lab/summary/crash-resume-x86.json, capture/lab/T02-crash-resume-x86/10-summary.txt, capture/lab/internals/03-checkpoint/crash.txt, capture/lab/internals/08-costs/breakdown.json, capture/lab/bench/summary-mac.json, capture/lab/bench/runs/cost-ledger.jsonl, capture/lab/last-two-mac/09-summary.txt, capture/lab/prodapp-mac/summary/, capture/lab/prodapp-mac/runs/cost-ledger.jsonl; capture/lab/summary/overhead-mac.json, capture/lab/summary/overhead-mac-real.json, capture/lab/summary/crash-resume-mac.json, capture/lab/summary/checkpoint-cost-x86.json, capture/lab/summary/streaming-mac.json, capture/lab/summary/streaming-mac-real.json, capture/lab/summary/retries-mac.json, capture/lab/summary/structured-output-mac.json, capture/lab/summary/structured-output-mac-real.json, capture/lab/summary/approvals-mac.json, capture/lab/summary/parallel-tools-mac.json, capture/lab/summary/tokens-mac.json, capture/lab/summary/long-threads-x86.json, capture/lab/summary/long-threads-x86-real.json, capture/lab/summary/concurrency-x86-real.json, capture/lab/summary/agent-server-x86-real.json, capture/lab/T02-crash-resume-x86/lr_common.py, capture/lab/summary/middleware-mac.json, capture/lab/summary/mcp-mac.json, capture/lab/summary/serde-mac.json, capture/lab/summary/stores-mac.json, capture/lab/summary/agent-server-x86.json, capture/lab/summary/concurrency-x86.json, capture/lab/summary/recursion-mac.json, capture/lab/summary/tracing-mac-real.json, capture/lab/summary/langsmith-account-mac.json, capture/lab/summary/evaluate-mac.json, capture/lab/summary/pytest-plugin-mac.json, capture/lab/summary/mcp-edges-mac.json, capture/lab/summary/demos-mac.json, capture/lab/summary/retries-x86.json, capture/lab/summary/approvals-x86.json, capture/lab/summary/parallel-tools-x86.json, capture/lab/summary/middleware-x86.json, capture/lab/summary/recursion-x86.json, capture/lab/summary/replay-fork-x86.json, capture/lab/summary/evaluate-x86.json, capture/lab/summary/pytest-plugin-x86.json, capture/lab/summary/failure-drill-x86.json; 各行所链接章节中的实测段落。（本节来源）
