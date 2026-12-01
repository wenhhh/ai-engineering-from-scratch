# 流式输出：v1、v2、stream_events v3 与 tools 模式

> 同一次智能体运行既可以按 v1 数据块流式输出（形态随选项而变），也可以按形态统一的 v2 StreamPart 字典输出，或者使用处于 Beta 阶段的 v3 事件流。

你用 `stream_mode="messages"` 把智能体接入聊天窗口，Token 顺畅地流了出来。后来你加上 `"updates"` 想展示工具进度，结果消费循环立刻崩溃了——因为现在每个数据块都变成了一个元组。运行本身并没有变，是流式 API 改变了它产出的数据形态。

读完本节后，你将能够选择合适的流式 API 与流式模式，并准确预测单次运行产出的每一个数据块。你还可以读取被流式模式类型定义遗漏的 `tools` 模式工具事件。

## v1 中的流式模式 {#s-streaming-v1-v2-stream-events-v3-and-the-tools-mode-stream-modes-in-v1}

**流式模式（Stream mode）：** 传给 `stream_mode` 参数的名称，决定 `stream` 在图的每一步产出什么内容。

**数据块（Chunk）：** `stream` 产出的单个元素。它的数据结构取决于所用流式模式、同时传入的模式数量以及流式版本号。

捕获套件以每种模式流式运行了[第 1.3 节](#s-one-create-agent-run)中的智能体。在 `updates` 模式下，每个数据块代表一个节点及其写入的状态键：

```listing
title: updates 模式下的第一个数据块
source: capture/out/21-stream-updates-values.txt
lang: json
note: 工具调用部分仅保留名称与 ID。
---
chunk 0:
{
  "model": {
    "messages": [
      {
        "type": "AIMessage",
        "content": "",
        "id": "lc_run--<uuid-1>-0",
        "tool_calls": [
          {
            "name": "add",
…
            "id": "<uuid-2>",
```

在 `values` 模式下，每个数据块是整份完整状态。由于第一个数据块只包含初始输入，因此同一次运行在 `values` 模式下产出 4 个块，在 `updates` 模式下产出 3 个块。

在 `messages` 模式下，每个数据块是一个二元组：消息块及其元数据（标明所属节点名和步骤号）。`ChatOllama` 在单个块里发送了完整的工具调用，紧接着发送了一个标记为 `last` 的空块；随后 tools 节点产出的 `ToolMessage` 也作为一个块流出：

```listing
title: messages 模式下的前三个数据块
source: capture/out/22-stream-messages.txt
lang: json
note: 省略工具调用细节、回复元数据与触发器信息。
---
chunk 0:
{
  "message": {
    "type": "AIMessageChunk",
    "content": "",
    "id": "lc_run--<uuid-1>",
…
  "metadata": {
    "langgraph_node": "model",
    "langgraph_step": 1,
…
chunk 1:
{
  "message": {
    "type": "AIMessageChunk",
    "content": "",
    "id": "lc_run--<uuid-1>",
    "chunk_position": "last"
  },
…
chunk 2:
{
  "message": {
    "type": "ToolMessage",
    "content": "5",
…
  "metadata": {
    "langgraph_node": "tools",
    "langgraph_step": 2,
```

最终回答 `2 + 3 = 5.` 随后被拆成 8 个文本块到达（如 `2`、` +` 与 ` `），之后跟着两个空块，其中第二个带有 `last` 标记。如何切分这些片段取决于 Ollama，换用其他模型或版本时会得到不同的切分方式。

[Figure](#fig-5-1) 将每种模式产出的数据块标注在了本次运行的三次节点执行上。

```figure
id: fig-5-1
kind: timeline
title: 同一次智能体运行在各种流式模式下产出的数据块
claim: 同一次运行在 updates 模式下产出 3 个块、values 模式下 4 个、messages 模式下 13 个，而在 stream_events v3 下产出 23 个事件。
caption: 每一行代表同一次智能体运行的一种流式输出。每个标记代表一个数据块，并放置在产出它的节点运行区间上。颜色区分载荷类型：靛蓝色为完整状态，梅红色为模型输出，绿色为工具输出，琥珀色为任务开始（空心）或结束。tools 行来自会发出两次增量更新的 slow_sum 智能体。数据来自 capture/out/21-stream-updates-values.txt、capture/out/22-stream-messages.txt、capture/out/23-stream-tasks-custom-debug.txt、capture/out/25-stream-events-v3.txt 与 capture/out/26-stream-tools-mode.txt。
```

| 模式 | 单个数据块的内容 | add 运行的块数 |
|---|---|---|
| `updates` | `{node: what it wrote}`（节点及其写入更新） | 3 |
| `values` | 每一步之后的完整状态 | 4 |
| `messages` | 消息块及其元数据 | 13 |
| `tasks` | 单次节点运行的启动或结果信息 | 6 |
| `debug` | 带步骤号与时间戳的任务或任务结果 | 6 |
| `custom` | 节点或工具通过流式写入器发出的自定义值 | 0（因 `add` 未调用写入器） |
| `tools` | 工具事件：启动、输出增量或结束 | 4（来自 `slow_sum` 智能体） |

LangGraph 的流式文档页称 `tasks` 模式需要配合检查点器使用 {{docs oss/python/langgraph/streaming}}。但套件在不传检查点器的情况下运行了 `tasks` 和 `debug`，两者依然各自产出了 6 个数据块（未配检查点器时，套件打印出的前 4 个 `debug` 块为 `task` 与 `task_result` 块，最后两个未打印）。本手册将该分歧记录为冲突 D124。`checkpoints` 模式未包含在本套件中，将在下一版补充，见[第 8.8 节](#s-limits-at-the-pin-and-what-comes-in-the-next-edition)。

## 同时启用多种模式 {#s-streaming-v1-v2-stream-events-v3-and-the-tools-mode-several-modes-at-once}

一旦传入一个模式列表，v1 的每个数据块都会变成 (模式名, 数据) 的二元组。原本只针对单一模式编写的消费代码在增加第二种模式后会立刻报错：

```listing
title: v1 下同时使用两种模式
source: capture/out/22-stream-messages.txt
lang: json
note: 套件打印了每个元组的模式、文本与所属节点，省略第 3 至第 14 块。
---
chunk 0:
{
  "mode": "messages",
  "chunk": "",
  "node": "model"
}

chunk 1:
{
  "mode": "messages",
  "chunk": "",
  "node": "model"
}

chunk 2:
{
  "mode": "updates",
  "nodes": [
    "model"
  ]
}
…
chunk 15:
{
  "mode": "updates",
  "nodes": [
    "model"
  ]
}
```

同一个节点的 `messages` 数据块会先于它的 `updates` 数据块到达，因为 LangGraph 必须等节点彻底执行完毕才能知道它写入了什么状态。

## v2 中的 StreamPart {#s-streaming-v1-v2-stream-events-v3-and-the-tools-mode-streampart-in-v2}

**StreamPart：** `stream(..., version="v2")` 产出的字典，固定包含三个键：`type`、`ns` 与 `data`。`type` 标明流式模式，`ns` 标明子图命名空间。

LangGraph 1.1 引入了 `version="v2"` {{docs oss/python/langgraph/streaming}}。无论传入一种模式还是多种模式，每个数据块都始终保持相同的三个键：

```listing
title: v2 中的单个 StreamPart
source: capture/out/24-stream-v2.txt
lang: json
note: 省略状态更新详情，套件额外打印了键名列表。
---
part 2:
{
  "type": "updates",
  "ns": [],
  "data": {
    "model": {
…
  "keys": [
    "data",
    "ns",
    "type"
  ]
}
```

调用 `invoke(..., version="v2")` 会返回一个包含 `value` 和 `interrupts` 的 `GraphOutput` 对象。旧的字典下标访问方式虽然还能用，但会触发弃用警告：

```listing
title: 对 GraphOutput 使用字典下标访问
source: capture/out/24-stream-v2.txt
lang: text
---
result['messages'] has 4 messages

warning LangGraphDeprecatedSinceV11: Accessing GraphOutput via `result[key]` is deprecated. Use `result.value` to access the output value directly, or `result.interrupts` for interrupts. Deprecated in LangGraph V1.1 to be removed in V3.0.
```

新代码请直接使用 v2。按 `part["type"]` 分发的消费循环，哪怕日后增加了新的流式模式或子图，也无需修改结构。[Figure](#fig-5-1b) 将三种版本的数据结构并列对比。

```figure
id: fig-5-1b
kind: comparison
title: 同一个工具结果在 v1、v2 与 v3 中的结构对比
claim: v1 会随模式数量改变数据结构，v2 始终输出固定的 type、ns 与 data，而 v3 则增加了 method 与递增序号 seq。
caption: 每一列代表一种流式 API。先看顶部的外层封装结构，再看内部承载的同一条工具结果。数据来自 capture/out/22-stream-messages.txt、capture/out/24-stream-v2.txt 与 capture/out/25-stream-events-v3.events.json。
```

## stream_events v3 事件流 {#s-streaming-v1-v2-stream-events-v3-and-the-tools-mode-stream-events-v3}

**GraphRunStream：** `stream_events(..., version="v3")` 返回的流对象。你可以直接迭代它获取原始事件，也可以读取它提供的类型化视图，如 `messages`、`values` 与 `output`。

LangChain 的流式文档页推荐在新应用中使用事件流 {{docs oss/python/langchain/streaming}}。在固定版本下它仍处于 Beta 阶段，调用时会发出警告：

```listing
title: stream_events v3 及其公开成员
source: capture/out/25-stream-events-v3.txt
lang: text
note: 成员列表仅截取其中五项。
---
warning LangChainBetaWarning: The v3 streaming protocol on Pregel is experimental.

public members of GraphRunStream:
[
  "abort",
…
  "messages",
  "output",
…
  "tool_calls",
  "values"
]

23 events
```

每个事件包含一个 `method`、一个带有命名空间与时间戳的 `params` 对象，以及一个递增序号 `seq`。本次运行中的那次工具调用对应两个 method 为 `tools` 的事件：

```listing
title: 一个 v3 原始事件示例
source: capture/out/25-stream-events-v3.events.json
lang: json
---
  {
    "type": "event",
    "method": "tools",
    "params": {
      "namespace": [],
      "timestamp": "<epoch-ms>",
      "data": {
        "event": "tool-started",
        "tool_call_id": "<uuid-2>",
        "tool_name": "add",
        "input": {
          "a": 2,
          "b": 3
        }
      }
    },
    "seq": 8
  },
```

一次模型调用会产生一组 `messages` 事件：`message-start`、`content-block-start`、若干增量、`content-block-finish` 与 `message-finish`。第一次模型调用包含 1 个类型为 `tool-call-delta` 的 `content-block-delta`（携带完整工具调用）；第二次包含 8 个类型为 `text-delta` 的增量（对应各段文本）。每步之后紧跟一个 `values` 事件。整次运行一共产生 23 个事件，对比 `messages` 模式下的 13 个块。

从 v1 或 v2 迁移代码到 v3 时，有三处差异会导致代码报错：

- `stream_events(version="v3")` 拒绝接收 `stream_mode` 参数并抛出 `TypeError`，因为 v3 自行构建固定集合的流模式。
- 同步调用 `stream_events(version="v2")` 会抛出 `NotImplementedError`，v1 与 v2 事件流必须使用 `astream_events`。
- `run.output` 中 AI 消息的 content 变成了标准内容块列表，且 `response_metadata` 中带有 `output_version` `v1`；而在 v1 和 v2 中，同一条消息的 content 是纯字符串。

```listing
title: run.output 中的最后一条消息
source: capture/out/25-stream-events-v3.txt
lang: json
---
  {
    "type": "AIMessage",
    "content": [
      {
        "type": "text",
        "text": "2 + 3 = 5.",
        "index": 0
      }
    ],
    "id": "lc_run--<uuid-5>",
    "response_metadata": {
…
      "model_provider": "ollama",
      "output_version": "v1"
    },
```

请统一使用 `message.text` 来读取此类消息的文本，它在两种格式下都能正常工作，详见[第 3.3 节](#s-messages-and-content-blocks)。

## tools 模式 {#s-streaming-v1-v2-stream-events-v3-and-the-tools-mode-the-tools-mode}

**工具事件（Tool event）：** `tools` 流式模式产出的单个事件，类型为 `tool-started`、`tool-output-delta` 或 `tool-finished`，均携带有 `tool_call_id`。

`StreamMode` 类型定义与 `stream` 的文档字符串都只列出了 7 种模式 {{code libs/langgraph/langgraph/types.py}}，但主循环其实还支持 `tools` 模式 {{code libs/langgraph/langgraph/pregel/main.py}}，而 LangGraph 流式文档页也漏掉了它 {{docs oss/python/langgraph/streaming}}。本手册将该缺失记录为冲突 D4。工具内部通过 `runtime.emit_output_delta` 发送进度增量：

```listing
title: 主动上报执行进度的工具
source: capture/s_stream.py
lang: python
---
@tool
def slow_sum(a: int, b: int, runtime: ToolRuntime) -> int:
    """Add two integers and report progress."""
    runtime.emit_output_delta({"partial": a})
    runtime.emit_output_delta({"partial": a + b})
    return a + b
```

```listing
title: tools 模式的输出事件
source: capture/out/26-stream-tools-mode.txt
lang: json
note: finished 事件仅展示前几行。
---
chunk 0:
{
  "event": "tool-started",
  "tool_call_id": "<uuid-1>",
  "tool_name": "slow_sum",
  "input": {
    "a": 2,
    "b": 3
  }
}

chunk 1:
{
  "event": "tool-output-delta",
  "tool_call_id": "<uuid-1>",
  "delta": {
    "partial": 2
  }
}
…
chunk 3:
{
  "event": "tool-finished",
  "tool_call_id": "<uuid-1>",
```

如果不启用 `tools` 模式，`emit_output_delta` 什么也不会产生：套件用 `updates` 模式流式运行同一个智能体时，只收到了三个节点更新块。在 v2 格式下，每个工具事件是 `type` 为 `tools` 的 StreamPart。

## 各流式 API 的投递延迟 {#s-streaming-v1-v2-stream-events-v3-and-the-tools-mode-delivery-delay-of-each-stream-api}

**投递延迟（Delivery delay）：** 在同一时钟下，从模型服务端发出某个 Token 到你的消费循环真正看到它的时间差。

**我们实测了** Mac（10 核、64 GiB 内存的 Apple M1 Max）上九种流式消费单个智能体的方式。Ollama 上的 Qwen3 4B 通过一个部署在 127.0.0.1 上的代理返回流式响应，代理会在透传每一行时打上时间戳。每种 API 运行 24 次生成约 80 个 Token（间隔约 32 毫秒）的文本回复，另运行 24 次包含一次工具调用和一句简短回答的任务。测试期间机器上同时运行着其他任务，平均负载在 1.4 至 6.2 之间。

九种 API 中有八种完全按照服务端发出的间隔逐个投递了 Token。文本回复的首 Token 中位投递延迟仅为 1.28 至 3.46 毫秒，最差 p95 也只有 7.63 毫秒；调用发出后请求在 3.8 至 10.5 毫秒内抵达代理。网络上有人声称 LangGraph 流式传输会给首 Token 带来 100 至 300 毫秒的延迟，这在我们的实测中并不成立，本手册将该不实说法记录为冲突 D211。

各封装层确实会消耗少量 CPU 时间，但不会造成肉眼可见的延迟。以下 CPU 耗时因机器存在并发负载仅作量级参考：输出 80 个 Token 时，普通 `openai` 循环消耗 63.4 毫秒 CPU，`ChatOpenAI.stream` 消耗 80.3 毫秒，经由智能体运行则消耗 102.3 至 140.4 毫秒；带一次工具调用和简短回答的运行在普通循环下消耗 20.1 毫秒，在智能体下消耗 41.0 至 49.0 毫秒。

工具调用对最终文本的延迟仅等于工具往返本身。Ollama 在单个块里发完工具调用，消费循环在发出后 1.9 至 9.4 毫秒就收到了它；紧接着第二次模型请求的首 Token 在发出后 1.74 至 3.69 毫秒即抵达循环。唯一的例外是 [figure](#fig-5-1c) 中标为玫瑰红的那一行。

```figure
id: fig-5-1c
kind: chart
title: 按流式 API 划分的每次运行首 Token 投递延迟
claim: 九种流式 API 中的八种在发出后约 2 毫秒内即投递首 Token，唯独先读推理的循环整整等待了 2,663 毫秒。
caption: 每一行对应一种流式 API，每个圆点代表 Qwen3 4B 生成 80 个 Token 的一次运行（每种 API 24 次，采用对数坐标）。短竖线为中位数，具体数值印在右侧。数据来自 capture/lab/summary/streaming-mac-real.json。
```

## 单条 v3 消息的多种投影 {#s-streaming-v1-v2-stream-events-v3-and-the-tools-mode-projections-of-one-v3-message}

**投影（Projection）：** 单条 v3 消息上的类型化视图（如 `message.text`、`message.reasoning` 或 `message.tool_calls`），各自迭代产出对应的增量。

Issue langchain#38484 报告了 v3 消费端会一次性突发收到整段最终答案的现象 {{issue langchain#38484}}，我们的实测稳定复现了它。诱发条件是循环读取投影的先后顺序，根因就在投影实现代码中。[figure](#fig-5-1c) 里的玫瑰红行正是按照该 issue 的写法，先读 `message.reasoning`，再读 `message.text`：

```listing
title: 先读推理再读正文的循环写法
source: capture/lab/T04-streaming-mac-real/t04_run.py
lang: python
---
    async def consume_messages(ms, label):
        async for message in ms:
            async for d in message.reasoning:
                pass
            async for d in message.text:
                rec.on_text(d, label)
```

哪怕 Qwen3 4B Instruct 根本不输出任何推理内容，推理投影循环依然要等到整条消息彻底结束才能退出，导致全部 80 个正文 Token 在最后同一瞬间涌出，中位延迟高达 2,663 毫秒。

## 为什么第二个投影会干等 {#s-streaming-v1-v2-stream-events-v3-and-the-tools-mode-why-the-second-projection-waits}

v3 流并没有后台线程，它是由读取端主动拉取驱动的。当 `message.text` 等投影自己的列表里没有新增量时，它的迭代器就会推进图运行直到下一个事件到达 {{code libs/core/langchain_core/language_models/chat_model_stream.py:247-269}} {{code libs/langgraph/langgraph/stream/run_stream.py:136-160}}。每个拉取到的事件都会被分发给所属消息的所有投影——也就是说，即使此时没人去读 `message.text`，文本增量依然会被塞进它的列表里。

投影迭代器只有在其自身被标记为完成时才会退出。但一条消息的三个投影全部在同一个位置——整条消息结束时——才被一起标为完成 {{code libs/core/langchain_core/language_models/chat_model_stream.py:1092-1094}}。推理内容块的关闭只会结束那个内容块，并不会结束 `message.reasoning` 迭代器 {{code libs/core/langchain_core/language_models/chat_model_stream.py:962-976}}。

因此，在最后一个正文 Token 抵达之前，推理循环根本不可能结束。在它干等的过程中，它把所有正文增量都替 `message.text` 拉进了列表；等整条消息一结束，后面的文本循环就在列表里一次性拿到了全部正文。[第 2.5 节](#s-where-each-stream-mode-comes-from)在源码层面跟踪了这条路径。

**我们实测了**这一成因：在 x86 服务器虚拟机上用开启推理模式的 Qwen3 8B 通过 `create_agent` 运行，三种同步 v3 循环各自交替运行 5 次。每次回复包含 211 个推理增量，接着 60 个正文增量。在 5 次运行中有 5 次，先读推理再读正文的循环在 0.1 毫秒内一次性收到了全部 60 个正文增量，而模型实际上花了 8.64 至 8.89 秒陆续发出它们。

由于机器存在并发负载，请将其视作时序顺序参考；下方 Mac 实测测得延迟为 4.0 至 8.5 秒。

而只遍历 `message.text` 的循环收到的每个增量中位延迟仅 0.7 毫秒、最大 4.9 毫秒；遍历每条消息原始事件的循环中位延迟同样为 0.7 毫秒、最大 0.9 毫秒。

**我们实测了** Mac 上开启推理模式的 Qwen3 8B 在五种异步 v3 循环下的表现（每种 5 次）。每次回复包含 763 个推理增量与 62 个正文增量。在 10 次运行中有 10 次，照搬文档顺序的循环以及 issue 中使用 `asyncio.gather` 的循环都是在 0.2 毫秒内扎堆收到全部 62 个正文增量，比第一个正文增量发出晚了 4.0 至 8.5 秒。而只读 `message.text` 的循环和读取原始事件的循环，每个正文增量至多在发出后 15.3 毫秒内就送达了。[Figure](#fig-5-1d) 把两种循环下 Qwen3 4B 的单次运行放到了时间轴上。

```figure
id: fig-5-1d
kind: timeline
title: 两种异步 v3 循环下每个 Token 的发出与收到时刻
claim: 先读推理的 v3 循环在 4,052 毫秒时一次性看到全部 80 个 Token，而只读文本的循环在 Token 发出时即刻收到。
caption: 上方一对为只迭代 message.text 的循环，下方一对为先读 message.reasoning 的循环。橄榄色刻度为 Ollama 上 Qwen3 4B 发出的时刻，其余刻度为循环看到 Token 的时刻。数据来自 capture/lab/summary/streaming-mac-real.json。
```

这个顺序问题对其余投影同样成立。在工具调用阶段，文档示例循环先读 `message.text` 再读 `message.tool_calls`。Ollama 在单个块里发完工具调用，Qwen3 4B 下文档循环在发出后中位耗时 7.9 毫秒才看到调用，异步版本是 9.4 毫秒，而普通循环只需 1.9 毫秒。

**我们实测了** Mac 上开启真推理模式（`ChatOllama` 搭配 Qwen3 4B 与 `reasoning=True`）的顺序影响，每种顺序 3 次。先读推理时，484 个推理增量实时流式到达，随后全部 103 个正文增量在最后一个推理增量结束后的 3,424 至 4,036 毫秒时于同一瞬间到达。而反过来先读正文时，正文实时流出，推理过程则拖到最后才一口气弹出。Qwen3 8B 在 5 次运行中表现完全相同：先读正文时，它的 763 个推理增量在最后于 2 毫秒内扎堆到达，滞后了 57 至 112 秒。

LangChain 流式文档页中的推理示例恰好就是先读 `message.reasoning`、再读 `message.text` {{docs oss/python/langchain/streaming}} {{docs oss/python/langchain/event-streaming}}——照抄这些示例跑推理模型时，答案要等整条消息彻底生成完才会突然蹦出来。而 LangGraph 文档页则明确建议，需要按到达顺序实时获取每个增量时应当读取原始事件 {{docs oss/python/langgraph/event-streaming}}。实验室里的原始事件循环正是这样写的，它在 [figure](#fig-5-1c) 中实现了逐个 Token 的实时流式输出：

```listing
title: 遍历原始 v3 事件的消费循环
source: capture/lab/T04-streaming-mac-real/t04_run.py
lang: python
---
def run_v3_raw(ctx, model, scenario, tag, rec):
    run = ctx["agent"].stream_events(inp(scenario, tag), version="v3")
    for ev in run:
        if ev.get("method") != "messages":
            continue
        data = ev["params"]["data"]
        e = data[0] if isinstance(data, (list, tuple)) else data
        if e.get("event") != "content-block-delta":
            continue
        d = e.get("delta", {})
        if d.get("type") == "tool-call-delta":
            rec.on_tool(1, "raw")
        elif d.get("type") == "text-delta":
            rec.on_text(d.get("text", ""), "raw")
```

它的首个工具调用增量在发出后 4.4 毫秒到达，正文则在发出后 2.4 毫秒到达。

## 应该这样写消费端 {#s-streaming-v1-v2-stream-events-v3-and-the-tools-mode-the-consumer-to-write}

请从以下两种写法中二选一：如果只需展示最终回答，请只读取 `message.text`；如果需要实时展示推理过程与最终回答，请直接遍历每条消息的原始事件并按 delta 类型分支处理，这样每个增量都会按模型发出的顺序实时送达界面。以下是前文 x86 运行所使用的循环代码：

```listing
title: 按到达顺序实时显示推理与正文的消费端
source: capture/lab/internals/05-streaming/run.py
lang: python
note: 省略了另外两个循环分支的代码。
---
    stream = agent.stream_events({"messages": [{"role": "user", "content": PROMPT_38484}]}, version="v3")
    for message in stream.messages:
…
            for ev in message:
                if ev.get("event") == "content-block-delta":
                    delta = ev.get("delta", {})
                    kind = "reasoning" if delta.get("type") == "reasoning-delta" else "text"
                    got.append((now(), kind, delta.get("reasoning") or delta.get("text")))
```

切勿先后读取同一条消息的两个投影，排在第二个读取的投影永远要等到整条消息结束。如前文工具阶段所示，这条规则对 `message.tool_calls` 同样成立。为每个投影各自起一个协程任务或许也是一种办法，但我们未做实测，已列入[第 8.8 节](#s-limits-at-the-pin-and-what-comes-in-the-next-edition)的待测清单。

关联到该 issue 的已关闭 PR #38533 在 `create_agent` 中向 `model_.invoke` 传递了运行配置 {{code libs/langchain_v1/langchain/agents/factory.py:1509}}。该改动完全没有触及投影逻辑，而且在同一个智能体里，只读文本和读取原始事件的循环早已能实时收到每个增量了。因此不要指望 `create_agent` 的改动会修好它。

## 真实模型如何流式输出工具调用 {#s-streaming-v1-v2-stream-events-v3-and-the-tools-mode-how-a-real-model-streams-a-tool-call}

`ChatOllama` 会在单个消息块里把整个工具调用连同其 ID 一并发送出来，其 `tool_call_chunks` 项将完整参数放进一个字符串，`index` 为 `null`，最后再发一个带有 `chunk_position="last"` 的空块收尾：

```listing
title: 携带完整工具调用的数据块
source: capture/out/27-stream-tool-call-chunks.txt
lang: json
note: 省略用量统计与元数据。
---
13 chunks, 1 with tool_call_chunks
…
      "tool_call_chunks": [
        {
          "name": "add",
          "args": "{\"a\": 2, \"b\": 3}",
          "id": "<uuid-2>",
          "index": null,
          "type": "tool_call_chunk"
        }
      ],
```

套件还曾要求模型在调用工具前先输出 `Let me add.`：结果先到达了 4 个文本块，然后是携带调用的数据块，最后是一个标记为 `last` 的空块。因此工具调用绝不会搭在标记为 last 的块上，v3 也顺利产出了对应的 `tool-call-delta`。而如果某个真实模型或模拟模型把参数拆分、并将最后一片放在标记为 `last` 的块上，该末尾片段在 v3 下就会丢失，正如[第 3.4 节](#s-tools-toolruntime-and-tool-errors)所演示的那样。

```takeaways
- 使用 version="v2" 并按 part["type"] 分发，以免新增模式改变数据块外形。
- 记住 messages 模式不仅产出模型 Token，也会产出 ToolMessage。
- 只有在真正需要检查点时才传入检查点器，因为 tasks 和 debug 模式没有检查点器也能正常工作。
- 在 stream_mode 中加入 "tools"，即可接收来自 emit_output_delta 的工具执行进度。
- 将 stream_events v3 视为 Beta 接口，并使用 message.text 来统一兼容两种内容格式。
- 务必在真实模型上测试流式输出，因为模拟模型无法代表真实工具调用的分块方式。
- 当 Token 必须实时抵达时，直接读取原始 v3 事件或每条消息仅读取一个投影。
- 切勿在同一循环里先读 message.reasoning 再读 message.text，因为所有投影都在整条消息结束时才完成。
- 在单机环境下，九种流式 API 中的八种首 Token 投递延迟都只有约 2 毫秒。
```

Sources: 捕获代码与输出 capture/s_stream.py, capture/out/21-stream-updates-values.txt, capture/out/22-stream-messages.txt, capture/out/23-stream-tasks-custom-debug.txt, capture/out/24-stream-v2.txt, capture/out/25-stream-events-v3.txt, capture/out/25-stream-events-v3.events.json, capture/out/26-stream-tools-mode.txt, capture/out/27-stream-tool-call-chunks.txt；源码位置 libs/langgraph/langgraph/types.py, libs/langgraph/langgraph/pregel/main.py 与 libs/langgraph/langgraph/pregel/_tools.py（langgraph 1.2.22）；libs/partners/ollama/langchain_ollama/chat_models.py（langchain-ollama 1.1.0）；实验记录 capture/lab/summary/streaming-mac-real.json, capture/lab/T04-streaming-mac-real/real_text-per-run.jsonl, capture/lab/T04-streaming-mac-real/real_tool-per-run.jsonl, capture/lab/T04-streaming-mac-real/03-iso38484-qwen3-8b.jsonl, capture/lab/T04-streaming-mac-real/real_text-runs-excerpt.jsonl, capture/lab/T04-streaming-mac-real/real_text-server-excerpt.jsonl, capture/lab/T04-streaming-mac-real/t04_run.py, capture/lab/T04-streaming-mac-real/t04_stream_server.py, capture/lab/T04-streaming-mac-real/t04_iso_real.py；capture/lab/summary/streaming-mac.json, capture/lab/T04-streaming-mac/reasoning-ollama-runs.jsonl；capture/lab/internals/05-streaming/run.py, capture/lab/internals/05-streaming/trace.txt, capture/lab/internals/05-streaming/v3_38484.json；libs/core/langchain_core/messages/ai.py, libs/core/langchain_core/language_models/_compat_bridge.py 与 libs/core/langchain_core/language_models/chat_model_stream.py（langchain-core 1.8.0）；libs/langgraph/langgraph/stream/run_stream.py（langgraph 1.2.22）；libs/langchain_v1/langchain/agents/factory.py（langchain==1.5.0）；issue langchain#38484 及拉取请求 #38533；docs.langchain.com（文档提交 04d4d4a：oss/python/langgraph/streaming, oss/python/langchain/streaming, oss/python/langchain/event-streaming, oss/python/langgraph/event-streaming）。
