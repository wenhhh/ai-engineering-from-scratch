---
id: attention-for-128k-context
title: 为单卡 128K 上下文设计注意力计算栈
card: transformers
kind: design
level: 4
roles: [inference-engineer, applied-ai-engineer]
rounds: [system-design, ml-depth]
tags: [long-context, grouped-query-attention, rope, flash-attention, kv-cache, design]
minutes: 15
lessons: [phases/07-transformers-deep-dive/03-multi-head-attention, phases/07-transformers-deep-dive/04-positional-encoding, phases/07-transformers-deep-dive/12-kv-cache-flash-attention]
manuals: []
practice: [grouped-query-attention, rope]
cheatsheet: [attention-variants, positional-encoding, inference-optimization]
related: [transformers/gqa-mla-cache-tradeoff, transformers/extend-context-past-training, transformers/flash-attention-is-exact]
updated: 2026-11-03
---

为一款全新的 70B 量级解码器设计注意力栈，要求在批大小为 1 的情况下，单张 80 GB 加速卡就能服务 128K 词元上下文。请说明注意力头布局、位置编码方案、计算内核以及将它们串联起来的内存算账。

## Short answer

必须从显存算起，因为显存决定了其他一切选择。按 8 个键值头、80 层、头维度 128、16 位精度计算，每层每词元存储的键和值占 4096 字节，还没加载任何权重时 32K 上下文就已吃掉约 10 GiB、128K 吃掉约 40 GiB。因此头布局必须采用分组查询注意力（GQA）或潜在注意力（MLA），KV 缓存降为 FP8 以减半字节数，位置方案采用可缩放基频的旋转位置编码以无需位置表直达 128K，计算内核则选用分块内核避免 N 乘 N 分数矩阵落盘主存。再算一笔账：16 位精度下仅 70B 权重本身就超过了 80 GB 显存，所以权重还必须采用 4 位量化，才能给缓存和激活值留出空间。

## Full answer

### 注意力头布局

这一规模下若用满 64 个键值头的普通多头注意力，缓存占用会暴涨 8 倍，32K 上下文就要约 80 GiB，直接撑爆整张卡。8 个键值头的分组查询注意力是生产默认值，能保留几乎完整的能力；如果显存还是装不下，潜在注意力可以把键值压缩进低秩潜在向量，每步用额外浮点计算换回显存。无论哪种方案，查询头都保留 64 个、头维度 128。

### 显存算账明细

```text
per token per layer = 2 * n_kv_heads * d_head * bytes
                    = 2 * 8 * 128 * 2 = 4096 bytes (4 KiB)
32K context         = about 10 GiB
128K context        = about 40 GiB
```

把缓存换成 FP8 后，128K 缓存占用立刻减半。接下来算权重：16 位下 70B 参数需要每参数 2 字节，根本塞不进 80 GB 卡；就算降到 8 位，权重依然会吃掉绝大部分显存；唯有 4 位权重类型才能在 128K 下为 FP8 缓存和激活留出余量。注意题目限定了批大小为 1，每增加一个并发请求就要再多一份缓存。

### 位置编码方案

对查询和键做旋转位置编码（RoPE），并借助 NTK 感知缩放或 YaRN 为目标长度放大基频（base）。它不增加任何参数、天然编码相对距离，课程提到的代表模型家族正是靠它从 8K 扩展到了 128K。可学习位置表光是 128K 行就受死限于表长；线性偏置注意力（ALiBi）在训练期外推性也很强，但旋转编码旋钮更简洁且生态支持更成熟。

### 计算内核

从约 2K 词元起注意力就沦为访存受限，到了 128K 时分块计算内核（如 Flash Attention）不再是可选项而是必选项。推理端选用硬件支持的最新分块版本并按需开启 FP8，训练端则保留带完整反向传播的版本。

### 拍板上线前必须实测的三项指标

1. 长上下文微调后，同时测量目标长度与原始短长度上的困惑度（Perplexity）。
2. 128K 下加载量化权重、缓存与激活后的峰值显存，以及 4 位量化带来的质量损耗。
3. 对比 128K 与 8K 下的单词元耗时，确认内核与缓存随长度线性扩展。

## Follow-ups

- **Level 3:** 为什么不直接选用外推能力很强的线性偏置注意力（ALiBi）？ Expected: 对全新从零训练的模型来说它是合理备选，但旋转位置编码拥有成熟的长上下文缩放工具链与可调基频，而且两种方案一旦训完都无法中途互换。
- **Level 4:** 后来产品要求在 128K 上支持批大小为 8，需要改什么？ Expected: 缓存直接乘以 8，必须换用潜在注意力、更低位宽缓存类型、缩减最大长度或增加加速卡数量；权重占用不变。
- **Level 4:** 分组查询注意力是从零训练，还是从多头检查点转换？ Expected: 新模型直接从零训练；对已有检查点可以转换后再跑微调，并重新验收质量。
- **Level 4:** Flash Attention 在长上下文里帮不上什么忙？ Expected: 它消除了 N 乘 N 分数矩阵的显存读写，但并没有缩小 KV 缓存本身，缓存依然随上下文线性膨胀并在 128K 时主导显存。

## Wrong answers

- "为了质量坚持用完整多头注意力，现在显存很便宜。" 128K 下光完整 KV 缓存本身就已经超出单卡容量。
- "正弦位置公式能算到任意长度，所以位置编码已经天然解决了。" 公式虽然算得出来，但模型训练时从未见过那些高相位角，实践证明必须靠旋转加基频缩放才能站稳 128K。
- "对质量敏感的模型要关闭分块内核，因为它会改变输出。" 分块内核在数学上等价，误差仅在 16 位累加顺序的末位舍入，它是让长上下文算得起的唯一方式。

## Taught in

课程 [多头注意力](../../../phases/07-transformers-deep-dive/03-multi-head-attention/) 给出了注意力头变体，课程 [位置编码](../../../phases/07-transformers-deep-dive/04-positional-encoding/) 给出了长上下文缩放技巧，课程 [KV 缓存与 Flash Attention](../../../phases/07-transformers-deep-dive/12-kv-cache-flash-attention/) 完成了显存算账。
