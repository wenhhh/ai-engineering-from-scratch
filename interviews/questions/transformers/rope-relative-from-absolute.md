---
id: rope-relative-from-absolute
title: 绝对旋转角，相对位置距
card: transformers
kind: concept
level: 2
roles: [inference-engineer, applied-ai-engineer]
rounds: [ml-depth, coding]
tags: [rope, positional-encoding, relative-position, rotation]
minutes: 8
lessons: [phases/07-transformers-deep-dive/04-positional-encoding]
manuals: []
practice: [rope]
cheatsheet: [positional-encoding]
related: [transformers/permutation-blind-attention]
updated: 2026-11-03
---

旋转位置编码按正比于词元绝对位置的角度去旋转每一个查询向量和键向量，然而所有人都说它编码的是相对位置。请解释这组看似矛盾的说法，并写出你会用来证明该性质的那一个单元测试。

## Short answer

旋转位置编码会对向量的每一对相邻坐标分量按旋转公式 `pos * theta_i` 分别旋转。当位置 m 的查询向量遇上位置 n 的键向量时，每对分量上的点积会恰好留下 `cos((m - n) * theta_i)`，从而只保留两者间距并让两个绝对位置相互抵消。单元测试写法也很直接：把两个随机向量先在位置 `(a, b)` 上旋转算一次点积，再在位置 `(a + k, b + k)` 上旋转算一次点积，断言两次点积在浮点误差范围内相等即可。

## Full answer

### 旋转定义

对于宽度为 `d_head` 的头中的每一对维度 `(2i, 2i + 1)`：

```python
def apply_rope(x, pos, base=10000):
    d = len(x)
    out = list(x)
    for i in range(d // 2):
        theta = pos / (base ** (2 * i / d))
        c, s = math.cos(theta), math.sin(theta)
        a, b = x[2 * i], x[2 * i + 1]
        out[2 * i]     = a * c - b * s
        out[2 * i + 1] = a * s + b * c
    return out
```

每一对分量构成平面上的一个点，旋转操作把它转动 `pos * theta_i` 弧度。由于 `theta_i = base ** (-2i / d_head)`，较小的 i 旋转得快，较大的 i 旋转得慢。

### 为什么点积只看见位置差

一个向量先旋转角度 alpha，再与另一个旋转了角度 beta 的向量做点积，结果等价于将原始向量先旋转 `alpha - beta` 后再做点积。对位置 m 处的 Q 和位置 n 处的 K 施加同一个函数后，每对分量贡献的因子就只依赖 `(m - n) * theta_i`。尽管旋转操作是根据绝对位置触发的，注意力分数最终却只依赖相对距离。注意力机制就这样免费拿到了相对位置信息，无需查表也无需额外参数。

### 作用位置

旋转只施加在投影之后、分数矩阵乘法之前的 Q 和 K 上。它绝不触碰 V，因为值向量承载的是被选中后要回传的语义内容，不应按位置旋转；同时它也从不触碰输入嵌入。

### 为什么它脱颖而出

它无需改动模型主体架构就能直接插进注意力层，而且其中的 `base` 是一个极干净的调节旋钮：只要放大这个基数，模型就能触达更长的上下文，正是靠 NTK 感知插值和 YaRN 等基数缩放方案，曾有模型家族把上下文长度从 8K 一路拓展到 128K。

### 单元测试

```text
a, b = random vectors of width d_head
s1 = dot(apply_rope(a, pos_a), apply_rope(b, pos_b))
s2 = dot(apply_rope(a, pos_a + k), apply_rope(b, pos_b + k))
assert abs(s1 - s2) < tolerance
```

这一性质正是整个方法的核心价值。如果测试失败，要么是只对其中一侧做了旋转，要么是两侧配对方式或角度公式不一致。但测试通过并不代表维度配对和角度就一定符合参考标准，因为一致写错的配对方式也能通过相对距离测试，所以还应该把某个旋转后的向量和手算结果比对一次。

## Follow-ups

- **Level 2:** 为什么只旋转 Q 和 K 而不同时旋转 V？ Expected: 位置应当影响词元之间的匹配分数，而不应扭曲词元被选中后返回的内容表示。
- **Level 3:** 模型遇到训练期间从未见过的位置会发生什么？ Expected: 高频快速旋转的分量对会转到模型从未学过如何解读的角度区域；通过缩放基数或插值位置可以把它们拉回训练覆盖过的角度范围。
- **Level 3:** 线性偏置注意力如何在不做旋转的情况下获得相对位置？ Expected: 它向注意力分数直接加上一个正比于 `|i - j|` 的惩罚项，每个头各有一个斜率。
- **Level 4:** 为什么增大基数有助于适应更长的上下文？ Expected: 更大的基数会降低除第一对之外所有分量对的旋转频率，而第一对始终以每位置一弧度转动，从而避免上下文变长时高频分量被挤进未曾见过的角度区间；NTK 感知规则会把基数按扩展倍数提升到 `d / (d - 2)` 次幂。

## Wrong answers

- "RoPE 会向输入嵌入里叠加一个位置向量。" 它是在注意力内部旋转查询和键向量，输入嵌入本身完全不变。
- "RoPE 需要一张大小等于最大长度乘以宽度的查找表。" 旋转角度直接来自解析公式，没有任何查找表和可学习参数。
- "只旋转键向量就能省下一半工作量。" 那样一来分数就会依赖键的绝对位置，相对位置不变性将荡然无存。

## Taught in

[位置编码课程](../../../phases/07-transformers-deep-dive/04-positional-encoding/)推导了这套旋转公式，并将相对距离校验列为一个构建步骤。
