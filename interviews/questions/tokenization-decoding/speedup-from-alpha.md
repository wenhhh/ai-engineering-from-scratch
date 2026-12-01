---
id: speedup-from-alpha
title: 从接受率推算每次大模型前向的产出词元数
card: tokenization-decoding
kind: estimate
level: 3
roles: [inference-engineer, applied-ai-engineer]
rounds: [ml-depth, system-design]
tags: [speculative-decoding, acceptance-rate, draft-length, speedup, estimation]
minutes: 10
lessons: [phases/10-llms-from-scratch/25-speculative-decoding, phases/10-llms-from-scratch/15-speculative-decoding-eagle3, phases/07-transformers-deep-dive/16-speculative-decoding, phases/17-infrastructure-and-production/05-eagle3-speculative-decoding]
manuals: []
practice: [speculative-decoding-acceptance]
cheatsheet: [speculative-decoding]
related: [tokenization-decoding/read-the-speculative-step]
updated: 2026-11-03
---

草稿模型每个词元的平均接受率为 80%，每步一口气提议 4 个草稿词元。平均而言大模型跑一次校验前向能产出多少个词元？草稿模型自身的耗时是如何计入公式的？以及草稿长度拉到多大之后就不再划算？

## Short answer

单次校验器前向的期望产出词元数为 `(1 - alpha^(K + 1)) / (1 - alpha)`；代入接受率 0.8 与草稿长度 K = 4 算得 3.36，相当于大模型调用次数减少约 3.36 倍。每个词元的平均挂钟时间为 `(K c + 1)` 除以该期望产出数，其中 c 是草稿相对校验器的单步耗时比；随着 K 增大，分子线性上涨而几何级数期望逐渐饱和，在 `alpha = 0.8`、`c = 0.05` 时最优点落在 5 到 7 个草稿左右，对应约 3.2 倍实际加速。真正决定上限的杠杆是接受率：固定 K 时接受率从 0.6 升到 0.9 几乎能让单次产出翻倍。

## Full answer

### 核心期望公式

每个草稿词元以概率 `alpha` 独立通过检验，且整步在首个被拒词元处停止，因此被接受的草稿数服从截断几何分布；再加上全盘接受时白送的奖励词元，总期望为：

```text
E[tokens per verifier pass] = (1 - alpha^(K + 1)) / (1 - alpha)
```

| alpha | K | 单次前向产出词元 |
|---|---|---|
| 0.8 | 4 | 3.36 |

在固定 K 下，越高的 `alpha` 会抬高级数的每一项，当 `alpha` 逼近 1 时期望值会陡峭攀升。

### 把草稿自身耗时算进来

走完一步需要 K 次草稿前向加上 1 次校验器前向，以校验器时间为单位计作 `K c + 1`，再除以期望产出词元数即得单词元平均耗时。举个直观数字：校验器单步约 30 ms、草稿约 3 ms，那么 5 次草稿加 1 次校验总耗时约 45 ms，单步吐出 1 到 6 个词元；拿 45 ms 除以期望产出词元数再去对比普通解码单词元的 30 ms，就能算出真实加速比。随着 K 变大，分子线性增长，分母却趋近于极限 `1 / (1 - alpha)`，因此必然存在最佳 K 值。

| alpha | c | 最佳 K | 实际加速比 |
|---|---|---|---|
| 0.8 | 0.05 | 约 5 到 7 | 约 3.2 倍 |
| 0.95 | 0.02 | 约 8 到 10 | 逼近 5 倍 |

### 什么因素会拉动 `alpha`

首先是草稿分布与校验器分布的贴合度（由草稿架构与训练方式决定）；其次是采样温度（贪婪对贪婪接受率最高）；最后是任务类型（代码与结构化输出远高于自由散文）。

### 公式在什么时候不再灵验

在高并发批处理场景下，大模型校验前向不再近似免费：正常解码批本身就已经打满了显存带宽，此时一次拒绝会额外消费一趟校验与修正重算。生产课程定下的经验门槛是高并发下接受率跌破约 0.55 时推测解码净收益转负，因此拍定 K 前必须在真实线上并发流量上实测 `alpha`。

## Follow-ups

- **Level 3:** 如果接受率高达 0.95、草稿耗时比 c 只有 0.02，最佳 K 大约在哪里？ Expected: 约 8 到 10 个草稿词元，总加速比逼近 5 倍。
- **Level 3:** 为什么随着 K 不断增大，单步产出期望最终会饱和封顶？ Expected: 它是一个几何级数；连续全对到第 K 位的概率按 `alpha^K` 指数衰减，靠后的位置几乎不再贡献期望增益。
- **Level 4:** 并发批大小提高后，上述算账会发生什么改变？ Expected: 校验器为每个草稿多算的 token 不再能藏在空闲显存带宽里，校验与拒稿重算的有效成本飙升，盈亏平衡接受率抬高到 0.45 到 0.55 区间。
- **Level 4:** 你会在监控面板上加入哪一项最核心的指标？ Expected: 按流量切片统计的“已接受草稿词元数 / 提议草稿词元数”，确保公式依赖的真实 `alpha` 随时可见。

## Wrong answers

- "加速比就等于草稿长度 K。" 只有全部草稿都被接受且草稿零耗时才可能接近 K；几何级数衰减和草稿成本会把加速比拉低到远小于 K。
- "把 K 翻倍就能让吞吐翻倍。" 越过最优点后多猜的词元大概率全被拒掉，还要白付它们的前向耗时，速度反而变慢。
- "找一个便宜十倍的草稿模型就能拿到十倍加速。" 便宜只决定了系数 c，决定产出期望上限的是接受率 `alpha`；便宜但老猜错的草稿几乎没有增益。

## Taught in

课程 [第 10 阶段推测解码](../../../phases/10-llms-from-scratch/25-speculative-decoding/) 推导了期望产出公式，课程 [EAGLE-3 原理](../../../phases/10-llms-from-scratch/15-speculative-decoding-eagle3/) 加入了草稿耗时与最优 K 分析，课程 [第 7 阶段推测解码](../../../phases/07-transformers-deep-dive/16-speculative-decoding/) 给出了毫秒级演算实例，课程 [生产级 EAGLE-3](../../../phases/17-infrastructure-and-production/05-eagle3-speculative-decoding/) 给出了高并发盈亏底线。
