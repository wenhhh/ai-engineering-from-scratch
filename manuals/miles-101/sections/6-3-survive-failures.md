# 让长任务在故障后继续运行

> 在多机上持续运行的长任务难免遇到推理引擎或节点掉线，Miles 为此提供了容错机制与检查点恢复能力。

在单卡上，任务出问题的方式很简单，直接重启即可。但如果在数百张 GPU 上连续跑几天，中途几乎必然会遇到引擎或节点故障。关键在于故障发生时，你会损失多少已完成的工作。

读完本节后，你将能够为长任务配置检查点与容错机制，并在正式依赖它们之前完成验证测试。

我们无法在单张 GB10 上测试容错，因为单卡上引擎挂掉就意味着整个任务结束，正如[第 1.2 节](#s-add-a-watchdog)所示。本页内容来自 Miles 的源码与发布说明。

## 先把检查点配好 {#s-survive-failures-save-checkpoints-first}

检查点能限制故障重启时丢失的进度，但它无法挽回存储故障、检查点损坏或上次保存之后刚跑完的步数损失。尽管如此，依然应最先把它配置妥当。

由于容器启动时带有 `--rm`，容器内的目录会随容器销毁而消失。请挂载宿主机目录用于保存检查点，并在[第 1.1 节](#s-run-grpo-on-one-gpu)的运行参数基础上添加以下配置：

```bash
-v "$HOME/miles-lab/ckpt:/ckpt" -e MILES_EXTRA_ARGS="--save /ckpt/run-a --save-interval 20 --load /ckpt/run-a"
```

`--save-interval` 按训练步数计数。请结合单步耗时来设定，使崩溃时的最大损失处于可接受范围内。若每步耗时 5 分钟，间隔设为 12 步就意味着最多丢失 1 小时的进度。

## 从检查点恢复训练 {#s-survive-failures-resume-from-a-checkpoint}

故障发生后，用相同的命令重新启动，并指定一个新的日志文件（例如 `> runs/plain-resume.log`）。[第 1.1 节](#s-run-grpo-on-one-gpu)中的重定向会清空旧日志，而你需要保留旧日志来排查故障根因。`--load` 指定的是检查点父目录，切勿指向其中某个具体的 `iter_` 子目录。Miles 会读取追踪文件来定位最后保存的一步；首次运行时目录为空，Miles 便会从头开始。

使用本手册采用的 FSDP 训练器时，恢复会还原以下运行状态：

- 模型权重与优化器状态
- 学习率调度器与随机数状态
- 步数计数，使训练从下一步接续推进
- 提示词数据的读取位置（由 rollout 侧紧邻训练器状态一并保存）

成功恢复的日志中应能看到 `[FSDP] Loaded model from` 和 `[FSDP] Loaded optimizer from`，并附带对应的步数目录。如果缺少这两行，说明任务实际上是从头启动的。我们首次用空目录运行时，日志并未打印任何“未找到检查点”的提示；而在后续恢复测试中，加载后的第一行训练日志即显示为 `step 2`。

在开启正式长任务前，先用一个短运行测试重启恢复。由于 Miles 在最后一步结束后总会保存一次，可以先用 `MILES_NUM_ROLLOUT=2` 跑一遍上述命令，再用 `MILES_NUM_ROLLOUT=4` 重跑一次，第二次运行打印的第一条步数日志应是 `step 2` 而不是 `step 0`。我们在 GB10 上用 Qwen3-0.6B 实测了这一流程，测试通过；我们还对第 2 步的检查点运行了下方的转换脚本，成功生成了包含权重和分词器文件的模型目录。

## 转换检查点以便部署推理 {#s-survive-failures-convert-a-checkpoint-for-serving}

FSDP 训练器写入的是 PyTorch 分布式检查点，其他推理工具无法直接加载。Miles 提供了将其转换为 Hugging Face 模型目录的脚本，可在容器内执行：

```bash
python3 /root/miles/tools/convert_fsdp_to_hf.py --input-dir /ckpt/run-a/iter_0000020 --output-dir /root/lab/models/run-a-step-20 --origin-hf-dir /root/lab/models/Qwen3-0.6B
```

`--origin-hf-dir` 用于向转换脚本提供基础模型的配置与分词器文件。Megatron 训练器则有自己的检查点格式，对应转换工具见[第 6.1 节](#s-split-rollout-and-training-choose-the-trainer)。

## 开启容错机制 {#s-survive-failures-turn-on-fault-tolerance}

```bash
--use-fault-tolerance --ft-components rollout
```

`--ft-components` 用于指定 Miles 监控并自动替换的组件，可选 `rollout`、`train` 或两者都选。若不传该参数，默认只监控 `rollout`。在我们实测的 Miles 版本中，各组件存在以下限制：

- rollout 容错不能与独立评估集群同时使用，也不支持 `--fully-async --colocate`。
- 训练容错会启用独立的数据并行组，而这必须依赖 Megatron 训练器。

2026-10-20 的 Miles main 分支对此有所调整：新增了 `weight_update` 作为第三个容错组件，并且要求 rollout 容错只能在拆分部署配合 `p2p` 权重传输时启用。复制命令前，请先查看你所用镜像内的参数帮助说明。

## Miles 团队的实测报告 {#s-survive-failures-what-the-miles-team-reports}

Miles 团队在其测试套件中内置了故障注入器。根据其发布说明，在一次模拟 rollout 引擎崩溃的测试中，恢复后的损失曲线与无故障运行逐比特完全一致。不过这是他们团队在自有硬件上的测试结果；在完全信任容错之前，请务必在你的实际环境中复现一次崩溃测试。

## 已知问题 {#s-survive-failures-known-problems}

- Miles 问题追踪中有一份报告指出，六个智能体示例启动脚本在开头都会执行清理命令，杀掉所有命令行中包含 `sglang` 的进程。当你使用 `MILES_SCRIPT_EXTERNAL_RAY=1` 接入外部 Ray 集群时，这一清理步骤会连带把你的 Ray 集群一起杀掉。若使用这些脚本，请先移除清理逻辑，或为 Miles 单独启动一个专属 Ray 集群。
- 在未开启容错时，一旦推理引擎崩溃，训练器会持续向其发送请求且永不自行退出。务必为每次运行加上看门狗脚本。

```takeaways
- 为检查点挂载宿主机目录，并在正式长跑前用短运行实测断点续训。
- 在启动长任务前，先在所用镜像内查看当前版本的容错参数限制说明。
- 在投入长任务之前，先在自己的环境里做一次推理引擎崩溃测试。
```

Sources: Miles main 08752a12 源码与文档 miles/backends/fsdp_utils/checkpoint.py, miles/ray/rollout/rollout_executor.py, miles/rollout/data_source.py, tools/convert_fsdp_to_hf.py, docs/user-guide/training-backend.md, miles/utils/arguments.py, docs/advanced/fault-tolerance.md, miles/ray/placement_group.py, miles/backends/training_utils/checkpoint/io.py, miles/utils/test_utils/fault_injector.py（对比 2026-10-20 main ee36bb2a 的 miles/utils/arguments.py）；Miles 发布说明 v0.1.2；Miles issue 3649；capture/gpu/out-gb10/engine-died-503.log；capture/gpu/out-gb10/resume-check.txt（实测核对，2026-10-23）。
