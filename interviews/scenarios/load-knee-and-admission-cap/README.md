---
id: load-knee-and-admission-cap
title: 负载拐点与雪上加霜的准入上限
card: scenarios
kind: incident
level: 3
roles: [inference-engineer, applied-ai-engineer]
rounds: [debugging, system-design]
tags: [p99-itl, admission, max-num-seqs, knee, chat, goodput]
minutes: 25
lessons: [phases/17-infrastructure-and-production/08-inference-metrics-goodput]
manuals: [vllm-101#s-tune-chat-for-many-users, vllm-101#s-why-one-token-budget-replaces-a-prefill-phase, sglang-101#s-admission-and-retraction, sglang-101#s-reading-other-peoples-benchmarks]
practice: []
cheatsheet: [inference-load-testing, serving-engines-compared]
related: [scenarios/prefix-cache-inflated-benchmark, inference-serving/goodput-sets-the-cap]
updated: 2026-11-03
system:
  version: vLLM 0.31.0 against SGLang 0.5.22
  model: Qwen/Qwen3-8B
  hardware: one L4 with 24 GB of memory; the first sweep ran at the full clock, and the reruns locked the SM clock at 900 MHz
source:
  - manuals/vllm-101/sections/3-1-tune-chat-for-many-users.md
  - manuals/sglang-101/sections/5-3-reading-other-peoples-benchmarks.md
  - manuals/sglang-101/capture/gpu/out-l4/server-h2h-sglang.log
  - manuals/sglang-101/capture/gpu/out-l4/server-h2h-vllm.log
  - manuals/vllm-101/capture/gpu/out-l4/admission-cap-64-users.txt
  - manuals/vllm-101/capture/gpu/out-l4/load-flushed-vs-unflushed.txt
---

## Situation

某对话服务使用 vLLM 在单张 L4 上流式输出 `Qwen/Qwen3-8B` 的回答。其服务目标是在一秒内返回首词元，且词元之间的间隔不超过 100 ms。在高峰时段，服务会同时承载 64 名并发用户，此时流式输出发生卡顿：用户先看到一个词元，接着停顿超过一秒，然后突然吐出一连串词元。监控面板上的吞吐量看起来依然不错，达到每秒 241.39 个词元。

一名工程师查阅文档后得知 `--max-num-seqs` 用于限制并发运行的请求数，于是将其从默认的 256 调低到 16，希望让每条输出流更顺滑。次日清晨，卡顿依然存在，而等待首词元的中位数时间却飙升到了大约一分钟。第二名工程师提议干脆更换推理引擎，因为在某份公开对比表中，另一款引擎在同款显卡上把词元间隔维持在了 150 ms 附近。

## Evidence

- [不同并发用户数下的对话压测及达标请求占比](evidence/chat-target-by-users.txt)
- [每次运行前重置缓存与不重置缓存时的达标占比与 P99 ITL](evidence/flushed-against-unflushed.txt)
- [32 用户下 16 序列上限与默认配置的对比](evidence/cap-of-16-at-32-users.txt)
- [相同缓冲池下两款引擎从 1 到 64 用户的对比](evidence/two-engines-at-a-full-pool.txt)
- [上限设为 64 时 SGLang 的缓冲池与一行解码日志](evidence/sglang-stats-at-64.txt)
- [上限设为 64 时 vLLM 的缓冲池与一行状态日志](evidence/vllm-stats-at-64.txt)
- [64 用户下尝试过的每一种准入上限](evidence/caps-at-64-users.txt)

## Questions

1. 对话用户能直接感受到哪两个指标，为什么在这里紧盯吞吐量是看错了指标？
2. 阅读第一份证据。服务在哪个用户数下开始不再达标，最先恶化的是首词元耗时还是词元间隔？
3. 限制运行中序列的上限在单步调度内部改变了什么，又有哪些东西是它改变不了的？
4. 在 64 用户下两款引擎每秒产出的词元数相当。请结合两份日志行解释为什么一款更早给出首词元，而另一款能保持流式输出顺滑。
5. 最后一份证据尝试了六组上限。用一句话总结结果，然后说明在这个显卡上究竟什么才能解决卡顿。
6. 假设你必须继续使用 vLLM。你会设置哪个标志、多少副本数以及哪项指标，又该如何证明修复有效？

## Walkthrough

1. **分清用户体验与账单指标。** 对话用户直接感受到的是首词元时间（TTFT）以及词元之间的间隔，即词元间延迟（ITL）。吞吐量代表的是成本账单，而不是用户体验。流式输出中出现一次长时间卡顿，给用户的体感比整体略慢的稳定流更糟糕，因此必须紧盯的是 P99 ITL，即一百次间隔中最差的那一次。
2. **定位负载拐点。** 第一份证据是全速时钟会话下的扫描结果。在 8 用户时，75% 的请求达到目标，P99 ITL 为 67 ms。在 16 用户时达标占比为 64%、P99 ITL 为 85 ms。到了 32 用户，输出吞吐仍在上升（达到每秒 275.1 个词元），但 P99 ITL 暴涨到 613 ms，没有任何请求达标。到 64 用户时，首词元耗时 11.18 s，P99 ITL 达到 1,233 ms。可见词元间隔早在输出吞吐停止增长之前就已经崩溃。此外，这次扫描在各并发梯度之间没有重置前缀缓存，导致低并发行的首词元读数偏快。第二份证据保存了将时钟锁在 900 MHz 且每次运行前清空缓存的重测结果：8 用户时达标率为 50%（未清空时为 75% 到 81%）；16 用户时降至 25%（未清空时为 64% 到 66%），P99 ITL 从未清空时的 82 到 84 ms 恶化为清空后的 522 到 523 ms。因此，在这张卡上输出流在 8 到 16 用户之间就已经出现拐点并发生卡顿。
3. **看清准入上限的作用。** 第三份证据展示了上限的效果。在 32 用户下设置 `--max-num-seqs 16`，ITL 中位数从 80.5 降到了 69.8 ms，P99 ITL 从 613 降到了 595 ms。但首词元耗时从 1.8 s 猛增到 12.3 s，输出吞吐从每秒 275.1 个词元跌至 171.8 个，损失了 38%。加了上限的那次运行其实时钟频率还更高，因此频率不能解释吞吐下跌。准入上限并不能为更多用户腾出空间，它只是决定了由谁去等，并把等待从流式输出过程转移到了准入队列里。
4. **对照两款引擎在满池时的取舍。** 第四份证据在相同的 24,096 词元缓冲池上对比了两款引擎。直到 32 用户为止两者的输出吞吐打成平手。在 64 用户下，SGLang 输出每秒 256.62 个词元，vLLM 为 241.39。首词元时间中位数分别为 18,356 ms 对比 10,953 ms，而 P99 ITL 则为 114 ms 对比 1,363 ms。两份日志行解释了原因：SGLang 在缓冲池 92% 满时同时运行 37 个请求并把 27 个留在队列中；vLLM 则运行 40 个请求、让 11 个等待，将缓冲池填满到 99.5%，并在其他请求解码的同时以每秒 460.3 个词元的速率为新提示词执行预填充。每一个新加入的预填充都要与正在流式输出的解码共享同一步，从而造成流式卡顿。vLLM 保了首词元，SGLang 保了输出流。
5. **审查 64 用户下的各组上限实验。** 最后一份证据试图用各种上限买回顺滑的输出流。并非每次运行都稳住了 900 MHz，因此阅读上限之前必须先看时钟频率列。有三组运行在 900 MHz：SGLang 默认配置给出 143 到 153 ms 的 P99 ITL，首词元为 19.4 s；vLLM 默认配置给出 1,359 ms 对应 11.8 s；`--max-num-active-seqs 48` 给出 1,329 到 1,373 ms 对应同样的 11.8 s，说明这一上限毫无作用。`--max-num-seqs 32` 运行在 900 和 795 MHz，给出 1,163 到 1,399 ms，同时把首词元推高到 17.2 到 20.6 s。`--max-num-active-seqs 16` 运行在 795 和 683 MHz，因此不算匹配对比，但它给出 1,133 到 1,139 ms，而首词元高达 44.8 到 48.8 s，输出吞吐跌至 129 到 136。没有任何一个上限能把 P99 ITL 压到 1.1 s 以下，而且凡是产生了一点影响的上限，全都在把延迟转移给首词元。

## Resolution

问题出在两个地方：服务在远超其拐点的负载下运行，而准入上限把一个容量问题当成了调度问题来治。在这张卡上，经缓存重置实测的拐点位于 8 到 16 用户之间。在 64 用户时，缓冲池只能容纳大约 37 到 40 个 640 词元的请求，其余必须等待，且每次新进入这一步的预填充都会暂停正在解码的输出流。

真正的修复是减少单个副本承载的用户数。在这张卡上，每副本 8 个用户能使一半请求达标，16 个用户能使四分之一达标，因此副本数量应当根据达标目标来核定，而不是按吞吐量峰值来算。移除 `--max-num-seqs 16` 设置，因为它在 32 用户下削减了 38% 的输出吞吐，并将首词元中位数从 1.8 s 推高到 12.3 s，同时 P99 ITL 仍停留在 600 ms 附近。保留默认准入策略并水平扩容副本数，直到在最高峰时段 P99 ITL 和首词元耗时同时达到服务目标。

至于更换引擎，那是一个真实的架构权衡选项，而不是故障修复。在 64 用户相同缓冲池下，SGLang 将 P99 ITL 维持在 114 ms，代价是让用户等待 18,356 ms 才看到首词元；vLLM 则恰恰相反。根据你的用户更能容忍哪一项延迟来选择引擎，并在自己的显卡上实测对比这两者。

## Wrong turns

- "把批大小调低，每一步就能跑得更快。" 序列数上限不会增加任何容量空间。它只决定谁去排队，于是首词元只能在队列里干等。在 32 用户下这个上限损失了 38% 的输出吞吐。
- "吞吐量还不错，所以服务器没问题。" 在 32 用户时输出吞吐仍在上升，但已经没有任何请求满足体验目标。吞吐量衡量的是成本账单，P99 ITL 衡量的才是用户体感。
- "缩短最大模型长度以塞下更多用户。" 缓冲池的总大小没有变，所以能装下的 640 词元请求数量也不会变。唯有更大的缓冲池或更少的用户数才能改变这一点。
- "另一款引擎速度更快。" 在每个用户数梯度上，两款引擎每秒写出的词元总数几乎相同。它们在满池饱和时选择的延迟牺牲方向不同，而不是绝对速度不同。
- "把上限设为 48，让缓冲池永远装不满。" 将活跃序列上限设为 48 后，P99 ITL 依然在 1,329 到 1,373 ms，和默认配置一模一样。卡顿来自与解码共享同一步的预填充，而不单单来自运行中的序列数量。

## Generalize

当服务运行在拐点之后时，每一个准入旋钮都只是在一种延迟与另一种延迟之间腾挪，没有任何一个能凭空创造容量。将两个面向用户的延迟指标与吞吐量放在一起测量，找出同时满足两项体验目标的最大并发用户数，并以此为基准核定副本规模。当两个系统在吞吐量上打成平手时，它们的区别就在于饱和时做出的取舍，因此在切换之前务必把首词元尾延迟与词元流尾延迟并排放在一起审视。

## Taught in

vLLM 手册在[多用户对话调优页面](../../../manuals/vllm-101/sections/3-1-tune-chat-for-many-users.md)中测量了并发扫描与各种上限并在[词元预算页面](../../../manuals/vllm-101/sections/8-2-why-one-token-budget-replaces-a-prefill-phase.md)中解释了共享调度步，SGLang 手册在[准入控制页面](../../../manuals/sglang-101/sections/2-3-admission-and-retraction.md)中剖析了队列机制并在[基准测试阅读页面](../../../manuals/sglang-101/sections/5-3-reading-other-peoples-benchmarks.md)中将两款引擎并排对比，而[推理指标课程](../../../phases/17-infrastructure-and-production/08-inference-metrics-goodput/docs/en.md)则定义了这些核心指标。
