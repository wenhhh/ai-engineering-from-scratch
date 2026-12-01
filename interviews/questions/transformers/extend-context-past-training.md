---
id: extend-context-past-training
title: 把训练长度仅 8K 的模型扩展到 128K 上下文
card: transformers
kind: design
level: 3
roles: [inference-engineer, applied-ai-engineer]
rounds: [system-design, ml-depth]
tags: [long-context, rope, yarn, positional-encoding, fine-tuning]
minutes: 12
lessons: [phases/07-transformers-deep-dive/04-positional-encoding, phases/19-capstone-projects/32-token-positional-embeddings]
manuals: []
practice: [rope]
cheatsheet: [positional-encoding]
related: [transformers/rope-relative-from-absolute, transformers/permutation-blind-attention]
updated: 2026-11-03
---

一个模型预训练时的上下文长度只有 8K 词元，现在产品需要支持 128K。你只有一笔适度的微调预算，没有从头重训的预算。请按模型采用的位置编码方案分类讨论可行选项，并给出你的具体执行方案。

## Short answer

能否低成本扩展完全取决于位置编码方案，所以第一步先读模型配置。可学习绝对位置表在超出训练长度后根本没有对应行，不加新参数就绝无可能扩展。若采用旋转位置编码（RoPE），则可以通过 NTK 感知缩放、YaRN 或 LongRoPE 放大基频或插值压缩位置，再在长序列上做微调；课程参考模型家族正是这样从 8K 扩展到 128K 的。线性偏置注意力（ALiBi）天生可外推，但已训好的权重无法免费切换过去。

## Full answer

### 按既有检查点位置方案分类评估

| 检查点中的位置方案 | 能否到达 128K？ | 做法 |
|---|---|---|
| 可学习绝对位置表 | 不加新行做不到 | 必须扩充新行并重点训练，或重头训练 |
| 固定正弦编码 | 公式能算，模型认不出 | 模型从未见过那些相位角，质量严重崩溃 |
| 旋转位置编码（RoPE） | 可以 | 缩放基频或插值位置后再微调 |
| 线性偏置（ALiBi） | 设计上天生支持 | 天然外推，但属于预训练期选型 |

### 旋转位置编码扩展工具箱

- **位置插值（PI）加微调：** 将位置下标除以扩展倍数以把旋转角压回训练过的安全区间，再微调 1 到 5B 词元，简单有效。
- **NTK 感知缩放：** 从 4K 扩到 16K 及更远时把基频重新缩放到 `base * scale_factor ** (d / (d - 2))`，避免把高频旋转对挤压得过密失去局部分辨力。
- **YaRN：** 按不同维度通道混合使用插值与外推，保持长上下文下注意力分布熵稳定，需要配合短暂微调阶段。
- **LongRoPE：** 通过搜索为每个维度定制独立缩放因子，用于极长上下文扩展。

### 五步落地执行计划

1. 读取模型配置核实位置编码方案，并查看当前 `rope_scaling` 参数块。
2. 选用 YaRN 或位置插值，按 128K 算出缩放因子，并准备长序列微调数据集。
3. 在动权重之前先分别测量启用缩放前后的超长序列困惑度，就像课程练习在 256 与 1024 长度上做的对比那样。
4. 完成微调后，同时验收 128K 目标长度与 8K 原始长度上的质量，确保长上下文提分没有以短文本退化为代价。
5. 算清推理显存账：KV 缓存随上下文长度线性增长，128K 的缓存占用是 8K 的十六倍。

### 如何向产品团队交代底线

位置编码方案就是能否低成本扩容的闸门：如果是 RoPE 模型，只需要拧动基频旋钮加一轮轻量长序列微调即可；如果是绝对位置表或正弦编码，则必须重训甚至换基座模型。

## Follow-ups

- **Level 3:** 不改任何配置直接把 8K 的 RoPE 模型推到 128K 为什么会直接失效？ Expected: 旋转得最快的高频坐标对会转到模型训练时从未见过的相位角度区间，长距离注意力分数退化为噪声。
- **Level 3:** 上线前你坚持必须看哪两组测量结果？ Expected: 新长度 128K 上的困惑度或任务质量，以及原始 8K 长度上的同项指标以防短上下文回退。
- **Level 4:** 团队提议把现有模型改用外推性很好的线性偏置注意力，你怎么回复？ Expected: 线性偏置属于预训练期架构选型，针对旋转编码训出来的检查点不经过重新训练根本换不过去。
- **Level 4:** 就算微调后 128K 质量达标，服务部署侧还有什么会直接爆掉？ Expected: 每个词元 KV 缓存所需的显存会随长度膨胀十六倍；推理注意力栈必须配套分组查询或潜在注意力以及分块计算内核。

## Wrong answers

- "直接把配置文件里的最大位置数改大就能直接上线。" 可学习位置表在后面根本没有权重行，RoPE 模型也必须配合基频缩放和长序列微调。
- "正弦位置公式对任意长度都有定义，所以模型天然能外推。" 公式算得出数字不代表模型见过那些角度组合，实测质量会急剧下滑。
- "位置插值不需要任何微调训练。" 课程明确指出配方是“压缩位置后再微调 1 到 5B 词元”。

## Taught in

课程 [位置编码](../../../phases/07-transformers-deep-dive/04-positional-encoding/) 列出了长上下文缩放技巧与扩展至 128K 的路线，综合项目 [词元与位置嵌入](../../../phases/19-capstone-projects/32-token-positional-embeddings/) 解释了为何可学习位置表受限于固定上限。
