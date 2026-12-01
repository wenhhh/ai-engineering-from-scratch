# 同时运行 Rollout 与训练

> 异步训练允许在训练的同时进行 rollout，但在单块 GPU 上，这两个阶段依然只能互相等待。

在常规 Miles 步骤中，先跑 rollout、再跑训练、然后再跑下一轮 rollout。在多卡环境下，训练器工作时 rollout GPU 在空等，rollout 时训练器 GPU 也在空等。异步训练能消除其中一部分等待时间，代价是训练样本会来自较旧的权重版本。

学完本节后，你可以判断异步训练是否适合你的硬件拓扑，并知道用哪些参数控制陈旧样本的代价。

我们未在 GB10 上实跑异步训练，本页内容整理自 Miles 源码与官方文档。

## 两种异步模式 {#s-run-rollout-and-training-at-once-two-async-modes}

两种模式均通过 `train_async.py`（而非 `train.py`）启动：

| 模式 | 启动方式 | 并行重叠的部分 |
|---|---|---|
| 单步超前（One step ahead） | `train_async.py` | 当前步在训练时，下一步的 rollout 同步生成 |
| 全异步（Fully async） | `train_async.py --fully-async` | 后台工作进程持续生成样本，训练器从缓冲区取走已完成的分组 |

在第一种模式下，按默认更新间隔，每条样本最多只落后当前权重一个版本；在全异步模式下，样本的陈旧程度取决于训练器消耗缓冲区的速度。

## 异步模式在单块 GPU 上的表现 {#s-run-rollout-and-training-at-once-what-async-gives-on-one-gpu}

使用 `--colocate` 时，训练器与引擎共享同一块 GPU。Miles 仅允许 `--fully-async` 与同卡部署配合使用，因此单步超前模式必须使用分离的 GPU。全异步模式虽然可以在单块 GPU 上加 `--colocate` 跑起来，但也只支持 Megatron 训练器，不支持本手册使用的 FSDP 训练器；而且在整个训练窗口期间生成仍会暂停，两个阶段依然得轮流执行。

因此在单块 GPU 上，异步训练不仅省不下时间，反而平白增加了旧权重样本的代价。在单卡上使用它，只适合在大规模多卡运行前先熟悉参数配置。

## 控制样本陈旧度 {#s-run-rollout-and-training-at-once-control-the-age-of-the-samples}

当 rollout 与训练各自占用独立 GPU 时，以下参数控制样本允许落后多少个权重版本：

- `--update-weights-interval` 设置每训练多少步向引擎同步一次最新权重。
- `--max-weight-staleness` 丢弃权重版本差距超过该阈值的样本；未设置则表示不设上限。
- `--async-unused-samples-handler` 决定如何处理被丢弃的样本：`drop`（直接丢弃）或 `retry`（重新生成）。
- `--async-max-concurrent-samples` 限制引擎同时生成的最大样本数。
- `--pause-generation-mode` 决定权重更新期间正在进行的请求如何处理：`abort`、`retract` 或 `in_place`，默认值为 `retract`。全异步模式禁止使用 `abort`，并在 `--colocate` 下禁止使用 `in_place`。

在 `--fully-async` 模式下，`--over-sampling-batch-size` 不再生效。

## 样本越旧，学习率应越低 {#s-run-rollout-and-training-at-once-lower-the-learning-rate-as-samples-get-older}

样本陈旧度与学习率密切相关。2026 年一项针对 1B 与 3B 参数 Llama 模型的异步 GRPO 研究同时变化了这两个因素（[参考来源](#s-ref-sources)中将其列为异步 GRPO 崩溃研究）。结果显示，保持训练稳定的最大学习率与两次权重更新之间的步数成反比——更新间隔翻倍，允许的最大学习率大约减半。

我们尚未亲自验证该规律，但可以把它作为起步经验：每当你把 `--update-weights-interval` 或陈旧度上限提高几倍时，就把学习率按同比例下调，随后密切观察对数概率差和奖励变化。

## 需要关注的指标 {#s-run-rollout-and-training-at-once-what-to-watch}

- 每条样本对应的权重版本。rollout 指标会报告样本的陈旧程度。
- 被丢弃或重试的样本占比。比例过高说明引擎做了大量无用功。
- 训练器与引擎之间的对数概率差（见[第 5.2 节](#s-check-the-first-step)）。陈旧样本会带来并非由计算内核差异引起的额外概率差。

在单块 GB10 上，由于没有第二块 GPU 可供并行重叠，我们无法实测异步训练带来的加速比。

```takeaways
- 只有在 rollout 与训练分布在不同 GPU 上时，才使用异步训练。
- 为样本陈旧度设置上限，并随样本允许变旧而等比例调低学习率。
- 在单块 GPU 上，只把异步模式当作调试参数配置的工具。
```

Sources: Miles 全异步训练文档、train_async.py 与异步 rollout 参数（main 08752a12）; Scaling Laws for Collapse in Asynchronous GRPO（arXiv 2607.01083）。
