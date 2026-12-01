---
id: char-level-gpt-take-home
title: 回家作业：在笔记本上实现字符级解码器模型
card: transformers
kind: take-home
level: 3
roles: [applied-ai-engineer, inference-engineer, ai-data-engineer]
rounds: [take-home, coding]
tags: [take-home, decoder-only, training-loop, validation-loss, sampling]
minutes: 15
lessons: [phases/07-transformers-deep-dive/14-build-a-transformer-capstone, phases/19-capstone-projects/34-transformer-block]
manuals: []
practice: [train-char-bigram]
cheatsheet: [gpt-from-scratch-training]
related: [transformers/loss-drops-to-zero-no-mask, transformers/modernize-a-2017-block]
updated: 2026-11-03
---

这是我们常发的回家作业（Take-home）：在一台笔记本电脑上，基于约 1 MB 的字符级语料从零训练一个小型纯解码器 Transformer，并提交代码、损失曲线以及若干生成样本。请说明你的实现思路、评审重点核查的内容，以及哪些结果能证明模型确实学到了东西。

## Short answer

搭建标准的现代小模型参考结构：覆盖语料全部 65 个字符的字符分词器、词元嵌入加可学习位置嵌入、堆叠带 RMSNorm 的前置归一化块（包含因果多头注意力与 SwiGLU 网络），最后接最终归一化和与嵌入层共享权重的输出头；训练目标为 256 字符随机窗口上的错一位交叉熵损失。优化器采用 AdamW、带预热的余弦学习率调度与 1.0 梯度裁剪，并留出文本最后 10% 作验证集。课程设定的过关基线是：4 层、4 头、宽度 128（约 800K 参数）的模型在笔记本上训练 2,000 步（约 6 分钟），训练损失从约 4.2 降到约 1.5，验证损失低于 2.0 且紧跟训练损失下降，生成样本具备语料风格。

## Full answer

### 模型骨架

```text
tokens (B, N) -> embedding + position -> [norm, causal attention, residual, norm, SwiGLU, residual] x L
            -> final norm -> head tied to the embedding -> logits (B, N, V) -> shift-by-one loss
```

字节级或字符级分词器无需单独训练。按文本位置顺序按 90 比 10 切分训练与验证集，保证验证段落从未在训练中露面。

### 训练主循环

```python
for step in range(max_steps):
    x, y = get_batch("train")
    logits = model(x)
    loss = F.cross_entropy(logits.view(-1, vocab_size), y.view(-1))
    loss.backward()
    torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)
    opt.step()
    opt.zero_grad()
```

将训练损失与验证损失画在同一坐标系上，训练结束后使用 Top-p 采样生成 500 字符样本。

### 评审人必查的五项内容

1. **训练目标正确性：** 因果掩码必须加在 Softmax 之前，目标张量必须是输入左移一位。写一个扰动后续词元并断言前置输出不变的单元测试是最强的信号。
2. **第 0 步初始损失：** 应接近均匀随机分布基线，即 65 的自然对数约 4.2。起步就远低于该值必须立即排查数据泄漏。
3. **验证纪律：** 定期在留出切片上评估，验证曲线应紧贴训练曲线下行；在该参数量与步数下课程记录显示不会过拟合。如果验证损失反而远低于训练损失，也要查一查切分和损失代码，有时也可能是最后 10% 文本刚好更简单。
4. **训练工程卫生：** 梯度裁剪、学习率调度、固定随机种子以及可完整复现的运行。
5. **人工阅读样本：** 能看到贴合语料的换行节奏、古旧词汇和大写人名，整体形似语料但不是死背原文。

### 证明模型真正学通的证据

训练损失从约 4.2 降至约 1.5、验证损失跌破 2.0 且同步走低，加上读者一眼能辨认出语料文风的生成样本。此外，在报告里坦诚记录自己踩过并修掉的 Bug，往往比单纯压低几个百分点的损失更受评审青睐。

### 拉开候选人差距的加分项

把可学习位置表替换为对 Q 和 K 施加旋转位置编码，证明验证损失至少持平；在采样循环加上 KV 缓存，实测 500 字符采样提速 5 到 20 倍；将训练拉长到 5,000 步观察验证损失是否继续下降。

## Follow-ups

- **Level 2:** 第 0 步的训练损失应该大约是多少？为什么你能一眼判断它对不对？ Expected: 约等于词表大小的对数，65 个符号对应约 4.2，因为随机初始化的均匀分布预测下交叉熵就等于 `ln(V)`。
- **Level 3:** 评审人不看你的代码实现，怎么确定你的因果掩码没写漏？ Expected: 运行单元测试修改后面位置的某个字符并断言前面所有位置的 Logits 分毫不差，外加第 0 步损失正好落在随机均匀基线上。
- **Level 3:** 在这么小的模型上为什么要把输出头与嵌入层共享权重？ Expected: 不仅省掉大量参数，课程实测质量也有提升；输出头权重直接复用嵌入矩阵的转置。
- **Level 4:** 有候选人把字符分词器换成了约 50,000 规模的子词词表，还有哪些地方必须跟着改？ Expected: 嵌入表和输出头从 65 行暴涨到约 50,000 行，模型主干必须同步扩容才能驾驭这么大词表，同时相同 256 词元窗口覆盖的原文长度会大幅变长。

## Wrong answers

- "在时间预算内换个更大的模型把损失压得更低。" 更大的模型在笔记本上单步太慢，课程 800K 参数配置只需约 6 分钟就能完美达标。
- "语料一共才这么点，省掉验证集把全部文本用来训练。" 留出验证集是抓数据泄漏的唯一防线，评审人第一个看的就是它。
- "直接拿生成样本质量交差，不画损失曲线。" 样本只是辅助证据而不是可比指标，评审人跨候选人横向比较靠的是损失曲线和留出验证损失。

## Taught in

课程 [构建 Transformer 综合项目](../../../phases/07-transformers-deep-dive/14-build-a-transformer-capstone/) 设定了整体架构与目标基准数字，综合项目 [Transformer 块](../../../phases/19-capstone-projects/34-transformer-block/) 实现了待堆叠的基础块。
