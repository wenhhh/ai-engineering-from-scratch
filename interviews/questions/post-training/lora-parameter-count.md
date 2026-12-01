---
id: lora-parameter-count
title: 计算单个 LoRA 适配器的参数量
card: post-training
kind: estimate
level: 1
roles: [applied-ai-engineer, inference-engineer]
rounds: [screen, ml-depth]
tags: [lora, rank, parameter-count, adapters]
minutes: 6
lessons: [phases/11-llm-engineering/08-fine-tuning-lora]
manuals: []
practice: [lora-forward]
cheatsheet: [lora-fine-tuning]
related: [post-training/qlora-on-one-gpu]
updated: 2026-11-03
---

你模型中的一个注意力投影层是一个 4,096 行、4,096 列的方阵。你为它添加一个秩为 16 的 LoRA 适配器。这个适配器需要训练多少个参数，占冻结原矩阵参数量的比例是多少？随后说明当秩翻倍时会有什么变化。

## Short answer

适配器由两个细长矩阵组成：A 为 16 行 4,096 列，B 为 4,096 行 16 列。每个矩阵包含 65,536 个数值，因此适配器总共训练 131,072 个参数。冻结矩阵包含 16,777,216 个参数，适配器占比为 0.78%。秩翻倍会使适配器参数量也翻倍，因为参数量与秩呈线性关系。

## Full answer

### 参数量计算

```text
y = W x + (alpha / r) B A x
A: r x d_in  = 16 x 4096 = 65,536
B: d_out x r = 4096 x 16 = 65,536
adapter      = 131,072
W            = 4096 x 4096 = 16,777,216
share        = 0.78 percent
```

### 为什么如此少的参数就够用

微调对权重矩阵产生的更新具有低内在秩（low intrinsic rank）。16 或 32 的秩就能捕捉绝大部分有效更新。课程报告称，秩为 16 的 LoRA 在所列基准测试上的表现与全量微调差距在大约一个百分点以内。

### 不同秩的参数量对照表

| 秩（Rank） | 单个 4096 x 4096 矩阵的适配器参数量 |
|---|---|
| 4 | 32,768 |
| 8 | 65,536 |
| 16 | 131,072 |
| 32 | 262,144 |
| 64 | 524,288 |

### 缩放系数 Alpha

缩放系数 `alpha / r` 决定适配器输出在总输出中所占的比重。当 alpha 等于秩时，缩放倍数为一；常见惯例是将 alpha 设为秩的两倍。Alpha 改变的是有效步长，而不是参数数量。

### 适配哪些矩阵

上述计算仅针对单个矩阵。常见起点是把适配器加到每一层的查询（query）和值（value）投影上。如果进一步加上键（key）、输出投影以及 MLP 层，质量会略有提升，而在课程给出的 7B 模型表中，这会使参数量从 9.4M 增加到 37.7M。

## Follow-ups

- **Level 1:** 为什么矩阵 B 要全零初始化？ Expected: 这样乘积 B A 在初始时恰好为零，从而让模型从原有的原始行为起步，逐步学习增量变化。
- **Level 2:** 对于非方阵的权重矩阵，参数量计算方式有何变化？ Expected: A 的形状为 r 乘输入宽度，B 的形状为输出高度乘 r，因此参数量为 r 乘以两条边长之和，依然与秩呈线性关系。
- **Level 2:** 秩达到多大时，显存优势开始明显衰减？ Expected: 课程将边际收益递减点定在 64 以上，超过该值后质量停止提升，且适配器体积也不再算小。
- **Level 3:** 训练完成后，如何在推理时消除第二次矩阵乘法的开销？ Expected: 执行权重合并，提前算好 W 加上 alpha 除以 r 乘以 B A 的结果并只计算一次，保存为与原矩阵同尺寸的完整矩阵。

## Wrong answers

- "适配器训练的是 r 的平方个参数。" 它训练的是 r 乘以矩阵两条边长之和；r 平方只是一个小方块，而不是那两个细长矩阵。
- "秩翻倍就能让模型效果翻倍。" 质量收益很快就会趋平；课程发现秩为 16 时距全量微调已在一个百分点内，超过 64 几乎没有额外收益。
- "Alpha 会增加模型参数量。" Alpha 只是乘在适配器输出上的固定标量，改变的是有效步长而非参数个数。

## Taught in

[LoRA 微调课程](../../../phases/11-llm-engineering/08-fine-tuning-lora/)计算了适配器参数量并在 PyTorch 中从零构建了该层。
