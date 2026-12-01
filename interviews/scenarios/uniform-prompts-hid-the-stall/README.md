---
id: uniform-prompts-hid-the-stall
title: 均一提示词长度掩盖了流式停顿
card: scenarios
kind: incident
level: 3
roles: [inference-engineer, ai-evaluation-reliability-engineer]
rounds: [debugging, ml-depth, system-design]
tags: [load-testing, prompt-lengths, p99-itl, waves, chunked-prefill, engine-choice]
minutes: 25
lessons: [phases/17-infrastructure-and-production/22-load-testing-llm-apis]
manuals: [vllm-101#s-ref-lab-notes, vllm-101#s-keep-long-prompts-from-stalling-short-ones, sglang-101#s-reading-other-peoples-benchmarks, sglang-101#s-sglang-benchmark-serving]
practice: []
cheatsheet: [inference-load-testing, serving-engines-compared]
related: [scenarios/load-knee-and-admission-cap, scenarios/prefix-cache-inflated-benchmark]
updated: 2026-11-03
system:
  version: vLLM 0.31.0 against SGLang 0.5.22
  model: Qwen/Qwen3-8B
  hardware: one L4 with 24 GB of memory
source:
  - manuals/vllm-101/sections/r-7-lab-notes.md
  - manuals/vllm-101/sections/3-3-keep-long-prompts-from-stalling-short-ones.md
  - manuals/sglang-101/sections/5-3-reading-other-peoples-benchmarks.md
  - manuals/sglang-101/sections/5-1-sglang-benchmark-serving.md
  - manuals/sglang-101/capture/gpu/out-l4/waves-default-input-tokens.txt
  - manuals/sglang-101/capture/gpu/out-l4/server-waves-default.log
  - manuals/sglang-101/capture/gpu/out-l4/server-waves-mixed-chunk.log
---

## Situation

一支在 L4 显卡上服务 `Qwen/Qwen3-8B` 的团队，在续签合同前进行推理引擎评估。负载测试采用压测客户端的默认配置：共 64 条提示词、16 个并发用户，每条提示词固定 512 个词元、每次回答固定 128 个词元。引擎 A 测得 P99 词元间延迟为 502 ms、首词元等待中位数为 1,499 ms；引擎 B 测得 81 ms 和 1,775 ms。总输出吞吐几乎相同，分别为每秒 181.7 对 182.3 个词元。评估报告将引擎 A 的流式输出定性为"不可用"，并排期迁移到引擎 B。

一名支持工程师指出，生产环境的提示词长度从几个词元到数千词元不等，而且线上的引擎 A 从未出现过 500 ms 的卡顿。团队于是把客户端的长度比例参数（Length ratio）设为 0.5 和 0 重新测试，让长度随机变化，结果两款引擎在流式指标上的名次直接对调。现在由你来判断究竟应该依据哪一份结果采取行动。

## Evidence

- [L4 上两款引擎按长度比例统计的波浪式负载数据](evidence/the-waves-table.txt)
- [长度比例参数如何决定提示词与输出长度](evidence/what-the-ratio-means.txt)
- [种子 1 下各长度比例发送的总输入词元数](evidence/input-tokens-by-ratio.txt)
- [比例 1.0 下运行日志中连续五行的调度器记录](evidence/one-wave-in-the-log.txt)
- [SGLang 手册如何解读这两种流量形态](evidence/a-different-winner-per-shape.txt)
- [按长度比例对比开启混合分块的 SGLang 与 vLLM](evidence/the-mixed-chunk-test.txt)
- [长度比例测试的注意事项及适用规范](evidence/two-settings-two-servers.txt)

## Questions

1. 根据长度比例的定义，解释 16 并发下完全相同的长度会对请求到达模式产生什么影响。
2. 阅读这五行调度器日志。第一行之前的那一秒发生了什么，接下来的两行里调度器又做了什么？
3. 为什么在波浪式负载中能保持流式输出平滑的引擎，一旦长度发生变化就失去了这一优势？
4. 混合长度运行发送了更少的输入词元。两种流量形态之间还有哪些不同，哪些指标依然可以比较？
5. SGLang 的某一个开关把混合长度下的尾延迟几乎砍半。它付出了什么代价，什么情况下应当开启它？
6. 为合同续签作出决策：采信哪份结果、选用哪个开关，以及把哪项测试写入合同条款。

## Walkthrough

1. **弄清长度比例的作用。** 当比例为 1.0 时，每个请求都有 512 个提示词词元和 128 个输出词元；当比例为 0 时，每个请求的长度都在 1 个词元到该上限之间随机抽取。在固定并发用户数下使用完全相同的长度，全部 16 个请求会同时开始、同时结束，替补进来的下一批请求也会同时到达，流量就变成了一波一波的（Waves）。而在混合长度下，请求在不同时间结束，新提示词是逐个陆续到达的。
2. **从日志里看清波浪效应。** 第一行中只有 1 个请求在运行，说明刚刚有十五个请求在同一时刻结束。调度器分两批对替补请求做了预填充（分别为 4096 和 3583 个新词元），中间没有任何解码动作。随后全部 16 个请求一起进入解码：承担预填充的那一步生成吞吐显示为每秒 2.62 个词元，紧随其后的步骤则分别为 231.07 和 229.85。由于预填充只发生在波峰与波峰之间，解码步骤之间干干净净，而整波请求的首词元都在等待那两批完整的预填充完成。
3. **解读比例 1 下的表格。** 两款引擎的总输出打平，181.7 对 182.3。vLLM 首词元更快（1,499 对 1,775 ms），而 SGLang 的流式输出更平滑（P99 ITL 为 81 对 502 ms）。这正对应两款引擎在满池时的同一取舍：一个把新提示词接进正在运行的解码步里，另一个先把当前波的预填充全部跑完。
4. **解读比例 0.5 和 0 下的表格。** 长度混合后变为 vLLM 领先。在 0.5 时，vLLM 给出每秒 169.6 对 159.6 个词元、TPOT 中位数 81.4 对 87.8 ms、P99 ITL 191 对 363 ms；在 0 时，P99 ITL 为 202 对 302 ms，首词元时间为 284 对 283 ms。SGLang 手册对此的解释是：当新提示词逐个到达时，每次预填充都会与正在运行的解码共用调度步，而 vLLM 把工作拆分得更好，减少了对流式解码的阻塞。vLLM 手册则用批词元预算（Batch token budget）描述该机制：每一步优先让正在生成的流拿到下一个词元，剩余预算再填入等待中的提示词。
5. **剔除混淆变量。** 混合长度确实发送了更少的词元：种子 1 在 1.0 下发了 32768 个输入词元，0.5 下发了 24504 个，0 下发了 17870 个。同时 0.5 和 0 的运行是在同一台服务器上紧接在 1.0 之后执行的，因此部分首词元提速可能来自前缀缓存。但 SGLang 手册指出，更少的工作量和缓存并不足以解释流式表现：混合长度下它的 P99 ITL 反而从 82 升到了 300 ms，因为每一次预填充都打断了正在运行的解码。因此应该对比同一行内不同引擎的形态与排名，而不是跨行去比绝对吞吐量。
6. **查看混合分块测试。** 开启 `--enable-mixed-chunk` 后，SGLang 会把正在运行的解码塞进预填充批次。在混合长度下它随即追平了 vLLM：P99 ITL 在 0.5 下从 363 降到 193 ms，在 0 下从 302 降到 196 ms，各种子区间全面重叠，且输出吞吐提升了约 8%。但在固定长度下这个开关带来了代价：P99 ITL 从 81 升至 203 ms（种子波动 83 到 349 ms），而 vLLM 仍为 502 ms。日志中可见一次 514 词元的预填充与 15 个解码请求同处一个批次。
7. **明确每种配置测的是什么。** SGLang 手册总结得非常清楚：固定长度测的是突发（Bursts），表现为慢首词元与后续平滑吐字；混合长度测的是稳态流量，表现为快首词元与流中偶发停顿。对比两个构建版本时保留比例 1.0，因为它最可复现；而在设定生产延迟目标前，必须用真实的长度分布来跑。

## Resolution

当初决定迁移所依据的是一种生产环境从不出现的流量形态。在固定用户数下使用相同长度会把所有请求同步成波浪；在波浪负载中，引擎 A 将新提示词接入运行中步骤的策略会带来 502 ms 的尾延迟，而引擎 B 靠在波次之间集中预填充避开了这一点。但换上接近生产的长度分布后，引擎 A 反而拥有更低的尾延迟（0.5 下 191 对 363 ms，0 下 202 对 302 ms）、相当或更优的首词元时间以及更高的输出吞吐。结合支持工程师提供的线上证据，那 500 ms 的卡顿纯粹属于合成压测本身。

续签合同继续保留引擎 A。如果团队出于其他原因更偏好引擎 B，可以通过 `--enable-mixed-chunk` 消除它在混合长度下的劣势，但需付出突发流量下的代价（81 升至 203 ms），因此选型取决于线上流量究竟是突发式还是稳态流。合同验收测试随之修改：从生产日志中采样真实的长度分布作为验收基准，固定长度测试仅保留作构建间可复现回归检查。两类测试都要记录时钟频率；混合长度对比组的所有中位时钟均在 1,410 MHz 及以上，这正是这些行具备可比性的前提。

## Wrong turns

- "502 ms 的尾延迟是引擎 A 调度器的 Bug。" 同一款引擎在比例 0 下读数为 202 ms、0.5 下为 191 ms。那段尾延迟源于 16 个预填充恰好挤在同几步里落地，是压测人为制造出来的，生产环境不会这样。
- "所有长度相同才是最公平的测试，因为没有任何变量波动。" 它只是最容易重复，而不是最接近现实。它测的是突发波次，SGLang 手册明确说明应把它用于构建对比，而不是设定延迟指标。
- "把词元预算调大，好让预填充尽快完成。" 在 DGX Spark 上，把预算设到 16,384 词元在低请求率下把 P99 ITL 从 574 推高到了 798 ms，首词元的改善也未超过种子波动。词元预算只是在两种延迟之间做权衡，并不能凭空消除停顿。
- "比一下吞吐量，两款引擎打平了，所以选谁都无所谓。" 总输出打平的背后，在一种流量形态里藏着 502 对 81 ms 的尾延迟，在另一种里藏着 363 对 191 ms 的尾延迟。终端用户真正感受到的是尾延迟。
- "在引擎 B 上全局开启混合分块。" 在固定长度突发流量下，它把 P99 ITL 从 81 推到了 203 ms（种子最高达 349）。它修复了稳态流量却伤了突发流量，所以必须先测清自己的流量形态。

## Generalize

只用单一提示词长度的负载测试不仅只测了长度分布上的一个点，在固定用户数下还会把请求同步起来，从而测出一种稳态流量绝不会产生的突发波次。两款调度器的优劣排名在这两种形态之间可能完全翻转。制定任何延迟目标时都要采样真实的长度分布，把固定长度运行留作可复现性校验，并在两类测试中都把尾延迟放在中位数旁边一起看。

## Taught in

vLLM 手册在[实验记录](../../../manuals/vllm-101/sections/r-7-lab-notes.md)保存了波浪负载数据表，在[防止长提示词阻塞短请求页](../../../manuals/vllm-101/sections/3-3-keep-long-prompts-from-stalling-short-ones.md)阐述了词元预算机制；SGLang 手册则在[波浪负载对比](../../../manuals/sglang-101/sections/5-3-reading-other-peoples-benchmarks.md#the-same-pair-on-waves)解读了这组对照，并在[基准测试页](../../../manuals/sglang-101/sections/5-1-sglang-benchmark-serving.md#we-tested-the-waves-on-an-l4)测试了长度比例；而 [LLM API 负载测试课程](../../../phases/17-infrastructure-and-production/22-load-testing-llm-apis/docs/en.md)点明了提示词均一性陷阱。
