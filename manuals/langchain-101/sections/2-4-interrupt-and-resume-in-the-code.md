# interrupt() 与 Command(resume)：恢复索引与中断 ID

> 恢复执行会从节点的第一行重新运行整个节点（包括其中的模型调用），并按位置顺序匹配回答，因此请把模型调用移出中断节点，并始终通过 ID 映射表恢复。

你的图需要同时向两个人提问：一条分支询问旅客，另一条分支询问审批人。两个节点都会先让模型生成各自的问题。两条问题都显示在了前端界面上。审批人先点了同意，你的服务端随之发送 `Command(resume="OK")`。结果 LangGraph 抛出了 `RuntimeError`，什么都没有恢复。当你改用映射表传入两份回答后运行终于继续，但账单显示模型又把同样的问题重新生成了一遍。

读完本节后，你将能够逐行追踪一次通过 `interrupt()` 恢复的执行过程，并预测每次调用会拿到哪个回答。你还可以用单次调用恢复多个等待中的节点，并准确算出恢复操作会重复多少次模型调用。

## interrupt() 每次调用时的行为 {#s-interrupt-and-resume-in-the-code-what-interrupt-does-on-each-call}

**恢复列表（Resume list）：** 单个任务迄今为止收到的所有回答列表，作为写入保存在 `__resume__` 通道中。

`interrupt()` 会在任务的暂存区（Scratchpad）中维护一个计数器。每次被调用时，它会取当前索引并依次尝试以下三个来源 {{code libs/langgraph/langgraph/types.py:1029-1058}}：

1. 如果该任务的恢复列表在这个索引位置上已有回答，就直接返回该回答。这代表对先前已回答问题的重放。
2. 否则，如果本次恢复命令为整张图携带了单个全局回答，就将该回答追加到恢复列表、保存列表并返回它。
3. 否则，携带一个新的 `Interrupt` 抛出 `GraphInterrupt`，当前节点暂停。

**中断 ID（Interrupt id）：** 单个问题的唯一标识。它由任务命名空间的 `xxh3` 哈希值构成，并在该任务遇到第 n 个尚未回答的问题时拼接上 `|n` {{code libs/langgraph/langgraph/types.py:583-589}}。

当任务抛出 `GraphInterrupt` 时，运行器会把问题与恢复列表作为该任务的写入保存下来 {{code libs/langgraph/langgraph/pregel/_runner.py:594-600}}。中断 ID 本身无需存储，主循环会根据命名空间与已有回答数量重新计算。保存器则把问题以索引 -3 写入 `__interrupt__`，把每个回答以索引 -4 写入 `__resume__` {{code libs/checkpoint/langgraph/checkpoint/base/__init__.py:824}}。

## 同一线程上的三次调用轨迹 {#s-interrupt-and-resume-in-the-code-three-calls-on-one-thread-captured}

捕获图在 `START` 之后并行运行 `ask`、`approve` 与 `other`，然后汇聚到 `after`。测试在 x86 服务器虚拟机上使用 temperature=0 的 Qwen3 4B。`ask` 先让模型生成一个问题并调用 `interrupt()`，再让模型生成第二个问题并再次调用 `interrupt()`；`approve` 让模型生成一个问题并调用一次 `interrupt()`；`other` 调用天气工具与模型，从不中断。每个节点都在第一行记录自己的命名空间与恢复列表，并记录每一次模型调用。

第一次 `invoke` 返回了两个中断；与此同时 `other` 已运行完毕，其写入也已保存：

```listing
title: 第 1 次运行：返回两个中断及重新计算得到的 ID
source: capture/lab/internals/04-interrupt/trace.txt
lang: text
---
  returned interrupt id=462dc352bc169ed50a32e43c579712fb value={'q': 'Which city would you like to visit?'}
  returned interrupt id=11314d20c136a4a3ec3a8a26c24243c9 value={'q': 'Could you please approve a travel budget of 900 EUR for the upcoming business trip to Berlin?'}
…
  recompute id for ask: xxh3_128(task_checkpoint_ns='ask:db8df5fb-7f77-0ac1-61de-e4a38b97c8a0') = 462dc352bc16... matches=True
  recompute id for approve: xxh3_128(task_checkpoint_ns='approve:56f9f439-6fe7-44ef-ec89-762fd2b36cf4') = 11314d20c136... matches=True
```

如果此时仅用单个普通值恢复，图会直接报错，没有任何节点或模型调用会运行。主循环会检查待处理的中断数量，一旦超过一个，就强制要求传入从 ID 到回答的映射字典 {{code libs/langgraph/langgraph/pregel/_loop.py:1066-1075}}：

```listing
title: 第 2a 次运行：为两个待答问题只传入单个回答
source: capture/lab/internals/04-interrupt/trace.txt
lang: text
---
## run 2a: Command(resume='yes') without an id while 2 interrupts are pending
  raises RuntimeError: When there are multiple pending interrupts, you must specify the interrupt id when resuming. Docs: https://docs.langchain.com/oss/python/lan
```

改用 ID 映射表后运行成功。两个节点都从各自的第一行重新开始执行，并且都在到达 `interrupt()` 之前再次调用了模型。`approve` 拿到 `OK` 后顺利结束；`ask` 为第一个问题拿到 `A1`，随后让模型生成第二个问题并携带新 ID 再次暂停。而 `other` 没有再运行，主循环直接重用了它已保存的写入：

```listing
title: 第 2b 次运行：按 ID 传入回答映射表
source: capture/lab/internals/04-interrupt/trace.txt
lang: text
---
## run 2b: Command(resume={ask_id: 'A1', approve_id: 'OK'})
…
    {"node": "ask", "event": "enter (first line)", "ns": "ask:db8df5fb-7f77-0ac1-61de-e4a38b97c8a0", "scratchpad.resume": ["A1"], "null_resume": null}
    {"node": "ask", "event": "model call -> 'Which city would you like to visit?'", "model_s": 1.16}
    {"node": "ask", "event": "interrupt #0 returned 'A1'"}
…
  tick step=1 returns=True to_run=['approve', 'ask'] reapplied(no rerun)=['other']
  returned interrupt id=177b6fc6979f90e1a13103fec68d96fb value={'q': 'How many nights will the traveller stay at A1?'}
  second interrupt id expected = xxh3_128(ns + '|1') = 177b6fc6979f... matches=True
```

第三次调用 `Command(resume='A2')` 不需要传 ID，因为此时只剩下一个未回答的问题。`ask` 第三次从头开始运行：它再次让模型生成第一个问题，然后从恢复列表里重放了 `A1`；接着再次让模型生成第二个问题，并从命令中拿到了 `A2`。[Figure](#fig-2-4) 绘制了这三次调用的全过程。

```figure
id: fig-2-4
kind: timeline
title: 三次调用依次回答两个并行节点中的三个问题
claim: 每次恢复都会从第一行重新执行等待中的节点及其模型调用，按索引重放已保存的回答，且绝不会重跑已完成的 other 节点。
caption: 列按时间顺序对应各次调用，行对应四个节点。琥珀色格子表示在中断处暂停并附带中断 ID，青色格子表示运行完成，虚线格子表示直接重应用已保存的写入。每个格子内的列表为节点在第一行看到的恢复列表。底部各行统计模型调用次数并列出每次调用保存的检查点。数据来自 capture/lab/internals/04-interrupt/trace.txt。
```

## 重放的额外开销 {#s-interrupt-and-resume-in-the-code-what-the-replay-costs}

整张图里原本只有 5 个模型提示词：`ask` 中 2 个，`approve`、`other` 与 `after` 中各 1 个。但三次调用一共发起了 9 次模型调用：

```listing
title: 每次图调用触发的模型调用次数
source: capture/lab/internals/04-interrupt/trace.txt
lang: text
---
## model calls per invocation: {'run 1': 3, 'run 2a': 0, 'run 2b': 3, 'run 3': 3}
```

`ask` 的第一个问题一共发给了模型三次，它的第二个问题和 `approve` 的问题各自发给了模型两次。在 temperature=0 下，重放生成的问题字面完全一致；但如果是带采样的模型，重放时就可能生成不同的问题文本。由于回答仍然按位置索引匹配，最终就会变成用户回答了一个问题，节点内部却看到另一个问题。

## 超步内部不会产生新检查点 {#s-interrupt-and-resume-in-the-code-no-new-checkpoint-inside-a-superstep}

在该线程上执行了三次有效调用，但检查点历史中只有 4 个检查点，而不是 6 个：

```listing
title: 三次调用后的检查点历史
source: capture/lab/internals/04-interrupt/trace.txt
lang: text
---
## checkpoint history (newest first)
  step=2 source=loop next=() id=..bc1c0b7b902f
  step=1 source=loop next=('after',) id=..9a14716dbcea
  step=0 source=loop next=('ask', 'approve', 'other') id=..1ca1bd022200
  step=-1 source=input next=('__start__',) id=..88027e62558c
```

第 2b 次运行结束时 `ask` 仍在等待，这意味着步骤 1 的超步尚未完成。所有已填入的回答和第二个新问题，都与 `other` 的写入一起挂在检查点 `1ca1bd022200` 上作为待处理写入。只有当一个超步里的全部任务都执行完毕后，才会生成新的检查点。因此，用于列出检查点的时间旅行工具不会在同一节点两次回答之间看到独立的历史节点。

## 最佳实践 {#s-interrupt-and-resume-in-the-code-what-to-do}

从 `get_state(config).tasks` 读取待处理的中断，并始终使用 `Command(resume={id: value})` 恢复。只要字典里的每个键都是 `xxh3` 十六进制 ID，无论当前有多少个待处理中断，主循环都会将其按映射表解析 {{code libs/langgraph/langgraph/pregel/_loop.py:1045-1064}}。我们没有单独在只有 1 个中断时实测映射表形式，但请始终统一使用这种形式，以免日后新增第二条带提问的分支时把服务端搞崩。

将负责生成问题的模型调用拆到调用 `interrupt()` 的节点之前的一个独立节点中。前置节点跑完并保存写入后，恢复执行就不会再重跑它，正如此处 `other` 节点的表现一样。这样生成的问题在每次重放时都保持固定，你也只需支付一次模型调用费用。

确保节点内部多次调用 `interrupt()` 的顺序在每次运行中完全固定，切勿根据可能变化的状态条件跳过其中某一次。回答是按位置索引而非按问题内容匹配的。

中断 ID 是单个问题的稳定标识符。它仅取决于任务命名空间，而[第 2.3 节](#s-the-checkpoint-write-path-and-durability)已经实测证明该命名空间在进程崩溃和重启后依然保持一致。请直接用它作为前端界面和数据库里保存该问题的主键。

```takeaways
- 哪怕只有一个待回答问题，也统一使用 Command(resume={interrupt_id: value}) 恢复。
- 把生成问题的模型调用放到独立的前置节点中，不要放在会触发中断的节点里面。
- 保持节点内 interrupt() 调用的顺序恒定，因为回答是按索引号匹配的。
- 在业务数据库中使用中断 ID 作为每个问题的主键。
```

Sources: 轨迹与实验记录 capture/lab/internals/04-interrupt/trace.txt, capture/lab/internals/04-interrupt/run.py, capture/lab/internals/04-interrupt/run1.trace.jsonl, capture/lab/internals/04-interrupt/run2b.trace.jsonl, capture/lab/internals/common/real.py；源码位置 libs/langgraph/langgraph/types.py, libs/langgraph/langgraph/pregel/_loop.py, libs/langgraph/langgraph/pregel/_algo.py 与 libs/langgraph/langgraph/pregel/_runner.py（langgraph 1.2.22）；libs/checkpoint/langgraph/checkpoint/base/__init__.py（langgraph-checkpoint 4.3.2）。
