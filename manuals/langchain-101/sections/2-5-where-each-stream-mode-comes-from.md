# 各流式模式的源码出处与 v3 投影缓冲区

> 每条消息只读取一个 v3 投影，或者直接读取原始事件：先读取推理（Reasoning）再读取正文（Text）的循环会导致推理模型的最终回答延迟 8.8 至 9.0 秒才出现。

你把对话界面切换到了推理模型，并改用 `stream_events(version="v3")`。思考过程实时流式输出了半分钟。随后在经历了长达整个回答生成时间的静默停顿后，最终答案突然一整块地弹了出来。然而你的服务端日志明明显示模型是逐个 Token 返回回答的。实际上这些 Token 一直在你的进程里，只是被存进了你不知道的缓冲区中。

读完本节后，你将能够指出产出每一种流式模式的具体函数，以及它在超步中的触发时机。你还可以从源码层面解释 issue langchain#38484 的成因，并写出一个在 Token 到达时即刻展示的 v3 消费端。

## 一条队列，七种模式，六个生产者 {#s-where-each-stream-mode-comes-from-one-queue-seven-modes-six-producers}

`stream()` 的所有流式模式都会写入同一条队列。主循环在各个任务完成间隙不断排空这条队列，v2 格式则把每条数据包装为包含 `type`、`ns` 与 `data` 的 `StreamPart` {{code libs/langgraph/langgraph/pregel/main.py:4436-4449}}。我们记录了每条数据入队瞬间的调用栈：

| 模式 | 生产者 | 触发时机 |
|---|---|---|
| `checkpoints`, `debug` | `_prepare_tasks_and_emit_checkpoint` {{code libs/langgraph/langgraph/pregel/_loop.py:806-809}} | 下一个超步开始时 |
| `tasks` | `tick` {{code libs/langgraph/langgraph/pregel/_loop.py:697-699}} | 规划任务时，以及每个任务返回结果时 |
| `updates` | `put_writes`，随后 `output_writes` {{code libs/langgraph/langgraph/pregel/_loop.py:563-565}} | 每个任务完成时 |
| `values` | `after_tick` {{code libs/langgraph/langgraph/pregel/_loop.py:743-745}} | 更新阶段结束后 |
| `messages` | `StreamMessagesHandler.on_llm_new_token` {{code libs/langgraph/langgraph/pregel/_messages.py:175-188}} | 每个模型 Token 到达时（通过回调） |
| `custom` | `stream_writer` 闭包 {{code libs/langgraph/langgraph/pregel/main.py:2954-2967}} | 你的代码调用写入器时 |

实践中有两行最为关键：`updates` 按任务到达，因此较慢的并行任务不会阻塞快任务的更新；而 `values` 必须等待整个超步全部完成。在 x86 服务器虚拟机上开启全部模式运行一次 `create_agent`（使用 Qwen3 4B），输出顺序如下：

```listing
title: 单次智能体运行中按时间排列的各类流式事件
source: capture/lab/internals/05-streaming/trace.txt
lang: text
note: 仅展示首个 model 步骤末尾、tools 步骤以及回答起始部分，其余运行输出已省略。
---
     1894.5 ms  messages    AIMessageChunk chunk text='' node=model step=1
     1894.6 ms  messages    AIMessageChunk chunk text='' node=model step=1
     1894.6 ms  updates     keys=['model']
     1894.6 ms  tasks       result model
     1894.6 ms  debug       type=task_result step=1
     1895.5 ms  values      2 messages
     1895.5 ms  checkpoints step=1 next=['tools']
     1895.5 ms  debug       type=checkpoint step=1
     1895.5 ms  tasks       start tools
     1895.5 ms  debug       type=task step=2
     1899.6 ms  custom      {'progress': 'looking up Paris'}
     1899.6 ms  messages    ToolMessage chunk text='Paris: sunny' node=tools step=2
…
     2658.7 ms  messages    AIMessageChunk chunk text='The' node=model step=3
     2726.1 ms  messages    AIMessageChunk chunk text=' weather' node=model step=3
```

第一个 model 步骤耗时 1.89 秒且未流式输出文本，因为它的回复是一次工具调用；tools 步骤耗时 4.5 毫秒；随后的最终回答大约每 67 毫秒流式吐出一个 Token。这些时间来自有负载虚拟机上的单次运行，请关注事件顺序而非绝对耗时。[Figure](#fig-2-5) 将每种模式标注在了运行各阶段的时间轴上。

```figure
id: fig-2-5
kind: timeline
title: 单次智能体运行中各流式模式的产出位置
claim: updates、messages 和 custom 在任务执行期间产出，values 在更新阶段之后产出，而 checkpoints 直到下一个超步开始时才产出。
caption: 横轴为单次 create_agent 运行自启动起经过的毫秒数，分为三段局部放大区间（中间省略折叠）。每一行对应一种流式模式，每条竖线代表一个产出条目。阴影区为 tools 超步，上方标签标明各 model 步骤，编号对应横轴下方注释。数据来自 capture/lab/internals/05-streaming/trace.txt。
```

## v3 流由读取端按需拉取 {#s-where-each-stream-mode-comes-from-the-v3-stream-is-pulled-by-the-reader}

`stream_events(version="v3")` 并不启动后台线程，它只在读取端索要下一项时才推进图运行。像 `message.text` 这样的投影对象内部维护着一个增量（Delta）列表和一个游标。当游标到达列表末尾时，迭代器会调用 `_request_more`，推动图继续执行直到有新事件抵达 {{code libs/core/langchain_core/language_models/chat_model_stream.py:247-269}} {{code libs/langgraph/langgraph/stream/run_stream.py:136-160}}。只有当投影被标记为完成时，迭代器才会结束。

每拉取到一个事件，它会被分发给所属消息的所有投影。也就是说，哪怕当时还没有任何代码读取 `message.text`，文本增量也会被悄悄放进它的列表里。

## langchain#38484 的成因 {#s-where-each-stream-mode-comes-from-the-cause-of-langchain-38484}

Issue langchain#38484 报告了 v3 消费端会一次性突发收到整段最终回答的现象 {{issue langchain#38484}}。[第 5.1 节](#s-streaming-v1-v2-stream-events-v3-and-the-tools-mode)在本地复现了这一问题，源码直接解释了原因。

一条消息的三个投影全部都在同一个位置——整条消息彻底结束时——才被标记为完成 {{code libs/core/langchain_core/language_models/chat_model_stream.py:1092-1094}}。推理内容块的结束只会定型该内容块本身，并不会结束 `message.reasoning` 迭代器 {{code libs/core/langchain_core/language_models/chat_model_stream.py:962-976}}。因此下面这段代码在最后一个正文 Token 到达之前，根本无法跳出第一个 `for` 循环：

```listing
title: 捕获测试使用的三种消费端循环
source: capture/lab/internals/05-streaming/run.py
lang: python
---
    for message in stream.messages:
        if pattern == "reasoning_then_text":
            for d in message.reasoning:
                got.append((now(), "reasoning", d))
            for d in message.text:
                got.append((now(), "text", d))
        elif pattern == "text_only":
            for d in message.text:
                got.append((now(), "text", d))
        elif pattern == "raw_events":
            for ev in message:
                if ev.get("event") == "content-block-delta":
                    delta = ev.get("delta", {})
                    kind = "reasoning" if delta.get("type") == "reasoning-delta" else "text"
                    got.append((now(), kind, delta.get("reasoning") or delta.get("text")))
```

当推理循环还在空等完成信号时，它实际上在后台把所有文本增量一个个拉进了 `message.text` 的列表里。等整条消息终于结束，第二个循环才在里面一次性发现全部文本增量。

**我们实测了**这三种循环（x86 服务器虚拟机，开启推理模式的 Qwen3 8B，经由 `create_agent`，每种循环交替运行 5 次）。发送时间取自 Ollama HTTP 流将片段交给 LangChain 的时刻。每次运行产出 211 个推理增量，随后产出 60 个文本增量：

```listing
title: 三种循环各自的第 0 次运行记录
source: capture/lab/internals/05-streaming/trace.txt
lang: text
---
  run 0 reasoning_then_text  emitted r/t=211/60 received r/t=211/60 text emit [31688.1, 40330.7] spread 8642.6 ms; text receive [40474.7, 40474.8] spread 0.1 ms; text lag median/max [4635.1, 8786.6]; reasoning lag median/max [0.7, 7.0]
  run 0 text_only            emitted r/t=211/60 received r/t=0/60 text emit [32307.5, 41001.4] spread 8693.9 ms; text receive [32308.2, 41002.2] spread 8694.0 ms; text lag median/max [0.7, 4.6]; reasoning lag median/max None
  run 0 raw_events           emitted r/t=211/60 received r/t=211/60 text emit [32819.0, 42027.1] spread 9208.1 ms; text receive [32819.8, 42027.8] spread 9208.0 ms; text lag median/max [0.7, 0.9]; reasoning lag median/max [0.7, 4.0]
```

在 5 次测试中，有 5 次先读推理再读文本的循环都是在 0.1 毫秒内扎堆收完了全部 60 个文本增量，而模型实际上是在 8.6 至 8.9 秒间陆续发完它们的。由于虚拟机有负载，请重点看时序关系；第 5.1 节中的 Mac 数据测得该延迟为 4.0 至 8.5 秒。

该循环的推理增量倒是实时到达的。纯文本循环接收文本的中位延迟为 0.7 毫秒、最大延迟 4.9 毫秒（统计 300 个增量）；原始事件循环的中位延迟同样为 0.7 毫秒、最大延迟 0.9 毫秒。[Figure](#fig-2-5b) 将三种循环第 0 次运行的时间点画在了同一根时间轴上。

```figure
id: fig-2-5b
kind: timeline
title: 三种 v3 消费循环下文本增量的发送与接收时刻
claim: 先读推理的循环在首次发送 8.8 秒后才一次性收到全部 60 个文本增量，而另外两种循环在 5 毫秒内实时收到每一个增量。
caption: 每两行对应一种循环（取 5 次中的第 0 次运行）。橄榄色刻度为模型发出时刻，下方刻度为循环收到增量的时刻。玫瑰红区域标出了文本被积压等待的区间。推理部分发生在图示时间段之前。数据来自 capture/lab/internals/05-streaming/v3_38484.json 与 capture/lab/internals/05-streaming/trace.txt。
```

关联到该 issue 的一个已关闭 PR #38533 曾在 `create_agent` 中把运行配置传给了 `model_.invoke` {{code libs/langchain_v1/langchain/agents/factory.py:1509}}。该改动并未触及上述投影机制。在同一个智能体上，纯文本循环和原始事件循环本来就能实时收到每个增量，说明模型回调无需该改动就已经顺利通向流中。

## 应该这样写消费端 {#s-where-each-stream-mode-comes-from-the-consumer-to-write}

请从以下两种写法中二选一。如果只需要展示最终回答，请只读取 `message.text`。如果需要同时实时展示推理过程与最终回答，请直接遍历每条消息的原始事件并按 delta 类型分发，就像上面 `raw_events` 分支那样。这样每个增量就会按照模型发出的顺序实时到达你的界面。

切勿在同一个循环里先后读取同一条消息的两个投影。[第 5.1 节](#s-streaming-v1-v2-stream-events-v3-and-the-tools-mode)实测表明，这条规则对 `message.tool_calls` 同样适用：任何排在第二个读取的投影，都会被迫一直等到整条消息彻底结束。

```takeaways
- 需要单个任务刚完成就拿到结果时用 updates，需要完整状态快照时用 values。
- 对每条消息只读一个 v3 投影，或者直接迭代原始事件并按 delta 类型分发。
- 绝对不要在同一个循环里先遍历 message.reasoning 再遍历 message.text。
- 不要指望修改 create_agent 来修复 langchain#38484，根因在于投影本身的结束时机。
```

Sources: 轨迹与实验记录 capture/lab/internals/05-streaming/trace.txt, capture/lab/internals/05-streaming/run.py, capture/lab/internals/05-streaming/v3_38484.json, capture/lab/internals/common/real.py；源码位置 libs/langgraph/langgraph/pregel/main.py, libs/langgraph/langgraph/pregel/_loop.py, libs/langgraph/langgraph/pregel/_messages.py 与 libs/langgraph/langgraph/stream/run_stream.py（langgraph 1.2.22）；libs/core/langchain_core/language_models/chat_model_stream.py（langchain-core 1.8.0）；libs/langchain_v1/langchain/agents/factory.py（langchain==1.5.0）；issue langchain-ai/langchain#38484 及拉取请求 #38533。
