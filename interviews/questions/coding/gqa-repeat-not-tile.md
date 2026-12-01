---
id: gqa-repeat-not-tile
title: 将查询头与错误分组配对的 GQA 实现
card: coding
kind: code-reading
level: 3
roles: [inference-engineer, applied-ai-engineer]
rounds: [coding, ml-depth]
tags: [gqa, kv-heads, attention-variants]
minutes: 10
lessons: [phases/07-transformers-deep-dive/03-multi-head-attention]
manuals: []
practice: [grouped-query-attention]
cheatsheet: [attention-variants]
related: [coding/gqa-checkpoint-pooling, coding/split-heads-reshape]
updated: 2026-11-03
---

某分组查询注意力（GQA）实现用下面这行代码将键和值头重复扩展到查询头数量，其中 `kv` 的形状为批次、分组数、词元数、单头维度：

```python
kv_full = np.tile(kv, (1, n_heads // n_kv_heads, 1, 1))
```

张量形状完全匹配，但只要分组数大于一，所有配置下的输出都是错的。请解释每个查询头最终分别配对了哪一组，并写出正确的扩展实现。

## Short answer

平铺操作会整块重复所有分组，导致查询头 `h` 读取到的是 `h` 对分组数取模后的分组。正确的约定是让连续的查询头共享同一组，即头 `h` 读取 `h` 整除重复倍数后的分组。应当沿头轴将每一组就地重复扩展，而不是整块平铺。

## Full answer

### 两种排布方式

当有四个查询头和两个分组时，重复倍数为二。正确扩展得到的分组序列是 `0, 0, 1, 1`：前两个查询头共享第零组，后两个查询头共享第一组。平铺得到的则是 `0, 1, 0, 1`，于是第一号和二号查询头互换了配对对象。每个头拿到的键值张量形状依然正确，所以形状校验不会失败，但有一半的头实际都在用错误的键做注意力计算。

### 修复方法

```python
def repeat_kv(kv, n_heads):
    B, G, T, d_head = kv.shape
    if n_heads % G:
        raise ValueError("query heads must be a multiple of kv heads")
    r = n_heads // G
    return np.repeat(kv, r, axis=1)
```

沿分组轴调用 `np.repeat` 会把每一组紧挨着自身复制 `r` 次，正好产生整除映射关系。整除性校验必须放在这里，因为非整数的重复倍数会静默截断并丢弃部分头。

### 为什么这种映射是既定约定而非随意选择

已训练检查点中的投影权重是在特定映射约定下学习出来的。多头注意力课程梳理了这一演进谱系：标准多头注意力是每个头对应一组，多查询注意力是所有头共享单组，而介于两者之间的分组形式则是让前 `r` 个查询头共享第零组。只有当注意力计算按相同的连续顺序读取分组时，通过池化连续多头权重转换出来的模型才能正常工作。

### GQA 存在的意义

缓存中只需保留 `G` 个键和值头而非 `H` 个，因此缓存空间缩小为原来的 `H / G` 分之一，同时模型质量仍接近标准多头注意力。课程中的示例是一个将 64 个查询头配对到仅 8 个共享分组的大型开源模型。

## Follow-ups

- **Level 3:** 当分组数为一时，这个函数计算的是什么？ Expected: 多查询注意力，所有查询头共享唯一的键与值头。
- **Level 3:** 重复扩展之后，缩放因子应当来自哪里？ Expected: 依然取单头维度的平方根，与标准多头注意力一致；除以总宽度的平方根是另一处常见错误。
- **Level 4:** 推理框架如何在不实际拷贝扩展张量的情况下完成计算？ Expected: 在注意力核函数内部对分组轴做广播，或让注意力接口直接接收数量更少的键与值头，从而只在显存中保存分组本身。

## Wrong answers

- "只要形状一致，平铺和重复就会给出相同结果。" 两者产生不同的头到分组映射关系，只有一种与训练好的权重相匹配。
- "对各组求平均，让所有头共用一个键张量。" 那样会把模型变成多查询注意力，而权重并非为此训练出来的。
- "映射顺序无关紧要，因为注意力具有置换不变性。" 注意力只对单个头内部键的顺序保持不变，对查询头读取哪个键头并不具有不变性。

## Taught in

[多头注意力课程](../../../phases/07-transformers-deep-dive/03-multi-head-attention/)讲解了分组查询注意力变体及其重复扩展规则，而[分组查询注意力练习](../../../practice/grouped-query-attention/)则专门校验头与分组的映射关系。
