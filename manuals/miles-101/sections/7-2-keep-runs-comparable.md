# 保持多次运行之间的可比性

> 无法与另一组实验对比的运行给不了你任何有效信息，因此在启动前就应记录每次运行的全部要素。

项目推进两周后，你往往需要搞清楚为什么上周二的运行比今天收敛得更快。只有当两次运行都完整记录了相同的关键事实时，你才有可能回答这个问题。

读完本节后，你将能够规范记录每次运行的元数据以便后续对比，并能重放某一步来单独调试。

## 每次运行必记的要素 {#s-keep-runs-comparable-record-these-facts-for-every-run}

| 要素 | 我们的记录方式 |
|---|---|
| 容器镜像摘要（digest） | 使用 `docker image inspect`，详见[第 1.1 节](#s-run-grpo-on-one-gpu-pull-the-image-and-record-what-you-pulled) |
| Miles 提交哈希与 SGLang 版本 | 直接从容器镜像内部读取 |
| 完整启动命令 | 启动脚本会打印完整命令，我们同时保留脚本文件 |
| 随机种子 | 记录 `--seed` 与 `--rollout-seed` |
| 训练器日志与引擎日志 | 每次运行独立保存一份日志，绝不与其它运行混写 |
| GPU 温度与温控暂停记录 | 温控保护日志，详见[第 1.2 节](#s-add-a-watchdog-guard-the-gpu-heat) |
| 进程退出码 | 每次运行保留一行状态记录 |

务必把引擎日志和训练器日志放在一起保存。在我们遇到的四次故障中，一次源于推理引擎，三次源于训练器，因此排查时两边日志缺一不可。

## 每次运行只改动一个变量 {#s-keep-runs-comparable-change-one-thing-per-run}

只有当两份配置仅有一个参数不同时，才适合直接比较它们的结果。我们最初那次卸载对比实验同时改了卸载开关与引擎静态显存占比，结果看起来 rollout 快了 12%；而同一天仅改动卸载开关的配对实验，实际差异只有 1% 到 3%。[第 2.2 节](#s-choose-what-to-offload)完整记录了这两组数据。

对比耗时时，务必对齐到相同的步号上。rollout 耗时直接跟随回答长度变化，而随着模型学习，回答会越来越短；仅凭不同步数区间的中位数比较，哪怕什么都没改也会出现显著差异，正如[第 5.3 节](#s-repeat-a-run)所展示的那样。

## 保存重放单步所需的数据 {#s-keep-runs-comparable-save-what-you-need-to-replay-a-step}

Miles 支持把一次运行的中间数据保存下来，使你能够在不拉起另一侧的情况下单独重放某一部分：

- `--save-debug-event-data` 会记录每一步的事件数据。我们在所有运行中都开启了该选项。
- `--save-debug-rollout-data` 会保存 rollout 采样样本。随后配合 `--load-debug-rollout-data` 与 `--debug-train-only`，就可以在完全不启动推理引擎的前提下，用完全相同的样本重新训练。
- `--debug-rollout-only` 则仅单独运行推理引擎一侧。

重放是验证损失函数或奖励函数改动最快的方式。每次重放面对的都是同一批采样样本，因此观察到的任何差异都必然来自你的改动，而不是采样随机性。

```takeaways
- 为每次运行记录镜像摘要、提交哈希、完整命令、随机种子以及两侧日志。
- 每次实验只改动一个变量，并在同一会话中保留基线运行。
- 当计划调试训练逻辑改动时保存 rollout 数据，并用 --debug-train-only 重放验证。
```

Sources: capture/gpu/out-gb10/image-identity.txt；capture/gpu/miles_grpo.py；capture/gpu/heat-guard.sh；Miles main 08752a12 调试参数。
