---
id: temperature-zero-two-answers
title: 温度为 0 时仍给出两个不同回答
card: scenarios
kind: incident
level: 3
roles: [ai-evaluation-reliability-engineer, inference-engineer, applied-ai-engineer]
rounds: [debugging, ml-depth]
tags: [determinism, greedy, batch-invariance, prefix-cache, dtype, evals]
minutes: 25
lessons: []
manuals: [sglang-101#s-deterministic-inference-and-logprobs, vllm-101#s-get-reproducible-outputs, sglang-101#s-sglang-benchmark-serving]
practice: []
cheatsheet: []
related: [scenarios/prefix-cache-inflated-benchmark]
updated: 2026-11-03
system:
  version: SGLang 0.5.22 and vLLM 0.31.0
  model: Qwen/Qwen3-30B-A3B-Instruct-2507 on the GB10, and Qwen/Qwen3-8B-FP8 and Qwen/Qwen3-0.6B on the L4
  hardware: one GB10 with 128 GB of unified memory, and the shared second L4 of a two-GPU node
source:
  - manuals/sglang-101/capture/gpu/out-gb10/determinism.txt
  - manuals/sglang-101/capture/gpu/out-gb10/deterministic-determinism.txt
  - manuals/sglang-101/capture/gpu/out-gb10/server-deterministic.log
  - manuals/sglang-101/capture/gpu/out-l4/livecheck-2026-10-23.txt
  - manuals/vllm-101/capture/gpu/out-l4/greedy-output-cache-batch-dtype.txt
  - manuals/vllm-101/capture/gpu/out-l4/batch-invariant-cost.txt
  - manuals/vllm-101/capture/gpu/out-l4/livecheck-2026-10-22.txt
---

## Situation

一支评估团队在温度为 0 的设置下，用完全相同的提示词列表和完全相同的顺序，对自家推理服务端点连续运行了两次基准测试，结果两次得分相差了约一分。他们挑出一道回答发生变化的题目单独发送两次，得到的文本完全相同。接着，他们在一台运行混合专家层模型的 GB10 服务器上，分别把这道题单独发送五次，以及放进一个 16 请求的批次中发送五次。结果单独发送的五次中，第一次给出了一种文本，后四次给出了另一种文本（在几百个字符之后出现分叉）；而放进批次里的五次则全都给出了第一种文本。

团队提交的工单断定权重或分词器一定损坏了，因为从定义上讲，温度为 0 本该是完全确定的。

## Evidence

- [默认配置 GB10 服务器上的探针结果汇总](evidence/probe-summary-default.txt)
- [L4 上默认服务器与开启确定性开关的同一探针对比](evidence/probe-on-the-l4.txt)
- [GB10 服务器开启确定性开关时的三条启动日志](evidence/what-the-flag-switched.txt)
- [GB10 上开启确定性开关后的探针结果汇总](evidence/probe-summary-deterministic.txt)
- [两套引擎上贪心输出随缓存状态和批处理发生变化的次数](evidence/cache-and-batch.txt)
- [BF16 与 FP16 之间发生变化的贪心输出次数](evidence/dtype.txt)
- [锁定 GPU 时钟频率下 vLLM 批不变模式的速率代价](evidence/batch-invariant-cost.txt)

## Questions

1. 温度为 0 会选取未归一化分数（Logits）最高的词元。在请求本身没有任何变化的情况下，推理引擎上哪些因素会改变同一个提示词在两次请求中的分数？
2. 在 GB10 探针中，五次单独请求里的第一次不同于后四次，而批处理请求又与第一次一致。请用同一套机制解释这两个现象。
3. 在 L4 上，默认服务器给出了三种文本：A、B、B、B、B，然后是 C、B、B、B、B。批处理在这里引入了什么变化？
4. 开启确定性开关后，十次请求全部一致。列出该开关切换了哪些设置，以及每项切换的代价。
5. 次数统计表区分了三种诱因。哪一种可以通过清空缓存解决，哪一种需要批不变内核，哪一种既不是 Bug 也无法通过开关修复？
6. 编写一份要求完全可复现的评估操作规程，并说明为此需要放弃什么。

## Walkthrough

浮点数加法不满足结合律。矩阵乘法、归一化指数函数（Softmax）或归一化层都会把求和拆分成多个分块（Tile），许多内核会根据批大小以及提示词走过的执行路径来决定如何拆分。最低位上哪怕差了一个比特，就可能改变哪个词元拿到最高分数；而一旦某一个词元发生变化，之后生成的每一个词元都会以不同的前文为条件继续生成。所以变化的不在请求本身，而在围绕请求进行的数值计算顺序。

第一份汇总表给出了三个计数：单独发送的五次请求产生了两种不同文本，批处理中的五次只产生了一种，且批处理中的五次文本全部与单独发送的第一次一致。对照手册可以读出原因：第一次单独请求是从头计算提示词的，而后四次在基数缓存（Radix cache）里命中了前缀，走上了另一条预填充路径。两种文本开头相同的 238 个字符，正是第一个比特翻转之前生成的词元。L4 探针则进一步叠加了批处理的影响。默认服务器的输出模式是 A、B、B、B、B，随后 C、B、B、B、B：第一次单独请求不同于后四次，而批处理中的一次请求落到了第三种文本 C 上，说明批处理再一次改变了分块拆分方式。

第三份证据显示了这个开关在 GB10 启动时做了什么。采样后端切换到了 PyTorch 采样器。在未指定注意力后端时，服务器回退到 FlashInfer，并列出了该模式支持的六种后端。同时基数缓存被关闭，因为在当前版本中该缓存与确定性模式下的 FlashInfer 不兼容。在 L4 上，同一个开关回退到了 `fa3`，而 `fa3` 能够保留基数缓存。第四份汇总表是 GB10 开启后的结果：单独发送只出现一种文本，批处理也只有一种，且全部一致。GB10 为此付出的代价是在 8 并发下损失了 18% 的吞吐量（从 78.92 降到 64.83 词元每秒），每词元耗时中位数从 97.30 ms 升至 117.43 ms，并且所有重复前缀都必须重新计算一遍。

第五份证据在 1 并发下把不同诱因拆分开来。清空缓存后重复运行，两套引擎在 32 次输出中都只改变了 0 次；关闭缓存重复运行同样改变 0 次。面对热缓存发送相同提示词，一套引擎在 32 个输出中改变了 21 个，另一套改变了 11 个。在同时发送 64 个请求时，即使关闭缓存，两次运行仍有 27/64 和 50/64 个输出不同，说明此时仅批处理一项就改变了大部分输出，高负载下缓存效应已无法单独剥离。数据类型列表给出了第三种诱因：在小模型上，BF16 与 FP16 对比改变了 51/64 和 48/64 个输出，而在同一种数据类型下重复运行则一次都没变。最后一份证据量化了另一款引擎修复方案的代价。锁定频率后，批不变模式在小模型 1 并发下使每词元耗时变为原来的 2.4 倍，在 8B 模型 8 并发下变为 1.4 倍，输出吞吐分别下降了 58% 和 27%。在该引擎上跑探针时，开启该模式后单请求与 32 并发批处理文本完全一致，关闭时则不一致。

## Resolution

模型权重和分词器都没有问题。清空缓存后重复运行，每个提示词都给出了完全一致的文本。真正导致分数波动的是三个原因：前缀缓存让热提示词走了不同的预填充路径、每个请求实际落入的批大小，以及团队在两个对比端点之间未固定一致的数据类型。

当某项评估必须做到精确复现时，请在两次运行之间清空缓存或重启服务器，保持数据类型、引擎版本与硬件一致，并一次只发送一个请求。这样无需开启任何特殊开关也能精确复现。若要在并发负载下复现，就必须开启确定性模式或批不变模式并承担相应开销：在 GB10 的 8 并发下损失 18% 吞吐量，在另一款引擎上每词元耗时增加到 1.4 至 2.4 倍。对所有需要采样的请求固定采样种子。对比时要逐词元比对输出文本，而不能只看总分；在依赖该模式之前，还要在自己的模型、后端和并行布局上跑通引擎的确定性测试。对于线上生产流量，则应关闭该模式，因为前缀缓存和更快内核带来的收益远比比特级完全一致更重要。

## Wrong turns

- "权重或分词器损坏了。" 清空缓存后重新运行，两套引擎在 32 次输出中全都改变了 0 次，文本完全匹配。损坏的权重不可能清一下缓存就自己修好。
- "设一个随机种子问题就消失了。" 贪心解码根本不进行随机采样，而且引擎内部原本就固定了种子。改变的是浮点加法的求和顺序，随机种子触及不到这一点。
- "在生产环境开启确定性开关。" 它在 8 并发下吃掉了 18% 的吞吐量，还在默认后端上关掉了基数缓存。这个代价只适合评估和发布验证，不该让线上用户承担。
- "两次得分只差一分以内，说明结果一致。" 两次运行完全可能靠不同的输出凑出相近的分数，而下一次运行又飘到别处。必须逐词元检查文本。
- "温度为 0 从定义上就是确定性的。" 温度为 0 只是挑选最大 logit，而 logit 会随缓存状态、批处理和数据类型的变化而改变。在请求毫无变化的情况下，GB10 也对同一提示词给出了两种文本。

## Generalize

确定性是整个执行链路的属性，而不是采样规则的属性。批处理、缓存状态、数据类型、计算内核或硬件中的任何一处变动，都可能让某个 logit 翻转一个比特，进而让整段输出在几行之后彻底分叉。要明确自己打算固定哪些变量，实测固定它们要付出的性能代价，并在每份评估结果旁注明缓存配置与命中词元数。

## Taught in

SGLang 手册在[确定性推理与对数概率页](../../../manuals/sglang-101/sections/4-6-deterministic-inference-and-logprobs.md)运行了探针并列出各项开关，在[基准测试页](../../../manuals/sglang-101/sections/5-1-sglang-benchmark-serving.md)提供了清空缓存的接口；vLLM 手册则在[可复现输出页](../../../manuals/vllm-101/sections/3-8-get-reproducible-outputs.md)统计了三种诱因并标明了对应修复方案的性能代价。
