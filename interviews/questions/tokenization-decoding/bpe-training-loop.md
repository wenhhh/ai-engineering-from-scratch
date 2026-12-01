---
id: bpe-training-loop
title: BPE 训练的单步合并流程与最终产物
card: tokenization-decoding
kind: concept
level: 1
roles: [applied-ai-engineer, ai-data-engineer, inference-engineer]
rounds: [screen, coding]
tags: [bpe, merge-table, training, pair-counting, determinism]
minutes: 6
lessons: [phases/10-llms-from-scratch/01-tokenizers, phases/19-capstone-projects/30-bpe-tokenizer-from-scratch, phases/05-nlp-foundations-to-advanced/19-subword-tokenization]
manuals: []
practice: [bpe-merge-step]
cheatsheet: [tokenization]
related: [tokenization-decoding/why-subword-tokens]
updated: 2026-11-03
---

请在一个小型语料上推演字节对编码（BPE）的单步训练过程，并说明训练完成后真正交付的产物究竟是什么。

## Short answer

先把每个词拆成基础符号（字节或字符）。随后在全语料上统计每对相邻符号的出现次数（按词频加权），把最高频的那一对合并成一个分配了下一个空闲 ID 的新符号，重写语料中所有出现位置，不断重复直到词表达到目标大小。训练产出的核心是一份按学习先后排序的合并列表（Merge list）；词表本身可以从它推导出来，日后编码新文本也必须按完全相同的顺序回放这份合并列表。

## Full answer

### 单步演算示例

假设语料中："lower" 出现 5 次，"lowest" 出现 2 次，"newest" 出现 6 次。

```text
l o w e r      (x5)
l o w e s t    (x2)
n e w e s t    (x6)

pair counts: (w,e): 13   (e,s): 8   (s,t): 8   (l,o): 7   (o,w): 7   (n,e): 6   (e,r): 5
merge (w,e) -> we

l o we r       (x5)
l o we s t     (x2)
n e we s t     (x6)
```

重新计数后，下一步 `(we,s)` 和 `(s,t)` 同为 8 次打平。课程实现按符号对自身的字典序打破平局，确保同一语料跑两次产出完全相同的合并表。经过足够多步后，"west" 就会合成为单个符号。

### 训练循环编码的三个关键事实

1. **按词频加权**让高频词内部的符号对在早期优先胜出。
2. **先按空白与标点预切分**把合并限制在单词内部；词尾结束符还能区分“独立单词 low”与“lower 开头的 low”。
3. **合并表是有序的。** 编码阶段必须严格按照训练学得的先后顺序套用合并规则，顺序本身就是产物的一部分。

### 字节级（Byte-level）表示

以原始字节为基础符号时，前 256 个 ID 固定对应字节值，第 k 次合并得到 ID `256 + k`。每步扫描的开销与语料中符号序列的总长度呈线性关系，且随着合并不断发生，序列越来越短，因此将一百万词合并出上万个 ID 只需几秒钟。

### 最终需要交付什么

合并表（Merge table）与特殊词元表。完整的字节串词表可以随时由这两者重建出来。

## Follow-ups

- **Level 1:** 为什么要按词频加权统计符号对，而不是每个不同单词只数一次？ Expected: 合并规则必须服务于模型真实高频见到的文本，高频词出现次数多理应占更高权重。
- **Level 2:** 为什么符号对频次打平时必须以确定性方式打破平局？ Expected: 在同一语料上重训两次必须得到一模一样的合并表，否则同一段文本会映射出不同的词元 ID。
- **Level 2:** 当目标词表大小从 300 增长到 600 时，同一句话编码后的长度会怎么变化？ Expected: 编码长度会下降，因为更多合并覆盖了更长的片段；这条曲线正是压缩率曲线。
- **Level 3:** 为什么数符号对之前先把语料切分成词？ Expected: 不预切分的话合并会跨过词边界，词表会被大量无泛化能力的跨词短语塞满。

## Wrong answers

- "BPE 挑的是语义最完整的符号对合并。" BPE 只挑频次最高的对，语义只是副产品；基于似然度挑对的是另一类算法。
- "交付产物就是词表字典，合并列表可以扔掉。" 编码新文本时必须按顺序回放合并规则，光有一张词表根本不知道该如何切分新词。
- "根据初始频次统计一次性把所有合并全部选完。" 每次合并都会实时改变相邻符号对的计数，因此每步都必须重新统计。

## Taught in

课程 [分词器](../../../phases/10-llms-from-scratch/01-tokenizers/) 演算了具体合并例子，综合项目 [从零实现 BPE 分词器](../../../phases/19-capstone-projects/30-bpe-tokenizer-from-scratch/) 构建了带确定性破平局的训练循环，课程 [子词分词](../../../phases/05-nlp-foundations-to-advanced/19-subword-tokenization/) 总结了三大核心要点。
