---
id: bfloat16-or-float16-for-training
title: 为训练和推理分别选择 16 位浮点格式
card: math-classical-ml
kind: tradeoff
level: 3
roles: [inference-engineer, applied-ai-engineer, ai-data-engineer]
rounds: [ml-depth, system-design]
tags: [numerical-stability, bfloat16, float16, mixed-precision, loss-scaling]
minutes: 12
lessons: [phases/01-math-foundations/13-numerical-stability]
manuals: []
practice: []
cheatsheet: [information-numerics]
related: [math-classical-ml/variance-of-large-numbers, math-classical-ml/softmax-inf-at-large-logits]
updated: 2026-11-03
---

你的训练技术栈同时支持 float16 和 bfloat16。一位同事因为 float16 保留的有效位数更多而选择了它。训练时应该选哪种格式，推理时又该选哪种，其中一种还需要什么额外机制？

## Short answer

训练选择 bfloat16。它拥有与 float32 相同的 8 位指数位，因此覆盖了约 3.4e38 的同等级数值范围，不会在激活值、logits 或梯度飙升超过 65,504 时发生上溢。float16 虽然有 10 位尾数和更高的精度，但它的 5 位指数上限只有 65,504 且低于约 6e-8 的梯度会下溢归零，因此训练必须配合损失缩放（Loss scaling）。而在推理阶段，数值范围受限于已训练权重且精度更为重要，通常优先选择 float16。

## Full answer

### 两种位布局对比

```text
float16:   [1 sign] [5 exponent]  [10 mantissa]   max about 65,504
bfloat16:  [1 sign] [8 exponent]  [7 mantissa]    max about 3.4e38
```

尾数位决定精度，指数位决定范围。训练过程更需要范围：一次损失尖峰、过大的 logit 或极小的梯度，都远离 1 附近。推理阶段的数值被已训练好的权重所约束，因此 float16 多出来的三位尾数在推理中更有价值。

### float16 训练会出什么问题

- 上溢：激活值一旦超过 65,504 就会变成 inf，而 inf 会污染下游的所有计算值。
- 下溢：梯度常常在 1e-8 左右甚至更小，float16 会把低于约 6e-8 的数值直接舍入为零。权重就此停止更新，却不会抛出任何报错。

### 损失缩放

混合精度训练会保留一份 float32 的权重主副本，在 16 位格式下执行前向与反向传播，并用 float32 计算损失。为了让 float16 的梯度保持在下溢阈值之上，会在反向传播前把损失乘以一个大常数（例如 1024），使每个梯度也同步放大 1024 倍，随后在参数更新前把梯度再除以同一常数。最终的参数更新量保持不变。课程中的动态损失缩放从 65536 起步，一旦遇到 inf 梯度就将缩放倍数减半，连续若干个正常步之后再将其翻倍。

### 为什么 bfloat16 能省去大部分麻烦

bfloat16 就是 float32 的高 16 位：截掉低位尾数即可，指数位完全不变。它的范围覆盖了梯度所需的动态区间，因此通常不需要损失缩放，格式转换也只是一次截断。代价是精度略低：大约只有 2 到 3 位十进制有效数字，而 float16 有 3 到 4 位。

### 指向此问题的典型症状

课程的故障清单中有三项正是这一根因：切换到 float16 后验证准确率比论文低 1% 到 3%、某些层的梯度范数为 0.0，以及从 float32 切到 float16 后训练发散。解决方法是启用损失缩放或改用 bfloat16。

## Follow-ups

- **Level 3:** 为什么极小的梯度在 float16 中会消失，而在 bfloat16 中不会？ Expected: float16 最小的正规数在 6e-8 附近，更小的梯度会被舍入为 0；而 bfloat16 的指数位达到了 float32 的范围。
- **Level 3:** 动态损失缩放在遇到 inf 梯度时会做什么？ Expected: 跳过本次参数更新，将缩放系数减半，并在连续若干步无异常后重新翻倍。
- **Level 4:** 从 float32 切到 float16 后验证准确率悄悄掉了几个百分点且没有任何报错，发生了什么？ Expected: 梯度下溢把较小的参数更新清零了；应启用损失缩放或换用 bfloat16。
- **Level 4:** 为什么从 float32 转换到 bfloat16 的开销极低？ Expected: bfloat16 直接取 float32 的高 16 位，转换只需截断低位尾数，指数部分原封不动。

## Wrong answers

- "尾数位越多训练效果越好，所以选 float16。" 训练的瓶颈在于数值范围；超过 65,504 的 logit 尖峰在 float16 中会变成 inf，在 bfloat16 中则安然无恙。
- "损失缩放会改变训练结果。" 更新前把梯度除以相同的缩放系数后，实际更新步长完全不变；缩放只是把极小值抬高到下溢线之上。
- "包括推理在内，所有场景都该用 bfloat16。" 推理时的数值范围有界，float16 更高的精度更有益；课程也将 float16 作为推理默认选项。

## Taught in

[数值稳定性课](../../../phases/01-math-foundations/13-numerical-stability/)对比了这两种格式、讲解了损失缩放并列出了混合精度常见缺陷。
