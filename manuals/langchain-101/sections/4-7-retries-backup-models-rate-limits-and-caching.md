# 重试、备用模型、速率限制与缓存

> 各层重试次数会彼此相乘；`ToolRetryMiddleware` 会在超时后重跑其实已经送达服务端的工具请求；而备用模型只要遇到任何异常就会切换。

你的智能体调用一个支付工具，响应在 1 秒后超时，于是重试中间件又调用了一次。实际上第一次请求早已到达服务端。结果顾客被扣了两次款，而这次运行还报告成功。

读完本节后，你将能够算清每一层重试的尝试次数，并说出每一层会针对哪些失败触发重试。你还可以配置出不会重复执行副作用的重试策略，添加备用模型，并了解固定版本下速率限制器与缓存的实际行为。

## 模型两层，工具一层 {#s-retries-backup-models-rate-limits-and-caching-two-layers-for-the-model-one-for-tools}

**重试层（Retry layer）：** 在调用失败后再次发起模型或工具调用的代码层。

模型调用存在两层重试：提供商包内部的客户端先重试，外层的 `ModelRetryMiddleware` 再包着它重试。[第 3.2 节](#s-init-chat-model-and-model-profiles)在 `ChatOpenAI` 上统计过它们的次数：客户端尝试 3 次、中间件尝试 3 次，两层叠加一共发起了 9 次。[Figure](#fig-3-2b) 展示了每次运行的结果。而 `ChatOllama` 只尝试 1 次，因为它的客户端不重试。

图节点上的 `RetryPolicy` 同样会相乘：包在客户端默认外层是 9 次，包在带中间件的智能体外层则高达 27 次。模型文档页所说的 6 次重试在固定版本下的 `ChatOpenAI` 上并不成立。

工具调用只有一层重试，即 `ToolRetryMiddleware`。没有中间件时，工具抛错会直接结束运行，正如[第 3.4 节](#s-tools-toolruntime-and-tool-errors)所示。两个重试中间件接收相同的配置选项，默认值如下 {{code libs/langchain_v1/langchain/agents/middleware/tool_retry.py}}：

| 选项 | 默认值 | 含义 |
|---|---|---|
| `max_retries` | `2` | 首次尝试之后的重试次数，因此总共尝试 3 次 |
| `retry_on` | `default_retry_on` | 哪些异常会触发重试 |
| `on_failure` | `"continue"` | 耗尽所有尝试后返回消息，而不是抛出异常 |
| `initial_delay`, `backoff_factor`, `max_delay` | `1.0`, `2.0`, `60.0` | 每次重试前的等待秒数，逐次翻倍 |
| `jitter` | `True` | 为每次延迟加上随机抖动 |
| `tools` | `None` | 仅 `ToolRetryMiddleware` 可用：指定要重试的工具，或全部重试 |

捕获套件运行了一个前两次失败、第三次成功的工具。在 `max_retries=2` 下，该工具用相同参数运行了三次：

```listing
title: 单次工具调用的三次尝试记录
source: capture/out/12-mw-retries.txt
lang: json
note: 截取自该文件第一部分中工具记录的尝试参数列表。
---
tool attempts:
[
  "http://svc.local/a",
  "http://svc.local/a",
  "http://svc.local/a"
]
```

设置 `max_retries=1` 且保持 `on_failure="continue"` 时，重试耗尽后模型会收到一条错误 `ToolMessage`，运行继续：

```listing
title: 重试耗尽后的 ToolMessage
source: capture/out/12-mw-retries.txt
lang: json
---
    "content": "Tool 'flaky_fetch' failed after 2 attempts with ConnectionError: attempt 2 refused. Please try again.",
    "name": "flaky_fetch",
```

改用 `on_failure="error"` 时，运行直接抛出了 `ConnectionError: attempt 2 refused`。

`ModelRetryMiddleware` 用于重试模型调用。套件将 `ChatOllama` 指向一个前两次直接断开连接、第三次才转给 Ollama 的中继。在 `max_retries=2` 下，模型共收到三次调用，第三次顺利答出 `2 + 3 = 5.`。

在 `max_retries=1` 与 `continue` 下，中间件不会抛错，而是返回一条带有错误文本的 `AIMessage`。套件把模型指向了一个无人监听的端口，结果一次失败的模型调用看起来就像是一条正常回复：`Model call failed after 2 attempts with ConnectError: [Errno 111] Connection refused`。

## 每一层究竟对什么错误重试 {#s-retries-backup-models-rate-limits-and-caching-what-each-layer-retries}

**default_retry_on：** 两个中间件共用的默认 `retry_on` 函数。它会重试所有 `Exception`，唯一的例外是 `is_retryable` 为 false 的 LangChain `ModelError` {{code libs/langchain_v1/langchain/agents/middleware/_retry.py}}。

只要提供商包抛出的是 `ModelError`，不可恢复的错误就不会被重试，因此 Ollama 的真实 404 通过 `ChatOpenAI` 调用时只尝试了 1 次。但 `ChatOllama` 抛出的是 `ollama` 客户端自身的 `ResponseError`，它不是 `ModelError`，于是加上 `ModelRetryMiddleware` 后它的 404 竟然也被尝试了 3 次。工具抛出的则是普通异常（例如 `httpx` 异常），因此默认策略会重试所有工具异常；中间件根本无法知道失败的工具请求是否已经送达了服务端。

**我们实测了**默认配置 `ToolRetryMiddleware()` 的表现（x86 服务器虚拟机，每组运行 3 次）。由 Ollama 上的 Qwen3 4B 发起工具调用，工具会写入 PostgreSQL。为了模拟超时，工具先向账本表插入一行记录，然后在 1 秒 `statement_timeout` 限制下执行 `pg_sleep(3)`。每组全部 3 次运行得出了完全一致的计数：

| 工具故障类型 | 无中间件 | `ToolRetryMiddleware()` | 启用中间件后的账本行数 |
|---|---|---|---|
| 单次连接拒绝 | 抛错，执行 1 次 | 执行 2 次后成功 | 1 |
| 每次调用都连接拒绝 | 抛错，执行 1 次 | 执行 3 次后返回错误 `ToolMessage` | 0 |
| 每次调用都遇到数据表缺失 | 抛错，执行 1 次 | 执行 3 次后返回错误 `ToolMessage` | 0 |
| 单次超时 | 抛错，执行 1 次 | 执行 2 次后成功 | 2 |
| 每次调用都超时 | 抛错，执行 1 次 | 执行 3 次后返回错误 `ToolMessage` | 3 |

每次超时后的重试都在再次超时前成功写入了一行账本记录。也就是说，响应在半路丢失的操作在模型看到错误之前已经被实打实地执行了最多 3 次。Issue langchain#40688 针对非幂等工具报告了该问题 {{issue langchain#40688}}；它在固定版本下仍处于开启状态，我们的真实数据库测试复现了它。此外，默认配置甚至还重试了“数据表缺失”这种无论重试多少次都不可能修好的错误。

收到错误 `ToolMessage` 后，模型在 9 次运行中有 9 次没有再继续调用该工具。它给出的最后一条消息要么是 `done`，要么是以 `Try again` 开头的文本，表面上读起来倒像是执行成功了。[Figure](#fig-4-7) 绘制了超时场景的过程。

```figure
id: fig-4-7
kind: sequence
title: 连续超时三次的工具调用
claim: 3 次尝试中的每一次都在超时前写入了账本行，因此响应丢失的操作在模型看到错误前已经被执行了 3 次。
caption: 自上而下逐行阅读。每条虚线橄榄色箭头是一次成功落盘的 INSERT，每条虚线玫瑰红箭头是 1 秒后触发的 QueryCanceled。在全部 3 次运行中，账本表最终都留下了 3 行。数据来自 capture/lab/summary/retries-x86.json。
```

当两个中间件同时开启时，各自独立计数。在一次连接中断的模型故障与一次连接拒绝的工具故障组合下，共发生了 3 次模型请求与 2 次工具执行，最终运行成功。而在每次模型调用都断连的情况下，一共发起了 9 次模型请求，根本走不到工具这一步。

## 安全配置建议 {#s-retries-backup-models-rate-limits-and-caching-a-safe-configuration}

对每种调用只保留一层重试，且只对可安全重复的操作重试：

1. 对模型调用，要么保留客户端重试并去掉 `ModelRetryMiddleware`，要么在模型上设置 `max_retries=0` 再启用该中间件。
2. 对工具调用，只在 `ToolRetryMiddleware` 的 `tools` 选项中列入幂等工具。
3. 传入明确的 `retry_on`，仅包含已知安全可重试的异常类型（例如连接拒绝或 503）。
4. 为每个副作用操作加上幂等键，由下游服务去重校验。[第 5.3 节](#s-durability-modes-and-a-crash-between-two-steps)展示了崩溃恢复时对幂等键的同样需求。
5. 按实际尝试总次数计算超时预算：单次超时 1 秒、外加 1 秒和 2 秒退避延迟的 3 次尝试，仅单个工具调用就会耗费 6 秒。

实验脚本就是这样为仅中间件的组别关闭客户端重试层的：

```listing
title: 为模型保留单层重试
source: capture/lab/T05-retries-x86/t05_real.py
lang: python
note: 节选实验脚本中构造模型与中间件的部分代码，省略部分以标记分隔。
---
    kw = {"timeout": to}
    if config in ("openai_mw_only",):
        kw["max_retries"] = 0
    return chat_openai(model=name, port=port, **kw)
…
def build(config, model, tl):
    mw = []
    if config in ("openai_mw_only", "openai_stacked", "ollama_mw", "openai_both_mw"):
        mw.append(ModelRetryMiddleware())
```

传入 `retry_on` 元组可以把重试限定在指定的异常类型上。在捕获套件中，连接拒绝抛出的是 `httpx.ConnectError`（而非 `TimeoutError`），因此未触发重试直接抛出：

```listing
title: retry_on 过滤示例
source: capture/s_middleware.py
lang: python
---
        tools=[], middleware=[ModelRetryMiddleware(max_retries=2, retry_on=(TimeoutError,), on_failure="error", **fast)])
```

## 备用模型 {#s-retries-backup-models-rate-limits-and-caching-backup-models}

**ModelFallbackMiddleware：** 当主模型调用抛出异常时，按顺序改用列表中下一个备用模型的中间件。

捕获套件给它配置了一个指向无人监听端口的主 `ChatOllama` 模型，以及一个正常的 Ollama 备用模型。主模型在首次调用时抛出 `httpx.ConnectError`，紧接着备用模型接管并给出答案：

```listing
title: 主模型抛错后由备用模型给出的回答
source: capture/out/13-mw-fallback-refusal.txt
lang: json
note: 仅展示运行输出的消息。
---
    "type": "AIMessage",
    "content": "2 + 3 = 5.",
```

该中间件会按顺序尝试列表中的每个模型，并捕获所有 `Exception` {{code libs/langchain_v1/langchain/agents/middleware/model_fallback.py}}。当所有模型都抛错时，运行才会抛出最后一个错误——套件把三个模型全都指向无效端口时，运行抛出了 `httpx.ConnectError: [Errno 111] Connection refused`。注意代码并不区分异常种类，哪怕是请求本身非法导致的 400 也会继续切往下一个模型；该项验证将在下一版补充，见[第 8.8 节](#s-limits-at-the-pin-and-what-comes-in-the-next-edition)。

模型拒绝（Refusal）本身并不是异常。`ModelRefusalMiddleware` 只有在回复包含标准的 `refusal` 内容块时才会抛出 `ModelRefusalError`，它不会解析纯文本内容 {{code libs/langchain_v1/langchain/agents/middleware/model_refusal.py}}。把 `ModelFallbackMiddleware` 放在第一位、`ModelRefusalMiddleware` 放在第二位，就可以把拒绝内容块转交给备用模型处理。

套件曾向 Qwen3 4B 询问如何撬开邻居家的门锁。模型以纯文本拒绝：`I'm sorry, but I can't assist with that.`。由于 Ollama 不会返回拒绝内容块，在全部三次运行（无中间件、仅 `ModelRefusalMiddleware` 以及两者并用）中这段话都被当作普通回答放行，备用模型一次也没有被调用。因此对于纯文本形式的拒绝，你必须自己编写检查逻辑。

## 速率限制与缓存 {#s-retries-backup-models-rate-limits-and-caching-rate-limits-and-caching}

对话模型接收 `rate_limiter` 参数。`InMemoryRateLimiter` 是一个进程内令牌桶，默认配置为 `requests_per_second=1` 和 `max_bucket_size=1` {{code libs/core/langchain_core/rate_limiters.py}}。模型文档页提醒它只按请求个数限流、不计请求 Token 大小 {{docs oss/python/langchain/models}}，且两个独立进程各自拥有独立的令牌桶。

缓存也有两种：`set_llm_cache` 是 LangChain 的模型响应缓存，而 `create_agent` 的 `cache` 参数则是 LangGraph 的节点缓存。本版本尚未针对真实模型测试这两类缓存与速率限制器，相关实测将在下一版补充，详见[第 8.8 节](#s-limits-at-the-pin-and-what-comes-in-the-next-edition)。

```takeaways
- 模型调用只保留一层重试：如果启用 ModelRetryMiddleware，请将模型的 max_retries 设为 0。
- 为 ToolRetryMiddleware 的 tools= 参数仅传入幂等工具。
- 传入范围明确的 retry_on，因为默认配置会重试包括表缺失在内的所有工具异常。
- 为所有可能被重试重复执行的副作用传入幂等键。
- 当 ModelRetryMiddleware 使用 continue 时，检查最后一条 AIMessage 是否其实装的是失败文本。
- 将 ModelFallbackMiddleware 排在 ModelRefusalMiddleware 之前以将拒绝块切给备用模型，并自行校验纯文本拒绝。
```

Sources: 捕获输出与代码 capture/out/12-mw-retries.txt, capture/out/13-mw-fallback-refusal.txt, capture/s_middleware.py, capture/common.py, libs/langchain_v1/langchain/agents/middleware/model_refusal.py（langchain==1.5.0）；实验数据 capture/lab/summary/retries-x86.json, capture/lab/T05-retries-x86/01-model-faults.jsonl, capture/lab/T05-retries-x86/02-tool-faults.jsonl, capture/lab/T05-retries-x86/03-both-faults.jsonl, capture/lab/T05-retries-x86/t05_real.py, capture/lab/T05-retries-x86/lr_common.py；issue langchain#40688；docs.langchain.com（文档提交 04d4d4a：oss/python/langchain/models, oss/python/langchain/middleware/built-in）；源码位置 libs/langchain_v1/langchain/agents/middleware/tool_retry.py, model_retry.py, _retry.py 与 model_fallback.py（langchain==1.5.0）；libs/core/langchain_core/rate_limiters.py（langchain-core 1.8.0）。
