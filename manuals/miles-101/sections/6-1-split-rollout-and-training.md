# 在多张 GPU 上拆分采样生成与训练

> 在多张 GPU 上，采样生成（rollout）与训练可以各自独占不同设备，并通过权重传输方式在两者之间同步权重。

在单张 GPU 上，训练器与推理引擎轮流执行，权重更新只是 GPU 内部的一次拷贝。而在多张 GPU 上，你多了一种选择：既可以让双方共用同一批 GPU 轮流运行，也可以为双方分配各自独立的 GPU，并在更新时跨设备传输权重。

读完本节后，你将能够为多 GPU 运行选择合适的部署方式和权重传输方法。

我们无法在单张 GB10 上实测这一节的内容，本页结论来自 Miles 的源码与官方文档。

## 选择部署方式 {#s-split-rollout-and-training-choose-a-placement}

| 部署方式 | 参数标志 | 占用 GPU 数 | 双方是否相互等待 |
|---|---|---|---|
| 同卡部署（Colocated） | `--colocate` | 训练器 GPU 数与 rollout GPU 数中的较大值 | 是，每步均需等待 |
| 拆分部署（Split） | 不传 `--colocate` | 训练器 GPU 数加上 rollout GPU 数 | 是，除非开启异步训练 |

使用以下标志设置两侧规模：

- `--actor-num-nodes` 与 `--actor-num-gpus-per-node` 设置训练器使用的 GPU。
- `--rollout-num-gpus` 设置拆分部署下 rollout 使用的 GPU 总数。
- `--rollout-num-gpus-per-engine` 设置每个 rollout 推理引擎使用的 GPU 数。

建议从同卡部署开始。只有当 rollout 阶段占据了单步绝大部分时间、且你有富余 GPU 可供分配时，再考虑拆分部署。拆分部署在 rollout 期间会让训练器 GPU 处于空闲状态，除非同时开启[第 4.1 节](#s-run-rollout-and-training-at-once)介绍的异步训练。

## 选择权重传输方式 {#s-split-rollout-and-training-choose-how-the-weights-move}

在拆分部署下，每次参数更新后权重都需要离开训练器 GPU。使用 `--update-weight-transfer-mode` 选择传输方式：

| 方式 | 作用 | 前置条件 |
|---|---|---|
| `broadcast`（默认） | 通过 NCCL 逐张量发送权重 | 无额外要求 |
| `broadcast_packed` | 将每个分桶打包为一次发送 | 需使用 Megatron 训练器及拆分部署 |
| `p2p` | 通过 Mooncake 经 RDMA 直接传输权重 | 需要 Mooncake 与 RDMA 网络 |
| `disk-delta` | 仅将变动字节写入共享目录，由各引擎自行加载 | 需要设置 `--update-weight-disk-dir` |

在 `--colocate` 模式下，Miles 改为执行 GPU 内部拷贝，因此权重传输模式标志不会生效。

## 选择训练器 {#s-split-rollout-and-training-choose-the-trainer}

本手册统一使用 FSDP 训练器，因为它可以直接原样加载 Hugging Face 模型目录。Miles 还提供另外两种训练器，可通过 `--train-backend` 指定：

| 训练器 | 模型输入 | 模型并行 | LoRA |
|---|---|---|---|
| `megatron`（默认） | 从 Hugging Face 目录一次性转换得到的 Megatron `torch_dist` 检查点 | 支持张量、流水线、上下文及专家并行 | 支持 |
| `fsdp` | Hugging Face 模型目录 | 不支持。仅在数据并行 GPU 之间分片权重与优化器状态，每张 GPU 仍运行完整模型层 | 不支持 |
| `torchtitan` | Hugging Face 模型目录（适用于 torchtitan 已实现的模型） | 支持张量、流水线、上下文及专家并行 | 不支持 |

本手册提到的部分特性仅支持 Megatron：配合 `--colocate` 使用全异步训练、训练容错、MTP 训练，以及 `--ci-test` 的第 0 步校验。Miles 官方文档建议在大模型及多节点任务中使用 Megatron。

**torch_dist：**Megatron 使用的检查点格式。它与并行拓扑无关，因此后续调整并行切分方式时无需重新转换权重。

首次运行 Megatron 前需先转换一次模型。架构参数标志可从 Miles 对应模型的配置文件中获取，此处以 `qwen3-4B` 为例：

```bash
cd /root/miles
MODEL_ARGS=$(python3 miles/utils/external_utils/model_args_utils.py qwen3-4B)
PYTHONPATH=/root/Megatron-LM python3 tools/convert_hf_to_torch_dist.py $MODEL_ARGS --hf-checkpoint /root/lab/models/Qwen3-4B --save /root/lab/models/Qwen3-4B_torch_dist
```

请在容器内执行上述命令，并按[第 1.1 节](#s-run-grpo-on-one-gpu)的方式挂载实验目录。我们的启动脚本仅构建 FSDP 运行；若需使用 Megatron，请从 Miles 源码 `scripts` 目录中对应模型的启动脚本改写。我们未在 GB10 上运行过 Megatron 或 torchtitan 训练器，仅针对 Qwen3-0.6B 运行过 `torch_dist` 转换命令，并验证其成功生成了检查点目录。

## 在多节点上启动运行 {#s-split-rollout-and-training-start-a-run-on-more-than-one-node}

在 Miles 提交任务之前，所有节点必须处于同一个 Ray 集群中。Miles 的启动脚本通常通过以下两种方式之一完成组网：

- 按节点角色分别执行一条命令：`worker` 命令加入头节点集群并等待；`train` 命令启动头节点、等待所有 GPU 就绪后提交任务。
- 仅在头节点执行一条命令，由其通过 ssh 连接其余主机并将它们加入集群。

若要接入你自己预先启动的 Ray 集群，请设置环境变量 `MILES_SCRIPT_EXTERNAL_RAY=1`，启动脚本便会跳过自身的 `ray start`，直接提交任务。在每个节点上都将 `MASTER_ADDR` 设为头节点地址，以确保 Ray 与训练器使用正确的网卡接口，然后用 `--actor-num-nodes` 和 `--actor-num-gpus-per-node` 指定训练器规模。

[第 6.3 节](#s-survive-failures)列出了部分启动脚本与自建 Ray 集群配合时的一个已知问题。我们尚未在多节点环境下实际运行过 Miles。

## 拆分后需要观察的指标 {#s-split-rollout-and-training-what-to-measure-after-the-split}

- 对比 `perf/update_weights_time` 与 `perf/step_time`。在多机多卡下，权重传输不再是单卡内部拷贝。
- 通过 `perf/train_wait_time` 和 rollout 计时器查看两侧各自的空闲等待时间。
- 启用新传输方式完成首次权重更新后，按[第 5.2 节](#s-check-the-first-step)核对训练器与推理引擎之间的对数概率差距。

```takeaways
- 先从同卡部署起步，仅当 rollout 占据单步绝大部分耗时时再考虑拆分。
- 默认保持 broadcast 传输，直到权重传输时间在单步中占比较大时再更换。
- 拆分部署后，务必实测权重更新时间与两侧各自的空闲时间。
- 规划运行规模前先确定训练器，因为只有 Megatron 同时支持模型并行和 LoRA。
```

Sources: Miles main 08752a12 源码及文档 docs/user-guide/training-backend.md, docs/user-guide/launch-script.md, miles/utils/external_utils/command_utils/ray_backend/backend.py, miles/utils/lora/arguments.py, tools/convert_hf_to_torch_dist.py, scripts/models/qwen3-4B.py, miles/ray/placement_group.py, miles/utils/arguments.py, miles/backends/training_utils/weight_update/protocol.py, miles/backends/training_utils/weight_update/protocols/broadcast.py, miles/backends/training_utils/weight_update/protocols/delta.py, miles/backends/training_utils/metrics/perf.py, docs/advanced/disaggregated-rollout.md, docs/advanced/p2p-weight-transfer.md; capture/gpu/out-gb10/live-check-summary.txt（实测核对，2026-10-23）。
