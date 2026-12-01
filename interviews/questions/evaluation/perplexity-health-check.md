---
id: perplexity-health-check
title: 困惑度为 10 说明了什么
card: evaluation
kind: concept
level: 1
roles: [ai-evaluation-reliability-engineer, ai-data-engineer, applied-ai-engineer]
rounds: [screen, ml-breadth]
tags: [perplexity, language-modeling, sanity-check]
minutes: 5
lessons: [phases/10-llms-from-scratch/10-evaluation, phases/19-capstone-projects/73-perplexity-calibration]
manuals: []
practice: []
cheatsheet: [llm-evaluation]
related: [evaluation/perplexity-padding-and-shift]
updated: 2026-11-03
---

同事汇报新检查点在留出文本上的困惑度（Perplexity）降到了 10，比上周更低，因此打算直接上线作为更强模型。这个数字代表什么含义，又有哪些信息是它无法告诉你的？

## Short answer

困惑度是每词元平均负对数似然的指数。数值 10 意味着在每个位置上，模型的不确定性相当于在 10 个选项中均匀随机猜测。只有当测试集和分词器保持不变时，越低才代表越好。它不能反映指令遵循、推理或事实准确性，因此只能将其当作健康检查，上线前仍需运行任务级评估。

## Full answer

### 定义

```text
PPL = exp( -(1/N) * sum_i log P(token_i | context) )
```

困惑度为 1 表示模型为每一个真实词元分配的概率都是 1。困惑度等于词表大小，则意味着模型呈均匀分布，什么都没学到。在标准语料上，强基座模型通常落在八到十二之间，而较差的模型在同一文本上会高于五十。

### 它会遗漏什么

模型可以通过熟练预测常见语言模式来取得很低的困惑度，却在罕见但关键的样本上表现糟糕。该数值也完全忽略对话模型真正重要的能力：遵循指令、逻辑推理以及给出正确事实。应当用它来及时发现损坏的检查点或不匹配的分词器，而不是用它来挑选最终胜出的模型。

### 采信前的两项核对

1. **同文本，同分词器。** 该指标同时依赖测试文本与分词器，在不同留出集上测得的模型结果不能直接对比。
2. **准确计数。** 将损失累加在真实词元位置上，最后再统一除以总数。填充（Pad）位置绝不能进入分母，且某一位置的 logits 预测的是下一个词元。困惑度不可能低于 1；若出现低于 1 的结果，说明累加的负对数似然变成了负数，常见原因是适配器返回了 log p 而非负 log p。

## Follow-ups

- **Level 1:** 哪个困惑度数值意味着模型对文本完全不感到意外？ Expected: 1，因为这意味着模型给每个真实词元都分配了概率 1。
- **Level 2:** 两个模型是在不同测试集上测量的，可以对比它们的困惑度吗？ Expected: 不行；该数值同时取决于测试文本和分词器，必须在同一集合上测量才能比较。
- **Level 2:** 适配器报出的困惑度是 0.8，发生了什么？ Expected: 累加损失为负值，很可能是适配器返回了对数概率而非负对数概率；困惑度不可能小于 1，这说明接口契约被破坏了。
- **Level 3:** 为什么评估要把所有非填充位置的损失求和后在末尾统一除以总数，而不是对每个批次的困惑度求平均？ Expected: 按批次求平均会让短批次里的每个词元权重高于长批次，且填充位置会拉低损失；对真实词元求和后再除才严格符合数学定义。

## Wrong answers

- "困惑度越低，助手越好用。" 它衡量的只是对文本分布的拟合度，而不是指令遵循或回答正确性。
- "两篇论文里的困惑度可以直接对比。" 困惑度依赖具体测试集与分词器，只有同集同分词器下的对比才成立。
- "目标是把困惑度压到接近 1。" 留出测试文本并非模型自己生成的分布；若测试集困惑度接近 1，反而说明测试文本可能混入了训练数据。

## Taught in

[评估课程](../../../phases/10-llms-from-scratch/10-evaluation/)将困惑度介绍为快速健康检查手段，而[困惑度与校准实战项目](../../../phases/19-capstone-projects/73-perplexity-calibration/)给出了语料级计算方法及其契约。
