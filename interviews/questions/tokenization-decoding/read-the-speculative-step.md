---
id: read-the-speculative-step
title: 逐行读懂推测解码单步校验算法
card: tokenization-decoding
kind: code-reading
level: 3
roles: [inference-engineer, applied-ai-engineer]
rounds: [coding, ml-depth]
tags: [speculative-decoding, rejection-sampling, residual-distribution, bonus-token, code-reading]
minutes: 12
lessons: [phases/07-transformers-deep-dive/16-speculative-decoding, phases/10-llms-from-scratch/25-speculative-decoding]
manuals: []
practice: [speculative-decoding-acceptance]
cheatsheet: [speculative-decoding]
related: []
updated: 2026-11-03
---

请阅读课程中这段教学版推测解码单步执行函数。在这段代码实现里，`q_model` 是校验大模型，`p_model` 是草稿小模型；两者在给定前缀下均返回下一个词元的概率分布向量。

```python
def spec_step(prefix, q_model, p_model, N, rng):
    drafts, p_probs = [], []
    ctx = list(prefix)
    for _ in range(N):
        p_dist = p_model(ctx)
        d = sample(p_dist, rng)
        drafts.append(d)
        p_probs.append(p_dist[d])
        ctx.append(d)

    q_dists = [q_model(prefix + drafts[:i]) for i in range(N + 1)]

    for i, d in enumerate(drafts):
        u = rng.random()
        if u < min(1.0, q_dists[i][d] / p_probs[i]):
            prefix = prefix + [d]
        else:
            res = residual_dist(q_dists[i], p_model(prefix))
            prefix = prefix + [sample(res, rng)]
            return prefix
    return prefix + [sample(q_dists[N], rng)]
```

为什么 `q_dists` 包含 `N + 1` 个分布？当第一个草稿词元未通过校验时会发生什么？以及为什么计算残差分布时要传 `p_model(prefix)` 而不是直接使用 `p_probs[i]`？

## Short answer

校验大模型不仅对每个草稿位置给出分布，还会多算一位即总共 `N + 1` 个分布，因为当全部 N 个草稿都被接受时，最后那个免费附带的分布能额外产出一个奖励词元（Bonus token）。一旦在位置 i 首次发生拒绝，代码就会从残差分布（即 `q - p` 取正数部分并重新归一化）中采样出一个修正词元追加上去并立即返回，后面所有草稿一律作废。构造残差分布需要草稿在该位置完整的概率分布向量，而 `p_probs[i]` 里只存了被抽中那一个词元的标量概率。

## Full answer

### 为什么这套采样规则在数学上严格无损

以概率 `min(1, q(d) / p(d))` 接受草稿词元，否则从截取非负并归一化后的 `(q - p)` 残差分布采样，能够严格证明最终输出样本与直接从目标分布 `q` 采样完全同分布。无论草稿模型 `p` 多差，这一定理都严格成立：糟糕的草稿只是拒绝率更高，绝不会偏移最终输出分布。这正是推测解码能安全用于生产环境的唯一前提：它是纯延迟优化，不以牺牲任何输出质量为代价。

### 为什么有 N + 1 个校验分布

校验器针对“前缀加上前 i 个草稿”分别求分布，i 从 0 到 N。前 N 个分布用来裁判对应的 N 个草稿词元；最后一个则是校验器在全部 N 个草稿之后的下一个词元分布，只要前面全过关，这个词元白拿不花钱，让单步一次吐出 `N + 1` 个词元。教学代码里的 `N + 1` 次调用在真实推理引擎中对应合并成单次并行前向传播。

### 拒绝分支为何立刻返回

一旦某一步拒绝，立刻修正并返回。因为后面位置上的草稿全都是在已知错误的假设前提下生成的，对应的校验分布也不再对应真正要走下去的序列。因此每步最少产出 1 个词元（刚落脚就拒绝后采样出的残差修正词元），最多产出 `N + 1` 个词元。

### 为什么残差必须传入完整向量

`residual_dist(q, p)` 需要逐元素把两个分布相减、截断负值并重新归一化。`p_probs[i]` 只是一个浮点数（仅记了被猜中词元在草稿下的概率），足够算接受比值，却算不出残差分布。教学代码为了写法简洁在位置 0 附近用 `p_model(prefix)` 现算，而在真实实现里会把草稿循环中每步算出的完整分布 `p_dist` 直接保存下来复用，绝不会重复前向计算（而且注意 `i > 0` 时需要的是包含已接受前缀的草稿分布）。

### 温度为零的贪婪特例

当采样温度降到零时，这套规则退化为简单的精确比对：若草稿词元恰好等于校验器的最大概率词元（argmax）则接受，否则直接输出校验器的 argmax 并中止本步。

### 如何写测试验证正确性

循环运行单步 10,000 次，统计生成词元的频数直方图并与直接从 `q` 采样的结果做卡方检验，两者应在采样误差范围内完全吻合。随后故意把 `p` 扰动偏离 `q`，观察接受率下跌的同时输出直方图依然稳如磐石。

## Follow-ups

- **Level 3:** 代码里用 `p_probs[i]` 作除数，万一它等于零岂不是除零崩溃？可能发生吗？ Expected: 理论上一旦某词元能被从 `p` 中采样出来，它的概率必然大于零；不过生产代码依然会做防除零保护，并在 `p` 为零时安全处理。
- **Level 3:** `residual_dist` 什么时候会碰到除以零，此时应该返回什么？ Expected: 当 `q` 在任何位置都不比 `p` 大时（也就是两个分布完全一致），直接返回 `q` 本身即可。
- **Level 4:** 单次批量前向校验会对校验模型已经缓存的 KV Cache 产生什么影响？ Expected: 它会把缓存逻辑长度先往后推 N 格；如果第 j 个草稿被拒，引擎必须把有效长度回滚到“已接受前缀加上修正词元”的位置。
- **Level 4:** 这段单步函数最少和最多分别能吐出几个词元？ Expected: 最少 1 个（首个草稿即被拒时吐出残差采样结果），最多 `N + 1` 个（全部草稿通过外加一个免费奖励词元）。

## Wrong answers

- "只要校验器给草稿词元的概率高于某个阈值就接受。" 阈值判断会扭曲输出分布；唯有比值采样搭配残差修正才能保持分布严格一致。
- "拒绝之后直接从校验器当前位置的原分布 `q` 重新采样。" 那样会重复放大草稿原本已经偏爱的词元权重，残差分布正是为了扣除那部分已试过的概率质量。
- "为了保险起见把最后的奖励词元丢掉。" 那个词元完全出自校验器自身分布且零额外前向成本，丢掉它等于每步白白少赚一个词元。

## Taught in

课程 [第 7 阶段推测解码](../../../phases/07-transformers-deep-dive/16-speculative-decoding/) 给出了单步代码与分布一致性检验，课程 [第 10 阶段推测解码](../../../phases/10-llms-from-scratch/25-speculative-decoding/) 阐明了贪婪特例与拒绝修正规则。
