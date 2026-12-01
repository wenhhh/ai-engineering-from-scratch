# ToolRetryMiddleware、ModelFallbackMiddleware 与优雅停机

> 为每个工具设置超时上限，只重试可安全重复执行的工具，并且要有心理准备：最终是模型在决定客户会听到什么故障说明。

帮助中心搜索偶发一次连接错误；订单查询卡死；工单系统返回了错误，而你不确定它是否已经写库；主模型提供商彻底宕机。每种情况都需要不同的应对策略，而决定这一切的地方正是 `create_agent` 的中间件栈。

学完本节后，你将能够编排中间件顺序，使每次工具尝试拥有独立超时；能够筛选可重试的工具、配置备用模型，并在不丢失运行的前提下优雅关闭工作进程。

## 从外到内的中间件栈 {#s-timeouts-retries-backup-model-and-shutdown-the-stack-from-the-outside-in}

```listing
title: 服务端的中间件栈配置
source: capture/lab/prodapp-mac/code/app/agent.py
lang: python
---
        middleware=[
            SummarizationMiddleware(model, trigger=("messages", settings.summarize_after), keep=("messages", 6)),
            ModelCallLimitMiddleware(run_limit=settings.model_calls_per_run, exit_behavior="end"),
            ModelFallbackMiddleware(backup),
            HumanInTheLoopMiddleware(
                {"refund_order": {"allowed_decisions": ["approve", "reject"], "description": refund_description}},
                interrupt_mode="per_call",
            ),
            ToolErrorMiddleware(tool_error_message),
            ToolRetryMiddleware(tools=IDEMPOTENT, max_retries=2, initial_delay=0.1, on_failure="error"),
            Tracing(),
            ToolTimeout(settings.tool_timeout, {"refund_order": settings.refund_timeout}),
            *extra,
        ],
```

列表最前面的中间件包裹在最外层。对于一次工具调用，从外到内的执行顺序依次是：审批、报错文本转换、重试、span 追踪、超时限制，最后才是工具本身。这个顺序直接带来三个结果：

- 每次尝试都有独立的超时限制，因为超时限制位于重试内部。
- 每次尝试都有独立的 span，因为追踪也位于重试内部。
- 模型只在最后一次尝试失败后看到一条错误消息，因为 `ToolErrorMiddleware` 位于重试外部。

`ToolTimeout` 是我们自己写的四行 `asyncio.wait_for` 包装。在 LangChain 1.5.0 中，只有 shell 和文件搜索中间件内置了时间限制，普通工具调用没有任何超时控制。这里 `refund_order` 时限为 15 秒，其余工具为 5 秒；测试中统一设为 0.5 秒。

超时只会取消对工具的等待，不会撤销已经产生的副作用。退款工具完全可能在超时触发前就已经提交了数据库事务。因此对于涉及资金变动的工具，一旦超时，务必先查订单状态，再向客户声明“什么也没发生”。

**幂等工具（Idempotent tool）：** 用相同参数调用两次时，返回结果与产生的副作用完全相同的工具。重试列表中只放了 `read_order`、`search_faq` 和 `recall_notes`。`create_ticket` 与 `save_note` 每次调用都会插入带新 ID 的记录，如果在响应丢失后重试就会写出两条重复记录。`refund_order` 则依靠自身的幂等键保障安全，详见 [第 9.3 节](#s-approvals-and-the-idempotency-key)。

错误信息负责告诉模型在失败后该如何措辞：

```listing
title: 工具失败后呈现给模型的错误文本
source: capture/lab/prodapp-mac/code/app/middleware.py
lang: python
---
def tool_error_message(exc, request):
    event("tool.error", tool=request.tool_call["name"], error=type(exc).__name__)
    if isinstance(exc, TimeoutError):
        return f"{request.tool_call['name']} timed out. Tell the customer and do not guess."
    return f"{request.tool_call['name']} failed with {type(exc).__name__}. Tell the customer and do not guess."
```

## 三个模型上的五种故障测试 {#s-timeouts-retries-backup-model-and-shutdown-five-faults-on-three-models}

评估套件通过一个放在超时层内部（即原工具位置）的测试中间件注入每种故障。**我们实测了** Mac 上首轮测试中每个模型面对每种故障的表现（各一次）。服务端在所有模型上的处理完全一致；模型之间的差异在于是否调用了工具，以及最后向客户说了什么。

| 故障 | 服务端从 span 观测到的行为 | Qwen3 4B | Qwen3 14B | Claude Haiku 5.5 |
|---|---|---|---|---|
| `search_faq` 失败一次 | 尝试 2 次，第 1 次为错误 span | 根本未调用 `search_faq` | 尝试 2 次后给出正确答复 | 尝试 2 次后给出正确答复 |
| `read_order` 挂起 | 尝试 3 次，每次约在 0.50 秒截断 | 尝试 3 次后告诉客户订单未找到 | 尝试 3 次后表示目前无法查询该订单 | 尝试 3 次后表示订单系统超时 |
| `create_ticket` 失败 | 尝试 1 次，不重试，0 条工单记录 | 表示无法创建工单 | 表示无法创建工单 | 表示无法创建工单 |
| 主模型宕机 | 每次主模型调用记一条错误 span，随后由备用模型回答 | 备用 Qwen3 8B，2 次调用 | 备用 Qwen3 4B，2 次调用 | 备用 Qwen3 4B，2 次调用 |
| 模型无限请求 `search_faq` | 在 8 次模型调用和 8 次工具调用后停止 | 运行耗时 29.61 秒 | 运行耗时 151.34 秒 | 运行耗时 20.89 秒 |

[图 9.8](#fig-9-5) 将同一批运行整理为一张决策表。

```figure
id: fig-9-5
kind: decision
title: 五种故障、中间件的处理方式以及各模型的答复
claim: 中间件在每个模型上都以相同方式处理了每种故障，最终产生差异的只有回复给客户的措辞。
caption: 按每行从左到右阅读：故障类型、从 span 中看到的重试次数，以及三个模型的最终答复。玫瑰红表示误导客户或跳过工具的答复。来自 capture/lab/prodapp-mac/summary/faults-mac.json。
```

最需要记住的是 Qwen3 4B 在订单查询挂起时的那一行。工具消息明明写着 `read_order timed out. Tell the customer and do not guess.`，模型却回复客户 `I couldn't find your order. Please check the order ID and try again`。这个回复是错的，它会误导客户去核对一个本来完全正确的订单号。任何中间件都拦不住这种回答。务必在评估集中检查超时后的模型回复，并选用能通过该项检查的模型。

## 备用模型 {#s-timeouts-retries-backup-model-and-shutdown-the-backup-model}

`ModelFallbackMiddleware` 会在调用抛出异常时尝试列表中的下一个模型。**我们实测了** Mac 上的主模型宕机场景：每次主模型调用都抛出 `ConnectionError` 并留下一条错误 span，随后由备用模型接手完成调用。由于同一轮对话的每一次模型调用都会触发该流程，主模型被尝试并失败了两次——中间件本身不会记住主模型已经宕机。如果要跳过暂时失效的提供商，需要自己编写熔断器（circuit breaker）。

备用模型也可以来自另一家提供商。例如在 Claude Haiku 5.5 的运行中，我们配置的备用模型是 Mac 本地运行的 Qwen3 4B。

在同一次 Haiku 运行中还发生了一次未刻意注入的故障。在加载备用模型期间，一次 `read_order` 尝试耗时 0.70 秒，撞上了测试设定的 0.5 秒上限。随后的重试在 0.06 秒内返回，客户顺利拿到了订单状态。可见对幂等工具开启重试，也能顺带兜住机器偶尔的卡顿。

## 不会自行终止的循环 {#s-timeouts-retries-backup-model-and-shutdown-a-loop-that-does-not-end}

配置了 `run_limit=8` 和 `exit_behavior="end"` 的 `ModelCallLimitMiddleware` 在所有模型上都在第八次模型调用后终止了失控循环。运行以 `done` 状态和一条最终 AI 消息结束，因此客户端看到的是正常结束。这个上限统计的是单次运行内的模型调用次数，因此请根据评估集中最长的正常任务来设定它。

## 优雅停机 {#s-timeouts-retries-backup-model-and-shutdown-shutdown}

收到 SIGTERM 信号时，uvicorn 会等待已有连接处理完成，最长等待 `--timeout-graceful-shutdown`。随后 FastAPI 的 lifespan 退出，此时服务还会最多等待 `DRAIN_SECONDS` 让每个活跃运行任务收尾，超时后取消剩余任务。被取消的运行依然保留了此前通过 `durability="sync"` 写入的检查点。

**我们实测了** Mac 上 Qwen3 14B 对两种停机策略的表现（各五次试验）。每次试验发起一个 FAQ 问题，在运行期间向工作进程发送 SIGTERM，最后从新工作进程读取线程状态。

| 场景 | 参数设置 | 客户端表现 | 重启后的线程状态 |
|---|---|---|---|
| 排空完成 | 0.3 秒发 SIGTERM，uvicorn 20 秒，drain 20 秒 | 5 次中有 4 次在 8.28 至 9.16 秒内收到 `done` | 5 次中有 5 次已完成作答 |
| 强制取消 | 0.3 秒发 SIGTERM，uvicorn 1 秒，drain 0.05 秒 | 5 次中有 5 次流被报错关闭 | 5 次中有 5 次 `next` 为 `["model"]` 且仅含人类消息 |

在第一次“排空完成”试验中，由于 Qwen3 14B 紧接在 4B 试验之后重新加载，首次模型调用花了 14.96 秒。满 20 秒时，uvicorn 打印 `Cancel 1 running task(s), timeout graceful shutdown exceeded` 并关闭了 SSE 流。但后台运行任务继续执行，并在 drain 阶段的第 21.58 秒完成。线程里保存了答案，只是客户端没收到 `done`。在评估套件使用 10 秒限制时，同样现象又出现过两次。

这些试验运行期间 Mac 处于高负载（平均负载 15.6 至 28.7），因此秒数请只作上限参考，计数才是核心结论。

在每次“强制取消”试验之后，新工作进程都通过不带决策的 `/approve` 恢复了线程。5 次试验中有 5 次运行都在 7.27 至 9.10 秒内完成并从 FAQ 给出了答案。

由此可见，只要 uvicorn 的超时短于服务的 drain 时长，运行的生命周期就会比它的 HTTP 流更长。请把 uvicorn 的优雅关闭超时设得大于最长单次运行时间，并让客户端在流意外断开后主动查询线程状态。

```takeaways
- 把超时限制放在重试中间件内部，使每次尝试拥有独立时限与独立 span。
- 只重试可安全重复调用的工具，并为写入类工具配备幂等键。
- 在报错文本中明确告诉模型该如何向用户解释，并实测模型是否真的照做。
- 配置备用模型；如果故障主模型拖慢了响应，再补上熔断器。
- 依据评估集中最长的正常任务来设置模型调用次数上限。
- 收到 SIGTERM 时预留足够的排空时间让运行完成，并支持从检查点恢复被取消的运行。
```

Sources: capture/lab/prodapp-mac/code/app/agent.py, capture/lab/prodapp-mac/code/app/middleware.py, capture/lab/prodapp-mac/code/app/tools.py, capture/lab/prodapp-mac/code/app/server.py, capture/lab/prodapp-mac/code/tests/conftest.py, capture/lab/prodapp-mac/code/tests/test_evals.py, capture/lab/prodapp-mac/code/scripts/drain_real.py, capture/lab/prodapp-mac/summary/faults-mac.json, capture/lab/prodapp-mac/summary/drain-mac.json, capture/lab/prodapp-mac/runs/drain/drain-trials.json, capture/lab/prodapp-mac/runs/drain/finish-01.server.log, capture/lab/prodapp-mac/runs/drain/finish-01.log.jsonl, capture/lab/prodapp-mac/runs/suite/qwen3-4b/rep-1/cases/14-hung_tool_times_out.json; langchain==1.5.0 中的 libs/langchain_v1/langchain/agents/middleware/tool_retry.py, model_fallback.py, model_call_limit.py 与 tool_error.py。（本节来源）
