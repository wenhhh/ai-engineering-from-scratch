# 检查点器与线程：短期记忆

> 检查点器（Checkpointer）会在每一步之后保存线程状态，从而使同一 `thread_id` 上的下一轮对话从上一个检查点继续，即使在进程重启之后也是如此。

你基于 `create_agent` 构建了一个聊天机器人，用户问“我刚才问了你什么？”，智能体却一无所知，因为每次 `invoke` 都是从空状态开始的。问题不在于模型本身。除非有组件负责保存状态，否则智能体在多次运行之间不会保留任何信息。

读完本节后，你将能够为智能体配置短期记忆、读取检查点内容，并为高并发线程合理规划 Postgres 检查点器的连接池规模。

## 跨越两轮对话的线程 {#s-checkpointers-and-threads-a-thread-across-two-turns}

**检查点器（Checkpointer）：** 一种在每一步之后保存图状态，并在下一次运行开始时加载最新检查点的对象。`InMemorySaver`、`SqliteSaver` 和 `PostgresSaver` 都属于检查点器。

**线程（Thread）：** 保存在同一个 `thread_id` 下的一系列检查点。一个线程对应一段对话，每次在其上调用 `invoke` 就是一轮对话。

捕获套件在 `memory-thread` 线程上连续运行了两轮对话：

```listing
title: 同一线程上的两轮对话
source: capture/s_persist.py
lang: python
---
def two_turns(cap, checkpointer, name):
    m = llm(name)
    agent = create_agent(m, tools=[add], checkpointer=checkpointer)
    cfg = thread(name)
    agent.invoke(ask("What is 2 + 3?"), cfg)
    out = agent.invoke(ask("What did I ask you?"), cfg)
```

第二轮对话只传入了一条新消息，但模型收到了完整的首轮对话记录：

```listing
title: 模型在第 2 轮收到的消息列表
source: capture/out/28-checkpoint-memory.txt
lang: json
---
what the model received on turn 2:
[
  "human: What is 2 + 3?",
  "ai: calls add",
  "tool: 5",
  "ai: 2 + 3 = 5.",
  "human: What did I ask you?"
]
```

Qwen3 4B 给出的回答是 `You asked what 2 + 3 is, and I calculated that it equals 5.`。

可见，短期记忆就是存储在检查点中的消息列表。`add_messages` 归约器会将新的用户消息追加到该列表中，每次模型调用都会收到全部消息。长对话线程带来的开销详见[第 5.5 节](#s-context-engineering-and-summarization)。

使用检查点器运行图时必须提供 `thread_id`。如果不提供，智能体在运行前就会直接抛出异常：

```listing
title: 使用检查点器但未提供 thread_id 时的报错
source: capture/out/28-checkpoint-memory.txt
lang: text
---
raised builtins.ValueError: Checkpointer requires one or more of the following 'configurable' keys: thread_id, checkpoint_ns, checkpoint_id
```

新的 `thread_id` 总是从空状态开始。在捕获套件中，同一个保存器上的第二个智能体使用 `other-thread` 线程时，只能看到它自己的提问；当被问及 `What did I ask you?` 时，模型表示这是双方的第一次交流。调用 `delete_thread("memory-thread")` 后，第一个线程的全部 8 个检查点都被清除了。

你不需要预先创建线程，第一个检查点会自动创建它。官方文档的 checkpointers 页面曾指出必须在运行前创建线程，但该规则实际上属于 Agent Server API {{docs oss/python/langgraph/checkpointers}}。本手册将这一差异记录为冲突 D118。

## 检查点中保存了什么 {#s-checkpointers-and-threads-what-a-checkpoint-holds}

**检查点元组（Checkpoint tuple）：** 检查点器针对单个检查点返回的数据结构，包含 `config`、`metadata`、`checkpoint` 本体、父检查点配置以及待写入项（pending writes）。

```listing
title: 线程的最新检查点结构
source: capture/out/28-checkpoint-memory.txt
lang: json
note: 通道版本号已节略。
---
{
  "config": {
    "configurable": {
      "thread_id": "memory-thread",
      "checkpoint_ns": "",
      "checkpoint_id": "<uuid-1>"
    }
  },
  "metadata": {
    "source": "loop",
    "step": 6,
    "parents": {},
    "ls_integration": "langchain_create_agent"
  },
  "checkpoint keys": [
    "channel_values",
    "channel_versions",
    "id",
    "ts",
    "updated_channels",
    "v",
    "versions_seen"
  ],
  "channel_values keys": [
    "__pregel_tasks",
    "messages"
  ],
…
  "v": 4
}
```

`channel_values` 保存着图状态，此处即为 `messages` 列表。`channel_versions` 与 `versions_seen` 用于告诉循环哪些节点有新输入，从而确保恢复运行时能够准确调度下一个节点。`checkpoint_ns` 在顶层图中为空字符串，在子图内部则记录父节点名称。

## 跨进程重启的 SqliteSaver {#s-checkpointers-and-threads-sqlitesaver-across-a-restart}

`InMemorySaver` 将检查点保存在进程内存中。官方文档的 persistence 页面明确指出，进程重启后这些数据就会丢失 {{docs oss/python/langgraph/persistence}}，因此它只适用于测试环境。若要让线程在重启后继续存在，就必须使用文件或数据库。捕获套件先在 `SqliteSaver` 上运行了两轮对话，关闭数据库连接，然后再用一个新的智能体重新打开该文件：

```listing
title: 重新打开数据库文件并继续同一线程
source: capture/s_persist.py
lang: python
---
    with SqliteSaver.from_conn_string(path) as saver:
        agent = create_agent(llm("after-restart"), tools=[add], checkpointer=saver)
        out = agent.invoke(ask("Remind me what my first question was."), thread("sqlite-thread"))
```

第三轮对话收到了前面全部六条历史消息，模型也准确回答 `Your first question was, "What is 2 + 3?"`。SQLite 文件中包含两张表：`checkpoints` 与 `writes`：

```listing
title: 三轮对话结束后的两张表结构
source: capture/out/29-checkpoint-sqlite.txt
lang: text
---
checkpoints: 11 rows, columns ['thread_id', 'checkpoint_ns', 'checkpoint_id', 'parent_checkpoint_id', 'type', 'checkpoint', 'metadata']

writes: 13 rows, columns ['thread_id', 'checkpoint_ns', 'checkpoint_id', 'task_id', 'task_path', 'idx', 'channel', 'type', 'value']
```

**待写入项（Pending write）：** 任务在某一步执行期间写入的值，保存在 `writes` 表中并关联到该步起始的检查点。恢复运行时，LangGraph 会应用最后一个检查点的待写入项，而不会重新执行那些已经完成的任务。

循环会在任务完成时于后台异步保存每条待写入项，且不会等待该保存调用结束 {{code libs/langgraph/langgraph/pregel/_loop.py:523-551}}。因此，某条待写入项甚至可能在所属步骤的检查点之后才写入保存器。[第 2.3 节](#s-the-checkpoint-write-path-and-durability)中的追踪显示，在搭配 `durability="sync"` 的 `SqliteSaver` 上，模型的写入就晚于该步检查点落盘。这种顺序并无危害，因为检查点本身已经包含了该值。真正关键的时间窗口出现在步骤更早的阶段，[第 5.3 节](#s-durability-modes-and-a-crash-between-two-steps)将对此进行实测。

每一轮对话都以一个 `source` 为 `input` 的检查点开端，而步数计数（step）会跨多轮对话持续递增。[图](#fig-5-2)绘制了全部 11 行检查点记录。

```figure
id: fig-5-2
kind: timeline
title: SQLite 文件中同一线程的三轮对话
claim: 每轮对话先添加一个 input 检查点，随后每步生成一个 loop 检查点，且步数编号跨轮次与重启持续递增。
caption: 沿步骤轴从左向右阅读。每个标记代表 checkpoints 表中的一行：琥珀色表示 input 检查点，青绿色表示 loop 检查点。数据源自 capture/out/29-checkpoint-sqlite.txt。
```

每一行的 `type` 都是 `msgpack`。这就是检查点所使用的序列化器，[第 5.6 节](#s-serialization-of-state-and-what-does-not-round-trip)会详细展示它能保留和不能保留哪些数据类型。

## 单个 Postgres 保存器上的高并发线程 {#s-checkpointers-and-threads-many-threads-on-one-postgres-saver}

在服务端场景中，许多线程会同时共享同一个检查点器。关键问题是它到底需要多少个数据库连接。

**我们实测了**这一场景：测试环境为 32 vCPU、48 GiB 内存的 x86 服务器虚拟机，使用基于 PostgreSQL 16.15 的 `AsyncPostgresSaver` 与运行在 CPU Ollama 上的 Qwen3 4B。单个 asyncio 进程分别以 1、4、16 和 64 个并发线程运行（每个梯度执行两次），并分别测试单连接与 20 连接的连接池配置。每个线程执行两次智能体运行，每次包含两次模型调用和一次工具调用。全部 680 次运行均返回了正确答案，错误数为 0。模型本身决定了整体吞吐上限：从 4 并发线程起，模型调用速率稳定在每秒 0.42 到 0.44 次。因此无论使用单连接还是连接池，64 个并发线程完成两轮运行都耗时 587 到 589 秒。

检查点器在中位数延迟上始终很快：在所有并发梯度下，`aput` 耗时均在 2.8 到 4.5 ms 之间，`aput_writes` 在 3.7 到 5.8 ms 之间。在 64 并发线程下，单连接的 `aput` p99 为 318 ms 和 450 ms，连接池则为 254 ms 和 273 ms。这些耗时是在客户端测得的，因此包含了事件循环的等待时间，应将其视为客户端 p99 指标，切勿把两种配置之间的这点差距解读为连接池带来的加速效果。该连接池最多打开了 21 个连接，采样时活跃连接数最多只有 3 个。

```figure
id: fig-5-2b
kind: chart
title: 按并发线程数统计的 AsyncPostgresSaver 每秒运行数与检查点写入 p99
claim: 在 Qwen3 4B 下，64 线程时单连接与 20 连接池的吞吐均为每秒 0.22 次运行，aput 的 p99 也未将两者拉开差距。
caption: 每个圆点代表一次运行，每个测试点包含两次运行，折线连接同一种连接配置的均值。左图为每秒运行次数，右图为以对数刻度显示的 aput p99 耗时（ms）。横轴为对数刻度的并发线程数。数据源自 capture/lab/summary/concurrency-x86-real.json。
```

当模型运行在 CPU 上时，模型会远远早于检查点器成为吞吐瓶颈。只需根据实际并发运行的线程数配置连接池大小即可；我们的 p99 数据并未显示连接池能显著压低检查点写入的尾部延迟。如果同一个线程在尚未结束时就收到第二次运行请求，则属于另一种问题——双重输入（double texting），[第 8.1 节](#s-agent-server-langgraph-dev-up-and-deploy)会在 Agent Server 中讨论它。

```takeaways
- 在对话的每一轮中都传入检查点器以及相同的 thread_id。
- 仅在测试中使用 InMemorySaver，因为进程重启会丢失全部线程。
- 使用新的 thread_id 开启新线程，使用 delete_thread 删除已有线程。
- 通过读取 channel_values 获取状态，通过 metadata 的 step 和 source 判断当前在线程中的位置。
- 为 AsyncPostgresSaver 配置数据库连接池，但要预期吞吐瓶颈通常在于模型而非检查点器。
```

Sources: capture/s_persist.py, capture/common.py, capture/out/28-checkpoint-memory.txt, capture/out/29-checkpoint-sqlite.txt; capture/lab/summary/concurrency-x86-real.json, capture/lab/T16-concurrency-x86-real/01-levels.jsonl, capture/lab/T16-concurrency-x86-real/t16r_conc.py, capture/lab/internals/03-checkpoint/trace.txt; libs/langgraph/langgraph/pregel/_loop.py（langgraph 1.2.22）; libs/checkpoint/langgraph/checkpoint/base/__init__.py、libs/checkpoint/langgraph/checkpoint/memory/__init__.py 与 libs/checkpoint-sqlite/langgraph/checkpoint/sqlite/__init__.py（langgraph 1.2.22）; docs.langchain.com（docs 提交 04d4d4a：oss/python/langgraph/persistence、oss/python/langgraph/checkpointers、oss/python/langchain/short-term-memory）。
