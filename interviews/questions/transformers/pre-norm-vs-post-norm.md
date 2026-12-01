---
id: pre-norm-vs-post-norm
title: 为什么归一化层搬到了子层前面？
card: transformers
kind: tradeoff
level: 2
roles: [inference-engineer, applied-ai-engineer, ai-data-engineer]
rounds: [ml-depth, coding]
tags: [pre-norm, post-norm, layer-norm, rmsnorm, warmup]
minutes: 8
lessons: [phases/07-transformers-deep-dive/05-full-transformer, phases/19-capstone-projects/34-transformer-block]
manuals: []
practice: [layer-norm-rms-norm]
cheatsheet: [transformers-attention]
related: []
updated: 2026-11-03
---

2017 年的论文把层归一化放在残差相加之后，而自 2019 年起几乎所有模型都把它放到了子层前面。究竟发生了什么变化？你如何在一下午之内用实验演示两者的差别？RMSNorm 在此基础上又改了什么？

## Short answer

后归一化会让残差主干路径上的梯度在每一层都经过一次归一化，因此层数变深时梯度会持续衰减，训练必须依赖学习率热身调度才能存活。前归一化则保持残差主干路径不被归一化，梯度能够顺畅直达嵌入层，深层网络无需热身技巧也能稳定训练。演示方法很简单：用相同初始化各自堆叠十二层两种变体，执行一次反向传播后打印嵌入层的梯度范数即可。RMSNorm 则进一步去掉了减均值步骤，减少一次运算并在实践中保持同等稳定性。

## Full answer

### 两种放置位置

```text
pre-norm:   x + sublayer(LN(x))
post-norm:  LN(x + sublayer(x))
```

张量形状完全一样，训练动态却大不相同。在后归一化模块中，残差相加之后紧跟着归一化，因此沿网络向下传递的信号每层都要被重新归一化，反向传回的梯度也必须穿过每一层的归一化算子。在十二层深度和 `3e-4` 学习率下，梯度衰减得太快，必须靠热身才能稳住训练。而在前归一化模块中，归一化待在分支内部，位于注意力和多层感知机之前，跳跃连接主干则原封不动地传递原始信号。

### 一下午验证实验

1. 编写一个通过 `pre_ln` 标志切换的六层或十二层堆叠网络。
2. 用完全相同的权重初始化和同一批随机输入分别喂给两种变体。
3. 运行一次反向传播，打印嵌入层处的梯度范数。

在相同学习率下，前归一化堆叠在嵌入层得到的梯度范数比后归一化高出约一个数量级。

### 前归一化新增的必需组件

在输出头之前加一层最终归一化。因为前归一化模型的残差流本身未做归一化，输出头在最后需要一次归一化来定标。

### RMSNorm

LayerNorm 会先减去均值再除以标准差。RMSNorm 直接除以均方根，跳过了减均值步骤。它少了一步运算，且在经验上至少同样稳定，这正是现代模块普遍采用它的原因。

### Dropout 应该放在哪里

放在注意力 softmax 之后、注意力输出接入残差相加之前，以及多层感知机第二个线性层之后。绝不要放在跳跃连接主干路径本身上，因为那会破坏让梯度在深层顺畅流通的恒等相加通道。

## Follow-ups

- **Level 2:** 在前归一化模块中，归一化层究竟摆在什么位置？ Expected: 摆在每个残差分支内部，分别位于注意力和多层感知机之前，另外在输出头之前加一层最终归一化。
- **Level 3:** 为什么前归一化模型需要最终归一化，而后归一化模型不需要？ Expected: 前归一化的跳跃连接路径未经归一化，如果没有最终归一化，输出头就会面对数值范围无界的残差流。
- **Level 3:** 六层后归一化模型训练正常，但二十四层版本直接发散了，为什么？ Expected: 跳跃路径的梯度在每一层归一化都会衰减，随深度呈复利式放大；要么加学习率热身，要么换成前归一化。
- **Level 4:** 什么证据会说服你保留 LayerNorm 而不用 RMSNorm？ Expected: 在你自己的训练任务上实测出明确的质量或稳定性差异；课程给出的证据是 RMSNorm 效果持平且计算更省。

## Wrong answers

- "两种位置只是计算顺序不同，算出的函数完全一样。" 两者的复合函数根本不同：一个归一化整条主流，另一个只归一化分支输入。
- "学习率热身只是调参细节，与归一化位置无关。" 课程直接把后归一化对热身的强依赖归因于其梯度通路特性。
- "RMSNorm 需要减均值才能保证稳定。" 它有意省去了均值计算，在实践中表现与 LayerNorm 相当。

## Taught in

[完整 Transformer 课程](../../../phases/07-transformers-deep-dive/05-full-transformer/)解释了向 Pre-Norm 与 RMSNorm 的演进，[模块实战项目](../../../phases/19-capstone-projects/34-transformer-block/)则亲自构建了两种变体并实测了梯度变化。
