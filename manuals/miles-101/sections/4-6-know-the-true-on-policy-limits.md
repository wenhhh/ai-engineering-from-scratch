# 检查你的 GPU 能否运行 True On-Policy 模式

> True on-policy 模式能让训练器与引擎做到逐比特完全一致，但前提是你的模型和 GPU 都落在它的契约范围内。

true on-policy 模式承诺让训练器与引擎之间的概率差精确等于 0。但在我们的 GB10 上它根本无法启动，而且任务当时也没有主动报错退出。

学完本节后，你可以在规划 true on-policy 运行之前，先核对自己的 GPU 和模型是否符合条件。

## 启动前先核对契约条件 {#s-know-the-true-on-policy-limits-check-the-contract-before-you-start}

我们核查的 Miles 版本只提供一份 true on-policy 契约，覆盖稠密 Qwen3 模型：Qwen3-0.6B 以及三个 Qwen3-4B 变体。同时，引擎的注意力后端与训练器的注意力实现都必须使用 FlashAttention 3。

FlashAttention 3 是面向 Hopper 架构 GPU 构建的，引擎启动检查只接受算力版本（compute capability）在 8.0 到 9.0 之间的显卡，并会拒绝更新架构的 GPU。因此在规划运行前请先确认两件事：

1. 你的 GPU 是 Hopper 架构，例如 H100 或 H200。
2. 你的模型落在支持契约列表中。

只要有一项不符合，true on-policy 模式就无法启动。

## 在其他 GPU 上会发生什么 {#s-know-the-true-on-policy-limits-what-happens-on-another-gpu}

我们的 GB10 属于 Blackwell 架构，算力版本为 12.1，结果引擎在启动阶段直接退出：

```listing
title: FlashAttention 3 拒绝在 GB10 上运行
source: capture/gpu/out-gb10/engine-died-503.log
lang: text
note: true on-policy 运行中引擎最先打印的两行日志。
---
[2026-10-17 21:03:03] Enable deterministic inference because of legacy rl_on_policy_target.
AssertionError: FlashAttention v3 Backend requires SM>=80 and SM<=90. Please use `--attention-backend flashinfer`.
```

训练器并未退出，而是持续向已崩溃的引擎发送了一个小时请求。[第 1.2 节](#s-add-a-watchdog)展示了这一事故经过以及能及时终止任务的看门狗脚本。

报错信息提示改用 FlashInfer，但在 true on-policy 模式下不要采纳这个建议——因为该模式的契约要求两侧都运行 FlashAttention 3；换用 FlashInfer 后，你跑起来的只是一次普通训练，而不是逐比特对齐的运行。

## 契约之外的替代做法 {#s-know-the-true-on-policy-limits-what-to-use-instead}

如果硬件或模型不在契约内，请重点监控对数概率差，并在可控环节尽量压低它：

- [第 4.4 节](#s-lower-the-logprob-gap)消除 top-p 与 top-k 采样引入的那部分差值。
- [第 4.5 节](#s-use-deterministic-inference)让引擎自身输出可复现，便于做对照实验。
- [第 5.2 节](#s-check-the-first-step)核查第 0 步的差值是否落在健康区间内。

在我们的 GB10 上，所有未设 top-p 与 top-k 且跑通的 Qwen3-0.6B 运行，每一步的对数概率差都落在 0.0136 至 0.0164 之间——这就是这套环境下的参照基线。

```takeaways
- 规划 true on-policy 模式前，先核对 GPU 架构代际与支持的模型列表。
- 务必同时挂上看门狗，因为引擎启动失败不会自动终止整个任务。
- 超出契约范围时，持续监控对数概率差并消减采样器带来的偏差。
```

Sources: capture/gpu/out-gb10/engine-died-503.log; capture/gpu/summary/miles-gb10-lab.json (logprob_abs_diff per run); Miles true on-policy 契约与模型配置（main 08752a12）。
