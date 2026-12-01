# 为高并发聊天场景调优

> 在聊天场景中，最差 token 间隔比总吞吐量更重要；随着并发用户数增加，请盯紧 P99 ITL。

你的聊天服务在少数用户时流式输出非常顺滑，但用户一多就会出现长时间的卡顿。学完本节后，你将能够在并发用户增长时依然保持输出流平稳。

**我们的实测结果：** 在 L4 上，16 并发时大约只有三分之二的请求满足我们的延迟目标，到 32 并发时则全部不达标；限制批处理序列数也未能解决这个问题。

## 了解聊天用户的直观感受 {#s-tune-chat-for-many-users-know-what-a-chat-user-feels}

聊天用户能直接感受到两个指标：第一个是首 token 延迟（TTFT），第二个是回答流式输出期间相邻 token 之间的时间间隔（ITL）。总吞吐量关系到你的算力账单，但用户本身看不到它。

重点盯住 P99 ITL，即每 100 次间隔中最糟糕的那一次。流式输出中哪怕只出现一次明显长卡顿，体感也比整体稍微慢一点更糟糕。务必为这两个指标设定明确目标——我们的测试目标是首 token 不超过 1 秒，且 token 间隔不超过 100 ms。

## 看清输出流在哪里出现卡顿 {#s-tune-chat-for-many-users-see-where-the-stream-breaks}

**我们实测了** `Qwen/Qwen3-8B` 在 L4 上从 1 到 64 并发用户的表现，测试日期为 2026-10-21，运行于[全速时钟会话](#l4-sessions)中。每条请求包含 512 个提示词 token，要求生成 128 个 token，每个并发档位跑三个随机种子。

| 并发用户数（L4 全速会话） | 输出 tok/s | 中位 TTFT | P99 ITL | 满足延迟目标的请求占比 | 中位 SM 时钟频率 |
|---|---|---|---|---|---|
| 8 | 112.8 | 0.25 s | 67 ms | 75% | 1,485 MHz |
| 16 | 201.3 | 0.29 s | 85 ms | 64% | 1,455 MHz |
| 32 | 275.1 | 1.80 s | 613 ms | 0% | 1,275 MHz |
| 64 | 242.3 | 11.18 s | 1,233 ms | 0% | 1,005 MHz |

在 16 并发以内，每增加用户都能提升总产出，输出流也还算平稳；但到了 16 并发，已有三分之一的请求首 token 超时。到了 32 并发，总产出虽然还在涨，P99 ITL 却暴涨了七倍，没有任何请求能满足目标——服务器忙得不可开交，用户却只能干等。

### 32 用户以下的结果受前缀缓存复用影响 {#s-tune-chat-for-many-users-treat-results-below-32-users-as-affected-by-prefix-cache-reuse}

上面那组扫描测试全程复用了同一个服务器实例，且各并发档位之间没有清空前缀缓存。由于每个随机种子在每一档都发送了相同的首批提示词，不少请求直接命中了缓存并跳过了 prefill。2026-10-23，我们在同一块 L4 上把频率锁在 900 MHz，并在每轮测试前强制清空缓存重跑了一遍，并与同一会话下未清缓存的运行结果做了对照：

```listing
title: L4 900 MHz 下 Qwen3-8B 清空与未清空前缀缓存的中位 TTFT 对比
source: capture/gpu/out-l4/load-flushed-vs-unflushed.txt
lang: text
note: 节选了中位 TTFT 行；达标占比与 P99 ITL 行已省略。
---
median TTFT, flushed against unflushed
users   vLLM                                   SGLang
4       650 / 145 ms (4.5x)                    532 to 645 / 141 ms (3.8 to 4.6x)
8       951 to 978 / 264 to 274 ms (3.6x)      1,174 to 1,273 / 173 to 178 ms (6.6 to 7.3x)
16      1,550 to 1,587 / 294 to 295 ms (5.3x)  1,804 to 1,944 / 218 ms (8.3 to 8.9x)
32      1,982 to 2,084 / 2,012 to 3,091 ms     3,216 to 3,228 / 2,710 to 2,917 ms
…
```

清空缓存后，8 并发时只有 50% 的请求达到目标，而未清缓存时有 75% 到 81%；到了 16 并发，达标率更是从约 65% 跌到 25%，且 P99 ITL 在清缓存后高达 522 ms（未清缓存时仅为 82 到 84 ms）。到了 32 并发以上，排队耗时成为主导，清不清缓存差异不大。由此可见，在这张卡上，输出流真正恶化的拐点在 8 到 16 用户之间，而不是 16 到 32 之间。上方表格保留作为全速时钟会话的原始记录。

在这块 GPU 上，每个调度步的总预算为 2,048 个 token。当新提示词到达时，它们的分块会和正在进行的生成流共享同一步预算，迫使正在输出的用户暂停等待。[Token 预算原理页](#s-why-one-token-budget-replaces-a-prefill-phase)解释了具体的调度顺序。

## 了解限制并发序列数的作用 {#s-tune-chat-for-many-users-know-what-a-cap-on-sequences-does}

`--max-num-seqs` 控制同时运行的请求上限。在 L4 上默认值是 256，其他 GPU 的规则见[防止长提示词卡住短请求](#s-keep-long-prompts-from-stalling-short-ones)。我们把它设为 16 后重跑了同一组扫描测试：

```figure
id: fig-3-1
kind: chart
title: 并发增长时将最大序列数限制为 16 的表现
claim: 将序列上限设为 16 在 16 并发以内与默认配置持平，但在 32 并发下使总输出从每秒 275 个 token 跌到 172 个。
caption: 每个数据点为三个随机种子的中位值，阴影带覆盖其波动范围；首 token 延迟采用对数坐标轴。来自 capture/gpu/summary/l4.json。
```

| 并发用户数（L4 全速会话） | 配置 | 输出 tok/s | 中位 TTFT | 中位 ITL | P99 ITL | 中位 SM 时钟频率 |
|---|---|---|---|---|---|---|
| 32 | 默认值 | 275.1 | 1.8 s | 80.5 ms | 613 ms | 1,275 MHz |
| 32 | `--max-num-seqs 16` | 171.8 | 12.3 s | 69.8 ms | 595 ms | 1,365 MHz |

设上限确实让每条输出流稍微平顺了一点，但代价是一半用户不得不在队列里苦等首个 token，总输出吞吐也暴跌了 38%。而且限流组的时钟频率反而更高，因此并非降频所致。到 64 并发时，限流组频率掉到了 630 MHz，所以这一档不做对比。

限制序列上限并不能凭空挤出更多容量，它只是决定了谁去排队。

### 在 64 用户下尝试限制并发序列数 {#s-tune-chat-for-many-users-try-a-cap-at-64-users}

在 64 并发下，我们 L4 上的 vLLM P99 ITL 超过 1 秒，而 SGLang 只有约 150 ms。2026-10-23，我们尝试通过设上限来缩小这一差距。测试将频率锁在 900 MHz，每组两个种子并在测前清空缓存。0.31.0 还提供了第二个上限标志 `--max-num-active-seqs`，用于限制单步中实际运行的请求数。

```listing
title: L4 64 并发下的序列上限对比（vLLM 0.31.0 对比 SGLang 0.5.22）
source: capture/gpu/out-l4/admission-cap-64-users.txt
lang: text
note: 节选自实测证据文件；频率严重低于锁频线的行已省略。
---
config                        median SM clock (s1/s2)   median TTFT       P99 ITL               output tok/s
SGLang default                900 / 900                 19.4 s            143 to 153 ms         225 to 231
…
vLLM default, earlier run     900                       11.8 s            1,359 ms              220
…
--max-num-seqs 32             900 / 795                 17.2 to 20.6 s    1,163 to 1,399 ms     196 to 230
…
--max-num-active-seqs 48      900 / 900                 11.8 s            1,329 to 1,373 ms     215 to 218
…
--max-num-active-seqs 16      795 / 683                 44.8 to 48.8 s    1,133 to 1,139 ms     129 to 136
```

无论怎么设上限，vLLM 的 P99 ITL 都没能接近 SGLang 的水平：把并发限制在 16 或 32 条运行请求时，P99 ITL 依然高于 1.1 秒，而首 token 等待时间却拉长到了 17 到 65 秒。该组测试中有多行未能维持锁频，完整数据见原文件。因此在这张卡上，靠设并发上限解决不了 64 用户下的长卡顿，真正有效的是降低单副本承载的并发用户数。

## 看看小缓冲池会发生什么 {#s-tune-chat-for-many-users-see-what-a-small-pool-does}

KV 缓冲池的大小同样限制并发用户数。**我们实测了**将缓冲池设为 6,560 个 token（通过 `--num-gpu-blocks-override 410` 与 `--max-model-len 4096`）和 24,096 个 token 的对比，测试于 2026-10-22 在 L4 的[900 MHz 锁频会话](#l4-sessions)中完成，均为 32 并发、两个随机种子。

| 缓冲池大小（L4 锁频会话） | 中位 TTFT | P99 TTFT | 中位 SM 时钟频率 |
|---|---|---|---|
| 24,096 tokens | 3.1 s | 7.1 s | 881 MHz |
| 6,560 tokens | 31.6 s | 48.0 s | 248 MHz |

一条 640 token 的请求在结束前需要占用 640 个 token 的缓冲池空间，因此 6,560 个 token 最多只能同时放下约 10 条请求，其余 22 条只能干等正在运行的请求结束。

vLLM 只有在缓冲池能放得下新请求所需显存块时才会接纳它。如果已运行的请求需要新块而空间不足，就可能把另一条请求挤出去，vLLM 将此记为一次抢占（preemption）。因此，32 条请求里的绝大多数都在真正开始前就在队列中苦等。

小缓冲池那组测试跌到了约 250 MHz（远低于锁频值）。时钟频率低 3.6 倍，单步计算耗时最多也只会慢 3.6 倍；而首 token 延迟却暴增了 10 倍，说明绝大部分等待是由队列拥塞造成的。这里不要横向对比这两组的吞吐量或单 token 耗时。

## 如何调优 {#s-tune-chat-for-many-users-tune-it}

1. 为首 token 延迟与单 token 间隔设定明确的业务目标。
2. 用自己的真实负载逐步增加并发用户数，找出最后一个同时满足两项目标的用户数上限。
3. 如果 KV cache 使用率接近 100% 且出现请求排队，说明缓冲池太小了：可通过[启用 FP8 KV 缓存](#s-fit-more-users-with-an-fp8-kv-cache)或改用[FP8 权重](#s-fit-a-bigger-model-with-fp8-weights)腾出空间。只调短最大上下文长度对这里没有帮助，因为缓冲池总容量本身没有变大。
4. 如果缓冲池还有余量但 P99 ITL 过高，说明 GPU 算力或带宽已经饱和。此时应增加 GPU 或扩容副本；一味限制并发序列数只会把等待转移到首 token 上。

在我们的 DGX Spark 上，vLLM 与 SGLang 在 32 和 64 用户下的总吞吐基本一致，但 vLLM 的 P99 ITL 大约是后者的两倍（32 并发时为 478 ms 对比 220 ms）。因此为聊天场景选型推理引擎时，也要把 P99 ITL 纳入对比维度。

```takeaways
- 聊天场景不能只看吞吐量，务必盯紧 P99 ITL 与首 token 延迟。
- 在我们的 L4 上，尽管总输出还在上升，流式输出体验在 16 到 32 并发之间就已经明显恶化。
- 限制并发序列数会把延迟转移到首 token 上，并牺牲总输出吞吐。
- 过小的 KV 缓冲池会导致大量请求排队，大幅拖慢首 token 响应。
```

Sources: capture/gpu/summary/l4.json (load.vllm-b, load.vllm-seqs-16, load.vllm-lock-b, load.vllm-lock-small-pool), capture/gpu/summary/gb10.json (load.vllm, load.sglang), vLLM v0.31.0 源码 (vllm/engine/arg_utils.py, vllm/v1/core/sched/scheduler.py, vllm/v1/metrics/loggers.py), capture/gpu/out-l4/load-flushed-vs-unflushed.txt, capture/gpu/out-l4/admission-cap-64-users.txt.
