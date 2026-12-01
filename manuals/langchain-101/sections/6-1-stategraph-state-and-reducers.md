# StateGraph、状态与归约器

> `StateGraph` 节点只返回部分更新（Partial update），每个状态键会通过其归约器（Reducer）合并该更新；若该键没有归约器，则直接覆盖旧值。

你编写了一张图，让三个节点在同一步中并行运行，各自向一个列表追加一条笑话。图的一个版本在结束时留下了三条笑话，另一个版本却在步骤结束前直接报错。决定这一差异的，正是节点所写入那个键上的归约器。

读完本节后，你将能够声明状态模式（Schema）并为每个键选择合适的归约器，同时准确预测同一步中对同一个键发起两次写入会发生什么。

## 状态模式 {#s-stategraph-state-and-reducers-the-state-schema}

**状态（State）：** 单次图运行期间的共享数据，以模式（Schema）形式声明，其中的键即为各节点读写的值。

**归约器（Reducer）：** 一个接收旧值与本次更新并返回该状态键新值的函数。

第 1 部分中的 `create_agent` 为你自动构建了图，而 `StateGraph` 就是同一个底层对象，只是改由你手动构建。捕获套件以 `TypedDict` 声明状态：其中两个键通过 `Annotated` 附带了归约器，另外三个键没有：

```listing
title: 带两个归约器的状态模式
source: capture/s_graph.py
lang: python
---
class Fanout(TypedDict):
    topic: str
    subjects: list[str]
    jokes: Annotated[list[str], operator.add]
    log: Annotated[list[str], operator.add]
    best: str
```

没有归约器的键只保留最后一次写入它的值。官方文档的 graph API 页面阐述了这一默认规则，并指出节点只需返回它修改了的键 {{docs oss/python/langgraph/graph-api}}。LangGraph 将这类键保存在 `LastValue` 通道中，而将带归约器的键保存在 `BinaryOperatorAggregate` 通道中 {{docs oss/python/langgraph/pregel}}。状态模式也可以使用 dataclass 或 Pydantic 模型，但 `create_agent` 要求必须是 `TypedDict` {{docs oss/python/langgraph/graph-api}}。

## 节点返回部分更新 {#s-stategraph-state-and-reducers-a-node-returns-a-partial-update}

节点是一个接收状态的函数，只需返回包含它所修改键的字典。捕获套件图的第一个节点只写入了五个键中的两个：

```listing
title: plan 节点实现
source: capture/s_graph.py
lang: python
---
    def plan(state):
        return {"subjects": ["cats", "dogs", "owls"], "log": ["plan"]}
```

LangGraph 会使用对应键的归约器逐一应用更新。`subjects` 没有归约器，因此新列表直接替换掉了输入的空列表；`log` 配有 `operator.add`，所以 `["plan"]` 会拼接到旧列表末尾。之后的每个节点也以同样方式向 `log` 追加一条记录。

运行结束时，`log` 中共有六条记录，每次节点运行各贡献一条：

```listing
title: 运行结束时的最终状态
source: capture/out/34-stategraph-reducers-send-command.txt
lang: json
note: 最终状态，topic 与 subjects 键已节略。
---
  "jokes": [
    "a joke about cats",
    "a joke about dogs",
    "a joke about owls"
  ],
  "log": [
    "plan",
    "write_joke(cats)",
    "write_joke(dogs)",
    "write_joke(owls)",
    "pick -> publish",
    "publish"
  ],
  "best": "a joke about cats"
```

## 同一步中对同一个键写入两次 {#s-stategraph-state-and-reducers-two-writes-to-one-key-in-one-step}

`write_joke` 的三次执行发生在同一步中，每次都在 `jokes` 下返回一条笑话。归约器把这三次更新合并在一起，因此状态中保留了三条笑话。[第 6.2 节](#s-edges-send-and-command)将展示图是如何对同一个节点启动三次运行的。

没有归约器的键在每一步只接受一次写入。捕获套件构建了一张两个节点都在 `__start__` 之后并行启动、且同时写入 `value` 的图：

```listing
title: 两个节点同时写入一个无归约器的键
source: capture/s_graph.py
lang: python
---
    class Plain(TypedDict):
        value: str

    g = StateGraph(Plain)
    g.add_node("a", lambda s: {"value": "a"})
    g.add_node("b", lambda s: {"value": "b"})
    g.add_edge(START, "a")
    g.add_edge(START, "b")
```

运行会在该步结束时抛出异常，错误信息直接点出了冲突的键：

```listing
title: 对同一个键写入两次时的报错
source: capture/out/34-stategraph-reducers-send-command.txt
lang: text
---
raised langgraph.errors.InvalidUpdateError: At key 'value': Can receive only one value per step. Use an Annotated key to handle multiple values.
For troubleshooting, visit: https://docs.langchain.com/oss/python/langgraph/errors/INVALID_CONCURRENT_GRAPH_UPDATE
```

[图](#fig-6-1)将这两种键的行为并列对比。

```figure
id: fig-6-1
kind: comparison
title: 同一步中对同一个键发起两次写入
claim: 对带 operator.add 的键写入三次会合并成一个列表，而对无归约器的键写入两次会在步骤结束时抛出 InvalidUpdateError。
caption: 按列从顶部的写入操作向下阅读至底部的状态。左列是笑话图中的 jokes，右列是双节点图中的 value。数据源自 capture/out/34-stategraph-reducers-send-command.txt。
```

合并后的列表保持了三个主题的原有顺序：cats、dogs、owls，捕获套件的检查在每次运行时都能稳定复现这一顺序。

## 报错会在已保存的线程中留下什么 {#s-stategraph-state-and-reducers-what-the-error-leaves-in-a-saved-thread}

在配备了检查点器的图上，这个报错的影响不止让单次运行失败。由于两个节点体都在更新阶段抛错之前执行完毕，它们的两次写入已经被存为待写入项（pending writes）。之后每次读取该线程都会重新应用这些写入，于是每一次读取都会再次报错。

运行时部分使用 `InMemorySaver` 检查点器运行了上述双节点图，在 x86 服务器虚拟机上让每个节点调用 Qwen3 4B 生成一个数字并作为 `x` 返回：

```listing
title: 写入冲突发生后的线程状态
source: capture/lab/internals/02-channels/trace.txt
lang: text
note: 调用栈帧列表与逐检查点转储已节略。
---
raised InvalidUpdateError: At key 'x': Can receive only one value per step. Use an Annotated key to handle multiple values.
…
node bodies that ran before the raise: ['a', 'b']
…
get_state after the raise ALSO raises InvalidUpdateError via ['main.py:1496', 'main.py:1331', '_algo.py:319', 'last_value.py:64']
…
raw saver.get_tuple works: checkpoint step=0 pending_writes=[('26351ed0', 'x', 1), ('8f6a50fe', 'x', 2)]
…
invoke(None) resume raises again: InvalidUpdateError; node bodies re-run on resume: [] (empty means the saved writes were reapplied, not re-executed)
```

于是 `get_state` 会抛出异常，读取该线程的管理后台页面也会跟着失败；`invoke(None)` 甚至不跑节点就直接抛错；在同一线程上开启新的一轮同样抛错。此时只有 `get_state_history` 和底层保存器本身还能读出这条线程。我们已将该问题提交为 langgraph issue #9712 {{issue langgraph#9712}}。[第 2.2 节](#s-channels-and-colliding-writes)追踪了该异常在更新阶段里的完整传播路径。

## 修复受损线程 {#s-stategraph-state-and-reducers-recovering-the-thread}

**我们实测了**在 x86 服务器虚拟机上搭配 Qwen3 4B 修复同一张图时的四种做法（每种运行一次）：

```listing
title: 解决 LastValue 冲突的前两种方案
source: capture/lab/internals/02-channels/repair.txt
lang: text
note: update_state 返回结果中的检查点 ID 与第 3、第 4 部分已节略。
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

- **补上归约器可直接从已保存写入中恢复线程：** 在同一个保存器上，将图重新编译为 `x: Annotated[int, operator.add]` 后，线程立刻恢复可读并完成了运行，没有任何节点被重跑，也没有多花一次模型调用。最终值为 3（即输入 0 加上 1 再加 2）。
- **`update_state` 也能恢复线程：** 它会将你传入的值写入一个新检查点，在 issue #9712 的复现脚本里，调用它之后线程确实恢复可读。但如果图本身还没改对，下一次 `invoke(None)` 仍会重跑两个节点与两次模型调用并再次报错。
- **从输入检查点分叉（Fork）：** 在同一张未修改的图上分叉仍会重跑两个节点并再次报错。
- **`delete_thread`：** 直接清空整条线程，但你会丢失它的全部历史。

因此应当先部署带归约器的图，这样所有受损线程都能直接基于已保存写入顺利跑完。只有需要手工设定数值时才使用 `update_state`，且务必在已经加上归约器的图上执行。请根据键的业务语义来挑选归约器，因为它决定了线程恢复后的最终值。

## add_messages 与 MessagesState {#s-stategraph-state-and-reducers-add-messages-and-messagesstate}

**add_messages：** 专门用于消息列表的归约器。遇到新 ID 的消息会追加，遇到相同 ID 的消息会原地替换，遇到 `RemoveMessage` 指定的 ID 则删除对应消息。

捕获套件在两条消息 `m1` 与 `m2` 上调用 `add_messages`：传入一条新文本的 `m2` 与一条新消息 `m3` 时，它替换了前者并追加了后者；再传入 `RemoveMessage(id="m1")` 后，列表里只剩下了 `m2`：

```listing
title: add_messages 按 ID 替换与删除消息
source: capture/out/34-stategraph-reducers-send-command.txt
lang: json
note: 第一个结果已节略，仅保留三条消息的 ID 与文本。
---
replace m2, append m3:
…
    "content": "first",
    "id": "m1"
…
    "content": "second, edited",
    "id": "m2"
…
    "content": "third",
    "id": "m3"
…
remove m1:
[
  {
    "type": "HumanMessage",
    "content": "second",
    "id": "m2"
  }
]
```

由此可见，智能体的 `messages` 键是可以原地修改的。官方文档的 agents 页面称其为仅追加（append only）{{docs oss/python/langchain/agents}}，而 short-term memory 页面则通过 `RemoveMessage` 删除消息 {{docs oss/python/langchain/short-term-memory}}。实际行为以 `add_messages` 代码为准，本手册将该表述差异记录为冲突 D104。

`MessagesState` 是只包含一个 `messages` 键且绑定了 `add_messages` 归约器的预置模式。节点可以返回诸如 `{"role": "assistant", "content": "..."}` 的字典，归约器会自动将其转换为带新 UUID 的 `AIMessage`。这样状态里的每条消息都有自己的 ID，后续更新便能精准替换或删除它。

## 清空带归约器的键 {#s-stategraph-state-and-reducers-clearing-a-key-that-has-a-reducer}

节点如果为 `log` 返回一个空列表并不会清空它，因为 `operator.add` 只会把空列表拼接到旧列表后面。官方文档的 state 页面说明应当用 `Overwrite` 包装该值以跳过归约器 {{docs oss/python/langgraph/graph-api-state}}。捕获套件目前尚未运行 `Overwrite`，相关捕获记录将在下一版补充，详见[第 8.8 节](#s-limits-at-the-pin-and-what-comes-in-the-next-edition)。

```takeaways
- 节点只返回它所修改的键，其余交由各键的归约器合并。
- 当两个节点可能在同一步写入同一个键时，务必为该键配置归约器。
- 遇到 InvalidUpdateError 时，应明白这意味着同一步对一个无归约器的键写入了两次。
- 已保存线程发生 InvalidUpdateError 后，先部署带归约器的新图，再调用 invoke(None) 恢复。
- 如果后续更新需要替换或删除消息，确保每条消息都带有唯一 ID。
- 若要清空带合并类归约器的键，使用 Overwrite 包装返回值。
```

Sources: capture/s_graph.py, capture/out/34-stategraph-reducers-send-command.txt; capture/lab/internals/02-channels/trace.txt, capture/lab/internals/02-channels/run.py, capture/lab/internals/02-channels/repair.txt, capture/lab/internals/02-channels/repair.py; libs/langgraph/langgraph/graph/state.py、libs/langgraph/langgraph/graph/message.py、libs/langgraph/langgraph/channels/last_value.py、libs/langgraph/langgraph/pregel/_algo.py 与 libs/langgraph/langgraph/pregel/main.py（langgraph 1.2.22）; GitHub issue langchain-ai/langgraph#9712; docs.langchain.com（docs 提交 04d4d4a：oss/python/langgraph/graph-api、oss/python/langgraph/graph-api-state、oss/python/langgraph/pregel、oss/python/langchain/agents、oss/python/langchain/short-term-memory）。
