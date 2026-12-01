---
id: logprobs-after-top-p
title: 切换引擎后骤增的对数概率差值
card: scenarios
kind: incident
level: 3
roles: [inference-engineer, ai-evaluation-reliability-engineer]
rounds: [debugging, ml-depth]
tags: [rl, logprobs, top-p, importance-ratio, sampling-replay, miles]
minutes: 25
lessons: []
manuals: [miles-101#s-lower-the-logprob-gap, miles-101#s-check-the-first-step, vllm-101#s-use-vllm-as-an-rl-rollout-engine, sglang-101#s-deterministic-inference-and-logprobs]
practice: []
cheatsheet: []
related: [scenarios/rl-experiment-hygiene, scenarios/temperature-zero-two-answers]
updated: 2026-11-03
system:
  version: SGLang 0.5.22 and vLLM 0.31.0 as rollout engines, with Miles main 08752a12
  model: Qwen/Qwen3-0.6B in BF16
  hardware: the shared second L4 of a two-GPU node, with no clock lock
source:
  - manuals/miles-101/capture/gpu/out-l4/logprobs-top-p.txt
  - manuals/miles-101/capture/gpu/out-gb10/engine-settings.txt
  - manuals/miles-101/sections/4-4-lower-the-logprob-gap.md
---

## Situation

某强化学习团队在温度 1、top-p 0.9 的条件下执行采样。训练器会在整个词表上对每个采样到的词元打分，并将该分数与引擎返回的对数概率（logprob）做对比。两者之间的差值 `train/train_rollout_logprob_abs_diff` 在所有健康运行的第 0 步都稳定在 0.0148 到 0.0157 之间。

后来团队将采样迁移到了第二款引擎上。该引擎有一个标志用于控制返回哪一种对数概率，工程师选择了「处理后（processed）」的值，理由是「这才是我们实际从中采样的分布」。新运行第 0 步的差值直接飙升到比旧区间高出约 0.053 的位置。一位同事认为新引擎的计算内核精度更差并想换回旧引擎；另一位想把引擎切换到确定性推理模式；第三位则认为这个差值是个常数，让训练器直接减去即可。你拿到了同事在实验室 L4 上运行的一组探针测试结果。

## Evidence

- [探针设置：两款引擎、一个模型与一份 float32 参考值](evidence/probe-setup.txt)
- [按引擎与模式统计的返回对数概率减去参考值](evidence/four-rows.txt)
- [发生偏移的数值究竟是什么](evidence/formula-check.txt)
- [top-p 在这些词元上裁剪掉了多少概率质量](evidence/how-often-the-cut-bites.txt)
- [五次 Miles 运行的引擎配置](evidence/engine-settings.txt)
- [开启与不开启采样重放时单随机种子 12 步的差值](evidence/replay-result.txt)

## Questions

1. 四行结果中有三行与参考值一致，一行不一致。哪个数是内核计算差异，哪个数是别的东西？
2. 推导出那个偏移后的数值。它相对全词表值朝哪个方向移动，对于保留质量为 0.9 的词元偏移量是多少？
3. 同事称这个差值是可以减去的常数。它在各个词元之间是常数吗，又会把重要性比率（importance ratio）推向哪个方向？
4. 对于在全词表上打分的训练器，引擎必须返回哪种值；而如果训练器只在保留集合上打分，又该搭配哪种设置？
5. 为什么启用 top-p 0.95 和 top-k 64 的 Miles 运行最终得到的差值反而比不启用它们时更低？
6. 确定性模式对这个差值有什么影响，而温度又会如何影响第一款引擎返回的值？

## Walkthrough

1. **查看探针测试配置。** 两款引擎在同一张 GPU 上以 BF16 运行同一个模型。客户端发送了 16 条提示词，并在温度 1、top-p 0.9 下各采样 48 个词元。参考值是对同一批词元执行全词表 `log_softmax` 的 float32 前向传播。由于是在未锁频的共享 GPU 上运行，这会影响速度但不会改变这些数值。
2. **阅读四行对比结果。** 第二款引擎在 raw 模式下返回的值与参考值吻合，中位数差异为 0.0000，绝对差中位数为 0.005。第一款引擎同样返回了参考值，无论其环境变量设为 0 还是 1，绝对差中位数均为 0.0066。唯独第二款引擎在 processed 模式下返回的值比参考值高出了 0.0527（中位数）。0.005 和 0.0066 才是内核计算差异，而 0.0527 是定义不同导致的偏差。
3. **验证计算公式。** Top-p 会保留概率之和至少达到 0.9 的最小词元集合，随后缩放保留的概率使其重新加和为 1。经此缩放后，被保留词元的对数概率等于它在全词表下的分数减去保留概率质量的对数。探针从 processed 值中减去了这一公式结果，得到的中位数残差仅为 8e-9。由此证明，processed 值是重归一化后核（nucleus）内部的对数概率，而 raw 值才是全词表下的对数概率。
4. **统计裁剪生效的频率。** 在 74% 到 79% 的采样词元上，保留概率质量都低于 0.99，而减去保留概率质量对数的中位数为 0.055 到 0.067。这就是偏移量的大小，且每个词元各不相同。由于保留质量永远不会大于 1，该偏移永远是非负的，因此它在每个词元上都朝同一个方向拉偏训练器与引擎的比率，是一种系统性偏差（bias）而非随机噪声。
5. **查看 Miles 运行结果。** 引擎设置表展示了一组传入 `--rollout-top-p 0.95` 和 `--rollout-top-k 64` 的运行，以及一组未传入任何参数的基准运行。当 top-p 小于 1 或 top-k 大于 0 时，Miles 会自动开启采样重放（sampling replay）：引擎返回每一步可供采样的词元集合，训练器随后也只在该集合上对每个词元打分。12 步内，采样重放运行的差值中位数为 0.0135，低于基准运行的 0.0153，且两者的步间范围互不重叠。因为两边对对数概率使用了同一定义，采样器造成的差值消失了，只留下内核本身的微弱差异。
6. **评估另外两个提议。** 确定性推理只能让引擎复现自身输出，对采样器上报哪种值毫无影响。第一款引擎除非设置了原始对数概率环境变量，否则按 `log_softmax(logits / temperature)` 计算返回值；因此在温度不等于 1 时该引擎返回的是缩放后的值，而在温度为 1 时该变量不起作用，正如表格中那两行所示。

## Resolution

差值骤增是因为引擎与训练器不再指向同一个对数概率定义。训练器在全词表上为每个词元打分，而引擎返回的是经过 top-p 对保留集合重归一化之后的值，这会使其高出「负的保留质量对数」，在这些词元上中位数高出 0.0527。计算内核本身没有任何变化：第二款引擎在 raw 模式下与 float32 参考值的绝对差中位数只有 0.005。

应当选择两种彼此自洽的配对方案之一。要么将引擎设为 raw 模式，使两边都在全词表口径下对齐；要么在 Miles 中同时通过 `--rollout-top-p` 和 `--rollout-top-k` 开启采样重放，使两边都在保留集合口径下对齐。验证依据就是第 0 步的差值：使用 raw 模式后它会回到 0.0148 到 0.0157 区间内，使用重放后则会落在 0.0136 附近，这正是手册记录的 top-p 运行第 0 步数值。之后继续在每一步监控该差值，因为后续如果出现逐步扩大的差值，则说明更新后的权重未能送达引擎，那是另一类故障。

## Wrong turns

- "新引擎的内核变差了，换回旧引擎。" 在 raw 模式下，新引擎与 float32 参考值的绝对差中位数只有 0.005，与旧引擎的 0.0066 大致相当。差值暴涨来自标志所选的口径定义。
- "开启确定性推理。" 它只能让引擎重复输出相同结果并耗费采样时间，并不会改变返回值的定义，偏移量依然存在。
- "差值是个常数，在训练器里减掉就行。" 偏移量是每个词元各自保留概率质量的负对数，它在词元间分布离散，其中 74% 到 79% 的词元保留质量低于 0.99。减去一个常数会在每个词元上留下同向的系统性偏差。
- "把 top-p 调低让采样更集中，差值就会稳定下来。" 更小的保留质量只会让它的负对数变得更大，偏移反而会加剧。
- "在第一款引擎上设置原始对数概率变量就能解决所有问题。" 在温度为 1 时，这个变量在探针测试中没有改变任何数值。它只在你以非 1 温度采样而训练器按温度 1 打分时才起作用，那属于另一种不匹配。

## Generalize

两个系统在比较同一个数字之前，必须先就它的定义达成一致。会做截断和重归一化的采样器改变了「对数概率」的定义，而这种改变对每个词元都是单向偏差，绝非噪声。在解读两端之间的差值之前，先用你自己计算的统一参考值分别探测每一端，并确保两端始终处于采样器的同一侧，要么都在截断前，要么都在截断后。

## Taught in

Miles 手册在[降低对数概率差值页面](../../../manuals/miles-101/sections/4-4-lower-the-logprob-gap.md)中推导了该偏移并实测了采样重放，在[第一步检查页面](../../../manuals/miles-101/sections/5-2-check-the-first-step.md)中给出了第 0 步区间，vLLM 手册在[RL 采样引擎页面](../../../manuals/vllm-101/sections/3-9-use-vllm-as-an-rl-rollout-engine.md)中解释了两种返回模式，而 SGLang 手册则在[对数概率页面](../../../manuals/sglang-101/sections/4-6-deterministic-inference-and-logprobs.md)中说明了受温度缩放的返回值。
