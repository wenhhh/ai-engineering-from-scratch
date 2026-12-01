---
id: layernorm-not-batchnorm
title: 为什么 Transformer 跨特征而非跨批次归一化
card: deep-learning
kind: tradeoff
level: 3
roles: [inference-engineer, applied-ai-engineer, ai-data-engineer]
rounds: [ml-depth, design-review]
tags: [normalization, layer-norm, batch-norm, rmsnorm, transformers]
minutes: 12
lessons: [phases/03-deep-learning-core/07-regularization]
manuals: []
practice: [layer-norm-rms-norm, batch-norm]
cheatsheet: [deep-learning-training]
related: [deep-learning/train-mode-and-eval-mode, deep-learning/inverted-dropout-scale]
updated: 2026-11-03
---

一个团队把视觉模型的训练配方移植到 Transformer 上，并保留了批归一化。结果训练变得不稳定，而且一次生成一条序列时输出全是乱码。请解释为什么 Transformer 改用层归一化，以及什么时候你会更进一步采用 RMSNorm。

## Short answer

批归一化沿批次维度对每个特征做归一化，因此统计量依赖于批大小以及同批次里的其他序列：小批量下统计量噪声很大，批大小为 1 时方差为零且毫无意义，而且训练和推理必须走不同的代码路径。层归一化只跨单个样本的特征维度计算，完全不依赖批次且训练与推理计算完全一致，这正是变长序列和单条序列生成所需要的特性。RMSNorm 进一步省去了均值减法和平移参数，精度保持不变的同时能节省约 10% 的归一化开销，因此大多数近期大语言模型都采用它。

## Full answer

### 批归一化及其两重依赖

对于每个特征，批归一化减去当前批次的均值、除以带 epsilon 的批次标准差，再乘以可学习的缩放参数 gamma 并加上平移参数 beta。这带来两个问题。第一，一个样本的结果取决于同批的其他样本。课程给出的下限大约是批大小 32：低于该值统计量就会充满噪声，批大小为 1 时方差直接为零。第二，推理时可能没有批次可用，因此必须改用训练阶段以动量 0.1 收集的滑动平均值，这又引入了第二套代码路径和第二类缺陷来源。序列模型正好同时踩中两个坑：序列长度变化不定，显存限制了批大小，而且文本生成时往往每次只跑一条序列。

### 层归一化

层归一化在单个样本的 D 个特征上计算均值和方差，并仅对该样本自身做归一化。它不依赖批次，不需要滑动平均，训练和推理执行的计算完全相同。Transformer 会在每个注意力块和前馈块周围放置层归一化：放在模块之后称为 Post-LN 布局，放在模块之前称为 Pre-LN 布局，课程指出 Pre-LN 的训练更加稳定。

### RMSNorm

RMSNorm 直接除以特征的均方根再乘以 gamma，既不做减均值也不设 beta。其背后的观察是：重新中心化对精度贡献微乎其微却消耗计算，去掉后可以在保持同等精度的前提下减少约 10% 的归一化开销。在数十亿参数规模的模型上这笔节省相当可观，因此绝大多数现代大语言模型都选择了 RMSNorm。

### 批归一化究竟为何有效

最早提出的「内部协变量偏移」解释已被证明并不准确。真正的收益来自更平滑的损失曲面和更有预测性的梯度，让优化器能够采用更大的步长。层归一化和 RMSNorm 无需依赖批次也能带来同样效果。

## Follow-ups

- **Level 3:** 批归一化在推理时需要什么而层归一化不需要？ Expected: 需要训练时收集的均值和方差滑动平均；层归一化直接从当前样本自身计算统计量。
- **Level 3:** Transformer 块把归一化放在什么位置？ Expected: 在 Post-LN 中放在每个注意力和前馈块之后，在 Pre-LN 中放在它们之前，其中 Pre-LN 训练更稳定。
- **Level 4:** RMSNorm 去掉了什么，代价和收益如何？ Expected: 去掉了均值减法和平移参数；课程指出其精度与层归一化相当，同时减少约 10% 的归一化开销。
- **Level 4:** 为什么最早关于批归一化有效性的解释不再受认可？ Expected: 后续研究表明，收益源于更平滑的损失曲面和更小的 Lipschitz 常数，使优化器能迈出更大的更新步。

## Wrong answers

- "批归一化只是需要更大的批大小而已。" 生成阶段每次只处理一条序列且长度各异，根本解法是改用不跨批次统计的归一化方式。
- "层归一化正则化更弱，只是一种折中。" 它沿特征维度归一化，恰好契合序列数据的结构，并且消除了训练与推理之间的行为差异。
- "RMSNorm 是会损失精度的近似方案。" 课程记录显示它能保持同等精度，重新中心化几乎不带来收益却耗费计算。

## Taught in

[正则化课程](../../../phases/03-deep-learning-core/07-regularization/)从零实现了这三种归一化方法，并解释了 Transformer 的选型理由。
