---
id: qformer-or-mlp
title: 视觉语言连接器选查询桥接还是 MLP
card: multimodal
kind: tradeoff
level: 2
roles: [applied-ai-engineer, inference-engineer]
rounds: [system-design, ml-depth]
tags: [q-former, mlp-projector, token-budget, connector]
minutes: 12
lessons: [phases/12-multimodal-ai/03-blip2-qformer-bridge, phases/12-multimodal-ai/05-llava-visual-instruction-tuning, phases/12-multimodal-ai/07-open-weight-vlm-recipes]
manuals: []
practice: []
cheatsheet: [vlm-architectures, vlm-model-families]
related: [multimodal/image-tokens-per-image]
updated: 2026-11-03
---

你正在为一款新产品选型视觉编码器与冻结语言模型之间的连接结构。一位架构师倾向于用基于查询的 Transformer 将每张图压缩成固定数量的 token；另一位主张用简单的 MLP 直接放行所有图块。你会如何做出决策？

## Short answer

决策依据应是视觉 token 预算，而非抽象地讨论结构优劣。消融研究表明，在固定视觉 token 数量的前提下，不同连接器架构差异微乎其微，在均值池化图块的 MLP、查询桥接和重采样器之间分差仅约一分以内；全图块 MLP 只是因为消耗了更多 token 才处在不同的预算档位。查询桥接无论输入分辨率多少都将单图固定压缩为 32 个 token，代价是 188M 参数及独立的两阶段预训练；MLP 则输出全部图块（336 像素图像对应 576 个 token），仅约 22M 参数且只需单一语言建模损失。当上下文长度吃紧时（如长视频或多图输入）选压缩桥接，当追求单 token 质量、工程简洁性且上下文充裕时选 MLP。

## Full answer

### 两种桥接架构对比

| 维度 | 查询桥接 | MLP |
|---|---|---|
| 单图视觉 token 数 | 固定 32 个 | 336 像素下 576 个，切片后约 2880 个 |
| 语言模型冻结时的可训练参数 | 188M | 约 22M |
| 预训练流程 | 先经历含对比、匹配与生成损失的表征阶段，再进入生成对齐阶段 | 全程使用语言建模损失 |
| 更换语言模型 | 需重新训练桥接模块 | 只需重训一个小型投影头 |
| 多图与视频支持 | 结构较别扭，但极其节省 token | 天然拼接序列，但 token 开销巨大 |

### 消融实验结论

多项控制变量研究指向同一结论：在视觉 token 数量固定时，连接器结构仅解释基准分数约 5% 的方差，单图 token 数量解释约 60%，编码器选择占约 20%。同等预算下，对池化图块接 MLP 与 32 查询桥接的得分相差不到 1 分。因此核心问题归结为你能负担多少 token，以及选用哪种编码器。

### 为什么业界走向分化

在 token 预算卡脖子的场景（长视频、单提示词多图、小上下文窗口）中，压缩桥接占优。而随着语言模型上下文窗口扩展到 32k 及以上，单图任务普遍转向了 MLP，因为每个图块都能直接暴露给语言模型，且训练配方无需调优第一阶段的多种损失。消融给出的数据参考为：单图 64 个 token 不足以阅读文字，576 到 1024 是多数任务的甜点区间，2048 及以上仅对文档和图表任务划算。

### 查询桥接的隐性成本

其查询向量学习到的是一种中间压缩表征，语言模型必须再去解码它，信息会在瓶颈处流失。一旦替换语言模型或视觉编码器，整个桥接就要重训。指令感知变体会把用户指令一并送入查询向量，让它按问题动态提取重点，从而挽回部分信息损失。

### 选型决策流程

1. 按目标分辨率算出单图 token 数，再乘以单条提示词中的图像张数。
2. 若总长度能轻松装入上下文窗口并留出文本空间，选用 MLP，把精力投入编码器与数据配比。
3. 若超出上下文容量，则采用压缩桥接，并接受更换组件时重训的维护成本。

## Follow-ups

- **Level 2:** 为什么查询桥接需要独立的预训练阶段，而 MLP 不需要？ Expected: 查询向量初始值是随机的，必须先学会从图块中抽取与文本相关的内容，语言模型才能看懂；MLP 则直接从已包含图像语义的图块特征起步。
- **Level 2:** 第一阶段的三种训练损失各自起什么作用？ Expected: 池化查询与文本的对比对齐、结合难负例的图文匹配分类，以及迫使查询编码出文本所需细节的图像条件文本生成。
- **Level 3:** 某团队选择了 MLP，现在需要服务十分钟长的视频，最先撞上哪堵墙？ Expected: 上下文长度限制；单帧 token 数乘以帧数会迅速超过窗口上限，最终仍需重采样抽帧或改用压缩桥接。
- **Level 3:** 既然连接器影响甚微，质量提升主要靠什么？ Expected: 视觉编码器、视觉 token 数量、数据配比和分辨率调度；配方课程的方差拆解把连接器排在最末。

## Wrong answers

- "查询桥接技术更先进，所以回答质量一定更高。" 在相同 token 预算下两者分差仅约一分；它的优势在于压缩率，而不是绝对精度。
- "MLP 保留全部图块，所以永远更好。" 保留全部图块需要付出高昂的 token 成本；遇到多图或视频场景时，上下文会在体现质量差异前率先耗尽。
- "先确定桥接结构，再选编码器。" 编码器和 token 数决定了绝大部分性能方差；连接器是最后才需要调整的旋钮。

## Taught in

[BLIP-2 课程](../../../phases/12-multimodal-ai/03-blip2-qformer-bridge/) 讲解了查询桥接及其两阶段训练，[LLaVA 课程](../../../phases/12-multimodal-ai/05-llava-visual-instruction-tuning/) 对比列出了两种桥接的参数开销，[开源配方课程](../../../phases/12-multimodal-ai/07-open-weight-vlm-recipes/) 则给出了完整的消融方差拆解。
