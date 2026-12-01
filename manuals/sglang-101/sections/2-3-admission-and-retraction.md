# 准入控制与回退机制

> SGLang 只在根据未来 token 预测估算出的用量能装进 KV 池时才准入新请求，因此满载的服务器会让新用户排队，而不是把正在运行的请求挤垮。

监控面板显示 GPU 还有空闲显存，但新请求却要等 28 秒才吐出第一个字；服务器没有崩溃、没有丢包，单 token 生成速度也很正常，可用户依然觉得服务挂了。这就是准入控制在正常发挥作用——你必须搞清楚它为什么选择让新请求等待。

学完本节后，你能讲清决定准入的 token 预算机制，算出一个 KV 池能装下多少并发请求，并在日志中区分正常的排队与异常的回退（retraction）。

## 代价：未来必然要用的显存 {#s-admission-and-retraction-the-cost-memory-you-will-need-later}

每条请求不仅现在需要为 prompt 占用 KV 缓存，后面每生成一个输出 token 也都要占用缓存。但调度器并不知道一条请求最终会生成多少个 token，它只知道 `max_new_tokens` 这个上限。

最直觉的两种做法都会失败。如果为每个人按 `max_new_tokens` 全额预留空间，由于大多数请求都会在遇到结束符（EOS）时提前停止，KV 池的大半空间都会闲置浪费；如果一点都不预留，池子就会在 decode 中途被突然塞满，服务器不得不丢弃已经算完的进度。

## 用量预测与动态修正 {#s-admission-and-retraction-the-forecast}

SGLang 采用“带修正的预测”策略，由两条规则共同决定准入 {{code}}：

- **新请求**必须能装下它尚未命中缓存的 prompt token，再加上剩余 `max_new_tokens`（受 `SGLANG_CLIP_MAX_NEW_TOKENS_ESTIMATION` 截断，上限为 4,096）。
- **每条运行中请求**需要保留其剩余 `max_new_tokens` 乘以**新 token 比率（new token ratio）**。

**新 token 比率（New token ratio）：** 调度器预期每条运行中请求实际还会用到的剩余输出额度比例。它的初始值为 0.7 乘以 `--schedule-conservativeness`（默认 1.0），并在 600 个 decode 步内线性衰减到初始值的 0.14 倍——即默认配置下的 0.098 {{code}}。

比率之所以不断下降，是因为多数请求会提前结束；运行得越顺利，调度器的准入就越激进。而如果请求设置了 `ignore_eos`，它不可能提前停下来，因此其比率始终固定为 1.0。

```figure
id: fig-2-3
kind: comparison
title: 为什么 4,096 token 的池子能装下五条请求却装不下六条
claim: 启用 ignore_eos 时，每条请求都要预留 256 个 prompt token 和全部 512 个输出 token，因此五条占用 3,840 token，第六条则需要 4,608 token。
caption: 每个柱条代表 --max-total-tokens 4096 的 KV 池。绿色为已预留的 prompt KV，琥珀色为预留的未来输出，灰色为空闲容量。数据取自 capture/out/server-small-pool.log 与 small-pool-bench-long-output-c16.txt。
```

## 我们在小 KV 池下的实测 {#s-admission-and-retraction-what-we-measured-with-a-small-pool}

我们用 `--max-total-tokens 4096` 启动了一台服务器，这个池容量远小于我们那台 Mac 的实际可用内存。随后我们以 16 并发运行了 256-token prompt、512-token 输出的基准测试。

基准测试客户端默认将 `ignore_eos` 设为真，因此每条请求都会稳稳生成满 512 个 token {{code}}。每条请求也因此需要预留 256 加 512 共 768 个 token。五条请求合占 3,840 个 token，而第六条就需要 4,608 个，超过了总容量。调度器果然精准地只准入了五条。

```listing
title: 五条运行中，十一条在排队
source: capture/out/server-small-pool.log
lang: text
note: 节选自运行第一分钟的日志，第一行是命中预热缓存的请求。
---
[2026-10-16 14:08:02] Prefill batch, #new-seq: 1, #new-token: 1, #cached-token: 255, token usage: 0.06, #running-req: 0, #queue-req: 15, #pending-token: 0, cuda graph: False, input throughput (token/s): 0.80
[2026-10-16 14:08:02] Prefill batch, #new-seq: 4, #new-token: 896, #cached-token: 0, token usage: 0.28, #running-req: 1, #queue-req: 11, #pending-token: 2808, cuda graph: False, input throughput (token/s): 3889.60
…
[2026-10-16 14:08:14] Decode batch, #running-req: 5, #token: 1517, token usage: 0.37, cuda graph: False, gen throughput (token/s): 170.33, #queue-req: 11
[2026-10-16 14:08:17] Decode batch, #running-req: 5, #token: 2117, token usage: 0.52, cuda graph: False, gen throughput (token/s): 205.04, #queue-req: 11
…
[2026-10-16 14:08:26] Decode batch, #running-req: 5, #token: 3717, token usage: 0.91, cuda graph: False, gen throughput (token/s): 139.02, #queue-req: 11
```

留意 `token usage` 的变化：随着这五条请求逐步把预测预留出来的空间填满，占用率从 0.28 一路爬升到 0.91，而另外十一条请求全程在队列中等待。当这五条结束，下一批五条立刻接上，日志就以五条为一波循环往复。

客户端感知到的排队代价如下：

```listing
title: 用户侧感知到的延迟表现
source: capture/out/small-pool-bench-long-output-c16.txt
lang: text
note: 节选自基准测试摘要块。
---
Successful requests:                     32        
…
Concurrency:                             13.06     
…
Median TTFT (ms):                        27943.11  
…
Mean TPOT (ms):                          24.26     
```

每一条请求都成功完成了；一旦开始执行，每个输出 token 只需要 24 ms。然而中位用户仍然等了 27.9 秒才看到第一个字。这里的 `Concurrency` 为 13.06，指的是客户端视角下同时打开的平均请求数——而实际上任何时刻 GPU 上都只有 5 条在跑。

## 回退：当预测失算时 {#s-admission-and-retraction-retraction-when-the-forecast-is-wrong}

由于新 token 比率会衰减到 0.098，预测有时会过于乐观。那些实际输出很长的请求，在运行途中可能会需要比剩余池容量更多的 KV 槽位。在每次 decode 步之前，调度器都会检查运行中的每条请求是否还能至少再分到一个槽位 {{code}}。

**回退（Retraction）：** 将正在运行的请求从 decode 批次中移出、释放它们占用的 KV 槽位并放回等待队列，稍后再重新执行 prefill。

当显存槽位检查失败时，SGLang 会打印 `KV cache pool is full. Retract requests.`。它会优先回退已生成输出 token 最少的请求；在输出 token 数相同的情况下，优先回退 prompt 最长的请求，因为这类请求损失掉的计算量最少 {{code}}。同时它会将比率重置为新的估算值：所有运行请求已解码 token 数加上每条请求 20 个 token，再除以总 `max_new_tokens`。在 v0.5.22 中，如果连最后一条请求都装不下，调度器会直接中止该请求并报错“Out of memory even after retracting all other requests”，而不会陷入死循环。

我们的小 KV 池实测完全没有发生回退，服务器日志里找不到任何 `Retract requests` 字样。监控指标也印证了这一点——但要注意一个细节：`num_retracted_reqs` 是一个在每次日志间隔后清零的瞬时值（gauge），因此读数为 0 只覆盖最近一个间隔；而计数器 `num_retracted_requests_total` 才累计了整个运行期间的总数。

```listing
title: 小 KV 池运行中的零回退记录
source: capture/out/small-pool-metrics.txt
lang: text
---
sglang:num_retracted_reqs{engine_type="unified",model_name="mlx-community/Qwen3-0.6B-4bit",moe_ep_rank="0",pid="38678",pp_rank="0",tp_rank="0"} 0.0
```

在我们的测试里预测不需要修正，因为开启 `ignore_eos` 后预留量是精确的。而真实生产流量经常提前结束，导致比率不断衰减、准入越来越大胆，最终就可能触发回退。

```figure
id: fig-2-3b
kind: timeline
title: 600 个 decode 步期间新 token 比率的变化曲线
claim: 该比率从 0.7 起步，经过 600 个 decode 步衰减至 0.098，并在发生回退后猛然拉高——因此准入会越来越大胆，直到失算为止。
caption: 沿 decode 步数从左向右阅读。琥珀色线为未设 ignore_eos 请求的默认比率，玫红色标记为一次回退事件。常量取自 v0.5.22 的 new_token_ratio_tracker.py。
```

## 真实事故：当回退本身变成故障 {#s-admission-and-retraction-incidents-when-retraction-is-the-problem}

一台在八张 H20 GPU 上运行 DeepSeek-R1 的服务器在每个 rank 上反复打印 `KV cache pool is full. Retract requests.`，随后彻底停止响应健康检查 {{issue #8463}}。评论者追踪发现原因在于回退释放不出足够显存，导致回退无限循环；该 issue 最终未修复即关闭。到了 v0.5.22，调度器在回退掉其他所有请求后若仍显存不足，会主动中止最后一条请求，以此打破死循环。我们未复现该 issue。

另一位用户在发生一次回退后，观察到 decode 吞吐从约 429 tok/s 暴跌到 20 至 38 tok/s 之间并一直卡在那里 {{issue #26248}}。该 issue 因长期无活动而关闭，未记录根因。教训很明确：日志里一旦出现回退，就是性能告警信号。

## 我们的建议 {#s-admission-and-retraction-our-position}

排队是诚实的过载体现。排队能保证每条运行中请求依然高速流畅，并把过载清清楚楚地反映在 `#queue-req` 和首 token 延迟上；而回退则把过载伪装成了被白白丢弃的 prefill 算力。

SGLang 调优文档指出，偶尔出现回退（大约每分钟一次）尚可接受，但一旦超过这个频率就应视为配置缺陷。此时请调高 `--schedule-conservativeness`（例如设为 1.3）来抬高预测起点，或者调低 `--max-running-requests`。不要只靠调大 `--mem-fraction-static` 来硬顶，[第 3.2 节](#s-mem-fraction-static-and-startup-sizing)会告诉你那样做的代价。

同时务必在客户端设置切合实际的 `max_new_tokens`。如果客户端申请了 4,096 个 token 的上限却只用到 200 个，就会让每条新请求的输出预留量膨胀约 20 倍。

```takeaways
- 按“未缓存 prompt + max_new_tokens”对照空闲 KV 池来核算准入容量。
- 把“队列长但单 token 速度快”理解为准入控制正在起效，而非故障。
- 当 num_retracted_requests_total 的增长速率超过约每分钟一次时触发告警。
- 解决频繁回退时，优先调高 schedule-conservativeness，再考虑增加显存。
- 从客户端传入真实的 max_new_tokens，让准入控制准确估算请求开销。
```

Sources: python/sglang/srt/managers/schedule_policy.py (PrefillAdder.add_one_req, _get_running_request_total_token_offset, CLIP_MAX_NEW_TOKENS), python/sglang/srt/managers/scheduler_components/new_token_ratio_tracker.py, python/sglang/srt/managers/schedule_batch.py (check_decode_mem, retract_decode, _get_decode_retraction_order), python/sglang/srt/managers/scheduler.py (update_running_batch), python/sglang/srt/environ.py, python/sglang/benchmark/serving.py (ignore_eos 默认值)（v0.5.22）; docs/docs/advanced_features/hyperparameter_tuning.mdx（v0.5.22）; capture/out/server-small-pool.command.txt, server-small-pool.log, small-pool-bench-long-output-c16.txt, small-pool-metrics.txt; issues https://github.com/sgl-project/sglang/issues/8463 与 https://github.com/sgl-project/sglang/issues/26248。
