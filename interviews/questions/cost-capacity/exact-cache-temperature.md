---
id: exact-cache-temperature
title: 上线前审查精确匹配缓存代码
card: cost-capacity
kind: code-reading
level: 2
roles: [applied-ai-engineer, ai-data-engineer, inference-engineer]
rounds: [coding, debugging]
tags: [exact-cache, hashing, eviction, temperature]
minutes: 10
lessons: [phases/11-llm-engineering/11-caching-cost]
manuals: []
practice: []
cheatsheet: [llm-cost-caching]
related: [cost-capacity/two-cache-layers]
updated: 2026-11-03
---

阅读下面这段来自缓存课程的精确匹配缓存代码。它为什么拒绝所有正温度的请求，缓存键包含哪些内容及其原因是什么，以及在投入生产前你会修改哪些地方？

```python
class ExactCache:
    def __init__(self, max_size=1000, ttl_seconds=3600):
        self.cache = {}
        self.max_size = max_size
        self.ttl = ttl_seconds
        self.hits = 0
        self.misses = 0

    def _hash(self, model, messages, temperature):
        key_data = json.dumps({"model": model, "messages": messages, "temperature": temperature}, sort_keys=True)
        return hashlib.sha256(key_data.encode()).hexdigest()

    def get(self, model, messages, temperature=0.0):
        if temperature > 0:
            self.misses += 1
            return None
        key = self._hash(model, messages, temperature)
        if key in self.cache:
            entry = self.cache[key]
            if time.time() - entry["timestamp"] < self.ttl:
                self.hits += 1
                entry["access_count"] += 1
                return entry["response"]
            del self.cache[key]
        self.misses += 1
        return None

    def put(self, model, messages, temperature, response):
        if temperature > 0:
            return
        if len(self.cache) >= self.max_size:
            oldest_key = min(self.cache, key=lambda k: self.cache[k]["timestamp"])
            del self.cache[oldest_key]
        key = self._hash(model, messages, temperature)
        self.cache[key] = {"response": response, "timestamp": time.time(), "access_count": 1}
```

## Short answer

这套缓存只服务于确定性调用。正温度意味着调用方希望得到采样变化，直接重放旧结果会在不通知调用方的情况下抹掉这种随机性，因此缓存将这类请求一律视为未命中且不予存储。缓存键对模型、完整消息列表和温度做哈希，并使用有序键序列化以保证相同请求始终生成相同字节。投入生产之前，缓存键必须补齐其余所有影响输出的参数，淘汰策略要从全表扫描最早写入条目改为最近最少使用策略，并且需要增加定期清理，因为当前过期条目只有在被读取时才会被删除。

## Full answer

### 温度守卫

`get` 和 `put` 在温度大于零时都会提前返回。课程的原则是精确缓存只适用于确定性调用：相同模型、相同提示词、零温度。把之前采样得到的结果返回给一个要求随机变化的调用方，会静默改变接口语义，这比缓存未命中更糟糕。

### 缓存键包含什么，又漏掉了什么

键中包含了模型（同一提示词换用不同模型会得到不同答案）、完整消息列表（系统提示词和历史上下文都属于请求的一部分）以及温度。`sort_keys=True` 保证序列化稳定，使两个调用方即使按不同键顺序构造相同字典也能算出相同的哈希。但它漏掉了其他会改变回答的字段：温度之外的采样参数、最大输出限制、工具定义以及响应格式要求。必须把这些字段一并加入键中，否则缓存会返回另一套参数下生成的结果。

### 过期清理是惰性的

存活时间仅在读取时检查。一条超过生命周期的记录会一直留在内存里，直到有人读到它或被淘汰挤出。增加周期性扫描，或在 `put` 时顺带清理过期条目，才能避免内存被无效数据长期占用。

### 淘汰是全表扫描且按写入时间先出

达到容量上限时，`put` 会扫描全部条目以找出时间戳最早的键。缓存满载后每次插入都要付出线性时间的扫描代价，而且它按插入时间淘汰，意味着早早写入的热门条目也会最先被踢出。课程的第一道练习要求改用按最近访问时间淘汰的 LRU 策略，代码里的 `access_count` 字段虽然暗示了访问统计，却尚未真正实现这一机制。

### 用数据证明缓存确实省钱

缓存对象记录了命中次数与未命中次数。课程中的成本追踪器会在每次调用记录缓存状态，并结合价目表根据命中次数换算实际节省的金额。在争论命中率高低之前，先把这套统计接进去。

## Follow-ups

- **Level 2:** 为什么序列化时要开启有序键排序？ Expected: 不同调用方构造字典时键的插入顺序可能不同，字节序一变就会让同一请求算出不同的哈希值。
- **Level 3:** 缓存键还漏掉了哪些请求字段？ Expected: 所有其他会改变输出的字段，例如其余采样参数、输出长度限制、工具定义以及响应格式。
- **Level 3:** 达到容量上限时当前的淘汰逻辑怎么工作，课程练习要求改成什么？ Expected: 它扫描全部条目找出写入时间戳最早的那条并删除。练习要求改为按最后访问时间淘汰的最近最少使用策略。
- **Level 4:** 如何证明这套缓存确实收回了成本？ Expected: 在每次调用记录缓存状态，并像课程里的成本追踪器那样结合价目表根据命中次数计算节省下来的费用。

## Wrong answers

- "温度检查没必要，能命中缓存总是好事。" 正温度表示调用方需要采样多样性。重放旧响应会在无人知晓的情况下破坏这一行为。
- "只对用户消息做哈希就够了。" 同一个问题在不同的系统提示词、模型或工具集下，正确答案完全不同。
- "设置存活时间就会自动删除过期条目。" 当前实现只是在读取时隐藏并顺带删除过期条目，没人读到或触发淘汰前它会一直占着内存。

## Taught in

本问题出自[缓存与成本课程](../../../phases/11-llm-engineering/11-caching-cost/)构建的精确缓存示例及其替换淘汰策略的第一道练习。
