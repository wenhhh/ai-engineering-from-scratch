# 固定版本下的实测边界与下一版规划

> 本版手册在离线环境、两台测试机以及一个无 Agent Server 许可证的免费 LangSmith 账号上完成验证，因此下列项目尚无实测运行记录。

你在阅读某一节时，可能会发现自己关心的某种场景尚未实际跑过。本节将所有这类待测情形集中汇总到一处，按所需运行条件分类，并附上链接指回提出该问题的对应章节。

学完本节后，你将能够辨别本手册的哪些结论建立在实测运行之上，也能自行规划未覆盖场景的验证测试。

其中有一项在实战示例中跑过 1 次试验，对应条目已作注明。在下一版发布之前，本手册对其余各项均不给出实测数据。

## 这些运行记录缺失的原因 {#s-limits-at-the-pin-and-what-comes-in-the-next-edition-why-these-runs-are-missing}

三个现实条件决定了本版手册能够实测的范围。如 [第 8.1 节](#s-agent-server-langgraph-dev-up-and-deploy) 所示，搭载 Postgres 和 Redis 的完整 Agent Server 在没有 LangSmith API 密钥或生产许可证密钥的情况下无法启动。

我们使用的 LangSmith 账号是新注册的免费方案账号。它运行了追踪、`evaluate`、pytest 插件以及提示词中心（prompt hub），下面清单列出的则是该账号未能覆盖的部分。本地模型运行的是 Ollama 上的 Qwen3 0.6B 至 30B-A3B 以及 gpt-oss 20B。Claude Haiku 5.5 与 Claude Sonnet 5.5 在固定预算内跑完了 [第 1.2 节](#s-do-you-need-langchain) 的任务测试集；Claude Haiku 5.5 还运行了 [第 9.6 节](#s-evals-that-check-state) 的 20 项评估。其余列在下面的托管服务场景尚无运行记录。

下方每份清单都标明了具体场景以及正文中讨论止步的章节。大多数纯图场景并不需要外部账号，只需在捕获套件中补充一条新测试场景即可。

## 生产服务 {#s-limits-at-the-pin-and-what-comes-in-the-next-edition-the-production-service}

以下各项需要在 Mac 上对 [第 9 部分](#p-9) 的服务再跑一轮测试：

- 使用 Qwen3 14B 进行显式崩溃试验：在请求携带金额和原因的情况下强杀工作进程三次。由于当时另一个任务占用了内存，Ollama 加载该模型 9.5 分钟仍未完成，我们中止了这组试验。[第 9.3 节](#s-approvals-and-the-idempotency-key)
- 验证以普通恢复形式发送的决策能否在 `checkpoint_writes` 崩溃后存活，以及不带新决策的恢复行为。[第 9.3 节](#s-approvals-and-the-idempotency-key)
- 定位并发 4 个或 8 个请求时 Ollama 吞吐下降的根本原因。[第 9.7 节](#s-workers-the-advisory-lock-and-cost)
- 在 GitHub Actions 上结合真实模型运行该服务的 CI 工作流。[第 9.6 节](#s-evals-that-check-state)

## 搭载 Postgres 与 Redis 的 Agent Server {#s-limits-at-the-pin-and-what-comes-in-the-next-edition-agent-server-with-postgres-and-redis}

以下各项需要配合密钥运行 `langgraph up`，或进行一次实际部署：

- 在运行中途强杀工作进程时，Postgres 任务队列的精确一次语义。[第 1.1 节](#s-langchain-langgraph-langsmith-and-deep-agents)
- 从短暂的 Redis 中断和短暂的 Postgres 中断中恢复的能力。[第 1.1 节](#s-langchain-langgraph-langsmith-and-deep-agents)
- 被中断的工作进程上的运行状态及其恢复所依据的检查点。[第 1.1 节](#s-langchain-langgraph-langsmith-and-deep-agents)
- 运行期间 Redis 中保存的内容及其保留时长。[第 1.1 节](#s-langchain-langgraph-langsmith-and-deep-agents)
- 在库崩溃矩阵的各个崩溃点上 Agent Server 的表现。[第 5.3 节](#s-durability-modes-and-a-crash-between-two-steps)
- `langgraph up` 下的单次运行耗时下限、每工作进程任务数以及递归上限。[第 8.1 节](#s-agent-server-langgraph-dev-up-and-deploy)
- 自定义认证下的存储权限，以及经由服务器进行的跨用户读取。[第 5.4 节](#s-stores-and-long-term-memory) 与 [第 8.4 节](#s-security-deserialization-store-isolation-approvals-and-mcp-subprocesses)
- `langgraph deploy` 及其 serverless 与 dedicated 类型和冷启动行为。[第 8.1 节](#s-agent-server-langgraph-dev-up-and-deploy)
- 使用免费账号密钥运行 `langgraph up`，以及需在 Docker 中执行的服务器镜像内许可证校验。[第 8.1 节](#s-agent-server-langgraph-dev-up-and-deploy)

## 配合账号的 LangSmith {#s-limits-at-the-pin-and-what-comes-in-the-next-edition-langsmith-with-an-account}

- 按名称向 `evaluate` 传入数据集的特定版本与拆分集（split）。[第 7.7 节](#s-evaluation-with-langsmith)
- 两次实验之间的对比功能。[第 7.7 节](#s-evaluation-with-langsmith)
- 面向生产追踪数据的在线评估器与标注队列。[第 7.7 节](#s-evaluation-with-langsmith)
- 评判型评估器在错误答案上的表现，因为我们该次运行中的所有回答均正确。[第 7.7 节](#s-evaluation-with-langsmith)
- 触及账号上报上限的流量：每次 POST 100 条运行、每条追踪 1,000 条运行以及不同数据保留层级。[第 7.6 节](#s-langsmith-tracing)

## 不依赖账号的 LangSmith {#s-limits-at-the-pin-and-what-comes-in-the-next-edition-langsmith-without-an-account}

以下各项无需账号，只需新增一次实验运行：

- 向 `evaluate` 传入自定义客户端，验证智能体内部运行是遵循传入客户端还是默认客户端。[第 7.7 节](#s-evaluation-with-langsmith)
- pytest 插件搭配 `LANGSMITH_TEST_CACHE` 与 `vcrpy`、在 pytest 7 和 9 下、搭配 `pytest-xdist` 以及异步测试中的表现。[第 7.7 节](#s-evaluation-with-langsmith)

## MCP 协议 {#s-limits-at-the-pin-and-what-comes-in-the-next-edition-mcp}

- OAuth 鉴权、URL 模式引导询问（elicitation）以及单轮中的多次输入请求。[第 7.3 节](#s-mcp-with-langchain-mcp)
- 会在智能体运行内部抛出 `MCPError` 的两种引导询问场景，以及通过 stdio 传输的引导询问场景。[第 7.3 节](#s-mcp-with-langchain-mcp)

## 托管提供商与真实模型 {#s-limits-at-the-pin-and-what-comes-in-the-next-edition-hosted-providers-and-real-models}

- 能够拉开 Claude Haiku 5.5 与 Claude Sonnet 5.5 差距的更高难度任务集，因为两者在现有测试上全部通过。[第 1.2 节](#s-do-you-need-langchain)
- 在 Anthropic 或 OpenAI 上搭配真实延迟加载运行的 `ProviderToolSearchMiddleware`。[第 4.6 节](#s-the-built-in-middleware)
- 面对错误请求返回 400 状态码时的 `ModelFallbackMiddleware`。[第 4.7 节](#s-retries-backup-models-rate-limits-and-caching)
- `set_llm_cache`、`create_agent` 的节点缓存以及针对真实模型的速率限制器。[第 4.7 节](#s-retries-backup-models-rate-limits-and-caching)

## 中间件 {#s-limits-at-the-pin-and-what-comes-in-the-next-edition-middleware}

- 开启 `apply_to_output=True` 时流式场景下的 `PIIMiddleware`，及其 128 字符的扣留缓冲行为。[第 4.8 节](#s-guardrails-pii-and-the-decision-middleware-beta)
- 异步钩子、`after_agent`、`dynamic_prompt` 以及内置中间件在真正触发动作（如重试或摘要）时的耗时开销。[第 8.3 节](#s-cost-the-framework-against-a-plain-sdk-loop)
- 批量发送多个审批时若其中包含一条无效回答的行为，文档曾警告这可能导致工具运行两次。[第 6.5 节](#s-human-in-the-loop-batched-and-per-call)

## 持久化 {#s-limits-at-the-pin-and-what-comes-in-the-next-edition-persistence}

- `AsyncSqliteSaver` 在崩溃场景下的表现与写入开销。[第 5.3 节](#s-durability-modes-and-a-crash-between-two-steps)
- `AsyncPostgresSaver` 在库崩溃矩阵各强杀点上的表现。[第 9.3 节](#s-approvals-and-the-idempotency-key) 仅在单一时间点强杀了工作进程。
- `checkpoints` 流式模式。[第 5.1 节](#s-streaming-v1-v2-stream-events-v3-and-the-tools-mode)
- 开启 pgvector 索引后的 `PostgresStore` 与 `AsyncPostgresStore`。[第 5.4 节](#s-stores-and-long-term-memory) 与 [第 9.2 节](#s-postgres-checkpointer-store-and-owner-check) 运行时均未建立索引。
- 经过 `PostgresSaver` 的序列化器、`EncryptedSerializer` 以及问题 #8938 提到的明文行。[第 5.6 节](#s-serialization-of-state-and-what-does-not-round-trip)

## 尚无捕获记录的图特性 {#s-limits-at-the-pin-and-what-comes-in-the-next-edition-graph-features-with-no-capture-yet}

以下各项只需在捕获套件中新增一个场景即可测试：

- 使用 `Overwrite` 跳过归约器。[第 6.1 节](#s-stategraph-state-and-reducers)
- 从子图内部节点发起 `Command(graph=Command.PARENT)`。[第 6.2 节](#s-edges-send-and-command)
- 在 `@task` 上配置 `retry_policy`、`cache_policy` 和 `timeout`。[第 6.3 节](#s-the-functional-api-entrypoint-and-task)
- 无检查点器时调用 `Command(resume=...)` 抛出的 `RuntimeError`。[第 6.4 节](#s-interrupt-and-resume)
- 时间旅行回溯至子图内部的某个节点。[第 6.6 节](#s-time-travel-replay-update-state-and-forks)
- 在节点内部调用子图、不含共享键的子图状态模式，以及带 `add_messages` 的子图。[第 6.7 节](#s-subgraphs-and-multi-agent-patterns)
- 以 `checkpointer=True` 与 `checkpointer=False` 编译的子图。[第 6.7 节](#s-subgraphs-and-multi-agent-patterns)
- 同步节点拒绝 `timeout` 参数的行为。[第 6.8 节](#s-error-handlers-node-timeouts-and-the-recursion-limit)

## 流式输出与并行工具调用 {#s-limits-at-the-pin-and-what-comes-in-the-next-edition-streaming-and-parallel-tool-calls}

- 为每个 v3 投影启用独立任务以修复问题 langchain#38484 中的批处理行为。[第 5.1 节](#s-streaming-v1-v2-stream-events-v3-and-the-tools-mode)
- 内部智能体 token 的时序测量，实验室在原始 v3 事件中观察到了它们但尚未测量耗时。[第 5.1 节](#s-streaming-v1-v2-stream-events-v3-and-the-tools-mode)
- 经由 `ChatOllama` 流式输出长达 2,000 token 的单个工具调用参数，以及 Ollama 本身的工具调用流式表现（目前它整块发送每次调用）。[第 5.1 节](#s-streaming-v1-v2-stream-events-v3-and-the-tools-mode)
- Qwen3 8B 发起的并行工具调用，以及 `messages` 模式下并行调用的时序。[第 4.1 节](#s-create-agent-and-the-graph-it-builds)
- 使用大于默认值的线程池运行。源码允许通过 `max_concurrency` 设置池大小，而我们的测试最高只用到 8。[第 4.1 节](#s-create-agent-and-the-graph-it-builds)

## 聊天 UI、文件规则与存储命名空间 {#s-limits-at-the-pin-and-what-comes-in-the-next-edition-chat-ui-file-rules-and-store-namespaces}

- 开启默认遥测、作为生产构建运行以及在线托管版的 Agent Chat UI。[第 8.2 节](#s-agent-chat-ui-in-front-of-langgraph-dev) 仅运行了关闭遥测的开发构建。
- Agent Chat UI 对接 `langgraph up`、对接已部署的图，以及在直通路由前加上自定义认证。[第 8.2 节](#s-agent-chat-ui-in-front-of-langgraph-dev)
- 对每种审批操作及在挂起审批上直接输入文本执行多次试验。批准、编辑和拒绝各只运行了一次，直接输入消息在两种模式下各只运行了一次。[第 8.2 节](#s-agent-chat-ui-in-front-of-langgraph-dev)
- 文件规则攻击的统计成功率。20 条提示词在每组规则列表下各只运行了一次，因此表格统计的是提示词个数而非重复试验概率。[第 8.4 节](#s-security-deserialization-store-isolation-approvals-and-mcp-subprocesses)
- 配合 `interrupt` 模式、真人审批以及不含 `execute` 路由的沙箱后端来测试文件规则。[第 8.4 节](#s-security-deserialization-store-isolation-approvals-and-mcp-subprocesses)
- 在其他模型上以及使用未明确提及 `/memories/` 的提示词测试 `StoreBackend` 的命名空间工厂。此前一次用更模糊提示词进行的运行未调用任何工具。[第 5.4 节](#s-stores-and-long-term-memory)

## 未测试这些项目时依然成立的结论 {#s-limits-at-the-pin-and-what-comes-in-the-next-edition-what-holds-without-these-runs}

上述清单只是对本手册的补充说明，并不会推翻任何已经录制的结果。第 1 至第 9 部分中的每一个实测数字均来自 Mac 或 x86 服务器虚拟机上的真实运行。默认值、上限与版本号均取自源码或官方文档，文中均已标明出处。每一段清单均源自固定版本下的捕获套件。当你的系统设计依赖上述任一未测试项时，务必在自己的技术栈上实跑验证，不要直接轻信文档。

```takeaways
- 在依赖本手册未实测的某项结论之前，先核对这份边界清单。
- 当你的系统设计取决于某个未覆盖场景时，在自己的技术栈上实跑测试。
- 在你亲手验证之前，将 Agent Server 关于精确一次语义和故障恢复的宣传视为未经测试。
```

Sources: 本手册第 1.1, 3.1, 3.4, 3.5, 3.6, 4.1, 4.3, 4.4, 4.5, 4.6, 5.1 至 5.8, 6.2, 6.4, 6.5, 7.1, 7.2, 7.3, 7.6, 7.7, 8.1, 8.2, 8.4 与 9.1 至 9.7 节; capture/lab/T15-agent-server-x86/10-up-license-excerpt.txt; capture/lab/T21-langsmith-account-mac/07-e5-up.txt; capture/lab/README.md。（本节来源）
