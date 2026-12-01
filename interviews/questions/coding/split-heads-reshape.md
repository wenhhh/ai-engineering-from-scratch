---
id: split-heads-reshape
title: 形状正确但数值错乱的注意力头拆分
card: coding
kind: code-reading
level: 2
roles: [applied-ai-engineer, inference-engineer, ai-data-engineer]
rounds: [coding, debugging]
tags: [multi-head-attention, reshape, transpose]
minutes: 8
lessons: [phases/07-transformers-deep-dive/03-multi-head-attention]
manuals: []
practice: [multi-head-split-merge]
cheatsheet: [transformers-attention]
related: [coding/output-projection-missing, coding/gqa-repeat-not-tile]
updated: 2026-11-03
---

某份提交用一行调用就把形状为批次、词元数、特征维的张量拆分成多个注意力头：

```python
def split_heads(x, n_heads):
    B, T, D = x.shape
    return x.reshape(B, n_heads, T, D // n_heads)
```

形状测试通过了，但所有注意力测试全军覆没。请解释该函数实际上对数据做了什么，并写出正确版本。

## Short answer

仅做重塑只会重新解释内存布局，它在保持字节顺序不变的前提下重新贴标签，使头维度横跨词元与特征，而不是切分特征维度。正确的拆分应当先重塑为批次、词元数、头数、单头维度，再转置词元轴和头轴，这样每个头 `h` 才能为每个词元持有连续的一段 `d_head` 个相邻列。

## Full answer

### 该缺陷会造成什么后果

行主序内存先依次存放第零个词元的所有特征，然后是第一个词元的所有特征，依此类推。直接重塑成批次、头数、词元数、单头维度，会把这段一维内存列表机械切成等长片段。于是第一个「头」拿到的是前 `T` 乘 `d_head` 个数值，也就是前几个词元的完整特征向量，而不是每个词元特征的一部分。形状看似吻合，数值却已完全错位。

### 修复方法

```python
def split_heads(x, n_heads):
    B, T, D = x.shape
    if D % n_heads:
        raise ValueError("features must divide into heads")
    d_head = D // n_heads
    return x.reshape(B, T, n_heads, d_head).transpose(0, 2, 1, 3)


def merge_heads(x):
    B, H, T, d_head = x.shape
    return x.transpose(0, 2, 1, 3).reshape(B, T, H * d_head)
```

先重塑为批次、词元数、头数、单头维度，这步只拆分最后一个轴。然后通过转置把头轴挪到词元轴之前。合并函数则是这两步操作的精确逆序。全程只需一次重塑加一次转置，无需任何循环；深度学习框架底层也是这样做的。

### 该缺陷的跨步变体

第二种常见错误写法是把第 `h` 列、`h + H` 列、`h + 2H` 列等跨步列分给头 `h`。这样做确实切分了特征轴，单头注意力也能跑通，但它违背了每个头拥有一段连续相邻列块的约定，按标准布局训练出的检查点将无法直接加载进来。

### 如何测试

验证时，`merge_heads(split_heads(x, H))` 必须精确还原 `x`，并且 `split_heads(x, H)[b, h, t, j]` 必须等于 `x[b, t, h * d_head + j]`。第二项校验正是这两种错误实现都会失败的地方。

## Follow-ups

- **Level 2:** 为什么往返测试能抓出直接重塑的缺陷？ Expected: 因为 `merge_heads` 会在重塑前先转置头轴和词元轴，它不会抵消直接重塑的效果，导致还原后的特征顺序错乱；只有同样写成直接重塑的合并函数才会掩盖这一缺陷。
- **Level 2:** 拆分完成后，缩放因子变成了什么？ Expected: 单头维度的平方根，而不是完整特征维度的平方根。
- **Level 3:** 拆分完成后，所有注意力头是如何一次性并行计算的？ Expected: 作为跨越前导批次轴和头轴的单次批矩阵乘法执行，因此增加头数不会引入额外的核函数启动开销。

## Wrong answers

- "只要尺寸相等，reshape 和 transpose 效果相同。" reshape 只是原地重新贴标签，而 transpose 会真正重排数据顺序。
- "只要 merge 能还原回去，用哪种拆分方式都行。" 注意力测试以及任何已加载检查点都依赖每个头持有一段连续相邻列块的约定。
- "循环遍历每个头并切片取列。" 这样做逻辑正确但性能较慢，重塑加转置两步就能得到完全相同的结果。

## Taught in

[多头注意力课程](../../../phases/07-transformers-deep-dive/03-multi-head-attention/)将拆分与合并定义为一次重塑接一次转置，而[拆分与合并练习](../../../practice/multi-head-split-merge/)则逐元素检验拆分结果。
