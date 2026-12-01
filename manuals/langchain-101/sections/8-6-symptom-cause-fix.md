# 症状、原因与修复速查表

> 只要你知道是哪一层抛出的错误，本手册里的每条错误信息都会点明原因；而少数故障根本不抛任何异常，因此需要按症状检索它们。

凌晨两点，一次运行带着你从未见过的报错信息失败了。报错里提到了五个包中某一个的类名，堆栈追踪则穿过你并未编写的 LangGraph 代码。你需要迅速找到原因、修复方式以及展开讲解的对应章节。

学完本节后，你将能够从技术栈任意一层检索一条报错信息，定位其原因、修复方法与所在章节。

## 如何阅读这些表格 {#s-symptom-cause-fix-how-to-read-the-tables}

下方每条错误信息均复制自固定版本下的捕获文件或实验录制输出，保留技术栈原本的打印格式。标注“不在捕获中”的行来自源码。过长的报错会在首个句子或分句后截断。你可以按类名或错误信息开头的几个词检索表格。尖括号中的文本（如 `<seconds>`）是捕获套件的脱敏占位符。

最后一张表列出了不抛任何异常的静默故障。它们的表现症状是结果出错、退出极慢，或是本不该执行的工具却执行了。

## 模型与工具 {#s-symptom-cause-fix-models-and-tools}

| 错误信息 | 原因 | 修复方式 | 章节 |
|---|---|---|---|
| `ValueError: Unable to infer model provider for model='qwen3:4b'. Please specify 'model_provider' directly.` | 模型字符串缺少 `init_chat_model` 能推断出的提供商前缀 | 改写为 `ollama:qwen3:4b`，或显式传入 `model_provider` | [3.2](#s-init-chat-model-and-model-profiles) |
| `pydantic_core._pydantic_core.ValidationError: 1 validation error for lookup_order` | 在智能体外部直接调用带有 `ToolRuntime` 参数的工具 | 通过智能体调用该工具，或直接测试其底层的纯函数 | [3.4](#s-tools-toolruntime-and-tool-errors) |
| `Error: subtract is not a valid tool, try one of [add].` | 模型请求了一个智能体并未配备的工具 | 无需处理。智能体会把这段文本作为 `ToolMessage` 回传给模型 | [3.4](#s-tools-toolruntime-and-tool-errors) |
| `ValueError: ToolErrorMiddleware requires`（后接代码格式的 `on_error` 与 `aon_error`） | 构造 `ToolErrorMiddleware` 时未传入处理函数 | 传入 `on_error`，若为异步工具则传入 `aon_error` | [3.4](#s-tools-toolruntime-and-tool-errors) |

## 智能体与中间件 {#s-symptom-cause-fix-agents-and-middleware}

| 错误信息 | 原因 | 修复方式 | 章节 |
|---|---|---|---|
| `AssertionError: Please remove duplicate middleware instances.` | 中间件列表中出现了同一中间件类的两个实例 | 只保留一个实例，或为类实例设置各自不同的 `name` | [4.5](#s-middleware-hooks-and-their-order) |
| `StructuredOutputValidationError: Failed to parse structured output for tool 'Answer': Failed to parse data to Answer: 1 validation error for Answer` | `ToolStrategy` 设为了 `handle_errors=False`，且模型回复未通过模式校验 | 保持 `handle_errors` 开启，或在自己的代码中处理该异常 | [4.2](#s-structured-output-autostrategy-providerstrategy-toolstrategy) |
| `StructuredOutputValidationError: Failed to parse structured output for tool 'Answer': Native structured output expected valid JSON for Answer, but parsing failed` | 使用了 `ProviderStrategy` 但模型返回了纯文本，且不会重试。在带工具的 Ollama 上第一次调用就会如此失败 | 在带工具的 Ollama 上关闭 `response_format`，改为运行结束后单独调用一次 `with_structured_output`。在 Claude 上，`ProviderStrategy` 在 39 项任务中全部成功返回结果 | [4.2](#s-structured-output-autostrategy-providerstrategy-toolstrategy), [4.3](#s-structured-output-which-strategy-on-which-provider) |
| `Error: Model incorrectly returned multiple structured responses (Answer, Refusal) when only one is expected.` | 模型在单次回复中发出了两个结构化调用，该错误会回传给模型 | 无需处理。下一轮调用通常只会返回一个结果 | [4.2](#s-structured-output-autostrategy-providerstrategy-toolstrategy) |
| `ValueError: Unsupported schema type: <class 'typing._UnionGenericAlias'>.` | 在构建阶段向 `ProviderStrategy` 传入了 `Union` 模式 | 对于联合类型模式请改用 `ToolStrategy` | [4.2](#s-structured-output-autostrategy-providerstrategy-toolstrategy) |
| `ModelCallLimitExceededError: Model call limits exceeded: run limit (1/1)` | `ModelCallLimitMiddleware` 设为了 `exit_behavior="error"` | 调高上限，或改用 `exit_behavior="end"` 正常结束运行 | [4.6](#s-the-built-in-middleware) |
| `ToolCallLimitExceededError: Tool call limit reached: run limit exceeded (2/1 calls).` | `ToolCallLimitMiddleware` 设为了 `exit_behavior="error"` | 调高上限，或改用 `continue` 或 `end` | [4.6](#s-the-built-in-middleware) |
| `ValueError: ProviderToolSearchMiddleware requires a provider with server-side tool search, but got 'ollama'; supported providers: anthropic, openai` | 使用了不支持服务端工具搜索的模型提供商 | 改用 Anthropic 或 OpenAI 模型，或移除该中间件 | [4.6](#s-the-built-in-middleware) |
| `ConnectionError: third is down`（不在捕获中） | 挂载了 `ModelFallbackMiddleware` 且链上所有模型全部失败，运行抛出最后一个错误 | 增加另一家提供商的备用模型，并在日志中排查前面的错误 | [4.7](#s-retries-backup-models-rate-limits-and-caching) |
| `ModelRefusalError: Model refused to produce the requested output: I can't help with that.`（不在捕获中） | 模型返回了拒绝内容块，且 `ModelRefusalMiddleware` 配置为抛出异常 | 调整请求内容，或配置该中间件回退到备用模型 | [4.7](#s-retries-backup-models-rate-limits-and-caching) |
| `PIIDetectionError: Detected 1 instance(s) of email in text content` | `PIIMiddleware` 启用了 `block` 策略 | 如果运行必须继续，改用 `redact`、`mask` 或 `hash` | [4.8](#s-guardrails-pii-and-the-decision-middleware-beta) |

## 流式输出与记忆 {#s-symptom-cause-fix-streaming-and-memory}

| 错误信息 | 原因 | 修复方式 | 章节 |
|---|---|---|---|
| `TypeError: stream_events(version='v3') / astream_events(version='v3') do not accept stream_mode;` | 向自带流式模式的 v3 传入了 `stream_mode` | 去掉 `stream_mode`，改为读取 v3 流的投影事件 | [5.1](#s-streaming-v1-v2-stream-events-v3-and-the-tools-mode) |
| `NotImplementedError: stream_events(version='v2') is not supported.` | 同步调用 `stream_events` 时使用了 v2 版本 | 对 v1 和 v2 改用 `astream_events`，或升级到 v3 | [5.1](#s-streaming-v1-v2-stream-events-v3-and-the-tools-mode) |
| `ValueError: No generations found in stream.`（不在捕获中） | 在 `create_agent` 流式运行下使用了默认假聊天模型（fake chat model） | 使用真实模型测试，或换用实现了 `bind_tools` 并能流式输出工具调用的假模型 {{code libs/core/langchain_core/language_models/fake_chat_models.py}} | [5.1](#s-streaming-v1-v2-stream-events-v3-and-the-tools-mode) |
| `ValueError: Checkpointer requires one or more of the following 'configurable' keys: thread_id, checkpoint_ns, checkpoint_id` | 在带检查点器的图上运行时未传入 `thread_id` | 传入 `{"configurable": {"thread_id": ...}}` | [5.2](#s-checkpointers-and-threads) |
| `AttributeError: 'SyncPregelLoop' object has no attribute '_put_checkpoint_fut'` | 在没有检查点器的图上设置了 `durability="sync"`，对应问题 #9267 | 添加检查点器，或将 `durability` 保持为默认值 | [5.3](#s-durability-modes-and-a-crash-between-two-steps) |
| `InvalidNamespaceError: Invalid namespace label 'bob.x' found in ('users', 'bob.x'). Namespace labels cannot contain periods ('.').` | 存储命名空间标签中包含句点 | 在将 ID 用作标签前先拒绝或替换其中的句点 | [5.4](#s-stores-and-long-term-memory) |
| `TypeError: Type is not msgpack serializable: Plain` | 状态中放入了普通自定义类的实例 | 改用 dataclass、Pydantic 模型或字典 | [5.6](#s-serialization-of-state-and-what-does-not-round-trip) |
| `Deserializing unregistered type __main__.Color from checkpoint. This will be blocked in a future version.` | 检查点中含有你自己定义的枚举或类，但未列入 `allowed_msgpack_modules` | 在 `allowed_msgpack_modules` 中列出该模块与类名 | [5.6](#s-serialization-of-state-and-what-does-not-round-trip) |

## 图、中断与上限 {#s-symptom-cause-fix-graphs-interrupts-and-limits}

| 错误信息 | 原因 | 修复方式 | 章节 |
|---|---|---|---|
| `InvalidUpdateError: At key 'value': Can receive only one value per step. Use an Annotated key to handle multiple values.` | 两个节点在同一步中写入了同一个键，而该键没有归约器（reducer）。若带检查点器，两次写入均已落盘，导致 `get_state`、`invoke(None)` 以及该线程上的每次新轮次都会报同一错误（问题 #9712） | 用 `Annotated` 为该键加上归约器并重新部署，随后用 `invoke(None)` 恢复运行。线程会基于已保存的写入完成执行，无需重跑节点。`update_state` 也能让线程恢复可读，但旧图在下次运行时仍会再次报错 | [6.1](#s-stategraph-state-and-reducers), [2.2](#s-channels-and-colliding-writes) |
| `UnknownInterruptError: Unknown or already-consumed interrupt: <id>` | 使用内部键 `__pregel_strict_resume` 开启了严格恢复，并对同一个中断发送了第二次回答 | 用 `get_state` 读取当前待处理的中断，并只回答那些中断 | [6.4](#s-interrupt-and-resume) |
| `RuntimeError: When there are multiple pending interrupts, you must specify the interrupt id when resuming.` | 当两个中断同时挂起时传入了不带映射的纯恢复值 | 传入由每个中断 ID 映射到对应答案的字典来恢复 | [6.5](#s-human-in-the-loop-batched-and-per-call) |
| `ValueError: Number of human decisions (1) does not match number of hanging tool calls (2).` | 批量审核模式下，传入的决策数量少于挂起的工具调用数量 | 按顺序为每一次调用提供一条决策 | [6.5](#s-human-in-the-loop-batched-and-per-call) |
| `KeyError: 'checkpoint_ns'` | 调用 `update_state` 时传入的 config 仅含 `thread_id` 和 `checkpoint_id` | 传入从历史记录获取的 `StateSnapshot` 上的完整 config | [6.6](#s-time-travel-replay-update-state-and-forks) |
| `NodeTimeoutError: Node 'slow' exceeded its run timeout of 0.050s (elapsed: <seconds>).` | 异步节点运行时间超过了设定的 `timeout` | 调高超时时间，或通过 `error_handler` 处理该错误 | [6.8](#s-error-handlers-node-timeouts-and-the-recursion-limit) |
| `GraphRecursionError: Recursion limit of 10007 reached without hitting a stop condition.` | 图陷入无退出条件的循环，或运行所需步数超过了上限 | 修复退出条件，或显式传入更大的 `recursion_limit` | [6.8](#s-error-handlers-node-timeouts-and-the-recursion-limit) |

## 集成与服务器 {#s-symptom-cause-fix-integrations-and-the-server}

| 错误信息 | 原因 | 修复方式 | 章节 |
|---|---|---|---|
| `ValueError: MCP target 'server.py' is not a valid URL.` | 传入了并非 `http` 或 `https` URL 的字符串目标 | 若要启动 stdio 服务器，请传入 `Path('server.py')` | [7.3](#s-mcp-with-langchain-mcp) |
| `MCPError: Connection closed` | stdio 服务器在调用中途退出，导致运行抛出异常 | 仅在工具幂等时重试运行；若不幂等，先核查外部状态。下次调用会自动重启服务器 | [7.3](#s-mcp-with-langchain-mcp) |
| `RemoteProtocolError: Server disconnected without sending a response.` | HTTP MCP 服务器在调用中途退出 | 重启服务器，随后仅在工具幂等时重试；若不幂等，先核查外部状态 | [7.3](#s-mcp-with-langchain-mcp) |
| `MCPError: Request 'tools/call' timed out` | `fastmcp.Client` 的超时设置短于工具执行时间 | 调高客户端的超时时间，适配器自身不设超时 | [7.3](#s-mcp-with-langchain-mcp) |
| `Thread is already running a task. Wait for it to finish or choose a different multitask strategy.` | 在 Agent Server 上配置了 `reject` 策略时向忙碌线程发起第二次运行，返回 HTTP 409 | 稍后重试，或创建运行时改用 `enqueue` 策略 | [8.1](#s-agent-server-langgraph-dev-up-and-deploy) |
| `ValueError: License verification failed. Please ensure proper configuration:` | 启动 `langgraph up` 时未设置 `LANGSMITH_API_KEY` 或 `LANGGRAPH_CLOUD_LICENSE_KEY` | 设置二者之一，或改用 `langgraph dev` | [8.1](#s-agent-server-langgraph-dev-up-and-deploy) |

## 不报错的静默故障 {#s-symptom-cause-fix-failures-with-no-error}

| 症状 | 原因 | 修复方式 | 章节 |
|---|---|---|---|
| 经过参数编辑或跳转后，未经审核人员批准的工具却被执行了 | 批量审核模式下，编辑可以更换工具名，而中间件跳转可以绕过审核 | 设置 `interrupt_mode="per_call"` | [6.5](#s-human-in-the-loop-batched-and-per-call) |
| 崩溃并恢复后，同一个副作用被执行了两次 | 崩溃发生在工具已执行但写入或检查点尚未落盘之间。对于刚返回的任务，`durability="sync"` 也保不住 | 按业务含义（如线程 ID 加订单 ID）为副作用设计键，并在执行前先查表。`tool_call_id` 与 `checkpoint_ns` 仅在 `sync` 和 `async` 模式下可靠 | [5.3](#s-durability-modes-and-a-crash-between-two-steps), [2.3](#s-the-checkpoint-write-path-and-durability) |
| 无崩溃却对同一请求扣款两次，或带键恢复后仍再扣一次 | 模型在单次回复中发出了两次相同的工具调用 | 扣款前在业务记录中校验订单状态，因为仅靠 `tool_call_id` 键会放行第二次不同 ID 的调用 | [5.3](#s-durability-modes-and-a-crash-between-two-steps) |
| 出现警告称未配置检查点器时 `durability` 无效 | 在未带检查点器的图上传入了持久性模式 | 添加检查点器，或去掉该参数 | [5.3](#s-durability-modes-and-a-crash-between-two-steps) |
| 针对 `context` 字段出现 `PydanticSerializationUnexpectedValue` 警告 | 向未声明 `context_schema` 的智能体传入了 `context` 字典 | 为智能体指定 `context_schema` | [5.4](#s-stores-and-long-term-memory) |
| 元组集合（set of tuples）或时区信息从检查点读回后类型发生变化 | 序列化器不会原样重建这些类型 | 改为存储列表、字典以及带时区名称的 UTC 时间 | [5.6](#s-serialization-of-state-and-what-does-not-round-trip) |
| `list_namespaces` 返回了所有用户的命名空间 | 使用了由用户 ID `*` 构造的前缀 | 在用户 ID 中拒绝 `*` 字符 | [5.4](#s-stores-and-long-term-memory) |
| 深度智能体从不使用 `write_todos` 做规划 | Deep Agents 0.7 默认不再包含 `TodoListMiddleware` | 在 `middleware` 中显式传入 `TodoListMiddleware()` | [7.4](#s-deep-agents-0-7) |
| 开启追踪的脚本在退出时长时间等待，甚至永不退出 | LangSmith 端点不可用或出错，进程退出时阻塞等待上传追踪 | 调用 `wait_for_all_tracers()`，并为任务加上整体超时 | [7.6](#s-langsmith-tracing) |
| 在 `tracing_context(enabled="local")` 内运行智能体，数据却发往了 LangSmith | LangChain 代码将 `"local"` 视为开启状态 | 用 `tracing_context(enabled=False)` 包裹 LangChain 代码 | [7.6](#s-langsmith-tracing) |
| 工作进程崩溃后同一审批再次变为挂起，但退款记录已经存在 | resume 映射只保存在运行配置中，因此在 `tools` 任务内部崩溃会丢失决策 | 基于检查点已保存的数据构造工具幂等键，使第二次批准直接重放结果 | [9.3](#s-approvals-and-the-idempotency-key) |
| 查询超时后，模型告诉客户订单不存在 | 模型没有遵守工具返回的报错文本说明 | 在评估集里测试每类故障的回复表现，并选用通过评估的模型 | [9.5](#s-timeouts-retries-backup-model-and-shutdown) |
| 繁忙服务的客户端收到 `ReadTimeout`，但后台运行仍在继续 | 运行在等待模型服务器期间流中没有任何字节输出 | 流断开后读取线程状态，并扩充模型并发容量 | [9.7](#s-workers-the-advisory-lock-and-cost) |
| 尽管配置了覆盖 `/**` 的拒绝规则，智能体仍然读取了 `.env` 或删除了点文件 | Deep Agents 调用 `wcmatch` 时未开启 `DOTGLOB`，因此 `*` 和 `**` 会跳过以点开头的名称 | 在最前面用 deny 拦截 `/**/.*` 与 `/**/.*/**`，并在 allow 中同时列出 `/workspace` 与 `/workspace/**` | [8.4](#s-security-deserialization-store-isolation-approvals-and-mcp-subprocesses) |
| 深度智能体向一名用户泄漏了另一名用户的文件 | 在 `StoreBackend` 中使用了常量命名空间工厂，例如 `("memories",)` | 从运行上下文读取用户 ID 来动态构造命名空间 | [5.4](#s-stores-and-long-term-memory) |
| 模型声称已发送邮件，实际却未发出任何邮件 | 用户在审批挂起时输入了新消息，Agent Chat UI 补了一条占位工具结果直接关闭了审批 | 让工具自身具备安全防线，并在有待审批项时禁用输入框 | [8.2](#s-agent-chat-ui-in-front-of-langgraph-dev) |
| 一个耗时 2 秒的无模型图执行 20 次后台运行耗费了 41.0 秒 | `langgraph dev` 默认每工作进程只跑 1 个任务 | 启动时加上 `--n-jobs-per-worker 10`，同一测试中耗时降至 5.1 秒 | [8.1](#s-agent-server-langgraph-dev-up-and-deploy) |

```takeaways
- 按异常类名或错误信息开头的几个词检索这些速查表。
- 在改动智能体代码之前，先看清是哪个包抛出的异常。
- 当结果不对却没有任何报错时，优先排查“不报错的静默故障”表。
- 运行对应章节的捕获套件场景，即可在自己的机器上复现相同错误信息。
```

Sources: capture/out/01-init-chat-model.txt, capture/out/03-tools.txt, capture/out/04-tool-errors.txt, capture/out/08-structured-errors.txt, capture/out/09-middleware-order.txt, capture/out/11-mw-call-limits.txt, capture/out/13-mw-fallback-refusal.txt, capture/out/14-mw-pii.txt, capture/out/18-mw-selection-emulation.txt, capture/out/25-stream-events-v3.txt, langchain==1.5.0 中的 libs/core/langchain_core/language_models/fake_chat_models.py, capture/out/28-checkpoint-memory.txt, capture/out/31-durability.txt, capture/out/33-store.txt, capture/out/34-stategraph-reducers-send-command.txt, capture/lab/internals/02-channels/trace.txt, capture/lab/internals/02-channels/repair.txt, capture/lab/T02-crash-resume-x86/10-summary.txt, capture/lab/failure-drill-x86/drill-run1.log, capture/out/37-error-handler-timeout.txt, capture/out/38-recursion-limit.txt, capture/out/40-mcp.txt; capture/lab/summary/structured-output-mac.json, capture/lab/T06-structured-output-mac/03-ollama-seq-n10.jsonl, capture/lab/T14-stores-mac/01-memory-sqlite.jsonl, capture/lab/T13-serde-mac/03-round-trip.jsonl, capture/lab/T13-serde-mac/04-round-trip-log.txt, capture/lab/summary/approvals-x86.json, capture/lab/T17-claims-mac/02-replay-and-fork.jsonl, capture/lab/summary/mcp-mac.json, capture/lab/T15-agent-server-x86/04-double-texting.jsonl, capture/lab/T15-agent-server-x86/10-up-license-excerpt.txt, capture/lab/summary/tracing-mac-real.json, capture/lab/summary/agent-server-x86.json; 各行所链接的章节; capture/lab/chat-ui-mac/summary/extracts.json, capture/lab/summary/permissions-mac.json, capture/lab/summary/store-namespace-mac.json。（本节来源）
