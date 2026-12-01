---
id: temperature-knob
title: 采样温度对概率分布的作用
card: coding
kind: concept
level: 1
roles: [applied-ai-engineer, inference-engineer, ai-developer-relations-engineer]
rounds: [coding, screen]
tags: [sampling, temperature, generation]
minutes: 6
lessons: [phases/19-capstone-projects/35-gpt-model-assembly]
manuals: []
practice: [lab-sampling-temperature]
cheatsheet: [bert-gpt-t5]
related: [coding/top-k-then-sample, coding/top-p-crossing-token]
updated: 2026-11-03
---

写出把采样温度应用到 logits 向量上的那一行代码，然后说明当温度趋近于零、等于一以及大于一时，分布会分别发生什么变化。

## Short answer

在计算 softmax 之前先将 logits 除以温度。温度趋近于零时，除法会放大 logits 之间的差距，使最大项占据几乎全部概率质量，采样退化为贪心选择。温度等于一时直接采用模型自身的分布，而大于一时差距缩小、分布趋于平坦，罕见词元被抽中的频率上升。

## Full answer

### 核心代码行

```python
probs = softmax(logits / temperature)
```

完整采样器中的顺序至关重要：生成循环读取最后一个位置的 logits，除以温度，应用 top-k 或 top-p 过滤，计算 softmax，最后抽取一个词元。

### 三种温度区间

| 温度区间 | 对 logits 差距的影响 | 采样行为 |
|---|---|---|
| 趋近于零 | 差距无限拉大 | 退化为 argmax，每次选出同一个词元 |
| 等于一 | 保持不变 | 按模型本身的自然分布采样 |
| 大于一 | 差距缩小 | 分布更平坦，随机性更强也更容易出错 |

### 为什么是除以而不是乘以

把 logits 乘以温度会产生与直觉完全相反的效果：温度越高分布反而越尖锐。对应实验练习中有一个变异体正是犯了这个错误，因此作用方向是测试套件最先检验的性质。

### 如何观察效果

有两项指标能直接体现温度的作用：最高概率词元的概率值，以及整个分布的熵。随着温度升高，最高词元概率下降，分布熵上升。在固定 logits 上对温度做扫描，无需模型参与循环就能直观画出这两条曲线。

## Follow-ups

- **Level 1:** 为什么代码里需要对温度为零做特殊处理？ Expected: 直接除法会触发除以零错误，因此应当直接实现为取 argmax 而不是做除法。
- **Level 2:** 某个产品需要确定性输出，把温度设为零就足够了吗？ Expected: 温度为零消除了采样随机性，但平局情况和跨批次浮点数值差异依然可能改变 argmax 的结果。
- **Level 2:** 温度如何与 top-p 截断相互作用？ Expected: 截断必须基于经过温度缩放后的概率运行，否则它只是在温度为一的分布上截断，温度设置的效果会大打折扣。

## Wrong answers

- "温度是在 softmax 之后对概率做缩放。" 对概率等比缩放后再重新归一化不会改变任何结果，除法必须作用在 logits 上。
- "提高温度能让模型更聪明。" 它只是让概率分布更平坦，用降低重复率换取更高的出错风险。
- "温度等于一意味着不进行采样。" 它表示按未缩放的原分布采样；贪心选择对应温度为零或直接取 argmax。

## Taught in

[GPT 组装课程](../../../phases/19-capstone-projects/35-gpt-model-assembly/)在生成循环中讲解了三种温度区间，而[温度实验](../../../practice/lab-sampling-temperature/)则在固定 logits 上对它们做扫描验证。
