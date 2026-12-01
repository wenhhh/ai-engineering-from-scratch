---
id: multilingual-tax
title: 同样含义的提示词在韩语里为什么消耗更多词元
card: tokenization-decoding
kind: concept
level: 1
roles: [applied-ai-engineer, ai-data-engineer, forward-deployed-ai-engineer]
rounds: [screen, customer]
tags: [tokenization, multilingual, fertility, context-window, bytes]
minutes: 6
lessons: [phases/10-llms-from-scratch/01-tokenizers, phases/05-nlp-foundations-to-advanced/19-subword-tokenization, phases/10-llms-from-scratch/02-building-a-tokenizer]
manuals: []
practice: []
cheatsheet: [tokenization]
related: [tokenization-decoding/vocab-size-tradeoff]
updated: 2026-11-03
---

一位韩国客户反馈，同样意思的提示词用韩语写比英文版本占用了多得多的上下文窗口，账单也贵了不少。为什么会出现这种现象？模型构建者又该如何解决？

## Short answer

因为词表主要是在偏重英文的语料上训练出来的，高频合并规则都分配给了英文，其他文字只能退化为极短的碎片甚至原始字节。在早期词表上韩语平均每词耗费 2 到 3 个词元，非拉丁文字表达同一意思往往比英文多花 5 到 10 倍词元；一个汉字在 UTF-8 中占 3 个字节，缺乏合并时每个字就可能变成好几个词元。构建者的解法是扩大词表并在均衡的多语言语料上重训，这正是某主流模型家族把词表从 32K 扩增到 128K 的主要原因。

## Full answer

### 多出来的词元去哪了

字节级分词器虽然永远不会报错失败，但它只能压缩合并表里见过的字节模式。UTF-8 下每个汉字占 3 字节，日文假名占 3 到 4 字节，一个表情符号占 4 字节且可能拆成 5 个词元。如果分词器训练语料里某种文字占比极低，合并表里几乎没有属于它的高频组合，整段文本就只能近似以“一字节一词元”的惨淡比例编码。

### 客户侧的直观痛点

- 上下文窗口按词元计数，同等篇幅的文档能塞进去的内容大幅缩水。
- API 按词元计费，同样的业务请求账单直接翻倍。
- 生成延迟取决于输出词元数，该语种下的回答速度明显变慢。

课程用一句话精准概括了这一代价：受影响语种用户实际享受到的上下文窗口相当于只有英文用户的一半大。

### 模型构建者的四步对策

1. 在贴合目标语种分布的均衡语料上重新训练词表。
2. 扩容词表以留出足够合并槽位服务非拉丁文字，从 32K 跃升至 128K 正是出于这一目的。
3. 选用无需语言特定预切分、直接在原始文本上训练的工具库，以妥善处理无空格分隔的文字。
4. 按语言分门别类测量繁殖率（Fertility）并随模型卡公开披露。

### 如何科学度量多语言税

从同一份平行语料中抽取英语、西班牙语、中文、韩语和阿拉伯语的 10 组严格等义对齐句，用候选词表分别编码后比较每种语言的平均每字符词元数。这组比值就是精准的多语言税；如果用的句子并非严格等义对齐，结果只能算作粗略抽查。

## Follow-ups

- **Level 1:** 用一句话定义“繁殖率（Fertility）”。 Expected: 分词器平均每切分一个词所产出的词元数量，数值越高说明模型处理同一段意思越吃力。
- **Level 2:** 拿到一个新词表时，如何定量测量它的多语言税？ Expected: 在多种语言严格等义的平行句集上执行分词，比较各语种平均每词或每字符的词元数。
- **Level 2:** 为什么扩大词表能帮到英文以外的其他语种？ Expected: 词表变大后才有余量把合并名额分配给非拉丁文字的字节模式，让每个字或词耗费更少的词元。
- **Level 3:** 多语言税会如何冲击一个产品的商业成本模型？ Expected: 由于推理按词元计价、延迟按输出词元线性累加，同一项产品功能在受影响语种上会同时变得更贵、更慢，且可用上下文预算缩水。

## Wrong answers

- "韩语本身语法复杂，模型更难理解。" 模型只看数字 ID，多出来的开销纯粹源于分词器合并表分配不均，与语言本身无关。
- "给韩语单独换用字符级分词器。" 纯字符级会把所有序列都拉得极长，真正需要的是覆盖该文字的子词合并规则。
- "模型给韩语分配的上下文窗口本来就更小。" 窗口总词元上限是一样的，只是分词器在每个词上挥霍了过多名额。

## Taught in

课程 [分词器](../../../phases/10-llms-from-scratch/01-tokenizers/) 点明了多语言税概念，课程 [子词分词](../../../phases/05-nlp-foundations-to-advanced/19-subword-tokenization/) 列出了多语言陷阱，课程 [构建分词器](../../../phases/10-llms-from-scratch/02-building-a-tokenizer/) 给出了各文字的 UTF-8 字节计数。
