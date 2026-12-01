---
id: attention-shape-bug
title: 注意力模块跑起来不报错，上下文张量形状却错了
card: transformers
kind: debug
level: 2
roles: [applied-ai-engineer, inference-engineer, ai-data-engineer]
rounds: [debugging, coding]
tags: [attention, shapes, broadcasting, encoder-decoder, testing]
minutes: 8
lessons: [phases/05-nlp-foundations-to-advanced/10-attention-mechanism, phases/07-transformers-deep-dive/02-self-attention-from-scratch]
manuals: []
practice: [scaled-dot-product-attention]
cheatsheet: [transformers-attention]
related: [transformers/query-key-value-lookup]
updated: 2026-11-03
---

编码器与解码器之间的注意力模块运行起来没有任何报错，但模型准确率始终慢吞吞地落后于参考实现。你打印出上下文张量后，发现它的第二维竟然是编码器长度而不是解码器长度。请走查排查过程。

## Short answer

能正常跑完却产出错误形状，往往是广播（Broadcasting）导致的 Bug，而静默广播是最危险的注意力 Bug，因为它不会崩溃只会悄悄拉低准确率。先写下预期形状契约：注意力分数和权重应当是 `(batch, 解码器长度, 编码器长度)`，上下文张量应当是 `(batch, 解码器长度, 编码器状态宽度)`。接着找出那次操作数写反或忘了转置的矩阵乘法，用转置或重塑精确修复，并加上形状断言与权重和为 1 的断言。

## Full answer

### 各张量的标准形状表

| 张量 | 预期形状 |
|---|---|
| 编码器状态 H | `(T_enc, d_h)`；双向编码器下 `d_h` 为隐藏宽度的两倍 |
| 解码器状态 s | `(d_s,)` |
| 单个编码器位置的分数 | 标量 |
| Softmax 后的权重 | 单步解码下为 `(T_enc,)` |
| 上下文向量 | `(d_h,)`，与单个编码器状态形状相同 |

按解码器时间步成批计算时，权重形状应为 `(batch, T_dec, T_enc)`，上下文张量形状应为 `(batch, T_dec, d_h)`。

### 错误形状是怎么混过去的

上下文的计算是 `weights @ H`。如果代码误把查询张量也传成了编码器状态从而算出 `H @ H.T`，矩阵乘法在形状上完全合法，结果却把编码器长度放到了本该是解码器长度的维度上。程序毫不报错，下游层借助广播或 reshape 强行吞下，损失依然在缓慢下降，只是效果始终不及预期。

### 四步诊断流程

1. 打印每一个中间张量的实际形状，逐项对照上表。
2. 核查打分公式：加性注意力通过投影向量把注意力维压成标量；点积注意力要求查询与键宽度相等，而双向编码器会让键宽度翻倍，不夹一个投影矩阵 W 的裸点积必挂。
3. 核查传入查询的究竟是哪个时刻的解码器状态：经典文献存在“当前步之前的状态”和“当前步之后的状态”两种约定，混用不会报形状错，但会让梯度流向微偏极难排查。
4. 用一次显式转置、重塑或投影修复，坚决拒绝用广播或硬截断掩盖形状错配。

### 锁死形状的回归测试

```text
assert output.shape == (batch, T_dec, d_h)
assert weights.shape == (batch, T_dec, T_enc)
assert weights.sum(dim=-1) is close to 1
```

第三行断言专门捕获“Softmax 沿着错误维度归一化”这另一个常见静默 Bug。

## Follow-ups

- **Level 2:** 哪一条单一测试就能抓出绝大多数注意力 Bug？ Expected: 断言权重张量形状为 `(batch, 解码器长度, 编码器长度)` 且沿最后一个维度求和等于 1。
- **Level 2:** 打分矩阵变成了编码器长度的方阵，代码里发生了什么？ Expected: 键与自己做了点积自评分，查询张量被误传成了编码器状态。
- **Level 3:** 为什么搭配双向编码器时朴素点积打分会失效？ Expected: 双向编码器状态宽度是隐藏层的两倍，与解码器状态维度不匹配，必须改用中间带投影矩阵 W 的广义点积形式。
- **Level 3:** 为什么混用解码器状态时机约定属于梯度问题而不是形状问题？ Expected: 两个时刻的状态形状完全相同，不会报错；但梯度流向了错误时间步，模型只会学出略微偏斜的对齐。

## Wrong answers

- "把输出张量强行 reshape 成预期形状继续跑就行。" 里面的数值本来就全算错了，reshape 只是把错配掩盖起来。
- "把学习率调低，模型只是训练不稳定。" 模型并没有震荡发散，它是在用错位的数据算完全错误的量。
- "加个掩码就能把形状修正过来。" 掩码只改变哪些位置分到权重，不会改变张量的维度布局。

## Taught in

课程 [注意力机制](../../../phases/05-nlp-foundations-to-advanced/10-attention-mechanism/) 给出了形状对照表与排障思路，课程 [从零实现自注意力](../../../phases/07-transformers-deep-dive/02-self-attention-from-scratch/) 给出了各投影矩阵定义。
