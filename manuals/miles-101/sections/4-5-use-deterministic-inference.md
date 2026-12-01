# 了解确定性推理能解决什么问题

> 确定性推理能让引擎每次复现完全相同的输出，但不能让引擎的计算结果与训练器一致。

我们曾打开确定性推理，试图把训练器与引擎之间的对数概率差彻底抹平。结果差值纹丝不动；真正发生的变化，是相同随机种子下的两次运行在第 0 步产生了完全一模一样的 rollout。

学完本节后，你可以判断什么时候值得为确定性推理付出额外耗时代价。

**实测结果：**无论是否开启确定性推理，中位对数概率差都稳定在 0.0151 至 0.0153 之间。两次确定性运行在第 0 步精确复现了同一批 rollout。

## 开启确定性推理 {#s-use-deterministic-inference-turn-it-on}

通过 `MILES_EXTRA_ARGS` 为[第 1.1 节](#s-run-grpo-on-one-gpu)的运行添加引擎标志以及支持该模式的注意力后端：

```bash
-e MILES_EXTRA_ARGS="--sglang-enable-deterministic-inference --sglang-attention-backend triton"
```

启动脚本也会读取 `MILES_SGLANG_ATTENTION`，但仅在启用 `MILES_TRUE_ON_POLICY=1` 的 true on-policy 模式下生效；普通运行中该环境变量不起任何作用。

在我们的 GB10 上，`triton` 和 `flashinfer` 都能配合该标志正常启动。开启后引擎还会自动切换采样器并在日志中打印提示：

```listing
title: 引擎为确定性模式切换采样器
source: capture/gpu/out-gb10/deterministic-sampler.log
lang: text
note: 分别摘自 Triton 运行与 FlashInfer 运行的一行日志。
---
[2026-10-21 13:45:36] Sampling backend is set to pytorch for deterministic inference.
[2026-10-21 14:55:18] Sampling backend is set to pytorch for deterministic inference.
```

## 对数概率差保持不变 {#s-use-deterministic-inference-the-gap-stays-the-same}

我们在 Qwen3-0.6B 上用种子 1 跑了四组 12 步对比实验：

| 运行配置 | 中位对数概率差 | 第 0 步差值 |
|---|---|---|
| 默认引擎 | 0.01526 | 0.015271 |
| 确定性推理，Triton | 0.01518 | 0.015404 |
| 确定性推理，FlashInfer | 0.01520 | 0.015320 |
| 确定性推理，Triton（第二次重复） | 0.01515 | 0.015404 |

**我们实测**无论是否开启确定性推理，对数概率差几乎完全相同——四个中位数相互差距均在 0.0002 以内。

这进一步说明差值根源在于计算内核不同：两侧本来就在用不同的算子实现。确定性推理保证的是无论周围批处理请求如何变化，引擎对同一输入始终给出相同结果；它并不能让引擎按训练器的方式做浮点运算。

## 第一步可以精确复现 {#s-use-deterministic-inference-the-first-step-repeats}

两次 Triton 确定性运行在第 0 步给出了小数点后六位完全一致的差值：0.015404；从第 1 步开始两者才逐渐分岔。

这是因为引擎本身复现了输出，但训练器大概率没有——这几组实验并未开启训练器的确定性模式，因此首次参数更新后的权重在两次运行间可能略有不同。我们尚未测试同时开启训练器确定性标志的效果。

因此，当你需要复现一次实验（例如用同一批样本测试不同的奖励函数）时，适合开启确定性推理；但不要指望用它缩小对数概率差。

```figure
id: fig-4-5
kind: chart
title: 确定性推理可复现第 0 步，但概率差依旧存在
claim: 两次确定性 Triton 运行在第 0 步给出了完全相同的差值，且四组运行的差值均维持在 0.015 附近。
caption: 种子 1 下四组 12 步运行的逐 step 对数概率差。
```

## 额外的时间成本 {#s-use-deterministic-inference-the-cost}

确定性内核运行更慢。四组运行共有四步（第 0、1、4、10 步）均未触发热保护暂停。在这四步上，默认引擎的 rollout 中位耗时为 56.5 秒（[第 5.3 节](#s-repeat-a-run)中同一默认运行的 6 个纯净步中位数为 59.1 秒），而在回答长度相近的情况下，三组确定性运行的 rollout 中位耗时均达到 79.1 至 82.0 秒。

也就是说 rollout 耗时增加了 40% 至 45%。但这一数字仅来自承受温控暂停的单一 GPU 上每种配置各跑一次的结果，请将其视为未经多种子确认的参考值——在长跑默认开启之前，先在自己的 GPU 上实测一次开销。

```takeaways
- 需要复现实验时再开启确定性推理。
- 不要用确定性推理来缩小与训练器之间的对数概率差。
- 开启前先在自己的 GPU 上实测它增加的 rollout 耗时。
```

Sources: capture/gpu/miles_grpo.py; capture/gpu/summary/miles-gb10-lab.json (runs.e6a-base, runs.e6b-det-triton, runs.e6c-det-flashinfer, runs.e6d-det-triton-repeat, median_unpaused); capture/gpu/out-gb10/deterministic-sampler.log; capture/gpu/out-gb10/engine-settings.txt; capture/gpu/out-gb10/unpaused-timing.txt（启动脚本、实验汇总与实测日志）。
