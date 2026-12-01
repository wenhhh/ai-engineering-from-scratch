---
id: kv-bytes-per-token
title: 从模型配置估算每个词元的 KV 字节数
card: gpu-memory-quantization
kind: estimate
level: 2
roles: [inference-engineer, applied-ai-engineer]
rounds: [screen, ml-depth]
tags: [kv-cache, bytes-per-token, grouped-query-attention, mla, capacity]
minutes: 8
lessons: []
manuals: [vllm-101#s-count-the-memory-before-you-pick-a-gpu, sglang-101#s-kv-bytes-per-token-and-the-kv-pool, sglang-101#s-quantization]
practice: []
cheatsheet: []
related: []
updated: 2026-11-03
---

给你两份模型配置。模型 A：36 层、8 个 KV 头、头维度 128。模型 B：48 层、4 个 KV 头、头维度 128，且参数量几乎是前者的四倍。请估算两者在 BF16 下每个词元的 KV 缓存字节数，说明在相同大小的 KV 缓存池中哪一个能容纳更多用户，并解释如果参数量误导了你的判断，原因是什么。

## Short answer

每个词元的 KV 字节数等于 2 乘以层数乘以 KV 头数乘以头维度再乘以单值字节数，其中的 2 代表键和值两份张量。模型 A（即 Qwen/Qwen3-8B）占用 2 x 36 x 8 x 128 x 2 字节，等于每词元 144 KiB；模型 B（即 Qwen/Qwen3-30B-A3B）占用 2 x 48 x 4 x 128 x 2 字节，等于 98,304 字节即 96 KiB。更大的模型单词元缓存开销反而更低，因此在同样大的缓存池中能装下更多用户，因为决定开销的是 KV 头数和层数，而不是参数量。不过在单张卡上，大模型还需要近四倍的权重显存，因此留给缓存池的总空间更小，总用户数反而可能更少。

## Full answer

### 公式与启动日志核对

```text
KV bytes per token = 2 x layers x KV heads x head size x bytes per value
```

前三个数字可以直接从模型配置中的 `num_hidden_layers`、`num_key_value_heads` 和 `head_dim` 读取。在 BF16 下每个值占 2 字节；启用 FP8 缓存后占 1 字节。SGLang 会在启动时打印计算结果。以 Qwen3-0.6B 为例，日志显示 `bytes_per_slot=114688`，缓存池日志行也列出了全部项：28 层、8 个 KV 头、头维度 128 以及 bfloat16。乘积为 2 x 28 x 8 x 128 x 2，恰好等于 114,688 字节即 112 KiB，公式与日志精确到字节完全一致。

### 用公开配置做同样计算

| 模型 | 注意力结构 | BF16 单词元字节数 | 单卡分配 |
|---|---|---|---|
| Qwen3-0.6B | GQA，28 层，8 个 KV 头 | 112 KiB | 单 GPU 上 112 KiB |
| Qwen3-8B | GQA，36 层，8 个 KV 头 | 144 KiB | 单 GPU 上 144 KiB |
| Qwen3-30B-A3B | GQA，48 层，4 个 KV 头 | 96 KiB | 单 GPU 上 96 KiB |
| Llama-3.1-8B | GQA，32 层，8 个 KV 头 | 128 KiB | 单 GPU 上 128 KiB |
| Llama-3.1-70B | GQA，80 层，8 个 KV 头 | 320 KiB | 8 路张量并行下每卡 40 KiB |
| DeepSeek-V3 | MLA，61 层，潜在维度 512 加 64 | 68.6 KiB | 每张 GPU 上均为 68.6 KiB |

有两个结果常让人意外。第一，一个 0.6B 模型的单词元缓存开销几乎和 8B 模型一样高。第二，在 Llama-3.1-8B 上进行一段 100,000 词元的对话，需要占用的 KV 缓存高达 12.2 GiB，已经接近权重本身的体积。

### 为什么参数量会带来误导

在分组查询注意力中，多个查询头共享一对键值头，因此现代模型的 KV 头数远少于注意力头数，而 KV 头数是独立的设计选择，并不跟随总参数量变化。混合专家模型的权重几乎是 8B 稠密模型的四倍，但每词元缓存字节数只有后者的三分之二。

多头潜在注意力（MLA）不为每个头分别存储键和值，而是为每个词元存储一个压缩后的潜在向量。它单词元体积很小，但张量并行的每个秩都会保存完整潜在向量，因此通过张量并行增加 GPU 并不会增加可容纳的总词元数。

### 把字节数换算成缓存池容量

推理引擎会把加载权重和启动性能分析后剩余的内存交给缓存。在 GB10 上运行 30B 模型时，31.32 GiB 的 KV 内存按每词元 96 KiB 可容纳约 342,000 个词元。在 L4 上运行 Qwen3-8B 时，24,096 个词元的缓存池按 144 KiB 算相当于 3.31 GiB。用缓存池容量除以单个用户持有的上下文（提示词加输出），即可得出能同时服务的用户数。FP8 缓存会将单词元字节减半：对 30B 模型而言每词元从 98,304 字节降为 49,152 字节，再叠加 FP8 权重后，GB10 上的缓存池从 227,243 个词元扩大到了 1,083,008 个词元。

### 从日志哪里读取

vLLM 会打印 `Available KV cache memory` 以及满长度下的 `GPU KV cache size` 最大并发度。SGLang 会打印 `bytes_per_slot` 或带有词元总数的 `KV Cache is allocated` 行，而 `max_total_num_tokens` 就是整个计算的最终结果。在制定容量方案前，先核对计算值与日志是否一致。

## Follow-ups

- **Level 2:** Qwen3-0.6B 有 28 层和 8 个 KV 头，头维度为 128。单个词元占用多少开销，日志里又是怎么写的？ Expected: 2 x 28 x 8 x 128 x 2 字节，即 114,688 字节或 112 KiB；启动日志打印了 bytes_per_slot=114688，公式与日志精确到字节吻合。
- **Level 3:** 一个 80 层、8 个 KV 头的稠密 70B 模型通过张量并行切分到 8 张 GPU 上。每张 GPU 为每个词元保存多少数据？ Expected: 总计 320 KiB，每张 GPU 上占 40 KiB，因为张量并行会把 KV 头均分到各个秩上。
- **Level 4:** 为什么同样的切分方式帮不到潜在注意力模型？ Expected: 该注意力机制为每个词元保存一个压缩潜在向量，61 层模型约 68.6 KiB，无法按头拆开；每个秩都存完整潜在向量，八张 GPU 只是保存八份副本而不会增加词元数。

## Wrong answers

- "模型越大，每个词元需要的 KV 缓存就一定越多。" 决定开销的是层数和 KV 头数；30B 专家模型每词元仅占 96 KiB，而 8B 稠密模型要占 144 KiB。
- "小模型只需要很小的缓存。" Qwen3-0.6B 每词元占用 112 KiB，几乎和 8B 模型一样多，因为它同样有 28 层和 8 个 KV 头。
- "张量并行总能增加 KV 容量。" 它能切分分组查询模型的 KV 头，但潜在注意力模型会在每个秩上保存完整潜在向量，增加秩数并不会增加可用词元。
- "拿显存总大小减去权重就能算出缓存空间。" 引擎还要保留启动分析缓冲区和计算图内存；应直接读取启动日志中的可用 KV 内存与缓存池大小，再除以单词元字节数。

## Taught in

[选 GPU 前先算清内存](../../../manuals/vllm-101/sections/2-1-count-the-memory-before-you-pick-a-gpu.md)和[KV 缓存池与单词元字节数](../../../manuals/sglang-101/sections/3-1-kv-bytes-per-token-and-the-kv-pool.md)推导了该公式并与日志进行了核对，[SGLang 量化章节](../../../manuals/sglang-101/sections/4-3-quantization.md)则通过 FP8 将其减半。
