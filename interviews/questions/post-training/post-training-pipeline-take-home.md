---
id: post-training-pipeline-take-home
title: 规划客服助手的后训练方案
card: post-training
kind: take-home
level: 4
roles: [applied-ai-engineer, forward-deployed-ai-engineer]
rounds: [take-home, system-design]
tags: [sft, dpo, qlora, pipeline, evaluation]
minutes: 45
lessons: [phases/10-llms-from-scratch/06-instruction-tuning-sft, phases/11-llm-engineering/08-fine-tuning-lora, phases/10-llms-from-scratch/08-dpo, phases/09-reinforcement-learning/09-reward-modeling-rlhf, phases/19-capstone-projects/39-instruction-tuning-sft, phases/19-capstone-projects/40-dpo-from-scratch]
manuals: []
practice: [dpo-loss, lora-forward]
cheatsheet: [llm-pipeline-capstone, rlhf-dpo, lora-fine-tuning]
related: [post-training/dpo-or-rlhf, post-training/qlora-on-one-gpu, post-training/sft-learning-rate-gap]
updated: 2026-11-03
---

居家作业（Take-home）。一家公司希望基于开源 8B 基础模型打造客服助手。他们拥有约 50,000 条带客户评分的历史客服对话、两张 24 GB GPU 以及三周时间。请在一页纸内写出完整的后训练方案：包含各阶段划分、每阶段所需数据、起步超参数配置、每阶段后的观测指标，以及重点防范的三种失效模式。

## Short answer

分为三个阶段：第一阶段使用 QLoRA 在高评分对话上做 SFT，统一对话模板并将损失掩蔽到仅计算助手回复轮次，采用低学习率训练一到三个 epoch，并在批次中混入百分之几的原始预训练文本，通过留出指令集损失、原始文本漂移和人工抽样阅读来评估。第二阶段以 SFT 检查点作为冻结参考模型运行 DPO，偏好对由同一提示词的高分和低分回答构成，选用保守的 beta，通过盲测成对评估和优选回答的绝对对数概率而非训练边界来评估。第三阶段设置发布门禁：由人工盲评的固定提示词集、拒答测试集，以及与基础模型在未覆盖任务上的能力对比。需要防范的三种失效是灾难性遗忘、评分中的长度与迎合投机漏洞，以及对偏好代理指标的过度优化。

## Full answer

### 阶段 0：数据准备

- 将全部对话统一转换为单一对话模板，并固定系统提示词。
- SFT 数据集：筛选高评分回答，并按长度、词汇多样性和干净的指令回答比进行过滤。数万条干净样本已足够，课程中的参考 SFT 阶段使用了约 27,000 条。
- 偏好数据集：针对同时拥有高分和低分回答的提示词，构建“提示词、优选、拒选”三元组。如果数据稀疏，可从 SFT 模型采样作为拒选回答，以保证偏好对处于参考模型的分布内。标注员或裁判模型在样本成对入库前必须确认采样回答确实比优选回答更差，因为基于高分数据微调后的 SFT 模型采样结果有时同样出色。目标规模为 DPO 表现良好的 5,000 到 20,000 对。
- 准备一份从未参与训练的盲测提示词评估集，外加一份覆盖客服之外任务（如短代码与算术）的遗忘检测集。

### 阶段 1：基于 QLoRA 的 SFT

两张 24 GB 显卡装不下该模型的全参数更新，因为 7B 模型的全量更新连同梯度和优化器状态需要约 56 GB。QLoRA 将基础模型保持在 4-bit，仅在注意力投影层上训练秩为 16 的适配器，显存占用约 6 GB，因此每张卡都可以独立跑一组实验。

起步配置：全量更新的课程参考 SFT 学习率为 2e-5，使用适配器时如 LoRA 课程训练器所示可适当提高学习率；训练一到三个 epoch；每个批次混入 2% 到 5% 的原始预训练文本。

观测指标：留出指令集损失、微调前后原始文本损失（预算控制在上升不超过 10% 到 15%）、适用模板任务上的精确匹配率，以及人工阅读五十条采样输出。

### 阶段 2：DPO

参考模型：合并权重后的 SFT 检查点，保持冻结。策略模型：复制一份并挂载全新适配器。beta 取值在 0.1 到 0.3 区间，训练数个 epoch，每对样本仅在回答词元上计算四个对数概率。

观测指标：在留出提示词集上与 SFT 模型进行的盲测成对对比、隐式奖励边界、优选回答的绝对对数概率、各检查点的回复长度，以及再次运行遗忘检测集。依据评估结果决定停止，而不是依据训练边界。

### 阶段 3：发布门禁

- 在固定提示词集上由人工开展盲评，分别对比 SFT 检查点与基础模型。
- 配备明确写明预期行为的拒答与安全测试集。
- 遗忘检测集。
- 保留分离的适配器以便快速回滚，仅在最终交付发布物时才合并权重。

### 三重防线

1. 灾难性遗忘：低学习率、短周期训练、混入预训练语料以及原始文本损失上升预算。
2. 评分信号投机漏洞：评分员偏爱篇幅长且迎合前提的回答，因此要监控输出长度与迎合程度，并过滤掉仅靠长度区分优劣的偏好对。
3. 代理指标过度优化：DPO 概率比可能被推离数据分布，因此要在盲测评估上早停，并选用保守的 beta。

### 三周排期

第一周：数据整理与 SFT。第二周：DPO 与首轮盲测评估。第三周：发布门禁、为最佳配置跑第二个随机种子，以及落实回滚预案。

## Follow-ups

- **Level 3:** 在这个场景下，为什么选 DPO 而不是带奖励模型的 PPO？ Expected: 数万条偏好对、两张小显存 GPU 和三周工期正好契合 DPO 的优势区间；奖励模型加 PPO 需要三个训练循环和更大的显存开销。
- **Level 4:** 如果评分是针对单条回答的一到五星评分，而不是成对比较，方案该如何调整？ Expected: 仅在同一个提示词恰好拥有处于量表两端的回答时构造偏好对，或者改用直接利用好坏单标签的非成对损失函数，而把成对数据留作评估集。
- **Level 4:** 你如何证明 DPO 阶段没有退化 SFT 已学到的能力？ Expected: 通过针对 SFT 检查点的盲测成对评估、遗忘检测集，以及优选回答的绝对对数概率；如果边界在扩大但这些指标却在下跌，这就是明确的停止信号。
- **Level 4:** 什么情况下会促使你引入带验证器的 RL 阶段？ Expected: 当任务中存在可自动校验正误的子部分时，例如核对正确的订单号或运行通过的代码片段，此时二元奖励与组相对优势能提供评分数据无法给出的精确信号。

## Wrong answers

- "跳过 SFT，直接在基础模型上跑 DPO。" DPO 需要一个已经会遵循指令的参考模型；单阶段损失属于另一类方法，而且基础模型上的偏好对也不在分布内。
- "在两张 GPU 上联合全量微调这个 8B 模型。" 这种规模的模型全量更新连同优化器状态需要约 56 GB；两张 24 GB 显卡只有借助 4-bit 基础模型和适配器才能装下。
- "直接把星级评分当成奖励去跑 PPO。" 对绝对分数做回归正是课程警告过的弱监督标签问题，而且完整技术栈既装不进算力预算也赶不上三周工期。

## Taught in

[SFT 课程](../../../phases/10-llms-from-scratch/06-instruction-tuning-sft/)设定了 SFT 的数据与超参数，[LoRA 课程](../../../phases/11-llm-engineering/08-fine-tuning-lora/)估算了 QLoRA 显存，[DPO 课程](../../../phases/10-llms-from-scratch/08-dpo/)给出了 beta 范围与评估方法，[奖励建模课程](../../../phases/09-reinforcement-learning/09-reward-modeling-rlhf/)列出了过度优化防线。
