# 运行端点：StreamingResponse 与每运行独立任务

> 把每次运行启动为向队列写入事件的独立 asyncio 任务，使 HTTP 响应只负责读取，从而避免客户端断开连接时取消运行。

你把 `agent.astream` 直接写进 FastAPI 路由，并将其输出块作为服务器发送事件（SSE）返回。一切看似正常，直到某个手机用户在退款进行到一半时断了网。客户端断开后，Starlette 会取消响应所在的任务组 {{code starlette/responses.py:247-285}}，而由于 `astream` 就运行在这个任务组中，取消信号也会一路传到它。

学完本节后，你将能够搭建本部分所采用的运行架构：路由只负责发起运行，后台任务独自持有它，流式响应只负责读取。你还能说清客户端收到的每一类事件及其顺序。

## 服务架构一页概览 {#s-the-run-endpoint-and-its-stream-the-service-on-one-page}

参考服务是一个包含单个 `create_agent` 与单个 Postgres 数据库的 FastAPI 应用，共提供六个路由：

| 路由 | 功能说明 |
|---|---|
| `POST /threads` | 创建线程并记录其所属用户 |
| `POST /threads/{id}/runs` | 携带用户消息启动一次运行，并流式返回事件 |
| `POST /threads/{id}/approve` | 响应待处理的审批，并流式返回该次运行的后续事件 |
| `GET /threads/{id}/state` | 返回消息列表、下一批待执行节点与待处理中断 |
| `GET /memories` | 列出为调用方保存的记忆笔记 |
| `GET /healthz` | 报告进程处于存活状态 |

该智能体配备六个工具、将在 [第 9.5 节](#s-timeouts-retries-backup-model-and-shutdown) 讲解的中间件栈，以及 [第 9.2 节](#s-postgres-checkpointer-store-and-owner-check) 介绍的 Postgres 检查点器与存储。模型通过配置指定：`ollama:<name>` 或 `anthropic:<name>`。

中间件栈共有八个中间件，其中三个会在图中添加节点。[图 9.1](#fig-9-1b) 根据 `build_agent` 的 Mermaid 文本绘制了编译后的图结构。捕获套件构建该图时使用了不会实际被调用的模型，并为 OpenTelemetry 模块传入了一个替身。由于 `Tracing` 与 `ToolTimeout` 只使用包装钩子，替身不会改变任何图节点。

```figure
id: fig-9-1b
kind: structure
title: 服务端智能体的图结构
claim: 来自三个中间件的四个钩子节点环绕在 model 周围，而 ModelCallLimitMiddleware 可以在模型调用前或调用后结束运行。
caption: 从顶部的 __start__ 往下阅读。蓝色方框为钩子节点。其余五个中间件只包装模型调用或工具调用，不新增节点。来自 capture/out/54-draw-service-agent.txt。
```

## 由后台任务持有运行 {#s-the-run-endpoint-and-its-stream-a-task-owns-the-run}

**运行任务（Run task）：** 为单次运行迭代 `agent.astream` 并将每个事件写入队列的 `asyncio` 任务。路由启动该任务后立即返回，而 HTTP 响应仅从该队列读取。

```listing
title: 路由启动后台任务，响应仅读取其队列
source: capture/lab/prodapp-mac/code/app/server.py
lang: python
---
    async def start(self, user_id, thread_id, payload):
        if not await self.locks.acquire(thread_id):
            raise HTTPException(409, "a run is already active on this thread")
        queue = asyncio.Queue()
        task = asyncio.create_task(self.run(user_id, thread_id, payload, queue))
        self.active[thread_id] = task
        task.add_done_callback(lambda _: self.active.pop(thread_id, None))
        return queue
```

这种拆分带来三项优势。第一，客户端断开只会结束响应本身，运行任务毫无察觉。第二，服务维护了活跃任务列表，因此优雅停机时可以等待它们完成，如 [第 9.5 节](#s-timeouts-retries-backup-model-and-shutdown) 所示。第三，线程锁在任务启动前获取，并在其 `finally` 块中释放，因此同一线程上的第二次并发请求会立即收到 409。

```listing
title: 运行任务先释放锁，再发送 done 事件
source: capture/lab/prodapp-mac/code/app/server.py
lang: python
---
    async def run(self, user_id, thread_id, payload, queue):
        status, started = "cancelled", time.perf_counter()
        try:
            status = await self.traced(user_id, thread_id, payload, queue)
        finally:
            seconds = round(time.perf_counter() - started, 4)
            event("run.end", thread_id=thread_id, status=status, seconds=seconds)
            await self.locks.release(thread_id)
            queue.put_nowait(("done", {"status": status, "seconds": seconds}))
            queue.put_nowait(None)
```

`finally` 中的顺序至关重要：必须先释放锁，再发送 `done`。否则客户端在读到 `done` 后立即发起下一次运行时，可能与锁释放发生竞态并收到 409。

**我们实测了**客户端中途断开对运行的影响：在 Mac 上使用 Qwen3 4B 进行了五次试验。每次试验询问一个常见问题，并在发出请求 245 到 1910 ms 后、收到第一个 SSE 事件时立刻关闭连接；随后立即向同一线程发送第二条消息，并轮询状态直至运行结束。

- 5 次试验中有 5 次第二次发送都收到了 409，因为第一次运行依然持有该线程。
- 5 次试验中有 5 次第一次运行全部顺利完成，在 3.56 到 4.71 秒后以 `done` 状态结束。每个线程最终都完整保存了人类消息、`search_faq` 调用、其工具结果以及最终答复。

## 流上的事件 {#s-the-run-endpoint-and-its-stream-the-events-on-the-stream}

运行任务以 `version="v2"` 同时向 `astream` 请求两种流式模式：`messages` 与 `updates`。它将每个数据块转换并输出为 `token`、`tool_call`、`tool_result` 或 `interrupt`。任务在结束时追加 `done`，发生异常时则发送 `error`。

```listing
title: 流数据块如何转换为 SSE 事件
source: capture/lab/prodapp-mac/code/app/server.py
lang: python
---
def to_events(part):
    if part["type"] == "messages":
        chunk, meta = part["data"]
        if chunk.type == "AIMessageChunk" and chunk.text and meta.get("langgraph_node") == "model":
            yield "token", {"text": chunk.text}
        return
    for node, update in part["data"].items():
        if node == "__interrupt__":
            for item in update:
                yield "interrupt", {"id": item.id, **item.value}
            continue
        if node not in ("model", "tools") or not isinstance(update, dict):
            continue
```

对节点名的过滤是特意设计的。摘要中间件（summarization middleware）作为独立节点运行，它的更新会先移除所有消息，再写回摘要与保留的消息 {{code libs/langchain_v1/langchain/agents/middleware/summarization.py:551-557}}。这样就会把客户端早已看过的 AI 消息再吐一遍。若不加过滤，客户端就会重复收到那些 `tool_call` 事件。同样，文本 token 也只取自 `model` 节点，从而避免摘要文本泄漏给客户端。

**我们实测了** Mac 上使用 Qwen3 4B 的一段三次请求对话，记录了每个事件到达客户端的时间。测试前模型已经加载到内存中。

| 请求 | 首个事件 | 按顺序列出的事件 | `done` |
|---|---|---|---|
| 订单咨询 | 682 ms 收到 `tool_call` | `tool_call`、698 ms 收到 `tool_result`、1016 ms 起收到 30 个 token | 1527 ms |
| 申请退款 8900 美分 | 2090 ms 收到 `tool_call` | `tool_call`、2122 ms 收到 `interrupt` | 2125 ms，状态 `interrupted` |
| 批准审批 | 32 ms 收到 `tool_result` | `tool_result`、765 ms 起收到 38 个 token | 2158 ms |

每个 `tool_call` 事件都在其模型调用结束后的 30 ms 内送达客户端。审批请求对应单个 `interrupt` 事件，随后流在 3 ms 后以状态 `interrupted` 的 `done` 事件结束。批准请求跳过了模型：它发出的第一个事件是请求发出 32 ms 后到达的退款结果。

在早先的一次录制中，紧接排空试验（此前加载的是 Qwen3 14B）发送的第一个请求花了 15.42 秒，其中首次模型调用耗费 13.4 秒用于重新加载 Qwen3 4B。在共享服务器上请保持模型常驻内存，否则切换后的第一位客户就会承担这段加载等待。

```figure
id: fig-9-1
kind: timeline
title: 三次请求、每次运行的 Span 以及客户端读到的事件
claim: 客户端在每次模型调用结束时读到 tool_call，而审批请求作为单个 interrupt 事件到达并结束该流。
caption: 每个面板代表一次 HTTP 请求，时间单位为请求发出后的毫秒数。上行展示运行任务中的模型与工具 Span；下行展示客户端收到各 SSE 事件的时刻。来自 capture/lab/prodapp-mac/summary/stream-mac.json。
```

## 运行等待期间的心跳保活 {#s-the-run-endpoint-and-its-stream-a-heartbeat-while-a-run-waits}

当运行在模型服务器处排队时，距离第一个事件产生可能需要等待很长时间。在此期间流没有任何字节输出，HTTP 客户端会将其判定为死连接。为此，本服务在连续 15 秒无事件时发送一行 SSE 注释。按规范客户端必须忽略以冒号开头的行，因此该注释不会干扰业务数据。

```listing
title: 流读取器在静默每满 15 秒时发送注释行
source: capture/lab/prodapp-mac/code/app/server.py
lang: python
---
HEARTBEAT = float(os.environ.get("HEARTBEAT_SECONDS", "15"))


async def sse(queue):
    while True:
        try:
            item = await asyncio.wait_for(queue.get(), HEARTBEAT) if HEARTBEAT > 0 else await queue.get()
        except TimeoutError:
            yield ": waiting\n\n"
            continue
        if item is None:
            return
        name, data = item
        yield f"event: {name}\ndata: {json.dumps(data, default=str)}\n\n"
```

**我们实测了** [第 9.7 节](#s-workers-the-advisory-lock-and-cost) 中单工作进程搭配 Qwen3 4B 的 50 用户并发压测组（Mac，运行一次）。客户端维持 120 秒的读取超时：

| 配置 | 请求数 | 客户端读取超时 | 客户端观测到的结束次数 | 服务端结束的运行数 | 单次运行耗时中位数与最大值（秒） |
|---|---|---|---|---|---|
| 无心跳 | 157 | 48 | 107 | 155，其中 19 次在停机时 `cancelled` | 164.7 与 193.8 |
| 有心跳 | 200 | 0 | 192 | 192，0 次取消 | 194.8 与 286.7 |

开启心跳后，每个会话都顺利发完了全部四个请求，最慢的一次运行耗时 286.7 秒且零超时。另外 8 个请求是收到 409 的批准请求，原因是模型并未发起退款提议。单次运行耗时变长是因为更多请求排队等到了模型执行，而服务器整体吞吐率仍保持在每秒 0.231 次运行。

该次运行时 Mac 处于高负载状态，系统平均负载为 32.78。请把秒数视为上限参考，把成功计数视为核心结果。心跳负责让客户端保持连接，它本身不会让模型变快。

```figure
id: fig-9-1c
kind: comparison
title: 无心跳与有心跳时 50 个客户端的观测结果对比
claim: 每 15 秒发送一行注释后，200 个请求中有 0 个超时；而无心跳时有 48 个会话因读取超时而中断。
caption: 每条柱代表 50 用户与单工作进程压测组的一次运行。分段分别表示正常 done、因审批 interrupted、被 409 拒绝以及因客户端读取超时而丢失的请求。来自 capture/lab/prodapp-mac/summary/fix-mac.json。
```

```takeaways
- 让每次智能体运行在独立的 asyncio 任务中执行，并通过队列向流式响应传递事件。
- 维护活跃运行任务的注册表，以便停机时等待它们全部结束。
- 在发送 done 事件之前先释放线程锁。
- 只转发来自 model 和 tools 节点的工具事件，避免摘要节点重复推送它们。
- 当线程存在待处理审批或活跃运行时，直接返回 409。
- 当运行静默超过 15 秒时发送一行 SSE 注释保持连接。
```

Sources: capture/lab/prodapp-mac/code/app/server.py, capture/lab/prodapp-mac/code/app/agent.py, capture/out/54-draw-service-agent.txt, capture/s_draw.py, capture/lab/prodapp-mac/code/scripts/capture_stream.py, capture/lab/prodapp-mac/code/scripts/disconnect_real.py, capture/lab/prodapp-mac/summary/stream-mac.json, capture/lab/prodapp-mac/summary/disconnect-mac.json, capture/lab/prodapp-mac/runs/stream/stream-events.jsonl, capture/lab/prodapp-mac/runs/stream/stream.spans.jsonl, capture/lab/prodapp-mac/runs/disconnect/disconnect-trials.json, capture/lab/prodapp-mac/summary/fix-mac.json, capture/lab/prodapp-mac/runs/fix/load/load-summary.json, capture/lab/prodapp-mac/runs/load/load-summary.json; langgraph 1.2.22 中的 libs/langgraph/langgraph/pregel/main.py; starlette 1.10.0 中的 starlette/responses.py。（本节来源）
