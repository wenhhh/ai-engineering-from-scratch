---
id: residual-stream-and-dropout
title: 跳跃连接的作用以及 Dropout 该放哪里
card: transformers
kind: concept
level: 2
roles: [applied-ai-engineer, inference-engineer, ai-data-engineer]
rounds: [ml-depth, screen]
tags: [residual-stream, dropout, feed-forward, swiglu, block]
minutes: 8
lessons: [phases/07-transformers-deep-dive/05-full-transformer, phases/19-capstone-projects/34-transformer-block]
manuals: []
practice: []
cheatsheet: [transformers-attention]
related: [transformers/pre-norm-vs-post-norm]
updated: 2026-11-03
---

一个 Transformer 模块里有两条跳跃连接，一条绕过注意力层，另一条绕过前馈网络。它们对训练有什么作用？两个子层中哪一个负责在词元之间传递信息？为什么把 Dropout 直接放在跳跃路径本身上会出问题？

## Short answer

跳跃连接让梯度随深度呈累加而非连乘传递，因此即使堆叠十二层也能维持梯度范数尺度而不致逐层萎缩，同时也让每个模块只需学习对持续演化的表征做小幅增量更新，而不必整套重写。只有注意力层负责在词元之间混合信息；多层感知机则是对每个位置各自独立套用相同的两层变换。Dropout 应当放在注意力 softmax 之后、注意力输出接入残差相加之前以及多层感知机第二个线性层之后；一旦放到跳跃路径本身上，就会打断传递梯度的恒等通道，早期这样做的深层栈训练起来非常脆弱。

## Full answer

### 把模块视作函数

解码器模块接收形状为 `(batch, sequence, embedding)` 的张量并返回相同形状。其内部由两个子层分工协作：

```text
x = x + attention(norm(x))
x = x + mlp(norm(x))
```

每一行都是对一条从顶到底贯穿所有模块的信号流做一次累加更新。课程把这条张量流称为残差流。

### 为什么累加路径如此关键

没有跳跃连接时，网络深度超过大约六层后梯度就会迅速消失。加上它之后，损失对早期网络层的梯度里就多了一项无需穿过各个子层的直达项，深度带来的不再是衰减因子连乘，而是增量项叠加。第二个作用体现在表征能力上：模块不必苦苦复现自己的输入，只需把新学到的残差增量加进去即可。

### 谁与谁通信

注意力是词元之间交换信息的唯一场所。多层感知机则是逐位置独立作用的：同一套权重单独作用于每一个词元，经典模块使用四倍嵌入宽度的隐藏层和 GELU 激活。现代模块则采用 SwiGLU，用约 2.6 倍宽度的三个矩阵来匹配旧版四倍宽度的双矩阵参数量，并去掉了偏置项。

### Dropout 放在分支上，绝不放在恒等路径上

注意力 Dropout 放在 softmax 之后，残差 Dropout 放在注意力输出之后以及多层感知机第二个线性层之后。若对恒等路径项施加 Dropout，就相当于随机抹掉其中的一部分信号，让深层网络赖以可训的直达梯度通路变得不再可靠。

## Follow-ups

- **Level 2:** 如果模型只需要做逐词元独立变换，你会去掉哪个子层？ Expected: 去掉注意力层，因为多层感知机从不跨位置观察上下文。
- **Level 3:** 为什么现代前馈网络采用约 2.6 倍扩展率而不是 4 倍？ Expected: SwiGLU 包含三个权重矩阵，约 2.6 倍宽度正好使总参数量与 4 倍宽度的双矩阵多层感知机相等。
- **Level 3:** 为什么现代堆叠架构去掉了线性层的偏置项？ Expected: 课程记录这能带来轻微的困惑度改善并缩减模型规模。
- **Level 4:** 评审者想通过直接对恒等跳跃项做 Dropout 来给小模型正则化，你怎么回应？ Expected: 坚决反对，应把 Dropout 保留在分支输出上，因为累加恒等通道正是梯度回传早期层的关键保障。

## Wrong answers

- "跳跃连接是为了保持输出形状和输入形状一致。" 即使没有跳跃连接形状照样一致，它解决的是梯度流动与增量更新问题。
- "把 Dropout 放在模块里任何位置效果都一样。" 放在恒等通路上的 Dropout 会破坏梯度通路，而放在分支输出上则不会。
- "前馈网络也在词元之间混合信息。" 它只是把同一个多层感知机独立应用到每个位置，跨词元混合只发生在注意力层。

## Taught in

[完整 Transformer 课程](../../../phases/07-transformers-deep-dive/05-full-transformer/)列出了模块的六大核心组件，[模块实战项目](../../../phases/19-capstone-projects/34-transformer-block/)则深入讲解了残差流与 Dropout 的正确摆放位置。
