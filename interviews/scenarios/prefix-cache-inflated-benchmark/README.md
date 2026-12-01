---
id: prefix-cache-inflated-benchmark
title: 负载越高首词元反而越快
card: scenarios
kind: incident
level: 3
roles: [inference-engineer, ai-evaluation-reliability-engineer]
rounds: [debugging, ml-depth]
tags: [benchmark, prefix-cache, ttft, experiment-hygiene]
minutes: 25
lessons: [phases/17-infrastructure-and-production/22-load-testing-llm-apis]
manuals: [sglang-101#s-sglang-benchmark-serving, vllm-101#s-benchmark-your-server-in-15-minutes]
practice: []
cheatsheet: [inference-load-testing, sglang-serving]
related: [inference-serving/prefix-cache-order, inference-serving/goodput-sets-the-cap]
updated: 2026-11-03
system:
  version: SGLang 0.5.22
  model: Qwen/Qwen3-30B-A3B-Instruct-2507
  hardware: one GB10 (DGX Spark)
source:
  - manuals/sglang-101/sections/5-1-sglang-benchmark-serving.md
  - manuals/sglang-101/capture/gpu/out-gb10/server-default.command.txt
  - manuals/sglang-101/capture/gpu/out-gb10/bench-random-c8.txt
  - manuals/sglang-101/capture/gpu/out-gb10/bench-random-c32.txt
  - manuals/sglang-101/capture/gpu/out-gb10/server-default.log
  - manuals/sglang-101/capture/gpu/out-l4/prefix-cache-flush.txt
---

## Situation

一套基准测试套件在单个 SGLang 服务上启动了 `Qwen/Qwen3-30B-A3B-Instruct-2507`，并对它执行并发压力扫描。每次运行都发送 512 词元的随机提示词，并要求生成 128 词元的回答。套件依次在同一个服务实例上对每个并发上限各跑一次。

报告显示，并发上限为 8 时首词元时间中位数为 677.61 ms，而并发上限为 32 时降到了 390.38 ms。四倍负载反而带来了更快的首词元响应。一位同事想把这项结果对外发布为“调度器在高负载下效率更高”。你在结果发出前对这次测试进行了复核。

## Evidence

- [服务端启动命令](evidence/server-command.txt)
- [并发上限为 8 时的首词元指标块](evidence/ttft-cap-8.txt)
- [并发上限为 32 时的首词元指标块](evidence/ttft-cap-32.txt)
- [客户端压测参数](evidence/client-arguments.txt)
- [并发上限为 32 时运行日志中的两条预填充记录](evidence/prefill-lines.txt)
- [换用三个随机种子重跑相同并发上限的结果](evidence/three-seed-rerun.txt)
- [同一负载连续运行四次的对比测试](evidence/flush-test.txt)

## Questions

1. 当负载升高时首词元时间中位数反而下降，哪些原因能解释这种现象？在看日志前请至少列出两条。
2. 并发上限为 32 时，均值与 P99 远高于中位数。这种分布形态说明了什么？
3. 客户端参数中的哪一项导致了两次运行发送了完全相同的提示词？
4. 预填充日志行证明了什么，又没有证明什么？
5. 如何重新设计并执行这次扫描，才能得到可信的测试结果？

## Walkthrough

1. **对单个样本保持怀疑。** 没有任何排队模型会在负载升高时让首词元更快。每个并发上限都只跑了一次，因此第一怀疑对象应当是测试方法，而不是调度器。先列出可能的诱因：预热后的缓存、不同的 GPU 频率、不同的池大小，或是单次运行的噪声。
2. **通读完整分布。** 在并发上限为 32 时，中位数是 390.38 ms，但均值高达 1166.51 ms，P99 更是达到 2910.22 ms。中位数远低于均值，说明请求分裂成了极快和极慢两组。肯定有什么机制让其中一部分请求变得格外省算力。
3. **检查客户端参数。** 本次运行在随机数据集上使用了 `seed=7` 且 `flush_cache=False`。同一个随机种子会让每次运行都发送相同的首批提示词，而在同一台服务实例上的两轮运行之间，没有任何操作清空缓存。
4. **查看服务端日志。** 两条预填充批次分别接收了 14 个和 15 个各自只需处理一个新词元的请求，同时命中的缓存词元高达 6879 和 7634 个。这些提示词在上一次运行时就已经留在缓存里了。命中缓存的提示词会跳过预填充阶段，所以它的首词元来得极快。
5. **先计数，再验证。** 手册统计了每次运行的预填充日志行。在并发上限为 32 时，128 条提示词里有 64 条在开跑前就已存在缓存中；而在上限为 8 时，64 条里只有 16 条。上限 32 时有一半请求占到了缓存便宜，上限 8 时只有四分之一。随后改变日志所指向的那个变量：用三个随机种子重跑每个上限，677.61 ms 那个倒挂结果便不再出现。

## Resolution

这个反常结果是由前缀缓存造成的。测试套件复用了同一个随机种子和同一个服务实例，且从未在运行之间刷新缓存，导致每次运行都捡到了上一轮留下的提示词。改用种子 1、2 和 3 重跑扫描后，并发上限 8 的首词元中位数为 209.98 ms，上限 32 为 416.37 ms。在干净的测试条件下，首词元时间随并发上限升高而变慢，与排队模型预测一致。

真正的修复是一套测试规程，而不是某个服务端启动参数：

1. 每次运行都在空缓存状态下开始。向基准测试客户端传入 `--flush-cache`，调用 `POST /flush_cache`，或者重启服务实例。
2. 确认缓存刷新确实生效。只有当服务中既无运行中请求也无排队请求时，服务端才会执行刷新。
3. 每次运行都更换新的随机种子，确保客户端发送全新的提示词。
4. 在每次运行前后记录 `sglang:cached_tokens_total`，并把命中的缓存词元数附在测试结果旁。

在 L4 上做的另一项测试量化了这种效应的幅度。未刷新缓存的重复运行测得的首词元中位数比全新运行低了约 4.8 倍；一旦刷新缓存，数值立刻回落到接近全新运行的水平。

## Wrong turns

- "调度器在高并发上限下批处理效率更高。" 队列只会增加等待时间。中位数下降是因为缓存消除了预填充计算量。
- "跑基准测试时直接把前缀缓存关掉。" 生产环境是开着缓存运行的。正确做法是在两次运行之间重置缓存并记录命中数，这样测出的才是真实服务的表现。
- "用同一个种子在每个并发上限下多发一些请求。" 用同一个种子发更多请求只会不断重复相同提示词，让缓存一直保持预热状态。
- "甩锅给 GPU 时钟频率波动。" 时钟波动确实会移动测量值，但预填充日志清楚写着大量缓存词元，这是时钟频率变化绝对造不出来的。

## Generalize

凡是重复输入数据的基准测试，最终测出来的都是它自己的缓存。一旦遇到与预期方向相反的测试结果，不要只看中位数：先看完整分布，排查哪些状态在多轮运行间产生了残留，再精准改变你归因指向的唯一变量。每个测试点至少跑三个随机种子并报告波动范围。相比首词元时间，单词元生成耗时受此类误差影响较小，因为缓存命中只省去预填充计算，解码阶段的工作量保持不变。

## Taught in

[《SGLang 101》的基准测试章节](../../../manuals/sglang-101/sections/5-1-sglang-benchmark-serving.md#reset-the-prefix-cache-between-runs)揭示了这一结果及其成因，而[负载测试课程](../../../phases/17-infrastructure-and-production/22-load-testing-llm-apis/)则解释了为何在循环中发送完全相同的提示词实际上只测了单个数据点。
