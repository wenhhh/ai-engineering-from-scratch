---
id: train-mode-and-eval-mode
title: 权重不变但每次测试准确率都在变
card: deep-learning
kind: concept
level: 1
roles: [applied-ai-engineer, ai-evaluation-reliability-engineer, inference-engineer]
rounds: [screen, debugging]
tags: [dropout, batch-norm, eval-mode, inference]
minutes: 5
lessons: [phases/03-deep-learning-core/07-regularization, phases/03-deep-learning-core/10-mini-framework]
manuals: []
practice: [inverted-dropout, batch-norm]
cheatsheet: [deep-learning-training]
related: [deep-learning/inverted-dropout-scale, deep-learning/layernorm-not-batchnorm]
updated: 2026-11-03
---

同一个已保存的模型，用完全相同的权重在同一个测试集上反复评估，每次得到的测试准确率却不一样，而且数据加载器并没有打乱顺序。最可能的原因是什么，涉及哪两类层？

## Short answer

模型在测试时仍然处于训练模式。随机失活会继续随机将部分单元置零，导致每次前向传播运行的都是不同的子网络；批归一化则会继续使用当前批次的均值和方差，而不是训练阶段收集的滑动平均。因此在推理前必须切换到评估模式并关闭梯度跟踪。

## Full answer

### 随模式改变行为的两类层

| 层类型 | 训练模式 | 评估模式 |
|---|---|---|
| 随机失活 | 以概率 p 将每个单元置零，其余按 1 除以 (1 - p) 缩放 | 原封不动透传所有输入 |
| 批归一化 | 用当前批次均值与方差归一化，并更新滑动平均 | 直接用滑动平均进行归一化 |

这两类层都读取同一个标志位，即模块的训练标志。在迷你框架中，Sequential 容器的 train 和 eval 方法会同时设置容器自身以及内部每个子模块的标志位；主流框架也通过 model.train() 和 model.eval() 完成同样操作。

### 为什么准确率会波动

当随机失活处于开启状态时，每次前向传播都会抽样新的掩码，因此同一条输入会得出不同输出，部分样本的预测就会跨越分类阈值来回翻转。当批统计量处于开启状态时，每条样本的预测会受同批其他样本影响，而批大小为 1 时方差为零，归一化更是毫无意义。课程将忘记调用 eval 列为深度学习中最常见的缺陷之一，这个现象正是它的典型特征。

### 修复方法及其镜像错误

推理前调用 eval 并用 no_grad 包裹前向计算（还能节省显存），下一轮训练开始前再调用 train 切回训练模式。与之对称的镜像缺陷同样常见：验证结束后忘记切回训练模式，导致后续训练时随机失活关闭、批归一化的滑动平均冻结，模型既失去正则化，推理统计量也会停留在过时状态。

## Follow-ups

- **Level 1:** 随机失活在评估模式下做什么？ Expected: 什么都不做；它会把所有值原样透传，因为缩放已经在训练阶段完成了。
- **Level 2:** 为什么批归一化在测试时不能对批大小为 1 的输入使用批统计量？ Expected: 单个样本的方差为零，批统计量毫无意义，必须使用训练时积累的滑动平均。
- **Level 2:** 容器如何把模式切换传递给内部子模块？ Expected: 容器的 train 和 eval 方法会在设置自身标志位的同时，递归设置内部每个子模块的标志位。
- **Level 3:** 验证之后忘记切换回训练模式，下一轮会发生什么？ Expected: 随机失活会一直保持关闭，批归一化也停止更新滑动统计量，导致训练失去正则化且推理统计量变得陈旧。

## Wrong answers

- "每次评估前固定随机种子。" 这只是掩盖症状；模型依然在启用随机失活和批统计量的错误状态下评估，准确率只是稳定地算错而已。
- "GPU 浮点运算本身具有非确定性，这很正常。" 硬件浮点微差的影响远不至于反复翻转分类预测，不会造成准确率明显漂移。
- "从架构里删掉随机失活层。" 随机失活是训练期正则化手段，正确的做法是切换模式而不是删掉这一层。

## Taught in

[正则化课程](../../../phases/03-deep-learning-core/07-regularization/)在两种模式下实现了这两类层，[迷你框架课程](../../../phases/03-deep-learning-core/10-mini-framework/)则为每个模块添加了训练模式标志。
