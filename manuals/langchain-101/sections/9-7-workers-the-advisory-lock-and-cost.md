# 多工作进程、咨询锁与单次对话成本

> 在真实模型场景下，吞吐天花板在于模型服务器，因此增加工作进程只为提高可用性，线程锁放在 Postgres 中获取，并依据实测 token 数量估算每次对话费用。

流量翻倍，你启动了第二个 uvicorn 工作进程。现在同一线程的两个请求可能会落到两个不同进程。进程内锁再也拦不住它们，两条运行会同时写入同一条检查点链。紧接着的问题是：多加一个工作进程到底能带来什么收益，以及每次对话要花多少钱？

学完本节后，你将能够以每线程一把 Postgres 锁运行多个工作进程，定位限制吞吐的瓶颈资源，并根据实测 token 数估算 1,000 次对话的成本。

## 跨进程保证每线程单次运行 {#s-workers-the-advisory-lock-and-cost-one-run-per-thread-across-processes}

**咨询锁（Advisory lock）：** Postgres 针对你选定的一个数字所加的锁，由数据库会话持有，并在会话结束时自动释放。本服务通过 `hashtextextended` 将线程 ID 哈希成该数字。

```listing
title: 线程锁：放在独立专用连接上的 Postgres 咨询锁
source: capture/lab/prodapp-mac/code/app/locks.py
lang: python
---
KEY = "select {fn}(hashtextextended(%s, 0))"
…
    async def acquire(self, thread_id):
        if thread_id in self.held:
            return False
        self.held.add(thread_id)
        if await self.call("pg_try_advisory_lock", thread_id):
            return True
        self.held.discard(thread_id)
        return False
```

这个类里的三项设计至关重要：

- 每个工作进程使用一条池外的专用连接来持有自己的锁。如果把锁放在连接池的连接上，20 个并发运行就会占满全部 20 条连接，导致它们的检查点写入全都卡在等待第 21 条连接上。
- Postgres 咨询锁在同一会话内部是可重入的，因此发往同一工作进程的第二个请求会再次拿到这把锁。`held` 集合在本地率先将其拒掉。
- 当工作进程崩溃死亡时，Postgres 会终止其会话并自动释放它持有的锁，无需任何租约或定时器。

**我们实测了** Mac 上六轮 Qwen 测试（每个模型三轮）中的并发竞态用例。测试在同一数据库上同时启动 A、B 两个 uvicorn 进程。6 轮运行中有 6 轮得到完全一致的结果：

- 同时向 A 和 B 针对同一线程各发一次运行：一个返回 200，一个返回 409，数据库里只留一条人类消息。
- 向 A 针对同一线程连续发送两次运行：一个 200，一个 409。
- 当 A 持有线程锁时向 B 发送运行：409。
- 用 SIGKILL 强杀正持有线程锁的 A 后立即向 B 发送运行：200。进程一死，锁立刻释放。

## 性能天花板在哪里 {#s-workers-the-advisory-lock-and-cost-where-the-ceiling-is}

**我们实测了** Mac 上搭配 Qwen3 4B 的服务压测表现，每种配置运行一次。每个并发用户拥有一个线程，依次发送四个请求：订单咨询、FAQ 咨询、带金额和原因的退款申请，以及批准。所有用户同时启动。压测器运行在同一台 Mac 上，读取超时设为 120 秒；每个工作进程拥有 20 条连接池；请求轮询分发给各工作进程。

作为基线，单用户独自跑了 5 轮各 4 个请求的会话：单次运行耗时中位数为 3.0 秒，吞吐率为每秒 0.269 次运行。基线测试期间残留的测试服务器曾占用 66 条 Postgres 连接，因此该基线仅作粗略参考。

| 工作进程数 | 并发用户数 | 请求数 | 客户端超时数 | 批准时返回 409 | 每秒运行数 | 单次运行中位数（秒） | P95 耗时（秒） | Postgres 最大连接数 |
|---|---|---|---|---|---|---|---|---|
| 1 | 10 | 40 | 0 | 2 | 0.259 | 36.0 | 51.1 | 11 |
| 2 | 10 | 40 | 0 | 2 | 0.242 | 38.3 | 48.6 | 15 |
| 4 | 10 | 40 | 0 | 2 | 0.258 | 35.6 | 46.7 | 26 |
| 1 | 50 | 157 | 48 | 2 | 0.208 | 164.7 | 192.5 | 22 |
| 2 | 50 | 163 | 46 | 4 | 0.216 | 152.5 | 188.7 | 35 |
| 4 | 50 | 159 | 49 | 1 | 0.220 | 145.6 | 181.4 | 48 |

[图 9.10](#fig-9-7) 将三组测量数据并列展示。

```figure
id: fig-9-7
kind: chart
title: Mac 上 Qwen3 4B 面对单模型服务器时的工作进程表现
claim: 增加 uvicorn 工作进程并未提高吞吐量，因为每次运行都在排队等待同一个 Ollama 服务器。
caption: 左面板为按工作进程数统计的每秒完成运行数。中面板为每次运行秒数，圆点为中位数，柱条延伸至第 95 百分位。右面板为单独探测 Ollama 的结果，同时发送 1 至 8 个并发请求。来自 capture/lab/prodapp-mac/summary/load-mac.json。
```

吞吐量纹丝不动。无论开 1、2 还是 4 个工作进程，10 个用户的吞吐都在每秒 0.242 到 0.259 次运行，50 个用户都在 0.208 到 0.220 次运行（单用户基线为 0.269）。增加的每一个用户只是在更长地排队：中位数耗时从单人的 3.0 秒升至 10 人的 36 到 38 秒，再到 50 人的 146 到 165 秒。

等待全部卡在模型前面。单独探测 Ollama 时，同时发出的八个请求几乎是每隔一秒依次返回。单个请求每秒可生成 45 到 50 个输出 token；而 4 或 8 个请求同时发送时，所有请求合起来每秒只生成 17 到 20 个 token。这些并发请求各自的 `load_duration` 报出 0.45 到 1.34 秒，而单请求时只有 0.13 秒。我们没有查明这一下降的根因。

Postgres 远未触及瓶颈。最繁忙的一组（4 个工作进程）总共只有 48 条连接，每次运行只写入约 20 KB 的检查点行。

在 50 用户下先崩溃的是客户端。在每一组 50 用户测试中，50 个会话里有 46 到 49 个以 `ReadTimeout` 结束。当运行排队等待模型时，流整整 120 秒没有吐出任何字节。

但服务端的运行并没有跟着停下。在单工作进程组中，服务端最终完成了 107 次 `done`、29 次 `interrupted`，并在停机时以 `cancelled` 结束了 19 次运行；而客户端只看到了 102 次 `done` 和 5 次 `interrupted`。加上每 15 秒一行 SSE 注释的心跳后，同一个单工作进程组没有丢失任何会话：200 个请求中有 0 次读取超时，吞吐率为每秒 0.231 次运行。[第 9.1 节](#s-the-run-endpoint-and-its-stream) 给出了该次运行及实现代码。

**我们的结论：** 面对单个模型服务器时，多开 uvicorn 工作进程只能换来可用性，除此之外毫无增益。扩缩容前先单独压测模型服务器，要提升吞吐必须增加模型算力容量。表格里那列 409 同样来自模型行为：每组有 1 到 4 名用户没有收到模型提出的退款方案，导致后续 approve 请求无中断可恢复。

## 单次对话的成本 {#s-workers-the-advisory-lock-and-cost-the-cost-of-a-conversation}

计算单次对话价格需要三个数：对话内的模型调用次数、输入 token 数和输出 token 数。正如 [第 9.4 节](#s-opentelemetry-spans-with-langsmith-off) 所示，这些数字必须取自每次调用中模型提供商返回的 usage，否则自建 span 会漏掉五分之一的输入 token。

**我们实测了** Mac 上 20 项评估的成本，通过回调采集每次模型调用的 token 数。Claude Haiku 5.5 运行了一次，两个 Qwen 行取自各自模型的首轮运行。Qwen3 4B 行仅统计了 span 内的调用，因为当时用量回调日志尚未启用。用例 9 不调用模型，因此每行样本数为 19 次对话。

| 模型 | 每次对话模型调用数（中位数与最大值） | 输入 token（中位数与均值） | 输出 token（中位数与均值） | 每次对话模型耗时中位数（秒） |
|---|---|---|---|---|
| Claude Haiku 5.5 | 2, 14 | 1,989, 4,004 | 214, 394 | 4.01 |
| Qwen3 14B | 2, 12 | 992, 1,799 | 60, 113 | 12.97 |
| Qwen3 4B（仅 span） | 2, 8 | 1,166, 1,344 | 50, 66 | 1.26 |

不同模型间的 token 差异既受分词器影响，也受模型行为影响。同一个 FAQ 问题的第一次模型调用在 Claude Haiku 5.5 上消耗 912 个输入 token，在 Qwen3 4B 上是 557 个，在 Qwen3 14B 上是 454 个。两个 Qwen 模型共用同一个分词器，它们之间的差距完全来自聊天模板（chat template）不同。

整套 Haiku 评估共发起 64 次调用，消耗 76,076 个输入 token 和 7,493 个输出 token。按官方牌价计算实际花费为 $0.011353。基于单次对话统计与 2026-11-14 当天标准档无缓存牌价，可换算出 1,000 次同类对话的价格如下：

| 模型 | 输入与输出每百万 token 美元价格 | 每 1,000 次对话费用（美元） | 最昂贵单次对话 |
|---|---|---|---|
| Claude Haiku 5.5 | 0.10, 0.50 | 0.61 | $0.0028 |
| Claude Haiku 4.5 | 1.00, 5.00 | 6.06 | $0.0276 |
| Claude Sonnet 5.5 | 2.00, 10.00 | 12.11 | $0.0552 |
| Claude Sonnet 4.6 | 3.00, 15.00 | 18.17 | $0.0829 |
| Claude Opus 5.5 | 4.00, 20.00 | 24.22 | $0.1105 |

只有第一行是直接实测值，其余几行是将 Haiku 5.5 的 token 数量套用其他档位单价的结果。不同模型实际发起的调用次数会不同，而且定价页面说明 Sonnet 4.6 及更早版本使用旧分词器，token 数大约少 30%。因此其余几行仅作估算参考。均值统计中包含了失控循环和六轮长对话这两项最昂贵的用例；你线上业务的真实成本取决于自己的流量构成。

对于本地模型而言，成本就是硬件算力时间。Qwen3 14B 每次对话中位数消耗 12.97 秒模型计算时间，Qwen3 4B 为 1.26 秒。前文的压测表已经告诉你这台 Mac 同时能扛住多少并发。

```takeaways
- 每个工作进程使用一条独立专用连接，通过 pg_try_advisory_lock 获取线程锁。
- 增加工作进程是为了高可用，扩容前先单独压测模型服务器。
- 按“每工作进程 1 条锁连接 + 1 个连接池”来规划连接池大小与 Postgres max_connections。
- 在流上发送心跳，避免排队的客户端触发读取超时。
- 从每次调用的提供商 usage 统计 token，包括摘要中间件发起的调用。
- 根据实测 token 数核算对话成本，套用不同分词器模型时仅作为粗略估算。
```

Sources: capture/lab/prodapp-mac/code/app/locks.py, capture/lab/prodapp-mac/code/app/server.py, capture/lab/prodapp-mac/code/load/loadtest.py, capture/lab/prodapp-mac/code/scripts/ollama_parallel.py, capture/lab/prodapp-mac/code/scripts/cost_real.py, capture/lab/prodapp-mac/code/cost/prices.json, capture/lab/prodapp-mac/code/tests/test_workers.py, capture/lab/prodapp-mac/summary/load-mac.json, capture/lab/prodapp-mac/summary/cost-mac.json, capture/lab/prodapp-mac/summary/evals-mac.json, capture/lab/prodapp-mac/runs/load/load-summary.json, capture/lab/prodapp-mac/runs/load/ollama-parallel.json, capture/lab/prodapp-mac/summary/fix-mac.json, capture/lab/prodapp-mac/runs/fix/load/load-summary.json; Anthropic 定价页面（2026-11-14 抓取）。（本节来源）
