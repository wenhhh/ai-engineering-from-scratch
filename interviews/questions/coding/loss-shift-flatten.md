---
id: loss-shift-flatten
title: 训练损失降到零却什么都没学到
card: coding
kind: code-reading
level: 2
roles: [applied-ai-engineer, inference-engineer, ai-data-engineer, ai-evaluation-reliability-engineer]
rounds: [coding, debugging]
tags: [cross-entropy, loss-alignment, training-loop]
minutes: 8
lessons: [phases/19-capstone-projects/36-training-loop-eval]
manuals: []
practice: [softmax-cross-entropy]
cheatsheet: [gpt-from-scratch-training]
related: [coding/softmax-shift-max, coding/bigram-beats-unigram]
updated: 2026-11-03
---

一位同事报告说，他们的语言模型在训练极早期损失就降到了接近零，但生成的样本全是乱码。批次损失计算代码如下：

```python
def calc_loss_batch(model, tokens):
    logits = model(tokens)
    return cross_entropy(logits.reshape(-1, logits.shape[-1]), tokens.reshape(-1))
```

哪里出了问题，正确版本应当如何编写？

## Short answer

计算损失时把输入本身当作了目标，导致模型学的是预测刚刚喂给它的当前词元，这是一个无需泛化就能收敛到零损失的平凡任务。位置 `t` 的预测目标必须是位置 `t + 1` 的输入词元。需要对输入切片去掉最后一个词元、对目标切片去掉第一个词元，再将两者分别展平为批次乘时间乘词表大小和批次乘时间。

## Full answer

### 序列对齐

对于输入词元 `t0, t1, t2, t3`，对应的目标应当是 `t1, t2, t3, t4`。每个位置都要预测下一个词元，因此单个训练样本窗口实际上包含上下文长度加一个原始编号。批次构造器可以提前产出移位后的两个张量，也可以在损失函数中完成移位：

```python
def calc_loss_batch(model, inputs, targets):
    logits = model(inputs)
    V = logits.shape[-1]
    return cross_entropy(logits.reshape(-1, V), targets.reshape(-1))
```

其中 `inputs = window[:-1]` 且 `targets = window[1:]`。

### 为什么要展平

交叉熵函数接收一个形状为行数乘类别数的二维矩阵和一个类别编号向量。把批次轴和时间轴展平为同一个维度，就把三维 logits 变成了二维矩阵、把二维目标变成了向量，各行损失的均值正是所有被预测位置的平均损失。展平本身不是缺陷，缺失错位对齐才是。

### 为什么症状是损失接近零

根据当前词元预测当前词元，只需要通过嵌入层和输出头学会恒等映射即可，如果权重绑定更是天然自带这一映射。训练损失会迅速塌缩，验证损失也会同步塌缩，只有查看定性生成样本时才会发现模型什么语言规律都没学到。正因如此，训练循环在每个探针步除了打印两个损失数值外，还会输出一段生成续写。

### 数值稳定性要求

对应练习任务还会检验两件事：交叉熵必须基于减去最大值后的平移 softmax 计算以避免大 logits 溢出，且返回的损失必须是样本均值而不是求和。

## Follow-ups

- **Level 2:** 训练循环中的哪个信号最先暴露出这个缺陷？ Expected: 探针步骤输出的一段生成样本，因为训练和验证两个损失数字都会显得非常理想。
- **Level 2:** 验证集损失同样接近零，为什么留出数据没能抓出问题？ Expected: 因为目标泄漏出在损失定义本身，而训练和验证两套划分共用同一个损失定义。
- **Level 3:** 滑动窗口数据集如何从源头上避免这一错误？ Expected: 数据集直接按上下文长度加一取窗口，并在数据集内部切分成输入和目标，使训练循环永远不会见到未移位的样本对。
- **Level 3:** 在监督微调数据中需要屏蔽指令词元，这个掩码应该放在移位之前还是之后？ Expected: 放在移位之后，这样被忽略的位置才能与移位后的目标对齐。

## Wrong answers

- "学习率设得太高了。" 学习率过高会导致发散或剧烈震荡，损失塌缩到零说明训练目标里存在答案泄漏。
- "展平操作把批次和时间轴混在了一起。" 展平是必需的，各行都是独立的预测任务，顺序不会影响求均值。
- "模型在训练集上过拟合了。" 过拟合表现为训练损失远低于验证损失，而这里是两者一同塌缩。

## Taught in

[训练循环课程](../../../phases/19-capstone-projects/36-training-loop-eval/)阐明了损失对齐方式与定性生成探针，而[归一化指数函数与交叉熵练习](../../../practice/softmax-cross-entropy/)则检验分批损失计算。
