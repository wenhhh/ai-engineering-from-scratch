---
id: block-parameter-count
title: 手算一个解码器堆叠的总参数量
card: transformers
kind: estimate
level: 3
roles: [inference-engineer, applied-ai-engineer, ai-data-engineer]
rounds: [ml-depth, screen]
tags: [parameter-count, feed-forward, swiglu, embeddings, estimation]
minutes: 10
lessons: [phases/07-transformers-deep-dive/05-full-transformer]
manuals: []
practice: []
cheatsheet: [transformers-attention]
related: [transformers/residual-stream-and-dropout]
updated: 2026-11-03
---

手算一个解码器架构的参数量：模型宽度 4096、32 层、采用扩展系数为 2.6 的 SwiGLU 前馈网络，再加上词表大小 128K 的非共享嵌入层和输出头。最终总数落在哪里？为什么公开同量级模型的实际参数量略有差异？

## Short answer

在每个解码器块内部，注意力层的四个投影矩阵共占用 `4 d^2`，SwiGLU 占 `3 d (r d)` 即约 `3 r d^2`。代入给定宽度和扩展系数，每块约为 67M 加 131M 即约 198M，32 个块合计约 6.3B。再加上非共享的嵌入层和输出头约 1B，总参数量落在 8B 附近。公开真实模型会采用分组查询注意力缩减键值投影参数，同时把 FFN 扩展系数放大到约 3.5，从而把一部分参数从注意力挪到 FFN，使总量依然保持在相近区间。

## Full answer

### 单块参数量拆解

```text
attention:  Q, K, V, O projections, each d x d        -> 4 d^2
FFN:        three matrices of d x (r d)               -> 3 r d^2
norms:      two vectors of length d                   -> negligible
```

代入 `d = 4096` 与 `r = 2.6`：

```text
4 * 4096^2        = about 67M
3 * 2.6 * 4096^2  = about 131M
per block         = about 198M
32 blocks         = about 6.3B
```

### 嵌入与输出头

非共享权重模型包含一个形状为 `(vocab, d)` 的词元嵌入表和一个等大的输出线性头。在 128K 乘以 4096 下，这一对矩阵合计贡献约 1B 参数；若共享权重则省去一半。

### 为什么公开模型数字略有不同

两项常见架构微调在不大幅改变总参数的前提下调整了内部占比：

1. **分组查询注意力（GQA）：** 键和值投影从 `d` 映射到 `n_kv_heads * d_head`，而不是完整映射到 `d`，因此注意力参数少于 `4 d^2`。
2. **更宽的前馈网络：** 公开代表模型使用了约 3.5 的扩展系数，使 FFN 容纳比上式 `3 * 2.6 * d^2` 更多的参数。

最终总和依然落在 8B 左右，且在两个版本中 FFN 都占据了每个块大约三分之二的参数量。

### 手算参数量的工程用途

用来估算特定精度下权重的显存占用、反推单卡留给 KV 缓存的显存上限，并在配置文件或模型卡数据不对劲时一眼看出异常。

## Follow-ups

- **Level 2:** 为什么归一化层的参数在这里可以忽略不计？ Expected: 每个归一化层只有一两个长度为 d 的向量，区区几千个参数在动辄数千万的矩阵面前微不足道。
- **Level 3:** 分组查询注意力是如何改变单块参数量的？ Expected: K 和 V 投影矩阵缩水为 `d` 乘以 `n_kv_heads * d_head`，因此注意力总参数小于 `4 d^2`。
- **Level 3:** 为什么双矩阵 4 倍扩展的传统 FFN 与三矩阵约 2.6 倍扩展的 SwiGLU 参数量相当？ Expected: `2 * 4 d^2 = 8 d^2`，而 `3 * 2.6 d^2` 同样约等于 `8 d^2`；现代块在守住总参数预算的同时升级了激活结构。
- **Level 4:** 团队决定把输入嵌入和输出头权重绑在一起共享，参数量会怎么变？上线前要核查什么？ Expected: 原先约 1B 的嵌入加输出头参数会少掉一半；核查输出 Logits 确实乘以嵌入矩阵的转置，并在评估上确认质量未受影响。

## Wrong answers

- "序列越长，模型参数量就越大。" 没有任何权重矩阵的维度依赖序列长度；长度只放大激活值显存与计算量，不改变参数量。
- "嵌入层参数微不足道，估算时可以忽略。" 在 128K 乘 4096 的配置下它高达约 1B，超过整网十分之一。
- "注意力层才是参数最多的大头。" 实际上每个块里大约三分之二的参数都在 FFN 中。

## Taught in

课程 [完整 Transformer](../../../phases/07-transformers-deep-dive/05-full-transformer/) 完成了这一手算过程并解释了公开模型的配置差异。
