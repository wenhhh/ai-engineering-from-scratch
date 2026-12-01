# 使用 DAPO 过滤器训练

> DAPO 过滤器会丢弃组内所有回答得分完全相同的分组，让每一步只用真正能带来学习信号的分组进行训练。

在普通 GRPO 步骤中，我们大约有一半的分组要么全部答对、要么全部答错。这些分组不提供任何学习信号。过滤器会把它们丢弃，并向引擎请求更多提示词，直到攒够足够数量的有效分组。

学完本节后，你可以开启零方差过滤器（zero-variance filter）、统计它丢弃的分组数，并评估额外提示词带来的耗时开销。

**实测结果：**过滤器每步丢弃了 16 至 48 个分组，其中绝大多数是全对的题目；单次 rollout 耗时增至原来的 1.5 至 2.8 倍。在单一种子的 12 步运行中，过滤前统计的奖励高于未启用过滤器的基线，但我们认为这是统计偏差，而非真实学习效果。

## 开启过滤器 {#s-train-with-the-dapo-filter-turn-it-on}

通过 `MILES_EXTRA_ARGS` 为[第 1.1 节](#s-run-grpo-on-one-gpu)的运行添加两个标志：

```bash
-e MILES_EXTRA_ARGS="--dynamic-sampling-filter-path miles.rollout.filter_hub.common_filters.apply_reward_nonzero_std_filter --over-sampling-batch-size 48"
```

我们的实验运行实际上使用了同一过滤器的旧版路径（Miles 已将其标记为弃用）。在我们使用的版本中，旧路径会直接调用这里给出的过滤器函数，因此效果完全相同。

**过采样批次（Over-sampling batch）：**rollout 每次向引擎批量发送的提示词数量，其值必须不小于 `--rollout-batch-size`。

rollout 会先发出 48 个提示词。每完成一个分组，过滤器就决定保留或丢弃；当已保留加上仍在进行的分组不足以凑够 32 组时，rollout 会再发出 48 个提示词。一旦凑够 32 个有效分组，就会中止其余正在生成的请求，被中止请求的回答不会被使用。

## 统计被丢弃的分组 {#s-train-with-the-dapo-filter-count-the-dropped-groups}

rollout 在每步的 `perf N` 行中为过滤器输出三个指标：

| 日志字段名 | 统计内容 |
|---|---|
| `rollout/dynamic_filter/drop_zero_std_0` | 被丢弃的全错分组数量 |
| `rollout/dynamic_filter/drop_zero_std_1` | 被丢弃的全对分组数量 |
| `rollout/raw_reward_unfiltered` | 过滤前所有已完成回答的平均奖励 |

在不开启过滤器时，这些分组会留在训练批次中。查看 `rollout/zero_std/count_0` 和 `rollout/zero_std/count_1` 即可知道它们有多少。

**我们实测**了在种子 1 的 12 步运行中，关闭与开启过滤器时的分组统计：

| 运行配置 | 所有回答得分相同的分组 | 其中全对的分组 |
|---|---|---|
| 无过滤器（直接参与训练） | 384 组中的 191 组 | 142 组 |
| DAPO 过滤器（被丢弃） | 丢弃 399 组，保留 384 组 | 306 组 |

未开启过滤器时，送入训练器的分组有一半没有提供训练信号。开启过滤器后，每步丢弃 16 至 48 个分组（中位数 36 组），其中大多数是模型已经能稳定全答对的简单提示词。

## 测量过采样的耗时成本 {#s-train-with-the-dapo-filter-measure-the-over-sampling-cost}

过滤器运行的每一次 rollout 都与热保护暂停重叠，因此该运行没有纯净步。为了对比 rollout 耗时，我们从每次 rollout 中扣除了暂停时间。作为对照的无过滤器运行是种子 1 的 12 步基线；扣除暂停后，其中位耗时为 58.0 秒，与该运行 6 个纯净步的 59.1 秒非常接近。

```figure
id: fig-3-2
kind: chart
title: 过滤器每步会多花一到两批提示词的时间
claim: 丢弃不超过 16 组的步骤只需一批 48 个提示词，丢弃更多的步骤则需要两批。
caption: 扣除热保护暂停时间后的单步 rollout 耗时（秒），种子 1，共 12 步。
```

有 3 步丢弃的分组数不超过 16，只发出一批 48 个提示词就够了；它们的 rollout 中位耗时为 88.7 秒，是无过滤器 58.0 秒的 1.5 倍。其余 9 步都需要第二批提示词，中位耗时达到 164.4 秒，增至 2.8 倍。

一批 48 个提示词的工作量正好是 32 个的 1.5 倍，与第一个倍率完全吻合；第二批则会进一步增加耗时，而且每步还必须等待所保留的最慢分组生成完毕。计入双方的热保护暂停后，12 步总耗时在开启过滤器时为 113 分钟，未开启时为 60 分钟。

## 对比奖励指标 {#s-train-with-the-dapo-filter-compare-the-reward}

过滤器会改变 `rollout/raw_reward` 的含义，因为被丢弃的分组不在其中。要对比开启前后的奖励，需查看过滤器运行中的 `rollout/raw_reward_unfiltered`。

```figure
id: fig-3-2b
kind: chart
title: 过滤前统计的奖励读数偏高
claim: 在单一种子的 12 步运行中，有 8 步过滤前统计的奖励高于无过滤器基线。
caption: 每步所有已完成回答的平均奖励，种子 1，共 12 步。
```

12 步平均奖励在开启过滤器时为 0.686，未开启时为 0.657。我们的五次基线运行在 12 步内的均值都在 0.638 至 0.660 之间，因此 0.686 高于全部基线。但前 4 步的均值也已经偏高（0.672 对 0.625），而那时过滤器还来不及对模型产生多少训练影响。

我们认为原因出在这个指标的统计口径上。过滤前奖励只统计在 rollout 停止前就已经完成的分组；被提前中止的请求恰恰是最慢、回答最长的那些。正如[第 4.2 节](#s-handle-long-responses)所示，触及长度上限而被截断的回答通常得 0 分。因此这个统计值天然容易偏高，我们把这轮偏高的均值视为统计偏差，而非真实学习增益。

这只是单一种子的 12 步实验；该运行跑完了全部 12 步，随后在容器退出阶段被运行队列的超时上限终止。要确认过滤器是否带来真实奖励增益，需要跑更多步数和第二个种子，并与基线多种子的波动范围做对比。

## 决策建议 {#s-train-with-the-dapo-filter-decide}

当大量分组所有回答得分都相同，且你能承受更长的 rollout 时间时，再开启过滤器。根据丢弃率设置过采样批次大小：在有一半分组被丢弃的情况下，用每批 48 个提示词去凑 32 个保留组，对我们大多数步骤来说还是偏小了。

```takeaways
- 当大量分组所有回答得分相同时，再开启 DAPO 过滤器。
- 每步都要统计丢弃的分组数，并拆开看全对和全错各自占多少。
- 预期每额外发出一批提示词都会显著拉长 rollout 时间。
- 对比时看过滤前奖励，并在跑完第二个种子后再下结论是否有增益。
```

Sources: Miles 过滤器中心 common_filters 与 dynamic_sampling_filters（main 08752a12）; capture/gpu/summary/miles-gb10-lab.json (runs.e2b-dapo-filter, runs.e6a-base, runs.plain, runs.plain-48, runs.plain-48-s2, runs.plain-48-s3); capture/gpu/summarize_miles.py; Miles rollout 循环与过滤器指标（main 08752a12）。
