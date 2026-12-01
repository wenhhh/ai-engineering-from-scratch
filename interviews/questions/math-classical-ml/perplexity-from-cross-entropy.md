---
id: perplexity-from-cross-entropy
title: 从平均交叉熵推算困惑度
card: math-classical-ml
kind: estimate
level: 2
roles: [applied-ai-engineer, ai-evaluation-reliability-engineer]
rounds: [screen, ml-breadth]
tags: [information-theory, perplexity, cross-entropy, language-model]
minutes: 6
lessons: [phases/01-math-foundations/09-information-theory]
manuals: []
practice: []
cheatsheet: [information-numerics]
related: [math-classical-ml/cross-entropy-is-kl-plus-entropy, math-classical-ml/log-probs-instead-of-products]
updated: 2026-11-03
---

一个语言模型的词表大小为 V 个词元。在留出文本上，它以自然对数单位（nats）测得的每词元平均交叉熵恰好等于 V 的自然对数。请估算其困惑度（Perplexity），并说明这个数值反映出模型的什么状态。

## Short answer

困惑度是平均交叉熵的指数，因此这里它恰好等于 V。从平均水平看，模型在每一步预测时的不确定度等价于在整个词表上完全均匀地随机猜测。正常训练好的模型应当远低于 V。不过仅凭平均值还不足以断定模型什么也没学到，因为不同的逐词元预测分布也可能凑出相同的平均值，所以还需检查具体词元的预测结果与数据本身。

## Full answer

### 困惑度的定义

```text
perplexity = e ^ H(P, Q)    when the loss is in nats
perplexity = 2 ^ H(P, Q)    when the loss is in bits
```

两种写法算出的是同一个数字，因为 1 nat 等于 1.4427 比特，指数的底数正好随对数的底数同步变化。困惑度可以直观理解为：模型在每一步平均相当于在多少个等概率候选项之间犹豫不决。困惑度为 50 意味着模型平均的不确定程度和从 50 个词元里均匀盲猜差不多。

### 本题数值推算

已知损失为 ln V，而 ln V 的指数正是 V。对 V 个词元输出均匀分布 logits 就会精确得到这个损失与这个困惑度。但其他逐词元预测模式也可能碰巧产生同样的平均损失，因此仅靠这一个汇总数字不能证明模型毫无学习成果。下结论前要检查具体词元的预测概率以及评估数据的分布。课程还给出了参考量级：GPT-2 在常见基准上的困惑度约为 30，而现代模型在代表性良好的领域文本上已降至个位数。

### 怪罪模型之前先检查的两件事

- 评估文本和分词器必须与训练配置一致。更换分词器会改变切分出的词元总数和词表大小，单词元困惑度之间将不再具有可比性。
- 在同领域文本上出现接近 V 的困惑度往往意味着流水线缺陷：例如标签流错位、词表映射错误，或者模型权重根本没有加载成功。

## Follow-ups

- **Level 2:** 如果损失改用比特（bits）而不是自然对数单位（nats）汇报，公式要怎么改？ Expected: 用 2 的损失次方替代 e 的损失次方；算出的困惑度数值完全相同。
- **Level 2:** 用通俗的话解释困惑度为 50 代表什么？ Expected: 模型平均在每一步的不确定度，相当于在 50 个词元中做均匀随机选择。
- **Level 3:** 两个模型使用了不同的分词器，能直接比较它们的困惑度吗？ Expected: 不能直接比较；两者的词元总数和词表不同，平均到每个词元上的数值衡量的不是同一件事。
- **Level 3:** 训练完成后在同领域文本上测出困惑度等于 V，你首先怀疑什么？ Expected: 怀疑流水线存在缺陷，例如标签与输入没有对齐，或者权重压根没加载进来，因为模型表现跟瞎猜没什么两样。

## Wrong answers

- "困惑度等于 V 说明模型已经完美了。" 完美模型的困惑度是 1，V 才是均匀瞎猜的结果。
- "把损失除以 V 就得到困惑度。" 困惑度是损失的指数，而不是比值。
- "在任何文本上困惑度更低都说明模型更好。" 只有在同一段文本、使用同一个分词器时才成立；更换文本或词表都会改变数字，哪怕模型本身毫无变化。

## Taught in

[信息论课](../../../phases/01-math-foundations/09-information-theory/)将困惑度定义为交叉熵的指数，并用均匀分布作为验证算例。
