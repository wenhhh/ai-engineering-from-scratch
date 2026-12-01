---
id: pre-tokenization-regex
title: 合并前那一步正则切分的作用是什么
card: tokenization-decoding
kind: concept
level: 2
roles: [applied-ai-engineer, ai-data-engineer, inference-engineer]
rounds: [coding, ml-depth]
tags: [pre-tokenization, regex, bpe, whitespace, word-boundaries]
minutes: 8
lessons: [phases/10-llms-from-scratch/02-building-a-tokenizer, phases/19-capstone-projects/30-bpe-tokenizer-from-scratch, phases/05-nlp-foundations-to-advanced/19-subword-tokenization]
manuals: []
practice: []
cheatsheet: [tokenization]
related: [tokenization-decoding/bpe-training-loop]
updated: 2026-11-03
---

在任何合并规则运行之前，生产级分词器都会先用一条正则表达式把文本切成若干片段。请演示经典正则模式对 `Hello, world! Don't stop.` 的切分结果，并解释既然合并本来就可以直接在原始字符流上跑，为什么还非要先切这一刀。

## Short answer

该正则预分词模式会把这句话依次切分成八个连续片段：`Hello`、`,`、` world`、`!`、` Don`、`'t`、` stop` 和 `.`。除第一个词外每个词都把前面的空格带在自己身上，英文缩写词在撇号处断开，标点符号独立成段。随后的 BPE 合并只能在各自片段内部进行，绝不允许跨越片段边界拼接符号。如果不做这一步预切分，训练过程就会学到跨越词边界的合并，导致词表塞满整句短语，切出的词元在新文本上的泛化能力大幅下降。

## Full answer

### 正则模式拆解

```text
'(?:[sdmt]|ll|ve|re)| ?\p{L}+| ?\p{N}+| ?[^\s\p{L}\p{N}]+|\s+(?!\S)|\s+
```

按匹配优先级依次为：常见英语缩写后缀、可选前导空格加字母词、可选前导空格加数字串、可选前导空格加标点符号串，以及纯空白符序列。其中 `\p{L}` 和 `\p{N}` Unicode 字符类必须依赖第三方 `regex` 库；Python 标准库 `re` 不支持它们，若退回 ASCII 字符类在多语言文本上就会出错。

### 为什么词首前导空格要跟着单词走

` hello` 和 `hello` 是两个完全不同的词元。把前导空格留在词首，可以让词首片段与词中片段清晰区分，解码器也能仅凭词元本身准确还原出词间空格。同样地，这也要求所有调用方必须显式声明提示词开头是否自动补一个前缀空格。

### 为什么非切不可

合并循环完全按频次贪心。在未切分的原始字符流中，字母 `"e"` 加空格加 `"t"` 的组合出现频率极高，算法会毫不犹豫地学出一个既结束前一个词又开启后一个词的跨界词元。这种碎片毫无迁移性，换一段文本就有完全不同的词对组合。提前切分能把每次合并牢牢锁在单词内部，那里才是真正具备泛化规律的结构所在。

### 另一种不切分的设计

直接面向原始文本的分词器把空格视为普通符号，让合并或剪枝算法自己去摸索边界。它无需任何语言特定规则，对无空格文字系统十分友好，但允许生成跨词片段，通常压缩率略高一点而可读性略差一点。

### 综合项目的简化版

综合项目在空白符和标点处做了一个轻量级切分。对于小型训练集而言，这已经足以把合并限制在单词内部，流水线的其余部分完全相同。

## Follow-ups

- **Level 2:** 为什么提示词开头带不带空格会导致整句话首词的词元 ID 不同？ Expected: 空格是词首词元的一部分，因此第一个词会映射成完全不同的 ID；必须显式锁定前缀空格配置。
- **Level 3:** 为什么这条正则模式离不开第三方 `regex` 库？ Expected: Unicode 字母类与数字类能覆盖 ASCII 以外的各类文字，而标准库引擎缺乏这类通用 Unicode 属性支持。
- **Level 3:** 跳过预切分、直接在原始文本上跑合并有什么利弊？ Expected: 好处是无需语言规则且天然适配无空格文字，代价是会产生跨词片段，压缩率略升但语义切分变差。
- **Level 3:** 分词器文件完全没变，但两台机器编出来的 ID 不一致，预切分环节可能是哪里出了岔子？ Expected: 其中一台机器因缺少 `regex` 模块而悄悄回退到了 ASCII 正则模式，导致预切分片段不同。

## Wrong answers

- "预分词不就是按空格 split 一下嘛。" 这条正则还要拆开缩写词、数字串、标点符号与连续空白，并且刻意把前导空格粘在词首上。
- "预切分只是顺手整理格式，合并最后还是会找到一样的子词。" 不切分的话合并会大肆跨越词边界，把词表塞满各种短语组合。
- "把标点符号和前面的单词粘在一起更合理。" 那样的话 `world!` 和 `world` 会变成两个词元，词表得为每种标点组合重复买单。

## Taught in

课程 [构建分词器](../../../phases/10-llms-from-scratch/02-building-a-tokenizer/) 给出了该正则模式与切分输出，综合项目 [从零实现 BPE 分词器](../../../phases/19-capstone-projects/30-bpe-tokenizer-from-scratch/) 解释了为何要将合并锁在词内，课程 [子词分词](../../../phases/05-nlp-foundations-to-advanced/19-subword-tokenization/) 列出了空白符陷阱。
