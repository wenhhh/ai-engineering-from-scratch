---
id: gqa-mla-cache-tradeoff
title: 为 70B 解码器选型注意力机制变体
card: transformers
kind: tradeoff
level: 2
roles: [inference-engineer, applied-ai-engineer]
rounds: [ml-depth, system-design]
tags: [grouped-query-attention, multi-query-attention, latent-attention, kv-cache]
minutes: 10
lessons: [phases/07-transformers-deep-dive/03-multi-head-attention, phases/07-transformers-deep-dive/12-kv-cache-flash-attention]
manuals: []
practice: [grouped-query-attention]
cheatsheet: [attention-variants]
related: [transformers/heads-are-nearly-free, inference-serving/kv-pool-users-fit]
updated: 2026-11-03
---

你正在为一个新的 70B 量级解码器挑选注意力变体：完整多头注意力（MHA）、多查询注意力（MQA）、分组查询注意力（GQA），还是带压缩潜在表示的多头潜在注意力（MLA）。它们各自如何影响解码期每个词元的显存开销？又分别让你付出了什么代价？

## Short answer

四者保留完全相同数量的查询头（Q），区别只在于拥有多少个键-值头（K/V），而解码期唯一需要存进缓存的恰恰只有键和值。多查询注意力让所有查询头共享唯一 1 个键值头，缓存最小但质量有一定损耗。分组查询注意力按小组配置键值头，把缓存压缩为原来的 `n_kv_heads / n_heads` 倍且几乎无损保留全量质量，因此成为当今默认选择。潜在注意力进一步把键值压缩进低秩潜在向量并在计算注意力时现场解压，以额外算力开销换取更极限的显存压缩。

## Full answer

### 四代注意力变体对比

| 变体 | 查询头数 | 键值头数 | 缓存开销 |
|---|---|---|---|
| 多头注意力（MHA） | N | N | 全量占用 |
| 多查询注意力（MQA） | N | 1 | 最小，但有质量损耗 |
| 分组查询注意力（GQA） | N | G（例如 N / 8） | 缩小为 N / G 分之一 |
| 多头潜在注意力（MLA） | N | 压缩为低秩潜在向量 | 更小，但每步增加解压计算 |

### KV 缓存里到底占了多少字节

每层每个词元的字节数为 `2 * n_kv_heads * d_head * dtype_size`，其中系数 2 代表键和值两份。历史词元的查询向量用完即弃从不存储。对于一个 80 层、头维度 128、8 个键值头的 70B 模型，在 16 位精度下每层每词元占 4096 字节，32K 上下文约占 10 GiB、128K 约占 40 GiB。如果换成 64 个键值头的完整多头注意力，缓存立刻暴涨 8 倍，32K 就要吃掉约 80 GiB，整张大卡全喂给一个请求都捉襟见肘。

### 质量保留与计算代价

分组查询保留了全部查询头，每个头依然可以提自己专属的问题，只是共享可查阅的答案集合。公开论文甚至能把已训好的多头检查点经短暂微调转为分组查询，并保留几乎完整的能力。多查询把所有查询头压到同一套答案上，损失更明显。潜在注意力则把显存压力转嫁成算力：每一步解码都必须把缓存的潜在向量投影还原成完整键和值。

### 分组查询的核心代码

唯一改动的只有键和值的投影层：它们只生成 `n_kv_heads` 个头，随后通过重复广播对齐到查询头数量：

```python
def gqa_project(X, W, n_kv_heads, n_heads):
    kv = split_heads(X @ W, n_kv_heads)
    repeat = n_heads // n_kv_heads
    return np.repeat(kv, repeat, axis=0)
```

推理缓存中只存那 `n_kv_heads` 份原始拷贝，绝不存重复展开后的副本。

### 选型落点

面向长上下文服务的 70B 解码器，小分组规模的分组查询注意力是最稳妥的默认选型；只有当显存成为卡死系统的绝对瓶颈、且你愿意支付额外算力与工程复杂度时，才上潜在注意力。

## Follow-ups

- **Level 2:** 究竟是哪几个数字决定了每个词元的缓存字节数？ Expected: 网络层数、键值头数量、单头维度以及每个数值的字节数，最后乘以 2（键和值）；模型总参数量本身并不直接进入这个公式。
- **Level 3:** 为什么多头潜在注意力在每一步生成时都要消耗更多算力？ Expected: 因为缓存里只存了压缩后的低秩潜在向量，在计算注意力打分前，每一步都必须多跑投影矩阵把它还原回完整键和值。
- **Level 3:** 能把已经训好的完整多头注意力检查点改成 GQA 吗？ Expected: 可以；GQA 原论文正是对已训检查点做均值池化转换后微调，但上线前必须在自家评估集上实测质量。
- **Level 4:** 产品希望在单张 40 GB 加速卡上以批大小 1 跑通 128K 上下文，选哪种变体？还要配合什么？ Expected: 单靠 GQA 在 128K 下就已经把 40 GB 卡填满了，必须换用潜在注意力或更低精度的键值存储类型，同时别忘了权重本身也还需要显存空间。

## Wrong answers

- "分组查询注意力减少了注意力的计算量。" 注意力分数依然要对着每个查询头算一遍，省下来的是显存里存的键值向量。
- "多查询注意力毫无代价。" 所有头共享同一份键和值会损失表达力，课程明确记录了它的质量下跌。
- "KV 缓存大小正比于模型总参数量。" 缓存严格跟随键值头数、层数、头维度和数据类型走，而与 FFN 宽度或总参数量无直接比例关系。

## Taught in

课程 [多头注意力](../../../phases/07-transformers-deep-dive/03-multi-head-attention/) 介绍了各类注意力变体与 GQA 实现代码，课程 [KV 缓存与 Flash Attention](../../../phases/07-transformers-deep-dive/12-kv-cache-flash-attention/) 演算了显存算账过程。
