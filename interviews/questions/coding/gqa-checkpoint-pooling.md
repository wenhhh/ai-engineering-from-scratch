---
id: gqa-checkpoint-pooling
title: 将多头检查点转换为分组查询注意力头
card: coding
kind: estimate
level: 4
roles: [inference-engineer, applied-ai-engineer]
rounds: [coding, ml-depth]
tags: [gqa, kv-cache, checkpoint-conversion, memory]
minutes: 15
lessons: [phases/07-transformers-deep-dive/03-multi-head-attention]
manuals: []
practice: [grouped-query-attention]
cheatsheet: [attention-variants, inference-optimization]
related: [coding/gqa-repeat-not-tile, coding/split-heads-reshape]
updated: 2026-11-03
---

你有一个已训练好的模型，包含 64 个查询头和 64 个键与值头，现在希望以 8 个键与值头来服务它以缩小缓存。请编写将检查点中键投影按组池化的函数，说明键与值缓存内存会缩减多少倍，并解释为什么池化后的模型在可用前还需要进一步训练。

## Short answer

新投影矩阵的第 `g` 组，是对投影矩阵列维度上连续头 `g r` 到 `g r + r - 1` 取均值的结果，其中 `r` 是每组包含的查询头数。缓存只需保存 8 个头而非 64 个头的键与值，因此该内存缩小为原来的八分之一。多个头求平均得到的并不是模型原本训练过的头，所以模型质量会下降，需要一次简短的继续训练让查询头适应它们共享的新分组。

## Full answer

### 池化实现

```python
def mean_pool_kv_heads(w, n_heads, n_kv_heads):
    if n_heads % n_kv_heads:
        raise ValueError("query heads must be a multiple of kv heads")
    D, cols = w.shape
    d_head = cols // n_heads
    r = n_heads // n_kv_heads
    grouped = w.reshape(D, n_kv_heads, r, d_head)
    return grouped.mean(axis=2).reshape(D, n_kv_heads * d_head)
```

重塑形状时将分组轴放在前面、组内头轴放在后面，因为属于同一组的头在矩阵中是连续排列的列块。如果改写成 `(D, r, G, d_head)`，就会把每隔 `G` 个位置出现一次的头池化到一起，虽然最终形状没错，但分组完全错误。使用均值而不是求和，是为了让投影后键向量的量级保持在原范围附近，从而使注意力分数不至于越界。

### 内存缩减倍数

缓存会为每一层、每一个头、每一个词元存储一个键向量和一个值向量。查询头数量并不计入其中。将键与值头从 64 降到 8 会把每个词元存储的字节数除以八，这正是多头注意力课程中针对大型开源模型给出的示例。权重总量的降幅则小得多，因为查询投影和输出投影保持不变，只有键投影和值投影变小了。

### 为什么需要继续训练

查询头原本是针对各自独立的键头训练出来的。经过池化后，八个查询头要共读一个它们在训练时从未见过的平均键头。课程中的演进谱系将多头检查点转成面向分组查询的检查点描述为一套包含继续训练步骤的方案；池化只提供接近原始模型的起点，随后通过增量再训练才能恢复绝大部分质量。直接部署池化后的权重虽能运行，但上线前必须重新跑完整评估。

### 哪些部分保持不变

单头维度、查询投影、输出投影以及注意力函数本身都无需改动。改变的只有键与值投影以及注意力内部的重复扩展逻辑，因此加载器和网络块的其余部分均可原封不动。

## Follow-ups

- **Level 3:** 为什么池化连续的头，而不是每隔八个头取一个？ Expected: 注意力计算会为查询头 `h` 读取 `h` 整除 `r` 所对应的分组，因此被池化合并的必须是将来共享同一组的相邻头。
- **Level 4:** 当模型在更长上下文下提供服务时，缓存节省幅度如何变化？ Expected: 缩减倍数本身不变；节省是按每词元计算的，因此绝对节省的字节数会随上下文持有的词元总数同步增长。
- **Level 4:** 多头潜在注意力变体会把键和值压缩成低秩潜向量，它用什么来换取额外的内存节省？ Expected: 用额外计算量换取内存，因为在计算注意力时必须把潜向量重新投影回完整的键和值。

## Wrong answers

- "池化是无损的，因为均值保留了平均键向量。" 个体头的特有信息已经丢失，而查询正是针对这些独立头训练的，因此模型质量会下降，直到重新适应为止。
- "缓存按查询头与总头数的比例缩小。" 缓存里只存放键与值头，缩减倍数等于旧的键与值头数除以新的键与值头数。
- "对各头求和以免丢失信息。" 求和会把键向量放大分组倍数倍，导致注意力分数超出 softmax 训练时适应的数值范围。

## Taught in

[多头注意力课程](../../../phases/07-transformers-deep-dive/03-multi-head-attention/)介绍了分组查询注意力的演进脉络与缓存缩减倍数，而[分组查询注意力练习](../../../practice/grouped-query-attention/)则实现了多头检查点的池化转换。
