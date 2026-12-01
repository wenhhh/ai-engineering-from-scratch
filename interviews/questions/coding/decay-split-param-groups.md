---
id: decay-split-param-groups
title: 哪些参数应当施加权重衰减
card: coding
kind: code-reading
level: 3
roles: [applied-ai-engineer, inference-engineer, ai-data-engineer]
rounds: [coding, ml-depth]
tags: [adamw, weight-decay, parameter-groups, layernorm]
minutes: 10
lessons: [phases/19-capstone-projects/36-training-loop-eval]
manuals: []
practice: [adam-step]
cheatsheet: [optimizers-schedules, gpt-from-scratch-training]
related: [coding/adamw-decoupled-decay, coding/rmsnorm-vs-layernorm]
updated: 2026-11-03
---

某次训练在前几千步表现正常，随后损失开始上升，生成样本也随之退化。优化器是按单一参数组构建的：

```python
optimizer = AdamW(model.parameters(), lr=lr, weight_decay=weight_decay)
```

请编写正确划分参数组的函数，并说明哪些张量必须排除在权重衰减之外以及原因。

## Short answer

权重衰减应当只作用于矩阵形状的张量，即线性层权重和嵌入表，而不应作用于归一化缩放参数或偏置项。被施加衰减的 LayerNorm 缩放参数会在数千步训练中逐渐趋近于零，直到归一化完全失效，这正对应训练后期的退化现象。应按张量维度将参数拆分为衰减组和无衰减组，再将两组一起传入优化器。

## Full answer

### 参数分组

```python
def build_param_groups(model, weight_decay):
    decay, no_decay = [], []
    for name, p in model.named_parameters():
        if not p.requires_grad:
            continue
        (decay if p.dim() >= 2 else no_decay).append(p)
    return [
        {"params": decay, "weight_decay": weight_decay},
        {"params": no_decay, "weight_decay": 0},
    ]
```

二维及更高维度的张量是权重矩阵或嵌入表。一维张量则是缩放参数或平移参数，包括 LayerNorm 参数和所有偏置项。按维度划分的规则简洁明了，也符合标准训练配方。

### 为什么对缩放参数施加衰减有害

权重衰减每一步都会把受影响的参数往零拉近。线性层权重在多个方向上都承受梯度压力，这种拉力起到了正则化作用。但 LayerNorm 缩放参数只有一个职责，就是设定归一化激活值的幅值；持续将其拉向零会不断压缩每个块的残差流，直到信号小到无法支撑后续网络层。这一效应会缓慢累积，正因如此，训练在初期看起来依然正常。

### 为什么对偏置施加衰减纯属浪费

对偏置施加衰减在数学上未必致命，但会把更新算力消耗在根本不需要正则化约束的参数上。分组规则顺带将其与缩放参数一同排除。

### 如何测试分组是否正确

单元测试可以遍历命名参数，断言所有缩放参数和偏置都落入无衰减组，而所有线性层和嵌入权重都落入衰减组。训练循环课程正把这一测试列为第一项练习。

## Follow-ups

- **Level 3:** 语言模型头与词元嵌入绑定了权重，它会被分到哪一组，出现几次？ Expected: 出现一次，位于衰减组，因为它与嵌入表本质上是同一个张量。
- **Level 3:** 如果模型改用 RMSNorm 而不是 LayerNorm，分组规则会变吗？ Expected: 不会，RMSNorm 权重同样是一维张量，依然被排除在衰减组之外。
- **Level 4:** 为什么这个问题在训练后期才显现，而不是一开始就爆发？ Expected: 权重衰减每步只按极小比例收缩缩放参数，损害需要经历数千步累积后才会让激活值变得过小。

## Wrong answers

- "按定义权重衰减应当作用于所有权重。" 标准训练配方排除了归一化和偏置张量，全量施加会随时间破坏归一化。
- "按参数名称判断，排除所有带 bias 字样的参数。" 不同实现的命名习惯各异，按维度划分才足够稳健。
- "调小权重衰减系数直到训练稳定。" 更小的系数只是减缓漂移速度，仍然在持续拉低缩放参数。

## Taught in

[训练循环课程](../../../phases/19-capstone-projects/36-training-loop-eval/)定义了双组 AdamW 拆分方案及对应测试，而 [Adam 练习](../../../practice/adam-step/)则实现了参数组所接入的解耦衰减更新。
