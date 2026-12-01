# 通过日志信号判断运行状态

> 大家最先盯着的往往是奖励，但它也是最晚暴露故障的信号；日志里的另外七个信号能在几分钟内告诉你训练是否健康。

奖励是所有人第一时间查看的指标，却往往要很久以后才暴露问题。另七个指标能更早揭示异常的运行。

学完本节后，你可以根据日志中的信号判断一次运行是否健康，并分辨哪些趋势变化需要立即干预。

## 八大核心信号 {#s-read-the-run-the-eight-signals}

以下是我们三个基线随机种子在全部 48 步中的指标区间。实验均在 GSM8K 上训练 Qwen3-0.6B，每步 32 个提示词、每个提示词 8 条回答，最大长度限制为 1,024 token：

| 信号 | 日志字段名 | 我们运行中的范围 | 健康运行表现 |
|---|---|---|---|
| 奖励 | `rollout/raw_reward` | 每步 0.53 至 0.87 | 随步间波动整体呈上升趋势 |
| 回答长度 | `rollout/response_lengths` | 396 至 787 token | 随着模型学会更精炼的回答而逐步下降 |
| 截断比例 | `rollout/truncated` | 0.02 至 0.43 | 随回答长度缩短而同步下降 |
| 对数概率差 | `train/train_rollout_logprob_abs_diff` | 0.0136 至 0.0164 | 保持平稳 |
| 对引擎的 KL | `train/train_rollout_kl` | 0.00063 至 0.00076 | 保持平稳 |
| 梯度范数 | `train/grad_norm` | 0.35 至 4.95 | 稳定在固定区间内，偶有尖峰 |
| 裁剪比例 | `train/pg_clipfrac` | 0 | 每次 rollout 只更新一步时保持为 0 |
| rollout 耗时 | `perf/rollout_time` | 随长度与温度变化 | 随回答变短而下降 |

**裁剪比例（Clip fraction）：**在策略更新中触及裁剪阈值的 token 占比。我们的实验每次 rollout 只执行一次优化器更新，因此训练器的策略始终与生成样本时的策略一致，没有任何 token 被裁剪。

我们的运行在每一步中记录的 `train/entropy_loss` 均为 0，因此这套配置无法用于观察模型熵的变化。

## 看趋势，不要盯单步 {#s-read-the-run-read-trends-not-steps}

在我们的实验中，相邻两步之间的奖励最多跳变了 0.21。单步数字说明不了多少问题，请观察连续五步及以上的均值。

三个种子呈现出了完全一致的趋势：奖励升高、回答变短。[第 5.3 节](#s-repeat-a-run)列出了各个种子的具体数值。

## 把指标发送到监控面板 {#s-read-the-run-send-the-signals-to-a-dashboard}

跑十步看原始日志就够了，跑长任务时接入监控面板会轻松得多。Miles 支持把同一批 `train/`、`rollout/` 和 `perf/` 指标写入 Weights & Biases 或 TensorBoard。本手册中的所有数值均直接读取自日志文件，但我们在 GB10 上用 2 步短跑实测验证过这两种看板工具。

若在无账号或离线环境下使用 Weights & Biases，只需把记录写入本地目录：

```bash
-e MILES_EXTRA_ARGS="--use-wandb --wandb-mode offline --wandb-project miles-lab --wandb-group plain --wandb-dir /root/lab/runs/plain/wandb"
```

务必保留 `--wandb-group`；若省略该参数，任务会在启动时因 `TypeError: unsupported operand type(s) for +: 'NoneType' and 'str'` 报错中止。启动正常时，日志应打印 `W&B offline mode enabled. Data will be saved locally.`，并在 `~/miles-lab/runs/plain/wandb/wandb/` 下生成 `offline-run-` 目录。

若要在线上报，去掉 `--wandb-mode offline` 即可。但千万不要把密钥直接写在命令行里，因为命令行参数会留在 shell 历史和进程列表中。请把 `WANDB_API_KEY=<your key>` 写入仅自己可读的文件（例如权限设为 600 的 `~/miles-lab/wandb.env`），再给 `docker run` 加上 `--env-file ~/miles-lab/wandb.env`；也不要把密钥放进 `MILES_EXTRA_ARGS`，因为启动脚本会把完整命令打印到日志里。

若使用 TensorBoard，只需指定目录并启用写入器：

```bash
-e TENSORBOARD_DIR=/root/lab/runs/plain/tb -e MILES_EXTRA_ARGS="--use-tensorboard"
```

日志中会出现 `Saving tensorboard log to /root/lab/runs/plain/tb.`。之后在宿主机上执行 `tensorboard --logdir ~/miles-lab/runs/plain/tb` 即可打开面板。

## 出现异常变化时如何处理 {#s-read-the-run-act-on-these-changes}

| 变化现象 | 可能原因 | 首要排查点 |
|---|---|---|
| 对数概率差突然跳升并居高不下 | 引擎与训练器不再使用同一套权重 | 权重更新日志，以及[第 5.2 节](#s-check-the-first-step) |
| 梯度范数逐 step 持续攀升 | 学习率对该批次规模而言过高 | 调低学习率并重新测试 |
| 奖励下降而回答长度反而上升 | 模型学会了靠拉长篇幅而不是把题答对来套利 | 奖励函数实现，以及截断比例 |
| 每次 rollout 只更新一步时裁剪比例大于 0 | 训练用的样本不是当前最新权重生成的 | 权重更新间隔与异步相关配置 |
| 回答长度平稳但 rollout 耗时上升 | 引擎或 GPU 变慢 | 温控日志与引擎日志 |

请积累属于你自己的健康区间。上表中的数字仅对应我们的模型、数据和硬件；在你的实际配置上跑两三个随机种子，并用它们建立自己的参照区间。

```takeaways
- 先看对数概率差、KL 和梯度范数，再看奖励。
- 观察至少五步的滑动均值，不要紧盯单步波动。
- 基于你自己的随机种子建立健康指标区间。
- 长时间运行接入 Weights & Biases 或 TensorBoard，同时保留原始日志文件。
```

Sources: capture/gpu/summary/miles-gb10-lab.json (runs.plain-48, runs.plain-48-s2, runs.plain-48-s3); Miles main 08752a12 文件 miles/backends/training_utils/loss/hub/losses.py, miles/backends/training_utils/metrics/log_utils.py, miles/ray/rollout/metrics.py, miles/utils/arguments.py, miles/utils/tracking_utils/tracking.py, miles/utils/tracking_utils/wandb_utils.py, miles/utils/tracking_utils/tensorboard_utils.py, docs/user-guide/monitoring.md; capture/gpu/out-gb10/tracker-eval-checks.txt（2026-10-23 实测记录）。
