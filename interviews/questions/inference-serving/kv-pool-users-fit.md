---
id: kv-pool-users-fit
title: KV 缓存池能容纳多少并发用户
card: inference-serving
kind: estimate
level: 2
roles: [inference-engineer, applied-ai-engineer, forward-deployed-ai-engineer]
rounds: [screen, system-design]
tags: [kv-cache, gpu-memory, capacity, max-model-len]
minutes: 10
lessons: [phases/07-transformers-deep-dive/12-kv-cache-flash-attention]
manuals: [vllm-101#s-count-the-memory-before-you-pick-a-gpu]
practice: []
cheatsheet: [serving-engines-compared]
related: [inference-serving/goodput-sets-the-cap]
updated: 2026-11-03
---

你在单张 GPU 上部署 `Qwen/Qwen3-8B`，最大模型长度设为 8,192 个词元。启动时服务器打印出的最大并发度是 2.94，一位经理解读后问你这张卡是不是只能同时服务三名用户。你的用户每次发送约 512 个提示词词元并获得约 128 个回复词元。你会如何回答？

## Short answer

启动日志里的数字假设每个用户都填满了全部最大模型长度，而真实用户实际占用的上下文少得多。正确的做法是先算出单个词元的 KV 字节数，用 KV 缓存池总容量除以它，再除以单个用户实际持有的上下文长度。在 vLLM 手册测试的 L4 上，24,096 个词元的缓存池在每人 640 个词元的场景下可以同时容纳 37 名用户。

## Full answer

### 单个词元的字节数

运行中请求的每个词元都会把键（Key）和值（Value）保留在 GPU 显存中，直到请求结束：

```text
KV bytes per token = layers x KV heads x head size x 2 x bytes per value
```

其中的系数 2 代表键和值两份张量。`Qwen/Qwen3-8B` 有 36 层、8 个 KV 头，每个头的维度为 128。在 BF16 下每个数值占 2 字节，因此一个词元占用 144 KiB。决定这一数值的是 KV 头数，而不是模型参数量：`Qwen/Qwen3-30B-A3B-Instruct-2507` 权重更大，但每个词元只占 96 KiB。

### 从字节数到用户数

服务器会把加载模型权重和启动显存画像之后剩余的显存交给 KV 缓存。日志中的缓存池一行直接给出了以词元为单位的总容量：

```text
GPU KV cache size: 24,096 tokens, Maximum concurrency for 8,192 tokens per request: 2.94x
```

2.94 是把缓存池除以完整的 8,192 个词元算出来的。如果一名用户发送 512 个提示词词元并生成 128 个输出词元，在回答结束时总共持有 640 个词元。同一个缓存池就能容纳 37 名这样的用户。在压测扫描期间，日志记录到了 40 个同时运行的请求且缓存使用率达到 99.5%，因为刚起步、还没生成完的请求占用的词元更少。

### 如果算下来还是太小该改什么

1. 把最大模型长度调低到用户实际会发送的最长上下文。这样可以防止个别超长请求一下子吞掉大片缓存池。在这里它不会直接增加并发用户数，因为缓存池总大小没变。
2. 改用 FP8 KV 缓存。它能把每个词元占用的字节数减半。
3. 使用 FP8 权重，为 KV 缓存腾出更多显存空间。
4. 换用显存更大的 GPU，或者把模型拆分到多张 GPU 上。

## Follow-ups

- **Level 2:** 如果一个请求需要的显存块超过了当前空闲块数，会发生什么？ Expected: 新请求会在队列中等待。正在运行的请求在需要新块却无块可用时会被中止抢占，并在之后重新计算。
- **Level 2:** 为什么那个混合专家模型每词元占用的 KV 显存反而比稠密模型更少？ Expected: 它的 KV 头数更少，而决定每词元字节数的是 KV 头数，不是权重大小。
- **Level 3:** 服务器启动后怎么核对自己的估算？ Expected: 查看启动日志中的显存占用行与缓存池行，并将其与根据模型配置算出的理论值对比。
- **Level 3:** 使用 FP8 KV 缓存有什么代价？ Expected: 可能带来输出质量下降，因此上线前必须用自己的评测集进行实测验证。

## Wrong answers

- "直接用 GPU 显存除以模型大小就行。" 模型权重只是其中一部分，能容纳多少用户取决于剩余的 KV 缓存池以及每个用户持有的上下文长度。
- "日志里的最大并发度就是能服务的用户上限。" 它假设所有请求都占满最大模型长度，而真实用户并不会。
- "参数越多的模型，每词元占用的 KV 显存就一定越多。" 每词元字节数取决于网络层数、KV 头数和头维度。

## Taught in

[vLLM 101 选卡前的显存计算章节](../../../manuals/vllm-101/sections/2-1-count-the-memory-before-you-pick-a-gpu.md)从启动日志中核算了缓存池容量，[KV 缓存与 FlashAttention 课程](../../../phases/07-transformers-deep-dive/12-kv-cache-flash-attention/)从零构建了 KV 缓存。
