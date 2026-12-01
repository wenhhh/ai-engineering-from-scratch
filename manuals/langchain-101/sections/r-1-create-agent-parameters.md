# create_agent 参数参考

> `langchain` 1.5.0 中的 `create_agent` 接收模型、工具与 13 个关键字参数，并返回一个递归上限为 9999 的已编译 LangGraph 图。

下方表格列出了固定版本下每个参数的类型、默认值以及代码对其所做的处理。每行均在引用标记中注明了 `langchain==1.5.0` 的 `libs/langchain_v1/langchain/agents/factory.py` 对应行号。[第 4.1 节](#s-create-agent-and-the-graph-it-builds) 讲解该图结构，最后一列则链接到实际运行该参数的对应章节。

## 函数签名 {#s-ref-create-agent-parameters-the-signature}

通过 `from langchain.agents import create_agent` 导入。该函数在分别位于第 827、849 与 873 行的三个类型重载之后，从第 895 行开始定义 {{code libs/langchain_v1/langchain/agents/factory.py:827-914}}。前两个参数为位置参数，其余均为仅限关键字参数。

| 参数 | 类型 | 默认值 | 代码行为 | 对应章节 |
|---|---|---|---|---|
| `model` | `str` 或 `BaseChatModel` | 必填 | 若为字符串，在构建智能体时通过 `init_chat_model` 解析一次 {{code libs/langchain_v1/langchain/agents/factory.py:1050-1051}}。 | [3.2](#s-init-chat-model-and-model-profiles) |
| `tools` | `BaseTool`、可调用对象或字典的序列 | `None` | 字典表示提供商内置工具，会绑定到模型但从不在 `tools` 节点中运行 {{code libs/langchain_v1/langchain/agents/factory.py:1135-1139}}。 | [3.4](#s-tools-toolruntime-and-tool-errors) |
| `system_prompt` | `str` 或 `SystemMessage` | `None` | 字符串会转为 `SystemMessage` {{code libs/langchain_v1/langchain/agents/factory.py:1054-1059}}。它置于每次模型请求最前且不存入状态 {{code libs/langchain_v1/langchain/agents/factory.py:1506-1507}}。 | [3.5](#s-the-system-prompt) |
| `middleware` | `AgentMiddleware` 序列 | `()` | 同名 `name` 的两个实例会抛出 `AssertionError` {{code libs/langchain_v1/langchain/agents/factory.py:1163-1165}}。其携带的工具会合并到你的工具列表中 {{code libs/langchain_v1/langchain/agents/factory.py:1092}}。 | [4.5](#s-middleware-hooks-and-their-order) |
| `response_format` | `ToolStrategy`、`ProviderStrategy`、`AutoStrategy`、类型或字典 | `None` | 传入普通模式会转为 `AutoStrategy`，由其在每次模型调用时选择策略 {{code libs/langchain_v1/langchain/agents/factory.py:1412-1422}}。 | [4.2](#s-structured-output-autostrategy-providerstrategy-toolstrategy) |
| `state_schema` | `AgentState` 的子类 | `None` | 先合并各中间件的状态模式，最后合并该模式，因此其字段优先级最高 {{code libs/langchain_v1/langchain/agents/factory.py:1229-1235}}。 | [4.1](#s-create-agent-and-the-graph-it-builds) |
| `context_schema` | 类型 | `None` | 为运行的 `context` 参数提供类型约束。未设置时传入 `context` 字典会在测试中触发 pydantic 警告。 | [5.4](#s-stores-and-long-term-memory) |
| `checkpointer` | `Checkpointer` | `None` | 透传给 `compile`。未传时运行在各次调用之间不保留状态 {{code libs/langchain_v1/langchain/agents/factory.py:1909-1916}}。 | [5.2](#s-checkpointers-and-threads) |
| `store` | `BaseStore` | `None` | 透传给 `compile`，并在工具中作为 `runtime.store` 提供。 | [5.4](#s-stores-and-long-term-memory) |
| `interrupt_before` | 节点名称列表 | `None` | 指定节点之前的静态断点，透传给 `compile`。 | [6.4](#s-interrupt-and-resume) |
| `interrupt_after` | 节点名称列表 | `None` | 指定节点之后的静态断点，透传给 `compile`。 | [6.4](#s-interrupt-and-resume) |
| `debug` | `bool` | `False` | 透传给 `compile`。 | [4.1](#s-create-agent-and-the-graph-it-builds) |
| `name` | `str` | `None` | 设置图名称、每条模型回复的 `name` 以及运行元数据中的 `lc_agent_name` {{code libs/langchain_v1/langchain/agents/factory.py:1510-1511}} {{code libs/langchain_v1/langchain/agents/factory.py:1904-1905}}。 | [6.7](#s-subgraphs-and-multi-agent-patterns) |
| `cache` | LangGraph `BaseCache` | `None` | 节点级缓存，透传给 `compile`。它不是 `set_llm_cache` 的模型缓存。 | [4.7](#s-retries-backup-models-rate-limits-and-caching) |
| `transformers` | 流转换器工厂序列 | `None` | 追加在 `ToolCallTransformer`、`SubagentTransformer` 以及各中间件转换器之后 {{code libs/langchain_v1/langchain/agents/factory.py:1917-1924}}。 | [5.1](#s-streaming-v1-v2-stream-events-v3-and-the-tools-mode) |

文档字符串声称 `response_format` 接收 `ToolStrategy`、`ProviderStrategy` 或 Pydantic 类。实际签名还接收 `AutoStrategy`、dataclass、`TypedDict` 以及 JSON schema 字典，捕获记录 `07-structured-output.txt` 实跑了每一种类型 {{code libs/langchain_v1/langchain/agents/factory.py:901}}。

## 返回的图对象 {#s-ref-create-agent-parameters-the-graph-it-returns}

返回值类型为 `CompiledStateGraph`。代码先编译图，然后为其绑定一份运行配置 {{code libs/langchain_v1/langchain/agents/factory.py:1902-1925}}。

| 属性 | 固定版本中的值 | 来源 |
|---|---|---|
| 模型节点 | `model` | `graph.add_node("model", ...)` {{code libs/langchain_v1/langchain/agents/factory.py:1614}} |
| 工具节点 | `tools`，一个 `ToolNode`，仅在存在客户端工具或 `wrap_tool_call` 中间件时存在 | {{code libs/langchain_v1/langchain/agents/factory.py:1142-1151}} |
| 中间件节点 | `<name>.before_agent`, `<name>.before_model`, `<name>.after_model`, `<name>.after_agent` | 捕获记录 `09-middleware-order.txt` |
| `recursion_limit` | 9999 | {{code libs/langchain_v1/langchain/agents/factory.py:1902}} |
| 运行元数据 | `{"ls_integration": "langchain_create_agent"}` | {{code libs/langchain_v1/langchain/agents/factory.py:1903}} |
| 默认 `stream_mode` | `updates` | `StateGraph.compile` {{code libs/langgraph/langgraph/graph/state.py:1357}} |
| 并行工具调用 | 在同一步中为每个待执行调用生成一个 `Send("tools", [tool_call])` | {{code libs/langchain_v1/langchain/agents/factory.py:2031-2032}} |
| 循环退出条件 | 无工具调用，或产生新的 `structured_response` | {{code libs/langchain_v1/langchain/agents/factory.py:2015-2036}} |

`tools` 节点使用 `ToolNode` 的默认错误处理器：对于参数校验错误返回一条文本消息，其余所有异常均直接抛出 {{code libs/prebuilt/langgraph/prebuilt/tool_node.py:391-399}}。[第 3.4 节](#s-tools-toolruntime-and-tool-errors) 展示了这两种情况。

## 状态结构 {#s-ref-create-agent-parameters-the-state}

`AgentState` 是一个包含三个键的 `TypedDict` {{code libs/langchain_v1/langchain/agents/middleware/types.py:351-372}}。

| 键 | 类型 | 说明 |
|---|---|---|
| `messages` | 带 `add_messages` 归约器的消息列表 | 必填 |
| `jump_to` | `"tools"`、`"model"` 或 `"end"` | 私有且临时的键。由节点钩子设置以控制运行路由 {{code libs/langchain_v1/langchain/agents/middleware/types.py:70}} |
| `structured_response` | 你的输出模式类型 | 不会出现在输入模式中 |

`InputAgentState` 仅包含 `messages`。`OutputAgentState` 包含 `messages` 和 `structured_response`。

## 单次运行的参数 {#s-ref-create-agent-parameters-arguments-of-a-run}

运行方法属于 `langgraph` 1.2.22 的已编译图对象。`invoke` 与 `stream` 接收相同的关键字参数，`stream` 还额外接收 `subgraphs` {{code libs/langgraph/langgraph/pregel/main.py:2767-2783}} {{code libs/langgraph/langgraph/pregel/main.py:3948-3962}}。

| 参数 | 默认值 | 说明 | 对应章节 |
|---|---|---|---|
| `input` | 必填 | 包含 `messages` 的字典、用于从检查点继续的 `None`，或用于恢复执行的 `Command`。 | [6.4](#s-interrupt-and-resume) |
| `config` | `None` | 包含 `recursion_limit`、`max_concurrency`、`callbacks` 与 `configurable`，其中 `thread_id` 位于 `configurable` 内。 | [5.2](#s-checkpointers-and-threads) |
| `context` | `None` | 供运行使用的静态数据，在工具或钩子中作为 `runtime.context` 读取。 | [5.4](#s-stores-and-long-term-memory) |
| `stream_mode` | `invoke` 默认为 `values`，`stream` 为图默认模式 | [流式参考页](#s-ref-stream-modes-and-event-types) 列出了每一种模式。 | [5.1](#s-streaming-v1-v2-stream-events-v3-and-the-tools-mode) |
| `durability` | `async` | 可选 `sync`、`async` 或 `exit` {{code libs/langgraph/langgraph/pregel/main.py:2715}}。 | [5.3](#s-durability-modes-and-a-crash-between-two-steps) |
| `interrupt_before`, `interrupt_after` | `None` | 仅对当前运行生效的断点。 | [6.4](#s-interrupt-and-resume) |
| `subgraphs` | `False` | 仅限 `stream`。开启后每个块均携带所属子图的命名空间。 | [6.7](#s-subgraphs-and-multi-agent-patterns) |
| `version` | `v1` | 设为 `v2` 时产出 `StreamPart` 字典，且 `invoke` 返回 `GraphOutput`。 | [5.1](#s-streaming-v1-v2-stream-events-v3-and-the-tools-mode) |

Sources: langchain==1.5.0 中的 libs/langchain_v1/langchain/agents/factory.py, libs/langchain_v1/langchain/agents/middleware/types.py 与 libs/langchain_v1/langchain/agents/structured_output.py; langgraph 1.2.22 中的 libs/langgraph/langgraph/pregel/main.py, libs/langgraph/langgraph/graph/state.py 与 libs/prebuilt/langgraph/prebuilt/tool_node.py; capture/out/05-agent-graph.txt, capture/out/06-agent-run.txt, capture/out/07-structured-output.txt, capture/out/09-middleware-order.txt。（本节来源）
