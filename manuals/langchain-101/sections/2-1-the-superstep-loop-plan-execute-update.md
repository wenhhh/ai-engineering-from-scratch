# 超步循环：规划、执行、更新

> 把每个超步（Superstep）视作一次原子事务：并行写入会按任务路径顺序同时生效，切勿让你的状态依赖哪个节点先结束。

两个并行节点各自向模型请求一个结果，并追加到同一个列表中。你的日志显示多数时候 `b` 比 `a` 先返回，但状态列表里永远是 `a` 排在前面。状态中的顺序本质上是一种排序顺序，运行时在节点启动前就已经把它固定好了。

读完本节后，你将能够逐行看懂超步追踪日志，并根据通道版本号预测下一个会运行的节点。你还可以预测并行写入的合并顺序，并设置能够准确换算模型调用次数的递归限制。

## 循环中的三个阶段 {#s-the-superstep-loop-plan-execute-update-three-phases-in-one-loop}

**超步（Superstep）：** LangGraph 主循环中的一轮迭代。它先规划所有就绪的任务，并行运行它们，然后一次性应用它们产生的全部写入。

这个循环的代码非常精炼：`loop.tick()` 负责规划，`runner.tick()` 运行所有尚未保存写入结果的已规划任务，随后 `loop.after_tick()` 应用写入并保存一个检查点 {{code libs/langgraph/langgraph/pregel/main.py:3081-3105}}。节点绝不会看到同一个超步中其他节点产出的写入；它读到的始终是上一个超步结束时的值。

**规划（Plan）。** `prepare_next_tasks` 会构建两类任务 {{code libs/langgraph/langgraph/pregel/_algo.py:392}}。PULL 任务指的是触发通道中有值、且该通道版本号高于节点上次所见版本号的节点 {{code libs/langgraph/langgraph/pregel/_algo.py:1260-1277}}。PUSH 任务则是 `__pregel_tasks` 通道中等待执行的一个 `Send` 请求 {{code libs/langgraph/langgraph/pregel/_algo.py:441-466}}。

**执行（Execute）。** 运行器并行启动这些任务。每当一个任务完成，循环会记录其写入并在后台交给检查点器保存。[第 2.3 节](#s-the-checkpoint-write-path-and-durability)将跟踪这条写入路径。

**更新（Update）。** 最后一个任务结束后，`apply_writes` 会对任务排序、按通道分组全部写入，并对每个通道仅调用一次更新（传入整组写入）{{code libs/langgraph/langgraph/pregel/_loop.py:732-738}}。接着 `_put_checkpoint` 保存更新后的状态 {{code libs/langgraph/langgraph/pregel/_loop.py:774}}。

## 一次被捕获的智能体运行 {#s-the-superstep-loop-plan-execute-update-one-agent-run-captured}

我们对 `langgraph` 1.2.22 的循环函数进行插桩以记录每次内部调用，随后在 x86 服务器虚拟机上使用 Ollama 运行的 Qwen3 4B（temperature=0）执行 `create_agent`。输入提示词为 `Weather in Paris and Oslo?`。模型在第一轮回复中请求了两次 `get_weather` 调用（耗时 3.64 秒），并在第二轮回复中作答（耗时 1.59 秒）。这些耗时来自一台有负载的虚拟机上的单次运行，请重点关注步骤顺序和数量而非秒数。以下是该追踪中的第 1 步和第 2 步：

```listing
title: model 步骤与 tools 步骤的规划、执行与更新轨迹
source: capture/lab/internals/01-superstep/trace.txt
lang: text
note: 仅展示运行的第 1 步和第 2 步，省略模型写入细节以及各阶段之间的保存器日志。
---
[ 12] PLAN step=1 stop=9999 updated_channels=['branch:to:model', 'messages']
        task __pregel_pull model  id=c716c241 path=('__pregel_pull', 'model') triggers=['branch:to:model']
        versions_seen(before)={'__input__': {}, '__start__': {'__start__': 1}}
[ 13] TICK step=1 returns=True status=pending run=['model']
        channel_versions={'__start__': 2, 'branch:to:model': 2, 'messages': 2}
…
[ 15] UPDATE order=["model@('__pregel_pull', 'model')"]
…
        versions_changed={'__pregel_tasks': [None, 3], 'branch:to:model': [2, 3], 'messages': [2, 3]}
        versions_seen_updated={'model': {'branch:to:model': 2}}
        updated_channels=['__pregel_tasks', 'messages']
…
[ 18] PLAN step=2 stop=9999 updated_channels=['__pregel_tasks', 'messages']
        task __pregel_push tools  id=7bd87c87 path=('__pregel_push', 0, False) triggers=['__pregel_push']
        task __pregel_push tools  id=81e79e5c path=('__pregel_push', 1, False) triggers=['__pregel_push']
…
[ 25] UPDATE order=["tools@('__pregel_push', 0, False)", "tools@('__pregel_push', 1, False)"]
```

`create_agent` 会把每次工具调用转换成独立的 `Send`，因此两次工具调用就变成了 `tools` 节点的两个 PUSH 任务 {{code libs/langchain_v1/langchain/agents/factory.py:2031-2032}}。每个任务都会获得自己的任务 ID 和路径索引。[Figure](#fig-2-1) 绘制了本次运行全部六个超步中每个通道的版本演进。

```figure
id: fig-2-1
kind: timeline
title: 一次 create_agent 运行的六个超步与通道版本变化
claim: 同一个超步内的所有写入都会获得相同的新版本号，且节点仅在其触发通道的版本新于它上次所见版本时才会运行。
caption: 每一列代表一个超步，从输入步骤一直到再无任务可规划的步骤。琥珀色标签为该步规划的任务。通道行中，实心格子表示发生写入及新版本号，虚线格子表示该通道被读取后清空。琥珀色箭头从触发版本号指向它触发的任务。数据来自 capture/lab/internals/01-superstep/trace.jsonl。
```

## 版本号决定下一步运行谁 {#s-the-superstep-loop-plan-execute-update-versions-decide-what-runs-next}

**通道版本（Channel version）：** 循环在检查点中为每个通道存储的整数。只要某通道在超步中发生变更，就会获得一个新版本号。

版本号的递增规则简单且全局统一：`apply_writes` 取出所有通道中的当前最高版本号并加 1 {{code libs/langgraph/langgraph/pregel/_algo.py:271-282}}，然后把同一个新版本号赋给该超步中所有发生变更的通道。在上面的第 1 步中，`messages`、`__pregel_tasks` 和 `branch:to:model` 一起升至版本 3。

**versions_seen：** 检查点中的一张映射表，记录每个节点上次运行时其各个触发通道的版本号。

`apply_writes` 只会更新触发了该次任务的那些通道的 `versions_seen` {{code libs/langgraph/langgraph/pregel/_algo.py:262-269}}。第 1 步结束后，`model` 已见过版本 2 的 `branch:to:model`。到第 3 步时该通道升至 4，因此 `model` 再次运行。而 PUSH 任务的触发器是 `__pregel_push`（它本身不是状态通道），所以轨迹中 `tools` 的 `versions_seen` 始终为 `{}`。

还有一个细节解释了运行为何会终止：`branch:to:model` 是一个 `EphemeralValue` 通道。当 `model` 读取它时，循环会将其清空，但仍会给它递增新版本号 {{code libs/langgraph/langgraph/pregel/_algo.py:284-292}}。到第 4 步时，它的版本号是 5，而 `model` 只见过 4，但该通道此时为空。规划阶段要求“既有更新的版本号又有非空值”，于是没有任何任务被规划，循环就此停止。

## 写入按任务路径顺序合并 {#s-the-superstep-loop-plan-execute-update-writes-merge-in-task-path-order}

`apply_writes` 在应用任何写入之前，会先按任务路径（Task path）对任务排序 {{code libs/langgraph/langgraph/pregel/_algo.py:256}}。这样无论各任务实际以什么顺序执行完毕，归约器（Reducer）收到的写入顺序永远是固定的。

**我们实测了**这一行为：在 x86 服务器虚拟机上用 Qwen3 4B 运行，每种情况 3 次。两个并行节点 `a` 和 `b` 各自请求模型回答，并通过 `operator.add` 追加到同一个列表中。其中一个节点要求生成 60 个词，另一个只要求生成 1 个词：

```listing
title: 六次运行、两种完成顺序、同一种合并顺序
source: capture/lab/internals/02-channels/trace.txt
lang: text
note: 每对元组按节点实际返回的先后顺序列出节点名及其模型调用耗时（秒）。
---
slow node=a: finish order (node, model seconds)=[('a', 5.58), ('b', 5.75)]  merged list=['a', 'b']
slow node=a: finish order (node, model seconds)=[('b', 0.6), ('a', 5.93)]  merged list=['a', 'b']
slow node=a: finish order (node, model seconds)=[('b', 0.6), ('a', 5.85)]  merged list=['a', 'b']
slow node=b: finish order (node, model seconds)=[('b', 5.48), ('a', 5.62)]  merged list=['a', 'b']
slow node=b: finish order (node, model seconds)=[('b', 5.7), ('a', 5.83)]  merged list=['a', 'b']
slow node=b: finish order (node, model seconds)=[('b', 5.67), ('a', 5.8)]  merged list=['a', 'b']
```

模型调用的实际耗时并未按我们要求的长短区分开，因为单个 CPU 上的 Ollama 服务同时响应两个节点，短回答有时会排在长回答后面。6 次运行中有 5 次是 `b` 先返回，但 6 次运行中最终合并列表全部都是 `['a', 'b']`。

PULL 路径永远排在 PUSH 路径之前。同一超步中，由 `Command(goto=...)` 按名称启动的节点所产生的写入，会先于 `Send` 任务产生的写入被应用。在捕获测试中，节点 `a` 向模型询问一个城市并派发 `c` 去查天气。规划器先列出了 `c`，但更新阶段却先应用了 `b`：

```listing
title: 同一个超步中的一个 PULL 任务与一个 PUSH 任务
source: capture/lab/internals/06-send-command/trace.txt
lang: text
---
  PLAN step=2: push c path=('__pregel_push', 0, False) triggers=['__pregel_push'] id=5f91e09b; pull b path=('__pregel_pull', 'b') triggers=['branch:to:b'] id=5bbd9a1a
  UPDATE order=["b@('__pregel_pull', 'b')", "c@('__pregel_push', 0, False)"] -> updated=['results'] versions={'__pregel_tasks': [3, 4], 'branch:to:b': [3, 4], 'results': [3, 4]}
```

[Figure](#fig-2-1b) 将这两种顺序并列对比。这意味着合并后列表的元素顺序在多次运行间是稳定的，可以直接编写确定性测试。这也同时意味着，只保留最后一个值的归约器最终保留的是路径排在最后的那个任务的值，最慢完成的任务没有任何决定权。

```figure
id: fig-2-1b
kind: comparison
title: 任务完成顺序与写入应用顺序对比
claim: 节点在六次运行中按两种不同顺序返回，但由于 apply_writes 按路径排序，它们的写入在六次中全部按先 a 后 b 的顺序应用。
caption: 每一行代表一次运行。左侧按节点实际返回顺序列出节点及模型调用秒数；右侧为 apply_writes 实际采用的应用顺序。最后一行展示同时包含 PULL 与 PUSH 任务的超步，虚线框代表 PUSH 任务。数据来自 capture/lab/internals/02-channels/trace.txt 与 capture/lab/internals/06-send-command/trace.txt。
```

## 递归限制究竟统计什么 {#s-the-superstep-loop-plan-execute-update-what-the-recursion-limit-counts}

循环将 `stop` 设为“当前步骤号 + 限制值 + 1”，当步骤号超过 `stop` 时报错终止 {{code libs/langgraph/langgraph/pregel/_loop.py:1923}} {{code libs/langgraph/langgraph/pregel/_loop.py:666}}。因此递归限制统计的是超步数量，隐藏的 `__start__` 步骤也算在其中。

**我们实测了** x86 服务器虚拟机上使用 Qwen3 4B 的实际计数，每个限制值运行一次，提示词要求模型每轮都调用工具：

| `recursion_limit` | 执行的超步数 | 报错前的模型调用次数 |
|---|---|---|
| 1 | 2 | 1 |
| 4 | 5 | 2 |
| 5 | 6 | 3 |
| 10 | 11 | 5 |
| 25 | 26 | 13 |

对于新输入，限制值 k 会运行 k + 1 个超步，模型大约执行 k 除以 2 次。而在中断线程上以限制值 4 恢复运行，则会执行 6 个超步（步骤 2 至步骤 7）。`create_agent` 将其图的上限设为 9,999 {{code libs/langchain_v1/langchain/agents/factory.py:1902}}，而普通 `StateGraph` 默认为 10,007 {{code libs/langgraph/langgraph/_internal/_config.py:42-44}}。

## 实战建议 {#s-the-superstep-loop-plan-execute-update-what-to-do-with-this}

当顺序无关紧要时，请编写结果不依赖输入顺序的归约器（例如求和或集合并集）。当顺序确有意义时，请依赖稳定可靠的任务路径顺序并为其编写测试，切勿把完成时间的日志顺序当成状态顺序。

只要有两个并行节点会写入同一个状态键，即使你预期同一时间只会有一个写入者，也请为其配置归约器。[第 2.2 节](#s-channels-and-colliding-writes)将展示漏掉一个归约器会如何锁死整个线程。

为智能体设置限制时，请按模型调用次数而非图步数来折算。若预算允许 n 次模型调用，请将 `recursion_limit` 设为 2n；如果你还挂载了 `before_model` 或 `after_model` 钩子节点，每个钩子会在每次模型调用时额外增加一个超步，记得一并计入。

```takeaways
- 通过版本号阅读轨迹：节点仅在触发通道版本高于其 versions_seen 记录时运行。
- 并行写入总是按任务路径顺序合并（PULL 优先于 PUSH），与任务完成先后无关。
- 为所有可能被并行节点写入的状态键配置归约器。
- 将 recursion_limit 设为允许模型调用次数的两倍，并加上每次调用中钩子节点增加的超步数。
```

Sources: 轨迹与实验记录 capture/lab/internals/01-superstep/trace.txt, capture/lab/internals/01-superstep/trace.jsonl, capture/lab/internals/01-superstep/run.py, capture/lab/internals/02-channels/trace.txt, capture/lab/internals/06-send-command/trace.txt, capture/lab/internals/07-create-agent/trace.txt, capture/lab/internals/common/instrument.py, capture/lab/internals/common/real.py；源码位置 libs/langgraph/langgraph/pregel/main.py, libs/langgraph/langgraph/pregel/_loop.py, libs/langgraph/langgraph/pregel/_algo.py 与 libs/langgraph/langgraph/_internal/_config.py（langgraph 1.2.22）；libs/langchain_v1/langchain/agents/factory.py（langchain==1.5.0）。
