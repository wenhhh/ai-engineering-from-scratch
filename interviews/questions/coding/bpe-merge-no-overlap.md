---
id: bpe-merge-no-overlap
title: 让两次匹配共享同一个符号的合并错误
card: coding
kind: code-reading
level: 2
roles: [applied-ai-engineer, ai-data-engineer, inference-engineer]
rounds: [coding, debugging]
tags: [bpe, tokenization, off-by-one]
minutes: 8
lessons: [phases/10-llms-from-scratch/01-tokenizers, phases/19-capstone-projects/30-bpe-tokenizer-from-scratch]
manuals: []
practice: [bpe-merge-step]
cheatsheet: [tokenization]
related: [coding/bpe-train-loop]
updated: 2026-11-03
---

该函数在选定一次 BPE 合并后重写单个词。当输入词为 `(7, 7, 7)`、合并对为 `(7, 7)` 时，它返回 `(300, 300, 7)`。请找出其中的缺陷并给出正确输出。

```python
def apply_merge(symbols, pair, new_id):
    out = []
    i = 0
    while i < len(symbols):
        if i + 1 < len(symbols) and symbols[i] == pair[0] and symbols[i + 1] == pair[1]:
            out.append(new_id)
            i += 1
        else:
            out.append(symbols[i])
            i += 1
    return tuple(out)
```

## Short answer

匹配成功后扫描指针只前移了一位而不是两位，导致本次匹配的第二个符号被再次读取，既可能触发下一次匹配，也可能被重复复制到输出中。各次匹配之间绝不能共享符号。正确结果应为 `(300, 7)`：前两个七合并为一个新编号，第三个七保持不变。

## Full answer

### 该缺陷会造成什么后果

匹配后步长若只加一，扫描器在索引零和一处识别出符号对并输出新编号后，接着又会检查索引一和二，发现它们再次匹配。词中凭空多出了一个原本不存在的符号，导致合并后的语料出错，后续每一步都会在被破坏的词上统计符号对频率。推理阶段的编码也会复用同一个函数，因此任何包含重复符号的文本都会被编码，并在解码时还原出与原输入不同的字节。

### 修复方法

```python
        if i + 1 < len(symbols) and symbols[i] == pair[0] and symbols[i + 1] == pair[1]:
            out.append(new_id)
            i += 2
```

从左向右扫描，并在匹配符号对的第二个符号之后继续推进。分词器章节中的合并循环正是这样写的，对应练习中也专门针对单步前移设置了一个会在 `[a, a, a]` 上失败的变异测试。

### 为什么从左到右的规则很重要

从左向右的无重叠替换是一种约定，训练循环与编码器必须共同遵守。如果训练时从左向右合并，而编码时从右向左合并，同一个词在训练和推理时就会得到不同的编号序列。只有两端以完全一致的方式应用合并表，它才能正常工作。

### 一项相关检查

该函数返回一个新元组。它绝不能直接写入调用方的序列，因为训练循环在构建新语料的同时仍持有旧语料。

## Follow-ups

- **Level 2:** 同样的缺陷会对下一步训练中的符号对计数造成什么影响？ Expected: 它会统计出真实语料中根本不存在的符号对，从而导致后续合并建立在错误计数之上。
- **Level 2:** 给出一个即使存在该缺陷也能得到正确结果的输入。 Expected: 只有完全不包含该符号对匹配的词才能幸免，例如配合 `(7, 7)` 的 `(7, 8, 7)`；只要出现一次匹配，就会多留出一份第二个符号的副本。
- **Level 3:** 往返测试如何捕捉到这一缺陷？ Expected: 对包含重复字节的字符串先编码再解码，然后比对字节序列，多出来的合并符号会展开出比原输入更多的字节。

## Wrong answers

- "把符号拼接后用字符串方法替换符号对。" 符号编号是整数而不是字符，直接拼接会抹掉编号之间的边界。
- "改用从右向左匹配。" 任一方向单独使用都成立，但训练和推理必须保持一致，通用约定是从左向右。
- "返回列表而不是元组以提高速度。" 词会作为字典的键使用，因此必须保持可哈希性。

## Taught in

[分词器课程](../../../phases/10-llms-from-scratch/01-tokenizers/)用每次前进两位的步长编写了合并循环，[从零实现 BPE 课程](../../../phases/19-capstone-projects/30-bpe-tokenizer-from-scratch/)解释了共享的合并契约，而 [BPE 合并练习](../../../practice/bpe-merge-step/)则重点测试重叠匹配情形。
