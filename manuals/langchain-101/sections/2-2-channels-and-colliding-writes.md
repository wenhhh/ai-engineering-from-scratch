# 通道与写入冲突

> 部署前，务必为任何可能在同一个超步内被两个节点同时写入的状态键配置归约器（Reducer）：一旦发生写入冲突，该线程之后的每一次读取都会报错，只有补上归约器才能修复它。

你在原本运行正常的图里加了一条并行分支。两条分支各自向模型请求一个值并写入 `x`。第一次运行就因 `InvalidUpdateError` 失败了。你打开管理后台想查看这个线程，结果读取同样抛出这个异常；重试那次运行也抛出同样异常；甚至发起新一轮对话也一样报错。

读完本节后，你将能够说出每种通道类型在一个超步内收到零次、一次或两次写入时的行为。你还可以修复一个被写入冲突破坏的线程，并判断消息 ID 在什么情况下会在恢复运行后发生变化。

## 七种通道，三种情形 {#s-channels-and-colliding-writes-seven-channels-three-cases}

**通道（Channel）：** 持有图状态中单个键或循环内部单个值的对象。每个超步中，`apply_writes` 会调用一次通道的 `update` 方法，并把属于它的全部写入一并传入。

捕获脚本使用与 `apply_writes` 相同的写入列表直接驱动各个通道类。这一部分仅测试通道类本身的行为，因此不涉及任何模型调用。下表汇总了 `langgraph` 1.2.22 下的实测结果：

| 通道 | 用途 | 无写入 | 单次写入 | 同超步内两次写入 |
|---|---|---|---|---|
| `LastValue` | 未配置归约器的状态键 | 保持原值 | 替换为新值 | 抛出 `InvalidUpdateError` |
| `BinaryOperatorAggregate` | 配置了归约器的键，如 `add_messages` | 保持原值 | 归约折叠新值 | 按任务路径顺序依次折叠两值 |
| `Topic(accumulate=False)` | `__pregel_tasks`，即 `Send` 队列 | 清空队列 | 保留该值 | 同时保留两值 |
| `EphemeralValue(guard=True)` | `__start__`，即图输入 | 清空并递增版本 | 保留该值 | 抛出异常 |
| `EphemeralValue(guard=False)` | `branch:to:<node>`、`jump_to` | 清空并递增版本 | 保留该值 | 仅保留最后一个 |
| `NamedBarrierValue` | `join:a+b:c`，等待多个前置节点的汇聚边 | 保留已见名称 | 加入该名称 | 加入两个名称 |
| `DeltaChannel`（beta） | 保存写入增量而非完整值的消息列表 | 保持原值 | 调用一次归约器 | 将两值合并传入一次归约器调用 |

上表每一行均直接对应通道源码：`LastValue` 在收到超过一个值时抛出异常 {{code libs/langgraph/langgraph/channels/last_value.py:56-64}}；`BinaryOperatorAggregate` 依次折叠每个值并拒绝同一超步内出现两个 `Overwrite` 值 {{code libs/langgraph/langgraph/channels/binop.py:127-148}}；两种临时通道在收到空更新列表时会自行清空 {{code libs/langgraph/langgraph/channels/ephemeral_value.py:55-68}}；未开启 `accumulate` 的 `Topic` 在每次更新开始时都会先清空自身 {{code libs/langgraph/langgraph/channels/topic.py:77-85}}；栅栏通道则把收到的所有已知名称加入集合 {{code libs/langgraph/langgraph/channels/named_barrier_value.py:56-67}}；`DeltaChannel` 则把整份写入列表在单次调用中交给归约器 {{code libs/langgraph/langgraph/channels/delta.py:159-183}}。

```listing
title: 单个通道与三种更新情况
source: capture/lab/internals/02-channels/trace.txt
lang: text
---
## LastValue
  update([1]) -> returns True; available=True get=1 checkpoint()=1
  update([]) -> returns False; available=True get=1 checkpoint()=1
  update([2, 3]) -> RAISES InvalidUpdateError: At key 'x': Can receive only one value per step. Use an Annotated key to handle multiple values.; available=True get=1 checkpoint()=1
```

## 会彻底卡死线程的冲突 {#s-channels-and-colliding-writes-the-conflict-that-breaks-a-thread}

该异常本身在[第 6.1 节](#s-stategraph-state-and-reducers)已有介绍，但冲突发生后线程究竟会变成什么样却鲜有文档说明。

捕获实验在 `InMemorySaver` 上运行了 `START -> a` 和 `START -> b`（x86 服务器虚拟机，Qwen3 4B）。`a` 向模型请求数字 1 并作为 `x` 返回，`b` 同样向模型请求数字 2，而 `x` 没有配置归约器。异常发生在更新阶段，此时两个节点体以及两次模型调用都已经执行完毕 {{code libs/langgraph/langgraph/pregel/_loop.py:732}} {{code libs/langgraph/langgraph/pregel/_algo.py:319}}：

```listing
title: 异常现场与抛出前已持久化的写入
source: capture/lab/internals/02-channels/trace.txt
lang: text
note: 省略调用栈列表以及每个检查点的完整转储。
---
raised InvalidUpdateError: At key 'x': Can receive only one value per step. Use an Annotated key to handle multiple values.
…
node bodies that ran before the raise: ['a', 'b']
loop.put_writes calls before the raise (writes already persisted as pending): [('__start__', [('x', 0), ('branch:to:a', None), ('branch:to:b', None)]), ('b', [('x', 2)]), ('a', [('x', 1)])]
get_state after the raise ALSO raises InvalidUpdateError via ['main.py:1496', 'main.py:1331', '_algo.py:319', 'last_value.py:64']
get_state_history: 2 snapshots
raw saver.get_tuple works: checkpoint step=0 pending_writes=[('26351ed0', 'x', 1), ('8f6a50fe', 'x', 2)]
…
invoke(None) resume raises again: InvalidUpdateError; node bodies re-run on resume: [] (empty means the saved writes were reapplied, not re-executed)
```

两个节点的写入都已作为步骤 0 检查点的待处理写入（Pending Writes）保存下来。`get_state` 在构建返回状态时会自动应用待处理写入 {{code libs/langgraph/langgraph/pregel/main.py:1326-1333}}，因此它会带着同样的两个值再次调用 `LastValue.update`，进而抛出完全相同的异常。`invoke(None)` 同样直接重放这些已保存的写入并立即报错，既不会重跑节点也不会调用模型。此时只有直接读取底层的原始保存器才能看到线程内容。

## 修复损坏的线程 {#s-channels-and-colliding-writes-repairing-a-broken-thread}

**我们实测了**四种处理方式（x86 服务器虚拟机，Qwen3 4B，每种运行一次，沿用同一张图与 `InMemorySaver`）。整个测试文件共发起了 14 次模型调用：

```listing
title: 针对存在 LastValue 冲突的线程的四种修复尝试
source: capture/lab/internals/02-channels/repair.txt
lang: text
note: 省略 update_state 返回中的 checkpoint_id 以及第 3、第 4 部分的输出。
---
## 1. same graph, after the raise
get_state: raises InvalidUpdateError: At key 'x': Can receive only one value per step. Use an Annotated key to handle multiple v
update_state(cfg, {'x': 9}): ok -> {'configurable': {'thread_id': 't1', 'checkpoint_ns': '', …
invoke(None): raises InvalidUpdateError: At key 'x': Can receive only one value per step. Use an Annotated key to handle multiple v
node bodies run by invoke(None): ['a', 'b']; model calls so far 4
invoke({'x': 5}) as a new turn: raises InvalidUpdateError: At key 'x': Can receive only one value per step. Use an Annotated key to handle multiple v

## 2. same saver, graph recompiled with x: Annotated[int, operator.add]
get_state: ok -> {'x': 3}
invoke(None): ok -> {'x': 3}
node bodies run by invoke(None): []; model calls so far 8
```

调用 `update_state` 会写入一个新检查点，但随后的 `invoke(None)` 会重新运行两个节点及两次模型调用，然后再次报错。发起新一轮对话同样报错，因为图定义本身依然是错的。从输入检查点分叉（Fork）重跑也会同样触发两个节点并再次报错。真正起作用的只有修正状态 Schema：在同一个保存器上使用 `x: Annotated[int, operator.add]` 重新编译图后，线程立刻变得可读，且直接完成了运行。没有任何节点被重新执行，因此也没有为模型调用多付一遍费用。

[Figure](#fig-2-2) 绘制了损坏的运行与修复后的流程。

```figure
id: fig-2-2
kind: sequence
title: 一次 LastValue 冲突、后续失败的读取以及修复过程
claim: 两条写入都在更新阶段抛错前已持久化，因此每次读取都会重放冲突，直到带归约器的新 Schema 重新应用同一批已保存的写入。
caption: 自上而下阅读。青色箭头代表保存到 InMemorySaver 的待处理写入，玫瑰红箭头代表抛出异常，下方区块展示同一线程在修复后的图下的执行情况。数据来自 capture/lab/internals/02-channels/trace.txt 与 capture/lab/internals/02-channels/repair.txt。
```

也就是说，这类冲突不需要手工修补存储数据。只要上线补好归约器，每个卡死的线程都能直接利用已保存的写入跑完。你选用的归约器决定了最终值：这里 `operator.add` 算出了 3（即初始值 0 加 1 再加 2）。请根据状态键的业务含义选择归约器，并记住它会按照任务路径顺序接收写入。

## add_messages 的 ID 竞态问题 {#s-channels-and-colliding-writes-the-add-messages-id-race}

**add_messages：** 消息列表的专用归约器。遇到相同 ID 的消息时会将其替换，遇到 `RemoveMessage` 时会删除对应的目标消息，其余消息则直接追加。

如果一条消息没有 ID，`add_messages` 会在内部为它生成一个 `uuid4` 并直接写到该消息对象上 {{code libs/langgraph/langgraph/graph/message.py:199-205}}。这一步发生在更新阶段。但在此之前，主循环就已经把同一个消息对象交给了后台的检查点器 `put_writes`。因此，保存下来的待处理写入里是否带有这个 ID，完全取决于序列化是否在归约器赋 ID 之后才执行。

来自对话模型的回复本身已经带有 ID（由 LangChain 根据运行 ID 自动设置），因此这个竞态不会影响模型回复。下面的测试节点同时返回模型回复以及一条代码自己构造、未指定 ID 的第二条消息：

```listing
title: 竞态测试使用的节点代码
source: capture/lab/internals/02-channels/race.py
lang: python
---
    def node(s):
        r = MODEL.invoke("Say OK.")
…
        return {"messages": [r, AIMessage(content="copied: " + r.text)]}
```

**我们实测了**这一竞态现象（x86 服务器虚拟机，Qwen3 4B，两轮各 200 次运行，使用 `InMemorySaver` 并开启 `durability="async"`）。所有 400 次模型回复在节点返回时都带有 ID。手工构造的那条消息在两轮 200 次运行中全部 200 次都成功保存了 ID。在不使用模型的对照组中（节点直接返回构造消息），两轮同样是 200/200 带 ID；但在节点中加入 0.6 秒休眠后，200 次写入中有 4 次在保存时丢失了 ID：

```listing
title: 发生 ID 丢失的对照组运行统计
source: capture/lab/internals/02-channels/race_control_sleep06.txt
lang: text
---
  {"with id": 196, "without id": 4}
```

可见这种竞态比较罕见，且只有你自己代码构造的消息才会暴露在这一风险下。一旦保存下来的写入没有 ID，恢复运行重放该写入时，`add_messages` 就会为这条消息生成第二个截然不同的 ID。如果客户端此前流式收到了第一个 ID，之后试图按该 ID 编辑或删除消息时就会找不到目标。主循环只为 `DeltaChannel` 中的消息提供稳定的 ID {{code libs/langgraph/langgraph/pregel/_messages.py:516-547}}。为你代码构造的每条消息显式设置 `id=str(uuid4())`，就永远不会依赖归约器去补写 ID。

```takeaways
- 为每一个可能在同超步内被多个节点写入的状态键配置归约器。
- 发生 LastValue 冲突后，只需上线归约器并用 invoke(None) 恢复即可，已保存的写入会自动重放。
- 不要指望只靠 update_state 修复冲突，它只能让线程暂时可读，只有归约器能阻止下次运行继续报错。
- 为代码手工构造的每条消息显式设置 id，因为只有模型回复会自带 id。
```

Sources: 轨迹与实验记录 capture/lab/internals/02-channels/trace.txt, capture/lab/internals/02-channels/run.py, capture/lab/internals/02-channels/repair.txt, capture/lab/internals/02-channels/repair.py, capture/lab/internals/02-channels/race.py, capture/lab/internals/02-channels/race_run1.txt, capture/lab/internals/02-channels/race_run2.txt, capture/lab/internals/02-channels/race_control.py, capture/lab/internals/02-channels/race_control_nodelay_run1.txt, capture/lab/internals/02-channels/race_control_nodelay_run2.txt, capture/lab/internals/02-channels/race_control_sleep06.txt, capture/lab/internals/common/instrument.py, capture/lab/internals/common/real.py；源码位置 libs/langgraph/langgraph/channels/last_value.py, libs/langgraph/langgraph/channels/binop.py, libs/langgraph/langgraph/channels/ephemeral_value.py, libs/langgraph/langgraph/channels/topic.py, libs/langgraph/langgraph/channels/named_barrier_value.py, libs/langgraph/langgraph/channels/delta.py, libs/langgraph/langgraph/graph/message.py, libs/langgraph/langgraph/pregel/_messages.py, libs/langgraph/langgraph/pregel/_loop.py, libs/langgraph/langgraph/pregel/_algo.py 与 libs/langgraph/langgraph/pregel/main.py（langgraph 1.2.22）。
