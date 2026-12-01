# 指标参考

> 本手册读取的核心指标及其在我们实验配置下的观测区间。

表中范围来自我们的基准实验配置：在单张 GB10 上以 Qwen3-0.6B 训练 GSM8K，每步 32 条提示词、每条 8 个回答、回答长度上限 1,024 词元。这些数值只适用于该配置；请用你自己的两三个随机种子建立对应的参考区间。

## Rollout 指标 {#s-ref-metrics-rollout}

| 指标 | 含义 | 我们的观测范围 |
|---|---|---|
| `rollout/raw_reward` | 当前步的平均奖励 | 48 步内单步 0.53 至 0.87 |
| `rollout/response_lengths` | 回答的平均词元长度 | 396 至 787 |
| `rollout/truncated` | 触及长度上限而被截断的回答比例 | 0.02 至 0.43 |

## 训练指标 {#s-ref-metrics-training}

| 指标 | 含义 | 我们的观测范围 |
|---|---|---|
| `train/train_rollout_logprob_abs_diff` | 训练器与推理引擎在每词元上的对数概率平均绝对差 | 常规采样下 0.0136 至 0.0164 |
| `train/train_rollout_kl` | 在采样词元处引擎分布与训练器分布之间的 KL 散度 | 0.00063 至 0.00076 |
| `train/grad_norm` | 梯度范数 | 0.35 至 4.95 |
| `train/pg_clipfrac` | 更新幅度触及裁剪上限的词元比例 | 每一步均为 0 |
| `train/ppo_kl` | 新旧训练器概率分布之间的 KL 散度 | 健康运行第 0 步为 0 |
| `train/entropy_loss` | 损失函数中的熵正则项 | 我们的运行中为 0 |

## 耗时指标 {#s-ref-metrics-time}

| 指标 | 含义 | 我们的观测值 |
|---|---|---|
| `perf/step_time` | 完整一步的总耗时 | 152.6 s（启用温控保护前 48 步运行的中位数） |
| `perf/rollout_time` | rollout 阶段耗时 | 47.5 s（启用温控保护前 48 步运行的中位数） |
| `perf/log_probs_time` | 训练器对样本计算对数概率的耗时 | 23.4 s（启用温控保护前 48 步运行的中位数） |
| `perf/train_time` | 训练阶段总耗时（含对数概率计算） | 100.3 s（启用温控保护前 48 步运行的中位数） |
| `perf/update_weights_time` | 将新权重拷贝进推理引擎的耗时 | Qwen3-0.6B 为 0.63 至 0.65 s |
| `perf/sleep_time` | 训练结束后训练器将状态迁往主机内存的耗时 | Qwen3-0.6B 48 步中位数 0.76 s；该 48 步运行前两步为 1.9 至 3.7 s |
| `perf/wake_up_time` | 计算对数概率前训练器将状态迁回的耗时 | Qwen3-0.6B 48 步中位数 0.87 s |
| `perf/train_wait_time` | 训练器等待采样样本的时间 | 每一步均有记录 |

耗时数值仅在未触及温控暂停的步骤上有效，筛选规则见[实验说明](#s-ref-lab-notes)。

## 评估与异步指标 {#s-ref-metrics-evaluation-and-async}

| 指标 | 含义 |
|---|---|
| `eval/lag_steps` | 独立评估集群上的评估任务滞后了多少步才完成 |
| rollout 指标中的权重版本统计 | 异步运行中采样样本的权重陈旧程度 |

我们未运行独立评估集群或异步训练，因此该表不含实测范围。

Sources: capture/gpu/summary/miles-gb10-lab.json (runs.plain-48, runs.plain-48-s2, runs.plain-48-s3, runs.e4-0.6b)；capture/gpu/out-gb10/thermostat.log；Miles main 08752a12 损失、指标与评估代码。
