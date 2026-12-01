---
id: merge-order-at-encode
title: 为什么 BPE 编码时必须严格按训练顺序回放合并
card: tokenization-decoding
kind: concept
level: 2
roles: [applied-ai-engineer, ai-data-engineer, inference-engineer]
rounds: [coding, ml-depth]
tags: [bpe, merge-rank, encoding, determinism, tokenizer]
minutes: 8
lessons: [phases/10-llms-from-scratch/01-tokenizers, phases/19-capstone-projects/30-bpe-tokenizer-from-scratch, phases/05-nlp-foundations-to-advanced/19-subword-tokenization]
manuals: []
practice: [bpe-merge-step]
cheatsheet: [tokenization]
related: [tokenization-decoding/bpe-training-loop]
updated: 2026-11-03
---

编码新文本时，BPE 分词器手里已经拿到了完整的合并表。为什么编码器必须严格按照当年训练学到的先后顺序回放合并规则？如果同一个位置同时有两条合并都能触发，会发生什么？

## Short answer

编码必须精确重现训练阶段对同一段文本的切分过程，而训练当年正是一步接一步按这个顺序学会这些合并的。如果第 1 次合并造出了 `"th"`，第 5 次合并由 `"th"` 和 `"e"` 拼出 `"the"`，那么只有先有了 `"th"` 才能进一步合成 `"the"`。当同一位置有两条规则都能适用时，排名更靠前（更早学得）的合并胜出；一旦篡改这条顺序规则，同一句话就会吐出完全不同的 ID，模型收到的将是它训练时从未见过的 ID 分布。

## Full answer

### 朴素实现循环

```python
def encode_bpe(word, merges):
    symbols = list(word) + ["</w>"]
    for a, b in merges:
        i = 0
        while i < len(symbols) - 1:
            if symbols[i] == a and symbols[i + 1] == b:
                symbols = symbols[:i] + [a + b] + symbols[i + 2:]
            else:
                i += 1
    return symbols
```

这段代码对每个单词都把整张合并表从头扫到尾，时间复杂度是“词长乘以合并表长度”。对基于字符的合并表而言逻辑完全正确，但速度很慢。

### 基于排名（Rank）的高效编码器

综合项目实现从字节切分起步，循环执行：在当前序列中找出合并排名最靠前（最小 rank）的那一对可合并符号，执行合并后再次扫描，直到表里再无规则适用。生产级编码器保持完全相同的语义，只需借助邻接对排名查表加上最小优先队列即可在接近线性时间内完成。

### 为什么顺序本身就是契约

训练循环与编码器共享同一张合并表，这份共享就是整套契约。训练每次挑最高频对合并，因此包含早期合并两半的输入在训练语料里向来都是那样合并的。如果编码器擅自改成优先匹配最晚合并或最长词元，就会切出模型在训练时从未见过的碎片组合：程序不会报错崩溃，但生成的 ID 全错位了。

### 特殊词元在这里如何处理

诸如文本结束符之类的保留字符串会在进入合并循环前先精确匹配，直接映射成固定 ID。它们绝不参与任何合并步骤，因此无论合并表顺序如何都切不断、也拼不坏它们。

## Follow-ups

- **Level 2:** 为什么上面的朴素循环跑起来很慢？ Expected: 它对每个词都要遍历整张合并表，开销随合并表规模乘以词长线性膨胀。
- **Level 3:** 生产级编码器是如何把速度优化到接近线性的？ Expected: 维护相邻符号对到合并排名的映射表，并用优先队列始终弹出当前序列里排名最小的可合并对。
- **Level 3:** 拿两份不同语料各自训出相同词表大小的 BPE 分词器，同一句话编出来的 ID 会一样吗？ Expected: 不会；不同语料统计出的合并表与合并先后排名完全不同。
- **Level 3:** 用什么测试来锁死合并顺序不被改坏？ Expected: 对留出测试词编码并精确比对记录下来的标准 ID；综合项目测试还同时验证了往返编解码与特殊词元保留。

## Wrong answers

- "贪心匹配词表里最长的那个子串就行。" 那是另一套切分算法，产出的分段与训练期完全不一致。
- "合并操作满足交换律，先后顺序无所谓。" 后续合并依赖前面合并先造出来的中间符号，它们并不满足交换律。
- "把合并规则按最终词元长度排序执行。" 长度不等于排名；很长的常见片段可能很早就学到了，而某些短片段可能排在后面。

## Taught in

课程 [分词器](../../../phases/10-llms-from-scratch/01-tokenizers/) 解释了有序合并表，综合项目 [从零实现 BPE 分词器](../../../phases/19-capstone-projects/30-bpe-tokenizer-from-scratch/) 实现了基于排名的编码器，课程 [子词分词](../../../phases/05-nlp-foundations-to-advanced/19-subword-tokenization/) 给出了朴素循环及其时间开销。
