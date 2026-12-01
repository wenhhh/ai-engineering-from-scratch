---
id: loss-becomes-nan-mid-run
title: 训练数小时后平滑的损失变成 inf 和 NaN
card: deep-learning
kind: debug
level: 4
roles: [applied-ai-engineer, inference-engineer, ai-evaluation-reliability-engineer]
rounds: [debugging, ml-depth]
tags: [nan-loss, exploding-gradients, gradient-clipping, learning-rate, debugging]
minutes: 15
lessons: [phases/03-deep-learning-core/13-debugging-neural-networks, phases/03-deep-learning-core/06-optimizers, phases/03-deep-learning-core/09-learning-rate-schedules, phases/19-capstone-projects/44-cosine-lr-warmup]
manuals: []
practice: []
cheatsheet: [nn-debugging]
related: [deep-learning/pick-the-peak-rate-and-schedule, deep-learning/half-the-relus-are-dead]
updated: 2026-11-03
---

一次训练运行了数小时，损失曲线一直很平滑。随后在短短三个日志间隔内，损失突然飙升并变成 inf，之后每一步都成了 NaN。同一套配方在更小的模型上曾顺利跑通。请给出你按可能性排序的原因列表、区分这些原因的日志证据，以及防止复发的改动方案。

## Short answer

运行平稳却在后期突然崩溃，几乎总是因为更新步长过大：峰值学习率对更大的模型来说太高、某个罕见批次产生了极大梯度，或者调度恰好在模型处于敏感状态时到达峰值。日志能够区分具体情况：若是梯度爆炸，梯度范数会先于损失出现尖峰；若是前向溢出（例如未减最大值的 softmax 或对零方差做归一化），则梯度范数仍正常而损失在单步内直接变为 inf。修复方法是启用上限为 1.0 的按范数梯度裁剪、降低峰值学习率并保留预热、改用基于 logits 计算的稳定损失函数，然后从最后一个正常检查点恢复训练。

## Full answer

### 按可能性排序的原因

1. **更新步长对当前模型过大。** 调试课程的诊断表指出：训练若干步后损失变成 NaN 说明学习率过高，第一步动作是将其降低 10 倍。在小模型上安全的峰值对大模型而言可能已紧贴崩溃边缘。综合实战课程建议把小模型扫描出的峰值当作先验参考，并提醒最优点会随模型规模移动，因此必须重新验证而不能直接照搬。
2. **单个异常批次。** 某一个极端离群批次产生的梯度足以在一步之内摧毁所有权重。如果没有梯度裁剪，没有任何机制能拦住它。
3. **调度所处位置。** 检查损失跳变时调度曲线位于何处。预热过短或在错误时机到达峰值，会把最大的更新步施加在尚无法承受的模型状态上。
4. **前向传播数值溢出。** 手写 softmax 中未减去最大值直接做指数运算、对零取对数，或者归一化时除以零方差。这类问题通常会立刻产生 inf（多半在第一步就出现），因此在平稳运行数小时后才爆发的场景里排序靠后，但罕见批次仍可能在后期触发它们。

### 日志能提供的证据

- 每一步紧挨着学习率记录的梯度 L2 范数。综合实战课程的规律是：发散运行的梯度范数会先于损失出现尖峰，而前向溢出则会呈现正常的梯度范数和单步跳变成 inf 的损失。
- 逐层梯度统计信息。调试课程将平均绝对梯度超过 100 的层判定为梯度爆炸，据此可以定位是哪一层最先失控。
- 故障回放。加载最后一个正常检查点，喂入出事那一步的批次并观察梯度范数：如果仅该批次就能复现尖峰，它就是诱因；如果不能，问题就出在调度或学习率上。
- 在自动求导引擎中开启异常检测，定位最先产生 NaN 的具体算子。

### 防止复发的改动

- 在优化器更新前按全局范数以 1.0 为上限裁剪梯度。按范数裁剪会保持梯度方向不变，而逐元素裁剪会改变方向。
- 降低学习率峰值并保留占总步数 1% 到 5% 的预热阶段，让最大步长出现在优化器统计量稳定之后。
- 使用以 logits 为输入的融合稳定损失函数，并在对数和除法运算中保留 epsilon。
- 足够频繁地保存检查点，确保恢复只需几分钟，同时配置 NaN 损失告警，让任务在首个坏步就及时中止而不是白跑数小时。

## Follow-ups

- **Level 3:** 日志中什么现象能区分步长过大和前向数值溢出？ Expected: 梯度爆炸时梯度范数会先于损失连续多步上升；前向溢出则是梯度范数正常，损失在单步内直接变为 inf。
- **Level 4:** 为什么按范数裁剪而不是按元素值裁剪？ Expected: 按范数裁剪会等比例缩放整个梯度从而保持方向不变；逐元素裁剪则会扭曲梯度方向。
- **Level 4:** 为什么同一套配方在小模型上能跑通？ Expected: 对小模型安全的峰值对大模型可能已逼近崩溃边缘；小模型扫描只是先验，最优点随规模变化，需要实测确认而非照搬。
- **Level 4:** 你会增加哪些措施保证以后不会静默崩溃？ Expected: 每步将梯度范数与学习率并排记录、对 NaN 损失配置告警、按足够频率存检查点，并用梯度裁剪和预热重启训练。

## Wrong answers

- "在损失里加一个 epsilon 然后重跑。" epsilon 只能解决第一步对零取对数的问题；后期发散源于更新步长过大，任务还会再次崩溃。
- "把学习率减半碰碰运气。" 减半只是盲猜；课程标准动作是降低 10 倍，同时配合梯度裁剪并检查调度所处位置。
- "出现 NaN 说明数据里有坏样本。" 坏样本通常在第一轮就会暴露，而不是在平稳训练数小时后才出现；在怪罪数据前应先用检查点回放故障批次。

## Taught in

[神经网络调试课程](../../../phases/03-deep-learning-core/13-debugging-neural-networks/)给出了汇总表中的 NaN 诊断条目，[优化器课程](../../../phases/03-deep-learning-core/06-optimizers/)说明了梯度裁剪在循环中的位置，[学习率调度课程](../../../phases/03-deep-learning-core/09-learning-rate-schedules/)讲解了预热与峰值，[余弦预热综合课](../../../phases/19-capstone-projects/44-cosine-lr-warmup/)则将梯度范数与学习率并排记录进日志。
