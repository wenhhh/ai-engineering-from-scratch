---
id: vocab-size-tradeoff
title: 量化评估将词表扩容至 128K 的成本与收益
card: tokenization-decoding
kind: estimate
level: 2
roles: [applied-ai-engineer, ai-data-engineer, inference-engineer]
rounds: [screen, system-design]
tags: [vocabulary-size, embedding-matrix, compression, inference-cost, estimation]
minutes: 8
lessons: [phases/10-llms-from-scratch/01-tokenizers, phases/05-nlp-foundations-to-advanced/19-subword-tokenization]
manuals: []
practice: []
cheatsheet: [tokenization]
related: [tokenization-decoding/why-subword-tokens]
updated: 2026-11-03
---

一个团队希望把新模型的词表从 32K 词元扩大到 128K 词元，模型的嵌入维度为 4,096。请用具体数字算清这一改动付出了多少成本、又买回了多少收益。

## Short answer

嵌入矩阵会从 32,000 乘 4,096（约 131 百万参数）膨胀到 128,000 乘 4,096（约 524 百万参数），光靠分词器就增加了约 400M 参数，若输出头未与输入嵌入共享权重则会再翻一倍。换来的回报是文本压缩率提升：一段在 32K 下占约 100 个词元的英文段落，在 128K 下只需约 70 个词元，生成同等文本所需的前向传播次数减少约 30%，且非英文语种受益最大。课程的经验法则是：1B 参数以下用 32k，1 到 10B 用 50 到 100k，多语言或前沿大模型用 200k 及以上。

## Full answer

### 成本账目

```text
32,000  x 4,096 = about 131M parameters
128,000 x 4,096 = about 524M parameters
difference      = about 400M
```

词表每一行都是模型必须学习的嵌入向量，稀有词元行获得的梯度更新微乎其微。小模型若硬配超大词表，会把相当大比例的参数白白耗费在查表矩阵里。

### 收益账目

| 词表大小 | 每个英文单词平均词元数 |
|---|---|
| 30,522 | 约 1.4 |
| 50,257 | 约 1.3 |
| 100,256 | 约 1.2 |
| 128,256 | 约 1.1 |
| 200,019 | 约 1.0 |

每词词元数下降意味着序列变短，每次生成回答所需的前向步数减少，同等上下文窗口也能装下更多正文。对于承载百万级请求的模型，这类输出大约能省下 30% 的前向传播次数。

### 谁受益最多

英文在 32K 时就已经压缩得相当不错了。真正受益最大的是在偏英词表里被迫拆成原始字节的其他语种文字，这正是一家主流模型家族把词表直接翻四倍从 32K 提到 128K 的原因。

### 选型落点

词表大小必须随模型参数量与语种配比同步缩放。1B 参数以下嵌入矩阵会喧宾夺主，应保持在 32k 附近；1 到 10B 之间取 50 到 100k；任何规模下只要强调多语言覆盖就向 200k 靠拢。正式定案前必须用四项指标验证：留出集每词词元数、未知词元率、压缩比以及字节级精确往返。

## Follow-ups

- **Level 2:** 为什么每词词元数更少能让推理变快？ Expected: 自回归生成每吐出一个词元就要跑一次前向传播，同一段文字编出的词元更少，前向步数自然更少。
- **Level 3:** 128K 词表对模型输出端有什么影响？ Expected: 输出分类头对每个词元也都有一行权重，因此它随嵌入矩阵同步膨胀；若输出头与输入嵌入不共享权重，新增参数量直接翻倍。
- **Level 3:** 课程中提到的模型家族当年为什么要从 32K 跳到 128K？ Expected: 为了消除跨语言压缩不公；偏英文词表让其他语言用户的有效上下文窗口缩水成一半大小。
- **Level 4:** 启动训练前怎么校验选定的词表规模是否合适？ Expected: 在留出文本上统计分语言每词词元数、未知词元率、对比参考编码器的压缩比，以及字节级精确往返一致性。

## Wrong answers

- "词表越大总是越好。" 参数量在 1B 以下时多出来的嵌入行会吞噬模型主体容量，而且生僻词行根本得不到充分训练。
- "嵌入层那点参数在整网面前只是零头误差。" 在 128K 乘 4,096 规格下，单输入嵌入矩阵就重达约 524M 参数。
- "词表大小不影响单次请求的推理费用。" 每词词元数直接决定序列长度，而序列长度直接决定前向步数和上下文预算开销。

## Taught in

课程 [分词器](../../../phases/10-llms-from-scratch/01-tokenizers/) 算出了嵌入参数账目并给出了繁殖率对照表，课程 [子词分词](../../../phases/05-nlp-foundations-to-advanced/19-subword-tokenization/) 给出了规模经验法则与验证计划。
