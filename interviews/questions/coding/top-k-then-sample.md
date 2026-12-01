---
id: top-k-then-sample
title: 编写生成循环中的采样步骤
card: coding
kind: take-home
level: 2
roles: [applied-ai-engineer, inference-engineer, ai-developer-relations-engineer]
rounds: [coding, take-home]
tags: [sampling, top-k, temperature, generation]
minutes: 20
lessons: [phases/19-capstone-projects/35-gpt-model-assembly]
manuals: []
practice: [top-k-top-p-sampling]
cheatsheet: [bert-gpt-t5, gpt-from-scratch-training]
related: [coding/temperature-knob, coding/top-p-crossing-token]
updated: 2026-11-03
---

给定最后一个位置的 logits、温度参数、截断值 k 以及带种子的随机数生成器，编写抽取下一个词元的函数。说明各操作的执行顺序、平局如何打破，以及采样如何做到只消耗恰好一个随机数。

## Short answer

先将 logits 除以温度，保留最大的 k 项并将余下各项设为负无穷，再做 softmax 并从中抽取一个索引。遇到平局时保留较小索引。抽样过程只调用一次随机数生成器，按词表顺序计算概率的累积和，并返回第一个累积值超过该随机数的索引。

## Full answer

### 实现代码

```python
def top_k_filter(logits, k):
    if k >= logits.shape[0]:
        return logits.copy()
    order = np.argsort(-logits, kind="stable")
    keep = order[:k]
    out = np.full_like(logits, -np.inf)
    out[keep] = logits[keep]
    return out


def sample(logits, rng, temperature=1, top_k=None):
    z = logits / temperature
    if top_k is not None:
        z = top_k_filter(z, top_k)
    probs = softmax(z)
    u = rng.random()
    c = np.cumsum(probs)
    hits = np.nonzero(u < c)[0]
    if hits.size:
        return int(hits[0])
    return int(np.nonzero(probs > 0)[0][-1])
```

### 执行顺序

先温度缩放，再过滤截断，最后计算 softmax。过滤器必须作用于缩放后的 logits，因为后续叠加 top-p 截断时，缩放会改变哪些词元占据主要概率质量。把 softmax 放在最后，才能保证被剔除的词元概率精确为零，同时保留下来的词元自动重新归一化。

### 平局裁决

对取反后的 logits 使用稳定排序，能保证数值相等的项中索引较小者排在前面。若先升序排序再整个反转结果，顺序就会颠倒，导致较大索引胜出，在每次平局时输出都与参考实现不一致。

### 只消耗一个随机数

带种子的随机数生成器只有在每次调用都消耗固定次数的随机抽取时才能保证结果可复现。函数只读取一个均匀分布随机数，将其与概率累积和逐项比较，并返回第一个越过阈值的索引。浮点舍入有时会让最后一个累积值略微低于一，因此兜底分支会返回最后一个具有正概率的词元而不会报错失败。

### 不要修改输入数组

过滤器写入的是新分配的数组。如果把负无穷直接写进调用方的 logits，就会破坏下一步或日志记录仍需使用的原始数值。

## Follow-ups

- **Level 2:** 当 top-k 设为一时，产生什么采样行为？ Expected: 退化为贪心解码，每次总是选出 argmax。
- **Level 2:** 为什么过滤必须在 softmax 之前而不是之后执行？ Expected: 在 softmax 之后把概率清零会导致剩余概率之和不再等于一，需要额外重新归一化；直接掩码 logits 可以顺带完成归一化。
- **Level 3:** GPT 组装课程在生成期间如何把上下文限制在固定长度内？ Expected: 当提示词加上已生成词元超出上下文长度时，丢弃最旧的词元，使活动窗口维持在长度上限之内。
- **Level 3:** 如何保证使用同一颗种子的两次运行生成完全相同的文本？ Expected: 保持相同的随机数生成器、每步只抽取一次、采用相同的平局裁决规则以及相同的温度；多抽哪怕一次都会让后续每个词元整体偏移。

## Wrong answers

- "直接把概率传给生成器的 choice 方法去抽样。" 虽然也能工作，但不同版本消耗随机数的方式可能不同，会破坏测试所锁定的单次抽取契约。
- "先做过滤再应用温度。" 那样过滤是在温度为一的前提下挑选词元，温度参数的调节效果会被削弱。
- "通过升序排序后反转数组来实现降序排序。" 相等的 logits 会让较大索引排在前面，违背平局保留较小索引的规则。

## Taught in

[GPT 组装课程](../../../phases/19-capstone-projects/35-gpt-model-assembly/)将生成步骤拆解为温度缩放、top-k 掩码、softmax 与多项式抽样，而[采样练习](../../../practice/top-k-top-p-sampling/)则固化了执行顺序、平局规则与单次抽取契约。
