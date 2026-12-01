# sglang serve 与三个进程

> SGLang 将单台服务器拆分为分词进程、调度进程和反分词进程，因为 Python 的文本处理绝不能拖慢向 GPU 喂送批次的主循环。

你启动了服务器、发了一条请求，一切正常；可一旦接入真实流量，GPU 利用率却只有 40%，而用户在苦苦等待。大多数人第一反应会去怀疑内核算子。LinkedIn 专门做了排查定位，结果发现拖慢性能的元凶其实是分词器、进程间消息传递、Python 垃圾回收以及 GIL {{field LinkedIn 2026-02}}。

学完本节后，你可以用 `sglang serve` 启动 SGLang，说出它拉起的三个进程各自的作用，并能读懂启动日志里决定后续一切行为的关键数值。

## 代价：单个 Python 线程扛不住所有工作 {#s-sglang-serve-and-the-three-processes-the-cost-one-python-thread-cannot-do-everything}

语言模型服务器需要做两类工作。GPU 工作是前向传播：每隔几毫秒执行一次 prefill 或 decode 步。CPU 工作是围绕前向传播的所有外围事务：解析 HTTP 请求、套用聊天模板、分词、把 token id 还原回文本，以及检查停止词。

最直觉的设计是把这些全塞进同一个 Python 进程，但这种设计在高负载下一定会崩。受限于 GIL，Python 同一时刻只能运行一个线程。一个正在做分词的 3,000-token prompt 会占住整个解释器，导致本来应该发起下一步 GPU 计算的调度线程干等。文本处理每耽误一毫秒，GPU 就空转一毫秒。

LinkedIn 在 H100 GPU 上使用小型排序模型实测过这一点：仅靠批量分词一项优化，在每秒 500 次查询的负载下就把 P99 延迟从 4,583 ms 降到了 464 ms {{field LinkedIn 2026-02}}。模型本身没有任何改动，改动的只有外围的 CPU 路径。

## SGLang 启动的进程 {#s-sglang-serve-and-the-three-processes-what-sglang-starts}

**TokenizerManager（分词管理器）：** 位于主进程中的对象，负责接收每条请求、套用聊天模板、将文本分词，并等待响应结果。HTTP 服务器与 TokenizerManager 共用同一个进程和同一个 asyncio 事件循环。

**Scheduler（调度器）：** 独占 GPU 的独立进程。它决定接下来由哪些 token 执行计算、组装批次、执行前向传播并完成采样。在开启张量并行时，每张 GPU 都会对应一个调度进程。

**DetokenizerManager（反分词管理器）：** 第三个进程，负责把输出的 token id 一小段一小段地增量还原为文本，再发回给 TokenizerManager。

这三个进程通过 ZMQ 套接字通信。TokenizerManager 向调度器发送 `TokenizedGenerateReqInput`，调度器向反分词器发送 `BatchTokenIDOutput`，反分词器再将 `BatchStrOutput` 发回。在 v0.5.22 中，因为 `SGLANG_USE_PICKLE_IPC` 默认为真，这些消息默认使用 pickle 序列化 {{code}}。

```figure
id: fig-2-1
kind: flow
title: 单个 SGLang 服务器的三个进程
claim: 单条请求通过 ZMQ 跨过三个进程，只有调度器直接接触模型，从而确保文本处理绝不会运行在发起 GPU 计算的线程上。
caption: 按编号箭头顺序阅读。蓝色方框为 SGLang 进程，橄榄绿方框为客户端。进程号 5782 与 5909 取自我们 Mac 默认运行时的服务器日志。
```

在张量并行模式下，只有 rank 0 的调度器会打开 ZMQ 套接字。它会把每条请求广播给其他 rank，因此每张 GPU 都会构造出完全一致的批次 {{code}}，没有任何一个 rank 会擅自做主。

## 我们运行的启动命令 {#s-sglang-serve-and-the-three-processes-the-command-we-ran}

我们在 Apple Silicon Mac 上使用 MLX 后端和 4-bit 量化的 Qwen3 0.6B 模型启动了服务器。在 v0.5.22 中，`sglang serve` 是推荐的启动命令；旧版的 `python -m sglang.launch_server` 虽然仍能运行，但会打印警告提示推荐使用 `sglang serve` 作为入口 {{code}}。

```listing
title: 每次默认采集使用的服务器启动命令
source: capture/out/server-default.command.txt
lang: text
---
SGLANG_USE_MLX=1 sglang serve --model-path mlx-community/Qwen3-0.6B-4bit --disable-cuda-graph --host 127.0.0.1 --port 30000 --enable-cache-report --enable-metrics --mem-fraction-static 0.4
```

其中有三个非默认参数都是我们有意指定的。`--enable-cache-report` 会把缓存命中的 token 数写入每条 OpenAI 风格响应，供[第 2.5 节](#s-streaming-stop-strings-and-the-openai-api)展示；`--enable-metrics` 开启供[第 5.2 节](#s-the-metrics-endpoint)读取的 `/metrics` 端点；`--mem-fraction-static 0.4` 用于限制 KV 池大小，[第 3.2 节](#s-mem-fraction-static-and-startup-sizing)会解释不加它时遭遇的崩溃。

日志对其中一个参数提出了异议。SGLang 文档的 Apple Silicon 页面告诉你要传入 `--disable-cuda-graph`，但我们日志的第二行就提示该参数“已弃用，将在未来版本中移除”，并给出替代参数 `--cuda-graph-backend-{decode,prefill}=disabled`。

此处文档与代码存在分歧，以代码为准。在 v0.5.22 中该参数依然有效，但请做好准备，在下一版本将其移除前完成替换。

## 动手前先读懂启动日志 {#s-sglang-serve-and-the-three-processes-read-the-startup-log-before-anything-else}

启动日志会告诉你 SGLang 替你做出了哪些决策。其中大多数数字并不是你手动传入的标志，而是 SGLang 根据你的显存、模型和硬件自动算出来的值。

```listing
title: SGLang 在启动时计算出的各项上限
source: capture/out/server-default.log
lang: text
note: 节选自启动日志阶段，除显存数字不同外，其余每次采集都会出现相同日志行。
---
[2026-10-16 13:58:05] max_total_num_tokens=181574, chunked_prefill_size=4096, max_prefill_tokens=16384, max_running_requests=4096, context_len=40960, available_gpu_mem=47.96 GB
…
[2026-10-16 13:58:06] Using the Python TreeCore: the Rust TreeCore supports Linux only
[2026-10-16 13:58:06] Tree cache initialized: source=default impl=UnifiedRadixCache hybrid_swa=False hybrid_ssm=False hicache_attached=False
[2026-10-16 13:58:06] Engine startup timings (s): load_weight=0.00, kv_cache_allocation=0.00, scheduler_e2e=7.01, cuda_graph={prefill=0.00, decode=0.00, target_verify=0.00, draft_prefill=0.00, draft_decode=0.00, draft_extend=0.00}, tokenizer_e2e=11.92
```

逐字段解读第一行：

- `max_total_num_tokens=181574` 是按 token 计的 KV 池容量。[第 3 部分](#s-kv-bytes-per-token-and-the-kv-pool)会拆解它的计算来源。
- `chunked_prefill_size=4096` 是单条 prompt 在一步中允许执行的最大分块大小；更长的 prompt 会被拆分多次执行。
- `max_running_requests=4096` 是可以同时处于 decode 阶段的请求上限。它只是个计算上限，不代表在这个并发下延迟依然理想。
- `context_len=40960` 是模型允许接收的最长序列长度。

树缓存日志行同样关键。自 v0.5.21 起，Linux 上的基数树默认由 Rust 实现；而在我们的 Mac 上它运行在 Python 中，日志也如实写明了这一点。

## 预热与垃圾回收冻结 {#s-sglang-serve-and-the-three-processes-the-warm-up-and-the-garbage-collector}

在宣告就绪前，服务器会先向自己发送一条请求，随后调用自身的 `/freeze_gc` 端点。

```listing
title: 预热请求与冻结垃圾回收器
source: capture/out/server-default.log
lang: text
---
[2026-10-16 13:58:08] Prefill batch, #new-seq: 1, #new-token: 6, #cached-token: 0, token usage: 0.00, #running-req: 0, #queue-req: 0, #pending-token: 0, cuda graph: False, input throughput (token/s): 3.85
[2026-10-16 13:58:08] INFO:     127.0.0.1:63781 - "POST /generate HTTP/1.1" 200 OK
[2026-10-16 13:58:08] INFO:     127.0.0.1:63785 - "POST /freeze_gc HTTP/1.1" 200 OK
[2026-10-16 13:58:08] The server is fired up and ready to roll!
```

这个 `/freeze_gc` 调用颇有渊源。LinkedIn 曾观测到每隔几秒就会发生 100 至 300 ms 的垃圾回收停顿，后来通过预热加 `gc.freeze()` 修复了这个问题 {{field LinkedIn 2026-02}}。在 v0.5.22 中，服务器会在预热后自动帮你完成这一步，而且覆盖了调度器和反分词器进程 {{code}}。

## 关闭日志里的三个进程 {#s-sglang-serve-and-the-three-processes-the-processes-in-the-shutdown-log}

进程拆分最直观的证据出现在停止服务器时。我们的采集套件使用 SIGTERM 停止每台服务器。

```listing
title: 从主进程视角看到的关闭过程
source: capture/out/server-default.log
lang: text
---
[2026-10-16 14:01:45] SIGTERM received. signum=None frame=None. Draining requests and shutting down...
[2026-10-16 14:01:45] Subprocess scheduler_0 (pid=5909) crashed with exit code -15. Triggering SIGQUIT for cleanup...
```

主进程 pid 为 5782，调度器 pid 为 5909。退出码 -15 正是我们自己发送的 SIGTERM，因此这里写的“crashed”容易让人误解。真正的调度器崩溃表现完全不同：它会先打印一段 traceback，然后输出“SIGQUIT received ... It usually means one child failed”，如[第 2.4 节](#s-the-overlap-scheduler)所示。

## 我们的建议 {#s-sglang-serve-and-the-three-processes-our-position}

把 CPU 路径当作模型服务器不可分割的一部分来对待。当 TTFT 偏高而 GPU 并不繁忙时，先查分词进程，再去怀疑 GPU 内核。SGLang 为首尾两端都提供了多工作进程配置：`--tokenizer-worker-num` 和 `--detokenizer-worker-num`，两者默认值均为 1 {{code}}。

不要把启动日志报出的默认值当作固定不变的基准去跑所有实验。把服务器算出的各项上限记录下来，再决定哪些需要自己显式设定；具体顺序见[第 7.1 节](#s-operating-sglang)。

```takeaways
- 使用 sglang serve 启动服务器，并留存完整的启动日志。
- 把启动日志里自动算出的容量与并发上限抄录进运维记录。
- 当 GPU 空闲但延迟偏高时，优先排查分词进程。
- 在把停机判定为崩溃之前，先看清楚关闭日志里的退出码。
```

Sources: python/sglang/srt/entrypoints/engine.py (Engine docstring 与进程启动), python/sglang/srt/managers/io_struct.py, python/sglang/srt/environ.py (SGLANG_USE_PICKLE_IPC), python/sglang/srt/managers/scheduler_components/request_receiver.py, python/sglang/launch_server.py, python/sglang/srt/entrypoints/http_server.py (预热与 /freeze_gc), python/sglang/srt/arg_groups/fields/serving.py（v0.5.22）; docs/docs/hardware-platforms/apple_metal.mdx（v0.5.22）; capture/out/server-default.command.txt 与 capture/out/server-default.log; LinkedIn Engineering, "Scaling LLM-based ranking systems with SGLang at LinkedIn", 2026-02-20, https://www.linkedin.com/blog/engineering/ai/scaling-llm-based-ranking-systems-with-sglang-at-linkedin。
