# 在不中断训练的前提下运行评估

> 在训练引擎上跑评估会暂停 rollout，而独立评估集群通过额外占用专属 GPU 来避免这种停顿。

你通常希望每隔几步就得到一次评估分数（例如留出数学测试集上的准确率）。评估需要生成文本，而生成离不开推理引擎。核心问题在于：由哪一组引擎来承担评估任务。

读完本节后，你将能够选择合适的评估执行位置，并完成相应配置。

由于独立评估集群需要专属 GPU，我们无法在单张 GB10 上对其开展实测；本页内容来自 Miles 的源码与文档。

## 三种评估执行位置 {#s-run-a-separate-eval-fleet-three-places-to-run-evaluation}

| 执行位置 | 选择方式 | 代价 |
|---|---|---|
| 训练推理引擎 | 默认设置 | 评估运行期间会暂停 rollout 生成 |
| 独立评估集群（Fleet） | `--eval-num-gpus N` | 作业中有 N 张 GPU 专用于评估，训练不会因评估而停顿 |
| 自定义评估服务 | 将 `--eval-function-path` 指向检查点评估函数 | 仅需承担导出检查点的开销 |

独立评估集群不能与自定义服务的检查点评估函数同时启用。此外，[第 6.3 节](#s-survive-failures)介绍的 rollout 容错也不支持与评估集群一起使用。

## 在训练引擎上执行评估 {#s-run-a-separate-eval-fleet-evaluate-on-the-training-engines}

设置评估间隔与数据集：

```bash
-e MILES_EXTRA_ARGS="--eval-interval 10 --eval-prompt-data gsm8k_test /root/lab/datasets/gsm8k/test.parquet"
```

[第 1.1 节](#s-run-grpo-on-one-gpu)的启动脚本已经会将 GSM8K 测试集下载到实验目录中。

在这种模式下，评估运行期间会暂停新的 rollout 请求，已在进行中的请求会先完成。由于训练引擎本身已经持有最新权重，因此无需额外的权重传输。该模式适合单卡场景以及小型评估集。

这一命令在我们的 GB10 上未能跑通。我们在一个 2 步运行中设置 `--eval-interval 1` 测试了两次：两次都在首次评估一次性发出 1,319 道测试题时，路由器返回了 `503 Service Unavailable`，作业在到达第 0 步之前便中止了。我们尚未定位具体原因，因此在将评估加入长任务前，请先用 2 步短运行实测一遍。

## 在独立评估集群上执行评估 {#s-run-a-separate-eval-fleet-evaluate-on-a-dedicated-fleet}

```bash
--eval-num-gpus 1 --eval-interval 10 --eval-hf-dir /dev/shm/miles_eval_hf --eval-prompt-data aime /root/lab/datasets/aime/aime.jsonl
```

请先自行将评估数据放入实验目录（启动脚本不会下载 AIME）。此外，独立集群需要独占 GPU，因此我们的单卡启动脚本无法拉起它。

独立评估集群在自己的路由器后面运行专属推理引擎。每到评估步，训练器会将一份检查点快照写入 `--eval-hf-dir`，交由评估集群处理后便继续训练。评估集群自行加载这份快照，不参与训练侧的权重更新。

即使评估在几步之后才算完，结果记录依然会归属到它对应的那一步上。`eval/lag_steps` 指标会报告评估滞后了多少步才完成。

评估集群的引擎默认继承 rollout 引擎的所有 `--sglang-*` 参数。若需单独调整，可使用对应的 `--eval-sglang-*` 标志，例如 `--eval-sglang-mem-fraction-static 0.9`——因为评估集群无需与训练器共用 GPU。

## 按停顿代价来做取舍 {#s-run-a-separate-eval-fleet-choose-by-the-cost-of-the-pause}

建议先从训练引擎模式起步。当评估带来的暂停时间在单步耗时中占比较高、且你能够腾出整张 GPU 时，再切换到独立评估集群。将快照暂存目录放在 `/dev/shm` 中，可以避免不必要的磁盘读写。

```takeaways
- 先用 2 步短运行验证训练引擎评估模式，因为该模式在我们的 GB10 上曾失败。
- 当具备富余 GPU 时再启用独立评估集群，并关注 eval/lag_steps 指标。
- 使用对应的 --eval-sglang-* 标志来单独调整评估集群引擎的参数。
```

Sources: capture/gpu/miles_grpo.py; Miles main 08752a12 文档与源码 docs/user-guide/fully-async.md, miles/utils/arguments.py, miles/backends/sglang_utils/arguments.py, miles/backends/sglang_utils/sglang_config.py, miles/ray/rollout/eval_fleet.py, miles/ray/rollout/eval_dispatch.py, miles/ray/rollout/rollout_executor.py, miles/rollout/checkpoint_eval.py; capture/gpu/out-gb10/tracker-eval-checks.txt（实测核对，2026-10-23）。
