---
id: transfusion-two-losses
title: 单个 Transformer 如何一步联合训练双损失
card: multimodal
kind: concept
level: 4
roles: [applied-ai-engineer]
rounds: [ml-depth]
tags: [transfusion, two-loss, flow-matching, attention-mask]
minutes: 15
lessons: [phases/12-multimodal-ai/13-transfusion-autoregressive-diffusion, phases/12-multimodal-ai/14-show-o-discrete-diffusion-unified, phases/12-multimodal-ai/11-chameleon-early-fusion-tokens]
manuals: []
practice: []
cheatsheet: [unified-multimodal, image-generation-compared]
related: [multimodal/vq-tokenizer-ceiling, multimodal/show-o-parallel-decoding]
updated: 2026-11-03
---

请解释单个 Transformer 如何在同一次梯度更新中同时训练文本的下一 token 预测目标和图像的去噪损失。需涵盖输入表征、注意力掩码、损失按位置的路由方式以及随之而来的平衡难题，并说明其姊妹架构做出了什么改动。

## Short answer

文本以离散 token 形式经嵌入表输入，图像则作为连续的 16 乘 16 像素图块经线性投影输入，并由图像起止标记包裹。混排序列走过同一次前向计算后，按位置分流计算损失：文本位置使用词表输出头的交叉熵，图像图块使用流匹配回归（即在随机采样时刻预测从加噪图块指向干净图块的速度向量）。注意力掩码呈分块三角形态，文本部分采用因果掩码，同一图像的图块之间互相全向可见，文本可看此前已结束的图像，图块可看先前的文本。两项损失共同反向传播更新同一套权重，因此必须手动平衡两者的相对量级；姊妹架构则保留了跨模态联合注意力，但在每一层为文本和图像各自配备独立的权重。

## Full answer

### 输入表征

同一个序列中存在两类位置。文本位置存放 token 编号并查嵌入表得到向量；图像位置存放实值图块向量，通过线性层投影至隐藏维度，与视觉 Transformer 的输入方式相同。图像起始和结束标记用于标定边界。

### 注意力掩码

```text
M[i, j] = 1 if
  i and j are text and j <= i                        causal text
  or i and j are patches of the same image           bidirectional inside an image
  or i is text, j is a patch, and that image closed before i
  or i is a patch, j is text, and j precedes the image start
```

文本的教师强制训练要求严格的因果可见性；而一张图像是完整的静态快照，因此其内部图块应当彼此全向可见。

### 按位置分流损失

- 文本位置：词表预测头与下一 token 之间的交叉熵损失。
- 图像位置：采样时刻 t，按权重 t 在干净图块与噪声之间线性插值得到加噪图块，用均方误差回归预测速度向量（即噪声减去干净图块）。

两项损失相加组成总损失并执行一次反向传播，共享主干同时接收来自两个方向的梯度。

### 生成流程

文本按逐 token 方式解码。当模型输出图像起始标记时，生成循环切换为对图像图块的条件去噪迭代（以前序文本为条件跑几十步），图像生成完毕后再切回文本解码。

### 损失平衡难题

两种损失处于完全不同的数值量级。课程练习构造了 70% 文本位置与 30% 图像位置的混合序列，其中图像损失的绝对值约为文本损失的十倍；如果不加权重缩放，单一输出头就会主导整个共享主干的梯度。因此必须专门搜索损失权重配比，并处理两个目标训练节奏不一致的问题，这就是绕开图像量化器所付出的工程代价。收益则是生成画质超越同规模离散模型，在标准图像评分上高出 3 到 5 分。

### 姊妹架构

某知名图像生成器背后的多模态扩散 Transformer 保留了跨模态联合注意力，但在每个 Transformer 块内为文本和图像拆出独立的查询、键、值和 MLP 权重，采用校正流（Rectified Flow）训练，并提供 2B 和 8B 参数版本。拆分模态权重用更多参数换取了更小的损失平衡压力。

### 技术定位

离散编码方案以分词器天花板换取单一损失与简化工程；掩码离散方案则在保留单一损失的同时实现并行解码。当画质保真度处于最高优先级且团队能够接受双损失调优流程时，本方案是首选。

## Follow-ups

- **Level 3:** 为什么图像内部图块可以双向全向可见，而文本不行？ Expected: 文本在教师强制下从左到右自回归生成，当前位置绝不能看到后续目标；图像则作为整体快照生成，图块之间不存在从左到右的先后约束。
- **Level 4:** 你会如何标定两项损失的权重系数？ Expected: 在留出验证批次上分别测量两项损失的数值量级和梯度范数，将其缩放到相近的梯度贡献，再结合文本评测与图像评测联合微调，因为一项提升时另一项可能退化。
- **Level 4:** 训练损失中随机采样的时刻 t 起什么作用？ Expected: 它控制输入图块携带多少噪声，迫使模型学会从纯噪到清晰图整条轨迹上的速度场；生成时每一步就沿着这条路径推进。
- **Level 4:** 姊妹架构拆出各模态独立权重带来了什么代价与收益？ Expected: 代价是每层参数量上升；收益是为统计特性截然不同的两类输入提供专属容量并缓解梯度竞争，同时借助联合注意力保持跨模态条件交互。

## Wrong answers

- "单个 Transformer 只能对应一个损失函数。" 损失函数取决于各个位置的输出表征；对不同位置路由不同的损失再求和，依然只是一次反向传播的统一目标。
- "为了实现简单，统一全部使用因果掩码即可。" 图像内部使用因果掩码会遮蔽同一张图的部分上下文，严重损害生成效果；图像块内部必须采用双向可见掩码。
- "因为共享权重，两项损失会自动达成平衡。" 共享权重恰恰是问题根源：量级更大的那项损失会在梯度中淹没另一项，直到人工引入权重缩放。

## Taught in

[Transfusion 课程](../../../phases/12-multimodal-ai/13-transfusion-autoregressive-diffusion/) 构建了双损失训练器与混合掩码并介绍了姊妹架构，[Show-o 课程](../../../phases/12-multimodal-ai/14-show-o-discrete-diffusion-unified/) 则将其与离散路线进行了横向比较。
