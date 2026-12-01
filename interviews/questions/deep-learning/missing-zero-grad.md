---
id: missing-zero-grad
title: 训练几步后损失开始剧烈震荡的训练循环
card: deep-learning
kind: code-reading
level: 3
roles: [applied-ai-engineer, inference-engineer, ai-data-engineer]
rounds: [coding, debugging]
tags: [training-loop, zero-grad, gradient-accumulation, debugging]
minutes: 10
lessons: [phases/03-deep-learning-core/13-debugging-neural-networks, phases/03-deep-learning-core/10-mini-framework]
manuals: []
practice: []
cheatsheet: [nn-debugging]
related: [deep-learning/overfit-one-batch-first, deep-learning/weight-matrix-rows-and-columns]
updated: 2026-11-03
---

下面这段循环在一个固定批次上用普通 SGD 和较小的学习率训练一个小型网络。

```python
for step in range(50):
    out = model(x)
    loss = criterion(out, y)
    loss.backward()
    optimizer.step()
```

损失在最初几步下降，随后开始上下剧烈摆动。请阅读这段循环，指出其中的缺陷、解释其作用机理，并说明修复代码应该加在哪里。

## Short answer

这段训练循环从未将梯度清零，每次前向与反向传播后调用 `backward` 都会把新梯度累加到此前所有步的梯度之上。参数更新实际使用的是不断膨胀的梯度总和，效果相当于学习率每步都在增大，最终导致损失震荡。应在 `backward` 之前加上优化器的 `zero_grad` 调用，这也是课程标准训练循环放置它的位置。

## Full answer

### 为什么梯度会不断膨胀

梯度存储区在设计上就是一个累加器。同一个参数可能在计算图的多个位置被使用，需要把各处贡献求和，因此反向传播会把新梯度加进既有缓冲中，而不是覆盖原值。在迷你框架的线性层反向传播里，正是通过加等于操作把梯度写入权重梯度容器，再由优化器的 zero_grad 将所有梯度容器重设为 0.0；主流框架也采用同样机制。如果缺少清零操作，第一步应用 g1，第二步应用 g1 加 g2，第三步应用前三步之和，依此类推。刚开始更新方向大体还对，随后幅值越滚越大，直到更新越过极小值点。

### 课程给出的标准顺序

```text
zero_grad, forward, loss, backward, (clip), step, (schedule)
```

神经网络调试课程把忘记调用 zero_grad 列在最浪费时间的缺陷首位，其典型症状就是梯度跨批次累积、损失来回震荡，课程演示也精准复现了上面的循环。优化器课程进一步补充了末尾两步的顺序规则：学习率调度器必须在优化器之后步进，交换两者是一个隐蔽缺陷。

### 如何在日志中识别

在固定批次上，随着损失下降，梯度范数应当逐步减小或保持平稳。而在存在此缺陷时，梯度范数会一步步攀升，损失则先下降再以越来越大的振幅震荡。单批过拟合测试（与这段循环非常相似）也会因此无法把损失降到接近零。

### 何时是有意为之的梯度累积

跨多个小批次做梯度累积可以等效模拟一个大批次：在每个微批次上执行反向传播而不清零，然后整组只执行一次更新和一次清零，同时把损失按微批次数量缩放。这是框架课程中的一项练习。它与上述缺陷的本质区别在于每组只做一次更新且对损失做了除法缩放。

## Follow-ups

- **Level 3:** 为什么框架选择累加梯度而不是直接覆盖？ Expected: 参数在多处复用时需要把各处梯度相加，而且跨微批次累加能模拟大批次训练，因此把清零时机交给调用方控制。
- **Level 3:** 梯度裁剪和学习率调度在循环中应该放在什么位置？ Expected: 顺序为 zero_grad、forward、loss、backward、clip、step、schedule，调度器必须在优化器更新之后步进。
- **Level 4:** 不看代码只看日志，如何发现这个缺陷？ Expected: 在固定批次上梯度范数本该收敛或持平却步步升高，同时损失呈振幅不断扩大的震荡形态。
- **Level 4:** 什么时候连续几步不调用 zero_grad 反而是正确的？ Expected: 在有意跨多个微批次做梯度累积时，整组结束后再统一执行一次更新和一次清零，并按组大小缩放损失。

## Wrong answers

- "学习率设得太高了。" 题设明确说明学习率很小，真正变大的是不断累加的梯度。
- "每隔几步才清零一次来平滑梯度。" 不做除法缩放就直接隔几步清零只是把步长放大成组大小的倍数，损失依然会震荡。
- "每步对损失调用 detach 就能阻止累加。" 分离计算图只会截断反向链路，不会清空参数梯度缓冲区里已经存下的累加值。

## Taught in

[神经网络调试课程](../../../phases/03-deep-learning-core/13-debugging-neural-networks/)复现了这一缺陷并将其列为最常见训练循环错误之首，[迷你框架课程](../../../phases/03-deep-learning-core/10-mini-framework/)则展示了梯度为何会累加以及 zero_grad 重置的对象。
