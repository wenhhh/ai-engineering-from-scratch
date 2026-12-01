# 持久性模式与两步之间的崩溃

> 没有任何持久性模式能够保护刚刚返回的任务，而且模型还可能对同一笔扣款发起两次请求，因此必须为每个副作用（Side effect）设置业务键并先查询本地记录。

你的智能体在一个工具中完成银行卡扣款，片刻之后进程崩溃。你重启服务并恢复该线程。你明明传入了 `durability="sync"`，因为文档将其列为持久性最强的模式，可账本里这笔订单还是出现了两笔扣款记录。

读完本节后，你将能够说出每种持久性模式保存的内容与等待的时机，能够预测崩溃后恢复执行时会重跑哪些步骤，并能确保副作用只执行一次。

## 三种模式 {#s-durability-modes-and-a-crash-between-two-steps-three-modes}

**持久性模式（Durability mode）：** `invoke` 和 `stream` 的 `durability` 参数，用于决定运行期间何时写入检查点，可选值为 `sync`、`async` 或 `exit`。

文档的 checkpointers 页面按持久性从低到高排列了这三种模式 {{docs oss/python/langgraph/checkpointers}}。在源码中，`sync` 只比另一种模式多了一次等待，而且仅有这一次。[第 2.3 节](#s-the-checkpoint-write-path-and-durability)追踪了单次运行中的所有保存器调用。无论在哪种模式下，循环都会在后台通过 `put_writes` 保存每个已完成任务的输出；而 `sync` 仅是在每一步结束时等待该步检查点的 `put` 完成，然后再规划下一步。

| 模式 | 循环在运行期间保存什么 | 它会等待什么 | 实测中崩溃后恢复时会重跑什么 |
|---|---|---|---|
| `exit` | 在运行结束、失败或触发中断前不保存任何内容 | 什么都不等 | 从原始输入开始整次重跑 |
| `async` | 在后台保存每个检查点及各任务的写入 | 什么都不等 | 刚刚返回但写入尚未落盘的任务，以及上次已保存检查点之后的步骤 |
| `sync` | 与 `async` 相同 | 在进入下一步前等待每步检查点的 `put` 完成 | 刚刚返回但写入尚未落盘的任务 |

源码中的默认模式是 `async` {{code libs/langgraph/langgraph/pregel/main.py}}。checkpointers 页面没有说明默认模式是什么，而 Agent Server 页面注明默认是 `async` {{docs langsmith/agent-server}}。本手册将这处文档遗漏记录为冲突 D119。

捕获套件在 `InMemorySaver` 上以三种模式分别运行了一个双节点图，并统计了保存的检查点数量：

```listing
title: 每种模式下保存的检查点数
source: capture/out/31-durability.txt
lang: text
---
durability=sync: result {'n': 2}, 4 checkpoints, steps [2, 1, 0, -1]

durability=async: result {'n': 2}, 4 checkpoints, steps [2, 1, 0, -1]

durability=exit: result {'n': 2}, 1 checkpoints, steps [2]
```

`exit` 仅保存最后一个检查点，因此以 `exit` 模式运行的线程没有可供回溯的历史记录。

## 无检查点器时使用 sync {#s-durability-modes-and-a-crash-between-two-steps-sync-with-no-checkpointer}

当没有配置检查点器时，所有模式都会发出“无效果”警告。`async` 和 `exit` 随后可以正常运行，而 `sync` 无论在 `invoke` 还是 `stream` 中都会直接抛出异常：

```listing
title: 未配置检查点器时传入 durability="sync" 的报错
source: capture/out/31-durability.txt
lang: text
---
durability=sync invoke: raised AttributeError: 'SyncPregelLoop' object has no attribute '_put_checkpoint_fut'
  warning: `durability` has no effect when no checkpointer is present.
```

这是因为循环试图等待一个它从未启动过的检查点写入操作 {{code libs/langgraph/langgraph/pregel/main.py}}。这就是在固定版本中尚未关闭的 issue #9267，本手册将其记录为冲突 D6。只有在图配备了检查点器时才能传入 `durability="sync"`。旧参数 `checkpoint_during` 依然可用，但会触发 `LangGraphDeprecatedSinceV10` 弃用警告。

## 刚刚返回的任务 {#s-durability-modes-and-a-crash-between-two-steps-a-task-that-just-returned}

**副作用（Side effect）：** 节点或工具在图状态之外产生的变更，例如扣款或发送电子邮件。检查点无法撤销这种变更。

运行时部分专门针对 `sync` 本应覆盖的场景做了测试：三个节点在 `SqliteSaver` 上并行执行，`a` 让 Qwen3 4B 说出一种水果，`b` 调用天气工具，`c` 等前两者都返回后等待指定时间并退出进程。随后由新进程通过 `invoke(None)` 恢复该线程。

**我们实测了**这一过程：环境为 x86 服务器虚拟机，每组 50 次试验、共运行两轮。区间为 Wilson 95% 置信区间：

| 模式 | 崩溃前的等待时间 | 第 1 轮与第 2 轮中 `a` 重跑次数 | 合并统计 |
|---|---|---|---|
| `sync` | 0 s | 50 次中 49 次，50 次中 48 次 | 100 次中 97 次，0.915 至 0.990 |
| `async` | 0 s | 50 次中 45 次，50 次中 50 次 | 100 次中 95 次，0.888 至 0.978 |
| `sync` 与 `async` | 0.2 s | 两轮均为 50 次中 0 次 | 200 次中 0 次 |
| `exit` | 0 s 与 0.2 s | 无检查点，100 次中 100 次 | |

两者的置信区间重叠，因此在这里 `sync` 并不比 `async` 提供更多保护。`a` 在崩溃前几毫秒刚返回，它的 `put_writes` 调用还没来得及完成。两种模式都只在步骤结束时等待，而崩溃发生在此之前。等待 0.2 秒后，所有试验的写入都已落盘。`exit` 的所有试验均未留下检查点，调用 `invoke(None)` 时都会抛出 `EmptyInputError`。

## 智能体五个时间点上的崩溃测试 {#s-durability-modes-and-a-crash-between-two-steps-a-crash-at-five-points-in-an-agent}

实验智能体由 `create_agent` 搭配运行在 Ollama 上的 Qwen3 4B 以及单个工具 `charge(order_id, amount_usd)` 构成。该工具会以自动提交（autocommit）方式向 PostgreSQL 账本表插入一行记录。驱动脚本每次都在新进程中启动智能体，并在五个时间点之一用 SIGKILL 杀死进程；之后另一个新进程调用 `invoke(None)` 恢复线程，若没有检查点则用原始输入重跑。[图](#fig-5-3b)展示了单步内的五个杀进程时间点。

```figure
id: fig-5-3b
kind: sequence
title: 工具执行步骤中的五个杀进程时间点
claim: 从第二个杀进程时间点起扣款已进入账本，而该步骤只有在 put 返回后才真正持久化。
caption: 从上到下按行阅读。每条玫红色线代表测试中的一个杀进程时间点，标示进程在步骤中死亡的位置。数据源自 capture/lab/T02-crash-resume-x86/t02r_child.py。
```

1. `before_tool`：工具已开始，但扣款尚未执行。
2. `inside_tool`：扣款已经提交，但工具尚未返回。
3. `before_put_writes`：工具已经返回，但其写入尚未保存。
4. `before_put`：写入已交给保存器，但当前步骤的检查点尚未保存。
5. `after_tool`：下一次模型调用即将开始。

**我们实测了**这一矩阵：在 x86 服务器虚拟机上分别测试 `SqliteSaver` 与基于 PostgreSQL 16.15 的 `PostgresSaver`。每种模式、保存器和杀进程时间点的组合均在无幂等键下运行 20 次试验。在 560 次被杀死的试验中，有 331 次对订单重复扣款，但所有试验的最终图状态都是正确的。以下为两种保存器合并后的重复扣款次数统计：

| 杀进程时间点 | `sync` | `async` | `exit` |
|---|---|---|---|
| `before_tool` | 40 次中 0 次 | 40 次中 0 次 | 40 次中 0 次 |
| `inside_tool` | 40 次中 40 次 | 40 次中 40 次 | 40 次中 40 次 |
| `before_put_writes` | 40 次中 24 次 | 40 次中 38 次 | 从未到达，共 10 次试验 |
| `before_put` | 40 次中 20 次 | 40 次中 11 次 | 40 次中 40 次 |
| `after_tool` | 40 次中 0 次 | 40 次中 38 次 | 40 次中 40 次 |

```figure
id: fig-5-3
kind: chart
title: 导致订单重复扣款的崩溃试验分布
claim: 在没有幂等键的情况下，工具内部崩溃在所有模式下都会重复扣款；而在工具返回后，只有 sync 能在进入下一步时保证安全。
caption: 左侧面板为 Mac 上无模型的图运行，每个圆点代表一次试验：玫红色表示写入两次，青绿色表示写入一次，空心点表示未被杀死。右侧面板为 x86 服务器虚拟机上无幂等键的 Qwen3 4B 智能体，每个柱状条代表采用相同配色的 20 次试验，数值为重复扣款的试验次数。数据源自 capture/lab/summary/crash-resume-mac.json 与 capture/lab/summary/crash-resume-x86.json。
```

按杀进程时间点逐行解读上表：

- `inside_tool` 在全部 120 次试验中都重复扣款。工具没有保存下结果，恢复时自然会重新执行它。任何持久性模式都无法改变这一点。
- `before_put_writes` 正好对应“刚刚返回的任务”。`sync` 在 40 次中重复了 24 次（SQLite 为 20 次中 8 次，Postgres 为 20 次中 16 次）；`async` 在 40 次中重复了 38 次。
- 在 `before_put` 处，`sync` 在两种保存器上依然发生了重复（SQLite 为 20 次中 12 次，Postgres 为 20 次中 8 次）。因为工具的 `put_writes` 是在后台执行的，在 `put` 开始时它可能仍在运行（见[第 2.3 节](#s-the-checkpoint-write-path-and-durability)）。
- `after_tool` 才是 `sync` 发挥作用的地方：重复率为 40 次中 0 次，而 `async` 为 40 次中 38 次。此时工具步骤的检查点已经在下一步开始前落盘。
- `exit` 在运行期间不会写出待写入项，因此 `before_put_writes` 这一时间点不会触发；扣款之后的其余每个崩溃点都不会留下检查点，重跑就会再次扣款。

issue #8039 报告指出 `sync` 并不固定 `put_writes` 与 `put` 的顺序，因此不同宿主机上的恢复表现可能不同 {{issue 8039}}，该问题在当前固定版本中仍处于开放状态。文档关于 `sync` 的承诺仅在步骤边界成立，我们的 `after_tool` 测试数据证实了这一点，但它对步骤内部发生崩溃的情况不作保证。

在 Mac 上我们对一个不含模型、仅由节点向文件追加一行的图也跑了同样的五个崩溃点。在 150 次试验中有 80 次写入了两行，各时间点的分布形态一致，这批图试验数据依然有效；而 Mac 上原本使用脚本模拟模型的智能体数据已被上述 x86 真实模型数据替代。

崩溃恢复同样会导致模型调用重跑。一次完整运行本应只需两次模型调用：在 `sync` 下，每次试验总计确实只发起了 2 次模型调用；在 `async` 下，450 次试验中有 77 次发起了 3 次调用，因为 `before_tool` 崩溃后首次模型调用被重跑了；在 `exit` 下，390 次试验中有 270 次发起了 3 次调用、90 次发起了 4 次调用。

## next 为空，但运行尚未结束 {#s-durability-modes-and-a-crash-between-two-steps-next-is-empty-and-the-run-is-not-done}

崩溃之后，你通常会读取线程状态来判断是否需要恢复。一个很自然的检查方式是看 `get_state(config).next`：如果返回空元组，似乎就代表运行已经结束。但在当前固定版本中，崩溃后这种判断是错误的。

**我们实测了**上述 x86 服务器虚拟机智能体矩阵中的同一批数据。在被杀死的 1,260 次试验中，有 217 次在崩溃后读取到的 `next` 为 `()`，而这些运行实际上全都没有结束。在这 217 次试验中调用 `invoke(None, config)` 都能顺利跑完剩余流程并给出正确的最终状态。其中 177 次来自 `async` 模式，另外 40 次来自 `sync` 模式下的 `before_put`。Mac 上无模型的图矩阵也在 140 次被杀死试验中出现了 31 次这种现象。

切勿仅凭 `next` 下结论。你需要在自己的业务存储中记录某次运行何时开始、何时完成，并对所有已开始但未完成的线程执行恢复。由于完全没有检查点的线程无法恢复，因此还要在该存储中保留原始输入，以便从头重启运行。

在 `before_tool` 处崩溃后的历史记录也会因模式而异。`sync` 下 90 次中有 90 次保留了 3 个检查点，`async` 下 90 次中有 90 次保留了 2 个，而 `exit` 下一个检查点也没有，驱动只能从输入重新开始。checkpointers 页面也提醒：没有持久化检查点的线程看起来就像从未运行过一样 {{docs oss/python/langgraph/checkpointers}}。

## 修复方案：为副作用加键并核查自身记录 {#s-durability-modes-and-a-crash-between-two-steps-the-fix-a-key-on-the-effect-and-a-check-of-your-records}

**幂等键（Idempotency key）：** 唯一标识某一次副作用的值，使该副作用在执行前能够检查自身是否已经发生，若已发生则跳过。

官方文档的 fault tolerance 页面指出，幂等键必须在副作用执行前就持久化 {{docs oss/python/langgraph/fault-tolerance}}。实验工具构造了两种键之一，并在扣款的同一条 SQL 语句中写入它，利用唯一约束列拒绝重复行：

```listing
title: 带幂等键的扣款工具实现
source: capture/lab/T02-crash-resume-x86/t02r_child.py
lang: python
note: 已节略插入 attempts 表的代码以及无键分支。
---
    @tool
    def charge(order_id: str, amount_usd: int, runtime: ToolRuntime) -> str:
        """Charge an order. Returns a receipt."""
        signal("before_tool")
        call_id = runtime.tool_call_id
        if A.key == "call_id":
            key = f"{A.thread}:{call_id}"
        elif A.key == "order":
            key = f"{A.thread}:{order_id}"
        else:
            key = None
…
            conn.execute("insert into t02r_ledger(trial, phase, call_id, order_id, amount, t, idem_key) values (%s,%s,%s,%s,%s,%s,%s) on conflict (idem_key) do nothing",
                         (A.trial, A.phase, call_id, str(order_id), amount_usd, time.time(), key))
```

**我们实测了** x86 服务器虚拟机同一矩阵下的两种幂等键表现：

| 幂等键 | 重复扣款的崩溃试验数 | 发生位置 |
|---|---|---|
| 无 | 560 次中 331 次 | 所有模式，见上表 |
| 线程与 `tool_call_id` | 560 次中 120 次 | 全部 120 次均在 `exit`，`sync` 与 `async` 为 400 次中 0 次 |
| 线程与订单 ID | 140 次中 0 次 | 无重复，每格 5 次试验 |

`tool_call_id` 键仅在 `exit` 模式下失效。因为没有检查点，重跑会再次调用模型，而 `ChatOllama` 为新生成的调用分配了新的 ID。有维护者在 issue #9185 中建议使用 `tool_call_id` 作为键 {{issue 9185}}；只要包含该 ID 的 AI 消息已经落盘到检查点中，它就能生效——这里的 `sync` 和 `async` 在每一次试验中都做到了这一点。在 Mac 的无模型图中，采用“线程与节点名”作为键在 150 次试验中也取得了 0 次重复。

对于图中的普通节点，任务命名空间起着相同的作用。节点可以通过 `checkpoint_ns` 读取它，格式为 `<node>:<task id>`：

```listing
title: 在节点内读取任务命名空间
source: capture/lab/internals/03-checkpoint/crash.py
lang: python
---
        rec["ns"] = get_config()["configurable"]["checkpoint_ns"]
```

在运行时部分的崩溃测试中，无论是 `sync` 还是 `async`，每个重跑的节点拿到的都是第一次运行时的同一个命名空间；基于它构造的键本可以拦下 `a` 全部 98 次重跑。而在 `exit` 模式下崩溃不会留下任何恢复信息，因此各 ID 也都会重新生成。

## 模型自己请求了两次 {#s-durability-modes-and-a-crash-between-two-steps-a-model-that-asks-twice}

针对单次调用的键可以阻止已保存调用的重放，却拦不住模型主动发出第二次工具调用。[第 8.7 节](#s-a-failure-drill)的故障演练要求 Qwen3 4B 在搭配 `durability="sync"` 的 `SqliteSaver` 上对一张卡扣款一次，并在工具执行内部杀死进程：

```listing
title: 故障演练中的崩溃用例（三次运行中的第一次）
source: capture/lab/failure-drill-x86/drill-run1.log
lang: text
---
  symptom   the first process exited with -9 inside charge_card, the resume ran charge_card again: 4 charges
  state     after the resume: next [], 5 messages, charges ['start', 'start', 'resume', 'resume'], last 'Charged'
  fix       check runtime.tool_call_id against the charges before the charge, with durability sync
  after     exit -9, then the resume: 2 charge, next [], last 'Charged'
```

**我们实测了**三次，均在 x86 服务器虚拟机上完成。在 3 次运行中有 3 次，模型在首轮回复中就针对这一笔扣款发出了两个 `charge_card` 工具调用。没有幂等键时，三次运行分别扣款 4 次、4 次和 3 次；加上 `tool_call_id` 键后，分别扣款 2 次、2 次和 2 次。该键成功阻止了已保存调用的每一次重放，但依然放行了模型自己发起的第二个调用。

在前面的智能体矩阵测试中，系统提示词明确规定了只能调用一次该工具，结果模型在 1,290 次试验中有 1,290 次都只发起了恰好一次调用。提示词可以降低重复请求概率，但副作用本身仍然必须做校验。

因此，要按照副作用的业务含义来构造幂等键：使用订单 ID 或被该副作用修改的业务记录 ID，并且不要把线程 ID 放进键里——同一个订单就算出现在另一个线程里也应当得到相同的键。执行副作用前先在你的记录中查询该键，如果已有记录就直接返回保存的结果。调用外部服务时，把该键随请求一并发送，由外部服务拒绝重复键的第二次请求。

`AsyncSqliteSaver`、崩溃场景下的 `AsyncPostgresSaver` 以及崩溃场景下的 Agent Server 将在下一版补充，详见[第 8.8 节](#s-limits-at-the-pin-and-what-comes-in-the-next-edition)。

```takeaways
- 要预期在崩溃前刚刚返回的节点或工具会在恢复时重跑，无论处于 sync 还是 async 模式。
- 要清楚 sync 只保护步骤边界，并且只能在配备检查点器时传入它。
- 为每个副作用按业务记录（如订单 ID）构造幂等键，且不要包含线程 ID。
- 仅使用 checkpoint_ns 或 tool_call_id 来识别重放调用，绝不能指望它阻止模型发起的重复请求。
- 执行副作用前先检查自身记录，因为模型可能会对同一笔扣款请求两次。
- 崩溃后不要仅凭 next 为空就认定运行已经结束。
- 在自己的存储中记录每次运行的开始与结束，并恢复所有尚未结束的运行。
```

Sources: capture/s_persist.py, capture/out/31-durability.txt; capture/lab/internals/03-checkpoint/crash.py, capture/lab/internals/03-checkpoint/crash.txt, capture/lab/internals/03-checkpoint/crash.json, capture/lab/internals/03-checkpoint/taskns.txt, capture/lab/internals/03-checkpoint/taskns.json; capture/lab/summary/crash-resume-x86.json, capture/lab/T02-crash-resume-x86/01-agent-matrix.jsonl, capture/lab/T02-crash-resume-x86/02-agent-matrix-rep5-19.jsonl, capture/lab/T02-crash-resume-x86/09-summary-table.txt, capture/lab/T02-crash-resume-x86/10-summary.txt, capture/lab/T02-crash-resume-x86/t02r_child.py, capture/lab/T02-crash-resume-x86/t02r_drive.py; capture/lab/summary/failure-drill-x86.json, capture/lab/failure-drill-x86/drill-run1.log, capture/lab/failure-drill-x86/drill-run2.log, capture/lab/failure-drill-x86/drill-run3.log, capture/lab/failure-drill-x86/drill_real.py; capture/lab/summary/crash-resume-mac.json, capture/lab/summary/crash-next-mac.json, capture/lab/T02-crash-resume-mac/01-graph-matrix.jsonl, capture/lab/T02-crash-resume-mac/03-graph-idempotent.jsonl, capture/lab/T02-crash-resume-mac/t02_child.py; libs/langgraph/langgraph/pregel/main.py、libs/langgraph/langgraph/pregel/_loop.py 与 libs/langgraph/langgraph/types.py（langgraph 1.2.22）; docs.langchain.com（docs 提交 04d4d4a：oss/python/langgraph/checkpointers、oss/python/langgraph/fault-tolerance、langsmith/agent-server）; GitHub issues langchain-ai/langgraph#9267、#8039、#9185。
