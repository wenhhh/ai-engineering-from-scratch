---
id: constrained-decoding-how
title: 语法约束如何改写 Logits 且为何反而更快
card: tokenization-decoding
kind: concept
level: 2
roles: [applied-ai-engineer, agentic-ai-engineer, forward-deployed-ai-engineer]
rounds: [ml-depth, system-design]
tags: [constrained-decoding, logit-processor, json-schema, finite-state-machine, structured-output]
minutes: 8
lessons: [phases/05-nlp-foundations-to-advanced/20-structured-outputs-constrained-decoding]
manuals: []
practice: []
cheatsheet: [structured-outputs]
related: []
updated: 2026-11-03
---

分类提示词要求模型从三个标签里选一个输出，结果模型写了一整段话导致下游解析器崩溃。业界有三层解决办法。请解释其中最强硬的那一层是如何在 Logits 层面工作的，以及为什么它往往比自由生成还要快而不是更慢。

## Short answer

提示词工程只是“好言相劝”，服务商的结构化输出接口是在服务端兜底，而受限解码（Constrained decoding）则是在本地直接修改 Logits。每生成一个词元时，Logit 处理器都会根据编译成状态机的 JSON Schema、正则表达式或上下文无关文法算出当前合法的词表子集，并将所有其余词元的 Logit 设为负无穷，使 Softmax 只把概率分配给合法续写，从而令非法格式在数学上绝无可能出现。之所以反而更快，是因为每步候选搜索空间大幅缩小，而且语法唯一强迫的固定词元（如固定键名）可以跳过模型直接输出。

## Full answer

### 三层实现路径对比

1. **提示词约束：** 写明“只返回 JSON 对象”。课程测得即便在强模型上合规率也只有约 80%，小模型更低，算不上工程契约。
2. **服务商原生结构化输出：** 由模型服务商在服务端施加约束。对支持的 Schema 非常可靠，但会锁定特定服务商。
3. **本地受限解码：** 约束逻辑运行在你自己的解码循环里，适用于任何开源或本地模型。

### 解码主循环示例

```python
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

状态机实时追踪文法已满足的进度。`valid_tokens` 返回能令状态机继续留在合法接受路径上的词元集合，掩码操作将其余词元统统置为负无穷。由于词表通常高达 100k 量级，每个状态对应的掩码都会预先编译缓存好。

### 有限状态机 vs 上下文无关文法引擎

正则表达式或扁平 JSON Schema 可以直接编译成有限状态机，实现每个状态常数时间查表获取合法词元。但遇到嵌套评论、抽象语法树等递归 Schema 时，就必须动用上下文无关文法（CFG）引擎，现代实现在解码期的额外开销几乎为零。推理引擎通常将两者统称为引导式解码（Guided decoding）。

### 为什么往往比自由生成更快

每一步候选空间急剧收缩，采样开销更低。更重要的是，结构化文本中大片片段完全由文法唯一敲定：比如左大括号、带引号的固定键名和冒号，优秀的实现会跳过模型前向推理直接吐出这些必然词元，只在文法真正存在分支选择的地方才调用模型。

### 不碰 Logits 的重试型工具库

另一类基于重试的客户端库做法完全不同：它把 Schema 拼进提示词，拿到输出后解析校验，一旦失败就带上报错重试（默认最多 3 次）。它胜在跨所有云端服务商通用，但每次重试都要多付延迟和费用，属于完全不同的技术路线而非弱化版受限解码。

## Follow-ups

- **Level 2:** 有限状态机在什么结构下会不够用？ Expected: 遇到递归 Schema 时不够用；有限状态机只能把递归展开到固定深度，此时必须换用上下文无关文法引擎。
- **Level 3:** 服务商提供的普通 JSON 模式能保证什么、不能保证什么？ Expected: 只保证输出是合法的 JSON 语法，绝不保证符合你定义的字段 Schema；必须始终传入完整 Schema。
- **Level 3:** 基于重试的校验库与 Logit 处理器在本质上有什么不同？ Expected: 重试库从不修改模型的输出概率分布，只是事后检验并在失败时重跑，因此每次失败都会增加额外延迟与调用成本。
- **Level 4:** Schema 里有一个包含 10,000 个枚举项的字段，导致状态机编译超时怎么办？ Expected: 先用检索器根据查询筛选出一小份候选枚举子集，再只针对这批候选生成受限解码掩码。

## Wrong answers

- "受限解码能保证模型输出的答案在事实上也是对的。" 它只保证输出绝对符合语法结构；语法完美但内容胡说八道的错答照样能通过校验。
- "每吐一个词都要查一遍语法，生成肯定会变慢。" 各状态的合法词元掩码早就预计算好了，而且必然词元还能直接跳过模型前向计算，整体反而常更快。
- "只要在提示词里多塞几个少样本示例就能做到 100% 合规。" 课程数据显示仅靠提示词合规率大约只有 80%；需要硬契约就必须控住 Logits 或走服务端结构化接口。

## Taught in

课程 [结构化输出与受限解码](../../../phases/05-nlp-foundations-to-advanced/20-structured-outputs-constrained-decoding/) 实现了 Logit 处理器并对比了三层解决路径。
