---
id: kv-cache-capacity-slide
title: 会丢失最后一个槽位的 KV 缓存
card: coding
kind: code-reading
level: 3
roles: [inference-engineer, applied-ai-engineer]
rounds: [coding, debugging]
tags: [kv-cache, decode, capacity, sliding-window]
minutes: 10
lessons: [phases/19-capstone-projects/35-gpt-model-assembly]
manuals: []
practice: [kv-cache-append]
cheatsheet: [inference-optimization]
related: [coding/top-k-then-sample]
updated: 2026-11-03
---

某解码循环在预分配的缓存中保存键和值，并将单个查询与已存储的前缀做注意力计算。生成总是比配置的上下文长度少一个词元就停止，且长提示词最初几个词元会关注到额外的全零行。缓存代码如下：

```python
class KVCache:
    def __init__(self, max_len, d_k, d_v):
        self.k = np.zeros((max_len, d_k))
        self.v = np.zeros((max_len, d_v))
        self.n = 0

    def append(self, k, v):
        k = np.atleast_2d(k)
        v = np.atleast_2d(v)
        self.n += k.shape[0]
        if self.n >= self.k.shape[0]:
            raise ValueError("cache full")
        self.k[self.n - k.shape[0]:self.n] = k
        self.v[self.n - k.shape[0]:self.n] = v

    def keys(self):
        return self.k
```

请从代码出发解释这两个现象并修复它们。

## Short answer

容量检查拒绝了恰好填满容量的追加操作，导致最后一个槽位永远无法使用，生成也会提前一个词元停止。同时计数器在检查之前就已更新，一旦某次追加被拒绝，缓存记录的长度就会出错。读取接口返回的是整块缓冲区而非已填充的前缀，使注意力计算看到了空的全零行。应当在修改计数器之前校验当前长度加上新步数是否超过容量，并只返回前 `n` 行的视图。

## Full answer

### 缺陷一：边界条件

刚好把缓存填满到容量的追加操作是完全合法的。检查逻辑只应在新长度会超出容量时才拒绝。使用严格比较会导致最后一行变成死区，按上下文长度分配缓存的生成循环就会少生成一个词元并提前终止。

### 缺陷二：计数器更新顺序

在校验前先增加长度，会导致一次失败的追加让缓存宣称自己存下了根本没写入的步数。下一次调用便会越界写入真实数据之后，或者错误地拒绝本该合法的追加。对应练习的规则是：被拒绝的追加不得改变任何状态。

### 缺陷三：返回视图范围

`keys()` 返回了缓冲区中的每一行，无论是否已填充。查询因此会与全零行做注意力计算，这些零行在 softmax 之后仍会分走概率权重，从而在较短前缀时稀释输出。应当只返回前 `n` 行。

### 修正后的类

```python
    def append(self, k, v):
        k = np.atleast_2d(k)
        v = np.atleast_2d(v)
        if k.shape[0] != v.shape[0]:
            raise ValueError("keys and values differ in steps")
        if self.n + k.shape[0] > self.k.shape[0]:
            raise ValueError("cache full")
        self.k[self.n:self.n + k.shape[0]] = k
        self.v[self.n:self.n + k.shape[0]] = v
        self.n += k.shape[0]

    def keys(self):
        return self.k[:self.n]

    def values(self):
        return self.v[:self.n]
```

将数据拷贝进预分配缓冲区也能避免调用方后续修改原数组时波及缓存内容。

### 这如何衔接生成循环

GPT 组装课程的生成器通过丢弃最旧的词元，使活动窗口在提示词与生成词元之和即将超限时仍保持在上下文长度内。底层具有固定容量的缓存在职责上需要遵循同样清晰的边界：要么拒绝超限追加并由外层循环滑动窗口，要么主动淘汰最旧的行。对应练习固定了拒绝追加的版本，以明确界定容量边界。

## Follow-ups

- **Level 3:** 解码单步如何利用已存储的键和值？ Expected: 用当前单个查询与所有已存键计算点积分数，除以键维度的平方根，经 softmax 归一化后对已存值做加权求和。
- **Level 3:** 另一个缺陷是每次追加都从第零行开始写，会有什么现象？ Expected: 新步数会不断覆盖旧数据，注意力只能看到最近一次追加的内容，模型彻底丢失历史上下文。
- **Level 4:** 分页缓存会在哪些地方改变这一设计？ Expected: 容量变成由多个请求共享的固定大小块池，当追加需要新块时可以排队等待或抢占换出，而不是直接让请求失败。

## Wrong answers

- "使用大于等于比较以确保缓存永远不会溢出。" 这样连刚好填满的操作也会被拒绝，白白浪费最后一个槽位。
- "直接返回完整缓冲区即可，全零行不会产生影响。" 零键经过 softmax 后依然带有正权重，会把输出向零值向量拉偏。
- "先更新计数可以让切片索引更简单。" 一旦追加被拒绝，缓存长度状态就会被破坏。

## Taught in

[GPT 组装课程](../../../phases/19-capstone-projects/35-gpt-model-assembly/)使用滑动窗口将生成限制在上下文长度以内，而 [KV 缓存练习](../../../practice/kv-cache-append/)则固化了容量规则与已填充前缀视图契约。
