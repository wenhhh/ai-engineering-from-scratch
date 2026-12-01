# 检查点写入路径：put、put_writes 与持久性模式

> 节点返回后立刻发生崩溃时，我们在 100 次 sync 测试中重跑了 97 次，在 100 次 async 测试中重跑了 95 次，因此请务必以任务命名空间作为节点副作用的幂等键。

三个节点并行运行。第一个节点向模型提问，第二个节点调用天气工具，第三个节点在进程崩溃时仍在执行。你开启了 `durability="sync"`，因为官方文档称它是安全模式。你恢复该线程后，模型节点却重新运行了一次。原本它已经拿回结果了，若它带有副作用，现在就会被执行两次。

读完本节后，你将能够说出哪一个保存器调用使超步的哪一部分变得持久，以及崩溃会重复执行哪些步骤。你还可以利用任务命名空间构建幂等键。

## 每个超步的两次写入 {#s-the-checkpoint-write-path-and-durability-two-writes-for-every-superstep}

**put_writes：** 保存器调用，用于将单个已完成任务的写入结果保存为 `writes` 表中的若干行。这些行挂载在当前超步启动时所依据的那个检查点之下。

**put：** 保存器调用，用于将单个检查点（即一个超步结束后的完整状态）保存为 `checkpoints` 表中的一行。

当一个任务完成时，主循环会在内存中记录它的写入，并向后台执行器提交 `put_writes` {{code libs/langgraph/langgraph/pregel/_loop.py:523-551}}。默认情况下，没有任何逻辑等待这个 Future 完成。唯一的例外是 `DeltaChannel` 的写入：`_checkpointer_put_after_previous` 会等待所有待处理的写入 Future 以及前一次 put 完成 {{code libs/langgraph/langgraph/pregel/_loop.py:1748-1760}}。更新阶段结束后，`_put_checkpoint` 构造检查点并提交 `put` {{code libs/langgraph/langgraph/pregel/_loop.py:1275-1420}}。使用 `durability="sync"` 时，循环会在规划下一个超步之前等待这一次 put 的 Future 完成 {{code libs/langgraph/langgraph/pregel/main.py:3103-3105}}。而这就是 `sync` 所等待的全部内容。

使用 `durability="exit"` 时，运行期间从不调用 `put_writes`，中间步骤的 `_put_checkpoint` 也会跳过保存器 {{code libs/langgraph/langgraph/pregel/_loop.py:1325-1351}}。唯一的一次检查点只在整个运行退出时保存 {{code libs/langgraph/langgraph/pregel/_loop.py:1543-1553}}。

## 捕获到的调用顺序 {#s-the-checkpoint-write-path-and-durability-the-order-of-the-calls-captured}

我们在 x86 服务器虚拟机上用 Qwen3 4B 搭配 `SqliteSaver` 运行了一次 `create_agent`，并记录了每一次保存器调用。模型先发起了两次工具调用，随后给出了最终回答。以下是 sync 模式下从 tools 步骤到运行结束的轨迹：

```listing
title: durability="sync" 下 tools 步骤与最后 model 步骤的保存器调用
source: capture/lab/internals/03-checkpoint/trace.txt
lang: text
---
  [ 21] tick step=2 run=['tools', 'tools']
  [ 22]   task done  tools      -> loop.put_writes ['messages', 'branch:to:model']
  [ 23]   task done  tools      -> loop.put_writes ['messages', 'branch:to:model']
  [ 25]   loop._put_checkpoint source=loop exiting=False
  [ 27]     SAVER.put_writes ckpt=..3a2745cf3dd2 task=9360c94c channels=['messages', 'branch:to:model']
  [ 28]     SAVER.put_writes ckpt=..3a2745cf3dd2 task=b0bb9318 channels=['messages', 'branch:to:model']
  [ 29]     SAVER.put id=..0f5fddfed5a3 parent=..3a2745cf3dd2 step=2 source=loop
  [ 31] tick step=3 run=['model']
  [ 32]   task done  model      -> loop.put_writes ['messages']
  [ 34]   loop._put_checkpoint source=loop exiting=False
  [ 36]     SAVER.put id=..930ea1dbdfc0 parent=..0f5fddfed5a3 step=3 source=loop
  [ 39]     SAVER.put_writes ckpt=..0f5fddfed5a3 task=7f67758b channels=['messages']
```

请看第 34 至 39 行：步骤 3 的检查点已在第 36 行落盘，随后主循环继续推进；而该步模型任务 `7f67758b` 的写入直到第 39 行才到达保存器，甚至晚于已经包含其写入结果的检查点。这里虽然没有造成问题（因为检查点已经覆盖了整个步骤），但它清楚地证明：即使在 `sync` 模式下，主循环也并不会等待 `put_writes`。

真正的风险出现在超步内部更早的时刻。当同一个超步中还有其他兄弟任务仍在运行时，已经返回的任务只能依靠自己的 `put_writes` 来持久化输出。在一台有负载的虚拟机上，五个任务各自平均需要等待 3.0 至 4.4 毫秒才能完成该调用。[Figure](#fig-2-3) 放大展示了每个超步末尾的这段过程。

```figure
id: fig-2-3
kind: timeline
title: 单次 sync 运行中每个已完成任务等待 put_writes 落盘的耗时
claim: 在一次有负载的运行中，已完成任务有 3.0 至 4.4 毫秒处于非持久窗口期，而 sync 仅等待检查点 put 完成。
caption: 每个面板展示一个超步的末尾，聚焦于最后一个任务返回后的数毫秒。上方泳道为主循环，下方泳道为后台保存器。实心青色块为 put，空心框为 put_writes 调用，玫瑰红区域为任务尚未持久化的窗口期。面板之间的标签标出了下一个任务名称及其耗时。数据来自 capture/lab/internals/03-checkpoint/a_sync.trace.jsonl。
```

同一份轨迹还揭示了开局处的一个空隙：步骤 -1 的输入检查点在第 9 行才到达保存器，而 `__start__` 任务早在第 5 行就已返回。可见 `sync` 在第一个任务前并不等待输入检查点落盘，它等待的只是你的图中第一个用户节点之前的那一次检查点。

## 在任务完成与写入检查点之间发生崩溃 {#s-the-checkpoint-write-path-and-durability-a-crash-between-finished-tasks-and-the-checkpoint}

测试图在 `SqliteSaver` 上并行运行 `a`、`b`、`c`，随后汇聚到 `d`。`a` 让 Qwen3 4B 说出一种水果的名称，`b` 调用 `get_weather` 工具，`c` 等待两者都返回后等待设定的时长，然后调用 `os._exit(17)` 强行退出。接着由新进程通过 `invoke(None)` 恢复该线程并记录所有重新执行的节点。

**我们实测了**这一场景（x86 服务器虚拟机，每组 50 次测试，共两轮）。第一轮为完整的崩溃矩阵，第二轮复测 0 秒与 0.2 秒等待的组合并额外记录任务命名空间。置信区间采用 Wilson 95% 区间：

| 模式 | 崩溃前等待 | 第一轮：重跑 `a` | 第二轮：重跑 `a` | 汇总与 Wilson 95% 区间 |
|---|---|---|---|---|
| `sync` | 0 s | 49 of 50 | 48 of 50 | 97 of 100, 0.915 to 0.990 |
| `async` | 0 s | 45 of 50 | 50 of 50 | 95 of 100, 0.888 to 0.978 |
| `sync` | 0.2 s | 0 of 50 | 0 of 50 | 0 of 100 |
| `async` | 0.2 s | 0 of 50 | 0 of 50 | 0 of 100 |
| `exit` | 0 s 与 0.2 s | 无检查点，100/100 | 未运行 | |

在所有测试中，`b` 从未重新运行过。工具在几毫秒内返回，因此它的 `put_writes` 早在崩溃前就已完成。而 `a` 在 `c` 退出前仅数毫秒才刚刚返回，它的写入还在路上。至于 `exit` 模式下的每次测试都未留下任何检查点，恢复时一律抛出 `EmptyInputError: Received no input for __start__`。[Figure](#fig-2-3b) 绘制了每次试验的落点。

```figure
id: fig-2-3b
kind: chart
title: 超步中途崩溃后恢复运行重跑了哪些节点
claim: 无等待立即崩溃时，最后返回的模型节点在 sync 下重跑了 97/100 次、在 async 下重跑了 95/100 次，而等待 0.2 秒后全部为 0 次。
caption: 每个圆点代表一次试验，每格 50 次，共两轮。玫瑰红点重跑了模型节点 a 和崩溃节点 c，青色点仅重跑了 c，灰色点则没有任何可恢复的状态。数据来自 capture/lab/internals/03-checkpoint/crash.json 与 capture/lab/internals/03-checkpoint/taskns.json。
```

在 0 秒等待的情况下，持久性模式并没有带来任何区别：置信区间相互重叠，第二轮中 `async` 的重复次数甚至比 `sync` 还要高。两种模式都是在步骤末尾等待，而崩溃发生在步骤结束之前。真正的风险在于每个任务返回后的单个 `put_writes` 窗口期。在负载下的虚拟机上，`SqliteSaver` 的这次写入在 `sync` 下平均耗时 4.6 毫秒，在 `async` 下平均耗时 4.2 毫秒（[第 2.6 节](#s-checkpoint-growth-and-the-cost-of-a-superstep)）。在智能体中，模型节点经常在另一个较慢的并行兄弟节点还在运行时先返回，这正是风险窗口所在。

## 为什么恢复总能找回正确的任务 {#s-the-checkpoint-write-path-and-durability-why-a-resume-finds-the-right-tasks}

**任务 ID（Task id）：** 某个超步内单个任务的唯一标识。主循环通过 `xxh3` 哈希计算得出 {{code libs/langgraph/langgraph/pregel/_algo.py:616-623}} {{code libs/langgraph/langgraph/pregel/_algo.py:990-997}}。PUSH 任务哈希 6 个字段，PULL 任务哈希 5 个固定字段加触发通道列表，内容包括检查点 ID、命名空间、步骤号、节点名、PULL/PUSH 类型，以及触发器或 `Send` 索引。

任务的写入会连同任务 ID 一起保存在该超步起始检查点的名下 {{code libs/langgraph/langgraph/pregel/_loop.py:523-531}}。恢复运行时，主循环加载该检查点并规划完全相同的任务，从而算出完全相同的任务 ID。凡是已有已保存写入的任务会直接复用这些写入 {{code libs/langgraph/langgraph/pregel/_loop.py:841-854}}，运行器仅执行那些没有写入记录的任务 {{code libs/langgraph/langgraph/pregel/main.py:3085}}。而执行失败或停在中断上的任务没有已保存输出，因此会重新运行 {{code libs/langgraph/langgraph/pregel/_task_status.py:99-129}}。

由于检查点 ID 本身每次都是新生成的 `uuid6` {{code libs/langgraph/langgraph/pregel/_checkpoint.py:334}}，任务 ID 能够保持一致的前提是起始检查点已经保存。如果连起始检查点都丢失了，恢复就会从更早的检查点重新开始，并生成全新的任务 ID。在第二轮的 200 次试验中从未发生过这种情况，因为这些试验中 `a` 的模型调用耗时远大于前一个检查点 `put` 的耗时。

## 将任务命名空间用作幂等键 {#s-the-checkpoint-write-path-and-durability-the-task-namespace-as-an-idempotency-key}

节点可以从配置中读取自己的任务命名空间 `<node>:<task id>`。崩溃矩阵第二轮在每个节点的第一行就记录了这个值：

```listing
title: 在节点内读取任务命名空间
source: capture/lab/internals/03-checkpoint/crash.py
lang: python
---
        rec["ns"] = get_config()["configurable"]["checkpoint_ns"]
```

```listing
title: 崩溃运行与恢复运行中的命名空间一致性统计
source: capture/lab/internals/03-checkpoint/taskns.txt
lang: text
note: 仅保留每组测试的命名空间匹配计数。
---
  durability=sync  wait=0.0s: {"n": 50, "categories": {"a and c": 48, "only c": 2}, … "ns": {"c ns same": 50, "a ns same when a rerun": 48, "a rerun": 48, "b ns same when b rerun": 0, "b rerun": 0}}
  durability=async wait=0.0s: {"n": 50, "categories": {"a and c": 50}, … "ns": {"c ns same": 50, "a ns same when a rerun": 50, "a rerun": 50, "b ns same when b rerun": 0, "b rerun": 0}}
```

每一个重新运行的节点都保留了与首次运行完全相同的命名空间：200 次试验中 `c` 匹配 200 次，98 次重跑中 `a` 匹配 98 次。只要以该命名空间作为副作用的幂等键，这 98 次 `a` 的重复执行就会全部跳过，无论在 `sync` 还是 `async` 下都成立。

因此，请把节点副作用与它的命名空间绑定。像[第 5.3 节](#s-durability-modes-and-a-crash-between-two-steps)演示的那样把键与副作用一并写入存储，检测到键已存在时直接跳过即可。新一轮对话会规划带有全新 ID 的新任务，因此新轮次中的相同请求会被视为新的副作用。而在 `exit` 模式下崩溃后没有任何状态可恢复，此时应基于你自己的业务数据来构造幂等键。

请记住，任务命名空间仅在起始检查点已保存时保持稳定。如果该检查点本身也丢失了，重放会算出全新的任务 ID，此时只有像订单 ID 这样由你自行持久化的业务键才能防止副作用重复执行。

```takeaways
- 无论在 sync 还是 async 模式下，崩溃前刚刚返回结果的节点在恢复时都可能再次运行。
- 从 get_config 读取 checkpoint_ns 作为节点副作用的幂等键，并与副作用本身一同持久化。
- 基于其他工程需求选择 sync 或 async，因为两者都无法保护在最后几毫秒内刚返回的并行任务。
- exit 模式线程崩溃后只能从原始输入重新启动，因为调用 invoke(None) 会抛出 EmptyInputError。
```

Sources: 轨迹与实验记录 capture/lab/internals/03-checkpoint/trace.txt, capture/lab/internals/03-checkpoint/run.py, capture/lab/internals/03-checkpoint/a_sync.trace.jsonl, capture/lab/internals/03-checkpoint/a_async.trace.jsonl, capture/lab/internals/03-checkpoint/a_exit.trace.jsonl, capture/lab/internals/03-checkpoint/crash.py, capture/lab/internals/03-checkpoint/crash.txt, capture/lab/internals/03-checkpoint/crash.json, capture/lab/internals/03-checkpoint/taskns.txt, capture/lab/internals/03-checkpoint/taskns.json, capture/lab/internals/08-costs/trace.txt；源码位置 libs/langgraph/langgraph/pregel/_loop.py, libs/langgraph/langgraph/pregel/main.py, libs/langgraph/langgraph/pregel/_algo.py, libs/langgraph/langgraph/pregel/_task_status.py 与 libs/langgraph/langgraph/pregel/_checkpoint.py（langgraph 1.2.22）。
