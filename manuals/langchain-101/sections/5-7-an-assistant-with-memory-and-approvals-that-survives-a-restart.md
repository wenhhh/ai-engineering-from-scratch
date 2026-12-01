# 具备跨重启记忆与审批能力的助手

> 一个必须在进程重启后存活的助手，需要同时配备持久化检查点器、存储（Store）、逐调用审批（per-call review）、摘要触发器与幂等键；即便如此，崩溃后依然会再次询问审批人。

你的助手在发送电子邮件前请求审批。审批人点击批准，可服务器在片刻之后重启了。邮件究竟发出去了没有？助手重启后会再次请求审批，还是会直接重发一次邮件？此外，用户还指望助手在下周开启新对话时依然记得他的主管是谁。

读完本节后，你将能够构建一个在跨进程重启后依然保留线程、长期记忆与待处理审批的助手，并能准确预测已批准副作用之后发生崩溃的行为，确保该副作用只真正执行一次。

## 本演示构建的内容 {#s-an-assistant-with-memory-and-approvals-that-survives-a-restart-what-the-demo-builds}

该演示是一个基于 `create_agent` 的助手，配备三个工具：用于记录和召回用户信息的 `remember` 与 `recall`，以及 `send_email`。运行中的每一步都在一个全新的 Python 进程中执行，因此每次恢复都等同于一次重启。模型选用运行在 Ollama 上的 Qwen3 4B。

本演示综合应用了以下几节的知识：

- [检查点器与线程](#s-checkpointers-and-threads)：使用 `SqliteSaver` 将每个线程保存在文件里。
- [持久性模式与两步之间的崩溃](#s-durability-modes-and-a-crash-between-two-steps)：崩溃点分析与幂等键机制。
- [存储与长期记忆](#s-stores-and-long-term-memory)：使用 `SqliteStore`，并从 `context` 中读取用户 ID。
- [上下文工程与摘要压缩](#s-context-engineering-and-summarization)：带触发器的 `SummarizationMiddleware`。
- [人机协同：批处理与逐调用模式](#s-human-in-the-loop-batched-and-per-call)：在 `send_email` 上启用 `per_call` 审批。

## 代码实现 {#s-an-assistant-with-memory-and-approvals-that-survives-a-restart-the-code}

该智能体同时接收上述两种持久化组件以及两个中间件。摘要触发条件设为 10 条消息，每次保留最后 4 条：

```listing
title: 助手构建代码
source: capture/demos/assistant/assistant.py
lang: python
---
def build(saver, store):
    return create_agent(
        model(),
        tools=[remember, recall, send_email],
        system_prompt=SYSTEM_PROMPT,
        middleware=[
            SummarizationMiddleware(model(), trigger=("messages", 10), keep=("messages", 4)),
            HumanInTheLoopMiddleware(interrupt_on={"send_email": {"allowed_decisions": ["approve", "reject"]}}, interrupt_mode="per_call"),
        ],
        checkpointer=saver,
        store=store,
        context_schema=Context,
    )
```

工具从你的代码设置的 `runtime.context` 读取用户 ID，模型无法指定其他用户，且 `context_schema` 用 dataclass 为上下文提供了类型约束。

`send_email` 将自身的 `tool_call_id` 作为幂等键。该键是 `sent` 发件箱表的主键，因此使用相同键执行第二次插入时不会产生任何变更。同时，工具每次执行都会向 `attempts` 表写入一行记录，以便统计工具实际运行了多少次：

```listing
title: 带幂等键的副作用工具
source: capture/demos/assistant/assistant.py
lang: python
note: 已节略打印日志语句以及演示用的崩溃开关代码。
---
@tool
def send_email(to: str, subject: str, body: str, runtime: ToolRuntime[Context]) -> str:
    """Send an email. A person approves each email before it is sent."""
    key = runtime.tool_call_id
    conn = outbox()
    cur = conn.execute("INSERT OR IGNORE INTO sent VALUES (?, ?, ?, ?)", (key, to, subject, body))
    outcome = "sent" if cur.rowcount == 1 else "skipped, key already sent"
    conn.execute("INSERT INTO attempts (idempotency_key, pid, outcome) VALUES (?, ?, ?)", (key, os.getpid(), outcome))
    conn.commit()
    conn.close()
…
    return f"email {outcome}: to {to}, subject {subject!r}"
```

真实的邮件服务同样需要在服务端实现这套检查：随请求一起发送幂等键，让服务端拒绝具有相同键的第二次请求。

## 录制运行过程 {#s-an-assistant-with-memory-and-approvals-that-survives-a-restart-the-recorded-run}

`run.sh` 共执行了七个步骤。在第 1 步，用户提供了两条事实，助手将它们保存进存储。在第 2 步，用户要求发一封邮件；助手先调用 `recall`，接着发起 `send_email`，随后运行停在等待审批处：

```listing
title: 第 2 步：审批请求停留在检查点中
source: capture/lab/assistant/run.log
lang: text
---
== 2-ask-to-send: process 88002, thread t1, durability default, say: Email my manager that the quarterly report is ready.
  call       recall({})
  result     - my manager's email address is lead@example.org - I prefer short replies
  call       send_email({"to": "lead@example.org", "subject": "Quarterly Report Ready", "body": "The quarterly report is ready for review."})
  interrupt  send_email({"to": "lead@example.org", "subject": "Quarterly Report Ready", "body": "The quarterly report is ready for review."}), tool_call_id 3c72b9ba-6b66-47cc-af7a-d11e3338822c
  state      next ['tools'], 9 messages, 18 checkpoints, 1 pending interrupts
  store      2 memories for reader-1
  outbox     0 sent, 0 attempts of send_email
  exit       0
```

第 3 步在一个新进程中启动，它从数据库文件里读取挂起的中断、予以批准并发送了邮件，随后在 LangGraph 来得及保存这一步的检查点前主动杀死了自己。第 4 步则在又一个新进程中恢复该线程：

```listing
title: 第 3 与第 4 步：发送后崩溃并恢复
source: capture/lab/assistant/run.log
lang: text
---
== 3-approve-then-crash: process 88024, thread t1, durability default, approve
  reviewer   approve send_email({"to": "lead@example.org", "subject": "Quarterly Report Ready", "body": "The quarterly report is ready for review."})
  tool       send_email ran in this process: sent (key 3c72b9ba-6b66-47cc-af7a-d11e3338822c)
  crash      SIGKILL after the email and before the checkpoint of the tools step
  exit       137

== 4-resume-after-crash: process 88029, thread t1, durability default, resume
  resume     invoke(None) on the thread, next was ['tools']
  interrupt  send_email({"to": "lead@example.org", "subject": "Quarterly Report Ready", "body": "The quarterly report is ready for review."}), tool_call_id 3c72b9ba-6b66-47cc-af7a-d11e3338822c
  state      next ['tools'], 9 messages, 18 checkpoints, 1 pending interrupts
  store      2 memories for reader-1
  outbox     1 sent, 1 attempts of send_email
  exit       0
```

之前的批准记录丢失了：线程在第 3 步前有 18 个检查点，第 3 步后依然是 18 个，同一个中断带着相同的 `tool_call_id` 再次等待审批。审批人会看到一封其实早已躺在发件箱里的邮件请求。第 5 步再次点击批准，工具第二次运行，但命中了幂等键并跳过了发送：

```listing
title: 第 5 步：第二次审批
source: capture/lab/assistant/run.log
lang: text
note: 摘要内容行在省略号标记处截断。
---
== 5-approve-again: process 88037, thread t1, durability default, approve
  reviewer   approve send_email({"to": "lead@example.org", "subject": "Quarterly Report Ready", "body": "The quarterly report is ready for review."})
  tool       send_email ran in this process: skipped, key already sent (key 3c72b9ba-6b66-47cc-af7a-d11e3338822c)
  result     email skipped, key already sent: to lead@example.org, subject 'Quarterly Report Ready'
  answer     The email was already sent. Let me know if you'd like to take any further action.
  state      next [], 6 messages, 22 checkpoints, 0 pending interrupts
  summary    Here is a summary of the conversation to date: ## SESSION INTENT Send an email to the manager to notify them that the quarterly report is ready. ## SUMMARY - The user’s primary request is to email their manager about the readiness of the quarterly report. - The user has specified a preference for  …
  store      2 memories for reader-1
  outbox     1 sent, 2 attempts of send_email
  exit       0
```

同一步里还触发了摘要压缩。线程消息数已经超过 10 条，于是 `SummarizationMiddleware` 在模型调用前将旧消息替换为一条摘要消息，该步结束后状态里共保留了 6 条消息。第 6 步中，助手未调用任何工具就直接根据摘要回答出了主管的邮箱地址。第 7 步中，全新线程 `t2` 调用 `recall` 成功从存储中找出了之前存下的两条事实。[图](#fig-5-7)展示了全部七个进程的过程。

```figure
id: fig-5-7
kind: timeline
title: 助手的七个进程及其留下的状态
claim: 崩溃丢失了已批准的那一步，因此审批人批准了两次、send_email 运行了两次，而幂等键使发件箱始终只有一封邮件。
caption: 从上到下逐行阅读每个进程。各项计数均在进程结束时读取。玫红色行代表被杀死且未留下检查点状态的进程。数据源自 capture/lab/summary/demos-mac.json。
```

全部运行结束时，三个文件中保留的记录如下：

```listing
title: 运行结束后的发件箱、检查点与存储内容
source: capture/lab/assistant/run.log
lang: text
---
== files after the run
sent|3c72b9ba-6b66-47cc-af7a-d11e3338822c|lead@example.org|Quarterly Report Ready
attempt|1|3c72b9ba-6b66-47cc-af7a-d11e3338822c|sent
attempt|2|3c72b9ba-6b66-47cc-af7a-d11e3338822c|skipped, key already sent
checkpoints|t1|27
checkpoints|t2|9
```

## 这次运行说明了什么 {#s-an-assistant-with-memory-and-approvals-that-survives-a-restart-what-the-run-shows}

**我们实测了**上述七步流程两次：环境为 Mac（Apple M1 Max、10 核、64 GiB 内存），一次采用默认持久性模式，另一次采用 `durability="sync"`。每次运行只是一次单样本试验，因此请把这些计数当作具体示例而非统计概率。

两次运行每一步得到的计数结果完全相同：审批状态都没能撑过崩溃；第 3 步前后检查点数均未改变，恢复后再次抛出了同一个中断；`send_email` 运行了两次，而发件箱里只保存了一封邮件。[第 5.3 节](#s-durability-modes-and-a-crash-between-two-steps)在无幂等键条件下测试了整个崩溃矩阵，而这里的两次运行则是带幂等键智能体的首次端到端演示。

触发摘要的第 5 步在默认模式下耗时 10.2 s，而第 2 步只用了 1.4 s。`SummarizationMiddleware` 会单独发起一次模型调用来生成摘要，本次演示脚本没有将该次调用的耗时单独拆分计时。待审批状态、长期存储与对话摘要全部保存在两个 SQLite 文件里，所以每个新启动的进程都能顺利读取它们。

另外有两项结果源于模型本身的表现：Qwen3 4B 遵守了提示要求，在写邮件前先调用了 `recall`，并在第 6 步直接依据摘要回答了问题。如果换成不主动调用 `recall` 的模型，它就会胡乱猜测收件地址，而审批环节正是拦截这类错误的最后关口。

## 上线生产时还需要改动什么 {#s-an-assistant-with-memory-and-approvals-that-survives-a-restart-what-to-change-for-production}

- 向审批人展示发件箱里该调用幂等键对应的现状，这样在崩溃后再次弹出审批请求时，审批人能一目了然。
- 把幂等键校验放在真正执行发送的服务端，而不仅仅留在智能体的工具函数里。
- 将存储与检查点器放在其他工作进程都能访问到的数据库中，例如 Postgres。
- 要预期触发摘要的那一轮对话会因为额外的摘要模型调用而明显变慢。

```takeaways
- 使用 tool_call_id 阻止单次工具调用的重放。
- 还要补充业务动作本身的幂等键，因为模型可能会通过两次不同调用发送同一封邮件。
- 要预期在已批准副作用之后发生的崩溃会再次向审批人弹出请求。
- 在每个访问存储的工具中都从上下文读取用户 ID。
- 为 SummarizationMiddleware 设置触发器，并预期触发那一轮会变慢。
- 在测试中把每一步放进独立的进程运行，让每一次恢复都经历真实的重启。
```

Sources: capture/demos/assistant/assistant.py, capture/demos/assistant/run.sh, capture/demos/assistant/README.md; capture/lab/assistant/run.log, capture/lab/assistant/run-sync.log, capture/lab/assistant/run.jsonl, capture/lab/assistant/run-sync.jsonl, capture/lab/summary/demos-mac.json; libs/langchain_v1/langchain/agents/middleware/human_in_the_loop.py 与 summarization.py（langchain==1.5.0）; libs/checkpoint-sqlite/langgraph/checkpoint/sqlite/__init__.py 与 libs/checkpoint-sqlite/langgraph/store/sqlite/base.py（langgraph 1.2.22）。
