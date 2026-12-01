# 上下文工程与摘要压缩

> 线程每推进一轮都在增长，因此每次模型调用的提示词都会变长、每个检查点都会变大，直到你对消息进行裁剪或摘要，并以增量（Delta）形式存储它们。

你的助手在上线第一个小时响应迅速。但在同一线程上聊了几十轮之后，每次回复都越来越慢，模型账单水涨船高，数据库的膨胀速度甚至比账单还快。这并不是哪里出故障了，而是智能体在每次调用时都会把整个线程发送给模型，检查点器也会在每一步把整个线程保存下来。

读完本节后，你将能够决定模型每次收到哪些内容、配置摘要触发条件，并能预估长线程的存储增长规模。

## 模型会收到什么 {#s-context-engineering-and-summarization-what-the-model-receives}

**上下文工程（Context engineering）：** 决定每次调用时传给模型哪些内容的工程选择，包括哪些消息、哪些工具以及哪些指令。

**上下文窗口（Context window）：** 模型单次调用所能接收的最大 token 数，输入与输出合并计算。

[第 5.2 节](#s-checkpointers-and-threads)展示了每次调用都会收到线程中的全部消息。官方文档的 short-term memory 页面列出了三种控制列表长度的方式：裁剪消息、删除消息以及生成摘要 {{docs oss/python/langchain/short-term-memory}}。这三种方式都必须遵守[第 3.4 节](#s-tools-toolruntime-and-tool-errors)中的约束：每个工具调用对应一条 `ToolMessage`，而且绝不能让 `ToolMessage` 孤立存在。

## trim_messages {#s-context-engineering-and-summarization-trim-messages}

**trim_messages：** `langchain_core.messages` 中的一个函数，按 token 预算保留消息列表的前几条或最后几条。它只修改传给模型的消息列表，状态本身保持原样。

捕获套件将[第 3.3 节](#s-messages-and-content-blocks)中的五条消息按 3 个 token 的预算进行裁剪，这里将 `len` 作为 token 计数器，因此每条消息算作 1 个 token：

```listing
title: trim_messages 保留最后三条消息
source: capture/out/02-messages.txt
lang: json
note: token 用量字段已节略。
---
max_tokens=3, token_counter=len:
[
  {
    "type": "SystemMessage",
    "content": "You are terse."
  },
  {
    "type": "ToolMessage",
    "content": "5",
    "name": "add",
    "tool_call_id": "call_1",
    "status": "success"
  },
  {
    "type": "AIMessage",
    "content": "The sum is 5.",
…
]
```

这个结果保留了 `call_1` 的 `ToolMessage`，却丢弃了发起该调用的 AI 消息，大多数模型提供商会直接拒绝这种请求。传入 `start_on="human"` 后，裁剪器会一直丢弃消息直到遇到人类消息为止；由于最后两条消息里没有人类消息，最终只剩下了系统消息。裁剪时务必按完整轮次保留，并检查系统消息之后的第一条消息是否合法。

## SummarizationMiddleware {#s-context-engineering-and-summarization-summarizationmiddleware}

**摘要消息（Summary message）：** 由 `SummarizationMiddleware` 写入以替代旧消息的一条人类消息，正文以 `Here is a summary of the conversation to date:` 开头，且带有 `lc_source` 标记 `summarization`。

当触发器满足条件时，`SummarizationMiddleware` 会调用另一个模型对旧消息进行摘要，同时保留最新消息。捕获套件配置了 `trigger=("messages", 6)` 与 `keep=("messages", 2)`，并传入了七条消息：

```listing
title: 生成摘要后的状态
source: capture/out/10-mw-summarization.txt
lang: json
note: 摘要文本在首节之后截断，最后两条消息的 ID 已节略。
---
  {
    "type": "HumanMessage",
    "content": "Here is a summary of the conversation to date:\n\n## SESSION INTENT  \nCalculate the sum of two numbers provided by the user.…",
    "id": "<uuid-1>",
    "additional_kwargs": {
      "lc_source": "summarization"
    }
  },
  {
    "type": "AIMessage",
    "content": "The sum is 9.",
…
  {
    "type": "HumanMessage",
    "content": "Now 1 + 1?",
```

主智能体模型随后只收到了三条消息：摘要、上一次回答以及新问题。它调用 `add` 计算 1 加 1，并回答 `The sum is 2.`。

由于摘要本身也是模型输出，它完全可能出错。在这个例子中，摘要模型只看到了前五条旧消息，于是它在摘要里声称 4 + 5 没有得到回答，甚至编造了一个从未执行过的 `add` 调用——只因真正包含答案 `The sum is 9.` 的消息位于被保留的最后两条中，不在摘要模型的视野之内。该中间件直接替换了状态里的消息列表，后续轮次都会从这份摘要接着往下走。

如果不设置 `trigger`，该中间件永远不会触发摘要。官方文档的 built-in middleware 页面对此有相同说明 {{docs oss/python/langchain/middleware/built-in}}；捕获套件在不设触发器时，模型收到了全部七条消息。请务必设置触发条件。`keep` 的默认值为 `("messages", 20)`。第 4 部分介绍了 `ContextEditingMiddleware`，它可以在不做摘要的情况下直接清理旧的工具结果。

## 真实模型上的长对话线程 {#s-context-engineering-and-summarization-a-long-thread-on-a-real-model}

**我们实测了**长对话线程的表现：环境为 32 vCPU、48 GiB 内存的 x86 服务器虚拟机，使用 `create_agent`、基于 PostgreSQL 16.15 的 `PostgresSaver` 与默认持久性模式。模型选用运行在 CPU Ollama 上的 Qwen3 4B（温度 0、随机种子 42、上下文长度 8192 token），摘要模型也使用同一模型。

每种配置都在单个线程上运行一次 200 轮的长对话：第 1 到第 5 轮给出五个事实，其余轮次在纯文本回答、单次 add 调用与两次并行 add 调用之间循环。每隔 25 轮，脚本会在线程分叉上提问五个关于这五个事实的回忆问题，因此这些探测问题不会进入主线程本身。脚本为每种配置分配了约 70 分钟的限时。

| 配置方案 | 摘要次数 | 无摘要调用 / 含摘要调用的轮次 p50 | 最大提示词长度 | 加法轮次正确数 | 五个事实的召回率 | 线程占用空间 |
|---|---|---|---|---|---|---|
| 无摘要 | 0 | 7.4 s；第 88 轮起升至 308 到 621 s | 8,191 token（打满上下文） | 59 中 59 | 至第 75 轮为 5 中 5；第 94 轮后 4 题为 4 中 0，第 5 题报 HTTP 400 | 第 90 轮时为 20.52 MB |
| `("messages", 60)`，保留 7 | 13 | 5.5 s / 55.2 s | 2,146 token | 130 中 126 | 全部 8 次探测均为 5 中 5 | 第 200 轮时为 12.42 MB |
| `("tokens", 6000)`，保留 1,500 token | 4 | 7.5 s / 108.4 s | 5,985 token | 130 中 130 | 至第 50 轮为 5 中 5；第 75 轮起 5 中 0 | 第 200 轮时为 38.00 MB |
| `("messages", 20)`，保留 1 | 39 | 5.4 s / 57.3 s | 1,219 token | 130 中 103：129 次算对和，26 次跳过了工具 | 至第 75 轮为 5 中 5，之后缺暗号为 5 中 4 | 第 200 轮时为 6.40 MB |

[图](#fig-5-5)按每 25 轮一个区间的形式展示了各区间的中位数耗时。在没有摘要的情况下，中位轮次耗时从第 1–25 轮的 4.7 s 增长到第 51–75 轮的 11.2 s；到第 88 轮时，提示词触及 8,192 token 上限。此后，在这颗 CPU 上每次模型调用都耗时约 300 s，几乎全花在读取提示词上；单轮耗时达到 308 到 621 s，并在第 94 轮后因超时停止。

在此期间 Ollama 默默截断了提示词中最旧的部分且没有报错，加法计算依然正确，但在最后一个检查点上的四道回忆探针全部回答“不知道”，第五道则直接返回 HTTP 400 报错：`request (8192 tokens) exceeds the available context size (8192 tokens)`。

启用触发器后，普通轮次的中位耗时稳定在 5.4 到 7.5 s 之间；包含摘要调用的轮次中位耗时为 55 到 108 s，因为摘要本身就是针对旧消息多发起了一次模型调用（摘要调用本身的中位耗时就占了 44 到 85 s）。而 LangChain、LangGraph 与 Postgres 本身在单轮中的中位总开销只有 18.9 到 24.7 ms。

摘要确实会丢失事实。6,000 token 触发器在第 65 轮首次触发摘要，从第 75 轮起的 6 次探测里，模型把五个事实忘得一干二净。20 消息触发器从第 100 轮起丢失了暗号。60 消息触发器则在全部 8 次探测中完整保住了全部五个事实。在信任某个触发配置前，务必先测试你的摘要能保留什么。

在所有配置中，工具消息都保持了成对关系：在全部 1,143 次模型请求中，出现孤立 `ToolMessage`（缺少对应工具调用）的次数为 0（x86 服务器虚拟机上的 Qwen3 4B）。issue #38352 曾报告摘要后会出现此类孤立消息，但在我们的运行中并未复现。

```figure
id: fig-5-5
kind: chart
title: Qwen3 4B 在 200 轮对话中启用与禁用摘要时的单轮耗时
claim: 不启用摘要时上下文在第 88 轮写满，随后每轮耗时 5 到 10 分钟；启用触发器后各区间中位数保持在 4.4 到 9.2 秒。
caption: 每个圆点代表单次运行中每 25 轮的耗时中位数，每种配置运行一次。空心圆圈代表无摘要组在提示词写满上下文之后的单轮耗时。阴影带覆盖同一 25 轮区间内的第 10 至第 90 百分位。纵轴采用对数刻度。数据源自 capture/lab/summary/long-threads-x86-real.json。
```

即便开启了摘要，线程占用的存储空间仍然在增长。所有历史检查点都依然留在 Postgres 中，因此存储几乎呈线性上升：60 消息触发器组从第 100 轮的 5.98 MB 涨到第 200 轮的 12.42 MB；6,000 token 触发器组则从 17.58 MB 涨到 38.00 MB。摘要限制的是模型收到的数据，而不是检查点器保存的数据。

## 检查点增长与 DeltaChannel {#s-context-engineering-and-summarization-checkpoint-growth-and-deltachannel}

普通消息通道会在每一个检查点里保存完整列表，因此一个走过 n 步的线程大约会存下 n 的平方除以 2 条消息。

**DeltaChannel：** `langgraph.channels.delta` 中的一种通道类型，每步只保存新增写入，并定期保存一次完整快照。默认每当通道累计更新 100 次（由 `snapshot_frequency` 控制）或每 5,000 步（以先到者为准）保存一次完整快照 {{code libs/langgraph/langgraph/channels/delta.py:50-64}}。该特性在当前固定版本中处于 beta 阶段。

实验图通过三种方式声明了它的消息通道：

```listing
title: 普通通道与两种 DeltaChannel 配置
source: capture/lab/T03-checkpoint-cost-x86/t03_ckpt.py
lang: python
---
    if mode == "plain":
        ann = add_messages
    elif mode == "delta100":
        ann = DeltaChannel(_messages_delta_reducer, snapshot_frequency=100)
    else:
        ann = DeltaChannel(_messages_delta_reducer, snapshot_frequency=1000)

    class S(TypedDict):
        messages: Annotated[list, ann]
        n: int
```

`_messages_delta_reducer` 是 `langgraph.graph.message` 中 `add_messages` 的增量版本；由于其名称以 `_` 开头，在当前固定版本中仍属于私有接口。

**我们实测了**检查点开销：环境为 x86 服务器虚拟机，使用 `durability="sync"`，每步写入一条 400 字符的消息，每次运行使用一个线程。我们在 `InMemorySaver`、`SqliteSaver` 和 `PostgresSaver` 上对 10、100 和 1,000 步各跑了 3 轮，对 5,000 步跑了 1 轮。在 Postgres 上，普通线程在 10 步时占 0.05 MB，100 步时占 3.08 MB，1,000 步时飙升至 292.58 MB，到 5,000 步时达到惊人的 7,289.37 MB。

改用 `DeltaChannel` 且每 100 步保存一次快照后，5,000 步线程只占 81.2 MB；每 1,000 步保存一次快照时更降到 15.7 MB。从 1,000 步开始，普通线程在三种保存器上的体积差异都在 0.05% 以内。[图](#fig-5-5b)绘制了全部运行数据。

```figure
id: fig-5-5b
kind: chart
title: 普通通道与 DeltaChannel 随步数增长的线程存储占用
claim: 5,000 步后普通消息通道占用 7,289 MB，而每 100 步和每 1,000 步快照一次的 DeltaChannel 分别只占 81 MB 与 16 MB。
caption: 横纵轴均采用对数刻度。每个圆点代表 PostgresSaver 上的一次运行，10 至 1,000 步各运行 3 次，5,000 步运行 1 次。数据源自 capture/lab/summary/checkpoint-cost-x86.json。
```

普通线程的写入耗时也随之攀升：Postgres 上最后 10 步的中位 `put` 耗时从 10 步时的 2.88 ms 增长到了 5,000 步时的 148.65 ms；而两种 `DeltaChannel` 配置都稳定在 1.02 到 1.18 ms 之间。

读取耗时则呈相反趋势。在 Postgres 上的 1,000 步线程中，普通线程调用 `get_state` 耗时 29.28 到 31.8 ms，而 `DeltaChannel` 为 43.24 到 65.61 ms（均为每次运行连续三次读取中的最佳值），因为增量通道需要从上一次快照开始重放后续写入以重建完整列表。[第 2.6 节](#s-checkpoint-growth-and-the-cost-of-a-superstep)在 `SqliteSaver` 的真实智能体上也测得了相同方向的结果，只是量级更小：经过 100 个往返后，`DeltaChannel` 读取耗时 2.76 ms，而普通通道为 2.59 ms。

官方文档的 pregel 页面为 `DeltaChannel` 列出了两条铁律 {{docs oss/python/langgraph/pregel}}：不要把已经持久化过的通道在普通通道和增量通道之间切换，因为两者的检查点编码格式不同；也不要把使用过 `DeltaChannel` 的线程迁移回早于 1.2 版本的 LangGraph，因为旧版本无法识别增量格式。issue #7714 曾试图衡量检查点的 token 开销，但维护者关闭了该 issue，因为检查点本身并不会发给模型 {{issue 7714}}。我们的实测数据印证了这一点：检查点消耗的是存储空间与读写时间，而上下文消耗的才是 token。

```takeaways
- 务必为 SummarizationMiddleware 设置 trigger，因为默认情况下它永远不会生成摘要。
- 按完整对话轮次裁剪消息，并检查不能让 ToolMessage 出现在系统消息之后的第一位。
- 如果不对上下文设限，单轮耗时必然随线程增长而不断变长。
- 将摘要触发阈值设置在模型上下文窗口之下，因为写满上下文时模型可能静默截断并最终报错拒绝。
- 用召回探针测试摘要到底保留了什么，因为摘要会丢失具体事实。
- 长消息通道应当选用 DeltaChannel，并在线程整个生命周期内保持通道类型不变。
- 自行清理过期检查点，因为摘要并不会缩小检查点器体积；使用 DeltaChannel 时需保留最新快照及其后的写入，或先保存一次完整快照。
```

Sources: capture/s_start.py, capture/s_middleware.py, capture/out/02-messages.txt, capture/out/10-mw-summarization.txt; capture/lab/summary/long-threads-x86-real.json, capture/lab/summary/checkpoint-cost-x86.json, capture/lab/summary/checkpoint-reads-x86.json, capture/lab/T10-long-threads-x86-real/01-turns-none.jsonl, capture/lab/T10-long-threads-x86-real/01-turns-msgs60_keep7.jsonl, capture/lab/T10-long-threads-x86-real/01-turns-tok6000_keep1500.jsonl, capture/lab/T10-long-threads-x86-real/01-turns-msgs20_keep1.jsonl, capture/lab/T10-long-threads-x86-real/02-none-probe-after-deadline.log, capture/lab/T10-long-threads-x86-real/t10r_long.py, capture/lab/T03-checkpoint-cost-x86/01-steps.jsonl, capture/lab/T03-checkpoint-cost-x86/02-steps-5000.jsonl, capture/lab/T03-checkpoint-cost-x86/t03_ckpt.py; libs/langchain_v1/langchain/agents/middleware/summarization.py 与 libs/core/langchain_core/messages/utils.py（langchain==1.5.0）; libs/langgraph/langgraph/channels/delta.py 与 libs/langgraph/langgraph/graph/message.py（langgraph 1.2.22）; docs.langchain.com（docs 提交 04d4d4a：oss/python/langchain/short-term-memory、oss/python/langchain/middleware/built-in、oss/python/langgraph/pregel）; GitHub issues langchain-ai/langchain#38352 与 langchain-ai/langgraph#7714。
