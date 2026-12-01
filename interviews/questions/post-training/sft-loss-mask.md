---
id: sft-loss-mask
title: 为什么 SFT 损失需要跳过指令词元
card: post-training
kind: concept
level: 1
roles: [applied-ai-engineer, ai-data-engineer]
rounds: [screen, ml-depth]
tags: [sft, loss-mask, instruction-tuning, chat-template]
minutes: 6
lessons: [phases/10-llms-from-scratch/06-instruction-tuning-sft, phases/19-capstone-projects/39-instruction-tuning-sft]
manuals: []
practice: []
cheatsheet: [llm-pipeline-capstone]
related: [post-training/sft-data-quality-wins, post-training/sft-learning-rate-gap]
updated: 2026-11-03
---

你在微调一个基础模型使其学会遵循指令。队友编写的训练循环对每条序列的所有词元（包括指令部分）都计算了交叉熵损失。这会有问题吗？你会修改什么，为什么？

## Short answer

有问题。应当只对回答词元计算损失。在推理阶段，指令总是由用户提供，对指令计算梯度只会教模型去生成问题，而不是回答问题。必须将所有指令位置、填充（padding）位置以及回答边界词元的标签设为忽略索引（ignore index），使它们不产生任何损失和梯度。

## Full answer

### 掩码的作用

每条 SFT 样本都是一段连续序列：指令、边界标记与回答。模型在前向传播时依然会看到整段序列，因此注意力机制可以充分读取指令内容。但损失计算只统计边界标记之后的位置。在 PyTorch 中，通常把 `input_ids` 复制给 `labels`，并将指令、边界标记和填充位置的标签覆写为 `-100`（即 `cross_entropy` 默认的 `ignore_index`）。务必先完成错位预测（shift by one），再套用掩码，才能确保掩码准确落在对应的目标词元上。

### 为什么这不是可有可无的细节

如果不加掩码，会同时引发两个问题。第一，模型把宝贵的容量耗费在了推理时总是由用户输入的文本上。第二，指令部分的长度往往超过回答部分，导致回答词元的损失在总梯度中只占很小一部分，你真正关心的回答部分实际得到的有效学习率远低于设定值。

### 按正确的分母求平均

计算掩码后的平均损失时，应当除以回答词元的数量，而不是除以整条序列的总长度。否则较长的指令会把短回答的损失信号严重稀释。

### 多轮对话的处理

当一段对话中包含多个助手轮次时，应当对所有助手回复轮次置掩码为一，对所有用户输入轮次置零。在正式启动训练前，务必抽取一条样本将词元列与标签列并排打印出来人工核对。

## Follow-ups

- **Level 1:** 哪些位置需要被设为忽略索引？ Expected: 指令部分、填充部分以及边界标记本身；模型应当学会预测边界标记之后的内容，而不是预测边界标记本身。
- **Level 2:** 既然不算损失，为什么前向传播时还要把指令送进模型？ Expected: 回答是通过注意力机制以指令为条件生成的；损失掩码去掉的是指令的梯度目标，而不是它的上下文信息。
- **Level 2:** 如何在启动长程训练前确认掩码写对了？ Expected: 打印一条样本错位后的词元与对应标签，确认只有回答位置带有真实的词表标签。
- **Level 3:** 一个基础模型在收到问题后总是继续生成更多问题。SFT 改变了什么，又没有改变什么？ Expected: SFT 教会了对话交互模式，让模型在回复标记之后开始作答；但它并没有注入新知识，事实知识依然来自预训练。

## Wrong answers

- "指令部分的损失算额外监督信号，保留更好。" 那是在训练模型生成用户指令，同时还会稀释真正来自回答部分的梯度占比。
- "把掩码后的损失除以整条序列长度。" 那样会让长指令稀释短回答的训练信号；分母必须是有效回答词元的个数。
- "保留回复边界标记上的损失，这样模型才会自己输出它。" 边界标记是提示词模板的组成部分，推理时由提示词模板提供，模型只需预测紧随其后的回复内容。

## Taught in

[SFT 课程](../../../phases/10-llms-from-scratch/06-instruction-tuning-sft/)用 NumPy 构造了损失掩码，[综合实践 SFT 课程](../../../phases/19-capstone-projects/39-instruction-tuning-sft/)实现了带有忽略索引的批次整理函数。
