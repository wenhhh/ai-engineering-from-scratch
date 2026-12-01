---
id: vq-tokenizer-ceiling
title: 为什么图像分词器决定了生成画质的上限
card: multimodal
kind: concept
level: 3
roles: [applied-ai-engineer]
rounds: [ml-depth]
tags: [vq-vae, tokenizer-ceiling, transfusion, image-generation]
minutes: 12
lessons: [phases/12-multimodal-ai/11-chameleon-early-fusion-tokens, phases/12-multimodal-ai/12-emu3-next-token-for-generation, phases/12-multimodal-ai/13-transfusion-autoregressive-diffusion, phases/12-multimodal-ai/14-show-o-discrete-diffusion-unified]
manuals: []
practice: []
cheatsheet: [unified-multimodal, image-generation-compared]
related: [multimodal/emu3-generation-cost, multimodal/early-or-late-fusion]
updated: 2026-11-03
---

在统一生成模型家族中，业内常说生成图像的质量上限由图像分词器决定，而不是由 Transformer 决定。请解释原因、说明两代模型之间是什么推动了上限突破，并指出哪种设计能够彻底避开这一上限以及它付出的代价。

## Short answer

离散图像分词器本质上是有损压缩：解码器只能根据离散编码里保留的信息还原画面，因此无论 Transformer 多强大，模型能生成的最好图像也只能达到分词器对真实图像的重建水平。第一代共享词表模型对 512 乘 512 图像仅使用 8192 码本中的 1024 个编码，重建质量约 26 至 28 dB；下一代模型将编码数扩大四倍至 4096 并把码本扩大四倍至 32768，将重建上限推高到 30.5 dB，逼近连续潜空间扩散模型的 32 dB。彻底摆脱这一上限的方案则是保留图像图块的连续表征，在同一个 Transformer 中把扩散损失与文本损失并行训练；它省去了量化器从而换取更高保真度，代价则是需要平衡两项不同量级的损失并在推理时执行多步去噪采样循环。

## Full answer

### 上限为什么存在

Transformer 的职责只是预测编码序列，解码器再在没有任何额外输入的情况下把编码还原为像素。凡是在编码量化阶段被丢弃的纹理和锐度细节，后续都不可能凭空恢复：哪怕一个完美预测出真实图像全部编码的 Transformer，最终渲染出的也只是分词器自己的重建图。因此重建保真度就是单图还原度的理论天花板，这正是下表 dB 指标所衡量的属性。分布层面指标衡量的是另一类统计性质，不受这同一上限约束。

### 两代模型如何抬高上限

| 模型代际 | 512 乘 512 单图编码数 | 码本大小 | 重建质量 |
|---|---|---|---|
| 第一代共享词表模型 | 1024 | 8192 | 约 26 至 28 dB |
| 下一代自回归编码模型 | 4096 | 32768 | 30.5 dB |
| 连续潜空间扩散（参考基线） | 连续表征 | 无 | 约 32 dB |

四倍的编码数保留了四倍的空间分辨率细节，四倍的码本容量则让每个编码能表达更精细的局部特征。新一代模型最核心的突破正是更好的分词器，配合它之后，纯下一 token 预测就在图像生成基准上追平了扩散模型。

### 增加编码数量的代价

在普通下一 token 生成模式下，每多一个编码就多一次前向解码步骤，因此编码数量翻四倍意味着生成时间也翻四倍。掩码并行解码则保留离散编码，并在约 16 步内并行填满所有位置，从而消化掉了大网格带来的延迟成本。

### 摆脱上限的无量化设计

保持图像为连续特征。像视觉 Transformer 处理输入那样用线性层投影图块，让单个 Transformer 同时背负两个损失：文本位置算交叉熵，加噪图像图块算流匹配损失。由于没有量化器，细节不再被码本卡死。相关论文报告，相同参数规模下其图像得分比离散模型高出 3 到 5 分。付出的代价是：必须调优两项量级悬殊的损失权重、实现分块三角注意力掩码，并在生成每张图时运行几十步去噪迭代。

### 如何取舍选型

当团队希望用一套纯粹的下一 token 技术栈和单一损失同时覆盖理解以及图像视频生成，且能接受分词器画质上限时，选离散编码路线；当图像保真度是首要目标且团队能够驾驭双损失训练与采样流程时，选连续图块路线。

## Follow-ups

- **Level 3:** 为什么在着手训练 Transformer 之前，最该先看分词器的重建指标？ Expected: 因为那是整个系统的画质天花板；无论把 Transformer 规模扩得多大，生成画面都不可能超越解码器从编码中能还原出的极限。
- **Level 3:** 除了扩大码本和增加编码数量，还有什么决定了分词器效果？ Expected: 量化器自身的结构设计；新一代模型采用了逆瓶颈等改进量化族来充分激活大码本，而朴素放大码本往往会导致大量码字闲置浪费。
- **Level 4:** 连续图块方案里的注意力掩码有什么不同？ Expected: 采用分块三角掩码：文本 token 之间呈因果可见，单张图像内部的图块彼此双向全向可见，文本可关注此前已结束的图像，图像图块可关注前序文本。
- **Level 4:** 掩码离散解码处于这个权衡谱系的哪一端？ Expected: 它仍属离散路线，保留分词器画质上限，但通过几步并行解码大幅压缩延迟；它用牺牲部分连续扩散级保真度的代价，换取了训练简单性与快速采样。

## Wrong answers

- "只要把 Transformer 参数量做大，生成的图片就会变清晰。" Transformer 只负责预测离散编码；超出分词器重建极限的清晰度信息根本不存在于编码词表里。
- "单纯把码本做大就够了。" 编码数量决定了空间网格精度，码本大小决定了单格表达精度；新一代分词器同步放大了两者，且量化器设计决定了大码本能否真正被用起来。
- "连续图块全面碾压离散编码，离散路线已经过时。" 连续路线要付出双损失平衡与多步采样循环的代价；离散路线依然凭借单一损失和全模态统一解码器保持旺盛生命力。

## Taught in

[Chameleon 课程](../../../phases/12-multimodal-ai/11-chameleon-early-fusion-tokens/) 指明了分词器作为重建天花板的机制，[Emu3 课程](../../../phases/12-multimodal-ai/12-emu3-next-token-for-generation/) 展示了升级分词器如何推高这一上限，[Transfusion 课程](../../../phases/12-multimodal-ai/13-transfusion-autoregressive-diffusion/) 则介绍了连续图块设计及其工程代价。
