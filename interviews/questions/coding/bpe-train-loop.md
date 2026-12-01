---
id: bpe-train-loop
title: 根据词频统计训练 BPE 合并列表
card: coding
kind: take-home
level: 2
roles: [applied-ai-engineer, ai-data-engineer, inference-engineer]
rounds: [coding, take-home]
tags: [bpe, tokenization, merge-table]
minutes: 30
lessons: [phases/19-capstone-projects/30-bpe-tokenizer-from-scratch, phases/10-llms-from-scratch/01-tokenizers]
manuals: []
practice: [bpe-merge-step]
cheatsheet: [tokenization]
related: [coding/bpe-merge-no-overlap, coding/tokenizer-roundtrip-specials]
updated: 2026-11-03
---

给定一个以词（每个词为字节编号元组）为键、以词频为值的语料字典，请编写生成有序合并列表的训练循环，并说明使循环保持确定性的三条规则。然后说明循环绝对不能对调用方的数据做什么。

## Short answer

每一步统计每个词内所有相邻符号对按词频加权后的出现次数，选出计数最高的符号对，将其每次出现改写为一个新编号并记录此次合并。三条规则分别是：符号对绝不跨词边界、计数相同时按元组顺序取最小者、以及当不再有重复出现的符号对时停止循环。输入字典及其元组绝不能被原地修改，每一步都必须构建新的语料字典。

## Full answer

### 训练循环

```python
def train(units, num_merges, first_id=256):
    merges = []
    units = dict(units)
    for i in range(num_merges):
        pairs = count_pairs(units)
        best = best_pair(pairs)
        if best is None or pairs[best] < 2:
            break
        new_id = first_id + i
        units = {apply_merge(word, best, new_id): freq for word, freq in units.items()}
        merges.append((best, new_id))
    return merges, units
```

最前面的编号保留给原始字节，因此第一次合并获得下一个空闲编号，后续每次合并依次递增分配。按训练顺序排列的合并列表就是分词器本身。对新文本编码时必须按完全相同的顺序应用这些合并，推理阶段哪怕打乱顺序也会解码出截然不同的编号流。

### 加权计数

一个出现五次的词中的符号对，应当为总计数加上五而不是一。如果每个词只计一次，罕见的长词就会压倒常见短词，从而改变合并顺序。符号对绝不能跨越一个词的末尾和下一个词的开头；按词切分正是不让合并越界、并使分词器能够泛化的关键。

### 平局裁决与停止规则

两个计数相同的符号对必须在每次运行时以相同方式决出胜负，因此规定按元组顺序最小者胜出。如果没有这条固定规则，字典遍历顺序就会左右结果，导致同一语料上的两次训练产出不同的分词器。当最高计数低于二时循环提前停止，因为只出现一次的符号对无法带来任何压缩，只会白白消耗词表槽位。

### 不要修改输入数据

调用方传入的字典及其元组必须保持原样。清空并原地回填字典，或者先转成列表再原地改写元组，都会破坏调用方可能仍在使用的原始数据。每一步都应由合并后的新词构建一个新字典。

## Follow-ups

- **Level 2:** 随着训练推进，符号总数为什么会减少，这对单步开销有何影响？ Expected: 每次合并都会缩短词的长度，因此整个语料中需要统计的符号对变少，后续步骤反而更快。
- **Level 2:** 平局裁决规则保护了什么性质？ Expected: 可复现性，保证同一语料在任意机器上都生成完全一致的合并列表。
- **Level 3:** 如果某一步之后两个原本不同的词合并成了相同的元组，新字典该如何处理？ Expected: 把它们的词频相加合并，而不能只保留最后遍历到的那一个。
- **Level 3:** 词表大小与合并次数之间有什么关系？ Expected: 等于基础字节块大小加上每次合并新增的一个编号，再加上所有预留的特殊词元编号。

## Wrong answers

- "每个词里的符号对只计一次。" 按词频加权才能让高频常见组合尽早胜出。
- "直接取第一个达到最大计数的符号对。" 字典顺序在不同输入构造方式下并不稳定，这会让分词器失去可复现性。
- "一直合并到耗尽合并次数预算为止。" 仅出现一次的符号对没有任何压缩收益，只会浪费词表容量。

## Taught in

[从零实现 BPE 课程](../../../phases/19-capstone-projects/30-bpe-tokenizer-from-scratch/)给出了训练循环与合并表契约，[分词器课程](../../../phases/10-llms-from-scratch/01-tokenizers/)手工演示了合并序列，而 [BPE 合并练习](../../../practice/bpe-merge-step/)则检验平局裁决与停止规则。
