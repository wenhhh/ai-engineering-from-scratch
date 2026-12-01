---
id: loss-drops-to-zero-no-mask
title: 损失骤降至零但采样输出全无意义
card: transformers
kind: debug
level: 2
roles: [applied-ai-engineer, inference-engineer, ai-data-engineer]
rounds: [debugging, coding]
tags: [causal-mask, shift-by-one, training-loss, decoder, testing]
minutes: 8
lessons: [phases/19-capstone-projects/33-multihead-self-attention, phases/19-capstone-projects/34-transformer-block, phases/07-transformers-deep-dive/07-gpt-causal-language-modeling]
manuals: []
practice: [train-char-bigram]
cheatsheet: [gpt-from-scratch-training, nn-debugging]
related: [transformers/causal-mask-minus-infinity]
updated: 2026-11-03
---

一个词表大小为 64 的全新仅解码器语言模型在仅训练几百步后，训练损失就掉到了接近零，但采样生成的文本却毫无意义。请指出最可能的两个原因，以及能将它们区分开来的排查方法。

## Short answer

在真实文本上，训练刚起步时损失就远低于词表大小的对数且采样出乱码，最可能意味着模型偷看到了自己的目标词元。要么是因果掩码缺失，导致位置 i 通过注意力直接读取了 i 加 1 位置的词元；要么是目标序列从未做左移，使得输入与目标完全相同。请检查注意力权重：如果上三角区域有任何非零权重，说明掩码失效；如果权重呈严格的三角阵，则打印一个批次对比输入与目标列。

## Full answer

### 健康的训练过程应当是什么样

在第一步时，损失应接近词表大小的对数，对于 64 个词元而言约为 4.16。在课程的重复序列任务上，由于下一词元就等于前一词元，损失会在三个轮次内降到远低于 1.0。但在真实文本上直接归零的模型并不是学会了预测，而是在照抄。

### 原因一：掩码失效

因果掩码会在执行 softmax 前，把分数矩阵对角线以上的所有元素替换为负无穷。一旦忘加掩码，每个位置都能注意到整条序列，包括标准答案本身。正如课程所强调的：忘掉掩码，你训出来的就是一个作弊的模型。常见丢掩码的方式包括：掩码缓冲区按最大上下文构建却忘了切片到当前长度、把掩码加在了 softmax 之后，或者调用的注意力接口默认是非因果的。

### 原因二：目标未偏移

对于词元序列 `[t1, t2, t3, t4]`，输入应为 `[t1, t2, t3]`，目标应为 `[t2, t3, t4]`。如果数据加载器把同一段窗口原样返回了两次，模型就会学成恒等映射。哪怕掩码完美无缺，损失也会瞬间塌缩。

### 排查验证方法

1. **因果性测试。** 扰动位置 j 的词元，断言位置 j 之前所有位置的输出均不发生变化。课程的测试套件专门锁死了这一性质。
2. **三角阵测试。** 返回某个注意力头的权重，确认 softmax 之后严格上三角全为零。
3. **批次核查。** 打印一组输入与目标序列，确认目标正是输入向左平移一位的结果。
4. **留出集检查。** 用同一流水线计算留出文本的损失。死记硬背小语料的模型在留出集上损失很高，采样会照搬训练原文；而目标泄漏模型的采样结果则是纯粹的乱码。

### 为什么采样会暴露问题

训练期间答案直接通过输入泄漏过来，所以损失极低。到了采样生成阶段模型无处可抄，只能吐出随机噪声。真正学到语言规律的模型在两方面都会表现正常。

## Follow-ups

- **Level 2:** 第零步时你预期损失是多少，为什么？ Expected: 约等于词表大小的对数，64 个词元时约为 4.16，因为随机模型把概率均匀分配给所有词元。
- **Level 2:** 如何在数据加载器中杜绝偏移错误？ Expected: 切出一个长度为 T 加 1 的单窗口，从同一个切片返回 `window[:-1]` 和 `window[1:]`，并针对单条样本编写断言测试。
- **Level 3:** 用一句话写出因果性单元测试的逻辑。 Expected: 修改位置 j 的词元并重新前向传播整个模块，断言 j 之前每个位置的输出都保持不变。
- **Level 3:** 掩码和偏移都没问题，但损失依然低得可疑，还有哪里可能泄漏？ Expected: 验证窗口与训练数据流存在重叠，或者把填充词元算成了极易预测的目标，需检查数据划分和损失掩码。

## Wrong answers

- "这说明模型学得特别快。" 在自然文本上，不偷看目标是不可能出现接近零的损失的。
- "加一点 Dropout 做正则化就行。" Dropout 拦不住信息泄漏，只会让照抄的过程多带一点噪声。
- "把学习率调低一些。" 优化过程没有问题，坏掉的是训练目标本身。

## Taught in

[注意力机制实战项目](../../../phases/19-capstone-projects/33-multihead-self-attention/)与[模块实战项目](../../../phases/19-capstone-projects/34-transformer-block/)构建并测试了因果掩码，[因果语言建模课程](../../../phases/07-transformers-deep-dive/07-gpt-causal-language-modeling/)则定义了错位预测的损失函数。
