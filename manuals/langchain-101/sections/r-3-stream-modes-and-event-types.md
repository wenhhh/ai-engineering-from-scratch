# 流式模式与事件类型参考

> 在 `langgraph` 1.2.22 下，一次 LangGraph 运行支持八种流式模式、两种块（chunk）版本以及一套 beta 事件协议，各自拥有固定的数据结构。

本页每一行均来自 `langgraph` 1.2.22 的源码，或来自同一次智能体运行的捕获输出（该运行包含两次模型调用和一次工具调用）。[第 5.1 节](#s-streaming-v1-v2-stream-events-v3-and-the-tools-mode) 说明了何时选用每种模式。

## stream 的八种模式 {#s-ref-stream-modes-and-event-types-the-modes-of-stream}

`StreamMode` 类型列出了七种模式 {{code libs/langgraph/langgraph/types.py:132-134}}。而主循环实际还接受未写进该类型中的 `tools` {{code libs/langgraph/langgraph/pregel/main.py:2949-2950}}。[信息来源页](#s-ref-sources-and-conflicts) 的冲突登记表将这一差异记为 D4。

| 模式 | v1 中单个块的结构 | 我们运行中的块数 | 捕获文件 |
|---|---|---|---|
| `values` | 每一步之后的完整状态 | 4 | `21-stream-updates-values.txt` |
| `updates` | 从节点名映射到该节点返回更新内容的字典 | 3 | `21-stream-updates-values.txt` |
| `messages` | 由消息块和元数据字典构成的二元组 | 13 | `22-stream-messages.txt` |
| `custom` | 节点或工具传给 `stream_writer` 的值 | 0（因为没有工具写入） | `23-stream-tasks-custom-debug.txt` |
| `tasks` | 带 `id`、`name`、`input` 和 `triggers` 的任务开始事件，或带 `error` 和 `result` 的任务结果事件 | 6 | `23-stream-tasks-custom-debug.txt` |
| `debug` | 包含 `step`、`timestamp`、`type`（`checkpoint`、`task` 或 `task_result`）与 `payload` 的字典 | 6（无检查点器） | `23-stream-tasks-custom-debug.txt` |
| `checkpoints` | 与 `get_state` 形状相同的检查点 | 未纳入捕获套件 | 无 |
| `tools` | 工具事件，具体结构见下文表格 | 4（在 `slow_sum` 智能体上） | `26-stream-tools-mode.txt` |

未指定模式时，`create_agent` 图默认流式输出 `updates` {{code libs/langgraph/langgraph/graph/state.py:1357}}，而普通 `Pregel` 对象默认输出 `values` {{code libs/langgraph/langgraph/pregel/main.py:715}}。在另一个图内部嵌套运行时，未指定模式的图同样输出 `values` {{code libs/langgraph/langgraph/pregel/main.py:2850-2857}}。

`messages` 块的元数据中包含 `langgraph_node`、`langgraph_step`、`langgraph_triggers`、`ls_provider`、`ls_model_type` 等键。读取 `langgraph_node` 可区分智能体自身的模型调用与工具内部发起的模型调用。

## v1 中数据块的形状 {#s-ref-stream-modes-and-event-types-the-shape-of-a-chunk-in-v1}

| 调用方式 | `stream` 产出的内容 |
|---|---|
| 单一模式 | 单个块 |
| 模式列表 | 二元组 `(mode, chunk)` |
| 单一模式且 `subgraphs=True` | 二元组 `(namespace, chunk)` |
| 模式列表且 `subgraphs=True` | 三元组 `(namespace, mode, chunk)` |

## v2 中的 StreamPart {#s-ref-stream-modes-and-event-types-streampart-in-v2}

指定 `version="v2"` 后，无论请求哪种模式，每个数据块都是包含 `type`、`ns` 与 `data` 键的 `TypedDict`。`v2` 取值自 `langgraph` 1.1.0 起引入。

| 类型 | `type` 字段值 | 在 `types.py` 中的行号 |
|---|---|---|
| `ValuesStreamPart` | `values` | 274 |
| `UpdatesStreamPart` | `updates` | 286 |
| `MessagesStreamPart` | `messages` | 298 |
| `CustomStreamPart` | `custom` | 311 |
| `CheckpointStreamPart` | `checkpoints` | 322 |
| `TasksStreamPart` | `tasks` | 330 |
| `DebugStreamPart` | `debug` | 345 |

{{code libs/langgraph/langgraph/types.py:274-379}}

`invoke(..., version="v2")` 返回带有 `value` 和 `interrupts` 的 `GraphOutput` {{code libs/langgraph/langgraph/types.py:381-421}}。目前仍可按字典方式访问它，但会触发 `LangGraphDeprecatedSinceV11` 警告，如捕获记录 `24-stream-v2.txt` 所示。

## 工具事件 {#s-ref-stream-modes-and-event-types-tool-events}

`tools` 模式为每个工具事件产出一个字典，其 `event` 键指明事件种类：

| `event` | 其他键 | 在我们运行中的数量 |
|---|---|---|
| `tool-started` | `tool_call_id`, `tool_name`, `input` | 1 |
| `tool-output-delta` | `tool_call_id`, `delta` | 2（来自 `runtime.emit_output_delta`） |
| `tool-finished` | `tool_call_id`, `output`, `ToolMessage` | 1 |
| `tool-error` | 由协议定义 | 0 |

源码位置：{{code libs/prebuilt/langgraph/prebuilt/tool_node.py:1766}} {{code langchain_protocol/protocol.py:518-534}}

## stream_events v3 {#s-ref-stream-modes-and-event-types-stream-events-v3}

`stream_events` 默认为 `version="v2"`，使用 v3 必须显式指定 `v3` {{code libs/langgraph/langgraph/pregel/main.py:3751-3758}}。v3 处于 beta 阶段，会发出警告 `LangChainBetaWarning: The v3 streaming protocol on Pregel is experimental.` {{code libs/langgraph/langgraph/pregel/main.py:3617}}。它返回一个 `GraphRunStream`，在捕获记录 `25-stream-events-v3.txt` 中其公开成员包括 `abort`、`extensions`、`interleave`、`interrupted`、`interrupts`、`lifecycle`、`messages`、`output`、`subagents`、`subgraphs`、`tool_calls` 与 `values`。

| 规则 | 来源 |
|---|---|
| v3 下传入 `stream_mode` 和 `subgraphs` 会抛出 `TypeError`。 | {{code libs/langgraph/langgraph/pregel/main.py:395-400}} |
| 同步 `stream_events` 使用 v1 或 v2 会抛出 `NotImplementedError`。这两个版本请改用 `astream_events`。 | {{code libs/core/langchain_core/runnables/base.py:1818}} |
| 捕获套件通过 `langchain-protocol` 0.0.21 锁定事件数据结构。 | `capture/requirements.txt` |

每条原始事件都是一帧数据，包含 `type`（值为 `event`）、`method`、`params`（含 `namespace`、`timestamp` 和 `data`）以及 `seq` 序号。我们的运行共产生 23 帧：4 帧 `values`、17 帧 `messages` 与 2 帧 `tools`。

| `method` | `data` 中包含的内容 | 在 `protocol.py` 中的行号 |
|---|---|---|
| `lifecycle` | 图或子智能体的状态：`started`、`running`、`completed`、`failed` 或 `interrupted` | 269, 462 |
| `messages` | 一条消息事件及其元数据 | 273 |
| `tools` | 一条工具事件 | 277 |
| `input.requested`, `input.answered` | 一次中断及其回答 | 281, 285 |
| `values`, `updates`, `checkpoints`, `custom`, `tasks` | 与同名 v1 模式相同的数据 | 289 至 305 |

{{code langchain_protocol/protocol.py:269-306}}

针对单条模型消息，一个 `messages` 帧会携带下列事件之一：

| 事件 | 键 | 在我们运行中的数量 |
|---|---|---|
| `message-start` | `role`, `id` | 2 |
| `content-block-start` | `index`, `content` | 2 |
| `content-block-delta` | `index`, `delta`（例如 `{"type": "text-delta", "text": "The"}`） | 9（其中 8 个为 `text-delta`，1 个为 `tool-call-delta`） |
| `content-block-finish` | `index`, `content`（完整内容块） | 2 |
| `message-finish` | 我们的运行中无 | 2 |
| `error` | 由协议定义 | 0 |

{{code langchain_protocol/protocol.py:470-495}}

支持流式输出工具调用参数的提供商会在块中发送 `tool-call-delta` 增量 {{code langchain_protocol/protocol.py:177}}。`ChatOllama` 在倒数第二个块上整块发送每次调用，因此捕获套件的 v3 运行中只有一个携带完整调用的 `tool-call-delta`。

Sources: langgraph 1.2.22 中的 libs/langgraph/langgraph/types.py, libs/langgraph/langgraph/pregel/main.py 与 libs/langgraph/langgraph/graph/state.py; langgraph-prebuilt 1.1.2 中的 libs/prebuilt/langgraph/prebuilt/tool_node.py; langchain-core 1.8.0 中的 libs/core/langchain_core/runnables/base.py; langchain-protocol 0.0.21 中的 langchain_protocol/protocol.py; capture/requirements.txt, capture/README.md, capture/out/21-stream-updates-values.txt, capture/out/22-stream-messages.txt, capture/out/23-stream-tasks-custom-debug.txt, capture/out/24-stream-v2.txt, capture/out/25-stream-events-v3.txt, capture/out/25-stream-events-v3.events.json, capture/out/26-stream-tools-mode.txt。（本节来源）
