---
id: one-token-budget-per-step
title: 单步统一词元预算替代两阶段调度
card: inference-serving
kind: concept
level: 2
roles: [inference-engineer]
rounds: [ml-depth, system-design]
tags: [continuous-batching, chunked-prefill, token-budget, scheduler]
minutes: 8
lessons: [phases/17-infrastructure-and-production/04-vllm-serving-internals]
manuals: [vllm-101#s-why-one-token-budget-replaces-a-prefill-phase, vllm-101#s-keep-long-prompts-from-stalling-short-ones]
practice: []
cheatsheet: []
related: []
updated: 2026-11-03
---

大多数对连续批处理（Continuous Batching）的解释都会把推理描述成在 GPU 上轮流执行的预填充（Prefill）阶段和解码（Decode）阶段。请说明 vLLM 调度器在单步中实际是怎么做的。在这种设计下分块预填充（Chunked Prefill）是如何自然产生的，控制它的参数值又该在哪里查看？

## Short answer

调度器对每个请求只问同一个问题：它还有多少个词元需要计算？每一步都有一个由 `--max-num-batched-tokens` 设定的词元总预算，正在运行中的请求优先拿走自己下一个词元所需的预算，等待中的提示词则填满剩余的预算，因此一条长提示词会自动拆分成多个步骤完成，分块预填充完全不需要额外机制。

## Full answer

### 对每个请求一视同仁的问题

新请求需要计算它的全部提示词词元。运行中的请求每步需要 1 个词元（若开启推测解码则更多）。代码里根本不存在预填充阶段和解码阶段，只有每个请求“尚待计算的词元数”。

### 单步内部的分配顺序

1. 每个正在运行的请求先拿走它所需的词元数，直到用完预算。
2. 只要预算和缓存空间还有余量，就准入等待中的请求。`--max-num-seqs` 限制同时运行的请求总数。

一条放不进剩余预算的提示词会在这一步先算一部分，剩下的留到后续步骤。这就是分块预填充，由于单步预算设计本身就天然支持这种拆解，因此它默认就是开启的。

### 默认预算取决于 vLLM 读取到的显存大小

| vLLM 读取到的 GPU 显存 | `vllm serve` 默认预算 | `LLM` 类默认预算 | 两者通用的 `--max-num-seqs` |
|---|---|---|---|
| 160 GiB 及以上 | 16,384 | 16,384 | 1,024 |
| 70 GiB 及以上（非 A100） | 8,192 | 16,384 | 1,024 |
| 更小或未知 | 2,048 | 8,192 | 256 |

手册测试的那台统一内存机器拥有 121.69 GiB 由 CPU 与 GPU 共享的内存，日志里依然显示 2,048（即小显存或未知显存对应的默认值）。调整预算前，务必先查看服务器实际采用的值。在 0.31.0 版本中，日志不会用这个参数名单独打印预算，请在引擎配置行中查找 `compile_ranges_endpoints`，该列表里最大的数字就是单步词元预算。

### 为什么解码优先

正在运行的请求排在前面，是为了保证已经看到流式输出的用户能够继续流畅地看到下文。新来的提示词只能等待剩余预算。预算越小，输出流越平滑；预算越大，长提示词的首词元时间越快。较小的默认值 2,048 正是倾向于保障流式体验的选择。

### 为什么只用一个统一预算

用一个预算统筹所有计算让调度器极其简洁。前缀缓存只是减少了待计算的词元数。推测解码只是增加了运行中请求每步需要的词元数。同一个循环就能服务全部场景。它的代价是，单靠这一个数字来权衡首词元速度和输出流平顺度，很难在所有负载下都达到最优。

课程里的教学版调度器采用了固定的 512 词元分块大小。而 0.31.0 版本的真实引擎没有独立的分块大小参数：每一块的大小就是这一步预算扣完解码后剩下的余量。

## Follow-ups

- **Level 2:** 前缀缓存已开启，一个 2,048 词元提示词的请求在缓存里命中了 1,024 个词元。调度器会为它记多少待计算词元？ Expected: 还有 1,024 个词元需要计算；缓存只是减少了计数，同一套调度循环照常服务这个请求。
- **Level 3:** 一台拥有 121.69 GiB 统一内存的服务器在日志里却记录了 2,048 的预算，为什么不是 8,192？ Expected: 默认值取决于 vLLM 读取到的显存容量，而统一内存机器会被识别为小显存或未知显存，因此落到了较小的默认值；调整前应先检查日志里的 compile_ranges_endpoints。
- **Level 4:** 开启带三个草稿词元的推测解码后，预算规则会怎么变？ Expected: 规则不变；只是运行中的请求每步需要的词元数超过了一个，因此它的计数上升，预算依然按相同优先级顺序分配。

## Wrong answers

- "分块预填充是一个需要手动开启的功能开关。" 它由词元预算机制自然衍生：一步放不下的提示词先算一部分、剩下的留给后续步骤，因此它默认开启且没有单独的机制。
- "新提示词排在最前面，这样首词元才快。" 正在运行的请求先拿走自己的词元，以保证已经开始看输出的用户不卡顿；新提示词只能使用剩余预算。
- "所有 GPU 上的默认预算都是 2,048。" 它取决于 vLLM 读取到的显存：70 GiB 以下为 2,048，70 GiB 及以上为 8,192，160 GiB 及以上为 16,384，且离线 LLM 类的默认值更大。

## Taught in

[为何单步词元预算取代了预填充阶段](../../../manuals/vllm-101/sections/8-2-why-one-token-budget-replaces-a-prefill-phase.md)与[防止长提示词阻塞短提示词](../../../manuals/vllm-101/sections/3-3-keep-long-prompts-from-stalling-short-ones.md)讲解了调度规则与默认值，[推理引擎内部原理课程](../../../phases/17-infrastructure-and-production/04-vllm-serving-internals/docs/en.md)实现了一个教学版调度器。
