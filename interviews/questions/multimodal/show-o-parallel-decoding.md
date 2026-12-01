---
id: show-o-parallel-decoding
title: 单个 Transformer 生成图像的三种范式对比
card: multimodal
kind: tradeoff
level: 3
roles: [applied-ai-engineer, inference-engineer]
rounds: [system-design, ml-depth]
tags: [masked-diffusion, parallel-decoding, inpainting, unified-models]
minutes: 12
lessons: [phases/12-multimodal-ai/14-show-o-discrete-diffusion-unified, phases/12-multimodal-ai/12-emu3-next-token-for-generation, phases/12-multimodal-ai/13-transfusion-autoregressive-diffusion]
manuals: []
practice: []
cheatsheet: [unified-multimodal, image-generation-compared]
related: [multimodal/emu3-generation-cost, multimodal/vq-tokenizer-ceiling]
updated: 2026-11-03
---

团队需要一个开源统一模型，同时支撑图像问答、文生图和局部重绘，且生成延迟必须达到产品可用水平。候选方案一逐个预测离散编码来生图，方案二对连续图块做去噪，方案三保留离散编码但在少数几步内并行填充。请从前向步数、训练复杂度及附带能力三个角度对比这三种方案。

## Short answer

基于离散编码的下一 token 生成每张图需要执行与编码数相等的步数（1024 到 4096 次前向），仅使用一套简单的交叉熵损失。共享 Transformer 内的连续扩散约需 20 步，但需要同时训练两项尺度不同的损失。掩码离散解码保留离散编码和单一交叉熵损失，每步同时预测所有被遮盖位置并提交置信度最高的部分，从而在约 16 步内完成生图；而且由于训练目标本就是根据上下文补全遮盖编码，局部重绘得以免费原生支持。对于要在可控延迟内在一个开源模型里打包三项任务的场景，掩码离散方案最契合；当画质保真度压倒一切时，则选择连续扩散方案。

## Full answer

### 掩码离散解码原理

训练时均匀采样一个掩码比例，遮盖图像对应比例的编码，并训练 Transformer 还原它们。这推广了下一 token 预测：文本仅遮盖末尾位置，图像则随机遮盖子集。推理时从全掩码网格起步，并行预测所有掩码位置，保留置信度最高的预测结果，对其余位置重新打上掩码并按调度表迭代。采用余弦调度（掩码比例等于圆周率乘以当前步再除以两倍总步数的余弦值）能把计算重点集中在预测信息量最大的中等掩码率区间。

### 注意力掩码设计

文本 token 采用因果掩码。同一张图像内的离散编码彼此全向可见，使被遮盖位置能参考周围全部邻居。文本可见先前的图像，图像编码可见先前的文本。

### 三种方案对比

| 设计路线 | 单图前向步数 | 损失函数 | 免费附带特性 |
|---|---|---|---|
| 离散编码自回归 | 每编码一步，1024 至 4096 步 | 单一交叉熵损失 | 配 3D 分词器即可做视频；全模态一套堆栈 |
| Transformer 内连续扩散 | 约 20 步 | 交叉熵加图块扩散回归损失 | 最高图像保真度，无量化器瓶颈 |
| 掩码离散解码 | 约 16 步 | 仅掩码位置单一交叉熵损失 | 原生支持局部重绘；单检查点兼顾问答、写作与生图 |

单步来看，掩码离散方案也比连续扩散更省算力，因为它输出的是离散词表对数几率，而非为每个图块回归连续速度向量。

### 掩码方案的代价

它依然受限于所有离散方案共有的分词器天花板：生成画质不可能超越量化器自身的重建效果。此外也不能一步解除全部掩码，因为各位置若独立预测会导致全局不自洽；分步调度的意义正是让已提交的编码成为后续预测的条件约束。

### 免费获得的局部重绘

只需遮盖目标区域的编码，连同其余区域编码与文本提示一起输入模型并预测缺失部分即可。无需新增损失函数或输出头，因为这与训练时的核心任务完全一致。

## Follow-ups

- **Level 3:** 为什么不能在一步之内同时解开所有掩码位置？ Expected: 每个位置只能基于边缘分布独立预测而忽略其他位置的选择，采样出的编码彼此冲突；先固定高置信位置才能为剩余位置提供上下文条件。
- **Level 3:** 为什么余弦调度优于线性调度？ Expected: 它在中等掩码率区间分配了更多步数，而该区间每次预测携带的信息增益最大；线性调度则会过早进入平台期。
- **Level 4:** 掩码离散与连续扩散的单步推理开销差在哪里？ Expected: 两者都需要跑一次完整 Transformer 前向，但离散输出头只计算词表 logits，连续输出头则要为每个图块回归速度向量，因此掩码离散单步成本更低。
- **Level 4:** 什么情况下你会放弃统一单模型转而采用专用生成模型？ Expected: 当业务要求的图像保真度突破了离散分词器重建上限，或者十六次全模型前向仍超出延迟预算时，专用连续生成器会胜出。

## Wrong answers

- "掩码解码也是扩散，所以必须设计加噪调度。" 它是离散掩码过程而非连续加噪：编码是被遮盖而不是加高斯噪声，调度表控制的是每步提交多少编码。
- "下一 token 生成每步只预测一个位置，所以速度最快。" 每生成一个编码都要执行一次完整序列的 Transformer 前向计算，单图累积达数千次。
- "局部重绘需要单独训练一个专用模型。" 掩码预测目标本身就是局部重绘，推理时遮盖特定区域正契合模型原本的训练方式。

## Taught in

[Show-o 课程](../../../phases/12-multimodal-ai/14-show-o-discrete-diffusion-unified/) 讲解了掩码解码、调度策略与多任务覆盖，[Emu3 课程](../../../phases/12-multimodal-ai/12-emu3-next-token-for-generation/) 给出了逐编码生成的开销，[Transfusion 课程](../../../phases/12-multimodal-ai/13-transfusion-autoregressive-diffusion/) 则介绍了连续替代路线。
