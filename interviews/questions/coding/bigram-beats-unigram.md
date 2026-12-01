---
id: bigram-beats-unigram
title: 训练最小语言模型并超越基线
card: coding
kind: take-home
level: 3
roles: [applied-ai-engineer, ai-data-engineer, ai-evaluation-reliability-engineer]
rounds: [coding, take-home]
tags: [training-loop, baseline, held-out-loss, bigram]
minutes: 30
lessons: [phases/19-capstone-projects/36-training-loop-eval]
manuals: []
practice: [train-char-bigram]
cheatsheet: [gpt-from-scratch-training, text-processing-classic]
related: [coding/loss-shift-flatten, coding/lr-peak-sweep]
updated: 2026-11-03
---

为下一字符 logits 表编写一个训练循环：每个上下文字符占一行，每个下一字符占一列。在固定步数预算和给定种子的随机数生成器下，用梯度下降在文本上训练它，直到其留出集负对数似然（NLL）低于忽略上下文的模型。请说明为了让这一对比有意义，留出集检查必须满足什么条件。

## Short answer

构造样本对时以当前字符作为上下文、后续字符作为目标，对每行计算 log-softmax，并在步数预算内对训练样本对的目标负对数概率均值做梯度下降。留出集检查必须在训练从未见过的固定划分上评测，对二元语法模型和一元语法基线使用完全相同的损失定义，且只有当二元语法模型的留出集指标更低时才算通过。可复现性来自使用调用方传入的随机数生成器初始化参数表，而非依赖全局随机数状态。

## Full answer

### 模型与训练循环

```python
def train(text, rng, steps, lr):
    pairs = [(ord(a), ord(b)) for a, b in zip(text, text[1:])]
    W = rng.normal(0, 1, (V, V))
    for _ in range(steps):
        logits = W[[a for a, _ in pairs]]
        logp = log_softmax(logits)
        grad = softmax(logits)
        grad[np.arange(len(pairs)), [b for _, b in pairs]] -= 1
        gW = np.zeros_like(W)
        np.add.at(gW, [a for a, _ in pairs], grad / len(pairs))
        W = W - lr * gW
    return W


def next_log_probs(W, context):
    return log_softmax(W[context])
```

样本对的方向决定了整个模型：上下文在前，目标在后。如果把顺序颠倒，训练出的是预测前一个字符的模型；而把每个下一字符当作自身的上下文，则学不到任何前后转移规律。

### 梯度符号

参数更新必须减去梯度。如果改成加上梯度，损失就会持续上升，这在第一次评估时就会暴露出来，也是练习测试检查的第一个变异体。

### 留出集检查

训练循环课程的规则是：评估必须在固定的留出切片上无梯度运行，且数值在多次运行间必须可比。对于本任务而言，这包含三点要求。其一，留出集划分必须在训练开始前固定好，且绝不被训练循环接触。其二，不考虑上下文、仅按训练文本字符频率预测的一元语法基线，必须使用完全相同的损失定义在同一批留出字符上评分。其三，只有当二元语法模型的留出集损失严格更低时才算通过。仅在训练文本上胜出却在留出文本上落败的模型，只是死记硬背了训练集。

### 步数预算

步数预算是契约的一部分。超出预算才达到目标损失的循环依然算失败；在真实训练任务中，这正是按计划完成任务与算力超支的区别。

## Follow-ups

- **Level 3:** 为什么评分函数要返回对数概率而不是原始 logits？ Expected: 计算损失需要每一行都是归一化分布，原始 logits 在不同上下文之间无法直接比较。
- **Level 3:** 模型在训练文本上击败了基线，但在留出文本上输了，发生了什么？ Expected: 它记住了训练样本对而非学到泛化规律，设立留出集正是为了捕捉这种过拟合。
- **Level 4:** 这个极简循环如何对应到课程中的完整训练循环？ Expected: 样本对构造对应右移一位的输入输出对齐，行查找对应前向传播，留出集检查对应固定验证评估，而步数预算对应学习率调度的总步数。

## Wrong answers

- "为了省时间直接在训练文本上评估。" 这样测出来的只是记忆能力，与基线的对比也就失去了意义。
- "从全局随机状态初始化权重表。" 同一颗种子下的两次运行会得到不同结果，可复现性测试会失败。
- "一直训练到损失不再下降为止。" 步数预算是契约的一部分，无上限循环会掩盖收敛过慢或停滞的运行。

## Taught in

[训练循环课程](../../../phases/19-capstone-projects/36-training-loop-eval/)规定了留出集评估与损失对齐的规则，而[字符二元语法练习](../../../practice/train-char-bigram/)则要求在步数预算内训练这个最小模型。
