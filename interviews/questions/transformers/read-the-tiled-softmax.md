---
id: read-the-tiled-softmax
title: 阅读流式 softmax 并找出脆弱的一行
card: transformers
kind: code-reading
level: 3
roles: [inference-engineer, applied-ai-engineer]
rounds: [coding, ml-depth]
tags: [flash-attention, online-softmax, running-max, numerical-stability, code-reading]
minutes: 12
lessons: [phases/07-transformers-deep-dive/12-kv-cache-flash-attention]
manuals: []
practice: [flash-attention-online-softmax]
cheatsheet: [attention-variants]
related: [transformers/flash-attention-is-exact]
updated: 2026-11-03
---

阅读下面这段来自课程的函数。它按每块四个元素的方式，分块计算一个查询向量与键、值矩阵的注意力输出。

```python
def tiled_softmax_dot(q, K, V, tile=4):
    m = float("-inf")
    s = 0.0
    out = [0.0] * len(V[0])
    for start in range(0, len(K), tile):
        k_block = K[start:start + tile]
        v_block = V[start:start + tile]
        scores = [sum(qi * ki for qi, ki in zip(q, k)) for k in k_block]
        new_m = max(m, *scores)
        exp_old = math.exp(m - new_m) if m != float("-inf") else 0.0
        exp_new = [math.exp(sc - new_m) for sc in scores]
        s = s * exp_old + sum(exp_new)
        for j in range(len(out)):
            out[j] = out[j] * exp_old + sum(e * v[j] for e, v in zip(exp_new, v_block))
        m = new_m
    return [o / s for o in out]
```

请解释 `exp_old` 的作用，论证该结果严格等于一次性计算的 `softmax(qK^T) V`，并指出哪一种输入会让这段代码算出 NaN。

## Short answer

分块循环会在已见过的各个分块上持续维护流式最大值 `m` 和流式指数和 `s`。每当新分块抬高最大值时，`exp_old` 就是旧最大值减去新最大值后的指数，用来把历史累加和与部分输出都重新缩放到新最大值基准下；若当前分块没有刷新最大值，则 `exp_old` 等于一。到循环结束时，每个权重都等于该分数减去全局最大值后的指数除以全局指数和，这与数值稳定的标准 softmax 完全一致。脆弱的输入场景出现在首个分块全部分数都是负无穷时，例如完全被因果掩码遮蔽的分块：此时 `new_m` 仍为负无穷，而 `exp_new` 会计算负无穷减去负无穷，直接得到 NaN。

## Full answer

### 循环不变量

每次分块迭代结束后，`out` 保存着迄今所见全部键对应的 `exp(score - m) * v` 之和，而 `s` 保存着对应的 `exp(score - m)` 之和，两者都以当前的 `m` 为基准。确保重缩放完全精确的恒等式是：

```text
exp(score - m_new) = exp(score - m_old) * exp(m_old - m_new)
```

因此把旧累加器乘以 `exp(m_old - m_new)`，就能无需回头重新访问任何单个分数而直接将其基准迁移到新的参考点。第一块处理前不存在旧参考点，这正是当 `m` 仍为负无穷时将 `exp_old` 置零的原因：空累加器的贡献应当为零。

### 为什么最后的除法是精确的

除以 `s` 的操作只在循环末尾执行一次，此时每一项指数都已经减去了真正的全局最大值。这正是整行数值稳定 softmax 的定义，只是全程无需把整行分数存进显存。工作集始终只包含一小块键与值以及一个输出向量。真实核函数则是按查询分块执行这一过程，把键和值分块流式读入片上内存，最后将每块输出写回一次。

### NaN 触发机理

因果核函数会直接跳过完全位于对角线上方的分块；而通过把分数设为负无穷来实现掩码的核函数，则必须防备整块分数全为负无穷的边界情况。此时 `max(-inf, -inf, ...)` 依然是负无穷，于是 `exp(-inf - (-inf))` 算出 NaN，进而污染整个 `s` 和 `out`。修复守卫很简单：跳过最大值仍为负无穷的分块，或在计算 `exp_new` 之前先检查 `new_m`。

### 评审者会编写的测试

1. 在随机输入上验证结果与一次性标准 softmax 在浮点容差内完全一致。
2. 构造第二个分块使其中所有分数都低于第一块的最大值，借此覆盖 `exp_old` 等于一的分支路径。
3. 构造分数全面更高的分块，覆盖 `exp_old` 小于一从而压缩旧项权重的路径。
4. 构造首块即被全掩码遮蔽的输入，断言绝不产生 NaN。

## Follow-ups

- **Level 3:** 缩小分块尺寸会付出什么代价又换来什么收益？ Expected: 代价是更多的重缩放步数和循环控制开销，收益是片上工作集更小；真实核函数会根据片上显存容量挑选块大小。
- **Level 3:** 为什么第一个分块要把 `exp_old` 设为零而不是一？ Expected: 此前没有任何需要结转的历史项，累加器本身为空，而且对有限的 `new_m` 来说 `exp(-inf - new_m)` 本就等于零。
- **Level 4:** 生产级核函数中因果掩码会如何改变这层循环？ Expected: 完全在斜线之上的分块会整块跳过而不做掩码，部分跨界分块则在求最大值前对越界位置逐项填入负无穷。
- **Level 4:** 反向传播从哪里获取所需的 softmax 概率值？ Expected: 依靠前向保存下来的每行最大值和每行指数和现场重算，而不存储完整的 N 乘 N 注意力矩阵。

## Wrong answers

- "`exp_old` 是类似学习率那样的衰减系数。" 它只是精确的参考点平移因子，最终输出与一次性公式完全相同。
- "可以把所有分数都存下来最后再一起归一化。" 那样就需要存储整行分数矩阵，而消除这一内存开销正是分块核函数存在的全部意义。
- "每个分块应该分别用自己的指数和先做一次归一化。" 逐块单独归一化会破坏全局 softmax 分布，唯有末尾的全局除法才是正确的。

## Taught in

[KV 缓存与 Flash Attention 课程](../../../phases/07-transformers-deep-dive/12-kv-cache-flash-attention/)给出了这个函数作为分块 softmax 的动手构建步骤。
