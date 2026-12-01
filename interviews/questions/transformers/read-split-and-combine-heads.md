---
id: read-split-and-combine-heads
title: 一个重塑写法正确，另一个把头全搅乱了
card: transformers
kind: code-reading
level: 2
roles: [applied-ai-engineer, inference-engineer, ai-data-engineer]
rounds: [coding, ml-depth]
tags: [multi-head-attention, reshape, transpose, shapes, code-reading]
minutes: 8
lessons: [phases/07-transformers-deep-dive/03-multi-head-attention, phases/19-capstone-projects/33-multihead-self-attention]
manuals: []
practice: [multi-head-split-merge]
cheatsheet: [transformers-attention]
related: [transformers/heads-are-nearly-free]
updated: 2026-11-03
---

代码评审中收到了两个版本的注意力头拆分实现。`X` 的形状为 `(n, d)`，表示 `n` 个词元和 `d` 维特征。

```python
def split_a(X, n_heads):
    n, d = X.shape
    d_head = d // n_heads
    return X.reshape(n, n_heads, d_head).transpose(1, 0, 2)

def split_b(X, n_heads):
    n, d = X.shape
    d_head = d // n_heads
    return X.reshape(n_heads, n, d_head)
```

两者都返回形状为 `(n_heads, n, d_head)` 的张量且都能无报错运行。哪一个才是正确的？另一个对数据做了什么？什么测试能抓出这个缺陷？

## Short answer

对比两个函数实现，第一个版本才是正确的，也就是用 `split_a` 先把每个词元的 `d` 维特征分组为 `n_heads` 个宽度为 `d_head` 的切片，再把头维度转置到最前面。`split_b` 则是按错误顺序读取同一块内存：它把一维平坦缓冲区直接切成 `n_heads` 段等长块并把每段当作一个头，结果导致同一个头里塞进了连续几个词元的全部特征、切分边界还可能正好劈开某个词元，各列也再也对不上生成它们的投影权重。抓出它的测试就是往返一致性和切片校验：拆分后再合并必须精确还原 `X`，且第 `h` 个头必须等于列切片 `X[:, h * d_head:(h + 1) * d_head]`。

## Full answer

### 形状背后的语义

投影之后，每个词元的 `d` 维特征由 `n_heads` 组 `d_head` 维特征拼接而成。所谓一个注意力头，本质上是横跨所有词元的一段列切片。重塑为 `(n, n_heads, d_head)` 会完整保留每个词元的行结构，只把列重新分组；随后的转置把头轴提到最前，从而让单头注意力变成沿头维度的批量运算。

### 为什么错误版本照样能跑通

两个张量都有 `n * d` 个元素，因此 NumPy 和 PyTorch 都会欣然接受这种内存重新解释。对连续数组做重塑并不会搬移数据，它只改变扁平缓冲区的索引方式。因此 `split_b` 会把整块缓冲区机械地截成 `n_heads` 段。当 `n` 能被 `n_heads` 整除时，第零个头拿到的是前 `n / n_heads` 个词元的全部特征；否则切分点就会落在某个词元内部。该头算出的注意力分数对比的是完全错误的向量，模型却依然能照着某种失真表征往下训练，这也是该缺陷往往能潜伏数周的原因。

### 合并操作必须是精确逆过程

```python
def combine_heads(H):
    h, n, d_head = H.shape
    return H.transpose(1, 0, 2).reshape(n, h * d_head)
```

必须先转置回去，再重塑形状。如果直接从 `(h, n, d_head)` 重塑到 `(n, h * d_head)`，就会把同样的错误反向重演一遍，导致输出投影看到错乱的特征排列。

### 生产环境形状契约

加上批维度后，中间张量形状为 `(B, H, T, d_head)`。头维度紧挨着批维度，好让加速器把逐头注意力当作 `B * H` 个独立子问题来调度；`d_head` 则留在最后一维，使 `Q @ K.transpose(-2, -1)` 沿它完成收缩求和。前置约束为 `D % H == 0`。

### 能捕获缺陷的测试

1. 断言 `combine_heads(split_heads(X)) == X`。
2. 对每个头断言 `split_heads(X)[h] == X[:, h * d_head:(h + 1) * d_head]`。
3. 验证对切片执行单头注意力的输出等于批量路径中对应头的结果。

## Follow-ups

- **Level 2:** 为什么这里的重塑操作永远不会抛出形状异常？ Expected: 因为只要元素总数相同，重塑就只是重新解释一块内存，不会校验数据的语义对齐。
- **Level 2:** 为什么 `d_head` 必须留在最后一维？ Expected: 注意力分数矩阵乘法会把 Q 的最后一维与转置后 K 的倒数第二维做点积收缩。
- **Level 3:** 分组查询注意力如何复用这段代码？ Expected: 把 K 和 V 拆分成 `n_kv_heads` 个头，再沿头维度各自重复 `n_heads // n_kv_heads` 次以对齐 Q。
- **Level 3:** 用错误拆分训出来的模型损失降得也挺可观，为什么不能就此放过这个缺陷？ Expected: 投影层只是被迫适配了错乱的内存布局，各个头不再对应输入子空间，一旦加载任何预训练权重或导出检查点就会全面出错。

## Wrong answers

- "只要输出形状一致，重塑和转置的顺序可以互换。" 重塑负责重新解释一维内存而转置负责交换坐标轴，执行顺序直接决定哪些元素被编排到一起。
- "只要代码能跑通且损失下降，实现就是正确的。" 错误的内存布局下损失照样会降，只有往返测试和列切片测试才能证明布局正确。
- "每个头都有自己独立的权重矩阵，所以怎么拆无所谓。" 各头本就是同一个融合投影结果的切片，拆分方式直接定义了各自拿到的子空间。

## Taught in

[多头注意力课程](../../../phases/07-transformers-deep-dive/03-multi-head-attention/)给出了成对的拆分与合并函数，[注意力机制实战项目](../../../phases/19-capstone-projects/33-multihead-self-attention/)则确立了带批维度的形状契约。
