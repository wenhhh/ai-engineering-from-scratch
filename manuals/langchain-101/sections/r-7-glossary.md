# 术语表

> 下方每个术语在本手册中均只有单一明确含义；若某术语在两节中对应两种语义，则分别列出并注明各自语境。

这些释义均来自固定版本源码、文档提交 `04d4d4a` 以及各正文章节中的定义。代码字体中的术语是你在代码或输出中直接键入或读取的字面名称。

| 术语 | 本手册中的含义 | 详见章节 |
|---|---|---|
| 咨询锁（Advisory lock） | Postgres 对你选定的某个数字加的锁，由数据库会话持有并在会话结束时释放。 | [9.7](#s-workers-the-advisory-lock-and-cost) |
| `add_messages` | 消息列表的归约器：追加带新 ID 的消息、替换同 ID 的消息，并删除 `RemoveMessage` 指定的消息。 | [6.1](#s-stategraph-state-and-reducers) |
| Agent Server | 在 assistant、thread 与 run 构成 HTTP API 背后运行已编译图的 LangSmith 服务器，对应包为 `langgraph-api`。 | [8.1](#s-agent-server-langgraph-dev-up-and-deploy) |
| `AgentState` | 每个智能体的状态类型，包含 `messages`、`jump_to` 与 `structured_response` 三个键。 | [4.1](#s-create-agent-and-the-graph-it-builds) |
| `AutoModeMiddleware` | 向决策模型询问列表内工具的调用是否存在风险、并在概率达到 0.5 或以上时拦截该调用的中间件。 | [4.8](#s-guardrails-pii-and-the-decision-middleware-beta) |
| 批量模式（Batched mode） | 默认的 `interrupt_mode`。单个中断会收拢同一条模型消息中所有被暂停的调用，一次恢复按顺序回答全部调用。 | [6.5](#s-human-in-the-loop-batched-and-per-call) |
| 内置中间件（Built-in middleware） | `langchain` 从 `langchain.agents.middleware` 导出的中间件类，在固定版本下共有 19 个。 | [4.6](#s-the-built-in-middleware) |
| 捕获套件（Capture kit） | 位于 `capture/` 的程序，在单个 Python 进程中离线驱动技术栈，并将观测结果写入 `capture/out/`。 | [如何阅读本手册](#s-front) |
| 通道版本（Channel version） | 主循环在检查点中为每个通道保存的版本号。在某超步中发生变更的通道会获得新版本号。 | [2.1](#s-the-superstep-loop-plan-execute-update) |
| 检查器（Checker） | 基准测试中根据工具产生的实际变更（如已执行的查询、数据库、文件与笔记存储）判定是否通过的函数。 | [基准测试方法](#s-ref-the-bench-method) |
| 检查点（Checkpoint） | 单条线程在某一步之后保存的状态，包含步数编号、下一批节点以及前一个检查点的 ID。 | [1.3](#s-one-create-agent-run) |
| 检查点元组（Checkpoint tuple） | 检查点器针对单个检查点返回的对象：包含 `config`、`metadata`、检查点本体、父级配置与待处理写入。 | [5.2](#s-checkpointers-and-threads) |
| 检查点器（Checkpointer） | 在每一步之后保存图状态、并在下一次运行开始时加载最新检查点的对象。 | [5.2](#s-checkpointers-and-threads) |
| 消息块（Chunk, of a message） | 模型流式输出的消息片段，例如 `AIMessageChunk`，多个片段可通过 `+` 合并为一条完整消息。 | [3.3](#s-messages-and-content-blocks) |
| 流数据块（Chunk, of a stream） | `stream` 产出的单个条目，其数据结构取决于流式模式、模式数量与流版本号。 | [5.1](#s-streaming-v1-v2-stream-events-v3-and-the-tools-mode) |
| `Command` | 节点返回的值，可在同一步内同时更新状态并指定下一节点，包含 `update`、`goto`、`graph` 与 `resume` 字段。 | [6.2](#s-edges-send-and-command) |
| 条件边（Conditional edge） | 带路由函数的边，在源节点结束后读取状态并返回下一个节点、节点列表或 `END`。 | [6.2](#s-edges-send-and-command) |
| 内容块（Content block） | 消息中带类型的片段，是一个包含 `type`（如 `text`、`reasoning`、`image`、`file` 或 `tool_call`）的字典。 | [3.3](#s-messages-and-content-blocks) |
| 上下文工程（Context engineering） | 决定模型在每次调用时收到哪些内容的设计过程，包括消息列表、工具集与指令。 | [5.5](#s-context-engineering-and-summarization) |
| 上下文窗口（Context window） | 模型在单次调用中（输入与输出合计）能接受的最大 token 数。 | [5.5](#s-context-engineering-and-summarization) |
| `create_agent` | `langchain.agents` 中的函数，将模型、工具、提示词与中间件组装并编译为一个 `CompiledStateGraph`。 | [4.1](#s-create-agent-and-the-graph-it-builds) |
| 决策（Decision） | 针对单个被暂停工具调用的回复，其 `type` 为 `approve`、`edit`、`reject` 或 `respond`。 | [6.5](#s-human-in-the-loop-batched-and-per-call) |
| 决策模型（Decision model） | `langchain-core` 1.8.0 新增的 `langchain_core.decisions` 中的 `BaseDecisionModel`，用于回答强类型问题。 | [4.8](#s-guardrails-pii-and-the-decision-middleware-beta) |
| 深度智能体（Deep agent） | 由 `deepagents` 中的 `create_deep_agent` 构建的智能体，即在用户中间件外层包裹固定中间件栈的 `create_agent` 图。 | [7.4](#s-deep-agents-0-7) |
| Deep Agents | 位于 `deepagents` 包中的运行框架项目，为智能体补充文件工具、子智能体与摘要能力。 | [1.1](#s-langchain-langgraph-langsmith-and-deep-agents) |
| `default_retry_on` | 两种重试中间件的默认 `retry_on` 策略，会重试除了 `is_retryable` 为 false 的 `ModelError` 之外的所有 `Exception`。 | [4.7](#s-retries-backup-models-rate-limits-and-caching) |
| 投递延迟（Delivery delay） | 在同一时钟下，从模型服务器发出一个 token 到你的循环收到它之间的时间差。 | [5.1](#s-streaming-v1-v2-stream-events-v3-and-the-tools-mode) |
| `DeltaChannel` | `langgraph.channels.delta` 中的 beta 通道类型，每步只保存新增写入，默认每 100 次更新（`snapshot_frequency`）或满 5,000 步保存一次完整快照。 | [5.5](#s-context-engineering-and-summarization) |
| 干扰工具（Distractor tool） | 任务不需要但名称和描述颇具迷惑性的工具，基准测试集中共包含 95 个干扰工具。 | [4.4](#s-many-tools-and-the-tool-selector) |
| 分发包（Distribution） | `pip` 命名的包名（例如 `langchain-core`），其 Python 导入名会将 `-` 替换为 `_`。 | [3.1](#s-install-and-the-package-map) |
| 重复发送消息（Double texting） | 当线程上的第一次运行仍在执行时，向同一线程发起第二次运行。 | [8.1](#s-agent-server-langgraph-dev-up-and-deploy) |
| 持久性模式（Durability mode） | `invoke` 与 `stream` 的 `durability` 参数：`sync`、`async` 或 `exit`，决定运行时何时写入检查点。 | [5.3](#s-durability-modes-and-a-crash-between-two-steps) |
| 嵌入模型（Embedding model） | 提供 `embed_query` 与 `embed_documents` 方法、将文本转换为数值向量的对象。 | [7.1](#s-embeddings-splitters-vector-stores-and-retrievers) |
| 入口点（Entrypoint） | 被 `@entrypoint` 装饰的函数，LangGraph 会将其作为单节点图运行。 | [6.3](#s-the-functional-api-entrypoint-and-task) |
| `entrypoint.final` | 入口点的返回值包装，用于把返回给调用方的值与保存到线程中的值拆分开。 | [6.3](#s-the-functional-api-entrypoint-and-task) |
| 错误处理器（Error handler） | 节点最后一次尝试失败后执行的函数，接收状态和 `NodeError`，返回状态更新或 `Command`。 | [6.8](#s-error-handlers-node-timeouts-and-the-recursion-limit) |
| 评估用例（Eval） | 针对运行中服务执行一段脚本化对话，随后对工具调用、数据库行与线程状态进行断言检查。 | [9.6](#s-evals-that-check-state) |
| 评估器（Evaluator） | 为实验中的单行记录打分并返回包含 `key` 和 `score` 字典的函数。 | [7.7](#s-evaluation-with-langsmith) |
| 示例（Example） | 一条输入及其参考输出，表示为 `langsmith.schemas.Example`。 | [7.7](#s-evaluation-with-langsmith) |
| 实验（Experiment） | 在一组示例上执行的一次 `evaluate` 调用。 | [7.7](#s-evaluation-with-langsmith) |
| 提取调用（Extraction call） | 智能体运行结束后单独发起的一次 `with_structured_output` 调用，读取问题与最终答复并返回目标模式对象。 | [4.3](#s-structured-output-which-strategy-on-which-provider) |
| 失败类别（Failure category） | 基准测试任务失败时按顺序命中的首个原因，例如 `wrong_tool`、`wrong_args` 或 `wrong_final_state`。 | [基准测试方法](#s-ref-the-bench-method) |
| 故障演练（Failure drill） | 在一台可随时重置的机器上刻意复现已知故障并打印可观测症状的脚本。 | [8.7](#s-a-failure-drill) |
| `FilesystemBackend` | 将深度智能体的文件工具映射到磁盘目录（而非智能体状态）的后端。 | [7.4](#s-deep-agents-0-7) |
| 分叉（Fork） | 以某个历史检查点为父节点生成的新检查点，从它发起的运行会在旧分支旁开启新分支。 | [6.6](#s-time-travel-replay-update-state-and-forks) |
| 框架耗时（Framework time） | 任务总挂钟时间减去模型调用和工具函数内部耗时后的时间。 | [1.2](#s-do-you-need-langchain), [2.6](#s-checkpoint-growth-and-the-cost-of-a-superstep) |
| `GraphRunStream` | `stream_events(..., version="v3")` 返回的对象，提供原始事件及 `messages` 等强类型视图。 | [5.1](#s-streaming-v1-v2-stream-events-v3-and-the-tools-mode) |
| 护栏（Guardrail） | 智能体内部用于修改、拦截或中止请求、回复或工具调用的检查机制。 | [4.8](#s-guardrails-pii-and-the-decision-middleware-beta) |
| `handle_errors` | `ToolStrategy` 中控制解析错误后是否重试的参数，默认值 `True` 表示对所有解析错误进行重试。 | [4.2](#s-structured-output-autostrategy-providerstrategy-toolstrategy) |
| `HumanInTheLoopMiddleware` | 当模型请求调用位于 `interrupt_on` 映射中的工具时暂停智能体并等待人工决策的中间件。 | [6.5](#s-human-in-the-loop-batched-and-per-call) |
| 幂等键（Idempotency key） | 唯一标识某次副作用的值，使副作用在执行前可检查自己是否已执行过并跳过重复操作。 | [5.3](#s-durability-modes-and-a-crash-between-two-steps) |
| 幂等工具（Idempotent tool） | 以相同参数调用两次时，返回结果与产生的副作用完全相同的工具。 | [9.5](#s-timeouts-retries-backup-model-and-shutdown) |
| 中断（Interrupt） | 在节点内部调用 `interrupt(value)`，它会中止当前运行、保存检查点并将 `value` 返回给调用方。 | [6.4](#s-interrupt-and-resume) |
| 条目（Item） | 存储中的单条记录，包含命名空间、键以及创建与更新时间。 | [5.4](#s-stores-and-long-term-memory) |
| 每工作进程并发任务数（Jobs per worker） | Agent Server 的单个队列工作进程同时执行的运行数量。 | [8.1](#s-agent-server-langgraph-dev-up-and-deploy) |
| `jump_to` | 节点钩子返回的键，用于将运行跳转至 `model`、`tools` 或 `end`。 | [4.5](#s-middleware-hooks-and-their-order) |
| 实验录制（Lab recording） | 在我们的测试机上针对真实模型或真实数据库执行并保留在 `capture/lab/` 下的原始输出文件。 | [本手册的制作方法](#s-ref-how-this-manual-was-made) |
| LangChain | 智能体框架，对应 `langchain` 与 `langchain-core` 两个包。 | [1.1](#s-langchain-langgraph-langsmith-and-deep-agents) |
| LangGraph | 将智能体作为节点图运行的运行时引擎，对应 `langgraph` 包。 | [1.1](#s-langchain-langgraph-langsmith-and-deep-agents) |
| LangSmith | 提供追踪、评估、提示词管理与部署的托管平台及其客户端包 `langsmith`。 | [1.1](#s-langchain-langgraph-langsmith-and-deep-agents) |
| `max_concurrency` | 运行配置中的键，用于限制单步中同时运行的任务数上限。 | [4.1](#s-create-agent-and-the-graph-it-builds) |
| MCP 适配器（MCP adapter） | `langchain.mcp` 中的 `MCPAdapter` 类，通过 FastMCP 连接 MCP 服务器并将其工具转为 LangChain 工具。 | [7.3](#s-mcp-with-langchain-mcp) |
| MCP 工具错误（MCP tool error） | `isError` 设为 true 的工具结果，当工具抛出异常时 FastMCP 服务器会返回此类结果。 | [7.3](#s-mcp-with-langchain-mcp) |
| 消息（Message） | 对话中的一条记录，具有消息类型、`content` 与可选 `id`。 | [3.3](#s-messages-and-content-blocks) |
| 中间件（Middleware） | `AgentMiddleware` 子类的实例，由 `create_agent` 在智能体循环的固定切入点执行。 | [4.5](#s-middleware-hooks-and-their-order) |
| 模型画像（Model profile） | 挂载在 `model.profile` 上的字典，记录单个模型的上限与特性支持情况。 | [3.2](#s-init-chat-model-and-model-profiles) |
| 模型字符串（Model string） | `init_chat_model` 与 `create_agent` 接受的文本形式模型标识，例如 `openai:gpt-4.1`。 | [3.2](#s-init-chat-model-and-model-profiles) |
| `ModelFallbackMiddleware` | 当模型调用抛出异常时顺次调用列表中下一个模型的中间件。 | [4.7](#s-retries-backup-models-rate-limits-and-caching) |
| 存储命名空间（Namespace, of a store） | 字符串元组（如 `("users", "ada", "memories")`），用于对存储中的条目分组，每个字符串称作标签。 | [5.4](#s-stores-and-long-term-memory) |
| 子图命名空间（Namespace, of a subgraph） | 子图运行在父图内部的路径，如 `inner:<task id>`，流数据块、检查点与状态都会携带它。 | [6.7](#s-subgraphs-and-multi-agent-patterns) |
| 节点钩子（Node hook） | 被 `create_agent` 编译为图节点的中间件钩子，接收状态与运行时作为参数。 | [4.5](#s-middleware-hooks-and-their-order) |
| 节点超时（Node timeout） | `add_node` 中的 `timeout` 参数（单位秒），限制异步节点每次尝试的最大执行时间。 | [6.8](#s-error-handlers-node-timeouts-and-the-recursion-limit) |
| 待处理写入（Pending write） | 任务在某个步骤期间写出、但保存在该步起始检查点名下的值。它可能在本步检查点之后才到达持久化器；恢复时会直接应用它，不再重跑该任务。 | [5.2](#s-checkpointers-and-threads), [2.3](#s-the-checkpoint-write-path-and-durability) |
| 单次调用模式（Per-call mode） | `interrupt_mode="per_call"`。每个被暂停的调用都会产生各自独立的中断，恢复时可按中断 ID 单独回答。 | [6.5](#s-human-in-the-loop-batched-and-per-call) |
| `PIIMiddleware` | 在消息中检测特定类型个人隐私数据并对每处匹配应用指定策略的中间件。 | [4.8](#s-guardrails-pii-and-the-decision-middleware-beta) |
| 普通边（Plain edge） | 只要源节点完成就无条件沿着跳转的边。 | [6.2](#s-edges-send-and-command) |
| 投影（Projection） | 对 v3 消息的强类型视图（例如 `message.text`），能够产出各自独立的增量。 | [5.1](#s-streaming-v1-v2-stream-events-v3-and-the-tools-mode) |
| 最低 Python 版本（Python floor） | 包在 `requires-python` 中声明的最低受支持 Python 版本。 | [3.1](#s-install-and-the-package-map) |
| 递归上限（Recursion limit） | 触发 `GraphRecursionError` 前允许执行的最大步数。无论单步内运行多少个节点，每一步只计 1 次。 | [6.8](#s-error-handlers-node-timeouts-and-the-recursion-limit) |
| 归约器（Reducer） | 接收旧值与更新值并返回某个状态键新值的函数。 | [6.1](#s-stategraph-state-and-reducers) |
| `RemainingSteps` | 状态中的托管值，保存距离递归上限还剩余的步数。 | [6.8](#s-error-handlers-node-timeouts-and-the-recursion-limit) |
| 重放（Replay） | 在 `config` 中指定历史检查点调用 `invoke(None, config)`，位于该检查点 `next` 中的节点会重新运行。 | [6.6](#s-time-travel-replay-update-state-and-forks) |
| 恢复（Resume） | 在暂停的线程上带着 `Command(resume=value)` 调用 `invoke` 或 `stream`，此时 `interrupt` 调用会返回 `value`。 | [6.4](#s-interrupt-and-resume) |
| 恢复列表（Resume list） | 单个任务迄今收到的全部回答列表，作为写入保存在 `__resume__` 通道上。 | [2.4](#s-interrupt-and-resume-in-the-code) |
| 检索器（Retriever） | 提供 `invoke(query)` 并返回 `Document` 对象列表的对象，基类为 `BaseRetriever`。 | [7.1](#s-embeddings-splitters-vector-stores-and-retrievers) |
| 恢复映射（Resume map） | 值为以中断 ID 为键的字典的 `Command(resume=...)`，在固定版本下仅进入运行配置。 | [9.3](#s-approvals-and-the-idempotency-key) |
| 重试层（Retry layer） | 在失败后重新调用模型或工具的一层代码，例如提供商包客户端或 `ModelRetryMiddleware`。 | [3.2](#s-init-chat-model-and-model-profiles), [4.7](#s-retries-backup-models-rate-limits-and-caching) |
| `RetryPolicy` | 失败节点重试配置，包含 `max_attempts`、重试间隔等待与 `retry_on`。 | [6.8](#s-error-handlers-node-timeouts-and-the-recursion-limit) |
| 往返序列化（Round trip） | 将值写入检查点再读回来的过程；若返回时类型不变且值相等，则称其无损往返。 | [5.6](#s-serialization-of-state-and-what-does-not-round-trip) |
| 运行（Run） | 对 `invoke` 或 `stream` 的单次调用。 | [如何阅读本手册](#s-front) |
| 运行任务（Run task） | 为单次运行迭代 `agent.astream` 并将每个事件写入响应读取队列的 `asyncio` 任务。 | [9.1](#s-the-run-endpoint-and-its-stream) |
| 运行树（Run tree） | 单次被追踪运行在内存中的树状对象，即 `langsmith` 中的 `RunTree`。 | [7.6](#s-langsmith-tracing) |
| `Send` | 指定目标节点名称及单次运行输入的对象；路由函数返回一组此类值时会为每项启动一个任务。 | [6.2](#s-edges-send-and-command) |
| 序列化器（Serializer） | 为检查点器把状态值编码为字节流并反序列化回来的对象，默认为 `JsonPlusSerializer`。 | [5.6](#s-serialization-of-state-and-what-does-not-round-trip) |
| 副作用（Side effect） | 节点或工具在图状态之外产生的影响（如扣款或发邮件），检查点无法撤销它。 | [5.3](#s-durability-modes-and-a-crash-between-two-steps) |
| 状态（State） | 单次图运行的共享数据，声明为节点可以读取和写入键的模式。 | [6.1](#s-stategraph-state-and-reducers) |
| 状态历史（State history） | `get_state_history(config)` 返回的单条线程由新到旧的检查点快照列表。 | [6.6](#s-time-travel-replay-update-state-and-forks) |
| 步（Step） | LangGraph 循环的一个超步，其中每个就绪节点运行一次。 | [如何阅读本手册](#s-front) |
| Span | OpenTelemetry 中带名称、属性、状态与父级 ID 的一次计时操作。 | [9.4](#s-opentelemetry-spans-with-langsmith-off) |
| 超步（Superstep） | LangGraph 循环的一轮迭代：先规划就绪任务，执行它们，然后一次性应用所有写入。 | [2.1](#s-the-superstep-loop-plan-execute-update) |
| 存储（Store） | 按命名空间与键保存 JSON 条目、可供图的全部线程共享的持久化对象。 | [5.4](#s-stores-and-long-term-memory) |
| 分层子集（Stratified subset） | 在每个任务族中选取编号 01、04、07、10、13 和 16 构成的 30 项基准任务子集，供未跑全套的模型使用。 | [基准测试方法](#s-ref-the-bench-method) |
| 流式模式（Stream mode） | 作为 `stream_mode` 传入的名称，决定 `stream` 在每步产出的内容格式。 | [5.1](#s-streaming-v1-v2-stream-events-v3-and-the-tools-mode) |
| `StreamPart` | `stream(..., version="v2")` 产出的字典，包含 `type`、`ns` 与 `data` 键。 | [5.1](#s-streaming-v1-v2-stream-events-v3-and-the-tools-mode) |
| 严格通过（Strict pass） | 要求答案也必须通过 `submit_answer` 工具提交才算通过的基准测试判定。 | [1.2](#s-do-you-need-langchain) |
| 结构化输出策略（Structured output strategy） | `create_agent` 从模型提取符合用户模式对象并写入 `structured_response` 的方式。 | [4.2](#s-structured-output-autostrategy-providerstrategy-toolstrategy) |
| 子智能体（Subagent） | 被另一个智能体当作工具调用的智能体，调用方只能看到它的最后一条消息。 | [6.7](#s-subgraphs-and-multi-agent-patterns) |
| 子图（Subgraph） | 被当作另一个图的节点使用的已编译图，两者模式间的共享键会在内外传递。 | [6.7](#s-subgraphs-and-multi-agent-patterns) |
| 汇总评估器（Summary evaluator） | 一次性对整组实验的全部行打分（例如计算准确率）的函数。 | [7.7](#s-evaluation-with-langsmith) |
| 摘要消息（Summary message） | `SummarizationMiddleware` 用来替代旧消息而写入的人类消息。 | [5.5](#s-context-engineering-and-summarization) |
| 系统提示词（System prompt） | 放在智能体每次模型请求最前面的指令文本。 | [3.5](#s-the-system-prompt) |
| 评估目标（Target, of an evaluation） | `evaluate` 带着每条示例输入去调用的待测函数。 | [7.7](#s-evaluation-with-langsmith) |
| MCP 适配器目标（Target, of an MCP adapter） | `MCPAdapter` 的第一个参数：可为 `http`/`https` URL、`Path`、transport、server 或配置对象。 | [7.3](#s-mcp-with-langchain-mcp) |
| 任务（Task） | 被 `@task` 装饰的函数，调用它会返回 future，且 LangGraph 会在其完成后保存结果。 | [6.3](#s-the-functional-api-entrypoint-and-task) |
| 任务测试集（Task suite） | 基准测试套件中的 99 项任务，共分五个任务族，每项均通过工具对状态的实际变更来校验。 | [1.2](#s-do-you-need-langchain) |
| 文本切分器（Text splitter） | 将文档切分为不超过 `chunk_size` 字符、相邻块重叠 `chunk_overlap` 字符的对象。 | [7.1](#s-embeddings-splitters-vector-stores-and-retrievers) |
| 线程（Thread） | 保存在同一个 `thread_id` 下的一系列检查点，代表一段连续对话。 | [5.2](#s-checkpointers-and-threads) |
| 工具（Tool） | 被 `@tool` 包装的函数，具有名称、描述和参数的 JSON 模式。 | [3.4](#s-tools-toolruntime-and-tool-errors) |
| 工具调用（Tool call） | `AIMessage.tool_calls` 中的一项，包含 `name`、解析后的 `args` 与 `id`。 | [3.3](#s-messages-and-content-blocks) |
| 工具调用 ID（Tool call id） | 模型赋予每次工具调用的唯一编号，对应的 `ToolMessage` 会通过 `tool_call_id` 将其回传。 | [3.4](#s-tools-toolruntime-and-tool-errors) |
| 工具错误（Tool error） | 智能体执行工具调用时发生的失败，其异常类型决定了运行是直接抛出还是继续。 | [3.4](#s-tools-toolruntime-and-tool-errors) |
| 工具事件（Tool event） | `tools` 流式模式产出的块：`tool-started`、`tool-output-delta`、`tool-finished` 或 `tool-error`。 | [5.1](#s-streaming-v1-v2-stream-events-v3-and-the-tools-mode) |
| `ToolRuntime` | 一种工具参数类型，向工具暴露状态、上下文、存储、流写入器以及当前工具调用的 ID。 | [3.4](#s-tools-toolruntime-and-tool-errors) |
| 追踪（Trace） | 针对单次顶层调用的运行树，每个节点包含名称、运行类型、输入、输出、错误及子运行。 | [7.6](#s-langsmith-tracing) |
| `trim_messages` | `langchain_core.messages` 中的函数，按 token 预算保留消息列表的开头或末尾消息。 | [5.5](#s-context-engineering-and-summarization) |
| 轮次（Turn） | 一条人类消息及其直到最终回复为止的全部过程。 | [如何阅读本手册](#s-front) |
| 向量存储检索器（Vector store retriever） | `as_retriever()` 返回的检索器，使用你传入的 `search_kwargs` 在向量存储上执行一次检索。 | [7.1](#s-embeddings-splitters-vector-stores-and-retrievers) |
| 虚拟文件系统（Virtual filesystem） | 深度智能体状态中的 `files` 通道；使用默认后端时，文件工具完全不会触及磁盘。 | [7.4](#s-deep-agents-0-7) |
| 包装钩子（Wrap hook） | 接收请求与 `handler`、并通过调用该处理器来执行模型或工具的中间件钩子。 | [4.5](#s-middleware-hooks-and-their-order) |

Sources: front.md 与 sections/ 下各文件的定义; langchain==1.5.0 中的 libs/langchain_v1/langchain/agents/factory.py 与 libs/langchain_v1/langchain/agents/middleware/types.py; langgraph 1.2.22 中的 libs/langgraph/langgraph/types.py。（本节来源）
