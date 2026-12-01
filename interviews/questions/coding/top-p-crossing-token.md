---
id: top-p-crossing-token
title: 漏掉跨越阈值 p 的词元的核采样实现
card: coding
kind: debug
level: 3
roles: [applied-ai-engineer, inference-engineer, ai-developer-relations-engineer]
rounds: [coding, debugging]
tags: [sampling, top-p, nucleus, generation]
minutes: 10
lessons: [phases/19-capstone-projects/35-gpt-model-assembly]
manuals: []
practice: [top-k-top-p-sampling]
cheatsheet: [bert-gpt-t5]
related: [coding/top-k-then-sample, coding/temperature-knob]
updated: 2026-11-03
---

某团队送审了一个核采样（top-p）过滤器，因为产品团队反馈在部分提示词上取较小的 p 值时会得到空分布：

```python
def top_p_filter(logits, p):
    probs = softmax(logits)
    c = np.cumsum(probs)
    out = np.where(c <= p, logits, -np.inf)
    return out
```

请找出两处缺陷，并说明在完整采样器中该过滤器必须如何与温度参数配合。

## Short answer

累积和是按词表索引顺序计算的，而不是按概率降序排列计算的，导致保留下来的集合根本不是概率最高的前缀。此外比较条件还漏掉了让累积和刚好达到 p 的那个词元，当 p 较小时可能一个词元都不剩，进而产生空分布。应当先按概率降序排列，保留累积和达到 p 的最短前缀并包含跨越阈值的那个词元，且过滤器必须运行在经过温度缩放后的 logits 上。

## Full answer

### 缺陷一：排序顺序

核采样需要保留概率质量之和达到 p 的最小高概率词元集合。这要求在求累积和之前先按概率从高到低排序。按词表索引顺序求累积和会在任意位置越过 p，留下的只是词表编号前缀，而非概率排名的前缀。

### 缺陷二：跨越阈值的词元

令累积和刚好达到或超过 p 的那个词元本身属于核集合的一部分。严格比较（或仅凭不越界条件截断）会把它排除在外。当概率最高的单个词元本身就超过 p 时，没有任何元素能满足条件，全部设为负无穷后再做 softmax 就会算出 NaN。正确做法是保留直到并包含第一个使累积和大于等于 p 的索引为止的前缀；如果浮点舍入导致总和略微达不到 p，则保留所有词元。

### 修复方法

```python
def top_p_filter(logits, p):
    probs = softmax(logits)
    order = np.argsort(-probs, kind="stable")
    c = np.cumsum(probs[order])
    cut = np.searchsorted(c, p, side="left")
    keep = order[: min(cut + 1, logits.shape[0])]
    out = np.full_like(logits, -np.inf)
    out[keep] = logits[keep]
    return out
```

对取反后的概率使用稳定排序，可在概率相同时让较小索引排在前面。

### 温度必须先于过滤执行

完整采样器依次执行：除以温度、应用 top-k、再应用 top-p，最后计算 softmax。如果把温度放到过滤之后再除以，核集合就是在温度为一的分布下选定的，用户调高或调低温度时实际产生的变化会远小于预期。GPT 组装课程将核采样列为 top-k 生成循环的扩展练习，并明确要求保留词元的概率之和至少达到 p。

## Follow-ups

- **Level 3:** 为什么过滤器返回带负无穷的 logits 而不是直接返回概率？ Expected: 这样最后的 softmax 能自动对保留词元重新归一化并使被剔除词元概率精确为零，同时也能让 top-k 和 top-p 无缝串联组合。
- **Level 3:** 当 p 等于一时，核采样会保留哪些词元？ Expected: 保留全部词元，除非浮点舍入使总和略低于一，此时按兜底规则同样保留全部词元。
- **Level 4:** 同时设置 top-k 和 top-p 时，谁先执行，顺序为什么重要？ Expected: 先执行 top-k 再在幸存者上执行 top-p；颠倒顺序可能保留下不同的词元集合，因为核质量是在不同候选集上累计的。

## Wrong answers

- "使用严格小于比较以确保永远不会超过 p。" 核采样的定义就是达到 p 的最小前缀，排除跨越阈值的词元违背定义且可能产生空集。
- "直接按索引顺序求累积和即可，词表本来就是按词频排好序的。" 在给定具体上下文时，词元编号并不按条件概率大小排列。
- "先过滤再应用温度，这样核集合更稳定。" 那样是在错误的温度下挑选核集合，温度旋钮会失去大部分效果。

## Taught in

[GPT 组装课程](../../../phases/19-capstone-projects/35-gpt-model-assembly/)在练习中紧随 top-k 加入了核采样，而[采样练习](../../../practice/top-k-top-p-sampling/)则锁定了跨越阈值的词元规则与操作顺序。
