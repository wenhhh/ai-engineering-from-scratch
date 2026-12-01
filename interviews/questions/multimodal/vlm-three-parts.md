---
id: vlm-three-parts
title: 视觉语言模型的三大核心组成部分
card: multimodal
kind: concept
level: 1
roles: [applied-ai-engineer, forward-deployed-ai-engineer]
rounds: [screen, ml-breadth]
tags: [vlm, projector, vision-encoder, alignment]
minutes: 8
lessons: [phases/04-computer-vision/25-vision-language-models, phases/19-capstone-projects/60-projection-layer-modality-align, phases/12-multimodal-ai/05-llava-visual-instruction-tuning]
manuals: []
practice: []
cheatsheet: [vlm-architectures, vlm-from-scratch]
related: [multimodal/train-only-the-projector, multimodal/image-tokens-per-image]
updated: 2026-11-03
---

请画出用于图像问答的视觉语言模型标准架构。说出它的三大组成部分、各自承担的作用，并指出当小团队只有几千张标注图片做微调时，通常会优先训练哪一部分。

## Short answer

视觉语言模型由视觉编码器、投影层和语言模型三部分组成。视觉编码器通常是预训练视觉 Transformer，负责把图像切分编码为图块 token。投影层是一个小型两到四层 MLP 或查询桥接模块，把图块特征映射到语言模型的词嵌入空间中，替换提示词里的图像占位符。解码器语言模型将图像 token 与文本 token 作为同一序列读取并生成回答；在多数微调场景中，编码器和语言模型保持冻结或仅挂载轻量适配器，训练预算主要花在投影层上。

## Full answer

### 三大核心部件

1. 视觉编码器。经过对比学习或自监督预训练的视觉 Transformer，为每个图像块输出一个特征 token。参考模型输入 336 像素图像和 14 像素图块时，得到 576 个宽度为 1024 的 token。
2. 投影层。带 GELU 激活的两层 MLP，把编码器宽度映射到语言模型宽度，参考模型为 1024 到 4096 再到 4096。综合实战中的教学版投影头从 768 经 1024 到 512，仅有约 1.3M 参数。
3. 语言模型。仅解码器架构的自回归模型，用投影后的图像 token 覆盖提示词中的图像占位符，连同后续文本 token 一并输入并自回归生成文本。

### 各部件如何拼接

输入提示词中预设了图像占位 token。前向计算开始前，对应位置的嵌入向量会被替换为投影后的视觉特征向量，批次内样本通过填充对齐到统一长度。语言模型内部无需修改，只看到一串普通嵌入序列。

### 谁在什么阶段参与训练

- 第一阶段（模态对齐）：冻结视觉编码器与语言模型，仅用图文配对数据在描述生成损失下训练投影层。综合实战版本采用池化图像向量与描述向量的余弦对齐损失，在只更新投影层的情况下，200 步内损失就从约 1.07 降至约 0.80。
- 第二阶段（指令微调）：解冻语言模型（常见做法是使用适配器），保持投影层继续可训，在图像、问题与回答三元组上微调。
- 大规模交错图文预训练通常夹在两阶段之间，属于前沿模型配方，中小团队一般难以负担。

### 为什么只训投影层就够用

编码器早已学会提取图像语义，语言模型也早已掌握语言推理。投影层的职责只是把一种向量空间“翻译”成另一种向量空间，空间上的轻微弯折即可胜任。综合实战中编码器有 8600 万参数而投影层仅约 1.3M，单卡几百步即可完成对齐。

## Follow-ups

- **Level 1:** 为什么投影层需要两层而不是一层？ Expected: 单层线性层只能旋转和缩放；两层中间的非线性激活让映射能够弯曲空间，从而把对比视觉特征对齐到语言词嵌入空间。
- **Level 2:** 在原本放图像的位置，语言模型实际看到的是什么？ Expected: 一串替换了占位符的连续嵌入向量，每个图块对应一个向量；语言模型像对待普通文本 token 嵌入一样处理它们，没有任何特殊分支。
- **Level 2:** 改用固定数量可学习查询向量的桥接层会改变什么？ Expected: 它会把图块压缩到固定个数，节省上下文窗口但引入信息瓶颈；MLP 则完整保留全部图块。
- **Level 3:** 哪一个部件决定了模型推理质量的天花板？ Expected: 语言模型本身；编码器只能提供视觉输入，因此放大语言模型规模通常比打磨桥接层带来更显著的基准提升。

## Wrong answers

- "语言模型通过交叉注意力直接去读原图像素。" 这一主流范式是把图像转成 token 拼进输入序列；交叉注意力桥接属于另一条架构分支。
- "先微调视觉编码器，因为它负责看图。" 编码器已在海量图像上预训练完成，第一阶段应保持冻结；小团队的有限预算应当优先投给投影桥接层。
- "投影层必须是一个很深的网络才能装下图像信息。" 在实战中它只是一个远小于编码器的两层 MLP，几分钟就能训练收敛。

## Taught in

[视觉语言模型课程](../../../phases/04-computer-vision/25-vision-language-models/) 梳理了标准三段式架构与三阶段训练，[模态对齐投影层实战课](../../../phases/19-capstone-projects/60-projection-layer-modality-align/) 演示了单独训练桥接层，[LLaVA 课程](../../../phases/12-multimodal-ai/05-llava-visual-instruction-tuning/) 则给出了完整的参考参数配方。
