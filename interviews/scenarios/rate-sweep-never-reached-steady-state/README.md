---
id: rate-sweep-never-reached-steady-state
title: 从未达到稳态的请求速率扫描
card: scenarios
kind: incident
level: 4
roles: [inference-engineer, ai-evaluation-reliability-engineer, applied-ai-engineer]
rounds: [system-design, debugging, ml-depth]
tags: [capacity, request-rate, open-loop, queue, goodput, ttft]
minutes: 30
lessons: [phases/17-infrastructure-and-production/08-inference-metrics-goodput, phases/17-infrastructure-and-production/22-load-testing-llm-apis]
manuals: [vllm-101#s-ref-lab-notes, vllm-101#s-benchmark-your-server-in-15-minutes, sglang-101#s-reading-other-peoples-benchmarks, sglang-101#s-sglang-benchmark-serving]
practice: []
cheatsheet: [inference-load-testing]
related: [scenarios/load-knee-and-admission-cap, inference-serving/goodput-sets-the-cap]
updated: 2026-11-03
system:
  version: vLLM 0.31.0 and SGLang 0.5.22
  model: Qwen/Qwen3-8B
  hardware: one L4 with 24 GB of memory
source:
  - manuals/vllm-101/sections/r-7-lab-notes.md
  - manuals/vllm-101/sections/5-1-benchmark-your-server-in-15-minutes.md
  - manuals/sglang-101/sections/5-3-reading-other-peoples-benchmarks.md
  - manuals/sglang-101/sections/5-1-sglang-benchmark-serving.md
  - manuals/sglang-101/capture/gpu/out-l4/server-h2h-rate-sglang.log
  - manuals/sglang-101/capture/gpu/out-l4/server-h2h-rate-vllm.log
---

## Situation

一个平台团队需要为新的对话 API 规划 L4 显卡集群规模。他们使用 `Qwen/Qwen3-8B` 在单卡上运行了请求速率扫描：请求以每秒 0.5 到 16 次的固定速率到达，每次请求包含 512 词元的提示词和 128 词元的回答。每一轮运行都顺利完成，没有任何请求失败。输出速率在每秒 4 次请求时攀升至 286.6 词元/秒，到每秒 16 次时仍有 205.8。容量报告据此得出结论：单张卡每秒可承接 16 次请求，因此集群规模只需用预期峰值除以 16。

你在采购单发出前的傍晚收到了这份报告。报告列出了不同速率下的吞吐量以及对应的首词元等待时间中位数，并将该列标注为“预期负载延迟”。报告中只字未提每轮运行持续了多久，也没有记录 GPU 时钟频率的变化。

## Evidence

- [L4 上从每秒 0.5 到 16 次请求的速率扫描表](evidence/rate-sweep-table.txt)
- [固定到达速率能测出而闭环压测测不出的问题](evidence/closed-loop-against-fixed-rate.txt)
- [速率扫描每轮运行的持续时间](evidence/how-long-each-run-lasted.txt)
- [存在请求排队时 SGLang 的池状态与一条解码日志](evidence/sglang-under-the-rate.txt)
- [存在请求排队时 vLLM 的池状态与一条统计日志](evidence/vllm-under-the-rate.txt)
- [哪些速率跟上了流量、哪些满足了目标、以及手册拒绝对比哪一行](evidence/goodput-by-rate.txt)
- [当提供速率超过峰值后每秒完成请求数的变化](evidence/overload-cost-throughput.txt)

## Questions

1. 报告中的哪一列能证明显卡跟上了到达速率？这项证明到哪个速率为止？
2. 64 并发用户的闭环测试和每秒 16 次请求的开环测试都能跑完。两种情况下队列有什么本质区别？
3. 每秒 16 次请求时首词元时间中位数为 94,322 ms。如果测试时长翻倍，这个数字会变成什么样，为什么？
4. 查看两条日志行。两款引擎各自有多少请求正在运行、有多少在排队等待？是什么决定了这个上限？
5. 根据现有证据，在首词元 1 秒、单生成词元 100 ms 的目标下，定义这张卡的有效容量。
6. 写出你本该采用的速率测试方案，以及用来判定某测试点超出容量的停止规则。

## Walkthrough

1. **把表格当成时间序列而不是孤立数据点来读。** 在每秒 2 次请求之前，输出吞吐随速率线性上升：vLLM 在 0.5 次/秒时为 70.6，1 次/秒时为 123.6，2 次/秒时为 227.8，而 TTFT 中位数保持在 180 到 317 ms 之间。服务端处理工作的速度能跟上到达速度。到每秒 4 次时，输出为 286.6，TTFT 中位数骤增至 8,304 ms；到每秒 8 次时为 261.8 与 27,510 ms；到每秒 16 次时为 205.8 与 94,322 ms。输出吞吐在 4 次/秒见顶后回落，而到达速率每翻一倍，首词元延迟就暴涨三倍以上。同时时钟频率列从 4 次/秒的 1,245 MHz 跌至 16 次/秒的 450 MHz。
2. **明确循环类型。** 第二份证据区分了两类负载测试。固定并发用户数的闭环压测永远不会积压，因为用户只有收到上一个回答后才会发下一个请求。而固定到达速率（开环）无论服务端能否处理完都会持续发请求。一旦超过服务端的处理速率，队列就会不断拉长，后续每个请求的首词元耗时都会持续增加。从每秒 4 次请求开始，报告中的首词元列测出来的其实是排队时间。
3. **追问测试跑了多久。** 第三份证据给出了运行长度：至少 32 条提示词，或持续 30 秒的请求到达。在一个仅持续发送 30 秒的测试里测出 94,322 ms 的 TTFT 中位数，意味着典型请求的等待时间甚至超过了整个发压窗口。当最后一个请求到达时，队列仍在膨胀。如果把同一速率的测试时间拉长到两倍，中位数只会继续增长，因为多出来的每一秒都在堆积服务端排不干的工作量。这个数字反映的是测试时长，而非显卡性能。这正是测试点超过容量时的典型表现：延迟永远不会收敛稳定。
4. **清点运行中与排队中的请求数。** SGLang 同时运行 37 个请求，队列里积压 71 个，KV 池占用率 93%。vLLM 运行 43 个请求，排队 30 个，KV 池使用率 99.7%。两者的池容量分别为 24,094 和 24,096 个词元，大约能同时容纳四十个由 512 加 128 词元构成的请求。凡是到达速度超过这些槽位释放速度的请求，都只能排队。两款引擎的差异仅仅在于进入排队前各自接纳的并发数。
5. **用有效吞吐量（Goodput）定义容量。** 手册设定了两条上限：首词元不超过 1 s，单生成词元不超过 100 ms。在每秒 2 次请求时，vLLM 在该目标内的有效吞吐量中位数为每秒 1.36 个请求，SGLang 为 0.88，且三个随机种子的区间互相重叠。从每秒 4 次请求开始，两款引擎都没有任何请求达标。因此这张卡维持该目标的能力介于每秒 2 到 4 次之间，规划容量应当取 2。至于 16 次/秒那一行甚至不具可比性：两款引擎重跑三次都全程低于 1,000 MHz，因此手册直接拒绝对比该行。
6. **核算过载付出的代价。** 最后一份证据是同一张卡在 SGLang 手册开环测试下的表现。越过峰值之后，随着提供速率升高，BF16 服务每秒完成的请求数反而下降：4 次/秒时完成 2.01 个，8 次/秒时 1.91 个，16 次/秒时只有 1.62 个。SM 时钟频率中位数从 4 次/秒的 1,320 MHz 暴跌到 16 次/秒的 465 MHz，70% 的采样触发了过热降频。在这张被动散热的显卡上，过载不是免费的白忙活：它会让 GPU 升温、降频，最终完成的工作量比低负载时还要少。

## Resolution

这份容量报告把“全部跑完”误当成了“具备容量”。固定速率测试总是能跑完，因为到达窗口一结束客户端就停止发送，服务端随后总会把队列排空。从每秒 4 次请求起，首词元那一列记录的其实是队列长度，在 16 次/秒下发压 30 秒后就积累到了 94,322 ms。这张卡从未在任何延迟目标下承接过每秒 16 次请求；在 1 s 和 100 ms 目标内，它大致能稳住每秒 2 次请求（提供速率 2 次/秒时，vLLM 有效吞吐量为 1.36 请求/秒，SGLang 为 0.88）。

在加任何冗余余量之前，预期峰值就应当除以 2，而不是除以 16。测试方案需要从四个方面修改：每个速率跑得足够久，以观察首词元是否趋于平稳，若拉长运行时间后 TTFT 中位数跟着上涨，就说明已超出容量、该数值毫无意义；按各自目标在总吞吐量旁报告每个提供速率下的有效吞吐量；记录 SM 频率与温度，凡是跌破频率下限的数据点一律重测或剔除（就像手册对待 16 次/秒那一行那样）；同时补充闭环压测，因为闭环用于定位按用户数计算的拐点，开环用于测定可维持的到达速率，容量规划两者缺一不可。

## Wrong turns

- "每轮都顺利跑完了，说明单卡能扛住每秒 16 次请求。" 固定速率客户端在窗口结束时就会停发，服务端随后慢慢排空队列，跑完是必然的。94,322 ms 的首词元中位数反映的是积压队列，不是服务能力。
- "16 次/秒时输出仍有 205.8 词元/秒，吞吐量稳住了。" 输出从 4 次/秒的 286.6 掉到了 16 次/秒的 205.8，同时频率从 1,245 掉到 450 MHz。服务端在更高负载下反而做得更少，SGLang 手册的开环测试也显示了完全相同的完成率下滑。
- "把 16 次/秒下的 TTFT 当作用户会遇到的最坏延迟。" 这个值取决于测试持续时间。把测试时间拉长，它就会继续变大。随测试时长增长的数字描述的是测试本身，不是服务端。
- "选 8 次/秒下 TTFT 更低的那款引擎。" 在每秒 8 次请求时两款引擎都早已严重过载（27,510 对比 37,211 ms）。拿队列长度来对比两台过载的服务器并不能支撑容量选型。

## Generalize

处于服务能力之上的系统不存在稳态，因此在那里测得的任何延迟都只是测量时长本身的函数。真正的容量，是延迟能够收敛平稳且有效吞吐量保持稳定的最高提供速率；它需要用持续时间足够证明稳态的开环测试来测定，再用闭环测试去确认并发用户数。任务完成、纯吞吐量，以及从不断膨胀的队列里取出的中位数，都不是容量。

## Taught in

vLLM 手册在[实验记录](../../../manuals/vllm-101/sections/r-7-lab-notes.md)中给出了完整的速率扫描数据，并在[基准测试章节](../../../manuals/vllm-101/sections/5-1-benchmark-your-server-in-15-minutes.md#choose-a-closed-loop-or-a-fixed-rate)中区分了两种测试循环，SGLang 手册在[固定到达速率部分](../../../manuals/sglang-101/sections/5-3-reading-other-peoples-benchmarks.md#the-same-pair-at-a-fixed-arrival-rate)剖析了同一组对比并在[服务压测章节](../../../manuals/sglang-101/sections/5-1-sglang-benchmark-serving.md)运行了自有开环测试，而[推理指标课程](../../../phases/17-infrastructure-and-production/08-inference-metrics-goodput/docs/en.md)定义了有效吞吐量，[负载测试课程](../../../phases/17-infrastructure-and-production/22-load-testing-llm-apis/docs/en.md)则总结了四种负载模式。
