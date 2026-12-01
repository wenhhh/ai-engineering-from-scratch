# 检查点体积膨胀、DeltaChannel 与超步开销

> 在真实智能体运行中，框架自身耗时不到总时间的千分之五，而 100 次工具调用产生的检查点却膨胀到了 10 MB，因此优化精力请花在字节数上。

你的智能体在同一个线程上逐页读取一份长文档，总共发起了 100 次工具调用。整段对话的所有消息加起来大约只有 110 KB，但 SQLite 数据库文件为了这一个线程却占用了 10.1 MB。没有任何代码主动写入过 10 MB 数据，真正写入这么多数据的是保存器在每个超步上把整段对话反复保存了一遍又一遍。

读完本节后，你将能够根据步数与保存器类型估算一个线程的存储体积。你还可以权衡普通消息通道与 `DeltaChannel`，并说出循环本身相对于模型耗时的真实开销。

## 每个检查点都会存下整份列表 {#s-checkpoint-growth-and-the-cost-of-a-superstep-every-checkpoint-holds-the-whole-list}

`SqliteSaver.put` 会把包含所有通道值的完整检查点序列化进单行记录 {{code libs/checkpoint-sqlite/langgraph/checkpoint/sqlite/__init__.py:433-449}}。它虽然收到了标明哪些通道发生变化的 `new_versions` 参数，但根本没有使用它。

`InMemorySaver.put` 倒是使用了该参数：它为每个发生变化的通道单独存储一个以通道名和版本号为键的 Blob {{code libs/checkpoint/langgraph/checkpoint/memory/__init__.py:455-457}}，从而避免了重复保存未变化的通道。但在智能体中，`messages` 在几乎每一个超步都会变化，因此每次新存的 Blob 依然是迄今为止的整份消息列表。

一个每步新增 1 条消息、共 n 个超步的线程，会依次存入 1、2、3 直到 n 条消息。这个总和随 n 的平方增长。

**我们实测了**这一增长规律（x86 服务器虚拟机，每种保存器运行一次 `create_agent`，使用 Qwen3 4B 与 16,384 Token 上下文）。工具 `read_page` 每次返回一页内容并给出下一页的游标，迫使模型每轮发起一次工具调用。每次运行恰好完成 100 次工具往返、101 次模型调用与 203 个超步，并以 `DONE` 结束。由于模型几乎占用了全部时间，且各保存器在有负载虚拟机上仅运行一次，这里不比较具体耗时：

```listing
title: 100 次真实工具往返期间的检查点体积增长
source: capture/lab/internals/09-growth/trace.txt
lang: text
note: 仅保留 SqliteSaver 与 InMemorySaver 输出块中的体积统计行。
---
   checkpoint rows=203 total bytes=10132489; row bytes at #1, #50, #100, #150, #200: [689, 25072, 49512, 74045, 98637]; largest 99390; mean 49914
   writes rows=403 bytes=111623 (messages channel 98824); checkpoints + writes = 10244112 bytes; checkpoints / writes = 90.8
…
   InMemorySaver: 203 checkpoints (118969 bytes without channel values); blobs 606 entries, 10002635 bytes, of which messages 9989570 bytes in 202 versions; messages blob at version #1, #50, #100: [861, 24630, 49074], last 98779; writes 111624 bytes
```

单行体积从 689 字节一路长到 98,637 字节。203 行检查点合计占用了 10,132,489 字节，而只存每条消息一次的 `writes` 表仅占用 111,623 字节——检查点表占用的字节数是写入表的 90.8 倍。`InMemorySaver` 的 Blob 共占用 10,002,635 字节，其中仅 `messages` 通道的 202 个版本就占了 9,989,570 字节。

## DeltaChannel 只存储增量写入 {#s-checkpoint-growth-and-the-cost-of-a-superstep-deltachannel-stores-the-writes}

**DeltaChannel：** 一种 beta 阶段的通道类型，每个超步只保存增量写入，仅在每隔固定次数的更新后保存一次完整快照。[第 5.5 节](#s-context-engineering-and-summarization)在长达 5,000 步的运行中对其进行了实测。

两次快照之间，`DeltaChannel` 的检查点中不保存通道值 {{code libs/langgraph/langgraph/channels/delta.py:193-202}}。快照按 `snapshot_frequency` 指定的更新次数生成（默认为 100 次）{{code libs/langgraph/langgraph/channels/delta.py:74}}，或在超过 5,000 个超步后生成 {{code libs/langgraph/langgraph/_internal/_config.py:45-47}}。读取状态时，系统从最近一次快照出发，叠加其后的所有增量写入重建完整列表 {{code libs/langgraph/langgraph/pregel/_checkpoint.py:458-499}}。

`create_agent` 默认将 `messages` 存放在 `BinaryOperatorAggregate` 中。它提供的 `state_schema` 参数接收 `AgentState` 的子类，第三次测试正是传入了一个替换该通道的子类：

```listing
title: 为 create_agent 配置 DeltaChannel 消息列表
source: capture/lab/internals/09-growth/run.py
lang: python
---
class DState(AgentState):
    messages: Annotated[list, DeltaChannel(_messages_delta_reducer)]
…
    kw = {"state_schema": DState} if label == "sqlite-delta" else {}
```

```listing
title: DeltaChannel 下相同的 100 次工具往返统计
source: capture/lab/internals/09-growth/trace.txt
lang: text
note: 仅保留 sqlite-delta 输出块中的体积统计与读取行数。
---
   checkpoint rows=203 total bytes=286606; row bytes at #1, #50, #100, #150, #200: [470, 747, 49515, 750, 98638]; largest 98638; mean 1412
   writes rows=403 bytes=111777 (messages channel 98978); checkpoints + writes = 398383 bytes; checkpoints / writes = 2.6
   get_state at the end, 30 reads after 3 warmups: median 2.76 ms (p10 2.75, p90 2.8); 202 messages
```

这次运行完成了完全相同的业务工作：100 次往返、101 次模型调用以及相同的最终答案。但整个线程只占用了 398,383 字节，相比之前的 10,244,112 字节仅为大约二十六分之一。除了第 100 行和第 200 行这两次快照之外，每行体积都稳定在 750 字节左右。我们在每次运行结束时读取了 30 次线程状态，因机器负载原因此处不采纳读取耗时。[Figure](#fig-2-6) 绘制了两种运行下每一行的大小。

```figure
id: fig-2-6
kind: chart
title: 普通消息通道与 DeltaChannel 每次检查点行的字节数对比
claim: 普通通道每行保存完整列表并一路涨至 99 KB，而 DeltaChannel 行除每 100 次更新出现一次快照外始终保持在 750 字节左右。
caption: 每个点按顺序代表一次包含 100 轮真实工具往返的 create_agent 运行中 checkpoints 表的一行，每次运行共 203 行。青色为普通通道，靛蓝色为 DeltaChannel，两个圆环标出了它的快照行。数据来自 capture/lab/internals/09-growth/growth.json。
```

注意归约器 `_messages_delta_reducer` 是私有命名，且该通道仍处于 beta 阶段。第 5.5 节列出了修改已有线程通道类型时的注意事项。

## 单个超步的真正耗时开销 {#s-checkpoint-growth-and-the-cost-of-a-superstep-what-one-superstep-costs}

**我们实测了**单次运行各个组成部分的时间开销（x86 服务器虚拟机，Qwen3 4B）。每次运行包含 10 次 `create_agent` 工具往返（22 个超步），预热 2 次后每组运行 30 次。框架时间定义为总挂钟时间减去 Ollama 调用耗时与工具函数内部耗时：

| 保存器与模式 | 占总挂钟时间比例 |
|---|---|
| none, `async` | 0.144 % |
| `InMemorySaver`, `async` | 0.197 % |
| `InMemorySaver`, `sync` | 0.213 % |
| `InMemorySaver`, `exit` | 0.153 % |
| `SqliteSaver`, `async` | 0.245 % |
| `SqliteSaver`, `sync` | 0.449 % |
| `SqliteSaver`, `exit` | 0.190 % |

虚拟机处于有负载状态，因此请关注占比与各行相对顺序，不要看绝对毫秒数。

模型调用占据了每次运行超过 99.5% 的时间。而循环本身的函数——规划、应用写入与写检查点——只占框架时间中很小一部分。[Figure](#fig-2-6b) 堆叠展示了各部分占比。

```figure
id: fig-2-6b
kind: chart
title: 按保存器与持久性模式划分的每超步框架时间
claim: LangGraph 与 LangChain 合计仅占总挂钟时间的 0.14% 至 0.45%，其中 sync 模式的 SqliteSaver 开销最高。
caption: 每根柱子代表一种保存器与模式在 30 次 22 超步运行下的每超步中位耗时（毫秒）。靛蓝色为循环核心函数，灰色为其余框架时间（节点包装器与循环等待保存器时间）。右列为占总挂钟时间比例。虚拟机存在负载，请重点关注占比与柱高排序而非绝对毫秒值。数据来自 capture/lab/internals/08-costs/breakdown.json。
```

因此循环调度并不是智能体耗时的瓶颈。真正随线程长度线性乃至平方级膨胀的是检查点字节数；当数据库中存有大量线程时，这些字节会直接转化为存储成本、I/O 压力与备份体积。

## 实战建议 {#s-checkpoint-growth-and-the-cost-of-a-superstep-what-to-do}

用公式“单条消息字节数 × 超步数平方 ÷ 2”即可估算线程的检查点总字节数。按此公式算出上述运行为 9.98 MB，与实测的 10.13 MB 非常接近。一旦这个估算值超出数据库单线程的承受预算，请按第 5.5 节的方法裁剪或摘要压缩消息；或者给 `create_agent` 传入使用 `DeltaChannel` 消息列表的 `state_schema`（前提是你能接受它目前仍为 beta 接口）。

不要一上来就尝试优化循环性能。请如[第 2.3 节](#s-the-checkpoint-write-path-and-durability)所论证的那样，首先基于正确性选择 `durability` 模式——在我们实测的所有配置中，开销最高的 SQLite `sync` 模式也只占用了总时间的 0.449%。

```takeaways
- 在 SqliteSaver 和 InMemorySaver 上，检查点字节数随线程长度的平方增长。
- 监控 checkpoints 表的单行大小并设置告警阈值。
- 对长线程要么裁剪消息，要么向 create_agent 传入带 DeltaChannel 消息列表的 state_schema。
- 按正确性需求选择 durability，因为框架本身的运行开销不到总时间的千分之五。
```

Sources: 轨迹与实验记录 capture/lab/internals/09-growth/trace.txt, capture/lab/internals/09-growth/growth.json, capture/lab/internals/09-growth/run.py, capture/lab/internals/08-costs/trace.txt, capture/lab/internals/08-costs/breakdown.json, capture/lab/internals/08-costs/runs.json, capture/lab/internals/08-costs/run.py, capture/lab/internals/common/real.py, capture/lab/internals/common/pager.py；源码位置 libs/checkpoint-sqlite/langgraph/checkpoint/sqlite/__init__.py（langgraph-checkpoint-sqlite 3.1.3）；libs/checkpoint/langgraph/checkpoint/memory/__init__.py（langgraph-checkpoint 4.3.2）；libs/langgraph/langgraph/channels/delta.py、libs/langgraph/langgraph/_internal/_config.py 与 libs/langgraph/langgraph/pregel/_checkpoint.py（langgraph 1.2.22）；libs/langchain_v1/langchain/agents/factory.py（langchain==1.5.0）。
