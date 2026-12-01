---
id: bpe-wordpiece-unigram
title: 构建子词词表的三种主流算法对比
card: tokenization-decoding
kind: tradeoff
level: 2
roles: [applied-ai-engineer, ai-data-engineer]
rounds: [ml-breadth, screen]
tags: [bpe, wordpiece, unigram, sentencepiece, vocabulary]
minutes: 8
lessons: [phases/05-nlp-foundations-to-advanced/19-subword-tokenization, phases/10-llms-from-scratch/01-tokenizers]
manuals: []
practice: []
cheatsheet: [tokenization]
related: [tokenization-decoding/bpe-training-loop]
updated: 2026-11-03
---

目前主导子词分词的有三种算法：BPE（字节对编码）、WordPiece 和 Unigram。请对比它们各自构建词表的方式，指出哪一种可以刻意为同一个词产出两种不同的切分，并说出对应选用的工具库。

## Short answer

BPE 自底向上合并最高频的相邻符号对。WordPiece 同样自底向上合并，但用“合并片频次除以两子片频次乘积”来打分，因此偏爱共现远超随机巧合的组合，并用双井号前缀标记词内延续片段。Unigram 则自顶向下工作：从庞大的候选集合出发为每个子词分配概率，逐步剪掉移除后对语料总对数似然伤害最小的片段，正因具备概率模型，它也能在训练时随机采样不同切分以做子词正则化。

## Full answer

### 三种算法的判定准则并排对比

```text
BPE merge criterion:        count(A, B)
WordPiece merge criterion:  count(AB) / (count(A) * count(B))
Unigram:                    prune the piece whose removal least lowers the corpus log-likelihood
```

第一种问的是“哪一对出现次数最多”；第二种问的是“哪一对一起出现的次数远高于各自独立频次的预期”；第三种问的是“去掉哪个片段对语料似然损失最小”。

### 代表模型家族对照

| 算法 | 构建方向 | 边界标记 | 典型使用者 |
|---|---|---|---|
| BPE | 自底向上合并 | 词首保留前导空格 | 绝大多数解码器家族，词表常见 50,257、128,256 等 |
| WordPiece | 按似然比自底向上合并 | 延续片段带 `##` 前缀 | 30,522 词元的经典编码器家族 |
| Unigram | 自顶向下剪枝 | 无预切分时用 `▁` 表示空格 | 32,000 词元的编码器-解码器家族 |

### 采样多种切分（子词正则化）

Unigram 在推理期本身就是一个概率模型：它既可以返回似然最高的最优切分，也可以按概率采样出其他合法切分。这在训练时带来了子词正则化效果，让同一个词以多种切分形态出现，从而提升模型对子词边界的鲁棒性；而两种基于合并的算法都是完全确定性的。

### 工具库选型

有一款库可以直接在原始文本上训练合并型或剪枝型词表，把空格编码为可见符号且无需预分词，因此成为多语言任务的默认选择；第二款基于 Rust 的编码库速度极快，并精准对齐主流 API 家族词表，但它只负责编码、不能训练；第三款库则将训练与服务两种能力集于一身。

### 场景选型建议

单语种模型训练选 BPE；多语种模型训练选字符覆盖率接近 0.9995 的 Unigram；对接现有 API 词表做服务选纯编码库；端侧小模型推理可选配较小词表的 Unigram。

## Follow-ups

- **Level 2:** 什么是子词正则化（Subword regularization）？ Expected: 在训练期从 Unigram 模型中随机采样不同的切分方式，让同一个词以多种子词组合形态出现以增强鲁棒性。
- **Level 2:** 用可见符号（如 `▁`）表示空格有什么好处？ Expected: 空格变成了普通字符符号，分词器无需语言特定的预切分规则，从而天然兼容无空格分隔的文字系统。
- **Level 3:** 为多语种词表选哪种算法和关键配置？ Expected: 直接在原始文本上训练 Unigram，并将字符覆盖率设为接近 0.9995，避免稀有文字退化成未知词元。
- **Level 3:** 为什么那款只负责编码的高速库不能用来训练你自己的分词器？ Expected: 它只打包了预先建好的词表与高速编码器，训练词表的功能位于另外两款库中。

## Wrong answers

- "WordPiece 和 BPE 在同一语料上会训出一样的词表。" 两者的打分准则不同，似然比会优先挑选出乎意料经常搭档的组合而非单纯高频对。
- "Unigram 跟合并算法一样是完全确定性的。" Unigram 是概率切分模型，可以刻意随机采样多种切分结果。
- "把空格编码成特殊符号的那个库本身就是一种分词算法。" 它只是一个通用工具库，既能跑自底向上合并也能跑自顶向下剪枝。

## Taught in

课程 [子词分词](../../../phases/05-nlp-foundations-to-advanced/19-subword-tokenization/) 对比了三种算法与工具库，课程 [分词器](../../../phases/10-llms-from-scratch/01-tokenizers/) 给出了具体合并准则与经典词表规模。
