---
id: read-the-constrained-decoder
title: 读懂约束解码生成循环
card: prompting-structured-output
kind: code-reading
level: 2
roles: [applied-ai-engineer, inference-engineer, agentic-ai-engineer]
rounds: [coding, ml-depth]
tags: [constrained-decoding, logit-processor, fsm, code-reading]
minutes: 8
lessons: [phases/05-nlp-foundations-to-advanced/20-structured-outputs-constrained-decoding]
manuals: []
practice: []
cheatsheet: [structured-outputs]
related: [prompting-structured-output/answer-before-reasoning, prompting-structured-output/json-mode-is-not-a-schema]
updated: 2026-11-03
---

阅读下面这段来自课程的约束生成循环代码。请解释掩码对概率分布做了什么，状态机记录了什么信息，以及为什么这个循环最终可能比无约束生成还要快。

```python
def mask_logits(logits, valid_token_ids):
    mask = [float("-inf")] * len(logits)
    for tid in valid_token_ids:
        mask[tid] = logits[tid]
    return mask


def generate_constrained(model, tokenizer, prompt, fsm):
    ids = tokenizer.encode(prompt)
    state = fsm.initial_state
    while not fsm.is_accept(state):
        logits = model.next_token_logits(ids)
        valid = fsm.valid_tokens(state, tokenizer)
        logits = mask_logits(logits, valid)
        tok = sample(logits)
        ids.append(tok)
        state = fsm.transition(state, tok)
    return tokenizer.decode(ids)
```

## Short answer

引导解码掩码会把所有非法词元的预测对数几率（logit）设为负无穷，因此经过 softmax 之后这些词元的概率变为零，采样器只能从保持输出处于语法范围内的词元中挑选。状态机记录当前在语法中所处的位置，`valid_tokens` 则返回在不脱离可接受路径的前提下能够推进状态的合法词元。它之所以可能更快，是因为下一步的搜索空间大幅缩小，而且在只剩唯一合法词元的位置甚至完全不需要调用模型。

## Full answer

### 逐步走读循环

1. 对提示词编码，并将状态机置于初始状态。
2. 在状态机未进入接受状态前循环：向模型请求词表上所有下一词元的 logits。
3. 询问状态机在当前状态下哪些词元 ID 是合法的。
4. 把其余所有词元的 logit 替换为负无穷，合法词元保持原值。
5. 基于掩码后的 logits 进行采样，追加该词元，并将状态机推进到下一状态。
6. 将词元 ID 序列解码为文本。

模型与采样器之间的这一步就是 logit 处理器（logit processor）。模型本身没有任何改动，改动的只是单步采样前的 logits。

### 合法词元集合从何而来

来自编译后的语法。由正则表达式或 JSON Schema 编译出的有限状态机（FSM），能对每个状态提供常数时间复杂度的合法词元查表。对于有限状态机无法表达的递归结构，则由上下文无关语法引擎处理。推理服务器通常以引导解码（guided decoding）的形式提供相同能力，支持 JSON、正则、选项列表和语法模式。

### 为什么可能跑得更快

课程给出了两个原因。第一，下一词元的搜索空间被缩小了。第二，成熟实现会对「强制词元（forced tokens）」跳过模型前向计算：当语法在当前位置只允许唯一一个词元（例如 JSON 键名的固定引号与冒号骨架）时，直接追加该词元而无需生成计算。示例中的这段代码尚未实现该优化。

### 这段代码解决不了的问题

语法过于严格会迫使模型编造数值，因为没有任何合法词元允许它表达「未知」。超大枚举会导致语法编译缓慢。递归模式无法用有限状态机表示。此外，在生成后再校验的重试库完全不会做这些事，因为它根本不触碰 logits。

## Follow-ups

- **Level 2:** `valid_tokens` 是从哪里得出答案的？ Expected: 来自编译后的语法；有限状态机能对每个状态提供常数时间的合法词元查表。
- **Level 2:** 生产级实现会做哪项这段循环还没做的优化？ Expected: 跳过强制词元；当当前位置只有一个合法词元时直接追加，无需发起模型调用。
- **Level 3:** 什么样的模式会让有限状态机失效？ Expected: 递归结构，例如嵌套注释或语法树，这类模式需要上下文无关语法引擎。
- **Level 3:** 如果语法强制要求严格日期格式而原文根本没有日期，这段循环会产出什么？ Expected: 一个格式完全正确但凭空编造的日期，因为没有合法词元能让模型表示未知；应在语法中允许 null 或哨兵值。

## Wrong answers

- "掩码修改了模型的权重。" 它完全不修改模型参数，只是在采样前修改当前这一步的 logits。
- "约束解码总是会拖慢生成速度。" 课程指出它往往更快，因为搜索空间更小，且强制词元可以跳过模型调用。
- "重试库干的是同一件事。" 重试库只是把模式放进提示词并在生成后校验，从不介入 logits。

## Taught in

课程[约束解码](../../../phases/05-nlp-foundations-to-advanced/20-structured-outputs-constrained-decoding/)给出了这段循环、logit 处理器、速度分析以及语法陷阱。
