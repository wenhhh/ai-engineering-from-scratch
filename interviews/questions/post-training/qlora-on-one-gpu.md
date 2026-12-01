---
id: qlora-on-one-gpu
title: 在单张 24 GB GPU 上微调 7B 模型
card: post-training
kind: estimate
level: 2
roles: [applied-ai-engineer, inference-engineer]
rounds: [screen, system-design]
tags: [qlora, lora, gpu-memory, nf4, fine-tuning]
minutes: 10
lessons: [phases/11-llm-engineering/08-fine-tuning-lora]
manuals: []
practice: [lora-forward]
cheatsheet: [lora-fine-tuning, quantization]
related: [post-training/lora-parameter-count]
updated: 2026-11-03
---

你只有一张 24 GB 显存的 GPU，想在自己的指令数据上微调一个 7B 模型。请依次梳理全量更新、LoRA 和 QLoRA 的显存占用，并说明为什么最后一种能放得下。

## Short answer

对 7B 模型做全量更新需要约 56 GB 显存：半精度的权重、梯度以及每个参数对应的两份半精度优化器状态。LoRA 保留半精度基础权重，但只训练很小的适配器，因此梯度和优化器状态大幅缩减，整体运行占用约 18 GB。QLoRA 将冻结的基础模型以 4-bit 存储，权重仅占约 3.5 GB，并以半精度训练适配器，从而将总占用压到约 6 GB，在 24 GB 显卡上为激活值留出了充足空间。

## Full answer

### 显存占用对比表

| 方法 | 模型权重 | 训练总占用 | 适配硬件 |
|---|---|---|---|
| 全量更新，FP16 | 14 GB | 计入激活值前约 56 GB（激活值视负载而定） | 单张 80 GB 数据中心 GPU |
| FP16 基础模型上的 LoRA | 14 GB | 约 18 GB | 单张 40 GB GPU |
| QLoRA，4-bit 基础模型 | 3.5 GB | 约 6 GB | 单张 24 GB 消费级 GPU |

56 GB 来自每参数两字节的权重、两字节的梯度，以及两份优化器状态，激活值还要另外叠加计算。上述估算甚至假设优化器状态也用半精度存储。标准 Adam 会用 FP32 保存状态，因此常规全量更新实际需要的显存只多不少。适配器省掉了全部冻结权重对应的梯度与优化器状态，而这正是显存消耗的大头。

### QLoRA 的三项关键技术

1. NF4。一种将 16 个量化层级设置在正态分布分位数上的 4-bit 数据类型，契合神经网络权重的真实分布，比均匀 4-bit 整数量化损失更小。
2. 双重量化（Double quantization）。每 64 个权重构成的量化块需要一个 FP32 缩放因子，对 7B 模型约占 0.4 GB；再将这些缩放因子量化到 8 比特，可将这部分开销压低至约 0.1 GB。
3. 分页优化器（Paged optimizers）。当 GPU 显存紧张时将优化器状态换页到 CPU 内存，用少量吞吐代价换取不因优化器状态而发生显存溢出崩溃。激活值仍驻留在 GPU 上，因此超长序列依然可能爆显存。

### 质量代价

课程数据表显示，秩为 16 的 LoRA 与全量更新的差距在约一个百分点以内，秩为 16 的 QLoRA 仅比 LoRA 略低零点几分，而秩为 64 的 QLoRA 在所列基准上已与全量更新持平。

### 时间与费用代价

根据课程的成本表，在单张 24 GB 消费级显卡上用秩为 16 的 QLoRA 训练 50,000 条样本三个 epoch 耗时约 6 小时、花费约 5 美元；全量更新在两张 80 GB 数据中心 GPU 上耗时约 8 小时、花费约 32 美元。使用融合算子可将 QLoRA 运行时间缩短至约 2.5 小时。

## Follow-ups

- **Level 2:** 为什么 LoRA 削减训练总显存的比例远高于削减权重显存的比例？ Expected: 因为梯度和两份优化器状态只针对适配器参数存在，而适配器参数只占整个模型参数的不到百分之一。
- **Level 2:** 基础模型以 4-bit 存储，而适配器以半精度训练。前向传播实际在什么精度下计算？ Expected: 每次矩阵乘法前都会把基础权重逐块反量化到计算数据类型（如半精度），适配器路径也以半精度运行。
- **Level 3:** 什么情况下你依然愿意为全量更新买单？ Expected: 当任务需要低秩更新无法表达的深层能力变化、手头具备足够的数据与 GPU 资源，或者评估显示调高秩也无法弥合质量差距时。
- **Level 3:** 如何基于同一个基础模型同时服务多个 QLoRA 微调版本？ Expected: 保持适配器相互独立，按需挂载在同一份基础模型副本之上；只有当你交付单一专用模型时才执行权重合并。

## Wrong answers

- "把整个模型量化成 4-bit 后直接微调它。" 梯度与优化器状态仍需要更高精度来累积微小更新；基础模型在 4-bit 下保持冻结，只训练外挂适配器。
- "QLoRA 会让模型质量减半。" 课程对比表显示秩为 16 时仅落后不到一分，秩为 64 时则与全量微调打平。
- "用 8-bit 加载基础模型配合 LoRA 效果完全一样。" 八比特权重占用的显存是 NF4 的两倍，而且正是双重量化与分页优化器共同促成了约 6 GB 的低显存占用。

## Taught in

[LoRA 微调课程](../../../phases/11-llm-engineering/08-fine-tuning-lora/)给出了显存与成本对照表，并详解了 NF4、双重量化与分页优化器。
