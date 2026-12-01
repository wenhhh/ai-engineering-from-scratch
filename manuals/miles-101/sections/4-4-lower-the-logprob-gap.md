# 通过 top-p 与 top-k 降低对数概率差

> 使用 top-p 或 top-k 采样时，Miles 会在训练器中重放实际参与采样的 token 集合，从而缩小两侧之间的概率差。

当启用 top-p 或 top-k 时，引擎只从截断后的词表子集中采样每个 token，而训练器默认在完整词表上给同一个 token 打分。因此，即使完全排除计算内核的影响，两侧给出的概率也会存在偏差。

学完本节后，你可以开启采样集合重放（sampling replay），并验证它确实降低了对数概率差。

**实测结果：**在单一种子的运行中，top-p 与 top-k 重放将中位对数概率差从 0.0153 降至 0.0135，降幅达 11.5%。

## 为什么引擎算出的数值更高 {#s-lower-the-logprob-gap-why-the-engine-number-is-higher}

top-p 会保留累计概率至少达到指定阈值的最小 token 集合，随后引擎把保留下来的概率重新归一化，使之和再次等于 1。假设两侧在截断前算出的原始分数完全相同，对于某个被保留的 token，引擎输出的对数概率也会比全词表分数高出“保留总概率取负对数”的差值。如果保留集合占总概率的 0.9，这个差值就约为 0.105。top-k 以同样方式截断集合，而内核数值差会再叠加在这层偏差之上。

这种偏差并不是随机噪声——它随每个 token 而异，而且总是朝同一方向推高或拉低训练器与引擎之间的概率比值。2026 年另一个强化学习框架的问题报告就描述了它在重要性采样比值中造成的这种偏移。采样集合重放之所以能消除这层偏差，是因为训练器也会在同一个被保留的 token 子集上重新计算得分。

我们于 2026-10-23 在 Miles 之外的一张 L4 GPU 上验证了这一公式：使用 BF16 精度的 `Qwen/Qwen3-0.6B`、16 条长度为 48 token 的提示词、温度 1、top-p 0.9，并以 float32 精度的 Transformers 在完整词表上的前向结果作为基准。该 GPU 为共享环境且未锁定频率，但这不会改变这些数值：

```listing
title: 返回对数概率减去全词表基准的差值
source: capture/gpu/out-l4/logprobs-top-p.txt
lang: text
note: 摘自汇总表的三行结果；将变量设为 1 的第二行 SGLang 测试给出了相同数值。
---
engine and mode                                  returned minus reference, median   median absolute
vLLM --logprobs-mode raw_logprobs                0.0000                             0.005
vLLM --logprobs-mode processed_logprobs          +0.0527
SGLang return_logprob, ORIGINAL_LOGPROB=0        0.0000                             0.0066
```

- vLLM 可以通过 `--logprobs-mode processed_logprobs` 返回 top-p 截断后的概率值。该值严格比基准高出保留总概率的负对数，残差仅 8e-9，完全符合上述公式。
- 在 top-p 为 0.9 时，中位偏移约为 0.053，绝大多数被采样 token 对应的保留集合概率之和低于 0.99。
- SGLang 0.5.22 返回的是 top-p 之前的原始值；在温度为 1 时，调整 `SGLANG_RETURN_ORIGINAL_LOGPROB` 并未改变该结果。我们的 Miles 镜像内置了同一版本的开发构建，我们未在镜像内重复这项单独验证。

因此，这一差值的大小取决于你的引擎实际返回哪一阶段的概率。解读对数概率差前，先在你的引擎版本上核实清楚。

## 开启采样重放 {#s-lower-the-logprob-gap-turn-it-on}

通过 `MILES_EXTRA_ARGS` 为[第 1.1 节](#s-run-grpo-on-one-gpu)的运行加上采样器参数：

```bash
-e MILES_EXTRA_ARGS="--rollout-top-p 0.95 --rollout-top-k 64"
```

只要 `--rollout-top-p` 小于 1 或 `--rollout-top-k` 大于 0，Miles 就会自动开启采样集合重放：引擎会返回每一步实际可供采样的 token 集合，训练器则仅在该集合上计算每个 token 的概率。

只要把 top-p 设为小于 1，就必须同时设置一个正的 top-k，因为 Miles 要求两者配合才能启用重放。当同时开启 KL 损失或 on-policy 蒸馏时，Miles 会拒绝启动重放；若同时传入 `--recompute-logprobs-via-prefill`，它也会拒绝启动。

## 检查对数概率差 {#s-lower-the-logprob-gap-check-the-gap}

查看每步日志中的 `train/train_rollout_logprob_abs_diff`，它表示训练器与引擎对数概率之间的平均绝对差。

```listing
title: 两次对比运行的引擎设置
source: capture/gpu/out-gb10/engine-settings.txt
lang: text
note: 两次运行使用相同的注意力后端和采样器后端，仅 top-p 与 top-k 标志不同。
---
run                    attention_backend  enable_deterministic_inference  sampling_backend  --rollout-top-p  --rollout-top-k
e6a-base               flashinfer         False                           flashinfer        not set          not set
e11-topp-topk          flashinfer         False                           flashinfer        0.95             64
```

| 运行（12 步，种子 1） | 中位对数概率差 | 最低与最高单步值 | 中位奖励 |
|---|---|---|---|
| 未设 top-p 或 top-k | 0.0153 | 0.0150 至 0.0159 | 0.66 |
| top-p 0.95，top-k 64 | 0.0135 | 0.0128 至 0.0141 | 0.68 |

**我们实测**开启采样重放后，对数概率差降低了 11.5%。重放运行的每一步都低于未开启重放时的最低值，而奖励保持在同一水平。

这只是 Qwen3-0.6B 在单一种子上跑 12 步的结果；由于两组的单步区间完全没有重叠，我们可以确认下降方向。若要在你自己的模型上报告具体降幅，请至少再跑一个随机种子。

```figure
id: fig-4-4
kind: chart
title: 重放采样 token 集合降低了对数概率差
claim: 开启 top-p 与 top-k 重放后，全部 12 步的对数概率差均低于基线。
caption: 种子 1 下两组 12 步运行的逐 step 对数概率差。
```

## 重放无法解决的问题 {#s-lower-the-logprob-gap-what-replay-does-not-fix}

采样重放消除的是由采样截断引起的那部分差异，剩余差值大概率来自计算内核，因为引擎与训练器以不同顺序累加相同的浮点数。[第 4.5 节](#s-use-deterministic-inference)证明确定性推理同样不能消除这部分差值，而[第 8.3 节](#s-why-true-on-policy-is-a-contract)解释了什么配置才能真正归零。

```takeaways
- 同时设置 top-p 和 top-k，让 Miles 在训练器中重放采样集合。
- 在相同步数和相同随机种子下，对比开启前后的 train/train_rollout_logprob_abs_diff。
- 采样重放能降低对数概率差，但不会让它完全归零。
```

Sources: capture/gpu/summary/miles-gb10-lab.json (runs.e6a-base, runs.e11-topp-topk); capture/gpu/out-gb10/engine-settings.txt; capture/gpu/out-l4/logprobs-top-p.txt; Miles sampling-support 重放文档与参数（main 08752a12）; TRL issue 6789。
