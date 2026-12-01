---
id: two-clients-two-numbers
title: 一台服务器，两个客户端，两组数字
card: scenarios
kind: incident
level: 3
roles: [inference-engineer, ai-evaluation-reliability-engineer]
rounds: [debugging, ml-depth]
tags: [benchmark, client, temperature, methodology, ttft, throughput]
minutes: 25
lessons: [phases/17-infrastructure-and-production/22-load-testing-llm-apis]
manuals: [vllm-101#s-benchmark-your-server-in-15-minutes, sglang-101#s-sglang-benchmark-serving]
practice: []
cheatsheet: [inference-load-testing]
related: [scenarios/prefix-cache-inflated-benchmark, scenarios/thermal-throttle-voided-ab-test]
updated: 2026-11-03
system:
  version: vLLM 0.31.0, measured by the SGLang 0.5.22 client and by vllm bench serve
  model: Qwen/Qwen3-0.6B
  hardware: the shared second L4 of a two-GPU node, throttled but steady at 420 to 495 MHz
source:
  - manuals/vllm-101/capture/gpu/out-l4/bench-client-bias.txt
  - manuals/vllm-101/sections/5-1-benchmark-your-server-in-15-minutes.md
  - manuals/sglang-101/sections/5-1-sglang-benchmark-serving.md
---

## Situation

两名工程师在共享 L4 上评估同一台部署着 `Qwen/Qwen3-0.6B` 模型的 vLLM 服务端，报告结果将决定团队是否保留该引擎。第一位工程师使用 SGLang 压测客户端，并将温度设为产品实际使用的 0.7，测得 16 并发下首词元等待中位数为 1,212 ms，64 并发下每秒输出 331 个词元。第二位工程师使用 `vllm bench serve`，温度设为 0，在同一台服务器上测得 1,027 ms 和每秒 379 个输出词元。

第一位工程师据此认为服务器在两次测试之间发生了性能回退，要求回滚上一个镜像；第二位则认为第一个客户端本身有缺陷。第三位队友随后在同一台服务器上按交替轮次跑完了全部三个客户端（SGLang 客户端与两个版本的 vLLM 客户端），并把输出交给了你。

## Evidence

- [一台服务器、三个客户端以及本轮运行的规则](evidence/one-server-three-clients.txt)
- [两种温度下三个客户端测得的 TTFT 中位数（单位 ms）](evidence/first-token-by-client.txt)
- [三个客户端测得的每秒输出词元数](evidence/throughput-by-client.txt)
- [表格下方写出的四条结论](evidence/what-the-run-showed.txt)
- [SGLang 手册如何解读同一张表](evidence/report-the-client.txt)
- [导致两次运行结果不一致的四个常见失误](evidence/the-four-mistakes.txt)

## Questions

1. 在看任何数据表之前，先列出这两份报告除了服务器之外还有哪些地方不同。
2. TTFT 表中哪些单元格隔离出了客户端本身的差异，客户端效应的幅度有多大？
3. 哪些单元格隔离出了温度的影响，温度对哪项指标的改变最大？
4. 为什么 1 并发下某一轮的异常数字不能推翻关于吞吐量的结论？
5. 两个客户端发送的提示词并不相同。为什么在这里这构成了一个混淆因素（Confound），而不是已经坐实的因果？
6. 用四行条文写出一套本可以避免这场争论的基准测试规范。

## Walkthrough

1. **先盘点变量。** 两份最初报告在压测客户端、客户端抽取的数据集、采样温度以及测试时段上都不相同，进而连 GPU 时钟和缓存状态也一并不同。服务器反而是唯一共用的东西。出现这么大差异时，在怀疑服务器之前就有四个候选原因。
2. **查看受控实验设计。** 第三位队友的运行固定了其中四个变量：同一台服务器；全程 GPU 频率虽处于降频状态但稳定在 420 到 495 MHz 之间，因此频率无法区分客户端；每次运行前都清空前缀缓存；共跑两轮且各客户端交替执行，使时段内的漂移均等作用于每个客户端。每次运行均发送 512 个输入词元和 128 个输出词元，固定种子 1，且忽略结束词元。
3. **在 TTFT 表中隔离客户端差异。** 横向比较同一温度下的各列。在 1 并发、温度 0 时，SGLang 客户端测得 154 和 164 ms，`vllm bench` 为 149 和 150，其 Rust 版本为 144 和 144。在 16 并发下为 1,077 和 1,045 对比 1,033 和 1,027。在 64 并发下为 1,688 和 1,838 对比 1,624 和 1,667。SGLang 客户端在每个单元格测得的首词元延迟都偏高。两个 vLLM 客户端之间只在噪声范围内一致，由此也可看出噪声本底在 1 并发下为几毫秒，在 64 并发下为几十毫秒。
4. **隔离温度影响。** 纵向比较同一客户端的不同温度行。对于 16 并发下的 SGLang 客户端，温度 0.7 测得 1,212 和 1,089 ms，对比温度 0 的 1,077 和 1,045 ms。表格下方的注释指出了受温度影响最大的指标：1 并发下 TPOT 中位数高出约 10% 到 13%（34 ms 对比 30 ms），16 和 64 并发下高出 3% 到 6%，总体吞吐低了 3% 到 10%。采样让服务端每生成一个词元都要多执行一次核函数，客户端自身并不承担这笔开销，因此在这张卡上温度 0.7 让服务端慢出了这么多。
5. **带着离群值读吞吐量表。** 在 16 并发下，SGLang 客户端测得每秒 218 和 216 个词元，对比 222 和 222；64 并发下为 359 和 348 对比 379 和 377。1 并发下，SGLang 的某一轮读出 39.9，而其他所有轮次都在 32 左右。两轮里冒出的一轮不能成立为结论，因此注释没有给 1 并发给出吞吐差距。16 和 64 并发下的吞吐差距为 2% 到 8%，TTFT 差距为 3% 到 10%。
6. **指明混淆因素。** SGLang 客户端从 `random-ids` 生成提示词，而 `vllm bench` 从 `random` 生成。两个客户端发出的是不同的词元序列，因此那几个百分点的差距中有一部分可能源于提示词本身，而非客户端代码。这次测试无法把两者拆开，所以只能报告合并后的客户端效应并如实标出这个混淆因素。要坐实客户端代码的因果效应，必须让两个客户端发送完全相同的提示词。
7. **还原最初的两份报告。** 第一份报告是 SGLang 客户端跑在温度 0.7，第二份是 `vllm bench` 跑在温度 0。两者之间的差距是客户端效应加上温度效应，而且是在不同日期、没有共享时钟记录的条件下测出来的。里面没有任何线索指向镜像问题。

## Resolution

服务没有回退，客户端也没有坏。两份报告其实是在用两套不同的测量方法。在这台服务器上，16 和 64 并发下 SGLang 客户端测得的 TTFT 中位数比 `vllm bench serve` 高出 3% 到 10%、输出吞吐低出 2% 到 8%（其中混有提示词差异的混淆效应），而 1 并发下温度 0.7 相比温度 0 又会给每词元耗时增加 10% 到 13%。两个 vLLM 客户端在噪声范围内保持一致，正好标定了在这张卡上多大的差异才算真实差异。

镜像回滚被取消。团队的基准测试规范定为四条：每组数字旁必须写明同一客户端、同一数据集与同一温度；至少交替运行两轮；每次运行前清空前缀缓存；全程记录 SM 时钟频率（本轮对比之所以有效，全靠频率始终稳在 420 到 495 MHz 之间）。日后任何换用不同客户端或温度的报告都只能算作新基线，不能用来横向对比。

## Wrong turns

- "服务器性能回退了，回滚镜像。" 最初的两份报告在不同时段同时改变了客户端和温度。受控实验证明仅这两个因素就足以解释这么大的差距。
- "SGLang 客户端坏了，因为它测出来的服务器更慢。" 两个 vLLM 客户端在 0.7 下也同样测出比 0 更慢，而 SGLang 客户端的偏移量是包含提示词混淆在内的 3% 到 10%。读数偏高几个百分点的尺子只是另一把尺子，不是一把坏掉的尺子。
- "把两份报告取个平均值。" 它们测的根本不是同一件事。把 0.7 和 0 跑出来的结果求平均，得到的是一个线上根本不存在的温度下的数字。
- "只在 1 并发下跑，那里的数字最稳定。" 1 并发下 SGLang 的某一轮读到了 39.9 词元每秒，其余轮次则都在 32 左右。低负载并不能免疫离群值，单个离群值就会把只有两轮的单元格彻底带偏。

## Generalize

基准测试数字是整个测量方法的产物，而不是服务器单独的属性。只有当待测对象之外的所有方法要素全部固定（包括客户端、数据集、采样参数、缓存状态、时钟频率和运行顺序）时，两组数字才具有可比性。当两份报告打架时，先列出方法上哪里不同再去怪系统，并用每次只改一个变量的对照运行来量出每项差异的大小。

## Taught in

vLLM 手册在[基准测试页](../../../manuals/vllm-101/sections/5-1-benchmark-your-server-in-15-minutes.md#use-the-vllm-client)对比了三个客户端，SGLang 手册也在其[基准测试页](../../../manuals/sglang-101/sections/5-1-sglang-benchmark-serving.md#compare-two-clients-on-one-server)解读了同一张表，而 [LLM API 负载测试课程](../../../phases/17-infrastructure-and-production/22-load-testing-llm-apis/docs/en.md)则解释了为什么测试框架本身会改变测量数字。
