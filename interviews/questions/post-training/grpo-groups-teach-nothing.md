---
id: grpo-groups-teach-nothing
title: GRPO 奖励停滞与无教学信号的样本组
card: post-training
kind: debug
level: 2
roles: [inference-engineer, ai-evaluation-reliability-engineer, applied-ai-engineer]
rounds: [debugging, ml-depth]
tags: [grpo, dynamic-sampling, zero-variance, reward, miles]
minutes: 12
lessons: []
manuals: [miles-101#s-train-with-the-dapo-filter, miles-101#s-read-your-first-ten-steps, miles-101#s-train-math-on-gsm8k, miles-101#s-write-a-custom-reward, miles-101#s-read-the-run]
practice: [grpo-advantages]
cheatsheet: [miles-rl]
related: [post-training/rl-custom-reward-take-home, post-training/logprob-gap-at-step-zero]
updated: 2026-11-03
---

一次 GRPO 训练正在使用二元奖励微调一个做小学数学题的小模型。每一步的奖励上下跳动，但跨多步的整体趋势几乎走平。团队想调高学习率。你应该先看什么指标，又会怀疑是什么原因？

## Short answer

先查看组内统计指标，不要贸然动学习率。GRPO 根据每条回答相对于组内均值的偏移来打分，因此如果一个组内所有回答全对或全错，所有成员的优势值（advantage）就全为零，这组样本没有任何教学信号。在手册的实测运行中，第一步的 32 个组里有 10 个组全部 8 条回答得分完全一致，在 12 步累计中约有一半的组也是如此。如果大多数样本组都处于这种状态，说明训练信号过稀，解决之道是调整提示词难度分布或启用动态采样过滤器，而不是加大步长。

## Full answer

### 读取五个关键指标，而非单看奖励

在手册实测的前十步里，单步奖励在相邻步之间的波动最高可达 0.14，而在长程运行中最高可达 0.21，因此应当观察五步以上的滑动均值。同时查看回答长度、达到长度上限被截断的样本比例、训练器与引擎之间的对数概率差，以及两者间的 KL 散度。如果奖励走平的同时概率差平稳、回答长度正常，问题就指向训练信号本身，而非底层算子。

### 统计不携带任何优势值的样本组

采样日志的 `perf` 行会统计零标准差的组数：`rollout/zero_std/count_1` 表示全对的组，`rollout/zero_std/count_0` 表示全错的组。在手册基线运行的第一步中，有 7 个组全对、3 个组全错，共占 32 组中的 10 组。在一个随机种子的 12 步运行中，384 个组里有 191 个组所有回答得分相同，其中 142 个是全对的组：也就是模型早已掌握的简单题。

### 过滤器及其耗时代价

动态采样过滤器会丢弃这些零方差组，并向引擎请求更多提示词，直到当前步凑够具有得分差异的组数。当每批拉取 48 条提示词以凑齐 32 个保留组时，手册中每步丢弃了 16 到 48 个组不等（中位数为 36），且被丢弃的大多是全对的组。仅需额外补采一批时采样耗时变为原来的 1.5 倍，需要补采第二批时则变为 2.8 倍。十二步的总耗时从 60 分钟增加到了 113 分钟。

### 开启过滤器后如何判读奖励

`rollout/raw_reward` 不再包含被丢弃的组，因此应当改看 `rollout/raw_reward_unfiltered`。即便如此，手册运行中的该指标仍偏高（0.686 对比 0.657），因为最慢、最长的回答在计入之前就被提前终止，而被截断的回答通常得 0 分。任何落在基线多个随机种子波动范围内的涨幅，都应视为噪声。

### 调高学习率会发生什么

在信号稀疏的数据上增大步长，只会抬高梯度范数并放大更新方差，而不会增加有效信息。对于梯度范数步步攀升的情况，手册给出的规则恰恰相反：调低学习率。

## Follow-ups

- **Level 2:** 为什么所有回答得分相同的组会产生零优势值？ Expected: 因为 GRPO 会先减去组均值再除以组标准差；奖励完全相等会使每个回答的分子都为零。
- **Level 2:** 除了答错之外，还有什么情况会让数学奖励函数给出 0 分？ Expected: 回答在写出最终结论行之前就因达到长度上限而被截断；查看奖励时要同时查看截断占比。
- **Level 3:** 开启过滤器的运行显示出比基线更高的平均奖励。你如何判断是否真的学到了更多？ Expected: 对比未过滤的奖励指标，剔除提前终止长回答带来的偏差，并再跑一个随机种子，与基线多种子的波动范围比较。
- **Level 3:** 如果奖励函数返回小数，为什么得分完全相同的组里依然会出现微小的非零优势值？ Expected: float32 对组均值求和求平均时会产生舍入余数，随后除以接近零的标准差会将这个微小余数剧烈放大；因此应将奖励四舍五入为 float32 能精确表示的数值。

## Wrong answers

- "奖励走平是因为步长太小，提高学习率就行。" 真正的问题在于许多组没有优势信号导致信号稀疏；加大步长只会放大噪声并推高梯度范数。
- "每个提示词多采样几条回答就能拉出差距。" 在手册的运行中，每个提示词采样 4、8 和 16 条回答所带来的奖励变化全落在单种子波动区间内，而且采样数越多每步耗时越长。
- "只看最后一步的奖励数值。" 单步奖励上下波动可达五分之一量程，必须读取五步以上的均值。

## Taught in

[《Miles 101》第 3.2 节](../../../manuals/miles-101/sections/3-2-train-with-the-dapo-filter.md)测量了被丢弃的组数与过滤器开销，[第 1.3 节](../../../manuals/miles-101/sections/1-3-read-your-first-ten-steps.md)统计了无信号组占比，[第 3.1 节](../../../manuals/miles-101/sections/3-1-train-math-on-gsm8k.md)对比了不同组大小的表现。
