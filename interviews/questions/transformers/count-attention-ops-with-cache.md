---
id: count-attention-ops-with-cache
title: 估算生成 100 个词元时的注意力计算量
card: transformers
kind: estimate
level: 1
roles: [inference-engineer, applied-ai-engineer]
rounds: [screen, ml-depth]
tags: [kv-cache, autoregressive, complexity, decoding]
minutes: 6
lessons: [phases/07-transformers-deep-dive/12-kv-cache-flash-attention, phases/07-transformers-deep-dive/07-gpt-causal-language-modeling]
manuals: []
practice: [kv-cache-append]
cheatsheet: [inference-optimization]
related: [transformers/causal-mask-minus-infinity, inference-serving/kv-pool-users-fit]
updated: 2026-11-03
---

一个解码器从空提示词开始，逐词元生成 100 个词元。请分别统计两种循环在前缀上计算的词元状态总数：不带缓存的朴素循环，以及缓存了历史词元键和值向量的循环。然后数一数启用缓存后还剩下多少次查询-键（Q-K）点积比对，并指出缓存刻意没有保存什么。

## Short answer

朴素循环在每一步都要把前缀所有词元重新过一遍网络层，因此总共计算 `1 + 2 + 3 + ... + 100 = 5050` 次词元状态，随生成长度平方级增长。启用 KV 缓存后，每一步只需计算最新那一个词元的状态，合计仅 100 次。不过最新词元的查询向量仍然要与全部已存键向量做点积，因此缓存循环依然要执行 5050 次查询-键比对：缓存省掉的是重复计算键和值向量的代价，而不是比对次数。此外缓存刻意不保存查询向量（Q），因为历史词元绝不会再向任何内容发起查询，只有最新词元会提问。

## Full answer

### 为什么历史前缀可以安全复用

只要一个前缀词元的隐藏状态算出后，在因果掩码保护下它永远不会受后续词元影响。因此词元 t 的键向量与值向量在步骤 `t + 1` 时和步骤 t 时分毫不差，每步重算纯粹是在做无用功。

### 两种循环的计算量对照

```text
naive:   step t recomputes t token states       -> 1 + 2 + ... + N = N (N + 1) / 2
cached:  step t computes one new token state    -> N
cached:  its one query meets t stored keys      -> N (N + 1) / 2 comparisons
```

当 N 等于 100 时，朴素循环计算 5050 次词元状态，缓存循环只算 100 次。课程代码在十词元示例上统计查询-键比对次数时，打印出两种循环比对次数完全相等，并验证两者输出严格一致。到 100 词元时两者同样执行 5050 次比对，说明每步注意力点积本身仍随长度增长。若生成几千词元的长回复，朴素循环的词元状态重算量就会冲上数百万次，绝大多数全是冗余浪费。

### 缓存里到底存了什么

每层、每个头维护两个不断追加的列表，记录迄今为止所有词元的键和值：

```python
class KVCache:
    def append(self, layer, head, k, v):
        self.K[layer][head].append(k)
        self.V[layer][head].append(v)
```

显存占用随生成长度线性增长，这正是换取免重算前缀所付出的空间代价。

### 为什么不缓存查询向量（Q）

一个词元的查询向量只用一次，就是在它刚成为最新词元的那一步。过了那一步之后，它永远只充当被别人查询的“键-值记录”，再也不会主动提问。把 Q 存进缓存纯属白占显存、毫无用途。

### 缓存消除不了的瓶颈

自回归生成在本质上依然是串行的：第 t 步必须等第 `t - 1` 步吐出词元才能起跑。课程将其称为自回归税（Autoregressive tax）。训练期可以靠因果掩码一次并行算完整条序列，推理期却不行。

## Follow-ups

- **Level 1:** 随着生成不断推进，显存里哪部分内容在持续增长？ Expected: 每层每个头缓存的键向量和值向量，每多生成一个词元就追加一条记录。
- **Level 2:** 为什么新词元不断进来后，早期词元算出来的键向量依然有效？ Expected: 因为因果掩码规定早期词元的隐藏状态只依赖比它更早的词元，后续新词元改变不了它。
- **Level 2:** 如果你修改了提示词正中间的一个词，KV 缓存会怎样？ Expected: 从修改位置开始往后的所有缓存全部失效必须重算，该位置之前的前缀缓存依然有效。
- **Level 3:** 到什么长度左右，注意力计算会从算力受限变成显存访存受限？ Expected: 当 N 乘 N 分数矩阵大到在显存间搬运它成为主要瓶颈时；课程给出的分界线大约在 2K 词元及以后。

## Wrong answers

- "KV 缓存保存的是注意力权重矩阵。" 缓存存的是键和值向量；注意力权重每一步都要拿新的查询重新计算。
- "KV 缓存是为了省显存。" 恰恰相反，KV 缓存用显存换算力（省掉重算键与值的前向开销）。
- "查询向量 Q 也必须一起存进缓存。" 历史词元的查询向量在它当步用完之后就再也用不上了。

## Taught in

课程 [KV 缓存与 Flash Attention](../../../phases/07-transformers-deep-dive/12-kv-cache-flash-attention/) 统计了两种循环的操作数，课程 [因果语言建模](../../../phases/07-transformers-deep-dive/07-gpt-causal-language-modeling/) 解释了生成的串行本质。
