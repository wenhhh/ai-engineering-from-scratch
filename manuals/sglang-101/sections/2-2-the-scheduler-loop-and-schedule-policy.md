# 调度循环与 --schedule-policy

> 调度器每隔几毫秒就回答同一个问题：接下来让哪些 token 上 GPU 计算；而在 v0.5.22 中，它的默认答案是先来先服务。

八位用户在同一秒发来 prompt，其中一位粘贴了 4,000 个 token 的长文档，其余七位各只输入了一句话。应该让长 prompt 先跑，还是短的先跑？那条与昨天流量共享系统提示词的请求，该不该插队？每一步都必须有人拍板，在 SGLang 里这个角色就是调度循环。

学完本节后，你能读懂调度器的 `Prefill batch` 和 `Decode batch` 日志行，叫出等待队列排序策略的名称，并判断何时值得调整它。

## 排错顺序的代价 {#s-the-scheduler-loop-and-schedule-policy-the-cost-of-a-bad-order}

对于受限于显存带宽的 GPU 上的稠密模型，跑一步 decode 的耗时几乎与批大小关系不大——无论是 1 条请求还是 8 条。在我们的 L4 上跑 Qwen3-8B，1 个用户时单步耗时 60 ms，8 个用户时也只有 66 ms。混合专家（MoE）模型则不同：在我们的 GB10 上，单步耗时从 33 ms 涨到了 102 ms，因为更大的批次可能会读取更多专家权重。

因此调度器总是希望凑出更大的批次；但另一方面，在队列里干等的用户什么输出都看不到，所以调度器又希望队列尽量短。每一种调度策略，本质上都是在这两项代价之间做权衡。

最直观的优化是采用“聪明”的排序，比如让命中前缀缓存最多的请求排最前。SGLang 原论文确实提出了这一策略——最长前缀匹配（LPM），并证明了它在离线批处理下的最优性 {{paper}}。但线上实时流量不是离线批处理，而且每次调度执行聪明排序都要消耗 CPU 时间。

## 调度循环的一轮执行 {#s-the-scheduler-loop-and-schedule-policy-one-turn-of-the-loop}

**调度循环（Scheduler loop）：** 在调度器进程中永不停止运行的主函数。每一轮接收新请求、选出下一个批次、在 GPU 上运行它并处理结果。

每一轮按顺序做四件事 {{code}}：

1. **接收（Ingest）。** 从 ZMQ 套接字排空所有新到达的请求，加入等待队列。
2. **选批（Pick）。** 如果上一批是 prefill，则将其合并进正在运行的 decode 批次。接着尝试从等待队列构建一个新的 prefill 批次；如果能凑出就运行 prefill，否则为所有运行中请求执行一步 decode。
3. **执行（Run）。** 根据 `ScheduleBatch` 构建 `ForwardBatch` 并运行模型前向传播。
4. **处理（Process）。** 追加采样出的 token、检查停止条件、释放或缓存已完成请求的 KV，并将结果发往反分词器。

一条请求通常只经历一次 prefill 批次（可能会被拆成多个分块），随后便加入长期存在的 decode 批次直至结束。只要调度器还能准入新请求，prefill 总是优先执行。这一规则压低了首 token 延迟，而[第 2.3 节](#s-admission-and-retraction)会介绍决定“能否准入”的预算检查。

```figure
id: fig-2-2
kind: flow
title: 调度循环的一轮执行流程
claim: 每一轮先接收请求、按策略排序队列、准入符合预算的请求，然后执行一个 prefill 批次或一步 decode。
caption: 从上到下阅读。琥珀色框为调度器阶段，绿色框为 KV 预算检查，梅红色框为 GPU 计算。函数名均取自 v0.5.22 调度器源码。
```

## 两条核心调度日志 {#s-the-scheduler-loop-and-schedule-policy-the-two-log-lines}

调度器会为每个 prefill 批次打印一行日志，并默认每 40 个 decode 步（`--decode-log-interval` 的默认值）打印一行 decode 日志 {{code}}。这两类日志是服务器输出中最有价值的文本信息。下面是我们 8 并发基准测试中的三行连续日志：

```listing
title: 八条请求、两个 prefill 批次与一个 decode 批次
source: capture/out/server-default.log
lang: text
note: 节选自 8 并发基准测试的三行连续日志。
---
[2026-10-16 13:59:07] Prefill batch, #new-seq: 1, #new-token: 511, #cached-token: 1, token usage: 0.00, #running-req: 0, #queue-req: 7, #pending-token: 0, cuda graph: False, input throughput (token/s): 155.03
[2026-10-16 13:59:09] Prefill batch, #new-seq: 7, #new-token: 3553, #cached-token: 2, token usage: 0.02, #running-req: 1, #queue-req: 0, #pending-token: 0, cuda graph: False, input throughput (token/s): 1914.13
[2026-10-16 13:59:09] Decode batch, #running-req: 8, #token: 4075, token usage: 0.02, cuda graph: False, gen throughput (token/s): 98.37, #queue-req: 0
```

逐个读懂这些字段：

- `#new-seq` 表示本次 prefill 准入的请求数；`#new-token` 表示实际需要计算的 prompt token 数；`#cached-token` 表示从基数树缓存中复用的 token 数。
- `token usage` 表示 KV 池当前被占用的比例。这里的池子很大，所以占比接近零。
- `#running-req` 统计正在 decode 的请求数；`#queue-req` 统计仍在排队的请求数。
- `cuda graph: False` 在 Mac 上符合预期。在 CUDA 上，若显示 `True` 则表示 decode 步复用了已捕获的图，原因见[第 4.1 节](#s-forwardmode-and-cuda-graphs)。

第一行先准入了 1 条请求，其余 7 条排队；紧接着下一批 prefill 将剩下的 7 条一起准入，单步以每秒 1,914 个 token 的速度算完了 3,553 个新 token；随后 8 条请求合并为一个批次共同 decode。Prefill 的批处理正是高吞吐的来源，而日志把这一过程清晰地展现出来。

## 调度策略一览 {#s-the-scheduler-loop-and-schedule-policy-the-policies}

**调度策略（Schedule policy）：** 在准入前对等待队列进行排序的规则，通过 `--schedule-policy` 设置。

在 v0.5.22 中，默认值为 `fcfs` {{code}}。所有选项分为两大类：

| 类别 | 策略名称 | 排序依据 |
|---|---|---|
| 缓存感知 | `lpm`, `dfs-weight`, `hrrn`, `shortest-prefill-first` | 基数树状态：每条 prompt 已有多少前缀在缓存中 |
| 缓存无关 | `fcfs`, `lof`, `random`, `routing-key` | 到达顺序、输出长度或路由键 |

参数解析器也接受 `--schedule-policy priority`，但调度器里其实没有这个排序器，服务器启动时会直接报错“Unknown schedule_policy”并退出。如果要按优先级调度，应配合 `fcfs` 使用 `--enable-priority-scheduling`。

很多读者会以为默认是 `lpm`，因为论文重点描述了它。其实它在 v0.4.3 时还是默认策略，到 v0.4.6 就改成了 `fcfs`。本手册的调研未定位到当年修改默认值的那次 PR。

代码中另有两条规则限制了缓存感知策略的生效范围 {{code}}：

- 当等待队列中的请求超过 128 条时，`lpm` 和 `hrrn` 会在该轮退化为 FCFS。代码注释解释了原因：队列太长时，做前缀匹配和排序的 CPU 开销过高。
- 当基数树缓存关闭时，`lpm`、`dfs-weight` 和 `hrrn` 会退化为 FCFS，而 `shortest-prefill-first` 则直接拒绝启动。

因此 `lpm` 只能在一个很窄的区间里发挥作用：队列要长到足以体现重排差异、短到不超过 128 条，并且请求间确实存在大量共享前缀。

## 长 prompt 下的分块大小 {#s-the-scheduler-loop-and-schedule-policy-chunk-size-under-long-prompts}

**分块预填充（Chunked prefill）：** 把一条长 prompt 拆分成不超过 `--chunked-prefill-size` 个 token 的分块，每次 prefill 批次只执行一块。默认值取决于 GPU 显存，详见[第 4.1 节](#s-forwardmode-and-cuda-graphs)的对照表：22 GB 的 L4 上默认是 4,096，GB10 上默认是 8,192。

业界常见建议是把分块调小，好让 decode 步能更频繁地穿插在长 prompt 的各个分块之间执行。我们实测验证了这条建议：每次测试发送 48 条 1,024 至 4,096 token 的 prompt、输出 256 token，请求按每秒 0.5、1 或 2 条的泊松速率到达，共跑三个随机种子。

| GPU 与模型 | 分块大小 | 到达速率（次/秒） | 输出吞吐（tok/s） | 中位 TTFT | P99 ITL | 中位 SM 频率 |
|---|---|---|---|---|---|---|
| GB10, Qwen3-30B-A3B | 8,192（默认） | 0.5 | 70.1 | 892 ms | 929 ms | 2,411 MHz |
| GB10, Qwen3-30B-A3B | 1,024 | 0.5 | 68.1 | 1,253 ms | 1,977 ms | 2,398 MHz |
| GB10, Qwen3-30B-A3B | 8,192（默认） | 2 | 129.3 | 269 ms | 312 ms | 2,411 MHz |
| GB10, Qwen3-30B-A3B | 1,024 | 2 | 130.1 | 256 ms | 260 ms | 2,411 MHz |
| L4, Qwen3-8B | 4,096（默认） | 0.5 | 44.1 | 36.0 s | 2,579 ms | 773 MHz |
| L4, Qwen3-8B | 1,024 | 0.5 | 43.3 | 37.4 s | 2,922 ms | 690 MHz |
| L4, Qwen3-8B | 4,096（默认） | 2 | 46.2 | 59.8 s | 2,512 ms | 915 MHz |
| L4, Qwen3-8B | 1,024 | 2 | 44.0 | 62.5 s | 2,930 ms | 825 MHz |

**我们实测**在两台机器上缩小分块都没有带来任何收益。在 GB10 上，我们跑了默认、显式 8,192 以及 1,024 三组。在每秒 1 和 2 条请求时，三者结果全部落在彼此的随机种子波动范围内；而在每秒 0.5 条时，1,024 分块反而更差，P99 ITL 从 929 ms 恶化到了 1,977 ms，且三个种子的区间完全不重叠。

2025 年一篇针对 MoE 模型分块预填充的研究给出了导致这一倒退的可能原因：prompt 的每一个分块都会重新加载一遍专家权重，在该研究中额外的权重读取使显存访存流量最多增加了 39%。Qwen3-30B-A3B 正是 MoE 模型。使用 1,024 分块时，一条最长 4,096 token 的 prompt 会被拆成最多四个分块，每个分块都要重读一遍专家权重。我们没有直接测量专家访存流量，因此这属于文献推论而非实测结果。

对于每秒 1 和 2 条请求的数据还需要补充一个注意事项：在每个随机种子中，扫描测试向同一台服务器依次发送了完全相同的 48 条 prompt，且中途没有清空缓存。每秒 0.5 条的测试最先运行，GB10 的 KV 池装得下这些 prompt，因此后续速率可能直接命中缓存，这也解释了为什么每秒 1 和 2 条的首 token 反而比 0.5 条更快。[第 5.1 节](#s-sglang-benchmark-serving)给出了防止这一干扰的测试规程。

在 L4 上，这一负载已经超出了单卡在任何速率下能承受的极限。输出稳定在约 44 tok/s，而中位 TTFT 高达 36 到 62 秒。L4 发生了降频（中位核心频率仅 690 至 915 MHz），且本轮扫描未重跑降频组。无论采用哪种分块大小，最坏 token 间隔都停留在 2.5 至 2.9 s 之间；在每秒 0.5 和 2 条时，1,024 组的核心频率也比默认组低了 80 到 90 MHz，因此两种分块间的微弱差异并非分块本身的效果。

本节开头提到的调度规则正好解释了 L4 的结果：只要调度器还能准入，prefill 就占先。在队列始终排满的情况下，更小的分块只会在 decode 步之前塞进更多轮 prefill，流式输出依然要等。

`--enable-mixed-chunk` 允许把 decode token 塞进同一个 prefill 批次，让 decode 步不必干等 prefill 轮次结束。我们在 L4 的同一次会话中将其与默认配置做了对比测试（中位核心频率为 953 至 1,095 MHz）：

| 到达速率（次/秒） | 输出吞吐（默认 / 混合分块） | P99 ITL（默认 / 混合分块） |
|---|---|---|
| 0.5 | 46.5 / 46.5 | 2,521 / 2,406 ms |
| 1 | 46.6 / 47.5 | 2,491 / 2,289 ms |
| 2 | 47.3 / 47.6 | 2,572 / 2,418 ms |

混合分块将中位 P99 ITL 降低了 5% 到 8%，但在每个速率下随机种子区间都有重叠，且最坏 token 间隔仍超过 2.2 s。在 L4 跑 Qwen3-8B 这种算力本就跟不上输入负载的场景下，两个参数都无法让输出流真正平滑。我们预期真正的解决办法是增加 prefill 算力或降低长 prompt 的到达速率，不过尚未做实测验证。

GB10 能够跟得上这组负载，因此混合分块在 GB10 上确实起到了作用。我们在 2026-10-21 用相同的扫描方案与当日重跑的默认配置做了对比：默认服务器拥有 251,910 token 的池容量，混合分块服务器为 236,751 token，每次运行的中位核心频率都在 2,405 MHz 以上。

```listing
title: 启用混合分块时 GB10 的 KV 池容量
source: capture/gpu/out-gb10/server-mixed-chunk.log
lang: text
note: 使用 --enable-mixed-chunk 启动服务器时的 KV 池日志。
---
[2026-10-21 06:26:47] KV Cache is allocated. dtype: torch.bfloat16, #tokens: 236751, K size: 10.84 GB, V size: 10.84 GB
```

| 到达速率（次/秒） | P99 ITL（默认 / 混合分块） | 中位 TTFT（默认 / 混合分块） | 输出吞吐（默认 / 混合分块） |
|---|---|---|---|
| 0.5 | 922 / 781 ms | 841 / 910 ms | 70.9 / 72.1 |
| 1 | 219 / 177 ms | 244 / 362 ms | 108.8 / 112.6 |
| 2 | 261 / 221 ms | 238 / 416 ms | 133.2 / 138.1 |

**我们实测**得到了更平滑的流式输出与更慢的首 token。P99 ITL 下降了 15% 到 19%，在每秒 0.5 和 2 条时均超出种子波动范围；中位 TTFT 在每秒 1 和 2 条时上升了 49% 到 74%，同样超出种子波动范围；吞吐量提升了 2% 到 4%，但仍在波动范围内。

与 2026-10-17 的默认运行对比结果方向一致：P99 ITL 下降 16% 至 29%，而中位 TTFT 在每秒 1 和 2 条时上升 35% 和 54%。前文提到的缓存复用注意事项同样适用于每秒 1 和 2 条的两组服务器。

在我们测试的两张卡和这组负载上，这个标志是一场明确的权衡，而卡的算力余量决定了你能否换到这份收益。当 prefill 算力充足时，搭在 prefill 批次上的 decode token 不用再等，而新到的 prompt 会稍多等一会儿；当 prefill 本身就跟不上时（如 L4），队列决定了节奏，这个标志几乎改变不了什么。

```listing
title: 过大的分块导致启动失败
source: capture/gpu/incidents/l4-chunk-8192-prefill-graph-oom.txt
lang: text
note: SGLang 0.5.22 在 L4 上使用 --chunked-prefill-size 8192。最后一行报错指向 PyTorch，但真正原因在上方两行。
---
[2026-10-18 07:27:15] Memory pool end. avail mem=2.90 GB
Capturing prefill shape (num_tokens=8192 avail_mem=2.33 GB)
torch.AcceleratorError: CUDA error: out of memory
[2026-10-18 07:28:44] RuntimeError: num_active_captures_ > 0 INTERNAL ASSERT FAILED at "/__w/pytorch/pytorch/c10/cuda/CUDACachingAllocator.cpp":3209, please report a bug to PyTorch. markCaptureEnd called with no captures in progress
```

往另一个方向调大在 L4 上直接启动失败了。当分块设为 8,192 时，KV 池依然划走了和之前一样的 24,094 个 token，随后为 8,192 token 捕获 prefill 计算图时所需的显存超出了剩余的 2.33 GB。日志最后一行是 PyTorch 内部断言失败并提示提交 bug，但真正的元凶是它上面的显存不足（out of memory）报错。

## 我们的建议 {#s-the-scheduler-loop-and-schedule-policy-our-position}

保留 `fcfs`。它足够公平，不需要按前缀反复排序队列，同时基数树缓存依然正常为你提供命中收益——先到的共享前缀已经留在树里，无论队列怎么排序，后续匹配到它的请求都能直接复用。

仅当同时满足三个条件时再切换到 `lpm`：你的流量存在大量长共享前缀；等待队列深度经常处于几条到 128 条之间；并且你在切换前后通过 `/metrics` 实测对比过缓存命中率。[第 5.2 节](#s-the-metrics-endpoint)列出了需要对比的 `cache_hit_rate` 指标序列。

如果你需要区分用户优先级，请使用 `--enable-priority-scheduling` 而不是换用缓存策略。开启后，当新请求的优先级比运行中请求高出至少 `--priority-scheduling-preemption-threshold`（默认为 10）时，新请求就可以抢占它们 {{code}}。

## 真实事故：你设定的上限并非实际生效的上限 {#s-the-scheduler-loop-and-schedule-policy-an-incident-the-limit-you-set-is-not-the-limit-you-get}

一位用户在部署混合 Mamba 模型时显式设置了 `--max-running-requests 8` {{issue #36889}}，服务器接受了该参数并在配置中报告为 8，但实测并发流数在 2 路时吞吐就彻底跑平了。只有日志里的一条 info 级别提示悄悄写着：Mamba 状态缓存把 `max_running_requests` 限制到了 2。

调度循环在准入时会同时校验每一项资源上限，其中最小的那一个胜出。报告者最终的解决办法是增大 Mamba 缓存——将 bf16 状态的 `--max-mamba-cache-size 40` 配合 `--mem-fraction-static 0.90`，在 12 并发下换来了 75% 的吞吐提升。在 v0.5.22 中，这种收紧只是一条普通日志提示。请以启动日志中调度循环实际采纳的上限为准，而不要迷信你在命令行里敲下的数字。

```takeaways
- 查看 Prefill batch 和 Decode batch 日志行，掌握准入、缓存命中和排队状态。
- 保持 fcfs 默认值，除非你实测证明 lpm 确实提升了缓存命中率。
- 记住等待队列超过 128 条时 lpm 会退化为 FCFS。
- 手动设定任何上限后，务必去启动日志里确认实际生效的上限。
- 缩小 prefill 分块前先实测 P99 ITL，因为在我们的测试中它没有任何帮助。
- 在 MoE 模型上使用小分块会额外增加 prefill 耗时，因为每个分块都要重读专家权重。
- 当 prefill 算力充足时可尝试 --enable-mixed-chunk 换取更平滑的流式输出，代价是首 token 变慢。
- 调高默认分块大小时，需要为启动阶段预留更多空闲显存。
```

Sources: python/sglang/srt/managers/scheduler.py (run_event_loop, event_loop_normal, get_next_batch_to_run, run_batch, process_batch_result), python/sglang/srt/managers/schedule_policy.py (CacheAwarePolicy, CacheAgnosticPolicy, WAITING_QUEUE_PREFIX_MATCH_MAX, _determine_active_policy, _validate_and_adjust_policy), python/sglang/srt/arg_groups/fields/schedule.py（v0.5.22）; SGLang 论文, arXiv 2312.07104; capture/out/server-default.log; issue https://github.com/sgl-project/sglang/issues/36889; capture/gpu/summary/gb10.json 与 capture/gpu/summary/l4.json (mixed); capture/gpu/sweep.py (mixed sweep); capture/gpu/incidents/l4-chunk-8192-prefill-graph-oom.txt; capture/gpu/out-gb10/server-mixed-chunk.log, capture/gpu/summary/gb10.json (mixed.mixed-chunk, mixed.graphs-on-b), capture/gpu/out-gb10/server-pools.log, Lee et al., From Tokens to Layers: Redefining Stall-Free Scheduling for MoE Serving with Layered Prefill, arXiv 2510.08055 (2025-10); capture/gpu/sweep.py (mixed 扫描方案)。
