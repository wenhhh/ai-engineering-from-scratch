# 解读前十步训练指标

> 只看奖励很容易被单步波动误导；只要读懂日志里的五个数字，前十步就足以判断 GRPO 运行是否健康。

在前几步里，奖励上下波动很大，单看某一步很容易做出过度解读。日志中的五个数字能提供更可靠的信号：在这套配置下，每个指标都有明确的健康区间，而且各自以不同方式暴露异常。

学完本节后，你能从运行日志中提取这五个关键数值，并与我们的基准范围对照，判断训练是否正常。

**实测结果：**在三个随机种子的前十步中，单步奖励范围为 0.53 至 0.74，对数概率差范围为 0.0141 至 0.0164。

## 从日志中提取指标 {#s-read-your-first-ten-steps-pull-the-numbers-out-of-the-log}

每一步都会把数值写入两行日志：记录采样结果的 `rollout N` 行，以及记录训练更新的 `step N` 行。进入[第 1.1 节](#s-run-grpo-on-one-gpu)的日志目录 `cd ~/miles-lab/runs`，然后用 `grep` 提取某项指标在各步的数值：

```listing
title: 前十步中的两项核心指标
source: capture/gpu/out-gb10/read-steps.txt
lang: text
note: 摘自我们 12 步运行的奖励与对数概率差，每行对应一步。
---
$ grep -o "'rollout/raw_reward': [0-9.]*" plain.log | head -10
'rollout/raw_reward': 0.62890625
'rollout/raw_reward': 0.59375
'rollout/raw_reward': 0.7578125
…
$ grep -o "'train/train_rollout_logprob_abs_diff': [0-9.]*" plain.log | head -10
'train/train_rollout_logprob_abs_diff': 0.015336457639932632
'train/train_rollout_logprob_abs_diff': 0.01610221341252327
'train/train_rollout_logprob_abs_diff': 0.014312651939690113
…
```

替换正则里的指标名，即可查看任意其他指标。

## 与健康区间对照 {#s-read-your-first-ten-steps-compare-with-the-healthy-ranges}

**KL 散度（KL）：**Kullback-Leibler 散度，用于衡量两个概率分布之间的距离。当两个分布完全相同时，KL 为 0。

我们用三个随机种子运行了相同的 48 步任务，第 0 至第 9 步的指标范围如下：

| 指标 | 日志字段名 | 第 0 至第 9 步健康区间 | 说明 |
|---|---|---|---|
| 奖励 | `rollout/raw_reward` | 0.53 至 0.74，各种子均值 0.62 至 0.65 | 回答正确的比例 |
| 回答长度 | `rollout/response_lengths` | 626 至 787 token | 模型输出长度 |
| 截断比例 | `rollout/truncated` | 0.19 至 0.43 | 触及 1,024 token 上限的回答占比 |
| 对数概率差 | `train/train_rollout_logprob_abs_diff` | 0.0141 至 0.0164 | 训练器与引擎在同一批 token 上的概率偏差 |
| 训练器与引擎间的 KL | `train/train_rollout_kl` | 0.00063 至 0.00075 | 同一种偏差的概率分布距离度量 |

**对数概率差（Log probability gap）：**引擎为每个采样 token 给出的对数概率与训练器重新计算的对数概率之间的平均绝对差。由于两侧运行的计算内核不同，该值通常不为零。

在前十步里，相邻两步之间的奖励波动最高可达 0.14；在完整的 48 步中，相邻波动最高可达 0.21。请至少看连续五步的均值，而不要只盯单一步骤。

## 观察完整运行的趋势 {#s-read-your-first-ten-steps-read-the-trend-over-the-full-run}

在 48 步运行中，三个种子的变化趋势完全一致：奖励上升、回答变短、触及长度上限的回答减少，而对数概率差保持平稳。[第 5.3 节](#s-repeat-a-run)列出了各个种子的详细数据。

```figure
id: fig-1-3
kind: chart
title: 三个种子在 48 步中的奖励曲线
claim: 单步奖励会上下跳动，但所有种子在 48 步内的整体趋势均呈上升。
caption: 同一配置下三个随机种子的单步平均奖励。
```

```figure
id: fig-1-3b
kind: chart
title: 随着模型学习，回答逐渐变短
claim: 平均回答长度从约 720 token 降至约 460 token，因此触及 1,024 token 上限的回答更少。
caption: 同一组三个随机种子的单步平均回答长度。
```

## 识别异常运行的征兆 {#s-read-your-first-ten-steps-know-the-signs-of-a-broken-run}

| 观察到的现象 | 含义 | 处理参考 |
|---|---|---|
| 十分钟后仍没有任何 step 日志行 | 引擎或训练器未能启动 | [第 7.1 节](#s-troubleshoot-by-symptom) |
| `503 Service Unavailable` 持续数分钟不停 | rollout 引擎已崩溃。一分钟以内的短时突发可能只是引擎繁忙 | [第 1.2 节](#s-add-a-watchdog) |
| 对数概率差逐 step 持续增大 | 训练器与引擎持有的权重不一致 | [第 5.2 节](#s-check-the-first-step) |
| 奖励停滞不前，且大量分组得分完全相同 | 大多数分组没有提供学习信号 | [第 3.1 节](#s-train-math-on-gsm8k) |

最后一行还需要查看另一组指标。rollout 侧在每步的 `perf N` 行中统计组内所有回答奖励完全相同的分组数。在我们的第一步里，`rollout/zero_std/count_1` 为 7，`rollout/zero_std/count_0` 为 3。也就是说，32 个分组里有 10 个要么全对、要么全错，GRPO 无法从这些分组中学到任何东西。

```takeaways
- 按至少五步的平均值来评估奖励，不要盯单步波动。
- 每次运行都要同时查看对数概率差与 KL，不能只看奖励。
- 统计组内奖励全相同的分组数量，因为它们不产生训练信号。
- 用你自己的多种子基线区间来评估新运行。
```

Sources: capture/gpu/out-gb10/read-steps.txt; capture/gpu/out-gb10/plain-first-step.log; capture/gpu/summary/miles-gb10-lab.json (runs.plain-48, runs.plain-48-s2, runs.plain-48-s3); Miles rollout 指标定义（main 08752a12）。
