# 故障演练实战

> 单个脚本在本地 Ollama 的 Qwen3 4B 上主动触发七种已知故障，并在约 100 秒内打印出每种故障的症状、状态、修复方式及耗时。

你的智能体在生产环境出了故障，但日志根本解释不清原因。一次模型调用花了六秒却没有任何报错；一位客户被扣款两次；一封未经任何人批准的邮件发了出去。本手册里每一类故障都有对应的章节，而且只要亲眼见过一次，修起来就容易得多。

学完本节后，你将能够在自己的机器上复现七种有据可查的故障，读懂每种故障的症状并应用对应的修复方案。

## 演练脚本的作用 {#s-a-failure-drill-what-the-drill-does}

**故障演练（Failure drill）：** 一份在一台可随时重置的机器上主动复现各种已知故障、并把你在真实生产中会看到的现象打印出来的脚本。

脚本使用 Ollama 上的 Qwen3 4B 作为模型。测试重试用例时，在 Ollama 前面架设了一个会丢弃每次连接的中继代理。整个过程没有任何请求离开本机。其中有两个用例会启动子进程：一个用于中途强杀，另一个用于在退出时观测阻塞。

```bash
cd capture/demos/failure-drill
./run.sh
```

针对每个用例，演练脚本都会打印五项信息：症状（symptom）、状态（state）、修复方案（fix）、修复后结果（after）以及耗时（time）。这七个用例分别对应以下章节：

| 用例 | 故障类型 | 对应章节 |
|---|---|---|
| 1 | 单次模型调用上叠加多层重试 | [4.7](#s-retries-backup-models-rate-limits-and-caching) |
| 2 | 副作用发生后、检查点落盘前发生崩溃 | [5.3](#s-durability-modes-and-a-crash-between-two-steps) |
| 3 | 会跳转到工具节点的中间件绕过了审批 | [6.5](#s-human-in-the-loop-batched-and-per-call) |
| 4 | 运行结束时未返回结构化响应 | [4.2](#s-structured-output-autostrategy-providerstrategy-toolstrategy) |
| 5 | 追踪端点宕机不可达 | [7.6](#s-langsmith-tracing) |
| 6 | 两个工具使用了相同的名称 | [3.4](#s-tools-toolruntime-and-tool-errors) |
| 7 | 模型陷入无限调用工具的死循环 | [6.8](#s-error-handlers-node-timeouts-and-the-recursion-limit) |

每个用例都是一段简短的函数。下面是用例 3 中的中间件，它会在任何包含工具调用的模型消息之后返回 `jump_to="tools"`：

```listing
title: 跳过人工审核直接跳转的中间件
source: capture/demos/failure-drill/drill.py
lang: python
---
class JumpToTools(AgentMiddleware):
    @hook_config(can_jump_to=["tools"])
    def after_model(self, state, runtime):
        if getattr(state["messages"][-1], "tool_calls", None):
            return {"jump_to": "tools"}
        return None
```

用例 2 在搭配 `SqliteSaver` 的子进程中运行下方的扣款工具。第一个进程写入扣款记录、同步刷新文件，然后直接杀死自身进程。第二个进程通过 `invoke(None)` 恢复该线程。当开启 `keyed` 时，工具会先校验自身的 `tool_call_id`：

```listing
title: 用例 2 的扣款工具
source: capture/demos/failure-drill/drill.py
lang: python
---
    def charge_card(amount: int, runtime: ToolRuntime) -> str:
        """Charge the card of the customer."""
        key = runtime.tool_call_id
        lines = Path(sink).read_text().splitlines() if Path(sink).exists() else []
        if keyed and any(line.startswith(f"{key}\t") for line in lines):
            return f"already charged under key {key}"
        with open(sink, "a") as handle:
            handle.write(f"{key}\t{amount}\t{phase}\n")
            handle.flush()
            os.fsync(handle.fileno())
        if phase == "start":
            os.kill(os.getpid(), signal.SIGKILL)
        return f"charged {amount}"
```

## 实测运行记录 {#s-a-failure-drill-the-recorded-run}

**我们实测了**在 x86 服务器虚拟机上连续运行三次的结果，每个用例的样本数 n=3。每次完整运行耗时 101 到 103 秒，绝大部分时间花在 CPU 上的模型推理。追踪用例耗时最长，约 27 秒，因为它阻塞等待了进程退出。

演练脚本输出里打印的章节号沿用了本手册早期编排。请将其输出中的 sections 3.5、4.3、5.5、3.2、6.4、2.4 和 5.8 分别对应阅读为第 4.7、5.3、6.5、4.2、7.6、3.4 和 6.8 节。

前两个用例属于静默故障，没有任何异常抛出，损失只体现在统计次数上：

```listing
title: 多层重试叠加与副作用后崩溃
source: capture/lab/failure-drill-x86/drill-run1.log
lang: text
note: 三次运行中的第一次。
---
== 1 retry layers stack on one model call (section 3.5)
  symptom   one model call sent 9 requests to a relay in front of Ollama that drops every connection, in 6.8 s
  state     the run ended without an exception, last AIMessage: Model call failed after 3 attempts with OpenAIConnectionError: Connection error.
  fix       ChatOpenAI(max_retries=0), so ModelRetryMiddleware is the only retry layer
  after     3 requests in 2.3 s
  time      9.59 s

== 2 a crash between a side effect and its checkpoint (section 4.3)
  symptom   the first process exited with -9 inside charge_card, the resume ran charge_card again: 4 charges
  state     after the resume: next [], 5 messages, charges ['start', 'start', 'resume', 'resume'], last 'Charged'
  fix       check runtime.tool_call_id against the charges before the charge, with durability sync
  after     exit -9, then the resume: 2 charge, next [], last 'Charged'
  time      14.32 s
```

在用例 1 中，`ChatOpenAI` 在 `ModelRetryMiddleware` 的 3 次重试内部各自又重试了 3 次。随后运行将错误信息作为一条 `AIMessage` 文本正常结束，因此只读最后一条消息的调用方会误以为模型给出了答复。在用例 2 中，退出码 `-9` 代表 SIGKILL。模型在单次回复中请求了两次扣款，仅靠该键无法阻止第二次调用，必须在扣款前先核对业务订单记录。

未启用幂等键时，三次运行分别留下了 4、4 和 3 条扣款记录。启用幂等键后，每次运行都只留下 2 条，每个调用 ID 各一条。已保存的 AI 消息保留了原始调用 ID，因此恢复时幂等键成功匹配到了每一次调用。

接下来的两个用例会在不抛异常的情况下改变运行的实际行为：

```listing
title: 被跳过的审批与缺失的结构化响应
source: capture/lab/failure-drill-x86/drill-run1.log
lang: text
note: 三次运行中的第一次。返回 None 的三次运行其末尾消息已在省略标记处截断。
---
== 3 an approval skipped by a middleware that jumps to tools (section 5.5)
  symptom   send_email ran 1 time before any decision, with 0 interrupts, to ['all-staff@example.org']
  state     batched mode, middleware=[HumanInTheLoopMiddleware, JumpToTools], next []
  fix       interrupt_mode="per_call", which pauses inside the tool call
  after     send_email ran 0 times, 1 interrupt waits, next ['tools']
  time      7.06 s

== 4 a run that ends with no structured response (section 3.2)
  symptom   3 of 5 prompts ended with no exception and structured_response None: ['Hello! How are you today?', 'Tell me a one-line joke.', 'What is the total of an empty order?']
  state     bound tools ['add', 'Answer']; last messages of the None runs: …
  fix       check structured_response for None after each run, and treat None as a failure
  after     the check raised on 3 of 5 runs
  time      15.56 s
```

在用例 4 中，两条算术提示词给出了结构化响应。其余三条在 3 次运行中有 3 次以纯文本结束且没有任何异常。遇到空订单时，模型直接把 `Answer(total=0)` 当作普通文本写了出来，而没有调用 `Answer` 工具。

最后三个用例分别是退出阻塞、工具被覆盖丢失以及无限循环：

```listing
title: 追踪端点宕机、重名工具与递归上限
source: capture/lab/failure-drill-x86/drill-run1.log
lang: text
note: 三次运行中的第一次。GraphRecursionError 消息的其余部分已在省略标记处截断。
---
== 5 a tracing endpoint that is down (section 6.4)
  symptom   the agent run took 4436.9 ms, and the process exited 16.9 s after it (22.0 s in all)
  state     LANGSMITH_TRACING=true, nothing listens on the endpoint port, 3 lines of upload errors on stderr
  fix       probe GET /info with a 1 s timeout at start, and run inside tracing_context(enabled=False) when it fails
  after     tracing False, exit 0.3 s after the run (5.0 s in all), 0 lines of upload errors
  time      26.97 s

== 6 two tools with the same name (section 2.4)
  symptom   create_agent raised nothing, the model saw 1 tool named ['lookup']
  state     the call to lookup ran: ['from the refunds table']; final answer "I'm sorry, but I couldn't find any information about order 7 in the refunds tabl"
  fix       check that tool names are unique before create_agent
  after     the check found duplicate names ['lookup']
  time      5.92 s

== 7 a model that calls a tool forever (section 5.8)
  symptom   GraphRecursionError: Recursion limit of 10 reached without hitting a stop condition. …
  state     the model was called 5 times before the limit
  fix       ModelCallLimitMiddleware(run_limit=3, exit_behavior="end"), first with the same recursion_limit of 10
  after     recursion_limit 10: 3 model calls, GraphRecursionError: Recursion limit of 10 reached without hi …
  after     recursion_limit 25: 3 model calls, no exception, last message 'Model call limits exceeded: run limit (3/3)'
  time      23.61 s
```

用例 6 是一个前面章节未单独展开的故障。`create_agent` 的工具节点把工具存放在以名称为键的字典中，因此第二个 `lookup` 静默覆盖了第一个 {{code libs/prebuilt/langgraph/prebuilt/tool_node.py}}。模型只看到一个工具，智能体没有任何报错，结果所有调用全跑进了退款表查询函数，于是最终回答说在退款表里找不到 7 号订单。正如 [第 4.5 节](#s-middleware-hooks-and-their-order) 所示，同一种中间件传入两个实例会抛出 `AssertionError`；而两个同名工具则不会抛出任何错误。

用例 7 展示了一类需要连带调整第二处配置的修复。`ModelCallLimitMiddleware` 会在智能体的每轮循环中增加自己的节点，因此 3 次模型调用实际需要超过 10 个图步骤。在 `recursion_limit` 仍为 10 时运行依然报错；将其提高到 25 后，运行在第三次模型调用后自行正常结束。[图 8.7](#fig-8-7) 将每种故障症状与修复后的结果并列对比。

```figure
id: fig-8-7
kind: comparison
title: 演练中的七个故障在修复前后的对照
claim: 七个故障中有六个不抛出任何异常，右栏的每一项修复都直接来自记录该故障的对应章节。
caption: 按每行从左侧症状读到右侧修复后结果。玫瑰红单元格表示故障，青绿色单元格表示应用修复后的结果。来自 capture/lab/summary/failure-drill-x86.json。
```

## 演练对前文的补充印证 {#s-a-failure-drill-what-the-drill-adds-to-the-earlier-sections}

其中三个用例以更小规模复现了前几部分的实测结果。由于运行规模和测试机器不同，请只对比次数，不要直接对比秒数。

| 用例 | 前文实测结果 | 演练实测结果 |
|---|---|---|
| 多层重试叠加 | 每次调用断连时发出 9 次模型请求，3 次运行，第 3.2 节 | 9 次请求，3 次运行 |
| 副作用后崩溃 | 150 次图试验中有 80 次副作用执行两次，第 5.3 节 | 无幂等键时扣款 3 或 4 次，有键时 2 次，3 次试验 |
| 追踪端点宕机 | 50 次运行后退出等待 9.9 秒，第 7.6 节 | 1 次运行后退出等待 16.9 至 17.3 秒 |

追踪用例的耗时来自不同规模的进程（350 次被追踪运行对比 7 次），因此不要横向比较秒数。两者展示的是同一个症状：开启追踪的进程在退出时会阻塞等待一个毫无响应的端点。用例 5 中的启动探测是我们自己编写的修复手法。第 7.6 节还给出了另外两种做法：在你选定的时机调用 `wait_for_all_tracers()`，以及为整个任务设置超时。

## 演练的局限性 {#s-a-failure-drill-limits-of-the-drill}

- 已保存的 AI 消息保留了调用 ID，因此恢复时能与幂等键匹配；但真实模型依然可能在单次回复中请求两次相同的扣款。
- 重试演练使用的是连接会主动丢弃的中继代理后的 `ChatOpenAI`。其他提供商包有各自不同的客户端重试行为，`ChatOllama` 仅尝试 1 次。
- 本演练只覆盖仅依赖 Ollama 即可触发的故障。第 7 和第 8 部分的 MCP、Postgres 与 Agent Server 故障需要启动各自的服务。[第 9 部分](#p-9) 将在真实服务中演练 Postgres 相关故障：退款后崩溃、SIGTERM 信号以及挂起工具。
- 3 次重复运行足以证明这些故障稳定可复现，但并不代表它们在其他模型上的发生频率。

```takeaways
- 每次升级技术栈后运行一次故障演练，并将输出日志与已录制日志对比。
- 核对请求次数、扣款记录和工具运行次数，因为七个故障中有六个不会抛出异常。
- 在调用 create_agent 前先检查工具名称是否重复。
- 添加调用次数限制中间件时同步调高 recursion_limit，因为该中间件会增加图步数。
- 启动时探测追踪端点，若无响应则关闭追踪。
```

Sources: capture/demos/failure-drill/drill.py, capture/demos/failure-drill/real.py, capture/demos/failure-drill/run.sh, capture/demos/failure-drill/README.md; capture/lab/failure-drill-x86/drill-run1.log, capture/lab/failure-drill-x86/drill-run1.jsonl, capture/lab/failure-drill-x86/drill-run2.jsonl, capture/lab/failure-drill-x86/drill-run3.jsonl, capture/lab/summary/failure-drill-x86.json, capture/lab/summary/retries-x86.json, capture/lab/summary/crash-resume-mac.json, capture/lab/summary/tracing-mac-real.json; langgraph 1.2.22 中的 libs/prebuilt/langgraph/prebuilt/tool_node.py; langchain==1.5.0 中的 libs/langchain_v1/langchain/agents/factory.py。（本节来源）
